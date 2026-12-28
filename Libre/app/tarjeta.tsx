import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Share, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Text } from '../src/components/Texto';
import Avatar from '../src/components/Avatar';
import SoftPressable from '../src/components/SoftPressable';
import SobreTeclado from '../src/components/SobreTeclado';
import { usePerfil } from '../src/lib/PerfilContext';
import { MAX_PERFILES, Perfil } from '../src/lib/perfil';
import { IDIOMAS, IdiomaId, mensajeRestaurante } from '../src/lib/mensajesRestaurante';
import { colors, fuente, radius, sombraSuave } from '../src/theme';

const HORAS = ['13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30'];

/** Mensaje para el restaurante: para enviarlo antes de ir o enseñarlo en la mesa. */
export default function TarjetaScreen() {
  const { perfil, perfiles, anadirPerfil } = usePerfil();
  const { sitio, tel } = useLocalSearchParams<{ sitio?: string; tel?: string }>();
  const [idioma, setIdioma] = useState<IdiomaId>('es');
  const [quienes, setQuienes] = useState<string[]>([perfil.id]);
  const [nuevo, setNuevo] = useState<string | null>(null);
  // La reserva viene marcada cuando se llega desde un restaurante
  const [conReserva, setConReserva] = useState(!!sitio);
  const [comensales, setComensales] = useState<number | null>(null);
  const [dia, setDia] = useState(0);
  const [hora, setHora] = useState('14:00');
  const [aNombre, setANombre] = useState<string | null>(null);

  const personas = perfiles.filter((p) => quienes.includes(p.id));
  const conAlgo = personas.filter((p) => p.intolerancias.length > 0 || p.dietas.length > 0);
  const sinNada = personas.filter((p) => !conAlgo.includes(p));
  const nombreReserva = aNombre ?? (perfil.nombre === 'Yo' ? '' : perfil.nombre);
  const cuantos = comensales ?? personas.length;
  const dias = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });
  const reserva = conReserva ? { personas: cuantos, fecha: dias[dia], hora, nombre: nombreReserva.trim() || '…' } : undefined;
  const enviar = mensajeRestaurante(idioma, conAlgo, sitio, false, reserva);
  const faltaNombre = conReserva && !nombreReserva.trim();
  // Algunos sitios traen varios teléfonos: se usa el primero
  const telefono = (tel ?? '').split(/[;,/]/)[0].trim();
  const mesa = mensajeRestaurante(idioma, conAlgo, sitio, true);
  // Solo los móviles españoles tienen WhatsApp seguro
  const movil = telefono.replace(/\D/g, '').replace(/^(00)?34/, '');
  const conWhatsApp = /^[67]\d{8}$/.test(movil);

  const alternar = (p: Perfil) =>
    setQuienes((q) => (q.includes(p.id) ? (q.length > 1 ? q.filter((i) => i !== p.id) : q) : [...q, p.id]));

  /** No se deja enviar una reserva sin nombre. */
  const conNombre = (accion: () => void) => () => {
    if (faltaNombre) Alert.alert('Falta el nombre', 'Escribe a nombre de quién es la reserva.');
    else accion();
  };

  async function crear() {
    const nombre = (nuevo ?? '').trim();
    if (!nombre) return;
    const creado = await anadirPerfil(nombre);
    setNuevo(null);
    if (creado) router.navigate('/perfil'); // para marcar sus intolerancias
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <SobreTeclado>
        <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text style={styles.etiqueta}>¿Quiénes vais?</Text>
          <View style={styles.chips}>
            {perfiles.map((p) => {
              const si = quienes.includes(p.id);
              return (
                <Pressable key={p.id} onPress={() => alternar(p)} style={[styles.persona, si && styles.personaActiva]}>
                  <Avatar aspecto={p} tamano={26} />
                  <Text style={[styles.chipTexto, si && { color: colors.accentDeep }]}>{p.nombre}{si ? ' ✓' : ''}</Text>
                </Pressable>
              );
            })}
            {perfiles.length < MAX_PERFILES && (
              <Pressable onPress={() => setNuevo('')} style={styles.persona}>
                <Text style={styles.chipTexto}>＋ Añadir persona</Text>
              </Pressable>
            )}
          </View>
          {nuevo !== null && (
            <View style={styles.filaNuevo}>
              <TextInput
                style={styles.input}
                value={nuevo}
                onChangeText={setNuevo}
                placeholder="Nombre"
                placeholderTextColor={colors.textMuted}
                maxLength={32}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={crear}
              />
              <SoftPressable style={styles.boton} onPress={crear} haptica>
                <Text style={styles.botonTexto}>Crear</Text>
              </SoftPressable>
            </View>
          )}

          <View style={styles.chips}>
            {IDIOMAS.map((i) => (
              <Pressable key={i.id} onPress={() => setIdioma(i.id)} style={[styles.chip, idioma === i.id && styles.chipActivo]}>
                <Text style={[styles.chipTexto, idioma === i.id && { color: '#fff' }]}>{i.nombre}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable onPress={() => setConReserva((v) => !v)} style={[styles.persona, conReserva && styles.personaActiva, { alignSelf: 'flex-start' }]}>
            <Text style={[styles.chipTexto, conReserva && { color: colors.accentDeep }]}>{conReserva ? '✓ ' : ''}Pedir reserva en el mismo mensaje</Text>
          </Pressable>
          {conReserva && (
            <View style={styles.tarjeta}>
              <View style={styles.filaReserva}>
                <Text style={styles.rotulo}>Personas</Text>
                <Pressable style={styles.paso} onPress={() => setComensales(Math.max(1, cuantos - 1))} accessibilityLabel="Menos personas">
                  <Text style={styles.pasoTexto}>−</Text>
                </Pressable>
                <Text style={styles.numero}>{cuantos}</Text>
                <Pressable style={styles.paso} onPress={() => setComensales(Math.min(30, cuantos + 1))} accessibilityLabel="Más personas">
                  <Text style={styles.pasoTexto}>＋</Text>
                </Pressable>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                {dias.map((d, i) => (
                  <Pressable key={i} onPress={() => setDia(i)} style={[styles.chip, styles.gris, dia === i && styles.chipActivo]}>
                    <Text style={[styles.chipTexto, dia === i && { color: '#fff' }]}>
                      {i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : `${'DLMXJVS'[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                {HORAS.map((h) => (
                  <Pressable key={h} onPress={() => setHora(h)} style={[styles.chip, styles.gris, hora === h && styles.chipActivo]}>
                    <Text style={[styles.chipTexto, hora === h && { color: '#fff' }]}>{h}</Text>
                  </Pressable>
                ))}
              </ScrollView>
              <TextInput
                style={[styles.input, { flex: 0, paddingVertical: 10 }]}
                value={nombreReserva}
                onChangeText={setANombre}
                placeholder="A nombre de…"
                placeholderTextColor={colors.textMuted}
                maxLength={40}
              />
            </View>
          )}

          {conAlgo.length === 0 && !conReserva ? (
            <View style={styles.tarjeta}>
              <Text style={styles.frase}>Marca primero las intolerancias para crear el mensaje.</Text>
              <SoftPressable style={styles.boton} onPress={() => router.navigate('/perfil')} haptica>
                <Text style={styles.botonTexto}>Ir a mi perfil</Text>
              </SoftPressable>
            </View>
          ) : (
            <>
              {sinNada.length > 0 && (
                <Text style={styles.aviso}>
                  {sinNada.map((p) => p.nombre).join(', ')}: sin intolerancias marcadas, no sale en el mensaje.
                </Text>
              )}
              <View style={styles.tarjeta}>
                <Text style={styles.frase}>{conReserva ? enviar : mesa}</Text>
              </View>
              <SoftPressable style={styles.boton} haptica onPress={conNombre(() => Share.share({ message: enviar }).catch(() => {}))}>
                <Text style={styles.botonTexto}>{conReserva ? 'Enviar petición de reserva' : 'Enviar al restaurante'}</Text>
              </SoftPressable>
              {conWhatsApp && (
                <SoftPressable
                  style={[styles.boton, { backgroundColor: '#3FA96B' }]}
                  haptica
                  onPress={conNombre(() => Linking.openURL(`https://wa.me/34${movil}?text=${encodeURIComponent(enviar)}`).catch(() => {}))}
                >
                  <Text style={styles.botonTexto}>Enviar por WhatsApp{sitio ? ` a ${sitio}` : ''}</Text>
                </SoftPressable>
              )}
              <Text style={styles.aviso}>
                {conReserva
                  ? 'La mesa no está reservada hasta que el restaurante te conteste que sí.'
                  : 'Arriba, el texto para enseñar en la mesa. Al enviarlo se añade un saludo.'}
              </Text>
            </>
          )}
          {telefono ? (
            <SoftPressable style={[styles.boton, { backgroundColor: colors.lavanda }]} haptica onPress={() => Linking.openURL(`tel:${telefono.replace(/[^+\d]/g, '')}`).catch(() => {})}>
              <Text style={styles.botonTexto}>Llamar al restaurante · {telefono}</Text>
            </SoftPressable>
          ) : sitio ? (
            <Text style={styles.aviso}>No tenemos el teléfono de este sitio.</Text>
          ) : null}
        </ScrollView>
      </SobreTeclado>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'transparent' },
  contenido: { paddingHorizontal: 14, paddingBottom: 24, gap: 10 },
  etiqueta: { fontSize: 13, fontFamily: fuente.semibold, color: colors.textDark, backgroundColor: colors.card, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  persona: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: radius.pill, paddingVertical: 5, paddingHorizontal: 10, backgroundColor: colors.card, borderWidth: 1.5, borderColor: 'transparent' },
  personaActiva: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  chip: { borderRadius: radius.pill, paddingVertical: 6, paddingHorizontal: 11, backgroundColor: colors.card },
  chipActivo: { backgroundColor: colors.accent },
  chipTexto: { fontSize: 12.5, fontWeight: '600', color: colors.textMuted },
  filaNuevo: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, borderWidth: 1, borderColor: colors.borderOnDark, borderRadius: radius.md, paddingHorizontal: 12, backgroundColor: colors.card, fontSize: 15, color: colors.textDark },
  tarjeta: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 16, gap: 10, ...sombraSuave },
  frase: { fontSize: 17, color: colors.textDark, lineHeight: 25 },
  aviso: { fontSize: 11.5, color: colors.textMuted, textAlign: 'center', backgroundColor: colors.card, borderRadius: radius.md, padding: 6 },
  gris: { backgroundColor: colors.bgAlt },
  filaReserva: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rotulo: { flex: 1, fontSize: 13.5, fontWeight: '600', color: colors.textDark },
  paso: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentSoft },
  pasoTexto: { fontSize: 18, color: colors.accentDeep, fontWeight: '700' },
  numero: { fontSize: 18, fontFamily: fuente.semibold, color: colors.textDark, minWidth: 24, textAlign: 'center' },
  boton: { backgroundColor: colors.accent, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  botonTexto: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
