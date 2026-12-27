import { ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Text } from './Texto';

/**
 * Personajes de Libre (lienzo 100×100), todos con el estilo del bulldog francés: trazo oscuro
 * redondeado, colores planos y ojos grandes. La cara (ojos, cejas, boca) se dibuja aparte para que
 * pueda cambiar de expresión. Se guardan como "av:nombre"; lo que no exista se muestra como el bulldog.
 */
export type Estado = 'neutral' | 'feliz' | 'enfadado' | 'triste' | 'sorprendido' | 'pensando' | 'durmiendo' | 'celebrando';
export type Accesorio = 'ninguno' | 'gafas' | 'gorro' | 'lazo' | 'corona' | 'bufanda';

const T = '#2F3E3B';
const linea = { stroke: T, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const fina = { ...linea, fill: 'none' };
const ROSA = '#F59AAE';

interface Personaje {
  nombre: string;
  cuerpo: ReactNode;
  ojos: { x1: number; x2: number; y: number; r: number; afuera?: boolean };
  boca?: { x: number; y: number; w: number };
  nariz?: ReactNode;
  /** Boca propia (el bulldog tiene hocico y lengua) */
  bocaPropia?: (e: Estado) => ReactNode;
  cabeza: { x: number; top: number; ancho: number };
}

const PERSONAJES: Record<string, Personaje> = {
  frenchie: {
    nombre: 'Frenchie',
    cabeza: { x: 50, top: 26, ancho: 64 },
    ojos: { x1: 30, x2: 70, y: 54, r: 12.5, afuera: true },
    nariz: <Path d="M43 64C46 61 54 61 57 64C56 69 53 71 50 71C47 71 44 69 43 64Z" fill={T} />,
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
    cuerpo: (
      <G>
        <Path d="M27 46C14 36 15 14 24 13C32 12 42 25 44 35ZM73 46C86 36 85 14 76 13C68 12 58 25 56 35Z" fill="#D9B99B" {...linea} />
        <Path d="M27 36C22 30 22 21 26 20C30 20 35 27 36 32ZM73 36C78 30 78 21 74 20C70 20 65 27 64 32Z" fill="#F3A9AE" />
        <Path d="M50 29C73 29 84 43 83 60C82 79 68 88 50 88C32 88 18 79 17 60C16 43 27 29 50 29Z" fill="#E9CDB0" {...linea} />
        <Path d="M50 31C54 39 54 48 50 55C46 48 46 39 50 31Z" fill="#FFF6EC" />
        <Ellipse cx={50} cy={72} rx={22} ry={15} fill="#FFF6EC" />
      </G>
    ),
  },
  gato: {
    nombre: 'Gato',
    cabeza: { x: 50, top: 32, ancho: 66 },
    ojos: { x1: 36, x2: 64, y: 55, r: 9 },
    boca: { x: 50, y: 72, w: 7 },
    nariz: <Path d="M46 64h8l-4 5Z" fill="#F27D93" {...linea} strokeWidth={2} />,
    cuerpo: (
      <G>
        <Path d="M20 50 18 14l24 17ZM80 50l2-36-24 17Z" fill="#F2A65A" {...linea} />
        <Path d="M25 40l-1-14 11 8ZM75 40l1-14-11 8Z" fill="#F6B8B0" />
        <Ellipse cx={50} cy={58} rx={35} ry={29} fill="#F2A65A" {...linea} />
        <Path d="M50 30v9M39 32l2 8M61 32l-2 8" {...fina} stroke="#C9742B" />
        <Ellipse cx={50} cy={69} rx={15} ry={11} fill="#FFF3E2" />
        <Path d="M14 63l12 2M14 72l12-3M86 63l-12 2M86 72l-12-3" {...fina} strokeWidth={2} />
      </G>
    ),
  },
  perro: {
    nombre: 'Perrito',
    cabeza: { x: 50, top: 26, ancho: 60 },
    ojos: { x1: 37, x2: 63, y: 50, r: 8.5 },
    boca: { x: 50, y: 72, w: 7 },
    nariz: (
      <G>
        <Ellipse cx={50} cy={62} rx={7} ry={5} fill={T} />
        <Path d="M50 66v5" {...fina} strokeWidth={2.5} />
      </G>
    ),
    cuerpo: (
      <G>
        <Path d="M24 32C8 36 8 68 20 74C31 72 35 52 33 38ZM76 32C92 36 92 68 80 74C69 72 65 52 67 38Z" fill="#B97B4A" {...linea} />
        <Circle cx={50} cy={54} r={31} fill="#E9B67C" {...linea} />
        <Path d="M50 24C57 34 57 45 50 53C43 45 43 34 50 24Z" fill="#FFF3E2" />
        <Ellipse cx={50} cy={68} rx={18} ry={13} fill="#FFF3E2" />
      </G>
    ),
  },
  conejo: {
    nombre: 'Conejito',
    cabeza: { x: 50, top: 40, ancho: 62 },
    ojos: { x1: 38, x2: 62, y: 62, r: 8 },
    boca: { x: 50, y: 77, w: 6 },
    nariz: <Path d="M46 70h8l-4 4Z" fill="#F27D93" {...linea} strokeWidth={2} />,
    cuerpo: (
      <G>
        <Path d="M32 46C22 22 26 4 36 6C46 8 46 30 44 46ZM68 46C78 22 74 4 64 6C54 8 54 30 56 46Z" fill="#fff" {...linea} />
        <Path d="M35 38C30 25 32 14 37 15C42 17 42 28 41 38ZM65 38C70 25 68 14 63 15C58 17 58 28 59 38Z" fill="#F8C3CF" />
        <Ellipse cx={50} cy={66} rx={33} ry={27} fill="#fff" {...linea} />
      </G>
    ),
  },
  panda: {
    nombre: 'Panda',
    cabeza: { x: 50, top: 24, ancho: 66 },
    ojos: { x1: 35, x2: 65, y: 52, r: 7.2 },
    boca: { x: 50, y: 73, w: 7 },
    nariz: <Ellipse cx={50} cy={65} rx={6} ry={4} fill={T} />,
    cuerpo: (
      <G>
        <Circle cx={22} cy={26} r={12} fill={T} {...linea} />
        <Circle cx={78} cy={26} r={12} fill={T} {...linea} />
        <Circle cx={50} cy={56} r={34} fill="#fff" {...linea} />
        <Ellipse cx={34} cy={52} rx={10} ry={13} fill={T} transform="rotate(-20 34 52)" />
        <Ellipse cx={66} cy={52} rx={10} ry={13} fill={T} transform="rotate(20 66 52)" />
      </G>
    ),
  },
  zorro: {
    nombre: 'Zorrito',
    cabeza: { x: 50, top: 20, ancho: 60 },
    ojos: { x1: 36, x2: 64, y: 54, r: 8 },
    boca: { x: 50, y: 82, w: 6 },
    nariz: <Circle cx={50} cy={76} r={4.5} fill={T} />,
    cuerpo: (
      <G>
        <Path d="M14 34 28 12 43 30Q50 28 57 30L72 12 86 34Q91 62 50 90Q9 62 14 34Z" fill="#F08A3C" {...linea} />
        <Path d="M20 34 28 20 36 31ZM80 34 72 20 64 31Z" fill="#3E3A3A" />
        <Path d="M14 58Q30 70 50 90Q70 70 86 58Q70 54 50 64Q30 54 14 58Z" fill="#FFF6EC" />
      </G>
    ),
  },
  pollito: {
    nombre: 'Pollito',
    cabeza: { x: 50, top: 25, ancho: 62 },
    ojos: { x1: 37, x2: 63, y: 52, r: 7.5 },
    nariz: <Path d="M43 62h14l-7 10Z" fill="#F5883B" {...linea} />,
    cuerpo: (
      <G>
        <Path d="M10 66C2 56 10 74 24 78ZM90 66C98 56 90 74 76 78Z" fill="#F5C22E" {...linea} />
        <Circle cx={50} cy={58} r={35} fill="#FFD84D" {...linea} />
        <Path d="M42 25C38 14 46 10 49 20C51 9 61 12 57 25" {...fina} />
        <Path d="M42 92v-5M58 92v-5" {...fina} stroke="#F5883B" />
      </G>
    ),
  } as Personaje,
  aguacate: {
    nombre: 'Aguacate',
    cabeza: { x: 50, top: 12, ancho: 40 },
    ojos: { x1: 41, x2: 59, y: 44, r: 6.5 },
    boca: { x: 50, y: 53, w: 5.5 },
    cuerpo: (
      <G>
        <Path d="M50 10C64 10 68 30 74 44C86 70 72 91 50 91S14 70 26 44C32 30 36 10 50 10Z" fill="#7FA864" {...linea} />
        <Path d="M50 18C59 18 62 34 68 47C77 68 66 83 50 83S23 68 32 47C38 34 41 18 50 18Z" fill="#E4EEA8" />
        <Circle cx={50} cy={70} r={11} fill="#A8713F" {...linea} />
      </G>
    ),
  },
  fresa: {
    nombre: 'Fresa',
    cabeza: { x: 50, top: 26, ancho: 52 },
    ojos: { x1: 36, x2: 64, y: 54, r: 8 },
    boca: { x: 50, y: 66, w: 7 },
    cuerpo: (
      <G>
        <Path d="M50 90C30 80 15 62 17 46C19 30 38 28 50 36C62 28 81 30 83 46C85 62 70 80 50 90Z" fill="#F0687C" {...linea} />
        <Path d="M50 36 32 24l14 2-2-14 8 9 8-9-2 14 14-2Z" fill="#7FB860" {...linea} />
        <Path d="M28 70h.1M72 70h.1M50 82h.1M38 78h.1M62 78h.1" stroke="#FFE3A1" strokeWidth={4} strokeLinecap="round" />
      </G>
    ),
  },
  huevo: {
    nombre: 'Huevo',
    cabeza: { x: 50, top: 24, ancho: 56 },
    ojos: { x1: 43, x2: 61, y: 50, r: 6 },
    boca: { x: 52, y: 60, w: 5 },
    cuerpo: (
      <G>
        <Path d="M20 52C14 34 30 20 46 24C60 14 84 26 82 46C92 58 82 82 62 82C50 90 30 88 24 74C14 70 14 58 20 52Z" fill="#fff" {...linea} />
        <Circle cx={52} cy={54} r={21} fill="#FFC233" {...linea} />
      </G>
    ),
  },
  tostada: {
    nombre: 'Tostada',
    cabeza: { x: 50, top: 16, ancho: 54 },
    ojos: { x1: 40, x2: 60, y: 54, r: 7 },
    boca: { x: 50, y: 65, w: 6 },
    cuerpo: (
      <G>
        <Path d="M20 40C10 33 16 16 33 17C42 12 58 12 67 17C84 16 90 33 80 40V82a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6Z" fill="#D99A55" {...linea} />
        <Path d="M27 42c-5-6 0-18 10-17c8-4 18-4 26 0c10-1 15 11 10 17v37H27Z" fill="#FBE0A8" />
        <Rect x={41} y={26} width={18} height={12} rx={3} fill="#FFF3A6" {...linea} transform="rotate(-8 50 32)" />
      </G>
    ),
  },
  helado: {
    nombre: 'Helado',
    cabeza: { x: 50, top: 14, ancho: 48 },
    ojos: { x1: 41, x2: 59, y: 40, r: 6.5 },
    boca: { x: 50, y: 49, w: 5 },
    cuerpo: (
      <G>
        <Path d="M32 52 50 92 68 52Z" fill="#E9B676" {...linea} />
        <Path d="M38 62l12 12M50 56l12 12" {...fina} stroke="#C58F4E" />
        <Path d="M24 54C14 40 24 22 40 26C42 12 66 10 68 26C84 24 90 44 76 54Z" fill="#F7A6C4" {...linea} />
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
function Cara({ p, estado, parpadeo }: { p: Personaje; estado: Estado; parpadeo: boolean }) {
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
    let dx = afuera ? lado * r * 0.45 : 0;
    let dy = r * 0.08;
    let rp = r * 0.52;
    let rb = r;
    if (estado === 'sorprendido') { dx = 0; dy = 0; rp = r * 0.33; rb = r * 1.1; }
    if (estado === 'triste') { dx = lado * -r * 0.1; dy = r * 0.32; rp = r * 0.55; }
    if (estado === 'pensando') { dx = r * 0.35; dy = -r * 0.38; }
    if (estado === 'enfadado') { dx = 0; dy = r * 0.12; rp = r * 0.45; }
    return (
      <G key={i}>
        <Circle cx={cx} cy={y} r={rb} fill="#fff" {...linea} />
        <Circle cx={cx + dx} cy={y + dy} r={rp} fill={T} />
        <Circle cx={cx + dx - rp * 0.32} cy={y + dy - rp * 0.34} r={Math.max(1.2, rp * 0.3)} fill="#fff" />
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
    alegre || estado === 'durmiendo' ? (
      <G>
        <Ellipse cx={x1 - r * 0.45} cy={y + r * 1.25} rx={r * 0.55} ry={r * 0.32} fill={ROSA} opacity={0.65} />
        <Ellipse cx={x2 + r * 0.45} cy={y + r * 1.25} rx={r * 0.55} ry={r * 0.32} fill={ROSA} opacity={0.65} />
      </G>
    ) : null;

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
      {p.nariz}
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
function Complemento({ p, tipo }: { p: Personaje; tipo: Accesorio }) {
  if (tipo === 'ninguno') return null;
  const { x, top, ancho } = p.cabeza;
  const a = ancho * 0.42;
  if (tipo === 'gafas') {
    const { x1, x2, y, r } = p.ojos;
    return (
      <G>
        <Circle cx={x1} cy={y} r={r + 3.5} fill="rgba(255,255,255,0.18)" {...linea} strokeWidth={2.6} />
        <Circle cx={x2} cy={y} r={r + 3.5} fill="rgba(255,255,255,0.18)" {...linea} strokeWidth={2.6} />
        <Path d={`M${x1 + r + 3.5} ${y}H${x2 - r - 3.5}`} {...fina} strokeWidth={2.6} />
      </G>
    );
  }
  if (tipo === 'gorro')
    return (
      <G>
        <Path d={`M${x - a} ${top + 12}C${x - a} ${top - 20} ${x + a} ${top - 20} ${x + a} ${top + 12}Z`} fill="#E4574F" {...linea} />
        <Rect x={x - a - 2} y={top + 8} width={2 * a + 4} height={10} rx={4} fill="#C2403A" {...linea} />
        <Circle cx={x} cy={top - 13} r={5.5} fill="#fff" {...linea} />
      </G>
    );
  if (tipo === 'lazo')
    return (
      <G>
        <Path d={`M${x + a * 0.55} ${top + 8}l-12-8v16ZM${x + a * 0.55} ${top + 8}l12-8v16Z`} fill="#F27AA0" {...linea} />
        <Circle cx={x + a * 0.55} cy={top + 8} r={3.5} fill="#F7A6C4" {...linea} strokeWidth={2} />
      </G>
    );
  if (tipo === 'corona')
    return (
      <Path
        d={`M${x - 13} ${top + 8}V${top - 6}L${x - 6.500} ${top + 1}L${x} ${top - 10}L${x + 6.500} ${top + 1}L${x + 13} ${top - 6}V${top + 8}Z`}
        fill="#FFC233"
        {...linea}
        strokeWidth={2.6}
      />
    );
  // bufanda
  return (
    <G>
      <Path d="M22 78Q50 96 78 78L76 90Q50 106 24 90Z" fill="#4F8FD8" {...linea} />
      <Path d="M64 88l6 12 8-4-4-12Z" fill="#4F8FD8" {...linea} />
    </G>
  );
}

export default function Avatar({
  valor,
  tamano = 24,
  estado = 'neutral',
  accesorio = 'ninguno',
  parpadeo = false,
}: {
  valor: string;
  tamano?: number;
  estado?: Estado;
  accesorio?: Accesorio;
  parpadeo?: boolean;
}) {
  const p = PERSONAJES[valor.startsWith('av:') ? valor.slice(3) : 'frenchie'] ?? PERSONAJES.frenchie;
  if (!valor.startsWith('av:') && valor.length > 0 && !/^[a-z]/i.test(valor))
    return <Text style={{ fontSize: tamano * 0.8, lineHeight: tamano }}>{valor}</Text>;
  return (
    <Svg width={tamano} height={tamano} viewBox="-4 -6 108 112">
      {p.cuerpo}
      <Cara p={p} estado={estado} parpadeo={parpadeo} />
      <Complemento p={p} tipo={accesorio} />
    </Svg>
  );
}
