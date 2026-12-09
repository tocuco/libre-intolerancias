# Libre

App Android (Expo / React Native) para personas con **intolerancias y alergias alimentarias** en toda España. Busca productos de supermercado, escanea etiquetas y códigos de barras y dice si algo es **Apto / Precaución / No apto** según el perfil de cada persona. Incluye un **mapa de toda España** con bares, restaurantes y tiendas de comida, y una **comunidad** que puntúa los sitios y cuenta su experiencia.

> ⚠️ La información puede ser incompleta. La app **siempre** recomienda comprobar la etiqueta física del producto y confirmar en el restaurante.

---

## 1. Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Proyecto (copia de trabajo) | `F:\Proyectos\PROYECTO LIBRE\libre-intolerancias` (disco externo, porque C: está lleno) |
| Copia antigua de respaldo | `C:\Proyectos\PROYECTO LIBRE\libre-intolerancias` (ya no se actualiza) |
| Código en GitHub | https://github.com/tocuco/libre-intolerancias (rama `nuevo-enfoque`) |
| Archivos temporales y descargas grandes | `F:\temp` |

| Carpeta | Qué es |
|---|---|
| `Libre/` | La app (Expo SDK 57, React Native, TypeScript). Pantallas en `app/`, lógica en `src/`. |
| `Libre/src/data/osm/` | **Bares, restaurantes y tiendas de toda España** (OpenStreetMap), en casillas de 1° × 1°. Viajan dentro de la app. |
| `Libre/scripts/` | Generan los datos: `extraer-osm-espana.py` (mapa), `descargar-productos.mjs` (catálogo), `analizar-webs.mjs` (menciones "sin gluten" en las webs). |
| `worker-libre/` | El servidor (Cloudflare Worker + base de datos D1): reseñas, sitios nuevos, catálogo. Migraciones SQL en `migraciones/`. |
| `crawler-restaurantes/` | Analizador de webs de restaurantes que sube resultados al servidor. |
| `PUBLICAR.md` | **Guía para salir al público** (servidor, seguridad, capacidad, lista de Google Play). |
| `LEEME-TRASPASO.md` | Cómo instalar todo en otro PC. |

---

## 2. Cómo volver a este chat con Claude si se cierra

1. Abre el menú Inicio, escribe `cmd` y pulsa Enter (vale también PowerShell o Windows Terminal).
2. Escribe estas dos líneas:

```
cd /d "C:\Proyectos\PROYECTO LIBRE"
claude --continue
```

- `claude --continue` retoma **la última conversación** de esa carpeta.
- `claude --resume` muestra la lista de conversaciones para elegir una.
- Importante: abre Claude **siempre desde `C:\Proyectos\PROYECTO LIBRE`**. Las conversaciones y la memoria van ligadas a la carpeta desde la que se abre. El código vive en F:, pero Claude puede trabajar sobre él igualmente.
- Si el disco externo F: no está conectado, Claude no podrá tocar el código. Conéctalo antes.

---

## 3. Arrancar la app para probarla

Móvil y PC en la **misma wifi**, con **Expo Go** instalada en el móvil.

```
cd /d "F:\Proyectos\PROYECTO LIBRE\libre-intolerancias\Libre"
npx expo start
```

Escanea el QR **con la app Expo Go** (no con la cámara normal en Android). Si el móvil no llega al PC: `npx expo start --tunnel`. Si algo va raro con la caché: `npx expo start -c`.

Antes de dar algo por terminado: `npx tsc --noEmit` (no debe dar errores).

Si instalas dependencias en un PC nuevo: `npm install --legacy-peer-deps` (hay un conflicto de dependencias conocido, es obligatorio).

> La lectura de etiquetas con la cámara (OCR) **no funciona en Expo Go**, solo en la APK compilada.

### Si el disco C: se llena otra vez
Todo lo pesado debe ir a F:. Para npm y archivos temporales:
```
$env:TEMP="F:\temp"; $env:TMP="F:\temp"
npm install --legacy-peer-deps --cache "F:\npm-cache"
```
La carpeta `node_modules` (~540 MB) se puede borrar y se recrea con `npm install`.

---

## 4. El mapa de toda España

- La vista inicial es **España entera**. La app pide permiso de ubicación y centra el mapa donde estás.
- Los datos de **bares, restaurantes y tiendas de comida/supermercados de toda España** van **dentro de la app** (`Libre/src/data/osm/`), así que el mapa funciona sin servidor y sin gastar peticiones.
- Para que el móvil no vaya a tirones, los datos se parten en **casillas de 1° × 1°** (unos 110 km). La app solo lee del fichero la casilla que estás mirando (máximo 6 a la vez, 8 en memoria). Se muestran hasta 250 locales cercanos al centro de la vista; si la vista es muy amplia, el mapa pide acercar.
- Por defecto se ven los locales que declaran opciones sin gluten / sin lactosa / veganas (por OpenStreetMap o por su web). El interruptor "ver todos" muestra todos.
- El fondo del mapa es OpenFreeMap (vectorial); si falla en 7 s se pasa al de OpenStreetMap, y si no hay conexión sale "El mapa no se carga" con botón **Reintentar**.

