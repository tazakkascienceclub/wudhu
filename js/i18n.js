/* i18n core: kamus per bahasa dimuat dari lang-*.js */
window.L = window.L || {};
window.I18N = {
  lang: 'id',
  t(k) { const d = L[this.lang] || L.id; return k.split('.').reduce((o, p) => (o == null ? o : o[p]), d.ui) ?? k; },
  k(k) { const d = L[this.lang] || L.id; return (d.k && d.k[k]) || k; },
  esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); },
  /* teks Arab: bungkus run Latin/angka dengan <bdi> agar urutan tidak terbalik */
  bidi(s) {
    if (this.lang !== 'ar') return s;
    s = s.replace(/ < /g, ' &lt; ');
    const sub = '\u2080-\u2089\u00b2\u00b5\u2070-\u2079';
    const re = new RegExp('(<[^>]+>)|([A-Za-z0-9&' + sub + '][A-Za-z0-9' + sub + ' .,%±×\\/°\\-–:+=_&;]*[A-Za-z0-9%' + sub + ';]|[A-Za-z0-9' + sub + '])', 'g');
    return s.replace(re, (m, tag, lat) => tag ? tag : '<bdi>' + lat + '</bdi>');
  },
  /* sitasi [n] menjadi tautan ke daftar referensi */
  cite(s) {
    return s.replace(/\[(\d+)\]/g, (m, n) => '<a class="cite" href="#ref-' + n + '" data-ref="' + n + '"><bdi dir="ltr">[' + n + ']</bdi></a>');
  },
  rich(s) { return this.bidi(this.cite(s)); }
};
