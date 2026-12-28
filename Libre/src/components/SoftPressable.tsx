import { useRef } from 'react';
import { Animated, Pressable, PressableProps, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { tono } from '../theme';
import { sonar } from '../lib/sonido';

// Propiedades que afectan a cómo se coloca el botón dentro de su contenedor: van al Pressable
// exterior. El resto (fondo, padding, filas internas…) se aplica a la vista animada interior.
const CLAVES_EXTERIORES = new Set([
  'flex',
  'flexGrow',
  'flexShrink',
  'flexBasis',
  'alignSelf',
  'width',
  'minWidth',
  'maxWidth',
  'height',
  'minHeight',
  'maxHeight',
  'margin',
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'marginHorizontal',
  'marginVertical',
  'position',
  'top',
  'bottom',
  'left',
  'right',
  'zIndex',
]);

// La sombra va en la base del botón, no en la cara que se hunde
const CLAVES_SOMBRA = ['shadowColor', 'shadowOpacity', 'shadowRadius', 'shadowOffset', 'elevation'];
const GROSOR = 3;

/**
 * Botón suave con relieve: una base algo más oscura asoma por debajo de la cara de color, que lleva un
 * brillo muy tenue arriba. Al pulsar, la cara se hunde sobre la base y vuelve rebotando.
 */
export default function SoftPressable({
  style,
  children,
  escala = 0.96,
  haptica = false,
  relieve = true,
  llenar = false,
  onPress,
  onPressIn,
  onPressOut,
  ...resto
}: Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  escala?: number;
  /** Vibración sutil al pulsar. Actívala en acciones principales (tarjetas, botones). */
  haptica?: boolean;
  /** false = botón plano aunque tenga fondo */
  relieve?: boolean;
  /** Ocupa todo el alto de su hueco. Solo si el contenedor tiene un alto definido por flex. */
  llenar?: boolean;
}) {
  const valor = useRef(new Animated.Value(1)).current;
  const animar = (a: number) =>
    Animated.spring(valor, { toValue: a, useNativeDriver: true, speed: 32, bounciness: a === 1 ? 16 : 0 }).start();

  const plano = (StyleSheet.flatten(style) ?? {}) as Record<string, unknown>;
  const exterior: Record<string, unknown> = {};
  const interior: Record<string, unknown> = {};
  const sombra: Record<string, unknown> = {};
  for (const k of Object.keys(plano)) {
    (CLAVES_EXTERIORES.has(k) ? exterior : CLAVES_SOMBRA.includes(k) ? sombra : interior)[k] = plano[k];
  }

  const fondo = interior.backgroundColor;
  const conRelieve = relieve && typeof fondo === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(fondo);
  const curva = typeof interior.borderRadius === 'number' ? interior.borderRadius : 0;
  // Sin flexGrow salvo que haga falta: en el móvil, React Native estiraba el botón hasta llenar la pantalla
  const estirar = llenar || exterior.height != null ? { flexGrow: 1 } : null;
  const hundir = valor.interpolate({ inputRange: [escala, 1], outputRange: [GROSOR - 1, 0] });

  return (
    <Pressable
      {...resto}
      onPress={(e) => {
        if (haptica) sonar('toque');
        onPress?.(e);
      }}
      style={[exterior as ViewStyle, llenar && { flexGrow: 1 }]}
      onPressIn={(e) => {
        animar(escala);
        if (haptica) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        animar(1);
        onPressOut?.(e);
      }}
    >
      {conRelieve ? (
        <Animated.View
          style={[sombra as ViewStyle, estirar, { backgroundColor: tono(fondo as string, -0.11), borderRadius: curva, paddingBottom: GROSOR, transform: [{ scale: valor }] }]}
        >
          <Animated.View style={[interior as ViewStyle, estirar, { transform: [{ translateY: hundir }] }]}>
            <LinearGradient
              pointerEvents="none"
              colors={['rgba(255,255,255,0.18)', 'rgba(255,255,255,0)']}
              style={[styles.brillo, { borderTopLeftRadius: curva, borderTopRightRadius: curva }]}
            />
            {children}
          </Animated.View>
        </Animated.View>
      ) : (
        <Animated.View style={[interior as ViewStyle, sombra as ViewStyle, estirar, { transform: [{ scale: valor }] }]}>
          {children}
        </Animated.View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  brillo: { position: 'absolute', left: 0, right: 0, top: 0, height: '55%' },
});
