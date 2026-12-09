/**
 * Página Leaflet + OpenStreetMap que se carga en un WebView (sin claves de API).
 * El fondo es un mapa vectorial de OpenFreeMap (nítido, gratuito) repintado con un estilo limpio;
 * si el móvil no puede dibujarlo, se usan las teselas de OpenStreetMap.
 * RN → web: window.setTiendas([[id, lat, lon, color, nombre, emoji?], ...]), setUsuario(lat, lon), irA(lat, lon, zoom), resaltar(id)
 *   (si llega emoji el marcador es de restaurante; si no, de supermercado)
 * web → RN: {type:'bounds', sur, oeste, norte, este, zoom} | {type:'select', id}
 */
export const MAPA_HTML = `<!doctype html>
<html><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/poppins@5/500.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/poppins@5/600.css">
<style>
  html,body,#m{height:100%;margin:0;background:#F5F3EF}
  .leaflet-container{background:#F5F3EF;-webkit-tap-highlight-color:transparent;font-family:Poppins,Roboto,sans-serif}
  .sitio{position:relative;width:0;height:0}
  .pin{position:absolute;left:-14px;top:-14px;width:28px;height:28px;box-sizing:border-box;border-radius:50%;
    border:2px solid #fff;box-shadow:0 1px 4px rgba(24,43,36,.32);display:flex;align-items:center;justify-content:center;
    transition:transform .15s ease}
  .pin svg{width:15px;height:15px;fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
  .et{display:none;position:absolute;left:-70px;top:16px;width:140px;color:#182B24;font:600 11px/1.25 Poppins,Roboto,sans-serif;
    text-align:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;
    text-shadow:0 0 2px #fff,0 0 2px #fff,0 0 3px #fff,0 0 3px #fff}
  .zoom-alto .et{display:block}
  .sitio .et.oculta{visibility:hidden}
  .zoom-bajo .pin{left:-7px;top:-7px;width:14px;height:14px}
  .zoom-bajo .pin svg{display:none}
  .sitio.sel .pin{transform:scale(1.45);box-shadow:0 0 0 4px rgba(15,157,120,.3),0 3px 10px rgba(24,43,36,.4)}
  .sitio.sel .et{display:block;top:24px;font-size:12px}
  #modo{position:absolute;right:12px;top:48px;z-index:1000;border:0;border-radius:999px;padding:8px 14px;
    background:#fff;color:#182B24;font:600 12px Poppins,Roboto,sans-serif;box-shadow:0 2px 8px rgba(24,43,36,.2)}
  .leaflet-control-attribution{font-size:8px;color:#6A776F;background:rgba(255,255,255,.7) !important}
  .yo{width:20px;height:20px;box-sizing:border-box;border-radius:50%;background:#1A73E8;border:3px solid #fff;
    box-shadow:0 0 0 8px rgba(26,115,232,.18),0 1px 4px rgba(0,0,0,.3)}
</style>
</head><body><div id="m"></div><button id="modo">Satélite</button>
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.0.22/leaflet-maplibre-gl.js"></script>
<script>
  function aviso(t){ if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify({type:t})); }
  // Si no han llegado ni los componentes del mapa, se avisa a la app para que muestre "Reintentar"
  if (!window.L) { aviso('sinRed'); }
  window.addEventListener('online', function(){ aviso('online'); });
</script>
<script>
  if (!window.L) { throw new Error('mapa sin conexión'); }
  var map = L.map('m', {zoomControl:false, maxZoom:19}).setView([41.6, 2.0], 9); // provincia de Barcelona, zona de lanzamiento
  map.attributionControl.setPrefix(false);
  map.attributionControl.addAttribution('© OpenStreetMap · OpenMapTiles · OpenFreeMap');

  var calles = L.layerGroup().addTo(map);
  var satelite = L.layerGroup([
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 19, keepBuffer: 4, updateWhenIdle: false, attribution: 'Imágenes © Esri, Maxar' }),
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 19, keepBuffer: 4, updateWhenIdle: false })
  ]);

  // Colores del mapa: tierra clara, calles blancas, parques y agua suaves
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

  // Teselas con margen de seguridad: se pintan antes de moverse, se reintentan y avisan si nada llega
  var ajustesTeselas = { maxZoom: 19, keepBuffer: 4, updateWhenIdle: false, updateWhenZooming: false, crossOrigin: true };
  var fallosTeselas = 0, hayTeselas = false;
  function vigilar(capaTeselas){
    capaTeselas.on('tileload', function(){ hayTeselas = true; fallosTeselas = 0; aviso('conRed'); });
    capaTeselas.on('tileerror', function(e){
      // Un solo reintento por tesela
      if (e.tile && !e.tile.__otra) { e.tile.__otra = 1; var u = e.tile.src; setTimeout(function(){ e.tile.src = u; }, 1500); return; }
      fallosTeselas++;
      if (!hayTeselas && fallosTeselas >= 6) aviso('sinRed');
    });
    return capaTeselas;
  }
  function respaldo(){
    calles.clearLayers();
    calles.addLayer(vigilar(L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', Object.assign({ detectRetina: true }, ajustesTeselas))));
  }

  function fondoVectorial(){
    if (!window.maplibregl || !L.maplibreGL) return respaldo();
    // Si el estilo tarda más de 7 s, se pasa al mapa de respaldo en vez de dejar la pantalla en blanco
    var ctrl = window.AbortController ? new AbortController() : null;
    var espera = setTimeout(function(){ if (ctrl) ctrl.abort(); }, 7000);
    fetch('https://tiles.openfreemap.org/styles/positron', ctrl ? { signal: ctrl.signal } : undefined)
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
        });
        // Los nombres, en castellano cuando el mapa lo tiene
        estilo.layers.forEach(function(c){
          if (c.type === 'symbol' && c.layout && c.layout['text-field'] && c.id.indexOf('highway') !== 0) {
            c.layout['text-field'] = ['coalesce', ['get', 'name:es'], ['get', 'name:latin'], ['get', 'name']];
          }
        });
        var vectorial = L.maplibreGL({ style: estilo });
        calles.addLayer(vectorial);
        // Si el mapa vectorial no llega a pintar nada en 10 s (WebGL caído o sin red), se usa el de respaldo
        var gl = vectorial.getMaplibreMap && vectorial.getMaplibreMap();
        if (gl) {
          var pintado = false;
          gl.on('load', function(){ pintado = true; aviso('conRed'); });
          setTimeout(function(){ if (!pintado) respaldo(); }, 10000);
        }
      })
      .catch(respaldo);
  }
  fondoVectorial();

  var boton = document.getElementById('modo');
  var modoSatelite = false;
  window.cambiarMapa = function(){
    modoSatelite = !modoSatelite;
    if (modoSatelite) { map.removeLayer(calles); satelite.addTo(map); }
    else { map.removeLayer(satelite); calles.addTo(map); }
    boton.textContent = modoSatelite ? 'Mapa' : 'Satélite';
  };
  boton.addEventListener('click', function(e){ e.stopPropagation(); window.cambiarMapa(); });

  var capa = L.layerGroup().addTo(map);
  var marcadores = {};
  var usuario = null;
  var sel = null;

  var CUBIERTOS = '<svg viewBox="0 0 24 24"><path d="M7 3v7a2 2 0 0 0 4 0V3M9 3v18M17 21V3c-2.200 1-3.500 3.500-3.500 7v3H17"/></svg>';
  var BOLSA = '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6zM9 8V7a3 3 0 0 1 6 0v1"/></svg>';

  function enviar(o){ if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(o)); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  function ajustarZoom(){
    var c = document.getElementById('m').classList;
    c.toggle('zoom-bajo', map.getZoom() < 15);
    c.toggle('zoom-alto', map.getZoom() >= 16);
  }
  function emitirBounds(){
    var b = map.getBounds();
    enviar({type:'bounds', sur:b.getSouth(), oeste:b.getWest(), norte:b.getNorth(), este:b.getEast(), zoom:map.getZoom()});
  }
  // Como en Google Maps: un nombre solo se muestra si no pisa a otro ya colocado
  var tn;
  function ordenarEtiquetas(){
    clearTimeout(tn);
    tn = setTimeout(function(){
      var puestas = [];
      var iconos = Array.prototype.map.call(document.querySelectorAll('.sitio .pin'), function(p){
        return {de: p.parentNode, c: p.getBoundingClientRect()};
      });
      var lista = Array.prototype.slice.call(document.querySelectorAll('.sitio .et'));
      lista.sort(function(a, b){ return b.parentNode.classList.contains('sel') - a.parentNode.classList.contains('sel'); });
      lista.forEach(function(e){
        e.classList.remove('oculta');
        if (!e.offsetWidth) return;
        var r = document.createRange(); r.selectNodeContents(e);
        var c = r.getBoundingClientRect(), caja = e.getBoundingClientRect();
        var izq = Math.max(c.left, caja.left), der = Math.min(c.right, caja.right);
        var pisa = puestas.some(function(p){ return izq < p.der && der > p.izq && c.top < p.aba && c.bottom > p.arr; });
        pisa = pisa || iconos.some(function(i){
          return i.de !== e.parentNode && izq < i.c.right && der > i.c.left && c.top < i.c.bottom && c.bottom > i.c.top;
        });
        if (pisa && !e.parentNode.classList.contains('sel')) e.classList.add('oculta'); else puestas.push({izq:izq, der:der, arr:c.top, aba:c.bottom});
      });
    }, 80);
  }

  var t;
  map.on('zoomend', ajustarZoom);
  map.on('zoomend', ordenarEtiquetas);
  map.on('moveend', function(){ clearTimeout(t); t = setTimeout(emitirBounds, 400); });
  ajustarZoom();

  function marcarSel(id, on){
    var m = marcadores[id]; if (!m) return;
    var el = m.getElement(); if (el && el.firstChild) el.firstChild.classList.toggle('sel', on);
    m.setZIndexOffset(on ? 10000 : 0);
  }

  window.setTiendas = function(lista){
    capa.clearLayers(); marcadores = {};
    lista.forEach(function(x){
      var icono = L.divIcon({
        className: '',
        iconSize: [0, 0],
        html: '<div class="sitio"><div class="pin" style="background:' + x[3] + '">' + (x[5] ? CUBIERTOS : BOLSA) + '</div>' +
              '<div class="et">' + esc(x[4]) + '</div></div>'
      });
      var m = L.marker([x[1], x[2]], {icon: icono});
      m.on('click', function(){ enviar({type:'select', id:x[0]}); });
      m.addTo(capa);
      marcadores[x[0]] = m;
    });
    if (sel) marcarSel(sel, true);
    ordenarEtiquetas();
  };
  window.resaltar = function(id){
    if (sel) marcarSel(sel, false);
    sel = id;
    if (id) marcarSel(id, true);
    ordenarEtiquetas();
  };
  window.setUsuario = function(lat, lon){
    if (usuario) map.removeLayer(usuario);
    usuario = L.marker([lat, lon], {icon: L.divIcon({className:'', html:'<div class="yo"></div>', iconSize:[20,20], iconAnchor:[10,10]}), interactive:false, zIndexOffset:-1000}).addTo(map);
  };
  window.irA = function(lat, lon, zoom){ map.setView([lat, lon], zoom || 14); };
  enviar({type:'listo'});
  emitirBounds();
</script></body></html>`;
