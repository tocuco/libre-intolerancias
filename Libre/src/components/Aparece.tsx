import { useEffect, useRef } from 'react';
import { Animated, StyleProp, ViewStyle } from 'react-native';

/** Entrada suave: aparece con fundido y un pequeño desplazamiento hacia arriba. */
export default function Aparece({
  children,
  retraso = 0,
  style,
}: {
  children: React.ReactNode;
  retraso?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const valor = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(valor, { toValue: 1, delay: retraso, speed: 11, bounciness: 9, useNativeDriver: true }).start();
  }, [valor, retraso]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: valor,
          transform: [
            { translateY: valor.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
            { scale: valor.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
