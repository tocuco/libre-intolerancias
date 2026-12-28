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
  bg: '#FBF9F8',
  bgAlt: '#F3F1F4',
  surface2: '#F6F4F7',
  card: '#FFFFFF',

  // Marca
  accent: '#57AFA2',
  accentSoft: '#E3F3F0',
  accentDeep: '#35736A',
  logo: '#58BCAB',
  logoClaro: '#9ADBCD',
  coral: '#FF6F5B',
  lavanda: '#8E7CB5',
  frambuesa: '#D9829B',
  frambuesaSoft: '#FCE8ED',
  melocoton: '#FFC3A6',
  crema: '#FFF8F3',
  rosa: '#FF5C9A',
  sol: '#FFC233',

  // Texto y líneas (los *OnDark se conservan: son el texto/borde sobre el fondo claro)
  textOnDark: '#3A3C4A',
  textMutedOnDark: '#80818F',
  textDark: '#3A3C4A',
  textMuted: '#80818F',
  border: '#ECE9EE',
  borderOnDark: '#E5E1E8',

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

/** Plus Jakarta Sans: sencilla y adulta, cargada en app/_layout.tsx */
export const fuente = {
  /** Solo para el nombre de la persona en la bienvenida */
  nombre: 'Pacifico_400Regular',
  titulo: 'PlusJakartaSans_600SemiBold',
  tituloSuave: 'PlusJakartaSans_600SemiBold',
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_600SemiBold',
  extrabold: 'PlusJakartaSans_700Bold',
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
