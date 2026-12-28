"""
Las cinco mascotas de Libre: criaturas peludas originales, modeladas y renderizadas en Blender.

    blender --background --python scripts/mascotas-blender.py -- [--solo nube] [--estados neutral,feliz] [--res 420] [--out CARPETA]

Genera en assets/mascotas/:
    <mascota>_<estado>.webp       una imagen por expresión, con fondo transparente
    <mascota>_acc_<nombre>.webp   cada complemento como capa que se superpone
"""
import math
import random
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

RAIZ = Path(__file__).resolve().parent.parent
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def arg(nombre, defecto=None):
    return ARGS[ARGS.index(nombre) + 1] if nombre in ARGS else defecto


DESTINO = Path(arg("--out", str(RAIZ / "assets" / "mascotas")))
RES = int(arg("--res", "420"))
ESTADOS = ["neutral", "parpadeo", "mira_izq", "mira_der", "feliz", "triste", "enfadado", "sorprendido", "pensando", "celebrando"]
ACCESORIOS = ["gafas", "gorro", "lazo", "corona", "bufanda"]


def hexa(h):
    """#rrggbb (sRGB) a color lineal."""
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


# ---------------------------------------------------------------- personajes
def E(c, r, color, rot=0.0, pelo=None):
    """Elipsoide: centro, radios, color, giro (grados, en el plano de frente) y largo de pelo."""
    return {"c": c, "r": r, "color": color, "rot": rot, "pelo": pelo}


def pareja(c, r, color, rot=0.0, pelo=None):
    return [E(c, r, color, rot, pelo), E((-c[0], c[1], c[2]), r, color, -rot, pelo)]


def cadena(a, b, radio, color, n=7, pelo=None):
    return [E(tuple(a[k] + (b[k] - a[k]) * i / (n - 1) for k in range(3)), (radio,) * 3, color, 0, pelo) for i in range(n)]


def espejo(piezas):
    return piezas + [{**p, "c": (-p["c"][0], p["c"][1], p["c"][2]), "rot": -p["rot"]} for p in piezas]


