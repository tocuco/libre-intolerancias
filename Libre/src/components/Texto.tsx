import { Text as RNText, TextProps, StyleSheet, TextStyle } from 'react-native';
import { fuente } from '../theme';

const POR_PESO: Record<string, string> = {
  '400': fuente.regular,
  normal: fuente.regular,
  '500': fuente.medium,
  '600': fuente.semibold,
  '700': fuente.bold,
  bold: fuente.bold,
  '800': fuente.extrabold,
  '900': fuente.extrabold,
};

/** La letra pequeña crece más que los titulares, para que todo se lea sin esfuerzo. */
export const agrandar = (t: number) => Math.round(t * (t < 18 ? 1.06 : 1) * 2) / 2;

/**
 * Text con la tipografía de la app y la letra ampliada. Traduce `fontWeight` a la familia tipográfica de la app
 * correspondiente (en Android los pesos no se aplican a fuentes personalizadas).
 */
export function Text({ style, ...props }: TextProps) {
  const plano = (StyleSheet.flatten(style) ?? {}) as TextStyle;
  const familia = plano.fontFamily ?? POR_PESO[String(plano.fontWeight ?? '400')] ?? fuente.regular;
  const tam = agrandar(plano.fontSize ?? 14);
  const alto = plano.lineHeight ? Math.max(Math.round(agrandar(plano.lineHeight)), Math.round(tam * 1.25)) : undefined;
  return (
    <RNText
      {...props}
      style={[style, { fontFamily: familia, fontWeight: undefined, fontSize: tam }, alto ? { lineHeight: alto } : null]}
    />
  );
}
