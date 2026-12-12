/* Halaman Tim Peneliti: panggung "starting line-up", 6 detik per anggota */
(function () {
  const T = I18N, $ = s => document.querySelector(s);
  const M = [
    { f: 'Zaini Ahmad El', l: 'Muttaqy', c: '#38bdf8', a: 'a1' },
    { f: 'Azra Syifa', l: 'Giwangkara', c: '#4ade80', a: 'a2' },
    { f: 'Shalahudin Al Ayyubi', l: 'Fadhillah', c: '#fb923c', a: 'a3' },
    { f: 'Muhammad Fatih', l: 'Robbani', c: '#fcd34d', a: 'a4' },
    { f: 'Naufal Virendra', l: 'Heka', c: '#c4b5fd', a: 'a5' },
    { f: 'Asyraf Khairy', l: 'Sudrajat', c: '#f9a8d4', a: 'a6' }
  ];
  const DUR = 6000;
  let i = 0, playing = true, t0 = 0, raf = 0, cv, cx, W = 0, H = 0, parts = [], active = false, tm = 0;
  const sil = (c, id) => '<svg viewBox="0 0 300 520" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16384d"/><stop offset="1" stop-color="#071a27"/></linearGradient><linearGradient id="r' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + c + '" stop-opacity=".9"/><stop offset="1" stop-color="' + c + '" stop-opacity=".2"/></linearGradient></defs>' +
    '<path d="M20 520 C20 400 50 330 110 310 L150 340 L190 310 C250 330 280 400 280 520 Z" fill="url(#g' + id + ')" stroke="url(#r' + id + ')" stroke-width="3"/>' +
    '<path d="M150 340 L128 312 L150 300 L172 312 Z" fill="' + c + '" opacity=".85"/><path d="M150 340 L140 420 L150 450 L160 420 Z" fill="' + c + '" opacity=".6"/>' +
    '<rect x="132" y="262" width="36" height="52" rx="14" fill="url(#g' + id + ')" stroke="url(#r' + id + ')" stroke-width="2"/>' +
    '<ellipse cx="150" cy="190" rx="62" ry="78" fill="url(#g' + id + ')" stroke="url(#r' + id + ')" stroke-width="3"/>' +
    '<path d="M92 170 C96 110 204 110 208 170 C190 140 110 140 92 170Z" fill="#0b2536" stroke="' + c + '" stroke-opacity=".6" stroke-width="2"/></svg>';
  function setup() {
    cv = $('#stCv'); if (!cv) return; cx = cv.getContext('2d');
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    W = cv.width = Math.max(1, r.width * d); H = cv.height = Math.max(1, r.height * d);
    parts = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), s: .5 + Math.random() * 2, v: .0004 + Math.random() * .0012, p: Math.random() * 6 }));
  }
  function hex(c, a) { const n = parseInt(c.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function paint(ts) {
    if (!cx || !W) return;
    const c = M[i].c, rtl = document.documentElement.dir === 'rtl', tt = ts / 1000;
    cx.clearRect(0, 0, W, H);
    cx.fillStyle = '#03121d'; cx.fillRect(0, 0, W, H);
    // sorot cahaya
    [[.25, .7], [.75, -.7]].forEach(([px, sw], k) => {
      const ox = (rtl ? 1 - px : px) * W, a = Math.sin(tt * .6 + k) * .08;
      const g = cx.createLinearGradient(ox, 0, W / 2, H * .8);
      g.addColorStop(0, hex(c, .38)); g.addColorStop(1, hex(c, 0));
      cx.save(); cx.translate(ox, 0); cx.rotate((rtl ? -1 : 1) * (sw * .38 * (k ? -1 : 1) * .0 + (k ? -.28 : .28)) + a);
      cx.beginPath(); cx.moveTo(-6, 0); cx.lineTo(6, 0); cx.lineTo(W * .22, H * 1.1); cx.lineTo(-W * .22, H * 1.1); cx.closePath();
      cx.fillStyle = g; cx.globalAlpha = .55; cx.fill(); cx.restore();
    });
    cx.globalAlpha = 1;
    // lantai grid perspektif
    const hz = H * .62; cx.strokeStyle = hex(c, .28); cx.lineWidth = 1.2 * (W / 1000 + .5);
    for (let k = -14; k <= 14; k++) { cx.beginPath(); cx.moveTo(W / 2 + k * W * .012, hz); cx.lineTo(W / 2 + k * W * .12, H); cx.stroke(); }
    for (let k = 0; k < 12; k++) { const p = ((k + (tt * .4 % 1)) / 12), y = hz + (H - hz) * p * p; cx.globalAlpha = .2 + p * .6; cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke(); }
    cx.globalAlpha = 1;
    const fg = cx.createRadialGradient(W / 2, hz, 0, W / 2, hz, W * .5); fg.addColorStop(0, hex(c, .22)); fg.addColorStop(1, hex(c, 0)); cx.fillStyle = fg; cx.fillRect(0, hz - H * .3, W, H * .6);
    // partikel
    parts.forEach(p => { p.y -= p.v; if (p.y < 0) p.y = 1; const x = (p.x + Math.sin(tt + p.p) * .01) * W; cx.fillStyle = hex(c, .35 + .35 * Math.sin(tt * 2 + p.p)); cx.beginPath(); cx.arc(x, p.y * H, p.s * (W / 900 + .6), 0, 6.3); cx.fill(); });
  }
  function loop(ts) {
    if (!active) return;
    if (playing) { const e = ts - t0; $('#pb').style.width = Math.min(100, e / DUR * 100) + '%'; if (e >= DUR) { go(i + 1); } }
    paint(ts); raf = requestAnimationFrame(loop);
  }
  function go(n) {
    i = (n + M.length) % M.length; t0 = performance.now();
    const m = M[i], st = $('.stage'); if (!st) return;
    st.style.setProperty('--ac', m.c);
    $('#stFig').className = 'fig'; void $('#stFig').offsetWidth; $('#stFig').className = 'fig ' + m.a;
    $('#stFig').innerHTML = sil(m.c, i);
    $('#stF').textContent = m.f; $('#stL').textContent = m.l;
    $('#stCnt').textContent = (i + 1) + ' / ' + M.length;
    $('#stRole').textContent = T.t('team.role') + ' · ' + L[T.lang].art.inst;
    document.querySelectorAll('.th').forEach((t, k) => { t.classList.toggle('on', k === i); });
    $('#pb').style.width = '0';
  }
  function key(e) {
    if (!active) return;
    const rtl = document.documentElement.dir === 'rtl';
    if (e.key === 'ArrowRight') go(i + (rtl ? -1 : 1)); else if (e.key === 'ArrowLeft') go(i + (rtl ? 1 : -1)); else if (e.key === ' ' && document.activeElement.tagName === 'BODY') { e.preventDefault(); toggle(); }
  }
  function toggle() { playing = !playing; if (playing) t0 = performance.now() - (parseFloat($('#pb').style.width) / 100) * DUR; $('#pp').textContent = playing ? '❚❚' : '▶'; $('#pp').title = T.t(playing ? 'team.pause' : 'team.play'); }
  window.TeamPage = {
    render() {
      const a = L[T.lang].art;
      $('#pg-team').innerHTML = '<div class="tnote">' + T.t('team.note') + '</div><div class="stage"><canvas id="stCv"></canvas><div class="lab">' + T.t('team.lab') + '</div>' +
        '<div class="fig" id="stFig"></div><div class="nm"><div class="f" id="stF"></div><div class="l" id="stL"></div></div>' +
        '<div class="prof"><b id="stRole"></b><p><span class="ph">' + T.t('team.ph') + '</span>' + T.t('team.profTxt') + '</p></div>' +
        '<div class="ctrl"><div class="pbar"><i id="pb"></i></div><div class="row"><div class="btns"><button id="pv" title="' + T.t('team.prev') + '">⏮</button><button id="pp" title="' + T.t('team.pause') + '">❚❚</button><button id="nx" title="' + T.t('team.next') + '">⏭</button><span class="cnt" id="stCnt"></span></div>' +
        '<div class="thumbs">' + M.map((m, k) => '<button class="th" style="--c:' + m.c + '" data-k="' + k + '" title="' + m.f + ' ' + m.l + '">' + sil(m.c, 't' + k) + '</button>').join('') + '</div></div></div></div>';
      const rtl = document.documentElement.dir === 'rtl';
      $('#pv').onclick = () => go(i - 1); $('#nx').onclick = () => go(i + 1); $('#pp').onclick = toggle;
      document.querySelectorAll('.th').forEach(b => b.onclick = () => go(+b.dataset.k));
      playing = true; setup(); go(i);
    },
    start() { if (active) return; active = true; playing = true; t0 = performance.now(); setup(); go(i); raf = requestAnimationFrame(loop); },
    stop() { active = false; cancelAnimationFrame(raf); }
  };
  window.addEventListener('keydown', key);
  window.addEventListener('resize', () => { if (active) setup(); });
})();
