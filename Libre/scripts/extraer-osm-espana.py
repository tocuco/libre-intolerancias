"""
Extrae de OpenStreetMap (datos abiertos, licencia ODbL) los bares, restaurantes y tiendas de
alimentación de TODA ESPAÑA y los guarda en src/data/osm/, una casilla de 1° x 1° por fichero.
Esos ficheros viajan dentro de la app y solo se leen cuando el mapa mira esa casilla.

Se parte del fichero completo de España de Geofabrik (la vía recomendada por OpenStreetMap para
datos masivos; no se consulta a los servidores Overpass):

    1. Descargar https://download.geofabrik.de/europe/spain/spain-latest.osm.pbf  (~1,3 GB)
    2. pip install osmium
    3. python scripts/extraer-osm-espana.py RUTA/spain-latest.osm.pbf

Al terminar genera:
    src/data/osm/<lat>_<lon>.json   los datos de cada casilla
    src/data/osm/indice.json        la lista de casillas con sus límites y cuántos locales tienen
    src/lib/osmCargadores.ts        la lista de ficheros que necesita la app al compilar
"""
import json
import math
import os
import re
import sys
import unicodedata
from collections import defaultdict
from datetime import date
from pathlib import Path

import osmium

TIENDAS = set(
    "supermarket|convenience|bakery|pastry|confectionery|chocolate|deli|health_food|organic|dairy|"
    "greengrocer|farm|frozen_food|ice_cream|nutrition_supplements".split("|")
)
LOCALES = set("restaurant|cafe|fast_food|bar|pub|ice_cream|food_court|biergarten".split("|"))
SI = {"yes", "only", "limited"}

# Posiciones de todos los nodos: se guardan en disco (en RAM no caben en un PC normal)
import tempfile
CACHE_NODOS = str(Path(tempfile.gettempdir()) / 'libre-nodos.cache')

RAIZ = Path(__file__).resolve().parent.parent
# La actualización semanal genera los datos en otra carpeta para publicarlos sin tocar el código
DESTINO = Path(os.environ.get("LIBRE_DESTINO") or RAIZ / "src" / "data" / "osm")


def dieta(v):
    """Etiqueta diet:* de OSM resumida: a = apto, d = dudoso, n = no, '' = sin dato"""
    return "a" if v in ("yes", "only") else "d" if v == "limited" else "n" if v == "no" else ""


def sin_tildes(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn").lower()


def segun_nombre(nombre):
    """Sin etiqueta en OSM, el propio nombre del local puede decirlo ("Pastelería Sin Gluten…")."""
    n = sin_tildes(nombre or "")
    vegano = "vegan" in n
    return {
        "gluten": bool(re.search(r"sin gluten|sense gluten|gluten ?free|celiac", n)),
        "lactosa": bool(re.search(r"sin lactosa|sense lactosa|lactose ?free", n)),
        "vegano": vegano,
        "vegetariano": vegano or "vegetari" in n,
    }


def dietas(t):
    n = segun_nombre(t.get("name"))
    return [
        dieta(t.get("diet:gluten_free")) or ("a" if n["gluten"] else ""),
        dieta(t.get("diet:lactose_free")) or ("a" if n["lactosa"] else ""),
        dieta(t.get("diet:vegan")) or ("a" if n["vegano"] else ""),
        dieta(t.get("diet:vegetarian")) or ("a" if n["vegetariano"] else ""),
    ]


def calle(t):
    return " ".join(x for x in (t.get("addr:street"), t.get("addr:housenumber")) if x)


def web(t):
    return t.get("website") or t.get("contact:website")


def recortar(fila):
    """Quita los vacíos del final para que el fichero ocupe menos."""
    fila = ["" if v is None else v for v in fila]
    while fila and fila[-1] == "":
        fila.pop()
    return fila


def centro(o):
    """Posición de un nodo, o centro de un camino (media de sus puntos)."""
    if isinstance(o, osmium.osm.Node):
        return (o.location.lat, o.location.lon) if o.location.valid() else None
    pts = [(n.lat, n.lon) for n in o.nodes if n.location.valid()]
    if not pts:
        return None
    return (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))


def punto_mas_denso(filas):
    """Centro de la zona de 0,1° con más locales (normalmente, la ciudad principal de la casilla)."""
    zonas = defaultdict(list)
    for f in filas:
        zonas[(math.floor(f[1] * 10), math.floor(f[2] * 10))].append(f)
    mayor = max(zonas.values(), key=len)
    return (round(sum(f[1] for f in mayor) / len(mayor), 3), round(sum(f[2] for f in mayor) / len(mayor), 3))


