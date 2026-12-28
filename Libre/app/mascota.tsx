import { useState } from 'react';
import { View, StyleSheet, ScrollView, Pressable, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../src/components/Texto';
import Avatar, { ACCESORIOS, Aspecto, nombreAvatar } from '../src/components/Avatar';
import Mascota from '../src/components/Mascota';
import Desplegable from '../src/components/Desplegable';
import { usePerfil } from '../src/lib/PerfilContext';
import { AVATARES } from '../src/lib/perfil';
import { useMascota } from '../src/lib/MascotaContext';
import { colors, fuente, radius } from '../src/theme';

const PESTANAS = ['Icono', 'Complementos'] as const;

/** Mi icono: la vista arriba, siempre visible, y debajo lo que se puede elegir. */
export default function IconoScreen() {
  const { perfil, perfiles, actualizarPerfil, elegirMascota } = usePerfil();
  const { config, actualizar, probar } = useMascota();
  const [pestana, setPestana] = useState<(typeof PESTANAS)[number]>('Icono');

  const opcion = (clave: string, aspecto: Aspecto, texto: string, activa: boolean, elegir: () => void, nota?: string) => (
    <Pressable key={clave} onPress={elegir} style={[styles.opcion, activa && styles.opcionActiva]}>
      <Avatar aspecto={aspecto} tamano={58} />
      <Text style={styles.opcionTexto} numberOfLines={1}>{texto}</Text>
      {nota ? <Text style={styles.nota} numberOfLines={1}>{nota}</Text> : null}
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.escenario}>
        <Pressable onPress={() => probar('feliz', 'saltar')}>
          <Mascota aspecto={perfil} tamano={120} />
        </Pressable>
        <Text style={styles.nombre}>{nombreAvatar(perfil.avatar)}</Text>
        <Text style={styles.nota}>El icono de {perfil.nombre}. Aparece en tus reseñas.</Text>
      </View>

      <View style={styles.pestanas}>
        {PESTANAS.map((p) => (
          <Pressable key={p} onPress={() => setPestana(p)} style={[styles.pestana, pestana === p && styles.pestanaActiva]}>
            <Text style={[styles.pestanaTexto, pestana === p && { color: '#fff' }]}>{p}</Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <View style={styles.rejilla}>
          {pestana === 'Icono' &&
            AVATARES.map((a) => {
              const dueno = perfiles.find((p) => p.id !== perfil.id && p.avatar === a);
              return opcion(a, { avatar: a }, nombreAvatar(a), a === perfil.avatar, () => elegirMascota(a), dueno ? `de ${dueno.nombre}` : undefined);
            })}
          {pestana === 'Complementos' &&
            ACCESORIOS.map((c) =>
              opcion(c.id, { avatar: perfil.avatar, accesorio: c.id }, c.nombre, perfil.accesorio === c.id, () => actualizarPerfil({ ...perfil, accesorio: c.id }))
            )}
        </View>

        <Desplegable titulo="Reacciones y sonidos" icono="heart" resumen="Para todos los iconos">
          {(
            [
              ['reacciones', 'Reacciona a lo que haces'],
              ['vibracion', 'Vibración suave'],
              ['sonidos', 'Sonidos'],
            ] as const
          ).map(([clave, texto]) => (
            <View key={clave} style={styles.fila}>
              <Text style={styles.filaTitulo}>{texto}</Text>
              <Switch value={config[clave]} onValueChange={(v) => actualizar({ [clave]: v })} />
            </View>
          ))}
        </Desplegable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'transparent' },
  escenario: { alignItems: 'center', marginHorizontal: 14, backgroundColor: colors.card, borderRadius: radius.xl, paddingTop: 16, paddingBottom: 8 },
  nombre: { fontSize: 17, fontFamily: fuente.titulo, color: colors.textDark },
  nota: { fontSize: 10.5, color: colors.textMuted },
  pestanas: { flexDirection: 'row', gap: 6, paddingHorizontal: 14, paddingVertical: 10 },
  pestana: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.bgAlt },
  pestanaActiva: { backgroundColor: colors.accent },
  pestanaTexto: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
  contenido: { paddingHorizontal: 14, paddingBottom: 24, gap: 12 },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 7 },
  opcion: { width: '23%', alignItems: 'center', paddingVertical: 6, borderRadius: radius.lg, borderWidth: 2, borderColor: 'transparent', backgroundColor: colors.card },
  opcionActiva: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  opcionTexto: { fontSize: 10.5, color: colors.textDark, fontWeight: '500' },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 },
  filaTitulo: { fontSize: 13.5, color: colors.textDark },
});
