(function () {
  /* log lines are kept on the phone and shown live in the menu: Check notifications > App log */
  var _dg = {};
  function zlog(msg, bad) {
    try {
      var a = lsGet('zaply_diaglog', []); if (!Array.isArray(a)) a = [];
      var last = a[a.length - 1], n = Date.now();
      if (last && last.m === msg) { last.c = (last.c || 1) + 1; last.t = n; } else a.push({ t: n, m: msg, b: bad ? 1 : 0, c: 1 });
      lsSet('zaply_diaglog', a.slice(-80));
    } catch (e) {}
  }
  function diag(msg) { try { var n = Date.now(); if (_dg[msg] && n - _dg[msg] < 60000) return; _dg[msg] = n; zlog(msg, true); } catch (e) {} }
  window.zLog = zlog; window.zDiag = diag;
  window.addEventListener('error', function (e) { var m = (e && e.message) || ''; if (!m || /ResizeObserver|^Script error/i.test(m)) return; diag('JS error: ' + m + (e.lineno ? ' (line ' + e.lineno + ')' : '')); });
  window.addEventListener('unhandledrejection', function (e) { var r = e && e.reason, m = (r && (r.message || r.name)) || String(r || ''); if (m) diag('Promise error: ' + m); });

  /* small add-ons: intro card, chat colours, voice notes, typing bar, chat list, photo grid, full-screen viewer */
  ['/newintro.js?v=3', '/introstyle.js?v=1', '/chatlook.js?v=1', '/voicefix.js?v=1', '/voicelook.js?v=4', '/composerfix.js?v=2', '/listvoice.js?v=6', '/album.js?v=3', '/gallery.js?v=1'].forEach(function (src) {
    var s = document.createElement('script');
    s.src = src;
    document.head.appendChild(s);
  });
})();
