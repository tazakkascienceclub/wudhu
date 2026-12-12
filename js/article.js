/* Halaman Artikel: tab, daftar isi, tabel, gambar, persamaan, referensi, penampil PDF */
(function () {
  const $ = s => document.querySelector(s);
  let cur = 0, page = 1, zoom = 100, spy = null;
  const T = I18N;
  const loc = s => {
    if (T.lang !== 'id') return s;
    return String(s).replace(/(\d),(\d{3})/g, '$1§$2').replace(/(\d)\.(\d)/g, '$1,$2').replace(/§/g, '.');
  };
  const pname = s => s.replace('Turbidity', T.k('turb')).replace('Total coliform', T.k('coli'));
  function cell(s) {
    if (s[0] === '@') return T.k(s.slice(1));
    return loc(s);
  }
  function table(n) {
    const a = L[T.lang].art, d = DATA.tb[n], tt = a.t[n];
    let rows = n === 5 ? tt.rows : d.map((r, i) => r.map((c, j) => j === 0 ? (n === 2 || n === 4 ? (c[0] === '@' ? T.k(c.slice(1)) : pname(c)) : cell(c)) : cell(c)));
    const rr = n === 5 ? rows : rows;
    return '<div class="cap"><b>' + T.bidi(tt.cap) + '</b></div><div class="tw"><table><thead><tr>' + tt.head.map(h => '<th>' + T.bidi(h) + '</th>').join('') + '</tr></thead><tbody>' +
      rr.map(r => '<tr>' + r.map(c => '<td>' + T.bidi(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  }
  function blocks(list) {
    const a = L[T.lang].art;
    return list.map(b => {
      if (typeof b === 'string') return '<p>' + T.rich(loc(b)) + '</p>';
      if (b.h) return '<h3 id="h-' + b.h.split(' ')[0].replace('.', '-') + '">' + T.bidi(b.h) + '</h3>';
      if (b.tb) return table(b.tb);
      if (b.fig) return '<figure><img src="' + DATA.figs[b.fig] + '" alt="' + T.esc(b.cap) + '" data-fig="' + b.fig + '"><figcaption class="cap">' + T.bidi(T.esc(b.cap)) + '</figcaption></figure>';
      if (b.eq) return '<div class="eq"><span>' + loc(DATA.eq[b.eq]) + '</span><span>(' + b.eq + ')</span></div>';
      return '';
    }).join('');
  }
  function tabsList() {
    const a = L[T.lang].art;
    return [{ k: 'abs', t: T.t('art.abs') }].concat(a.ch.map((c, i) => ({ k: 'c' + i, t: c.tab }))).concat([{ k: 'ref', t: T.t('art.refs') }]);
  }
  function content(i) {
    const a = L[T.lang].art, tl = tabsList();
    if (i === 0) {
      let cover = '<div class="card" style="margin-bottom:22px;display:flex;gap:18px;align-items:center;flex-wrap:wrap"><img src="assets/fig0.jpg" width="86" height="86" alt="Tazakka" style="object-fit:contain"><div><div class="cn" style="color:var(--o);font-weight:700;font-size:.8rem">' + T.t('art.cover') + '</div><div style="font-size:.92rem">' + a.authors.join(' · ') + '</div><div style="color:var(--mut);font-size:.85rem">' + a.inst + ' · ' + a.year + '</div></div></div>';
      return cover + '<div class="abs"><h2 class="st" id="s-abs">' + T.t('art.abs') + '</h2>' + a.abstract.map(p => '<p>' + T.bidi(loc(p)) + '</p>').join('') + '<div class="kw"><b>' + T.t('art.keywords') + ':</b> ' + T.bidi(a.kw) + '</div></div>';
    }
    if (i === tl.length - 1) {
      return '<h2 class="st">' + T.t('art.refs') + '</h2><ol class="refs">' + DATA.refs.map((r, j) => '<li id="ref-' + (j + 1) + '" value="' + (j + 1) + '">' + T.esc(r) + '</li>').join('') + '</ol>';
    }
    const c = a.ch[i - 1];
    return '<div class="cn">' + T.bidi(c.cn) + '</div><h2 class="st">' + T.bidi(c.title) + '</h2>' + blocks(c.blocks);
  }
  function toc() {
    const root = $('#artBody'), hs = [...root.querySelectorAll('h2.st,h3')];
    const el = $('#toc');
    el.innerHTML = '<b>' + T.t('art.toc') + '</b>' + hs.map((h, i) => { h.id = h.id || 'x' + i; return '<a href="#' + h.id + '" data-t="' + h.id + '">' + h.textContent + '</a>'; }).join('');
    el.querySelectorAll('a').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.dataset.t).scrollIntoView({ behavior: 'smooth' }); });
    if (spy) spy.disconnect();
    if ('IntersectionObserver' in window) {
      spy = new IntersectionObserver(es => {
        es.forEach(e => { if (e.isIntersecting) { el.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.t === e.target.id)); } });
      }, { rootMargin: '-80px 0px -70% 0px' });
      hs.forEach(h => spy.observe(h));
    }
  }
  function refLinks() {
    document.querySelectorAll('#artBody a.cite').forEach(a => a.onclick = e => {
      e.preventDefault();
      cur = tabsList().length - 1; draw();
      const li = document.getElementById('ref-' + a.dataset.ref);
      if (li) { li.classList.add('hl'); li.scrollIntoView({ block: 'center' }); setTimeout(() => li.classList.remove('hl'), 2500); }
    });
  }
  function draw() {
    const tl = tabsList();
    $('#artTabs').innerHTML = tl.map((t, i) => '<button class="' + (i === cur ? 'on' : '') + '" data-i="' + i + '">' + T.bidi(t.t) + '</button>').join('');
    $('#artTabs').querySelectorAll('button').forEach(b => b.onclick = () => { cur = +b.dataset.i; draw(); window.scrollTo({ top: 0 }); });
    $('#artBody').innerHTML = content(cur);
    toc(); refLinks();
    $('#artBody').querySelectorAll('img[data-fig]').forEach(im => im.onclick = () => window.Gallery && Gallery.openFig(+im.dataset.fig));
  }
  function viewer() {
    const n = 13;
    $('#vSel').innerHTML = Array.from({ length: n }, (_, i) => '<option value="' + (i + 1) + '"' + (i + 1 === page ? ' selected' : '') + '>' + T.t('art.page') + ' ' + (i + 1) + ' ' + T.t('art.of') + ' ' + n + '</option>').join('');
    $('#vImg').src = 'assets/pages/p-' + String(page).padStart(2, '0') + '.jpg';
    $('#vImg').style.width = (zoom * 7.2) + 'px';
    $('#vZ').textContent = zoom + '%';
    $('#vR').value = zoom;
  }
  /* Unduh langsung dari berkas statis (tanpa penyimpanan Claude) */
  function download() {
    const a = document.createElement('a'); a.href = 'assets/article.pdf'; a.download = 'Wudhu-Treatment-Tazakka-2026.pdf'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  }
  window.ArticlePage = {
    render() {
      const a = L[T.lang].art;
      $('#pg-article').innerHTML = '<div class="wrap"><div class="art-top"><h1 style="font-size:clamp(1.2rem,2.6vw,1.8rem);flex:1;min-width:260px;margin:0">' + T.bidi(a.title) + '</h1><button class="btn" id="dlBtn">⬇ ' + T.t('art.dl') + '</button></div>' +
        '<div class="tabs" id="artTabs"></div><div class="art-grid"><aside class="toc" id="toc"></aside><div class="body" id="artBody"></div></div>' +
        '<div class="viewer card"><h2 class="st">' + T.t('art.pages') + '</h2><div class="vbar"><select id="vSel"></select><button id="vP">‹</button><button id="vN">›</button><span>' + T.t('art.zoom') + '</span><button id="vM">−</button><input type="range" id="vR" min="50" max="300" step="10"><button id="vA">+</button><b id="vZ"></b></div><div class="vwin"><img id="vImg" alt="PDF"></div></div></div>';
      $('#dlBtn').onclick = download;
      $('#vSel').onchange = e => { page = +e.target.value; viewer(); };
      $('#vP').onclick = () => { page = Math.max(1, page - 1); viewer(); };
      $('#vN').onclick = () => { page = Math.min(13, page + 1); viewer(); };
      $('#vM').onclick = () => { zoom = Math.max(50, zoom - 10); viewer(); };
      $('#vA').onclick = () => { zoom = Math.min(300, zoom + 10); viewer(); };
      $('#vR').oninput = e => { zoom = +e.target.value; viewer(); };
      draw(); viewer();
    }
  };
})();
