/* chatlock.js - Locked chats and privacy per chat: locking a chat, the unlock check, advanced chat privacy, media auto-download off per chat and the locked chats list.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zChatlockBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules belong to this part. */

/* ===== chatlock code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 2034-2079 of the main script) ---------- */
    var _adl, _ov, _me, unlockedChats, _ot;
    /* ================= per-chat settings on the contact page: contacts, notifications, media, kept messages, chat lock, advanced privacy ================= */
    function pcGet(k, ph) { return !!lsGet('zaply_' + k, {})[ph]; }
    function pcSet(k, ph, on) { var m = lsGet('zaply_' + k, {}); if (on) m[ph] = 1; else delete m[ph]; lsSet('zaply_' + k, m); }
    function isLocked(ph) { return pcGet('clock', ph); }
    function acpOn(ph) { return pcGet('acp', ph); }
    function mediaOff(ph) { return pcGet('mvoff', ph) || acpOn(ph); }
    function keptMap(ph) { return lsGet('zaply_kept_' + ph, {}); }
    function lockAuth() {
      if (!(window.PublicKeyCredential && navigator.credentials)) return Promise.reject(new Error('Chat lock needs your phone\u2019s fingerprint, face or screen lock, which isn\u2019t available here.'));
      if (!localStorage.getItem('zaply_lockid')) return enableLock();
      return bioGet();
    }
    function lockFail(e) { toast((e && e.message) || 'Could not unlock. Try again.'); }
    function applyThreadPrivacy(u) { $('msgs').classList.toggle('acp', !!(u && acpOn(u.phone))); }
    function lockedRow(box) {
      var n = allChats.filter(function (c) { return isLocked(c.phone); }).length; if (!n || filt !== 'all' || ($('chatSearch').value || '').trim()) return;
      var r = mk('div', 'row archrow'), ic = mk('div', 'av'); ic.style.background = 'transparent'; ic.style.color = 'var(--muted)'; ic.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" fill="currentColor" fill-opacity=".15"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.4" fill="currentColor" stroke="none"/></svg>';
      var mid = mk('div', 'mid'); mid.appendChild(mk('b', '', 'Locked chats')); r.appendChild(ic); r.appendChild(mid); r.appendChild(mk('time', '', String(n)));
      r.addEventListener('click', function () { lockAuth().then(openLocked).catch(lockFail); }); box.insertBefore(r, box.firstChild);
    }
    function openLocked() {
      allChats.forEach(function (c) { if (isLocked(c.phone)) unlockedChats[c.phone] = 1; });
      zOpenPage('Locked chats', function (b) {
        var list = allChats.filter(function (c) { return isLocked(c.phone); });
        if (!list.length) return zempty(b, 'No locked chats. Turn on Chat lock in a contact\u2019s info.');
        list.forEach(function (c) {
          var r = mk('div', 'row'); r.style.padding = '12px 16px'; r.appendChild(avatar(c));
          var mid = mk('div', 'mid'); mid.appendChild(mk('b', '', shortUser(labelOf(c)))); mid.appendChild(mk('span', '', previewOf(c.last))); r.appendChild(mid);
          var ub = mk('button', 'zlk-btn'); ub.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.7"/></svg>Unlock'; r.appendChild(ub);
          ub.addEventListener('click', function (e) { e.stopPropagation(); zconfirm('Unlock this chat? It will move back to your normal chat list.', function () { pcSet('clock', c.phone, false); unlockedChats[c.phone] = 1; r.remove(); renderChats(); if (!b.querySelector('.row')) zempty(b, 'No locked chats. Turn on Chat lock in a contact\u2019s info.'); toast('Chat unlocked', true); }, 'Unlock'); });
          r.addEventListener('click', function () { closeOv(); openThread({ phone: c.phone, name: c.name, group: !!c.group }); }); b.appendChild(r);
        });
      });
    }
    function zChatlockBind1() {
        /* media visibility off (or advanced privacy on): photos from this chat don't download by themselves and can't be saved */
      _adl = autoDl;
      autoDl = function (k) { return (openWith && mediaOff(openWith)) ? false : _adl(k); };
      _ov = openViewer;
      openViewer = function (u, n) { _ov(u, n); $('vwDl').style.display = (openWith && mediaOff(openWith)) ? 'none' : ''; };
        /* kept messages survive disappearing messages */
      _me = msgExpired;
      msgExpired = function (m, ph) { var p = ph || openWith; if (m && m.id && p && keptMap(p)[m.id]) return false; return _me(m, ph); };
        /* chat lock: biometric / screen lock through the phone */
      unlockedChats = {};
      document.addEventListener('visibilitychange', function () { if (document.hidden) unlockedChats = {}; });
      _ot = openThread;
      openThread = function (u) {
      if (u && isLocked(u.phone) && !unlockedChats[u.phone]) { lockAuth().then(function () { unlockedChats[u.phone] = 1; _ot(u); applyThreadPrivacy(u); }).catch(lockFail); return; }
      _ot(u); applyThreadPrivacy(u);
    };
    }