### Actualizar los datos del mapa (cada pocos meses)

Se parte del fichero completo de España de **Geofabrik**, la vía que recomienda OpenStreetMap para datos masivos (no se consulta a los servidores Overpass, que bloquean las descargas grandes).

```
# 1) Descargar (~1,3 GB) a F:
curl -L -o F:\temp\geofabrik\spain-latest.osm.pbf https://download.geofabrik.de/europe/spain/spain-latest.osm.pbf
# 2) Una sola vez: instalar la librería (en un entorno aparte)
python -m venv F:\temp\venv-osm
F:\temp\venv-osm\Scripts\python.exe -m pip install osmium
# 3) Generar los ficheros de la app
cd /d "F:\Proyectos\PROYECTO LIBRE\libre-intolerancias\Libre"
F:\temp\venv-osm\Scripts\python.exe scripts\extraer-osm-espana.py F:\temp\geofabrik\spain-latest.osm.pbf
```

Genera `src/data/osm/*.json`, `src/data/osm/indice.json` y `src/lib/osmCargadores.ts`. Después, `git add`, commit y push.

Opcional: `node scripts/analizar-webs.mjs <casilla>` visita las webs de los locales y apunta los que mencionan "sin gluten", "sin lactosa", etc. (`src/data/webEspana.json`). Es lento; hazlo por zonas.

Los datos son de © colaboradores de OpenStreetMap, licencia ODbL: la app ya muestra la atribución en el mapa.

---

## 5. Comunidad: reseñas y sitios nuevos

- Valorar: estrellas grandes y un toque; las preguntas (gluten, lactosa, contaminación cruzada, "¿te sentó bien?") son opcionales. El apodo se sugiere solo.
- Añadir un sitio: solo el nombre es obligatorio; el tipo se elige con un toque; después se abre la ventana de estrellas.
- Identidad: sin registro. Cada móvil crea un identificador anónimo. Botón **Borrar mis datos** en *Perfil → Privacidad*.
- **Estado actual:** el servidor antiguo (`libre-api.adriagimenez238.workers.dev`) ya no responde. Mientras no haya servidor propio, las reseñas y sitios nuevos se guardan **solo en el móvil de cada persona**. Para que la gente interactúe entre sí hace falta desplegar el servidor: ver `PUBLICAR.md`.

---

## 6. El servidor (`worker-libre/`)

Cloudflare Worker + base de datos D1. Preparado para mucha gente:

- Límites de uso por IP y por persona (reseñas, sitios nuevos, votos, denuncias, borrados).
- Caché de las lecturas (mapa, catálogo, buscador): mil personas mirando lo mismo hacen una consulta.
- Índices en la base de datos, validación y limpieza de textos, solo enlaces http(s), sin sitios duplicados.
- Un voto "me ha servido" por persona y reseña (no vale votarse), una denuncia por persona; 3 denuncias distintas ocultan una reseña.
- Borrado de datos de una persona (`/usuario/borrar`).
- Token de administración (`ADMIN_TOKEN`) solo como secreto de Cloudflare, nunca en el repositorio.

Pasos para desplegarlo, capacidad esperada y lista previa a Google Play: **`PUBLICAR.md`**.

---

## 7. Datos y privacidad

- Catálogo de productos a partir de datos abiertos (Open Food Facts). No se hace scraping de webs de supermercados.
- La app solo lleva la URL pública del servidor; **no contiene claves ni secretos**. No subas nunca a GitHub `.env`, `Base de datos\.env` ni la carpeta `data\` privada.
- El análisis de restaurantes es **conservador por seguridad**: nunca marca "apto" sin una frase explícita y **nunca** marca "no apto" por falta de información. La app indica "según su web, confírmalo en el restaurante".
- La política de privacidad (`Libre/app/privacidad.tsx`) es un **borrador**: falta el responsable real (nombre/empresa, NIF, contacto) y la revisión de un profesional antes de publicar.

---

## 8. Pendiente antes de salir al público

1. Crear la cuenta de Cloudflare (plan de pago, ~5 $/mes) y desplegar el servidor (`PUBLICAR.md`).
2. Probar con dos móviles que la reseña de uno la ve el otro.
3. Completar y revisar la política de privacidad.
4. Revisión de un nutricionista de los criterios de "¿Es sano para ti?".
5. Antes de una campaña grande: Play Integrity (para frenar cuentas falsas) y alguien que revise las reseñas denunciadas.
6. Icono, capturas y ficha de Google Play; compilar con `npx eas-cli@latest build -p android --profile production`.

## 9. Trabajo con Claude

Cada cambio se sube a GitHub (rama `nuevo-enfoque`, remoto `mifork`). Claude guarda notas de contexto en `C:\Users\gabin\.claude\projects\C--Proyectos-PROYECTO-LIBRE\memory\`.
