# Libre: guía para salir al público

Estado: la app funciona completa en el móvil con datos propios. Lo que falta para que **la gente interactúe entre sí** es el servidor (Cloudflare Worker + base de datos D1). Hoy el servidor antiguo no responde, así que hace falta uno propio.

## 1. Montar el servidor (30 minutos, una sola vez)

1. Crear cuenta en https://dash.cloudflare.com (gratis) y **pasar al plan Workers de pago (5 USD/mes)**. Ver apartado 3: el plan gratis no aguanta decenas de miles de personas.
2. En una terminal, dentro de `worker-libre`:
   ```
   npx wrangler login
   npx wrangler d1 create libre-productos
   ```
   Copia el `database_id` que muestra y pégalo en `wrangler.toml`.
3. Crear las tablas base (la primera vez) y aplicar las migraciones **en este orden**:
   ```
   npx wrangler d1 execute libre-productos --remote --file=../Libre/supabase/mapa_comunidad.sql   (solo si la base está vacía; revisar que sea compatible con D1)
   npx wrangler d1 execute libre-productos --remote --file=migraciones/0001_nuevo_enfoque.sql
   npx wrangler d1 execute libre-productos --remote --file=migraciones/0002_comunidad.sql
   npx wrangler d1 execute libre-productos --remote --file=migraciones/0003_escala_y_seguridad.sql
   ```
4. Poner el token de administración (solo para tus scripts de importación):
   ```
   npx wrangler secret put ADMIN_TOKEN
   ```
5. Desplegar: `npx wrangler deploy`. Te dará una dirección `https://libre-api.<tu-cuenta>.workers.dev`.
6. Poner esa dirección en `Libre/src/config.ts` (`CATALOGO_API_URL`) y subir una versión nueva de la app.

## 2. Reglas de seguridad en Cloudflare (panel web, 5 minutos)

En *Seguridad → WAF → Reglas de límite de peticiones*, crear una regla:
- Si la ruta empieza por `/` y el método es GET → bloquear 5 minutos cuando una IP pase de **300 peticiones por minuto**.

El Worker ya limita por su cuenta las escrituras (40 por minuto y por IP; 30 reseñas, 8 sitios nuevos y 20 productos al día por persona), valida todos los datos, rechaza enlaces que no sean http(s), evita sitios duplicados, impide votarse a uno mismo y deja una sola denuncia por persona.

## 3. Cuánta gente aguanta

Cifras orientativas (comprobar en cloudflare.com/plans, pueden cambiar):

| Plan | Peticiones | Qué significa |
|---|---|---|
| Gratis | 100.000 al día | Unas 2.500 personas al día. **Insuficiente.** |
| Workers de pago (5 USD/mes) | 10 millones al mes incluidos | Unas 8.000 personas al día usándola a diario; después se paga una pequeña cuota por millón. |

- Las lecturas más pesadas (mapa, catálogo, buscador) se sirven desde la **caché de Cloudflare** (45 s a 5 min), así que 1.000 personas mirando la misma zona hacen una sola consulta a la base de datos.
- Lo que va dentro de la app (más de 20.000 sitios, 2.556 productos con foto) no pasa por el servidor.
- D1 aguanta bases de hasta 10 GB: de sobra para reseñas de millones de usuarios.

## 4. Límite honesto: identidad anónima

Cada móvil crea un identificador anónimo. Es cómodo (no hay registro), pero alguien con conocimientos podría crear muchos. Los límites por IP y por día lo frenan, pero **no lo impiden del todo**. Antes de una campaña grande conviene:
- Activar **Play Integrity** (Android) / App Attest (iPhone) para comprobar que la petición viene de la app real.
- Tener a una persona revisando las reseñas denunciadas (3 denuncias de personas distintas ocultan una reseña automáticamente).

## 5. Lista antes de publicar en Google Play

- [ ] Servidor desplegado y probado con dos móviles (reseña de uno visible en el otro).
- [ ] Política de privacidad con **responsable real** (nombre/empresa, NIF, correo) y revisada por un profesional. Hoy dice `[PENDIENTE]`.
- [ ] Revisión de un nutricionista de los criterios de "¿Es sano para ti?".
- [ ] Aviso de que Libre no sustituye a la etiqueta ni a un profesional sanitario (ya está en la app).
- [ ] Botón de borrar datos (ya está en *Privacidad*) y su dirección web de ayuda para el formulario de Play.
- [ ] Icono, capturas y descripción de la ficha de Play. Generar la app con `npx eas-cli@latest build -p android --profile production`.
- [ ] Copias de seguridad: en D1 de pago, *Time Travel* permite volver atrás hasta 30 días.
- [ ] Alertas: activar *Observability* (ya activada en `wrangler.toml`) y revisar errores 5xx y 429 las primeras semanas.

## 6. Datos propios que viajan en la app

Los bares, restaurantes y tiendas de toda España (`Libre/src/data/osm/`) se generan con `Libre/scripts/extraer-osm-espana.py` a partir del fichero de España de Geofabrik. Pasos exactos en el `README.md` (apartado 4). Repetirlo cada pocos meses y publicar versión nueva.

Cuando exista el servidor propio, esos mismos locales se pueden cargar también en la base de datos (para poder mostrarles reseñas de la comunidad de forma centralizada); no es necesario para que el mapa funcione.
