/**
 * Tiendas, bares y restaurantes de TODA ESPAÑA incluidos en la app (OpenStreetMap, licencia ODbL).
 * Van en un fichero por casilla de 1° x 1° (src/data/osm/<lat>_<lon>.json) que se genera con
 * `python scripts/extraer-osm-espana.py` y solo se lee cuando el mapa mira esa casilla.
 */
import { cadenaDe } from '../data/cadenas';
import indiceJson from '../data/osm/indice.json';
import menciones from '../data/webEspana.json';
import { CARGADORES } from './osmCargadores';
import { descargarNovedades, leerDescargada } from './mapaActualizado';
import { horarioEnCastellano, tipoDeLocal } from './castellano';
import type { EstadoApto, RestauranteResumen } from './comunidad';
import type { Tienda } from './supermercados';

/** Máximo de marcadores a la vez. El mapa los dibuja con la tarjeta gráfica y los agrupa al alejarse. */
export const MAX_MARCADORES = 4000;
const PREFIJO = 'osm-';

/** Sin tildes y en minúsculas, para comparar nombres. */
const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

interface Zona {
  sur: number;
  oeste: number;
  norte: number;
  este: number;
}

type Fila = (string | number)[];

interface Provincia {
  cod: string;
  sur: number;
  norte: number;
  oeste: number;
  este: number;
  fecha: string;
  tiendas: number;
  locales: number;
  llat?: number;
  llon?: number;
  tlat?: number;
  tlon?: number;
}
interface Datos {
  fecha: string;
  supermercados: Fila[];
  restaurantes: Fila[];
}

const indice = indiceJson as Provincia[];
/** Casillas de las que se leen datos a la vez como máximo (las más cercanas al centro de la vista). */
const MAX_PROVINCIAS = 6;
/** Casillas que se conservan en memoria. */
const MAX_EN_MEMORIA = 8;
const enMemoria = new Map<string, Datos>();

function cargar(cod: string): Datos | null {
  const previa = enMemoria.get(cod);
  if (previa) {
    // Se marca como la más reciente
    enMemoria.delete(cod);
    enMemoria.set(cod, previa);
    return previa;
  }
  const lector = CARGADORES[cod];
  if (!lector) return null;
  // La descargada manda si es más nueva que la que trae la app
  const nueva = leerDescargada<Datos>(cod);
  const d = nueva && nueva.fecha > fechaIncluida(cod) ? nueva : (lector() as Datos);
  enMemoria.set(cod, d);
  if (enMemoria.size > MAX_EN_MEMORIA) enMemoria.delete(enMemoria.keys().next().value as string);
  return d;
}

const fechaIncluida = (cod: string) => indice.find((p) => p.cod === cod)?.fecha ?? '';

/** Busca datos más nuevos de las casillas que toca la zona. true = han cambiado y hay que repintar. */
export async function actualizarZona(z: Zona): Promise<boolean> {
  const cods = casillasDe(z).map((p) => p.cod);
  const cambiadas = await descargarNovedades(cods, (cod) => enMemoria.get(cod)?.fecha ?? fechaIncluida(cod));
  cambiadas.forEach((c) => enMemoria.delete(c));
  return cambiadas.length > 0;
}

/** [lat, lon, cuántos] por casilla, para los círculos de la vista lejana. */
export function resumenZonas(tipo: 'restaurantes' | 'supermercados'): [number, number, number][] {
  return indice.flatMap((p): [number, number, number][] => {
    const n = tipo === 'restaurantes' ? p.locales : p.tiendas;
    const lat = tipo === 'restaurantes' ? p.llat : p.tlat;
    const lon = tipo === 'restaurantes' ? p.llon : p.tlon;
    return n > 0 && lat != null && lon != null ? [[lat, lon, n]] : [];
  });
}

/** Distancia (aprox., en grados) de un punto a una casilla; 0 si está dentro. */
function distanciaA(p: Provincia, lat: number, lon: number) {
  const dy = Math.max(p.sur - lat, 0, lat - p.norte);
  const dx = Math.max(p.oeste - lon, 0, lon - p.este) * 0.75;
  return Math.hypot(dx, dy);
}

