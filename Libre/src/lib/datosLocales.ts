/**
 * Tiendas, bares y restaurantes de la provincia de Barcelona incluidos en la app (OpenStreetMap,
 * licencia ODbL). Se generan con `node scripts/descargar-osm.mjs`.
 */
import { cadenaDe } from '../data/cadenas';
import datos from '../data/osmBarcelona.json';
import menciones from '../data/webBarcelona.json';
import { horarioEnCastellano, tipoDeLocal } from './castellano';
import type { EstadoApto, RestauranteResumen } from './comunidad';
import type { Tienda } from './supermercados';

/** Máximo de marcadores a la vez: con más, el mapa del móvil va a tirones. */
export const MAX_MARCADORES = 250;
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

const supermercados = datos.supermercados as Fila[];
const restaurantes = datos.restaurantes as Fila[];

const texto = (f: Fila, i: number) => String(f[i] ?? '');
const dentro = (f: Fila, z: Zona) =>
  Number(f[1]) >= z.sur && Number(f[1]) <= z.norte && Number(f[2]) >= z.oeste && Number(f[2]) <= z.este;

/** Las filas más cercanas a un punto (distancia aproximada, suficiente para ordenar). */
function cercanas(filas: Fila[], lat: number, lon: number, limite: number): Fila[] {
  const d = (f: Fila) => (Number(f[1]) - lat) ** 2 + ((Number(f[2]) - lon) * 0.75) ** 2;
  return filas.length <= limite ? filas : [...filas].sort((a, b) => d(a) - d(b)).slice(0, limite);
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
  return enZona(supermercados, zona, supermercados.length).map((f) => {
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
function aRestaurante(f: Fila): RestauranteResumen {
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
    horario: texto(f, 13) ? horarioEnCastellano(texto(f, 13)) : null,
    lat: Number(f[1]),
    lon: Number(f[2]),
    creado_por: 'osm',
    creado_en: datos.fecha,
    fuente: 'osm',
    analisis: Object.keys(flags).length > 0 ? { url: web, flags } : null,
    media_estrellas: 0,
    num_valoraciones: 0,
  };
}

export const esLocal = (id: string) => id.startsWith(PREFIJO);

/** Sin `todos`, solo los que declaran opciones especiales (o las de la dieta elegida). */
export function restaurantesLocales(zona: Zona, todos: boolean, dieta?: DietaLocal | null): RestauranteResumen[] {
  const filas = todos && !dieta ? restaurantes : restaurantes.filter((f) => conOpciones(dietasDe(f, 9), dieta));
  return enZona(filas, zona, MAX_MARCADORES).map(aRestaurante);
}

export function restauranteLocal(id: string): RestauranteResumen | null {
  const f = restaurantes.find((r) => PREFIJO + r[0] === id);
  return f ? aRestaurante(f) : null;
}

export function buscarRestaurantesLocales(consulta: string, lat: number, lon: number): RestauranteResumen[] {
  const q = normalizar(consulta);
  // Si escriben el nombre de un municipio, el mapa debe ir allí en vez de listar bares
  if (q.length < 2 || restaurantes.some((f) => normalizar(texto(f, 6)) === q)) return [];
  return cercanas(
    restaurantes.filter((f) => normalizar(texto(f, 3)).includes(q)),
    lat,
    lon,
    20
  ).map(aRestaurante);
}
