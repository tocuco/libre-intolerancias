import { View, StyleSheet, ScrollView, Pressable, TextInput, Switch, Alert } from 'react-native';
import { Text } from '../src/components/Texto';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar, { ACCESORIOS, nombreAvatar } from '../src/components/Avatar';
import Mascota from '../src/components/Mascota';
import Desplegable from '../src/components/Desplegable';
import SoftPressable from '../src/components/SoftPressable';
import Aparece from '../src/components/Aparece';
import { usePerfil } from '../src/lib/PerfilContext';
import { AVATARES } from '../src/lib/perfil';
import { ANIMACIONES, ESTADOS, EVENTOS, useMascota, Evento } from '../src/lib/MascotaContext';
import { colors, fuente, radius, sombraSuave } from '../src/theme';

function Chip({ activo, texto, onPress }: { activo: boolean; texto: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, activo && styles.chipActivo]}>
      <Text style={[styles.chipTexto, activo && { color: '#fff' }]}>{texto}</Text>
    </Pressable>
  );
}

function Interruptor({ titulo, sub, valor, onChange }: { titulo: string; sub: string; valor: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.fila}>
      <View style={{ flex: 1 }}>
        <Text style={styles.filaTitulo}>{titulo}</Text>
        <Text style={styles.filaSub}>{sub}</Text>
      </View>
      <Switch value={valor} onValueChange={onChange} />
    </View>
  );
}

