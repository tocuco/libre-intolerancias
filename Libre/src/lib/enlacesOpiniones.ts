/**
 * Accesos a las opiniones reales de un local en webs externas. Solo se abren: no se copia ni se guarda
 * nada de ellas (sus condiciones no lo permiten).
 */
import { Alert, Linking } from 'react-native';
import type { RestauranteResumen } from './comunidad';

type Local = Pick<RestauranteResumen, 'nombre' | 'direccion' | 'ciudad' | 'lat' | 'lon'>;

/** Nombre y dirección; sin dirección, las coordenadas evitan abrir un local homónimo de otra ciudad. */
function consulta(r: Local) {
  const donde = [r.direccion, r.ciudad].filter(Boolean).join(', ');
  return encodeURIComponent(`${r.nombre} ${donde || `${r.lat},${r.lon}`}`);
}

const abrir = (url: string) =>
  Linking.openURL(url).catch(() => Alert.alert('Ups', 'No se ha podido abrir el enlace.'));

export const abrirEnGoogle = (r: Local) => abrir(`https://www.google.com/maps/search/?api=1&query=${consulta(r)}`);

export const abrirEnTripadvisor = (r: Local) =>
  abrir(`https://www.tripadvisor.es/Search?q=${encodeURIComponent([r.nombre, r.ciudad].filter(Boolean).join(' '))}`);
