import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Text } from './Texto';
import Icono from './Icono';
import { colors, radius, sombra } from '../theme';

/** Confirmación que sube desde abajo y se va sola, sin interrumpir. */
export default function AvisoFlotante({ texto, onFin }: { texto: string; onFin: () => void }) {
  const [entrada] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animar = (a: number) => Animated.spring(entrada, { toValue: a, useNativeDriver: true, speed: 18, bounciness: 7 });
    animar(1).start();
    const t = setTimeout(() => animar(0).start(onFin), 2600);
    return () => clearTimeout(t);
  }, [entrada, onFin]);

  return (
    <Animated.View
      style={[
        styles.caja,
        { opacity: entrada, transform: [{ translateY: entrada.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }] },
      ]}
    >
      <Icono nombre="check" tamano={18} color="#fff" grosor={3} />
      <Text style={styles.texto} numberOfLines={2}>
        {texto}
      </Text>
      <Pressable onPress={() => router.push('/lista')} hitSlop={10}>
        <Text style={styles.enlace}>Ver lista</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  caja: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 110,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.accentDeep,
    borderRadius: radius.lg,
    padding: 14,
    ...sombra,
  },
  texto: { flex: 1, color: '#fff', fontSize: 13, fontWeight: '600' },
  enlace: { color: colors.logoClaro, fontSize: 13, fontWeight: '800' },
});
