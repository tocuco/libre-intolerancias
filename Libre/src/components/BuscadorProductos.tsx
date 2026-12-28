import { useState } from 'react';
import { Keyboard, View } from 'react-native';
import { router } from 'expo-router';
import BarraBusqueda from './BarraBusqueda';

/** Buscador de productos para el pie de una pantalla: abre los resultados. Vacío, abre el catálogo. */
export default function BuscadorProductos() {
  const [texto, setTexto] = useState('');
  return (
    <View style={{ flexDirection: 'row' }}>
      <BarraBusqueda
        placeholder="Buscar productos"
        value={texto}
        onChangeText={setTexto}
        onSubmitEditing={() => {
          Keyboard.dismiss();
          // `t` hace que repetir la misma búsqueda vuelva a lanzarla
          router.push({ pathname: '/productos', params: { q: texto.trim(), t: String(Date.now()) } });
          setTexto('');
        }}
      />
    </View>
  );
}
