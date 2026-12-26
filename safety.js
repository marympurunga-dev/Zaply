
(function () {
  var zlog = window.zLog || function () {}, diag = window.zDiag || function () {};
  /* ---------- live log + blank-list safety ---------- */
  var _rcLog = renderChats;
  renderChats = function () {
    var r = _rcLog.apply(this, arguments);
    try {
      var n = document.querySelectorAll('#chatList .swrap').length, why = [];
      (allChats || []).forEach(function (c) {
        if (!c) return; var x = '';
        try { if (isLocked(c.phone)) x = 'LOCKED'; else if (isArchived(c)) x = 'ARCHIVED'; else if (isHidden(c)) x = 'DELETED-HIDDEN'; } catch (e) {}
        if (x) why.push((c.name || c.phone) + ': ' + x);
      });
      zlog('Chat list drawn: ' + n + ' rows, ' + (allChats ? allChats.length : 0) + ' chats known, filter ' + filt + (why.length ? '. Not shown -> ' + why.join(' | ') : ''), n === 0 && allChats && allChats.length > 0 && filt === 'all');
    } catch (e) {}
    setTimeout(function () {
      try {
        var out = [];
        Array.prototype.forEach.call(document.querySelectorAll('#chatList .swrap'), function (w) {
          var rc = w.getBoundingClientRect(), cs = getComputedStyle(w), nm = (w.querySelector('.mid b') || {}).textContent || w.getAttribute('data-ph');
          out.push(nm + ' y' + Math.round(rc.top) + ' h' + Math.round(rc.height) + (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0 ? ' HIDDEN-BY-CSS' : '') + (rc.height < 5 ? ' ZERO-HEIGHT' : ''));
        });
        if (out.length) zlog('Rows on screen: ' + out.join(' | '));
      } catch (e) {}
    }, 250);
    return r;
  };
  function chatListBlank() {
    try {
      if (curTab !== 'chats' || filt !== 'all' || (($('chatSearch') || {}).value || '').trim()) return false;
      var box = $('chatList'); if (!box || !allChats || !allChats.length) return false;
      var vis = allChats.filter(function (c) { return c && c.phone && !isLocked(c.phone) && !isArchived(c) && !isHidden(c); });
      return vis.length > 0 && !box.querySelector('.swrap');
    } catch (e) { return false; }
  }
  setInterval(function () {
    if (document.hidden || !chatListBlank()) return;
    diag('Chat list was blank' + (window.zStatusLastAt ? ' (' + Math.round((Date.now() - window.zStatusLastAt) / 1000) + 's after the last Status load)' : '') + '. Redrawing it now.');
    try { renderChats(); } catch (e) { diag('Chat list redraw failed: ' + ((e && e.message) || e)); }
  }, 1500);
  function hm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2); }
  function paintLive() {
    try {
      var bx = $('diagBox'); if (!bx || bx.classList.contains('hidden')) return;
      var a = lsGet('zaply_diaglog', []); if (!Array.isArray(a)) a = [];
      var out = $('diagLiveOut'), atEnd = out.scrollTop + out.clientHeight >= out.scrollHeight - 30;
      out.textContent = a.length ? a.map(function (e) { return hm(e.t) + (e.b ? ' \u274C ' : '  ') + e.m + (e.c > 1 ? '  (x' + e.c + ')' : ''); }).join('\n') : 'Nothing logged yet.';
      $('diagLiveN').textContent = a.length ? '(' + a.length + ')' : '';
      if (atEnd) out.scrollTop = out.scrollHeight;
    } catch (e) {}
  }
  setInterval(paintLive, 1000);
  $('diagLiveClear').addEventListener('click', function () { lsSet('zaply_diaglog', []); paintLive(); });
  $('diagLiveCopy').addEventListener('click', function () {
    var t = $('diagLiveOut').textContent;
    try { if (navigator.clipboard) { navigator.clipboard.writeText(t).then(function () { toast('Log copied', true); }, function () { toast('Could not copy'); }); return; } } catch (e) {}
    toast('Could not copy');
  });
  $('diagRestore').addEventListener('click', function () {
    var m = lsGet('zaply_hidden', {}), n = Object.keys(m || {}).length;
    lsSet('zaply_hidden', {}); zlog('Restored ' + n + ' chat(s) hidden by delete'); try { renderChats(); } catch (e) {}
    toast(n ? n + ' chat' + (n > 1 ? 's' : '') + ' restored' : 'No deleted chats to restore', true);
  });
})();
