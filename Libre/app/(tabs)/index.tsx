import { useEffect, useState } from 'react';
import { View, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Text } from '../../src/components/Texto';
import { usePerfil } from '../../src/lib/PerfilContext';
import { useMascota } from '../../src/lib/MascotaContext';
import { ID_PRINCIPAL } from '../../src/lib/perfil';
import { nombreIntolerancia } from '../../src/data/intolerancias';
import SelectorPerfil from '../../src/components/SelectorPerfil';
import SoftPressable from '../../src/components/SoftPressable';
import Mascota from '../../src/components/Mascota';
import NombreModal from '../../src/components/NombreModal';
import Icono, { NombreIcono } from '../../src/components/Icono';
import { colors, radius, sombraSuave, fuente } from '../../src/theme';

type Boton = { icono: NombreIcono; titulo: string; ruta: string; color: string; fondo: string };

const BOTONES: Boton[] = [
  { icono: 'pin', titulo: 'Dónde comer', ruta: '/tiendas', color: '#A8476A', fondo: '#F9E3EA' },
  { icono: 'search', titulo: 'Productos', ruta: '/productos', color: '#2F7269', fondo: '#E0F1ED' },
  { icono: 'pot', titulo: 'Recetas', ruta: '/recetas', color: '#96662A', fondo: '#FBEDD3' },
  { icono: 'list', titulo: 'Mi lista', ruta: '/lista', color: '#587636', fondo: '#EBF3DE' },
  { icono: 'user', titulo: 'Mi perfil', ruta: '/perfil', color: '#6E568F', fondo: '#EEE8F7' },
  { icono: 'more', titulo: 'Más', ruta: '/mas', color: '#45678F', fondo: '#E5EDF8' },
];

const CLAVE_SALUDO = 'libre:nombre-preguntado';

/**
 * Inicio en una sola pantalla, sin desplazamiento: quién eres arriba, los seis accesos repartiéndose
 * el espacio y las dos acciones principales abajo, junto al pulgar.
 */
