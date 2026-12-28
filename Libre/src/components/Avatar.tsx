import { useId } from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { tono } from '../theme';

/**
 * Las mascotas de Libre: cinco personajes redondos de dibujo animado, dibujados en vectorial para
 * poder combinar orejas, cuernos, color de ojos y complementos.
 */
export type Estado = 'neutral' | 'feliz' | 'enfadado' | 'triste' | 'sorprendido' | 'pensando' | 'durmiendo' | 'celebrando';
export type Orejas = 'auto' | 'ninguna' | 'oso' | 'gato' | 'conejo' | 'perro' | 'antenas';
export type Cuernos = 'auto' | 'ninguno' | 'peques' | 'curvos' | 'unicornio';
export type ColorOjos = 'auto' | 'cafe' | 'miel' | 'verde' | 'azul' | 'violeta' | 'gris';
export type Accesorio =
  | 'ninguno' | 'gafas' | 'gafas_sol' | 'gorra' | 'gorro' | 'auriculares' | 'lazo' | 'flor' | 'corona' | 'pajarita' | 'bufanda';
export type Mirada = { x: number; y: number };

/** Cómo es la mascota de un perfil (un Perfil cumple esta forma). */
export interface Aspecto {
  avatar: string;
  orejas?: Orejas;
  cuernos?: Cuernos;
  ojos?: ColorOjos;
  accesorio?: Accesorio;
}

interface Personaje {
  nombre: string;
  color: string;
  orejas: Orejas;
  cuernos: Cuernos;
  ojos: ColorOjos;
}

const PERSONAJES: Record<string, Personaje> = {
  pua: { nombre: 'Pua', color: '#F7A1B5', orejas: 'oso', cuernos: 'ninguno', ojos: 'violeta' },
  kai: { nombre: 'Kai', color: '#7FC4EA', orejas: 'ninguna', cuernos: 'peques', ojos: 'azul' },
  koa: { nombre: 'Koa', color: '#8FD3A6', orejas: 'antenas', cuernos: 'ninguno', ojos: 'verde' },
  mahina: { nombre: 'Mahina', color: '#B9A5EC', orejas: 'gato', cuernos: 'ninguno', ojos: 'miel' },
  hoku: { nombre: 'Hoku', color: '#F8C471', orejas: 'ninguna', cuernos: 'curvos', ojos: 'cafe' },
};

const personaje = (valor: string) => PERSONAJES[valor.replace('av:', '')] ?? PERSONAJES.pua;

export const nombreAvatar = (valor: string) => personaje(valor).nombre;

/** El aspecto completo, con lo que el perfil no haya cambiado tomado del personaje. */
export function aspectoDe(a: Aspecto) {
  const p = personaje(a.avatar);
  return {
    color: p.color,
    orejas: !a.orejas || a.orejas === 'auto' ? p.orejas : a.orejas,
    cuernos: !a.cuernos || a.cuernos === 'auto' ? p.cuernos : a.cuernos,
    ojos: !a.ojos || a.ojos === 'auto' ? p.ojos : a.ojos,
    accesorio: a.accesorio ?? ('ninguno' as Accesorio),
  };
}

