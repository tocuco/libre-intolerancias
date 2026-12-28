import { memo, ReactNode, useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { Figura, Fondo, useFondo } from '../lib/fondos';
import { radius } from '../theme';

const PASO = 82;
const LADO = 26;
/** Lo que tarda el papel en avanzar un motivo en diagonal: muy despacio. */
const DURACION = 16000;

function Silueta({ figura, color, base }: { figura: Figura; color: string; base: string }) {
  return (
    <Svg width={LADO} height={LADO} viewBox="0 0 40 40">
      {figura === 'helado' && (
        <>
          <Path d="M12 20 H28 L20 39 Z" fill={color} />
          <Circle cx={14} cy={16} r={7} fill={color} />
          <Circle cx={26} cy={16} r={7} fill={color} />
          <Circle cx={20} cy={9} r={7} fill={color} />
        </>
      )}
      {figura === 'calavera' && (
        <>
          <Path d="M20 3 C9 3 4 11 4 19 C4 25 8 28 11 29 V36 H29 V29 C32 28 36 25 36 19 C36 11 31 3 20 3 Z" fill={color} />
          <Circle cx={13.5} cy={19} r={4.6} fill={base} />
          <Circle cx={26.5} cy={19} r={4.6} fill={base} />
          <Path d="M20 24 l-2.6 4.5 h5.2 Z M16 31 v5 M24 31 v5" stroke={base} strokeWidth={1.8} fill={base} />
        </>
      )}
      {figura === 'huella' && (
        <>
          <Path d="M20 20 C28 20 33 28 31 33 C29 38 24 34 20 34 C16 34 11 38 9 33 C7 28 12 20 20 20 Z" fill={color} />
          <Ellipse cx={7} cy={19} rx={4} ry={5} fill={color} />
          <Ellipse cx={15} cy={10} rx={4} ry={5.4} fill={color} />
          <Ellipse cx={25} cy={10} rx={4} ry={5.4} fill={color} />
          <Ellipse cx={33} cy={19} rx={4} ry={5} fill={color} />
        </>
      )}
      {figura === 'fresa' && (
        <>
          <Path d="M20 38 C9 32 3 20 8 13 C13 8 27 8 32 13 C37 20 31 32 20 38 Z" fill={color} />
          <Path d="M20 13 L11 6 L17 7 L20 1 L23 7 L29 6 Z" fill={color} />
        </>
      )}
      {figura === 'estrella' && <Path d="M20 3 L25 15 L37 16 L28 24 L31 36 L20 30 L9 36 L12 24 L3 16 L15 15 Z" fill={color} />}
      {figura === 'nube' && <Path d="M9 30 C0 30 0 19 9 19 C8 9 22 6 25 15 C31 11 39 17 34 22 C41 23 39 30 33 30 Z" fill={color} />}
    </Svg>
  );
}

/** Papel pintado que se desliza en diagonal. Se mueve con el hilo nativo: no cuesta rendimiento. */
export const PapelPintado = memo(function PapelPintado({ fondo, ancho, alto }: { fondo: Fondo; ancho: number; alto: number }) {
  const [avance] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!fondo.figura) return;
    const bucle = Animated.loop(Animated.timing(avance, { toValue: PASO, duration: DURACION, easing: Easing.linear, useNativeDriver: true }));
    bucle.start();
    return () => bucle.stop();
  }, [avance, fondo.figura]);

  const figuras = [];
  if (fondo.figura) {
    for (let f = -1; f <= Math.ceil(alto / PASO); f++) {
      for (let c = -1; c <= Math.ceil(ancho / PASO); c++) {
        // Dos por casilla, al tresbolillo
        for (const d of [0, PASO / 2]) {
          figuras.push(
            <View key={`${f}-${c}-${d}`} style={{ position: 'absolute', left: c * PASO + d, top: f * PASO + d }}>
              <Silueta figura={fondo.figura} color={fondo.color} base={fondo.base} />
            </View>
          );
        }
      }
    }
  }

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: fondo.base, overflow: 'hidden' }]}>
      <Animated.View style={{ transform: [{ translateX: avance }, { translateY: avance }] }}>{figuras}</Animated.View>
    </View>
  );
});

/**
 * Pone el fondo elegido detrás de una pantalla. En los fondos oscuros el contenido va sobre una
 * hoja clara (salvo en el inicio, que adapta sus letras) para que se siga leyendo bien.
 */
export default function ConFondo({ ruta, children }: { ruta: string; children: ReactNode }) {
  const { fondo } = useFondo();
  const { width, height } = useWindowDimensions();
  // El mapa ocupa toda la pantalla
  if (ruta === 'tiendas') return <>{children}</>;
  const hoja = fondo.oscuro && ruta !== 'index';
  return (
    <View style={{ flex: 1 }}>
      <PapelPintado fondo={fondo} ancho={width} alto={height} />
      <View style={hoja ? styles.hoja : { flex: 1 }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  hoja: { flex: 1, marginHorizontal: 8, marginBottom: 8, paddingTop: 6, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: 'rgba(251,249,248,0.95)' },
});
