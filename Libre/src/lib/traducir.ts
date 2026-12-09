/**
 * Traducción automática al castellano de fichas de producto que llegan en otros idiomas.
 * Usa MyMemory (gratuito, sin clave, con límite diario). Solo se envía texto del envase, nunca
 * datos del usuario.
 *
 * Una traducción automática puede equivocarse: los productos traducidos nunca salen como "apto".
 */
import { Producto } from '../data/productos';

const LIMITE_BYTES = 450;
const memoria = new Map<string, string>();

/** Árabe, cirílico, griego, hebreo, chino, japonés, coreano, tailandés… */
export const otroAlfabeto = (texto: string) =>
  /[Ͱ-ϿЀ-ӿ֐-ۿ฀-๿぀-ヿ㐀-鿿가-힯]/.test(texto);

const bytes = (s: string) => encodeURIComponent(s).replace(/%[0-9A-F]{2}/g, '_').length;

/** Parte el texto por comas y puntos para no superar el límite de cada petición. */
function trocear(texto: string): string[] {
  const trozos: string[] = [];
  let actual = '';
  for (const parte of texto.split(/(?<=[,;.:،。、])\s*|\s+/)) {
    if (actual && bytes(`${actual} ${parte}`) > LIMITE_BYTES) {
      trozos.push(actual);
      actual = '';
    }
    actual = actual ? `${actual} ${parte}` : parte;
  }
  if (actual) trozos.push(actual);
  return trozos;
}

/** Devuelve el texto en castellano, o null si no se ha podido traducir. */
export async function traducir(texto: string, idioma?: string): Promise<string | null> {
  const previo = memoria.get(texto);
  if (previo) return previo;
  const origen = idioma && /^[a-z]{2}$/.test(idioma) && idioma !== 'es' ? idioma : 'Autodetect';
  try {
    const partes: string[] = [];
    for (const trozo of trocear(texto)) {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trozo)}&langpair=${origen}|es`
      );
      const data = await res.json();
      const traducido: string | undefined = data?.responseData?.translatedText;
      if (Number(data?.responseStatus) !== 200 || !traducido || /^MYMEMORY|PLEASE SELECT/i.test(traducido)) return null;
      partes.push(traducido);
    }
    const resultado = partes.join(' ');
    memoria.set(texto, resultado);
    return resultado;
  } catch {
    return null;
  }
}

/** Si hay algo en la ficha que todavía no está en castellano. */
export const necesitaTraduccion = (p: Producto) =>
  !p.traducido && (Boolean(p.idiomaExtranjero) || otroAlfabeto(`${p.nombre} ${p.categoria} ${p.ingredientes}`));

/** Copia de la ficha en castellano. Si falla la traducción de algo, se deja como estaba. */
export async function traducirProducto(p: Producto): Promise<Producto> {
  const idioma = p.idiomaExtranjero;
  const pasar = async (texto: string) =>
    idioma || otroAlfabeto(texto) ? ((await traducir(texto, otroAlfabeto(texto) ? undefined : idioma)) ?? texto) : texto;

  const ingredientes = p.datosIncompletos ? null : await traducir(p.ingredientes, otroAlfabeto(p.ingredientes) ? undefined : idioma);
  const nombre = p.nombreExtranjero || otroAlfabeto(p.nombre) ? await pasar(p.nombre) : p.nombre;
  const categoria = otroAlfabeto(p.categoria) ? await pasar(p.categoria) : p.categoria;
  const traducidoBien = p.datosIncompletos || ingredientes !== null;

  return {
    ...p,
    nombre,
    categoria,
    ingredientes: ingredientes ?? p.ingredientes,
    ingredientesOriginales: ingredientes ? p.ingredientes : undefined,
    traducido: traducidoBien,
  };
}