PERSONAJES = {
    "nube": {
        "color": "#ff8cc0", "tripa": "#ffd3e8", "iris": "#7a3fc4", "pelo": 0.125, "semilla": 11,
        "cuerpo": [E((0, 0, 1.00), (0.80, 0.70, 0.78), "#ff8cc0")],
        "extras": pareja((0.52, 0.02, 1.70), (0.24, 0.17, 0.24), "#ff77b4")
        + pareja((0.52, -0.12, 1.70), (0.13, 0.08, 0.13), "#c99bf5", pelo=0.06)
        + [E((0.02, -0.05, 1.82), (0.12, 0.12, 0.17), "#ffa8d1", 25, 0.17),
           E((0.14, -0.05, 1.80), (0.09, 0.09, 0.14), "#ffa8d1", 45, 0.15)],
        "colmillos": [],
    },
    "brote": {
        "color": "#6fd04a", "tripa": "#c9f27a", "iris": "#1f7fb8", "pelo": 0.115, "semilla": 23,
        "cuerpo": [E((0, 0, 0.98), (0.75, 0.66, 0.80), "#6fd04a"), E((0, 0.02, 0.62), (0.80, 0.68, 0.50), "#22a99a")],
        "extras": espejo(cadena((0.30, 0.02, 1.68), (0.55, 0.02, 2.02), 0.065, "#1f9c92", pelo=0.07)
                         + [E((0.58, 0.02, 2.06), (0.16, 0.16, 0.16), "#22b3a4", 0, 0.12)])
        + cadena((0.55, 0.35, 0.45), (1.00, 0.35, 0.75), 0.10, "#1f9c92", pelo=0.10),
        "colmillos": [-0.09, 0.09],
    },
    "mora": {
        "color": "#a77cf0", "tripa": "#e2d0ff", "iris": "#d2418f", "pelo": 0.12, "semilla": 37,
        "cuerpo": [E((0, 0, 1.00), (0.77, 0.68, 0.80), "#a77cf0")],
        "extras": espejo(
            [E((0.50, 0.02, 1.66), (0.23, 0.16, 0.23), "#9a6be8", -28),
             E((0.58, 0.02, 1.84), (0.15, 0.11, 0.17), "#9a6be8", -30),
             E((0.64, 0.02, 1.98), (0.07, 0.07, 0.10), "#8a58dd", -30),
             E((0.52, -0.13, 1.72), (0.11, 0.07, 0.15), "#ff9fce", -28, 0.05)])
        + [E((0.82, 0.30, 0.55), (0.24, 0.24, 0.24), "#c9a6ff", 0, 0.19),
           E((0.62, 0.32, 0.45), (0.16, 0.16, 0.16), "#a77cf0")],
        "colmillos": [0.10],
    },
    "gota": {
        "color": "#3f8fe0", "tripa": "#a8dcff", "iris": "#1b4f9c", "pelo": 0.13, "semilla": 41,
        "cuerpo": [E((0, 0, 0.92), (0.80, 0.70, 0.74), "#3f8fe0"), E((0, 0, 1.36), (0.58, 0.55, 0.52), "#3f8fe0")],
        "extras": pareja((0.48, 0.02, 1.72), (0.14, 0.11, 0.16), "#3577c8", -35)
        + cadena((0.00, -0.02, 1.84), (0.10, -0.02, 2.04), 0.085, "#6fb4f5", 5, 0.11)
        + cadena((0.10, -0.02, 2.04), (0.28, -0.02, 2.02), 0.065, "#6fb4f5", 5, 0.09),
        "colmillos": [],
    },
    "chispa": {
        "color": "#7fa8f5", "tripa": "#ffc4e1", "iris": "#0e8a7d", "pelo": 0.12, "semilla": 53,
        "cuerpo": [E((0, 0, 1.00), (0.78, 0.68, 0.79), "#7fa8f5"), E((0, 0.03, 0.55), (0.76, 0.66, 0.45), "#b48ef2")],
        "extras": espejo(
            cadena((0.45, 0.02, 1.68), (0.86, 0.02, 1.78), 0.14, "#ff86c0")
            + cadena((0.86, 0.02, 1.78), (1.00, 0.02, 1.38), 0.13, "#ff86c0")),
        "colmillos": [-0.11],
    },
}

OJO_X, OJO_Z, OJO_R = 0.30, 1.29, 0.27
BOCA_Z = 0.86


def extremidades(color, celebra):
    brazos = (pareja((0.82, -0.08, 1.26), (0.17, 0.19, 0.32), color, -40) if celebra
              else pareja((0.83, -0.24, 0.74), (0.18, 0.21, 0.29), color, 30))
    pies = pareja((0.36, -0.16, 0.16), (0.25, 0.32, 0.17), color, 0, 0.08)
    return brazos + pies


# ---------------------------------------------------------------- escena
def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def objeto(nombre, datos, material=None):
    o = bpy.data.objects.new(nombre, datos)
    bpy.context.scene.collection.objects.link(o)
    if material:
        datos.materials.append(material)
    return o


def material(nombre, color, rugosidad=0.5, emision=0.0, metal=0.0, atributo=None, brillo=0.0):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nodos = m.node_tree.nodes
    b = nodos["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rugosidad
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = brillo
    if emision:
        b.inputs["Emission Color"].default_value = (*color, 1)
        b.inputs["Emission Strength"].default_value = emision
    if atributo:
        a = nodos.new("ShaderNodeAttribute")
        a.attribute_name = atributo
        m.node_tree.links.new(a.outputs["Color"], b.inputs["Base Color"])
        # Un poco de luz propia: el pelo se ve suave y de color vivo también en sombra
        m.node_tree.links.new(a.outputs["Color"], b.inputs["Emission Color"])
        b.inputs["Emission Strength"].default_value = 0.10
    return m


def rotacion(grados):
    return Matrix.Rotation(math.radians(grados), 3, "Y")


def valor_elipsoide(puntos, e):
    """~1 en la superficie del elipsoide, <1 dentro."""
    inv = np.array(rotacion(e["rot"]).transposed())
    loc = (puntos - np.array(e["c"])) @ inv.T
    return np.linalg.norm(loc / np.array(e["r"]), axis=1)


def piel(piezas):
    """Une las piezas en una sola superficie suave."""
    bm = bmesh.new()
    for e in piezas:
        m = Matrix.Translation(e["c"]) @ rotacion(e["rot"]).to_4x4() @ Matrix.Diagonal((*e["r"], 1))
        bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1, matrix=m)
    malla = bpy.data.meshes.new("base")
    bm.to_mesh(malla)
    bm.free()
    o = objeto("base", malla)
    mod = o.modifiers.new("unir", "REMESH")
    mod.mode = "VOXEL"
    mod.voxel_size = 0.032
    suave = o.modifiers.new("suave", "SMOOTH")
    suave.iterations = 6
    suave.factor = 0.6
    dg = bpy.context.evaluated_depsgraph_get()
    final = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    bpy.data.objects.remove(o)
    return final


