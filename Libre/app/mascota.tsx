import { View, StyleSheet, ScrollView, Pressable, TextInput, Switch } from 'react-native';
import { Text } from '../src/components/Texto';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar, { ACCESORIOS, nombreAvatar, Estado } from '../src/components/Avatar';
import Mascota from '../src/components/Mascota';
import SoftPressable from '../src/components/SoftPressable';
import Aparece from '../src/components/Aparece';
import { usePerfil } from '../src/lib/PerfilContext';
import { AVATARES } from '../src/lib/perfil';
import { Anim, useMascota } from '../src/lib/MascotaContext';
import { colors, fuente, radius } from '../src/theme';

const PRUEBAS: { texto: string; estado: Estado; anim: Anim }[] = [
  { texto: 'Alegría', estado: 'celebrando', anim: 'saltar' },
  { texto: 'Enfado', estado: 'enfadado', anim: 'temblar' },
  { texto: 'Pena', estado: 'triste', anim: 'caer' },
  { texto: 'Sorpresa', estado: 'sorprendido', anim: 'inclinar' },
  { texto: 'Duda', estado: 'pensando', anim: 'inclinar' },
];

/** Mi mascota: primero su nombre, luego qué tipo de mascota es, sus complementos y cómo se comporta. */
export default function MascotaScreen() {
  const { perfil, perfiles, actualizarPerfil, elegirMascota } = usePerfil();
  const { config, actualizar, probar } = useMascota();

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Aparece>
          <View style={styles.escenario}>
            <Pressable onPress={() => probar('feliz', 'saltar')}>
              <Mascota valor={perfil.avatar} accesorio={perfil.accesorio} tamano={190} />
            </Pressable>
            <Text style={styles.ayuda}>Tócala para saludarla</Text>
          </View>
        </Aparece>

        <Text style={styles.paso}>1 · Su nombre</Text>
        <TextInput
          style={styles.input}
          value={perfil.nombreMascota}
          onChangeText={(t) => actualizarPerfil({ ...perfil, nombreMascota: t.slice(0, 16) })}
          placeholder={`¿Cómo se llama? (${nombreAvatar(perfil.avatar)})`}
          placeholderTextColor={colors.textMuted}
          maxLength={16}
        />
        <Text style={styles.nota}>Puedes cambiarlo cuando quieras.</Text>

        <Text style={styles.paso}>2 · Tipo de mascota</Text>
        <Text style={styles.nota}>Una para cada perfil. Esta es la de {perfil.nombre}; si eliges la de otro, se intercambian.</Text>
        <View style={styles.rejilla}>
          {AVATARES.map((a) => {
            const dueno = perfiles.find((p) => p.id !== perfil.id && p.avatar === a);
            return (
              <Pressable key={a} onPress={() => elegirMascota(a)} style={[styles.opcion, a === perfil.avatar && styles.opcionActiva]}>
                <Avatar valor={a} tamano={88} />
                <Text style={styles.opcionTexto} numberOfLines={1}>{nombreAvatar(a)}</Text>
                {dueno && <Text style={styles.dueno} numberOfLines={1}>de {dueno.nombre}</Text>}
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.paso}>3 · Complementos</Text>
        <View style={styles.chips}>
          {ACCESORIOS.map((a) => {
            const activo = perfil.accesorio === a.id;
            return (
              <Pressable key={a.id} onPress={() => actualizarPerfil({ ...perfil, accesorio: a.id })} style={[styles.chip, activo && styles.chipActivo]}>
                <Text style={[styles.chipTexto, activo && { color: '#fff' }]}>{a.nombre}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.paso}>4 · Cómo se comporta</Text>
        <View style={styles.fila}>
          <View style={{ flex: 1 }}>
            <Text style={styles.filaTitulo}>Reacciona a lo que haces</Text>
            <Text style={styles.nota}>Se alegra con una buena reseña, se enfada con una mala, se preocupa con un producto no apto…</Text>
          </View>
          <Switch value={config.reacciones} onValueChange={(v) => actualizar({ reacciones: v })} />
        </View>
        <View style={styles.fila}>
          <View style={{ flex: 1 }}>
            <Text style={styles.filaTitulo}>Vibración suave</Text>
            <Text style={styles.nota}>Un toque en el móvil cuando reacciona</Text>
          </View>
          <Switch value={config.vibracion} onValueChange={(v) => actualizar({ vibracion: v })} />
        </View>

        <View style={styles.fila}>
          <View style={{ flex: 1 }}>
            <Text style={styles.filaTitulo}>Sonidos</Text>
            <Text style={styles.nota}>Al puntuar, añadir sitios y publicar. En silencio no suenan.</Text>
          </View>
          <Switch value={config.sonidos} onValueChange={(v) => actualizar({ sonidos: v })} />
        </View>

        <Text style={styles.paso}>Ver cómo reacciona</Text>
        <View style={styles.chips}>
          {PRUEBAS.map((p) => (
            <SoftPressable key={p.texto} style={styles.prueba} haptica onPress={() => probar(p.estado, p.anim)}>
              <Text style={styles.pruebaTexto}>{p.texto}</Text>
            </SoftPressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  contenido: { padding: 20, paddingBottom: 40 },
  escenario: { alignItems: 'center', backgroundColor: colors.accentSoft, borderRadius: radius.xl, paddingVertical: 18 },
  ayuda: { fontSize: 11.5, color: colors.accentDeep, marginTop: 2, opacity: 0.8 },
  paso: { fontSize: 15, fontFamily: fuente.titulo, color: colors.textDark, marginTop: 22, marginBottom: 8 },
  nota: { fontSize: 12, color: colors.textMuted, lineHeight: 17, marginTop: 4 },
  input: { borderWidth: 1, borderColor: colors.borderOnDark, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: colors.card, fontSize: 16, fontFamily: fuente.medium, color: colors.textDark },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 8 },
  opcion: { width: '31.5%', alignItems: 'center', paddingVertical: 8, borderRadius: radius.lg, borderWidth: 2, borderColor: 'transparent', backgroundColor: colors.card },
  opcionActiva: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  dueno: { fontSize: 10, color: colors.textMuted, fontFamily: fuente.medium },
  opcionTexto: { fontSize: 11.5, color: colors.textDark, marginTop: 2, fontFamily: fuente.medium },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.borderOnDark, backgroundColor: colors.card },
  chipActivo: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipTexto: { color: colors.textMuted, fontSize: 13, fontFamily: fuente.semibold },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  filaTitulo: { fontSize: 14, fontFamily: fuente.medium, color: colors.textDark },
  prueba: { backgroundColor: colors.accent, borderRadius: radius.pill, paddingVertical: 9, paddingHorizontal: 18 },
  pruebaTexto: { color: '#fff', fontFamily: fuente.semibold, fontSize: 13 },
});
