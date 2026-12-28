import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../src/components/Texto';
import { PapelPintado } from '../src/components/FondoAnimado';
import { FONDOS, useFondo } from '../src/lib/fondos';
import { colors, radius, sombraSuave } from '../src/theme';

/** Elegir el fondo: cada muestra se ve moviéndose, como quedará. */
export default function FondosScreen() {
  const { fondo, elegir } = useFondo();
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.rejilla} showsVerticalScrollIndicator={false}>
        {FONDOS.map((f) => (
          <Pressable key={f.id} onPress={() => elegir(f.id)} style={[styles.muestra, fondo.id === f.id && styles.activa]}>
            <View style={styles.vista}>
              <PapelPintado fondo={f} ancho={180} alto={110} />
            </View>
            <Text style={styles.nombre}>{f.nombre}{fondo.id === f.id ? ' ✓' : ''}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'transparent' },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 14, paddingBottom: 20, gap: 10 },
  muestra: { width: '48%', backgroundColor: colors.card, borderRadius: radius.lg, padding: 5, borderWidth: 2, borderColor: 'transparent', ...sombraSuave },
  activa: { borderColor: colors.accent },
  vista: { height: 110, borderRadius: radius.md, overflow: 'hidden' },
  nombre: { fontSize: 13, fontWeight: '600', color: colors.textDark, textAlign: 'center', paddingVertical: 6 },
});
