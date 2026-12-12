/* Halaman Institusi dan Galeri */
(function () {
  const T = I18N, $ = s => document.querySelector(s);
  const nf = n => { const s = Number(n).toLocaleString('en-US'); return T.lang === 'id' ? s.replace(/,/g, '.') : s; };
  window.InstPage = {
    render() {
      const u = L[T.lang].ui.inst, fv = [934, 60, 5, 14010, 16300, 20000];
      $('#pg-inst').innerHTML = '<div class="wrap"><h2 class="st">' + u.title + '</h2><div class="card i-head"><img src="assets/fig0.jpg" alt="Logo Tazakka"><div><h3 style="font-size:1.6rem">' + u.name + '</h3><p><span class="ph">' + T.t('team.ph') + '</span>' + T.bidi(u.sum) + '</p><p><b>' + u.addr + ':</b> ' + T.bidi(u.addrTxt) + '</p>' +
        '<div class="src"><b>' + u.src + ':</b> <a href="https://menpan.go.id/site/berita-terkini/dihadapan-santri-wapres-jusuf-kalla-lulusan-ponpes-bisa-jadi-wirausaha" target="_blank" rel="noopener">menpan.go.id</a> · <a href="https://nu.or.id/nasional/hadapi-teknologi-wapres-jk-lembaga-pendidikan-harus-berbenah-of9Nf" target="_blank" rel="noopener">nu.or.id</a><br>' + T.bidi(u.srcNote) + '</div></div></div>' +
        '<h2 class="st" style="margin-top:34px">' + u.facts + '</h2><div class="facts">' + fv.map((v, k) => '<div class="fact"><div class="num">' + nf(v) + '</div><small>' + T.bidi(u.f[k]) + '</small></div>').join('') + '</div>' +
        '<h2 class="st">' + u.objs + '</h2><div>' + u.tags.map(t => '<span class="tag">' + T.bidi(t) + '</span>').join('') + '</div></div>';
    }
  };
  const IMG = [{ s: 'assets/fig1.jpg', c: 'sys' }, { s: 'assets/fig2.jpg', c: 'filt' }, { s: 'assets/fig3.jpg', c: 'iot' }, { s: 'assets/fig0.jpg', c: 'inst' }];
  let flt = 'all', idx = 0, list = [];
  function show() {
    const g = L[T.lang].ui.gal, k = list[idx]; if (!k) return;
    $('#lbImg').src = IMG[k].s; $('#lbImg').alt = g.items[k]; $('#lbCap').innerHTML = T.bidi(T.esc(g.items[k])) + ' · ' + (idx + 1) + '/' + list.length;
  }
  function open(i) { idx = i; $('#lb').classList.add('on'); show(); $('#lbX').focus(); }
  function close() { $('#lb').classList.remove('on'); }
  function step(d) { idx = (idx + d + list.length) % list.length; show(); }
  window.Gallery = {
    openFig(n) { flt = 'all'; this.draw(); list = IMG.map((_, k) => k); open(n - 1); },
    draw() {
      const g = L[T.lang].ui.gal, cats = ['all', 'sys', 'filt', 'iot', 'inst'];
      list = IMG.map((m, k) => k).filter(k => flt === 'all' || IMG[k].c === flt);
      $('#pg-gallery').innerHTML = '<div class="wrap"><h2 class="st">' + T.t('nav.gallery') + '</h2><div class="gal-f">' + cats.map(c => '<button data-c="' + c + '" class="' + (c === flt ? 'on' : '') + '">' + g[c] + '</button>').join('') + '</div><div class="gal">' +
        list.map((k, n) => '<button class="gi" data-n="' + n + '"><div class="im"><img src="' + IMG[k].s + '" alt="' + T.esc(g.items[k]) + '" loading="lazy"></div><div class="t"><small>' + g[IMG[k].c] + '</small>' + T.bidi(T.esc(g.items[k])) + '</div></button>').join('') + '</div></div>';
      document.querySelectorAll('.gal-f button').forEach(b => b.onclick = () => { flt = b.dataset.c; this.draw(); });
      document.querySelectorAll('.gi').forEach(b => b.onclick = () => open(+b.dataset.n));
    },
    render() { this.draw(); $('#lbX').title = L[T.lang].ui.gal.close; },
    init() {
      $('#lbX').onclick = close; $('#lbP').onclick = () => step(-1); $('#lbN').onclick = () => step(1);
      $('#lb').onclick = e => { if (e.target.id === 'lb') close(); };
      document.addEventListener('keydown', e => {
        if (!$('#lb').classList.contains('on')) return;
        const rtl = document.documentElement.dir === 'rtl';
        if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') step(rtl ? -1 : 1); else if (e.key === 'ArrowLeft') step(rtl ? 1 : -1);
      });
    }
  };
})();
