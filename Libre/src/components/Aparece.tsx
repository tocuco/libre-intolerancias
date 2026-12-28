import { StyleProp, View, ViewStyle } from 'react-native';

/**
 * Contenedor de bloques de pantalla. Antes entraban animados (con retraso, escala y desplazamiento),
 * pero en el móvil eso dejaba botones que no respondían al toque: ahora se pintan quietos.
 */
export default function Aparece({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={style}>{children}</View>;
}
