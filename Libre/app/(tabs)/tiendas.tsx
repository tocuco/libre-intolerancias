import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, StyleSheet, ScrollView, Pressable, ActivityIndicator, Keyboard, Linking } from 'react-native';
import { Text } from '../../src/components/Texto';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { WebView as WebViewType, WebViewMessageEvent } from 'react-native-webview';
import * as Location from 'expo-location';
import { router, useFocusEffect, usePathname } from 'expo-router';
import { nombreIntolerancia } from '../../src/data/intolerancias';
import { CADENAS } from '../../src/data/cadenas';
import { PRODUCTOS } from '../../src/data/productos';
import { evaluarCompatibilidad } from '../../src/lib/compatibilidad';
import { usePerfil } from '../../src/lib/PerfilContext';
import { MAPA_HTML } from '../../src/lib/mapaHtml';
import {
  Bounds,
  MAX_SPAN_SUPERS,
  MAX_SPAN_LOCALES,
  Tienda,
  cargarSupermercados,
  distanciaKm,
} from '../../src/lib/supermercados';
import {
  FIABILIDAD_INFO,
  RestauranteResumen,
  buscarRestaurantes,
  cargarRestaurantes,
  fiabilidad,
  textoUltimaOpinion,
} from '../../src/lib/comunidad';
import { ScrollView as Fila } from 'react-native-gesture-handler';
import Aparece from '../../src/components/Aparece';
import SoftPressable from '../../src/components/SoftPressable';
import BarraBusqueda from '../../src/components/BarraBusqueda';
import SobreTeclado from '../../src/components/SobreTeclado';
import Icono from '../../src/components/Icono';
import Corazon from '../../src/components/Corazon';
import { useFavoritos } from '../../src/lib/favoritos';
import { colors, fuente, radius, sombra } from '../../src/theme';
import { VIEWBOX_LANZAMIENTO } from '../../src/config';
import { DietaLocal, MAX_MARCADORES, actualizarZona, resumenZonas } from '../../src/lib/datosLocales';
import { TIENDAS_TIPO } from '../../src/lib/castellano';

// Carga tolerante: si la app instalada no incluye el módulo nativo (falta recompilar),
// la pestaña avisa en vez de tumbar toda la app con una pantalla en blanco.
let WebView: import("react").ComponentType<Record<string, unknown>> | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  WebView = require('react-native-webview').WebView;
} catch {
  WebView = null;
}

// Color del botón de añadir restaurante.
const COLOR_REST = colors.frambuesa;

const FILTROS_DIETA: { id: DietaLocal; texto: string }[] = [
  { id: 'gluten', texto: 'Sin gluten' },
  { id: 'lactosa', texto: 'Sin lactosa' },
  { id: 'vegano', texto: 'Vegano' },
  { id: 'vegetariano', texto: 'Vegetariano' },
];

const cumpleFiltro = (t: Tienda, filtro: string) => {
  if (filtro === 'dietetica') return t.tipo === 'health_food' || t.tipo === 'organic';
  if (filtro === 'panaderia') return t.tipo === 'bakery' || t.tipo === 'pastry';
  const dieta = FILTROS_DIETA.find((d) => d.id === filtro);
  return dieta ? t.dietas?.[dieta.id] === 'apto' : t.cadena.id === filtro;
};

/** Lo del perfil sobre lo que hay datos de locales (el resto solo se puede preguntar allí). */
const necesidades = (intolerancias: string[], dietas: string[]) =>
  FILTROS_DIETA.map((d) => d.id).filter((id) => intolerancias.includes(id) || dietas.includes(id));

/** Declara opciones para todo lo que necesita el perfil. */
const sirve = (flags: Record<string, string> | undefined, pide: string[]) => pide.every((n) => flags?.[n] === 'apto');

/** Tiendas que se pintan a la vez como máximo. */
const MAX_TIENDAS = 1500;

// Etiquetas legibles para las banderas del análisis automático de la web.
const APTO_LABEL: Record<string, string> = {
  gluten: 'Sin gluten', lactosa: 'Sin lactosa', huevo: 'Sin huevo',
  frutos_secos: 'Sin frutos secos', soja: 'Sin soja', vegano: 'Vegano', vegetariano: 'Vegetariano',
};
const colorApto = (e: string) =>
  e === 'apto'
    ? { bg: colors.aptoBg, fg: colors.apto }
    : e === 'no'
      ? { bg: colors.noAptoBg, fg: colors.noApto }
      : { bg: colors.precaucionBg, fg: colors.precaucion };

