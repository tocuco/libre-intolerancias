import { ReactNode, useEffect, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Ellipse } from 'react-native-svg';

/** Hace flotar suavemente lo que contiene, con una sombra pequeña en el suelo que encoge al subir. */
export default function Flotando({ alto, children }: { alto: number; children: ReactNode }) {
  const [sube] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const paso = (toValue: number) =>
      Animated.timing(sube, { toValue, duration: 1700, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
    const bucle = Animated.loop(Animated.sequence([paso(1), paso(0)]));
    // Cada uno empieza en un momento distinto para que no vayan todos a la vez
    const t = setTimeout(() => bucle.start(), Math.random() * 900);
    return () => {
      clearTimeout(t);
      bucle.stop();
    };
  }, [sube]);
  const recorrido = Math.max(3, alto * 0.05);
  return (
    <View style={{ width: '100%', height: '100%', alignItems: 'center' }}>
      <Animated.View
        style={{
          position: 'absolute',
          bottom: alto * 0.02,
          transform: [{ scaleX: sube.interpolate({ inputRange: [0, 1], outputRange: [1, 0.72] }) }],
        }}
      >
        <Svg width={alto * 0.6} height={Math.max(6, alto * 0.09)} viewBox="0 0 100 20" preserveAspectRatio="none">
          {/* Dos óvalos superpuestos: el borde queda difuminado */}
          <Ellipse cx={50} cy={10} rx={46} ry={9} fill="#2D233C" opacity={0.07} />
          <Ellipse cx={50} cy={10} rx={30} ry={5.5} fill="#2D233C" opacity={0.1} />
        </Svg>
      </Animated.View>
      <Animated.View
        style={{
          width: '100%',
          height: '86%',
          marginTop: '4%',
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ translateY: sube.interpolate({ inputRange: [0, 1], outputRange: [0, -recorrido] }) }],
        }}
      >
        {children}
      </Animated.View>
    </View>
  );
}
