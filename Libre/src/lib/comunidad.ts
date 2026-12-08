/**
 * Capa de datos del "Mapa de la comunidad": restaurantes aportados por los usuarios y sus
 * valoraciones. Desde la migración a Cloudflare, habla con el Worker `libre-api` (D1) en vez de
 * Supabase.
 *
 * Identidad anónima: no hay login con contraseña. Cada móvil genera una vez un id de usuario
 * (UUID) y lo guarda en AsyncStorage; se envía en cada escritura para atribuir las aportaciones
 * (mismo propósito que el login anónimo que daba Supabase). Si algún día se añade login real,
 * se puede migrar este id.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CATALOGO_API_URL } from '../config';
import { IntoleranciaId } from '../data/intolerancias';
import { buscarRestaurantesLocales, esLocal, restauranteLocal, restaurantesLocales } from './datosLocales';

const API = CATALOGO_API_URL;
const CLAVE_USUARIO = 'libre-usuario-id';
let usuarioMem: string | null = null;

// ----------------------------------------------------------------------------
// Tipos (idénticos a los de antes, para no tocar las pantallas)
// ----------------------------------------------------------------------------
/** Análisis automático de la web del restaurante (lo rellena el rastreador OSM). */
export type EstadoApto = 'apto' | 'dudoso' | 'no';
export interface AnalisisWeb {
  url: string;
  flags: Record<string, EstadoApto>;
  conciencia?: boolean;
  evidencias?: string[];
}

export interface RestauranteResumen {
  id: string;
  nombre: string;
  direccion: string | null;
  ciudad: string | null;
  lat: number;
  lon: number;
  tipo_cocina: string | null;
  telefono: string | null;
  sitio_web: string | null;
  creado_por: string;
  creado_en: string;
  /** 'comunidad' (aportado por usuarios) u 'osm' (analizado automáticamente de su web). */
  fuente?: string;
  analisis?: AnalisisWeb | null;
  analisis_fecha?: string | null;
  media_estrellas: number;
  num_valoraciones: number;
  /** Fecha de la reseña más reciente */
  ultima_opinion?: string | null;
}

export type Respuesta = 'si' | 'no' | 'nose';

/** Las preguntas sencillas de cada reseña. */
export interface Respuestas {
  opcionesSinGluten: Respuesta;
  opcionesSinLactosa: Respuesta;
  contaminacionCruzada: Respuesta;
  meSentoBien: Respuesta;
}

/** Días sin reseñas a partir de los cuales un restaurante se considera desactualizado. */
const DIAS_RECIENTE = 180;

const diasDesde = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));

export type Fiabilidad = 'reciente' | 'antigua' | 'web' | 'sin_datos';

/** Sin reseñas todavía, pero su web u OpenStreetMap dicen que hay opciones sin gluten o sin lactosa. */
const aptoSegunWeb = (r: RestauranteResumen) =>
  r.analisis?.flags?.gluten === 'apto' || r.analisis?.flags?.lactosa === 'apto';

export function fiabilidad(r: RestauranteResumen): Fiabilidad {
  if (r.num_valoraciones === 0) return aptoSegunWeb(r) ? 'web' : 'sin_datos';
  return r.ultima_opinion && diasDesde(r.ultima_opinion) <= DIAS_RECIENTE ? 'reciente' : 'antigua';
}

export const FIABILIDAD_INFO: Record<Fiabilidad, { color: string; leyenda: string }> = {
  reciente: { color: '#2F6BD6', leyenda: 'Reseñas recientes' },
  antigua: { color: '#7D8794', leyenda: 'Solo reseñas antiguas' },
  web: { color: '#7C6CF2', leyenda: 'Según su web' },
  sin_datos: { color: '#C3CAD1', leyenda: 'Sin información todavía' },
};

export function textoUltimaOpinion(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = diasDesde(iso);
  return d === 0 ? 'Última opinión hoy' : `Última opinión hace ${d} día${d === 1 ? '' : 's'}`;
}

/** Reseña individual de Google (se muestra en vivo, no se guarda). */
export interface ResenaGoogle {
  autor: string | null;
  nota: number | null;
  texto: string;
  cuando: string | null;
}

