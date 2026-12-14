/* Ruta de la carrera: resumen visual del plan 2018-II.
   Se dibuja en cualquier elemento con la clase .ruta (inicio y plan.html). */
(function () {
  const RCOL = ['#111', '#7a4a2a', '#d23b2c', '#ee7a1d', '#f2c419', '#2f9e44', '#1f5fd6', '#7b3fc4', '#8a949e', '#e4e4e4'];
  const LIN = [['Gestión', '#d4a800'], ['Distribución', '#5fa12e'], ['Transmisión', '#2f8fe0'], ['Generación', '#ee7a1d']];
  const TOPE = 24; // escala del gráfico (créditos)
  const CARGA = 22; // carga normal aproximada por ciclo

  function dibujar(el, malla) {
    const cr = Array.from({ length: 10 }, (_, i) => malla.filter((c) => c.ciclo === i + 1).reduce((s, c) => s + c.creditos, 0));
    const n = Array.from({ length: 10 }, (_, i) => malla.filter((c) => c.ciclo === i + 1).length);
    const obl = cr.reduce((a, b) => a + b, 0);
    const pct = (v) => (v / TOPE) * 100;

    el.innerHTML = `
      <div class="r-eq" role="list">
        <div class="r-t r-o" role="listitem"><b>${obl}</b><span>créditos obligatorios</span><small>${malla.length} cursos · iguales para todos</small></div>
        <i class="r-op">+</i>
        <div class="r-t r-e" role="listitem"><b>39</b><span>créditos electivos</span><small>tú los eliges, según tu línea</small></div>
        <i class="r-op">+</i>
        <div class="r-t r-x" role="listitem"><b>2</b><span>otras actividades</span><small>prácticas, ayudantías…</small></div>
        <i class="r-op">=</i>
        <div class="r-t r-f" role="listitem"><b>208</b><span>créditos</span><small>y egresas</small></div>
      </div>

      <div class="r-ch" aria-label="Créditos obligatorios por ciclo">
        <div class="r-note"><span class="hand">aquí entran tus electivos ↓</span></div>
        <div class="r-plot">
          <div class="r-load" style="bottom:${pct(CARGA)}%"><span>carga normal ≈ ${CARGA} créditos por ciclo</span></div>
          ${cr.map((v, i) => `<div class="r-bar" title="Ciclo ${i + 1}: ${n[i]} cursos obligatorios, ${v} créditos">
              ${v < CARGA ? `<div class="r-gap" style="height:${pct(CARGA - v)}%"></div>` : ''}
              <div class="r-ob" style="height:${pct(v)}%"><b>${v}</b></div></div>`).join('')}
        </div>
        <div class="r-axis">${cr.map((_, i) => `<div class="r-cy" style="--rc:${RCOL[i]}">${i + 1}.º</div>`).join('')}</div>
        <div class="r-axl">ciclo</div>
      </div>

      <div class="r-leg">
        <span><i class="k-ob"></i>Obligatorios del ciclo</span>
        <span><i class="k-gap"></i>Espacio que llenas con electivos</span>
        <span class="r-lns">Líneas: ${LIN.map(([t, c]) => `<em style="--lc:${c}">${t}</em>`).join('')}</span>
      </div>
      <p class="r-take">Del 1.º al 5.º ciclo casi todo es obligatorio. <b>Desde el 6.º la carga de obligatorios baja</b>, y ese espacio lo completas con electivos de la línea que más te interese.</p>`;
  }

  const els = document.querySelectorAll('.ruta');
  if (els.length) fetch('data/malla.json').then((r) => r.json()).then((m) => els.forEach((el) => dibujar(el, m))).catch(() => {});
})();
