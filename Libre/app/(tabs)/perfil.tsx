import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Pressable, TextInput, Switch, Alert, Platform, ToastAndroid } from 'react-native';
import { Text } from '../../src/components/Texto';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { DIETAS, DietaId, INTOLERANCIAS, IntoleranciaId } from '../../src/data/intolerancias';
import { grupoPorEdad } from '../../src/data/recomendacionesEdad';
import { usePerfil } from '../../src/lib/PerfilContext';
import { useMascota } from '../../src/lib/MascotaContext';
import { AVATARES, ID_PRINCIPAL, MAX_PERFILES } from '../../src/lib/perfil';
import SoftPressable from '../../src/components/SoftPressable';
import Icono from '../../src/components/Icono';
import Avatar from '../../src/components/Avatar';
import Desplegable from '../../src/components/Desplegable';
import SelectorPerfil from '../../src/components/SelectorPerfil';
import Deslizable from '../../src/components/Deslizable';
import IconoAlimento from '../../src/components/IconoAlimento';
import { colors, fuente, radius, sombra } from '../../src/theme';

export default function PerfilScreen() {
  const { perfil, perfiles, cargando, actualizarPerfil, anadirPerfil, eliminarPerfil } =
    usePerfil();
  const { reaccionar } = useMascota();
  const [nombre, setNombre] = useState('');
  const [avatar, setAvatar] = useState(AVATARES[0]);
  const [edad, setEdad] = useState('');
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [intolerancias, setIntolerancias] = useState<IntoleranciaId[]>([]);
  const [dietas, setDietas] = useState<DietaId[]>([]);
  const [toleraSinLactosa, setToleraSinLactosa] = useState(false);
  const [preferencias, setPreferencias] = useState('');
  const [numPersonas, setNumPersonas] = useState('1');
  const [ubicacion, setUbicacion] = useState('');
  const [disclaimerAceptado, setDisclaimerAceptado] = useState(false);
  const [consentimientoSalud, setConsentimientoSalud] = useState(false);

  useEffect(() => {
    if (!cargando) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNombre(perfil.nombre);
      setAvatar(perfil.avatar);
      setEdad(perfil.edad != null ? String(perfil.edad) : '');
      setIntolerancias(perfil.intolerancias);
      setDietas(perfil.dietas);
      setToleraSinLactosa(perfil.toleraSinLactosa);
      setPreferencias(perfil.preferencias);
      setNumPersonas(String(perfil.numPersonas || 1));
      setUbicacion(perfil.ubicacion);
      setDisclaimerAceptado(perfil.disclaimerAceptado);
      setConsentimientoSalud(perfil.consentimientoSalud);
    }
  }, [cargando, perfil.id]);

  async function crearPerfil() {
    const creado = await anadirPerfil(nuevoNombre);
    if (!creado) {
      Alert.alert('Máximo alcanzado', `Puedes tener hasta ${MAX_PERFILES} perfiles.`);
      return;
    }
    setNuevoNombre('');
  }

  function confirmarEliminar() {
    Alert.alert(`Eliminar perfil "${perfil.nombre}"`, 'Se borrarán sus intolerancias y preferencias.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => eliminarPerfil(perfil.id) },
    ]);
  }

  function toggleIntolerancia(id: IntoleranciaId) {
    setIntolerancias((actuales) =>
      actuales.includes(id) ? actuales.filter((i) => i !== id) : [...actuales, id]
    );
  }

  async function guardar() {
    if (!disclaimerAceptado) {
      Alert.alert(
        'Aviso importante',
        'Debes leer y aceptar el aviso sobre el uso de la información antes de guardar tu perfil.'
      );
      return;
    }
    if (intolerancias.length > 0 && !consentimientoSalud) {
      Alert.alert(
        'Falta tu consentimiento',
        'Las alergias e intolerancias son datos de salud. Para guardarlas y usarlas necesitamos que lo autorices.'
      );
      return;
    }
    // Edad: entero entre 0 y 120; vacío o inválido => null (sin especificar).
    const edadLimpia = parseInt(edad, 10);
    const edadFinal = Number.isNaN(edadLimpia) ? null : Math.min(120, Math.max(0, edadLimpia));
    await actualizarPerfil({
      id: perfil.id,
      nombre: nombre.trim() || perfil.nombre,
      avatar,
      edad: edadFinal,
      intolerancias,
      toleraSinLactosa,
      dietas,
      preferencias,
      numPersonas: Number(numPersonas) || 1,
      ubicacion,
      disclaimerAceptado,
      consentimientoSalud,
    });
    // Confirmación breve que se cierra sola, sin pasos extra.
    reaccionar('perfil_guardado');
    if (Platform.OS === 'android' && false) ToastAndroid.show('Guardado', ToastAndroid.SHORT);
    // Tras guardar, vuelve a la búsqueda de productos (ya muestra "Productos para <nombre>",
    // que confirma que el perfil se aplicó) en lugar de obligar a pulsar la flecha atrás.
    router.navigate('/productos');
  }

  if (cargando) return null;

  // Recomendaciones en vivo según la edad que se está escribiendo.
  const grupo = grupoPorEdad(edad.trim() === '' ? null : parseInt(edad, 10));

  const resumenIntol = intolerancias.length
    ? intolerancias.slice(0, 3).map((i) => INTOLERANCIAS.find((x) => x.id === i)?.nombre ?? i).join(', ') +
      (intolerancias.length > 3 ? ` +${intolerancias.length - 3}` : '')
    : 'Ninguna marcada';
  const resumenDieta = dietas.length ? dietas.map((d) => DIETAS.find((x) => x.id === d)?.nombre ?? d).join(', ') : 'Sin dieta concreta';
  const avisosOk = disclaimerAceptado && (intolerancias.length === 0 || consentimientoSalud);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Deslizable>
        <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.yo}>
            <Avatar valor={avatar} tamano={84} />
            <View style={{ flex: 1 }}>
              <Text style={styles.yoNombre}>{nombre || perfil.nombre}</Text>
              <Text style={styles.ayuda}>Toca una sección para abrirla. Todo se adapta a este perfil.</Text>
            </View>
          </View>
          <SelectorPerfil />

          <Desplegable titulo="Intolerancias y alergias" icono="shield" resumen={resumenIntol} abierto>
            <View style={styles.chips}>
              {INTOLERANCIAS.map((it) => {
                const activo = intolerancias.includes(it.id);
                return (
                  <Pressable
                    key={it.id}
                    onPress={() => toggleIntolerancia(it.id)}
                    style={[styles.chip, styles.chipConIcono, activo && styles.chipActivo]}
                  >
                    <IconoAlimento id={it.id} tamano={18} />
                    <Text style={[styles.chipTexto, activo && { color: '#fff' }]}>{it.nombre}</Text>
                  </Pressable>
                );
              })}
            </View>
            {intolerancias.includes('lactosa') && (
              <View style={[styles.fila, { marginTop: 6 }]}>
                <Text style={styles.filaTexto}>Es intolerancia a la lactosa, no alergia: los productos &quot;sin lactosa&quot; me sirven</Text>
                <Switch value={toleraSinLactosa} onValueChange={setToleraSinLactosa} />
              </View>
            )}
          </Desplegable>

          <Desplegable titulo="Tipo de dieta" icono="heart" resumen={resumenDieta}>
            <View style={styles.chips}>
              {DIETAS.map((d) => {
                const activa = dietas.includes(d.id);
                return (
                  <Pressable
                    key={d.id}
                    onPress={() => setDietas((a) => (activa ? a.filter((x) => x !== d.id) : [...a, d.id]))}
                    style={[styles.chip, styles.chipConIcono, activa && styles.chipActivo]}
                  >
                    <IconoAlimento id={d.id} tamano={18} />
                    <Text style={[styles.chipTexto, activa && { color: '#fff' }]}>{d.nombre}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Desplegable>

          <Desplegable titulo="Avatar y nombre" icono="user" resumen={`${nombre || perfil.nombre}`}>
            <Text style={styles.etiqueta}>Nombre del perfil</Text>
            <TextInput style={styles.input} value={nombre} onChangeText={setNombre} maxLength={20} />
            <SoftPressable style={styles.enlaceMascota} haptica onPress={() => router.push('/mascota')}>
              <Text style={styles.enlaceMascotaTexto}>Personalizar mi mascota (nombre, complementos, reacciones)</Text>
              <Icono nombre="chevron" tamano={16} color={colors.accentDeep} grosor={2.2} />
            </SoftPressable>
            <Text style={styles.etiqueta}>Elige tu compañero</Text>
            <View style={styles.avatares}>
              {AVATARES.map((a) => (
                <Pressable key={a} onPress={() => setAvatar(a)} style={[styles.avatarOpcion, a === avatar && styles.avatarOpcionActivo]}>
                  <Avatar valor={a} tamano={52} />
                </Pressable>
              ))}
            </View>
          </Desplegable>

          <Desplegable titulo="Edad y recomendaciones" icono="clock" resumen={edad ? `${edad} años${grupo ? ' · ' + grupo.nombre : ''}` : 'Opcional'}>
            <TextInput
              style={styles.input}
              keyboardType="number-pad"
              placeholder="Edad (ej: 6)"
              placeholderTextColor={colors.textMuted}
              value={edad}
              onChangeText={(t) => setEdad(t.replace(/[^0-9]/g, '').slice(0, 3))}
              maxLength={3}
            />
            {grupo && (
              <View style={styles.recoBox}>
                <Text style={styles.recoTitulo}>Recomendaciones · {grupo.nombre}</Text>
                <Text style={styles.recoResumen}>{grupo.resumen}</Text>
                {grupo.consejos.map((c, i) => (
                  <View key={i} style={styles.recoFila}>
                    <Text style={styles.recoBullet}>•</Text>
                    <Text style={styles.recoTexto}>{c}</Text>
                  </View>
                ))}
                <Text style={styles.recoPie}>Consejos generales, no un criterio médico. Ante cualquier duda, consulta con tu médico o pediatra.</Text>
              </View>
            )}
          </Desplegable>

          <Desplegable titulo="Casa y preferencias" icono="home" resumen={ubicacion || 'Opcional'}>
            <Text style={styles.etiqueta}>Otras preferencias</Text>
            <TextInput style={styles.input} placeholder="Ej: sin azúcar añadido…" placeholderTextColor={colors.textMuted} value={preferencias} onChangeText={setPreferencias} />
            <Text style={styles.etiqueta}>Personas en casa</Text>
            <TextInput style={styles.input} keyboardType="number-pad" value={numPersonas} onChangeText={setNumPersonas} />
            <Text style={styles.etiqueta}>Ubicación habitual</Text>
            <TextInput style={styles.input} placeholder="Ciudad o barrio" placeholderTextColor={colors.textMuted} value={ubicacion} onChangeText={setUbicacion} />
          </Desplegable>

          <Desplegable titulo="Perfiles de la familia" icono="plus" resumen={`${perfiles.length}/${MAX_PERFILES} perfiles`}>
            <Text style={styles.ayuda}>Crea un perfil para cada persona (p. ej. tu hijo).</Text>
            {perfiles.length < MAX_PERFILES && (
              <View style={styles.filaNuevo}>
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="Nombre (ej: Lucas)" placeholderTextColor={colors.textMuted} value={nuevoNombre} onChangeText={setNuevoNombre} maxLength={20} />
                <Pressable style={styles.botonNuevo} onPress={crearPerfil}>
                  <Text style={styles.botonGuardarTexto}>Añadir</Text>
                </Pressable>
              </View>
            )}
            {perfiles.length > 1 && perfil.id !== ID_PRINCIPAL && (
              <Pressable style={styles.botonEliminar} onPress={confirmarEliminar}>
                <Text style={styles.botonEliminarTexto}>Eliminar el perfil &quot;{perfil.nombre}&quot;</Text>
              </Pressable>
            )}
          </Desplegable>

          <Desplegable titulo="Avisos y permisos" icono="lock" resumen={avisosOk ? 'Aceptados' : 'Pendiente de aceptar'}>
            <View style={styles.avisoBox}>
              <Text style={styles.avisoTitulo}>Aviso importante</Text>
              <Text style={styles.avisoTexto}>
                La información de ingredientes y alérgenos procede de fabricantes y fuentes de terceros (como Open Food Facts) y puede no estar actualizada o completa. Verifica siempre la etiqueta antes de consumir, especialmente con una alergia grave. Libre es una ayuda informativa, no sustituye al criterio médico.
              </Text>
              <View style={styles.switchFila}>
                <Switch value={disclaimerAceptado} onValueChange={setDisclaimerAceptado} />
                <Text style={styles.switchTexto}>He leído y acepto este aviso</Text>
              </View>
            </View>
            <View style={styles.avisoBox}>
              <Text style={styles.avisoTitulo}>Tus datos de salud</Text>
              <Text style={styles.avisoTexto}>El perfil se guarda en este móvil. Al filtrar productos se envían las intolerancias, sin tu nombre. Puedes retirar el permiso quitándolas.</Text>
              <View style={styles.switchFila}>
                <Switch value={consentimientoSalud} onValueChange={setConsentimientoSalud} />
                <Text style={styles.switchTexto}>Consiento que Libre use las alergias e intolerancias de este perfil. Si es de un menor, soy su madre, padre o tutor.</Text>
              </View>
              <Pressable onPress={() => router.push('/privacidad')}>
                <Text style={[styles.avisoTexto, { marginTop: 10, textDecorationLine: 'underline' }]}>Leer la política de privacidad</Text>
              </Pressable>
            </View>
          </Desplegable>
        </ScrollView>
      </Deslizable>

      <View style={styles.barraGuardar}>
        <SoftPressable style={styles.botonGuardar} onPress={guardar} haptica>
          <Icono nombre="check" tamano={18} color="#fff" grosor={2.6} />
          <Text style={styles.botonGuardarTexto}>Guardar perfil</Text>
        </SoftPressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  contenido: { padding: 20, paddingBottom: 24 },
  yo: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12 },
  enlaceMascota: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.accentSoft, borderRadius: radius.md, padding: 12, marginTop: 12 },
  enlaceMascotaTexto: { flex: 1, fontSize: 12.5, color: colors.accentDeep, fontFamily: fuente.medium },
  etiqueta: { fontSize: 13, fontWeight: '700', color: colors.textOnDark, marginTop: 12, marginBottom: 6 },
  barraGuardar: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10, backgroundColor: colors.bg },
  yoNombre: { fontSize: 22, fontFamily: fuente.titulo, color: colors.textDark },
  seccion: { fontSize: 15, fontWeight: '700', marginTop: 18, marginBottom: 4, color: colors.textOnDark },
  ayuda: { fontSize: 12, color: colors.textMutedOnDark, marginBottom: 10 },
  lista: {
    backgroundColor: colors.card,
    ...sombra,
    borderRadius: radius.lg,
    paddingHorizontal: 14,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 10,
  },
  chipConIcono: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  filaTexto: { flex: 1, fontSize: 14, color: colors.textDark, fontWeight: '500' },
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
  avisoBox: {
    marginTop: 24,
    backgroundColor: colors.warningBg,
    borderRadius: radius.md,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.warningBorder,
  },
  avisoTitulo: { fontWeight: '700', marginBottom: 6, color: colors.warningText },
  avisoTexto: { fontSize: 13, color: colors.warningText, lineHeight: 19 },
  switchFila: { flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 10 },
  switchTexto: { fontSize: 13, color: colors.warningText, flexShrink: 1 },
  botonGuardar: {
    marginTop: 0,
    flexDirection: 'row',
    gap: 9,
    backgroundColor: colors.accent,
    borderRadius: radius.lg,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    ...sombra,
  },
  botonGuardarTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderOnDark,
  },
  chipActivo: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipTexto: { color: colors.textMutedOnDark, fontSize: 13, fontWeight: '600' },
  avatares: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  avatarOpcion: { width: 62, height: 62, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  avatarOpcionActivo: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  avatarEmoji: { fontSize: 22, lineHeight: 28 },
  recoBox: {
    marginTop: 14,
    backgroundColor: colors.card,
    ...sombra,
    borderRadius: radius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  recoTitulo: { fontSize: 14, fontWeight: '700', color: colors.textDark, marginBottom: 2 },
  recoResumen: { fontSize: 12, color: colors.textMuted, marginBottom: 10, fontStyle: 'italic' },
  recoFila: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  recoBullet: { fontSize: 14, color: colors.accent, lineHeight: 20 },
  recoTexto: { flex: 1, fontSize: 13, color: colors.textDark, lineHeight: 20 },
  recoPie: { fontSize: 11, color: colors.textMuted, marginTop: 8, lineHeight: 16 },
  filaNuevo: { flexDirection: 'row', gap: 8 },
  botonNuevo: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  botonEliminar: { marginTop: 14, paddingVertical: 12, alignItems: 'center' },
  botonEliminarTexto: { color: colors.dangerText, fontWeight: '600' },
});
