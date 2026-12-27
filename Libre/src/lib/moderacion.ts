/** Filtro de texto y bloqueo de personas (lo exigen las tiendas en apps con contenido de usuarios). */
import AsyncStorage from '@react-native-async-storage/async-storage';

const CLAVE = 'libre-bloqueados';

const OFENSIVAS = /\b(put[oa]s?|hij[oa]s? de puta|gilipollas|cabr[oó]n(a|es|as)?|mierdas?|imb[eé]cil(es)?|subnormal(es)?|maric[oó]n(es)?|zorras?|joder|co[nñ]o|polla)(?![a-záéíóúñ])/i;

export const textoOfensivo = (texto: string) => OFENSIVAS.test(texto);

export async function cargarBloqueados(): Promise<string[]> {
  try {
    return JSON.parse((await AsyncStorage.getItem(CLAVE)) ?? '[]');
  } catch {
    return [];
  }
}

export async function bloquear(usuarioId: string): Promise<string[]> {
  const lista = [...new Set([...(await cargarBloqueados()), usuarioId])];
  await AsyncStorage.setItem(CLAVE, JSON.stringify(lista));
  return lista;
}
