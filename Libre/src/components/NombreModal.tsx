import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Text } from './Texto';
import SoftPressable from './SoftPressable';
import Avatar, { Aspecto } from './Avatar';
import { colors, fuente, radius, sombra } from '../theme';

/** Pregunta cómo llamar a la persona: se usa en el saludo y para firmar sus reseñas. */
export default function NombreModal({
  aspecto,
  inicial,
  onGuardar,
  onCerrar,
}: {
  aspecto: Aspecto;
  inicial: string;
  onGuardar: (nombre: string) => void;
  onCerrar: () => void;
}) {
  const [nombre, setNombre] = useState(inicial);
  const guardar = () => {
    if (nombre.trim().length >= 2) onGuardar(nombre.trim());
  };
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onCerrar}>
      <KeyboardAvoidingView style={styles.fondo} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCerrar} />
        <View style={styles.caja}>
          <View style={{ alignSelf: 'center' }}>
            <Avatar aspecto={aspecto} tamano={96} estado="feliz" />
          </View>
          <Text style={styles.titulo}>¿Cómo te llamas?</Text>
          <Text style={styles.sub}>Así te saludaremos y firmarás tus reseñas.</Text>
          <TextInput
            style={styles.input}
            value={nombre}
            onChangeText={setNombre}
            placeholder="Tu nombre"
            placeholderTextColor={colors.textMuted}
            maxLength={32}
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={guardar}
          />
          <SoftPressable style={[styles.boton, nombre.trim().length < 2 && { opacity: 0.5 }]} onPress={guardar} haptica>
            <Text style={styles.botonTexto}>Listo</Text>
          </SoftPressable>
          <Pressable onPress={onCerrar} hitSlop={8}>
            <Text style={styles.luego}>Ahora no</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: 'rgba(40,35,55,0.4)', justifyContent: 'center', padding: 26 },
  caja: { backgroundColor: colors.bg, borderRadius: radius.xl, padding: 20, gap: 10, ...sombra },
  titulo: { fontSize: 19, fontFamily: fuente.titulo, color: colors.textDark, textAlign: 'center' },
  sub: { fontSize: 12.5, color: colors.textMuted, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: colors.borderOnDark, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 11, backgroundColor: colors.card, fontSize: 16, color: colors.textDark, textAlign: 'center' },
  boton: { alignItems: 'center', paddingVertical: 12, borderRadius: radius.md, backgroundColor: colors.accent },
  botonTexto: { color: '#fff', fontFamily: fuente.semibold, fontSize: 15 },
  luego: { color: colors.textMuted, textAlign: 'center', fontSize: 12.5, paddingVertical: 4 },
});
