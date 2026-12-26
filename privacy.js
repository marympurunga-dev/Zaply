/* privacy.js - Security & privacy: privacy (last seen, photo, reactions, hide phone), blocked users, sync contacts, app lock, and auto-delete messages, plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zPrivacyBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules in this part: any styles it needs are written by the code below when it runs. */

/* ===== privacy code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 4 (was lines 3272-3337 of the main script) ---------- */
    function priv() {
      var d = { lastseen: 'everyone', online: 'everyone', photo: 'everyone', hidePhone: false, reacts: 'everyone', applock: false, ex: { lastseen: [], photo: [] } };
      try { var s = JSON.parse(localStorage.getItem('zaply_priv') || '{}'); for (var k in s) d[k] = s[k]; } catch (e) {}
      d.ex = d.ex || { lastseen: [], photo: [] };
      if (d.lastseen === 'except') d.lastseen = 'contacts';
      return d;
    }
    function setPriv(p) {
      try { localStorage.setItem('zaply_priv', JSON.stringify(p)); } catch (e) {}
      chatCall('privacy_set', { privacy: JSON.stringify(p) }).catch(function () {});
    }
    function pickExcept(key, title) {
      zOpenPage(title, function (b) {
        var p = priv(), list = (allChats || []).filter(function (c) { return c && !c.group && /^\+\d{7,15}$/.test(c.phone || ''); });
        if (!list.length) return zempty(b, 'No contacts yet. Start a chat first.');
        list.forEach(function (c) {
          var on = p.ex[key].indexOf(c.phone) > -1, r = mk('div', 'zir'), t = mk('div', 'zt', savedName(c.phone) || c.name || c.phone), sw = mk('button', 'zsw' + (on ? ' on' : ''));
          sw.addEventListener('click', function () { var q = priv(), i = q.ex[key].indexOf(c.phone); if (i > -1) q.ex[key].splice(i, 1); else q.ex[key].push(c.phone); sw.classList.toggle('on', i < 0); setPriv(q); });
          r.appendChild(t); r.appendChild(sw); b.appendChild(r);
        });
      });
    }
    /* ---------- Privacy ---------- */
    function openLastSeen() {
      zOpenPage('Last seen and online', function (b) {
        var p = priv(), O = [['everyone', 'Everyone'], ['contacts', 'My contacts'], ['nobody', 'Nobody']];
        zradios(b, 'Who can see my last seen', O, p.lastseen, function (v) { var q = priv(); q.lastseen = v; setPriv(q); });
        b.appendChild(mk('div', 'zsep'));
        zradios(b, 'Who can see when I\u2019m online', [['everyone', 'Everyone'], ['contacts', 'My contacts'], ['same', 'Same as last seen']], p.online, function (v) { var q = priv(); q.online = v; setPriv(q); });
        b.appendChild(mk('div', 'zfoot', 'Everyone means people you have a chat with. My contacts means people you saved. If you choose Nobody, no one sees your last seen, but they can still see when you are online unless \u201cSame as last seen\u201d is chosen. If you hide your last seen, you won\u2019t see other people\u2019s last seen either.'));
      });
    }
    function openPhotoPriv() {
      zOpenPage('Profile picture', function (b) {
        zradios(b, 'Who can see my profile picture', [['everyone', 'Everyone'], ['contacts', 'My contacts'], ['except', 'My contacts except\u2026'], ['nobody', 'Nobody']], priv().photo, function (v) { var q = priv(); q.photo = v; setPriv(q); if (v === 'except') pickExcept('photo', 'My contacts except\u2026'); });
      });
    }
    function openReactPriv() {
      zOpenPage('Channel reactions', function (b) {
        zradios(b, 'Who can see that I reacted to a channel post', [['everyone', 'Everyone'], ['contacts', 'My contacts'], ['nobody', 'Nobody']], priv().reacts, function (v) { var q = priv(); q.reacts = v; setPriv(q); });
        b.appendChild(mk('div', 'zfoot', 'Reaction counts on a post are always real. This only decides whether other people can see your name in the list of who reacted. Channel owners and admins follow the same rule.'));
      });
    }
    function openHidePhone() {
      zOpenPage('Hide phone number', function (b) {
        zswitchRow(b, 'Hide my phone number', 'When this is on, other people won\u2019t see your phone number on your profile. People who already have your number saved can still message you.', priv().hidePhone, function (v) { var q = priv(); q.hidePhone = v; setPriv(q); });
      });
    }
    function openBlocked() {
      zOpenPage('Blocked users', function (b) {
        var box = mk('div'); b.appendChild(box); var cached = []; try { cached = JSON.parse(localStorage.getItem('zaply_blocked') || '[]'); } catch (e) {}
        function draw(a) {
          box.innerHTML = ''; if (!a.length) return box.appendChild(mk('div', 'zempty', 'No blocked users.'));
          a.forEach(function (u) {
            var r = mk('div', 'zir'), t = mk('div', 'zt'), ub = mk('button', '', 'Unblock'); t.appendChild(mk('div', '', savedName(u.phone) || u.name || u.phone)); t.appendChild(mk('div', 'zl', u.phone));
            ub.addEventListener('click', function () {
              if (!navigator.onLine) return offlineToast(); ub.disabled = true;
              chatCall('unblock', { phone: u.phone }).then(function () { a = a.filter(function (x) { return x.phone !== u.phone; }); try { localStorage.setItem('zaply_blocked', JSON.stringify(a)); } catch (e) {} draw(a); toast('Unblocked', true); })
                .catch(function (e) { ub.disabled = false; toast((e && e.offline) ? 'You are offline. Connect to the internet to make changes.' : 'Could not unblock.'); });
            }); r.appendChild(t); r.appendChild(ub); box.appendChild(r);
          });
        }
        draw(cached);
        chatCall('blocklist', {}).then(function (r) { try { localStorage.setItem('zaply_blocked', JSON.stringify(r.blocked || [])); } catch (e) {} draw(r.blocked || []); }).catch(function () {});
      });
    }

    /* ---------- part 2 of 4 (was lines 3343-3449 of the main script) ---------- */
    var LOCK_OPTS, lockEl, hiddenAt;
    function openSync() {
      zOpenPage('Sync contacts', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
        w.appendChild(mk('div', 'sub', 'Choose contacts from your phone so their names show in your chats.'));
        var last = 0; try { last = +localStorage.getItem('zaply_sync') || 0; } catch (e) {} if (last) w.appendChild(mk('div', 'sub', 'Last synced: ' + new Date(last).toLocaleString()));
        var go = mk('button', 'primary', 'Sync contacts'); go.style.marginTop = '12px'; w.appendChild(go);
        /* Android app: use the same phone-contacts access as the New chat screen and sync every contact with a number */
        function syncNative() {
          var N = window.ZanplyNative, all = [];
          try { all = JSON.parse(N.phoneContacts() || '[]'); } catch (e) { all = []; }
          var a = contacts(), n = 0;
          all.forEach(function (c) {
            var nm = String(c.n || '').trim(), p = contactNum(c.p); if (!p || !nm) return;
            var sp = nm.indexOf(' '); a[p] = { first: sp > -1 ? nm.slice(0, sp) : nm, last: sp > -1 ? nm.slice(sp + 1) : '', iso: '', number: p, cc: '' }; n++;
          });
          try { localStorage.setItem('zaply_contacts', JSON.stringify(a)); localStorage.setItem('zaply_sync', String(Date.now())); } catch (e) { toast('Not enough space to save your contacts'); return; }
          syncSavedContacts(); toast(n ? n + ' contacts synced' : 'No contacts with a phone number were found', !!n); try { renderChats(); } catch (e) {}
          go.textContent = 'Sync contacts'; go.disabled = false;
          var ls = w.querySelector('.zlastsync'); if (!ls) { ls = mk('div', 'sub zlastsync'); w.insertBefore(ls, go); } ls.textContent = 'Last synced: ' + new Date().toLocaleString();
        }
        go.addEventListener('click', function () {
          var N = window.ZanplyNative;
          if (N && typeof N.contactsGranted === 'function') {
            var granted = false; try { granted = N.contactsGranted(); } catch (e) {}
            go.disabled = true; go.textContent = 'Syncing\u2026';
            if (granted) { setTimeout(syncNative, 50); return; }
            askContactsThen(function (ok) { if (ok) syncNative(); else { go.disabled = false; go.textContent = 'Sync contacts'; toast('Contacts permission was not allowed'); } });
            return;
          }
          if (!(navigator.contacts && navigator.contacts.select)) return toast('This browser cannot share contacts. Open Zanply in Chrome on Android.');
          navigator.contacts.select(['name', 'tel'], { multiple: true }).then(function (list) {
            var a = contacts(), n = 0;
            list.forEach(function (c) { var nm = String((c.name && c.name[0]) || '').trim(); (c.tel || []).slice(0, 1).forEach(function (t) { var p = normPhone(t); if (p && nm) { var sp = nm.indexOf(' '); a[p] = { first: sp > -1 ? nm.slice(0, sp) : nm, last: sp > -1 ? nm.slice(sp + 1) : '', iso: '', number: p, cc: '' }; n++; } }); });
            try { localStorage.setItem('zaply_contacts', JSON.stringify(a)); localStorage.setItem('zaply_sync', String(Date.now())); } catch (e) {} syncSavedContacts();
            toast(n + ' contacts synced', true); try { renderChats(); } catch (e) {}
          }).catch(function (e) { if (!e || e.name !== 'AbortError') toast('Could not read your contacts. Allow contacts access and try again.'); });
        });
      });
    }
    /* app lock (fingerprint / face through the phone's own biometric) */
    function lockOn() { return !!priv().applock && !!localStorage.getItem('zaply_lockid'); }
    function b64u(buf) { var a = new Uint8Array(buf), s = ''; for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    function unb64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var r = atob(s), u = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return u; }
    function bioErr(e) {
      var n = e && e.name;
      if (n === 'SecurityError') return 'Fingerprint needs the app opened over https (a secure address), not from a file.';
      if (n === 'NotSupportedError') return 'This browser or phone doesn\u2019t support fingerprint unlock. Open Zanply in Chrome.';
      if (n === 'InvalidStateError') return 'This unlock was already set up. Turn it off and on again.';
      if (n === 'NotAllowedError') return 'Fingerprint was cancelled, or no fingerprint / screen lock is set up in Android Settings.';
      return (e && e.message) || 'Fingerprint unlock failed.';
    }
    function bioRp() { var h = location.hostname; return h && /^[a-z0-9.-]+$/i.test(h) ? { name: 'Zanply', id: h } : { name: 'Zanply' }; }
    function bioTry(make, uvs) {
      /* Samsung/Chrome sometimes rejects 'required' straight away; retry once with 'preferred' (still uses the phone fingerprint or screen lock) */
      var i = 0;
      function go() { var t0 = Date.now(); return make(uvs[i]).catch(function (e) { if (++i < uvs.length && Date.now() - t0 < 1200 && e && e.name !== 'AbortError') return go(); throw e; }); }
      return go();
    }
    function bioReady() {
      if (!(window.PublicKeyCredential && navigator.credentials)) return Promise.reject({ name: 'NotSupportedError' });
      if (window.isSecureContext === false) return Promise.reject({ name: 'SecurityError' });
      var chk = PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable;
      return chk ? chk.call(PublicKeyCredential).then(function (ok) { if (!ok) throw { name: 'NotAllowedError' }; }, function () {}) : Promise.resolve();
    }
    function enableLock() {
      return bioReady().then(function () {
        return bioTry(function (uv) {
          return navigator.credentials.create({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), rp: bioRp(), user: { id: crypto.getRandomValues(new Uint8Array(16)), name: myPhone || 'user', displayName: 'Zanply' },
            pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], attestation: 'none', authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: uv, residentKey: 'discouraged', requireResidentKey: false }, timeout: 120000 } });
        }, ['required', 'preferred']);
      }).then(function (c) { localStorage.setItem('zaply_lockid', b64u(c.rawId)); }).catch(function (e) { throw new Error(bioErr(e)); });
    }
    function bioGet() {
      return bioReady().then(function () {
        return bioTry(function (uv) {
          return navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), rpId: bioRp().id, allowCredentials: [{ type: 'public-key', id: unb64u(localStorage.getItem('zaply_lockid')), transports: ['internal'] }], userVerification: uv, timeout: 120000 } });
        }, ['required', 'preferred']);
      }).catch(function (e) { var er = new Error(bioErr(e)); er.name = (e && e.name) || 'Error'; throw er; });
    }
    function lockDelay() { var v = parseInt(priv().lockAfter, 10); return isNaN(v) ? 0 : v; }
    function showLock() {
      if (lockEl || !lockOn()) return;
      lockEl = mk('div', 'zlock'); var t = mk('h2', '', 'Zanply is locked'), bt = mk('button', 'primary', 'Unlock with biometric'); bt.style.maxWidth = '260px'; lockEl.appendChild(t); lockEl.appendChild(bt); document.body.appendChild(lockEl);
      function tryIt() {
        bioGet()
          .then(function () { lockEl.remove(); lockEl = null; }).catch(function (e) { if (e && e.name !== 'NotAllowedError') toast(e.message); });
      }
      bt.addEventListener('click', tryIt); setTimeout(tryIt, 300);
    }
    function openAppLock() {
      zOpenPage('App lock', function (b) {
        zswitchRow(b, 'Unlock with biometric', 'When enabled, you\u2019ll need to use fingerprint, face or other unique identifiers to open Zanply.', lockOn(), function (v) {
          var sw = b.querySelector('.zsw');
          if (v) enableLock().then(function () { var q = priv(); q.applock = true; setPriv(q); toast('App lock is on', true); }).catch(function (e) { sw.classList.remove('on'); toast((e && e.message) || 'Could not turn on app lock.'); });
          else { var q = priv(); q.applock = false; setPriv(q); try { localStorage.removeItem('zaply_lockid'); } catch (e) {} }
        });
        var lr = mk('button', 'zir'), lt = mk('div', 'zt'); lt.appendChild(mk('div', '', 'Automatically lock'));
        function lockName() { var m = LOCK_OPTS.filter(function (o) { return o[0] === String(lockDelay()); })[0]; return m ? m[1] : 'Immediately'; }
        var lv = mk('div', 'zl', lockName()); lt.appendChild(lv); lr.appendChild(lt); b.appendChild(lr);
        lr.addEventListener('click', function () { zOpenPage('Automatically lock', function (c) { zradios(c, '', LOCK_OPTS, String(lockDelay()), function (v) { var q = priv(); q.lockAfter = v; setPriv(q); lv.textContent = lockName(); }); }); });
      });
    }
    function zPrivacyBind2() {
      LOCK_OPTS = [['0', 'Immediately'], ['60000', 'After 1 minute'], ['1800000', 'After 30 minutes']];
      lockEl = null;
      hiddenAt = 0;
      document.addEventListener('visibilitychange', function () {
      if (document.hidden) { hiddenAt = Date.now(); try { localStorage.setItem('zaply_hid', String(hiddenAt)); } catch (e) {} } else if (hiddenAt && Date.now() - hiddenAt >= lockDelay()) { try { showLock(); } catch (e) {} }
    });
    }

    /* ---------- part 3 of 4 (was lines 4075-4100 of the main script) ---------- */
    var AD_OPTS, AD_MS;
    function autoDel() { var v = ''; try { v = localStorage.getItem('zaply_autodel') || ''; } catch (e) {} return AD_MS[v] ? v : 'off'; }
    function expiryMs(ph) {
      var own = ''; try { own = localStorage.getItem('zaply_dis_' + (ph || openWith)) || ''; } catch (e) {}
      if (own === '24h') return AD_MS['24h']; var g = autoDel(); return AD_MS[g] || 0;
    }
    function msgExpired(m, ph) { var e = expiryMs(ph); if (!e) return false; var t = new Date(m.at).getTime(); return t > 0 && Date.now() - t > e; }
    /* real clean-up: every saved chat on this phone loses messages older than the chosen time; Off deletes nothing */
    function chatExpired(c) { var e = AD_MS[autoDel()] || 0; if (!e || !c || !c.at) return false; var t = new Date(c.at).getTime(); return t > 0 && Date.now() - t > e; }
    function purgeExpiredAll() {
      var e = AD_MS[autoDel()] || 0; if (!e) return;
      try { Object.keys(localStorage).forEach(function (k) { var m = /^zaply_th_(.+)$/.exec(k); if (!m) return; var arr = []; try { arr = JSON.parse(localStorage.getItem(k) || '[]'); } catch (x) {} var keep = arr.filter(function (x) { return !msgExpired(x, m[1]); }); if (keep.length !== arr.length) localStorage.setItem(k, JSON.stringify(keep)); }); } catch (x) {}
      try { thCache = thCache.filter(function (x) { return !msgExpired(x, openWith); }); Array.prototype.slice.call(document.querySelectorAll('#msgs .bub[data-at]')).forEach(function (el) { if (Date.now() - (+el.getAttribute('data-at')) > e && !el.classList.contains('kept')) el.remove(); }); } catch (x) {}
      try { renderChats(); } catch (x) {}
    }
    function openAutoDelete() {
      zOpenPage('Auto-delete messages', function (b) {
        zradios(b, 'Delete messages from this phone after', AD_OPTS, autoDel(), function (v) { try { localStorage.setItem('zaply_autodel', v); } catch (e) {} purgeExpiredAll(); toast(v === 'off' ? 'Auto-delete is off. No messages are deleted.' : 'Messages older than ' + (AD_OPTS.filter(function (o) { return o[0] === v; })[0] || [0, v])[1] + ' were deleted', true, 3000); });
        b.appendChild(mk('div', 'zfoot', 'Messages disappear from this phone once they are older than the time you choose. A chat with its own disappearing-messages setting uses that instead.'));
      });
    }
    function zPrivacyBind3() {
        /* ---------- Auto-delete messages ---------- */
      AD_OPTS = [['off', 'Off'], ['24h', '24 hours'], ['7d', '7 days'], ['90d', '90 days']];
      AD_MS = { '24h': 864e5, '7d': 6048e5, '90d': 7776e6 };
      setInterval(function () {
      var e = expiryMs(); if (!e || !openWith) return; var now = Date.now();
      Array.prototype.slice.call(document.querySelectorAll('#msgs .bub[data-at]')).forEach(function (el) { if (now - (+el.getAttribute('data-at')) > e && !el.classList.contains('kept')) el.remove(); });
    }, 30000);
      setInterval(purgeExpiredAll, 60000);
      setTimeout(purgeExpiredAll, 4000);
    }

    /* ---------- part 4 of 4 (was lines 4122-4135 of the main script) ---------- */
    /* ---------- Security & privacy ---------- */
    function openAppLockGate() {
      if (!lockOn()) return openAppLock();
      if (!(window.PublicKeyCredential && navigator.credentials)) return openAppLock();
      bioGet()
        .then(function () { openAppLock(); }).catch(function (e) { toast((e && e.message) || 'Fingerprint check was cancelled'); });
    }
    function openPrivacy() {
      zOpenPage('Security & privacy', function (b) {
        b.appendChild(mk('div', 'zsec', 'Who can see my personal info'));
        zrows(b, [['lock', 'Last seen & online', openLastSeen], ['account', 'Profile picture', openPhotoPriv], ['out', 'Blocked users', openBlocked], ['phone', 'Hide phone number', openHidePhone], ['lock', 'Channel reactions', openReactPriv]]);
        b.appendChild(mk('div', 'zsep')); b.appendChild(mk('div', 'zsec', 'Security'));
        zrows(b, [['shield', 'App lock', openAppLockGate], ['invite', 'Sync contacts', openSync], ['clock', 'Auto-delete messages', openAutoDelete], ['device', 'Devices', openDevices]]);
      });
    }

