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
import { olvidarFavoritos } from './favoritos';
import { CLAVE_DIARIO, olvidarDiario } from './diario';
import { CATALOGO_API_URL, SERVIDOR_ACTIVO } from '../config';
import type { Aspecto } from '../components/Avatar';
import { IntoleranciaId } from '../data/intolerancias';
import { DietaLocal, buscarRestaurantesLocales, esLocal, restauranteLocal, restaurantesLocales } from './datosLocales';
import { apodoLocal, conResenasLocales, guardarApodoLocal, guardarResenaLocal, guardarSitioLocal, resenasDe, sitiosLocales } from './resenasLocales';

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
  horario?: string | null;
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

/** Sin reseñas todavía, pero su web u OpenStreetMap dicen que hay opciones especiales. */
const aptoSegunWeb = (r: RestauranteResumen) =>
  ['gluten', 'lactosa', 'vegano', 'vegetariano'].some((d) => r.analisis?.flags?.[d] === 'apto');

export function fiabilidad(r: RestauranteResumen): Fiabilidad {
  if (r.num_valoraciones === 0) return aptoSegunWeb(r) ? 'web' : 'sin_datos';
  return r.ultima_opinion && diasDesde(r.ultima_opinion) <= DIAS_RECIENTE ? 'reciente' : 'antigua';
}

export const FIABILIDAD_INFO: Record<Fiabilidad, { color: string; leyenda: string }> = {
  reciente: { color: '#2F6BD6', leyenda: 'Reseñas recientes' },
  antigua: { color: '#7D8794', leyenda: 'Solo reseñas antiguas' },
  web: { color: '#7C6CF2', leyenda: 'Según su web' },
  sin_datos: { color: '#D3DAD7', leyenda: 'Sin información todavía' },
};

export function textoUltimaOpinion(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = diasDesde(iso);
  return d === 0 ? 'Última opinión hoy' : `Última opinión hace ${d} día${d === 1 ? '' : 's'}`;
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
  /** Personas a las que les ha servido */
  utiles?: number;
  /** Guardada solo en este móvil */
  local?: boolean;
  /** Apodo del autor, resuelto por el servidor. */
  apodo?: string;
  /** La mascota con la que firmó */
  mascota?: Aspecto;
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
/**
 * Si el servidor no responde, durante un minuto no se vuelve a intentar: la app usa enseguida los
 * datos que lleva dentro en lugar de esperar un tiempo máximo en cada pantalla.
 */
let servidorCaidoHasta = 0;
const marcarCaido = () => {
  servidorCaidoHasta = Date.now() + 60_000;
};

async function pedir<T>(ruta: string, opciones?: RequestInit, signal?: AbortSignal): Promise<T> {
  if (!SERVIDOR_ACTIVO || Date.now() < servidorCaidoHasta) throw new Error('Servidor no disponible');
  let res: Response;
  // Sin señal propia (escrituras), a los 8 s se abandona para que ningún botón se quede esperando
  const limite = signal ? null : new AbortController();
  const reloj = limite ? setTimeout(() => limite.abort(), 8000) : undefined;
  try {
    res = await fetch(`${API}${ruta}`, {
      ...opciones,
      signal: signal ?? limite?.signal,
      headers: { 'Content-Type': 'application/json', ...(opciones?.headers ?? {}) },
    });
  } catch (e) {
    if (!signal?.aborted) marcarCaido();
    throw e;
  } finally {
    clearTimeout(reloj);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status >= 500) marcarCaido();
    throw new Error((data as { error?: string })?.error || `Error ${res.status}`);
  }
  return data as T;
}