def colores_y_largos(puntos, p, piezas):
    """Color y largo de pelo de cada punto según la pieza a la que pertenece."""
    d = np.stack([valor_elipsoide(puntos, e) for e in piezas], axis=1)
    peso = np.exp(-14 * np.clip(d - d.min(axis=1, keepdims=True), 0, 2))
    peso /= peso.sum(axis=1, keepdims=True)
    cols = np.array([hexa(e["color"]) for e in piezas])
    largos = np.array([e["pelo"] if e["pelo"] is not None else p["pelo"] for e in piezas])
    color = peso @ cols
    largo = peso @ largos
    # Tripa clara por delante, con borde difuminado
    t = ((puntos[:, 0] / 0.52) ** 2 + ((puntos[:, 2] - 0.58) / 0.46) ** 2)
    mezcla = np.clip((1.25 - t) / 0.5, 0, 1) * (puntos[:, 1] < -0.2)
    color = color * (1 - mezcla[:, None]) + np.array(hexa(p["tripa"])) * mezcla[:, None]
    return color, largo


def pelaje(malla, p, piezas, cuantos=75000):
    """Mechones generados sobre la superficie: siempre los mismos para que no «hiervan» al cambiar de cara."""
    rng = np.random.default_rng(p["semilla"])
    malla.calc_loop_triangles()
    tri = np.array([t.vertices for t in malla.loop_triangles])
    v = np.array([x.co for x in malla.vertices])
    a, b, c = v[tri[:, 0]], v[tri[:, 1]], v[tri[:, 2]]
    cruz = np.cross(b - a, c - a)
    area = np.linalg.norm(cruz, axis=1)
    idx = rng.choice(len(tri), cuantos, p=area / area.sum())
    r1, r2 = np.sqrt(rng.random(cuantos)), rng.random(cuantos)
    raiz = a[idx] * (1 - r1)[:, None] + b[idx] * (r1 * (1 - r2))[:, None] + c[idx] * (r1 * r2)[:, None]
    normal = cruz[idx] / area[idx][:, None]

    color, largo = colores_y_largos(raiz, p, piezas)
    # Alrededor de ojos y boca el pelo es corto, para que la cara se vea limpia
    frente = raiz[:, 1] < 0
    for ex in (-OJO_X, OJO_X):
        d = np.hypot(raiz[:, 0] - ex, raiz[:, 2] - OJO_Z)
        largo = np.where(frente & (d < OJO_R * 1.5), largo * np.clip((d - OJO_R * 0.9) / (OJO_R * 0.6), 0.12, 1), largo)
    d = np.hypot(raiz[:, 0] / 1.5, raiz[:, 2] - BOCA_Z)
    largo = np.where(frente & (d < 0.24), largo * np.clip(d / 0.24, 0.22, 1), largo)
    largo *= rng.uniform(0.65, 1.3, cuantos)

    cae = normal + np.array((0, 0, -0.75))
    ruido = rng.normal(0, 0.42, (cuantos, 3))
    N = 5
    t = np.linspace(0, 1, N)[None, :, None]
    pos = (raiz[:, None, :] - normal[:, None, :] * 0.008
           + normal[:, None, :] * largo[:, None, None] * t
           + (cae - normal)[:, None, :] * largo[:, None, None] * t ** 2 * 0.75
           + ruido[:, None, :] * largo[:, None, None] * t ** 1.5 * 0.45)

    curvas = bpy.data.hair_curves.new("pelo")
    curvas.add_curves([N] * cuantos)
    curvas.attributes["position"].data.foreach_set("vector", pos.astype(np.float32).ravel())
    radios = curvas.attributes.get("radius") or curvas.attributes.new("radius", "FLOAT", "POINT")
    radios.data.foreach_set("value", np.tile(np.linspace(0.0062, 0.0007, N), cuantos).astype(np.float32))
    tono = color * rng.uniform(0.82, 1.18, cuantos)[:, None]
    degradado = np.linspace(0.78, 1.32, N)
    cols = np.ones((cuantos, N, 4), np.float32)
    cols[:, :, :3] = np.clip(tono[:, None, :] * degradado[None, :, None], 0, 1)
    atr = curvas.attributes.new("tinte", "FLOAT_COLOR", "POINT")
    atr.data.foreach_set("color", cols.ravel())
    return curvas


