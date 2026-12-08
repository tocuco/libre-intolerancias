-- Nuevo enfoque: preguntas sencillas en las reseñas y productos añadidos por usuarios.
-- Aplicar UNA vez y ANTES de desplegar el Worker:
--   npx wrangler d1 execute libre-productos --remote --file=migraciones/0001_nuevo_enfoque.sql

alter table valoraciones add column opciones_sin_gluten text;
alter table valoraciones add column opciones_sin_lactosa text;
alter table valoraciones add column contaminacion_cruzada text;
alter table valoraciones add column me_sento_bien text;

create table if not exists aportaciones_producto (
  ean            text not null,
  usuario_id     text not null,
  nombre         text not null,
  ingredientes   text not null,
  actualizado_en text not null,
  primary key (ean, usuario_id)
);

create index if not exists reportes_objeto_idx on reportes (objeto_tipo, objeto_id);
