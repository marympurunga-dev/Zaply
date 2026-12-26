/* msgmenu.js - Message selection and menu: selecting messages, the selection bar, the long-press and More menu (reply, star, copy, forward, delete, pin), the reply bar and the pinned-message bar.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zMsgmenuBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== msgmenu styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zMsgmenuCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZMSGMENU_CSS = [
String.raw`#zmbar{position:fixed;z-index:95;display:flex;background:#1b2429;border:1px solid rgba(255,255,255,.12);border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.6);padding:4px}
#zmbar button{display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:none;color:var(--text,#fff);font-size:12px;padding:8px 14px}
#zmbar button svg{color:#25d366}`,
String.raw`#zcm{position:fixed;z-index:96;background:#10171b;color:#fff;border-radius:14px;min-width:220px;max-width:calc(100vw - 16px);padding:6px 0;box-shadow:0 8px 30px rgba(0,0,0,.5);overflow-y:auto;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
#zcm button{display:flex;align-items:center;gap:14px;width:100%;min-height:44px;text-align:left;background:none;border:0;color:inherit;font-size:16px;font-weight:600;padding:10px 20px;border-radius:0;cursor:pointer}
#zcm button svg{flex:none;opacity:.85}
#zcm button:hover,#zcm button:focus-visible{background:rgba(127,127,127,.2);outline:0}
#zcm button.dng{color:#ff6b6b}
html.islight #zcm{background:#fff;color:#111b21;box-shadow:0 8px 28px rgba(0,0,0,.2)}
html.islight #zcm button.dng{color:#d93025}`,
String.raw`#msBar{position:fixed;left:0;right:0;top:0;z-index:40;display:none;align-items:center;gap:2px;padding:calc(8px + env(safe-area-inset-top,0px)) 6px 8px;background:#0d1418;color:#fff}
#msBar.on{display:flex}
#msBar button{border:0;background:none;color:inherit;width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:50%;padding:0}
#msBar button svg{width:24px;height:24px}
#msBar b{font-size:22px;margin:0 auto 0 10px;min-width:28px}
#msBar .dis{opacity:.35;pointer-events:none}
#msMenu{position:fixed;right:10px;top:calc(60px + env(safe-area-inset-top,0px));z-index:41;background:#10171b;color:#fff;border-radius:14px;min-width:230px;padding:8px 0;box-shadow:0 8px 30px rgba(0,0,0,.5)}
#msMenu button{display:block;width:100%;text-align:left;background:none;border:0;color:inherit;font-size:17px;font-weight:600;padding:15px 22px;border-radius:0}`,
String.raw`#pinMsgBar{display:none;align-items:center;gap:8px;padding:8px 14px;background:rgba(37,211,102,.14);font-size:14px;border-bottom:1px solid rgba(255,255,255,.08);cursor:pointer}
#pinMsgBar.on{display:flex}#pinMsgBar span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;flex:1}
#replyBar{display:none;align-items:center;gap:8px;padding:8px 14px;border-left:4px solid #25d366;background:rgba(127,127,127,.15);margin:0 10px 4px;border-radius:10px;font-size:14px}
#replyBar.on{display:flex}#replyBar span{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#replyBar button{border:0;background:none;color:inherit;font-size:18px;padding:0 6px}`,
String.raw`html.islight #msBar{background:#fff;color:#111b21;box-shadow:0 1px 0 #e1e5e8}`,
String.raw`#msBar button svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#msBar button:active{background:rgba(255,255,255,.14)}
html.islight #msBar button:active{background:rgba(0,0,0,.08)}
#msMenu{border-radius:16px!important;padding:6px!important;box-shadow:0 8px 28px rgba(0,0,0,.35)!important;min-width:200px}
#msMenu button{display:flex!important;align-items:center;gap:12px;width:100%;padding:11px 14px!important;border-radius:10px;text-align:left}
#msMenu button svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;opacity:.85}`,
String.raw`html body #zmbar{flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 16px);max-height:calc(100vh - 90px);overflow-y:auto;border-radius:16px}
html body #zmbar button{min-width:64px;min-height:56px;justify-content:center;padding:6px 8px}`,
String.raw`html body #zcm{border-radius:16px}
html body #zcm button{min-height:48px}`,
String.raw`html body #msBar:not(.chan) #msPin,html body #msBar.chan #msReply,html body #msBar.chan #msStar{display:none!important}`
];
function zMsgmenuCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-msgmenu', n); s.textContent = ZMSGMENU_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== msgmenu code (was in the main script of index.html) ===== */

