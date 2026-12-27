/* PATCH 7 fixes: server-side mute, re-lock a locked chat, honest disappearing-messages note. */
(function () {
  if (typeof setMute === 'function') {
    var mute = setMute;
    setMute = function (ph, until) {
      var out = mute.apply(this, arguments);
      if (!/^(g:|c:)/.test(ph)) chatCall('dm_mute', { with: ph, until: until }).catch(function () { toast('Muted on this phone only. Check your internet and mute again.'); });
      return out;
    };
  }

  var cover = null;
  function uncover() { if (cover) cover.remove(); cover = null; }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden || cover || !openWith || !isLocked(openWith)) return;
    cover = mk('div'); cover.style.cssText = 'position:fixed;inset:0;z-index:100010;background:var(--bg,#000);color:var(--text,#fff);display:flex;flex-direction:column;gap:16px;align-items:center;justify-content:center';
    var un = mk('button', '', 'Unlock'), out = mk('button', '', 'Close chat');
    un.onclick = function () { lockAuth().then(uncover).catch(lockFail); };
    out.onclick = function () {
      history.go(document.getElementById('zsh') ? -2 : -1);
      setTimeout(function () { if (!openWith || !isLocked(openWith)) uncover(); }, 300);
    };
    cover.appendChild(mk('b', '', 'This chat is locked')); cover.appendChild(un); cover.appendChild(out);
    document.body.appendChild(cover);
  });

  var pg = document.querySelector('#disapView .pg');
  if (pg) pg.appendChild(mk('p', '', 'This only hides messages on this phone. The other person and the Zanply server still keep them.'));
})();

/* tell the other person I'm typing, at most once every 3 seconds (the server applies the privacy rules) */
(function () {
  var last = 0, who = '';
  document.addEventListener('input', function (e) {
    if (!e.target || e.target.id !== 'msgInput' || !e.target.value.trim() || !openWith || /^(g:|c:)/.test(openWith)) return;
    if (who === openWith && Date.now() - last < 3000) return;
    who = openWith; last = Date.now();
    chatCall('typing', { to: who }).catch(function () {});
  });
})();