export const OREJAS: { id: Orejas; nombre: string }[] = [
  { id: 'ninguna', nombre: 'Sin orejas' },
  { id: 'oso', nombre: 'Oso' },
  { id: 'gato', nombre: 'Gato' },
  { id: 'conejo', nombre: 'Conejo' },
  { id: 'perro', nombre: 'Perrito' },
  { id: 'antenas', nombre: 'Antenas' },
];
export const CUERNOS: { id: Cuernos; nombre: string }[] = [
  { id: 'ninguno', nombre: 'Sin cuernos' },
  { id: 'peques', nombre: 'Pequeños' },
  { id: 'curvos', nombre: 'Curvos' },
  { id: 'unicornio', nombre: 'Unicornio' },
];
export const OJOS: { id: ColorOjos; nombre: string; color: string }[] = [
  { id: 'cafe', nombre: 'Café', color: '#7A4A30' },
  { id: 'miel', nombre: 'Miel', color: '#C68A2E' },
  { id: 'verde', nombre: 'Verde', color: '#3E9B68' },
  { id: 'azul', nombre: 'Azul', color: '#3581C4' },
  { id: 'violeta', nombre: 'Violeta', color: '#7E5BC2' },
  { id: 'gris', nombre: 'Gris', color: '#65788A' },
];
export const ACCESORIOS: { id: Accesorio; nombre: string }[] = [
  { id: 'ninguno', nombre: 'Ninguno' },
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

const TINTA = '#33293A';
/** Centro de cada ojo: juntos, que es lo que da la cara tierna */
const OJOS_X = [41.6, 58.4];
const OJO_Y = 50;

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
  const id = `m${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const a = aspectoDe(aspecto);
  const borde = tono(a.color, -0.38);
  const linea = { stroke: borde, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const iris = OJOS.find((o) => o.id === a.ojos)?.color ?? '#7A4A30';

  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id={`${id}-c`} cx="36%" cy="30%" rx="78%" ry="78%">
          <Stop offset="0" stopColor={tono(a.color, 0.45)} />
          <Stop offset="0.55" stopColor={a.color} />
          <Stop offset="1" stopColor={tono(a.color, -0.12)} />
        </RadialGradient>
        <ClipPath id={`${id}-o`}>
          {OJOS_X.map((x) => (
            <Circle key={x} cx={x} cy={OJO_Y} r={8.6} />
          ))}
        </ClipPath>
      </Defs>

      <Orejotas tipo={a.orejas} color={a.color} linea={linea} detras />
      <Astas tipo={a.cuernos} />

      {/* Brazos: van detrás del cuerpo, unidos por arriba y separados por abajo */}
      {[false, true].map((espejo) => (
        <Path
          key={String(espejo)}
          transform={espejo ? 'translate(100 0) scale(-1 1)' : undefined}
          d={
            estado === 'celebrando'
              ? 'M27 46 C14 45 5 34 8 24 C10 18 18 19 18 26 C18 33 22 37 30 38 Z'
              : 'M27 49 C14 50 3 64 6 74 C8 81 16 80 16 73 C16 67 18 63 24 62 Z'
          }
          fill={a.color}
          {...linea}
        />
      ))}

      <Circle cx={50} cy={56} r={32} fill={`url(#${id}-c)`} {...linea} />
      <Ellipse cx={50} cy={73} rx={17} ry={10.5} fill="#fff" opacity={0.28} />
      <Ellipse cx={36} cy={34} rx={8} ry={4.5} fill="#fff" opacity={0.5} transform="rotate(-32 36 34)" />

      <Orejotas tipo={a.orejas} color={a.color} linea={linea} />

      <Cara estado={estado} parpadeo={parpadeo} mirada={mirada} iris={iris} color={a.color} borde={borde} recorte={`${id}-o`} />
      <Complemento tipo={a.accesorio} />
    </Svg>
  );
}

type Linea = { stroke: string; strokeWidth: number; strokeLinejoin: 'round'; strokeLinecap: 'round' };

