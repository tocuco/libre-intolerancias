import { useState } from 'react';
import { View, StyleSheet, ScrollView, Pressable, TextInput, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../src/components/Texto';
import Avatar, { ACCESORIOS, Aspecto, CUERNOS, OJOS, OREJAS, aspectoDe, nombreAvatar } from '../src/components/Avatar';
import Mascota from '../src/components/Mascota';
import Desplegable from '../src/components/Desplegable';
import { usePerfil } from '../src/lib/PerfilContext';
import { AVATARES } from '../src/lib/perfil';
import { useMascota } from '../src/lib/MascotaContext';
import { colors, fuente, radius } from '../src/theme';

const PESTANAS = ['Mascota', 'Orejas', 'Cuernos', 'Ojos', 'Complementos'] as const;

/** Mi mascota: la vista arriba, siempre visible, y debajo una pestaña por cada cosa que se puede cambiar. */
export default function MascotaScreen() {
  const { perfil, perfiles, actualizarPerfil, elegirMascota } = usePerfil();
  const { config, actualizar, probar } = useMascota();
  const [pestana, setPestana] = useState<(typeof PESTANAS)[number]>('Mascota');
  const actual = aspectoDe(perfil);

  /** Una tarjeta con la mascota tal como quedaría. */
  const opcion = (clave: string, aspecto: Aspecto, texto: string, activa: boolean, elegir: () => void, nota?: string) => (
    <Pressable key={clave} onPress={elegir} style={[styles.opcion, activa && styles.opcionActiva]}>
      <Avatar aspecto={aspecto} tamano={68} />
      <Text style={styles.opcionTexto} numberOfLines={1}>{texto}</Text>
      {nota ? <Text style={styles.nota} numberOfLines={1}>{nota}</Text> : null}
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.escenario}>
        <Pressable onPress={() => probar('feliz', 'saltar')}>
          <Mascota aspecto={perfil} tamano={136} />
        </Pressable>
        <TextInput
          style={styles.nombre}
          value={perfil.nombreMascota}
          onChangeText={(t) => actualizarPerfil({ ...perfil, nombreMascota: t.slice(0, 16) })}
          placeholder={nombreAvatar(perfil.avatar)}
          placeholderTextColor={colors.textDark}
          maxLength={16}
          accessibilityLabel="Nombre de la mascota"
        />
        <Text style={styles.nota}>La mascota de {perfil.nombre}. Toca el nombre para cambiarlo.</Text>
      </View>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pestanas}>
          {PESTANAS.map((p) => (
            <Pressable key={p} onPress={() => setPestana(p)} style={[styles.pestana, pestana === p && styles.pestanaActiva]}>
              <Text style={[styles.pestanaTexto, pestana === p && { color: '#fff' }]}>{p}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <View style={styles.rejilla}>
          {pestana === 'Mascota' &&
            AVATARES.map((a) => {
              const dueno = perfiles.find((p) => p.id !== perfil.id && p.avatar === a);
              return opcion(a, { avatar: a }, nombreAvatar(a), a === perfil.avatar, () => elegirMascota(a), dueno ? `de ${dueno.nombre}` : undefined);
            })}
          {pestana === 'Orejas' &&
            OREJAS.map((o) =>
              opcion(o.id, { ...perfil, orejas: o.id }, o.nombre, actual.orejas === o.id, () => actualizarPerfil({ ...perfil, orejas: o.id }))
            )}
          {pestana === 'Cuernos' &&
            CUERNOS.map((c) =>
              opcion(c.id, { ...perfil, cuernos: c.id }, c.nombre, actual.cuernos === c.id, () => actualizarPerfil({ ...perfil, cuernos: c.id }))
            )}
          {pestana === 'Ojos' &&
            OJOS.map((o) =>
              opcion(o.id, { ...perfil, ojos: o.id }, o.nombre, actual.ojos === o.id, () => actualizarPerfil({ ...perfil, ojos: o.id }))
            )}
          {pestana === 'Complementos' &&
            ACCESORIOS.map((c) =>
              opcion(c.id, { ...perfil, accesorio: c.id }, c.nombre, actual.accesorio === c.id, () => actualizarPerfil({ ...perfil, accesorio: c.id }))
            )}
        </View>

        <Desplegable titulo="Reacciones y sonidos" icono="heart" resumen="Para todas las mascotas">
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
  safe: { flex: 1, backgroundColor: colors.bg },
  escenario: { alignItems: 'center', marginHorizontal: 14, backgroundColor: colors.accentSoft, borderRadius: radius.xl, paddingTop: 24, paddingBottom: 8 },
  nombre: { fontSize: 18, fontFamily: fuente.titulo, color: colors.textDark, textAlign: 'center', minWidth: 160, paddingVertical: 2 },
  nota: { fontSize: 10.5, color: colors.textMuted },
  pestanas: { gap: 6, paddingHorizontal: 14, paddingVertical: 10 },
  pestana: { paddingVertical: 7, paddingHorizontal: 13, borderRadius: radius.pill, backgroundColor: colors.bgAlt },
  pestanaActiva: { backgroundColor: colors.accent },
  pestanaTexto: { fontSize: 12.5, color: colors.textMuted, fontWeight: '600' },
  contenido: { paddingHorizontal: 14, paddingBottom: 24, gap: 12 },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  opcion: { width: '31%', alignItems: 'center', paddingVertical: 6, borderRadius: radius.lg, borderWidth: 2, borderColor: 'transparent', backgroundColor: colors.card },
  opcionActiva: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  opcionTexto: { fontSize: 11.5, color: colors.textDark, fontWeight: '500' },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 },
  filaTitulo: { fontSize: 13.5, color: colors.textDark },
});
