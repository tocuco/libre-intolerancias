import { useCallback, useEffect, useRef, useState } from 'react';
import { View, StyleSheet, ScrollView, Pressable, TextInput, Modal, Alert, ActivityIndicator, Linking } from 'react-native';
import { Text } from '../../src/components/Texto';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { INTOLERANCIAS, IntoleranciaId } from '../../src/data/intolerancias';
import { usePerfil } from '../../src/lib/PerfilContext';
import {
  GoogleInfo,
  Respuesta,
  Respuestas,
  RestauranteResumen,
  Valoracion,
  asegurarSesion,
  cargarValoraciones,
  guardarApodo,
  miValoracion,
  obtenerApodo,
  obtenerGoogle,
  obtenerRestaurante,
  reportar,
  textoUltimaOpinion,
  valorar,
} from '../../src/lib/comunidad';
import Icono from '../../src/components/Icono';
import SoftPressable from '../../src/components/SoftPressable';
import Opiniones from '../../src/components/Opiniones';
import IconoAlimento from '../../src/components/IconoAlimento';
import { esLocal } from '../../src/lib/datosLocales';
import { colors, radius, sombra, fuente } from '../../src/theme';

const NOMBRE_INTOL: Record<string, { nombre: string }> = Object.fromEntries(
  INTOLERANCIAS.map((i) => [i.id, { nombre: i.nombre }])
);

const OFRECE = [
  { id: 'gluten', nombre: 'Opciones sin gluten' },
  { id: 'lactosa', nombre: 'Opciones sin lactosa' },
  { id: 'vegano', nombre: 'Opciones veganas' },
  { id: 'vegetariano', nombre: 'Opciones vegetarianas' },
] as const;
const PRECIO: Record<string, string> = {
  PRICE_LEVEL_FREE: 'Gratis',
  PRICE_LEVEL_INEXPENSIVE: '€',
  PRICE_LEVEL_MODERATE: '€€',
  PRICE_LEVEL_EXPENSIVE: '€€€',
  PRICE_LEVEL_VERY_EXPENSIVE: '€€€€',
};
const colorApto = (e: string) =>
  e === 'apto'
    ? { bg: colors.aptoBg, fg: colors.apto }
    : e === 'no'
      ? { bg: colors.noAptoBg, fg: colors.noApto }
      : { bg: colors.precaucionBg, fg: colors.precaucion };

const PREGUNTAS: { clave: keyof Respuestas; columna: 'opciones_sin_gluten' | 'opciones_sin_lactosa' | 'contaminacion_cruzada' | 'me_sento_bien'; texto: string; resumen: string }[] = [
  { clave: 'opcionesSinGluten', columna: 'opciones_sin_gluten', texto: '¿Tienen opciones sin gluten?', resumen: 'Opciones sin gluten' },
  { clave: 'opcionesSinLactosa', columna: 'opciones_sin_lactosa', texto: '¿Tienen opciones sin lactosa?', resumen: 'Opciones sin lactosa' },
  { clave: 'contaminacionCruzada', columna: 'contaminacion_cruzada', texto: '¿Cuidan la contaminación cruzada?', resumen: 'Cuidan la contaminación cruzada' },
  { clave: 'meSentoBien', columna: 'me_sento_bien', texto: '¿Te sentó bien?', resumen: 'Les sentó bien' },
];

const OPCIONES: { valor: Respuesta; texto: string }[] = [
  { valor: 'si', texto: 'Sí' },
  { valor: 'no', texto: 'No' },
  { valor: 'nose', texto: 'No lo sé' },
];

const FRASE_ESTRELLAS = ['Toca una estrella', 'Mal', 'Regular', 'Bien', 'Muy bien', 'Genial'];

/** Fila de estrellas, opcionalmente pulsables. */
function Estrellas({ valor, onChange, tam = 16 }: { valor: number; onChange?: (n: number) => void; tam?: number }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const estrella = (
          <Text style={{ fontSize: tam, color: n <= Math.round(valor) ? '#F5B301' : colors.border }}>★</Text>
        );
        return onChange ? (
          <Pressable
            key={n}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              onChange(n);
            }}
            hitSlop={8}
            style={{ paddingHorizontal: 5, paddingVertical: 2 }}
          >
            {estrella}
          </Pressable>
        ) : (
          <View key={n} style={{ paddingHorizontal: 1 }}>
            {estrella}
          </View>
        );
      })}
    </View>
  );
}

