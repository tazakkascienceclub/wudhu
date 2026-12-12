/* Backend Supabase (REST/PostgREST, tanpa library tambahan).
   "key" adalah kunci publishable (publik, aman di browser). JANGAN pernah memakai service_role / secret key.
   Keamanan diatur oleh RLS di supabase/wudhu.sql. */
window.Backend = (function () {
  var CFG = {
    url: 'https://rxfmwgubbmwlyxeefbdk.supabase.co',
    key: 'sb_publishable_NY_Xxj-ag2977RnU194btQ_b7dik8Q_'
  };
  function headers(extra) {
    var h = { apikey: CFG.key, 'Content-Type': 'application/json' };
    for (var k in extra || {}) h[k] = extra[k];
    return h;
  }
  async function req(path, opt) {
    var r = await fetch(CFG.url + '/rest/v1/' + path, opt);
    if (!r.ok) {
      var msg = 'HTTP ' + r.status;
      try { var j = await r.json(); msg = j.message || msg; } catch (e) {}
      var err = new Error(msg); err.status = r.status; throw err;
    }
    var txt = await r.text();
    return txt ? JSON.parse(txt) : null;
  }
  return {
    list: function (table, select, order, limit) {
      return req(table + '?select=' + encodeURIComponent(select) + '&order=' + order + '&limit=' + (limit || 100), { headers: headers() });
    },
    /* return=minimal: baris baru tidak dibaca balik (testimoni baru belum boleh dibaca publik) */
    insert: function (table, row) {
      return req(table, { method: 'POST', headers: headers({ Prefer: 'return=minimal' }), body: JSON.stringify(row) });
    }
  };
})();