/** `detras`: las que nacen por detrás de la cabeza; sin él, las que caen por delante. */
function Orejotas({ tipo, color, linea, detras = false }: { tipo: Orejas; color: string; linea: Linea; detras?: boolean }) {
  const dentro = tono(color, 0.55);
  if (tipo === 'perro') {
    if (detras) return null;
    return (
      <>
        <Path d="M31 28 C20 24 11 34 13 47 C14 55 23 55 26 47 C28 40 31 35 35 31 Z" fill={tono(color, -0.14)} {...linea} />
        <Path d="M69 28 C80 24 89 34 87 47 C86 55 77 55 74 47 C72 40 69 35 65 31 Z" fill={tono(color, -0.14)} {...linea} />
      </>
    );
  }
  if (!detras) return null;
  if (tipo === 'oso')
    return (
      <>
        {[26, 74].map((x) => (
          <G key={x}>
            <Circle cx={x} cy={30} r={11} fill={color} {...linea} />
            <Circle cx={x} cy={30} r={5.5} fill={dentro} />
          </G>
        ))}
      </>
    );
  if (tipo === 'gato')
    return (
      <>
        <Path d="M20 45 L21 17 Q22 13 26 16 L45 29 Z" fill={color} {...linea} />
        <Path d="M80 45 L79 17 Q78 13 74 16 L55 29 Z" fill={color} {...linea} />
        <Path d="M25 36 L25 22 L36 30 Z" fill={dentro} />
        <Path d="M75 36 L75 22 L64 30 Z" fill={dentro} />
      </>
    );
  if (tipo === 'conejo')
    return (
      <>
        {[
          { x: 36, g: -13 },
          { x: 64, g: 13 },
        ].map((o) => (
          <G key={o.x} transform={`rotate(${o.g} ${o.x} 22)`}>
            <Ellipse cx={o.x} cy={19} rx={7.5} ry={17} fill={color} {...linea} />
            <Ellipse cx={o.x} cy={18} rx={3.4} ry={11.5} fill={dentro} />
          </G>
        ))}
      </>
    );
  if (tipo === 'antenas')
    return (
      <>
        <Path d="M40 28 Q34 16 27 13" fill="none" {...linea} strokeWidth={2.6} />
        <Path d="M60 28 Q66 16 73 13" fill="none" {...linea} strokeWidth={2.6} />
        <Circle cx={26} cy={12} r={6.5} fill={tono(color, -0.12)} {...linea} />
        <Circle cx={74} cy={12} r={6.5} fill={tono(color, -0.12)} {...linea} />
        <Circle cx={24} cy={10} r={2} fill="#fff" opacity={0.7} />
        <Circle cx={72} cy={10} r={2} fill="#fff" opacity={0.7} />
      </>
    );
  return null;
}

function Astas({ tipo }: { tipo: Cuernos }) {
  const hueso = { fill: '#FFF0CC', stroke: '#C9A25A', strokeWidth: 1.8, strokeLinejoin: 'round' as const };
  if (tipo === 'peques')
    return (
      <>
        <Path d="M31 33 Q29 20 36 17 Q43 22 43 28 Z" {...hueso} />
        <Path d="M69 33 Q71 20 64 17 Q57 22 57 28 Z" {...hueso} />
      </>
    );
  if (tipo === 'curvos')
    return (
      <>
        <Path d="M33 33 C19 29 14 17 20 7 C22 17 30 21 43 27 Z" {...hueso} />
        <Path d="M67 33 C81 29 86 17 80 7 C78 17 70 21 57 27 Z" {...hueso} />
      </>
    );
  if (tipo === 'unicornio')
    return (
      <>
        <Path d="M43 28 L50 3 L57 28 Z" fill="#FFE1F0" stroke="#D88BB6" strokeWidth={1.8} strokeLinejoin="round" />
        <Path d="M45 21 L54 17 M47 14 L52 11" stroke="#D88BB6" strokeWidth={1.4} strokeLinecap="round" />
      </>
    );
  return null;
}

