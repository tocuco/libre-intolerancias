import { View, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Deslizable from '../../src/components/Deslizable';
import { Text } from '../../src/components/Texto';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { contarMisResenas } from '../../src/lib/resenasLocales';
import { usePerfil } from '../../src/lib/PerfilContext';
import { RECETAS } from '../../src/data/recetas';
import { nombreIntolerancia } from '../../src/data/intolerancias';
import QuickAction from '../../src/components/QuickAction';
import SelectorPerfil from '../../src/components/SelectorPerfil';
import SoftPressable from '../../src/components/SoftPressable';
import Aparece from '../../src/components/Aparece';
import Marca from '../../src/components/Marca';
import Icono, { NombreIcono } from '../../src/components/Icono';
import { colors, radius, sombra, fuente } from '../../src/theme';

const ACCESOS: { icono: NombreIcono; color: string; tinte: string; label: string; ruta: string }[] = [
  { icono: 'search', color: '#2E9E8F', tinte: '#DDF2EE', label: 'Productos', ruta: '/productos' },
  { icono: 'pot', color: '#B46A12', tinte: '#FFEBC7', label: 'Recetas', ruta: '/recetas' },
  { icono: 'list', color: '#1F6F66', tinte: '#E7F4E0', label: 'Lista', ruta: '/lista' },
  { icono: 'user', color: '#B4543A', tinte: '#FFE2D5', label: 'Perfil', ruta: '/perfil' },
];

export default function InicioScreen() {
  const { perfil } = usePerfil();
  const [misResenas, setMisResenas] = useState(0);
  useFocusEffect(
    useCallback(() => {
      contarMisResenas().then(setMisResenas);
    }, [])
  );
  const recomendada = RECETAS[0];
  const resumen = perfil.intolerancias.slice(0, 3).map(nombreIntolerancia).join(' · ');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Deslizable>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <Aparece>
          <View style={styles.cabecera}>
            <Marca tamano={38} />
            <Text style={styles.logotipo}>libre</Text>
          </View>
          <LinearGradient colors={['#D6F1EB', '#EDE6FA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
            <View style={styles.heroMarca}>
              <Marca tamano={150} color="rgba(88,188,171,0.28)" hoja="rgba(88,188,171,0.18)" />
            </View>
            <Text style={styles.saludo}>Hola, {perfil.nombre}</Text>
            <Text style={styles.titulo}>Come sin miedo</Text>
            <Text style={styles.lema}>Sin gluten, sin lactosa, alergias y vegano por toda España</Text>
            {perfil.intolerancias.length > 0 && (
              <View style={styles.heroPill}>
                <Icono nombre="shield" tamano={14} color={colors.accentDeep} grosor={2.2} />
                <Text style={styles.heroPillTexto} numberOfLines={1}>
                  {resumen}
                  {perfil.intolerancias.length > 3 ? ` +${perfil.intolerancias.length - 3}` : ''}
                </Text>
              </View>
            )}
          </LinearGradient>
        </Aparece>

        <Aparece retraso={80} style={{ marginTop: 16 }}>
          <SelectorPerfil />
          <View style={styles.dosCards}>
            <SoftPressable style={[styles.principal, styles.card2]} onPress={() => router.push('/escaner')} haptica>
              <Icono nombre="barcode" tamano={30} color="#fff" grosor={2.2} />
              <Text style={styles.principalTitulo}>Escanear</Text>
              <Text style={styles.principalTexto}>¿Puedo comerlo? Verde o rojo</Text>
            </SoftPressable>
            <SoftPressable style={[styles.principal, styles.card2, styles.secundario]} onPress={() => router.push('/tiendas')} haptica>
              <Icono nombre="pin" tamano={30} color="#fff" grosor={2.2} />
              <Text style={styles.principalTitulo}>Dónde comer</Text>
              <Text style={styles.principalTexto}>Mapa con reseñas</Text>
            </SoftPressable>
          </View>
          <SoftPressable style={styles.buscador} onPress={() => router.push('/productos')} escala={0.98} haptica>
            <Icono nombre="search" tamano={19} color={colors.accent} grosor={2} />
            <Text style={styles.buscadorTexto}>Buscar productos, recetas…</Text>
          </SoftPressable>
        </Aparece>

        {perfil.intolerancias.length === 0 && (
          <Aparece retraso={120}>
            <SoftPressable style={styles.avisoBox} onPress={() => router.push('/perfil')} escala={0.98} haptica>
              <Text style={styles.avisoTexto}>
                Aún no has configurado las intolerancias de {perfil.nombre}. Toca aquí para personalizar
                toda la app.
              </Text>
            </SoftPressable>
          </Aparece>
        )}

        <SoftPressable style={styles.comunidad} onPress={() => router.push('/tiendas')} escala={0.98} haptica>
          <Icono nombre="heart" tamano={30} color={colors.frambuesa} />
          <View style={{ flex: 1 }}>
            <Text style={styles.comunidadTitulo}>Entre todos comemos mejor</Text>
            <Text style={styles.comunidadTexto}>
              {misResenas > 0
                ? `Gracias: has compartido ${misResenas} ${misResenas === 1 ? 'experiencia' : 'experiencias'}. ¿Dónde más has comido?`
                : '¿Has comido en un sitio que te cuidó bien (o mal)? Tu opinión ayuda a otras personas como tú.'}
            </Text>
            <Text style={styles.comunidadEnlace}>Compartir mi experiencia</Text>
          </View>
        </SoftPressable>

        <View style={styles.grid}>
          {ACCESOS.map((a, i) => (
            <Aparece key={a.ruta} retraso={160 + i * 50}>
              <QuickAction
                icono={a.icono}
                color={a.color}
                label={a.label}
                tinte={a.tinte}
                onPress={() => router.push(a.ruta as never)}
              />
            </Aparece>
          ))}
        </View>

        <Text style={styles.seccionTitulo}>Hoy te recomendamos</Text>
        <Aparece retraso={480}>
          <SoftPressable
            style={styles.recomendacion}
            onPress={() => router.push(`/receta/${recomendada.id}`)}
            escala={0.98}
            haptica
          >
            <View style={styles.recomendacionIcono}>
              <Text style={styles.recomendacionEmoji}>{recomendada.emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.recomendacionNombre}>{recomendada.nombre}</Text>
              <Text style={styles.recomendacionMeta}>
                {recomendada.tiempoMin} min · {recomendada.dificultad}
              </Text>
            </View>
            <Icono nombre="chevron" tamano={20} color={colors.textMuted} grosor={2.2} />
          </SoftPressable>
        </Aparece>
      </ScrollView>
      </Deslizable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  contenido: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 40 },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  logotipo: { fontSize: 27, fontFamily: fuente.titulo, color: colors.accentDeep, letterSpacing: -0.5 },
  hero: {
    backgroundColor: colors.accentSoft,
    borderRadius: 28,
    borderBottomRightRadius: 72,
    paddingVertical: 18,
    paddingHorizontal: 20,
    overflow: 'hidden',
  },
  heroMarca: { position: 'absolute', right: -44, top: -18, transform: [{ rotate: '14deg' }] },
  saludo: { fontSize: 14, color: colors.accent, fontWeight: '600' },
  titulo: { fontSize: 29, fontFamily: fuente.titulo, color: colors.accentDeep, marginTop: 6, lineHeight: 36 },
  lema: { fontSize: 12.5, color: colors.textMuted, marginTop: 8, maxWidth: '80%', lineHeight: 18 },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
    marginTop: 16,
    backgroundColor: '#fff',
    borderRadius: radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
    maxWidth: '100%',
  },
  heroPillTexto: { color: colors.accentDeep, fontSize: 12, fontWeight: '600', flexShrink: 1 },
  principal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.accent,
    borderRadius: radius.xl,
    padding: 18,
    marginBottom: 12,
    ...sombra,
  },
  secundario: { backgroundColor: colors.frambuesa },
  dosCards: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  card2: { flex: 1, flexDirection: 'column', alignItems: 'flex-start', gap: 6, marginBottom: 0, minHeight: 120 },
  principalTitulo: { color: '#fff', fontSize: 17, fontWeight: '800' },
  principalTexto: { color: 'rgba(255,255,255,0.9)', fontSize: 12, marginTop: 2 },
  buscador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.card,
    ...sombra,
    borderRadius: radius.xl,
    paddingVertical: 15,
    paddingHorizontal: 18,
    marginBottom: 18,
  },
  buscadorTexto: { color: colors.textMuted, fontSize: 14 },
  avisoBox: {
    backgroundColor: colors.warningBg,
    borderRadius: radius.lg,
    padding: 14,
    marginBottom: 18,
  },
  avisoTexto: { fontSize: 13, color: colors.warningText, lineHeight: 19 },
  comunidad: {
    flexDirection: 'row',
    gap: 14,
    backgroundColor: colors.frambuesaSoft,
    borderRadius: radius.xl,
    padding: 18,
    marginBottom: 20,
  },
  comunidadTitulo: { fontSize: 17, fontFamily: fuente.titulo, color: colors.textDark },
  comunidadTexto: { fontSize: 12.5, color: colors.textDark, marginTop: 4, lineHeight: 18 },
  comunidadEnlace: { fontSize: 13, fontWeight: '700', color: colors.frambuesa, marginTop: 8 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 18,
    marginBottom: 8,
  },
  seccionTitulo: { fontSize: 18, fontFamily: fuente.titulo, color: colors.textOnDark, marginTop: 22, marginBottom: 12 },
  recomendacion: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    ...sombra,
    borderRadius: radius.xl,
    padding: 14,
    gap: 14,
  },
  recomendacionIcono: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recomendacionEmoji: { fontSize: 30 },
  recomendacionNombre: { fontSize: 16, fontWeight: '700', color: colors.textDark },
  recomendacionMeta: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
});
