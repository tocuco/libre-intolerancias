import { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, TextInput, Alert, View, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Text } from '../../src/components/Texto';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import { anadirRestaurante } from '../../src/lib/comunidad';
import { useMascota } from '../../src/lib/MascotaContext';
import SoftPressable from '../../src/components/SoftPressable';
import Icono from '../../src/components/Icono';
import { colors, fuente, radius, sombra } from '../../src/theme';

const TIPOS = ['Restaurante', 'Cafetería', 'Bar', 'Panadería', 'Vegano', 'Sin gluten', 'Sin lactosa', 'Heladería'];

/**
 * Alta de restaurante. La posición del pin se toma del GPS; si no hay permiso o falla, se
 * intenta geocodificar "dirección, ciudad" con Nominatim (OpenStreetMap) al guardar.
 * Se puede llegar con lat/lon ya fijados (p. ej. desde el punto donde se tocó el mapa).
 */
export default function NuevoRestauranteScreen() {
  const { reaccionar } = useMascota();
  const params = useLocalSearchParams<{ lat?: string; lon?: string; nombre?: string }>();

  const [nombre, setNombre] = useState(params.nombre ?? '');
  const [direccion, setDireccion] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [tipoCocina, setTipoCocina] = useState('');
  const [telefono, setTelefono] = useState('');
  const [web, setWeb] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(
    params.lat && params.lon ? { lat: Number(params.lat), lon: Number(params.lon) } : null
  );
  const [estadoGps, setEstadoGps] = useState(params.lat ? 'Ubicación fijada desde el mapa.' : 'Obteniendo tu ubicación…');
  const [guardando, setGuardando] = useState(false);
  const [masDatos, setMasDatos] = useState(false);

  useEffect(() => {
    if (coords) return;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setEstadoGps('Sin permiso de ubicación: se usará la dirección que escribas.');
          return;
        }
        const pos = await Location.getCurrentPositionAsync({});
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setEstadoGps('Se usará tu ubicación actual como sitio del restaurante.');
      } catch {
        setEstadoGps('No se pudo obtener el GPS: se usará la dirección que escribas.');
      }
    })();
  }, [coords]);

  async function geocodificar(): Promise<{ lat: number; lon: number } | null> {
    const q = [direccion, ciudad].filter(Boolean).join(', ').trim();
    if (!q) return null;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=es&q=${encodeURIComponent(q)}`
      );
      const r = await res.json();
      if (r[0]) return { lat: Number(r[0].lat), lon: Number(r[0].lon) };
    } catch {
      // se maneja abajo
    }
    return null;
  }

  async function guardar() {
    if (nombre.trim().length < 2) {
      Alert.alert('Falta el nombre', 'Escribe el nombre del restaurante.');
      return;
    }
    setGuardando(true);
    try {
      const pos = coords ?? (await geocodificar());
      if (!pos) {
        setGuardando(false);
        Alert.alert(
          'No se pudo situar el restaurante',
          'Activa la ubicación o escribe la dirección y la ciudad para poder colocarlo en el mapa.'
        );
        return;
      }
      const id = await anadirRestaurante({
        nombre: nombre.trim(),
        direccion: direccion.trim() || undefined,
        ciudad: ciudad.trim() || undefined,
        lat: pos.lat,
        lon: pos.lon,
        tipo_cocina: tipoCocina.trim() || undefined,
        telefono: telefono.trim() || undefined,
        sitio_web: web.trim() || undefined,
      });
      reaccionar('sitio_nuevo');
      // Se abre directamente el formulario de estrellas
      router.replace({ pathname: '/restaurante/[id]', params: { id, resena: '1' } });
    } catch {
      Alert.alert('Ups', 'No se pudo guardar el restaurante. Inténtalo en un momento.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <Text style={styles.titulo}>Añade un sitio</Text>
        <Text style={styles.sub}>Solo necesitamos el nombre. Lo demás es opcional.</Text>

        <View style={styles.ubicacion}>
          <Icono nombre="pin" tamano={20} color={colors.accent} />
          <Text style={styles.estado}>{estadoGps}</Text>
        </View>

        <Campo etiqueta="¿Cómo se llama?" valor={nombre} onChange={setNombre} placeholder="Ej: La Tavola Sin Gluten" max={80} />

        <Text style={styles.etiqueta}>¿Qué tipo de sitio es?</Text>
        <View style={styles.chips}>
          {TIPOS.map((t) => {
            const activo = tipoCocina === t;
            return (
              <SoftPressable
                key={t}
                style={[styles.chip, activo && styles.chipActivo]}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setTipoCocina(activo ? '' : t);
                }}
              >
                <Text style={[styles.chipTexto, activo && { color: '#fff' }]}>{t}</Text>
              </SoftPressable>
            );
          })}
        </View>

        <Pressable style={styles.mas} onPress={() => setMasDatos((v) => !v)}>
          <Text style={styles.masTexto}>{masDatos ? 'Ocultar más datos' : 'Añadir dirección, teléfono o web (opcional)'}</Text>
        </Pressable>
        {masDatos && (
          <>
            <Campo etiqueta="Dirección" valor={direccion} onChange={setDireccion} placeholder="Calle y número" max={160} />
            <Campo etiqueta="Ciudad" valor={ciudad} onChange={setCiudad} placeholder="Ej: Barcelona" max={80} />
            <Campo etiqueta="Teléfono" valor={telefono} onChange={setTelefono} placeholder="Opcional" max={30} keyboard="phone-pad" />
            <Campo etiqueta="Sitio web" valor={web} onChange={setWeb} placeholder="https://…" max={200} keyboard="url" />
          </>
        )}

        <Text style={styles.ayuda}>
          Si estás en el local, el pin quedará donde estás. Después podrás ponerle estrellas y contar tu experiencia.
        </Text>

        <SoftPressable style={[styles.boton, guardando && { opacity: 0.6 }]} onPress={guardar} disabled={guardando} haptica>
          <Icono nombre="check" tamano={18} color="#fff" grosor={2.6} />
          <Text style={styles.botonTexto}>{guardando ? 'Guardando…' : 'Añadir y valorar'}</Text>
        </SoftPressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Campo({
  etiqueta,
  valor,
  onChange,
  placeholder,
  max,
  keyboard,
}: {
  etiqueta: string;
  valor: string;
  onChange: (t: string) => void;
  placeholder: string;
  max: number;
  keyboard?: 'phone-pad' | 'url';
}) {
  return (
    <>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <TextInput
        style={styles.input}
        value={valor}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        maxLength={max}
        keyboardType={keyboard === 'phone-pad' ? 'phone-pad' : 'default'}
        autoCapitalize={keyboard === 'url' ? 'none' : 'sentences'}
      />
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'transparent' },
  contenido: { padding: 20, paddingBottom: 60 },
  titulo: { fontSize: 22, fontFamily: fuente.titulo, color: colors.textOnDark },
  sub: { fontSize: 14, color: colors.textMutedOnDark, marginTop: 4 },
  ubicacion: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.accentSoft, borderRadius: radius.md, padding: 12, marginTop: 16 },
  estado: { flex: 1, fontSize: 13, color: colors.accentDeep },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: colors.borderOnDark, backgroundColor: colors.card },
  chipActivo: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipTexto: { color: colors.textOnDark, fontSize: 13, fontWeight: '600' },
  mas: { marginTop: 18, paddingVertical: 6 },
  masTexto: { color: colors.accentDeep, fontSize: 14, fontWeight: '700' },
  etiqueta: { fontSize: 14, fontWeight: '700', color: colors.textOnDark, marginTop: 16, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: colors.borderOnDark,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.card,
    ...sombra,
    fontSize: 15,
    fontFamily: fuente.regular,
    color: colors.textDark,
  },
  ayuda: { fontSize: 12, color: colors.textMutedOnDark, marginTop: 16, lineHeight: 18 },
  boton: {
    marginTop: 20,
    flexDirection: 'row',
    gap: 9,
    backgroundColor: colors.accent,
    borderRadius: radius.lg,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    ...sombra,
  },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