def cuerpo(p, celebra):
    piezas = p["cuerpo"] + p["extras"] + extremidades(p["color"], celebra)
    malla = piel(piezas)
    v = np.array([x.co for x in malla.vertices])
    color, _ = colores_y_largos(v, p, piezas)
    atr = malla.attributes.new("tinte", "FLOAT_COLOR", "POINT")
    atr.data.foreach_set("color", np.c_[color * 0.9, np.ones(len(v))].astype(np.float32).ravel())
    for pol in malla.polygons:
        pol.use_smooth = True
    o = objeto("piel", malla, material("piel", (1, 1, 1), 0.8, atributo="tinte"))
    pelo = objeto("pelo", pelaje(malla, p, piezas), material("pelaje", (1, 1, 1), 0.55, atributo="tinte"))
    return o, [o, pelo]


class Cara:
    """Coloca cosas pegadas a la superficie delantera de la piel."""

    def __init__(self, piel_obj):
        bpy.context.view_layer.update()
        self.o = piel_obj

    def y(self, x, z):
        ok, loc, _, _ = self.o.ray_cast(Vector((x, -5, z)), Vector((0, 1, 0)))
        return loc.y if ok else -0.6


def esfera(nombre, centro, radios, mat, sub=4):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1, matrix=Matrix.Translation(centro) @ Matrix.Diagonal((*radios, 1)))
    malla = bpy.data.meshes.new(nombre)
    bm.to_mesh(malla)
    bm.free()
    for pol in malla.polygons:
        pol.use_smooth = True
    return objeto(nombre, malla, mat)


def tubo(nombre, puntos, grosor, mat, afinado=True):
    c = bpy.data.curves.new(nombre, "CURVE")
    c.dimensions = "3D"
    c.bevel_depth = grosor
    c.bevel_resolution = 4
    c.use_fill_caps = True
    s = c.splines.new("POLY")
    s.points.add(len(puntos) - 1)
    for i, pt in enumerate(puntos):
        s.points[i].co = (*pt, 1)
        t = i / (len(puntos) - 1)
        s.points[i].radius = 0.55 + 0.45 * math.sin(math.pi * t) if afinado else 1
    return objeto(nombre, c, mat)


def lamina(nombre, cara, arriba, abajo, fuera, mat, filas=8):
    """Superficie entre dos curvas (x, z) pegada a la cara (boca abierta, lengua)."""
    n = len(arriba)
    verts, caras = [], []
    for j in range(filas + 1):
        f = j / filas
        for (x1, z1), (x2, z2) in zip(arriba, abajo):
            x, z = x1 + (x2 - x1) * f, z1 + (z2 - z1) * f
            verts.append((x, cara.y(x, z) - fuera, z))
    for j in range(filas):
        for i in range(n - 1):
            k = j * n + i
            caras.append((k, k + 1, k + n + 1, k + n))
    malla = bpy.data.meshes.new(nombre)
    malla.from_pydata(verts, [], caras)
    return objeto(nombre, malla, mat)


