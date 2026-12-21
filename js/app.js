/* Aplikasi: rute hash, bahasa, tema, animasi gulir */
(function () {
  const T = I18N, $ = s => document.querySelector(s);
  const ROUTES = ['home', 'article', 'team', 'inst', 'gallery', 'dash', 'testi'];
  const PAGES = { home: HomePage, article: ArticlePage, team: TeamPage, inst: InstPage, gallery: Gallery, dash: DashPage, testi: TestiPage };
  const alias = { home: 'home', article: 'article', team: 'team', inst: 'inst', gallery: 'gallery', dash: 'dash' };
  let route = 'home';
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  function chrome() {
    document.documentElement.lang = T.lang; document.documentElement.dir = L[T.lang].dir;
    document.title = 'Wudhu Treatment – ' + L[T.lang].art.title;
    $('#nav').innerHTML = ROUTES.map(r => '<a href="#' + r + '" data-r="' + r + '">' + T.t('nav.' + r) + '</a>').join('');
    $('#brandTxt').textContent = T.t('site');
    $('#themeBtn').textContent = document.documentElement.dataset.theme === 'light' ? '☾' : '☀';
    $('#themeBtn').title = T.t('theme');
    $('#foot').textContent = L[T.lang].art.inst + ' · ' + L[T.lang].art.year;
    mark();
  }
  function mark() { document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === route)); }
  function reveal() {
    document.querySelectorAll('.pg.on .card,.pg.on .stat,.pg.on .fact,.pg.on .gi').forEach(el => el.classList.add('rv'));
    if (!('IntersectionObserver' in window)) { document.querySelectorAll('.rv').forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
    document.querySelectorAll('.pg.on .rv:not(.in)').forEach(e => io.observe(e));
  }
  function renderAll() {
    ROUTES.forEach(r => { try { PAGES[r].render(); } catch (e) { console.error(r, e); } });
    show(route);
  }
  function show(r) {
    route = ROUTES.includes(r) ? r : 'home';
    document.querySelectorAll('section.pg').forEach(s => s.classList.toggle('on', s.id === 'pg-' + route));
    HomePage[route === 'home' ? 'start' : 'stop'](); TeamPage[route === 'team' ? 'start' : 'stop'](); DashPage[route === 'dash' ? 'start' : 'stop']();
    mark(); window.scrollTo(0, 0); setTimeout(reveal, 30);
  }
  function setLang(l) {
    T.lang = l; store.set('ar_lang', l);
    $('#langSel').value = l; chrome(); renderAll();
  }
  window.addEventListener('hashchange', () => show((location.hash || '#home').slice(1)));
  document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.classList.add('js');
    const th = store.get('ar_theme') || 'dark'; document.documentElement.dataset.theme = th;
    $('#langSel').innerHTML = Object.keys(L).map(k => '<option value="' + k + '">' + L[k].name + '</option>').join('');
    $('#langSel').onchange = e => setLang(e.target.value);
    $('#themeBtn').onclick = () => { const n = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; document.documentElement.dataset.theme = n; store.set('ar_theme', n); chrome(); };
    Gallery.init();
    route = ROUTES.includes((location.hash || '').slice(1)) ? location.hash.slice(1) : 'home';
    const l = store.get('ar_lang');
    T.lang = (l && L[l]) ? l : 'id'; $('#langSel').value = T.lang;
    chrome(); renderAll();
  });
})();
