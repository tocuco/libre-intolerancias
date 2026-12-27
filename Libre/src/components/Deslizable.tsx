import { useMemo } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { router, usePathname } from 'expo-router';
import * as Haptics from 'expo-haptics';

/** Deslizar el dedo hacia la derecha desde cualquier sección vuelve al inicio. */
export default function Deslizable({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const ruta = usePathname();

  const gesto = useMemo(
    () =>
      Gesture.Pan()
        // Solo gestos claramente horizontales, para no estorbar al desplazamiento vertical
        .activeOffsetX([-28, 28])
        .failOffsetY([-16, 16])
        .runOnJS(true)
        .onEnd((e) => {
          if (Math.abs(e.translationX) < 70 && Math.abs(e.velocityX) < 700) return;
          // Deslizar hacia la derecha vuelve al panel de inicio
          if (ruta === '/' || e.translationX < 0) return;
          Haptics.selectionAsync().catch(() => {});
          router.navigate('/');
        }),
    [ruta]
  );

  return (
    <GestureDetector gesture={gesto}>
      <View style={style ?? { flex: 1 }} collapsable={false}>
        {children}
      </View>
    </GestureDetector>
  );
}