function Cara({
  estado,
  parpadeo,
  mirada,
  iris,
  color,
  borde,
  recorte,
}: {
  estado: Estado;
  parpadeo: boolean;
  mirada: Mirada;
  iris: string;
  color: string;
  borde: string;
  recorte: string;
}) {
  const contentos = estado === 'feliz' || estado === 'celebrando';
  const cerrados = parpadeo || estado === 'durmiendo';
  const mx = estado === 'pensando' ? 1.8 : mirada.x * 2.2;
  const my = estado === 'pensando' ? -2.4 : estado === 'triste' ? 1.6 : mirada.y * 2;
  const trazo = { stroke: TINTA, strokeWidth: 2.4, strokeLinecap: 'round' as const, fill: 'none' };

  return (
    <>
      {contentos ? (
        OJOS_X.map((x) => <Path key={x} d={`M${x - 6.5} ${OJO_Y + 2} Q${x} ${OJO_Y - 7} ${x + 6.5} ${OJO_Y + 2}`} {...trazo} />)
      ) : cerrados ? (
        OJOS_X.map((x) => <Path key={x} d={`M${x - 6.5} ${OJO_Y} Q${x} ${OJO_Y + 5} ${x + 6.5} ${OJO_Y}`} {...trazo} />)
      ) : (
        <>
          {OJOS_X.map((x) => (
            <G key={x}>
              <Circle cx={x} cy={OJO_Y} r={8.6} fill="#fff" stroke={borde} strokeWidth={1.4} />
              <Circle cx={x + mx} cy={OJO_Y + my} r={estado === 'sorprendido' ? 4.6 : 6} fill={iris} />
              <Circle cx={x + mx} cy={OJO_Y + my} r={estado === 'sorprendido' ? 2.4 : 3.4} fill={TINTA} />
              <Circle cx={x + mx + 2.2} cy={OJO_Y + my - 2.6} r={2.1} fill="#fff" />
              <Circle cx={x + mx - 2} cy={OJO_Y + my + 2.4} r={0.9} fill="#fff" />
            </G>
          ))}
          {(estado === 'triste' || estado === 'enfadado') && (
            // Párpados que tapan la parte de arriba del ojo, inclinados según el gesto
            <G clipPath={`url(#${recorte})`}>
              <Path
                d={estado === 'triste' ? 'M30 38 H50 V44 L30 51 Z M50 38 H70 V51 L50 44 Z' : 'M30 38 H50 V50 L30 43 Z M50 38 H70 V43 L50 50 Z'}
                fill={color}
              />
              <Path d={estado === 'triste' ? 'M32 50 L50 44 L68 50' : 'M32 44 L50 50 L68 44'} {...trazo} strokeWidth={1.6} />
            </G>
          )}
        </>
      )}

      {estado === 'sorprendido' && <Path d="M35 37 Q41 33 47 37 M53 37 Q59 33 65 37" {...trazo} strokeWidth={2} />}

      <Ellipse cx={30} cy={63} rx={5} ry={3} fill="#FF6F91" opacity={0.32} />
      <Ellipse cx={70} cy={63} rx={5} ry={3} fill="#FF6F91" opacity={0.32} />

      {estado === 'sorprendido' ? (
        <Ellipse cx={50} cy={66} rx={3.8} ry={4.8} fill="#6B2740" />
      ) : contentos ? (
        <>
          <Path d="M42 62.5 Q50 64 58 62.5 Q57 73 50 73 Q43 73 42 62.5 Z" fill="#6B2740" stroke={TINTA} strokeWidth={1.6} strokeLinejoin="round" />
          <Path d="M45 70.5 Q50 66.5 55 70.5 Q53 73 50 73 Q47 73 45 70.5 Z" fill="#FF7E9B" />
        </>
      ) : estado === 'triste' || estado === 'enfadado' ? (
        <Path d="M44 68 Q50 62.5 56 68" {...trazo} />
      ) : estado === 'pensando' ? (
        <Path d="M47 66 Q52 66.5 57 64" {...trazo} />
      ) : (
        <Path d="M43.5 63 Q50 69.5 56.5 63" {...trazo} />
      )}
    </>
  );
}

