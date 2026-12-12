/* Dashboard: grafik SVG dan kalkulator dari angka artikel */
(function () {
  const T = I18N, R = DATA.raw, $ = s => document.querySelector(s);
  const C = { p: '#38bdf8', g: '#4ade80', o: '#fb923c', y: '#fcd34d' };
  let param = 'turb';
  const loc = s => { s = String(s); return T.lang === 'id' ? s.replace(/(\d),(\d{3})/g, '$1§$2').replace(/(\d)\.(\d)/g, '$1,$2').replace(/§/g, '.') : s; };
  const nf = (n, d = 2) => { const s = Number(n).toLocaleString('en-US', { maximumFractionDigits: d }); return loc(s); };
  const tip = () => $('#tip');
  function bind(el) {
    el.querySelectorAll('[data-tip]').forEach(n => {
      const show = e => { const t = tip(); t.innerHTML = T.bidi(n.dataset.tip); t.style.display = 'block'; const x = (e.touches ? e.touches[0].clientX : e.clientX), y = (e.touches ? e.touches[0].clientY : e.clientY); t.style.left = Math.min(x + 14, innerWidth - 250) + 'px'; t.style.top = (y + 14) + 'px'; };
      n.addEventListener('mousemove', show); n.addEventListener('touchstart', show, { passive: true }); n.addEventListener('click', show);
      n.addEventListener('mouseleave', () => tip().style.display = 'none');
    });
  }
  function svgWrap(w, h, inner) { return '<svg class="ch" viewBox="0 0 ' + w + ' ' + h + '" role="img">' + inner + '</svg>'; }
  /* animasi bar saat terlihat */
  function animateIn(root) {
    const bars = root.querySelectorAll('.bar[data-h]');
    const go = () => bars.forEach(b => { b.style.transition = 'all .9s cubic-bezier(.2,.8,.2,1)'; b.setAttribute('y', b.dataset.y); b.setAttribute('height', b.dataset.h); });
    setTimeout(go, 2500);
    if (!('IntersectionObserver' in window)) return go();
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { go(); io.disconnect(); } }, { threshold: .2 });
    io.observe(root);
  }
  function barsV(w, h, cats, series, max, colors, fmt, names) {
    const pl = 44, pb = 46, pt = 12, W = w - pl - 10, H = h - pb - pt, bw = W / cats.length, sw = Math.min(40, bw * .7 / series.length);
    let s = '';
    for (let i = 0; i <= 4; i++) { const v = max / 4 * i, y = pt + H - v / max * H; s += '<line class="ax" x1="' + pl + '" x2="' + (w - 10) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (pl - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + nf(v, 0) + '</text>'; }
    cats.forEach((c, i) => {
      series.forEach((sr, j) => {
        const v = sr[i], bh = v / max * H, x = pl + i * bw + (bw - sw * series.length) / 2 + j * sw, y = pt + H - bh;
        s += '<rect class="bar" x="' + x + '" width="' + (sw - 3) + '" rx="4" fill="' + colors[j] + '" y="' + (pt + H) + '" height="0" data-y="' + y + '" data-h="' + bh + '" data-tip="' + T.esc(c) + (names ? ' · ' + T.esc(names[j]) : '') + ': ' + fmt(v) + '"/>';
      });
      s += '<text x="' + (pl + i * bw + bw / 2) + '" y="' + (h - pb + 16) + '" text-anchor="middle">' + T.esc(c) + '</text>';
    });
    return svgWrap(w, h, s);
  }
  function c1() {
    const keys = ['turb', 'tss', 'cod', 'bod', 'coli'];
    const cats = keys.map(k => T.k(k));
    return barsV(520, 280, cats, [keys.map(k => R.rem[k])], 100, [C.p], v => nf(v, 1) + '%', [T.t('dash.removal')]);
  }
  function c2() {
    const keys = ['turb', 'tss', 'cod', 'bod', 'coli'];
    const cats = keys.map(k => T.k(k));
    const aft = keys.map(k => R.ba[k][1] / R.ba[k][0] * 100);
    const raw = k => R.ba[k];
    let svg = barsV(520, 280, cats, [keys.map(() => 100), aft], 100, [C.o, C.g], v => nf(v, 1) + '%', [T.t('dash.before'), T.t('dash.after')]);
    // tooltip with real values
    keys.forEach((k, i) => { const ba = raw(k); svg = svg.replace(new RegExp('(data-tip="' + T.esc(cats[i]) + ' · ' + T.esc(T.t('dash.after')) + ': )'), '$1' + nf(aft[i], 1) + '% (' + nf(ba[1], 2) + ' / ' + nf(ba[0], 2) + ') · '); });
    return svg + '<div class="lg"><span><i style="background:' + C.o + '"></i>' + T.t('dash.before') + '</span><span><i style="background:' + C.g + '"></i>' + T.t('dash.after') + '</span></div>';
  }
  function c3() {
    const w = 520, h = 290, pl = 44, pr = 14, pt = 14, pb = 44, W = w - pl - pr, H = h - pt - pb;
    const xs = R.flow, X = v => pl + (v - 1.5) / 4 * W + 0, Y = v => pt + H - (v - 60) / 40 * H;
    let s = '';
    for (let v = 60; v <= 100; v += 10) s += '<line class="ax" x1="' + pl + '" x2="' + (w - pr) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text x="' + (pl - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + v + '</text>';
    xs.forEach(x => s += '<text x="' + X(x) + '" y="' + (h - pb + 18) + '" text-anchor="middle">' + loc(x.toFixed(1)) + '</text>');
    s += '<text x="' + (pl + W / 2) + '" y="' + (h - 6) + '" text-anchor="middle">' + T.t('dash.flow') + '</text>';
    s += '<rect x="' + (X(3.5) - 22) + '" y="' + pt + '" width="44" height="' + H + '" fill="' + C.y + '" opacity=".12" rx="6"/>';
    const ser = [[R.fTurb, C.p, T.k('turb')], [R.fTss, C.g, T.k('tss')], [R.fRec, C.o, T.t('dash.recovery')]];
    ser.forEach(([d, col, nm]) => {
      s += '<polyline fill="none" stroke="' + col + '" stroke-width="3" stroke-linecap="round" points="' + d.map((v, i) => X(xs[i]) + ',' + Y(v)).join(' ') + '" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" dur="1.2s" fill="freeze"/></polyline>';
      d.forEach((v, i) => s += '<circle cx="' + X(xs[i]) + '" cy="' + Y(v) + '" r="6" fill="' + col + '" data-tip="' + T.esc(nm) + ' @ ' + loc(xs[i].toFixed(1)) + ' L/min: ' + nf(v, 1) + '%"/>');
    });
    s += '<text x="' + X(3.5) + '" y="' + (pt + 12) + '" text-anchor="middle" style="fill:#fcd34d;font-weight:700">★ 3.5</text>';
    return svgWrap(w, h, s) + '<div class="lg">' + ser.map(x => '<span><i style="background:' + x[1] + '"></i>' + T.esc(x[2]) + '</span>').join('') + '</div>';
  }
  function c4() {
    const cats = R.loc.map(k => k === 'mosque' ? T.k('mosque') : k);
    return barsV(520, 280, cats, [R.measured], 6000, [C.p], v => nf(v, 0) + ' ' + T.t('dash.litres'), [T.t('dash.meas')]) +
      '<div class="lg"><span>Σ ' + T.t('dash.meas') + ' = ' + nf(R.measured.reduce((a, b) => a + b, 0), 0) + ' ' + T.t('dash.litres') + '</span><span>' + T.t('dash.theo') + ' = ' + nf(934 * 3 * 5, 0) + ' ' + T.t('dash.litres') + '</span></div>';
  }
  const PM = { turb: ['turb', 'NTU', 20], tss: ['tss', 'mg/L', 40], cod: ['cod', 'mg/L', 80], ph: ['ph', '', 10], coli: ['coli', 'MPN/100 mL', 15000] };
  function c5() {
    const [k, u, mx] = PM[param], cats = R.loc.map(x => x === 'mosque' ? T.k('mosque') : x);
    const seg = '<div class="seg">' + Object.keys(PM).map(p => '<button data-p="' + p + '" class="' + (p === param ? 'on' : '') + '">' + T.bidi(T.k(PM[p][0])) + '</button>').join('') + '</div>';
    return seg + barsV(520, 250, cats, [R[param]], mx, [C.g], v => nf(v, param === 'coli' ? 0 : 1) + ' ' + u, [T.k(k)]);
  }
  function c6() {
    return '<table class="dt"><thead><tr><th>' + T.t('dash.param') + '</th><th>' + T.t('dash.iot') + '</th><th>' + T.t('dash.refi') + '</th><th>' + T.t('dash.err') + '</th><th>' + T.t('dash.rt') + '</th></tr></thead><tbody>' +
      R.iot.map(([k, a, b, e]) => { const calc = Math.abs(a - b) / b * 100; const nm = k === 'turb' ? T.k('turb') + ' (NTU)' : k === 'ph' ? 'pH' : T.k('vol'); return '<tr><td>' + T.bidi(nm) + '</td><td>' + nf(a, 2) + '</td><td>' + nf(b, 2) + '</td><td>' + nf(e, 2) + '</td><td class="ok">' + nf(calc, 2) + '% ✓</td></tr>'; }).join('') + '</tbody></table><div class="sub" style="margin-top:8px">' + T.t('dash.under') + '</div>';
  }
  function calcs() {
    return '<div class="card calc"><h3>' + T.t('dash.k1') + '</h3><label>' + T.t('dash.k1a') + '</label><input id="k1a" type="number" value="16300" min="1"><label>' + T.t('dash.k1b') + '</label><input id="k1b" type="number" value="20000" min="1"><div class="out" id="k1o"></div><div class="sub">' + T.t('dash.k1n') + '</div></div>' +
      '<div class="card calc"><h3>' + T.t('dash.k2') + '</h3><label>' + T.t('dash.k2a') + '</label><input id="k2a" type="range" min="0" max="150" value="0"><div class="sub" id="k2v"></div><div class="sub">' + T.t('dash.k2b') + '</div><div class="out" id="k2o"></div><div class="sub">' + T.t('dash.k2c') + '</div></div>' +
      '<div class="card calc"><h3>' + T.t('dash.k3') + '</h3><label>' + T.t('dash.k3a') + '</label><input id="k3a" type="number" value="934"><label>' + T.t('dash.k3b') + '</label><input id="k3b" type="number" value="3" step="0.1"><label>' + T.t('dash.k3c') + '</label><input id="k3c" type="number" value="5"><div class="out" id="k3o"></div></div>' +
      '<div class="card calc"><h3>' + T.t('dash.k4') + '</h3><label>' + T.t('dash.k4a') + '</label><input id="k4a" type="number" value="13.7" step="any"><label>' + T.t('dash.k4b') + '</label><input id="k4b" type="number" value="1.16" step="any"><div class="out" id="k4o"></div></div>';
  }
  function wireCalcs() {
    const v = id => parseFloat($('#' + id).value) || 0;
    const u = () => {
      const q = v('k1a'), cap = v('k1b'), d = q > 0 ? cap / q : 0;
      $('#k1o').innerHTML = '<em>' + nf(d, 2) + '</em> ' + T.t('dash.days') + ' ≈ ' + nf(d * 24, 1) + ' ' + T.t('dash.hours');
      const dd = v('k2a'), V = 4 * 4 * 1000 * (150 - dd) / 100;
      $('#k2v').textContent = 'd = ' + dd + ' cm  →  ' + (150 - dd) + ' cm';
      $('#k2o').innerHTML = T.t('dash.k2o') + ' = <em>' + nf(V, 0) + '</em> L';
      $('#k3o').innerHTML = '<em>' + nf(v('k3a') * v('k3b') * v('k3c'), 0) + '</em> ' + T.t('dash.litres') + ' (≈ ' + nf(v('k3a') * v('k3b') * v('k3c') / 1440, 2) + ' L/min)';
      const c0 = v('k4a'), ce = v('k4b');
      $('#k4o').innerHTML = T.t('dash.k4o') + ' = <em>' + (c0 > 0 ? nf((c0 - ce) / c0 * 100, 1) : '–') + '%</em>';
    };
    ['k1a', 'k1b', 'k2a', 'k3a', 'k3b', 'k3c', 'k4a', 'k4b'].forEach(i => $('#' + i).oninput = u); u();
  }
  function card(t, s, body, full) { return '<div class="card' + (full ? ' full' : '') + '"><h3>' + T.bidi(t) + '</h3><div class="sub">' + T.bidi(s) + '</div><div class="cbody">' + body + '</div></div>'; }
  function fill() {
    $('#c5').innerHTML = c5();
    $('#c5').querySelectorAll('[data-p]').forEach(b => b.onclick = () => { param = b.dataset.p; fill(); });
    bind($('#c5')); animateIn($('#c5'));
  }
  window.DashPage = {
    render() {
      $('#pg-dash').innerHTML = '<div class="wrap"><h2 class="st">' + T.t('dash.title') + '</h2><p style="color:var(--mut)">' + T.t('dash.sub') + '</p><div class="dg">' +
        card(T.t('dash.c1'), T.t('dash.c1s'), c1()).replace('class="cbody"', 'class="cbody" id="c1"') +
        card(T.t('dash.c2'), T.t('dash.c2s'), c2()).replace('class="cbody"', 'class="cbody" id="c2"') +
        card(T.t('dash.c3'), T.t('dash.c3s'), c3()).replace('class="cbody"', 'class="cbody" id="c3"') +
        card(T.t('dash.c4'), T.t('dash.c4s'), c4()).replace('class="cbody"', 'class="cbody" id="c4"') +
        card(T.t('dash.c5'), T.t('dash.c5s'), '<div id="c5"></div>') +
        card(T.t('dash.c6'), T.t('dash.c6s'), c6()) +
        '<div class="full dg" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">' + calcs() + '</div></div></div>';
      fill(); ['c1', 'c2', 'c3', 'c4'].forEach(i => { bind($('#' + i)); animateIn($('#' + i)); });
      wireCalcs();
    }
  };
})();
