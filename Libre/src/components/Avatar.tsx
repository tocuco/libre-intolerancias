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

  huevo: {
    nombre: 'Huevo frito',
    fondo: '#FFF3C9',
    dibujo: (
      <G>
        <Path d="M20 52C14 34 30 20 46 24C60 14 84 26 82 46C92 58 82 82 62 82C50 90 30 88 24 74C14 70 14 58 20 52Z" fill="#fff" {...linea} />
        <Circle cx={52} cy={54} r={19} fill="#FFC233" {...linea} />
        {carita(52, 52, 8)}
      </G>
    ),
  },
  helado: {
    nombre: 'Helado',
    fondo: '#FBE0EC',
    dibujo: (
      <G>
        <Path d="M32 52 50 92 68 52Z" fill="#E9B676" {...linea} />
        <Path d="M38 60l12 12M50 54l12 12M44 70l6 6" {...fina} stroke="#C58F4E" />
        <Path d="M24 54C14 40 24 22 40 26C42 12 66 10 68 26C84 24 90 44 76 54Z" fill="#F7A6C4" {...linea} />
        {carita(50, 42, 12)}
      </G>
    ),
  },
  zanahoria: {
    nombre: 'Zanahoria',
    fondo: '#E4F2D6',
    dibujo: (
      <G>
        <Path d="M44 22C40 10 48 6 52 14C56 6 66 10 60 22M52 22C58 14 70 14 72 18" {...fina} stroke="#5FA84A" strokeWidth={5} />
        <Path d="M30 30C48 18 80 30 76 52C72 70 52 92 40 94C32 94 22 84 20 74C18 60 20 40 30 30Z" fill="#F29A4B" {...linea} />
        <Path d="M60 44l8 2M54 60l9 1M42 74l8 2" {...fina} stroke="#C9722A" />
        {carita(46, 52, 9)}
      </G>
    ),
  },
  limon: {
    nombre: 'Limón',
    fondo: '#FFF8CC',
    dibujo: (
      <G>
        <Path d="M12 50C12 32 30 24 50 24S88 32 88 50S70 80 50 80S12 68 12 50Z" fill="#FBE04D" {...linea} />
        <Path d="M78 30c6-8 14-8 16-6-2 8-8 12-14 12Z" fill="#7FB860" {...linea} />
        {carita(50, 50, 13)}
      </G>
    ),
  },
  sandia: {
    nombre: 'Sandía',
    fondo: '#E2F3DD',
    dibujo: (
      <G>
        <Path d="M10 40h80c0 28-18 48-40 48S10 68 10 40Z" fill="#F2677E" {...linea} />
        <Path d="M10 40h80" {...fina} strokeWidth={4} />
        <Path d="M14 46c3 24 18 38 36 38s33-14 36-38" fill="none" stroke="#7FB860" strokeWidth={5} strokeLinecap="round" opacity={0.0} />
        <Path d="M32 52h.1M68 52h.1M50 74h.1" stroke="#3B2F2F" strokeWidth={4} strokeLinecap="round" />
        {carita(50, 58, 11)}
      </G>
    ),
  },
  pizza: {
    nombre: 'Pizza',
    fondo: '#FFE7CF',
    dibujo: (
      <G>
        <Path d="M50 92 14 30C34 14 66 14 86 30Z" fill="#F6C46A" {...linea} />
        <Path d="M14 30C34 14 66 14 86 30" {...fina} strokeWidth={7} stroke="#D99A55" />
        <Circle cx={36} cy={38} r={5} fill="#E55D4E" />
        <Circle cx={64} cy={38} r={5} fill="#E55D4E" />
        <Circle cx={50} cy={72} r={4} fill="#E55D4E" />
        {carita(50, 52, 8)}
      </G>
    ),
  },
  cactus: {
    nombre: 'Cactus',
    fondo: '#E6F2DF',
    dibujo: (
      <G>
        <Path d="M30 88V62C22 62 18 56 18 46M70 88V54C78 54 82 48 82 40" {...fina} strokeWidth={9} stroke="#6FB06A" />
        <Path d="M36 90V30a14 14 0 0 1 28 0V90Z" fill="#7BBF76" {...linea} />
        <Path d="M44 24h.1M56 36h.1M44 48h.1" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
        <Path d="M44 14q6-8 12 0" {...fina} stroke="#F2677E" />
        {carita(50, 64, 7)}
      </G>
    ),
  },
  rana: {
    nombre: 'Rana',
    fondo: '#DDF2D2',
    dibujo: (
      <G>
        <Circle cx={30} cy={32} r={13} fill="#8FD07F" {...linea} />
        <Circle cx={70} cy={32} r={13} fill="#8FD07F" {...linea} />
        <Ellipse cx={50} cy={60} rx={37} ry={29} fill="#8FD07F" {...linea} />
        <Circle cx={30} cy={32} r={6} fill="#fff" {...linea} />
        <Circle cx={70} cy={32} r={6} fill="#fff" {...linea} />
        <Circle cx={31} cy={33} r={2.5} fill={T} />
        <Circle cx={69} cy={33} r={2.5} fill={T} />
        <Path d="M32 64q18 14 36 0" {...fina} />
        <Ellipse cx={26} cy={62} rx={5} ry={3} fill="#F59AAE" opacity={0.7} />
        <Ellipse cx={74} cy={62} rx={5} ry={3} fill="#F59AAE" opacity={0.7} />
      </G>
    ),
  },
  conejo: {
    nombre: 'Conejito',
    fondo: '#FBE4EA',
    dibujo: (
      <G>
        <Path d="M34 44C26 20 30 6 38 8C46 10 48 30 46 44ZM66 44C74 20 70 6 62 8C54 10 52 30 54 44Z" fill="#fff" {...linea} />
        <Path d="M36 40C32 26 34 16 38 16M64 40C68 26 66 16 62 16" {...fina} stroke="#F5A6BA" />
        <Ellipse cx={50} cy={64} rx={33} ry={26} fill="#fff" {...linea} />
        {carita(50, 60, 13)}
        <Path d="M46 68h8l-4 4Z" fill="#F57F93" />
      </G>
    ),
  },
  pinguino: {
    nombre: 'Pingüino',
    fondo: '#D8EAF7',
    dibujo: (
      <G>
        <Ellipse cx={50} cy={56} rx={31} ry={36} fill="#3C4A63" {...linea} />
        <Ellipse cx={50} cy={64} rx={20} ry={26} fill="#fff" />
        <Path d="M44 50h12l-6 8Z" fill="#F5A83B" {...linea} />
        <Circle cx={40} cy={42} r={4} fill="#fff" />
        <Circle cx={60} cy={42} r={4} fill="#fff" />
        <Circle cx={40} cy={43} r={2} fill={T} />
        <Circle cx={60} cy={43} r={2} fill={T} />
        <Path d="M40 90l-6 3M60 90l6 3" {...fina} stroke="#F5A83B" strokeWidth={5} />
      </G>
    ),
  },
  sol: {
    nombre: 'Solecito',
    fondo: '#FFEFC2',
    dibujo: (
      <G>
        <Path d="M50 8v10M50 82v10M8 50h10M82 50h10M20 20l7 7M73 73l7 7M80 20l-7 7M27 73l-7 7" {...fina} stroke="#F5B301" strokeWidth={5} />
        <Circle cx={50} cy={50} r={26} fill="#FFD54A" {...linea} />
        {carita(50, 48, 10)}
      </G>
    ),
  },
  oso: {
    nombre: 'Osito',
    fondo: '#F2E2D3',
    dibujo: (
      <G>
        <Circle cx={24} cy={28} r={12} fill="#B98A62" {...linea} />
        <Circle cx={76} cy={28} r={12} fill="#B98A62" {...linea} />
        <Circle cx={24} cy={28} r={5} fill="#E9B993" />
        <Circle cx={76} cy={28} r={5} fill="#E9B993" />
        <Circle cx={50} cy={56} r={34} fill="#C99B72" {...linea} />
        <Ellipse cx={50} cy={66} rx={15} ry={12} fill="#F3DEC6" />
        <Ellipse cx={50} cy={61} rx={5} ry={3.500} fill={T} />
        {carita(50, 48, 14)}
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
