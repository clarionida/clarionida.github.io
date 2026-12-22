/*
 * Configuración del sitio: enlaces e integraciones opcionales.
 * Deja '' lo que no se use.
 *
 * Lo que está vacío se oculta (WhatsApp, Amazon) o queda como marcador
 * (formulario de las cartas, formulario "Cuéntanos tu clariónida").
 */
window.CLARIONIDA = {
  enlaces: {
    // Ej.: 'https://whatsapp.com/channel/XXXX' o 'https://wa.me/XXXX'
    whatsapp: '',
    // Ej.: 'https://clarionida.substack.com' (sin barra al final)
    substack: '',
    // Enlace de la libreta en Amazon
    amazonLibreta: '',
    // Edición en inglés de la libreta (sección English de /libreta).
    // Si es el mismo libro, usa el mismo enlace.
    amazonLibretaEn: '',
    // Enlace a la última carta publicada en Substack
    ultimaCarta: ''
  },

  // Formulario "Cuéntanos tu clariónida".
  // Endpoint de un formulario de https://formspree.io,
  // por ejemplo 'https://formspree.io/f/abcdwxyz'.
  formularioClarionida: '',

  // Analítica sin cookies: Cloudflare Web Analytics.
  // Es el "token" del fragmento que da dash.cloudflare.com → Web Analytics
  // al agregar el sitio.
  cloudflareToken: ''
};
