/**
 * Catálogo de productos reales por supermercado incluido en la app (Open Food Facts).
 * Se usa cuando el servidor propio no responde. Se genera con `node scripts/descargar-productos.mjs`.
 */
import datos from '../data/productosOff.json';
import { CADENAS } from '../data/cadenas';
import { Producto, PRODUCTOS } from '../data/productos';
import { evaluarCompatibilidad } from './compatibilidad';
import { aProducto } from './openFoodFacts';
import type { DietaId } from '../data/intolerancias';
import type { IntoleranciaId } from '../data/intolerancias';
import type { FiltrosDb, PaginaProductos } from './supabase';

const POR_PAGINA = 24;

type Crudo = any;

const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

interface Entrada {
  producto: Producto;
  cadenas: string[];
  categorias: string[];
  busqueda: string;
}

let indice: Entrada[] | null = null;

/** Se prepara la primera vez que se usa, para no frenar el arranque de la app. */
function catalogo(): Entrada[] {
  indice ??= (datos.productos as Crudo[]).map((c) => {
    const nombres = (c.cadenas as string[]).map((id) => CADENAS.find((x) => x.id === id)?.nombreCatalogo ?? id);
    const producto = aProducto(c, c.code, nombres);
    return {
      producto,
      cadenas: c.cadenas,
      categorias: c.categories_tags ?? [],
      busqueda: normalizar(`${producto.nombre} ${c.brands ?? ''} ${producto.categoria}`),
    };
  });
  return indice;
}

export const productoDelCatalogo = (ean: string) => catalogo().find((e) => e.producto.codigoBarras === ean)?.producto ?? null;

const VACIAS = new Set(['con', 'sin', 'del', 'los', 'las', 'para', 'gluten', 'lactosa', 'bio', 'eco', 'the']);
const palabrasDe = (nombre: string) => normalizar(nombre).split(/[^a-zñ]+/).filter((w) => w.length > 2 && !VACIAS.has(w)).map((w) => w.replace(/s$/, ''));

/**
 * Productos parecidos que sí encajan con el perfil. "Parecido" = misma categoría y alguna palabra
 * del nombre en común (las categorías solas son demasiado amplias: pan y arroz comparten una).
 */
export function alternativasAptas(
  producto: Producto,
  intolerancias: IntoleranciaId[],
  dietas: DietaId[],
  toleraSinLactosa: boolean,
  max = 8
): Producto[] {
  const palabras = palabrasDe(producto.nombre);
  if (palabras.length === 0) return [];
  const propia = catalogo().find((e) => e.producto.id === producto.id);
  const categoria = propia?.categorias.at(-1);
  return catalogo()
    .filter((e) => e.producto.id !== producto.id && (!categoria || e.categorias.includes(categoria)))
    .map((e) => {
      const suyas = palabrasDe(e.producto.nombre);
      // La primera palabra suele ser qué es ("galletas", "yogur"), así que pesa más
      const primera = suyas.includes(palabras[0]) ? 10 : 0;
      const comunes = palabras.filter((w) => suyas.includes(w)).length;
      // Fuera del catálogo las categorías pueden no coincidir: entonces manda la primera palabra
      const misma = Boolean(categoria) || e.producto.categoria === producto.categoria;
      return { p: e.producto, puntos: comunes > 0 && (misma || primera) ? primera + comunes : 0 };
    })
    .filter(
      ({ p, puntos }) =>
        puntos > 0 &&
        !p.datosIncompletos &&
        !p.sinVerificar &&
        evaluarCompatibilidad(p, intolerancias, dietas, toleraSinLactosa).estado === 'apto'
    )
    .sort((a, b) => b.puntos - a.puntos || Number(Boolean(b.p.imagen)) - Number(Boolean(a.p.imagen)))
    .slice(0, max)
    .map((x) => x.p);
}

/** Misma búsqueda que la del servidor, pero sobre el catálogo del móvil. */
export function consultarCatalogoLocal({
  texto,
  supermercadoId,
  categoriaTag,
  precioMax,
  nutriscore,
  orden = 'relevancia',
  intolerancias,
  excluirAlergenos = true,
  excluirTrazas = false,
  toleraSinLactosa = false,
  pagina = 1,
}: FiltrosDb): PaginaProductos {
  const palabras = normalizar(texto ?? '').split(/\s+/).filter(Boolean);
  const apta = (p: Producto) => {
    if (!excluirAlergenos || intolerancias.length === 0) return true;
    const estado = evaluarCompatibilidad(p, intolerancias, [], toleraSinLactosa).estado;
    if (estado === 'no_apto') return false;
    return !excluirTrazas || !p.trazas.some((t) => intolerancias.includes(t));
  };

  let lista = catalogo()
    .filter(
      (e) =>
        palabras.every((w) => e.busqueda.includes(w)) &&
        (!supermercadoId || e.cadenas.includes(supermercadoId)) &&
        (!categoriaTag || e.categorias.includes(categoriaTag)) &&
        (!nutriscore?.length || nutriscore.includes(e.producto.nutriscore ?? ''))
    )
    .map((e) => e.producto);

  // Los ejemplos genéricos de Libre van al final de las búsquedas sin filtros de tienda
  if (!supermercadoId && !categoriaTag && !nutriscore?.length) {
    lista = lista.concat(PRODUCTOS.filter((p) => palabras.every((w) => normalizar(`${p.nombre} ${p.categoria}`).includes(w))));
  }
  // El catálogo del móvil no tiene precios
  if (precioMax) lista = lista.filter((p) => p.precioAprox > 0 && p.precioAprox <= precioMax);
  lista = lista.filter(apta);

  if (orden === 'nombre') lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  else if (orden === 'nutriscore') lista.sort((a, b) => (a.nutriscore ?? 'z').localeCompare(b.nutriscore ?? 'z'));

  const desde = (pagina - 1) * POR_PAGINA;
  return { productos: lista.slice(desde, desde + POR_PAGINA), total: lista.length };
}
