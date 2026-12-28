import { useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../src/components/Texto';
import SoftPressable from '../src/components/SoftPressable';
import { usePerfil } from '../src/lib/PerfilContext';
import { anotar, borrarApunte, ESTADOS, SINTOMAS, sospechosos, useDiario, Apunte } from '../src/lib/diario';
import { colors, radius, sombraSuave } from '../src/theme';

const COLORES = [colors.apto, colors.precaucion, colors.noApto];
const dia = (iso: string) => new Date(iso).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
const resumen = (a: Apunte) => `${dia(a.fecha)} · ${a.comida} · ${ESTADOS[a.estado]}${a.sintomas.length ? ` (${a.sintomas.join(', ')})` : ''}`;

export default function DiarioScreen() {
  const { perfil } = usePerfil();
  const apuntes = useDiario().filter((a) => a.perfilId === perfil.id);
  const [comida, setComida] = useState('');
  const [estado, setEstado] = useState<Apunte['estado'] | null>(null);
  const [sintomas, setSintomas] = useState<string[]>([]);
  const listo = comida.trim().length > 2 && estado !== null;
  const dudosos = sospechosos(apuntes);

  const guardar = async () => {
    if (!listo) return;
    await anotar({ perfilId: perfil.id, comida: comida.trim(), estado, sintomas: estado === 0 ? [] : sintomas });
    setComida('');
    setEstado(null);
    setSintomas([]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.caja}>
          <Text style={styles.titulo}>¿Qué has comido?</Text>
          <TextInput
            style={styles.input}
            value={comida}
            onChangeText={setComida}
            placeholder="Ej.: lentejas, pan y un yogur"
            placeholderTextColor={colors.textMuted}
            multiline
          />
          <Text style={styles.titulo}>¿Cómo te ha sentado?</Text>
          <View style={styles.fila}>
            {ESTADOS.map((nombre, i) => (
              <SoftPressable
                key={nombre}
                style={[styles.estado, estado === i && { backgroundColor: COLORES[i] }]}
                haptica
                onPress={() => setEstado(i as Apunte['estado'])}
              >
                <Text style={[styles.estadoTexto, { color: estado === i ? '#fff' : COLORES[i] }]}>{nombre}</Text>
              </SoftPressable>
            ))}
          </View>
          {estado !== null && estado > 0 && (
            <View style={styles.chips}>
              {SINTOMAS.map((s) => {
                const marcado = sintomas.includes(s);
                return (
                  <SoftPressable
                    key={s}
                    style={[styles.chip, marcado && styles.chipActivo]}
                    onPress={() => setSintomas(marcado ? sintomas.filter((x) => x !== s) : [...sintomas, s])}
                  >
                    <Text style={[styles.chipTexto, marcado && { color: '#fff' }]}>{s}</Text>
                  </SoftPressable>
                );
              })}
            </View>
          )}
          <SoftPressable style={[styles.boton, !listo && { opacity: 0.4 }]} haptica onPress={guardar} disabled={!listo}>
            <Text style={styles.botonTexto}>Guardar</Text>
          </SoftPressable>
        </View>

        <View style={styles.caja}>
          <Text style={styles.titulo}>Lo que se repite cuando te sienta mal</Text>
          {dudosos.length === 0 ? (
            <Text style={styles.nota}>Aún no hay nada claro. Apunta también los días que estás bien: así se puede comparar.</Text>
          ) : (
            dudosos.map((s) => (
              <Text key={s.alimento} style={styles.texto}>
                • {s.alimento}: te sentó regular o mal {s.malas} de {s.veces} veces
              </Text>
            ))
          )}
          <Text style={styles.nota}>Son coincidencias, no un diagnóstico. No quites alimentos de tu dieta sin consultarlo con un profesional sanitario.</Text>
        </View>

        {apuntes.length > 0 && (
          <SoftPressable
            style={styles.secundario}
            haptica
            onPress={() => Share.share({ message: `Diario de ${perfil.nombre || 'síntomas'}\n${apuntes.slice(0, 60).map(resumen).join('\n')}` })}
          >
            <Text style={styles.secundarioTexto}>Compartir con mi médico o nutricionista</Text>
          </SoftPressable>
        )}

        {apuntes.map((a) => (
          <SoftPressable
            key={a.id}
            style={[styles.apunte, { borderLeftColor: COLORES[a.estado] }]}
            onPress={() =>
              Alert.alert('¿Borrar este apunte?', a.comida, [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Borrar', style: 'destructive', onPress: () => borrarApunte(a.id) },
              ])
            }
          >
            <Text style={styles.texto}>{resumen(a)}</Text>
          </SoftPressable>
        ))}

        <Text style={styles.nota}>Se guarda solo en este móvil.{apuntes.length > 0 ? ' Toca un apunte para borrarlo.' : ''}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'transparent' },
  contenido: { padding: 16, paddingBottom: 60, gap: 12 },
  caja: { backgroundColor: colors.card, borderRadius: radius.xl, padding: 16, gap: 10, ...sombraSuave },
  titulo: { fontSize: 15, fontWeight: '700', color: colors.textDark },
  input: { minHeight: 56, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md, padding: 12, fontSize: 16, color: colors.textDark, textAlignVertical: 'top' },
  fila: { flexDirection: 'row', gap: 8 },
  estado: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: radius.md, backgroundColor: colors.surface2 },
  estadoTexto: { fontSize: 15, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: colors.surface2 },
  chipActivo: { backgroundColor: colors.accent },
  chipTexto: { fontSize: 13, color: colors.textDark },
  boton: { alignItems: 'center', paddingVertical: 14, borderRadius: 999, backgroundColor: colors.accent },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
  secundario: { alignItems: 'center', paddingVertical: 12, borderRadius: 999, borderWidth: 1.5, borderColor: colors.accent, backgroundColor: colors.card },
  secundarioTexto: { color: colors.accentDeep, fontSize: 14, fontWeight: '700' },
  apunte: { backgroundColor: colors.card, borderRadius: radius.md, borderLeftWidth: 5, padding: 12 },
  texto: { fontSize: 14, color: colors.textDark, lineHeight: 20 },
  nota: { fontSize: 12, color: colors.textMuted, lineHeight: 18 },
});
