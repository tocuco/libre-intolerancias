import { useEffect, useState } from 'react';
import { View, StyleSheet, Pressable, Alert } from 'react-native';
import { Text } from './Texto';
import Icono from './Icono';
import SoftPressable from './SoftPressable';
import { nombreIntolerancia, IntoleranciaId } from '../data/intolerancias';
import { Valoracion, marcarUtil, reportar } from '../lib/comunidad';
import { colors, radius, sombra, fuente } from '../theme';
import { bloquear, cargarBloqueados } from '../lib/moderacion';

const ORO = '#E8A317';

import Estrellas from './Estrellas';

function hace(iso: string) {
  const dias = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
  if (dias === 0) return 'hoy';
  if (dias === 1) return 'ayer';
  if (dias < 31) return `hace ${dias} días`;
  const meses = Math.floor(dias / 30);
  if (meses < 12) return `hace ${meses} ${meses === 1 ? 'mes' : 'meses'}`;
  return 'hace más de un año';
}

const RESPUESTAS = [
  { columna: 'me_sento_bien', si: 'Me sentó bien', no: 'Me sentó mal', resumen: 'dicen que les sentó bien' },
  { columna: 'contaminacion_cruzada', si: 'Cuidan la contaminación cruzada', no: 'No cuidan la contaminación cruzada', resumen: 'ven que cuidan la contaminación cruzada' },
  { columna: 'opciones_sin_gluten', si: 'Hay sin gluten', no: 'No hay sin gluten', resumen: 'encontraron opciones sin gluten' },
  { columna: 'opciones_sin_lactosa', si: 'Hay sin lactosa', no: 'No hay sin lactosa', resumen: 'encontraron opciones sin lactosa' },
] as const;

