import Svg, { Path, Circle, G } from 'react-native-svg';
import { colors } from '../theme';

/**
 * Iconos propios de Libre, con estilo "pegatina": una mancha de color suave ligeramente desplazada
 * y, encima, el trazo redondeado. Todos en un lienzo de 24×24.
 * Uso: <Icono nombre="shield" tamano={22} color={colors.apto} />
 */
export type NombreIcono =
  | 'search' | 'pin' | 'pot' | 'camera' | 'user' | 'list' | 'barcode'
  | 'shield' | 'warn' | 'no' | 'question'
  | 'home' | 'heart' | 'back' | 'chevron' | 'star' | 'plus' | 'filter'
  | 'close' | 'store' | 'map' | 'check' | 'phone' | 'globe' | 'clock' | 'lock' | 'image' | 'more';

/** relleno: formas de la mancha de color. trazo: líneas. puntos: [x, y, radio] macizos. */
type Dibujo = { relleno?: string; trazo: string; puntos?: [number, number, number][] };

const ICONOS: Record<NombreIcono, Dibujo> = {
  search: {
    relleno: 'M10.500 4a6.500 6.500 0 1 1 0 13a6.500 6.500 0 1 1 0-13Z',
    trazo: 'M10.500 4a6.500 6.500 0 1 1 0 13a6.500 6.500 0 1 1 0-13ZM15.400 15.400 20 20M7.600 9.600c.500-1.300 1.500-2.100 2.800-2.300',
  },
  pin: {
    relleno: 'M12 21.200c-4-3.400-7.200-7.200-7.200-11.100a7.200 7.200 0 0 1 14.400 0c0 3.900-3.200 7.700-7.200 11.100Z',
    trazo:
      'M12 21.200c-4-3.400-7.200-7.200-7.200-11.100a7.200 7.200 0 0 1 14.400 0c0 3.900-3.200 7.700-7.200 11.100ZM12 13.200c-1.800-1.200-3-2.300-3-3.700a1.600 1.600 0 0 1 3-.800a1.600 1.600 0 0 1 3 .800c0 1.400-1.200 2.500-3 3.700Z',
  },
  pot: {
    relleno: 'M4.500 11h15v3.500a5.500 5.500 0 0 1-5.500 5.500h-4a5.500 5.500 0 0 1-5.500-5.500Z',
    trazo:
      'M4.500 11h15v3.500a5.500 5.500 0 0 1-5.500 5.500h-4a5.500 5.500 0 0 1-5.500-5.500ZM2.800 11h18.400M9 8c-1-1.200 1-2.300 0-4M13.500 8c-1-1.200 1-2.300 0-4',
  },
  camera: {
    relleno: 'M5.500 7h13a2.500 2.500 0 0 1 2.500 2.500v7a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 16.500v-7A2.500 2.500 0 0 1 5.500 7Z',
    trazo:
      'M5.500 7h2l1.300-2.200h6.400L16.500 7h2A2.500 2.500 0 0 1 21 9.500v7a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 16.500v-7A2.500 2.500 0 0 1 5.500 7ZM12 9.600a3.400 3.400 0 1 1 0 6.800a3.400 3.400 0 1 1 0-6.800Z',
  },
  user: {
    relleno: 'M12 4a4.200 4.200 0 1 1 0 8.400a4.200 4.200 0 1 1 0-8.400ZM4.500 20.500c.600-3.700 3.700-5.600 7.500-5.600s6.900 1.900 7.500 5.600Z',
    trazo: 'M12 4a4.200 4.200 0 1 1 0 8.400a4.200 4.200 0 1 1 0-8.400ZM4.500 20.500c.600-3.700 3.700-5.600 7.500-5.600s6.900 1.900 7.500 5.600',
  },
  list: {
    relleno: 'M4.800 9h14.400l-1.300 9.200a2 2 0 0 1-2 1.800H8.100a2 2 0 0 1-2-1.800Z',
    trazo: 'M3.500 9h17M4.800 9l1.300 9.200a2 2 0 0 0 2 1.800h7.800a2 2 0 0 0 2-1.800L19.200 9M8 9l3-5.500M16 9l-3-5.500M9.500 12.500v4M14.500 12.500v4',
  },
  barcode: {
    relleno: 'M5 7h14v10H5Z',
    trazo: 'M3 8V6a2 2 0 0 1 2-2h2M17 4h2a2 2 0 0 1 2 2v2M21 16v2a2 2 0 0 1-2 2h-2M7 20H5a2 2 0 0 1-2-2v-2M7.500 8.500v7M11 8.500v7M13.500 8.500v7M16.500 8.500v7',
  },
  shield: {
    relleno: 'M12 3 5 5.800v5.500c0 4.600 3 7.800 7 9.700c4-1.900 7-5.100 7-9.700V5.800Z',
    trazo: 'M12 3 5 5.800v5.500c0 4.600 3 7.800 7 9.700c4-1.900 7-5.100 7-9.700V5.800ZM8.800 12l2.300 2.300 4.300-4.500',
  },
  warn: {
    relleno: 'M12 4 2.800 19.500h18.400Z',
    trazo: 'M12 4 2.800 19.500h18.400ZM12 10v4',
    puntos: [[12, 17, 1.1]],
  },
  no: {
    relleno: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18Z',
    trazo: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18ZM8.600 8.600l6.800 6.800M15.400 8.600l-6.800 6.800',
  },
  question: {
    relleno: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18Z',
    trazo: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18ZM9.500 9.500a2.500 2.500 0 0 1 4.500 1.500c0 1.600-2 1.900-2 3.200',
    puntos: [[12, 17, 1.1]],
  },
  home: {
    relleno: 'M5.500 10.500 12 5l6.500 5.500V19a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1Z',
    trazo: 'M3.500 11.500 12 4l8.500 7.500M5.500 10v9a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-9M9.800 20v-3.500a2.200 2.200 0 0 1 4.400 0V20',
  },
  heart: {
    relleno: 'M12 20s-8-4.800-8-10.300C4 7 6 5 8.300 5c1.600 0 3 .900 3.700 2.300C12.700 5.900 14.100 5 15.700 5C18 5 20 7 20 9.700C20 15.200 12 20 12 20Z',
    trazo: 'M12 20s-8-4.800-8-10.300C4 7 6 5 8.300 5c1.600 0 3 .900 3.700 2.300C12.700 5.900 14.100 5 15.700 5C18 5 20 7 20 9.700C20 15.200 12 20 12 20Z',
  },
  back: { trazo: 'M15 5l-7 7 7 7' },
  chevron: { trazo: 'M9 5l7 7-7 7' },
  star: {
    relleno: 'M12 3.500l2.600 5.300 5.900.900-4.300 4.100 1 5.800L12 17l-5.200 2.600 1-5.800-4.300-4.100 5.900-.900Z',
    trazo: 'M12 3.500l2.600 5.300 5.900.900-4.300 4.100 1 5.800L12 17l-5.200 2.600 1-5.800-4.300-4.100 5.900-.900Z',
  },
  plus: { trazo: 'M12 5v14M5 12h14' },
  filter: { trazo: 'M4 6h16M7 12h10M10 18h4' },
  close: { trazo: 'M6 6l12 12M18 6 6 18' },
  store: {
    relleno: 'M5 11v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8Z',
    trazo:
      'M4 9l1.500-5h13L20 9a2.700 2.700 0 0 1-5.300 0a2.700 2.700 0 0 1-5.400 0A2.700 2.700 0 0 1 4 9ZM5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7M10 20v-4.500h4V20',
  },
  map: {
    relleno: 'M9 4.500 4 6.500v13l5-2Z M15 6.500l5-2v13l-5 2Z',
    trazo: 'M9 4.500 4 6.500v13l5-2 6 2 5-2v-13l-5 2ZM9 4.500v13M15 6.500v13',
  },
  check: { trazo: 'M5 12l4.500 4.500L19 7' },
  phone: {
    relleno: 'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z',
    trazo: 'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z',
  },
  globe: {
    relleno: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18Z',
    trazo: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18ZM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18',
  },
  clock: {
    relleno: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18Z',
    trazo: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18ZM12 7v5l3.500 2',
  },
  lock: {
    relleno: 'M7 10h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z',
    trazo: 'M7 10h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2ZM8 10V7.500a4 4 0 0 1 8 0V10M12 14v2.500',
  },
  image: {
    relleno: 'M4 18l5-6 4 4.500 3-3 4 4.500Z',
    trazo: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM4 18l5-6 4 4.500 3-3 4 4.500',
    puntos: [[15.5, 8.8, 1.5]],
  },
  more: {
    relleno: 'M7 3.500a3.500 3.500 0 1 1 0 7a3.500 3.500 0 1 1 0-7ZM17 13.500a3.500 3.500 0 1 1 0 7a3.500 3.500 0 1 1 0-7Z',
    trazo:
      'M7 3.500a3.500 3.500 0 1 1 0 7a3.500 3.500 0 1 1 0-7ZM17 3.500a3.500 3.500 0 1 1 0 7a3.500 3.500 0 1 1 0-7ZM7 13.500a3.500 3.500 0 1 1 0 7a3.500 3.500 0 1 1 0-7ZM17 13.500a3.500 3.500 0 1 1 0 7a3.500 3.500 0 1 1 0-7Z',
  },
};

export default function Icono({
  nombre,
  tamano = 24,
  color = colors.textDark,
  grosor = 1.9,
  mancha,
}: {
  nombre: NombreIcono;
  tamano?: number;
  color?: string;
  grosor?: number;
  /** Color de la mancha; por defecto el del trazo, muy suave. */
  mancha?: string;
}) {
  const { relleno, trazo, puntos } = ICONOS[nombre];
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 24 24" fill="none">
      {relleno && tamano >= 17 ? (
        <G x={1.3} y={1.1}>
          <Path d={relleno} fill={mancha ?? color} fillOpacity={mancha ? 1 : 0.2} />
        </G>
      ) : null}
      <Path d={trazo} stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round" />
      {puntos?.map(([x, y, r]) => <Circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={color} />)}
    </Svg>
  );
}
