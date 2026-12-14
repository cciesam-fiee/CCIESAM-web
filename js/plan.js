// Pestaña "Plan de estudios": lee data/malla.json (obligatorios) y data/electivos.json.
(() => {
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const AREAS = {
  CB: ['Ciencias básicas', '#1f5fd6'], CP: ['Computación y programación', '#0e9aa7'],
  FG: ['Formación general y gestión', '#7a6a58'], CE: ['Circuitos, electrónica y control', '#d4402b'],
  EM: ['Electromagnetismo y máquinas', '#7b3fc4'], SP: ['Sistemas de potencia', '#0b7a4a'],
  TC: ['Termofluidos y centrales', '#c77700'],
};
const GRUPOS = {
  GU: ['Gestión y utilización de la energía', '#d4a800', 'Mercados, tarifas, regulación, eficiencia, iluminación y diseño de instalaciones. Según el documento de la FIEE suma 41 créditos.'],
  DI: ['Distribución de la energía', '#5fa12e', 'Instalaciones, redes de distribución, electrificación rural, protección, subestaciones y alta tensión. Según el documento de la FIEE suma 45 créditos.'],
  TR: ['Transmisión de la energía', '#2f8fe0', 'Operación, estabilidad, protección, transitorios, compensación reactiva y alta tensión. Según el documento de la FIEE suma 46 créditos.'],
  GE: ['Generación de la energía', '#ee7a1d', 'Centrales, máquinas, renovables, generación distribuida y mercados. Según el documento de la FIEE suma 43 créditos.'],
  TE: ['Tópicos especiales', '#6b4fb3', 'Computación y datos aplicados: aprendizaje de máquina, sistemas de información y algoritmos.'],
  OT: ['Otros electivos', '#7a8590', 'Electivos que no forman parte de una línea: electrónica, control, laboratorios, prácticas, ayudantías y otros.'],
};
const lineasDe = (c) => (c.lineas && c.lineas.length ? c.lineas : ['OT']);
const ORD = ['Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo', 'Noveno', 'Décimo'];
const REL = [[1, 0, 23], [2, 24, 45], [3, 46, 67], [4, 68, 91], [5, 92, 113], [6, 114, 131], [7, 132, 149], [8, 150, 167], [9, 168, 185], [10, 186, 208]];
const KEY = 'cciesam-plan-aprobados';

let OBL = [], ELE = [], ALL = {}, POST = {}, SINCE = {};
let cyc = 0, grp = '', q = '';
let done = new Set();
try { done = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch (e) {} };

const color = (c) => (c.tipo === 'O' ? AREAS[c.area][1] : GRUPOS[lineasDe(c)[0]][1]);
const nombre = (k) => ALL[k]?.nombre || k;
const cadena = (k) => { const s = new Set(), st = [...(POST[k] || [])]; while (st.length) { const x = st.pop(); if (!s.has(x)) { s.add(x); st.push(...(POST[x] || [])); } } return s; };
const match = (c) => !q || norm(c.nombre + ' ' + c.codigo).includes(q);

function since(k) {
  if (SINCE[k]) return SINCE[k];
  const c = ALL[k];
  if (!c) return 1;
  if (c.tipo === 'O') return (SINCE[k] = c.ciclo);
  SINCE[k] = Math.min(10, c.requisitos.length ? Math.max(...c.requisitos.map(since)) + 1 : 1);
  return SINCE[k];
}

function card(c) {
  const req = c.requisitos.length ? `Requiere <b>${c.requisitos.map((r) => esc(nombre(r))).join(', ')}</b>` : 'Sin prerrequisitos';
  return `<button class="co" data-k="${c.codigo}" style="--c:${color(c)}">
    <div class="co-top"><span class="code">${c.codigo}</span><span class="cr-p">${c.creditos} crédito${c.creditos > 1 ? 's' : ''}</span></div>
    <h4>${esc(c.nombre)}</h4><p class="req">${req}</p>
    ${c.tipo === 'E' ? `<span class="since">Desde el ${since(c.codigo)}.º ciclo</span>` : ''}</button>`;
}

/* ---- Cómo funciona ---- */
function renderComo() {
  $('#rel').innerHTML = REL.map(([n, a, b]) => `<div><b>Ciclo ${n}</b><div class="tr"><i style="left:${a / 208 * 100}%;width:${(b - a) / 208 * 100}%"></i></div><span>${n === 10 ? a + ' o más' : a + '–' + b} cr.</span></div>`).join('');
  const top = OBL.map((c) => [c, cadena(c.codigo).size]).sort((a, b) => b[1] - a[1]).slice(0, 5);
  $('#keys').innerHTML = top.map(([c, n]) => `<button class="key-r" data-k="${c.codigo}"><span>${esc(c.nombre)}<small>${c.codigo} · ${c.ciclo}.º ciclo</small></span><b>${n}<small><br>cursos después</small></b></button>`).join('');
}

/* ---- Obligatorios ---- */
function renderObl() {
  $('#cyc-f').innerHTML = `<button class="chip" data-cy="0" aria-pressed="${!cyc}">Todos</button>` + ORD.map((_, i) => `<button class="chip" data-cy="${i + 1}" aria-pressed="${cyc === i + 1}">Ciclo ${i + 1}</button>`).join('');
  const html = ORD.map((o, i) => {
    const n = i + 1;
    if (cyc && cyc !== n) return '';
    const cs = OBL.filter((c) => c.ciclo === n && match(c));
    if (!cs.length) return '';
    const cr = OBL.filter((c) => c.ciclo === n).reduce((s, c) => s + c.creditos, 0);
    return `<div class="cyc-block"><div class="cyc-h"><h3>${o} ciclo</h3><span>${cs.length} curso${cs.length > 1 ? 's' : ''} · ${cr} créditos</span></div><div class="clist">${cs.map(card).join('')}</div></div>`;
  }).join('');
  $('#obl').innerHTML = html || `<div class="empty-q">Ningún curso obligatorio coincide con “${esc($('#q').value)}”.</div>`;
}

/* ---- Electivos ---- */
function renderEle() {
  $('#grp-f').innerHTML = `<button class="chip" data-g="" aria-pressed="${!grp}">Todas las áreas</button>` + Object.entries(GRUPOS).map(([k, [n, c]]) => `<button class="chip" data-g="${k}" aria-pressed="${grp === k}"><i style="background:${c}"></i>${n}</button>`).join('');
  const html = Object.entries(GRUPOS).map(([k, [n, , d]]) => {
    if (grp && grp !== k) return '';
    const cs = ELE.filter((c) => lineasDe(c).includes(k) && match(c)).sort((a, b) => since(a.codigo) - since(b.codigo) || a.nombre.localeCompare(b.nombre));
    if (!cs.length) return '';
    return `<div class="cyc-block grp-h"><div class="cyc-h"><h3>${n}</h3><span>${cs.length} curso${cs.length > 1 ? 's' : ''}</span><p>${d}</p></div><div class="clist">${cs.map(card).join('')}</div></div>`;
  }).join('');
  $('#elec').innerHTML = html || `<div class="empty-q">Ningún curso electivo coincide con “${esc($('#q').value)}”.</div>`;
}

/* ---- Mi avance ---- */
function renderAvance() {
  const ok = (c) => done.has(c.codigo);
  const crO = OBL.filter(ok).reduce((s, c) => s + c.creditos, 0);
  const crE = ELE.filter(ok).reduce((s, c) => s + c.creditos, 0);
  const tot = crO + crE;
  const rel = (REL.find(([, a, b]) => tot >= a && tot <= b) || REL[9])[0];
  const can = (c) => !ok(c) && c.requisitos.every((r) => done.has(r));
  const nextO = OBL.filter(can).sort((a, b) => a.ciclo - b.ciclo);
  const nextE = ELE.filter(can);
  const pct = (a, b) => Math.min(100, a / b * 100).toFixed(1);
  $('#sum').innerHTML = `<div class="big">${tot}</div><div class="lbl">créditos aprobados · ciclo relativo <b style="color:#fff">${rel}</b></div>
    <div class="row"><span>Obligatorios <b>${crO} / 167</b></span><div class="tr"><i style="width:${pct(crO, 167)}%"></i></div></div>
    <div class="row"><span>Electivos <b>${crE} / 39</b></span><div class="tr"><i style="width:${pct(crE, 39)}%"></i></div></div>
    <div class="row"><span>Para egresar <b>${tot} / 208</b></span><div class="tr"><i style="width:${pct(tot, 208)}%"></i></div></div>
    <h4>Créditos por línea de especialización</h4>
    ${['GU', 'DI', 'TR', 'GE'].map((k) => { const tot = ELE.filter((c) => lineasDe(c).includes(k)).reduce((s, c) => s + c.creditos, 0); const v = ELE.filter((c) => ok(c) && lineasDe(c).includes(k)).reduce((s, c) => s + c.creditos, 0); return `<div class="row"><span>${GRUPOS[k][0].replace(' de la energía', '')} <b>${v} / ${tot}</b></span><div class="tr"><i style="width:${pct(v, tot)}%;background:${GRUPOS[k][1]}"></i></div></div>`; }).join('')}
    <h4>Puedes llevar ahora</h4>
    ${nextO.length ? `<ul>${nextO.map((c) => `<li>${esc(c.nombre)} (${c.ciclo}.º)</li>`).join('')}</ul>` : '<p class="lbl" style="margin:0">Ningún obligatorio pendiente disponible.</p>'}
    <p class="lbl" style="margin:12px 0 0">y ${nextE.length} electivos disponibles (resaltados en la lista).</p>`;
  const row = (c) => `<label class="${ok(c) ? 'ok' : can(c) ? 'can' : ''}"><input type="checkbox" data-d="${c.codigo}"${ok(c) ? ' checked' : ''}>${esc(c.nombre)}<small>${c.codigo} · ${c.creditos}</small></label>`;
  $('#chk').innerHTML = ORD.map((o, i) => `<div class="chk-g"><h3>${o} ciclo</h3><div class="chk-l">${OBL.filter((c) => c.ciclo === i + 1).map(row).join('')}</div></div>`).join('') +
    `<div class="chk-g"><h3>Electivos</h3><div class="chk-l">${ELE.slice().sort((a, b) => a.nombre.localeCompare(b.nombre)).map(row).join('')}</div></div>`;
}

/* ---- Ficha ---- */
function abrir(k) {
  const c = ALL[k];
  if (!c) return;
  const habil = (POST[k] || []).slice().sort((a, b) => since(a) - since(b));
  const total = cadena(k).size;
  const btns = (arr) => arr.length ? arr.map((x) => `<button data-k="${x}">${esc(nombre(x))}</button>`).join('') : '';
  $('#dlg').style.setProperty('--c', color(c));
  $('#d-k').textContent = `${c.codigo} · ${c.tipo === 'O' ? 'Obligatorio' : 'Electivo'}`;
  $('#d-t').textContent = c.nombre;
  $('#d-b').innerHTML = `<div class="facts"><div><b>${c.creditos}</b><span>créditos</span></div>
    <div><b>${c.tipo === 'O' ? c.ciclo + '.º' : 'desde ' + since(k) + '.º'}</b><span>ciclo</span></div>
    <div><b>${total}</b><span>cursos que dependen de este</span></div></div>
    <p class="meta">${c.tipo === 'O' ? 'Área: ' + esc(AREAS[c.area][0]) : 'Línea: ' + lineasDe(c).map((k) => esc(GRUPOS[k][0])).join(' · ')}</p>
    <h4>Necesitas aprobar antes</h4><div class="lnk">${btns(c.requisitos) || '<span class="none">Sin prerrequisitos: lo puedes llevar desde que estés habilitado en su ciclo.</span>'}</div>
    <h4>Te habilita directamente</h4><div class="lnk">${btns(habil) || '<span class="none">No es prerrequisito de otro curso.</span>'}</div>`;
  const d = $('#dlg');
  if (!d.open) { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } }
}
$('#d-x').addEventListener('click', () => $('#dlg').close());
$('#dlg').addEventListener('click', (e) => { if (e.target === $('#dlg')) $('#dlg').close(); });

/* ---- Pestañas ---- */
const TABS = ['como', 'obligatorios', 'electivos', 'avance'];
function route() {
  const h = location.hash.slice(1);
  const t = TABS.includes(h) ? h : 'como';
  TABS.forEach((x) => { $('#t-' + x).hidden = x !== t; });
  document.querySelectorAll('.tabs a').forEach((a) => a.setAttribute('aria-selected', a.dataset.t === t));
  if (t === 'avance') renderAvance();
}
addEventListener('hashchange', () => { route(); if (scrollY > 400) window.scrollTo({ top: $('.tabs-wrap').offsetTop - 64 }); });

/* ---- Eventos ---- */
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-k],[data-cy],[data-g]');
  if (!b) return;
  if (b.dataset.k) abrir(b.dataset.k);
  else if (b.dataset.cy !== undefined) { cyc = +b.dataset.cy; renderObl(); }
  else if (b.dataset.g !== undefined) { grp = b.dataset.g; renderEle(); }
});
document.addEventListener('change', (e) => {
  const i = e.target.closest('[data-d]');
  if (!i) return;
  i.checked ? done.add(i.dataset.d) : done.delete(i.dataset.d);
  save(); renderAvance();
});
$('#upto').addEventListener('change', (e) => {
  const n = +e.target.value;
  if (!n) return;
  OBL.forEach((c) => { if (c.ciclo <= n) done.add(c.codigo); });
  save(); renderAvance(); e.target.value = '';
});
$('#clear').addEventListener('click', () => { done.clear(); save(); renderAvance(); });
$('#q').addEventListener('input', (e) => {
  q = norm(e.target.value.trim());
  renderObl(); renderEle();
  const t = location.hash.slice(1);
  if (q && !['obligatorios', 'electivos'].includes(t)) {
    location.hash = OBL.some(match) || !ELE.some(match) ? 'obligatorios' : 'electivos';
  }
});
$('#menu').addEventListener('click', () => { const o = $('#nav').classList.toggle('open'); $('#menu').setAttribute('aria-expanded', o); });

/* ---- Carga ---- */
const get = (f) => fetch('data/' + f, { cache: 'no-cache' }).then((r) => r.json()).catch(() => []);
Promise.all([get('malla.json'), get('electivos.json')]).then(([m, el]) => {
  OBL = m.map((c) => ({ ...c, tipo: 'O' }));
  ELE = el.map((c) => ({ ...c, tipo: 'E' }));
  [...OBL, ...ELE].forEach((c) => { ALL[c.codigo] = c; });
  [...OBL, ...ELE].forEach((c) => c.requisitos.forEach((r) => (POST[r] = POST[r] || []).push(c.codigo)));
  const ne = $('#n-elec'); if (ne) ne.textContent = ELE.length;
  $('#upto').innerHTML += ORD.map((_, i) => `<option value="${i + 1}">${i + 1}.º ciclo</option>`).join('');
  renderComo(); renderObl(); renderEle(); route();
});
})();
