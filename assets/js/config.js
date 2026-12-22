/*
 * Configuración del sitio: enlaces e integraciones opcionales.
 * Deja '' lo que no se use.
 *
 * Lo que está vacío se oculta (WhatsApp, última carta) o queda en espera
 * (formulario de las cartas).
 */
window.CLARIONIDA = {
  enlaces: {
    // Ej.: 'https://whatsapp.com/channel/XXXX' o 'https://wa.me/XXXX'
    whatsapp: '',
    // Ej.: 'https://clarionida.substack.com' (sin barra al final)
    substack: 'https://clarionida.substack.com',
    // Enlace a la última carta publicada en Substack
    ultimaCarta: ''
  },

  // Analítica sin cookies: Cloudflare Web Analytics.
  // Es el "token" del fragmento que da dash.cloudflare.com → Web Analytics
  // al agregar el sitio.
  cloudflareToken: 'bbdedcda4d494869b2391e093486e70e'
};
