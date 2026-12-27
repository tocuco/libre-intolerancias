import { View, StyleSheet } from 'react-native';
import { Text } from './Texto';
import SoftPressable from './SoftPressable';
import { abrirEnGoogle, abrirEnTripadvisor } from '../lib/enlacesOpiniones';
import type { RestauranteResumen } from '../lib/comunidad';
import { colors, radius, sombra } from '../theme';

/** Estrellas y reseñas que ya existen fuera de Libre, a un toque. */
export default function OpinionesInternet({ restaurante }: { restaurante: RestauranteResumen }) {
  return (
    <View style={styles.caja}>
      <Text style={styles.titulo}>Qué opina la gente en internet</Text>
      <SoftPressable haptica style={styles.boton} onPress={() => abrirEnGoogle(restaurante)}>
        <Text style={styles.botonTexto}>Estrellas y opiniones en Google</Text>
      </SoftPressable>
      <SoftPressable haptica style={[styles.boton, styles.claro]} onPress={() => abrirEnTripadvisor(restaurante)}>
        <Text style={[styles.botonTexto, { color: colors.accentDeep }]}>Buscar en Tripadvisor</Text>
      </SoftPressable>
      <Text style={styles.nota}>
        Se abren fuera de Libre. Son opiniones generales: no garantizan que sea apto para tu intolerancia.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { marginTop: 14, backgroundColor: colors.card, ...sombra, borderRadius: radius.lg, padding: 14, gap: 8 },
  titulo: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', color: colors.textMuted },
  boton: { backgroundColor: colors.accent, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center' },
  claro: { backgroundColor: colors.accentSoft },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 14 },
  nota: { fontSize: 11, color: colors.textMuted, lineHeight: 16 },
});