def arco(x0, z0, ancho, alto, n=24):
    """Puntos (x, z) de un arco: alto>0 sonrisa (cuelga), alto<0 ceño."""
    return [(x0 - ancho / 2 + ancho * i / (n - 1), z0 - alto * math.sin(math.pi * i / (n - 1))) for i in range(n)]


def poner_cara(p, cara, estado):
    hechos = []
    blanco = material("blanco", (0.93, 0.93, 0.95), 0.18, 0.12, brillo=1)
    iris = material("iris", hexa(p["iris"]), 0.12, 0.25, brillo=1)
    negro = material("negro", (0.002, 0.001, 0.005), 0.3)
    luz = material("luz", (1, 1, 1), 0.2, 2.5)
    linea = material("linea", (0.018, 0.006, 0.02), 0.45)
    parpado = material("parpado", tuple(c * 0.88 for c in hexa(p["color"])), 0.9, 0.06)

    mirada = {"mira_izq": (-0.24, 0), "mira_der": (0.24, 0), "pensando": (0.18, 0.22), "triste": (0, -0.10)}.get(estado, (0, 0))
    cerrados = {"parpadeo": 1, "feliz": -1, "celebrando": -1}.get(estado)
    gordo = 1.07 if estado == "sorprendido" else 1.0
    r = OJO_R * gordo

    for lado in (-1, 1):
        ex, ez = lado * OJO_X, OJO_Z
        cy = cara.y(ex, ez) + r * 0.34
        centro = Vector((ex, cy, ez))

        def en_esfera(dx, dz, extra=1.0):
            """Punto de la cara delantera del ojo, en fracciones del radio."""
            dy = -math.sqrt(max(0.0, 1 - dx * dx - dz * dz))
            return centro + Vector((dx, dy, dz)) * r * extra

        if cerrados is not None:
            hechos.append(esfera("lid", centro, (r * 0.99,) * 3, parpado))
            pts = [en_esfera(-0.68 + 1.36 * i / 20, -0.08 - cerrados * 0.34 * math.sin(math.pi * i / 20) + (0.10 if cerrados < 0 else 0.06), 1.03)
                   for i in range(21)]
            hechos.append(tubo("ojo_cerrado", pts, 0.026, linea))
            continue

        hechos.append(esfera("esclera", centro, (r,) * 3, blanco, 5))
        dx, dz = mirada[0] * 0.9, mirada[1] * 0.9
        riris = 0.56 if estado == "sorprendido" else 0.68
        for nombre, radio, mat, extra, fondo in (("iris", riris, iris, 0.80, 0.30), ("pupila", riris * 0.68, negro, 0.93, 0.22)):
            hechos.append(esfera(nombre, en_esfera(dx, dz, extra), (r * radio, r * fondo, r * radio), mat, 5))
        hechos.append(esfera("brillo", en_esfera(dx + 0.22, dz + 0.26, 1.17), (r * 0.15,) * 3, luz))
        hechos.append(esfera("brillo2", en_esfera(dx - 0.20, dz - 0.20, 1.17), (r * 0.07,) * 3, luz))

        inclinacion = {"triste": (lado * 24, 0.30), "enfadado": (-lado * 24, 0.26), "pensando": (0, 0.55)}.get(estado)
        if inclinacion:
            ang, corte = inclinacion
            tapa = esfera("parpado", (0, 0, 0), (r * 1.2,) * 3, parpado, 5)
            bm = bmesh.new()
            bm.from_mesh(tapa.data)
            arriba = rotacion(ang) @ Vector((0, 0, 1))
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=arriba * r * corte,
                                   plane_no=arriba, clear_inner=True)
            bm.to_mesh(tapa.data)
            bm.free()
            tapa.location = centro
            hechos.append(tapa)

        if estado in ("triste", "enfadado", "sorprendido", "pensando"):
            sube = {"triste": (-0.02, 0.10), "enfadado": (0.10, -0.07), "sorprendido": (0.09, 0.09), "pensando": (0.02, 0.02)}[estado]
            if estado == "pensando" and lado > 0:
                sube = (0.11, 0.11)
            pts = []
            for i in range(13):
                t = i / 12  # 0 = lado de fuera, 1 = junto a la nariz
                x = ex + lado * (0.17 - 0.32 * t)
                z = ez + r + 0.05 + sube[0] * (1 - t) + sube[1] * t + 0.035 * math.sin(math.pi * t)
                pts.append((x, cara.y(x, z) - 0.12, z))
            hechos.append(tubo("ceja", pts, 0.032, linea))

    # ---- boca
    dentro = material("boca", hexa("#4a1030"), 0.5, 0.05)
    lengua = material("lengua", hexa("#ff6f91"), 0.35, 0.15)
    diente = material("diente", hexa("#fff8ec"), 0.25, 0.15, brillo=1)

    def en_cara(pts, fuera=0.075):
        return [(x, cara.y(x, z) - fuera, z) for x, z in pts]

    abierta = {"feliz": (0.40, 0.17), "celebrando": (0.48, 0.24), "sorprendido": (0.20, 0.20)}.get(estado)
    colmillo_z = BOCA_Z
    if estado == "sorprendido":
        cx, cz = 0.0, BOCA_Z - 0.05
        arriba = [(cx - 0.11 * math.cos(math.pi * i / 16), cz + 0.12 * math.sin(math.pi * i / 16)) for i in range(17)]
        abajo = [(x, 2 * cz - z) for x, z in arriba]
        hechos.append(lamina("boca", cara, arriba, abajo, 0.07, dentro))
        hechos.append(tubo("labio", en_cara(arriba + abajo[::-1], 0.078), 0.017, linea, False))
    elif abierta:
        ancho, alto = abierta
        z0 = BOCA_Z + 0.04
        arriba = arco(0, z0, ancho, 0.035)
        abajo = arco(0, z0, ancho, alto)
        hechos.append(lamina("boca", cara, arriba, abajo, 0.07, dentro))
        hechos.append(lamina("lengua", cara, arco(0, z0 - alto * 0.62, ancho * 0.56, -0.05), arco(0, z0 - alto * 0.66, ancho * 0.56, alto * 0.30), 0.088, lengua))
        hechos.append(tubo("labio", en_cara(arriba + abajo[::-1], 0.078), 0.016, linea, False))
        colmillo_z = z0 - 0.02
    else:
        ancho, alto, dx = {"triste": (0.24, -0.075, 0), "enfadado": (0.28, -0.065, 0), "pensando": (0.17, 0.02, 0.09)}.get(estado, (0.32, 0.085, 0))
        pts = arco(dx, BOCA_Z + (alto * 0.4), ancho, alto)
        hechos.append(tubo("sonrisa", en_cara(pts), 0.024, linea))

    if estado != "sorprendido":
        for x in p["colmillos"]:
            z = colmillo_z - (0.055 if not abierta else 0.04)
            if estado in ("triste", "enfadado", "pensando"):
                z -= 0.02
            hechos.append(esfera("colmillo", (x, cara.y(x, z) - 0.085, z), (0.038, 0.028, 0.062), diente))

    # Mofletes
    rosa = material("moflete", hexa("#ff5f9e"), 0.8, 0.18)
    for lado in (-1, 1):
        x, z = lado * 0.52, 0.99
        o = esfera("moflete", (x, cara.y(x, z) - 0.035, z), (0.085, 0.018, 0.045), rosa)
        o.rotation_euler = (0, 0, 0)
        hechos.append(o)
    return hechos