/** Valoración y reseñas en vivo de Google Places (por licencia no se persisten). */
export interface GoogleInfo {
  disponible: boolean;
  motivo?: string;
  rating?: number | null;
  total?: number | null;
  precio?: string | null;
  maps_uri?: string | null;
  web?: string | null;
  resumen?: string | null;
  resenas?: ResenaGoogle[];
}

export interface Valoracion {
  id: string;
  restaurante_id: string;
  usuario_id: string;
  estrellas: number;
  intolerancias_ok: IntoleranciaId[];
  comentario: string | null;
  creado_en: string;
  actualizado_en: string;
  opciones_sin_gluten?: Respuesta | null;
  opciones_sin_lactosa?: Respuesta | null;
  contaminacion_cruzada?: Respuesta | null;
  me_sento_bien?: Respuesta | null;
  /** Apodo del autor, resuelto por el servidor. */
  apodo?: string;
}

export interface NuevoRestaurante {
  nombre: string;
  direccion?: string;
  ciudad?: string;
  lat: number;
  lon: number;
  tipo_cocina?: string;
  telefono?: string;
  sitio_web?: string;
}

export interface Bounds {
  norte: number;
  sur: number;
  este: number;
  oeste: number;
}

// ----------------------------------------------------------------------------
// Utilidades HTTP
// ----------------------------------------------------------------------------
async function pedir<T>(ruta: string, opciones?: RequestInit, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API}${ruta}`, {
    ...opciones,
    signal,
    headers: { 'Content-Type': 'application/json', ...(opciones?.headers ?? {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string })?.error || `Error ${res.status}`);
  return data as T;
}

/** Lectura con límite de tiempo, para pasar enseguida a los datos de la app si el servidor no responde. */
async function leer<T>(ruta: string, signal?: AbortSignal): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  const alAbortar = () => ctrl.abort();
  signal?.addEventListener('abort', alAbortar);
  try {
    return await pedir<T>(ruta, undefined, ctrl.signal);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', alAbortar);
  }
}

function uuid(): string {
  // UUID v4 sin depender de crypto nativo (suficiente para un id anónimo de dispositivo).
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ----------------------------------------------------------------------------
// Sesión (id anónimo de dispositivo) y apodo
// ----------------------------------------------------------------------------

/** Garantiza que hay un id de usuario anónimo y lo devuelve. */
export async function asegurarSesion(): Promise<string> {
  if (usuarioMem) return usuarioMem;
  let id = await AsyncStorage.getItem(CLAVE_USUARIO);
  if (!id) {
    id = uuid();
    await AsyncStorage.setItem(CLAVE_USUARIO, id);
  }
  usuarioMem = id;
  return id;
}

/** Id de usuario si ya existe, sin crearlo. */
export async function usuarioActual(): Promise<string | null> {
  if (usuarioMem) return usuarioMem;
  const id = await AsyncStorage.getItem(CLAVE_USUARIO);
  usuarioMem = id;
  return id;
}

export async function obtenerApodo(usuarioId: string): Promise<string | null> {
  const r = await pedir<{ apodo: string | null }>(`/perfil?usuarioId=${encodeURIComponent(usuarioId)}`);
  return r.apodo ?? null;
}

export async function guardarApodo(apodo: string): Promise<void> {
  const usuarioId = await asegurarSesion();
  await pedir('/perfil', { method: 'POST', body: JSON.stringify({ usuarioId, apodo: apodo.trim() }) });
}

// ----------------------------------------------------------------------------
// Restaurantes
// ----------------------------------------------------------------------------

/** Carga los restaurantes cuya posición cae dentro de la zona visible del mapa. */
export async function cargarRestaurantes(
  b: Bounds,
  todos: boolean,
  signal?: AbortSignal
): Promise<RestauranteResumen[]> {
  const qs = `norte=${b.norte}&sur=${b.sur}&este=${b.este}&oeste=${b.oeste}&todos=${todos ? 1 : 0}`;
  let lista: RestauranteResumen[];
  try {
    lista = await leer<RestauranteResumen[]>(`/restaurantes?${qs}`, signal);
  } catch (e) {
    if (signal?.aborted) throw e;
    return restaurantesLocales(b, todos);
  }
  // El filtro lo hace el servidor; se repite aquí por si todavía está la versión anterior desplegada
  return todos ? lista : lista.filter((r) => fiabilidad(r) !== 'sin_datos');
}

/** Busca por nombre cerca de un punto, tengan o no reseñas. */
export async function buscarRestaurantes(texto: string, lat: number, lon: number): Promise<RestauranteResumen[]> {
  try {
    const lista = await leer<RestauranteResumen[] | null>(
      `/restaurantes/buscar?q=${encodeURIComponent(texto)}&lat=${lat}&lon=${lon}`
    );
    return Array.isArray(lista) ? lista : [];
  } catch {
    return buscarRestaurantesLocales(texto, lat, lon);
  }
}

export async function obtenerRestaurante(id: string): Promise<RestauranteResumen | null> {
  if (esLocal(id)) return restauranteLocal(id);
  return pedir<RestauranteResumen | null>(`/restaurantes/${encodeURIComponent(id)}`);
}

/** Valoración y reseñas en vivo de Google Places. Devuelve disponible:false si no hay clave o no se encuentra. */
export async function obtenerGoogle(id: string, signal?: AbortSignal): Promise<GoogleInfo> {
  try {
    return await pedir<GoogleInfo>(`/google?id=${encodeURIComponent(id)}`, undefined, signal);
  } catch {
    return { disponible: false, motivo: 'error' };
  }
}

/** Añade un restaurante y devuelve su id. Crea la sesión anónima si hace falta. */
export async function anadirRestaurante(r: NuevoRestaurante): Promise<string> {
  const usuarioId = await asegurarSesion();
  const res = await pedir<{ id: string }>('/restaurantes', {
    method: 'POST',
    body: JSON.stringify({ ...r, usuarioId }),
  });
  return res.id;
}

// ----------------------------------------------------------------------------
// Valoraciones
// ----------------------------------------------------------------------------

/** Crea o actualiza (una por usuario y restaurante) la valoración del usuario. */
export async function valorar(
  restauranteId: string,
  estrellas: number,
  intoleranciasOk: IntoleranciaId[],
  respuestas: Respuestas
): Promise<void> {
  const usuarioId = await asegurarSesion();
  await pedir('/valoraciones', {
    method: 'POST',
    body: JSON.stringify({ restauranteId, usuarioId, estrellas, intoleranciasOk, ...respuestas }),
  });
}

/** Valoraciones de un restaurante, con el apodo del autor ya resuelto por el servidor. */
export async function cargarValoraciones(restauranteId: string): Promise<Valoracion[]> {
  if (esLocal(restauranteId)) return [];
  return pedir<Valoracion[]>(`/valoraciones?restauranteId=${encodeURIComponent(restauranteId)}`);
}

/** La valoración del propio usuario para un restaurante, para prellenar el formulario. */
export async function miValoracion(restauranteId: string): Promise<Valoracion | null> {
  const usuarioId = await usuarioActual();
  if (!usuarioId) return null;
  return pedir<Valoracion | null>(
    `/valoraciones/mia?restauranteId=${encodeURIComponent(restauranteId)}&usuarioId=${encodeURIComponent(usuarioId)}`
  );
}

// ----------------------------------------------------------------------------
// Moderación
// ----------------------------------------------------------------------------

export async function reportar(
  objetoTipo: 'restaurante' | 'valoracion',
  objetoId: string,
  motivo: string
): Promise<{ oculto?: boolean }> {
  const usuarioId = await asegurarSesion();
  return pedir<{ oculto?: boolean }>('/reportes', {
    method: 'POST',
    body: JSON.stringify({ objetoTipo, objetoId, usuarioId, motivo }),
  });
}

// ----------------------------------------------------------------------------
// Productos que no están en ningún catálogo
// ----------------------------------------------------------------------------

export interface Aportacion {
  ean: string;
  nombre: string;
  ingredientes: string;
  actualizado_en: string;
}

export async function buscarAportacion(ean: string): Promise<Aportacion | null> {
  try {
    const r = await pedir<Aportacion | null>(`/aportaciones?ean=${encodeURIComponent(ean)}`);
    return r?.ingredientes ? r : null;
  } catch {
    return null;
  }
}

export async function enviarAportacion(ean: string, nombre: string, ingredientes: string): Promise<void> {
  const usuarioId = await asegurarSesion();
  await pedir('/aportaciones', { method: 'POST', body: JSON.stringify({ ean, nombre, ingredientes, usuarioId }) });
}
