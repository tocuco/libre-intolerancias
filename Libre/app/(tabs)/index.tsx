import { View, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from '../../src/components/Texto';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { usePerfil } from '../../src/lib/PerfilContext';
import { nombreIntolerancia } from '../../src/data/intolerancias';
import SelectorPerfil from '../../src/components/SelectorPerfil';
import SoftPressable from '../../src/components/SoftPressable';
import Aparece from '../../src/components/Aparece';
import Marca from '../../src/components/Marca';
import Icono, { NombreIcono } from '../../src/components/Icono';
import { colors, radius, sombraSuave, fuente } from '../../src/theme';

type Boton = { icono: NombreIcono; titulo: string; sub: string; ruta: string; color: string; fondo: string };

/** Los seis accesos de la app, en dos columnas. Escanear va aparte, más grande. */
const BOTONES: Boton[] = [
  { icono: 'pin', titulo: 'Dónde comer', sub: 'Mapa con reseñas', ruta: '/tiendas', color: '#B3345F', fondo: '#FCE4EB' },
  { icono: 'search', titulo: 'Productos', sub: 'Con alérgenos', ruta: '/productos', color: '#1F6F66', fondo: '#DDF2EE' },
  { icono: 'pot', titulo: 'Recetas', sub: 'Ideas para hoy', ruta: '/recetas', color: '#A5600D', fondo: '#FFEBC7' },
  { icono: 'list', titulo: 'Mi lista', sub: 'La compra', ruta: '/lista', color: '#4E6B1F', fondo: '#E7F4D8' },
  { icono: 'user', titulo: 'Mi perfil', sub: 'Intolerancias', ruta: '/perfil', color: '#7A4E86', fondo: '#EEE3F5' },
  { icono: 'more', titulo: 'Más', sub: 'Etiquetas y ayuda', ruta: '/mas', color: '#43586B', fondo: '#E7EDF3' },
];

export default function InicioScreen() {
  const { perfil } = usePerfil();
  const resumen = perfil.intolerancias.slice(0, 3).map(nombreIntolerancia).join(' · ');

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <Aparece>
          <View style={styles.cabecera}>
            <Marca tamano={34} />
            <Text style={styles.logotipo}>libre</Text>
          </View>
          <LinearGradient colors={['#D6F1EB', '#EDE6FA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
            <View style={styles.heroMarca}>
              <Marca tamano={120} color="rgba(88,188,171,0.28)" hoja="rgba(88,188,171,0.18)" />
            </View>
            <Text style={styles.saludo}>Hola, {perfil.nombre}</Text>
            <Text style={styles.titulo}>Come sin miedo</Text>
            {perfil.intolerancias.length > 0 ? (
              <View style={styles.pastilla}>
                <Icono nombre="shield" tamano={14} color={colors.accentDeep} grosor={2.2} />
                <Text style={styles.pastillaTexto} numberOfLines={1}>
                  {resumen}
                  {perfil.intolerancias.length > 3 ? ` +${perfil.intolerancias.length - 3}` : ''}
                </Text>
              </View>
            ) : (
              <SoftPressable style={styles.pastilla} onPress={() => router.push('/perfil')} haptica>
                <Text style={styles.pastillaTexto}>Configura tus intolerancias →</Text>
              </SoftPressable>
            )}
          </LinearGradient>
        </Aparece>

        <Aparece retraso={70} style={{ marginTop: 14 }}>
          <SelectorPerfil />
        </Aparece>

        <Aparece retraso={110}>
          <SoftPressable style={styles.escanear} onPress={() => router.push('/escaner')} escala={0.97} haptica>
            <View style={styles.escanearIcono}>
              <Icono nombre="barcode" tamano={30} color="#fff" grosor={2.1} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.escanearTitulo}>Escanear un producto</Text>
              <Text style={styles.escanearSub}>Verde si es apto, rojo si no</Text>
            </View>
            <Icono nombre="chevron" tamano={20} color="#fff" grosor={2.4} />
          </SoftPressable>
        </Aparece>

        <View style={styles.panel}>
          {BOTONES.map((b, i) => (
            <Aparece key={b.ruta} retraso={150 + i * 40} style={styles.celda}>
              <SoftPressable
                style={[styles.boton, { backgroundColor: b.fondo }]}
                onPress={() => router.push(b.ruta as never)}
                escala={0.96}
                haptica
              >
                <View style={styles.botonIcono}>
                  <Icono nombre={b.icono} tamano={24} color={b.color} grosor={2.1} />
                </View>
                <Text style={[styles.botonTitulo, { color: b.color }]}>{b.titulo}</Text>
                <Text style={styles.botonSub} numberOfLines={1}>{b.sub}</Text>
              </SoftPressable>
            </Aparece>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  contenido: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 24 },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  logotipo: { fontSize: 26, fontFamily: fuente.titulo, color: colors.accentDeep, letterSpacing: -0.5 },
  hero: { borderRadius: radius.xl, paddingVertical: 18, paddingHorizontal: 20, overflow: 'hidden' },
  heroMarca: { position: 'absolute', right: -30, top: -14, transform: [{ rotate: '14deg' }] },
  saludo: { fontSize: 14, color: colors.accent, fontWeight: '600' },
  titulo: { fontSize: 28, fontFamily: fuente.titulo, color: colors.accentDeep, marginTop: 2, lineHeight: 36 },
  pastilla: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
    marginTop: 12,
    backgroundColor: '#fff',
    borderRadius: radius.pill,
    paddingVertical: 7,
    paddingHorizontal: 13,
    maxWidth: '100%',
  },
  pastillaTexto: { color: colors.accentDeep, fontSize: 12.5, fontWeight: '600', flexShrink: 1 },
  escanear: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.accent,
    borderRadius: radius.xl,
    padding: 16,
    ...sombraSuave,
  },
  escanearIcono: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  escanearTitulo: { color: '#fff', fontSize: 17, fontFamily: fuente.semibold, lineHeight: 23 },
  escanearSub: { color: 'rgba(255,255,255,0.92)', fontSize: 12.5, marginTop: 1 },
  panel: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12, marginTop: 12 },
  celda: { width: '48%' },
  boton: { borderRadius: radius.xl, padding: 14, minHeight: 112, ...sombraSuave },
  botonIcono: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  botonTitulo: { fontSize: 15, fontFamily: fuente.semibold, lineHeight: 20 },
  botonSub: { fontSize: 11.5, color: 'rgba(34,58,55,0.7)', marginTop: 1 },
});
