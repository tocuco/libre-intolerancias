import { useRef } from 'react';
import { Animated, Pressable, PressableProps, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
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

/**
 * Botón "burbuja": si tiene color de fondo se dibuja con relieve (borde inferior más oscuro), se hunde
 * al pulsar y vuelve rebotando.
 */
export default function SoftPressable({
  style,
  children,
  escala = 0.96,
  haptica = false,
  relieve = true,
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
}) {
  const valor = useRef(new Animated.Value(1)).current;
  const animar = (a: number) =>
    Animated.spring(valor, { toValue: a, useNativeDriver: true, speed: 32, bounciness: a === 1 ? 16 : 0 }).start();

  const plano = (StyleSheet.flatten(style) ?? {}) as Record<string, unknown>;
  const exterior: Record<string, unknown> = {};
  const interior: Record<string, unknown> = {};
  for (const k of Object.keys(plano)) (CLAVES_EXTERIORES.has(k) ? exterior : interior)[k] = plano[k];

  const fondo = interior.backgroundColor;
  const conRelieve = relieve && typeof fondo === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(fondo);
  const volumen: ViewStyle | null = conRelieve
    ? {
        borderBottomWidth: 4,
        borderBottomColor: tono(fondo as string, -0.2),
        borderTopWidth: 1.5,
        borderTopColor: tono(fondo as string, 0.45),
      }
    : null;
  const hundir = valor.interpolate({ inputRange: [escala, 1], outputRange: [conRelieve ? 3 : 0, 0] });

  return (
    <Pressable
      {...resto}
      onPress={(e) => {
        if (haptica) sonar('toque');
        onPress?.(e);
      }}
      style={exterior as ViewStyle}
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
      {/* Sin flexGrow salvo con alto fijo: en el móvil, React Native estiraba el botón hasta llenar la pantalla */}
      <Animated.View
        style={[interior as ViewStyle, volumen, exterior.height != null && { flexGrow: 1 }, { transform: [{ translateY: hundir }, { scale: valor }] }]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}