/* The code of this part used to sit inside the big message-features function of the main script. It is moved here unchanged; the values it needs from
   that function are passed in as arguments, and the ones the rest of that function needs are handed back. index.html calls it at the exact place the code was. */
function zMsgmenuInner(ico, P) {
  'use strict';
  var msSel = [], msBarEl = document.createElement('div'); msBarEl.id = 'msBar';
  function ib2(id, path, label) { return '<button id="' + id + '" aria-label="' + label + '">' + ico(path) + '</button>'; }
  msBarEl.innerHTML = ib2('msBack', P.back, 'Back') + '<b id="msN">1</b>' + ib2('msReply', P.reply, 'Reply') + ib2('msStar', P.star, 'Star') + ib2('msPin', P.pin, 'Pin') + ib2('msDel', P.del, 'Delete') + ib2('msFwd', P.fwd, 'Forward') + ib2('msMore', P.dots, 'More');
  document.body.appendChild(msBarEl);
  function msMsgs() { return msSel.map(function (id) { return (thCache || []).filter(function (x) { return x && x.id === id; })[0]; }).filter(Boolean); }
  function msTxt(m) { return (typeof m.body === 'string' && m.body.indexOf('__') !== 0) ? m.body : (typeof m.body === 'string' ? previewOf(m.body) : ''); }
  function msPaint() {
    var on = msSel.length > 0; msBarEl.classList.toggle('on', on); $('msN').textContent = msSel.length;
    Array.prototype.forEach.call(document.querySelectorAll('#msgs .bub[data-id]'), function (b) { b.classList.toggle('vsel', msSel.indexOf(+b.getAttribute('data-id')) > -1); });
    $('msReply').classList.toggle('dis', msSel.length !== 1);
    var ph = openWith, km = ph ? keptMap(ph) : {}, all = msSel.length && msSel.every(function (i) { return km[i]; });
    $('msStar').innerHTML = ico(all ? 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z' : P.star);
    var chv = $('threadView').classList.contains('chanview'); msBarEl.classList.toggle('chan', chv && on);
    if (chv && on) { var one1 = msSel.length === 1 ? msSel[0] : 0, cs = (one1 && window.chSel) ? window.chSel.can(one1) : null; $('msPin').style.display = (cs && cs.pin) ? '' : 'none'; $('msPin').setAttribute('aria-label', cs && cs.pinned ? 'Unpin' : 'Pin'); }
    var md = document.getElementById('msMenu'); if (md && !on) md.remove();
    if (!on) { try { closeCtx(); } catch (e) {} }
  }
  function msClear() { msSel = []; msPaint(); }
  /* channel posts: Pin and Delete in the top bar are the channel's own pin and delete-for-everyone, and only for admins who may */
  $('msPin').addEventListener('click', function () { var id = msSel[0]; if (msSel.length !== 1 || !window.chSel) return; msClear(); window.chSel.pin(id); });
  $('msDel').addEventListener('click', function (e) {
    if (!$('threadView').classList.contains('chanview') || msSel.length !== 1 || !window.chSel || !window.chSel.can(msSel[0]).del) return;
    e.stopImmediatePropagation(); var id = msSel[0]; msClear(); window.chSel.del(id);
  }, true);
  function msToggle(id) { var i = msSel.indexOf(id); if (i > -1) msSel.splice(i, 1); else msSel.push(id); msPaint(); }
  msgBar = function (el, ev) {
    closeMsgBar(); var id = +el.getAttribute('data-id'); if (!id) return;
    var had = msSel.length > 0;
    if (msSel.indexOf(id) < 0) msSel.push(id); msPaint();
    if (ev && ev.touch) swallowClick(600);
    /* the menu opens on the first press, and on every right-click; a press while several messages are already selected only adds one */
    if (ev && (!had || ev.mouse)) msCtx(el, ev);
  };
  $('msgs').addEventListener('click', function (e) { if (!msSel.length) return; var b = e.target.closest && e.target.closest('.bub[data-id]'); e.stopPropagation(); e.preventDefault(); if (b) msToggle(+b.getAttribute('data-id')); }, true);
  $('msBack').addEventListener('click', msClear);
  /* reply */
  var replyBar = document.createElement('div'); replyBar.id = 'replyBar'; replyBar.innerHTML = '<span></span><button aria-label="Cancel">\u2715</button>'; $('comp').parentNode.insertBefore(replyBar, $('comp'));
  var replyTo = null;
  replyBar.querySelector('button').addEventListener('click', function () { replyTo = null; replyBar.classList.remove('on'); });
  function applyReply() { if (!replyTo) return; var inp = $('msgInput'); if (inp.value.trim()) { inp.value = '\u21A9 \u201C' + replyTo + '\u201D\n' + inp.value; } replyTo = null; replyBar.classList.remove('on'); }
  $('btnSendMsg').addEventListener('click', applyReply, true);
  var _sm = sendMsg; sendMsg = function () { applyReply(); return _sm.apply(this, arguments); };
  $('msReply').addEventListener('click', function () { var m = msMsgs()[0]; if (!m) return; replyTo = msTxt(m).replace(/\s+/g, ' ').slice(0, 60); replyBar.firstChild.textContent = '\u21A9 ' + replyTo; replyBar.classList.add('on'); msClear(); $('msgInput').focus(); });
  $('msStar').addEventListener('click', function () {
    var ph = openWith, map = keptMap(ph), ms = msMsgs(), all = ms.every(function (m) { return map[m.id]; });
    ms.forEach(function (m) { if (all) delete map[m.id]; else map[m.id] = { body: m.body, at: m.at, mine: !!m.mine }; var el = document.querySelector('#msgs .bub[data-id="' + m.id + '"]'); if (el) el.classList.toggle('kept', !all); });
    lsSet('zaply_kept_' + ph, map); toast(all ? 'Removed from starred' : 'Starred', true); msClear();
  });
  function delMap() { return lsGet('zaply_del_' + openWith, {}); }
  $('msDel').addEventListener('click', function () {
    var ids = msSel.slice(); zconfirm('Delete ' + (ids.length > 1 ? ids.length + ' messages' : 'this message') + ' for you?', function () {
      var m = delMap(); ids.forEach(function (i) { m[i] = 1; var el = document.querySelector('#msgs .bub[data-id="' + i + '"]'); if (el) el.remove(); }); lsSet('zaply_del_' + openWith, m); msClear(); toast('Deleted', true);
    }, 'Delete');
  });
  $('msFwd').addEventListener('click', function () { var t = msMsgs().map(msTxt).filter(Boolean).join('\n'); msClear(); openForward(t); });
  /* ---------- Patch 5: one list of message actions for the long-press / right-click menu and the More menu.
     Every row calls a handler that already exists (Reply, Forward, Star and Delete click their own buttons in the selection bar). ---------- */
  var IC_COPY = 'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z',
    IC_INFO = 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z',
    IC_SEL = 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
    IC_TR = 'M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0 0 14.07 6H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z';
  /* the text a person can copy: a normal message, or the caption of a photo, video, file or album. Pictures, videos and files themselves have no text. */
  function msCopyText(m) {
    var b = m && m.body; if (typeof b !== 'string') return '';
    if (b.indexOf('__') !== 0) return b;
    if (b.indexOf('__media__') === 0 || b.indexOf('__album__') === 0) { try { var j = JSON.parse(b.slice(b.indexOf('__', 2) + 2)); return (j && typeof j.t === 'string') ? j.t.trim() : ''; } catch (e) { return ''; } }
    return '';
  }
  /* Reply needs the right to send here: a group where only admins can send, or a blocked chat, has none */
  function msCanSend() {
    try { var cp = $('comp'); if (cp && cp.dataset && cp.dataset.zhid) return false; } catch (e) {}
    try { if (typeof curBlocked !== 'undefined' && curBlocked) return false; } catch (e) {}
    return true;
  }
  function msItems(full, selTxt) {
    var ms = msMsgs(), ph = openWith, out = []; if (!ms.length || !ph) return out;
    var one = ms.length === 1 ? ms[0] : null, priv = acpOn(ph), km = keptMap(ph), starred = ms.every(function (m) { return km[m.id]; });
    function add(key, label, icon, fn, danger) { out.push({ key: key, label: label, icon: icon, fn: fn, danger: !!danger }); }
    if (full && one && msCanSend()) add('reply', 'Reply', P.reply, function () { $('msReply').click(); });
    var ct = (selTxt && one) ? selTxt : ms.map(msCopyText).filter(Boolean).join('\n');
    if (ct && !priv) add('copy', 'Copy', IC_COPY, function () { msClear(); copyText(ct, 'Copied'); });
    if (full) add('fwd', 'Forward', P.fwd, function () { $('msFwd').click(); });
    if (one && !/^__(call|game)__/.test(String(one.body || ''))) {
      var pm = lsGet('zaply_pm_' + ph, null), isP = !!(pm && pm.id === one.id);
      add('pin', isP ? 'Unpin' : 'Pin', P.pin, function () {
        var m = one; msClear();
        if (isP) lsSet('zaply_pm_' + ph, null); else lsSet('zaply_pm_' + ph, { id: m.id, txt: msTxt(m).replace(/\s+/g, ' ').slice(0, 80) });
        pinBarUpdate(); toast(isP ? 'Unpinned' : 'Pinned', true);
      });
    }
    if (full) add('star', starred ? 'Unstar' : 'Star', P.star, function () { $('msStar').click(); });
    var chv = $('threadView').classList.contains('chanview');
    if (one && chv) add('info', 'Message info', IC_INFO, function () { var m = one; msClear(); var rows = [['Sent: ' + new Date(m.at).toLocaleString(), function () {}], ['Views: ' + (Number(m.views) || 0), function () {}]]; if (m.edited) rows.push(['Edited', function () {}]); zsheet('Message info', rows); });
    else if (one) add('info', 'Message info', IC_INFO, function () { var m = one; msClear(); zsheet('Message info', [['Sent: ' + new Date(m.at).toLocaleString(), function () {}], ['Status: ' + (m.mine ? (m.st >= 3 ? 'Read' : m.st === 2 ? 'Delivered' : 'Sent') : 'Received'), function () {}]]); });
    if (one) {
      var vel = document.querySelector('#msgs .bub[data-id="' + one.id + '"] audio');
      if (vel) add('tr', 'Transcribe', IC_TR, function () { var m = one; msClear(); window.zpTranscribe(m, vel); });
      else if (msTxt(one) && msCopyText(one)) add('tr', 'Translate', IC_TR, function () { var m = one, t = msCopyText(m); msClear(); window.zpTranslate(m, t); });
    }
    if (full) add('select', 'Select', IC_SEL, function () {});
    if (full) add('del', 'Delete', P.del, function () { $('msDel').click(); }, true);
    if (!full) { var ord = chv ? ['info', 'copy', 'tr'] : ['info', 'copy', 'tr', 'pin']; out = out.filter(function (x) { return ord.indexOf(x.key) > -1; }).sort(function (x, y) { return ord.indexOf(x.key) - ord.indexOf(y.key); }); }
    return out;
  }
  var ctxEl = null, ctxOff = [];
  function closeCtx() { if (ctxEl) { ctxEl.remove(); ctxEl = null; } ctxOff.forEach(function (f) { try { f(); } catch (e) {} }); ctxOff = []; }
  function swallowClick(ms) {
    var until = Date.now() + ms;
    function h(e) { if (Date.now() > until) { document.removeEventListener('click', h, true); return; } if (!e.isTrusted || (ctxEl && ctxEl.contains(e.target))) return; /* only the tap that follows the long-press; the app's own clicks go through */ e.stopPropagation(); e.preventDefault(); }
    document.addEventListener('click', h, true); setTimeout(function () { document.removeEventListener('click', h, true); }, ms + 50);
  }
  /* the floating menu: next to the pointer for a mouse, next to the message for a finger */
  function msCtx(el, ev) {
    closeCtx(); var old = document.getElementById('msMenu'); if (old) old.remove();
    if ($('threadView').classList.contains('chanview')) return false; /* channel posts keep the top bar only */
    var ms = msMsgs(); if (!ms.length || ms.length !== msSel.length) return false;
    var items = msItems(true, ev && ev.sel); if (!items.length) return false;
    var d = document.createElement('div'); d.id = 'zcm'; d.setAttribute('role', 'menu');
    items.forEach(function (it) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); if (it.danger) b.className = 'dng';
      b.innerHTML = ico(it.icon, 20) + '<span></span>'; b.lastChild.textContent = it.label;
      b.addEventListener('click', function (e) { e.stopPropagation(); closeCtx(); it.fn(); }); d.appendChild(b);
    });
    d.style.visibility = 'hidden'; document.body.appendChild(d); ctxEl = d;
    var vw = window.innerWidth, vh = window.innerHeight, w = d.offsetWidth, h = d.offsetHeight, r = el.getBoundingClientRect(), left, top;
    if (ev && ev.mouse && (ev.x || ev.y)) { left = ev.x; top = ev.y; if (top + h > vh - 8) top = ev.y - h; }
    else { left = r.left + r.width / 2 - w / 2; top = r.top - h - 8; if (top < 70) top = r.bottom + 8; if (top + h > vh - 8) top = vh - h - 8; }
    left = Math.max(8, Math.min(left, vw - w - 8)); top = Math.max(8, top);
    d.style.left = left + 'px'; d.style.top = top + 'px'; d.style.maxHeight = (vh - 16) + 'px'; d.style.visibility = '';
    if (ev && ev.mouse) { var f0 = d.querySelector('button'); if (f0) try { f0.focus({ preventScroll: true }); } catch (e) {} }
    function outside(e) { if (ctxEl && !ctxEl.contains(e.target)) closeCtx(); }
    function key(e) {
      if (!ctxEl) return;
      if (e.key === 'Escape') { e.preventDefault(); closeCtx(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        var bs = Array.prototype.slice.call(ctxEl.querySelectorAll('button')), i = bs.indexOf(document.activeElement); e.preventDefault();
        i = e.key === 'ArrowDown' ? (i + 1) % bs.length : (i <= 0 ? bs.length - 1 : i - 1); bs[i].focus();
      }
    }
    var box = $('msgs'), t1 = setTimeout(function () { document.addEventListener('pointerdown', outside, true); document.addEventListener('keydown', key, true); window.addEventListener('resize', closeCtx); }, 0);
    var t2 = setTimeout(function () { box.addEventListener('scroll', closeCtx, { passive: true }); }, 300);
    ctxOff.push(function () { clearTimeout(t1); clearTimeout(t2); document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', key, true); window.removeEventListener('resize', closeCtx); box.removeEventListener('scroll', closeCtx); });
    return true;
  }
  $('msMore').addEventListener('click', function (e) {
    e.stopPropagation(); closeCtx(); var old = document.getElementById('msMenu'); if (old) return old.remove();
    var d = mk('div', ''); d.id = 'msMenu';
    msItems(false).forEach(function (it) { var b = mk('button', '', it.label); b.addEventListener('click', function (ev) { ev.stopPropagation(); d.remove(); it.fn(); }); d.appendChild(b); });
    if (d.firstChild) document.body.appendChild(d);
  });
  document.addEventListener('click', function (e) { var d = document.getElementById('msMenu'); if (d && !e.target.closest('#msMenu,#msMore')) d.remove(); });
  var pinBar = document.createElement('div'); pinBar.id = 'pinMsgBar'; pinBar.innerHTML = ico(P.pin, 18) + '<span></span>';
  $('msgs').parentNode.insertBefore(pinBar, $('msgs'));
  function pinBarUpdate() { var pm = openWith && lsGet('zaply_pm_' + openWith, null); pinBar.classList.toggle('on', !!pm); if (pm) pinBar.querySelector('span').textContent = pm.txt || 'Pinned message'; }
  pinBar.addEventListener('click', function () { var pm = lsGet('zaply_pm_' + openWith, null); var el = pm && document.querySelector('#msgs .bub[data-id="' + pm.id + '"]'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  var _am3 = addMsg;
  addMsg = function (m) { try { if (m && m.id && openWith && (lsGet('zaply_del_' + openWith, {}) || {})[m.id]) { if (m.id > lastId) lastId = m.id; return false; } } catch (e) {} return _am3(m); };
  var _ct = closeThread; closeThread = function () { var __cs = document.getElementById('csBar'); if (__cs) __cs.remove(); msClear(); replyTo = null; replyBar.classList.remove('on'); return _ct.apply(this, arguments); };
  return { pinBarUpdate: pinBarUpdate };
}
