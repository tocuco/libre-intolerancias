import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Text } from './Texto';

/**
 * Avatares propios de Libre (lienzo 100×100). Se guardan como "av:nombre"; los perfiles antiguos
 * con emoji siguen funcionando.
 */
const T = '#2F3E3B'; // trazo
const linea = { stroke: T, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const fina = { ...linea, fill: 'none' };

/** Ojos cerrados y tranquilos, mofletes y sonrisa. */
const carita = (x: number, y: number, ancho = 13) => (
  <G>
    <Path d={`M${x - ancho - 5} ${y}q5 5 10 0M${x + ancho - 5} ${y}q5 5 10 0`} {...fina} />
    <Path d={`M${x - 4} ${y + 9}q4 4 8 0`} {...fina} />
    <Ellipse cx={x - ancho - 6} cy={y + 9} rx={5} ry={3} fill="#F59AAE" opacity={0.7} />
    <Ellipse cx={x + ancho + 6} cy={y + 9} rx={5} ry={3} fill="#F59AAE" opacity={0.7} />
  </G>
);

const AVATAR: Record<string, { nombre: string; fondo: string; dibujo: React.ReactNode }> = {
  frenchie: {
    nombre: 'Frenchie',
    fondo: '#CDEBE4',
    dibujo: (
      <G>
        <Path d="M27 46C14 36 15 14 24 13C32 12 42 25 44 35ZM73 46C86 36 85 14 76 13C68 12 58 25 56 35Z" fill="#D9B99B" {...linea} />
        <Path d="M27 36C22 30 22 21 26 20C30 20 35 27 36 32ZM73 36C78 30 78 21 74 20C70 20 65 27 64 32Z" fill="#F3A9AE" />
        <Path d="M50 29C73 29 84 43 83 60C82 79 68 88 50 88C32 88 18 79 17 60C16 43 27 29 50 29Z" fill="#E9CDB0" {...linea} />
        <Path d="M50 31C54 39 54 48 50 55C46 48 46 39 50 31Z" fill="#FFF6EC" />
        <Ellipse cx={50} cy={72} rx={22} ry={15} fill="#FFF6EC" />
        {/* Ojos enormes, cada uno mirando a su lado */}
        <Circle cx={30} cy={54} r={12.500} fill="#fff" {...linea} />
        <Circle cx={70} cy={54} r={12.500} fill="#fff" {...linea} />
        <Circle cx={24.500} cy={55} r={6.500} fill={T} />
        <Circle cx={75.500} cy={52} r={6.500} fill={T} />
        <Circle cx={22.500} cy={52.500} r={2.200} fill="#fff" />
        <Circle cx={73.500} cy={49.500} r={2.200} fill="#fff" />
        <Path d="M43 64C46 61 54 61 57 64C56 69 53 71 50 71C47 71 44 69 43 64Z" fill={T} />
        <Path d="M50 71v4M50 75C46 81 40 80 38 75M50 75C54 81 60 80 62 75" {...fina} />
        <Path d="M46 79C46 87 54 87 54 79C52 81 48 81 46 79Z" fill="#F57F93" {...linea} />
      </G>
    ),
  },
  cafe: {
    nombre: 'Café tranquilo',
    fondo: '#F6E4D3',
    dibujo: (
      <G>
        <Path d="M40 26c-5-6 5-9 0-16M58 26c-5-6 5-9 0-16" {...fina} stroke="#B98A6A" />
        <Path d="M72 48c14-2 14 20-2 20" {...fina} />
        <Path d="M22 36h52v28c0 14-11 22-26 22S22 78 22 64Z" fill="#FFF8F0" {...linea} />
        <Ellipse cx={48} cy={36} rx={26} ry={7} fill="#B5805A" {...linea} />
        {carita(48, 56, 12)}
      </G>
    ),
  },
  lofi: {
    nombre: 'Gato lofi',
    fondo: '#E4DCF4',
    dibujo: (
      <G>
        <Path d="M25 45 23 18l20 15ZM75 45l2-27-20 15Z" fill="#F4C58B" {...linea} />
        <Ellipse cx={50} cy={60} rx={31} ry={27} fill="#F9D4A0" {...linea} />
        {carita(50, 57, 13)}
        <Path d="M20 58C18 22 82 22 80 58" {...fina} strokeWidth={6} stroke="#7C6CB0" />
        <Rect x={11} y={50} width={15} height={24} rx={7} fill="#9C8BD0" {...linea} />
        <Rect x={74} y={50} width={15} height={24} rx={7} fill="#9C8BD0" {...linea} />
      </G>
    ),
  },
  nube: {
    nombre: 'Nube chill',
    fondo: '#D5E8F8',
    dibujo: (
      <G>
        <Path d="M27 76C10 76 9 52 27 51C26 32 54 24 61 42C74 36 88 46 84 58C94 62 89 77 76 76Z" fill="#fff" {...linea} />
        {carita(50, 59, 12)}
        <Path d="M70 17h9l-9 10h9M84 29h6l-6 7h6" {...fina} />
      </G>
    ),
  },
  aguacate: {
    nombre: 'Aguacate soft',
    fondo: '#E7F2D3',
    dibujo: (
      <G>
        <Path d="M50 10C64 10 68 30 74 44C86 70 72 91 50 91S14 70 26 44C32 30 36 10 50 10Z" fill="#7FA864" {...linea} />
        <Path d="M50 18C59 18 62 34 68 47C77 68 66 83 50 83S23 68 32 47C38 34 41 18 50 18Z" fill="#E4EEA8" />
        <Circle cx={50} cy={65} r={14} fill="#A8713F" {...linea} />
        {carita(50, 38, 9)}
      </G>
    ),
  },
  matcha: {
    nombre: 'Matcha',
    fondo: '#E2F0E0',
    dibujo: (
      <G>
        <Path d="M58 30 70 8" {...fina} strokeWidth={5} stroke="#E9889B" />
        <Path d="M27 31h46l-5 53a6 6 0 0 1-6 5H38a6 6 0 0 1-6-5Z" fill="#B9D89A" {...linea} />
        <Path d="M28 41c8 6 15-4 22 0s14 5 22 0l-1-10H29Z" fill="#FFF8F0" />
        <Rect x={23} y={25} width={54} height={8} rx={4} fill="#fff" {...linea} />
        {carita(50, 59, 11)}
      </G>
    ),
  },
  croissant: {
    nombre: 'Croissant',
    fondo: '#FCEBD0',
    dibujo: (
      <G>
        <Path d="M10 70C12 42 30 28 50 28S88 42 90 70C80 68 74 72 70 78C60 70 40 70 30 78C26 72 20 68 10 70Z" fill="#EDB267" {...linea} />
        <Path d="M30 36c-4 12-4 30 0 42M70 36c4 12 4 30 0 42" {...fina} />
        {carita(50, 52, 9)}
      </G>
    ),
  },
  fresa: {
    nombre: 'Fresa',
    fondo: '#FBDDE3',
    dibujo: (
      <G>
        <Path d="M50 90C30 80 15 62 17 46C19 30 38 28 50 36C62 28 81 30 83 46C85 62 70 80 50 90Z" fill="#F0687C" {...linea} />
        <Path d="M50 36 32 24l14 2-2-14 8 9 8-9-2 14 14-2Z" fill="#7FB860" {...linea} />
        {carita(50, 54, 13)}
        <Path d="M34 70h.1M50 78h.1M66 70h.1" stroke="#FFE3A1" strokeWidth={4} strokeLinecap="round" />
      </G>
    ),
  },
  planta: {
    nombre: 'Plantita',
    fondo: '#D9EFE9',
    dibujo: (
      <G>
        <Path d="M50 48V30" {...fina} />
        <Path d="M50 34C34 36 24 26 24 12C39 11 50 19 50 34ZM50 40C64 42 76 33 77 19C62 18 50 26 50 40Z" fill="#6FBFA4" {...linea} />
        <Path d="M27 52h46l-6 33a5 5 0 0 1-5 4H38a5 5 0 0 1-5-4Z" fill="#E79A74" {...linea} />
        <Rect x={23} y={46} width={54} height={11} rx={4} fill="#F2B08C" {...linea} />
        {carita(50, 68, 10)}
      </G>
    ),
  },
  luna: {
    nombre: 'Luna',
    fondo: '#3F4A78',
    dibujo: (
      <G>
        <Path d="M62 12C34 14 18 36 20 56C23 80 47 92 68 86C76 83 82 78 85 72C62 76 44 62 43 44C42 30 49 18 62 12Z" fill="#FFE29A" {...linea} />
        <Path d="M30 52q4 4 8 0M33 66q5 4 9 0" {...fina} />
        <Ellipse cx={31} cy={62} rx={4} ry={2.500} fill="#F59AAE" />
        <Path d="m74 26 2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM68 54l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="#fff" />
      </G>
    ),
  },
  perezoso: {
    nombre: 'Perezoso',
    fondo: '#EADFCB',
    dibujo: (
      <G>
        <Circle cx={50} cy={53} r={35} fill="#B89272" {...linea} />
        <Ellipse cx={50} cy={58} rx={27} ry={23} fill="#F6E6CF" />
        <Path d="M45 50C36 44 24 52 25 62C33 66 44 60 45 50ZM55 50c9-6 21 2 20 12-8 4-19-2-20-12Z" fill="#8A674E" />
        <Path d="M31 56q5 4 9-1M60 55q4 5 9 1" {...fina} stroke="#fff" />
        <Ellipse cx={50} cy={64} rx={6} ry={4.500} fill={T} />
        <Path d="M43 73q7 6 14 0" {...fina} />
      </G>
    ),
  },
  tostada: {
    nombre: 'Tostada',
    fondo: '#FFF0C2',
    dibujo: (
      <G>
        <Path d="M20 40C10 33 16 16 33 17C42 12 58 12 67 17C84 16 90 33 80 40V82a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6Z" fill="#D99A55" {...linea} />
        <Path d="M27 42c-5-6 0-18 10-17c8-4 18-4 26 0c10-1 15 11 10 17v37H27Z" fill="#FBE0A8" />
        <Rect x={40} y={26} width={20} height={14} rx={3} fill="#FFF3A6" {...linea} transform="rotate(-8 50 33)" />
        {carita(50, 56, 11)}
      </G>
    ),
  },
};

export const AVATARES_LIBRE = Object.keys(AVATAR).map((id) => `av:${id}`);

export const nombreAvatar = (valor: string) => AVATAR[valor.replace('av:', '')]?.nombre ?? valor;

export default function Avatar({ valor, tamano = 24 }: { valor: string; tamano?: number }) {
  const propio = valor.startsWith('av:') ? AVATAR[valor.slice(3)] : undefined;
  if (!propio) return <Text style={{ fontSize: tamano * 0.8, lineHeight: tamano }}>{valor.startsWith('av:') ? '🙂' : valor}</Text>;
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 100 100">
      <Circle cx={50} cy={50} r={50} fill={propio.fondo} />
      <G transform="translate(5 5) scale(0.9)">{propio.dibujo}</G>
    </Svg>
  );
}
