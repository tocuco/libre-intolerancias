import { DietaId, IntoleranciaId } from '../data/intolerancias';
import { Producto } from '../data/productos';
import { limpiarTexto } from './texto';
import { otroAlfabeto } from './traducir';
import { calcularNutriScore } from './nutriscore';

/**
 * Mapeo aproximado entre las etiquetas de alérgenos de Open Food Facts
 * y nuestras IntoleranciaId. Es deliberadamente conservador: si hay duda,
 * no se marca, y el producto queda como "sin datos suficientes".
 */
const MAPEO_ALERGENOS: Record<string, IntoleranciaId> = {
  'en:gluten': 'gluten',
  'en:milk': 'lactosa',
  'en:eggs': 'huevo',
  'en:fish': 'pescado',
  'en:crustaceans': 'marisco',
  'en:molluscs': 'marisco',
  'en:nuts': 'frutos_secos',
  'en:soybeans': 'soja',
  'en:peanuts': 'cacahuete',
  'en:sesame-seeds': 'sesamo',
  'en:mustard': 'mostaza',
  'en:celery': 'apio',
  'en:sulphur-dioxide-and-sulphites': 'sulfitos',
  'en:lupin': 'altramuces',
};

/** De la más concreta a la más general: gana la primera que tenga el producto. */
const CATEGORIAS_ES: [string, string][] = [
  ['cheeses', 'Quesos'], ['yogurts', 'Yogures'], ['plant-based-beverages', 'Bebidas vegetales'], ['breads', 'Pan'],
  ['biscuits-and-cakes', 'Galletas y bollería'], ['cocoa-and-its-products', 'Cacao y chocolate'], ['spreads', 'Untables'],
  ['sauces', 'Salsas'], ['frozen-foods', 'Congelados'], ['canned-foods', 'Conservas'], ['breakfasts', 'Desayunos'],
  ['desserts', 'Postres'], ['meals', 'Platos preparados'], ['meats-and-their-products', 'Carnes'],
  ['fishes-and-their-products', 'Pescado'], ['legumes-and-their-products', 'Legumbres'],
  ['nuts-and-their-products', 'Frutos secos'], ['dairies', 'Lácteos'], ['sweet-snacks', 'Dulces'], ['snacks', 'Aperitivos'],
  ['cereals-and-potatoes', 'Cereales y patatas'], ['fruits-and-vegetables-based-foods', 'Frutas y verduras'],
  ['beverages', 'Bebidas'], ['condiments', 'Condimentos'],
];

/** La categoría escrita a mano llega en cualquier idioma: se usan las etiquetas normalizadas. */
const categoriaEnCastellano = (etiquetas: string[]) =>
  CATEGORIAS_ES.find(([tag]) => etiquetas.includes(`en:${tag}`))?.[1] ?? 'Alimentación';

export function aProducto(p: any, codigoBarras: string, supermercados: string[] = []): Producto {
  const alergenosTags: string[] = p.allergens_tags ?? [];
  const trazasTags: string[] = p.traces_tags ?? [];

  const alergenos = alergenosTags
    .map((t) => MAPEO_ALERGENOS[t])
    .filter((x): x is IntoleranciaId => Boolean(x));
  const trazas = trazasTags
    .map((t) => MAPEO_ALERGENOS[t])
    .filter((x): x is IntoleranciaId => Boolean(x));

  const analisis: string[] = p.ingredients_analysis_tags ?? [];
  const dietas: DietaId[] = [];
  const noCumple: DietaId[] = [];
  if (analisis.includes('en:vegan')) dietas.push('vegano');
  if (analisis.includes('en:vegetarian')) dietas.push('vegetariano');
  if (analisis.includes('en:non-vegan')) noCumple.push('vegano');
  if (analisis.includes('en:non-vegetarian')) noCumple.push('vegetariano');

  // Primero la ficha en castellano; si no existe, la que haya (y se marca para traducirla)
  const enCastellano = limpiarTexto(p.ingredients_text_es);
  const ingredientes = enCastellano || limpiarTexto(p.ingredients_text);
  const idioma: string = p.ingredients_lc || p.lc || p.lang || '?';
  const extranjero = Boolean(ingredientes) && (otroAlfabeto(ingredientes) || (!enCastellano && idioma !== 'es'));
  const nombreEs = limpiarTexto(p.product_name_es);

  const n = p.nutriments ?? {};
  const num = (v: unknown) => (typeof v === 'number' ? v : undefined);
  const nutricion =
    num(n['energy-kcal_100g']) != null || num(n.sugars_100g) != null || num(n.proteins_100g) != null
      ? {
          kcal: num(n['energy-kcal_100g']),
          grasas: num(n.fat_100g),
          saturadas: num(n['saturated-fat_100g']),
          hidratos: num(n.carbohydrates_100g),
          azucares: num(n.sugars_100g),
          fibra: num(n.fiber_100g),
          proteinas: num(n.proteins_100g),
          sal: num(n.salt_100g),
        }
      : undefined;
  const oficial = /^[a-e]$/.test(p.nutriscore_grade ?? '') ? (p.nutriscore_grade as string) : undefined;
  const calculado = !oficial && nutricion ? calcularNutriScore(nutricion, (p.categories_tags ?? []).join(' ')) : undefined;

  return {
    id: `off-${codigoBarras}`,
    idiomaExtranjero: extranjero ? (otroAlfabeto(ingredientes) && idioma === 'es' ? '?' : idioma) : undefined,
    nombreExtranjero: !nombreEs && (p.lang || p.lc || 'es') !== 'es',
    dietas,
    noCumple,
    nutricion,
    nutriscore: oficial ?? calculado ?? undefined,
    nutriscoreEstimado: Boolean(calculado),
    nova: num(p.nova_group),
    // Sin ingredientes no se puede comprobar nada: el veredicto nunca será "apto"
    datosIncompletos: !ingredientes,
    nombre: nombreEs || limpiarTexto(p.product_name) || 'Producto sin nombre',
    categoria: categoriaEnCastellano(p.categories_tags ?? []),
    codigoBarras,
    ingredientes: ingredientes || 'Ingredientes no disponibles.',
    alergenos: [...new Set(alergenos)],
    trazas: [...new Set(trazas)],
    precioAprox: 0,
    calidad: 3,
    supermercados,
    imagen: p.image_front_small_url || p.image_small_url || undefined,
    fotoGrande: p.image_front_url || p.image_front_small_url?.replace('.200.jpg', '.400.jpg') || undefined,
    fuente: 'Open Food Facts (comunidad, sin verificar por Libre)',
    fechaVerificacion: 'Desconocida',
  };
}

