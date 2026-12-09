// GENERADO por scripts/descargar-osm.mjs: no editar a mano.
// Metro necesita saber los ficheros al compilar; cada provincia se lee solo cuando el mapa la necesita.
/* eslint-disable @typescript-eslint/no-require-imports */
export const CARGADORES: Record<string, () => unknown> = {
  ML: () => require('../data/osm/ML.json'),
};