/** Lectura con límite de tiempo, para pasar enseguida a los datos de la app si el servidor no responde. */
async function leer<T>(ruta: string, signal?: AbortSignal): Promise<T> {
  const ctrl = new AbortController();
  let agotado = false;
  const timer = setTimeout(() => {
    agotado = true;
    ctrl.abort();
  }, 3500);
  const alAbortar = () => ctrl.abort();
  signal?.addEventListener('abort', alAbortar);
  try {
    return await pedir<T>(ruta, undefined, ctrl.signal);
  } catch (e) {
    if (agotado) marcarCaido();
    throw e;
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

/**
 * Derecho al borrado: elimina del servidor todo lo que esta persona ha publicado y limpia el móvil.
 * Devuelve false si el servidor no ha podido borrarlo (lo local se borra siempre).
 */
export async function borrarMisDatos(): Promise<boolean> {
  const usuarioId = await usuarioActual();
  let enServidor = true;
  if (usuarioId) {
    try {
      await pedir('/usuario/borrar', { method: 'POST', body: JSON.stringify({ usuarioId }) });
    } catch {
      enServidor = false;
    }
  }
  olvidarFavoritos();
  olvidarDiario();
  await AsyncStorage.multiRemove([CLAVE_USUARIO, 'libre-resenas-locales', 'libre-apodo', 'libre-bloqueados', 'libre-sitios-locales', 'libre:experiencias', 'libre:favoritos', CLAVE_DIARIO]);
  usuarioMem = null;
  return enServidor;
}

export async function obtenerApodo(usuarioId: string): Promise<string | null> {
  try {
    const r = await leer<{ apodo: string | null }>(`/perfil?usuarioId=${encodeURIComponent(usuarioId)}`);
    return r.apodo ?? null;
  } catch {
    return apodoLocal();
  }
}

export async function guardarApodo(apodo: string): Promise<void> {
  const usuarioId = await asegurarSesion();
  await guardarApodoLocal(apodo.trim());
  await pedir('/perfil', { method: 'POST', body: JSON.stringify({ usuarioId, apodo: apodo.trim() }) });
}

// ----------------------------------------------------------------------------
// Restaurantes
// ----------------------------------------------------------------------------

/** Carga los restaurantes cuya posición cae dentro de la zona visible del mapa. */
export async function cargarRestaurantes(
  b: Bounds,
  todos: boolean,
  signal?: AbortSignal,
  dieta?: DietaLocal | null
): Promise<RestauranteResumen[]> {
  const qs = `norte=${b.norte}&sur=${b.sur}&este=${b.este}&oeste=${b.oeste}&todos=${todos || dieta ? 1 : 0}`;
  let lista: RestauranteResumen[];
  try {
    lista = await leer<RestauranteResumen[]>(`/restaurantes?${qs}`, signal);
  } catch (e) {
    if (signal?.aborted) throw e;
    const mios = dieta
      ? []
      : (await sitiosLocales()).filter((r) => r.lat >= b.sur && r.lat <= b.norte && r.lon >= b.oeste && r.lon <= b.este);
    return conResenasLocales([...mios, ...restaurantesLocales(b, todos, dieta)]);
  }
  // El filtro lo hace el servidor; se repite aquí por si todavía está la versión anterior desplegada
  if (dieta) return lista.filter((r) => r.analisis?.flags?.[dieta] === 'apto');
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
    const q = texto.trim().toLowerCase();
    const mios = (await sitiosLocales()).filter((r) => r.nombre.toLowerCase().includes(q));
    return conResenasLocales([...mios, ...buscarRestaurantesLocales(texto, lat, lon)]);
  }
}

export async function obtenerRestaurante(id: string): Promise<RestauranteResumen | null> {
  if (esLocal(id)) {
    const r = restauranteLocal(id) ?? (await sitiosLocales()).find((x) => x.id === id);
    return r ? (await conResenasLocales([r]))[0] : null;
  }
  return pedir<RestauranteResumen | null>(`/restaurantes/${encodeURIComponent(id)}`);
}

/**
 * Añade un restaurante y devuelve su id. Si el servidor no responde, el sitio se guarda en el móvil
 * (id `mio-`) para que se pueda valorar igualmente.
 */
export async function anadirRestaurante(r: NuevoRestaurante): Promise<string> {
  const usuarioId = await asegurarSesion();
  try {
    const res = await pedir<{ id: string }>('/restaurantes', {
      method: 'POST',
      body: JSON.stringify({ ...r, usuarioId }),
    });
    return res.id;
  } catch {
    const id = `mio-${uuid()}`;
    await guardarSitioLocal({
      id,
      nombre: r.nombre,
      direccion: r.direccion ?? null,
      ciudad: r.ciudad ?? null,
      lat: r.lat,
      lon: r.lon,
      tipo_cocina: r.tipo_cocina ?? null,
      telefono: r.telefono ?? null,
      sitio_web: r.sitio_web ?? null,
      creado_por: usuarioId,
      creado_en: new Date().toISOString(),
      fuente: 'comunidad',
      media_estrellas: 0,
      num_valoraciones: 0,
    });
    return id;
  }
}

// ----------------------------------------------------------------------------
// Valoraciones
// ----------------------------------------------------------------------------

/** Crea o actualiza (una por usuario y restaurante) la valoración del usuario. */
export async function valorar(
  restauranteId: string,
  estrellas: number,
  intoleranciasOk: IntoleranciaId[],
  respuestas: Respuestas,
  comentario = '',
  autor?: { nombre: string; mascota: Aspecto }
): Promise<void> {
  const usuarioId = await asegurarSesion();
  if (esLocal(restauranteId)) {
    const ahora = new Date().toISOString();
    await guardarResenaLocal({
      id: uuid(),
      restaurante_id: restauranteId,
      usuario_id: usuarioId,
      estrellas,
      intolerancias_ok: intoleranciasOk,
      comentario: comentario.trim() || null,
      creado_en: ahora,
      actualizado_en: ahora,
      opciones_sin_gluten: respuestas.opcionesSinGluten,
      opciones_sin_lactosa: respuestas.opcionesSinLactosa,
      contaminacion_cruzada: respuestas.contaminacionCruzada,
      me_sento_bien: respuestas.meSentoBien,
      apodo: autor?.nombre ?? (await apodoLocal()) ?? undefined,
      mascota: autor?.mascota,
      local: true,
    });
    return;
  }
  await pedir('/valoraciones', {
    method: 'POST',
    body: JSON.stringify({ restauranteId, usuarioId, estrellas, intoleranciasOk, comentario, mascota: autor?.mascota, ...respuestas }),
  });
}

export async function marcarUtil(valoracionId: string): Promise<void> {
  const usuarioId = await asegurarSesion();
  await pedir('/valoraciones/util', { method: 'POST', body: JSON.stringify({ valoracionId, usuarioId }) });
}

/** Valoraciones de un restaurante, con el apodo del autor ya resuelto por el servidor. */
export async function cargarValoraciones(restauranteId: string): Promise<Valoracion[]> {
  if (esLocal(restauranteId)) return resenasDe(restauranteId);
  return pedir<Valoracion[]>(`/valoraciones?restauranteId=${encodeURIComponent(restauranteId)}`);
}

/** La valoración del propio usuario para un restaurante, para prellenar el formulario. */
export async function miValoracion(restauranteId: string): Promise<Valoracion | null> {
  const usuarioId = await usuarioActual();
  if (!usuarioId) return null;
  if (esLocal(restauranteId)) return (await resenasDe(restauranteId))[0] ?? null;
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
