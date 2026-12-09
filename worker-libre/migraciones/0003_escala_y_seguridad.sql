-- Escala y seguridad: índices para aguantar muchos usuarios, límites de uso y denuncias sin duplicar.
-- Aplicar UNA vez, después de 0002 y ANTES de desplegar el Worker:
--   npx wrangler d1 execute libre-productos --remote --file=migraciones/0003_escala_y_seguridad.sql

-- Contadores del limitador de uso (clave = quién + qué + ventana de tiempo)
create table if not exists limites (
  clave text primary key,
  n     integer not null,
  expira integer not null
);
create index if not exists limites_expira_idx on limites (expira);

-- Índices (si ya existen, no pasa nada)
create index if not exists restaurantes_lat_lon_idx on restaurantes (lat, lon);
create index if not exists restaurantes_estado_idx  on restaurantes (estado);
create index if not exists valoraciones_restaurante_idx on valoraciones (restaurante_id, actualizado_en);
create index if not exists valoraciones_usuario_idx on valoraciones (usuario_id);
create index if not exists utiles_valoracion_idx on utiles (valoracion_id);
create index if not exists utiles_usuario_idx on utiles (usuario_id);
create index if not exists aportaciones_usuario_idx on aportaciones_producto (usuario_id);
create index if not exists restaurantes_creado_por_idx on restaurantes (creado_por);

-- Una persona solo puede denunciar una vez lo mismo (evita que una sola cuenta oculte un sitio)
delete from reportes where rowid not in (select min(rowid) from reportes group by objeto_tipo, objeto_id, usuario_id);
create unique index if not exists reportes_unico_idx on reportes (objeto_tipo, objeto_id, usuario_id);
