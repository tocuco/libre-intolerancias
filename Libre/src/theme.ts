import { Platform, ViewStyle } from 'react-native';

/**
 * Sistema de diseño de Libre.
 *
 * Paleta cálida (crema) con verde de marca fresco + lavanda, y un lenguaje de VEREDICTO
 * (apto / precaución / no apto) que no depende solo del color: cada estado lleva además icono
 * y forma (ver componente Veredicto). Se conservan los nombres de token antiguos para no romper
 * las pantallas; los valores están afinados.
 */
export const colors = {
  // Fondos y superficies
  bg: '#F6FAF9',
  bgAlt: '#EEF6F4',
  surface2: '#F2F7F6',
  card: '#FFFFFF',

  // Marca
  accent: '#20A08C',
  accentSoft: '#DDF2EE',
  accentDeep: '#1F6F66',
  logo: '#58BCAB',
  logoClaro: '#9ADBCD',
  coral: '#FF6F5B',
  lavanda: '#7A4E86',
  frambuesa: '#D4607F',
  frambuesaSoft: '#FCE8ED',
  melocoton: '#FFC3A6',
  crema: '#FFF8F3',
  rosa: '#FF5C9A',
  sol: '#FFC233',

  // Texto y líneas (los *OnDark se conservan: son el texto/borde sobre el fondo claro)
  textOnDark: '#223A37',
  textMutedOnDark: '#647A76',
  textDark: '#223A37',
  textMuted: '#647A76',
  border: '#E3EEEB',
  borderOnDark: '#DCEAE6',

  // Avisos
  warningBg: '#FBEED0',
  warningBorder: '#F5D98A',
  warningText: '#8A5A00',
  dangerBg: '#FBE1DF',
  dangerText: '#DB423C',

  // Veredicto (color + fondo tintado para la insignia)
  apto: '#1F9D57',
  aptoBg: '#E3F5E9',
  precaucion: '#D98A0B',
  precaucionBg: '#FBEED0',
  noApto: '#DB423C',
  noAptoBg: '#FBE1DF',
  sinDatos: '#8793A0',
  sinDatosBg: '#EDF0F2',
};

/** Colores oficiales del Nutri-Score A→E. */
export const nutri: Record<string, string> = {
  a: '#258A50',
  b: '#86BC42',
  c: '#F4C13D',
  d: '#EE8100',
  e: '#E63E11',
};

/** Fredoka (redondeada, para titulares) y Nunito (texto), cargadas en app/_layout.tsx */
export const fuente = {
  titulo: 'Fredoka_700Bold',
  tituloSuave: 'Fredoka_600SemiBold',
  regular: 'Nunito_500Medium',
  medium: 'Nunito_600SemiBold',
  semibold: 'Nunito_700Bold',
  bold: 'Nunito_800ExtraBold',
  extrabold: 'Nunito_900Black',
};

/** Aclara (k>0) u oscurece (k<0) un color #rgb o #rrggbb. */
export function tono(hex: string, k: number): string {
  const h = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&') : hex;
  const meta = k > 0 ? 255 : 0;
  const canal = (i: number) => {
    const v = parseInt(h.slice(i, i + 2), 16);
    return Math.round(v + (meta - v) * Math.abs(k)).toString(16).padStart(2, '0');
  };
  return `#${canal(1)}${canal(3)}${canal(5)}`;
}

/** Escala de espaciado fija (múltiplos de 4). */
export const espacio = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const radius = { sm: 14, md: 20, lg: 24, xl: 32, pill: 999 };

/** Sombra suave y difusa para tarjetas sobre el fondo crema */
export const sombra: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#2A3D33',
    shadowOpacity: 0.09,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  default: { elevation: 3, shadowColor: '#2A3D33' },
}) as ViewStyle;

/** Sombra sutil para elementos pequeños (chips, insignias flotantes). */
export const sombraSuave: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#2A3D33',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  default: { elevation: 2, shadowColor: '#2A3D33' },
}) as ViewStyle;
