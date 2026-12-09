/**
 * Descarga de Open Food Facts (datos ODbL, fotos CC BY-SA) los productos más consultados de cada
 * supermercado de España y los guarda en src/data/productosOff.json, que viaja dentro de la app.
 *
 *   node scripts/descargar-productos.mjs               (todas las cadenas)
 *   node scripts/descargar-productos.mjs aldi alcampo  (solo esas, conservando el resto)
 *
 * Open Food Facts limita las búsquedas (10 por minuto): por eso va despacio.
 */
import { readFileSync, writeFileSync } from 'node:fs';

/** id de cadena en la app → etiquetas de tienda posibles en Open Food Facts */
const CADENAS = {
  mercadona: ['mercadona'],
  carrefour: ['carrefour'],
  lidl: ['lidl'],
  bonpreu: ['bonpreu', 'bon-preu', 'esclat'],
  caprabo: ['caprabo'],
  condis: ['condis'],
  dia: ['dia'],
  aldi: ['aldi'],
  consum: ['consum'],
  alcampo: ['alcampo'],
  eroski: ['eroski'],
  elcorteingles: ['el-corte-ingles'],
};
const PAGINAS = 3;
const CAMPOS = [
  'code', 'lang', 'lc', 'ingredients_lc', 'product_name', 'product_name_es', 'brands', 'categories', 'categories_tags',
  'ingredients_text', 'ingredients_text_es', 'allergens_tags', 'traces_tags', 'ingredients_analysis_tags',
  'image_front_small_url', 'nutriscore_grade', 'nova_group', 'nutriments',
].join(',');
const CATEGORIAS = new Set(
  ['dairies', 'cheeses', 'yogurts', 'meats-and-their-products', 'fishes-and-their-products', 'breads', 'cereals-and-potatoes',
    'fruits-and-vegetables-based-foods', 'legumes-and-their-products', 'nuts-and-their-products', 'beverages',
    'plant-based-beverages', 'snacks', 'biscuits-and-cakes', 'sweet-snacks', 'cocoa-and-its-products', 'spreads', 'breakfasts',
    'desserts', 'meals', 'canned-foods', 'frozen-foods', 'sauces', 'condiments'].map((c) => `en:${c}`)
);
const NUTRIENTES = ['energy-kcal_100g', 'fat_100g', 'saturated-fat_100g', 'carbohydrates_100g', 'sugars_100g', 'fiber_100g', 'proteins_100g', 'salt_100g'];

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function pagina(tienda, numero) {
  const url =
    `https://es.openfoodfacts.org/cgi/search.pl?action=process&json=1&page_size=100&page=${numero}` +
    `&sort_by=unique_scans_n&fields=${CAMPOS}` +
    `&tagtype_0=countries&tag_contains_0=contains&tag_0=en:spain` +
    `&tagtype_1=stores&tag_contains_1=contains&tag_1=${tienda}`;
  for (let intento = 1; intento <= 5; intento++) {
    await esperar(7000);
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'app-intolerancias/1.0' }, signal: AbortSignal.timeout(60000) });
      const data = await res.json();
      return data.products ?? [];
    } catch (e) {
      console.log(`  ${tienda} p${numero}: intento ${intento} falló (${String(e.message).slice(0, 60)})`);
      await esperar(15000 * intento);
    }
  }
  return [];
}

/** Solo lo que la app necesita, para que el fichero ocupe poco. */
function recortar(p) {
  const salida = {};
  for (const [clave, valor] of Object.entries(p)) {
    if (valor === '' || valor == null || (Array.isArray(valor) && valor.length === 0)) continue;
    salida[clave] = valor;
  }
  if (salida.ingredients_text_es) delete salida.ingredients_text;
  if (salida.product_name_es) delete salida.product_name;
  if (salida.categories) salida.categories = salida.categories.split(',')[0];
  salida.categories_tags = (salida.categories_tags ?? []).filter((c) => CATEGORIAS.has(c));
  if (salida.nutriments) {
    salida.nutriments = Object.fromEntries(
      NUTRIENTES.filter((n) => typeof salida.nutriments[n] === 'number').map((n) => [n, +salida.nutriments[n].toFixed(2)])
    );
  }
  if (!/^[a-e]$/.test(salida.nutriscore_grade ?? '')) delete salida.nutriscore_grade;
  return salida;
}

const DESTINO = new URL('../src/data/productosOff.json', import.meta.url);
const pedidas = process.argv.slice(2);
const productos = new Map(
  pedidas.length ? JSON.parse(readFileSync(DESTINO, 'utf8')).productos.map((p) => [p.code, p]) : []
);
for (const [cadena, tiendas] of Object.entries(CADENAS)) {
  if (pedidas.length && !pedidas.includes(cadena)) continue;
  let total = 0;
  for (const tienda of tiendas) {
    for (let n = 1; n <= PAGINAS; n++) {
      const lote = await pagina(tienda, n);
      for (const p of lote) {
        // Sin nombre o sin foto no sirve para el catálogo
        if (!p.code || !(p.product_name_es || p.product_name) || !p.image_front_small_url) continue;
        const previo = productos.get(p.code) ?? { ...recortar(p), cadenas: [] };
        if (!previo.cadenas.includes(cadena)) previo.cadenas.push(cadena);
        productos.set(p.code, previo);
        total++;
      }
      if (lote.length < 100) break;
    }
    if (total > 0) break;
  }
  console.log(`${cadena}: ${total}`);
}

if (productos.size === 0) throw new Error('No se ha descargado nada; no se toca el fichero.');
writeFileSync(
  DESTINO,
  JSON.stringify({ fecha: new Date().toISOString().slice(0, 10), productos: [...productos.values()] })
);
console.log(`Guardados ${productos.size} productos.`);
