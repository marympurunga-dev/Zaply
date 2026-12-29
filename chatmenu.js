/* chatmenu.js - Chat menu and search: the three-dots menu inside a chat, report, shared docs, search inside a chat and the contact-info button in the chat header.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zChatmenuBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== chatmenu styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zChatmenuCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZCHATMENU_CSS = [
String.raw`#zdd{position:fixed;top:calc(56px + env(safe-area-inset-top,0px));right:10px;min-width:220px;background:#1b2429;border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:6px 0;z-index:95;box-shadow:0 12px 34px rgba(0,0,0,.6)}
#zdd button{display:block;width:100%;text-align:left;background:none;border:none;color:var(--text,#fff);font-size:17px;padding:14px 20px}
#zdd button:last-child{color:#ff6b6b}`,
String.raw`#zdd button:last-child{color:inherit!important}`,
String.raw`#csBar{display:flex;align-items:center;gap:6px;padding:6px 10px;background:#0e1519;border-bottom:1px solid rgba(255,255,255,.06)}
#csBar input{flex:1;min-width:0;margin:0!important;padding:9px 14px!important;font-size:16px!important;border-radius:20px!important;background:#1c262b!important;border:0!important;color:#fff!important}
#csBar span{color:#9fb0ba;font-size:13px;min-width:34px;text-align:center}
#csBar button{border:0;background:none;color:#fff;padding:8px;font-size:14px;border-radius:0}
/* three-dot menu */
#zdd{right:8px!important;left:auto!important;min-width:min(56vw,250px)!important;max-width:calc(100vw - 16px);background:#182126!important;border:0!important;border-radius:14px!important;padding:6px 0!important;box-shadow:0 10px 30px rgba(0,0,0,.55)!important}
#zdd button{display:block;width:100%;text-align:left;background:none!important;border:0!important;border-radius:0!important;color:#fff!important;font-size:17px!important;font-weight:600!important;padding:14px 22px!important}
#zdd button.sep{border-bottom:1px solid rgba(255,255,255,.12)!important;margin-bottom:4px}
#zdd button.more{display:flex!important;align-items:center;justify-content:space-between;border-top:1px solid rgba(255,255,255,.12)!important;margin-top:4px}
#zdd button.sep + button.more{border-top:0!important;margin-top:0}
#zdd button.more::after{content:'';border-left:7px solid #aeb8be;border-top:6px solid transparent;border-bottom:6px solid transparent}`,
String.raw`html.islight #csBar{background:#f7f8fa;border-bottom-color:#e1e5e8}
html.islight #csBar input{background:#fff!important;color:#111b21!important}
html.islight #csBar button,html.islight #csBar span{color:#54656f}`,
String.raw`html.islight #zdd button.sep,html.islight #zdd button.more{border-color:rgba(0,0,0,.1)!important}
html.islight #zdd button.more::after{border-left-color:#667781}`,
String.raw`html body #zdd{min-width:min(46vw,200px)!important;border-radius:12px!important;padding:4px 0!important}
html body #zdd button{font-size:15px!important;padding:10px 16px!important;font-weight:500!important}`,
String.raw`#zdd{max-height:calc(100vh - 150px);overflow-y:auto;transform-origin:top right;animation:zddIn .18s ease-out}`,
String.raw`#zdd button.dng{color:#ff6b6b!important}
html.islight #zdd button.dng{color:#d93a3a!important}`,
String.raw`#zpm{position:fixed;z-index:100003;min-width:230px;max-width:calc(100vw - 16px);overflow-y:auto;background:var(--card);color:var(--text);border:1px solid var(--border);border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,.45);padding:6px;transform-origin:top right;animation:zpmIn .16s ease-out}`,
String.raw`#zpm button{display:flex;align-items:center;gap:14px;width:100%;text-align:left;border:none;background:none;color:inherit;font:inherit;font-size:16px;padding:12px 14px;border-radius:12px}
#zpm button:active{background:rgba(128,128,128,.2)}
#zpm button svg{flex:none;opacity:.85}
#zpm button.dng{color:#ff6b6b}
html.islight #zpm button.dng{color:#d93a3a}`
];
function zChatmenuCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-chatmenu', n); s.textContent = ZCHATMENU_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== chatmenu code (was in the main script of index.html) ===== */