def accesorio(tipo, cara, p):
    hechos = []
    if tipo == "gafas":
        oro = material("montura", hexa("#3a2a68"), 0.2, 0.05, brillo=1)
        for lado in (-1, 1):
            cy = cara.y(lado * OJO_X, OJO_Z) - OJO_R * 0.95
            pts = [(lado * OJO_X + OJO_R * 1.08 * math.cos(2 * math.pi * i / 48), cy, OJO_Z + OJO_R * 1.08 * math.sin(2 * math.pi * i / 48)) for i in range(49)]
            hechos.append(tubo("aro", pts, 0.032, oro, False))
            y_lado = cara.y(lado * 0.62, OJO_Z) - 0.10
            hechos.append(tubo("patilla", [(lado * (OJO_X + OJO_R * 1.08), cy, OJO_Z), (lado * 0.74, y_lado, OJO_Z + 0.04)], 0.024, oro, False))
        yc = cara.y(0, OJO_Z) - 0.16
        hechos.append(tubo("puente", [(-0.035, yc, OJO_Z + 0.03), (0, yc - 0.02, OJO_Z + 0.07), (0.035, yc, OJO_Z + 0.03)], 0.024, oro, False))
    elif tipo == "gorro":
        rojo = material("lana", hexa("#ff5d6c"), 0.9, 0.08)
        borde = material("vuelta", hexa("#fff1e8"), 0.9, 0.08)
        cupula = esfera("cupula", (0, -0.02, 1.70), (0.50, 0.47, 0.40), rojo, 5)
        bm = bmesh.new()
        bm.from_mesh(cupula.data)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 1.72), plane_no=(0, 0, 1), clear_inner=True)
        bm.to_mesh(cupula.data)
        bm.free()
        hechos.append(cupula)
        aro = [(0.50 * math.cos(2 * math.pi * i / 60), -0.02 + 0.48 * math.sin(2 * math.pi * i / 60), 1.73) for i in range(61)]
        hechos.append(tubo("vuelta", aro, 0.085, borde, False))
        hechos.append(esfera("pompon", (0, -0.02, 2.15), (0.15,) * 3, borde))
    elif tipo == "lazo":
        rosa = material("lazo", hexa("#ff3f8e"), 0.35, 0.12, brillo=1)
        cx, cz = 0.34, 1.73
        y = cara.y(cx, 1.60) - 0.27
        for lado in (-1, 1):
            o = esfera("ala", (0, 0, 0), (0.17, 0.08, 0.12), rosa)
            o.location = (cx + lado * 0.14, y, cz + lado * 0.04)
            o.rotation_euler = (0, -lado * 0.35, 0)
            hechos.append(o)
        hechos.append(esfera("nudo", (cx, y - 0.04, cz), (0.075,) * 3, rosa))
    elif tipo == "corona":
        oro = material("oro", hexa("#ffc83d"), 0.25, 0.10, metal=0.85)
        n, verts, caras = 60, [], []
        for i in range(n):
            a = 2 * math.pi * i / n
            pico = 1 - abs((i % 12) / 6 - 1)  # cinco puntas
            verts += [(0.34 * math.cos(a), -0.05 + 0.32 * math.sin(a), 1.76),
                      (0.37 * math.cos(a), -0.05 + 0.35 * math.sin(a), 1.92 + 0.20 * pico)]
        for i in range(n):
            j = (i + 1) % n
            caras.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
        malla = bpy.data.meshes.new("corona")
        malla.from_pydata(verts, [], caras)
        o = objeto("corona", malla, oro)
        o.modifiers.new("grosor", "SOLIDIFY").thickness = 0.035
        hechos.append(o)
        joya = material("joya", hexa("#35d0c0"), 0.1, 0.5, brillo=1)
        for i in range(5):
            a = 2 * math.pi * (i * 12 + 6) / n
            hechos.append(esfera("joya", (0.37 * math.cos(a), -0.05 + 0.35 * math.sin(a), 2.13), (0.04,) * 3, joya))
    elif tipo == "bufanda":
        tela = material("tela", hexa("#ffb020"), 0.85, 0.10)
        z = 0.47
        pts = []
        for i in range(73):
            a = 2 * math.pi * i / 72
            d = Vector((math.cos(a), math.sin(a), 0))
            ok, loc, _, _ = cara.o.ray_cast(d * 4 + Vector((0, 0, z)), -d)
            r = math.hypot(loc.x, loc.y) if ok else 0.75
            r = min(r, 0.86) + 0.16
            pts.append((r * math.cos(a), r * math.sin(a), z + 0.02 * math.sin(a * 3)))
        hechos.append(tubo("bufanda", pts, 0.092, tela, False))
        y = cara.y(0.28, 0.34) - 0.20
        hechos.append(tubo("punta", [(0.26, y - 0.04, 0.46), (0.32, y - 0.06, 0.31), (0.33, y - 0.02, 0.16)], 0.095, tela, False))
    return hechos