function Complemento({ tipo }: { tipo: Accesorio }) {
  const o = { strokeWidth: 1.8, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  switch (tipo) {
    case 'gafas':
    case 'gafas_sol':
      return (
        <>
          {OJOS_X.map((x) => (
            <Circle key={x} cx={x} cy={OJO_Y} r={9.6} fill={tipo === 'gafas_sol' ? '#2C2F45' : 'none'} stroke="#3E3552" strokeWidth={2.2} />
          ))}
          <Path d="M48 47 Q50 45 52 47 M32 48 L22 45 M68 48 L78 45" stroke="#3E3552" fill="none" {...o} strokeWidth={2.2} />
          {tipo === 'gafas_sol' && OJOS_X.map((x) => <Line key={x} x1={x - 4} y1={48} x2={x - 1} y2={45} stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.7} />)}
        </>
      );
    case 'gorra':
      return (
        <>
          <Path d="M28 33 C28 13 72 13 72 33 Z" fill="#5C7CFA" stroke="#3B55B8" {...o} />
          <Path d="M58 32 C72 29 86 31 89 37 C78 39 66 37 57 35 Z" fill="#4C6EF5" stroke="#3B55B8" {...o} />
          <Circle cx={50} cy={18} r={2.6} fill="#fff" />
        </>
      );
    case 'gorro':
      return (
        <>
          <Path d="M28 33 C28 8 72 8 72 33 Z" fill="#EF6F6C" stroke="#B8454A" {...o} />
          <Rect x={25} y={29} width={50} height={9} rx={4.5} fill="#FFF3EA" stroke="#B8454A" strokeWidth={1.8} />
          <Circle cx={50} cy={13} r={6} fill="#FFF3EA" stroke="#B8454A" strokeWidth={1.8} />
        </>
      );
    case 'auriculares':
      return (
        <>
          <Path d="M19 52 C17 12 83 12 81 52" fill="none" stroke="#4A4E69" strokeWidth={4.5} strokeLinecap="round" />
          {[13, 76].map((x) => (
            <Rect key={x} x={x} y={46} width={11} height={19} rx={5.5} fill="#7C83C9" stroke="#4A4E69" strokeWidth={1.8} />
          ))}
        </>
      );
    case 'lazo':
      return (
        <G transform="rotate(14 68 28)">
          <Path d="M68 28 C60 19 54 22 55 28 C54 35 60 38 68 30 Z M68 28 C76 19 82 22 81 28 C82 35 76 38 68 30 Z" fill="#F25C92" stroke="#B83A68" {...o} />
          <Circle cx={68} cy={29} r={3.8} fill="#FF8DB5" stroke="#B83A68" strokeWidth={1.6} />
        </G>
      );
    case 'flor':
      return (
        <>
          {[0, 72, 144, 216, 288].map((g) => (
            <Ellipse key={g} cx={70} cy={22} rx={4.6} ry={6.4} fill="#FFFFFF" stroke="#D97C9C" strokeWidth={1.4} transform={`rotate(${g} 70 28)`} />
          ))}
          <Circle cx={70} cy={28} r={4} fill="#FFC94D" stroke="#C98F14" strokeWidth={1.2} />
        </>
      );
    case 'corona':
      return (
        <>
          <Path d="M35 29 L33 11 L43 20 L50 7 L57 20 L67 11 L65 29 Q50 24 35 29 Z" fill="#FFCB47" stroke="#C08A12" {...o} />
          <Circle cx={50} cy={20} r={2.6} fill="#4FC3D9" />
        </>
      );
    case 'pajarita':
      return (
        <>
          <Path d="M50 80 L37 73 L37 87 Z M50 80 L63 73 L63 87 Z" fill="#E4574F" stroke="#A53631" {...o} />
          <Circle cx={50} cy={80} r={3.8} fill="#F27A72" stroke="#A53631" strokeWidth={1.6} />
        </>
      );
    case 'bufanda':
      return (
        <>
          <Path d="M22 72 Q50 84 78 72 L76 81 Q50 94 24 81 Z" fill="#F2A33A" stroke="#B87413" {...o} />
          <Path d="M62 80 L72 77 L75 96 L65 97 Z" fill="#F2A33A" stroke="#B87413" {...o} />
        </>
      );
    default:
      return null;
  }
}
