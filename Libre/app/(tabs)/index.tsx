import { useEffect } from 'react';
import { View, StyleSheet, ScrollView, Pressable, useWindowDimensions } from 'react-native';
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
  { icono: 'pin', titulo: 'Dónde comer', sub: 'Mapa con reseñas', ruta: '/tiendas', color: '#C81E5C', fondo: '#FFD6E5' },
  { icono: 'search', titulo: 'Productos', sub: 'Con alérgenos', ruta: '/productos', color: '#0A7A68', fondo: '#C5F2E8' },
  { icono: 'pot', titulo: 'Recetas', sub: 'Ideas para hoy', ruta: '/recetas', color: '#A85A00', fondo: '#FFE3A8' },
  { icono: 'list', titulo: 'Mi lista', sub: 'La compra', ruta: '/lista', color: '#3F7A0E', fondo: '#DBF3BD' },
  { icono: 'user', titulo: 'Mi perfil', sub: 'Intolerancias', ruta: '/perfil', color: '#7A2FB0', fondo: '#EAD9FF' },
  { icono: 'more', titulo: 'Más', sub: 'Etiquetas y ayuda', ruta: '/mas', color: '#1D5FA8', fondo: '#D3E7FF' },
];

/**
 * Inicio: saludo, perfiles, las dos acciones principales (opinar y escanear) y seis accesos grandes.
 */
export default function InicioScreen() {
  const { perfil } = usePerfil();
  const { reaccionar } = useMascota();
  // En pantallas bajas se quita el subtítulo de los botones para que quepa todo sin desplazar
  const compacto = useWindowDimensions().height < 800;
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
          <LinearGradient colors={['#C2F3E9', '#EBDBFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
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
              <Mascota valor={perfil.avatar} accesorio={perfil.accesorio} tamano={compacto ? 100 : 132} />
            </Pressable>
          </LinearGradient>
        </Aparece>

        <Aparece style={styles.selector}>
          <SelectorPerfil />
        </Aparece>

        <Aparece>
          <SoftPressable style={styles.opinar} onPress={() => router.push('/opinar')} escala={0.97} haptica>
            <View style={styles.escanearIcono}>
              <Icono nombre="star" tamano={24} color="#fff" grosor={2.2} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.escanearTitulo}>Cuenta tu experiencia</Text>
              <Text style={styles.escanearSub}>Valora un restaurante o añádelo</Text>
            </View>
            <Icono nombre="chevron" tamano={20} color="#fff" grosor={2.6} />
          </SoftPressable>
        </Aparece>

        <Aparece>
          <SoftPressable style={styles.escanear} onPress={() => router.push('/escaner')} escala={0.97} haptica>
            <View style={styles.escanearIcono}>
              <Icono nombre="barcode" tamano={24} color="#fff" grosor={2.2} />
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
              {fila.map((b) => (
                <Aparece key={b.ruta} style={styles.celda}>
                  <SoftPressable
                    llenar
                    style={[styles.boton, { backgroundColor: b.fondo }]}
                    onPress={() => router.push(b.ruta as never)}
                    escala={0.96}
                    haptica
                  >
                    <View style={[styles.botonIcono, compacto && styles.botonIconoCompacto]}>
                      <Icono nombre={b.icono} tamano={compacto ? 27 : 32} color={b.color} grosor={2.2} />
                    </View>
                    <Text style={[styles.botonTitulo, { color: b.color }]} numberOfLines={1} adjustsFontSizeToFit>{b.titulo}</Text>
                    {!compacto && <Text style={styles.botonSub} numberOfLines={1} adjustsFontSizeToFit>{b.sub}</Text>}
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
  // El ScrollView solo actúa en pantallas muy pequeñas o con la letra del sistema muy grande
  contenido: { flexGrow: 1, paddingHorizontal: 12, paddingTop: 4, paddingBottom: 8, gap: 9 },
  hero: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, paddingVertical: 6, paddingLeft: 14, paddingRight: 6 },
  heroTexto: { flex: 1, paddingRight: 4 },
  saludoFila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  saludo: { flex: 1, fontSize: 13, color: colors.accentDeep, fontWeight: '600' },
  titulo: { fontSize: 25, fontFamily: fuente.titulo, color: colors.accentDeep, marginTop: 2, lineHeight: 30 },
  pastilla: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginTop: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 10,
    maxWidth: '100%',
  },
  pastillaTexto: { color: colors.accentDeep, fontSize: 12.5, fontWeight: '600', flexShrink: 1 },
  heroMascota: { marginVertical: -2 },
  selector: {},
  opinar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F23F7A',
    borderRadius: radius.lg,
    paddingVertical: 9,
    paddingHorizontal: 12,
    ...sombraSuave,
  },
  escanear: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#0DB49B',
    borderRadius: radius.lg,
    paddingVertical: 9,
    paddingHorizontal: 12,
    ...sombraSuave,
  },
  escanearIcono: { width: 42, height: 42, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  escanearTitulo: { color: '#fff', fontSize: 16, fontFamily: fuente.titulo, lineHeight: 20 },
  escanearSub: { color: 'rgba(255,255,255,0.95)', fontSize: 11.5 },
  // El panel se reparte el alto que sobra: los botones crecen con la pantalla
  panel: { flexGrow: 1, gap: 8 },
  fila: { flexGrow: 1, flexDirection: 'row', gap: 10, minHeight: 80 },
  celda: { flex: 1 },
  boton: { alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: radius.lg, paddingHorizontal: 6, paddingVertical: 5, ...sombraSuave },
  botonIcono: { width: 52, height: 52, borderRadius: radius.md, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  botonIconoCompacto: { width: 40, height: 40 },
  botonTitulo: { fontSize: 17, fontFamily: fuente.titulo, lineHeight: 21 },
  botonSub: { fontSize: 11.5, color: 'rgba(34,58,55,0.75)' },
});
