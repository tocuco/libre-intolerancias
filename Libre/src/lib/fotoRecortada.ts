/**
 * Fotos sin fondo: recortes de las de Open Food Facts (CC BY-SA), publicados en la rama
 * `fotos-productos` del repositorio. Las que el recorte estropeaba no están en la lista.
 */
import nombres from '../data/fotosRecortadas.json';

const BASE = 'https://raw.githubusercontent.com/tocuco/libre-intolerancias/fotos-productos/';
const PATRON = /^https:\/\/images\.openfoodfacts\.org\/images\/products\/([0-9/]+)\/front_/;
const disponibles = new Set<string>(nombres as string[]);

export function fotoRecortada(url: string | undefined): string | null {
  const nombre = url?.match(PATRON)?.[1].replaceAll('/', '_');
  return nombre && disponibles.has(nombre) ? `${BASE}${nombre}.webp` : null;
}
