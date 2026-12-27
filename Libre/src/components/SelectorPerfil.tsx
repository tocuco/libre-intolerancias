import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import Avatar from './Avatar';
import Icono from './Icono';
import { Text } from './Texto';
import { router } from 'expo-router';
import SoftPressable from './SoftPressable';
import { usePerfil } from '../lib/PerfilContext';
import { useMascota } from '../lib/MascotaContext';
import { MAX_PERFILES } from '../lib/perfil';
import { colors, fuente, radius, sombra } from '../theme';

/** Chips para cambiar de perfil activo; "Añadir perfil" pide el nombre al momento. */
export default function SelectorPerfil() {
  const { perfiles, perfil, cambiarPerfil, anadirPerfil } = usePerfil();
  const { reaccionar } = useMascota();
  const [nuevo, setNuevo] = useState(false);
  const [nombre, setNombre] = useState('');

  async function crear() {
    const limpio = nombre.trim();
    if (limpio.length < 1) return;
    const creado = await anadirPerfil(limpio);
    setNuevo(false);
    setNombre('');
    if (creado) {
      reaccionar('perfil_nuevo');
      router.navigate('/perfil'); // para marcar sus intolerancias
    }
  }

  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.fila} style={styles.scroll}>
        {perfiles.map((p) => (
          <SoftPressable key={p.id} onPress={() => cambiarPerfil(p.id)} style={[styles.chip, p.id === perfil.id && styles.chipActivo]}>
            <Avatar valor={p.avatar} tamano={30} />
            <Text style={[styles.texto, p.id === perfil.id && styles.textoActivo]}>{p.nombre}</Text>
          </SoftPressable>
        ))}
        {perfiles.length < MAX_PERFILES && (
          <SoftPressable onPress={() => setNuevo(true)} style={styles.chip} haptica>
            <Icono nombre="plus" tamano={16} color={colors.textMutedOnDark} grosor={2.4} />
            <Text style={styles.texto}>Añadir perfil</Text>
          </SoftPressable>
        )}
      </ScrollView>

      <Modal visible={nuevo} transparent animationType="fade" onRequestClose={() => setNuevo(false)}>
        <KeyboardAvoidingView style={styles.fondo} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setNuevo(false)} />
          <View style={styles.caja}>
            <Text style={styles.titulo}>Nuevo perfil</Text>
            <Text style={styles.sub}>¿Para quién es? Después marcas sus intolerancias.</Text>
            <TextInput
              style={styles.input}
              value={nombre}
              onChangeText={setNombre}
              placeholder="Nombre (ej: Lucas)"
              placeholderTextColor={colors.textMuted}
              maxLength={20}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={crear}
            />
            <View style={styles.botones}>
              <SoftPressable style={styles.cancelar} onPress={() => setNuevo(false)}>
                <Text style={styles.cancelarTexto}>Cancelar</Text>
              </SoftPressable>
              <SoftPressable style={[styles.crear, nombre.trim().length < 1 && { opacity: 0.5 }]} onPress={crear} haptica>
                <Text style={styles.crearTexto}>Crear</Text>
              </SoftPressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  // flexShrink: 0 evita que la lista de abajo, al llenarse, aplaste esta fila de chips.
  scroll: { flexGrow: 0, flexShrink: 0 },
  // paddingVertical da holgura para que el ScrollView horizontal no recorte los chips por abajo.
  fila: { gap: 8, alignItems: 'center', paddingVertical: 3 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.bgAlt,
  },
  chipActivo: { backgroundColor: colors.accent },
  // lineHeight explícito evita que se corten los descendentes ("p" de perfil) en Android.
  texto: { color: colors.textMutedOnDark, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  textoActivo: { color: '#fff' },
  fondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 },
  caja: { backgroundColor: colors.bg, borderRadius: radius.xl, padding: 20, ...sombra },
  titulo: { fontSize: 18, fontFamily: fuente.titulo, color: colors.textDark },
  sub: { fontSize: 12.5, color: colors.textMuted, marginTop: 4, marginBottom: 14 },
  input: { borderWidth: 1, borderColor: colors.borderOnDark, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: colors.card, fontSize: 16, color: colors.textDark },
  botones: { flexDirection: 'row', gap: 10, marginTop: 16 },
  cancelar: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: radius.md, backgroundColor: colors.bgAlt },
  cancelarTexto: { color: colors.textDark, fontFamily: fuente.semibold },
  crear: { flex: 2, alignItems: 'center', paddingVertical: 12, borderRadius: radius.md, backgroundColor: colors.accent },
  crearTexto: { color: '#fff', fontFamily: fuente.semibold },
});
