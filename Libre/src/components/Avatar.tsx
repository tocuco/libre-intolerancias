/**
 * Iconos de perfil: comidas y objetos con carita, dibujados en SVG con trazo grueso y color plano.
 * Son dibujos originales de la app.
 */
import { ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { tono } from '../theme';

export type Estado = 'neutral' | 'feliz' | 'celebrando' | 'sorprendido' | 'pensando' | 'triste' | 'enfadado' | 'durmiendo';
export type Accesorio =
  | 'ninguno' | 'gafas' | 'gafas_sol' | 'gorra' | 'gorro' | 'auriculares' | 'lazo' | 'flor' | 'corona' | 'pajarita' | 'bufanda';
export interface Mirada {
  x: number;
  y: number;
}
/** Lo que define el aspecto de un icono; un Perfil lo cumple. */
export interface Aspecto {
  avatar: string;
  accesorio?: Accesorio;
}

const T = '#3B2F45';
const o = { stroke: T, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const fino = { stroke: T, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

type Dibujo = {
  nombre: string;
  /** Centro de la cara y altura a la que se apoyan los sombreros */
  cara: [number, number];
  arriba: number;
  cuerpo: () => ReactNode;
};

const redondo = (color: string) => <Circle cx={50} cy={55} r={33} fill={color} {...o} />;

export const DIBUJOS: Record<string, Dibujo> = {
  'av:futbol': {
    nombre: 'Balón de fútbol', cara: [50, 56], arriba: 24,
    cuerpo: () => (
      <>
        {redondo('#FFFFFF')}
        <Path d="M50 23 L60 30 L56 38 H44 L40 30 Z M18 48 L27 45 L31 56 L23 64 Z M82 48 L73 45 L69 56 L77 64 Z M38 86 L40 77 H60 L62 86 Q50 90 38 86 Z" fill={T} />
      </>
    ),
  },
  'av:basket': {
    nombre: 'Balón de baloncesto', cara: [50, 56], arriba: 24,
    cuerpo: () => (
      <>
        {redondo('#F28C38')}
        <Path d="M50 22 V37 M50 78 V88 M17 55 H28 M72 55 H83 M27 31 Q40 45 27 80 M73 31 Q60 45 73 80" fill="none" {...fino} />
      </>
    ),
  },
  'av:pizza': {
    nombre: 'Pizza', cara: [50, 49], arriba: 18,
    cuerpo: () => (
      <>
        <Path d="M16 30 Q50 14 84 30 L54 88 Q50 93 46 88 Z" fill="#FFD166" {...o} />
        <Path d="M14 29 Q50 8 86 29 Q88 36 80 36 Q50 22 20 36 Q12 36 14 29 Z" fill="#E09F5A" {...o} />
        <Circle cx={30} cy={40} r={4.5} fill="#E4574F" />
        <Circle cx={71} cy={42} r={4.5} fill="#E4574F" />
        <Circle cx={50} cy={74} r={5} fill="#E4574F" />
      </>
    ),
  },
  'av:hamburguesa': {
    nombre: 'Hamburguesa', cara: [50, 39], arriba: 20,
    cuerpo: () => (
      <>
        <Path d="M16 52 C16 10 84 10 84 52 Z" fill="#F0A95B" {...o} />
        <Path d="M14 56 Q22 64 30 56 Q38 64 46 56 Q54 64 62 56 Q70 64 78 56 Q86 62 86 54 L14 54 Z" fill="#7BC65B" {...fino} />
        <Rect x={15} y={61} width={70} height={11} rx={5.5} fill="#8A5038" {...o} />
        <Path d="M17 74 H83 Q83 86 70 86 H30 Q17 86 17 74 Z" fill="#F0A95B" {...o} />
        <Ellipse cx={34} cy={25} rx={2.4} ry={1.4} fill="#FFF3D6" />
        <Ellipse cx={55} cy={19} rx={2.4} ry={1.4} fill="#FFF3D6" />
        <Ellipse cx={70} cy={28} rx={2.4} ry={1.4} fill="#FFF3D6" />
      </>
    ),
  },
  'av:taco': {
    nombre: 'Taco', cara: [50, 62], arriba: 26,
    cuerpo: () => (
      <>
        <Path d="M18 60 Q14 44 28 44 Q26 30 42 34 Q50 22 60 33 Q76 28 74 44 Q88 46 82 60 Z" fill="#7BC65B" {...o} />
        <Circle cx={34} cy={42} r={5} fill="#E4574F" />
        <Circle cx={66} cy={41} r={5} fill="#E4574F" />
        <Path d="M10 76 C10 30 90 30 90 76 Q90 82 82 82 H18 Q10 82 10 76 Z" fill="#FFCB5C" {...o} />
      </>
    ),
  },
  'av:sushi': {
    nombre: 'Sushi', cara: [50, 63], arriba: 24,
    cuerpo: () => (
      <>
        <Rect x={19} y={40} width={62} height={46} rx={20} fill="#FFFFFF" {...o} />
        <Path d="M14 46 Q18 24 50 24 Q82 24 86 46 Q84 52 76 50 Q50 40 24 50 Q16 52 14 46 Z" fill="#FF8A65" {...o} />
        <Path d="M32 31 L28 42 M48 28 L45 40 M64 30 L62 41" stroke="#FFD9CC" strokeWidth={3} strokeLinecap="round" />
      </>
    ),
  },
  'av:donut': {
    nombre: 'Dónut', cara: [50, 68], arriba: 22,
    cuerpo: () => (
      <>
        {redondo('#E8A866')}
        <Path d="M18 52 C18 14 82 14 82 52 Q76 60 70 53 Q64 62 57 54 Q50 58 43 54 Q36 62 30 53 Q22 60 18 52 Z" fill="#FF8FB3" {...fino} />
        <Ellipse cx={50} cy={41} rx={10} ry={7} fill="#FBF4EC" {...fino} />
        <Path d="M30 36 l5 -3 M42 29 l5 2 M62 29 l4 -3 M68 40 l5 2 M32 48 l4 3 M64 50 l5 -2" stroke="#FFF" strokeWidth={2.6} strokeLinecap="round" />
      </>
    ),
  },
  'av:helado': {
    nombre: 'Helado', cara: [50, 40], arriba: 14,
    cuerpo: () => (
      <>
        <Path d="M29 56 H71 L53 92 Q50 95 47 92 Z" fill="#E8A866" {...o} />
        <Path d="M36 62 L58 80 M64 62 L42 80" stroke="#B87A3C" strokeWidth={2} />
        <Path d="M24 50 C10 30 30 12 50 14 C70 12 90 30 76 50 Q80 62 68 60 Q62 66 55 60 Q48 66 42 60 Q34 66 30 58 Q20 62 24 50 Z" fill="#FFB6CF" {...o} />
      </>
    ),
  },
  'av:cupcake': {
    nombre: 'Cupcake', cara: [50, 68], arriba: 16,
    cuerpo: () => (
      <>
        <Path d="M22 55 H78 L71 88 Q70 90 67 90 H33 Q30 90 29 88 Z" fill="#8ED1D9" {...o} />
        <Path d="M20 56 C8 46 22 34 32 36 C28 22 46 18 50 24 C56 14 74 24 68 36 C82 32 92 48 80 56 Z" fill="#FFF0F5" {...o} />
        <Circle cx={50} cy={17} r={6} fill="#E4574F" {...fino} />
      </>
    ),
  },
  'av:fresa': {
    nombre: 'Fresa', cara: [50, 54], arriba: 22,
    cuerpo: () => (
      <>
        <Path d="M50 92 C24 80 10 52 20 36 C30 24 70 24 80 36 C90 52 76 80 50 92 Z" fill="#F4566B" {...o} />
        <Path d="M50 32 Q40 38 32 28 Q42 28 40 16 Q50 24 50 14 Q54 24 62 18 Q58 28 70 28 Q60 38 50 32 Z" fill="#6CBF5A" {...fino} />
        <Path d="M27 46 v3 M73 46 v3 M33 70 v3 M67 70 v3 M50 80 v3" stroke="#FFE08A" strokeWidth={3} strokeLinecap="round" />
      </>
    ),
  },
  'av:aguacate': {
    nombre: 'Aguacate', cara: [50, 44], arriba: 14,
    cuerpo: () => (
      <>
        <Path d="M50 12 C66 12 66 34 76 48 C92 70 76 92 50 92 C24 92 8 70 24 48 C34 34 34 12 50 12 Z" fill="#6E9E4A" {...o} />
        <Path d="M50 19 C61 19 61 37 70 50 C83 68 70 85 50 85 C30 85 17 68 30 50 C39 37 39 19 50 19 Z" fill="#DDEB9B" />
        <Circle cx={50} cy={70} r={12} fill="#9A6236" {...fino} />
      </>
    ),
  },
  'av:sandia': {
    nombre: 'Sandía', cara: [50, 50], arriba: 30,
    cuerpo: () => (
      <>
        <Path d="M10 34 H90 C90 66 72 88 50 88 C28 88 10 66 10 34 Z" fill="#5FAE4E" {...o} />
        <Path d="M17 34 H83 C83 62 68 80 50 80 C32 80 17 62 17 34 Z" fill="#F95F6B" />
        <Path d="M27 45 v4 M73 45 v4 M36 67 v4 M64 67 v4 M50 73 v3" stroke={T} strokeWidth={3} strokeLinecap="round" />
      </>
    ),
  },
  'av:platano': {
    nombre: 'Plátano', cara: [52, 58], arriba: 20,
    cuerpo: () => (
      <>
        <Path d="M62 14 L72 16 C92 46 82 90 36 90 C20 90 12 84 14 78 C50 76 64 52 62 14 Z" fill="#FFD94D" {...o} />
        <Path d="M62 14 L64 9 L72 10 L72 16 Z" fill="#8A6A3C" {...fino} />
      </>
    ),
  },
  'av:pina': {
    nombre: 'Piña', cara: [50, 62], arriba: 28,
    cuerpo: () => (
      <>
        <Path d="M50 36 L32 14 L44 22 L50 6 L56 22 L68 14 Z" fill="#6CBF5A" {...o} />
        <Ellipse cx={50} cy={62} rx={27} ry={30} fill="#FFBE45" {...o} />
        <Path d="M30 44 l8 8 M62 36 l10 10 M28 76 l8 8 M70 72 l-8 8 M70 44 l-8 8 M38 36 l-10 10" stroke="#D98E1F" strokeWidth={2.4} strokeLinecap="round" />
      </>
    ),
  },
  'av:manzana': {
    nombre: 'Manzana', cara: [50, 56], arriba: 26,
    cuerpo: () => (
      <>
        <Path d="M50 32 C68 18 90 32 84 58 C80 80 64 94 50 86 C36 94 20 80 16 58 C10 32 32 18 50 32 Z" fill="#EF5B5B" {...o} />
        <Path d="M50 31 Q49 20 54 13" fill="none" {...o} />
        <Path d="M54 22 Q66 8 74 18 Q64 28 54 22 Z" fill="#6CBF5A" {...fino} />
      </>
    ),
  },
  'av:zanahoria': {
    nombre: 'Zanahoria', cara: [50, 48], arriba: 24,
    cuerpo: () => (
      <>
        <Path d="M50 30 Q30 8 34 8 Q46 10 50 24 Q52 4 60 6 Q62 14 54 28 Q68 12 72 18 Q68 28 56 32 Z" fill="#6CBF5A" {...fino} />
        <Path d="M24 40 C28 24 72 24 76 40 C76 56 58 92 50 93 C42 92 24 56 24 40 Z" fill="#FF9440" {...o} />
        <Path d="M30 64 h9 M68 58 h-8 M44 78 h7" {...fino} stroke="#C9661C" />
      </>
    ),
  },
  'av:huevo': {
    nombre: 'Huevo frito', cara: [50, 52], arriba: 24,
    cuerpo: () => (
      <>
        <Path d="M30 22 C50 10 64 26 78 30 C94 36 90 56 82 62 C92 78 70 94 56 86 C40 96 18 86 20 70 C6 60 10 40 22 38 C20 32 24 26 30 22 Z" fill="#FFFFFF" {...o} />
        <Circle cx={50} cy={55} r={22} fill="#FFC53D" {...fino} />
      </>
    ),
  },
  'av:cafe': {
    nombre: 'Taza de café', cara: [45, 62], arriba: 34,
    cuerpo: () => (
      <>
        <Path d="M36 28 q-6 -7 0 -14 M52 28 q-6 -7 0 -14" fill="none" {...fino} />
        <Path d="M72 48 C94 44 94 74 70 72" fill="none" {...o} strokeWidth={6} />
        <Path d="M16 38 H74 V66 C74 96 16 96 16 66 Z" fill="#8FB8F2" {...o} />
        <Ellipse cx={45} cy={39} rx={29} ry={6} fill="#7A4B2E" {...fino} />
      </>
    ),
  },
  'av:batido': {
    nombre: 'Batido', cara: [50, 62], arriba: 26,
    cuerpo: () => (
      <>
        <Path d="M56 32 L66 7 L76 11" fill="none" stroke="#E4574F" strokeWidth={6} strokeLinecap="round" />
        <Path d="M24 38 H76 L68 90 Q67 93 63 93 H37 Q33 93 32 90 Z" fill="#C6A4F0" {...o} />
        <Rect x={20} y={29} width={60} height={11} rx={5.5} fill="#FFFFFF" {...o} />
      </>
    ),
  },
  'av:pan': {
    nombre: 'Pan de molde', cara: [50, 58], arriba: 22,
    cuerpo: () => (
      <>
        <Path d="M24 88 V46 C8 40 14 18 34 22 Q50 16 66 22 C86 18 92 40 76 46 V88 Q76 90 72 90 H28 Q24 90 24 88 Z" fill="#D9964F" {...o} />
        <Path d="M31 83 V42 C20 36 24 27 36 29 Q50 24 64 29 C76 27 80 36 69 42 V83 Z" fill="#FFE3AE" />
      </>
    ),
  },
  'av:queso': {
    nombre: 'Queso', cara: [46, 66], arriba: 32,
    cuerpo: () => (
      <>
        <Path d="M10 50 L72 22 Q88 28 90 50 Z" fill="#FFE27A" {...o} />
        <Path d="M10 50 H90 V84 Q90 86 86 86 H14 Q10 86 10 84 Z" fill="#FFCF45" {...o} />
        <Circle cx={20} cy={74} r={4.5} fill="#E5A91F" />
        <Circle cx={77} cy={63} r={6} fill="#E5A91F" />
        <Circle cx={66} cy={37} r={4} fill="#E5A91F" />
      </>
    ),
  },
  'av:cactus': {
    nombre: 'Cactus', cara: [50, 46], arriba: 18,
    cuerpo: () => (
      <>
        <Path d="M34 56 H22 Q14 56 14 46 V38 M66 62 H78 Q86 62 86 52 V44" fill="none" stroke={T} strokeWidth={15} strokeLinecap="round" />
        <Path d="M34 56 H22 Q14 56 14 46 V38 M66 62 H78 Q86 62 86 52 V44" fill="none" stroke="#6CBF5A" strokeWidth={9} strokeLinecap="round" />
        <Rect x={31} y={16} width={38} height={62} rx={19} fill="#6CBF5A" {...o} />
        <Path d="M28 74 H72 L66 93 H34 Z" fill="#E08352" {...o} />
      </>
    ),
  },
  'av:estrella': {
    nombre: 'Estrella', cara: [50, 56], arriba: 24,
    cuerpo: () => (
      <Path d="M50 9 L62 34 L90 37 L69 57 L75 86 L50 71 L25 86 L31 57 L10 37 L38 34 Z" fill="#FFD23F" {...o} strokeWidth={3.4} />
    ),
  },
  'av:nube': {
    nombre: 'Nube', cara: [50, 57], arriba: 26,
    cuerpo: () => (
      <Path d="M24 80 C4 80 4 52 24 52 C20 30 44 20 56 34 C68 24 86 36 80 52 C98 52 96 80 76 80 Z" fill="#CBE7FF" {...o} />
    ),
  },
  'av:luna': {
    nombre: 'Luna', cara: [38, 58], arriba: 24,
    cuerpo: () => <Path d="M58 12 C36 30 46 72 88 66 C78 94 30 100 14 66 C2 38 24 10 58 12 Z" fill="#FFE59A" {...o} />,
  },
  'av:planeta': {
    nombre: 'Planeta', cara: [50, 48], arriba: 22,
    cuerpo: () => (
      <>
        {redondo('#A48BF0')}
        <Path d="M19 62 C-4 80 40 82 70 70 C100 58 100 42 81 46" fill="none" stroke={T} strokeWidth={9} strokeLinecap="round" />
        <Path d="M19 62 C-4 80 40 82 70 70 C100 58 100 42 81 46" fill="none" stroke="#FFB86B" strokeWidth={4} strokeLinecap="round" />
      </>
    ),
  },
  'av:mando': {
    nombre: 'Videoconsola', cara: [50, 52], arriba: 30,
    cuerpo: () => (
      <>
        <Path d="M30 32 H70 C92 32 98 82 82 84 C72 86 70 70 60 70 H40 C30 70 28 86 18 84 C2 82 8 32 30 32 Z" fill="#7E8AE0" {...o} />
        <Path d="M22 50 h11 M27.5 44.5 v11" stroke="#FFF" strokeWidth={3.6} strokeLinecap="round" />
        <Circle cx={72} cy={46} r={3.4} fill="#FFD23F" />
        <Circle cx={79} cy={53} r={3.4} fill="#FF7A8A" />
      </>
    ),
  },
};

export const ACCESORIOS: { id: Accesorio; nombre: string }[] = [
  { id: 'ninguno', nombre: 'Nada' },
  { id: 'gafas', nombre: 'Gafas' },
  { id: 'gafas_sol', nombre: 'De sol' },
  { id: 'gorra', nombre: 'Gorra' },
  { id: 'gorro', nombre: 'Gorro' },
  { id: 'auriculares', nombre: 'Cascos' },
  { id: 'lazo', nombre: 'Lazo' },
  { id: 'flor', nombre: 'Flor' },
  { id: 'corona', nombre: 'Corona' },
  { id: 'pajarita', nombre: 'Pajarita' },
  { id: 'bufanda', nombre: 'Bufanda' },
];

const dibujo = (avatar: string) => DIBUJOS[avatar] ?? DIBUJOS['av:fresa'];
export const nombreAvatar = (avatar: string) => dibujo(avatar).nombre;

export default function Avatar({
  aspecto,
  tamano = 24,
  estado = 'neutral',
  parpadeo = false,
  mirada = { x: 0, y: 0 },
}: {
  aspecto: Aspecto;
  tamano?: number;
  estado?: Estado;
  parpadeo?: boolean;
  mirada?: Mirada;
}) {
  const d = dibujo(aspecto.avatar);
  const [x, y] = d.cara;
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 100 100">
      {d.cuerpo()}
      <Cara x={x} y={y} estado={estado} parpadeo={parpadeo} mirada={mirada} />
      <Complemento tipo={aspecto.accesorio ?? 'ninguno'} x={x} y={y} arriba={d.arriba} />
    </Svg>
  );
}

function Cara({ x, y, estado, parpadeo, mirada }: { x: number; y: number; estado: Estado; parpadeo: boolean; mirada: Mirada }) {
  const contentos = estado === 'feliz' || estado === 'celebrando';
  const cerrados = parpadeo || estado === 'durmiendo';
  const mx = (estado === 'pensando' ? 1 : mirada.x) * 1.8;
  const my = (estado === 'pensando' ? -1 : mirada.y) * 1.6;
  const ojos = [x - 10, x + 10];
  const linea = { stroke: T, strokeWidth: 2.6, strokeLinecap: 'round' as const, fill: 'none' };
  return (
    <>
      {ojos.map((ex) =>
        contentos ? (
          <Path key={ex} d={`M${ex - 4.5} ${y + 1} Q${ex} ${y - 5} ${ex + 4.5} ${y + 1}`} {...linea} />
        ) : cerrados ? (
          <Path key={ex} d={`M${ex - 4.5} ${y} Q${ex} ${y + 3} ${ex + 4.5} ${y}`} {...linea} />
        ) : (
          <G key={ex}>
            <Ellipse cx={ex + mx} cy={y + my} rx={estado === 'sorprendido' ? 5 : 4.2} ry={estado === 'sorprendido' ? 6 : 5.2} fill={T} />
            <Circle cx={ex + mx + 1.4} cy={y + my - 1.8} r={1.6} fill="#fff" />
          </G>
        )
      )}
      {estado === 'enfadado' && <Path d={`M${x - 15} ${y - 10} L${x - 6} ${y - 6} M${x + 15} ${y - 10} L${x + 6} ${y - 6}`} {...linea} />}
      {estado === 'triste' && <Path d={`M${x - 15} ${y - 7} L${x - 6} ${y - 10} M${x + 15} ${y - 7} L${x + 6} ${y - 10}`} {...linea} />}
      <Ellipse cx={x - 17} cy={y + 7} rx={4} ry={2.4} fill="#FF5C7A" opacity={0.45} />
      <Ellipse cx={x + 17} cy={y + 7} rx={4} ry={2.4} fill="#FF5C7A" opacity={0.45} />
      {estado === 'sorprendido' ? (
        <Ellipse cx={x} cy={y + 11} rx={3} ry={4} fill="#7A2D45" {...fino} />
      ) : contentos ? (
        <Path d={`M${x - 7} ${y + 7} Q${x} ${y + 9} ${x + 7} ${y + 7} Q${x + 5} ${y + 17} ${x} ${y + 17} Q${x - 5} ${y + 17} ${x - 7} ${y + 7} Z`} fill="#8C3450" {...fino} />
      ) : estado === 'triste' || estado === 'enfadado' ? (
        <Path d={`M${x - 5} ${y + 13} Q${x} ${y + 8} ${x + 5} ${y + 13}`} {...linea} />
      ) : (
        <Path d={`M${x - 5} ${y + 8} Q${x} ${y + 13} ${x + 5} ${y + 8}`} {...linea} />
      )}
    </>
  );
}

/** Los complementos se colocan respecto a la cara y la parte de arriba de cada dibujo. */
function Complemento({ tipo, x, y, arriba }: { tipo: Accesorio; x: number; y: number; arriba: number }) {
  const t = arriba;
  switch (tipo) {
    case 'gafas':
    case 'gafas_sol':
      return (
        <>
          {[x - 10, x + 10].map((ex) => (
            <Circle key={ex} cx={ex} cy={y} r={8} fill={tipo === 'gafas_sol' ? '#2C2F45' : 'none'} {...fino} />
          ))}
          <Path d={`M${x - 2} ${y - 1} Q${x} ${y - 3} ${x + 2} ${y - 1}`} fill="none" {...fino} />
          {tipo === 'gafas_sol' && [x - 10, x + 10].map((ex) => <Line key={ex} x1={ex - 4} y1={y} x2={ex - 1} y2={y - 4} stroke="#fff" strokeWidth={1.8} strokeLinecap="round" />)}
        </>
      );
    case 'gorra':
      return (
        <G transform={`translate(${x} ${t})`}>
          <Path d="M-18 6 C-18 -15 18 -15 18 6 Z" fill="#5C7CFA" {...fino} />
          <Path d="M10 5 C24 2 32 5 34 10 C26 11 16 10 9 8 Z" fill="#4C6EF5" {...fino} />
        </G>
      );
    case 'gorro':
      return (
        <G transform={`translate(${x} ${t})`}>
          <Path d="M-18 4 C-18 -18 18 -18 18 4 Z" fill="#EF6F6C" {...fino} />
          <Rect x={-20} y={1} width={40} height={8} rx={4} fill="#FFF3EA" {...fino} />
          <Circle cx={0} cy={-13} r={5} fill="#FFF3EA" {...fino} />
        </G>
      );
    case 'auriculares':
      return (
        <>
          <Path d={`M${x - 28} ${y} C${x - 28} ${t - 14} ${x + 28} ${t - 14} ${x + 28} ${y}`} fill="none" stroke="#4A4E69" strokeWidth={4} strokeLinecap="round" />
          {[x - 33, x + 23].map((ax) => (
            <Rect key={ax} x={ax} y={y - 8} width={10} height={17} rx={5} fill="#7C83C9" {...fino} />
          ))}
        </>
      );
    case 'lazo':
      return (
        <G transform={`translate(${x + 15} ${t + 3}) rotate(14)`}>
          <Path d="M0 0 C-8 -9 -14 -6 -13 0 C-14 7 -8 10 0 2 Z M0 0 C8 -9 14 -6 13 0 C14 7 8 10 0 2 Z" fill="#FF6FA5" {...fino} />
          <Circle cx={0} cy={1} r={3.6} fill="#FFA6C6" {...fino} />
        </G>
      );
    case 'flor':
      return (
        <G transform={`translate(${x + 16} ${t + 3})`}>
          {[0, 72, 144, 216, 288].map((g) => (
            <Ellipse key={g} cx={0} cy={-6} rx={4} ry={6} fill="#fff" {...fino} strokeWidth={1.4} transform={`rotate(${g})`} />
          ))}
          <Circle r={3.6} fill="#FFC94D" />
        </G>
      );
    case 'corona':
      return (
        <G transform={`translate(${x} ${t})`}>
          <Path d="M-14 4 L-16 -13 L-7 -5 L0 -16 L7 -5 L16 -13 L14 4 Z" fill="#FFCB47" {...fino} />
          <Circle cx={0} cy={-3} r={2.4} fill="#4FC3D9" />
        </G>
      );
    case 'pajarita':
      return (
        <G transform={`translate(${x} ${y + 23})`}>
          <Path d="M0 0 L-12 -7 V7 Z M0 0 L12 -7 V7 Z" fill="#E4574F" {...fino} />
          <Circle r={3.4} fill={tono('#E4574F', 0.25)} {...fino} />
        </G>
      );
    case 'bufanda':
      return (
        <G transform={`translate(${x} ${y + 20})`}>
          <Path d="M-24 0 Q0 9 24 0 L22 8 Q0 18 -22 8 Z" fill="#F2A33A" {...fino} />
          <Path d="M10 9 L19 6 L21 22 L13 23 Z" fill="#F2A33A" {...fino} />
        </G>
      );
    default:
      return null;
  }
}
