-- Comunidad: votos "Me ha servido" en las reseñas.
-- Aplicar UNA vez, después de 0001 y ANTES de desplegar el Worker:
--   npx wrangler d1 execute libre-productos --remote --file=migraciones/0002_comunidad.sql

create table if not exists utiles (
  valoracion_id text not null,
  usuario_id    text not null,
  primary key (valoracion_id, usuario_id)
);
