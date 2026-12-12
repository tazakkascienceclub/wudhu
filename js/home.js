/* Beranda: hero kanvas (air limbah -> filter -> air bersih) dan penghitung angka */
(function () {
  const T = I18N, $ = s => document.querySelector(s);
  let cv, cx, W, H, drops = [], raf = 0, on = false;
  const layers = ['#a7c957', '#f4a6c0', '#99f6e4', '#a5b4fc', '#6b7280', '#e0a070'];
  function setup() {
    cv = $('#heroCv'); if (!cv) return; cx = cv.getContext('2d');
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    W = cv.width = Math.max(1, r.width * d); H = cv.height = Math.max(1, r.height * d);
    drops = Array.from({ length: 90 }, () => mk(true));
  }
  function mk(init) { return { x: init ? Math.random() : 0, y: .15 + Math.random() * .7, s: .0008 + Math.random() * .0016, r: 1.5 + Math.random() * 3.5, w: Math.random() * 6 }; }
  function draw(ts) {
    if (!on) return;
    const rtl = document.documentElement.dir === 'rtl', t = ts / 1000, sc = W / 1100 + .4;
    cx.clearRect(0, 0, W, H);
    const fx = .5, fw = .09; // pita filter di tengah
    const X = p => (rtl ? 1 - p : p) * W;
    // pita media filter
    layers.forEach((c, k) => { const x0 = X(fx - fw / 2 + k * fw / 6), ww = fw / 6 * W; cx.fillStyle = c; cx.globalAlpha = .22; cx.fillRect(rtl ? x0 - ww : x0, H * .12, ww + 1, H * .76); });
    cx.globalAlpha = 1;
    // pipa sumber & tangki
    cx.strokeStyle = 'rgba(56,189,248,.25)'; cx.lineWidth = 2 * sc;
    cx.strokeRect(X(.82) - (rtl ? .1 * W : 0), H * .3, .1 * W, H * .4);
    drops.forEach(d => {
      d.x += d.s; if (d.x > 1) Object.assign(d, mk(false));
      const clean = d.x > fx + fw / 2, mid = d.x > fx - fw / 2 && !clean;
      const col = clean ? (d.x > .86 ? [134, 239, 172] : [56, 189, 248]) : mid ? [251, 191, 36] : [251, 146, 60];
      const wob = clean ? 0 : Math.sin(t * 2 + d.w) * .012;
      cx.fillStyle = 'rgba(' + col + ',' + (clean ? .85 : .6) + ')';
      cx.beginPath(); cx.arc(X(d.x), (d.y + wob + (clean ? 0 : Math.sin(t + d.w) * .01)) * H, d.r * (clean ? .8 : 1.1) * sc, 0, 6.3); cx.fill();
    });
    raf = requestAnimationFrame(draw);
  }
  function count() {
    document.querySelectorAll('[data-count]').forEach(el => {
      const to = +el.dataset.count, dec = +(el.dataset.dec || 0), fmt = v => { const s = v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); return T.lang === 'id' ? s.replace(/,/g, '§').replace(/\./g, ',').replace(/§/g, '.') : s; };
      el.textContent = fmt(to); // nilai akhir tetap terlihat bila JS animasi gagal
      const run = () => { const st = performance.now(); (function f(n) { const p = Math.min(1, (n - st) / 1400), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(f); else el.textContent = fmt(to); })(st); };
      if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { run(); io.disconnect(); } }); io.observe(el); }
    });
  }
  window.HomePage = {
    render() {
      const h = L[T.lang].ui.home, a = L[T.lang].art, S = [[934, 0], [60, 0], [14010, 0], [20000, 0], [91.5, 1], [98.2, 1]];
      $('#pg-home').innerHTML = '<div class="hero"><canvas id="heroCv" aria-hidden="true"></canvas><div class="in"><div class="kick">' + h.kick + '</div><h1>' + T.bidi(a.title) + '</h1><p class="sm">' + T.bidi(h.sum) + '</p>' +
        '<div class="by"><img src="assets/fig0.jpg" alt="Tazakka"><span>' + h.by + ': ' + a.authors.join(' · ') + '</span></div>' +
        '<div class="cta"><a class="btn" href="#article">' + h.read + '</a><a class="btn sec" href="#team">' + h.meet + '</a><a class="btn sec" href="#dash">' + h.dash + '</a></div>' +
        '<div class="stats">' + S.map((s, k) => '<div class="stat"><div class="num"><span data-count="' + s[0] + '" data-dec="' + s[1] + '">' + s[0] + '</span></div><small>' + T.bidi(h.s[k]) + '</small></div>').join('') + '</div></div></div>';
      setup(); count();
    },
    start() { if (on) return; on = true; setup(); raf = requestAnimationFrame(draw); },
    stop() { on = false; cancelAnimationFrame(raf); }
  };
  window.addEventListener('resize', () => { if (on) setup(); });
})();
