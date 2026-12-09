import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme';

/**
 * Logo de Libre: una "l" dentro de un círculo abierto arriba a la derecha, de donde salen dos hojas
 * como las de una manzana. El mismo dibujo se usa para generar el icono de la app.
 */
export const CIRCULO = 'M79.440 40.280A33 33 0 1 1 55.730 21.500';
export const LETRA = 'M45 36V61.500C45 68.500 49.500 71.500 56.500 69';
export const HOJA_GRANDE = 'M67 31C66 19.500 74 11 89 10.500C89.500 24 81 32.500 67 31Z';
export const HOJA_PEQUENA = 'M67 31C58.500 29.500 54.500 23.500 55.500 15C64 16 68.500 22 67 31Z';

export default function Marca({
  tamano = 40,
  color = colors.logo,
  hoja = colors.logoClaro,
}: {
  tamano?: number;
  color?: string;
  hoja?: string;
}) {
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 100 100" fill="none">
      <Path d={CIRCULO} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <Path d={LETRA} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <Path d={HOJA_GRANDE} fill={color} />
      <Path d={HOJA_PEQUENA} fill={hoja} />
    </Svg>
  );
}
