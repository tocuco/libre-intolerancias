import { useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme';
import { sonar, Sonido } from '../lib/sonido';

const ESTRELLA = 'M12 2.800l2.700 5.700 6.200.8-4.600 4.300 1.200 6.200L12 16.700 6.500 19.800l1.200-6.200L3.100 9.300l6.200-.8Z';

/** Una estrella dibujada (no depende de la tipografía, así se ve en todos los móviles). */
export function Estrella({ tam = 16, llena, color = '#F5B301' }: { tam?: number; llena: boolean; color?: string }) {
  return (
    <Svg width={tam} height={tam} viewBox="0 0 24 24">
      <Path
        d={ESTRELLA}
        fill={llena ? color : '#fff'}
        stroke={llena ? '#D99A00' : colors.border}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function Pulsable({ n, valor, tam, onChange }: { n: number; valor: number; tam: number; onChange: (n: number) => void }) {
  const k = useRef(new Animated.Value(1)).current;
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        sonar(`estrella${n}` as Sonido);
        Animated.sequence([
          Animated.timing(k, { toValue: 1.55, duration: 110, useNativeDriver: true }),
          Animated.spring(k, { toValue: 1, friction: 4, useNativeDriver: true }),
        ]).start();
        onChange(n);
      }}
      hitSlop={6}
      style={{ paddingHorizontal: 4, paddingVertical: 2 }}
    >
      <Animated.View style={{ transform: [{ scale: k }] }}>
        <Estrella tam={tam} llena={n <= Math.round(valor)} />
      </Animated.View>
    </Pressable>
  );
}

/** Fila de cinco estrellas; si se pasa onChange se pueden tocar para puntuar. */
export default function Estrellas({ valor, onChange, tam = 16 }: { valor: number; onChange?: (n: number) => void; tam?: number }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <Pulsable key={n} n={n} valor={valor} tam={tam} onChange={onChange} />
        ) : (
          <View key={n} style={{ paddingHorizontal: 1 }}>
            <Estrella tam={tam} llena={n <= Math.round(valor)} />
          </View>
        )
      )}
    </View>
  );
}
