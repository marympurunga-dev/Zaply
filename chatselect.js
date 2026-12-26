/* chatselect.js - Chat list selection and actions: pinning, hiding, deleting and forgetting chats, swipe actions on a chat row, the long-press selection bar and its actions (pin, delete, mute, archive, more), plus their styles.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zChatselectBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== chatselect styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zChatselectCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZCHATSELECT_CSS = [
String.raw`.swrap{position:relative;margin-bottom:12px}
.swrap .row{position:relative;background:var(--card);border:1px solid var(--border);border-radius:24px;padding:14px 16px;margin:0;gap:16px;transition:transform .2s}
.swrap .row .av{width:66px;height:66px}
.swrap .row .mid b{font-size:21px;font-weight:700}.swrap .row .mid span{font-size:17px}
.swrap .row time{font-size:17px}.swrap .row.unread time{color:#25d366;font-weight:600}
.swrap .row .side{align-self:stretch;justify-content:space-between;align-items:flex-end;padding:2px 0}
.swrap .row .star{display:none}
.swrap .row .ubn{min-width:30px;height:30px;border-radius:15px;line-height:30px;font-size:15px}`,
String.raw`.pintag{position:absolute;top:-1px;left:96px;background:var(--bg,#0b141a);border:1px solid #25d366;border-top:none;border-radius:0 0 14px 14px;color:#25d366;font-size:15px;font-weight:600;padding:3px 12px}
.sacts{position:absolute;right:0;top:0;bottom:0;width:252px;display:flex;gap:2px;border-radius:24px;overflow:hidden}
.sacts button{flex:1;border:none;border-radius:0;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:15px;font-weight:600;padding:0}
.sa-more{background:#232b30}.sa-pin{background:#1fa95b}.sa-del{background:#e5393b}`,
String.raw`.pintag{border-color:rgba(37,211,102,.4)}`,
String.raw`.swrap .row{padding:11px 14px!important;gap:12px!important;border-radius:20px!important}
.swrap .row .av{width:56px!important;height:56px!important}
.swrap .row .mid b{font-size:18px!important}.swrap .row .mid span{font-size:15px!important}
.swrap .row time{font-size:13px!important}.swrap .row .ubn{min-width:24px!important;height:24px!important;line-height:24px!important;font-size:13px!important;border-radius:12px!important}
.swrap{margin-bottom:10px!important}`,
String.raw`.pintag{display:none!important}`,
String.raw`#selBar{display:none;align-items:center;gap:6px;padding:6px 4px 10px}#selBar.on{display:flex}
#selBar button{background:none;border:0;color:inherit;width:42px;height:44px;display:flex;align-items:center;justify-content:center;position:relative}
#selBar svg{width:26px!important;height:26px!important}#selBar b{font-size:22px;margin-left:10px}#selBar .sp{flex:1}
#selBar button.slash::after{content:'';position:absolute;width:30px;height:2.5px;background:currentColor;transform:rotate(-45deg);border-radius:2px}
#appView.selmode>header{display:none}
.swrap{position:relative}
.swrap.selrow>.row,.swrap.selrow>div:not(.sacts){background:rgba(37,211,102,.20)!important}
.swrap.selrow::after{content:'\2713';position:absolute;left:52px;top:46px;width:22px;height:22px;border-radius:50%;background:#25d366;color:#04160b;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center;border:2px solid #050906;z-index:2}`,
String.raw`#appView #selBar{padding:10px 6px 12px;gap:2px}
#appView #selBar button{width:54px!important;height:54px!important;min-width:54px}
#appView #selBar button svg{width:32px!important;height:32px!important;min-width:32px;min-height:32px}
#appView #selBar b{font-size:28px!important;margin-left:8px;min-width:40px}
#appView #selBar button.slash::after{width:36px}
#appView #selBar button{width:46px!important;height:50px!important;min-width:46px}
#appView #selBar button svg{width:30px!important;height:30px!important;min-width:30px;min-height:30px}
#appView #selBar b{min-width:30px;margin-left:6px}
#appView #selBar button{width:44px!important;height:46px!important;min-width:44px}
#appView #selBar button svg{width:23px!important;height:23px!important;min-width:23px;min-height:23px}
#appView #selBar b{font-size:22px!important;min-width:26px}
#appView #selBar button.slash::after{width:27px}`,
String.raw`html.islight .sa-more{background:#8696a0}
html.islight .pintag{background:#fff}`
];
function zChatselectCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-chatselect', n); s.textContent = ZCHATSELECT_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== chatselect code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 2 (was lines 2143-2212 of the main script) ---------- */
    var zMigDone, SV, _uc, _rc;
    /* ================= new chat-list look: pins, swipe actions, stories strip, filter chips, bottom bar ================= */
    function pinsGet() { var a = lsGet('zaply_pins', []); return Array.isArray(a) ? a : []; }
    function togglePin(ph) { var a = pinsGet(), i = a.indexOf(ph); if (i > -1) a.splice(i, 1); else a.unshift(ph); lsSet('zaply_pins', a); renderChats(); toast(i > -1 ? 'Chat unpinned' : 'Chat pinned', true); }
    function isHidden(c) { var m = lsGet('zaply_hidden', {}), t = m[c.phone]; return !!t && (new Date(c.at).getTime() || 0) <= t; }
    /* Delete = delete on the server first (so it is gone on every device and in every list), then forget it here. It returns only if a NEW message arrives. */
    function delText(l) {
      var n = l.length, ch = l.filter(function (c) { return c && c.channel && c.owner && c.owner === myPhone; }).length;
      if (ch && ch === n) return n > 1 ? 'Delete these channels? All posts are removed for everyone.' : 'Delete this channel? All posts are removed for everyone.';
      return 'Delete ' + (n > 1 ? n + ' chats' : 'this chat') + '? ' + (n > 1 ? 'They are' : 'It is') + ' removed from your account and ' + (n > 1 ? 'come' : 'comes') + ' back only if a new message arrives.' + (ch ? ' Channels you own are deleted for everyone.' : '');
    }
    function forgetChats(keys) {
      var gone = {}; keys.forEach(function (k) { gone[k] = 1; delete chatMiss[k]; });
      allChats = (allChats || []).filter(function (c) { return !gone[c.phone]; });
      var ch = lsGet('zaply_channels', {}); keys.forEach(function (k) { delete ch[k]; try { localStorage.removeItem('zaply_th_' + k); } catch (e) {} }); lsSet('zaply_channels', ch);
      var hm = lsGet('zaply_hidden', {}); keys.forEach(function (k) { delete hm[k]; }); lsSet('zaply_hidden', hm);
      try { lsSet('zaply_pins', pinsGet().filter(function (k) { return !gone[k]; })); } catch (e) {}
      try { ccSave(allChats); } catch (e) {}
      renderChats();
    }
    function deleteChats(list, after) {
      list = (list || []).filter(Boolean); if (!list.length) return;
      if (!navigator.onLine) return toast('No internet connection. Connect to delete chats.');
      var keys = list.map(function (c) { return c.phone; });
      chatCall('chat_delete', { list: keys }).then(function () {
        forgetChats(keys); if (after) after(); else toast(keys.length > 1 ? 'Chats deleted' : 'Chat deleted', true);
      }).catch(function (e) { toast((e && e.message) || 'Could not delete. Please try again.'); });
    }
    function hideChat(c) { deleteChats([c]); }
    function migrateHidden() {
      if (zMigDone) return; var m = lsGet('zaply_hidden', {}), ks = Object.keys(m || {}); if (!ks.length) { zMigDone = true; return; }
      if (!navigator.onLine) return; zMigDone = true;
      var chans = lsGet('zaply_channels', {}), del = [];
      ks.forEach(function (k) {
        var c = (allChats || []).filter(function (x) { return x.phone === k; })[0];
        if (c) { if (isHidden(c)) del.push(k); } else if (chans[k]) del.push(k);
      });
      if (!del.length) { lsSet('zaply_hidden', {}); return; }
      chatCall('chat_delete', { list: del }).then(function () { forgetChats(del); lsSet('zaply_hidden', {}); }).catch(function () { zMigDone = false; });
    }
    function swipeWrap(r, c) {
      var w = mk('div', 'swrap'), a = mk('div', 'sacts'), pinned = pinsGet().indexOf(c.phone) > -1, W = 252, sx = 0, sy = 0, dx = 0, drag = false, open = false;
      function close() { r.style.transform = ''; open = false; }
      function btn(cls, label, svg, fn) { var b = mk('button', cls); b.innerHTML = svg + '<span>' + label + '</span>'; b.addEventListener('click', function (e) { e.stopPropagation(); close(); fn(); }); return b; }
      a.appendChild(btn('sa-more', 'More', SV.dots, function () { chatActions(c); }));
      a.appendChild(btn('sa-pin', pinned ? 'Unpin' : 'Pin', SV.pin, function () { togglePin(c.phone); }));
      a.appendChild(btn('sa-del', 'Delete', SV.trash, function () { zconfirm(delText([c]), function () { hideChat(c); }, 'Delete'); }));
      w.appendChild(a); w.appendChild(r);
      r.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; dx = 0; drag = false; r.style.transition = 'none'; }, { passive: true });
      r.addEventListener('touchmove', function (e) { var t = e.touches[0], mx = t.clientX - sx, my = t.clientY - sy; if (!drag) { if (Math.abs(mx) > 10 && Math.abs(mx) > Math.abs(my) * 1.5) drag = true; else return; } dx = Math.max(-W, Math.min(0, (open ? -W : 0) + mx)); r.style.transform = 'translateX(' + dx + 'px)'; }, { passive: true });
      ['touchend', 'touchcancel'].forEach(function (n) { r.addEventListener(n, function () { r.style.transition = ''; if (!drag) return; open = dx < -W / 2; r.style.transform = open ? 'translateX(' + (-W) + 'px)' : ''; drag = false; }, { passive: true }); });
      r.addEventListener('click', function (e) { if (open) { e.stopImmediatePropagation(); e.preventDefault(); close(); } }, true);
      return w;
    }
    function chipHtml(path, text, n) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="' + path + '"/></svg><span>' + text + '</span>' + (n ? '<em class="cnt2">' + n + '</em>' : ''); }
    function zChatselectBind1() {
        /* chats that were "deleted" by older versions of the app only on this phone: delete them on the server now */
      zMigDone = false;
      SV = {
      dots: '<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
      pin: '<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z"/></svg>',
      trash: '<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>'
    };
      _uc = updateCounts;
      updateCounts = function () {
      _uc();
      var vis = allChats.filter(function (c) { return !isArchived(c) && !isLocked(c.phone) && !isHidden(c); }), un = vis.filter(isUnread).length;
      $('fAll').innerHTML = chipHtml('M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z', 'All Chats', vis.length);
      $('fUnread').innerHTML = chipHtml('M14.4 6 14 4H5v17h2v-7h5.6l.4 2h7V6z', 'Unread', un);
      $('fGroups').innerHTML = chipHtml('M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z', 'Groups', 0);
      $('fFav').innerHTML = chipHtml('M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z', 'Favorites', 0);
    };
      _rc = renderChats;
      renderChats = function () { try { _rc(); } catch (e) { chatSig = null; try { console.error(e); if (window.zDiag) window.zDiag('Chat list error: ' + ((e && e.message) || e)); } catch (x) {} } try { renderStories(); } catch (e) {} };
    }

    /* ---------- part 2 of 2 (was lines 2221-2277 of the main script) ---------- */
    var selMap, IC;
    function selList() { return Object.keys(selMap).map(function (k) { return selMap[k]; }); }
    function selOn() { return Object.keys(selMap).length > 0; }
    function SV_PIN() { return 'M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z'; }
    function ib(id, path, label) { return '<button id="' + id + '" aria-label="' + label + '"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="' + path + '"/></svg></button>'; }
    function selPaint() {
      var on = selOn(); $('appView').classList.toggle('selmode', on); $('selBar').classList.toggle('on', on); $('selN').textContent = selList().length;
      Array.prototype.forEach.call(document.querySelectorAll('#chatList .swrap'), function (w) { w.classList.toggle('selrow', !!selMap[w.getAttribute('data-ph')]); });
      var l = selList(), allPinned = l.length && l.every(function (c) { return pinsGet().indexOf(c.phone) > -1; });
      $('selPin').classList.toggle('slash', !!allPinned);
      var allMuted = l.length && l.every(function (c) { return isMuted(c.phone); }); $('selMute').classList.toggle('slash', false); $('selMute').title = allMuted ? 'Unmute' : 'Mute';
    }
    function selClear() { selMap = {}; selPaint(); }
    function selToggle(c) { if (selMap[c.phone]) delete selMap[c.phone]; else selMap[c.phone] = c; selPaint(); }
    function zChatselectBind2() {
        /* ===== v2 chat list: long-press selection bar (replaces swipe buttons), pinned mark, stories only for status, starred tab ===== */
      selMap = {};
      IC = {
      back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
      pin: SV_PIN(), trash: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
      mute: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zM2.1 3.5 3.5 2.1 21.9 20.5l-1.4 1.4-2.6-2.6H4v-1l2-2v-5c0-1.7.7-3.2 1.9-4.3L2.1 3.5zM18 16.2V11c0-3.1-1.6-5.6-4.5-6.3V4a1.5 1.5 0 0 0-3 0v.7c-.4.1-.8.3-1.2.5L18 16.2z',
      arch: 'M20.5 6.1 19.1 4.4c-.3-.3-.7-.4-1.1-.4H6c-.4 0-.8.1-1.1.4L3.5 6.1C3.2 6.5 3 6.9 3 7.5V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V7.5c0-.6-.2-1-.5-1.4zM12 17.5 6.5 12H10v-2h4v2h3.5L12 17.5zM5.2 6l.8-1h12l.8 1H5.2z',
      dots: 'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'
    };
      (function buildSelBar() {
      var bar = mk('div', ''); bar.id = 'selBar';
      bar.innerHTML = ib('selBack', IC.back, 'Back') + '<b id="selN">1</b><span class="sp"></span>' + ib('selPin', IC.pin, 'Pin') + ib('selDel', IC.trash, 'Delete') + ib('selMute', IC.mute, 'Mute') + ib('selArch', IC.arch, 'Archive') + ib('selMore', IC.dots, 'More');
      var h = $('appView').querySelector('header'); h.parentNode.insertBefore(bar, h);
    })();
      swipeWrap = function (r, c) { var w = mk('div', 'swrap'); w.setAttribute('data-ph', c.phone); if (selMap[c.phone]) w.classList.add('selrow'); w.appendChild(r); return w; };
      attachLong = function (r, c) {
      var tm = 0, sx = 0, sy = 0;
      function fire() { r._lp = true; if (navigator.vibrate) { try { navigator.vibrate(15); } catch (e) {} } if (!selMap[c.phone]) selToggle(c); }
      r.addEventListener('touchstart', function (e) { r._lp = false; var t = e.touches[0]; sx = t.clientX; sy = t.clientY; clearTimeout(tm); tm = setTimeout(fire, 450); }, { passive: true });
      r.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (Math.abs(t.clientX - sx) > 8 || Math.abs(t.clientY - sy) > 8) clearTimeout(tm); }, { passive: true });
      ['touchend', 'touchcancel'].forEach(function (n) { r.addEventListener(n, function () { clearTimeout(tm); }, { passive: true }); });
      r.addEventListener('contextmenu', function (e) { e.preventDefault(); clearTimeout(tm); fire(); });
      r.addEventListener('click', function (e) { if (r._lp) { e.stopImmediatePropagation(); e.preventDefault(); r._lp = false; return; } if (selOn()) { e.stopImmediatePropagation(); e.preventDefault(); selToggle(c); } }, true);
    };
      $('selBack').addEventListener('click', selClear);
      $('selPin').addEventListener('click', function () { var l = selList(), a = pinsGet(), allP = l.every(function (c) { return a.indexOf(c.phone) > -1; }); l.slice().reverse().forEach(function (c) { var i = a.indexOf(c.phone); if (allP) { if (i > -1) a.splice(i, 1); } else if (i < 0) a.unshift(c.phone); }); lsSet('zaply_pins', a); selClear(); renderChats(); toast(allP ? 'Unpinned' : 'Pinned', true); });
      $('selDel').addEventListener('click', function () { var l = selList(); zconfirm(delText(l), function () { selClear(); deleteChats(l); }, 'Delete'); });
      $('selMute').addEventListener('click', function () { var l = selList(), allM = l.every(function (c) { return isMuted(c.phone); }); if (allM) { l.forEach(function (c) { setMute(c.phone, 0); }); selClear(); renderChats(); toast('Notifications on', true); } else if (l.length === 1) { var c0 = l[0]; selClear(); muteChoose(c0); } else { l.forEach(function (c) { setMute(c.phone, -1); }); selClear(); renderChats(); toast('Muted', true); } });
      $('selArch').addEventListener('click', function () { var l = selList(); l.forEach(function (c) { setArchived(c.phone, !isArchived(c)); }); selClear(); renderChats(); toast('Archived', true); });
      $('selMore').addEventListener('click', function (e) {
      e.stopPropagation(); var odd = document.getElementById('zdd'); if (odd) { odd.remove(); return; }
      var l = selList(), one = l.length === 1 ? l[0] : null, allUn = l.every(isUnread), items = [];
      items.push([allUn ? 'Mark as read' : 'Mark as unread', function () { l.forEach(function (c) { if (allUn) markSeen(c.phone); else { try { localStorage.setItem('zaply_unread_' + c.phone, '1'); } catch (e) {} } }); selClear(); renderChats(); }]);
      items.push(['Select all', function () { Array.prototype.forEach.call(document.querySelectorAll('#chatList .swrap'), function (w) { var ph = w.getAttribute('data-ph'); var c = allChats.filter(function (x) { return x.phone === ph; })[0]; if (c) selMap[ph] = c; }); selPaint(); }]);
      items.push(['Lock chat', function () { l.forEach(function (c) { pcSet('clock', c.phone, true); unlockedChats[c.phone] = 0; }); selClear(); renderChats(); toast('Chat locked. It\u2019s now in Locked chats.', true); }]);
      var allF = l.every(function (c) { return favs().indexOf(c.phone) > -1; });
      items.push([allF ? 'Remove from favourites' : 'Add to favourites', function () { var a = favs(); l.forEach(function (c) { var i = a.indexOf(c.phone); if (allF) { if (i > -1) a.splice(i, 1); } else if (i < 0) a.push(c.phone); }); lsSet('zaply_favs', a); selClear(); renderChats(); }]);
      items.push(['Clear chat', function () { zconfirm('Clear all messages in ' + (l.length > 1 ? 'these chats' : 'this chat') + ' on this phone?', function () { var m = lsGet('zaply_cleared', {}); l.forEach(function (c) { m[c.phone] = Date.now(); }); lsSet('zaply_cleared', m); selClear(); renderChats(); toast('Chat cleared', true); }, 'Clear'); }]);
      if (one && !one.group) items.push(['Block', function () { zconfirm('Block ' + (one.name || one.phone) + '?', function () { chatCall('block', { phone: one.phone }).then(function () { selClear(); renderChats(); toast('Blocked', true); }).catch(function () { toast('Could not block'); }); }, 'Block'); }]);
      if (one && one.group) { items.push(['Group info', function () { selClear(); openThread({ phone: one.phone, name: one.name, group: true }); }]); items.push(['Exit group', function () { zconfirm('Exit this group?', function () { chatCall('group_leave', { phone: one.phone }).then(function () { selClear(); renderChats(); toast('You left the group', true); }).catch(function () { toast('Could not leave'); }); }, 'Exit'); }]); }
      var d = mk('div', ''); d.id = 'zdd';
      items.forEach(function (it) { var b = mk('button', '', it[0]); b.addEventListener('click', function (ev) { ev.stopPropagation(); d.remove(); it[1](); }); d.appendChild(b); });
      document.body.appendChild(d);
      try { var bar = $('selBar'); if (bar) d.style.top = Math.max(0, bar.getBoundingClientRect().bottom - 8) + 'px'; } catch (x) {}
    });
    }
