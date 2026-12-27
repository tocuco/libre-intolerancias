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
import SelectorPerfil from '../../src/components/SelectorPerfil';
import SoftPressable from '../../src/components/SoftPressable';
import Aparece from '../../src/components/Aparece';
import Marca from '../../src/components/Marca';
import Icono, { NombreIcono } from '../../src/components/Icono';
import { colors, radius, sombra, sombraSuave, fuente } from '../../src/theme';

const BOTONES: { icono: NombreIcono; titulo: string; sub: string; ruta: string; color: string; fondo: string; tinte: string; ancho?: boolean }[] = [
  { icono: 'barcode', titulo: 'Escanear un producto', sub: 'Verde si es apto, rojo si no, y por qué', ruta: '/escaner', color: '#fff', fondo: '#20A08C', tinte: 'rgba(255,255,255,0.22)', ancho: true },
  { icono: 'pin', titulo: 'Dónde comer', sub: 'Mapa de toda España con reseñas', ruta: '/tiendas', color: '#B3345F', fondo: '#FCE4EB', tinte: '#fff' },
  { icono: 'search', titulo: 'Productos', sub: 'Con foto y alérgenos', ruta: '/productos', color: '#1F6F66', fondo: '#DDF2EE', tinte: '#fff' },
  { icono: 'pot', titulo: 'Recetas', sub: 'Sin gluten, sin lactosa…', ruta: '/recetas', color: '#A5600D', fondo: '#FFEBC7', tinte: '#fff' },
  { icono: 'list', titulo: 'Mi lista', sub: 'La compra', ruta: '/lista', color: '#4E6B1F', fondo: '#E7F4D8', tinte: '#fff' },
  { icono: 'user', titulo: 'Mi perfil', sub: 'Intolerancias y dieta', ruta: '/perfil', color: '#7A4E86', fondo: '#EEE3F5', tinte: '#fff' },
  { icono: 'camera', titulo: 'Leer etiqueta', sub: 'Con la cámara', ruta: '/etiqueta', color: '#B4543A', fondo: '#FFE2D5', tinte: '#fff' },
  { icono: 'shield', titulo: 'Privacidad', sub: 'Tus datos y avisos', ruta: '/privacidad', color: '#43586B', fondo: '#E3EBF3', tinte: '#fff' },
  { icono: 'more', titulo: 'Más', sub: 'Información y créditos', ruta: '/mas', color: '#43586B', fondo: '#EDF0F2', tinte: '#fff' },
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

        <Aparece retraso={80} style={{ marginTop: 14 }}>
          <SelectorPerfil />
          <SoftPressable style={styles.buscador} onPress={() => router.push('/productos')} escala={0.98} haptica>
            <Icono nombre="search" tamano={19} color={colors.accent} grosor={2} />
            <Text style={styles.buscadorTexto}>Buscar productos, recetas…</Text>
          </SoftPressable>
        </Aparece>

        {perfil.intolerancias.length === 0 && (
          <Aparece retraso={120}>
            <SoftPressable style={styles.avisoBox} onPress={() => router.push('/perfil')} escala={0.98} haptica>
              <Text style={styles.avisoTexto}>
                Aún no has configurado las intolerancias de {perfil.nombre}. Toca aquí para personalizar toda la app.
              </Text>
            </SoftPressable>
          </Aparece>
        )}

        <View style={styles.panel}>
          {BOTONES.map((b, i) => (
            <Aparece key={b.ruta} retraso={140 + i * 40} style={b.ancho ? styles.celdaAncha : styles.celda}>
              <SoftPressable
                style={[styles.boton, { backgroundColor: b.fondo }, b.ancho && styles.botonAncho]}
                onPress={() => router.push(b.ruta as never)}
                escala={0.96}
                haptica
              >
                <View style={[styles.botonIcono, { backgroundColor: b.tinte }]}>
                  <Icono nombre={b.icono} tamano={b.ancho ? 30 : 26} color={b.color} grosor={2.1} />
                </View>
                <View style={{ flex: b.ancho ? 1 : undefined }}>
                  <Text style={[styles.botonTitulo, { color: b.color }]}>{b.titulo}</Text>
                  <Text style={[styles.botonSub, b.ancho && { color: "rgba(255,255,255,0.92)" }]} numberOfLines={2}>{b.sub}</Text>
                </View>
              </SoftPressable>
            </Aparece>
          ))}
        </View>

        <SoftPressable style={styles.comunidad} onPress={() => router.push('/tiendas')} escala={0.98} haptica>
          <Icono nombre="heart" tamano={30} color={colors.frambuesa} />
          <View style={{ flex: 1 }}>
            <Text style={styles.comunidadTitulo}>Entre todos comemos mejor</Text>
            <Text style={styles.comunidadTexto}>
              {misResenas > 0
                ? `Gracias: has compartido ${misResenas} ${misResenas === 1 ? 'experiencia' : 'experiencias'}.`
                : '¿Comiste en un sitio que te cuidó bien (o mal)? Tu opinión ayuda a otras personas como tú.'}
            </Text>
          </View>
        </SoftPressable>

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
  panel: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12, marginBottom: 16 },
  celda: { width: '48%' },
  celdaAncha: { width: '100%' },
  boton: { borderRadius: radius.xl, padding: 14, gap: 10, minHeight: 112, ...sombraSuave },
  botonAncho: { flexDirection: 'row', alignItems: 'center', minHeight: 84, gap: 14 },
  botonIcono: { width: 48, height: 48, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  botonTitulo: { fontSize: 15, fontFamily: fuente.semibold, lineHeight: 20 },
  botonSub: { fontSize: 11.5, color: 'rgba(34,58,55,0.72)', marginTop: 2, lineHeight: 15 },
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