/** Casillas que tocan la zona, las más cercanas a su centro primero. */
function casillasDe(z: Zona): Provincia[] {
  const lat = (z.sur + z.norte) / 2;
  const lon = (z.oeste + z.este) / 2;
  return indice
    .filter((p) => p.sur <= z.norte && p.norte >= z.sur && p.oeste <= z.este && p.este >= z.oeste)
    .sort((a, b) => distanciaA(a, lat, lon) - distanciaA(b, lat, lon))
    .slice(0, MAX_PROVINCIAS);
}

const provinciasDe = (z: Zona): Datos[] =>
  casillasDe(z)
    .map((p) => cargar(p.cod))
    .filter((d): d is Datos => d !== null);

/** Casillas alrededor de un punto (para buscar por nombre). */
function provinciasCercanas(lat: number, lon: number, n = 3): Datos[] {
  return [...indice]
    .sort((a, b) => distanciaA(a, lat, lon) - distanciaA(b, lat, lon))
    .slice(0, n)
    .map((p) => cargar(p.cod))
    .filter((d): d is Datos => d !== null);
}

const filasDe = (z: Zona, tipo: 'supermercados' | 'restaurantes'): Fila[] => provinciasDe(z).flatMap((d) => d[tipo]);
/** Fecha de los datos (la más reciente entre las casillas cargadas). */
const fechaDatos = () => [...enMemoria.values()].map((d) => d.fecha).sort().pop() ?? '';

const texto = (f: Fila, i: number) => String(f[i] ?? '');
const dentro = (f: Fila, z: Zona) =>
  Number(f[1]) >= z.sur && Number(f[1]) <= z.norte && Number(f[2]) >= z.oeste && Number(f[2]) <= z.este;

/** Las filas más cercanas a un punto (distancia aproximada, suficiente para ordenar). */
function cercanas(filas: Fila[], lat: number, lon: number, limite: number): Fila[] {
  if (filas.length <= limite) return filas;
  // La distancia se calcula una vez por fila, no en cada comparación
  return filas
    .map((f) => [(Number(f[1]) - lat) ** 2 + ((Number(f[2]) - lon) * 0.75) ** 2, f] as const)
    .sort((a, b) => a[0] - b[0])
    .slice(0, limite)
    .map((x) => x[1]);
}

const enZona = (filas: Fila[], z: Zona, limite: number) =>
  cercanas(
    filas.filter((f) => dentro(f, z)),
    (z.sur + z.norte) / 2,
    (z.oeste + z.este) / 2,
    limite
  );

/** Lo que se ha visto en la web de cada local: g, l, v, t (ver scripts/analizar-webs.mjs) */
const webs = menciones as Record<string, string>;
const DIETAS_FILA = ['gluten', 'lactosa', 'vegano', 'vegetariano'] as const;
const LETRA_WEB = { gluten: 'g', lactosa: 'l', vegano: 'v', vegetariano: 't' };
const ESTADOS: Record<string, EstadoApto> = { a: 'apto', d: 'dudoso', n: 'no' };
export type DietaLocal = (typeof DIETAS_FILA)[number];

/** Manda la etiqueta de OpenStreetMap; la web completa lo que falte. */
function dietasDe(f: Fila, columna: number): Record<string, EstadoApto> {
  const flags: Record<string, EstadoApto> = {};
  const web = webs[String(f[0])] ?? '';
  DIETAS_FILA.forEach((dieta, i) => {
    const estado = ESTADOS[texto(f, columna + i)] ?? (web.includes(LETRA_WEB[dieta]) ? 'apto' : undefined);
    if (estado) flags[dieta] = estado;
  });
  return flags;
}

const conOpciones = (flags: Record<string, EstadoApto>, dieta?: DietaLocal | null) =>
  dieta ? flags[dieta] === 'apto' : Object.values(flags).includes('apto');

