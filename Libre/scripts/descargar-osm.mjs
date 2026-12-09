/**
 * Descarga de OpenStreetMap (datos abiertos, licencia ODbL) los bares, restaurantes y tiendas de
 * alimentación de la provincia de Barcelona y los guarda en src/data/osmBarcelona.json, que viaja dentro de la app.
 * Así el mapa funciona aunque los servidores fallen. Para actualizar los datos:
 *
 *   node scripts/descargar-osm.mjs
 */
import { writeFileSync } from 'node:fs';

const SERVIDORES = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

async function consultar(consulta) {
  for (let intento = 0; intento < 3; intento++) {
    for (const url of SERVIDORES) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'User-Agent': 'osm-data-client/1.0', 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `data=${encodeURIComponent(consulta)}`,
          signal: AbortSignal.timeout(200_000),
        });
        const data = await res.json();
        if (!data.elements?.length || /error|timed out|out of memory/i.test(data.remark ?? '')) {
          throw new Error(data.remark ?? data.error ?? 'respuesta vacía');
        }
        console.log(`  ${new URL(url).host}: ${data.elements.length} elementos`);
        return data.elements;
      } catch (e) {
        console.log(`  ${new URL(url).host} falló: ${String(e.message).slice(0, 100)}`);
      }
    }
  }
  throw new Error('Ningún servidor respondió. Vuelve a intentarlo más tarde.');
}

const AREA = 'area["ISO3166-2"="ES-B"]->.p;';
const posicion = (el) => [+(el.lat ?? el.center.lat).toFixed(5), +(el.lon ?? el.center.lon).toFixed(5)];
const calle = (t) => [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(' ');
const id = (el) => `${el.type[0]}${el.id}`;
/** Etiqueta diet:* de OSM resumida: a = apto, d = dudoso, n = no, '' = sin dato */
const dieta = (v) => (v === 'yes' || v === 'only' ? 'a' : v === 'limited' ? 'd' : v === 'no' ? 'n' : '');
/** Quita los vacíos del final para que el fichero ocupe menos */
const recortar = (fila) => {
  while (fila.length && (fila[fila.length - 1] === '' || fila[fila.length - 1] === undefined)) fila.pop();
  return fila.map((v) => v ?? '');
};

const TIENDAS = 'supermarket|convenience|bakery|pastry|confectionery|chocolate|deli|health_food|organic|dairy|greengrocer|farm|frozen_food|ice_cream|nutrition_supplements';
const LOCALES = 'restaurant|cafe|fast_food|bar|pub|ice_cream|food_court|biergarten';
const SI = '~"^(yes|only|limited)$"';

/** Sin etiqueta en OSM, el propio nombre del local puede decirlo ("Pastelería Sin Gluten…"). */
const segunNombre = (nombre = '') => {
  const n = nombre.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const vegano = /vegan/.test(n);
  return {
    gluten: /sin gluten|sense gluten|gluten ?free|celiac/.test(n),
    lactosa: /sin lactosa|sense lactosa|lactose ?free/.test(n),
    vegano,
    vegetariano: vegano || /vegetari/.test(n),
  };
};
/** [gluten, lactosa, vegano, vegetariano] */
const dietas = (t) => {
  const n = segunNombre(t.name);
  return [
    dieta(t['diet:gluten_free']) || (n.gluten ? 'a' : ''),
    dieta(t['diet:lactose_free']) || (n.lactosa ? 'a' : ''),
    dieta(t['diet:vegan']) || (n.vegano ? 'a' : ''),
    dieta(t['diet:vegetarian']) || (n.vegetariano ? 'a' : ''),
  ];
};
const web = (t) => t.website ?? t['contact:website'];

console.log('Tiendas…');
const supers = await consultar(
  `[out:json][timeout:180];${AREA}(nwr["shop"~"^(${TIENDAS})$"](area.p);nwr["shop"]["diet:gluten_free"${SI}](area.p);nwr["shop"]["diet:lactose_free"${SI}](area.p);nwr["shop"]["diet:vegan"${SI}](area.p););out center tags;`
);
console.log('Restaurantes…');
const rests = await consultar(
  `[out:json][timeout:180];${AREA}nwr["amenity"~"^(${LOCALES})$"]["name"](area.p);out center tags;`
);

const datos = {
  fecha: new Date().toISOString().slice(0, 10),
  // [id, lat, lon, nombre, marca, operador, calle, ciudad, horario, tipo, gluten, lactosa, vegano, vegetariano, web]
  supermercados: supers
    .filter((el) => el.tags?.name || el.tags?.brand)
    .map((el) => {
      const t = el.tags;
      return recortar([id(el), ...posicion(el), t.name, t.brand, t.operator, calle(t), t['addr:city'], t.opening_hours, t.shop, ...dietas(t), web(t)]);
    }),
  // [id, lat, lon, nombre, cocina, calle, ciudad, teléfono, web, gluten, lactosa, vegano, vegetariano, horario, tipo]
  restaurantes: rests.map((el) => {
    const t = el.tags ?? {};
    return recortar([
      id(el),
      ...posicion(el),
      t.name,
      t.cuisine?.split(';')[0].replaceAll('_', ' '),
      calle(t),
      t['addr:city'],
      t.phone ?? t['contact:phone'],
      web(t),
      ...dietas(t),
      t.opening_hours,
      t.amenity,
    ]);
  }),
};

const destino = new URL('../src/data/osmBarcelona.json', import.meta.url);
writeFileSync(destino, JSON.stringify(datos));
console.log(`Guardado: ${datos.supermercados.length} tiendas y ${datos.restaurantes.length} bares y restaurantes.`);
