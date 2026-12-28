/**
 * Actualización del mapa sin publicar una versión nueva de la app.
 * Cada semana .github/workflows/mapa-semanal.yml regenera los datos de OpenStreetMap y los publica en
 * la rama `datos-mapa`. La app descarga solo las casillas que se están mirando y las guarda en el
 * móvil; si no hay conexión (o todavía no hay datos publicados) sigue con los que lleva dentro.
 */
import { Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import { URL_MAPA } from '../config';

export interface CasillaRemota {
  cod: string;
  fecha: string;
}

const HAY_DISCO = Platform.OS !== 'web';
const carpeta = () => new Directory(Paths.document, 'mapa');
const fichero = (cod: string) => new File(carpeta(), `${cod}.json`);

/** Casilla descargada antes, o null. */
export function leerDescargada<T extends { fecha: string }>(cod: string): T | null {
  if (!HAY_DISCO) return null;
  try {
    const f = fichero(cod);
    return f.exists ? (JSON.parse(f.textSync()) as T) : null;
  } catch {
    return null;
  }
}

async function bajar(ruta: string): Promise<string> {
  const ctrl = new AbortController();
  const reloj = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(`${URL_MAPA}/${ruta}`, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`Mapa: ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(reloj);
  }
}

/** Lista de casillas publicadas; se pide una vez por sesión. */
let indiceRemoto: Promise<CasillaRemota[]> | null = null;
const publicadas = () =>
  (indiceRemoto ??= bajar('indice.json')
    .then((t) => JSON.parse(t) as CasillaRemota[])
    .catch(() => []));

const revisadas = new Set<string>();

/** Descarga las casillas que tengan datos más nuevos. Devuelve las que han cambiado. */
export async function descargarNovedades(cods: string[], fechaDe: (cod: string) => string): Promise<string[]> {
  const pendientes = cods.filter((c) => !revisadas.has(c));
  if (!HAY_DISCO || !URL_MAPA || pendientes.length === 0) return [];
  pendientes.forEach((c) => revisadas.add(c));
  const lista = await publicadas();
  const cambiadas: string[] = [];
  for (const cod of pendientes) {
    const remota = lista.find((c) => c.cod === cod);
    if (!remota || remota.fecha <= fechaDe(cod)) continue;
    try {
      const texto = await bajar(`${cod}.json`);
      const d = JSON.parse(texto);
      if (!Array.isArray(d.restaurantes) || !Array.isArray(d.supermercados)) continue;
      carpeta().create({ intermediates: true, idempotent: true });
      await fichero(cod).write(texto);
      cambiadas.push(cod);
    } catch {
      revisadas.delete(cod); // se reintenta la próxima vez
    }
  }
  return cambiadas;
}
