import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Text } from './Texto';
import SoftPressable from './SoftPressable';
import FotoProducto from './FotoProducto';
import type { Producto } from '../data/productos';
import { alternativasAptas } from '../lib/catalogoOff';
import { guardarEnCache } from '../lib/productCache';
import type { Perfil } from '../lib/perfil';
import { colors, radius, sombraSuave } from '../theme';

/** Fila de productos parecidos que sí encajan, para fichas que no sirven al perfil. */
export default function Alternativas({ producto, perfil }: { producto: Producto; perfil: Perfil }) {
  const lista = useMemo(
    () => alternativasAptas(producto, perfil.intolerancias, perfil.dietas, perfil.toleraSinLactosa),
    [producto, perfil]
  );
  if (lista.length === 0) return null;

  return (
    <View style={styles.bloque}>
      <Text style={styles.titulo}>Prueba mejor con estos</Text>
      <Text style={styles.nota}>Parecidos y sin lo tuyo según su ficha. Comprueba siempre la etiqueta.</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.fila}>
        {lista.map((p) => (
          <SoftPressable
            key={p.id}
            style={styles.tarjeta}
            haptica
            onPress={() => {
              guardarEnCache(p);
              router.push({ pathname: '/producto/[id]', params: { id: p.id } });
            }}
          >
            <FotoProducto producto={p} tamano={110} />
            <Text style={styles.nombre} numberOfLines={2}>
              {p.nombre}
            </Text>
          </SoftPressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bloque: { marginTop: 18 },
  titulo: { fontSize: 16, fontWeight: '700', color: colors.textDark },
  nota: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  fila: { gap: 10, paddingVertical: 10 },
  tarjeta: { width: 130, padding: 10, borderRadius: radius.lg, backgroundColor: colors.card, ...sombraSuave },
  nombre: { fontSize: 12, color: colors.textDark, marginTop: 6 },
});
