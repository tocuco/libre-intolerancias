import { useEffect } from 'react';
import { View, StyleSheet, ScrollView, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from '../../src/components/Texto';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { usePerfil } from '../../src/lib/PerfilContext';
import { useMascota } from '../../src/lib/MascotaContext';
import { nombreIntolerancia } from '../../src/data/intolerancias';
import SelectorPerfil from '../../src/components/SelectorPerfil';
import SoftPressable from '../../src/components/SoftPressable';
import Aparece from '../../src/components/Aparece';
import Marca from '../../src/components/Marca';
import Mascota from '../../src/components/Mascota';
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

/**
 * Inicio: saludo, perfiles, las dos acciones principales (opinar y escanear) y seis accesos grandes.
 */
export default function InicioScreen() {
  const { perfil } = usePerfil();
  const { reaccionar } = useMascota();
  const resumen = perfil.intolerancias.slice(0, 3).map(nombreIntolerancia).join(' · ');
  const hora = new Date().getHours();
  const saludo = hora < 6 ? 'Buenas noches' : hora < 13 ? 'Buenos días' : hora < 21 ? 'Buenas tardes' : 'Buenas noches';

  // Al abrir la app, la mascota saluda
  useEffect(() => {
    const t = setTimeout(() => reaccionar('saludo'), 650);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filas = [BOTONES.slice(0, 2), BOTONES.slice(2, 4), BOTONES.slice(4, 6)];

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false} bounces={false}>
        <Aparece>
          <LinearGradient colors={['#D6F1EB', '#EDE6FA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
            <View style={styles.heroTexto}>
              <View style={styles.saludoFila}>
                <Marca tamano={20} />
                <Text style={styles.saludo} numberOfLines={1}>{saludo}, {perfil.nombre}</Text>
              </View>
              <Text style={styles.titulo}>Come sin miedo</Text>
              {perfil.intolerancias.length > 0 ? (
                <View style={styles.pastilla}>
                  <Icono nombre="shield" tamano={13} color={colors.accentDeep} grosor={2.2} />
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
            </View>
            <Pressable onPress={() => reaccionar('toque')} hitSlop={8} style={styles.heroMascota}>
              <Mascota valor={perfil.avatar} tamano={150} />
            </Pressable>
          </LinearGradient>
        </Aparece>

        <Aparece retraso={60} style={styles.selector}>
          <SelectorPerfil />
        </Aparece>

        <Aparece retraso={90}>
          <SoftPressable style={styles.opinar} onPress={() => router.push('/opinar')} escala={0.97} haptica>
            <View style={styles.escanearIcono}>
              <Icono nombre="star" tamano={32} color="#fff" grosor={2.2} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.escanearTitulo}>Cuenta tu experiencia</Text>
              <Text style={styles.escanearSub}>Elige un restaurante, o añádelo, y ponle estrellas</Text>
            </View>
            <Icono nombre="chevron" tamano={20} color="#fff" grosor={2.6} />
          </SoftPressable>
        </Aparece>

        <Aparece retraso={120}>
          <SoftPressable style={styles.escanear} onPress={() => router.push('/escaner')} escala={0.97} haptica>
            <View style={styles.escanearIcono}>
              <Icono nombre="barcode" tamano={32} color="#fff" grosor={2.2} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.escanearTitulo}>Escanear un producto</Text>
              <Text style={styles.escanearSub}>Verde si es apto, rojo si no</Text>
            </View>
            <Icono nombre="chevron" tamano={18} color="#fff" grosor={2.4} />
          </SoftPressable>
        </Aparece>

        <View style={styles.panel}>
          {filas.map((fila, r) => (
            <View key={r} style={styles.fila}>
              {fila.map((b, i) => (
                <Aparece key={b.ruta} retraso={140 + (r * 2 + i) * 40} style={styles.celda}>
                  <SoftPressable
                    style={[styles.boton, { backgroundColor: b.fondo }]}
                    onPress={() => router.push(b.ruta as never)}
                    escala={0.96}
                    haptica
                  >
                    <View style={styles.botonIcono}>
                      <Icono nombre={b.icono} tamano={30} color={b.color} grosor={2.2} />
                    </View>
                    <Text style={[styles.botonTitulo, { color: b.color }]} numberOfLines={1} adjustsFontSizeToFit>{b.titulo}</Text>
                    <Text style={styles.botonSub} numberOfLines={1} adjustsFontSizeToFit>{b.sub}</Text>
                  </SoftPressable>
                </Aparece>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  contenido: { flexGrow: 1, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 14, gap: 10 },
  hero: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.xl, paddingVertical: 10, paddingLeft: 16, paddingRight: 8 },
  heroTexto: { flex: 1, paddingRight: 4 },
  saludoFila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  saludo: { flex: 1, fontSize: 15, color: colors.accentDeep, fontWeight: '700' },
  titulo: { fontSize: 32, fontFamily: fuente.titulo, color: colors.accentDeep, marginTop: 6, lineHeight: 38 },
  pastilla: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.pill,
    paddingVertical: 7,
    paddingHorizontal: 12,
    maxWidth: '100%',
  },
  pastillaTexto: { color: colors.accentDeep, fontSize: 14, fontWeight: '700', flexShrink: 1 },
  heroMascota: { marginVertical: -4 },
  selector: { minHeight: 40 },
  opinar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#E5567D',
    borderRadius: radius.xl,
    paddingVertical: 16,
    paddingHorizontal: 14,
    ...sombraSuave,
  },
  escanear: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#20A08C',
    borderRadius: radius.xl,
    paddingVertical: 14,
    paddingHorizontal: 14,
    ...sombraSuave,
  },
  escanearIcono: { width: 54, height: 54, borderRadius: radius.lg, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  escanearTitulo: { color: '#fff', fontSize: 19, fontFamily: fuente.titulo, lineHeight: 24 },
  escanearSub: { color: 'rgba(255,255,255,0.95)', fontSize: 13 },
  panel: { gap: 10 },
  fila: { flexDirection: 'row', gap: 10 },
  celda: { flex: 1 },
  boton: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: radius.xl, paddingHorizontal: 8, paddingVertical: 14, ...sombraSuave },
  botonIcono: { width: 56, height: 56, borderRadius: radius.lg, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  botonTitulo: { fontSize: 17, fontFamily: fuente.titulo, lineHeight: 22 },
  botonSub: { fontSize: 12.5, color: 'rgba(34,58,55,0.75)' },
});