def main(pbf):
    casillas = defaultdict(lambda: {"supermercados": [], "restaurantes": []})
    leidos = 0
    fp = osmium.FileProcessor(pbf, osmium.osm.NODE | osmium.osm.WAY).with_locations(f'sparse_file_array,{CACHE_NODOS}').with_filter(
        osmium.filter.KeyFilter("amenity", "shop")
    )
    for o in fp:
        leidos += 1
        if leidos % 200000 == 0:
            print(f"  {leidos} elementos revisados…", flush=True)
        t = {x.k: x.v for x in o.tags}
        amenity, shop = t.get("amenity"), t.get("shop")
        es_local = amenity in LOCALES and t.get("name")
        es_tienda = shop and (
            shop in TIENDAS
            or t.get("diet:gluten_free") in SI
            or t.get("diet:lactose_free") in SI
            or t.get("diet:vegan") in SI
        )
        if not (es_local or es_tienda):
            continue
        pos = centro(o)
        if pos is None:
            continue
        lat, lon = round(pos[0], 5), round(pos[1], 5)
        ident = ("n" if isinstance(o, osmium.osm.Node) else "w") + str(o.id)
        clave = f"{math.floor(lat)}_{math.floor(lon)}"
        if es_tienda and (t.get("name") or t.get("brand")):
            casillas[clave]["supermercados"].append(
                recortar([ident, lat, lon, t.get("name"), t.get("brand"), t.get("operator"), calle(t),
                          t.get("addr:city"), t.get("opening_hours"), shop, *dietas(t), web(t)])
            )
        if es_local:
            cocina = (t.get("cuisine") or "").split(";")[0].replace("_", " ") or None
            casillas[clave]["restaurantes"].append(
                recortar([ident, lat, lon, t.get("name"), cocina, calle(t), t.get("addr:city"),
                          t.get("phone") or t.get("contact:phone"), web(t), *dietas(t),
                          t.get("opening_hours"), amenity])
            )

    DESTINO.mkdir(parents=True, exist_ok=True)
    for viejo in DESTINO.glob("*.json"):
        viejo.unlink()
    hoy = date.today().isoformat()
    indice, tot_t, tot_r = [], 0, 0
    for clave, d in sorted(casillas.items()):
        d["fecha"] = hoy
        (DESTINO / f"{clave}.json").write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        la, lo = (int(x) for x in clave.split("_"))
        fila = {"cod": clave, "sur": la, "norte": la + 1, "oeste": lo, "este": lo + 1,
                "tiendas": len(d["supermercados"]), "locales": len(d["restaurantes"]), "fecha": hoy}
        # Punto con más locales de la casilla: ahí se pinta su círculo cuando el mapa está lejos
        for nombre, letra in (("restaurantes", "l"), ("supermercados", "t")):
            if d[nombre]:
                fila[letra + "lat"], fila[letra + "lon"] = punto_mas_denso(d[nombre])
        indice.append(fila)
        tot_t += len(d["supermercados"])
        tot_r += len(d["restaurantes"])
    (DESTINO / "indice.json").write_text(json.dumps(indice, separators=(",", ":")), encoding="utf-8")
    if os.environ.get("LIBRE_DESTINO"):
        print(f"Listo: {len(indice)} casillas, {tot_t} tiendas y {tot_r} bares y restaurantes.")
        return
    lineas = "\n".join(f"  '{p['cod']}': () => require('../data/osm/{p['cod']}.json')," for p in indice)
    (RAIZ / "src" / "lib" / "osmCargadores.ts").write_text(
        "// GENERADO por scripts/extraer-osm-espana.py: no editar a mano.\n"
        "// Metro necesita saber los ficheros al compilar; cada casilla se lee solo cuando el mapa la necesita.\n"
        "/* eslint-disable @typescript-eslint/no-require-imports */\n"
        "export const CARGADORES: Record<string, () => unknown> = {\n" + lineas + "\n};\n",
        encoding="utf-8",
    )
    print(f"Listo: {len(indice)} casillas, {tot_t} tiendas y {tot_r} bares y restaurantes.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Uso: python scripts/extraer-osm-espana.py RUTA/spain-latest.osm.pbf")
    main(sys.argv[1])
