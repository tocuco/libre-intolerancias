import { useMemo } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Href, router, usePathname } from 'expo-router';
import * as Haptics from 'expo-haptics';

/** Mismo orden que la barra inferior. */
const PESTANAS = ['/', '/productos', '/tiendas', '/recetas', '/perfil', '/mas'];

/** Deslizar el dedo en horizontal cambia a la pestaña de al lado. */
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
          const actual = PESTANAS.indexOf(ruta);
          const destino = PESTANAS[actual + (e.translationX < 0 ? 1 : -1)];
          if (actual < 0 || !destino) return;
          Haptics.selectionAsync().catch(() => {});
          router.navigate(destino as Href);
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
