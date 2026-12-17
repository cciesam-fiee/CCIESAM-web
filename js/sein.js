/* Mapa interactivo del SEIN (Leaflet). Los datos están en data/sein.json.
   Leaflet se carga solo cuando la sección se acerca a la pantalla. */
(function () {
  const box = document.getElementById('sein-map');
  if (!box) return;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => n.toLocaleString('es-PE');

  function cargarLeaflet() {
    return new Promise((ok, mal) => {
      if (window.L) return ok();
      const s = document.createElement('script');
      s.src = 'vendor/leaflet/leaflet.js';
      s.onload = ok; s.onerror = mal;
      document.head.appendChild(s);
    });
  }

  function iniciar(D, GEO) {
    const T = D.tipos;
    const map = L.map(box, { zoomControl: true, scrollWheelZoom: false, dragging: !L.Browser.mobile, tap: false, attributionControl: true, minZoom: 5, maxZoom: 10, maxBounds: [[-22, -86], [3, -62]] })
      .setView([-10.2, -75.5], 5);
    // Fondo tipo plano: Perú y países vecinos dibujados desde data/peru.geo.json (Natural Earth, dominio público)
    L.geoJSON(GEO, {
      interactive: false,
      style: (f) => f.properties.peru
        ? { color: '#7fd3ff', weight: 1.6, fillColor: '#14365f', fillOpacity: 0.9 }
        : { color: '#7fd3ff', weight: 0.6, opacity: 0.35, fillColor: '#0f2a4b', fillOpacity: 0.6, dashArray: '3 4' },
    }).addTo(map);
    GEO.features.filter((f) => !f.properties.peru).forEach((f) => {
      const c = { Ecuador: [-1.6, -78.6], Colombia: [1.2, -73.8], Brasil: [-8.5, -70.2], Bolivia: [-15.2, -67.8], Chile: [-19.2, -69.6] }[f.properties.nombre];
      if (c) L.marker(c, { interactive: false, icon: L.divIcon({ className: 'sein-pais', html: f.properties.nombre.toUpperCase(), iconSize: [90, 14] }) }).addTo(map);
    });
    map.attributionControl.setPrefix('Leaflet').addAttribution('Límites: Natural Earth');
    map.fitBounds([[-18.4, -81.4], [-0.1, -68.7]], { padding: [10, 10] });
    [['LIMA', -12.05, -77.04], ['AREQUIPA', -16.4, -71.54], ['TRUJILLO', -8.11, -79.03], ['CUSCO', -13.53, -71.97], ['IQUITOS', -3.75, -73.25], ['PIURA', -5.19, -80.63]].forEach(([n, a, o]) =>
      L.marker([a, o], { interactive: false, icon: L.divIcon({ className: 'sein-cd', html: `<i></i>${n}`, iconSize: [80, 12], iconAnchor: [-6, 6] }) }).addTo(map));
    box.addEventListener('click', () => map.scrollWheelZoom.enable(), { once: true });

    const SE = Object.fromEntries(D.subestaciones.map((s) => [s.id, s]));
    const capaL = L.layerGroup().addTo(map);
    D.lineas.forEach((l) => {
      const pts = l.via.map((id) => [SE[id].lat, SE[id].lon]);
      L.polyline(pts, { color: '#ff4d6d', weight: 3, opacity: 0.55 }).addTo(capaL);
      L.polyline(pts, { color: '#ffd1dc', weight: 2, opacity: 0.9, dashArray: '2 14', className: 'sein-flow' })
        .bindTooltip(`<b>${esc(l.nombre)}</b><br>${esc(l.desc)}`, { sticky: true, className: 'sein-tt' }).addTo(capaL);
    });
    const capaS = L.layerGroup().addTo(map);
    D.subestaciones.forEach((s) => {
      L.marker([s.lat, s.lon], { icon: L.divIcon({ className: 'sein-se', iconSize: [10, 10] }) })
        .bindTooltip(`${esc(s.nombre)} · 500 kV`, { className: 'sein-tt' }).addTo(capaS);
    });

    const capas = {};
    Object.keys(T).forEach((k) => (capas[k] = L.layerGroup().addTo(map)));
    const marcas = [];
    D.centrales.forEach((c, i) => {
      const r = 5 + Math.sqrt(c.mw) * 0.55;
      const m = L.circleMarker([c.lat, c.lon], { radius: r, color: '#fff', weight: 1.2, fillColor: T[c.tipo][1], fillOpacity: 0.85 })
        .bindTooltip(`<b>${esc(c.nombre)}</b><br>${fmt(c.mw)} MW`, { className: 'sein-tt' });
      m.on('click', () => ficha(i));
      c._m = m;
      m.addTo(capas[c.tipo]);
      marcas.push(m);
    });

    function ficha(i) {
      const c = D.centrales[i];
      marcas.forEach((m, j) => m.setStyle({ weight: j === i ? 3 : 1.2, color: j === i ? '#7fd3ff' : '#fff' }));
      $('#sein-i').innerHTML = `<span class="sein-h" style="--tc:${T[c.tipo][1]}">${esc(T[c.tipo][0])}</span>
        <h4>${esc(c.nombre)}</h4>
        <div class="sein-kv"><div><small>Potencia</small><b>${fmt(c.mw)} MW</b></div><div><small>Empresa</small><b>${esc(c.empresa)}</b></div><div><small>Región</small><b>${esc(c.region)}</b></div></div>
        <p>${esc(c.dato)}</p>`;
    }

    const activos = new Set(Object.keys(T));
    function resumen() {
      const vis = D.centrales.filter((c) => activos.has(c.tipo));
      const tot = vis.reduce((s, c) => s + c.mw, 0);
      $('#sein-t').innerHTML = `<div class="sein-tot"><small>Potencia de las centrales mostradas</small><b>${fmt(tot)} MW</b></div>` +
        Object.entries(T).map(([k, [n, col]]) => {
          const mw = D.centrales.filter((c) => c.tipo === k).reduce((s, c) => s + c.mw, 0);
          const p = Math.round((mw / D.centrales.reduce((s, c) => s + c.mw, 0)) * 100);
          return `<div class="sein-bar"><span>${esc(n)}</span><i><em style="width:${p}%;background:${col}"></em></i><b>${fmt(mw)}</b></div>`;
        }).join('');
    }
    $('#sein-f').innerHTML = Object.entries(T).map(([k, [n, col]]) =>
      `<button class="sein-c" type="button" data-t="${k}" aria-pressed="true"><i style="background:${col}"></i>${esc(n)}</button>`).join('') +
      `<button class="sein-c" type="button" data-t="L" aria-pressed="true"><i class="ln5"></i>Líneas 500 kV</button>`;
    $('#sein-f').addEventListener('click', (e) => {
      const b = e.target.closest('[data-t]');
      if (!b) return;
      const k = b.dataset.t, on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on);
      const capa = k === 'L' ? [capaL, capaS] : [capas[k]];
      capa.forEach((c) => (on ? c.addTo(map) : map.removeLayer(c)));
      if (k !== 'L') { on ? activos.add(k) : activos.delete(k); resumen(); }
    });
    resumen();
    $('#sein-n').textContent = D.nota || '';
    setTimeout(() => map.invalidateSize(), 200);
  }

  let hecho = false;
  const arrancar = () => {
    if (hecho) return; hecho = true;
    Promise.all([cargarLeaflet(), fetch('data/sein.json', { cache: 'no-cache' }).then((r) => r.json()), fetch('data/peru.geo.json').then((r) => r.json())])
      .then(([, D, G]) => { box.innerHTML = ''; iniciar(D, G); })
      .catch(() => { box.innerHTML = '<p class="sein-load">No se pudo cargar el mapa. Revisa tu conexión y recarga la página.</p>'; });
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); arrancar(); } }, { rootMargin: '400px' });
    io.observe(box);
  } else arrancar();
})();
