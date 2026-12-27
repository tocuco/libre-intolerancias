import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { radius } from '../theme';

/** Escena en movimiento que ilustra un paso de cocina. Se elige por los verbos del texto. */
export type Accion = 'cortar' | 'mezclar' | 'sarten' | 'olla' | 'horno' | 'triturar' | 'frio' | 'aliñar' | 'servir';

// El primer verbo que aparece en la frase manda
const PISTAS: [Accion, RegExp][] = [
  ['horno', /hornea|precalienta|\bhorno|gratina|\basa\b|asar/],
  ['cortar', /corta|pica\b|picad|trocea|pela\b|pelar|lamina|ralla|parte|abre|separa|lava/],
  ['triturar', /tritura|bate\b|batir|batidora|licua|monta/],
  ['frio', /enfr[ií]a|nevera|congel|repos|refriger|marina|deja /],
  ['olla', /cuece|cocer|hierve|hervir|al vapor|cocina a fuego|guisa|escalfa|escurre/],
  ['sarten', /sofr|saltea|dora|fr[ií]e|fre[ií]r|plancha|sart[eé]n|sella|tuesta|calienta|rehoga|pocha|funde|cocina/],
  ['mezclar', /mezcla|remueve|incorpora|amasa|une\b|integra/],
  ['aliñar', /añade|aliña|ali[ñn]o|riega|espolvorea|salpimienta|sazona|rocía|vierte|echa/],
  ['servir', /sirve|emplata|decora|acompaña|disfruta|monta el plato|coloca|pon\b|rellena|unta|cubre/],
];

export function accionDe(paso: string): Accion {
  const t = paso.toLowerCase();
  let mejor: Accion = 'mezclar';
  let pos = Infinity;
  for (const [accion, re] of PISTAS) {
    const i = t.search(re);
    if (i >= 0 && i < pos) {
      mejor = accion;
      pos = i;
    }
  }
  return mejor;
}

const FONDOS: Record<Accion, string> = {
  cortar: '#E7F4D8', mezclar: '#FFEBC7', sarten: '#FCE4EB', olla: '#DDF2EE', horno: '#FFE3D3',
  triturar: '#EEE3F5', frio: '#DCEEFB', aliñar: '#FFF3C4', servir: '#E7EDF3',
};
const NOMBRES: Record<Accion, string> = {
  cortar: 'Cortar', mezclar: 'Mezclar', sarten: 'A la sartén', olla: 'A la olla', horno: 'Al horno',
  triturar: 'Triturar', frio: 'Reposar', aliñar: 'Añadir', servir: 'Servir',
};

/** Valor que va de 0 a 1 sin parar. */
function useBucle(ms: number, vaiven = true) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const paso = (a: number) => Animated.timing(v, { toValue: a, duration: ms, easing: vaiven ? Easing.inOut(Easing.quad) : Easing.linear, useNativeDriver: true });
    const bucle = Animated.loop(vaiven ? Animated.sequence([paso(1), paso(0)]) : paso(1));
    bucle.start();
    return () => bucle.stop();
  }, [v, ms, vaiven]);
  return v;
}

const Capa = ({ children, estilo }: { children: React.ReactNode; estilo?: object }) => (
  <Animated.View style={[StyleSheet.absoluteFill, estilo]} pointerEvents="none">
    <Svg width="100%" height="100%" viewBox="0 0 200 110">{children}</Svg>
  </Animated.View>
);

const Metal = () => (
  <Defs>
    <LinearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
      <Stop offset="0" stopColor="#A9BBC4" />
      <Stop offset="1" stopColor="#4C616C" />
    </LinearGradient>
    <LinearGradient id="bol" x1="0" y1="0" x2="0" y2="1">
      <Stop offset="0" stopColor="#FF9D7A" />
      <Stop offset="1" stopColor="#D4532F" />
    </LinearGradient>
  </Defs>
);

const Trozos = () => (
  <>
    <Circle cx={82} cy={62} r={9} fill="#7FB860" />
    <Circle cx={100} cy={66} r={10} fill="#F0687C" />
    <Circle cx={118} cy={61} r={9} fill="#FFC233" />
  </>
);

