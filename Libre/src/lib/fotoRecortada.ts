/**
 * Fotos sin fondo: recortes de las de Open Food Facts (CC BY-SA), publicados en la rama
 * `fotos-productos` del repositorio. `descartadas` son las que no dan un recorte limpio.
 * Las fotos que no están en ninguna lista (productos de fuera del catálogo) se muestran tal cual.
 */
import listas from '../data/fotosRecortadas.json';

const BASE = 'https://raw.githubusercontent.com/tocuco/libre-intolerancias/fotos-productos/';
const PATRON = /^https:\/\/images\.openfoodfacts\.org\/images\/products\/([0-9/]+)\/front_/;
const limpias = new Set<string>(listas.limpias as string[]);
const descartadas = new Set<string>(listas.descartadas as string[]);

const nombreDe = (url: string | undefined) => url?.match(PATRON)?.[1].replaceAll('/', '_');

export function fotoRecortada(url: string | undefined): string | null {
  const nombre = nombreDe(url);
  return nombre && limpias.has(nombre) ? `${BASE}${nombre}.webp` : null;
}

export function sinRecorteLimpio(url: string | undefined): boolean {
  const nombre = nombreDe(url);
  return Boolean(nombre && descartadas.has(nombre));
}
