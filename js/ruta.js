/* Ruta de la carrera: resumen interactivo del plan 2018-II.
   Se dibuja en cualquier elemento con la clase .ruta (inicio y plan.html). */
(function () {
  const TOPE = 24;   // escala del gráfico (créditos)
  const CARGA = 22;  // carga normal aproximada por ciclo
  const ORD = ['Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo', 'Noveno', 'Décimo'];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function dibujar(el, malla) {
    const ciclos = Array.from({ length: 10 }, (_, i) => malla.filter((c) => c.ciclo === i + 1));
    const cr = ciclos.map((cs) => cs.reduce((s, c) => s + c.creditos, 0));
    const obl = cr.reduce((a, b) => a + b, 0);
    const pct = (v) => (v / TOPE) * 100;
    const by = Object.fromEntries(malla.map((c) => [c.codigo, c.nombre]));

    el.innerHTML = `
      <div class="rv-eq">
        <div><b>${obl}</b><span>créditos obligatorios</span><small>${malla.length} cursos, iguales para todos</small></div>
        <i>+</i>
        <div><b>39</b><span>créditos electivos</span><small>los eliges según tu línea</small></div>
        <i>+</i>
        <div><b>2</b><span>otras actividades</span><small>prácticas, ayudantías</small></div>
        <i>=</i>
        <div class="rv-tot"><b>208</b><span>créditos</span><small>y egresas</small></div>
      </div>

      <div class="rv-body">
        <div class="rv-chart">
          <div class="rv-phase"><span style="--w:5">Formación base · casi todo obligatorio</span><span style="--w:5">Especialidad · completas con electivos</span></div>
          <div class="rv-plot" role="tablist" aria-label="Elige un ciclo">
            <div class="rv-load" style="bottom:${pct(CARGA)}%"><span>${CARGA} cr. por ciclo</span></div>
            ${cr.map((v, i) => `<button class="rv-bar" role="tab" data-c="${i}" aria-selected="${i === 0}" aria-label="Ciclo ${i + 1}: ${v} créditos obligatorios">
                ${v < CARGA ? `<span class="rv-gap" style="height:${pct(CARGA - v)}%"></span>` : ''}
                <span class="rv-ob" style="--h:${pct(v)}%"><b>${v}</b></span>
                <em>${i + 1}.º</em></button>`).join('')}
          </div>
          <div class="rv-leg"><span><i class="k1"></i>Obligatorios</span><span><i class="k2"></i>Espacio para electivos</span><span class="rv-tip">Toca un ciclo para ver sus cursos</span></div>
        </div>
        <div class="rv-det" aria-live="polite"></div>
      </div>`;

    const det = el.querySelector('.rv-det');
    const bars = [...el.querySelectorAll('.rv-bar')];
    const show = (i) => {
      bars.forEach((b, k) => b.setAttribute('aria-selected', k === i));
      const cs = ciclos[i], v = cr[i], libre = Math.max(0, CARGA - v);
      det.innerHTML = `
        <p class="rv-k">Ciclo ${String(i + 1).padStart(2, '0')}</p>
        <h4>${ORD[i]} ciclo</h4>
        <p class="rv-sum"><b>${v}</b> créditos obligatorios${libre ? ` · <b>≈${libre}</b> de electivos` : ''}</p>
        <ul>${cs.map((c) => `<li><span>${esc(c.nombre)}</span><em>${c.creditos} cr.</em>${c.requisitos.length ? `<small>Pide: ${c.requisitos.map((r) => esc(by[r] || r)).join(', ')}</small>` : ''}</li>`).join('')}</ul>
        <div class="rv-nav"><button type="button" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Ciclo anterior">←</button><button type="button" data-d="1" ${i === 9 ? 'disabled' : ''} aria-label="Ciclo siguiente">→</button><a href="plan.html#obligatorios">Ver el plan completo</a></div>`;
      det.classList.remove('in'); void det.offsetWidth; det.classList.add('in');
    };
    let cur = 0;
    bars.forEach((b, i) => b.addEventListener('click', () => show(cur = i)));
    det.addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) show(cur = Math.min(9, Math.max(0, cur + +b.dataset.d))); });
    el.querySelector('.rv-plot').addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      cur = Math.min(9, Math.max(0, cur + (e.key === 'ArrowRight' ? 1 : -1))); show(cur); bars[cur].focus();
    });
    show(0);

    // las barras crecen cuando la sección entra en pantalla
    const go = () => el.classList.add('rv-on');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) { go(); io.disconnect(); } }, { threshold: 0.25 });
      io.observe(el);
    } else go();
  }

  const els = document.querySelectorAll('.ruta');
  if (els.length) fetch('data/malla.json').then((r) => r.json()).then((m) => els.forEach((el) => dibujar(el, m))).catch(() => {});
})();