function Escena({ accion }: { accion: Accion }) {
  const a = useBucle(accion === 'triturar' ? 70 : accion === 'cortar' ? 260 : 650);
  const b = useBucle(accion === 'aliñar' ? 900 : 1500, false);
  const mov = (de: number, hasta: number) => a.interpolate({ inputRange: [0, 1], outputRange: [de, hasta] });
  const sube = { transform: [{ translateY: b.interpolate({ inputRange: [0, 1], outputRange: [8, -16] }) }], opacity: b.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.9, 0] }) };
  const vapor = (
    <Capa estilo={sube}>
      <Path d="M80 38c-8-8 8-12 0-22M100 34c-8-8 8-12 0-22M120 38c-8-8 8-12 0-22" stroke="#8AA7B0" strokeWidth={4} fill="none" strokeLinecap="round" />
    </Capa>
  );

  switch (accion) {
    case 'cortar':
      return (
        <>
          <Capa>
            <Rect x={30} y={72} width={140} height={20} rx={8} fill="#D99A55" />
            <Circle cx={66} cy={68} r={6} fill="#F08A3C" />
            <Circle cx={80} cy={70} r={6} fill="#F08A3C" />
            <Path d="M94 62h50q8 8 0 14H94Z" fill="#F08A3C" />
            <Path d="M144 66q14-12 22-6-6 12-22 6Z" fill="#7FB860" />
          </Capa>
          <Capa estilo={{ transform: [{ translateY: mov(-18, 4) }] }}>
            <Metal />
            <Path d="M70 40h46v26q-32 2-46-12Z" fill="url(#metal)" />
            <Rect x={114} y={40} width={34} height={11} rx={5} fill="#5A3A2A" />
          </Capa>
        </>
      );
    case 'mezclar':
      return (
        <>
          <Capa estilo={{ transform: [{ translateX: mov(-22, 22) }, { rotate: a.interpolate({ inputRange: [0, 1], outputRange: ['-5deg', '5deg'] }) }] }}>
            <Path d="M108 12l8 4-14 50-8-3Z" fill="#B97B4A" />
            <Ellipse cx={97} cy={67} rx={9} ry={11} fill="#D99A55" />
          </Capa>
          <Capa>
            <Metal />
            <Trozos />
            <Path d="M52 62h96q-4 38-48 38T52 62Z" fill="url(#bol)" />
            <Path d="M64 72q6 18 22 22" stroke="#fff" strokeOpacity={0.5} strokeWidth={4} fill="none" strokeLinecap="round" />
          </Capa>
        </>
      );
    case 'sarten':
      return (
        <>
          {vapor}
          <Capa estilo={{ transform: [{ translateY: mov(0, -20) }] }}>
            <Trozos />
          </Capa>
          <Capa estilo={{ transform: [{ rotate: a.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-4deg'] }) }] }}>
            <Metal />
            <Path d="M56 70h90q-6 18-20 18H76q-14 0-20-18Z" fill="url(#metal)" />
            <Rect x={144} y={70} width={44} height={9} rx={4} fill="#3E3A3A" />
          </Capa>
          <Capa estilo={{ opacity: mov(0.55, 1) }}>
            <Path d="M80 106q-8-8 2-14 0 8 6 6-4-10 8-14-2 10 6 12t2 10ZM112 106q-8-8 2-14 0 8 6 6-4-10 8-14-2 10 6 12t2 10Z" fill="#FF8A3D" />
          </Capa>
        </>
      );
    case 'olla':
      return (
        <>
          {vapor}
          <Capa estilo={sube}>
            <Circle cx={84} cy={52} r={4} fill="#fff" />
            <Circle cx={104} cy={50} r={6} fill="#fff" />
            <Circle cx={120} cy={53} r={3.5} fill="#fff" />
          </Capa>
          <Capa>
            <Metal />
            <Path d="M58 54h84v32q0 16-16 16H74q-16 0-16-16Z" fill="url(#metal)" />
            <Ellipse cx={100} cy={54} rx={42} ry={6} fill="#7CC4E0" />
            <Path d="M58 64H44M142 64h14" stroke="#4C616C" strokeWidth={8} strokeLinecap="round" />
          </Capa>
        </>
      );
    case 'horno':
      return (
        <>
          <Capa>
            <Metal />
            <Rect x={46} y={10} width={108} height={92} rx={14} fill="url(#metal)" />
            <Circle cx={66} cy={22} r={4} fill="#fff" />
            <Circle cx={80} cy={22} r={4} fill="#fff" />
            <Rect x={58} y={34} width={84} height={56} rx={10} fill="#2F3E3B" />
          </Capa>
          <Capa estilo={{ opacity: mov(0.15, 0.75) }}>
            <Rect x={58} y={34} width={84} height={56} rx={10} fill="#FF8A3D" />
          </Capa>
          <Capa>
            <Path d="M72 74q28-30 56 0Z" fill="#E9B67C" />
            <Rect x={66} y={74} width={68} height={8} rx={4} fill="#8B5A36" />
          </Capa>
        </>
      );
    case 'triturar':
      return (
        <Capa estilo={{ transform: [{ translateX: mov(-2.5, 2.5) }] }}>
          <Metal />
          <Path d="M72 18h56l-8 62H80Z" fill="#CFE8F2" />
          <Path d="M76 48q12-12 24 0t24 0l-4 32H80Z" fill="#F57F93" />
          <Rect x={70} y={10} width={60} height={9} rx={4} fill="#3E3A3A" />
          <Rect x={74} y={80} width={52} height={24} rx={8} fill="url(#metal)" />
          <Circle cx={100} cy={92} r={5} fill="#FFC233" />
        </Capa>
      );
    case 'frio':
      return (
        <>
          <Capa>
            <Metal />
            <Trozos />
            <Path d="M52 62h96q-4 38-48 38T52 62Z" fill="#4FA3DA" />
          </Capa>
          <Capa estilo={sube}>
            <Path d="M70 20v20M60 30h20M63 23l14 14M77 23 63 37M132 16v16M124 24h16M126 18l12 12M138 18l-12 12" stroke="#4FA3DA" strokeWidth={3.5} strokeLinecap="round" />
          </Capa>
        </>
      );
    case 'aliñar':
      return (
        <>
          <Capa estilo={{ transform: [{ translateY: b.interpolate({ inputRange: [0, 1], outputRange: [-6, 34] }) }], opacity: b.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 1, 0] }) }}>
            <Circle cx={92} cy={32} r={4} fill="#7FB860" />
            <Circle cx={106} cy={24} r={3.5} fill="#F0687C" />
            <Circle cx={100} cy={40} r={3} fill="#C58F4E" />
          </Capa>
          <Capa>
            <Metal />
            <Trozos />
            <Path d="M52 62h96q-4 38-48 38T52 62Z" fill="url(#bol)" />
          </Capa>
          <Capa estilo={{ transform: [{ rotate: a.interpolate({ inputRange: [0, 1], outputRange: ['-3deg', '4deg'] }) }] }}>
            <Path d="M112 6l30 10-10 22-28-12Z" fill="#FFC233" />
          </Capa>
        </>
      );
    case 'servir':
      return (
        <>
          {vapor}
          <Capa estilo={{ transform: [{ translateY: mov(0, -5) }] }}>
            <Ellipse cx={100} cy={82} rx={62} ry={18} fill="#B8C7CE" />
            <Ellipse cx={100} cy={78} rx={62} ry={18} fill="#fff" />
            <Ellipse cx={100} cy={76} rx={40} ry={10} fill="#EEF2F4" />
            <Trozos />
          </Capa>
        </>
      );
  }
}

export default function PasoAnimado({ paso }: { paso: string }) {
  const accion = accionDe(paso);
  return (
    <View style={[styles.caja, { backgroundColor: FONDOS[accion] }]} accessible accessibilityLabel={`Ilustración: ${NOMBRES[accion]}`}>
      <Escena accion={accion} />
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { height: 128, borderRadius: radius.lg, overflow: 'hidden' },
});
