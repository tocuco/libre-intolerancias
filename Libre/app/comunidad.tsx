import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Text } from '../src/components/Texto';
import Avatar from '../src/components/Avatar';
import Icono from '../src/components/Icono';
import SoftPressable from '../src/components/SoftPressable';
import SobreTeclado from '../src/components/SobreTeclado';
import { usePerfil } from '../src/lib/PerfilContext';
import { useMascota } from '../src/lib/MascotaContext';
import { obtenerRestaurante } from '../src/lib/comunidad';
import { todasLasResenas } from '../src/lib/resenasLocales';
import { textoOfensivo } from '../src/lib/moderacion';
import { borrarExperiencia, Experiencia, experiencias, guardarExperiencia, Resumen, resumenPuntos, TEMAS, VALE } from '../src/lib/puntos';
import { colors, fuente, radius, sombraSuave } from '../src/theme';

const RETO = 3;

const paraCompartir = (e: Experiencia) =>
  `${e.tema}: ${e.texto}${e.sitios.length ? `\n\nSitios que me han ido bien: ${e.sitios.join(', ')}.` : ''}\n\n(Desde Libre, la app para comer con intolerancias)`;

export default function ComunidadScreen() {
  const { perfil } = usePerfil();
  const { reaccionar } = useMascota();
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [lista, setLista] = useState<Experiencia[]>([]);
  const [buenos, setBuenos] = useState<string[]>([]);
  const [escribiendo, setEscribiendo] = useState(false);
  const [tema, setTema] = useState(TEMAS[0]);
  const [texto, setTexto] = useState('');
  const [sitios, setSitios] = useState<string[]>([]);
  const autor = perfil.nombre === 'Yo' ? 'Yo' : perfil.nombre;

  const cargar = useCallback(async () => {
    setResumen(await resumenPuntos());
    setLista(await experiencias());
    // Para recomendar: los sitios a los que has puesto 4 o 5 estrellas
    const mejores = (await todasLasResenas()).filter((v) => v.estrellas >= 4).slice(0, 8);
    const nombres = await Promise.all(mejores.map((v) => obtenerRestaurante(v.restaurante_id).then((r) => r?.nombre).catch(() => undefined)));
    setBuenos([...new Set(nombres.filter((n): n is string => !!n))]);
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  async function publicar() {
    if (texto.trim().length < 10) return Alert.alert('Cuenta un poco más', 'Escribe al menos una frase.');
    if (textoOfensivo(texto)) return Alert.alert('Revisa el texto', 'Hay palabras que no se pueden publicar.');
    await guardarExperiencia({
      id: `e${Date.now()}`,
      autor,
      avatar: perfil.avatar,
      tema,
      texto: texto.trim(),
      sitios,
      creado_en: new Date().toISOString(),
    });
    setTexto('');
    setSitios([]);
    setEscribiendo(false);
    reaccionar('perfil_guardado');
    cargar();
  }

  const compartir = (e: Experiencia) => Share.share({ message: paraCompartir(e) }).catch(() => {});

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <SobreTeclado>
        <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {resumen && (
            <View style={styles.tarjeta}>
              <View style={styles.fila}>
                <Avatar aspecto={perfil} tamano={56} estado="feliz" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.nivel}>{resumen.nivel}</Text>
                  <Text style={styles.nota}>
                    {resumen.siguiente ? `Faltan ${resumen.siguiente.faltan} puntos para ${resumen.siguiente.nombre}` : 'Nivel máximo'}
                  </Text>
                </View>
                <Text style={styles.puntos}>{resumen.puntos}</Text>
              </View>
              <View style={styles.barra}>
                <View style={[styles.barraLlena, { width: `${Math.round((resumen.siguiente?.avance ?? 1) * 100)}%` }]} />
              </View>
              <Text style={styles.nota}>
                Reseña {VALE.resena} · con comentario +{VALE.comentario} · experiencia {VALE.experiencia} · sitio nuevo {VALE.sitio}
              </Text>
            </View>
          )}

          <View style={styles.dos}>
            <View style={{ flex: 1 }}>
              <SoftPressable style={styles.boton} onPress={() => setEscribiendo((v) => !v)} haptica>
                <Text style={styles.botonTexto}>Contar mi experiencia</Text>
              </SoftPressable>
            </View>
            <View style={{ flex: 1 }}>
              <SoftPressable style={[styles.boton, { backgroundColor: colors.frambuesa }]} onPress={() => router.push('/opinar')} haptica>
                <Text style={styles.botonTexto}>Valorar un sitio</Text>
              </SoftPressable>
            </View>
          </View>

          {escribiendo && (
            <View style={styles.tarjeta}>
              <View style={styles.chips}>
                {TEMAS.map((t) => (
                  <Pressable key={t} onPress={() => setTema(t)} style={[styles.chip, tema === t && styles.chipActivo]}>
                    <Text style={[styles.chipTexto, tema === t && { color: '#fff' }]}>{t}</Text>
                  </Pressable>
                ))}
              </View>
              <TextInput
                style={styles.input}
                value={texto}
                onChangeText={setTexto}
                multiline
                maxLength={800}
                placeholder="Ej: Tengo SIBO y estos sitios me han ido genial porque…"
                placeholderTextColor={colors.textMuted}
              />
              {buenos.length > 0 && (
                <>
                  <Text style={styles.nota}>Recomienda sitios que has valorado bien:</Text>
                  <View style={styles.chips}>
                    {buenos.map((n) => {
                      const si = sitios.includes(n);
                      return (
                        <Pressable key={n} onPress={() => setSitios(si ? sitios.filter((x) => x !== n) : [...sitios, n])} style={[styles.chip, si && styles.chipActivo]}>
                          <Text style={[styles.chipTexto, si && { color: '#fff' }]}>{n}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              )}
              <SoftPressable style={styles.boton} onPress={publicar} haptica>
                <Text style={styles.botonTexto}>Guardar</Text>
              </SoftPressable>
              <Text style={styles.nota}>Es tu experiencia personal, no un consejo médico. No incluyas datos de otras personas.</Text>
            </View>
          )}

          {resumen && (
            <View style={styles.tarjeta}>
              <Text style={styles.titulo}>Reto de la semana</Text>
              <Text style={styles.nota}>
                {resumen.resenasSemana >= RETO ? '¡Conseguido! Gracias por ayudar a otros.' : `Valora ${RETO} sitios: llevas ${resumen.resenasSemana}.`}
              </Text>
              <View style={styles.barra}>
                <View style={[styles.barraLlena, { width: `${Math.min(100, (resumen.resenasSemana / RETO) * 100)}%` }]} />
              </View>
              <Text style={[styles.titulo, { marginTop: 8 }]}>Quién más ha ayudado esta semana</Text>
              {resumen.ranking.length === 0 && <Text style={styles.nota}>Aún nadie. La primera reseña te pone en cabeza.</Text>}
              {resumen.ranking.map((r, i) => (
                <View key={r.nombre} style={styles.puesto}>
                  <Text style={styles.titulo}>{['🥇', '🥈', '🥉'][i] ?? `${i + 1}.`}</Text>
                  <Text style={{ flex: 1, color: colors.textDark }}>{r.nombre}</Text>
                  <Text style={styles.titulo}>{r.puntos}</Text>
                </View>
              ))}
              <Text style={styles.nota}>Por ahora cuenta solo lo hecho en este móvil. El ranking entre todos los usuarios llegará al conectar el servidor.</Text>
            </View>
          )}

          {lista.map((e) => (
            <View key={e.id} style={styles.tarjeta}>
              <View style={styles.fila}>
                <Avatar aspecto={{ avatar: e.avatar }} tamano={40} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.titulo}>{e.autor}</Text>
                  <Text style={styles.nota}>{e.tema}</Text>
                </View>
                <Pressable onPress={() => compartir(e)} hitSlop={8} style={styles.chip}>
                  <Text style={styles.chipTexto}>Compartir</Text>
                </Pressable>
                <Pressable
                  hitSlop={8}
                  accessibilityLabel="Borrar"
                  onPress={() =>
                    Alert.alert('¿Borrar esta experiencia?', 'No se puede deshacer.', [
                      { text: 'Cancelar', style: 'cancel' },
                      { text: 'Borrar', style: 'destructive', onPress: () => borrarExperiencia(e.id).then(cargar) },
                    ])
                  }
                >
                  <Icono nombre="close" tamano={15} color={colors.textMuted} grosor={2.2} />
                </Pressable>
              </View>
              <Text style={{ color: colors.textDark, fontSize: 13.5 }}>{e.texto}</Text>
              {e.sitios.length > 0 && <Text style={styles.nota}>Me han ido bien: {e.sitios.join(', ')}</Text>}
            </View>
          ))}
        </ScrollView>
      </SobreTeclado>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'transparent' },
  contenido: { paddingHorizontal: 14, paddingBottom: 24, gap: 10 },
  tarjeta: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 12, gap: 8, ...sombraSuave },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nivel: { fontSize: 17, fontFamily: fuente.titulo, color: colors.textDark },
  puntos: { fontSize: 26, fontFamily: fuente.extrabold, color: colors.accentDeep },
  titulo: { fontSize: 14, fontFamily: fuente.semibold, color: colors.textDark },
  nota: { fontSize: 11.5, color: colors.textMuted },
  barra: { height: 7, borderRadius: 4, backgroundColor: colors.bgAlt, overflow: 'hidden' },
  barraLlena: { height: 7, borderRadius: 4, backgroundColor: colors.accent },
  dos: { flexDirection: 'row', gap: 8 },
  boton: { backgroundColor: colors.accent, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center' },
  botonTexto: { color: '#fff', fontSize: 13, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { borderRadius: radius.pill, paddingVertical: 6, paddingHorizontal: 11, backgroundColor: colors.bgAlt },
  chipActivo: { backgroundColor: colors.accent },
  chipTexto: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  input: { minHeight: 90, textAlignVertical: 'top', borderWidth: 1, borderColor: colors.borderOnDark, borderRadius: radius.md, padding: 10, fontSize: 14, color: colors.textDark },
  puesto: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