/* ===== Last seen and online: removes the "Typing & stealth mode (Premium)" row (was its own <script> in index.html) ===== */
window.zPrivacyTidy = function () {
/* Removes the "Typing & stealth mode (Premium)" row from Last seen and online, wherever it is added from */
(function () {
  function clean() {
    try {
      Array.prototype.forEach.call(document.querySelectorAll('.zpg'), function (pg) {
        if (!/last seen/i.test(pg.getAttribute('data-zt') || '')) return;
        Array.prototype.forEach.call(pg.querySelectorAll('button,div,a,li'), function (el) {
          var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
          if (/^typing\s*(&|and)\s*stealth mode(\s*\(premium\))?$/i.test(t) && el.parentNode) { var r = el; while (r.parentNode && r.parentNode.children.length === 1 && !r.parentNode.classList.contains('zpg-b')) r = r.parentNode; r.remove(); }
        });
      });
    } catch (e) {}
  }
  new MutationObserver(clean).observe(document.documentElement, { childList: true, subtree: true });
  clean();
})();

};

/* ---------- Screen markup ----------
   The HTML of this feature's screens. index.html calls zPrivacyHtml(n) at the exact place each screen sits in the page,
   and the markup is written there while the page is being parsed, so the page is built exactly as before. */
var ZPRIVACY_HTML = [
/* encView */ String.raw`<div id="encView" class="th hidden"><div class="th-head"><button class="pgback" aria-label="Back"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg></button><div class="thinfo"><b>End-to-end encryption</b><small id="encWho"></small></div></div><div class="pg" style="text-align:center"><div class="encico"><svg viewBox="0 0 24 24" width="52" height="52" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg></div><b style="font-size:19px">End-to-End Encryption</b><div class="encnote">End-to-End Encryption secures your messages with a lock. Only you and the person you're communicating with have the keys to unlock and read or listen to what is sent, not even Zanply.</div><div id="encCodeBox" class="hidden"><h4 style="margin:26px 0 0;text-align:left">Security code</h4><div class="seccode" id="encCode"></div><p class="sub" id="encCodeNote" style="text-align:left"></p></div></div></div>`,
/* disapView */ String.raw`<div id="disapView" class="th hidden"><div class="th-head"><button class="pgback" aria-label="Back"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg></button><b>Disappearing messages</b></div><div class="pg"><p class="sub">Messages will disappear after the selected duration. <a href="#" id="disLearn" style="color:#4aa3ff;font-weight:600;text-decoration:none">Learn more.</a></p><label class="opt">off<input type="radio" name="dis" value="off"></label><label class="opt">24 hours<input type="radio" name="dis" value="24h"></label></div></div>`,
/* readView */ String.raw`<div id="readView" class="th hidden"><div class="th-head"><button class="pgback" aria-label="Back"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg></button><b>Read receipts</b></div><div class="pg"><label class="opt">Show read receipts<input type="checkbox" id="rrToggle" class="sw"></label><p class="sub"><span id="rrName"></span> will be able to see when you've read their messages.</p></div></div>`
];
function zPrivacyHtml(n) { document.write(ZPRIVACY_HTML[n]); }
