/**
 * Conexión a los datos remotos.
 *
 * Todo vive ahora en Cloudflare: el catálogo de productos (solo lectura) y el mapa comunitario de
 * restaurantes (lectura + escritura con id anónimo de dispositivo) se sirven desde el mismo Worker
 * `libre-api` sobre D1. Es una API pública; no lleva claves.
 */
export const CATALOGO_API_URL = 'https://libre-api.adriagimenez238.workers.dev';

/** Zona de lanzamiento (toda España, con Canarias), como "oeste,norte,este,sur": prioriza las búsquedas de lugares. */
export const VIEWBOX_LANZAMIENTO = '-18.3,43.9,4.5,27.5';

/** Correo público de contacto (Apple y Google lo exigen). Se muestra en Privacidad cuando se rellena. */
export const CONTACTO_EMAIL: string = '';
