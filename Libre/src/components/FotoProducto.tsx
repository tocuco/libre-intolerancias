import { useState } from 'react';
import { StyleSheet, View, StyleProp, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { Text } from './Texto';
import Flotando from './Flotando';
import type { Producto } from '../data/productos';
import { emojiProducto, tinteProducto } from '../lib/imagenProducto';
import { radius } from '../theme';
import { fotoRecortada, sinRecorteLimpio } from '../lib/fotoRecortada';

/**
 * Foto real si el producto la tiene (Open Food Facts); si no, ilustración con emoji y color de
 * categoría. Usa expo-image con caché en memoria+disco y un fundido suave al aparecer.
 */
export default function FotoProducto({
  producto,
  tamano,
  style,
}: {
  producto: Producto;
  tamano: number | '100%';
  style?: StyleProp<ViewStyle>;
}) {
  const [fallo, setFallo] = useState(false);
  const alto = tamano === '100%' ? 150 : tamano;
  const ancho = tamano;
  // En las listas solo salen fotos limpias; la original con fondo se reserva para la ficha (tamaño '100%')
  const oculta = tamano !== '100%' && sinRecorteLimpio(producto.imagen);
  const conFoto = Boolean(producto.imagen) && !fallo && !oculta;
  // Si la recortada no carga (sin publicar o sin conexión) se vuelve a la foto original
  const [sinRecorte, setSinRecorte] = useState<string | null>(null);
  const recortada = sinRecorte === producto.imagen ? null : fotoRecortada(producto.imagen);

  return (
    <View
      style={[
        styles.caja,
        { width: ancho, height: alto, backgroundColor: conFoto ? '#fff' : tinteProducto(producto.categoria) },
        style,
      ]}
    >
      <Flotando alto={alto}>
      {conFoto ? (
        <Image
          source={recortada ?? producto.imagen}
          recyclingKey={producto.id}
          style={styles.imagen}
          contentFit="contain"
          transition={220}
          cachePolicy="memory-disk"
          onError={() => (recortada ? setSinRecorte(producto.imagen ?? null) : setFallo(true))}
        />
      ) : (
        <Text style={{ fontSize: typeof tamano === 'number' ? tamano * 0.5 : 64 }}>{emojiProducto(producto)}</Text>
      )}
      </Flotando>
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  imagen: { width: '100%', height: '100%' },
});
