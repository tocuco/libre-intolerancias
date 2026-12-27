import { useEffect, useRef, useState } from 'react';
import { Keyboard, View } from 'react-native';

/**
 * Pantalla cuyo pie (la barra de búsqueda) sube con el teclado. Mide cuánto la tapa de verdad, así
 * funciona tanto si el sistema encoge la ventana como si el teclado se dibuja encima.
 */
export default function SobreTeclado({ children }: { children: React.ReactNode }) {
  const caja = useRef<React.ComponentRef<typeof View>>(null);
  const [hueco, setHueco] = useState(0);

  useEffect(() => {
    const abrir = Keyboard.addListener('keyboardDidShow', (e) => {
      caja.current?.measureInWindow((_x: number, y: number, _w: number, alto: number) => setHueco(Math.max(0, y + alto - e.endCoordinates.screenY)));
    });
    const cerrar = Keyboard.addListener('keyboardDidHide', () => setHueco(0));
    return () => {
      abrir.remove();
      cerrar.remove();
    };
  }, []);

  return (
    <View ref={caja} collapsable={false} style={{ flex: 1 }}>
      <View style={{ flex: 1, paddingBottom: hueco }}>{children}</View>
    </View>
  );
}
