import { Appearance, View } from 'react-native';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useFonts } from 'expo-font';
import { PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans';
import { Pacifico_400Regular } from '@expo-google-fonts/pacifico';
import ConFondo from '../src/components/FondoAnimado';
import { FondoProvider, useFondo } from '../src/lib/fondos';
import { PerfilProvider } from '../src/lib/PerfilContext';
import { ListaCompraProvider } from '../src/lib/ListaCompraContext';
import { MascotaProvider } from '../src/lib/MascotaContext';
import MascotaEsquina from '../src/components/ReaccionFlotante';
import { colors, fuente } from '../src/theme';

// La app es solo de tema claro: se fuerza también para alertas, teclado e interruptores del sistema
Appearance.setColorScheme?.('light');

export default function RootLayout() {
  const [fuentesListas, errorFuentes] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    Pacifico_400Regular,
  });

  // Si las fuentes fallan se sigue con la tipografía del sistema en vez de bloquear la app
  if (!fuentesListas && !errorFuentes) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
    <FondoProvider>
    <PerfilProvider>
      <ListaCompraProvider>
      <MascotaProvider>
        <Navegacion />
        <MascotaEsquina />
      </MascotaProvider>
      </ListaCompraProvider>
    </PerfilProvider>
    </FondoProvider>
    </GestureHandlerRootView>
  );
}

/** Las pantallas, con la cabecera teñida del color del fondo elegido. */
function Navegacion() {
  const { fondo } = useFondo();
  const ruta = usePathname();
  return (
    <>
        <StatusBar style={fondo.oscuro && ruta !== '/tiendas' ? 'light' : 'dark'} />
        <Stack
          screenLayout={({ children, route }) => <ConFondo ruta={route.name}>{children}</ConFondo>}
          screenOptions={{
            headerTintColor: colors.accent,
            headerStyle: { backgroundColor: fondo.base },
            headerShadowVisible: false,
            headerTitleAlign: 'center',
            headerTitleStyle: { color: fondo.oscuro ? '#FFFFFF' : colors.textOnDark, fontFamily: fuente.tituloSuave, fontSize: 16 },
            contentStyle: { backgroundColor: fondo.base },
            animation: 'ios_from_right',
            animationDuration: 420,
            // Volver arrastrando con el dedo (en iPhone, desde cualquier punto)
            gestureEnabled: true,
            fullScreenGestureEnabled: true,
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="producto/[id]" options={{ title: 'Producto' }} />
          <Stack.Screen name="receta/[id]" options={{ title: 'Receta' }} />
          <Stack.Screen name="cadena/[id]" options={{ title: 'Supermercado' }} />
          <Stack.Screen name="lista" options={{ title: 'Lista de la compra' }} />
          <Stack.Screen name="escaner" options={{ title: 'Escanear producto' }} />
          <Stack.Screen name="etiqueta" options={{ title: 'Analizar etiqueta' }} />
          <Stack.Screen name="aportar" options={{ title: 'Añadir producto' }} />
          <Stack.Screen name="privacidad" options={{ title: 'Privacidad' }} />
          <Stack.Screen name="restaurante/[id]" options={{ title: 'Restaurante' }} />
          <Stack.Screen name="restaurante/nuevo" options={{ title: 'Añadir restaurante' }} />
          <Stack.Screen name="mascota" options={{ title: 'Mi icono' }} />
          <Stack.Screen name="fondos" options={{ title: 'Fondo de la app' }} />
          <Stack.Screen name="comunidad" options={{ title: 'Comunidad' }} />
          <Stack.Screen name="tarjeta" options={{ title: 'Reservar y avisar' }} />
          <Stack.Screen name="diario" options={{ title: 'Diario de síntomas' }} />
          <Stack.Screen name="opinar" options={{ title: 'Cuenta tu experiencia' }} />
        </Stack>
    </>
  );
}