/* The code of this part used to sit inside the big message-features function of the main script. It is moved here unchanged; the values it needs from
   that function are passed in as arguments, and the ones the rest of that function needs are handed back. index.html calls it at the exact place the code was. */
function zChatmenuInner(esc) {
  'use strict';
  function clearOpenChat() {
    if (!openUser) return; var ph = openUser.phone;
    zconfirm('Clear all messages in this chat? This clears them on this phone.', function () {
      var m = lsGet('zaply_cleared', {}); m[ph] = Date.now(); lsSet('zaply_cleared', m);
      $('msgs').innerHTML = ''; thCache = []; toast('Chat cleared', true); try { renderChats(); } catch (e) {}
    }, 'Clear');
  }
  window.clearOpenChat = clearOpenChat;
  function docsList() {
    var out = []; (thCache || []).forEach(function (m) { if (m && typeof m.body === 'string' && m.body.indexOf('__media__') === 0) { var t = parseTail(m.body, 9); if (t && t.k !== 'image' && t.k !== 'audio' && t.k !== 'video') out.push({ m: m, t: t }); } }); return out;
  }
  function openDocs() {
    zOpenPage('Docs', function (b) {
      var l = docsList(); if (!l.length) return zempty(b, 'No documents shared in this chat yet.');
      l.forEach(function (x) { var r = mk('div', 'row'); r.style.padding = '14px 16px'; var mid = mk('div', 'mid'); mid.appendChild(mk('b', '', x.t.n || 'File')); mid.appendChild(mk('span', '', (x.t.s ? fmtSize(x.t.s) + ' \u00B7 ' : '') + (x.m.mine ? 'You' : 'Them') + ' \u00B7 ' + hhmm(x.m.at))); r.appendChild(mid); b.appendChild(r); });
    });
  }
  /* the pinned message of this chat (pins are kept on this phone, one for each chat) */
  function openPinned(ph) {
    var pm = lsGet('zaply_pm_' + ph, null);
    if (!pm) return toast('No pinned message. Press and hold a message to pin it.', true);
    zsheet('Pinned messages', [
      [pm.txt || 'Pinned message', function () { var el = document.querySelector('#msgs .bub[data-id="' + pm.id + '"]'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); else toast('That message is not loaded in this chat', true); }],
      ['Unpin', function () { lsSet('zaply_pm_' + ph, null); if (window.ZV3) window.ZV3.pinBarUpdate(); toast('Unpinned', true); }]
    ]);
  }
  var REASONS = ['Spam', 'Abuse or harassment', 'Hate speech', 'Threats or violence', 'Murder or threat to kill', 'Scam or fraud', 'Fake account', 'Impersonation', 'Pretending to be someone I know', 'Sexual content', 'Nudity', 'Child safety concern', 'Self-harm or suicide', 'Terrorism or extremism', 'Illegal goods or drugs', 'Weapons', 'Human trafficking', 'Stalking', 'Blackmail or extortion', 'Bullying', 'Doxxing or sharing private info', 'False information', 'Phishing links', 'Malware', 'Unwanted messages', 'Selling something without permission', 'Fake giveaway or prize', 'Offensive language', 'Graphic violence', 'Hacked account', 'Underage user', 'Copyright or stolen content', 'Intellectual property theft', 'Fake verification badge', 'Fake business', 'Money request', 'Romance scam', 'Job scam', 'Investment scam', 'Loan scam', 'Gambling', 'Animal cruelty', 'Discrimination', 'Racism', 'Religious hate', 'Didn\u2019t sign in / not my account', 'Unwanted calls', 'Repeated unwanted contact', 'Inappropriate profile photo', 'Other'];
  (function () {
    var pg = document.querySelector('#reportView .pg'); if (!pg) return;
    var sel = document.createElement('select'); sel.id = 'rpReason'; sel.style.cssText = 'width:100%;padding:14px;border-radius:12px;margin:8px 0 12px;font-size:16px;background:var(--card);color:var(--text);border:1px solid var(--border)';
    sel.innerHTML = '<option value="">Select a reason (optional)</option>' + REASONS.map(function (r) { return '<option>' + esc(r) + '</option>'; }).join('');
    pg.insertBefore(sel, pg.querySelector('textarea'));
    $('rpSend').addEventListener('click', function () {
      var r = sel.value, t = $('rpText').value.trim(); if (r && !/^\[/.test(t)) $('rpText').value = '[' + r + '] ' + (t || r);
    }, true);
    var _rv = openPage; 
  })();
  document.addEventListener('click', function (e) { var d = document.getElementById('zdd'); if (d && !e.target.closest('#zdd')) d.remove(); });
  /* ---------- search inside a chat (three-dot menu > Search) ---------- */
  var chatSearch = function () {
    var old = document.getElementById('csBar'); if (old) { old.querySelector('input').focus(); return; }
    var bar = mk('div', ''); bar.id = 'csBar';
    var inp = document.createElement('input'); inp.type = 'search'; inp.placeholder = 'Search'; inp.autocomplete = 'off';
    var cnt = mk('span', '', ''), up = mk('button', '', '\u25B2'), dn = mk('button', '', '\u25BC'), x = mk('button', '', '\u2715');
    up.setAttribute('aria-label', 'Previous'); dn.setAttribute('aria-label', 'Next'); x.setAttribute('aria-label', 'Close search');
    bar.appendChild(inp); bar.appendChild(cnt); bar.appendChild(up); bar.appendChild(dn); bar.appendChild(x);
    $('threadView').insertBefore(bar, $('msgs'));
    var hits = [], cur = -1;
    function clearHl() { Array.prototype.forEach.call(document.querySelectorAll('#msgs .bub.shit,#msgs .bub.scur'), function (b) { b.classList.remove('shit', 'scur'); }); }
    function txt(b) { var c = b.cloneNode(true); Array.prototype.forEach.call(c.querySelectorAll('small,.gfrom'), function (n) { n.remove(); }); return (c.textContent || '').toLowerCase(); }
    function go(n) { if (!hits.length) return; if (cur > -1) hits[cur].classList.remove('scur'); cur = (n + hits.length) % hits.length; hits[cur].classList.add('scur'); hits[cur].scrollIntoView({ block: 'center', behavior: 'smooth' }); cnt.textContent = (cur + 1) + '/' + hits.length; }
    function run() {
      clearHl(); hits = []; cur = -1; var q = inp.value.trim().toLowerCase();
      if (q) Array.prototype.forEach.call(document.querySelectorAll('#msgs .bub'), function (b) { if (txt(b).indexOf(q) > -1) { hits.push(b); b.classList.add('shit'); } });
      if (hits.length) go(hits.length - 1); else cnt.textContent = q ? '0' : '';
    }
    inp.addEventListener('input', run);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(cur - 1); } });
    up.addEventListener('click', function () { go(cur - 1); }); dn.addEventListener('click', function () { go(cur + 1); });
    x.addEventListener('click', function () { clearHl(); bar.remove(); });
    setTimeout(function () { inp.focus(); }, 50);
  };
  /* tapping the photo, name or status of a one-to-one chat opens contact info */
  document.addEventListener('click', function (e) {
    if (!openUser || openUser.group || isChan(openUser) || !e.target.closest('#thAv,#thName,#thPhone')) return;
    e.stopImmediatePropagation(); openInfo();
  }, true);
  $('thInfoBtn').addEventListener('click', function (e) {
    e.stopImmediatePropagation(); e.stopPropagation();
    var old = document.getElementById('zdd'); if (old) return old.remove();
    if (!openUser) return;
    var u = openUser, ph = u.phone, items = [];
    function openPageSafe(id) { $('rpText').value = ''; openPage(id); }
    function muteToggle() {
      if (isMuted(ph)) { setMute(ph, 0); renderChats(); return toast('Notifications on', true); }
      var H = 3600000, D = 24 * H; function go(ms, l) { return [l, function () { setMute(ph, Date.now() + ms); renderChats(); toast('Muted', true); }]; }
      zsheet('Mute notifications', [go(8 * H, '8 hours'), go(7 * D, '1 week'), go(36500 * D, 'Always')]);
    }
    if (u.group || isChan(u)) {
      if (isChan(u)) {
        items = [['Channel info', function () { openInfo(); }], ['Search post', function () { if (window.chanSearch) window.chanSearch(); }], [isMuted(ph) ? 'Unmute notifications' : 'Mute notifications', muteToggle], ['Theme', function () { window.__cw = ph; openWallpaper(); }]];
      } else {
        items = [['Group info', function () { openInfo(); }],
          ['Group shared medias', function () { zsheet('Group shared medias', [['Media', openMediaGrid], ['Links', openLinks], ['Docs', openDocs]]); }],
          ['Search', function () { chatSearch(); }],
          ['Theme', function () { window.__cw = ph; openWallpaper(); }],
          ['Clear group chat', clearOpenChat],
          ['Report', function () { openPageSafe('reportView'); }]];
      }
    } else {
      var isSaved = false; try { isSaved = !!savedName(ph); } catch (e) {}
      items = [['View contact', function () { openInfo(); }],
        ['Search conversation', function () { chatSearch(); }],
        ['Shared media, links and docs', function () { zsheet('Shared media, links and docs', [['Media', openMediaGrid], ['Links', openLinks], ['Docs', openDocs]]); }],
        ['Pinned messages', function () { openPinned(ph); }],
        [isMuted(ph) ? 'Unmute notifications' : 'Mute notifications', muteToggle],
        ['Disappearing messages', function () { var v = 'off'; try { v = localStorage.getItem('zaply_dis_' + ph) || 'off'; } catch (e) {} Array.prototype.forEach.call(document.getElementsByName('dis'), function (r) { r.checked = r.value === v; }); openPage('disapView'); }],
        ['Theme', function () { window.__cw = ph; openWallpaper(); }],
        ['Clear conversation', clearOpenChat, 'dng'],
        [curBlocked ? 'Unblock contact' : 'Block contact', function () { $('sBlock').click(); }, 'dng'],
        ['Report contact', function () { openPageSafe('reportView'); }, 'dng'],
        ['New group', function () { openNewGroup(ph); }]];
      if (!isSaved) items.push(['Add to contacts', function () { openSave(); }]);
    }
    var d = mk('div', ''); d.id = 'zdd';
    function fill(list) {
      d.innerHTML = '';
      list.forEach(function (it) {
        var b = mk('button', it[2] || '', it[0]);
        b.addEventListener('click', function (ev) { ev.stopPropagation(); if (!it[3]) d.remove(); it[1](); });
        d.appendChild(b);
      });
    }
    /* a long menu shows its first five actions, then More for the rest */
    fill(items.length > 6 ? items.slice(0, 5).concat([['More', function () { fill(items.slice(5)); }, 'more', true]]) : items);
    document.body.appendChild(d);
    try { var hd = document.querySelector('#threadView .th-head'); if (hd) d.style.top = Math.max(0, hd.getBoundingClientRect().bottom - 8) + 'px'; } catch (e) {}
  }, true);
  return { clearOpenChat: clearOpenChat, docsList: docsList, REASONS: REASONS };
}
