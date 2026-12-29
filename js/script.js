// Sitio del CCIESAM. El contenido se edita en la carpeta data/ (archivos .json);
// este archivo solo los lee y los dibuja en la página.
(() => {
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Enlaces de Google Drive -> imagen directa; solo se aceptan http(s), # y mailto
const url = (u) => {
  u = String(u || '').trim();
  if (!u) return '';
  const m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([\w-]+)/);
  if (m) return 'https://lh3.googleusercontent.com/d/' + m[1] + '=w1000';
  return /^(https?:|#|mailto:)/.test(u) || /^[\w./-]+\.(png|jpe?g|webp|gif|svg)$/i.test(u) ? u : '';
};
const img = (u, alt, fb) => {
  u = url(u);
  return u ? `<img src="${esc(u)}" alt="${esc(alt)}" loading="lazy" onerror="this.replaceWith(document.createTextNode(this.dataset.f||''))" data-f="${esc(fb || '')}">` : esc(fb || '');
};
const ext = (u) => (u && u[0] !== '#' ? ' target="_blank" rel="noopener"' : '');

const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const parseFecha = (s) => { const m = String(s || '').match(/(\d{4})-(\d{1,2})-(\d{1,2})/); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
const fmtFecha = (d) => `${DIA[d.getDay()]} ${d.getDate()} ${MES[d.getMonth()]}. ${d.getFullYear()}`;
const hoy = new Date(); hoy.setHours(0, 0, 0, 0);

const AREAS = {
  CB: ['Ciencias básicas', '#1f5fd6'], CP: ['Computación y programación', '#0e9aa7'],
  FG: ['Formación general y gestión', '#7a6a58'], CE: ['Circuitos, electrónica y control', '#d4402b'],
  EM: ['Electromagnetismo y máquinas', '#7b3fc4'], SP: ['Sistemas de potencia', '#0b7a4a'],
  TC: ['Termofluidos y centrales', '#c77700'],
};
const ORD = ['Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo', 'Noveno', 'Décimo'];

let D = {}, MALLA = [], BY = {}, EBY = {}, PRE = {}, POST = {};

/* ---------- Noticias: ordenadas por fecha de publicación ---------- */
const fmtCorta = (d) => `${d.getDate()} ${MES[d.getMonth()]}. ${d.getFullYear()}`;
let NEWS = [];
function newsCard(e, i) {
  const pub = parseFecha(e.publicado), ev = parseFecha(e.fecha);
  const tag = ev && ev >= hoy ? '<span class="badge">Próximo</span>' : '';
  return `<button class="nc" type="button" data-n="${i}" aria-label="Abrir: ${esc(e.titulo)}">
    <span class="code">COM-${String(NEWS.length - i).padStart(3, '0')}</span><span class="nc-im">${img(e.imagen, '', e.titulo)}</span>
    <span class="nc-bd">${tag}${pub ? `<span class="pubd">${esc(fmtCorta(pub))}</span>` : ''}<span class="nc-t">${esc(e.titulo)}</span></span></button>`;
}
function abrirNoticia(i) {
  const e = NEWS[i]; if (!e) return;
  const pub = parseFecha(e.publicado), ev = parseFecha(e.fecha), l = url(e.enlace);
  $('#nz-img').innerHTML = url(e.imagen) ? `<img src="${esc(url(e.imagen))}" alt="${esc(e.titulo)}">` : '';
  const tipo = ev ? (ev >= hoy ? 'Próximo evento' : 'Evento') : 'Comunicado';
  const filas = [
    ev ? ['Fecha', fmtFecha(ev)] : null,
    e.hora ? ['Hora', e.hora] : null,
    e.lugar ? ['Lugar', e.lugar] : null,
  ].filter(Boolean);
  const parrafos = String(e.descripcion || '').split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  $('#nz-bd').innerHTML = `<div class="nz-top"><span class="nz-tipo">${tipo}</span>${pub ? `<span class="nz-pub">Publicado el ${esc(fmtCorta(pub))}</span>` : ''}</div>
    <h3 id="nz-t">${esc(e.titulo)}</h3>
    ${filas.length ? `<dl class="nz-ficha">${filas.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    <div class="nz-txt">${parrafos}</div>
    ${l && (!ev || ev >= hoy) ? `<a class="nz-cta" href="${esc(l)}"${ext(l)}>${esc(e.boton || 'Más información')} <span aria-hidden="true">→</span></a>` : ''}
    <span class="nz-sello" aria-hidden="true"><b>CCIESAM</b>${pub ? esc(fmtCorta(pub)) : 'FIEE · UNI'}<b>PUBLICADO</b></span>
    <div class="nz-pie"><span>CCIESAM · FIEE · UNI</span><span>desde 1982</span></div>`;
  const d = $('#nz'); try { d.showModal(); } catch (x) { d.setAttribute('open', ''); }
  $('#nz-bd').scrollTop = 0;
}
let newsN = 10;
function renderEventos() {
  const ev = (D.eventos || []).filter((e) => e.publicar !== false)
    .sort((a, b) => String(b.publicado || b.fecha || '').localeCompare(String(a.publicado || a.fecha || '')));
  NEWS = ev;
  $('#news').innerHTML = ev.slice(0, newsN).map((e, i) => newsCard(e, i)).join('') || '<div class="empty">Pronto publicaremos novedades.</div>';
  $('#more').hidden = ev.length <= newsN;
}
$('#more').addEventListener('click', () => { newsN += 10; renderEventos(); });
$('#news').addEventListener('click', (e) => { const b = e.target.closest('[data-n]'); if (b) abrirNoticia(+b.dataset.n); });
$('#nz-x').addEventListener('click', () => $('#nz').close());
$('#nz').addEventListener('click', (e) => { if (e.target === $('#nz')) $('#nz').close(); });

/* ---------- Tarjeta de curso (materiales y electivos) ---------- */
const GRUPOS = {
  SP: ['Sistemas de potencia y alta tensión', '#0b7a4a'], GE: ['Generación y energía', '#c77700'],
  MQ: ['Máquinas y accionamientos', '#7b3fc4'], IN: ['Instalaciones y diseño eléctrico', '#d4402b'],
  EC: ['Electrónica, control e ingeniería básica', '#1f5fd6'], CO: ['Computación y datos', '#0e9aa7'],
  MG: ['Mercados, gestión y legislación', '#7a6a58'], AC: ['Prácticas, ayudantías y actividades', '#5b6b84'],
};
const LINEAS = {
  GU: ['Gestión y utilización de la energía', '#d4a800', 'Gestión'],
  DI: ['Distribución de la energía', '#5fa12e', 'Distribución'],
  TR: ['Transmisión de la energía', '#2f8fe0', 'Transmisión'],
  GE: ['Generación de la energía', '#ee7a1d', 'Generación'],
  TE: ['Tópicos especiales', '#6b4fb3', 'Tópicos'],
  OT: ['Otros electivos', '#7a8590', 'Otros'],
};
const lineasDe = (c) => (c.lineas && c.lineas.length ? c.lineas : ['OT']);
const SINCE = {};
function desde(k) {
  if (SINCE[k]) return SINCE[k];
  const c = BY[k] || EBY[k];
  if (!c) return 1;
  if (BY[k]) return (SINCE[k] = c.ciclo);
  SINCE[k] = Math.min(10, c.requisitos.length ? Math.max(...c.requisitos.map(desde)) + 1 : 1);
  return SINCE[k];
}
const INFO = () => Object.fromEntries((D.cursos || []).map((c) => [String(c.codigo || '').toUpperCase(), c]));
/* ---------- ilustración de fondo para cada curso ---------- */
const CICON = [
  [/Álgebra/, '<path d="M12 8H7v32h5M36 8h5v32h-5"/><path d="M15 17h4M27 17h4M15 31h4M27 31h4M21 24h6"/>'],
  [/Cálculo|Ecuaciones|Numéric|Optimiz/, '<path d="M30 6c-6 0-6 6-7 18s-1 18-7 18"/><path d="M33 24c3 0 3-6 7-6M8 30c4 0 4 6 8 6"/>'],
  [/Probab|Estadíst/, '<path d="M4 40c8 0 10-30 20-30s12 30 20 30"/><path d="M24 10v30M4 40h40"/>'],
  [/Química/, '<path d="M19 6h10M21 6v13L10 38a3 3 0 0 0 3 4h22a3 3 0 0 0 3-4L27 19V6"/><path d="M15 30h18"/>'],
  [/Dibujo/, '<path d="M24 6l-12 34M24 6l12 34M24 6v-2"/><circle cx="24" cy="10" r="3"/><path d="M14 30c6 4 14 4 20 0"/>'],
  [/Electromagnet/, '<path d="M10 14v12a14 14 0 0 0 28 0V14"/><path d="M10 14h8v12a6 6 0 0 0 12 0V14h8"/><path d="M6 6c4 3 4 7 0 10M42 6c-4 3-4 7 0 10"/>'],
  [/Física|Fundamentos de Electricidad/, '<ellipse cx="24" cy="24" rx="18" ry="7"/><ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(-60 24 24)"/><circle cx="24" cy="24" r="2.5"/>'],
  [/Computación|Algoritmos|Programación|Computador|Aprendizaje|Protocolos|Visión|Información|Digital|Microcontrol/, '<path d="M16 14L6 24l10 10M32 14l10 10-10 10M27 10l-6 28"/>'],
  [/Medidas/, '<path d="M8 34a16 16 0 0 1 32 0"/><path d="M24 34l9-12M12 34h24"/><path d="M11 26l3 2M24 18v3M37 26l-3 2"/>'],
  [/Circuitos Eléctricos/, '<path d="M4 24h8l3-7 5 14 5-14 5 14 3-7h11"/><circle cx="4" cy="24" r="2"/><circle cx="44" cy="24" r="2"/>'],
  [/Electrónic|Dispositivos/, '<path d="M8 24h12M20 14v20M20 20l12-8v-6M20 28l12 8v6"/><path d="M28 34l4 2-1-4"/>'],
  [/Control|Automatiz|Instrumentación/, '<rect x="16" y="16" width="14" height="10"/><path d="M4 21h8M30 21h14M38 21v12H10V25"/><circle cx="12" cy="21" r="3"/>'],
  [/Turbomáquinas|Térmic|Fluidos|Termodin/, '<path d="M24 6c6 8 10 13 10 19a10 10 0 0 1-20 0c0-6 4-11 10-19z"/><path d="M20 28a4 4 0 0 0 4 4"/>'],
  [/Sólidos/, '<path d="M6 34h36M10 34V22h28v12M14 22l10-10 10 10"/>'],
  [/Máquinas|Diseño de Máquinas/, '<circle cx="24" cy="24" r="14"/><path d="M17 30V18l7 9 7-9v12"/><path d="M24 4v6M24 38v6M4 24h6M38 24h6"/>'],
  [/Renovables|Solar/, '<circle cx="24" cy="20" r="7"/><path d="M24 5v4M24 31v4M9 20h4M35 20h4M13 9l3 3M35 9l-3 3M8 42l6-8h20l6 8z"/>'],
  [/Centrales|Generación Distribuida/, '<circle cx="24" cy="24" r="14"/><path d="M14 24c3-7 7-7 10 0s7 7 10 0"/>'],
  [/Líneas|Alta Tensión|Aislamiento|Electrificación Rural|Arco/, '<path d="M24 4L16 44M24 4l8 40M12 14h24M10 24h28M19 24l10 10M29 24L19 34M17 44h14"/>'],
  [/Subestaciones|Tableros|Instalaciones|Electrotecnia|Electricidad Industrial|Mantenimiento|Diseño Eléctrico/, '<rect x="10" y="6" width="28" height="36" rx="2"/><path d="M16 14h6M26 14h6M16 22h16M16 30l4-4 4 4 4-4 4 4"/>'],
  [/Iluminación/, '<path d="M17 30c-3-3-5-6-5-10a12 12 0 0 1 24 0c0 4-2 7-5 10v4H17z"/><path d="M18 40h12M24 20l-3 6h6l-3 6"/>'],
  [/Potencia|Fallas|Transitorios|Calidad|Compensación|Laboratorio de Sistemas/, '<path d="M4 24c4-12 8-12 12 0s8 12 12 0 8-12 12 0"/><path d="M26 4l-6 14h8l-6 14"/>'],
  [/Biomédica/, '<path d="M4 26h10l4-10 6 20 5-14 3 4h12"/>'],
  [/Economía|Mercados|Tarificación|Valuación|Proyectos|Gestión|Regulación|Legislación|Planeamiento|Tesis|Fin de Carrera/, '<path d="M6 40h36M10 40V30M18 40V22M26 40V26M34 40V14"/><path d="M8 24l10-8 8 4 12-10"/>'],
  [/Realidad|Ética|Redacción|Idioma|Inglés|Metodología/, '<path d="M24 12c-5-4-12-4-18-2v28c6-2 13-2 18 2 5-4 12-4 18-2V10c-6-2-13-2-18 2zM24 12v28"/>'],
  [/./, '<path d="M27 4L12 27h10l-3 17 17-25H25z"/>'],
];
const cIcon = (n) => `<svg class="mk-bg" viewBox="0 0 48 48" aria-hidden="true">${CICON.find(([r]) => r.test(n))[1]}</svg>`;

function cursoCard(c, col, sub, linkFallback) {
  const x = INFO()[c.codigo] || {}, l = url(x.enlace) || linkFallback || '';
  const reqs = c.requisitos.map((r) => esc(BY[r]?.nombre || EBY[r]?.nombre || r));
  const n = esc(c.nombre), L = esc(l);
  const IC_LINK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>';
  const IC_OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const IC_GO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16L16 8M9 8h7v7"/></svg>';
  return `<article class="mk${l ? ' has-l' : ''}" style="--c:${col}">
    ${cIcon(c.nombre)}
    <div class="mk-in">
      <h3>${l ? `<a class="mk-lk" href="${L}"${ext(l)}>${n}</a>` : n}</h3>
      <div class="mk-ft">
        <div class="mk-rq"><span>Requisitos</span><div>${reqs.length ? reqs.map((r) => `<i>${r}</i>`).join('') : '<i class="none">Ninguno</i>'}</div></div>
        ${l ? `<div class="mk-act">
          <button type="button" class="mk-ic mk-cp" data-u="${L}" title="Copiar enlace" aria-label="Copiar enlace de ${n}">${IC_LINK}${IC_OK}</button>
          <a class="mk-ic mk-op" href="${L}"${ext(l)} title="Abrir archivos" aria-label="Abrir archivos de ${n}">${IC_GO}</a>
        </div>` : '<span class="mk-na">En preparación</span>'}
      </div>
    </div>
  </article>`;
}

/* ---------- Materiales: cursos obligatorios por ciclo ---------- */
let matCiclo = 1, crArea = 'GU';
// Código de colores de resistencias: cada ciclo lleva el color de su dígito
const RCOL = ['#111', '#7a4a2a', '#d23b2c', '#ee7a1d', '#f2c419', '#2f9e44', '#1f5fd6', '#7b3fc4', '#8a949e', '#f4f4f4'];
const bandas = (n) => String(n).split('').map((d) => RCOL[+d]);
function resistor(n) {
  const b = n === 10 ? [RCOL[1], RCOL[0], RCOL[0]] : [RCOL[n], RCOL[0], '#c9a227']; // n Ω: n-0-×0,1 / 1-0-×1
  return `<span class="res" title="${n} Ω ± 5 %"><svg viewBox="0 0 120 30" aria-hidden="true"><line x1="0" y1="15" x2="22" y2="15"/><line x1="98" y1="15" x2="120" y2="15"/>
    <rect x="22" y="5" width="76" height="20" rx="9" class="rb"/>${b.map((c, i) => `<rect x="${34 + i * 13}" y="5" width="7" height="20" fill="${c}"/>`).join('')}<rect x="82" y="5" width="6" height="20" fill="#c9a227"/></svg><em>${n} Ω ± 5 %</em></span>`;
}
const chipCiclo = (n, on) => { const b = bandas(n); return `<button class="chip cyc" data-mc="${n}" aria-pressed="${on}" style="--b1:${b[0]};--b2:${b[1] || b[0]};--cc:${n === 9 ? '#c9cfd6' : b[0]}"><i class="res" aria-hidden="true"></i>Ciclo ${n}</button>`; };
function renderMateriales() {
  const by = Object.fromEntries((D.materiales || []).map((m) => [+m.ciclo, m]));
  $('#mat-f').innerHTML = ORD.map((_, i) => chipCiclo(i + 1, matCiclo === i + 1)).join('') +
    `<button class="chip cyc" data-mc="E" aria-pressed="${matCiclo === 'E'}" style="--b1:#c9a227;--b2:#c9a227;--cc:#c9a227"><i class="res" aria-hidden="true"></i>Electivos</button>` +
    `<button class="chip cyc" data-mc="0" aria-pressed="${matCiclo === 0}" style="--b1:#b8c0c8;--b2:#b8c0c8;--cc:#14365f"><i class="res" aria-hidden="true"></i>Todos</button>`;
  $('#cr-f').hidden = matCiclo !== 'E';
  if (matCiclo === 'E') { renderElectivos(); return; }
  $('#mat').innerHTML = ORD.map((o, i) => {
    const n = i + 1;
    if (matCiclo && matCiclo !== n) return '';
    const cs = MALLA.filter((c) => c.ciclo === n), fl = url(by[n]?.enlace);
    return `<div class="mat-c" style="--cc:${n === 9 ? '#c9cfd6' : bandas(n)[0]}"><div class="mat-h cyc-h"><div><h3>${o} ciclo</h3><span>${cs.length} cursos · ${cs.reduce((s, c) => s + c.creditos, 0)} créditos</span></div>
      ${fl ? `<a class="btn ghost" href="${esc(fl)}"${ext(fl)}>Carpeta completa del ciclo</a>` : ''}</div>
      <div class="mcs">${cs.map((c) => cursoCard(c, AREAS[c.area][1], '', fl)).join('')}</div></div>`;
  }).join('') + (matCiclo === 0 ? electivosHTML('') : '');
}

/* Electivos por línea de especialización oficial (FIEE) */
function electivosHTML(linea) {
  const E = D.electivos || [];
  const intro = `<div class="mat-c elec-intro"><div class="mat-h"><div><h3>Cursos electivos</h3><span>Necesitas 39 créditos electivos. Agrupados por las líneas de especialización de la FIEE; un curso puede estar en varias.</span></div><a class="btn ghost" href="plan.html#electivos">Guía del plan de estudios</a></div></div>`;
  const bloque = (k) => {
    const cs = E.filter((c) => lineasDe(c).includes(k)).sort((a, b) => desde(a.codigo) - desde(b.codigo));
    const cr = cs.reduce((s, c) => s + c.creditos, 0);
    return `<div class="mat-c" style="--cc:${LINEAS[k][1]}"><div class="mat-h cyc-h"><div><h3>${LINEAS[k][0]}</h3><span>${cs.length} cursos · ${cr} créditos</span></div></div>
      <div class="mcs">${cs.map((c) => cursoCard(c, LINEAS[k][1], '')).join('')}</div></div>`;
  };
  return intro + (linea ? bloque(linea) : Object.keys(LINEAS).map(bloque).join(''));
}
function renderElectivos() {
  $('#cr-f').innerHTML = Object.entries(LINEAS).map(([k, [n, c]]) => `<button class="chip" data-a="${k}" aria-pressed="${crArea === k}"><i style="background:${c}"></i>${n}</button>`).join('') +
    `<button class="chip" data-a="" aria-pressed="${!crArea}">Todas las líneas</button>`;
  $('#mat').innerHTML = electivosHTML(crArea);
}
function renderCursos() {}
function irElectivos() {
  matCiclo = 'E'; renderMateriales();
  document.getElementById('materiales').scrollIntoView();
}
addEventListener('hashchange', () => { if (location.hash === '#electivos') irElectivos(); });

/* ---------- Junta ---------- */
function renderJunta() {
  const card = (p) => {
    const ini = String(p.nombre || '').split(' ').map((w) => w[0]).slice(0, 2).join(''), l = url(p.linkedin);
    return `<div class="pp"><div class="av">${img(p.foto, p.nombre, ini)}</div><div class="rl">${esc(p.cargo)}</div><div class="nm">${esc(p.nombre)}</div><div class="np">N.º CC-26-${String(j.indexOf(p) + 1).padStart(2, '0')}</div>${l ? `<a href="${esc(l)}"${ext(l)}>LinkedIn</a>` : ''}</div>`;
  };
  const j = D.junta || [];
  $('#jt').innerHTML = j.slice(0, 4).map(card).join('');
  $('#jr').innerHTML = j.slice(4).map(card).join('');
  $('#j-title').textContent = D.config.junta_titulo || 'Junta directiva';
}

/* ---------- Configuración: redes, correo, textos ---------- */
const ICON = {
  canal_whatsapp: '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.1.3.6 1.1 1.4 1.8 1 .9 1.8 1.1 2.1 1.3.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.3"/>',
  tiktok: '<path d="M16.5 2h-3.3v13.3a2.9 2.9 0 1 1-2.1-2.8V9.1a6.2 6.2 0 1 0 5.4 6.2V8.6a7.4 7.4 0 0 0 4.3 1.4V6.7a4.3 4.3 0 0 1-4.3-4.7z"/>',
  facebook: '<path d="M14 8V6.3c0-.8.2-1.3 1.4-1.3H17V2h-2.6C11.5 2 10.6 3.8 10.6 6v2H8v3h2.6v11H14V11h2.7l.4-3z"/>',
  linkedin: '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"/>',
};
const NOMBRES = { canal_whatsapp: 'Canal de WhatsApp', instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook', linkedin: 'LinkedIn' };
function renderConfig() {
  const c = D.config;
  if (c.intro) $('#intro').textContent = c.intro;
  if (url(c.logo)) { const l = $('#logo'); l.onload = () => (l.hidden = false); l.src = url(c.logo); }
  const BORNE = ['L1', 'L2', 'L3', 'N', 'PE'];
  $('#soc').innerHTML = Object.keys(NOMBRES).filter((k) => url(c[k])).map((k, i) =>
    `<a href="${esc(url(c[k]))}" target="_blank" rel="noopener"><span class="bn"><i></i><b>${BORNE[i] || 'X' + (i + 1)}</b></span><svg viewBox="0 0 24 24">${ICON[k]}</svg>${NOMBRES[k]}</a>`).join('');
  if (c.correo) { $('#mail').textContent = c.correo; $('#mail').href = 'mailto:' + c.correo; }
  const wa = url(c.canal_whatsapp);
  if (wa) { $('#sld-wa').setAttribute('href', wa); const h = $('#hero-wa'); if (h) { h.href = wa; h.target = '_blank'; h.rel = 'noopener'; } }
  $('#share-acts').innerHTML = (wa ? `<a class="btn" href="${esc(wa)}" target="_blank" rel="noopener">Escríbenos por WhatsApp</a>` : '') +
    (url(c.formulario_material) ? `<a class="btn ghost" href="${esc(url(c.formulario_material))}" target="_blank" rel="noopener">Enviar material</a>` : '') +
    (c.correo ? `<span>${esc(c.correo)}</span>` : '');
}

/* ---------- Interacción ---------- */
$('#menu').addEventListener('click', () => { const o = $('#nav').classList.toggle('open'); $('#menu').setAttribute('aria-expanded', o); });
document.querySelectorAll('#nav a').forEach((a) => a.addEventListener('click', () => $('#nav').classList.remove('open')));
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a],[data-m],[data-c],[data-mc]');
  if (!b) return;
  if (b.dataset.mc !== undefined) { matCiclo = b.dataset.mc === 'E' ? 'E' : +b.dataset.mc; renderMateriales(); }
  else if (b.dataset.a !== undefined) { crArea = b.dataset.a; renderElectivos(); }
});
const spy = new IntersectionObserver((es) => es.forEach((en) => {
  if (en.isIntersecting) document.querySelectorAll('#nav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
}), { rootMargin: '-40% 0px -55% 0px' });
document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));

/* ---------- Carga de datos ---------- */
const get = (f) => fetch('data/' + f, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : [])).catch(() => []);
Promise.all(['config.json', 'eventos.json', 'materiales.json', 'cursos.json', 'junta.json', 'malla.json', 'electivos.json', 'practicas.json', 'investigacion.json', 'software.json'].map(get))
  .then(([config, eventos, materiales, cursos, junta, malla, electivos, practicas, investigacion, software]) => {
    try { renderSoftware(Array.isArray(software) ? {} : software); } catch (e) { console.error(e); }
    const hoy0 = new Date().toISOString().slice(0, 10);
    const rp = $('#ro-prac'); if (rp && practicas.convocatorias) rp.textContent = practicas.convocatorias.length;
    const rc = $('#ro-cong'); if (rc && investigacion.congresos) rc.textContent = investigacion.congresos.filter((c) => (c.fin || c.inicio) >= hoy0).length;
    try { renderInvestigacion(Array.isArray(investigacion) ? {} : investigacion); } catch (e) { console.error(e); }
    try { renderPracticas(Array.isArray(practicas) ? {} : practicas); } catch (e) { console.error(e); }
    D = { config: Array.isArray(config) ? {} : config, eventos, materiales, cursos, junta, electivos };
    EBY = Object.fromEntries(electivos.map((c) => [c.codigo, c]));
    MALLA = malla;
    BY = Object.fromEntries(MALLA.map((c) => [c.codigo, c]));
    PRE = Object.fromEntries(MALLA.map((c) => [c.codigo, c.requisitos]));
    POST = {}; MALLA.forEach((c) => c.requisitos.forEach((r) => (POST[r] = POST[r] || []).push(c.codigo)));
    const rn = $('#ro-news'); if (rn) rn.textContent = (D.eventos || []).length;
    renderConfig(); renderEventos(); renderMateriales(); renderJunta();
    if (location.hash === '#electivos') irElectivos();
  });
/* ---------- Prácticas y empleo ---------- */
const fd = (s) => fmtCorta(new Date(s + 'T12:00:00'));
const SEGC = { GEN: '#ee7a1d', TRA: '#2f8fe0', DIS: '#5fa12e', OPE: '#c9a227', REG: '#7b3fc4', FAB: '#6d7c91' };
let segSel = '';
function renderPracticas(P) {
  const S = P.segmentos || [], C = P.convocatorias || [];
  if (!S.length) return;
  const cuenta = (id) => C.filter((c) => c.segmento === id).length;
  const segs = () => {
    $('#seg').innerHTML = S.map((s) => `<button class="sg${segSel === s.id ? ' on' : ''}" type="button" data-sg="${s.id}" style="--sc:${SEGC[s.id] || '#6d7c91'}">
      <span class="sg-t"><b>${esc(s.nombre)}</b>${cuenta(s.id) ? `<em>${cuenta(s.id)} abierta${cuenta(s.id) > 1 ? 's' : ''}</em>` : ''}</span>
      <span class="sg-r">${esc(s.rol)}</span>
      <span class="sg-w"><small>Qué harías ahí</small>${esc(s.trabajo)}</span>
      <span class="sg-e">${s.empresas.map((e) => `<i>${esc(e)}</i>`).join('')}</span></button>`).join('');
  };
  const lista = () => {
    const L = C.filter((c) => !segSel || c.segmento === segSel);
    const nom = (id) => (S.find((s) => s.id === id) || {}).nombre || '';
    $('#conv').innerHTML = L.length ? L.map((c) => `<article class="cv" style="--sc:${SEGC[c.segmento] || '#6d7c91'}">
        <div class="cv-a"><span class="cv-s">${esc(nom(c.segmento))}</span><b>${esc(c.empresa)}</b></div>
        <div class="cv-b"><h4>${esc(c.puesto)}</h4><span>${esc(c.para)}${c.lugar ? ' · ' + esc(c.lugar) : ''}</span></div>
        <div class="cv-c">${c.visto ? `<small>visto el ${esc(fd(c.visto))}</small>` : ''}${url(c.enlace) ? `<a class="btn" href="${esc(url(c.enlace))}" target="_blank" rel="noopener">Ver aviso</a>` : ''}</div></article>`).join('')
      : `<p class="cv-0">${segSel ? `Ahora no hay convocatorias abiertas en ${esc(nom(segSel))}.` : 'Ahora no hay convocatorias abiertas.'} Revisamos cada 2 días.</p>`;
    if (segSel) $('#conv').insertAdjacentHTML('afterbegin', `<button class="btn ghost cv-all" type="button" data-sg="">Ver todas las convocatorias</button>`);
  };
  segs(); lista();
  $('#pr-upd').textContent = P.actualizado ? `Revisado el ${fd(P.actualizado)} · se actualiza cada 2 días` : '';
  $('#pr-nota').textContent = P.nota || '';
  $('#pr-fuentes').innerHTML = (P.fuentes || []).length ? 'Fuentes: ' + P.fuentes.map((f) => `<a href="${esc(url(f.url))}" target="_blank" rel="noopener">${esc(f.nombre)}</a>`).join(' · ') : '';
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sg]');
    if (!b) return;
    segSel = segSel === b.dataset.sg ? '' : b.dataset.sg;
    segs(); lista();
  });
}
/* ---------- Investigación ---------- */
function renderInvestigacion(I) {
  if (!I.congresos) return;
  const MESC = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
  const d = (s) => new Date(s + 'T12:00:00');
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  $('#inv-lin').innerHTML = (I.lineas || []).map((l, i) => `<div class="ln-c"><span>${String(i + 1).padStart(2, '0')}</span><b>${esc(l.nombre)}</b><p>${esc(l.desc)}</p></div>`).join('');
  $('#inv-pasos').innerHTML = (I.pasos || []).map((p) => `<li><b>${esc(p.t)}</b><span>${esc(p.d)}</span></li>`).join('');
  $('#inv-upd').textContent = I.actualizado ? `Revisado el ${fd(I.actualizado)}` : '';
  $('#inv-cong').innerHTML = I.congresos.slice().sort((a, b) => a.inicio.localeCompare(b.inicio)).map((c) => {
    const ini = d(c.inicio), fin = c.fin ? d(c.fin) : null;
    let est;
    if (!c.cierre) est = '<em class="st st-p">Convocatoria por anunciar</em>';
    else if (d(c.cierre) < hoy) est = '<em class="st st-c">Recepción de papers cerrada</em>';
    else est = `<em class="st st-a">Envíos hasta el ${fd(c.cierre)}</em>`;
    const dia = c.aprox ? '—' : ini.getDate() + (fin && fin.getDate() !== ini.getDate() ? '–' + fin.getDate() : '');
    return `<article class="cg">
      <div class="cg-d"><b>${dia}</b><span>${MESC[ini.getMonth()]} ${ini.getFullYear()}</span></div>
      <div class="cg-b"><span class="cg-t">${esc(c.alcance)} · ${esc(c.lugar)}</span><h4>${esc(c.nombre)}</h4><p>${esc(c.desc)}</p>${est}</div>
      ${url(c.enlace) ? `<a class="btn ghost" href="${esc(url(c.enlace))}" target="_blank" rel="noopener">Sitio web</a>` : ''}</article>`;
  }).join('');
  $('#inv-acc').innerHTML = (I.accesos || []).map((a) => `<a class="ac ${a.tipo === 'UNI' ? 'ac-u' : 'ac-l'}" href="${esc(url(a.enlace))}" target="_blank" rel="noopener">
      <span class="ac-t">${a.tipo === 'UNI' ? 'Con tu cuenta UNI' : 'Acceso libre'}</span><b>${esc(a.nombre)}</b><p>${esc(a.desc)}</p><small>${esc(a.como)}</small></a>`).join('');
  const B = I.biblioteca || {};
  $('#inv-bib').innerHTML = B.enlace ? `Las guías y videos de acceso están en la <a href="${esc(url(B.enlace))}" target="_blank" rel="noopener">${esc(B.nombre)}</a>. Si no puedes entrar, escribe a <a href="mailto:${esc(B.correo)}">${esc(B.correo)}</a>.` : '';
  $('#inv-pap').innerHTML = (I.papers || []).map((p) => `<article class="pa">
      <div class="pa-h"><span class="pa-tm">${esc(p.tema)}</span>${p.abierto ? '<span class="pa-oa">Acceso abierto</span>' : '<span class="pa-u">Con tu cuenta UNI</span>'}</div>
      <h4>${esc(p.titulo)}</h4><span class="pa-a">${esc(p.autores)}</span><span class="pa-f">${esc(p.fuente)}</span>
      <p>${esc(p.por_que)}</p>
      <a class="btn" href="${esc(url(p.enlace))}" target="_blank" rel="noopener">Leer el paper</a></article>`).join('');
}
/* ---------- Software y herramientas ---------- */
let swCat = '';
function renderSoftware(W) {
  const L = W.software || [];
  if (!L.length) return;
  const C = W.categorias || {};
  const LIC = { LIB: ['Libre / gratis', 'lc-l'], EST: ['Gratis para estudiantes', 'lc-e'], COM: ['Comercial', 'lc-c'] };
  const ini = (n) => n.replace(/[^A-Za-zÁÉÍÓÚ0-9 ]/g, ' ').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const draw = () => {
    $('#sw-f').innerHTML = `<button class="chip" data-sw="" aria-pressed="${!swCat}">Todos</button>` +
      Object.entries(C).map(([k, n]) => `<button class="chip" data-sw="${k}" aria-pressed="${swCat === k}">${esc(n)}</button>`).join('');
    $('#sw').innerHTML = L.filter((x) => !swCat || x.cat === swCat).map((x) => {
      const [lt, lc] = LIC[x.licencia] || ['', ''];
      const arch = url(x.archivos);
      return `<article class="swc" style="--sc:${esc(x.color || '#2f6fb8')}">
        <div class="swc-h"><span class="swc-i">${esc(ini(x.nombre))}</span><div><h4>${esc(x.nombre)}</h4><span class="swc-c">${esc(C[x.cat] || '')}</span></div></div>
        <p class="swc-u"><small>Se usa en</small>${esc(x.uso)}</p>
        <p class="swc-l"><span class="lc ${lc}">${lt}</span>${esc(x.lic_txt)}</p>
        <div class="swc-b">${url(x.web) ? `<a class="btn ghost" href="${esc(url(x.web))}" target="_blank" rel="noopener">Web oficial</a>` : ''}
          ${arch ? `<a class="btn" href="${esc(arch)}" target="_blank" rel="noopener">Instalador y guía</a>` : '<span class="swc-p">Instalador y guía · próximamente</span>'}</div></article>`;
    }).join('');
  };
  draw();
  $('#sw-nota').textContent = W.nota || '';
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sw]');
    if (!b) return;
    swCat = b.dataset.sw; draw();
  });
}
})();

/* barra de energización: avanza con el scroll */
(() => {
  const bar = document.getElementById('energ');
  if (!bar) return;
  const upd = () => { const h = document.documentElement; const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight); bar.style.transform = `scaleX(${Math.min(1, p)})`; };
  addEventListener('scroll', upd, { passive: true }); upd();
})();

/* interruptor "subir": aparece al bajar */
(() => {
  const b = document.getElementById('brk');
  if (!b) return;
  const upd = () => { b.hidden = scrollY < 700; };
  addEventListener('scroll', upd, { passive: true }); upd();
  b.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); });
})();

/* reloj del cajetín (hora de Lima) */
(() => {
  const k = document.getElementById('clk');
  if (!k) return;
  const f = new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const t = () => { k.textContent = f.format(new Date()); };
  t(); setInterval(t, 1000);
})();

/* puntos de corriente recorriendo los conductores */
document.querySelectorAll('.tower .cond').forEach((p, i) => {
  const f = p.cloneNode(); f.setAttribute('class', 'flow'); f.style.animationDelay = `${-i * 0.37}s`;
  p.after(f);
});

/* copiar enlace de un curso */
document.addEventListener('click', (e) => {
  const b = e.target.closest('.mk-cp'); if (!b) return;
  e.preventDefault();
  const u = new URL(b.dataset.u, location.href).href;
  const done = () => { b.classList.add('ok'); b.title = 'Enlace copiado'; setTimeout(() => { b.classList.remove('ok'); b.title = 'Copiar enlace'; }, 1600); };
  (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(done).catch(() => { window.prompt('Copia el enlace:', u); });
});