/** Las opiniones de la comunidad sobre un sitio: resumen arriba y cada experiencia debajo. */
export default function Opiniones({
  valoraciones: todas,
  intoleranciasPerfil,
  onEscribir,
}: {
  valoraciones: Valoracion[];
  intoleranciasPerfil: IntoleranciaId[];
  onEscribir: () => void;
}) {
  const [soloMias, setSoloMias] = useState(false);
  const [servidas, setServidas] = useState<string[]>([]);

  const [bloqueados, setBloqueados] = useState<string[]>([]);
  useEffect(() => {
    cargarBloqueados().then(setBloqueados);
  }, []);
  const valoraciones = todas.filter((v) => !bloqueados.includes(v.usuario_id));

  const total = valoraciones.length;
  const media = total ? valoraciones.reduce((s, v) => s + v.estrellas, 0) / total : 0;
  const paraMi = valoraciones.filter((v) => v.intolerancias_ok.some((i) => intoleranciasPerfil.includes(i)));
  const lista = soloMias ? paraMi : valoraciones;

  async function util(v: Valoracion) {
    try {
      await marcarUtil(v.id);
      setServidas((s) => [...s, v.id]);
    } catch {
      Alert.alert('Ups', 'No se ha podido enviar. Inténtalo en un momento.');
    }
  }

  function denunciar(v: Valoracion) {
    Alert.alert('Denunciar opinión', '¿Es falsa, ofensiva o contiene datos personales?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Denunciar',
        style: 'destructive',
        onPress: () =>
          reportar('valoracion', v.id, 'Opinión denunciada')
            .then(() => Alert.alert('Gracias', 'La revisaremos.'))
            .catch(() => Alert.alert('Ups', 'No se ha podido enviar. Inténtalo en un momento.')),
      },
    ]);
  }

  function confirmarBloqueo(v: Valoracion) {
    Alert.alert('Bloquear a esta persona', 'Dejarás de ver sus opiniones en este móvil.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Bloquear', style: 'destructive', onPress: () => bloquear(v.usuario_id).then(setBloqueados) },
    ]);
  }

  return (
    <View style={{ marginTop: 22 }}>
      <Text style={styles.titulo}>Lo que cuenta la comunidad</Text>

      {total === 0 ? (
        <View style={styles.vacio}>
          <Icono nombre="heart" tamano={34} color={colors.accent} />
          <Text style={styles.vacioTitulo}>Sé la primera persona en contarlo</Text>
          <Text style={styles.vacioTexto}>
            Tu experiencia puede ahorrarle un mal rato a alguien con tu misma intolerancia.
          </Text>
          <SoftPressable style={styles.boton} onPress={onEscribir} haptica>
            <Text style={styles.botonTexto}>Compartir mi experiencia</Text>
          </SoftPressable>
        </View>
      ) : (
        <>
          <View style={styles.resumen}>
            <View style={styles.resumenArriba}>
              <View style={{ alignItems: 'center' }}>
                <Text style={styles.media}>{media.toFixed(1).replace('.', ',')}</Text>
                <Estrellas valor={media} tam={22} />
                <Text style={styles.suave}>
                  {total} {total === 1 ? 'opinión' : 'opiniones'}
                </Text>
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                {[5, 4, 3, 2, 1].map((n) => (
                  <View key={n} style={styles.barraFila}>
                    <Text style={styles.suave}>{n}</Text>
                    <View style={styles.barra}>
                      <View
                        style={[styles.barraLlena, { width: `${(valoraciones.filter((v) => v.estrellas === n).length / total) * 100}%` }]}
                      />
                    </View>
                  </View>
                ))}
              </View>
            </View>
            {RESPUESTAS.map((p) => {
              const contestadas = valoraciones.filter((v) => v[p.columna] === 'si' || v[p.columna] === 'no');
              if (contestadas.length === 0) return null;
              const si = contestadas.filter((v) => v[p.columna] === 'si').length;
              return (
                <Text key={p.columna} style={styles.dato}>
                  <Text style={styles.datoCifra}>
                    {si} de {contestadas.length}
                  </Text>{' '}
                  {p.resumen}
                </Text>
              );
            })}
          </View>

          {intoleranciasPerfil.length > 0 && (
            <View style={styles.filtros}>
              {[
                { activo: !soloMias, texto: `Todas (${total})`, valor: false },
                { activo: soloMias, texto: `Útiles para mí (${paraMi.length})`, valor: true },
              ].map((f) => (
                <Pressable key={f.texto} style={[styles.filtro, f.activo && styles.filtroActivo]} onPress={() => setSoloMias(f.valor)}>
                  <Text style={[styles.filtroTexto, f.activo && { color: '#fff' }]}>{f.texto}</Text>
                </Pressable>
              ))}
            </View>
          )}

          {lista.length === 0 && <Text style={styles.suave}>Todavía nadie ha hablado de tus intolerancias aquí.</Text>}

          {lista.map((v) => {
            const apodo = v.apodo ?? 'Anónimo';
            const servida = servidas.includes(v.id);
            return (
              <View key={v.id} style={styles.opinion}>
                <View style={styles.cabecera}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarLetra}>{apodo.charAt(0).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.apodo}>{apodo}</Text>
                    <Text style={styles.suave}>{hace(v.actualizado_en)}</Text>
                  </View>
                  <Estrellas valor={v.estrellas} tam={18} />
                </View>

                {v.comentario ? <Text style={styles.comentario}>{v.comentario}</Text> : null}

                <View style={styles.etiquetas}>
                  {RESPUESTAS.map((p) => {
                    const r = v[p.columna];
                    if (r !== 'si' && r !== 'no') return null;
                    return (
                      <View key={p.columna} style={[styles.etiqueta, { backgroundColor: r === 'si' ? colors.aptoBg : colors.noAptoBg }]}>
                        <Text style={[styles.etiquetaTexto, { color: r === 'si' ? colors.apto : colors.noApto }]}>
                          {r === 'si' ? p.si : p.no}
                        </Text>
                      </View>
                    );
                  })}
                </View>
                {v.intolerancias_ok.length > 0 && (
                  <Text style={styles.suave}>Va bien para: {v.intolerancias_ok.map(nombreIntolerancia).join(', ')}</Text>
                )}

                {v.local ? (
                  <Text style={styles.aviso}>Guardada solo en tu móvil. Los demás la verán cuando conectemos el servidor.</Text>
                ) : (
                  <View style={styles.acciones}>
                    <Pressable style={styles.util} disabled={servida} onPress={() => util(v)}>
                      <Icono nombre="heart" tamano={17} color={colors.accent} />
                      <Text style={styles.utilTexto}>
                        {servida ? 'Gracias' : 'Me ha servido'}
                        {(v.utiles ?? 0) + (servida ? 1 : 0) > 0 ? ` · ${(v.utiles ?? 0) + (servida ? 1 : 0)}` : ''}
                      </Text>
                    </Pressable>
                    <Text style={styles.denunciar} onPress={() => denunciar(v)}>
                      Denunciar
                    </Text>
                    <Text style={styles.denunciar} onPress={() => confirmarBloqueo(v)}>
                      Bloquear
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: 22, fontFamily: fuente.titulo, color: colors.textDark, marginBottom: 12 },
  vacio: { alignItems: 'center', gap: 8, backgroundColor: colors.accentSoft, borderRadius: radius.xl, padding: 22 },
  vacioTitulo: { fontSize: 15, fontWeight: '700', color: colors.accentDeep, textAlign: 'center' },
  vacioTexto: { fontSize: 13, color: colors.textDark, textAlign: 'center', lineHeight: 19 },
  boton: { backgroundColor: colors.accent, borderRadius: radius.pill, paddingVertical: 11, paddingHorizontal: 20, marginTop: 6 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 13 },
  resumen: { backgroundColor: colors.card, ...sombra, borderRadius: radius.xl, padding: 16, gap: 8 },
  resumenArriba: { flexDirection: 'row', alignItems: 'center', gap: 18, marginBottom: 4 },
  media: { fontSize: 40, fontFamily: fuente.titulo, color: colors.accentDeep },
  estrellas: { fontSize: 14, color: ORO, letterSpacing: 1 },
  suave: { fontSize: 12, color: colors.textMuted },
  barraFila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  barra: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.bgAlt, overflow: 'hidden' },
  barraLlena: { height: 6, borderRadius: 3, backgroundColor: ORO },
  dato: { fontSize: 13, color: colors.textDark, lineHeight: 19 },
  datoCifra: { fontWeight: '700', color: colors.accentDeep },
  filtros: { flexDirection: 'row', gap: 8, marginTop: 14 },
  filtro: { borderRadius: radius.pill, backgroundColor: colors.bgAlt, paddingVertical: 8, paddingHorizontal: 14 },
  filtroActivo: { backgroundColor: colors.accent },
  filtroTexto: { fontSize: 12, fontWeight: '600', color: colors.textDark },
  opinion: { backgroundColor: colors.card, ...sombra, borderRadius: radius.xl, padding: 18, marginTop: 12, gap: 10 },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  avatarLetra: { fontSize: 17, fontFamily: fuente.titulo, color: colors.accentDeep },
  apodo: { fontSize: 14, fontWeight: '700', color: colors.textDark },
  comentario: { fontSize: 14, color: colors.textDark, lineHeight: 21 },
  etiquetas: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  etiqueta: { borderRadius: radius.pill, paddingVertical: 4, paddingHorizontal: 10 },
  etiquetaTexto: { fontSize: 11.5, fontWeight: '600' },
  aviso: { fontSize: 11.5, color: colors.warningText, backgroundColor: colors.warningBg, borderRadius: radius.sm, padding: 8 },
  acciones: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  util: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: radius.pill, backgroundColor: colors.bgAlt, paddingVertical: 7, paddingHorizontal: 12 },
  utilTexto: { fontSize: 12, fontWeight: '700', color: colors.accentDeep },
  denunciar: { fontSize: 12, color: colors.textMuted, textDecorationLine: 'underline' },
});
