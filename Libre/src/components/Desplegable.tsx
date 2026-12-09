import { useState, ReactNode } from 'react';
import { LayoutAnimation, Platform, UIManager, View, StyleSheet } from 'react-native';
import { Text } from './Texto';
import SoftPressable from './SoftPressable';
import Icono, { NombreIcono } from './Icono';
import { colors, fuente, radius, sombraSuave } from '../theme';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/**
 * Sección plegable: la cabecera muestra icono, título y un resumen de lo elegido, así se ve
 * todo de un vistazo sin bajar por la pantalla. Se abre y cierra con un toque.
 */
export default function Desplegable({
  titulo,
  resumen,
  icono,
  abierto = false,
  children,
}: {
  titulo: string;
  resumen?: string;
  icono: NombreIcono;
  abierto?: boolean;
  children: ReactNode;
}) {
  const [abierta, setAbierta] = useState(abierto);
  return (
    <View style={styles.caja}>
      <SoftPressable
        style={styles.cabecera}
        escala={0.99}
        haptica
        onPress={() => {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          setAbierta((v) => !v);
        }}
      >
        <View style={styles.icono}>
          <Icono nombre={icono} tamano={20} color={colors.accentDeep} grosor={2} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.titulo}>{titulo}</Text>
          {!!resumen && !abierta && (
            <Text style={styles.resumen} numberOfLines={1}>
              {resumen}
            </Text>
          )}
        </View>
        <View style={{ transform: [{ rotate: abierta ? '90deg' : '0deg' }] }}>
          <Icono nombre="chevron" tamano={18} color={colors.textMuted} grosor={2.2} />
        </View>
      </SoftPressable>
      {abierta && <View style={styles.cuerpo}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { backgroundColor: colors.card, borderRadius: radius.xl, marginBottom: 10, overflow: 'hidden', ...sombraSuave },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  icono: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titulo: { fontSize: 15, fontFamily: fuente.semibold, color: colors.textDark },
  resumen: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  cuerpo: { paddingHorizontal: 14, paddingBottom: 16 },
});
