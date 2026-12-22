// Baja los feeds RSS del canal de YouTube, descarta los Shorts y actualiza
// data/videos.json. Lo ejecuta .github/workflows/videos.yml una vez al día.
// Sin dependencias: necesita Node 18 o superior.
//
// Usa dos feeds, porque cada uno trae solo las ~15 entradas más recientes:
//  - el del canal, que mezcla videos y Shorts (los Shorts tienen /shorts/ en el enlace);
//  - el de la lista automática de videos largos del canal (UULF…), que no trae Shorts.
//
// Uso:  node scripts/actualizar-videos.mjs
//       node scripts/actualizar-videos.mjs --feed canal.xml [--largos largos.xml]   (para probar sin red)

import { readFile, writeFile } from 'node:fs/promises';

const CANAL = 'UC_zpQjl26KRszwl7FwtH82g';
const FEED = `https://www.youtube.com/feeds/videos.xml?channel_id=${CANAL}`;
const FEED_LARGOS = `https://www.youtube.com/feeds/videos.xml?playlist_id=UULF${CANAL.slice(2)}`;
const ARCHIVO = new URL('../data/videos.json', import.meta.url);
const MAXIMO = 50; // cuántos videos se guardan como máximo

function decodificar(texto) {
  return texto
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim();
}

function etiqueta(xml, nombre) {
  const m = xml.match(new RegExp(`<${nombre}(?:\\s[^>]*)?>([\\s\\S]*?)</${nombre}>`));
  return m ? decodificar(m[1]) : '';
}

function leerFeed(xml) {
  const entradas = xml.match(/<entry[\s>][\s\S]*?<\/entry>/g) || [];
  return entradas.map((e) => {
    const enlace = (e.match(/<link[^>]*rel="alternate"[^>]*href="([^"]+)"/) ||
                    e.match(/<link[^>]*href="([^"]+)"/) || [])[1] || '';
    const id = etiqueta(e, 'yt:videoId');
    return {
      id,
      titulo: etiqueta(e, 'title'),
      fecha: etiqueta(e, 'published'),
      miniatura: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      esShort: enlace.includes('/shorts/'),
    };
  });
}

function argumento(nombre) {
  const i = process.argv.indexOf(nombre);
  return i === -1 ? null : process.argv[i + 1];
}

async function obtenerXml(url, archivoLocal) {
  if (archivoLocal) return readFile(archivoLocal, 'utf8');
  const r = await fetch(url, { headers: { 'User-Agent': 'clarionida.com videos' } });
  if (!r.ok) throw new Error(`${url} respondió ${r.status}`);
  return r.text();
}

async function leer(url, archivoLocal) {
  try {
    return leerFeed(await obtenerXml(url, archivoLocal));
  } catch (e) {
    console.warn(`Aviso: ${e.message}`);
    return [];
  }
}

const probando = argumento('--feed') !== null;
const canal = await leer(FEED, argumento('--feed'));
const largos = probando && !argumento('--largos') ? [] : await leer(FEED_LARGOS, argumento('--largos'));
if (!canal.length && !largos.length) {
  throw new Error('Ningún feed trajo entradas; no se toca videos.json.');
}

const shorts = new Set(canal.filter((v) => v.esShort).map((v) => v.id));
const nuevos = [...canal, ...largos]
  .filter((v) => v.id && !v.esShort && !shorts.has(v.id))
  .map(({ esShort, ...v }) => v);

let anteriores = [];
try {
  anteriores = JSON.parse(await readFile(ARCHIVO, 'utf8'));
  if (!Array.isArray(anteriores)) anteriores = [];
} catch { /* primera vez */ }

// Se combinan con los ya guardados para no perder videoensayos cuando el feed
// (que solo trae ~15 entradas) se llena de Shorts. Lo del feed manda.
const porId = new Map();
for (const v of anteriores) if (v && v.id && !shorts.has(v.id)) porId.set(v.id, v);
for (const v of nuevos) porId.set(v.id, v);

const videos = [...porId.values()]
  .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))
  .slice(0, MAXIMO);

const salida = JSON.stringify(videos, null, 2) + '\n';
const antes = await readFile(ARCHIVO, 'utf8').catch(() => '');
if (salida === antes) {
  console.log(`Sin cambios (${videos.length} videos).`);
} else {
  await writeFile(ARCHIVO, salida);
  console.log(`videos.json actualizado: ${videos.length} videos (${shorts.size} Shorts descartados del feed del canal).`);
}
