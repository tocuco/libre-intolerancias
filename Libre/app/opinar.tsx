import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Keyboard, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import * as Location from 'expo-location';
import { Text } from '../src/components/Texto';
import BarraBusqueda from '../src/components/BarraBusqueda';
import SobreTeclado from '../src/components/SobreTeclado';
import SoftPressable from '../src/components/SoftPressable';
import Estrellas from '../src/components/Estrellas';
import Icono from '../src/components/Icono';
import { RestauranteResumen, buscarRestaurantes, cargarRestaurantes } from '../src/lib/comunidad';
import { distanciaKm } from '../src/lib/supermercados';
import { VIEWBOX_LANZAMIENTO } from '../src/config';
import { colors, fuente, radius } from '../src/theme';

type Punto = { lat: number; lon: number };

/** Elegir el sitio donde se ha estado para ponerle estrellas y contar la experiencia. */
export default function OpinarScreen() {
  const [centro, setCentro] = useState<Punto | null>(null);
  const [sinGps, setSinGps] = useState(false);
  const [texto, setTexto] = useState('');
  const [sitios, setSitios] = useState<RestauranteResumen[] | null>(null);
  const [buscado, setBuscado] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return setSinGps(true);
        // Sin señal de GPS no se deja la pantalla esperando para siempre
        const pos = await Promise.race([
          Location.getLastKnownPositionAsync().then((p) => p ?? Location.getCurrentPositionAsync({})),
          new Promise<null>((r) => setTimeout(() => r(null), 8000)),
        ]);
        if (!pos) return setSinGps(true);
        setCentro({ lat: pos.coords.latitude, lon: pos.coords.longitude });
      } catch {
        setSinGps(true);
      }
    })();
  }, []);

  const cercanos = useCallback(async (p: Punto) => {
    const lista = await cargarRestaurantes(
      { norte: p.lat + 0.012, sur: p.lat - 0.012, este: p.lon + 0.015, oeste: p.lon - 0.015 },
      true
    ).catch(() => []);
    const km = (r: RestauranteResumen) => distanciaKm(p.lat, p.lon, r.lat, r.lon);
    setSitios([...lista].sort((a, b) => km(a) - km(b)).slice(0, 40));
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (centro && !buscado) cercanos(centro);
    }, [centro, buscado, cercanos])
  );

  /** Primero como nombre de restaurante; si no hay ninguno, como ciudad o barrio. */
  async function buscar() {
    const q = texto.trim();
    if (!q) return;
    Keyboard.dismiss();
    setBuscado(q);
    setSitios(null);
    const base = centro ?? { lat: 40.4168, lon: -3.7038 };
    try {
      const porNombre = await buscarRestaurantes(q, base.lat, base.lon);
      if (porNombre.length > 0) return setSitios(porNombre);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=es&viewbox=${VIEWBOX_LANZAMIENTO}&q=${encodeURIComponent(q)}`,
        { headers: { 'User-Agent': 'app-intolerancias/1.0' } }
      );
      const r = await res.json();
      if (!r[0]) return setSitios([]);
      await cercanos({ lat: Number(r[0].lat), lon: Number(r[0].lon) });
    } catch {
      setSitios([]);
    }
  }

  function cambiarTexto(t: string) {
    setTexto(t);
    if (!t) {
      setBuscado('');
      if (centro) cercanos(centro);
      else setSitios(null);
    }
  }

  const titulo = buscado ? `Resultados de "${buscado}"` : centro ? 'Cerca de ti' : '¿Dónde has estado?';

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <SobreTeclado>
        <FlatList
          data={sitios ?? []}
          keyExtractor={(r) => r.id}
          contentContainerStyle={styles.lista}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={<Text style={styles.titulo}>{titulo}</Text>}
          ListEmptyComponent={
            sitios === null && (buscado || (centro === null && !sinGps)) ? (
              <ActivityIndicator color={colors.accent} style={{ marginTop: 30 }} />
            ) : (
              <Text style={styles.vacio}>
                {buscado ? 'No lo encontramos. Puedes añadirlo tú.' : 'Escribe abajo el nombre del sitio o tu ciudad.'}
              </Text>
            )
          }
          renderItem={({ item }) => (
            <SoftPressable
              style={styles.fila}
              haptica
              onPress={() => router.push({ pathname: '/restaurante/[id]', params: { id: item.id, resena: '1' } })}
            >
              <View style={styles.icono}>
                <Icono nombre="pot" tamano={26} color={colors.accentDeep} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.nombre} numberOfLines={2}>{item.nombre}</Text>
                <Text style={styles.meta} numberOfLines={1}>
                  {[item.tipo_cocina, item.direccion, item.ciudad].filter(Boolean).join(' · ')}
                </Text>
                {item.num_valoraciones > 0 && <Estrellas valor={item.media_estrellas} tam={14} />}
              </View>
              <Icono nombre="chevron" tamano={20} color={colors.textMuted} grosor={2.4} />
            </SoftPressable>
          )}
        />
        <View style={styles.pie}>
          <SoftPressable
            style={styles.anadir}
            haptica
            onPress={() => router.push({ pathname: '/restaurante/nuevo', params: { nombre: buscado } })}
          >
            <Icono nombre="plus" tamano={20} color="#fff" grosor={2.8} />
            <Text style={styles.anadirTexto}>No está: añadirlo</Text>
          </SoftPressable>
          <View style={{ flexDirection: 'row' }}>
            <BarraBusqueda placeholder="Nombre o ciudad" value={texto} onChangeText={cambiarTexto} onSubmitEditing={buscar} />
          </View>
        </View>
      </SobreTeclado>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'transparent' },
  lista: { paddingHorizontal: 16, paddingBottom: 16 },
  titulo: { fontSize: 17, fontFamily: fuente.titulo, color: colors.textDark, marginBottom: 12, paddingRight: 70 },
  vacio: { fontSize: 15, textAlign: 'center', color: colors.textMuted, marginTop: 30 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFFFFF', borderRadius: radius.lg, padding: 14, marginBottom: 10 },
  icono: { width: 50, height: 50, borderRadius: radius.md, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  nombre: { fontSize: 16, fontWeight: '800', color: colors.textDark },
  meta: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  pie: { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 8, gap: 10 },
  anadir: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#D4607F', borderRadius: radius.pill, paddingVertical: 13 },
  anadirTexto: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
