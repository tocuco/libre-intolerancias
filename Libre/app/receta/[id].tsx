import { View, StyleSheet, ScrollView } from 'react-native';
import { Text } from '../../src/components/Texto';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { RECETAS, esGenerada } from '../../src/data/recetas';
import { useListaCompra } from '../../src/lib/ListaCompraContext';
import SoftPressable from '../../src/components/SoftPressable';
import Icono from '../../src/components/Icono';
import PasoAnimado from '../../src/components/PasoAnimado';
import { colors, radius, sombra, fuente } from '../../src/theme';

export default function RecetaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { añadirItems } = useListaCompra();
  const receta = RECETAS.find((r) => r.id === id);

  if (!receta) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.vacio}>No se ha encontrado esta receta.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <View style={styles.cabecera}>
          <View style={styles.foto}>
            <Text style={styles.emoji}>{receta.emoji}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.nombre}>{receta.nombre}</Text>
            <Text style={styles.meta}>
              {receta.tiempoMin} min · {receta.dificultad} · {receta.costeAprox} · {receta.personasBase} pers.
            </Text>
          </View>
        </View>

        {esGenerada(receta) && (
          <Text style={styles.aviso}>
            Combinación creada automáticamente, sin probar en cocina. Revisa las etiquetas de lo que uses.
          </Text>
        )}

        <View style={styles.seccionBox}>
          <View style={styles.seccionCab}>
            <Icono nombre="list" tamano={16} color={colors.accent} grosor={2.1} />
            <Text style={styles.seccionTitulo}>Ingredientes</Text>
          </View>
          {receta.ingredientes.map((ing, i) => (
            <Text key={i} style={styles.texto}>• {ing}</Text>
          ))}
        </View>

        <View style={styles.seccionBox}>
          <View style={styles.seccionCab}>
            <Icono nombre="pot" tamano={16} color={colors.accent} grosor={2.1} />
            <Text style={styles.seccionTitulo}>Preparación</Text>
          </View>
          {receta.preparacion.map((paso, i) => (
            <View key={i} style={styles.paso}>
              <PasoAnimado paso={paso} />
              <View style={styles.pasoFila}>
                <View style={styles.numero}>
                  <Text style={styles.numeroTexto}>{i + 1}</Text>
                </View>
                <Text style={[styles.texto, { flex: 1 }]}>{paso}</Text>
              </View>
            </View>
          ))}
        </View>

        <SoftPressable
          style={styles.boton}
          haptica
          onPress={() => {
            añadirItems(receta.ingredientes, receta.nombre);
          }}
        >
          <Icono nombre="plus" tamano={18} color="#fff" grosor={2.4} />
          <Text style={styles.botonTexto}>Añadir ingredientes a la lista</Text>
        </SoftPressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'transparent' },
  contenido: { paddingHorizontal: 16, paddingBottom: 30 },
  aviso: { fontSize: 11.5, color: colors.textMuted, marginBottom: 8 },
  vacio: { textAlign: 'center', color: colors.textMutedOnDark, marginTop: 40 },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  foto: { width: 56, height: 56, borderRadius: radius.md, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 26, lineHeight: 34 },
  nombre: { fontSize: 17, fontFamily: fuente.titulo, color: colors.textOnDark },
  meta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  seccionBox: { marginTop: 10, backgroundColor: colors.card, ...sombra, borderRadius: radius.lg, padding: 14 },
  seccionCab: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  seccionTitulo: { fontSize: 15, fontWeight: '800', color: colors.textOnDark },
  texto: { fontSize: 14, color: colors.textDark, lineHeight: 22 },
  paso: { marginBottom: 16, gap: 8 },
  pasoFila: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  numero: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  numeroTexto: { color: '#fff', fontSize: 14, fontWeight: '800' },
  boton: {
    marginTop: 24,
    flexDirection: 'row',
    gap: 9,
    backgroundColor: colors.accent,
    borderRadius: radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    ...sombra,
  },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
