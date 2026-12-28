import { useRef, useState } from 'react';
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
  const creando = useRef(false);

  async function crear() {
    const limpio = nombre.trim();
    if (limpio.length < 1 || creando.current) return; // un doble toque no crea dos perfiles
    creando.current = true;
    const creado = await anadirPerfil(limpio).finally(() => (creando.current = false));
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
        {perfiles.map((p) => {
          const activo = p.id === perfil.id;
          return (
            <Pressable key={p.id} onPress={() => cambiarPerfil(p.id)} style={styles.item}>
              <View style={[styles.circulo, activo && styles.circuloActivo]}>
                <Avatar aspecto={p} tamano={38} />
              </View>
              <Text style={[styles.texto, activo && styles.textoActivo]} numberOfLines={1}>{p.nombre}</Text>
            </Pressable>
          );
        })}
        {perfiles.length < MAX_PERFILES && (
          <Pressable onPress={() => setNuevo(true)} style={styles.item} accessibilityLabel="Añadir perfil">
            <View style={[styles.circulo, styles.mas]}>
              <Icono nombre="plus" tamano={18} color={colors.accentDeep} grosor={2.4} />
            </View>
            <Text style={styles.texto}>Añadir</Text>
          </Pressable>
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
              maxLength={32}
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
  // flexShrink: 0 evita que la lista de abajo, al llenarse, aplaste esta fila.
  scroll: { flexGrow: 0, flexShrink: 0 },
  fila: { gap: 10, paddingVertical: 2 },
  item: { alignItems: 'center', width: 54 },
  circulo: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: 'transparent' },
  circuloActivo: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  mas: { borderColor: colors.borderOnDark, borderStyle: 'dashed' },
  texto: { color: colors.textMuted, fontSize: 10.5, fontWeight: '500', lineHeight: 14, maxWidth: 54 },
  textoActivo: { color: colors.textDark, fontWeight: '700' },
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
