/**
 * Reseñas de los sitios que vienen dentro de la app, mientras no haya servidor: se guardan solo en
 * este móvil (nadie más las ve todavía).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RestauranteResumen, Valoracion } from './comunidad';

const CLAVE = 'libre-resenas-locales';
const CLAVE_APODO = 'libre-apodo';

async function leerTodas(): Promise<Valoracion[]> {
  try {
    const lista = JSON.parse((await AsyncStorage.getItem(CLAVE)) ?? '[]');
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

export const resenasDe = async (restauranteId: string) =>
  (await leerTodas()).filter((v) => v.restaurante_id === restauranteId);

export const todasLasResenas = () => leerTodas();

export const contarMisResenas = async () => (await leerTodas()).length;

/** Una por sitio: la nueva sustituye a la anterior. */
export async function guardarResenaLocal(v: Valoracion): Promise<void> {
  const resto = (await leerTodas()).filter((x) => x.restaurante_id !== v.restaurante_id);
  await AsyncStorage.setItem(CLAVE, JSON.stringify([v, ...resto]));
}

export const apodoLocal = () => AsyncStorage.getItem(CLAVE_APODO);
export const guardarApodoLocal = (apodo: string) => AsyncStorage.setItem(CLAVE_APODO, apodo);

/** Añade a cada sitio las estrellas y la fecha de las reseñas guardadas en el móvil. */
export async function conResenasLocales(lista: RestauranteResumen[]): Promise<RestauranteResumen[]> {
  const todas = await leerTodas();
  if (todas.length === 0) return lista;
  // Agrupadas una sola vez: la lista puede tener miles de locales
  const porSitio = new Map<string, Valoracion[]>();
  for (const v of todas) porSitio.set(v.restaurante_id, [...(porSitio.get(v.restaurante_id) ?? []), v]);
  return lista.map((r) => {
    const suyas = porSitio.get(r.id);
    if (!suyas) return r;
    return {
      ...r,
      num_valoraciones: suyas.length,
      media_estrellas: suyas.reduce((s, v) => s + v.estrellas, 0) / suyas.length,
      ultima_opinion: suyas[0].actualizado_en,
    };
  });
}

// ----------------------------------------------------------------------------
// Sitios añadidos desde este móvil cuando no hay servidor
// ----------------------------------------------------------------------------
const CLAVE_SITIOS = 'libre-sitios-locales';

export async function sitiosLocales(): Promise<RestauranteResumen[]> {
  try {
    const lista = JSON.parse((await AsyncStorage.getItem(CLAVE_SITIOS)) ?? '[]');
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

export async function guardarSitioLocal(r: RestauranteResumen): Promise<void> {
  await AsyncStorage.setItem(CLAVE_SITIOS, JSON.stringify([r, ...(await sitiosLocales())]));
}