def estudio():
    sc = bpy.context.scene
    cam = bpy.data.cameras.new("cam")
    cam.lens = 130
    o = objeto("cam", cam)
    objetivo = Vector((0, 0, 1.09))
    o.location = objetivo + Vector((0, -10.0, 1.05))
    o.rotation_euler = (objetivo - o.location).to_track_quat("-Z", "Y").to_euler()
    sc.camera = o
    mundo = bpy.data.worlds.new("m")
    mundo.use_nodes = True
    fondo = mundo.node_tree.nodes["Background"]
    fondo.inputs["Color"].default_value = (0.75, 0.82, 0.95, 1)
    fondo.inputs["Strength"].default_value = 0.55
    sc.world = mundo
    for pos, fuerza, tam, color in (((-3.5, -4, 4.2), 230, 3.0, (1, 0.95, 0.9)), ((4, -3, 1.6), 70, 4.0, (0.85, 0.9, 1)), ((1.5, 3.5, 3.6), 260, 2.0, (1, 0.85, 0.95))):
        l = bpy.data.lights.new("l", "AREA")
        l.energy, l.size, l.color = fuerza, tam, color
        lo = objeto("luz", l)
        lo.location = pos
        lo.rotation_euler = (Vector((0, 0, 1)) - lo.location).to_track_quat("-Z", "Y").to_euler()

    sc.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for tipo in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = tipo
            prefs.get_devices()
            if any(d.type == tipo for d in prefs.devices):
                for d in prefs.devices:
                    d.use = d.type == tipo
                sc.cycles.device = "GPU"
                break
        except TypeError:
            pass
    print("Render con", sc.cycles.device, prefs.compute_device_type)
    sc.cycles.samples = 40
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.resolution_x = sc.render.resolution_y = RES
    sc.view_settings.view_transform = "Standard"
    sc.render.image_settings.file_format = "WEBP"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.image_settings.quality = 88
    sc.render.use_persistent_data = True


