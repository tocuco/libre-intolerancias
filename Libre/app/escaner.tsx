import { useState, useRef, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Text } from '../src/components/Texto';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { router, useFocusEffect } from 'expo-router';
import { buscarProductoPorCodigoBarras } from '../src/data/productos';
import { buscarEnOpenFoodFacts } from '../src/lib/openFoodFacts';
import { guardarEnCache } from '../src/lib/productCache';
import { buscarAportacion } from '../src/lib/comunidad';
import { productoDeAportacion } from '../src/lib/productoAportado';
import { productoDelCatalogo } from '../src/lib/catalogoOff';
import { usePerfil } from '../src/lib/PerfilContext';
import SelectorPerfil from '../src/components/SelectorPerfil';
import SoftPressable from '../src/components/SoftPressable';
import Icono from '../src/components/Icono';
import { colors, radius } from '../src/theme';

export default function EscanerScreen() {
  const [permiso, solicitarPermiso] = useCameraPermissions();
  const [buscando, setBuscando] = useState(false);
  const escaneado = useRef(false);
  const { perfil } = usePerfil();

  // Solo se vuelve a leer cuando esta pantalla está otra vez delante
  useFocusEffect(
    useCallback(() => {
      escaneado.current = false;
    }, [])
  );

  async function onBarcodeScanned(resultado: BarcodeScanningResult) {
    if (escaneado.current) return;
    escaneado.current = true;
    setBuscando(true);

    const codigo = resultado.data;
    const local = buscarProductoPorCodigoBarras(codigo);
    if (local) {
      setBuscando(false);
      router.push(`/producto/${local.id}`);
      return;
    }

    try {
      // Sin cobertura en el súper, al menos queda el catálogo que lleva la app
      let remoto = (await buscarEnOpenFoodFacts(codigo).catch(() => null)) ?? productoDelCatalogo(codigo);
      // Si no está, o está sin ingredientes, se mira si algún usuario lo ha añadido
      if (!remoto || remoto.datosIncompletos) {
        const aportado = await buscarAportacion(codigo);
        if (aportado) remoto = productoDeAportacion(aportado);
      }
      if (remoto) {
        guardarEnCache(remoto);
        router.push(`/producto/${remoto.id}`);
      } else {
        router.push({ pathname: '/producto/no-encontrado', params: { codigo } });
      }
    } catch {
      escaneado.current = false;
    } finally {
      setBuscando(false);
    }
  }

  if (!permiso) {
    return (
      <SafeAreaView style={styles.centro}>
        <ActivityIndicator color={colors.accent} />
      </SafeAreaView>
    );
  }

  if (!permiso.granted) {
    return (
      <SafeAreaView style={styles.centro}>
        <View style={styles.permisoIcono}>
          <Icono nombre="barcode" tamano={34} color={colors.accent} grosor={2} />
        </View>
        <Text style={styles.texto}>Libre necesita acceso a la cámara para escanear productos.</Text>
        <SoftPressable style={styles.boton} onPress={solicitarPermiso} haptica>
          <Text style={styles.botonTexto}>Dar permiso</Text>
        </SoftPressable>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.contenedor}>
      <CameraView
        style={StyleSheet.absoluteFill}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128'],
        }}
        onBarcodeScanned={onBarcodeScanned}
      />
      <View style={styles.overlay} pointerEvents="none">
        <View style={styles.marco} />
        <Text style={styles.instruccion}>Apunta al código de barras del producto</Text>
        <Text style={styles.para}>Comprobando para {perfil.nombre}</Text>
        {buscando && <ActivityIndicator color="#fff" style={{ marginTop: 16 }} />}
      </View>
      <View style={styles.perfiles}>
        <SoftPressable style={styles.etiqueta} onPress={() => router.push('/etiqueta')} haptica>
          <Icono nombre="camera" tamano={18} color={colors.accentDeep} />
          <Text style={styles.etiquetaTexto}>¿Sin código? Fotografía los ingredientes</Text>
        </SoftPressable>
        <SelectorPerfil />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#000' },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16, backgroundColor: 'transparent' },
  texto: { textAlign: 'center', color: colors.textOnDark, fontSize: 15 },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marco: {
    width: 240,
    height: 140,
    borderWidth: 3,
    borderColor: colors.accent,
    borderRadius: 16,
  },
  instruccion: { color: '#fff', marginTop: 16, fontSize: 14, fontWeight: '600' },
  para: { color: '#fff', marginTop: 6, fontSize: 13 },
  etiqueta: { flexDirection: 'row', alignSelf: 'center', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderRadius: radius.pill, paddingVertical: 10, paddingHorizontal: 16, marginBottom: 12 },
  etiquetaTexto: { color: colors.accentDeep, fontWeight: '700', fontSize: 13 },
  perfiles: { position: 'absolute', left: 16, right: 16, bottom: 28 },
  permisoIcono: {
    width: 72, height: 72, borderRadius: radius.xl,
    backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center',
  },
  boton: { backgroundColor: colors.accent, borderRadius: radius.lg, paddingVertical: 13, paddingHorizontal: 22 },
  botonTexto: { color: '#fff', fontWeight: '700' },
});