export default function TiendasScreen() {
  const { perfil } = usePerfil();
  const favoritos = useFavoritos();
  // Los favoritos van en su propia capa: se ven siempre, sin agrupar ni filtrar
  const marcasFavoritos = useMemo(
    () => (favoritos.map((f) => [f.id, f.lat, f.lon, f.nombre.slice(0, 36)])),
    [favoritos]
  );
  const web = useRef<WebViewType>(null);
  const listo = useRef(false);
  const ultimosMarcadores = useRef('');
  const [sinRed, setSinRed] = useState(false);
  const sinRedRef = useRef(false);
  useEffect(() => {
    sinRedRef.current = sinRed;
  }, [sinRed]);
  const [claveMapa, setClaveMapa] = useState(0);
  const reintentarMapa = useCallback(() => {
    listo.current = false;
    ultimosMarcadores.current = '';
    setSinRed(false);
    setClaveMapa((k) => k + 1);
  }, []);
  const abortRef = useRef<AbortController | null>(null);
  // Área ya cargada: moverse dentro de ella no vuelve a leer ni a pintar nada
  const cubierto = useRef<{ clave: string; b: Bounds; span: number } | null>(null);
  const ultimoBounds = useRef<(Bounds & { zoom: number }) | null>(null);

  const [modo, setModo] = useState<'supermercados' | 'restaurantes'>('restaurantes');
  // Se ven siempre todos los locales; los que no tienen información salen en gris claro
  const verTodos = true;
  const [resultados, setResultados] = useState<RestauranteResumen[] | null>(null);
  const [tiendas, setTiendas] = useState<Tienda[]>([]);
  const [restaurantes, setRestaurantes] = useState<RestauranteResumen[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lejos, setLejos] = useState(true);
  const [filtro, setFiltro] = useState<string | null>(null);
  const [dieta, setDieta] = useState<DietaLocal | null>(null);
  // Al entrar en el mapa se ve lo apto para el perfil activo
  const [paraMi, setParaMi] = useState(true);
  const ruta = usePathname();
  useEffect(() => {
    if (ruta !== '/') return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setParaMi(true);
    setDieta(null);
    setFiltro(null);
  }, [ruta]);
  const pide = useMemo(() => necesidades(perfil.intolerancias, perfil.dietas), [perfil.intolerancias, perfil.dietas]);
  const sinDatos = perfil.intolerancias.filter((i) => i !== 'gluten' && i !== 'lactosa');
  const efectiva: DietaLocal | null = paraMi ? (pide[0] ?? null) : dieta;
  const [seleccion, setSeleccion] = useState<Tienda | null>(null);
  const [restSel, setRestSel] = useState<RestauranteResumen | null>(null);
  const [usuario, setUsuario] = useState<{ lat: number; lon: number } | null>(null);
  const [busqueda, setBusqueda] = useState('');

  const visibles = useMemo(
    () =>
      (filtro ? tiendas.filter((t) => cumpleFiltro(t, filtro)) : paraMi ? tiendas.filter((t) => sirve(t.dietas, pide)) : tiendas).slice(
        0,
        MAX_TIENDAS
      ),
    [tiendas, filtro, paraMi, pide]
  );
  const locales = useMemo(
    () => (paraMi ? restaurantes.filter((r) => sirve(r.analisis?.flags, pide)) : restaurantes),
    [restaurantes, paraMi, pide]
  );

  const run = (js: string) => web.current?.injectJavaScript(`${js};true;`);

  // Marcadores del modo activo. Los restaurantes van en color coral para distinguirlos.
  const marcadores = useMemo(
    () =>
      modo === 'supermercados'
        ? visibles.map((t) => [t.id, t.lat, t.lon, t.cadena.color, t.nombre])
        : // El elegido en el buscador se pinta aunque todavía no tenga reseñas
          (restSel && !locales.some((r) => r.id === restSel.id) ? [...locales, restSel] : locales)
            .map((r) => [r.id, r.lat, r.lon, FIABILIDAD_INFO[fiabilidad(r)].color, r.nombre.slice(0, 36), '🍽️'])
            // Los grises (sin información) van primero para que los de color se dibujen por encima
            .sort((x, y) => Number(y[3] === FIABILIDAD_INFO.sin_datos.color) - Number(x[3] === FIABILIDAD_INFO.sin_datos.color)),
    [modo, visibles, locales, restSel]
  );

  // Enviar marcadores al mapa cuando cambian
  useEffect(() => {
    if (!listo.current) return;
    const texto = JSON.stringify(marcadores);
    if (texto === ultimosMarcadores.current) return; // misma lista: no se vuelve a pintar
    ultimosMarcadores.current = texto;
    run(`setTiendas(${texto})`);
  }, [marcadores]);

  useEffect(() => {
    if (!listo.current) return;
    run(`setFavoritos(${JSON.stringify(modo === 'restaurantes' ? marcasFavoritos : [])})`);
  }, [marcasFavoritos, modo]);

  useEffect(() => {
    if (!listo.current) return;
    const id = modo === 'supermercados' ? seleccion?.id : restSel?.id;
    run(`resaltar(${JSON.stringify(id ?? null)})`);
  }, [seleccion, restSel, modo]);

  const centrarEnUsuario = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      // La última posición conocida es inmediata; el GPS preciso puede tardar muchos segundos
      const pos = (await Location.getLastKnownPositionAsync()) ?? (await Location.getCurrentPositionAsync({}));
      const { latitude: lat, longitude: lon } = pos.coords;
      setUsuario({ lat, lon });
      run(`setUsuario(${lat},${lon});irA(${lat},${lon},14)`);
    } catch {
      setError('No se pudo obtener tu ubicación.');
    }
  }, []);

  const alCambiarBounds = useCallback(
    async (b: Bounds & { zoom: number }) => {
      ultimoBounds.current = b;
      const span = Math.max(b.norte - b.sur, b.este - b.oeste);
      // Los datos de toda España van dentro de la app: se muestran hasta cierta distancia para que el
      // móvil no vaya a tirones. Más lejos se pide acercar el mapa.
      if (span > (modo === 'supermercados' ? MAX_SPAN_SUPERS : MAX_SPAN_LOCALES)) {
        setLejos(true);
        setTiendas([]);
        setRestaurantes([]);
        cubierto.current = null;
        setCargando(false);
        return;
      }
      setLejos(false);
      const clave = `${modo}|${efectiva}`;
      const c = cubierto.current;
      if (c && c.clave === clave && span > c.span * 0.4 && b.sur >= c.b.sur && b.norte <= c.b.norte && b.oeste >= c.b.oeste && b.este <= c.b.este) return;
      // Se carga con un margen alrededor para que los desplazamientos cortos sean instantáneos
      const my = (b.norte - b.sur) * 0.25;
      const mx = (b.este - b.oeste) * 0.25;
      const area = { sur: b.sur - my, norte: b.norte + my, oeste: b.oeste - mx, este: b.este + mx };
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setCargando(true);
      setError(null);
      try {
        const lista =
          modo === 'supermercados'
            ? await cargarSupermercados(area, ctrl.signal)
            : await cargarRestaurantes(area, verTodos, ctrl.signal, efectiva);
        if (ctrl.signal.aborted) return;
        if (modo === 'supermercados') setTiendas(lista as Tienda[]);
        else setRestaurantes(lista as RestauranteResumen[]);
        // Si la lista viene recortada por el máximo, al moverse hay que volver a pedirla
        const completa = lista.length > 0 && lista.length < (modo === 'supermercados' ? MAX_TIENDAS : MAX_MARCADORES);
        cubierto.current = completa ? { clave, b: area, span } : null;
      } catch {
        // Una petición cancelada por otra más reciente (al mover el mapa) no es un error
        if (!ctrl.signal.aborted) {
          const que = modo === 'supermercados' ? 'las tiendas' : 'los restaurantes';
          setError(`No hemos podido cargar ${que}. Mueve el mapa para reintentar.`);
        }
      } finally {
        if (abortRef.current === ctrl) setCargando(false);
      }
    },
    [modo, verTodos, efectiva]
  );

  // Al volver de una ficha (p. ej. tras dejar una reseña) se refresca la zona visible
  useFocusEffect(
    useCallback(() => {
      cubierto.current = null; // puede haber reseñas o sitios nuevos
      if (listo.current && ultimoBounds.current) alCambiarBounds(ultimoBounds.current);
    }, [alCambiarBounds])
  );

  // Datos semanales: se piden las casillas que se están viendo y, si cambian, se repinta
  const buscarNovedades = useCallback(
    async (b: Bounds & { zoom: number }) => {
      if (Math.max(b.norte - b.sur, b.este - b.oeste) > MAX_SPAN_LOCALES) return;
      if (await actualizarZona(b)) {
        cubierto.current = null;
        alCambiarBounds(ultimoBounds.current ?? b);
      }
    },
    [alCambiarBounds]
  );

  useEffect(() => {
    if (listo.current) run(`setZonas(${JSON.stringify(lejos ? resumenZonas(modo) : [])})`);
  }, [lejos, modo]);

  // Al cambiar de modo, limpia la selección y recarga la zona visible con el otro conjunto (reset intencionado).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSeleccion(null);
    setRestSel(null);
    setResultados(null);
  }, [modo]);

  const alMensaje = useCallback(
    (e: WebViewMessageEvent) => {
      const m = JSON.parse(e.nativeEvent.data);
      if (m.type === 'sinRed') {
        setSinRed(true);
      } else if (m.type === 'conRed') {
        setSinRed(false);
      } else if (m.type === 'online') {
        // Vuelve internet: si el mapa estaba caído, se reinicia solo
        if (!listo.current || sinRedRef.current) reintentarMapa();
      } else if (m.type === 'listo') {
        listo.current = true;
        // Tras reiniciar el mapa se vuelven a poner los marcadores
        ultimosMarcadores.current = JSON.stringify(marcadores);
        run(`setTiendas(${ultimosMarcadores.current})`);
        run(`setZonas(${JSON.stringify(lejos ? resumenZonas(modo) : [])})`);
        run(`setFavoritos(${JSON.stringify(modo === 'restaurantes' ? marcasFavoritos : [])})`);
        centrarEnUsuario();
      } else if (m.type === 'bounds') {
        alCambiarBounds(m);
        buscarNovedades(m);
      } else if (m.type === 'select') {
        if (modo === 'supermercados') setSeleccion(tiendas.find((t) => t.id === m.id) ?? null);
        else setRestSel((actual) => restaurantes.find((r) => r.id === m.id) ?? favoritos.find((r) => r.id === m.id) ?? (actual?.id === m.id ? actual : null));
      }
    },
    [alCambiarBounds, buscarNovedades, centrarEnUsuario, tiendas, restaurantes, modo, marcadores, lejos, reintentarMapa, favoritos, marcasFavoritos]
  );

  const buscarLugar = async () => {
    const q = busqueda.trim();
    if (!q) return;
    Keyboard.dismiss();
    setError(null);
    // En restaurantes se busca primero por nombre cerca de lo que se está viendo
    const b = ultimoBounds.current;
    if (modo === 'restaurantes' && b) {
      try {
        const encontrados = await buscarRestaurantes(q, (b.norte + b.sur) / 2, (b.este + b.oeste) / 2);
        if (encontrados.length > 0) {
          setRestSel(null);
          setResultados(encontrados);
          return;
        }
      } catch {
        // si falla, se intenta como nombre de lugar
      }
      setResultados(null);
    }
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=es&viewbox=${VIEWBOX_LANZAMIENTO}&q=${encodeURIComponent(q)}`,
        { headers: { 'User-Agent': 'app-intolerancias/1.0' } }
      );
      const r = await res.json();
      if (r[0]) run(`irA(${r[0].lat},${r[0].lon},14)`);
      else setError(`No se encontró "${q}" en España.`);
    } catch {
      setError('No se pudo buscar el lugar.');
    }
  };

  const elegirResultado = (r: RestauranteResumen) => {
    setResultados(null);
    setRestSel(r);
    run(`irA(${r.lat},${r.lon},17)`);
  };

  const infoProductos = (t: Tienda) => {
    const catalogo = PRODUCTOS.filter((p) => p.supermercados.includes(t.cadena.nombreCatalogo));
    const aptos = catalogo.filter(
      (p) => evaluarCompatibilidad(p, perfil.intolerancias, [], perfil.toleraSinLactosa).estado === 'apto'
    ).length;
    return { total: catalogo.length, aptos };
  };

  const resumen = seleccion ? infoProductos(seleccion) : null;
  const km = seleccion && usuario ? distanciaKm(usuario.lat, usuario.lon, seleccion.lat, seleccion.lon) : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <SobreTeclado>

      <View style={{ flex: 1 }}>
        {WebView ? (
          <WebView
            key={claveMapa}
            ref={web}
            onError={() => setSinRed(true)}
            onHttpError={() => setSinRed(true)}
            cacheEnabled
            setSupportMultipleWindows={false}
            originWhitelist={['*']}
            source={{ html: MAPA_HTML, baseUrl: 'https://libre.local/' }}
            onMessage={alMensaje}
            javaScriptEnabled
            style={{ flex: 1, backgroundColor: colors.bgAlt }}
          />
        ) : (
          <View style={styles.sinMapa}>
            <Text style={styles.estadoTexto}>
              El mapa no está disponible ahora mismo. Actualiza la app e inténtalo de nuevo.
            </Text>
          </View>
        )}
        {sinRed && (
          <View style={styles.sinRed}>
            <Text style={styles.sinRedTitulo}>El mapa no se carga</Text>
            <Text style={styles.sinRedTexto}>Revisa tu conexión. Las tiendas y restaurantes siguen disponibles en la lista.</Text>
            <SoftPressable style={styles.sinRedBoton} onPress={reintentarMapa} haptica>
              <Text style={styles.sinRedBotonTexto}>Reintentar</Text>
            </SoftPressable>
          </View>
        )}
        <View style={styles.estado} pointerEvents="none">
          {cargando && <ActivityIndicator color={colors.accent} size="small" />}
          <Text style={styles.estadoTexto}>
            {lejos
              ? `Toca un círculo o busca una ciudad para ver ${modo === 'supermercados' ? 'tiendas' : 'restaurantes'}`
              : error ??
                (modo === 'supermercados'
                  ? `${visibles.length} tiendas por aquí`
                  : restaurantes.length >= MAX_MARCADORES
                    ? 'Acerca el mapa para ver todos los restaurantes'
                    : paraMi && sinDatos.length > 0
                      ? `${locales.length} locales. Sin datos de ${sinDatos.map(nombreIntolerancia).join(', ').toLowerCase()}: pregunta allí`
                      : paraMi && pide.length > 0
                        ? locales.length === 0
                          ? 'Nada apto confirmado aquí. Prueba «Todos»'
                          : `${locales.length} con opciones para ti. Confírmalo allí`
                        : `${locales.length} locales ${efectiva ? 'con opciones' : 'por aquí'}`)}
          </Text>
        </View>

        {/* Controles flotando sobre el mapa */}
        <View style={styles.arriba} pointerEvents="box-none">
          <View style={styles.filaModo} pointerEvents="box-none">
            <SoftPressable style={styles.inicio} onPress={() => router.navigate('/')} haptica accessibilityLabel="Volver al inicio">
              <Icono nombre="home" tamano={22} color={colors.accentDeep} grosor={2.2} />
            </SoftPressable>
            <View style={styles.selectorModo}>
              {([['restaurantes', 'Comer', 'pot'], ['supermercados', 'Comprar', 'store']] as const).map(([id, texto, icono]) => (
                <Pressable key={id} style={[styles.modoBtn, modo === id && styles.modoBtnActivo]} onPress={() => setModo(id)}>
                  <Icono nombre={icono} tamano={16} color={modo === id ? '#fff' : colors.textMutedOnDark} grosor={2.1} />
                  <Text style={[styles.modoTexto, modo === id && styles.modoTextoActivo]}>{texto}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <Fila horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            <Chip
              texto={perfil.nombre === 'Yo' ? 'Para mí' : `Para ${perfil.nombre}`}
              activo={paraMi}
              onPress={() => {
                setParaMi(true);
                setDieta(null);
                setFiltro(null);
              }}
            />
            {modo === 'restaurantes' ? (
              <>
                <Chip
                  texto="Todos"
                  activo={!paraMi && !dieta}
                  onPress={() => {
                    setParaMi(false);
                    setDieta(null);
                  }}
                />
                {FILTROS_DIETA.map((d) => (
                  <Chip
                    key={d.id}
                    texto={d.texto}
                    activo={!paraMi && dieta === d.id}
                    onPress={() => {
                      setParaMi(false);
                      setDieta(d.id);
                    }}
                  />
                ))}
              </>
            ) : (
              <>
                <Chip
                  texto="Todas"
                  activo={!paraMi && filtro === null}
                  onPress={() => {
                    setParaMi(false);
                    setFiltro(null);
                  }}
                />
                {[...FILTROS_DIETA.filter((d) => d.id !== 'vegetariano'), { id: 'dietetica', texto: 'Dietética y eco' }, { id: 'panaderia', texto: 'Panaderías' }, ...CADENAS.filter((c) => c.id !== 'otros').map((c) => ({ id: c.id as string, texto: c.nombre, color: c.color }))].map(
                  (f: { id: string; texto: string; color?: string }) => (
                    <Chip
                      key={f.id}
                      texto={f.texto}
                      color={f.color}
                      activo={!paraMi && filtro === f.id}
                      onPress={() => {
                        setParaMi(false);
                        setFiltro(f.id);
                      }}
                    />
                  )
                )}
              </>
            )}
          </Fila>
        </View>

        {modo === 'restaurantes' && resultados && (
          <View style={[styles.hoja, { maxHeight: '70%' }]}>
            <View style={styles.hojaCabecera}>
              <Text style={[styles.hojaNombre, { flex: 1 }]}>Restaurantes encontrados</Text>
              <Pressable onPress={() => setResultados(null)} hitSlop={10}>
                <Icono nombre="close" tamano={16} color={colors.textMuted} grosor={2.2} />
              </Pressable>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              {/* Primero los que declaran opciones para el perfil */}
              {[...resultados].sort((x, y) => Number(sirve(y.analisis?.flags, pide)) - Number(sirve(x.analisis?.flags, pide))).map((r) => (
                <Pressable key={r.id} style={styles.resultado} onPress={() => elegirResultado(r)}>
                  <View style={[styles.punto, { backgroundColor: FIABILIDAD_INFO[fiabilidad(r)].color }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.hojaNombre}>{r.nombre}</Text>
                    {pide.length > 0 && sirve(r.analisis?.flags, pide) && (
                      <Text style={[styles.hojaMeta, { color: colors.apto, fontWeight: '700' }]}>Con opciones para tu perfil</Text>
                    )}
                    <Text style={styles.hojaMeta}>
                      {[r.direccion, r.ciudad].filter(Boolean).join(' · ') || FIABILIDAD_INFO[fiabilidad(r)].leyenda}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {seleccion && resumen && (
          <Aparece key={seleccion.id} style={styles.hoja}>
            <View style={styles.hojaCabecera}>
              <View style={[styles.punto, { backgroundColor: seleccion.cadena.color }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.hojaNombre}>{seleccion.nombre}</Text>
                <Text style={styles.hojaMeta}>
                  {[seleccion.cadena.id === 'otros' ? TIENDAS_TIPO[seleccion.tipo ?? ''] : seleccion.cadena.nombre, km != null ? `${km.toFixed(1)} km` : null, seleccion.direccion]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
                {seleccion.horario ? <Text style={styles.hojaMeta}>Horario: {seleccion.horario}</Text> : null}
              </View>
              <Pressable onPress={() => setSeleccion(null)} hitSlop={10}>
                <Icono nombre="close" tamano={16} color={colors.textMuted} grosor={2.2} />
              </Pressable>
            </View>
            {Object.keys(seleccion.dietas ?? {}).length > 0 && (
              <View style={styles.analisisChips}>
                {Object.entries(seleccion.dietas ?? {}).map(([k, v]) => {
                  const c = colorApto(v);
                  return (
                    <View key={k} style={[styles.aChip, { backgroundColor: c.bg }]}>
                      <Text style={[styles.aChipTxt, { color: c.fg }]}>
                        {APTO_LABEL[k] ?? k}{v === 'dudoso' ? ' (algo)' : v === 'no' ? ': no' : ''}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
            <Text style={styles.hojaProductos}>
              {resumen.total > 0
                ? `${resumen.aptos} de ${resumen.total} productos de nuestro catálogo son aptos para tu perfil`
                : 'Aún no tenemos productos verificados de esta cadena en el catálogo.'}
            </Text>
            {seleccion.cadena.tagOff ? (
              <Pressable
                style={styles.boton}
                onPress={() => router.push({ pathname: '/cadena/[id]', params: { id: seleccion.cadena.id } })}
              >
                <Text style={styles.botonTexto}>Ver productos para mi perfil en {seleccion.cadena.nombre}</Text>
              </Pressable>
            ) : null}
          </Aparece>
        )}

        {modo === 'restaurantes' && !restSel && !resultados && (
          <SoftPressable style={styles.botonAnadir} onPress={() => router.push('/restaurante/nuevo')} haptica>
            <Icono nombre="plus" tamano={16} color="#fff" grosor={2.6} />
            <Text style={styles.botonAnadirTexto}>Añadir restaurante</Text>
          </SoftPressable>
        )}

        {modo === 'restaurantes' && restSel && (
          <Aparece key={restSel.id} style={styles.hoja}>
            <View style={styles.hojaCabecera}>
              <View style={[styles.punto, { backgroundColor: FIABILIDAD_INFO[fiabilidad(restSel)].color }]} />
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={[styles.hojaNombre, { flexShrink: 1 }]}>{restSel.nombre}</Text>
                  <Corazon sitio={restSel} />
                </View>
                <Text style={styles.hojaMeta}>
                  {[restSel.tipo_cocina, restSel.ciudad].filter(Boolean).join(' · ') || 'Restaurante de la comunidad'}
                </Text>
                <Text style={styles.hojaMeta}>{FIABILIDAD_INFO[fiabilidad(restSel)].leyenda}</Text>
                {restSel.num_valoraciones > 0 ? (
                  <Text style={styles.hojaMeta}>
                    {`${restSel.media_estrellas.toFixed(1)} de 5 · ${restSel.num_valoraciones} valoración${
                      restSel.num_valoraciones === 1 ? '' : 'es'
                    }`}
                  </Text>
                ) : null}
                {textoUltimaOpinion(restSel.ultima_opinion) ? (
                  <Text style={styles.hojaMeta}>{textoUltimaOpinion(restSel.ultima_opinion)}</Text>
                ) : null}
              </View>
              <Pressable onPress={() => setRestSel(null)} hitSlop={10}>
                <Icono nombre="close" tamano={16} color={colors.textMuted} grosor={2.2} />
              </Pressable>
            </View>
            {restSel.analisis && Object.keys(restSel.analisis.flags).length > 0 && (
              <View style={{ gap: 6 }}>
                <View style={styles.analisisChips}>
                  {Object.entries(restSel.analisis.flags).map(([k, v]) => {
                    const c = colorApto(v);
                    return (
                      <View key={k} style={[styles.aChip, { backgroundColor: c.bg }]}>
                        <Text style={[styles.aChipTxt, { color: c.fg }]}>
                          {APTO_LABEL[k] ?? k}{v === 'dudoso' ? ' ?' : v === 'no' ? ' ✕' : ' ✓'}
                        </Text>
                      </View>
                    );
                  })}
                </View>
                <Text style={styles.analisisNota}>Según su web. Confírmalo siempre en el restaurante.</Text>
              </View>
            )}
            <SoftPressable
              haptica
              style={[styles.boton, styles.botonClaro]}
              onPress={() => router.push({ pathname: '/tarjeta', params: { sitio: restSel.nombre, tel: restSel.telefono ?? '' } })}
            >
              <Text style={[styles.botonTexto, { color: colors.accentDeep }]}>Reservar y avisar</Text>
            </SoftPressable>
            {restSel.telefono ? (
              <SoftPressable
                haptica
                style={[styles.boton, styles.botonClaro]}
                onPress={() => Linking.openURL(`tel:${restSel.telefono!.split(/[;,/]/)[0].replace(/[^+\d]/g, '')}`).catch(() => {})}
              >
                <Text style={[styles.botonTexto, { color: colors.accentDeep }]}>Llamar</Text>
              </SoftPressable>
            ) : null}
            <View style={styles.dosBotones}>
              <SoftPressable
                haptica
                style={[styles.boton, { flex: 1 }]}
                onPress={() => router.push({ pathname: '/restaurante/[id]', params: { id: restSel.id } })}
              >
                <Text style={styles.botonTexto}>Ver ficha</Text>
              </SoftPressable>
              <SoftPressable
                haptica
                style={[styles.boton, styles.botonClaro, { flex: 1 }]}
                onPress={() => router.push({ pathname: '/restaurante/[id]', params: { id: restSel.id, resena: '1' } })}
              >
                <Text style={[styles.botonTexto, { color: colors.accentDeep }]}>Escribir reseña</Text>
              </SoftPressable>
            </View>
          </Aparece>
        )}
      </View>

      <View style={styles.filaBusqueda}>
          <BarraBusqueda
            placeholder={modo === 'restaurantes' ? 'Restaurante o ciudad' : 'Ciudad o barrio'}
            value={busqueda}
            onChangeText={setBusqueda}
            onSubmitEditing={buscarLugar}
          />
          <SoftPressable style={styles.botonGps} onPress={centrarEnUsuario} haptica>
            <Icono nombre="pin" tamano={26} color={colors.accent} grosor={2.1} />
          </SoftPressable>
        </View>
      </SobreTeclado>
    </SafeAreaView>
  );
}

function Chip({
  texto,
  activo,
  onPress,
  color,
}: {
  texto: string;
  activo: boolean;
  onPress: () => void;
  color?: string;
}) {
  return (
    <SoftPressable onPress={onPress} style={[styles.chip, activo && { backgroundColor: color ?? colors.accent }]}>
      <Text style={[styles.chipTexto, activo && { color: '#fff' }]}>{texto}</Text>
    </SoftPressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  arriba: { position: 'absolute', top: 8, left: 0, right: 0, gap: 6 },
  filaModo: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10 },
  inicio: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', ...sombra },
  selectorModo: { flex: 1, flexDirection: 'row', gap: 4, padding: 4, borderRadius: radius.pill, backgroundColor: '#FFFFFF', ...sombra },
  modoBtn: { flex: 1, flexDirection: 'row', gap: 6, paddingVertical: 7, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  modoBtnActivo: { backgroundColor: colors.accent },
  modoTexto: { color: colors.textMutedOnDark, fontSize: 13, fontWeight: '700' },
  modoTextoActivo: { color: '#fff' },
  botonAnadir: {
    position: 'absolute',
    right: 14,
    bottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLOR_REST,
    borderRadius: radius.pill,
    paddingVertical: 12,
    paddingHorizontal: 18,
    ...sombra,
  },
  botonAnadirTexto: { color: '#fff', fontWeight: '700', fontSize: 14 },
  filaBusqueda: { flexDirection: 'row', gap: 8, paddingHorizontal: 10, paddingTop: 6, paddingBottom: 4 },
  botonGps: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgAlt,
    borderRadius: radius.md,
  },
  chips: { gap: 6, paddingHorizontal: 10, paddingBottom: 6 },
  resultado: { flexDirection: 'row', gap: 10, paddingVertical: 9, borderTopWidth: 1, borderTopColor: colors.border },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  chipTexto: { color: colors.textMutedOnDark, fontSize: 12, fontWeight: '600' },
  estado: {
    position: 'absolute',
    top: 106,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    backgroundColor: colors.card,
    ...sombra,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    maxWidth: '92%',
  },
  sinRed: { position: 'absolute', left: 16, right: 16, top: 150, backgroundColor: colors.card, borderRadius: radius.lg, padding: 16, alignItems: 'center', gap: 6, ...sombra },
  sinRedTitulo: { fontSize: 15, fontFamily: fuente.titulo, color: colors.textDark },
  sinRedTexto: { fontSize: 12, color: colors.textMuted, textAlign: 'center' },
  sinRedBoton: { backgroundColor: colors.accent, borderRadius: radius.pill, paddingVertical: 10, paddingHorizontal: 22, marginTop: 6 },
  sinRedBotonTexto: { color: '#fff', fontWeight: '700', fontSize: 13 },
  sinMapa: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  estadoTexto: { color: colors.textDark, fontSize: 12 },
  hoja: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    backgroundColor: colors.card,
    ...sombra,
    borderRadius: radius.lg,
    padding: 14,
    gap: 8,
  },
  hojaCabecera: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  punto: { width: 14, height: 14, borderRadius: 7, marginTop: 4 },
  hojaNombre: { fontSize: 15, fontWeight: '700', color: colors.textDark },
  hojaMeta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  hojaProductos: { fontSize: 12, color: colors.textDark },
  analisisChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  aChip: { borderRadius: radius.pill, paddingVertical: 4, paddingHorizontal: 10 },
  aChipTxt: { fontSize: 11.5, fontWeight: '700' },
  analisisNota: { fontSize: 11, color: colors.textMuted },
  boton: { backgroundColor: colors.accent, borderRadius: radius.md, paddingVertical: 10, alignItems: 'center' },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 13 },
  dosBotones: { flexDirection: 'row', gap: 8 },
  botonClaro: { backgroundColor: colors.accentSoft },
});
