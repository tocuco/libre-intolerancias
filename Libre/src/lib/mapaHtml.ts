/**
 * Mapa de Libre dentro de un WebView, con MapLibre GL (sin claves de API).
 * Todo se dibuja con la tarjeta gráfica: el fondo vectorial de OpenFreeMap (repintado con los colores
 * de la app) y los sitios como una capa de puntos con agrupación y etiquetas que no se pisan. Así
 * aguanta miles de puntos y gestos fluidos, sin crear elementos HTML por cada sitio.
 *
 * RN → web: window.setTiendas([[id, lat, lon, color, nombre, emoji?], ...]), setUsuario(lat, lon), irA(lat, lon, zoom), resaltar(id), cambiarMapa(),
 *   setZonas([[lat, lon, cuántos], ...]) (círculos con totales cuando el mapa está lejos)
 *   (si llega emoji el marcador es de restaurante; si no, de supermercado)
 * web → RN: {type:'bounds', sur, oeste, norte, este, zoom} | {type:'select', id} | {type:'listo'} | {type:'sinRed'} | {type:'conRed'} | {type:'online'}
 * El zoom que se envía equivale al de Leaflet (MapLibre + 1), para conservar los umbrales de la app.
 */
export const MAPA_HTML = `<!doctype html>
<html><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/poppins@5/600.css">
<style>
  html,body,#m{height:100%;margin:0;background:#F5F3EF;overflow:hidden}
  #m{-webkit-tap-highlight-color:transparent;font-family:Poppins,Roboto,sans-serif}
  #modo{position:absolute;right:12px;bottom:84px;z-index:10;border:0;border-radius:999px;padding:8px 14px;
    background:#fff;color:#182B24;font:600 12px Poppins,Roboto,sans-serif;box-shadow:0 2px 8px rgba(24,43,36,.2)}
  .maplibregl-ctrl-attrib{font-size:8px !important;background:rgba(255,255,255,.7) !important}
</style>
</head><body><div id="m"></div><button id="modo">Satélite</button>
<script src="https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
<script>
  function enviar(o){ if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(o)); }
  window.addEventListener('online', function(){ enviar({type:'online'}); });
  if (!window.maplibregl) { enviar({type:'sinRed'}); throw new Error('mapa sin conexion'); }

  var COLORES = {
    background: ['background-color', '#F5F3EF'],
    water: ['fill-color', '#AFD6F5'],
    waterway: ['line-color', '#AFD6F5'],
    park: ['fill-color', '#CDEBCB'],
    landcover_wood: ['fill-color', '#D6EDD3'],
    landuse_residential: ['fill-color', '#F1EEE8'],
    building: ['fill-color', '#E8E4DC'],
    highway_path: ['line-color', '#FFFFFF'],
    highway_minor: ['line-color', '#FFFFFF'],
    highway_major_casing: ['line-color', '#E0DBD2'],
    highway_major_inner: ['line-color', '#FFFFFF'],
    highway_major_subtle: ['line-color', '#FFFFFF'],
    highway_motorway_casing: ['line-color', '#F2C766'],
    highway_motorway_inner: ['line-color', '#FFE3A1'],
    highway_motorway_subtle: ['line-color', '#FFE3A1'],
    highway_motorway_bridge_casing: ['line-color', '#F2C766'],
    highway_motorway_bridge_inner: ['line-color', '#FFE3A1']
  };
  var CUBIERTOS = 'M7 3v7a2 2 0 0 0 4 0V3M9 3v18M17 21V3c-2.2 1-3.5 3.5-3.5 7v3H17';
  var BOLSA = 'M5 8h14l-1 12H6zM9 8V7a3 3 0 0 1 6 0v1';
  var CORAZON = 'M12 19C6 15 4 12.3 4 9.4C4 7.2 5.700 5.600 7.700 5.600C9.500 5.600 11 6.700 12 8.200C13 6.700 14.500 5.600 16.300 5.600C18.300 5.600 20 7.200 20 9.400C20 12.3 18 15 12 19Z';
  var favoritos = [];

  var map = null, listo = false, baseIds = [], modoSatelite = false;
  var datos = {}, zonas = [], pendiente = null, seleccionado = null, usuario = null;
  var fallos = 0, hayDatos = false;

  function icono(trazo){
    var c = document.createElement('canvas'); c.width = 32; c.height = 32;
    var x = c.getContext('2d'); x.scale(32/24, 32/24);
    x.strokeStyle = '#fff'; x.lineWidth = 2.2; x.lineCap = 'round'; x.lineJoin = 'round';
    x.stroke(new Path2D(trazo));
    return x.getImageData(0, 0, 32, 32);
  }
  function vacio(){ return {type:'FeatureCollection', features:[]}; }
  function punto(lon, lat, props){ return {type:'Feature', properties:props || {}, geometry:{type:'Point', coordinates:[lon, lat]}}; }

  function emitirBounds(){
    var b = map.getBounds();
    enviar({type:'bounds', sur:b.getSouth(), oeste:b.getWest(), norte:b.getNorth(), este:b.getEast(), zoom:map.getZoom() + 1});
  }

  function montar(estilo){
    var fuentes = ['Noto Sans Regular'];
    estilo.layers.forEach(function(c){
      if (c.type === 'symbol' && c.layout && c.layout['text-font'] && fuentes[0] === 'Noto Sans Regular') fuentes = c.layout['text-font'];
    });
    try {
      map = new maplibregl.Map({
        container: 'm', style: estilo, center: [-3.7, 40.0], zoom: 4.8, maxZoom: 18.5,
        attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false,
        fadeDuration: 0, renderWorldCopies: false, pixelRatio: Math.min(window.devicePixelRatio || 1, 2)
      });
    } catch (e) { enviar({type:'sinRed'}); return; }
    map.touchZoomRotate.disableRotation();
    map.addControl(new maplibregl.AttributionControl({compact:true, customAttribution:'© OpenStreetMap · OpenMapTiles · OpenFreeMap'}), 'bottom-right');

    map.on('error', function(e){
      if (hayDatos) return;
      fallos++;
      if (fallos >= 6) enviar({type:'sinRed'});
    });

    map.on('load', function(){
      baseIds = map.getStyle().layers.map(function(l){ return l.id; });
      map.addImage('cubiertos', icono(CUBIERTOS), {pixelRatio: 2});
      map.addImage('bolsa', icono(BOLSA), {pixelRatio: 2});
      map.addImage('corazon', icono(CORAZON), {pixelRatio: 2});

      // Fotos de satélite (ocultas hasta que se pidan)
      map.addSource('sat', {type:'raster', tileSize:256, maxzoom:19,
        tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
        attribution:'Imágenes © Esri, Maxar'});
      map.addLayer({id:'sat', type:'raster', source:'sat', layout:{visibility:'none'}}, baseIds[0]);

      map.addSource('sitios', {type:'geojson', data:vacio(), cluster:true, clusterRadius:44, clusterMaxZoom:13});
      map.addSource('sel', {type:'geojson', data:vacio()});
      map.addSource('favs', {type:'geojson', data:vacio()});
      map.addSource('zonas', {type:'geojson', data:vacio(), cluster:true, clusterRadius:52, clusterProperties:{n:['+',['get','n']]}});
      map.addSource('yo', {type:'geojson', data:vacio()});

      map.addLayer({id:'yo-halo', type:'circle', source:'yo', paint:{'circle-radius':16, 'circle-color':'#1A73E8', 'circle-opacity':0.18}});
      map.addLayer({id:'yo', type:'circle', source:'yo', paint:{'circle-radius':7, 'circle-color':'#1A73E8', 'circle-stroke-color':'#fff', 'circle-stroke-width':3}});

      map.addLayer({id:'sel-aro', type:'circle', source:'sel', paint:{'circle-radius':['interpolate',['linear'],['zoom'],8,13,15,22],
        'circle-color':'#0F9D78', 'circle-opacity':0.28, 'circle-stroke-color':'#0F9D78', 'circle-stroke-width':1.5}});

      map.addLayer({id:'cluster', type:'circle', source:'sitios', filter:['has','point_count'], paint:{
        'circle-color':'#20A08C', 'circle-stroke-color':'#fff', 'circle-stroke-width':2.5,
        'circle-radius':['step',['get','point_count'],15,10,19,50,24,200,29]}});
      map.addLayer({id:'cluster-n', type:'symbol', source:'sitios', filter:['has','point_count'], layout:{
        'text-field':'{point_count_abbreviated}', 'text-font':fuentes, 'text-size':12, 'text-allow-overlap':true},
        paint:{'text-color':'#fff'}});

      map.addLayer({id:'pin', type:'circle', source:'sitios', filter:['!',['has','point_count']], paint:{
        'circle-color':['get','color'], 'circle-stroke-color':'#fff',
        'circle-stroke-width':['interpolate',['linear'],['zoom'],8,1.2,15,2.4],
        'circle-radius':['interpolate',['linear'],['zoom'],8,3.5,12,6,14,9,16,13]}});
      map.addLayer({id:'pin-icono', type:'symbol', source:'sitios', minzoom:13.5, filter:['!',['has','point_count']], layout:{
        'icon-image':['get','icono'], 'icon-allow-overlap':true, 'icon-ignore-placement':true,
        'icon-size':['interpolate',['linear'],['zoom'],13.5,0.7,16,1]}});
      map.addLayer({id:'pin-nombre', type:'symbol', source:'sitios', minzoom:14.5, filter:['!',['has','point_count']], layout:{
        'text-field':['get','nombre'], 'text-font':fuentes, 'text-size':11.5, 'text-anchor':'top',
        'text-offset':[0,1.25], 'text-max-width':8, 'text-optional':true},
        paint:{'text-color':'#182B24', 'text-halo-color':'#fff', 'text-halo-width':1.6}});
      map.addLayer({id:'sel-nombre', type:'symbol', source:'sel', layout:{
        'text-field':['get','nombre'], 'text-font':fuentes, 'text-size':12.5, 'text-anchor':'top',
        'text-offset':[0,1.7], 'text-max-width':9, 'text-allow-overlap':true},
        paint:{'text-color':'#0B6B53', 'text-halo-color':'#fff', 'text-halo-width':2}});

      // Favoritos: siempre encima, con corazón, a cualquier distancia
      map.addLayer({id:'fav', type:'circle', source:'favs', paint:{'circle-color':'#E8476A', 'circle-stroke-color':'#fff',
        'circle-stroke-width':2.5, 'circle-radius':['interpolate',['linear'],['zoom'],5,9,14,13,16,16]}});
      map.addLayer({id:'fav-icono', type:'symbol', source:'favs', layout:{'icon-image':'corazon', 'icon-allow-overlap':true,
        'icon-ignore-placement':true, 'icon-size':1}});
      map.addLayer({id:'fav-nombre', type:'symbol', source:'favs', minzoom:11, layout:{
        'text-field':['get','nombre'], 'text-font':fuentes, 'text-size':12, 'text-anchor':'top', 'text-offset':[0,1.4], 'text-max-width':8},
        paint:{'text-color':'#B22A4D', 'text-halo-color':'#fff', 'text-halo-width':2}});

      // Vista lejana: totales por zona (se suman al juntarse)
      map.addLayer({id:'zona', type:'circle', source:'zonas', paint:{
        'circle-color':'#20A08C', 'circle-stroke-color':'#fff', 'circle-stroke-width':2.5,
        'circle-radius':['step',['get','n'],15,500,19,3000,24,15000,29]}});
      map.addLayer({id:'zona-n', type:'symbol', source:'zonas', layout:{
        'text-field':['case',['>=',['get','n'],1000],
          ['concat',['to-string',['round',['/',['get','n'],1000]]],' mil'], ['to-string',['get','n']]],
        'text-font':fuentes, 'text-size':11.5, 'text-allow-overlap':true},
        paint:{'text-color':'#fff'}});

      // Toque: un margen generoso alrededor del dedo para acertar a los puntos pequeños
      map.on('click', function(e){
        var caja = [[e.point.x - 16, e.point.y - 16], [e.point.x + 16, e.point.y + 16]];
        var fs = map.queryRenderedFeatures(caja, {layers:['fav', 'cluster', 'pin', 'zona']});
        if (!fs.length) return;
        var f = fs.filter(function(x){ return x.layer.id === 'fav'; })[0] || fs[0];
        if (f.layer.id === 'zona') {
          // Se va a la ciudad con más locales del círculo, lo bastante cerca para verlos uno a uno
          var ir = function(c){ map.easeTo({center:c, zoom:9.8, duration:600}); };
          if (!f.properties.cluster) ir(f.geometry.coordinates);
          else map.getSource('zonas').getClusterLeaves(f.properties.cluster_id, 100, 0).then(function(hojas){
            hojas.sort(function(a, b){ return b.properties.n - a.properties.n; });
            ir(hojas[0].geometry.coordinates);
          });
        } else if (f.properties.cluster) {
          map.getSource('sitios').getClusterExpansionZoom(f.properties.cluster_id).then(function(z){
            map.easeTo({center:f.geometry.coordinates, zoom:z + 0.5, duration:450});
          });
        } else enviar({type:'select', id:f.properties.id});
      });

      var t;
      map.on('moveend', function(){ clearTimeout(t); t = setTimeout(emitirBounds, 350); });
      map.on('data', function(e){ if (e.dataType === 'source' && e.isSourceLoaded && !hayDatos) { hayDatos = true; enviar({type:'conRed'}); } });

      listo = true;
      if (pendiente) { window.setTiendas(pendiente); pendiente = null; }
      if (usuario) window.setUsuario(usuario[0], usuario[1]);
      window.setZonas(zonas);
      window.setFavoritos(favoritos);
      enviar({type:'listo'});
      emitirBounds();
    });
  }

  window.setTiendas = function(lista){
    if (!listo) { pendiente = lista; return; }
    datos = {};
    map.getSource('sitios').setData({type:'FeatureCollection', features: lista.map(function(x){
      datos[x[0]] = x;
      return punto(x[2], x[1], {id:x[0], color:x[3], nombre:x[4], icono:x[5] ? 'cubiertos' : 'bolsa'});
    })});
    if (seleccionado) window.resaltar(seleccionado);
  };
  window.setFavoritos = function(lista){
    favoritos = lista;
    if (!listo) return;
    map.getSource('favs').setData({type:'FeatureCollection', features: lista.map(function(x){ return punto(x[2], x[1], {id:x[0], nombre:x[3]}); })});
  };
  window.setZonas = function(lista){
    zonas = lista;
    if (!listo) return;
    map.getSource('zonas').setData({type:'FeatureCollection', features: lista.map(function(z){ return punto(z[1], z[0], {n:z[2]}); })});
  };
  window.resaltar = function(id){
    seleccionado = id;
    if (!listo) return;
    var x = id && (datos[id] || favoritos.filter(function(f){ return f[0] === id; }).map(function(f){ return [f[0], f[1], f[2], '', f[3]]; })[0]);
    map.getSource('sel').setData(x ? {type:'FeatureCollection', features:[punto(x[2], x[1], {nombre:x[4]})]} : vacio());
  };
  window.setUsuario = function(lat, lon){
    usuario = [lat, lon];
    if (listo) map.getSource('yo').setData({type:'FeatureCollection', features:[punto(lon, lat)]});
  };
  window.irA = function(lat, lon, zoom){
    if (map) map.easeTo({center:[lon, lat], zoom:Math.max(0, (zoom || 14) - 1), duration:700});
  };
  window.cambiarMapa = function(){
    if (!listo) return;
    modoSatelite = !modoSatelite;
    baseIds.forEach(function(id){ map.setLayoutProperty(id, 'visibility', modoSatelite ? 'none' : 'visible'); });
    map.setLayoutProperty('sat', 'visibility', modoSatelite ? 'visible' : 'none');
    document.getElementById('modo').textContent = modoSatelite ? 'Mapa' : 'Satélite';
  };
  document.getElementById('modo').addEventListener('click', function(e){ e.stopPropagation(); window.cambiarMapa(); });

  // Estilo: se descarga, se repinta con los colores de Libre y los nombres en castellano
  var ctrl = window.AbortController ? new AbortController() : null;
  var espera = setTimeout(function(){ if (ctrl) ctrl.abort(); }, 9000);
  fetch('https://tiles.openfreemap.org/styles/positron', ctrl ? {signal: ctrl.signal} : undefined)
    .then(function(r){ clearTimeout(espera); if (!r.ok) throw new Error('estilo'); return r.json(); })
    .then(function(estilo){
      estilo.layers = estilo.layers.filter(function(c){ return c.id.indexOf('shield') < 0; });
      estilo.layers.forEach(function(c){
        var color = COLORES[c.id];
        if (color) { c.paint = c.paint || {}; c.paint[color[0]] = color[1]; }
        if (c.type === 'symbol' && c.paint) {
          c.paint['text-color'] = c.id.indexOf('water') === 0 ? '#4A7FA8' : c.id.indexOf('highway') === 0 ? '#7D857F' : '#3D4D46';
          c.paint['text-halo-color'] = '#FFFFFF';
          c.paint['text-halo-width'] = 1.4;
        }
        if (c.type === 'symbol' && c.layout && c.layout['text-field'] && c.id.indexOf('highway') !== 0) {
          c.layout['text-field'] = ['coalesce', ['get', 'name:es'], ['get', 'name:latin'], ['get', 'name']];
        }
      });
      montar(estilo);
    })
    .catch(function(){ enviar({type:'sinRed'}); });
</script></body></html>`;
