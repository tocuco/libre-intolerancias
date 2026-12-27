import { Pressable, StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import Icono from './Icono';
import { colors, fuente, sombra } from '../theme';

/** Buscador grande y rectangular, pensado para el pie de pantalla (al alcance del pulgar). */
export default function BarraBusqueda({ value, onChangeText, ...resto }: TextInputProps) {
  return (
    <View style={styles.caja}>
      <Icono nombre="search" tamano={26} color={colors.accent} grosor={2.4} />
      <TextInput
        {...resto}
        value={value}
        onChangeText={onChangeText}
        returnKeyType="search"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
      />
      {value ? (
        <Pressable onPress={() => onChangeText?.('')} hitSlop={14} accessibilityLabel="Borrar búsqueda">
          <Icono nombre="close" tamano={20} color={colors.textMuted} grosor={2.4} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  caja: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    borderRadius: 18,
    paddingHorizontal: 18,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.accent,
    borderBottomWidth: 5,
    ...sombra,
  },
  input: { flex: 1, paddingVertical: 14, fontSize: 18, color: colors.textDark, fontFamily: fuente.medium },
});
