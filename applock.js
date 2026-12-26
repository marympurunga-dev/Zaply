/* applock.js - App lock: the app PIN and biometric lock, including the native fingerprint check.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zApplockBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules belong to this part. */

/* ===== applock code (was in the main script of index.html) ===== */

/* The code of this part used to sit inside the big message-features function of the main script. It is moved here unchanged; the values it needs from
   that function are passed in as arguments, and the ones the rest of that function needs are handed back. index.html calls it at the exact place the code was. */
function zApplockInner() {
  'use strict';
  function hashPin(pin) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode('zanply-lock:' + pin)).then(function (b) { return b64u(b); }); }
  function pinDialog(mode) {
    return new Promise(function (res, rej) {
      var w = mk('div', 'v3pin'); var h = mk('h2', '', mode === 'set' ? 'Create a lock PIN' : 'Enter your PIN');
      var s = mk('div', ''); s.style.cssText = 'opacity:.75;text-align:center;max-width:300px'; s.textContent = mode === 'set' ? 'Fingerprint isn\u2019t available in this browser, so a 4-6 digit PIN will protect this instead.' : '';
      var i = document.createElement('input'); i.type = 'password'; i.inputMode = 'numeric'; i.maxLength = 6; i.autocomplete = 'off';
      var m = mk('div', ''); m.style.color = '#ff6b6b'; var ok = mk('button', 'primary', 'OK'); ok.style.maxWidth = '220px'; var cn = mk('button', '', 'Cancel'); cn.style.cssText = 'color:#fff;border-color:#555';
      w.appendChild(h); w.appendChild(s); w.appendChild(i); w.appendChild(m); w.appendChild(ok); w.appendChild(cn); document.body.appendChild(w); setTimeout(function () { i.focus(); }, 100);
      var first = '';
      function done() { w.remove(); }
      cn.addEventListener('click', function () { done(); var e = new Error('Cancelled'); e.name = 'NotAllowedError'; rej(e); });
      ok.addEventListener('click', function () {
        var v = i.value.replace(/\D/g, ''); if (v.length < 4) { m.textContent = 'Use at least 4 digits'; return; }
        if (mode === 'set') { if (!first) { first = v; i.value = ''; h.textContent = 'Confirm your PIN'; m.textContent = ''; return; } if (first !== v) { first = ''; i.value = ''; h.textContent = 'Create a lock PIN'; m.textContent = 'PINs did not match. Try again.'; return; } hashPin(v).then(function (hh) { localStorage.setItem('zaply_lockpin', hh); done(); res(); }); }
        else hashPin(v).then(function (hh) { if (hh === localStorage.getItem('zaply_lockpin')) { done(); res(); } else { m.textContent = 'Wrong PIN'; i.value = ''; } });
      });
    });
  }
  bioReady = function () {
    if (!(window.PublicKeyCredential && navigator.credentials)) return Promise.reject({ name: 'NotSupportedError' });
    if (window.isSecureContext === false) return Promise.reject({ name: 'SecurityError' });
    return Promise.resolve();   /* no pre-check: some Samsung phones report "not available" but still prompt for the fingerprint */
  };
  enableLock = function () {
    return bioReady().then(function () {
      return bioTry(function (uv) {
        return navigator.credentials.create({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), rp: bioRp(), user: { id: crypto.getRandomValues(new Uint8Array(16)), name: myPhone || 'user', displayName: 'Zanply' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], attestation: 'none', authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: uv, residentKey: 'discouraged', requireResidentKey: false }, timeout: 120000 } });
      }, ['required', 'preferred', 'discouraged']);
    }).then(function (c) { localStorage.setItem('zaply_lockid', b64u(c.rawId)); try { localStorage.removeItem('zaply_lockpin'); } catch (e) {} },
      function () { return pinDialog('set').then(function () { localStorage.setItem('zaply_lockid', 'pin'); }); });
  };
  var _bg = bioGet;
  bioGet = function () {
    if (localStorage.getItem('zaply_lockid') === 'pin') return pinDialog('check');
    return _bg().catch(function (e) { if (e && (e.name === 'NotSupportedError' || e.name === 'SecurityError') && localStorage.getItem('zaply_lockpin')) return pinDialog('check'); throw e; });
  };
  lockAuth = function () { if (!localStorage.getItem('zaply_lockid')) return enableLock(); return bioGet(); };
  /* inside the Android app the phone itself asks for fingerprint / face / screen lock (a WebView cannot do WebAuthn) */
  function nbOn() { try { return !!(window.ZanplyNative && ZanplyNative.bioAuth && ZanplyNative.bioState && ZanplyNative.bioState() !== 'unsupported'); } catch (e) { return false; } }
  function nbAuth(title) {
    return new Promise(function (res, rej) {
      var id = 'b' + Date.now() + Math.floor(Math.random() * 1e6); window.__zBioCb = window.__zBioCb || {};
      window.__zBioCb[id] = function (r) { delete window.__zBioCb[id]; if (r === 'ok') return res(); var e = new Error(r === 'cancel' ? 'Cancelled' : r === 'lockout' ? 'Too many tries. Try again in a moment.' : r === 'none' ? 'Set up a fingerprint, face or screen lock in your phone Settings first.' : 'Could not unlock. Try again.'); e.name = r === 'cancel' ? 'NotAllowedError' : 'Error'; rej(e); };
      try { ZanplyNative.bioAuth(title, id); } catch (e) { delete window.__zBioCb[id]; rej(e); }
    });
  }
  var _en2 = enableLock;
  enableLock = function () {
    if (!nbOn()) return _en2();
    if (ZanplyNative.bioState() === 'none') return Promise.reject(new Error('Set up a fingerprint, face or screen lock in your phone Settings first, then try again.'));
    return nbAuth('Turn on app lock').then(function () { localStorage.setItem('zaply_lockid', 'native'); try { localStorage.removeItem('zaply_lockpin'); } catch (e) {} });
  };
  var _bg2 = bioGet;
  bioGet = function () { if (localStorage.getItem('zaply_lockid') === 'native' && nbOn()) return nbAuth('Unlock Zanply'); return _bg2(); };
  window.zNativeBioAuth = function (t) { return nbOn() ? nbAuth(t) : Promise.reject(new Error('unsupported')); };
}
