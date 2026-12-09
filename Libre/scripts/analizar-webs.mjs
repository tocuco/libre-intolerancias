/**
 * Visita la web pública de los locales de src/data/osmBarcelona.json y busca menciones de opciones
 * sin gluten, sin lactosa, veganas y vegetarianas. Guarda el resultado en src/data/webBarcelona.json.
 * Mismo método que crawler-restaurantes/analizar.mjs, pero sin necesitar servidor.
 *
 *   node scripts/analizar-webs.mjs
 *
 * Es orientativo: la app lo muestra como "según su web" y pide confirmarlo en el local.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const EN_PARALELO = 16;
const AGENTE = 'Mozilla/5.0 (compatible; analizador-cartas/1.0)';
/** Redes y agregadores: su texto no habla de un local concreto */
const IGNORAR = /facebook|instagram|twitter|tiktok|youtube|google\.|goo\.gl|tripadvisor|thefork|eltenedor|justeat|just-eat|glovo|ubereats|linktr\.ee|wikipedia|booking\./i;

const FRASES = {
  gluten: ['sin gluten', 'sense gluten', 'gluten free', 'gluten-free', 'libre de gluten', 'apto para celiac', 'apte per a celiac'],
  lactosa: ['sin lactosa', 'sense lactosa', 'lactose free', 'lactose-free', 'libre de lactosa'],
  vegano: ['opciones veganas', 'opcions veganes', 'platos veganos', 'plats vegans', 'menu vegano', 'menu vega ', 'vegan options', 'vegano', 'vegana', 'vegan '],
  vegetariano: ['vegetariano', 'vegetariana', 'vegetarians', 'vegetarian ', 'opcions vegetarianes', 'menu vegetaria'],
};
/** Si lo niegan, no se marca */
const NEGACIONES = /(no (apto|disponemos|tenemos|ofrecemos|podemos garantizar)|no (tenim|oferim|podem garantir))[^.]{0,60}(gluten|celiac|lactosa|vegan)/;

const normalizar = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[·•]/g, '').toLowerCase();

const aTexto = (html) =>
  normalizar(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&[a-z]+;/gi, ' ')
      .replace(/\s+/g, ' ')
      .slice(0, 80000)
  );

async function traer(url) {
  const res = await fetch(url, { headers: { 'User-Agent': AGENTE }, signal: AbortSignal.timeout(10000) });
  if (!res.ok || !/text\/html/.test(res.headers.get('content-type') ?? '')) return '';
  return (await res.text()).slice(0, 600000);
}

function enlaces(html, base) {
  const salida = new Set();
  for (const m of html.matchAll(/href=["']([^"'#]+)["']/gi)) {
    if (salida.size >= 2) break;
    if (!/(carta|menu|alergen|allergen|intoleran|celiac)/i.test(m[1]) || /\.(pdf|jpe?g|png|css|js)(\?|$)/i.test(m[1])) continue;
    try {
      const u = new URL(m[1], base);
      if (u.hostname === new URL(base).hostname) salida.add(u.href);
    } catch {
      // enlace mal escrito
    }
  }
  return [...salida];
}

async function analizar(url) {
  const html = await traer(url);
  if (!html) return '';
  let texto = aTexto(html);
  for (const extra of enlaces(html, url)) {
    try {
      texto += ' . ' + aTexto(await traer(extra));
    } catch {
      // una página interior que falla no invalida el resto
    }
  }
  if (NEGACIONES.test(texto)) return '';
  // g = gluten, l = lactosa, v = vegano, t = vegetariano
  return Object.entries(FRASES)
    .filter(([, frases]) => frases.some((f) => texto.includes(f)))
    .map(([id]) => ({ gluten: 'g', lactosa: 'l', vegano: 'v', vegetariano: 't' })[id])
    .join('');
}

const datos = JSON.parse(readFileSync(new URL('../src/data/osmBarcelona.json', import.meta.url), 'utf8'));
/** web → ids de los locales que la comparten (las cadenas repiten la misma) */
const webs = new Map();
for (const [filas, columna] of [[datos.restaurantes, 8], [datos.supermercados, 14]]) {
  for (const f of filas) {
    let web = String(f[columna] ?? '').split(';')[0].trim();
    if (!web || IGNORAR.test(web)) continue;
    if (!/^https?:\/\//i.test(web)) web = `https://${web}`;
    webs.set(web, [...(webs.get(web) ?? []), f[0]]);
  }
}

console.log(`${webs.size} webs por revisar…`);
const resultado = {};
const cola = [...webs];
let hechas = 0;
let fallos = 0;
await Promise.all(
  Array.from({ length: EN_PARALELO }, async () => {
    while (cola.length) {
      const [web, ids] = cola.pop();
      try {
        const marcas = await analizar(web);
        if (marcas) for (const id of ids) resultado[id] = marcas;
      } catch {
        fallos++;
      }
      if (++hechas % 250 === 0) console.log(`  ${hechas}/${webs.size}`);
    }
  })
);

writeFileSync(new URL('../src/data/webBarcelona.json', import.meta.url), JSON.stringify(resultado));
const cuenta = (letra) => Object.values(resultado).filter((m) => m.includes(letra)).length;
console.log(
  `Locales con menciones: ${Object.keys(resultado).length} (sin gluten ${cuenta('g')}, sin lactosa ${cuenta('l')}, vegano ${cuenta('v')}, vegetariano ${cuenta('t')}). Webs sin respuesta: ${fallos}`
);
process.exit(0);
