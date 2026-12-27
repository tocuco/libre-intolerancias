import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './Texto';
import Mascota from './Mascota';
import { useMascota } from '../lib/MascotaContext';
import { usePerfil } from '../lib/PerfilContext';
import { nombreAvatar } from './Avatar';
import { colors, fuente, radius, sombra } from '../theme';

/** Aviso breve con la mascota que aparece abajo tras una acción (fuera del inicio, donde ya se ve grande). */
export default function ReaccionFlotante() {
  const { mensaje, pulso, config } = useMascota();
  const { perfil } = usePerfil();
  const ruta = usePathname();
  const insets = useSafeAreaInsets();
  const v = useRef(new Animated.Value(0)).current;
  const visible = !!mensaje && config.burbuja && ruta !== '/';

  useEffect(() => {
    Animated.timing(v, { toValue: visible ? 1 : 0, duration: visible ? 260 : 200, useNativeDriver: true }).start();
  }, [visible, pulso, v]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.caja,
        {
          bottom: insets.bottom + 16,
          opacity: v,
          transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
        },
      ]}
    >
      <Mascota valor={perfil.avatar} tamano={54} />
      <View style={{ flex: 1 }}>
        <Text style={styles.nombre}>{config.nombre || nombreAvatar(perfil.avatar)}</Text>
        <Text style={styles.texto}>{mensaje}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  caja: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    paddingVertical: 10,
    paddingHorizontal: 14,
    ...sombra,
  },
  nombre: { fontSize: 11.5, fontFamily: fuente.semibold, color: colors.accentDeep },
  texto: { fontSize: 13.5, color: colors.textDark, lineHeight: 19 },
});
