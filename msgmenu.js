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
#msMenu{max-height:calc(100vh - 90px);overflow-y:auto}
#msMenu .zrx{display:flex;flex-wrap:wrap;max-width:260px}
html body #msMenu .zrx button{width:40px!important;justify-content:center;padding:6px 0!important;font-size:22px}
html body #msMenu .zrx button.on{background:rgba(37,211,102,.3)}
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
String.raw`html body #msBar:not(.chan) #msStar,html body #msBar.chan #msEdit,html body #msBar.chan #msReply,html body #msBar.chan #msStar{display:none!important}`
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
  msBarEl.innerHTML = ib2('msBack', P.back, 'Back') + '<b id="msN">1</b>' + ib2('msReply', P.reply, 'Reply') + ib2('msStar', P.star, 'Star') + ib2('msEdit', 'M4 20l4-1L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4zM14 7l3 3', 'Edit') + ib2('msDel', P.del, 'Delete') + ib2('msFwd', P.fwd, 'Forward') + ib2('msPin', P.pin, 'Pin') + ib2('msMore', P.dots, 'More');
  document.body.appendChild(msBarEl);
  function msMsgs() { return msSel.map(function (id) { return (thCache || []).filter(function (x) { return x && x.id === id; })[0]; }).filter(Boolean); }
  function msTxt(m) { if (!m) return ''; return (typeof m.body === 'string' && m.body.indexOf('__') !== 0) ? m.body : (typeof m.body === 'string' ? previewOf(m.body) : ''); }
  function msPaint() {
    var on = msSel.length > 0; msBarEl.classList.toggle('on', on); $('msN').textContent = msSel.length;
    Array.prototype.forEach.call(document.querySelectorAll('#msgs .bub[data-id]'), function (b) { b.classList.toggle('vsel', msSel.indexOf(+b.getAttribute('data-id')) > -1); });
    $('msReply').classList.toggle('dis', msSel.length !== 1 || !msCanSend());
    $('msPin').classList.toggle('dis', msSel.length !== 1); $('msPin').style.display = '';
    var ph = openWith, km = ph ? keptMap(ph) : {}, all = msSel.length && msSel.every(function (i) { return km[i]; });
    $('msStar').innerHTML = ico(all ? 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z' : P.star);
    var chv = $('threadView').classList.contains('chanview'); msBarEl.classList.toggle('chan', chv && on);
    if (chv && on) { var one1 = msSel.length === 1 ? msSel[0] : 0, cs = (one1 && window.chSel) ? window.chSel.can(one1) : null; $('msPin').style.display = (cs && cs.pin) ? '' : 'none'; $('msPin').setAttribute('aria-label', cs && cs.pinned ? 'Unpin' : 'Pin'); }
    var em = msSel.length === 1 ? msMsgs()[0] : null; showPencil(em && canEditUnread(em) ? em : null);
    var md = document.getElementById('msMenu'); if (md && !on) md.remove();
    if (!on) { try { closeCtx(); } catch (e) {} }
  }
  function msClear() { msSel = []; msPaint(); }
  /* channel posts: Pin and Delete in the top bar are the channel's own pin and delete-for-everyone, and only for admins who may */
  $('msPin').addEventListener('click', function () {
    if (msSel.length !== 1) return;
    if ($('threadView').classList.contains('chanview')) { var id = msSel[0]; if (!window.chSel) return; msClear(); return window.chSel.pin(id); }
    var it = msItems(true).filter(function (x) { return x.key === 'pin'; })[0]; if (it) it.fn();
  });
  $('msDel').addEventListener('click', function (e) {
    if (!$('threadView').classList.contains('chanview') || msSel.length !== 1 || !window.chSel || !window.chSel.can(msSel[0]).del) return;
    e.stopImmediatePropagation(); var id = msSel[0]; msClear(); window.chSel.del(id);
  }, true);
  function msToggle(id) { var i = msSel.indexOf(id); if (i > -1) msSel.splice(i, 1); else msSel.push(id); msPaint(); }
  msgBar = function (el, ev) {
    closeMsgBar(); var id = +el.getAttribute('data-id'); if (!id) return;
    if (msSel.indexOf(id) < 0) msSel.push(id); msPaint();
    if (ev && ev.touch) swallowClick(600);
  };
  $('msgs').addEventListener('click', function (e) { if (!msSel.length) return; var b = e.target.closest && e.target.closest('.bub[data-id]'); e.stopPropagation(); e.preventDefault(); if (b) msToggle(+b.getAttribute('data-id')); }, true);
  $('msBack').addEventListener('click', msClear);
  /* reply */
  var replyBar = document.createElement('div'); replyBar.id = 'replyBar'; replyBar.innerHTML = '<span></span><button aria-label="Cancel">\u2715</button>'; var inboxEl = $('comp').querySelector('.inbox'); inboxEl.insertBefore(replyBar, inboxEl.firstChild); /* the preview sits inside the message box */
  var replyTo = null;
  var replyId = 0, QUOTE_RE = /^\u21A9 \u201C([^\n]*)\u201D\n/;
  function noQuote(t) { return String(t).replace(QUOTE_RE, ''); }
  function quoteOf(m) { return noQuote(msTxt(m)).replace(/\s+/g, ' ').slice(0, 60); }
  function peerName() { try { return savedName(openUser.phone) || openUser.name || openUser.phone; } catch (e) { return 'Contact'; } }
  /* who wrote the quoted message, for the card inside a sent bubble (a reply only carries the quoted text) */
  window.zReplyWho = function (q, id) {
    var hit = (thCache || []).filter(function (x) { return x && (!id || x.id < id) && quoteOf(x) === q; }).pop();
    if (!hit) return '';
    return hit.mine ? 'You' : (openUser && openUser.group ? (hit.from || 'Member') : peerName());
  };
  /* turn the plain quote line of a sent reply into a card: who wrote it on top, the text under it */
  function quoteCards() {
    [].forEach.call($('msgs').querySelectorAll('.bub[data-id] > .rq:not([data-card])'), function (el) {
      var q = el.textContent.replace(/^\u21A9 \u201C|\u201D$/g, ''), who = window.zReplyWho(q, +el.parentNode.getAttribute('data-id'));
      el.setAttribute('data-card', '1'); el.textContent = '';
      if (who) el.appendChild(mk('b', '', who));
      el.appendChild(mk('span', '', q));
    });
  }
  new MutationObserver(quoteCards).observe($('msgs'), { childList: true, subtree: true });
  function cancelReply() { replyTo = null; replyBar.classList.remove('on'); }
  function startReply(m) {
    if (editing) stopEdit();
    replyTo = quoteOf(m); replyId = m.id;
    var box = replyBar.firstChild; box.textContent = ''; box.appendChild(mk('b', '', m.mine ? 'You' : (openUser && openUser.group ? (m.from || 'Member') : peerName()))); box.appendChild(mk('small', '', replyTo));
    replyBar.classList.add('on'); $('msgInput').focus();
  }
  function jumpTo(id) {
    var el = id && document.querySelector('#msgs .bub[data-id="' + id + '"]'); if (!el) return toast('The original message is not available here');
    el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); setTimeout(function () { el.classList.remove('flash'); }, 1400);
  }
  replyBar.setAttribute('title', 'Tap to see the original message');
  replyBar.querySelector('button').addEventListener('click', function (e) { e.stopPropagation(); cancelReply(); });
  replyBar.addEventListener('click', function (e) { if (!e.target.closest('button')) jumpTo(replyId); });
  function applyReply() { if (!replyTo) return; var inp = $('msgInput'); if (inp.value.trim()) { inp.value = '\u21A9 \u201C' + replyTo + '\u201D\n' + inp.value; } replyTo = null; replyBar.classList.remove('on'); }
  $('btnSendMsg').addEventListener('click', applyReply, true);
  var _sm = sendMsg; sendMsg = function () { applyReply(); return _sm.apply(this, arguments); };
  $('msReply').addEventListener('click', function () { var m = msMsgs()[0]; if (!m) return; msClear(); startReply(m); });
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
  $('msFwd').addEventListener('click', function () {
    if ($('threadView').classList.contains('chanview')) { var t = msMsgs().map(msTxt).filter(Boolean).join('\n'); msClear(); return openForward(t); }
    var list = msMsgs().filter(canForward).sort(function (a, b) { return a.id - b.id; }), chat = openWith; msClear();
    if (!list.length) return toast('Nothing to forward');
    openForward(function (ph) {
      list.reduce(function (p, m) {
        return p.then(function () {
          var bd = String(m.body);
          if (bd.indexOf('__media__') !== 0) return queueMsg(ph, bd.indexOf('__') === 0 && bd.indexOf('__loc__') !== 0 && bd.indexOf('__fwd__') !== 0 ? previewOf(bd) : bd);
          var meta = parseTail(bd, 9);
          return mediaBlob(meta, chat).then(function (bl) { var mt = Object.assign({}, meta); ['id', 'c', 'e', 'vo'].forEach(function (k) { delete mt[k]; }); return sendMedia(ph, meta.k, new Blob([bl], { type: meta.m || '' }), mt); }).catch(function () { toast('Could not forward that'); });
        });
      }, Promise.resolve());
    });
  });
  function canForward(m) { var b = String((m && m.body) || ''); if (!b || b === '__deleted__' || /^__(call|game)__/.test(b)) return false; if (b.indexOf('__media__') === 0) { var j = parseTail(b, 9); return !!j && !j.vo; } return true; }

  /* ---------- reactions, edit, delete for everyone (one-to-one chats) ---------- */
  var QUICK = ['\ud83d\udc4d', '\u2764\ufe0f', '\ud83d\ude02', '\ud83d\ude2e', '\ud83d\ude22', '\ud83d\ude4f'],
    MORE = ['\ud83d\udd25', '\ud83c\udf89', '\ud83d\udc4f', '\ud83d\ude0d', '\ud83d\ude0a', '\ud83d\ude01', '\ud83d\ude05', '\ud83e\udd14', '\ud83d\ude0e', '\ud83d\ude2d', '\ud83d\ude21', '\ud83d\udc4e', '\ud83d\udcaf', '\ud83d\udc40', '\ud83e\udd1d', '\ud83d\udcaa', '\ud83e\udd73', '\u2705'],
    IC_EDIT = 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z';
  var UNSEND_MS = 48 * 3600000;
  function isDm() { return !!(openUser && !openUser.group && !isChan(openUser) && openWith); }
  function fresh(m, ms) { return Date.now() - new Date(m.at).getTime() < ms; }
  function gone(m) { return m.body === '__deleted__'; }
  function mediaMeta(m) { return String(m.body).indexOf('__media__') === 0 ? parseTail(m.body, 9) : null; }
  function canEdit(m) {
    if (!isDm() || !m.mine || gone(m) || typeof m.id !== 'number' || !msCanSend()) return false;
    var meta = mediaMeta(m); return meta ? !meta.vo && !!meta.t : String(m.body).indexOf('__') !== 0;
  }
  /* st 3 = read (blue ticks) */
  function canEditUnread(m) { return canEdit(m) && Number(m.st || 1) < 3; }
  /* only the server knows for sure: it records a read even when read receipts are hidden */
  var penId = 0, penOk = false, penTimer = 0;
  function showPencil(m) {
    var id = m ? m.id : 0;
    if (id !== penId) { penId = id; penOk = false; clearInterval(penTimer); if (id) { askUnread(id); penTimer = setInterval(function () { askUnread(id); }, 3000); } }
    $('msEdit').style.display = penOk ? '' : 'none';
  }
  function askUnread(id) {
    var who = openWith;
    chatCall('msg_unread', { with: who, id: id }).then(function (r) { if (penId === id && openWith === who) { penOk = !!r.unread; $('msEdit').style.display = penOk ? '' : 'none'; } }, function () {});
  }
  function canUnsend(m) { return isDm() && m.mine && !gone(m) && fresh(m, UNSEND_MS) && !/^__(call|game)__/.test(String(m.body)); }
  function react(m, emoji) {
    var who = openWith, mine = (m.rx && m.rx.me) || '', next = mine === emoji ? '' : emoji, before = m.rx || null;
    function set(v) { var rx = { me: v, them: (m.rx && m.rx.them) || '' }; m.rx = rx.me || rx.them ? rx : null; if (openWith === who) { repaintMsg(m); saveThread(who); } }
    var P2 = window.zRxPending || (window.zRxPending = {}), seq = P2[m.id] = (P2[m.id] || 0) + 1, box = $('msgs'), atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
    msClear(); set(next); if (atEnd) box.scrollTop = box.scrollHeight;
    chatCall('msg_react', { with: who, id: m.id, emoji: next }).then(function () { if (P2[m.id] === seq) delete P2[m.id]; }, function (e) { if (P2[m.id] === seq) { delete P2[m.id]; set((before && before.me) || ''); } toast(e.message || 'Could not react'); });
  }
  function unsend(list) {
    var who = openWith;
    zconfirm('Delete ' + (list.length > 1 ? list.length + ' messages' : 'this message') + ' for everyone?', function () {
      msClear(); if (editing) stopEdit();
      Promise.all(list.map(function (m) {
        var meta = mediaMeta(m);
        return chatCall('msg_unsend', { with: who, id: m.id, media: meta ? meta.id : 0 }).then(function () { if (openWith === who) { setDeleted(m, who); saveThread(who); } });
      })).then(function () { toast('Deleted for everyone', true); loadChats(); }, function (e) { toast(e.message || 'Could not delete'); });
    }, 'Delete');
  }
  var editing = null, editBar = document.createElement('div'); editBar.id = 'editBar'; editBar.innerHTML = '<span></span><button aria-label="Cancel editing">\u2715</button>'; $('comp').parentNode.insertBefore(editBar, $('comp'));
  function setInput(v) { var i = $('msgInput'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }
  function stopEdit() { if (!editing) return; var d = editing.draft; editing = null; editBar.classList.remove('on'); setInput(d); }
  function startEdit(m) {
    stopEdit(); replyTo = null; replyBar.classList.remove('on'); msClear();
    var meta = mediaMeta(m), text = meta ? meta.t : noQuote(m.body), head = meta ? '' : String(m.body).slice(0, String(m.body).length - text.length);
    editing = { m: m, who: openWith, draft: $('msgInput').value, text: text, head: head };
    editBar.firstChild.textContent = '\u270f\ufe0f Editing: ' + String(text).replace(/\s+/g, ' ').slice(0, 60); editBar.classList.add('on');
    setInput(text); $('msgInput').focus();
  }
  function saveEdit() {
    var ed = editing, text = $('msgInput').value.trim(); if (!ed || ed.busy) return;
    if (!text) return toast('A message cannot be empty');
    if (text === ed.text) return stopEdit();
    if (Number(ed.m.st) >= 3) { stopEdit(); return toast('That message has already been read'); }
    var meta = mediaMeta(ed.m), body = meta ? '__media__' + JSON.stringify(Object.assign(meta, { t: text })) : ed.head + text;
    if (!meta && body.indexOf('__') === 0) return toast('A message cannot start with two underscores');
    ed.busy = true;
    E2E.encrypt(ed.who, body).then(function (wire) { return chatCall('msg_edit', { with: ed.who, id: ed.m.id, body: wire }); }).then(function () {
      ed.m.body = body; ed.m.edited = true; if (openWith === ed.who) { repaintMsg(ed.m, true); saveThread(ed.who); } if (editing === ed) stopEdit(); loadChats();
    }, function (e) { ed.busy = false; toast(e.message || 'Could not edit'); });
  }
  editBar.querySelector('button').addEventListener('click', stopEdit);
  /* while editing, Send (and Enter, if that setting is on) saves the edit instead of sending a new message */
  window.addEventListener('click', function (e) { if (!editing || !e.target.closest || !e.target.closest('#btnSendMsg')) return; e.preventDefault(); e.stopImmediatePropagation(); saveEdit(); }, true);
  window.addEventListener('keydown', function (e) {
    if (!editing || e.target !== $('msgInput')) return;
    if (e.key === 'Escape') return stopEdit();
    var es = false; try { es = !!chatSet().enterSend; } catch (x) {}
    if (e.key === 'Enter' && es && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.stopImmediatePropagation(); saveEdit(); }
  }, true);
  /* ---------- message information: only what the server has confirmed ---------- */
  function when(t) { var d = new Date(t); return isNaN(d.getTime()) ? '' : d.toLocaleString([], { dateStyle: 'medium', timeStyle: 'medium' }); }
  function miDay(t) { var d = new Date(t); if (isNaN(d.getTime())) return ''; return d.toLocaleDateString([], { day: 'numeric', month: 'long' }) + (d.getFullYear() === new Date().getFullYear() ? '' : ' ' + d.getFullYear()) + ', ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
  function miTick(color) { var i = mk('i', 'mi2-tk'); i.style.color = color; i.innerHTML = '<svg viewBox="0 0 20 14" width="20" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 8l4 4 8-10M9 11l1 1 8-10"/></svg>'; return i; }
  function messageInfo(m) {
    var who = openWith;
    /* copy the chat wallpaper to sit behind the message */
    var wall = [$('msgs'), $('threadView')].map(function (el) { return getComputedStyle(el); }).filter(function (c) { return c.backgroundImage !== 'none'; })[0];
    zOpenPage('Message info', function (body) {
      var top = mk('div', 'mi2-top'), bub = mk('div', 'mi2-bub' + (m.mine ? ' me' : ''));
      if (wall) { top.style.backgroundImage = wall.backgroundImage; top.style.backgroundColor = wall.backgroundColor; top.style.backgroundSize = wall.backgroundSize; top.style.backgroundPosition = 'center'; }
      bub.appendChild(mk('div', 'mi2-txt', noQuote(msTxt(m)).slice(0, 600) || 'Attachment'));
      var meta = mk('small', '', new Date(m.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })); bub.appendChild(meta);
      top.appendChild(bub); body.appendChild(top);
      var list = mk('div', 'mi2-list'); body.appendChild(list);
      function row(label, value, color) { var r = mk('div', 'mi2-row'), h = mk('b'); if (color) h.appendChild(miTick(color)); h.appendChild(document.createTextNode(label)); r.appendChild(h); r.appendChild(mk('span', '', value)); list.appendChild(r); }
      if (!m.mine) return row('Sent', miDay(m.at));
      function load() {
        list.textContent = ''; var wait = mk('div', 'mi2-row', 'Checking with the server\u2026'); list.appendChild(wait);
        chatCall('msg_info', { with: who, id: m.id }).then(function (r) {
          list.textContent = '';
          var hide = r.readHidden || localStorage.getItem('zaply_rr') === 'off', read = !hide && r.read;
          if (meta.lastElementChild) meta.lastElementChild.remove();
          meta.appendChild(miTick(read ? '#53bdeb' : '#8696a0'));
          row('Read', hide ? 'Not available (read receipts are off)' : read ? (miDay(r.readAt) || 'Time not recorded') : '\u2014', '#53bdeb');
          row('Delivered', r.delivered ? (miDay(r.deliveredAt) || 'Time not recorded') : '\u2014', '#8696a0');
        }, function (e) {
          wait.textContent = 'Could not get delivery details. ' + ((e && e.status && e.message) || 'Check your internet.');
          var btn = mk('button', 'mi-retry', 'Try again'); btn.addEventListener('click', load); list.appendChild(btn);
        });
      }
      load();
    });
  }

  /* ---------- who reacted ---------- */
  function byEl(el) { var id = +el.getAttribute('data-id'); return (thCache || []).filter(function (x) { return x && x.id === id; })[0]; }
  function canReact(m) { return !!m && isDm() && !gone(m) && typeof m.id === 'number' && msCanSend(); }
  function showReactions(el) {
    var m = byEl(el); if (!m || !m.rx) return;
    var rows = [], n = (m.rx.me ? 1 : 0) + (m.rx.them ? 1 : 0), mine = m.rx.me;
    if (mine) rows.push([mine + '  You' + (canReact(m) ? ' \u00B7 tap to remove' : ''), function () { if (canReact(m) && m.rx && m.rx.me) react(m, m.rx.me); }]);
    if (m.rx.them) rows.push([m.rx.them + '  ' + peerName(), function () {}]);
    if (canReact(m)) rows.push([mine ? 'Change my reaction' : 'Add my reaction', function () { var live = document.querySelector('#msgs .bub[data-id="' + m.id + '"]'); if (live) setTimeout(function () { msClear(); msgBar(live, { touch: true }); }, 50); }]);
    zsheet('Reactions (' + n + ')', rows);
  }
  /* ---------- taps: reaction chip, quoted message, double tap for a heart ---------- */
  var msgsBox = $('msgs'), lastTap = { id: 0, at: 0 }, HEART = '\u2764\ufe0f';
  msgsBox.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('.bub[data-id]'); if (!el) return;
    if (e.target.closest('.mrx')) { e.stopPropagation(); return showReactions(el); }
    if (e.target.closest('.rq')) {
      var m = byEl(el), q = m && QUOTE_RE.exec(String(m.body)); if (!q) return;
      var hit = (thCache || []).filter(function (x) { return x && x.id < m.id && quoteOf(x) === q[1]; }).pop(); return jumpTo(hit && hit.id);
    }
    if (e.target.closest('button,a,input,audio,video,img,canvas,.mbar,.chal,.mvx')) return; /* these already do something on a tap */
    var id = +el.getAttribute('data-id'), now = Date.now();
    if (lastTap.id !== id || now - lastTap.at > 320) { lastTap = { id: id, at: now }; return; }
    lastTap = { id: 0, at: 0 }; var msg = byEl(el); if (!canReact(msg)) return;
    try { window.getSelection().removeAllRanges(); } catch (x) {}
    if (msg.rx && msg.rx.me === HEART) return react(msg, HEART);   /* already loved: this double tap takes it back */
    var pop = mk('div', 'zheart', HEART), r = el.getBoundingClientRect(); pop.style.left = (r.left + r.width / 2) + 'px'; pop.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(pop); setTimeout(function () { pop.remove(); }, 700);
    react(msg, HEART);
  });
  /* ---------- swipe a message from left to right to reply ---------- */
  var sw = null, arrow = mk('div', 'zswa', '\u21A9'), TRIGGER = 56;
  function swipeEnd(go) {
    var s = sw; sw = null; if (!s || !s.on) return;
    s.el.style.transition = 'transform .18s ease-out'; s.el.style.transform = ''; arrow.remove(); setTimeout(function () { s.el.style.transition = ''; }, 200);
    if (go && s.dx >= TRIGGER) { var m = byEl(s.el); if (m) startReply(m); }
  }
  msgsBox.addEventListener('touchstart', function (e) {
    swipeEnd(false);
    if (e.touches.length !== 1 || msSel.length || $('threadView').classList.contains('chanview') || !msCanSend()) return;
    var el = e.target.closest && e.target.closest('.bub[data-id]');
    if (!el || el.classList.contains('gone') || e.target.closest('input,textarea,video[controls],.mbar,.mrx')) return;
    var t = e.touches[0]; sw = { el: el, x: t.clientX, y: t.clientY, dx: 0, on: false };
  }, { passive: true });
  msgsBox.addEventListener('touchmove', function (e) {
    if (!sw) return; if (e.touches.length !== 1) return swipeEnd(false);
    var t = e.touches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y;
    if (!sw.on) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (dx <= 0 || Math.abs(dy) * 1.5 > dx || document.getElementById('zcm')) { sw = null; return; } /* scrolling, or a swipe the other way */
      sw.on = true; var r = sw.el.getBoundingClientRect(); arrow.style.left = (r.left + 4) + 'px'; arrow.style.top = (r.top + r.height / 2 - 16) + 'px'; document.body.appendChild(arrow);
    }
    if (e.cancelable) e.preventDefault();
    var was = sw.dx >= TRIGGER; sw.dx = Math.max(0, Math.min(80, dx));
    sw.el.style.transform = 'translateX(' + sw.dx + 'px)'; arrow.style.opacity = Math.min(1, sw.dx / TRIGGER); arrow.classList.toggle('go', sw.dx >= TRIGGER);
    if (!was && sw.dx >= TRIGGER && navigator.vibrate) { try { navigator.vibrate(12); } catch (x) {} }
  }, { passive: false });
  msgsBox.addEventListener('touchend', function (e) { if (sw && sw.on && e.cancelable) e.preventDefault(); swipeEnd(true); });
  msgsBox.addEventListener('touchcancel', function () { swipeEnd(false); });
  var st = document.createElement('style');
  st.textContent = '#zcm{animation:zcmIn .16s cubic-bezier(.2,.9,.3,1.2) both;overscroll-behavior:contain}@keyframes zcmIn{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}' +
    '#zcm .zrx{display:flex;flex-wrap:wrap;justify-content:space-between;max-width:280px;padding:2px 6px 6px;border-bottom:1px solid rgba(127,127,127,.25);margin-bottom:4px}' +
    'html body #zcm .zrx button{width:38px;min-width:38px;height:42px;min-height:42px;padding:0!important;justify-content:center;font-size:23px!important;border-radius:50%}html body #zcm .zrx button.on{background:rgba(37,211,102,.3)}' +
    'html body #msgs .bub button.mrx{display:flex;gap:8px;align-items:center;width:max-content;min-width:0;min-height:28px;margin:4px 0 0;padding:2px 9px!important;border:1px solid rgba(127,127,127,.35);border-radius:999px;background:var(--card,#fff);color:var(--text,#111);font-size:15px!important;line-height:1.3;cursor:pointer;animation:zcmIn .2s both}#msgs .bub .mrxw{display:flex;flex:0 0 100%;width:100%}#msgs .bub.mine .mrxw{justify-content:flex-end}html body #msgs .bub button.mrx.own{border-color:#25d366}.mrx i{font-style:normal;font-size:12px;margin-left:3px;opacity:.75}' +
    '#msgs .bub{touch-action:pan-y}#msgs .bub .rq{display:block;border-left:3px solid #25d366;background:rgba(127,127,127,.18);border-radius:6px;padding:3px 8px;margin-bottom:4px;font-size:.88em;cursor:pointer;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;max-width:240px}#msgs .bub .rq{flex:0 0 100%;box-sizing:border-box}#msgs .bub .rq b,#msgs .bub .rq span{display:block;overflow:hidden;text-overflow:ellipsis}#msgs .bub .rq b{color:inherit;font-size:13px}#msgs .bub .rq span{opacity:.75}' +
    '#msgs .bub.flash{animation:zflash 1.4s}@keyframes zflash{0%,60%{box-shadow:0 0 0 4px rgba(37,211,102,.75)}100%{box-shadow:0 0 0 4px rgba(37,211,102,0)}}' +
    '.zswa{position:fixed;z-index:30;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(127,127,127,.35);color:#fff;font-size:19px;pointer-events:none}.zswa.go{background:#25d366}' +
    '.zheart{position:fixed;z-index:100;font-size:52px;pointer-events:none;transform:translate(-50%,-50%);animation:zheart .7s ease-out both}@keyframes zheart{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}30%{opacity:1;transform:translate(-50%,-50%) scale(1.2)}100%{opacity:0;transform:translate(-50%,-100%) scale(1)}}' +
    'html body #threadView #editBar{position:relative;z-index:7;flex:none;background:var(--card,#fff);color:var(--text,#111);box-shadow:0 1px 6px rgba(0,0,0,.2);margin:6px 8px calc(var(--dockH,60px) + 4px)!important}#threadView #comp .inbox:has(#replyBar.on){flex-wrap:wrap;border-radius:22px!important}#threadView #comp .inbox #replyBar{order:0;flex:0 0 100%;box-sizing:border-box;min-width:0;margin:6px 2px 0;padding:7px 10px;border-left:4px solid var(--acc,#25d366);border-radius:16px;background:rgba(127,127,127,.18);align-items:flex-start;cursor:pointer}#replyBar>span{min-width:0}#replyBar>span b{display:block;color:#25d366;font-size:13px}#replyBar>span small{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:14px}' +
    '#msgs .bub.gone{font-style:italic;opacity:.7}#msgs .bub{-webkit-touch-callout:none}' +
    '#editBar{display:none;align-items:center;gap:8px;padding:8px 14px;border-left:4px solid #25d366;background:rgba(127,127,127,.15);margin:0 10px 4px;border-radius:10px;font-size:14px}#editBar.on{display:flex}#editBar span{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#editBar button{border:0;background:none;color:inherit;font-size:18px;padding:0 6px}' +
    '.mi-msg{margin:12px 16px;padding:10px 14px;border-radius:12px;background:rgba(127,127,127,.18);white-space:pre-wrap;word-break:break-word}.mi-row{display:flex;flex-direction:column;gap:3px;padding:12px 18px;border-bottom:1px solid rgba(127,127,127,.2)}.mi-row span{opacity:.75;font-size:14px}.mi-retry{margin:12px 18px}' +
    '#msgs .bub.msbad{box-shadow:0 0 0 2px #e5484d}#msgs .bub.msbad small .tk,#msgs .bub.pending.media.failed small .tk{display:none}#msgs .bub.pending.media.failed small::after{content:" \\26A0 Not sent";color:#e5484d;font-weight:700}' +
    '#msgs .bub .msfail{display:flex;flex:0 0 100%;flex-wrap:wrap;align-items:center;gap:6px;margin-top:4px;font-size:13px;color:#b42318;background:#fff1f0;border-radius:8px;padding:5px 8px}.msfail span{flex:1 1 100%}html body #msgs .bub .msfail button{width:auto;min-width:64px;min-height:32px;margin:0;padding:3px 12px!important;border:1px solid #b42318;border-radius:999px;background:none;color:#b42318;font-size:13px!important}' +
    '@media (prefers-reduced-motion:reduce){#zcm,#msgs .bub .mrx,.zheart{animation:none}}';
  /* a selected message gets a band across the whole chat, not an outline round the bubble */
  st.textContent += 'html body #threadView #msgs .bub.vsel{outline:0!important;box-shadow:0 0 0 100vmax rgba(255,255,255,.24),inset 0 0 0 100vmax rgba(255,255,255,.24)!important;-webkit-clip-path:inset(-5px -100vmax)!important;clip-path:inset(-5px -100vmax)!important}';
  st.textContent += 'html.islight body #threadView #msgs .bub.vsel{box-shadow:0 0 0 100vmax rgba(0,0,0,.24),inset 0 0 0 100vmax rgba(0,0,0,.24)!important}';
  st.textContent += '.mi2-top{display:flex;justify-content:flex-end;padding:12px}.mi2-bub{max-width:82%;margin-right:auto;padding:8px 10px;border-radius:14px;background:#202c33;color:#e9edef;white-space:pre-wrap;overflow-wrap:anywhere}.mi2-bub.me{margin:0 0 0 auto;background:#144d37}.mi2-bub small{display:flex;justify-content:flex-end;align-items:center;gap:4px;opacity:.7;font-size:12px}html.islight .mi2-bub{background:#fff;color:#111b21}html.islight .mi2-bub.me{background:#d9fdd3}.mi2-list{padding:14px 20px}.mi2-row{padding:14px 0}.mi2-row+.mi2-row{border-top:1px solid rgba(134,150,160,.25)}.mi2-row b{display:flex;align-items:center;gap:8px;font-size:17px}.mi2-row span{display:block;margin-top:5px;color:#8696a0}.mi2-tk{display:inline-flex}';
  st.textContent += '.bub .mrxw,html body #msgs .bub .mrxw{position:absolute!important;left:0;right:0;bottom:-20px;width:auto!important;padding:0 8px;pointer-events:none;z-index:2}html body #msgs .bub button.mrx{pointer-events:auto;margin:0!important;justify-content:center;min-width:28px!important;height:28px;gap:2px;padding:0 6px!important;font-size:14px!important;background:#202c33!important;color:#e9edef!important;border:1.5px solid #0b141a!important}html.islight body #msgs .bub button.mrx{background:#fff!important;color:#111b21!important;border-color:#e2e2e2!important}html body #msgs .bub:has(.mrxw){margin-bottom:22px!important;overflow:visible!important}html body #threadView #msgs .bub.vsel:has(.mrxw){-webkit-clip-path:inset(-5px -100vmax -23px)!important;clip-path:inset(-5px -100vmax -23px)!important}';
  document.head.appendChild(st);
  /* ---------- Patch 5: one list of message actions for the long-press / right-click menu and the More menu.
     Every row calls a handler that already exists (Reply, Forward, Star and Delete click their own buttons in the selection bar). ---------- */
  var IC_COPY = 'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z',
    IC_INFO = 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z',
    IC_SEL = 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
    IC_TR = 'M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0 0 14.07 6H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z';
  /* the text a person can copy: a normal message, or the caption of a photo, video, file or album. Pictures, videos and files themselves have no text. */
  function msCopyText(m) {
    var b = m && m.body; if (typeof b !== 'string') return '';
    if (b.indexOf('__') !== 0) return noQuote(b);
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
    var live = ms.every(function (m) { return !gone(m); });
    if (full && one && live && msCanSend()) add('reply', 'Reply', P.reply, function () { $('msReply').click(); });
    var ct = (selTxt && one) ? selTxt : ms.map(msCopyText).filter(Boolean).join('\n');
    if (ct && !priv && live) add('copy', 'Copy text', IC_COPY, function () { msClear(); copyText(ct, 'Copied'); });
    if (full && ms.some(canForward)) add('fwd', 'Forward', P.fwd, function () { $('msFwd').click(); });
    if (one && live && !/^__(call|game)__/.test(String(one.body || ''))) {
      var pm = lsGet('zaply_pm_' + ph, null), isP = !!(pm && pm.id === one.id);
      add('pin', isP ? 'Unpin' : 'Pin', P.pin, function () {
        var m = one; msClear();
        if (isP) lsSet('zaply_pm_' + ph, null); else lsSet('zaply_pm_' + ph, { id: m.id, txt: msTxt(m).replace(/\s+/g, ' ').slice(0, 80) });
        pinBarUpdate(); toast(isP ? 'Unpinned' : 'Pinned', true);
      });
    }
    if (full && live) add('star', starred ? 'Unstar' : 'Star', P.star, function () { $('msStar').click(); });
    var chv = $('threadView').classList.contains('chanview');
    if (one && chv) add('info', 'Message info', IC_INFO, function () { var m = one; msClear(); var rows = [['Sent: ' + new Date(m.at).toLocaleString(), function () {}], ['Views: ' + (Number(m.views) || 0), function () {}]]; if (m.edited) rows.push(['Edited', function () {}]); zsheet('Message info', rows); });
    else if (one && isDm()) add('info', 'Message info', IC_INFO, function () { var m = one; msClear(); messageInfo(m); });
    else if (one) add('info', 'Message info', IC_INFO, function () { var m = one; msClear(); zsheet('Message info', [['Sent: ' + new Date(m.at).toLocaleString(), function () {}], ['Delivery and read times are not tracked in groups', function () {}]]); });
    if (full && one && canEdit(one)) add('edit', 'Edit message', IC_EDIT, function () { startEdit(one); });
    if (one && live) {
      var vm = mediaMeta(one);
      if (vm && vm.k === 'audio') { if (window.zpTranscribe) add('tr', 'Transcribe', IC_TR, function () { var m = one, chat = openWith; msClear(); mediaObjUrl(vm, chat).then(function (url) { if (openWith === chat) window.zpTranscribe(m, { src: url }); }, function () { toast('Could not load this voice message'); }); }); }
      else if (msTxt(one) && msCopyText(one)) add('tr', 'Translate', IC_TR, function () { var m = one, t = msCopyText(m); msClear(); window.zpTranslate(m, t); });
    }
    if (full) add('select', 'Select', IC_SEL, function () {});
    if (full) add('del', isDm() ? 'Delete for me' : 'Delete', P.del, function () { $('msDel').click(); }, true);
    if (ms.every(canUnsend)) add('delall', 'Delete for everyone', P.del, function () { unsend(ms); }, true);
    if (!full) { var ord = chv ? ['info', 'copy', 'tr'] : ['info', 'copy', 'tr', 'pin', 'delall']; out = out.filter(function (x) { return ord.indexOf(x.key) > -1; }).sort(function (x, y) { return ord.indexOf(x.key) - ord.indexOf(y.key); }); }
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
    var one = ms.length === 1 ? ms[0] : null;
    if (one && isDm() && !gone(one) && typeof one.id === 'number' && msCanSend()) {
      var row = document.createElement('div'); row.className = 'zrx';
      var addRx = function (em) { var b = document.createElement('button'); b.type = 'button'; b.textContent = em; b.setAttribute('aria-label', 'React ' + em); if (one.rx && one.rx.me === em) b.className = 'on'; b.addEventListener('click', function (e) { e.stopPropagation(); closeCtx(); react(one, em); }); row.appendChild(b); };
      QUICK.forEach(addRx);
      var more = document.createElement('button'); more.type = 'button'; more.textContent = '\uff0b'; more.setAttribute('aria-label', 'More emoji');
      more.addEventListener('click', function (e) { e.stopPropagation(); more.remove(); MORE.forEach(addRx); var over = d.getBoundingClientRect().bottom - (window.innerHeight - 8); if (over > 0) d.style.top = Math.max(8, parseFloat(d.style.top) - over) + 'px'; });
      row.appendChild(more); d.insertBefore(row, d.firstChild);
    }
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
  /* report someone's message: nothing is sent until the person confirms */
  function reportMsg(m) {
    var who = openWith, what = msTxt(m).slice(0, 1500), from = m.from ? ' from ' + m.from : ''; msClear();
    zconfirm('Report this message? A copy of it will be sent to Zanply.', function () {
      chatCall('report', { to: who, text: 'Reported message' + from + ' (id ' + m.id + '): ' + (what || '[no text]') }).then(function () { toast('Report sent', true); }, function (e) { toast((e && e.message) || 'Could not send the report'); });
    }, 'Report');
  }
  $('msEdit').addEventListener('click', function () { var m = msMsgs()[0]; if (msSel.length === 1 && m && canEditUnread(m)) startEdit(m); });
  /* if the message is read while it is selected, take the pencil away */
  var _ticks = applyTicks; applyTicks = function () { var r = _ticks.apply(this, arguments); if (msSel.length) msPaint(); return r; };
  $('msMore').addEventListener('click', function (e) {
    e.stopPropagation(); closeCtx(); var old = document.getElementById('msMenu'); if (old) return old.remove();
    var d = mk('div', ''); d.id = 'msMenu';
    var chv = $('threadView').classList.contains('chanview'), order = ['info', 'copy', 'tr'];
    var list = chv ? msItems(false) : msItems(true).filter(function (x) { return order.indexOf(x.key) > -1; }).sort(function (x, y) { return order.indexOf(x.key) - order.indexOf(y.key); });
    var ms = msMsgs(), one = ms.length === 1 ? ms[0] : null;
    if (!chv && one && !one.mine && !gone(one) && openWith) list.push({ label: 'Report', fn: function () { reportMsg(one); } });
    list.forEach(function (it) { var b = mk('button', '', it.label); b.addEventListener('click', function (ev) { ev.stopPropagation(); d.remove(); it.fn(); }); d.appendChild(b); });
    if (d.firstChild) document.body.appendChild(d);
  });
  document.addEventListener('click', function (e) { var d = document.getElementById('msMenu'); if (d && !e.target.closest('#msMenu,#msMore')) d.remove(); });
  var pinBar = document.createElement('div'); pinBar.id = 'pinMsgBar'; pinBar.innerHTML = ico(P.pin, 18) + '<span></span>';
  $('msgs').parentNode.insertBefore(pinBar, $('msgs'));
  function pinBarUpdate() { var pm = openWith && lsGet('zaply_pm_' + openWith, null); pinBar.classList.toggle('on', !!pm); if (pm) pinBar.querySelector('span').textContent = pm.txt || 'Pinned message'; }
  pinBar.addEventListener('click', function () { var pm = lsGet('zaply_pm_' + openWith, null); var el = pm && document.querySelector('#msgs .bub[data-id="' + pm.id + '"]'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  var _am3 = addMsg;
  addMsg = function (m) { try { if (m && m.id && openWith && (lsGet('zaply_del_' + openWith, {}) || {})[m.id]) { if (m.id > lastId) lastId = m.id; return false; } } catch (e) {} return _am3(m); };
  var _ct = closeThread; closeThread = function () { stopEdit(); closeCtx(); var __cs = document.getElementById('csBar'); if (__cs) __cs.remove(); msClear(); replyTo = null; replyBar.classList.remove('on'); return _ct.apply(this, arguments); };
  return { pinBarUpdate: pinBarUpdate };
}
