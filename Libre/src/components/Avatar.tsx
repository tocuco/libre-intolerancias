import { ReactNode, useId } from 'react';
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Text } from './Texto';
import { tono } from '../theme';

/**
 * Personajes de Libre (lienzo 100×100) con volumen "3D": cada pieza lleva un degradado radial (luz arriba
 * a la izquierda, sombra en el borde), brillos y sombra en el suelo. La cara se dibuja aparte para que
 * pueda cambiar de expresión y mirar a los lados. Se guardan como "av:nombre".
 */
export type Estado = 'neutral' | 'feliz' | 'enfadado' | 'triste' | 'sorprendido' | 'pensando' | 'durmiendo' | 'celebrando';
export type Accesorio = 'ninguno' | 'gafas' | 'gorro' | 'lazo' | 'corona' | 'bufanda';
export type Mirada = { x: number; y: number };

const T = '#2F3E3B';
const linea = { stroke: T, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const fina = { ...linea, fill: 'none' };
const ROSA = '#F59AAE';

/** Relleno con volumen para un color; registra el degradado que habrá que declarar. */
type Volumen = (color: string) => { fill: string; stroke: string; strokeWidth: number; strokeLinejoin: 'round' };

const completo = (c: string) => (c.length === 4 ? c.replace(/[0-9a-f]/gi, '$&$&') : c);
const esClaro = (c: string) => parseInt(completo(c).slice(1, 3), 16) > 225 && parseInt(completo(c).slice(5, 7), 16) > 200;

interface Personaje {
  nombre: string;
  cuerpo: (v: Volumen) => ReactNode;
  /** Reflejo de luz principal: [cx, cy, rx, ry] */
  brillo: [number, number, number, number];
  ojos: { x1: number; x2: number; y: number; r: number; afuera?: boolean };
  boca?: { x: number; y: number; w: number };
  nariz?: (v: Volumen) => ReactNode;
  /** Boca propia (el bulldog tiene hocico y lengua) */
  bocaPropia?: (e: Estado) => ReactNode;
  cabeza: { x: number; top: number; ancho: number };
}

const PERSONAJES: Record<string, Personaje> = {
  frenchie: {
    nombre: 'Frenchie',
    brillo: [36, 40, 11, 6],
    cabeza: { x: 50, top: 26, ancho: 64 },
    ojos: { x1: 34, x2: 66, y: 53, r: 10, afuera: true },
    nariz: (v) => <Path d="M43 64C46 61 54 61 57 64C56 69 53 71 50 71C47 71 44 69 43 64Z" {...v(T)} />,
    bocaPropia: (e) => {
      if (e === 'enfadado' || e === 'triste')
        return <Path d="M50 71v3M50 76C46 72 40 73 37 78M50 76C54 72 60 73 63 78" {...fina} />;
      if (e === 'sorprendido')
        return (
          <G>
            <Path d="M50 71v3" {...fina} />
            <Ellipse cx={50} cy={81} rx={5} ry={6.5} fill={T} />
          </G>
        );
      const grande = e === 'feliz' || e === 'celebrando';
      return (
        <G>
          <Path d="M50 71v4M50 75C46 81 40 80 38 75M50 75C54 81 60 80 62 75" {...fina} />
          {e !== 'durmiendo' && e !== 'pensando' && (
            <Path
              d={grande ? 'M44 79C44 90 56 90 56 79C53 82 47 82 44 79Z' : 'M46 79C46 87 54 87 54 79C52 81 48 81 46 79Z'}
              fill="#F57F93"
              {...linea}
            />
          )}
        </G>
      );
    },
    cuerpo: (v) => (
      <G>
        <Path d="M27 46C14 36 15 14 24 13C32 12 42 25 44 35ZM73 46C86 36 85 14 76 13C68 12 58 25 56 35Z" {...v('#D9B99B')} />
        <Path d="M27 36C22 30 22 21 26 20C30 20 35 27 36 32ZM73 36C78 30 78 21 74 20C70 20 65 27 64 32Z" {...v('#F3A9AE')} strokeWidth={0} />
        <Path d="M50 29C73 29 84 43 83 60C82 79 68 88 50 88C32 88 18 79 17 60C16 43 27 29 50 29Z" {...v('#E9CDB0')} />
        <Path d="M50 31C54 39 54 48 50 55C46 48 46 39 50 31Z" {...v('#FFF6EC')} strokeWidth={0} />
        <Ellipse cx={50} cy={72} rx={22} ry={15} {...v('#FFF6EC')} strokeWidth={0} />
      </G>
    ),
  },
  gato: {
    nombre: 'Gato',
    brillo: [34, 40, 11, 6],
    cabeza: { x: 50, top: 32, ancho: 66 },
    ojos: { x1: 36, x2: 64, y: 55, r: 9 },
    boca: { x: 50, y: 72, w: 7 },
    nariz: (v) => <Path d="M46 64h8l-4 5Z" {...v('#F27D93')} />,
    cuerpo: (v) => (
      <G>
        <Path d="M20 50 18 14l24 17ZM80 50l2-36-24 17Z" {...v('#F2A65A')} />
        <Path d="M25 40l-1-14 11 8ZM75 40l1-14-11 8Z" {...v('#F6B8B0')} strokeWidth={0} />
        <Ellipse cx={50} cy={58} rx={35} ry={29} {...v('#F2A65A')} />
        <Path d="M50 30v9M39 32l2 8M61 32l-2 8" {...fina} stroke="#C9742B" />
        <Ellipse cx={50} cy={69} rx={15} ry={11} {...v('#FFF3E2')} strokeWidth={0} />
        <Path d="M14 63l12 2M14 72l12-3M86 63l-12 2M86 72l-12-3" {...fina} strokeWidth={2} />
      </G>
    ),
  },
  perro: {
    nombre: 'Perrito',
    brillo: [36, 33, 11, 6],
    cabeza: { x: 50, top: 26, ancho: 60 },
    ojos: { x1: 37, x2: 63, y: 50, r: 8.5 },
    boca: { x: 50, y: 72, w: 7 },
    nariz: (v) => (
      <G>
        <Ellipse cx={50} cy={62} rx={7} ry={5} {...v(T)} />
        <Path d="M50 66v5" {...fina} strokeWidth={2.5} />
      </G>
    ),
    cuerpo: (v) => (
      <G>
        <Path d="M24 32C8 36 8 68 20 74C31 72 35 52 33 38ZM76 32C92 36 92 68 80 74C69 72 65 52 67 38Z" {...v('#B97B4A')} />
        <Circle cx={50} cy={54} r={31} {...v('#E9B67C')} />
        <Path d="M50 24C57 34 57 45 50 53C43 45 43 34 50 24Z" {...v('#FFF3E2')} strokeWidth={0} />
        <Ellipse cx={50} cy={68} rx={18} ry={13} {...v('#FFF3E2')} strokeWidth={0} />
      </G>
    ),
  },
  conejo: {
    nombre: 'Conejito',
    brillo: [34, 50, 11, 6],
    cabeza: { x: 50, top: 40, ancho: 62 },
    ojos: { x1: 38, x2: 62, y: 62, r: 8 },
    boca: { x: 50, y: 77, w: 6 },
    nariz: (v) => <Path d="M46 70h8l-4 4Z" {...v('#F27D93')} />,
    cuerpo: (v) => (
      <G>
        <Path d="M32 46C22 22 26 4 36 6C46 8 46 30 44 46ZM68 46C78 22 74 4 64 6C54 8 54 30 56 46Z" {...v('#fff')} />
        <Path d="M35 38C30 25 32 14 37 15C42 17 42 28 41 38ZM65 38C70 25 68 14 63 15C58 17 58 28 59 38Z" {...v('#F8C3CF')} strokeWidth={0} />
        <Ellipse cx={50} cy={66} rx={33} ry={27} {...v('#fff')} />
      </G>
    ),
  },
  panda: {
    nombre: 'Panda',
    brillo: [36, 31, 12, 7],
    cabeza: { x: 50, top: 24, ancho: 66 },
    ojos: { x1: 35, x2: 65, y: 52, r: 7.2 },
    boca: { x: 50, y: 73, w: 7 },
    nariz: (v) => <Ellipse cx={50} cy={65} rx={6} ry={4} {...v(T)} />,
    cuerpo: (v) => (
      <G>
        <Circle cx={22} cy={26} r={12} {...v(T)} />
        <Circle cx={78} cy={26} r={12} {...v(T)} />
        <Circle cx={50} cy={56} r={34} {...v('#fff')} />
        <Ellipse cx={34} cy={52} rx={10} ry={13} {...v(T)} transform="rotate(-20 34 52)" />
        <Ellipse cx={66} cy={52} rx={10} ry={13} {...v(T)} transform="rotate(20 66 52)" />
      </G>
    ),
  },
  zorro: {
    nombre: 'Zorrito',
    brillo: [30, 36, 8, 6],
    cabeza: { x: 50, top: 20, ancho: 60 },
    ojos: { x1: 36, x2: 64, y: 54, r: 8 },
    boca: { x: 50, y: 82, w: 6 },
    nariz: (v) => <Circle cx={50} cy={76} r={4.5} {...v(T)} />,
    cuerpo: (v) => (
      <G>
        <Path d="M14 34 28 12 43 30Q50 28 57 30L72 12 86 34Q91 62 50 90Q9 62 14 34Z" {...v('#F08A3C')} />
        <Path d="M20 34 28 20 36 31ZM80 34 72 20 64 31Z" {...v('#3E3A3A')} strokeWidth={0} />
        <Path d="M14 58Q30 70 50 90Q70 70 86 58Q70 54 50 64Q30 54 14 58Z" {...v('#FFF6EC')} strokeWidth={0} />
      </G>
    ),
  },
  pollito: {
    nombre: 'Pollito',
    brillo: [35, 36, 12, 8],
    cabeza: { x: 50, top: 25, ancho: 62 },
    ojos: { x1: 37, x2: 63, y: 52, r: 7.5 },
    nariz: (v) => <Path d="M43 62h14l-7 10Z" {...v('#F5883B')} />,
    cuerpo: (v) => (
      <G>
        <Path d="M10 66C2 56 10 74 24 78ZM90 66C98 56 90 74 76 78Z" {...v('#F5C22E')} />
        <Circle cx={50} cy={58} r={35} {...v('#FFD84D')} />
        <Path d="M42 25C38 14 46 10 49 20C51 9 61 12 57 25" {...fina} />
        <Path d="M42 92v-5M58 92v-5" {...fina} stroke="#F5883B" />
      </G>
    ),
  },
  aguacate: {
    nombre: 'Aguacate',
    brillo: [42, 24, 5, 9],
    cabeza: { x: 50, top: 12, ancho: 40 },
    ojos: { x1: 41, x2: 59, y: 44, r: 6.5 },
    boca: { x: 50, y: 53, w: 5.5 },
    cuerpo: (v) => (
      <G>
        <Path d="M50 10C64 10 68 30 74 44C86 70 72 91 50 91S14 70 26 44C32 30 36 10 50 10Z" {...v('#7FA864')} />
        <Path d="M50 18C59 18 62 34 68 47C77 68 66 83 50 83S23 68 32 47C38 34 41 18 50 18Z" {...v('#E4EEA8')} strokeWidth={0} />
        <Circle cx={50} cy={70} r={11} {...v('#A8713F')} />
      </G>
    ),
  },
  fresa: {
    nombre: 'Fresa',
    brillo: [29, 45, 7, 5],
    cabeza: { x: 50, top: 26, ancho: 52 },
    ojos: { x1: 36, x2: 64, y: 54, r: 8 },
    boca: { x: 50, y: 66, w: 7 },
    cuerpo: (v) => (
      <G>
        <Path d="M50 90C30 80 15 62 17 46C19 30 38 28 50 36C62 28 81 30 83 46C85 62 70 80 50 90Z" {...v('#F0687C')} />
        <Path d="M50 36 32 24l14 2-2-14 8 9 8-9-2 14 14-2Z" {...v('#7FB860')} />
        <Path d="M28 70h.1M72 70h.1M50 82h.1M38 78h.1M62 78h.1" stroke="#FFE3A1" strokeWidth={4} strokeLinecap="round" />
      </G>
    ),
  },
  huevo: {
    nombre: 'Huevo',
    brillo: [32, 35, 9, 6],
    cabeza: { x: 50, top: 24, ancho: 56 },
    ojos: { x1: 43, x2: 61, y: 50, r: 6 },
    boca: { x: 52, y: 60, w: 5 },
    cuerpo: (v) => (
      <G>
        <Path d="M20 52C14 34 30 20 46 24C60 14 84 26 82 46C92 58 82 82 62 82C50 90 30 88 24 74C14 70 14 58 20 52Z" {...v('#fff')} />
        <Circle cx={52} cy={54} r={21} {...v('#FFC233')} />
      </G>
    ),
  },
  tostada: {
    nombre: 'Tostada',
    brillo: [34, 28, 9, 4],
    cabeza: { x: 50, top: 16, ancho: 54 },
    ojos: { x1: 40, x2: 60, y: 54, r: 7 },
    boca: { x: 50, y: 65, w: 6 },
    cuerpo: (v) => (
      <G>
        <Path d="M20 40C10 33 16 16 33 17C42 12 58 12 67 17C84 16 90 33 80 40V82a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6Z" {...v('#D99A55')} />
        <Path d="M27 42c-5-6 0-18 10-17c8-4 18-4 26 0c10-1 15 11 10 17v37H27Z" {...v('#FBE0A8')} strokeWidth={0} />
        <Rect x={41} y={26} width={18} height={12} rx={3} {...v('#FFF3A6')} transform="rotate(-8 50 32)" />
      </G>
    ),
  },
  helado: {
    nombre: 'Helado',
    brillo: [36, 32, 9, 5],
    cabeza: { x: 50, top: 14, ancho: 48 },
    ojos: { x1: 41, x2: 59, y: 40, r: 6.5 },
    boca: { x: 50, y: 49, w: 5 },
    cuerpo: (v) => (
      <G>
        <Path d="M32 52 50 92 68 52Z" {...v('#E9B676')} />
        <Path d="M38 62l12 12M50 56l12 12" {...fina} stroke="#C58F4E" />
        <Path d="M24 54C14 40 24 22 40 26C42 12 66 10 68 26C84 24 90 44 76 54Z" {...v('#F7A6C4')} />
      </G>
    ),
  },
};

export const AVATARES_LIBRE = Object.keys(PERSONAJES).map((id) => `av:${id}`);
export const nombreAvatar = (valor: string) => PERSONAJES[valor.replace('av:', '')]?.nombre ?? 'Frenchie';
export const ACCESORIOS: { id: Accesorio; nombre: string }[] = [
  { id: 'ninguno', nombre: 'Ninguno' },
  { id: 'gafas', nombre: 'Gafas' },
  { id: 'gorro', nombre: 'Gorro' },
  { id: 'lazo', nombre: 'Lazo' },
  { id: 'corona', nombre: 'Corona' },
  { id: 'bufanda', nombre: 'Bufanda' },
];

// ----------------------------------------------------------------------------
// Cara con expresión
// ----------------------------------------------------------------------------
function Cara({
  p,
  estado,
  parpadeo,
  mirada,
  v,
  id,
}: {
  p: Personaje;
  estado: Estado;
  parpadeo: boolean;
  mirada: Mirada;
  v: Volumen;
  id: string;
}) {
  const { x1, x2, y, r, afuera } = p.ojos;
  const centros = [x1, x2];
  const dormido = estado === 'durmiendo' || (parpadeo && (estado === 'neutral' || estado === 'pensando'));
  const alegre = estado === 'feliz' || estado === 'celebrando';

  const ojos = centros.map((cx, i) => {
    const lado = i === 0 ? -1 : 1; // -1 izquierdo, 1 derecho
    if (alegre)
      return <Path key={i} d={`M${cx - r * 0.85} ${y + r * 0.3}Q${cx} ${y - r * 1.05} ${cx + r * 0.85} ${y + r * 0.3}`} {...fina} strokeWidth={3.4} />;
    if (dormido)
      return <Path key={i} d={`M${cx - r * 0.8} ${y}Q${cx} ${y + r * 0.9} ${cx + r * 0.8} ${y}`} {...fina} strokeWidth={3.2} />;
    let dx = afuera ? lado * r * 0.14 : 0;
    let dy = r * 0.08;
    let rp = r * 0.52;
    let rb = r;
    if (estado === 'sorprendido') { dx = 0; dy = 0; rp = r * 0.33; rb = r * 1.1; }
    if (estado === 'triste') { dx = lado * -r * 0.1; dy = r * 0.32; rp = r * 0.55; }
    if (estado === 'pensando') { dx = r * 0.35; dy = -r * 0.38; }
    if (estado === 'enfadado') { dx = 0; dy = r * 0.12; rp = r * 0.45; }
    if (estado === 'neutral') { dx += mirada.x * r * 0.32; dy += mirada.y * r * 0.28; }
    rp *= 1.12;
    return (
      <G key={i}>
        <Circle cx={cx} cy={y} r={rb} fill={`url(#${id}-blanco)`} stroke={T} strokeWidth={1.8} />
        <Circle cx={cx + dx} cy={y + dy} r={rp} fill={`url(#${id}-iris)`} />
        <Circle cx={cx + dx - rp * 0.34} cy={y + dy - rp * 0.36} r={Math.max(1.4, rp * 0.34)} fill="#fff" />
        <Circle cx={cx + dx + rp * 0.36} cy={y + dy + rp * 0.34} r={Math.max(0.7, rp * 0.15)} fill="#fff" opacity={0.85} />
      </G>
    );
  });

  // Cejas y marcas que dan carácter a cada estado
  const cejas: ReactNode[] = [];
  centros.forEach((cx, i) => {
    const lado = i === 0 ? -1 : 1;
    const ext = cx + lado * r * 0.95; // lado exterior del ojo
    const int = cx - lado * r * 0.85; // lado hacia el centro de la cara
    if (estado === 'enfadado')
      cejas.push(<Path key={`c${i}`} d={`M${ext} ${y - r * 1.2}L${int} ${y - r * 0.4}`} {...fina} strokeWidth={4.2} />);
    if (estado === 'triste')
      cejas.push(<Path key={`c${i}`} d={`M${ext} ${y - r * 0.6}L${int} ${y - r * 1.35}`} {...fina} strokeWidth={3.6} />);
    if (estado === 'sorprendido')
      cejas.push(<Path key={`c${i}`} d={`M${cx - r * 0.7} ${y - r * 1.55}Q${cx} ${y - r * 2.05} ${cx + r * 0.7} ${y - r * 1.55}`} {...fina} strokeWidth={3} />);
    if (estado === 'pensando' && i === 1)
      cejas.push(<Path key={`c${i}`} d={`M${cx - r * 0.7} ${y - r * 1.5}Q${cx} ${y - r * 1.95} ${cx + r * 0.8} ${y - r * 1.3}`} {...fina} strokeWidth={3} />);
  });

  const rubor =
    (
      <G opacity={alegre || estado === 'durmiendo' ? 1 : 0.5}>
        <Ellipse cx={x1 - r * 0.45} cy={y + r * 1.25} rx={r * 0.55} ry={r * 0.32} fill={ROSA} opacity={0.65} />
        <Ellipse cx={x2 + r * 0.45} cy={y + r * 1.25} rx={r * 0.55} ry={r * 0.32} fill={ROSA} opacity={0.65} />
      </G>
    );

  const b = p.boca;
  let boca: ReactNode = null;
  if (p.bocaPropia) boca = p.bocaPropia(dormido && estado !== 'durmiendo' ? 'neutral' : estado);
  else if (b) {
    const { x, y: by, w } = b;
    if (alegre)
      boca = (
        <G>
          <Path d={`M${x - w * 1.1} ${by}Q${x} ${by + w * 2} ${x + w * 1.1} ${by}Z`} fill="#B8405A" {...linea} strokeWidth={2.6} />
          <Ellipse cx={x} cy={by + w * 1.05} rx={w * 0.45} ry={w * 0.3} fill="#F58CA0" />
        </G>
      );
    else if (estado === 'enfadado' || estado === 'triste') {
      const k = estado === 'triste' ? 0.8 : 1;
      boca = <Path d={`M${x - w * k} ${by + w * 0.6}Q${x} ${by - w * 0.55 * k} ${x + w * k} ${by + w * 0.6}`} {...fina} />;
    } else if (estado === 'sorprendido') boca = <Ellipse cx={x} cy={by + w * 0.5} rx={w * 0.45} ry={w * 0.65} fill={T} />;
    else if (estado === 'pensando') boca = <Path d={`M${x - w * 0.6} ${by + 2}L${x + w * 0.6} ${by - 1}`} {...fina} />;
    else if (estado === 'durmiendo') boca = <Ellipse cx={x} cy={by + 2} rx={w * 0.3} ry={w * 0.36} fill="none" stroke={T} strokeWidth={2.6} />;
    else boca = <Path d={`M${x - w} ${by}Q${x} ${by + w * 0.9} ${x + w} ${by}`} {...fina} />;
  }

  return (
    <G>
      {rubor}
      {ojos}
      {cejas}
      {p.nariz?.(v)}
      {boca}
      {estado === 'enfadado' && (
        <Path d="M80 16l6-4M82 24l8 1M78 10l1-7" {...fina} stroke="#E0453C" strokeWidth={3.4} />
      )}
      {estado === 'triste' && (
        <Path d={`M${x1 + r * 0.2} ${y + r * 1.15}c-3 4-3 8 0 9c3-1 3-5 0-9Z`} fill="#8EC9F0" stroke={T} strokeWidth={1.8} />
      )}
      {estado === 'durmiendo' && <Path d="M72 18h9l-9 9h9M84 6h6l-6 6h6" {...fina} strokeWidth={2.4} />}
      {estado === 'celebrando' && (
        <Path
          d="M14 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM88 30l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500ZM86 78l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500Z"
          fill="#FFC233"
          stroke={T}
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      )}
    </G>
  );
}

// ----------------------------------------------------------------------------
// Complementos
// ----------------------------------------------------------------------------
function Complemento({ p, tipo, v }: { p: Personaje; tipo: Accesorio; v: Volumen }) {
  if (tipo === 'ninguno') return null;
  const { x, top, ancho } = p.cabeza;
  const a = ancho * 0.42;
  if (tipo === 'gafas') {
    const { x1, x2, y, r } = p.ojos;
    return (
      <G>
        {[x1, x2].map((cx) => (
          <G key={cx}>
            <Circle cx={cx} cy={y + 1.2} r={r + 3.5} fill="none" stroke="#000" strokeOpacity={0.18} strokeWidth={4} />
            <Circle cx={cx} cy={y} r={r + 3.5} fill="#9FD8FF" fillOpacity={0.22} stroke="#4A3F8F" strokeWidth={3.4} />
            <Path d={`M${cx - r * 0.9} ${y - r * 0.2}Q${cx - r * 0.7} ${y - r} ${cx} ${y - r * 1.05}`} fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
          </G>
        ))}
        <Path d={`M${x1 + r + 3.5} ${y}H${x2 - r - 3.5}`} fill="none" stroke="#4A3F8F" strokeWidth={3.2} strokeLinecap="round" />
      </G>
    );
  }
  if (tipo === 'gorro')
    return (
      <G>
        <Path d={`M${x - a} ${top + 12}C${x - a} ${top - 20} ${x + a} ${top - 20} ${x + a} ${top + 12}Z`} {...v('#E4574F')} />
        <Rect x={x - a - 2} y={top + 7} width={2 * a + 4} height={11} rx={5.5} {...v('#C2403A')} />
        <Circle cx={x} cy={top - 13} r={6.5} {...v('#FFFFFF')} />
      </G>
    );
  if (tipo === 'lazo')
    return (
      <G>
        <Path d={`M${x + a * 0.55} ${top + 8}c-4-6-14-12-14-6v14c0 6 10-2 14-8ZM${x + a * 0.55} ${top + 8}c4-6 14-12 14-6v14c0 6-10-2-14-8Z`} {...v('#F25C92')} />
        <Circle cx={x + a * 0.55} cy={top + 8} r={4.5} {...v('#FF8DB5')} />
      </G>
    );
  if (tipo === 'corona')
    return (
      <G>
        <Path
          d={`M${x - 15} ${top + 9}V${top - 8}L${x - 7.5} ${top}L${x} ${top - 13}L${x + 7.5} ${top}L${x + 15} ${top - 8}V${top + 9}Q${x} ${top + 14} ${x - 15} ${top + 9}Z`}
          {...v('#FFC233')}
        />
        <Circle cx={x} cy={top + 4} r={3} {...v('#E8476B')} />
        <Circle cx={x - 9} cy={top + 4} r={2} {...v('#4FB6E8')} />
        <Circle cx={x + 9} cy={top + 4} r={2} {...v('#4FB6E8')} />
      </G>
    );
  // bufanda
  return (
    <G>
      <Path d="M22 78Q50 96 78 78L76 90Q50 106 24 90Z" {...v('#4F8FD8')} />
      <Path d="M64 88l6 14 9-4-5-14Z" {...v('#4F8FD8')} />
      <Path d="M34 85l-2 11M50 89v11M66 85l2 11" stroke="#fff" strokeOpacity={0.55} strokeWidth={3} strokeLinecap="round" />
    </G>
  );
}

function Degradado({ id, color }: { id: string; color: string }) {
  const sombra = esClaro(color) ? -0.14 : -0.3;
  return (
    <RadialGradient id={id} cx="38%" cy="30%" rx="72%" ry="72%" fx="34%" fy="26%">
      <Stop offset="0" stopColor={tono(color, 0.42)} />
      <Stop offset="0.55" stopColor={completo(color)} />
      <Stop offset="1" stopColor={tono(color, sombra)} />
    </RadialGradient>
  );
}

export default function Avatar({
  valor,
  tamano = 24,
  estado = 'neutral',
  accesorio = 'ninguno',
  parpadeo = false,
  mirada = { x: 0, y: 0 },
}: {
  valor: string;
  tamano?: number;
  estado?: Estado;
  accesorio?: Accesorio;
  parpadeo?: boolean;
  mirada?: Mirada;
}) {
  const id = `m${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const p = PERSONAJES[valor.startsWith('av:') ? valor.slice(3) : 'frenchie'] ?? PERSONAJES.frenchie;
  if (!valor.startsWith('av:') && valor.length > 0 && !/^[a-z]/i.test(valor))
    return <Text style={{ fontSize: tamano * 0.8, lineHeight: tamano }}>{valor}</Text>;

  const usados = new Set<string>();
  const v: Volumen = (color) => {
    usados.add(color);
    return { fill: `url(#${id}-${color.slice(1)})`, stroke: tono(color, esClaro(color) ? -0.22 : -0.38), strokeWidth: 1.6, strokeLinejoin: 'round' };
  };
  // Primero se dibujan las piezas, para saber qué degradados hacen falta
  const cuerpo = p.cuerpo(v);
  const cara = <Cara p={p} estado={estado} parpadeo={parpadeo} mirada={mirada} v={v} id={id} />;
  p.nariz?.(v);
  const complemento = <Complemento p={p} tipo={accesorio} v={v} />;
  const coloresExtra = ['#E4574F', '#C2403A', '#FFFFFF', '#F25C92', '#FF8DB5', '#FFC233', '#E8476B', '#4FB6E8', '#4F8FD8'];
  if (accesorio !== 'ninguno') coloresExtra.forEach((c) => usados.add(c));
  const [bx, by, brx, bry] = p.brillo;

  return (
    <Svg width={tamano} height={tamano} viewBox="-4 -8 108 114">
      <Defs>
        {[...usados].map((c) => (
          <Degradado key={c} id={`${id}-${c.slice(1)}`} color={c} />
        ))}
        <Degradado id={`${id}-blanco`} color="#FFFFFF" />
        <RadialGradient id={`${id}-iris`} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor="#0E1416" />
          <Stop offset="0.65" stopColor="#1D2B2E" />
          <Stop offset="1" stopColor="#6B4F5C" />
        </RadialGradient>
        <RadialGradient id={`${id}-suelo`} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor="#1F3A36" stopOpacity="0.32" />
          <Stop offset="1" stopColor="#1F3A36" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Ellipse cx={50} cy={97} rx={34} ry={7} fill={`url(#${id}-suelo)`} />
      {cuerpo}
      <Ellipse cx={bx} cy={by} rx={brx} ry={bry} fill="#fff" opacity={0.42} transform={`rotate(-28 ${bx} ${by})`} />
      <Circle cx={bx + brx * 0.9} cy={by - bry * 0.9} r={1.8} fill="#fff" opacity={0.7} />
      {cara}
      {complemento}
    </Svg>
  );
}