export default function RestauranteScreen() {
  const { id, resena } = useLocalSearchParams<{ id: string; resena?: string }>();
  const resenaAbierta = useRef(false);
  const { perfil } = usePerfil();

  const [restaurante, setRestaurante] = useState<RestauranteResumen | null>(null);
  const [valoraciones, setValoraciones] = useState<Valoracion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [google, setGoogle] = useState<GoogleInfo | null>(null);

  const [modal, setModal] = useState(false);
  const [estrellas, setEstrellas] = useState(0);
  const [intolOk, setIntolOk] = useState<IntoleranciaId[]>([]);
  const [comentario, setComentario] = useState('');
  const [respuestas, setRespuestas] = useState<Partial<Respuestas>>({});
  const [apodo, setApodo] = useState('');
  const [apodoGuardado, setApodoGuardado] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const cargar = useCallback(async () => {
    if (!id) return;
    setCargando(true);
    setError(null);
    try {
      const [r, vs] = await Promise.all([obtenerRestaurante(id), cargarValoraciones(id)]);
      setRestaurante(r);
      setValoraciones(vs);
    } catch {
      setError('No hemos podido cargar este restaurante. Revisa tu conexión e inténtalo de nuevo.');
    } finally {
      setCargando(false);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargar();
  }, [cargar]);

  // Valoración de Google en vivo (no bloquea la carga principal; se añade cuando llega).
  useEffect(() => {
    if (!id) return;
    const ctrl = new AbortController();
    obtenerGoogle(id, ctrl.signal)
      .then((g) => setGoogle(g))
      .catch(() => {});
    return () => ctrl.abort();
  }, [id]);

  /** Mientras el sitio venga de los datos de la app (sin servidor) no se puede escribir sobre él. */
  function sinServidor() {
    if (!esLocal(id!)) return false;
    Alert.alert('Todavía no disponible', 'Las reseñas y los avisos funcionarán cuando conectemos el servidor.');
    return true;
  }

  async function abrirValorar() {
    try {
      const usuarioId = await asegurarSesion();
      const [previa, apo] = await Promise.all([miValoracion(id!), obtenerApodo(usuarioId)]);
      setApodoGuardado(apo);
      setApodo(apo ?? `Comensal${100 + Math.floor(Math.random() * 900)}`);
      setEstrellas(previa?.estrellas ?? 0);
      setComentario(previa?.comentario ?? '');
      setIntolOk(previa?.intolerancias_ok ?? []);
      setRespuestas({
        opcionesSinGluten: previa?.opciones_sin_gluten ?? 'nose',
        opcionesSinLactosa: previa?.opciones_sin_lactosa ?? 'nose',
        contaminacionCruzada: previa?.contaminacion_cruzada ?? 'nose',
        meSentoBien: previa?.me_sento_bien ?? 'nose',
      });
      setModal(true);
    } catch {
      Alert.alert('Ups', 'No se pudo preparar la valoración. Inténtalo en un momento.');
    }
  }

  // Si se llega desde "Escribir reseña" en el mapa, se abre el formulario directamente
  useEffect(() => {
    if (resena !== '1' || !restaurante || resenaAbierta.current) return;
    resenaAbierta.current = true;
    abrirValorar();
  });

  async function enviarValoracion() {
    const opcionesSinGluten = respuestas.opcionesSinGluten ?? 'nose';
    const opcionesSinLactosa = respuestas.opcionesSinLactosa ?? 'nose';
    const contaminacionCruzada = respuestas.contaminacionCruzada ?? 'nose';
    const meSentoBien = respuestas.meSentoBien ?? 'nose';
    if (estrellas < 1) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      Alert.alert('Falta la puntuación', 'Toca una estrella de 1 a 5.');
      return;
    }
    if (!apodoGuardado && apodo.trim().length < 2) {
      Alert.alert('Elige un apodo', 'Escribe un apodo (2-24 caracteres) que se mostrará junto a tu valoración.');
      return;
    }
    setEnviando(true);
    try {
      // Sin servidor, el apodo se queda guardado en el móvil
      if (!apodoGuardado) await guardarApodo(apodo).catch((e) => { if (!esLocal(id!)) throw e; });
      // Gluten y lactosa solo se marcan como cubiertos si hay opciones y además sentó bien
      const cubre: IntoleranciaId[] = intolOk.filter((i) => i !== 'gluten' && i !== 'lactosa');
      if (meSentoBien === 'si' && opcionesSinGluten === 'si') cubre.push('gluten');
      if (meSentoBien === 'si' && opcionesSinLactosa === 'si') cubre.push('lactosa');
      await valorar(id!, estrellas, cubre, { opcionesSinGluten, opcionesSinLactosa, contaminacionCruzada, meSentoBien }, comentario);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setModal(false);
      await cargar();
    } catch {
      Alert.alert('Ups', 'No se pudo enviar tu valoración. Inténtalo en un momento.');
    } finally {
      setEnviando(false);
    }
  }

  async function avisar(motivo: string) {
    if (sinServidor()) return;
    try {
      const { oculto } = await reportar('restaurante', id!, motivo);
      Alert.alert(
        'Gracias',
        oculto ? 'Con tu aviso, este sitio deja de mostrarse en el mapa.' : 'Hemos anotado tu aviso.'
      );
    } catch {
      Alert.alert('Ups', 'No se pudo enviar el aviso. Inténtalo en un momento.');
    }
  }

  function avisarCambio() {
    Alert.alert('¿Qué ha pasado?', 'Cuando avisan varias personas, el sitio se oculta del mapa.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Ha cambiado', onPress: () => avisar('cambiado') },
      { text: 'Ha cerrado', onPress: () => avisar('cerrado') },
    ]);
  }

  function toggleIntol(x: IntoleranciaId) {
    setIntolOk((a) => (a.includes(x) ? a.filter((i) => i !== x) : [...a, x]));
  }

  function confirmarReporte() {
    Alert.alert('Reportar restaurante', '¿Quieres avisar de que este sitio tiene datos incorrectos o inapropiados?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Reportar', style: 'destructive', onPress: () => avisar('Reportado desde la ficha') },
    ]);
  }

  if (cargando) {
    return (
      <SafeAreaView style={styles.safe}>
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.accent} />
      </SafeAreaView>
    );
  }

  if (!restaurante) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.vacio}>{error ?? 'No se ha encontrado este restaurante.'}</Text>
      </SafeAreaView>
    );
  }

  // ¿Cubre las intolerancias del perfil activo? (según lo que marca la gente)
  const cubiertas = new Set(valoraciones.flatMap((v) => v.intolerancias_ok));
  const delPerfil = perfil.intolerancias;
  const cubiertasPerfil = delPerfil.filter((i) => cubiertas.has(i));

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.contenido}>
        <Text style={styles.nombre}>{restaurante.nombre}</Text>
        <Text style={styles.meta}>
          {[restaurante.tipo_cocina, restaurante.ciudad, restaurante.direccion].filter(Boolean).join(' · ')}
        </Text>

        <View style={styles.filaMedia}>
          <Estrellas valor={restaurante.media_estrellas} tam={20} />
          <Text style={styles.mediaTexto}>
            {restaurante.num_valoraciones > 0
              ? `${restaurante.media_estrellas.toFixed(1)} · ${restaurante.num_valoraciones} valoración${
                  restaurante.num_valoraciones === 1 ? '' : 'es'
                }`
              : 'Sin reseñas todavía'}
          </Text>
        </View>
        {textoUltimaOpinion(restaurante.ultima_opinion) ? (
          <Text style={styles.meta}>{textoUltimaOpinion(restaurante.ultima_opinion)}</Text>
        ) : null}

        {delPerfil.length > 0 && (
          <View style={[styles.perfilBox, cubiertasPerfil.length > 0 ? styles.perfilOk : styles.perfilNeutro]}>
            <Text style={styles.perfilTexto}>
              {cubiertasPerfil.length > 0
                ? `La gente marca que aquí van bien: ${cubiertasPerfil
                    .map((i) => NOMBRE_INTOL[i]?.nombre ?? i)
                    .join(', ')}`
                : 'Todavía nadie ha marcado que este sitio cubra tus intolerancias.'}
            </Text>
          </View>
        )}

        <View style={styles.analisisBox}>
          <Text style={styles.analisisTit}>Qué ofrece</Text>
          {OFRECE.map((o) => {
            const estado = restaurante.analisis?.flags?.[o.id];
            const marcan = valoraciones.filter((v) => v.intolerancias_ok.includes(o.id as IntoleranciaId)).length;
            const c = estado ? colorApto(estado) : { bg: colors.sinDatosBg, fg: colors.textMuted };
            return (
              <View key={o.id} style={styles.ofreceFila}>
                <IconoAlimento id={o.id} tamano={26} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.resumenTexto}>{o.nombre}</Text>
                  {marcan > 0 && <Text style={styles.ofreceGente}>Confirmado por {marcan} en sus reseñas</Text>}
                </View>
                <View style={[styles.aChip, { backgroundColor: c.bg }]}>
                  <Text style={[styles.aChipTxt, { color: c.fg }]}>
                    {estado === 'apto' ? 'Sí' : estado === 'dudoso' ? 'Algo' : estado === 'no' ? 'No' : 'Sin datos'}
                  </Text>
                </View>
              </View>
            );
          })}
          <Text style={styles.analisisNota}>
            Según su web u OpenStreetMap, sin verificar por Libre. Confírmalo siempre en el local, sobre todo
            si eres celíaco o tienes alergia.
          </Text>
        </View>

        <Opiniones valoraciones={valoraciones} intoleranciasPerfil={perfil.intolerancias} onEscribir={abrirValorar} />

        {valoraciones.length > 0 && (
          <SoftPressable haptica style={styles.botonValorar} onPress={abrirValorar}>
            <Text style={styles.botonValorarTexto}>¿Has comido aquí? Cuéntalo</Text>
          </SoftPressable>
        )}

        {restaurante.horario ? (
          <View style={styles.analisisBox}>
            <Text style={styles.analisisTit}>Horario</Text>
            <Text style={styles.resumenTexto}>{restaurante.horario}</Text>
          </View>
        ) : null}

        {(restaurante.telefono || restaurante.sitio_web) && (
          <View style={styles.filaAcciones}>
            {restaurante.telefono ? (
              <Pressable style={styles.accion} onPress={() => Linking.openURL(`tel:${restaurante.telefono}`)}>
                <Icono nombre="phone" tamano={18} color={colors.accent} />
                <Text style={styles.accionTexto}>Llamar</Text>
              </Pressable>
            ) : null}
            {restaurante.sitio_web ? (
              <Pressable style={styles.accion} onPress={() => Linking.openURL(restaurante.sitio_web!)}>
                <Icono nombre="globe" tamano={18} color={colors.accent} />
                <Text style={styles.accionTexto}>Web</Text>
              </Pressable>
            ) : null}
          </View>
        )}

        {google?.disponible && (
          <View style={styles.googleBox}>
            <Text style={styles.analisisTit}>Valoración en Google</Text>
            {typeof google.rating === 'number' && (
              <View style={styles.filaMedia}>
                <Estrellas valor={google.rating} tam={18} />
                <Text style={styles.mediaTexto}>
                  {google.rating.toFixed(1)}
                  {google.total ? ` · ${google.total} reseña${google.total === 1 ? '' : 's'}` : ''}
                  {PRECIO[google.precio ?? ''] ? ` · ${PRECIO[google.precio!]}` : ''}
                </Text>
              </View>
            )}
            {google.resumen ? <Text style={styles.googleResumen}>{google.resumen}</Text> : null}
            {(google.resenas ?? []).slice(0, 3).map((rs, i) => (
              <View key={i} style={styles.resena}>
                <View style={styles.valCabecera}>
                  <Text style={styles.valApodo}>{rs.autor ?? 'Google'}</Text>
                  {typeof rs.nota === 'number' ? <Estrellas valor={rs.nota} /> : null}
                </View>
                {rs.texto ? <Text style={styles.resenaTxt} numberOfLines={5}>{rs.texto}</Text> : null}
                {rs.cuando ? <Text style={styles.resenaCuando}>{rs.cuando}</Text> : null}
              </View>
            ))}
            {google.maps_uri ? (
              <Pressable style={styles.googleBoton} onPress={() => Linking.openURL(google.maps_uri!)}>
                <Text style={styles.googleBotonTxt}>Ver carta, fotos y más reseñas en Google Maps</Text>
              </Pressable>
            ) : null}
            <Text style={styles.analisisNota}>
              Datos en vivo de Google. La carta y las fotos se abren en Google Maps.
            </Text>
          </View>
        )}

        <Pressable style={styles.botonCambio} onPress={avisarCambio}>
          <Text style={styles.botonCambioTexto}>Ha cerrado / ha cambiado</Text>
        </Pressable>
        <Text style={styles.avisoLegal}>
          La información es orientativa. Pregunta siempre en el restaurante antes de pedir.
        </Text>

        <Pressable style={styles.reportar} onPress={confirmarReporte}>
          <Text style={styles.reportarTexto}>Reportar este restaurante</Text>
        </Pressable>
      </ScrollView>

      <Modal visible={modal} animationType="slide" transparent onRequestClose={() => setModal(false)}>
        <View style={styles.modalFondo}>
          <View style={styles.modalCaja}>
            <Text style={styles.modalTitulo}>¿Qué tal en {restaurante.nombre}?</Text>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View style={styles.estrellasGrandes}>
                <Estrellas valor={estrellas} onChange={setEstrellas} tam={44} />
                <Text style={[styles.fraseEstrellas, estrellas > 0 && { color: colors.accentDeep }]}>{FRASE_ESTRELLAS[estrellas]}</Text>
              </View>

              <Text style={styles.modalEtiqueta}>Cuéntalo en una frase (opcional)</Text>
              <TextInput
                style={[styles.input, styles.comentario]}
                placeholder="¿Qué pediste? ¿Entendieron tu intolerancia?"
                placeholderTextColor={colors.textMuted}
                value={comentario}
                onChangeText={setComentario}
                multiline
                maxLength={500}
              />

              <Text style={styles.modalEtiqueta}>Detalles rápidos (opcional)</Text>
              {PREGUNTAS.map((p) => (
                <View key={p.clave} style={styles.preguntaFila}>
                  <Text style={styles.preguntaTexto}>{p.texto}</Text>
                  <View style={styles.chips}>
                    {OPCIONES.map((o) => {
                      const activo = respuestas[p.clave] === o.valor;
                      return (
                        <Pressable
                          key={o.valor}
                          onPress={() => {
                            Haptics.selectionAsync().catch(() => {});
                            setRespuestas((r) => ({ ...r, [p.clave]: o.valor }));
                          }}
                          style={[styles.chip, activo && styles.chipActivo]}
                        >
                          <Text style={[styles.chipTexto, activo && { color: '#fff' }]}>{o.texto}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))}

              <Text style={styles.modalEtiqueta}>¿Cubre bien otras intolerancias? (opcional)</Text>
              <View style={styles.chips}>
                {INTOLERANCIAS.filter((it) => it.id !== 'gluten' && it.id !== 'lactosa').map((it) => {
                  const activo = intolOk.includes(it.id);
                  return (
                    <Pressable
                      key={it.id}
                      onPress={() => toggleIntol(it.id)}
                      style={[styles.chip, styles.chipConIcono, activo && styles.chipActivo]}
                    >
                      <IconoAlimento id={it.id} tamano={18} />
                      <Text style={[styles.chipTexto, activo && { color: '#fff' }]}>{it.nombre}</Text>
                    </Pressable>
                  );
                })}
              </View>

              {!apodoGuardado && (
                <>
                  <Text style={styles.modalEtiqueta}>Tu apodo (puedes cambiarlo)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ej: Ana_SinGluten"
                    placeholderTextColor={colors.textMuted}
                    value={apodo}
                    onChangeText={setApodo}
                    maxLength={24}
                  />
                </>
              )}
              <Text style={styles.analisisNota}>Tu opinión es pública. Sé respetuoso y no incluyas datos personales.</Text>
            </ScrollView>

            <View style={styles.modalBotones}>
              <SoftPressable style={styles.modalCancelar} onPress={() => setModal(false)} disabled={enviando}>
                <Text style={styles.modalCancelarTexto}>Cancelar</Text>
              </SoftPressable>
              <SoftPressable
                style={[styles.modalEnviar, estrellas < 1 && { opacity: 0.5 }]}
                onPress={enviarValoracion}
                disabled={enviando}
                haptica
              >
                <Text style={styles.modalEnviarTexto}>{enviando ? 'Enviando…' : 'Publicar opinión'}</Text>
              </SoftPressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  contenido: { padding: 20, paddingBottom: 60 },
  vacio: { textAlign: 'center', color: colors.textMutedOnDark, marginTop: 40 },
  nombre: { fontSize: 22, fontFamily: fuente.titulo, color: colors.textOnDark },
  meta: { fontSize: 13, color: colors.textMutedOnDark, marginTop: 4 },
  filaMedia: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  mediaTexto: { fontSize: 13, color: colors.textMutedOnDark },
  perfilBox: { marginTop: 12, borderRadius: radius.md, padding: 12, borderWidth: 1 },
  perfilOk: { backgroundColor: '#E4F6E9', borderColor: '#A6E0BC' },
  perfilNeutro: { backgroundColor: colors.bgAlt, borderColor: colors.border },
  perfilTexto: { fontSize: 13, color: colors.textDark, lineHeight: 19 },
  analisisBox: { marginTop: 14, backgroundColor: colors.card, ...sombra, borderRadius: radius.lg, padding: 14 },
  analisisTit: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', color: colors.textMuted, marginBottom: 8 },
  analisisChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  aChip: { borderRadius: radius.pill, paddingVertical: 5, paddingHorizontal: 11 },
  aChipTxt: { fontSize: 12, fontWeight: '700' },
  analisisNota: { fontSize: 11, color: colors.textMuted, marginTop: 8, lineHeight: 16 },
  googleBox: { marginTop: 14, backgroundColor: colors.card, ...sombra, borderRadius: radius.lg, padding: 14 },
  googleResumen: { fontSize: 13, color: colors.textDark, marginTop: 8, lineHeight: 19 },
  resena: { marginTop: 10, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 },
  resenaTxt: { fontSize: 13, color: colors.textDark, marginTop: 5, lineHeight: 19 },
  resenaCuando: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  googleBoton: { marginTop: 12, backgroundColor: colors.bgAlt, borderRadius: radius.md, paddingVertical: 11, alignItems: 'center' },
  googleBotonTxt: { color: colors.textOnDark, fontWeight: '700', fontSize: 13 },
  filaAcciones: { flexDirection: 'row', gap: 10, marginTop: 14 },
  accion: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.bgAlt, borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 16 },
  accionTexto: { color: colors.textOnDark, fontWeight: '600', fontSize: 13 },
  botonValorar: {
    marginTop: 16,
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: 13,
    alignItems: 'center',
  },
  botonValorarTexto: { color: '#fff', fontWeight: '700', fontSize: 15 },
  seccion: { fontSize: 16, fontWeight: '700', color: colors.textOnDark, marginTop: 24, marginBottom: 10 },
  valoracion: {
    backgroundColor: colors.card,
    ...sombra,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 10,
  },
  valCabecera: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  valApodo: { fontSize: 14, fontWeight: '700', color: colors.textDark },
  valIntol: { fontSize: 12, color: colors.textMuted, marginTop: 6 },
  ofreceFila: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  ofreceGente: { fontSize: 11, color: colors.textMuted },
  resumenFila: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingVertical: 4 },
  resumenTexto: { flex: 1, fontSize: 13, color: colors.textDark },
  resumenCifra: { fontSize: 13, fontWeight: '700', color: colors.textDark },
  botonCambio: { marginTop: 10, paddingVertical: 12, alignItems: 'center', borderRadius: radius.md, backgroundColor: colors.bgAlt },
  botonCambioTexto: { color: colors.textOnDark, fontWeight: '700', fontSize: 13 },
  avisoLegal: { marginTop: 10, fontSize: 11, color: colors.textMuted, textAlign: 'center' },
  reportar: { marginTop: 20, paddingVertical: 10, alignItems: 'center' },
  reportarTexto: { color: colors.textMutedOnDark, fontSize: 12, textDecorationLine: 'underline' },
  // Modal
  modalFondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCaja: {
    backgroundColor: colors.bg,
    paddingBottom: 28,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: 20,
    maxHeight: '85%',
  },
  modalTitulo: { fontSize: 18, fontFamily: fuente.titulo, color: colors.textOnDark, marginBottom: 10 },
  modalEtiqueta: { fontSize: 14, fontWeight: '700', color: colors.textOnDark, marginTop: 18, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderOnDark,
  },
  chipConIcono: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chipActivo: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipTexto: { color: colors.textMutedOnDark, fontSize: 13, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: colors.borderOnDark,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.card,
    fontSize: 15,
    color: colors.textDark,
  },
  comentario: { minHeight: 96, textAlignVertical: 'top' },
  modalBotones: { flexDirection: 'row', gap: 12, marginTop: 14 },
  estrellasGrandes: { alignItems: 'center', marginTop: 6, paddingVertical: 14, backgroundColor: colors.accentSoft, borderRadius: radius.lg },
  fraseEstrellas: { marginTop: 4, fontSize: 15, fontFamily: fuente.titulo, color: colors.textMuted },
  preguntaFila: { marginBottom: 10 },
  preguntaTexto: { fontSize: 13, color: colors.textDark, marginBottom: 6 },
  modalCancelar: { flex: 1, paddingVertical: 13, alignItems: 'center', borderRadius: radius.md, backgroundColor: colors.bgAlt },
  modalCancelarTexto: { color: colors.textOnDark, fontWeight: '700' },
  modalEnviar: { flex: 2, paddingVertical: 13, alignItems: 'center', borderRadius: radius.md, backgroundColor: colors.accent },
  modalEnviarTexto: { color: '#fff', fontWeight: '700' },
});
