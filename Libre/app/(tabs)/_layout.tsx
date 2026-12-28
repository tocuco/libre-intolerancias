import { Tabs, router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../../src/components/Texto';
import SoftPressable from '../../src/components/SoftPressable';
import Icono from '../../src/components/Icono';
import ConFondo from '../../src/components/FondoAnimado';
import { useFondo } from '../../src/lib/fondos';
import { colors, fuente, radius } from '../../src/theme';

/** Cabecera fina de las secciones: un botón grande para volver al panel de inicio y el título. */
function Cabecera({ titulo }: { titulo: string }) {
  const insets = useSafeAreaInsets();
  const { fondo } = useFondo();
  return (
    <View style={[styles.cabecera, { paddingTop: insets.top + 4, backgroundColor: fondo.base }]}>
      <SoftPressable
        style={styles.inicio}
        escala={0.94}
        haptica
        onPress={() => {
          Haptics.selectionAsync().catch(() => {});
          router.navigate('/');
        }}
      >
        <Icono nombre="home" tamano={18} color={colors.accentDeep} grosor={2.1} />
        <Text style={styles.inicioTexto}>Inicio</Text>
      </SoftPressable>
      <Text style={[styles.titulo, fondo.oscuro && { color: '#FFFFFF' }]}>{titulo}</Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="initialRoute"
      screenLayout={({ children, route }) => <ConFondo ruta={route.name}>{children}</ConFondo>}
      screenOptions={{
        // Fundido suave al ir y volver del inicio
        animation: 'fade',
        // Toda la navegación vive en los botones de la pantalla de inicio: no hay barra inferior
        tabBarStyle: { display: 'none' },
        header: ({ options }) => <Cabecera titulo={String(options.title ?? '')} />,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Inicio', headerShown: false }} />
      <Tabs.Screen name="productos" options={{ title: 'Productos' }} />
      {/* Sin cabecera: el mapa ocupa toda la pantalla y lleva su propio botón de inicio */}
      <Tabs.Screen name="tiendas" options={{ title: 'Mapa', headerShown: false }} />
      <Tabs.Screen name="recetas" options={{ title: 'Recetas' }} />
      <Tabs.Screen name="perfil" options={{ title: 'Mi perfil' }} />
      <Tabs.Screen name="mas" options={{ title: 'Más' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 16,
    paddingRight: 80,
    paddingBottom: 8,
  },
  inicio: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  inicioTexto: { color: colors.accentDeep, fontSize: 14, fontFamily: fuente.semibold, lineHeight: 20 },
  titulo: { fontSize: 16, fontFamily: fuente.titulo, color: colors.textDark },
});