export default function InicioScreen() {
  const { perfil, cargando, actualizarPerfil } = usePerfil();
  const { reaccionar } = useMascota();
  const [preguntar, setPreguntar] = useState(false);
  const bajo = useWindowDimensions().height < 620;

  const sinNombre = perfil.nombre === 'Yo';
  const resumen = perfil.intolerancias.slice(0, 2).map(nombreIntolerancia).join(' · ');
  const hora = new Date().getHours();
  const saludo = hora < 6 ? 'Buenas noches' : hora < 13 ? 'Buenos días' : hora < 21 ? 'Buenas tardes' : 'Buenas noches';

  // Al abrir la app, la mascota saluda
  useEffect(() => {
    const t = setTimeout(() => reaccionar('saludo'), 650);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // La primera vez se pregunta el nombre
  useEffect(() => {
    if (cargando || perfil.id !== ID_PRINCIPAL || !sinNombre) return;
    AsyncStorage.getItem(CLAVE_SALUDO)
      .then((v) => setPreguntar(!v))
      .catch(() => {});
  }, [cargando]); // eslint-disable-line react-hooks/exhaustive-deps

  function cerrarPregunta() {
    setPreguntar(false);
    AsyncStorage.setItem(CLAVE_SALUDO, '1').catch(() => {});
  }

  const filas = [BOTONES.slice(0, 2), BOTONES.slice(2, 4), BOTONES.slice(4, 6)];

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.contenido}>
        <View style={styles.cabecera}>
          <View style={styles.cabeceraTexto}>
            <Text style={styles.saludo}>{saludo}</Text>
            <Pressable onPress={() => setPreguntar(true)} hitSlop={6} accessibilityLabel="Cambiar mi nombre">
              <Text style={styles.nombre} numberOfLines={1} adjustsFontSizeToFit>
                {sinNombre ? '¿Cómo te llamas?' : perfil.nombre}
              </Text>
            </Pressable>
            <Pressable style={styles.pastilla} onPress={() => router.push('/perfil')}>
              <Icono nombre="shield" tamano={12} color={colors.accentDeep} grosor={2.2} />
              <Text style={styles.pastillaTexto} numberOfLines={1}>
                {perfil.intolerancias.length === 0
                  ? 'Añadir intolerancias'
                  : resumen + (perfil.intolerancias.length > 2 ? ` +${perfil.intolerancias.length - 2}` : '')}
              </Text>
            </Pressable>
          </View>
          <Pressable onPress={() => reaccionar('toque')} onLongPress={() => router.push('/mascota')} accessibilityLabel="Mi mascota">
            <Mascota aspecto={perfil} tamano={bajo ? 88 : 112} />
          </Pressable>
        </View>

        <SelectorPerfil />

        <View style={styles.panel}>
          {filas.map((fila, r) => (
            <View key={r} style={styles.fila}>
              {fila.map((b) => (
                <View key={b.ruta} style={styles.celda}>
                  <SoftPressable
                    llenar
                    style={[styles.boton, bajo && styles.botonBajo, { backgroundColor: b.fondo }]}
                    onPress={() => router.push(b.ruta as never)}
                    haptica
                  >
                    <Icono nombre={b.icono} tamano={bajo ? 22 : 30} color={b.color} grosor={2} />
                    <Text style={[styles.botonTitulo, { color: b.color }]} numberOfLines={1} adjustsFontSizeToFit>
                      {b.titulo}
                    </Text>
                  </SoftPressable>
                </View>
              ))}
            </View>
          ))}
        </View>

        <View style={styles.acciones}>
          <View style={styles.celda}>
            <SoftPressable style={[styles.accion, { backgroundColor: '#DC8BA4' }]} onPress={() => router.push('/opinar')} haptica>
              <Icono nombre="star" tamano={22} color="#fff" grosor={2} />
              <Text style={styles.accionTexto} numberOfLines={1} adjustsFontSizeToFit>Opinar</Text>
            </SoftPressable>
          </View>
          <View style={styles.celda}>
            <SoftPressable style={[styles.accion, { backgroundColor: '#57AFA2' }]} onPress={() => router.push('/escaner')} haptica>
              <Icono nombre="barcode" tamano={22} color="#fff" grosor={2} />
              <Text style={styles.accionTexto} numberOfLines={1} adjustsFontSizeToFit>Escanear</Text>
            </SoftPressable>
          </View>
        </View>
      </View>

      {preguntar && (
        <NombreModal
          aspecto={perfil}
          inicial={sinNombre ? '' : perfil.nombre}
          onCerrar={cerrarPregunta}
          onGuardar={(nombre) => {
            actualizarPerfil({ ...perfil, nombre });
            cerrarPregunta();
            reaccionar('perfil_guardado');
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  // Sin ScrollView: todo se reparte el alto de la pantalla
  contenido: { flex: 1, paddingHorizontal: 14, paddingTop: 14, paddingBottom: 8, gap: 10 },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cabeceraTexto: { flex: 1, gap: 2 },
  saludo: { fontSize: 13, color: colors.textMuted },
  nombre: { fontSize: 23, fontFamily: fuente.titulo, color: colors.textDark },
  pastilla: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', marginTop: 4, maxWidth: '100%', backgroundColor: colors.accentSoft, borderRadius: radius.pill, paddingVertical: 5, paddingHorizontal: 10 },
  pastillaTexto: { color: colors.accentDeep, fontSize: 11.5, fontWeight: '600', flexShrink: 1 },
  panel: { flex: 1, gap: 8 },
  fila: { flex: 1, flexDirection: 'row', gap: 8 },
  celda: { flex: 1 },
  boton: { alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: radius.lg, paddingHorizontal: 8, ...sombraSuave },
  botonBajo: { flexDirection: 'row', gap: 8 },
  botonTitulo: { fontSize: 14, fontFamily: fuente.titulo },
  acciones: { flexDirection: 'row', gap: 8 },
  accion: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: radius.lg, paddingVertical: 13, ...sombraSuave },
  accionTexto: { color: '#fff', fontSize: 15, fontFamily: fuente.titulo },
});
