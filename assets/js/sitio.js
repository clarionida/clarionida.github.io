/* clarionida.com — comportamiento común a todas las páginas. Sin dependencias. */
(function () {
  'use strict';

  var C = window.CLARIONIDA || {};
  var enlaces = C.enlaces || {};

  function sinBarraFinal(url) { return String(url).replace(/\/+$/, ''); }

  /* ---------- Enlaces configurables ----------
     data-enlace="clave"     → pone href = enlaces[clave] si existe.
     data-si-enlace="clave"  → el elemento (con atributo hidden) se muestra solo si existe. */
  document.querySelectorAll('[data-enlace]').forEach(function (el) {
    var url = enlaces[el.getAttribute('data-enlace')];
    if (url) el.setAttribute('href', url);
  });
  document.querySelectorAll('[data-si-enlace]').forEach(function (el) {
    if (enlaces[el.getAttribute('data-si-enlace')]) el.hidden = false;
  });
  document.querySelectorAll('[data-sin-enlace]').forEach(function (el) {
    if (enlaces[el.getAttribute('data-sin-enlace')]) el.hidden = true;
  });

  /* ---------- Aviso de idioma ----------
     data-aviso-idioma="en" muestra el elemento (que empieza con hidden) solo si el
     idioma preferido del navegador es ese. No redirige. */
  document.querySelectorAll('[data-aviso-idioma]').forEach(function (el) {
    var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    if (String(prefs[0] || '').toLowerCase().slice(0, 2) === el.getAttribute('data-aviso-idioma')) el.hidden = false;
  });

  /* ---------- Año del pie ---------- */
  document.querySelectorAll('[data-anio]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Mensajes de formularios (según el idioma de la sección) ---------- */
  var TEXTOS = {
    es: {
      cartasPendiente: 'Las cartas digitales todavía no empiezan. Vuelve pronto o síguenos en Instagram para enterarte.'
    },
    en: {
      cartasPendiente: 'The newsletter hasn’t started yet. Come back soon, or follow us on Instagram to hear when it does.'
    },
    pt: {
      cartasPendiente: 'As cartas digitais ainda não começaram. Volte em breve ou siga a gente no Instagram para saber quando começarem.'
    }
  };
  function texto(el, clave) {
    var nodo = el.closest('[lang]') || document.documentElement;
    var lang = (nodo.getAttribute('lang') || 'es').slice(0, 2);
    return (TEXTOS[lang] || TEXTOS.es)[clave];
  }

  function mensaje(form, contenido, esError) {
    var p = form.querySelector('[data-mensaje]');
    if (!p) {
      p = document.createElement('p');
      p.setAttribute('data-mensaje', '');
      p.setAttribute('role', 'status');
      form.appendChild(p);
    }
    p.className = 'mensaje-form' + (esError ? ' mensaje-form--error' : '');
    p.textContent = contenido;
  }

  /* ---------- Formulario de las cartas (Substack) ----------
     Con Substack configurado, el formulario abre la página de suscripción de
     Substack (<substack>/subscribe?email=...) con el correo ya escrito: la
     persona solo confirma con «Suscribirse». Sin Substack, muestra un aviso. */
  document.querySelectorAll('form[data-cartas]').forEach(function (form) {
    if (enlaces.substack) {
      form.setAttribute('action', sinBarraFinal(enlaces.substack) + '/subscribe');
      form.setAttribute('method', 'get');
      return;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      mensaje(form, texto(form, 'cartasPendiente'), false);
    });
  });

  /* ---------- Videoensayos (data/videos.json, lo actualiza una GitHub Action) ---------- */
  document.querySelectorAll('[data-videos]').forEach(function (lista) {
    var cantidad = parseInt(lista.getAttribute('data-videos'), 10) || 3;
    fetch('/data/videos.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(function (videos) {
        if (!Array.isArray(videos) || !videos.length) return;
        videos.slice(0, cantidad).forEach(function (v) {
          var a = document.createElement('a');
          a.className = 'video';
          a.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id);

          var mini = document.createElement('span');
          mini.className = 'video__mini';
          var img = document.createElement('img');
          img.src = v.miniatura || ('https://i.ytimg.com/vi/' + encodeURIComponent(v.id) + '/hqdefault.jpg');
          img.alt = '';
          img.loading = 'lazy';
          img.decoding = 'async';
          img.onerror = function () { img.remove(); };
          img.width = 480;
          img.height = 360;
          mini.appendChild(img);

          var titulo = document.createElement('span');
          titulo.className = 'video__titulo';
          titulo.textContent = v.titulo;

          a.appendChild(mini);
          a.appendChild(titulo);
          lista.appendChild(a);
        });
        lista.hidden = false;
      })
      .catch(function () { /* sin videos: queda solo el enlace al canal */ });
  });

  /* ---------- Analítica sin cookies (Cloudflare Web Analytics) ---------- */
  if (C.cloudflareToken) {
    var s = document.createElement('script');
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: C.cloudflareToken }));
    document.head.appendChild(s);
  }
})();