// [id, lat, lon, nombre, marca, operador, calle, ciudad, horario, tipo, gluten, lactosa, vegano, vegetariano, web]
export function supermercadosLocales(zona: Zona): Tienda[] {
  return enZona(filasDe(zona, 'supermercados'), zona, 1500).map((f) => {
    const cadena = cadenaDe({ name: texto(f, 3), brand: texto(f, 4), operator: texto(f, 5) });
    const tipo = texto(f, 9);
    return {
      id: PREFIJO + f[0],
      nombre: texto(f, 3) || texto(f, 4) || cadena.nombre,
      cadena,
      lat: Number(f[1]),
      lon: Number(f[2]),
      direccion: [texto(f, 6), texto(f, 7)].filter(Boolean).join(', ') || undefined,
      horario: texto(f, 8) ? horarioEnCastellano(texto(f, 8)) : undefined,
      tipo,
      dietas: dietasDe(f, 10),
    };
  });
}

// [id, lat, lon, nombre, cocina, calle, ciudad, teléfono, web, gluten, lactosa, vegano, vegetariano, horario, tipo]
/** `ficha`: con el horario traducido, que solo se enseña al abrir el local (traducir miles frenaba el mapa). */
function aRestaurante(f: Fila, fecha = fechaDatos(), ficha = false): RestauranteResumen {
  const flags = dietasDe(f, 9);
  const web = texto(f, 8);
  return {
    id: PREFIJO + f[0],
    nombre: texto(f, 3),
    tipo_cocina: tipoDeLocal(texto(f, 4), texto(f, 14)),
    direccion: texto(f, 5) || null,
    ciudad: texto(f, 6) || null,
    telefono: texto(f, 7) || null,
    sitio_web: web ? (/^https?:\/\//.test(web) ? web : `https://${web}`) : null,
    horario: ficha && texto(f, 13) ? horarioEnCastellano(texto(f, 13)) : null,
    lat: Number(f[1]),
    lon: Number(f[2]),
    creado_por: 'osm',
    creado_en: fecha,
    fuente: 'osm',
    analisis: Object.keys(flags).length > 0 ? { url: web, flags } : null,
    media_estrellas: 0,
    num_valoraciones: 0,
  };
}

/** `mio-`: sitios añadidos desde este móvil. */
export const esLocal = (id: string) => id.startsWith(PREFIJO) || id.startsWith('mio-');

/** Sin `todos`, solo los que declaran opciones especiales (o las de la dieta elegida). */
export function restaurantesLocales(zona: Zona, todos: boolean, dieta?: DietaLocal | null): RestauranteResumen[] {
  const todas = filasDe(zona, 'restaurantes');
  const filas = todos && !dieta ? todas : todas.filter((f) => conOpciones(dietasDe(f, 9), dieta));
  const fecha = fechaDatos();
  return enZona(filas, zona, MAX_MARCADORES).map((f) => aRestaurante(f, fecha));
}

/** Busca un local por su id: primero en lo ya cargado y, si no, casilla a casilla. */
export function restauranteLocal(id: string): RestauranteResumen | null {
  const buscar = (d: Datos) => d.restaurantes.find((r) => PREFIJO + r[0] === id);
  for (const d of enMemoria.values()) {
    const f = buscar(d);
    if (f) return aRestaurante(f, d.fecha, true);
  }
  for (const p of indice) {
    if (enMemoria.has(p.cod)) continue;
    const d = cargar(p.cod);
    const f = d && buscar(d);
    if (f) return aRestaurante(f, d.fecha, true);
  }
  return null;
}

export function buscarRestaurantesLocales(consulta: string, lat: number, lon: number): RestauranteResumen[] {
  const q = normalizar(consulta);
  const restaurantes = provinciasCercanas(lat, lon).flatMap((d) => d.restaurantes);
  // Si escriben el nombre de un municipio, el mapa debe ir allí en vez de listar bares
  if (q.length < 2 || restaurantes.some((f) => normalizar(texto(f, 6)) === q)) return [];
  return cercanas(
    restaurantes.filter((f) => normalizar(texto(f, 3)).includes(q)),
    lat,
    lon,
    20
  ).map((f) => aRestaurante(f));
}
