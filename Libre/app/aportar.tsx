import { useState } from 'react';
import { StyleSheet, ScrollView, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Text } from '../src/components/Texto';
import SoftPressable from '../src/components/SoftPressable';
import { enviarAportacion } from '../src/lib/comunidad';
import { guardarEnCache } from '../src/lib/productCache';
import { productoDeAportacion } from '../src/lib/productoAportado';
import { colors, fuente, radius, sombra } from '../src/theme';

/** Alta de un producto que no está en ningún catálogo (o al que le faltan los ingredientes). */
export default function AportarScreen() {
  const { codigo, texto } = useLocalSearchParams<{ codigo: string; texto?: string }>();
  const [nombre, setNombre] = useState('');
  const [ingredientes, setIngredientes] = useState(texto ?? '');
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (nombre.trim().length < 2 || ingredientes.trim().length < 10) {
      Alert.alert('Faltan datos', 'Escribe el nombre del producto y la lista de ingredientes completa.');
      return;
    }
    setEnviando(true);
    try {
      await enviarAportacion(codigo, nombre.trim(), ingredientes.trim());
      const producto = productoDeAportacion({
        ean: codigo,
        nombre: nombre.trim(),
        ingredientes: ingredientes.trim(),
        actualizado_en: new Date().toISOString(),
      });
      guardarEnCache(producto);
      router.replace(`/producto/${producto.id}`);
    } catch (e) {
      Alert.alert('No se pudo guardar', (e as Error)?.message ?? 'Inténtalo más tarde.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <Text style={styles.ayuda}>Código {codigo}. Lo que guardes lo verán los demás usuarios.</Text>

        <Text style={styles.etiqueta}>Nombre y marca</Text>
        <TextInput
          style={styles.input}
          value={nombre}
          onChangeText={setNombre}
          maxLength={120}
          placeholder="Ej: Galletas María, marca X"
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.etiqueta}>Ingredientes (cópialos tal cual, incluidas las trazas)</Text>
        <TextInput
          style={[styles.input, styles.multilinea]}
          value={ingredientes}
          onChangeText={setIngredientes}
          maxLength={3000}
          multiline
          placeholder="Harina de…"
          placeholderTextColor={colors.textMuted}
        />

        <SoftPressable
          style={styles.botonSecundario}
          onPress={() => router.replace({ pathname: '/etiqueta', params: { codigo } })}
        >
          <Text style={styles.botonSecundarioTexto}>📸 Leerlos con una foto de la etiqueta</Text>
        </SoftPressable>
        <Text style={styles.ayuda}>Si usas la foto, revisa el texto antes de guardar: la lectura puede fallar.</Text>

        <SoftPressable style={[styles.boton, enviando && { opacity: 0.6 }]} onPress={enviar} disabled={enviando} haptica>
          <Text style={styles.botonTexto}>{enviando ? 'Guardando…' : 'Añadir para todos'}</Text>
        </SoftPressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  contenido: { padding: 20, paddingBottom: 60 },
  ayuda: { fontSize: 12, color: colors.textMutedOnDark, marginTop: 6, lineHeight: 18 },
  etiqueta: { fontSize: 14, fontWeight: '700', color: colors.textOnDark, marginTop: 16, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: colors.borderOnDark,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.card,
    ...sombra,
    fontSize: 15,
    fontFamily: fuente.regular,
    color: colors.textDark,
  },
  multilinea: { minHeight: 140, textAlignVertical: 'top' },
  botonSecundario: { marginTop: 12, paddingVertical: 10, alignItems: 'center' },
  botonSecundarioTexto: { color: colors.lavanda, fontWeight: '700' },
  boton: { marginTop: 18, backgroundColor: colors.accent, borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center' },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