/** Personalización completa de la mascota: personaje, nombre, complementos, comportamiento y cada reacción. */
export default function MascotaScreen() {
  const { perfil, actualizarPerfil } = usePerfil();
  const { config, actualizar, actualizarReaccion, restablecer, probar } = useMascota();
  const nombre = config.nombre || nombreAvatar(perfil.avatar);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Aparece>
          <View style={styles.escenario}>
            <Pressable onPress={() => probar('sorprendido', 'inclinar', '¡Ey, cosquillas!')}>
              <Mascota valor={perfil.avatar} tamano={150} />
            </Pressable>
            <Text style={styles.nombre}>{nombre}</Text>
            <Text style={styles.ayuda}>Tócala para ver cómo reacciona. Aquí decides cómo es y cómo se comporta.</Text>
          </View>
        </Aparece>

        <Desplegable titulo="Mi compañero" icono="heart" resumen={nombreAvatar(perfil.avatar)} abierto>
          <Text style={styles.ayuda}>Cada perfil tiene el suyo. Este es el de {perfil.nombre}.</Text>
          <View style={styles.rejilla}>
            {AVATARES.map((a) => (
              <Pressable
                key={a}
                onPress={() => actualizarPerfil({ ...perfil, avatar: a })}
                style={[styles.opcion, a === perfil.avatar && styles.opcionActiva]}
              >
                <Avatar valor={a} tamano={58} />
                <Text style={styles.opcionTexto} numberOfLines={1}>{nombreAvatar(a)}</Text>
              </Pressable>
            ))}
          </View>
        </Desplegable>

        <Desplegable titulo="Nombre y complementos" icono="user" resumen={`${nombre} · ${ACCESORIOS.find((a) => a.id === config.accesorio)?.nombre}`}>
          <Text style={styles.etiqueta}>Nombre</Text>
          <TextInput
            style={styles.input}
            value={config.nombre}
            onChangeText={(t) => actualizar({ nombre: t.slice(0, 16) })}
            placeholder={nombreAvatar(perfil.avatar)}
            placeholderTextColor={colors.textMuted}
            maxLength={16}
          />
          <Text style={styles.etiqueta}>Complemento</Text>
          <View style={styles.chips}>
            {ACCESORIOS.map((a) => (
              <Chip key={a.id} activo={config.accesorio === a.id} texto={a.nombre} onPress={() => actualizar({ accesorio: a.id })} />
            ))}
          </View>
        </Desplegable>

        <Desplegable titulo="Cómo se comporta" icono="clock" resumen={config.reacciones ? 'Reacciona a lo que haces' : 'Reacciones desactivadas'}>
          <Interruptor titulo="Reacciona a lo que haces" sub="Se alegra, se enfada, se preocupa…" valor={config.reacciones} onChange={(v) => actualizar({ reacciones: v })} />
          <Interruptor titulo="Mensajes" sub="Muestra una frase breve al reaccionar" valor={config.burbuja} onChange={(v) => actualizar({ burbuja: v })} />
          <Interruptor titulo="Vibración" sub="Un toque suave en el móvil al reaccionar" valor={config.vibracion} onChange={(v) => actualizar({ vibracion: v })} />
          <Interruptor titulo="Respira" sub="Movimiento sutil continuo" valor={config.respira} onChange={(v) => actualizar({ respira: v })} />
          <Interruptor titulo="Parpadea" sub="Cierra los ojos de vez en cuando" valor={config.parpadea} onChange={(v) => actualizar({ parpadea: v })} />
        </Desplegable>

        <Text style={styles.seccion}>Reacciones</Text>
        <Text style={[styles.ayuda, { marginBottom: 10 }]}>Elige cómo responde {nombre} en cada situación.</Text>
        {EVENTOS.map((ev) => {
          const r = config.reaccion[ev.id as Evento];
          return (
            <Desplegable
              key={ev.id}
              titulo={ev.titulo}
              icono="star"
              resumen={r.activa ? `${ESTADOS.find((e) => e.id === r.estado)?.nombre} · ${ANIMACIONES.find((a) => a.id === r.anim)?.nombre}` : 'Desactivada'}
            >
              <Text style={styles.ayuda}>{ev.cuando}</Text>
              <Interruptor titulo="Activa" sub="Si la apagas, no reacciona" valor={r.activa} onChange={(v) => actualizarReaccion(ev.id, { activa: v })} />
              <Text style={styles.etiqueta}>Expresión</Text>
              <View style={styles.chips}>
                {ESTADOS.map((e) => (
                  <Chip key={e.id} activo={r.estado === e.id} texto={e.nombre} onPress={() => actualizarReaccion(ev.id, { estado: e.id })} />
                ))}
              </View>
              <Text style={styles.etiqueta}>Movimiento</Text>
              <View style={styles.chips}>
                {ANIMACIONES.map((a) => (
                  <Chip key={a.id} activo={r.anim === a.id} texto={a.nombre} onPress={() => actualizarReaccion(ev.id, { anim: a.id })} />
                ))}
              </View>
              <Text style={styles.etiqueta}>Frase</Text>
              <TextInput
                style={styles.input}
                value={r.frase}
                onChangeText={(t) => actualizarReaccion(ev.id, { frase: t.slice(0, 80) })}
                maxLength={80}
                placeholder="Lo que dice (opcional)"
                placeholderTextColor={colors.textMuted}
              />
              <SoftPressable style={styles.probar} haptica onPress={() => probar(r.estado, r.anim, r.frase)}>
                <Text style={styles.probarTexto}>Probar</Text>
              </SoftPressable>
            </Desplegable>
          );
        })}

        <Pressable
          style={styles.restablecer}
          onPress={() =>
            Alert.alert('¿Restablecer la mascota?', 'Vuelven el nombre, los complementos y todas las reacciones a como estaban.', [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Restablecer', style: 'destructive', onPress: restablecer },
            ])
          }
        >
          <Text style={styles.restablecerTexto}>Restablecer todo</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  contenido: { padding: 20, paddingBottom: 40 },
  escenario: { alignItems: 'center', backgroundColor: colors.accentSoft, borderRadius: radius.xl, paddingVertical: 20, marginBottom: 14 },
  nombre: { fontSize: 22, fontFamily: fuente.titulo, color: colors.accentDeep, marginTop: 6 },
  ayuda: { fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: 4, marginBottom: 6, paddingHorizontal: 20 },
  seccion: { fontSize: 17, fontFamily: fuente.titulo, color: colors.textDark, marginTop: 16 },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  opcion: { width: '31%', alignItems: 'center', paddingVertical: 8, borderRadius: radius.lg, borderWidth: 2, borderColor: 'transparent', backgroundColor: colors.bg },
  opcionActiva: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  opcionTexto: { fontSize: 11.5, color: colors.textDark, marginTop: 2, fontFamily: fuente.medium },
  etiqueta: { fontSize: 13, fontFamily: fuente.semibold, color: colors.textDark, marginTop: 12, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: colors.borderOnDark, backgroundColor: colors.card },
  chipActivo: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipTexto: { color: colors.textMuted, fontSize: 12.5, fontFamily: fuente.semibold },
  input: { borderWidth: 1, borderColor: colors.borderOnDark, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: colors.card, fontSize: 14, fontFamily: fuente.regular, color: colors.textDark },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  filaTitulo: { fontSize: 14, fontFamily: fuente.medium, color: colors.textDark },
  filaSub: { fontSize: 11.5, color: colors.textMuted, marginTop: 1 },
  probar: { alignSelf: 'flex-start', marginTop: 14, backgroundColor: colors.accent, borderRadius: radius.pill, paddingVertical: 9, paddingHorizontal: 22, ...sombraSuave },
  probarTexto: { color: '#fff', fontFamily: fuente.semibold, fontSize: 13.5 },
  restablecer: { alignItems: 'center', paddingVertical: 16, marginTop: 8 },
  restablecerTexto: { color: colors.dangerText, fontFamily: fuente.semibold },
});