def render(nombre):
    bpy.context.scene.render.filepath = str(DESTINO / nombre)
    bpy.ops.render.render(write_still=True)


def borrar(objetos):
    for o in objetos:
        bpy.data.objects.remove(o, do_unlink=True)


def main():
    solo = arg("--solo")
    estados = arg("--estados")
    estados = estados.split(",") if estados else ESTADOS
    accesorios = arg("--accesorios")
    accesorios = ([] if accesorios == "no" else accesorios.split(",")) if accesorios else ACCESORIOS
    DESTINO.mkdir(parents=True, exist_ok=True)
    for clave, p in PERSONAJES.items():
        if solo and clave not in solo.split(","):
            continue
        random.seed(p["semilla"])
        for celebra in (False, True):
            lote = [e for e in estados if (e == "celebrando") == celebra]
            hay_acc = accesorios and not celebra
            if not lote and not hay_acc:
                continue
            limpiar()
            estudio()
            base, partes = cuerpo(p, celebra)
            cara = Cara(base)
            for estado in lote:
                hechos = poner_cara(p, cara, estado)
                render(f"{clave}_{estado}.webp")
                borrar(hechos)
            if hay_acc:
                # El cuerpo recorta los complementos sin pintarse: quedan como capa superpuesta
                ojos = poner_cara(p, cara, "neutral")
                for o in partes + ojos:
                    o.is_holdout = True
                for tipo in accesorios:
                    hechos = accesorio(tipo, cara, p)
                    render(f"{clave}_acc_{tipo}.webp")
                    borrar(hechos)
    print("MASCOTAS LISTAS")


main()
