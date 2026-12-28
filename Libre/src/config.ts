/**
 * Conexión a los datos remotos.
 *
 * Todo vive ahora en Cloudflare: el catálogo de productos (solo lectura) y el mapa comunitario de
 * restaurantes (lectura + escritura con id anónimo de dispositivo) se sirven desde el mismo Worker
 * `libre-api` sobre D1. Es una API pública; no lleva claves.
 */
export const CATALOGO_API_URL = 'https://libre-api.adriagimenez238.workers.dev';

/**
 * El servidor de arriba ya no existe: con false la app usa directamente los datos que lleva dentro, sin
 * esperar conexiones que van a fallar. Poner a true cuando se despliegue uno y se actualice la dirección.
 */
export const SERVIDOR_ACTIVO: boolean = false;

/** Datos del mapa que se renuevan cada semana (ver .github/workflows/mapa-semanal.yml). Vacío = no buscar. */
export const URL_MAPA: string = 'https://raw.githubusercontent.com/tocuco/libre-intolerancias/datos-mapa';

/** Zona de lanzamiento (toda España, con Canarias), como "oeste,norte,este,sur": prioriza las búsquedas de lugares. */
export const VIEWBOX_LANZAMIENTO = '-18.3,43.9,4.5,27.5';

/** Correo público de contacto (Apple y Google lo exigen). Se muestra en Privacidad cuando se rellena. */
export const CONTACTO_EMAIL: string = '';
