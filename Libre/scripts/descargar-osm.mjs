/**
 * Descarga de OpenStreetMap (datos abiertos, licencia ODbL) los supermercados y restaurantes de la
 * provincia de Barcelona y los guarda en src/data/osmBarcelona.json, que viaja dentro de la app.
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

console.log('Supermercados…');
const supers = await consultar(
  `[out:json][timeout:180];${AREA}(nwr["shop"="supermarket"](area.p);nwr["shop"="convenience"]["brand"](area.p););out center tags;`
);
console.log('Restaurantes…');
const rests = await consultar(
  `[out:json][timeout:180];${AREA}nwr["amenity"~"^(restaurant|cafe|fast_food)$"]["name"](area.p);out center tags;`
);

const datos = {
  fecha: new Date().toISOString().slice(0, 10),
  // [id, lat, lon, nombre, marca, operador, calle, ciudad, horario]
  supermercados: supers.map((el) => {
    const t = el.tags ?? {};
    return recortar([id(el), ...posicion(el), t.name, t.brand, t.operator, calle(t), t['addr:city'], t.opening_hours]);
  }),
  // [id, lat, lon, nombre, cocina, calle, ciudad, teléfono, web, gluten, lactosa, vegano, vegetariano]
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
      t.website ?? t['contact:website'],
      dieta(t['diet:gluten_free']),
      dieta(t['diet:lactose_free']),
      dieta(t['diet:vegan']),
      dieta(t['diet:vegetarian']),
    ]);
  }),
};

const destino = new URL('../src/data/osmBarcelona.json', import.meta.url);
writeFileSync(destino, JSON.stringify(datos));
console.log(`Guardado: ${datos.supermercados.length} supermercados y ${datos.restaurantes.length} restaurantes.`);
