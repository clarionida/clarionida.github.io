# clarionida.com

Sitio estático de [Clariónida](https://clarionida.com): HTML, CSS y JavaScript sin framework, sin dependencias y sin paso de compilación. Se publica con GitHub Pages como sitio de usuario (`clarionida.github.io`) con el dominio propio `clarionida.com`.

## Estructura

| Ruta | Archivo | Qué es |
|---|---|---|
| `/` | `index.html` | Home: una entrada de diccionario donde cada acepción lleva a una parte del proyecto |
| `/clarionida` | `clarionida/index.html` | La palabra: definición, etimología, ejemplos y origen |
| `/libreta` | `libreta/index.html` | Página de la libreta impresa *Mi 2027 en colores*: presentación, uso, preguntas frecuentes y enlaces de compra |
| `/libreta/en` | `libreta/en/index.html` | La misma página para la edición en inglés, *My 2027 in Color* |
| `/enlaces` | `enlaces/index.html` | Página de enlaces para las bios de redes sociales |
| `/apoya` | `apoya/index.html` | Donaciones (Stripe) |
| `/en`, `/pt` | `en/index.html`, `pt/index.html` | Presentación breve en inglés y portugués |
| `/antiResumenIA/…` | `antiResumenIA/`, `antiresumenia/` | Redirecciones de la ruta vieja de la extensión a `/buscar-sin-ia/` |
| otra | `404.html` | Página de error. Si la ruta empieza con `/antiResumenIA/`, redirige a `/buscar-sin-ia/` |

```
assets/css/estilo.css      Todos los estilos. Colores y tipografías, como variables al principio
assets/js/config.js        Enlaces e integraciones opcionales (ver abajo)
assets/js/sitio.js         Comportamiento común: enlaces configurables, formularios, videos, analítica
assets/img/                Logo, favicon e imagen para redes
data/videos.json           Videos recientes del canal. Lo escribe la GitHub Action, no se edita a mano
scripts/actualizar-videos.mjs   Genera data/videos.json desde el feed RSS de YouTube
.github/workflows/videos.yml    Corre ese script una vez al día
CNAME                      Dominio propio para GitHub Pages
```

Los textos entre `[corchetes]` son marcadores de contenido pendiente.

El pie de cada página (`<footer class="pie">`) es un mapa del sitio con todas las páginas y herramientas, en el idioma de la página. Si agregas una página o un enlace, agrégalo al pie de todos los HTML (excepto `/enlaces`, que no tiene pie).

## Desarrollo local

Las rutas son absolutas (`/assets/...`), así que hay que servir el sitio desde la raíz del repo:

```bash
python3 -m http.server 8000
```

Luego abre http://localhost:8000. El servidor de Python no usa `404.html`; GitHub Pages sí.

## Configuración (`assets/js/config.js`)

Todo es opcional. Lo que queda vacío (`''`) se oculta o se muestra como marcador:

| Clave | Para qué |
|---|---|
| `enlaces.whatsapp` | Enlace de WhatsApp en el pie y en `/enlaces`. Oculto si está vacío |
| `enlaces.substack` | URL de la publicación en Substack, sin barra final. El formulario de las cartas envía el correo a `<substack>/api/v1/free` |
| `enlaces.ultimaCarta` | Enlace a la última carta publicada |
| `cloudflareToken` | Token de Cloudflare Web Analytics (sin cookies) |

En el HTML, `data-enlace="clave"` pone el `href` desde `enlaces`, y `data-si-enlace="clave"` muestra un elemento (que empieza con `hidden`) solo si la clave tiene valor. Los mensajes de los formularios están en `sitio.js` (`TEXTOS`) y se eligen según el atributo `lang` más cercano.

## Videos de YouTube

`.github/workflows/videos.yml` corre una vez al día y también a mano (`workflow_dispatch`). Ejecuta `scripts/actualizar-videos.mjs`, que:

1. Baja dos feeds RSS, cada uno con unas 15 entradas: el del canal, que mezcla videos y Shorts, y el de la lista automática de videos largos del canal (`UULF` + el id del canal sin `UC`), que no trae Shorts.
2. Descarta los Shorts (entradas del feed del canal cuyo enlace contiene `/shorts/`).
3. Combina el resultado con lo que ya había en `data/videos.json`, para no perder videos viejos. Si un feed falla, sigue con el otro; si fallan los dos, no toca el archivo y el workflow falla.
4. Escribe `data/videos.json` (título, id, fecha y miniatura). El workflow solo hace commit si el archivo cambió.

La home carga ese archivo y muestra los 3 más recientes. Si falla o está vacío, solo queda el enlace al canal.

Para probar el script sin red:

```bash
node scripts/actualizar-videos.mjs --feed canal.xml --largos largos.xml
```

## Páginas de la libreta y buscadores

`/libreta` y `/libreta/en` también sirven como páginas de producto para buscadores y asistentes de IA:

- Todo el contenido está en el HTML, sin depender de JavaScript.
- Cada una tiene datos estructurados JSON-LD (`Book` con las dos ediciones y `FAQPage`). **Si cambias una pregunta frecuente, cámbiala también en el JSON-LD de la misma página.**
- Se enlazan entre sí con `hreflang`. En `/libreta`, un aviso (`data-aviso-idioma="en"`) sugiere la página en inglés si el navegador está en inglés. No redirige, porque el QR de las dos ediciones apunta a `/libreta`.
- `llms.txt`, en la raíz, resume el sitio para asistentes de IA.

## Idiomas

El sitio principal está en español. `/en` y `/pt` presentan el proyecto y enlazan a las versiones en esos idiomas de las herramientas del taller. `/libreta` incluye una sección en inglés. Las páginas declaran sus alternativas con `hreflang`, y el pie de cada página tiene un selector de idioma.

## Publicación

- **GitHub Pages:** Settings → Pages → "Deploy from a branch", rama `main`, carpeta `/ (root)`. El archivo `.nojekyll` desactiva Jekyll.
- **Dominio:** el archivo `CNAME` contiene `clarionida.com`. El DNS apunta el apex a las IP de GitHub Pages (registros A y AAAA) y `www` a `clarionida.github.io` (CNAME). Ver la [documentación de GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
- **Otros repos bajo el mismo dominio:** como este es el sitio de usuario, los project sites de la cuenta sin dominio propio se publican en `clarionida.com/<repo>/`. Así llega, por ejemplo, la página de la extensión Buscar sin IA a `/buscar-sin-ia/`, que no está en este repo.

## Rutas que no deben cambiar

- **`/libreta`** está impresa como código QR en la libreta física. No se puede mover ni renombrar. El QR de la edición en inglés apunta a `/libreta/#english`: un script al inicio de `libreta/index.html` lo manda a `/libreta/en/`, y sin JavaScript el ancla lleva al botón «English edition» (`id="english"`).
- **`/antiResumenIA/`** era la ruta de la página de la extensión antes de que su repo se llamara `buscar-sin-ia`. GitHub Pages no redirige solo después de renombrar un repo, así que estas carpetas y `404.html` hacen la redirección. Ningún repo de la cuenta debe volver a llamarse `antiResumenIA`: su project site taparía estas redirecciones, y además rompería la redirección que GitHub hace de los enlaces viejos del repo.
