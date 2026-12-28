import { View, StyleSheet, ScrollView } from 'react-native';
import { Text } from '../../src/components/Texto';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { usePerfil } from '../../src/lib/PerfilContext';
import Marca from '../../src/components/Marca';
import Avatar from '../../src/components/Avatar';
import Deslizable from '../../src/components/Deslizable';
import SoftPressable from '../../src/components/SoftPressable';
import Icono, { NombreIcono } from '../../src/components/Icono';
import { colors, radius, sombra } from '../../src/theme';

const OPCIONES: { icono: NombreIcono; label: string; ruta: string }[] = [
  { icono: 'heart', label: 'Mi icono', ruta: '/mascota' },
  { icono: 'camera', label: 'Cambiar el fondo', ruta: '/fondos' },
  { icono: 'star', label: 'Comunidad y mis puntos', ruta: '/comunidad' },
  { icono: 'shield', label: 'Tarjeta para el camarero', ruta: '/tarjeta' },
  { icono: 'clock', label: 'Diario de síntomas', ruta: '/diario' },
  { icono: 'user', label: 'Perfiles e intolerancias', ruta: '/perfil' },
  { icono: 'camera', label: 'Leer una etiqueta con la cámara', ruta: '/etiqueta' },
  { icono: 'plus', label: 'Añadir un producto', ruta: '/aportar' },
  { icono: 'list', label: 'Lista de la compra', ruta: '/lista' },
  { icono: 'shield', label: 'Privacidad y aviso legal', ruta: '/privacidad' },
];

export default function MasScreen() {
  const { perfil } = usePerfil();

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Deslizable>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <View style={styles.resumenBox}>
          <View style={styles.resumenAvatar}>
            <Avatar aspecto={perfil} tamano={52} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.resumenTitulo}>Perfil activo: {perfil.nombre}</Text>
            <Text style={styles.resumenTexto}>
              {perfil.intolerancias.length > 0
                ? `${perfil.intolerancias.length} intolerancia(s) configurada(s)`
                : 'Sin intolerancias configuradas todavía'}
            </Text>
          </View>
        </View>

        <View style={styles.lista}>
          {OPCIONES.map((op, idx) => (
            <SoftPressable
              key={op.ruta}
              style={[styles.fila, idx === OPCIONES.length - 1 && { borderBottomWidth: 0 }]}
              onPress={() => router.push(op.ruta as never)}
              escala={0.98}
              haptica
            >
              <View style={styles.filaIcono}>
                <Icono nombre={op.icono} tamano={20} color={colors.accentDeep} grosor={2} />
              </View>
              <Text style={styles.filaTexto}>{op.label}</Text>
              <Icono nombre="chevron" tamano={18} color={colors.textMuted} grosor={2.2} />
            </SoftPressable>
          ))}
        </View>

        <View style={styles.avisoBox}>
          <View style={{ alignSelf: 'center', marginBottom: 10 }}>
            <Marca tamano={40} />
          </View>
          <Text style={styles.avisoTexto}>
            Libre es una herramienta de apoyo informativo. La información es orientativa: comprueba
            siempre la etiqueta y pregunta en el restaurante.
          </Text>
          <Text style={[styles.avisoTexto, { marginTop: 12 }]}>
            Datos de productos: © colaboradores de Open Food Facts, licencia ODbL. Fotos: licencia
            CC BY-SA. Precios: Open Prices (Open Food Facts), licencia ODbL. Los supermercados se
            indican según datos aportados por la comunidad y pueden no estar actualizados. Esta app
            es independiente y no está afiliada a ningún supermercado.
          </Text>
        </View>
      </ScrollView>
      </Deslizable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'transparent' },
  contenido: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 30 },
  resumenBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.lg,
    padding: 10,
    marginBottom: 10,
  },
  resumenAvatar: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  resumenAvatarEmoji: { fontSize: 26, lineHeight: 32 },
  resumenTitulo: { color: colors.accentDeep, fontWeight: '800', fontSize: 15 },
  resumenTexto: { color: colors.accentDeep, fontSize: 13, marginTop: 4, opacity: 0.85 },
  lista: { backgroundColor: colors.card, ...sombra, borderRadius: radius.lg, paddingHorizontal: 14 },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  filaIcono: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filaTexto: { flex: 1, fontSize: 14, color: colors.textDark, fontWeight: '600' },
  avisoBox: { marginTop: 20 },
  avisoTexto: { fontSize: 12, color: colors.textMutedOnDark, textAlign: 'center', lineHeight: 17 },
});