export async function buscarEnOpenFoodFacts(codigoBarras: string): Promise<Producto | null> {
  try {
    const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${codigoBarras}.json?lc=es`);
    const data = await res.json();
    if (data.status !== 1 || !data.product) return null;
    return aProducto(data.product, codigoBarras);
  } catch {
    return null;
  }
}

/** Etiquetas OFF de alérgeno que excluimos al buscar productos aptos (solo las que OFF conoce). */
const EXCLUSION_OFF: Partial<Record<IntoleranciaId, string[]>> = {
  gluten: ['gluten'],
  lactosa: ['milk'],
  huevo: ['eggs'],
  pescado: ['fish'],
  marisco: ['crustaceans', 'molluscs'],
  frutos_secos: ['nuts'],
  soja: ['soybeans'],
  cacahuete: ['peanuts'],
  sesamo: ['sesame-seeds'],
  mostaza: ['mustard'],
  apio: ['celery'],
  sulfitos: ['sulphur-dioxide-and-sulphites'],
  altramuces: ['lupin'],
};

const CAMPOS_OFF =
  'code,lang,lc,ingredients_lc,product_name,product_name_es,categories,ingredients_text,ingredients_text_es,allergens_tags,traces_tags,ingredients_analysis_tags,image_front_small_url,image_small_url,nutriscore_grade,nova_group,nutriments,categories_tags';

export interface PaginaProductos {
  productos: Producto[];
  total: number;
}

/**
 * Productos de Open Food Facts vendidos en una cadena (España), excluyendo los alérgenos
 * declarados de las intolerancias del usuario. Solo cubre lo que la comunidad ha subido.
 */
export function buscarProductosCadena(
  tagCadena: string,
  intolerancias: IntoleranciaId[],
  pagina = 1
): Promise<PaginaProductos> {
  return buscarOFF({ tagCadena, intolerancias, pagina });
}

/** Busca por texto libre en toda la base de Open Food Facts de España. */
export function buscarProductosTexto(
  texto: string,
  intolerancias: IntoleranciaId[],
  pagina = 1
): Promise<PaginaProductos> {
  return buscarOFF({ texto, intolerancias, pagina });
}

async function buscarOFF({
  tagCadena,
  texto,
  intolerancias,
  pagina,
}: {
  tagCadena?: string;
  texto?: string;
  intolerancias: IntoleranciaId[];
  pagina: number;
}): Promise<PaginaProductos> {
  const params = new URLSearchParams({
    action: 'process',
    json: '1',
    page_size: '24',
    page: String(pagina),
    sort_by: 'unique_scans_n',
    fields: CAMPOS_OFF,
  });
  if (texto) params.append('search_terms', texto);
  let i = 0;
  const filtro = (tipo: string, modo: 'contains' | 'does_not_contain', valor: string) => {
    params.append(`tagtype_${i}`, tipo);
    params.append(`tag_contains_${i}`, modo);
    params.append(`tag_${i}`, valor);
    i++;
  };
  if (tagCadena) filtro('stores', 'contains', tagCadena);
  filtro('countries', 'contains', 'en:spain');
  const excluidos = new Set(intolerancias.flatMap((t) => EXCLUSION_OFF[t] ?? []));
  excluidos.forEach((a) => filtro('allergens', 'does_not_contain', `en:${a}`));

  const res = await fetch(`https://es.openfoodfacts.org/cgi/search.pl?${params.toString()}`);
  const data = await res.json();
  const productos: Producto[] = (data.products ?? [])
    .filter((p: { code?: string; product_name?: string }) => p.code && p.product_name)
    .map((p: { code: string }) => aProducto(p, p.code, tagCadena ? [tagCadena] : []));
  return { productos, total: Number(data.count ?? productos.length) };
}
