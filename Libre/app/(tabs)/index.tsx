import { useEffect } from 'react';
import { View, StyleSheet, ScrollView, Pressable } from 'react-native';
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
import Mascota from '../../src/components/Mascota';
import { useMascota } from '../../src/lib/MascotaContext';
import { nombreAvatar } from '../../src/components/Avatar';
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
  const { config, mensaje, reaccionar } = useMascota();
  const nombreMascota = config.nombre || nombreAvatar(perfil.avatar);
  const hora = new Date().getHours();
  const saludo = hora < 6 ? 'Buenas noches' : hora < 13 ? 'Buenos días' : hora < 21 ? 'Buenas tardes' : 'Buenas noches';

  // Al abrir la app, la mascota saluda (una vez por sesión)
  useEffect(() => {
    const t = setTimeout(() => reaccionar('saludo'), 650);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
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
            <View style={styles.heroTexto}>
              <Text style={styles.saludo}>{saludo}, {perfil.nombre}</Text>
              <Text style={styles.titulo}>Come sin miedo</Text>
              <View style={styles.burbuja}>
                <Text style={styles.burbujaNombre}>{nombreMascota}</Text>
                <Text style={styles.burbujaTexto} numberOfLines={3}>
                  {mensaje ||
                    (perfil.intolerancias.length > 0
                      ? `Hoy te acompaño con ${resumen.toLowerCase()}${perfil.intolerancias.length > 3 ? ' y más' : ''}.`
                      : 'Cuéntame tus intolerancias y las vigilo contigo.')}
                </Text>
              </View>
            </View>
            <View style={styles.heroMascota}>
              <Pressable onPress={() => reaccionar('toque')} hitSlop={8}>
                <Mascota valor={perfil.avatar} tamano={132} />
              </Pressable>
              <Pressable onPress={() => router.push('/mascota')} hitSlop={8}>
                <Text style={styles.personalizar}>Personalizar</Text>
              </Pressable>
            </View>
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
  hero: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.xl, paddingVertical: 16, paddingLeft: 18, paddingRight: 10 },
  heroTexto: { flex: 1, paddingRight: 6 },
  heroMascota: { alignItems: 'center', marginTop: -10, marginBottom: -4 },
  personalizar: { fontSize: 11, color: colors.accentDeep, fontFamily: fuente.semibold, marginTop: 2, textDecorationLine: 'underline' },
  burbuja: { marginTop: 10, backgroundColor: 'rgba(255,255,255,0.86)', borderRadius: radius.lg, borderTopLeftRadius: 6, paddingVertical: 8, paddingHorizontal: 12 },
  burbujaNombre: { fontSize: 10.5, fontFamily: fuente.semibold, color: colors.accent },
  burbujaTexto: { fontSize: 12.5, color: colors.textDark, lineHeight: 17 },
  heroMarca: { position: 'absolute', right: -30, top: -14, transform: [{ rotate: '14deg' }] },
  saludo: { fontSize: 13, color: colors.accent, fontWeight: '600' },
  titulo: { fontSize: 26, fontFamily: fuente.titulo, color: colors.accentDeep, marginTop: 2, lineHeight: 36 },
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
