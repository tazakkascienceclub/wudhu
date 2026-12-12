/* Halaman Testimoni: pengunjung mengirim kesan; tampil setelah disetujui admin di Supabase. */
window.TestiPage = (function () {
  var root, started = false, st = { rows: [], loading: true, err: '', sent: false, busy: false };
  var TX = {
    id: {
      kicker: 'Testimoni', title: 'Kata <em>pengunjung</em>',
      lead: 'Bagikan pendapat Anda tentang penelitian pengolahan air limbah wudu ini. Testimoni akan tampil setelah diperiksa tim kami.',
      form: 'Tulis testimoni', name: 'Nama', role: 'Peran atau asal (opsional)', rolePh: 'mis. Guru biologi, Santri kelas 5',
      msg: 'Pesan', msgPh: 'Apa yang menarik atau bermanfaat dari penelitian ini?', send: 'Kirim testimoni', sending: 'Mengirim…',
      ok: 'Terima kasih! Testimoni Anda sudah diterima dan akan tampil setelah disetujui.',
      bad: 'Nama minimal 2 huruf dan pesan 10–600 huruf.', fail: 'Gagal mengirim: ',
      list: 'Testimoni pengunjung', empty: 'Belum ada testimoni yang ditampilkan. Jadilah yang pertama!',
      loading: 'Memuat testimoni…', loadFail: 'Testimoni belum bisa dimuat. Coba muat ulang halaman.', note: 'Nama dan pesan akan tampil untuk umum. Jangan menulis data pribadi.'
    },
    en: {
      kicker: 'Testimonials', title: 'What <em>visitors</em> say',
      lead: 'Share your thoughts on this ablution wastewater treatment research. Testimonials appear after our team reviews them.',
      form: 'Write a testimonial', name: 'Name', role: 'Role or origin (optional)', rolePh: 'e.g. Biology teacher, Grade 5 student',
      msg: 'Message', msgPh: 'What did you find interesting or useful in this research?', send: 'Send testimonial', sending: 'Sending…',
      ok: 'Thank you! Your testimonial was received and will appear once approved.',
      bad: 'Name needs at least 2 letters and the message 10–600 characters.', fail: 'Could not send: ',
      list: 'Visitor testimonials', empty: 'No testimonials shown yet. Be the first!',
      loading: 'Loading testimonials…', loadFail: 'Testimonials could not be loaded. Try reloading the page.', note: 'Your name and message will be public. Do not include personal data.'
    },
    ar: {
      kicker: 'الشهادات', title: 'ماذا يقول <em>الزوار</em>',
      lead: 'شارِك رأيك في هذا البحث عن معالجة مياه الوضوء. تظهر الشهادات بعد مراجعة فريقنا لها.',
      form: 'اكتب شهادة', name: 'الاسم', role: 'الصفة أو البلد (اختياري)', rolePh: 'مثلاً: مدرس أحياء، طالب في الصف الخامس',
      msg: 'الرسالة', msgPh: 'ما الذي وجدته مثيراً أو مفيداً في هذا البحث؟', send: 'إرسال الشهادة', sending: 'جارٍ الإرسال…',
      ok: 'شكراً لك! وصلت شهادتك وستظهر بعد الموافقة عليها.',
      bad: 'يجب أن يتكون الاسم من حرفين على الأقل والرسالة من 10 إلى 600 حرف.', fail: 'تعذّر الإرسال: ',
      list: 'شهادات الزوار', empty: 'لا توجد شهادات معروضة بعد. كن الأول!',
      loading: 'جارٍ تحميل الشهادات…', loadFail: 'تعذّر تحميل الشهادات. أعد تحميل الصفحة.', note: 'سيظهر اسمك ورسالتك للجميع. لا تكتب بيانات شخصية.'
    }
  };
  function t(k) { return (TX[I18N.lang] || TX.id)[k]; }
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function cards() {
    if (st.loading) return '<p class="muted">' + t('loading') + '</p>';
    if (st.err) return '<p class="muted">' + t('loadFail') + '</p>';
    if (!st.rows.length) return '<p class="muted">' + t('empty') + '</p>';
    return st.rows.map(function (r) {
      var d = new Date(r.created_at).toLocaleDateString(I18N.lang === 'ar' ? 'ar' : I18N.lang, { year: 'numeric', month: 'short', day: 'numeric' });
      var ini = (r.nama || '?').trim().charAt(0).toUpperCase();
      return '<article class="card ts-card"><div class="ts-h"><span class="ts-av" aria-hidden="true">' + esc(ini) + '</span><div><b>' + esc(r.nama) + '</b><small>' + esc(r.peran || '') + (r.peran ? ' · ' : '') + esc(d) + '</small></div></div>' +
        '<blockquote dir="auto">' + esc(r.pesan) + '</blockquote></article>';
    }).join('');
  }
  function render() {
    if (!root) init(); else if (!root.isConnected) return;
    root.innerHTML = '<div class="wrap"><h2 class="st">' + t('title') + '</h2><p class="muted">' + t('lead') + '</p>' +
      '<div class="ts-grid"><form class="card ts-form" id="tForm" novalidate><h2 class="ts-h3">' + t('form') + '</h2>' +
      '<label>' + t('name') + '<input id="tNama" maxlength="60" autocomplete="name" required></label>' +
      '<label>' + t('role') + '<input id="tPeran" maxlength="60" placeholder="' + esc(t('rolePh')) + '"></label>' +
      '<label>' + t('msg') + '<textarea id="tPesan" rows="5" maxlength="600" placeholder="' + esc(t('msgPh')) + '" required></textarea></label>' +
      '<p class="muted small">' + t('note') + '</p><p id="tOut" class="tout" role="status" aria-live="polite"></p>' +
      '<button class="btn" id="tSend" type="submit">' + t('send') + '</button></form>' +
      '<div><h2 class="ts-h3">' + t('list') + (st.rows.length ? ' <small class="muted">(' + st.rows.length + ')</small>' : '') + '</h2><div class="ts-list" aria-live="polite">' + cards() + '</div></div></div>' +
      '<div style="height:60px"></div></div>';
  }
  async function load() {
    try {
      st.rows = await Backend.list('wudhu_testimoni', 'id,nama,peran,pesan,bahasa,created_at', 'created_at.desc', 100) || [];
      st.err = '';
    } catch (e) { st.err = String(e.message || e); }
    st.loading = false; render();
  }
  function out(msg, bad) { var o = root.querySelector('#tOut'); o.textContent = msg; o.className = 'tout' + (bad ? ' bad' : ' good'); }
  function init() {
    if (started) return; started = true;
    root = $('#pg-testi');
    root.addEventListener('submit', async function (e) {
      if (e.target.id !== 'tForm') return;
      e.preventDefault(); if (st.busy) return;
      var nama = root.querySelector('#tNama').value.trim(), peran = root.querySelector('#tPeran').value.trim(), pesan = root.querySelector('#tPesan').value.trim();
      if (nama.length < 2 || pesan.length < 10 || pesan.length > 600) { out(t('bad'), true); return; }
      var b = root.querySelector('#tSend'); st.busy = true; b.disabled = true; b.textContent = t('sending');
      try {
        await Backend.insert('wudhu_testimoni', { nama: nama, peran: peran || null, pesan: pesan, bahasa: I18N.lang });
        e.target.reset(); out(t('ok'));
      } catch (err) { out(t('fail') + (err.message || err), true); }
      st.busy = false; b.disabled = false; b.textContent = t('send');
    });
    load(); render();
  }
  return { render: render };
})();
