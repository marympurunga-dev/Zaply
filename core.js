
    var API = 'https://zaply-gamma.vercel.app/api';
    /* try this site's own /api first (works on any domain, e.g. zucket.me), then the old address */
    var APIS = (location.origin.indexOf('http') === 0 && location.origin + '/api' !== API) ? [location.origin + '/api', API] : [API];
    function apiFetch(path, opts) {
      var i = 0;
      function go() {
        return fetch(APIS[i] + path, opts).then(function (r) {
          if ((r.status === 404 || r.status === 405) && i < APIS.length - 1) { i++; return go(); }
          return r;
        }).catch(function (e) { if (i < APIS.length - 1) { i++; return go(); } var er = new Error('No internet connection. Check your data or WiFi and try again.'); er.offline = true; if (!$('authView').classList.contains('hidden')) $('netBanner').classList.remove('hidden'); throw er; });
      }
      return go();
    }
    var TOKEN_KEY = 'zaply_token';

    var overlays = [];
    window.addEventListener('error', function (e) {
      try {
        var msg = e && e.message ? e.message : '';
        /* "Script error." means a script from another website (calls, chart, push library) failed and the browser hides the details: not a problem in the app's own code */
        if (!msg || (msg === 'Script error.' && !e.filename)) { console.warn('Hidden cross-origin script error'); return; }
        console.error(msg, e.filename, e.lineno, e.colno);
        toast('Error: ' + msg + (e.lineno ? ' (line ' + e.lineno + ')' : ''));
      } catch (x) {}
    });
    function $(id) { return document.getElementById(id); }

    function getToken() { try { return localStorage.getItem(TOKEN_KEY); } catch (e) { return null; } }
    var AUTH_KEY = 'zaply_auth';
    /* Everything the user was doing is saved here and put back as it was when the app is opened again. */
    var pendingRestore = null;
    function readAuthStep() { try { return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); } catch (e) { return null; } }
    function patchAuth(o) {
      var d = readAuthStep() || {};
      for (var k in o) d[k] = o[k];
      try { localStorage.setItem(AUTH_KEY, JSON.stringify(d)); } catch (e) {}
    }
    function clearAuthStep() { try { localStorage.removeItem(AUTH_KEY); } catch (e) {} }
    function setToken(t) { try { localStorage.setItem(TOKEN_KEY, t); } catch (e) {} clearAuthStep(); try { pushSession(); } catch (e) {} }
    function clearToken() { try { localStorage.removeItem(TOKEN_KEY); } catch (e) {} clearAuthStep(); try { pushSession(); } catch (e) {} }

    /* Demo mode: no SMS provider yet, so the code is fixed and sign-in is kept on this device.
       Set DEMO to false when a real SMS provider is connected. */
    zAuthBind1(); /* Auth part 1: now in auth.js */

    zCountriesBind1(); /* Countries part 1: now in countries.js */
    zAuthBind2(); /* Auth part 2: now in auth.js */

    /* Premium feature page styles (Free / Premium comparison etc.): injected at start-up, not only when the Chart screen opens */
    (function () { if (document.getElementById('zpdcss')) return; var s2 = document.createElement('style'); s2.id = 'zpdcss'; s2.textContent = '.pd-tg{display:flex;justify-content:space-between;align-items:center;width:70%;font-size:13px}.pd-tg i{width:34px;height:18px;border-radius:9px;background:#c9a24a;position:relative;animation:pdo 3s infinite}.pd-tg i:after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;animation:pdk 3s infinite}.pd-fl{width:80%;display:flex;flex-direction:column;gap:6px;font-size:12px}.pd-fl u{display:block;height:8px;border-radius:4px;background:#ffffff26;overflow:hidden}.pd-fl u i{display:block;height:100%;width:var(--w);background:#c9a24a;animation:pdw2 3s infinite alternate}.pd-em i{background:none;font-style:normal;font-size:44px;width:auto;height:auto}.pd-cmp{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 18px}.pd-cmp div{padding:12px;border-radius:14px;background:var(--zp-card);font-size:13px;line-height:1.35}.pd-cmp div:last-child{border:1.5px solid #c9a24a}.pd-cmp b{display:block;margin-bottom:4px}.pd-st{margin:12px 14px;padding:14px;border-radius:16px;background:var(--zp-card);font-size:14px;line-height:1.4}.pd-st button{margin-top:8px;border:1.5px solid #c9a24a;background:none;color:inherit;border-radius:12px;padding:8px 14px}@keyframes pdo{0%,40%{background:#6b7280}50%,100%{background:#c9a24a}}@keyframes pdk{0%,40%{left:2px}50%,100%{left:18px}}@keyframes pdw2{from{transform:scaleX(.2);transform-origin:left}to{transform:scaleX(1);transform-origin:left}}'; document.head.appendChild(s2); })();
    zStatsBind1(); /* Stats part 1: now in stats.js */

    /* ---------- chat ---------- */
    function chatCall(action, data) {
      return apiFetch('/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.assign({ action: action, token: getToken() }, data || {}))
      }).then(function (r) {
        return r.json().then(function (j) {
          if (r.status === 401) { clearToken(); showWelcome(); }
          if (!r.ok) { var er2 = new Error(j.error || 'Something went wrong'); er2.status = r.status; er2.premium = !!j.premium; er2.needEmail = !!j.needEmail; throw er2; }
          return j;
        });
      });
    }

    /*E2E-START*/
    /* End-to-end encryption: ECDH P-256 key agreement + HKDF + AES-GCM. The private key never leaves this device. */
    var E2E = (function () {
      var subtle = window.crypto && window.crypto.subtle, enc = new TextEncoder(), dec = new TextDecoder();
      var PREFIX = 'e2e1:', mine = null, initP = null, myPhone = '', theirs = {}, secrets = {}, plain = {};
      var HIDDEN = '\ud83d\udd12 This message can\u2019t be read on this device';
      function b64(buf) { var a = new Uint8Array(buf), s = ''; for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }
      function unb64(t) { var b = atob(t), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
      function fail(msg) { var e = new Error(msg); e.e2e = true; return e; }
      function idb() {
        return new Promise(function (res, rej) {
          var r = indexedDB.open('zucket_keys', 1);
          r.onupgradeneeded = function () { r.result.createObjectStore('k'); };
          r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
        });
      }
      var store = {
        get: function (k) { return idb().then(function (d) { return new Promise(function (res, rej) { var q = d.transaction('k').objectStore('k').get(k); q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); }; }); }); },
        put: function (k, v) { return idb().then(function (d) { return new Promise(function (res, rej) { var t = d.transaction('k', 'readwrite'); t.objectStore('k').put(v, k); t.oncomplete = function () { res(); }; t.onerror = function () { rej(t.error); }; }); }); }
      };
      function init(phone) {
        if (!subtle) return Promise.reject(fail('Encryption is not available on this device.'));
        myPhone = phone; shared = {};
        initP = store.get('pair_' + phone).then(function (pair) {
          if (pair) return pair;
          return subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']).then(function (kp) { return store.put('pair_' + phone, kp).then(function () { return kp; }); });
        }).then(function (pair) {
          return subtle.exportKey('raw', pair.publicKey).then(function (raw) {
            mine = { pair: pair, pub: b64(raw) };
            try { if (localStorage.getItem('zaply_linked_dev') && localStorage.getItem('zaply_linked_dev') === getToken()) return null; } catch (e) {} /* a linked browser must not replace the phone\u2019s key */
            return chatCall('setkey', { key: mine.pub });
          });
        }).then(function () { return true; }, function (e) { initP = null; mine = null; throw e; });
        return initP;
      }
      function ensure() { return mine ? Promise.resolve() : (initP || (myPhone ? init(myPhone) : Promise.reject(fail('Not signed in.')))); }
      /* Android app only: hands each chat's message key to the app so a notification can show the real text.
         The server still only ever sees scrambled text. */
      var shared = {};
      function shareKey(phone, tkB64) {
        var N = window.ZanplyNative;
        if (!N || !N.setChatKey || !tkB64 || !mine || shared[phone] === tkB64) return;
        shared[phone] = tkB64;
        subtle.importKey('raw', unb64(tkB64), { name: 'ECDH', namedCurve: 'P-256' }, false, [])
          .then(function (pub) { return subtle.deriveBits({ name: 'ECDH', public: pub }, mine.pair.privateKey, 256); })
          .then(function (bits) { return subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']); })
          .then(function (hk) { return subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('zucket-e2e-v1'), info: enc.encode('chat') }, hk, { name: 'AES-GCM', length: 256 }, true, ['decrypt']); })
          .then(function (k) { return subtle.exportKey('raw', k); })
          .then(function (raw) { N.setChatKey(phone, b64(raw), myPhone); })
          .catch(function () { delete shared[phone]; });
      }
      function theirKey(phone, fresh) {
        var c = theirs[phone];
        if (c && !fresh && Date.now() - c.at < 300000) { shareKey(phone, c.key); return Promise.resolve(c.key); }
        return chatCall('getkey', { phone: phone }).then(function (r) { theirs[phone] = { key: r.key || null, at: Date.now() }; shareKey(phone, theirs[phone].key); return theirs[phone].key; });
      }
      function derive(theirB64) {
        if (secrets[theirB64]) return Promise.resolve(secrets[theirB64]);
        return subtle.importKey('raw', unb64(theirB64), { name: 'ECDH', namedCurve: 'P-256' }, false, [])
          .then(function (pub) { return subtle.deriveBits({ name: 'ECDH', public: pub }, mine.pair.privateKey, 256); })
          .then(function (bits) { return subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']); })
          .then(function (h) { return subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('zucket-e2e-v1'), info: enc.encode('chat') }, h, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); })
          .then(function (k) { secrets[theirB64] = k; return k; });
      }
      function aad(phone) { return enc.encode([myPhone, phone].sort().join('|')); }
      function encrypt(phone, text) {
        return ensure().then(function () { return theirKey(phone, false); }).then(function (tk) {
          if (!tk) throw fail('This person needs to open the latest Zanply before you can message them.');
          return derive(tk);
        }).then(function (key) {
          var iv = crypto.getRandomValues(new Uint8Array(12));
          return subtle.encrypt({ name: 'AES-GCM', iv: iv, additionalData: aad(phone) }, key, enc.encode(text)).then(function (ct) {
            var all = new Uint8Array(12 + ct.byteLength); all.set(iv, 0); all.set(new Uint8Array(ct), 12);
            var wire = PREFIX + b64(all);
            if (wire.length > 6000000) throw fail('That message is too large to send.');
            return wire;
          });
        });
      }
      /* resolves to text, or null when the other person has no key; rejects on network trouble or a failed decrypt */
      function attempt(phone, body, fresh) {
        return theirKey(phone, fresh).then(function (tk) {
          if (!tk) return null;
          return derive(tk).then(function (key) {
            var all = unb64(body.slice(PREFIX.length));
            return subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12), additionalData: aad(phone) }, key, all.slice(12));
          }).then(function (pt) { return dec.decode(pt); });
        });
      }
      /* Resolves to the readable text. Network problems reject (the caller retries later); a message that can never be read gives a notice. */
      function decrypt(phone, body) {
        if (typeof body !== 'string' || body.indexOf(PREFIX) !== 0) return Promise.resolve(body);
        if (plain[body] != null) return Promise.resolve(plain[body]);
        return ensure().then(function () {
          return attempt(phone, body, false).catch(function (e) { if (e && e.status !== undefined) throw e; return attempt(phone, body, true); });
        }).then(function (t) { if (t == null) return HIDDEN; plain[body] = t; return t; }, function (e) {
          if (e && (e.status !== undefined || e.e2e || e.name === 'TypeError')) throw e;
          return HIDDEN;
        });
      }
      /* 60-digit security code both people see; it changes if either key changes. */
      function fingerprint(phone) {
        return ensure().then(function () { return theirKey(phone, true); }).then(function (tk) {
          if (!tk) return null;
          var parts = [mine.pub, tk].sort(), a = unb64(parts[0]), b = unb64(parts[1]), all = new Uint8Array(a.length + b.length);
          all.set(a, 0); all.set(b, a.length);
          return subtle.digest('SHA-256', all).then(function (h) {
            var d = new Uint8Array(h), out = [];
            for (var i = 0; i < 12; i++) out.push(('0000' + ((d[2 * i] * 256 + d[2 * i + 1]) % 100000)).slice(-5));
            return out;
          });
        });
      }
      function encryptBytes(phone, u8) {
        return ensure().then(function () { return theirKey(phone, false); }).then(function (tk) {
          if (!tk) throw fail('This person needs to open the latest Zanply before you can message them.');
          return derive(tk);
        }).then(function (key) {
          var iv = crypto.getRandomValues(new Uint8Array(12));
          return subtle.encrypt({ name: 'AES-GCM', iv: iv, additionalData: aad(phone) }, key, u8).then(function (ct) {
            var all = new Uint8Array(12 + ct.byteLength); all.set(iv, 0); all.set(new Uint8Array(ct), 12); return all;
          });
        });
      }
      function decryptBytes(phone, u8) {
        function once(fresh) {
          return theirKey(phone, fresh).then(function (tk) { if (!tk) throw fail('Cannot open this file.'); return derive(tk); }).then(function (key) {
            return subtle.decrypt({ name: 'AES-GCM', iv: u8.slice(0, 12), additionalData: aad(phone) }, key, u8.slice(12));
          }).then(function (pt) { return new Uint8Array(pt); });
        }
        return ensure().then(function () { return once(false).catch(function (e) { if (e && e.status !== undefined) throw e; return once(true); }); });
      }
      return { init: init, encrypt: encrypt, decrypt: decrypt, encryptBytes: encryptBytes, decryptBytes: decryptBytes, fingerprint: fingerprint, _store: function (x) { store = x; }, PREFIX: PREFIX, HIDDEN: HIDDEN };
    })();
    /*E2E-END*/
    function mk(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
    function hhmm(t) { try { return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
    var openWith = null, lastId = 0, myPhone = '', curBlocked = false;

    /* Home part 1: now in home.js */

    /* settings, account and switching accounts */
    var ZI = {
      device: 'M4 6h18V4H4c-1.1 0-2 .9-2 2v11H0v3h14v-3H4V6zm19 2h-6c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h6c.55 0 1-.45 1-1V9c0-.55-.45-1-1-1zm-1 9h-4v-7h4v7z',
      account: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
      lock: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM9 8V6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9z',
      chat: 'M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z',
      palette: 'M12 3a9 9 0 000 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4c2.8 0 5-2.2 5-5 0-4.4-4-7.4-10.4-7.4z',
      bell: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z',
      globe: 'M12 2a10 10 0 100 20 10 10 0 000-20zm-1 17.9A8 8 0 014 12c0-.6.1-1.2.2-1.8L9 15v1c0 1.1.9 2 2 2v1.9zm6.9-2.5A2 2 0 0016 16h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.4a8 8 0 012.9 12.8z',
      access: 'M12 2a2 2 0 110 4 2 2 0 010-4zm9 7h-6v13h-2v-6h-2v6H9V9H3V7h18v2z',
      invite: 'M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
      storage: 'M2 20h20v-4H2v4zm2-3h2v2H4v-2zM2 4v4h20V4H2zm4 3H4V5h2v2zm-4 7h20v-4H2v4zm2-3h2v2H4v-2z',
      shield: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z',
      out: 'M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5-5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z'
    };
    /* Setting part 1: now in setting.js */
    var ZSTACK = [], curTab = 'chats';
    /* Setting part 2: now in setting.js */
    zAccountsBind1(); /* Accounts part 1: now in accounts.js */

    /* account details + profile picture (Cloudinary) + two-step verification */
    function myProf() { return chatCall('profile_get', {}).then(function (r) { return r.profile || {}; }); }
    function squarePic(file, side) {
      return loadBitmap(file).then(function (bm) {
        var m = Math.min(bm.width, bm.height), c = document.createElement('canvas'); c.width = c.height = side;
        c.getContext('2d').drawImage(bm, (bm.width - m) / 2, (bm.height - m) / 2, m, m, 0, 0, side, side);
        return new Promise(function (res, rej) { c.toBlob(function (b) { b ? res(b) : rej(new Error('encode')); }, 'image/jpeg', 0.85); });
      });
    }
    function uploadAvatar(file) {
      return squarePic(file, 512).then(function (blob) {
        return chatCall('avatar_sign', {}).then(function (sg) {
          var fd = new FormData(); fd.append('file', blob); fd.append('api_key', sg.api_key); fd.append('timestamp', sg.timestamp); fd.append('signature', sg.signature); fd.append('public_id', sg.public_id);
          return fetch('https://api.cloudinary.com/v1_1/' + sg.cloud_name + '/image/upload', { method: 'POST', body: fd }).then(function (r) { return r.json(); });
        });
      }).then(function (j) { if (!j.secure_url) throw new Error('Upload failed. Try again.'); return chatCall('profile_photo_set', { url: j.secure_url }); });
    }
    /* Setting part 3: now in setting.js */
    function setResume(o) { try { localStorage.setItem('zaply_resume', JSON.stringify(o)); } catch (e) {} }
    function clearResume() { try { localStorage.removeItem('zaply_resume'); } catch (e) {} }
    function fullBody(P, k, v) {
      var o = { username: P.username || '', email: P.email || '', address: P.address || '', bio: P.bio || '', birthday: P.birthday || '', pet: P.pet || '', links: P.links || '' }; if (P.social && typeof P.social === 'object') o.social = P.social; if (k) o[k] = v; return o;
    }
    ZI.phone = 'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z';
    ZI.at = 'M12 2a10 10 0 100 20h5v-2h-5a8 8 0 118-8v1.43c0 .79-.71 1.57-1.5 1.57s-1.5-.78-1.5-1.57V12a5 5 0 10-1.46 3.54A3.5 3.5 0 0021.5 13.4V12A10 10 0 0012 2zm0 13a3 3 0 110-6 3 3 0 010 6z';
    ZI.mail = 'M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z';
    ZI.pin = 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z';
    ZI.info = 'M12 2a10 10 0 100 20 10 10 0 000-20zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z';
    ZI.cake = 'M12 6c1.11 0 2-.9 2-2 0-.38-.1-.73-.29-1.03L12 0l-1.71 2.97c-.19.3-.29.65-.29 1.03 0 1.1.9 2 2 2zm4.6 9.99l-1.07-1.07-1.08 1.07c-1.3 1.3-3.58 1.31-4.89 0l-1.07-1.07-1.09 1.07C6.75 16.64 5.88 17 4.96 17c-.73 0-1.4-.23-1.96-.61V21c0 .55.45 1 1 1h16c.55 0 1-.45 1-1v-4.61c-.56.38-1.23.61-1.96.61-.92 0-1.79-.36-2.44-1.01zM18 9h-5V7h-2v2H6c-1.66 0-3 1.34-3 3v1.54c0 1.08.88 1.96 1.96 1.96.52 0 1.02-.2 1.38-.57l2.14-2.13 2.13 2.13c.75.75 2.03.75 2.79 0l2.13-2.13 2.14 2.13c.37.37.86.57 1.38.57 1.08 0 1.96-.88 1.96-1.96V12C21 10.34 19.66 9 18 9z';
    ZI.paw = 'M4.5 11a2 2 0 100-4 2 2 0 000 4zm15 0a2 2 0 100-4 2 2 0 000 4zM9 8a2 2 0 100-4 2 2 0 000 4zm6 0a2 2 0 100-4 2 2 0 000 4zm-3 2c-2.8 0-6 3.4-6 6.2 0 1.6 1.2 2.8 2.7 2.8 1.3 0 2-.6 3.3-.6s2 .6 3.3.6c1.5 0 2.7-1.2 2.7-2.8C18 13.4 14.8 10 12 10z';
    ZI.cam = 'M12 9a3.2 3.2 0 100 6.4A3.2 3.2 0 0012 9zM9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z';
    ZI.person = 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z';
    ZI.link = 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z';
    ZI.brief = 'M20 7h-4V5l-2-2h-4L8 5v2H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zM10 5h4v2h-4V5z';
    ZI.next = 'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z';
    var DICON = { name: 'person', username: 'at', email: 'mail', bio: 'info', birthday: 'cake', pet: 'paw', links: 'link' };
    function fmtBday(v) { if (!v) return ''; var d = new Date(v + 'T00:00:00'); return isNaN(d) ? v : d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); }
    function cachedMyProf() { try { return JSON.parse(localStorage.getItem('zaply_myprof') || 'null') || {}; } catch (e) { return {}; } }
    function cacheMyProf(P) { try { localStorage.setItem('zaply_myprof', JSON.stringify(P)); } catch (e) {} }
    function offlineToast() { toast('You are offline. Connect to the internet to make changes.'); }
    function dayKey(k) { var d = new Date().toISOString().slice(0, 10); try { var o = JSON.parse(localStorage.getItem(k) || '{}'); return o.d === d ? o.n : 0; } catch (e) { return 0; } }
    function dayBump(k) { var d = new Date().toISOString().slice(0, 10), n = dayKey(k) + 1; try { localStorage.setItem(k, JSON.stringify({ d: d, n: n })); } catch (e) {} return n; }
    function countdown(btn, label, secs, key, limit) {
      var left = secs; btn.disabled = true;
      var t = setInterval(function () {
        if (!document.body.contains(btn)) return clearInterval(t); left--;
        if (left <= 0) { clearInterval(t); if (dayKey(key) >= limit) { btn.textContent = label + ' (limit reached today)'; return; } btn.disabled = false; btn.textContent = label; return; }
        btn.textContent = label + ' (' + Math.floor(left / 60) + ':' + ('0' + (left % 60)).slice(-2) + ')';
      }, 1000); btn.textContent = label + ' (3:00)';
    }
    function otpBoxes(n) {
      var box = mk('div'), ins = []; box.style.cssText = 'display:flex;gap:8px;justify-content:center;margin:14px 0';
      for (var i = 0; i < n; i++) (function (i) {
        var x = document.createElement('input'); x.type = 'text'; x.inputMode = 'numeric'; x.maxLength = 1; x.autocomplete = i ? 'off' : 'one-time-code';
        x.style.cssText = 'width:44px;height:52px;text-align:center;font-size:22px;border-radius:12px;border:1px solid var(--muted);background:transparent;color:inherit';
        x.addEventListener('input', function () { x.value = x.value.replace(/\D/g, '').slice(-1); if (x.value && ins[i + 1]) ins[i + 1].focus(); });
        x.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !x.value && ins[i - 1]) ins[i - 1].focus(); });
        x.addEventListener('paste', function (e) { var t = ((e.clipboardData || window.clipboardData).getData('text') || '').replace(/\D/g, '').slice(0, n); if (!t) return; e.preventDefault(); for (var k = 0; k < n; k++) ins[k].value = t[k] || ''; ins[Math.min(t.length, n - 1)].focus(); });
        ins.push(x); box.appendChild(x);
      })(i);
      Object.defineProperty(box, 'value', { get: function () { return ins.map(function (x) { return x.value; }).join(''); } });
      box.focus = function () { ins[0].focus(); };
      return box;
    }
    /* Account part 1: now in account.js */
    function resumeUi() {
      var r = null; try { r = JSON.parse(localStorage.getItem('zaply_resume') || 'null'); } catch (e) {}
      if (!r || !r.m || document.querySelector('.zpg')) return;
      openDetails(); myProf().then(function (p) { emailPage(p, null, r.m); }).catch(function () {});
    }
    /* Account part 2: now in account.js */

    /* ---------- QR code drawn inside the app (no internet, no outside site) ---------- */
    var zQR = (function () {
      var ECC_PER = { L: [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18], M: [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26] };
      var NBLK = { L: [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4], M: [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5] };
      var FMT = { L: 1, M: 0 };
      function rawModules(v) { var r = (16 * v + 128) * v + 64; if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; }
      function dataCw(v, e) { return Math.floor(rawModules(v) / 8) - ECC_PER[e][v] * NBLK[e][v]; }
      function mul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
      function rsDiv(deg) { var r = []; for (var i = 0; i < deg - 1; i++) r.push(0); r.push(1); var root = 1; for (var i2 = 0; i2 < deg; i2++) { for (var j = 0; j < r.length; j++) { r[j] = mul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
      function rsRem(data, div) { var r = div.map(function () { return 0; }); data.forEach(function (b) { var f = b ^ r.shift(); r.push(0); div.forEach(function (c, i) { r[i] ^= mul(c, f); }); }); return r; }
      function make(text, ecl) {
        ecl = ecl || 'M';
        var bytes = []; var u = unescape(encodeURIComponent(String(text))); for (var i = 0; i < u.length; i++) bytes.push(u.charCodeAt(i));
        var ver = 0; for (var v = 1; v <= 10; v++) { var cc = v < 10 ? 8 : 16; if (4 + cc + bytes.length * 8 <= dataCw(v, ecl) * 8) { ver = v; break; } }
        if (!ver) throw new Error('Text too long for the QR code');
        var bits = []; function put(val, len) { for (var k = len - 1; k >= 0; k--) bits.push((val >>> k) & 1); }
        put(4, 4); put(bytes.length, ver < 10 ? 8 : 16); bytes.forEach(function (b) { put(b, 8); });
        var cap = dataCw(ver, ecl) * 8; put(0, Math.min(4, cap - bits.length)); while (bits.length % 8) bits.push(0);
        for (var pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
        var data = []; for (var d = 0; d < bits.length; d += 8) { var bt = 0; for (var q = 0; q < 8; q++) bt = (bt << 1) | bits[d + q]; data.push(bt); }
        var nb = NBLK[ecl][ver], eccLen = ECC_PER[ecl][ver], raw = Math.floor(rawModules(ver) / 8), nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), blocks = [], div = rsDiv(eccLen);
        for (var bi = 0, kk = 0; bi < nb; bi++) { var dat = data.slice(kk, kk + shortLen - eccLen + (bi < nShort ? 0 : 1)); kk += dat.length; var ecc = rsRem(dat, div); if (bi < nShort) dat.push(0); blocks.push(dat.concat(ecc)); }
        var all = []; for (var ci = 0; ci < blocks[0].length; ci++) blocks.forEach(function (blk, j) { if (ci !== shortLen - eccLen || j >= nShort) all.push(blk[ci]); });
        var size = ver * 4 + 17, mod = [], fn = [];
        for (var y = 0; y < size; y++) { mod.push([]); fn.push([]); for (var x = 0; x < size; x++) { mod[y].push(false); fn[y].push(false); } }
        function set(x, y, val) { mod[y][x] = !!val; fn[y][x] = true; }
        for (var t = 0; t < size; t++) { set(6, t, t % 2 === 0); set(t, 6, t % 2 === 0); }
        function finder(cx, cy) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var dist = Math.max(Math.abs(dx), Math.abs(dy)), xx = cx + dx, yy = cy + dy; if (xx >= 0 && xx < size && yy >= 0 && yy < size) set(xx, yy, dist !== 2 && dist !== 4); } }
        finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
        var pos = []; if (ver > 1) { var na = Math.floor(ver / 7) + 2, step = Math.ceil((ver * 4 + 4) / (na * 2 - 2)) * 2; pos = [6]; for (var pp = size - 7; pos.length < na; pp -= step) pos.splice(1, 0, pp); }
        pos.forEach(function (ax, i) { pos.forEach(function (ay, j) { if ((i === 0 && j === 0) || (i === 0 && j === pos.length - 1) || (i === pos.length - 1 && j === 0)) return; for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }); });
        function fmtBits(mask) {
          var dd = FMT[ecl] << 3 | mask, rem = dd; for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
          var fb = (dd << 10 | rem) ^ 0x5412; function bt(i) { return ((fb >>> i) & 1) !== 0; }
          for (var a = 0; a <= 5; a++) set(8, a, bt(a)); set(8, 7, bt(6)); set(8, 8, bt(7)); set(7, 8, bt(8)); for (var b2 = 9; b2 < 15; b2++) set(14 - b2, 8, bt(b2));
          for (var c = 0; c < 8; c++) set(size - 1 - c, 8, bt(c)); for (var e = 8; e < 15; e++) set(8, size - 15 + e, bt(e)); set(8, size - 8, true);
        }
        fmtBits(0);
        if (ver >= 7) { var vr = ver; for (var vi = 0; vi < 12; vi++) vr = (vr << 1) ^ ((vr >>> 11) * 0x1F25); var vb = ver << 12 | vr; for (var vj = 0; vj < 18; vj++) { var bv = ((vb >>> vj) & 1) !== 0, va = size - 11 + vj % 3, vc = Math.floor(vj / 3); set(va, vc, bv); set(vc, va, bv); } }
        var ix = 0; for (var right = size - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (var vert = 0; vert < size; vert++) for (var j2 = 0; j2 < 2; j2++) { var px = right - j2, up = ((right + 1) & 2) === 0, py = up ? size - 1 - vert : vert; if (!fn[py][px] && ix < all.length * 8) { mod[py][px] = ((all[ix >>> 3] >>> (7 - (ix & 7))) & 1) !== 0; ix++; } } }
        function applyMask(m) { for (var y2 = 0; y2 < size; y2++) for (var x2 = 0; x2 < size; x2++) { var inv; switch (m) { case 0: inv = (x2 + y2) % 2 === 0; break; case 1: inv = y2 % 2 === 0; break; case 2: inv = x2 % 3 === 0; break; case 3: inv = (x2 + y2) % 3 === 0; break; case 4: inv = (Math.floor(x2 / 3) + Math.floor(y2 / 2)) % 2 === 0; break; case 5: inv = x2 * y2 % 2 + x2 * y2 % 3 === 0; break; case 6: inv = (x2 * y2 % 2 + x2 * y2 % 3) % 2 === 0; break; default: inv = ((x2 + y2) % 2 + x2 * y2 % 3) % 2 === 0; } if (!fn[y2][x2] && inv) mod[y2][x2] = !mod[y2][x2]; } }
        function penalty() {
          var p = 0, dark = 0, i, j, run, k;
          for (i = 0; i < size; i++) { run = 1; for (j = 1; j < size; j++) { if (mod[i][j] === mod[i][j - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
          for (j = 0; j < size; j++) { run = 1; for (i = 1; i < size; i++) { if (mod[i][j] === mod[i - 1][j]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
          for (i = 0; i < size - 1; i++) for (j = 0; j < size - 1; j++) { var c0 = mod[i][j]; if (c0 === mod[i][j + 1] && c0 === mod[i + 1][j] && c0 === mod[i + 1][j + 1]) p += 3; }
          var pa = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], pb = pa.slice().reverse();
          function hit(get) { for (var s0 = 0; s0 + 11 <= size; s0++) { var a = true, b = true; for (k = 0; k < 11; k++) { var vv = get(s0 + k) ? 1 : 0; if (vv !== pa[k]) a = false; if (vv !== pb[k]) b = false; if (!a && !b) break; } if (a || b) p += 40; } }
          for (i = 0; i < size; i++) { (function (r) { hit(function (c) { return mod[r][c]; }); hit(function (c) { return mod[c][r]; }); })(i); }
          for (i = 0; i < size; i++) for (j = 0; j < size; j++) if (mod[i][j]) dark++;
          p += (Math.ceil(Math.abs(dark * 20 - size * size * 10) / (size * size)) - 1) * 10; return p;
        }
        var best = 0, bestP = 1e9; for (var m = 0; m < 8; m++) { applyMask(m); fmtBits(m); var pn = penalty(); if (pn < bestP) { bestP = pn; best = m; } applyMask(m); }
        applyMask(best); fmtBits(best); return mod;
      }
      function svg(text, px) {
        var m = make(text, 'M'), n = m.length, q = 4, d = '';
        for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (m[y][x]) d += 'M' + (x + q) + ' ' + (y + q) + 'h1v1h-1z';
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + q * 2) + ' ' + (n + q * 2) + '" width="' + px + '" height="' + px + '" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
      }
      return { make: make, svg: svg };
    })();

    zAccountBind3(); /* Account part 3: now in account.js */

    zStorageBind1(); /* Storage part 1: now in storage.js */
    /* Account part 4: now in account.js */

    /* Setting part 4: now in setting.js */
    /* Privacy part 1: now in privacy.js */
    /* Setting part 5: now in setting.js */
    zPrivacyBind2(); /* Privacy part 2: now in privacy.js */
    /* Settings > Chats and Chat history: now in chats.js */
    zAppearanceBind1(); /* Appearance part 1: now in appearance.js */

    /* =====================================================================
       Zanply additions: settings screens, app theme, folders, archive,
       wallpapers, notifications, accessibility, storage, auto-delete...
       ===================================================================== */
    zSettingBind6(); /* Setting part 6: now in setting.js */

    zAppearanceBind2(); /* Appearance part 2: now in appearance.js */

    chatsBindSettings(); /* Chat settings, archive, chat folders: now in chats.js */
    zAppearanceBind3(); /* Appearance part 3: now in appearance.js */

    zNotificationsBind1(); /* Notifications part 1: now in notifications.js */

    /* Accessibility part 1: now in accessibility.js */

    zStorageBind2(); /* Storage part 2: now in storage.js */

    zPrivacyBind3(); /* Privacy part 3: now in privacy.js */

    /* Devices part 1: now in devices.js */

    /* Privacy part 4: now in privacy.js */

    /* Language part 1: now in language.js */

    /* Setting part 7: now in setting.js */
    zHelpBind1(); /* Help part 1: now in help.js */
    /* Terms part 1: now in terms.js */
    /* Help part 2: now in help.js */
    /* Invite part 1: now in invite.js */

    zPremiumBind1(); /* Premium part 1: now in premium.js */
    zSettingBind8(); /* Setting part 8: now in setting.js */ /* TERMS_URL: change to your website page for the Terms of Service */
    /* Help part 3: now in help.js */
    /* Feedback part 1: now in feedback.js */
    /* Terms part 2: now in terms.js */
    /* Appinfo part 1: now in appinfo.js */
    /* Business part 1: now in business.js */
    /* Setting part 9: now in setting.js */
    zAppearanceBind4(); /* Appearance part 4: now in appearance.js */

    zStorageBind3(); /* Storage part 3: now in storage.js */

    zPremiumBind2(); /* Premium part 2: now in premium.js */

    function zInit() {
      applyAppTheme(); applyAcc(); applyChatSet(); syncSWPrefs(); renderFolderTabs();
    }

    zSettingBind10(); /* Setting part 10: now in setting.js */
    try { ZRESTORE['Zanply Premium'] = function () { openPremium(); }; ZRESTORE['Chat Backup'] = function () { window.zpOpen.backup(); }; ZRESTORE['Premium Themes'] = function () { window.zpOpen.themes(); }; } catch (e) {}
    zSettingBind11(); /* Setting part 11: now in setting.js */
    $('menuLinked').addEventListener('click', function () { $('menuBox').classList.add('hidden'); openLinked(); });
    $('menuReadAll').addEventListener('click', function () {
      $('menuBox').classList.add('hidden');
      var n = 0; try { n = allChats.filter(isUnread).length; } catch (e) {}
      try { allChats.forEach(function (c) { markSeen(c.phone); }); renderChats(); } catch (e) {}
      chatCall('read_all', {}).then(function () { try { loadChats(); } catch (e) {} }, function () {});
      toast(n ? 'All chats marked as read' : 'No unread chats', true, 2500);
    });
    refreshSwitch();
    zHomeBind2(); /* Home part 2: now in home.js */

    var chatSig = null, loadErr = '', listLoaded = false, allChats = [], AVC = ['#21c063', '#3b82f6', '#ef4444', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6'];
    var ONL = {}, onlLoaded = false;
    /* ---------- group meta (picture, username, description) kept on this phone too ---------- */
    function firstCh(s) { var a = Array.from(String(s || '').trim()); return (a[0] || '#').toUpperCase(); }
    function paintBg(el, u) { el.style.backgroundImage = 'url("' + u + '")'; el.style.backgroundSize = 'cover'; el.style.backgroundPosition = 'center'; el.textContent = ''; }
    function avatar(c) {
      var n = c.name || c.phone || '#', a = mk('div', 'av', firstCh(n));
      a.style.background = AVC[(n.charCodeAt(0) + n.length) % AVC.length]; usePhoto(a, c.phone); if (c.group) { var gp0 = groupPhoto(c); if (gp0) paintBg(a, gp0); } if (ONL && ONL[c.phone]) a.classList.add('onl'); return a;
    }
    /* profile pictures: shown wherever a person's avatar appears */
    var PH = {}, PHT = {}; try { PH = JSON.parse(localStorage.getItem('zaply_photos') || '{}'); } catch (e) {}
    function usePhoto(el, phone) {
      el.removeAttribute('data-ph'); el.style.backgroundImage = '';
      if (typeof phone === 'string' && /^g:\d+$/.test(phone)) { var gm0 = (gMeta()[phone] || {}).photo; if (gm0) paintBg(el, gm0); return; }
      if (!phone || !/^\+?\d{6,}$/.test(String(phone))) return;
      el.setAttribute('data-ph', phone); var u = PH[phone];
      if (u) { el.style.backgroundImage = 'url("' + u + '")'; el.style.backgroundSize = 'cover'; el.style.backgroundPosition = 'center'; el.textContent = ''; }
    }
    var phTimer = 0;
    function paintPhotos() {
      var els = document.querySelectorAll('[data-ph]'), need = [], now = Date.now();
      Array.prototype.forEach.call(els, function (e) { var p = e.getAttribute('data-ph'); if (need.indexOf(p) < 0 && (!PHT[p] || now - PHT[p] > 300000)) need.push(p); });
      if (!need.length || !getToken()) return;
      need.forEach(function (p) { PHT[p] = now; });
      chatCall('photos', { phones: need.slice(0, 80) }).then(function (r) {
        var ph = r.photos || {}; need.forEach(function (p) { if (ph[p]) PH[p] = ph[p]; else delete PH[p]; });
        try { localStorage.setItem('zaply_photos', JSON.stringify(PH)); } catch (e) {}
        Array.prototype.forEach.call(document.querySelectorAll('[data-ph]'), function (e) { usePhoto(e, e.getAttribute('data-ph')); });
      }).catch(function () { need.forEach(function (p) { delete PHT[p]; }); });
    }
    try { new MutationObserver(function () { clearTimeout(phTimer); phTimer = setTimeout(paintPhotos, 400); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    chatsBindList(); /* chat list, new chat, messages, ticks, online / last seen: now in chats.js */
    /* ---------- real-time (Ably): instant messages, ticks, online / last seen ----------
       The server sends a tiny "something changed" signal; the app then fetches the real data exactly as before.
       If real-time is not connected the old polling keeps working, just a little slower to react. */
    (function () {
      var s = document.createElement('style');
      s.textContent = '#threadView #thPhone.istyping{color:#25d366!important;font-weight:600}.tybub{align-self:flex-start;flex:none;width:max-content;margin:2px 0 6px 12px;padding:13px 14px;border-radius:4px 18px 18px 18px;background:#202c33;display:flex;gap:4px}html.islight .tybub{background:#fff;box-shadow:0 1px 1px rgba(0,0,0,.15)}.tybub.hidden{display:none}.tybub i{width:8px;height:8px;border-radius:50%;background:#8696a0;animation:tybounce 1.2s infinite ease-in-out}.tybub i:nth-child(2){animation-delay:.15s}.tybub i:nth-child(3){animation-delay:.3s}@keyframes tybounce{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-4px);opacity:1}}';
      document.head.appendChild(s);
    })();
    /* the "other person is typing" bubble, just under the last message */
    window.zpTypingBubble = function (on) {
      var b = document.getElementById('tyBub'), box = $('msgs');
      if (!b) { if (!on) return; b = mk('div', 'tybub hidden'); b.id = 'tyBub'; b.setAttribute('aria-label', 'Typing'); b.appendChild(mk('i')); b.appendChild(mk('i')); b.appendChild(mk('i')); box.insertAdjacentElement('afterend', b); }
      var atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
      b.classList.toggle('hidden', !on); if (atEnd) box.scrollTop = box.scrollHeight;
    };
    var RT = (function () {
      var rt = null, selfCh = null, watched = {}, want = {}, authBusy = false, authAgain = false, chatsT = 0, retryT = 0;
      function up() { return !!(rt && rt.connection && rt.connection.state === 'connected'); }
      function watchList() { return Object.keys(want).slice(-40); }
      /* inside a chat the list is hidden, so let the message load first */
      function refreshChats() { clearTimeout(chatsT); chatsT = setTimeout(function () { try { loadChats(); } catch (e) {} }, openWith ? 1500 : 120); }
      /* who is typing now, so the chat list can say so on their row */
      var typT = {};
      window.zpTypers = {};
      function listTyping(who, on) {
        clearTimeout(typT[who]);
        if (on) { window.zpTypers[who] = 1; typT[who] = setTimeout(function () { listTyping(who, false); }, 5000); }
        else delete window.zpTypers[who];
        try { renderChats(); } catch (e) {}
      }
      function showLive(who, lm) {
        E2E.decrypt(who, lm.body).then(function (t) {
          /* only if nothing is missing before it; otherwise the normal fetch brings everything in order */
          if (who !== openWith || t === E2E.HIDDEN || lastId < lm.prev) return;
          if (!addMsg({ id: lm.id, mine: false, body: t, at: lm.at })) return;
          $('msgs').scrollTop = $('msgs').scrollHeight; saveThread(who);
          try { localStorage.setItem('zaply_sid_' + who, String(lastId)); } catch (e) {}
          try { incomingFx(false, who); } catch (e) {}
        }).catch(function () {});
      }
      function onInbox(m) {
        var from = m && m.data && m.data.from;
        if (m && m.name === 'typing') {
          if (from) listTyping(from, true);
          if (from && from === openWith) { try { var tp = $('thPhone'); tp.textContent = 'typing....'; tp.classList.add('pon', 'istyping'); window.zpTypingBubble(true); window.__typWho = from; window.__typUntil = Date.now() + 5000; clearTimeout(window.__typT); window.__typT = setTimeout(function () { window.__typUntil = 0; try { presShow(from, presOpenNow(from)); } catch (e) {} }, 5000); } catch (e) {} }
          return;
        }
        if (from && window.zpTypers[from]) listTyping(from, false);
        if (from && from === window.__typWho && Date.now() < window.__typUntil) { window.__typUntil = 0; try { presShow(from, presOpenNow(from)); } catch (e) {} } /* their message arrived: typing is over */
        if (openWith && (from === openWith || !from)) {
          var lm = m && m.name === 'msg' && m.data && m.data.m;
          if (lm && from === openWith && typeof lm.body === 'string' && !isCallMsg(lm.body)) showLive(from, lm);
          fetchMsgs();
        }
        refreshChats();
      }
      function onPres(ph, act) {
        var on = act === 'enter' || act === 'present' || act === 'update';
        if (on) ONL[ph] = 1; else delete ONL[ph];
        onlLoaded = true;
        try { onlApply(); } catch (e) {}
        if (ph === openWith && !isGroupId(ph)) {
          if (on) presShow(ph, { online: true, last: null, hidden: false });
          else setTimeout(presFetch, 600);
        }
      }
      function attach(ph) {
        if (!rt || watched[ph]) return;
        var ch = rt.channels.get('p:' + ph, { modes: ['PRESENCE_SUBSCRIBE'] }); watched[ph] = ch;
        ch.presence.subscribe(function (pm) { onPres(ph, pm.action); });
        ch.presence.get(function (err, members) { if (!err) onPres(ph, members && members.length ? 'present' : 'absent'); });
      }
      /* the token only lists people I am allowed to watch, so ask for a fresh one whenever I want to watch someone new */
      function sync() {
        if (!rt || !up()) return;
        if (authBusy) { authAgain = true; return; }
        authBusy = true;
        rt.auth.authorize().then(function () {
          authBusy = false;
          watchList().forEach(attach);
          if (authAgain) { authAgain = false; sync(); }
        }, function () { authBusy = false; });
      }
      function enter() { try { if (selfCh && document.visibilityState === 'visible') selfCh.presence.enter({}); } catch (e) {} }
      function leave() { try { if (selfCh) selfCh.presence.leave(); } catch (e) {} }
      function watch(ph) {
        if (!ph || ph === myPhone || isGroupId(ph) || !/^\+\d{7,15}$/.test(ph)) return;
        if (want[ph]) { if (rt && up() && !watched[ph]) sync(); return; }
        want[ph] = 1; sync();
      }
      function watchChats(list) {
        var added = false;
        (list || []).filter(function (c) { return !c.group && /^\+\d{7,15}$/.test(c.phone); }).slice(0, 30).forEach(function (c) { if (!want[c.phone]) { want[c.phone] = 1; added = true; } });
        if (added) sync();
      }
      var authErr = '';
      function info() {
        var st = rt ? rt.connection.state : (window.Ably ? 'not started' : 'library not loaded' + (window.__ablyFail ? ' (blocked: ' + window.__ablyFail.trim() + ')' : ''));
        var er = rt && rt.connection.errorReason ? (rt.connection.errorReason.message || String(rt.connection.errorReason)) : '';
        return { lib: !!window.Ably, state: st, error: authErr || er };
      }
      function start(phone) {
        if (rt) return;
        if (!window.Ably) { clearTimeout(retryT); retryT = setTimeout(function () { start(phone); }, 2500); return; }
        try { watchChats(allChats); } catch (e) {}
        rt = new Ably.Realtime({
          authCallback: function (tp, cb) {
            chatCall('ably_auth', { watch: watchList() }).then(function (r) { authErr = ''; cb(null, r.token); }, function (e) { authErr = 'token request failed: ' + ((e && e.message) || e); cb(e, null); });
          }
        });
        rt.channels.get('u:' + phone).subscribe(onInbox);
        selfCh = rt.channels.get('p:' + phone);
        rt.connection.on('connected', function () {
          enter(); watchList().forEach(attach);
          /* catch up on anything that arrived while the connection was down */
          try { if (openWith) fetchMsgs(); loadChats(); } catch (e) {}
        });
      }
      document.addEventListener('visibilitychange', function () {
        if (!rt) return;
        if (document.visibilityState === 'visible') enter();
        else Promise.race([presPing(false), new Promise(function (r) { setTimeout(r, 400); })]).then(leave);
      });
      window.addEventListener('pagehide', leave);
      window.addEventListener('online', function () { if (rt) try { rt.connection.connect(); } catch (e) {} });
      return { start: start, up: up, info: info, watch: watch, watchChats: watchChats };
    })();
    chatsBindThread(); /* open / close chat, send, outbox: now in chats.js */
    function setAv(el, u) { var n = u.name || u.phone || '#'; el.textContent = firstCh(n); el.style.background = AVC[(n.charCodeAt(0) + n.length) % AVC.length]; usePhoto(el, u.phone); if (u.group) { var gp1 = groupPhoto(u); if (gp1) paintBg(el, gp1); } }
    function countryOf(ph) {
      var d = (ph || '').replace(/\D/g, ''), best = null;
      COUNTRIES.forEach(function (c) {
        if (d.indexOf(c.code) !== 0) return;
        if (!best || c.code.length > best.code.length || (c.code.length === best.code.length && PINNED.indexOf(c.iso) > -1 && PINNED.indexOf(best.iso) < 0)) best = c;
      });
      return best;
    }
    function toast(m, ok, ms) { var e = mk('div', 'toast' + (ok ? ' ok' : ''), m); document.body.appendChild(e); setTimeout(function () { e.remove(); }, ms || (ok ? 5000 : 2200)); }
    zBlockBind1(); /* Block part 1: now in block.js */

    /* ---------- groups ---------- */
    var grPre = '';
    var grBusy = false;
    $('grCreate').addEventListener('click', function () {
      if (grBusy) return;
      var name = $('grName').value.trim(), members = Array.prototype.map.call($('grList').querySelectorAll('input:checked'), function (i) { return i.value; });
      if (!name) { $('grMsg').textContent = 'Give the group a name.'; return; }
      if (!members.length) { $('grMsg').textContent = 'Pick at least one person.'; return; }
      grBusy = true; $('grMsg').textContent = '';
      chatCall('group_create', { name: name, members: members }).then(function (r) {
        var fromThread = !!openWith, g = r.group; try { gMetaSet(g.phone, { owner: myPhone }); } catch (e) {}
        closeOv(); setTimeout(closeOv, 80);
        setTimeout(function () { loadChats(); openThread(g); }, 240);
      }).catch(function (e) { $('grMsg').textContent = e.message || 'Could not create the group.'; }).then(function () { grBusy = false; });
    });
    zContactsBind1(); /* Contacts part 1: now in contacts.js */
    var keepUnread = null;
    zContactsBind2(); /* Contacts part 2: now in contacts.js */
    zCallBind1(); /* Call part 1: now in call.js */

    zMediaBind1(); /* Media part 1: now in media.js */
    zComposerBind1(); /* Composer part 1: now in composer.js */


    zEditorBind1(); /* Editor part 1: now in editor.js */

    zViewerBind1(); /* Viewer part 1: now in viewer.js */
    zMediaBind2(); /* Media part 2: now in media.js */
    /* channel posts (viewer, photo albums, documents, captions) now live in channel.js */

    zVoiceBind1(); /* Voice part 1: now in voice.js */

    /* Location part 1: now in location.js */

    zGamesBind1(); /* Games part 1: now in games.js */

    zZanaiBind1(); /* Zanai part 1: now in zanai.js */

    zComposerBind2(); /* Composer part 2: now in composer.js */
    function closeCreate() { $('createView').classList.add('hidden'); }
    $('btnPlusList').addEventListener('click', function () { pushOv(closeCreate); $('createView').classList.remove('hidden'); });
    $('crBack').addEventListener('click', closeOv);
    $('createView').addEventListener('click', function (e) {
      var r = e.target.closest('.row'); if (!r) return; var a = r.getAttribute('data-a');
      if (a === 'new') { closeOv(); setTimeout(function () { $('btnNew').click(); }, 60); } else if (a === 'group') openGroupCreate(); else if (a === 'channel') openNewChannel(); else toast('Communities are coming soon');
    });
    zHomeBind3(); /* Home part 3: now in home.js */

    zContactsBind3(); /* Contacts part 3: now in contacts.js */
    function flag(iso) { return String.fromCodePoint.apply(null, iso.toUpperCase().split('').map(function (ch) { return 127397 + ch.charCodeAt(0); })); }
    function openPage(id) { pushOv(function () { $(id).classList.add('hidden'); }); $(id).classList.remove('hidden'); }
    Array.prototype.forEach.call(document.querySelectorAll('.pgback'), function (b) { b.addEventListener('click', closeOv); });
    $('netRetry').addEventListener('click', function () {
      fetch(location.origin + '/', { mode: 'no-cors', cache: 'no-store' }).then(function () { $('netBanner').classList.add('hidden'); toast('Back online. Tap Next to continue.'); }).catch(function () { toast('Still no internet connection'); });
    });
    zContactsBind4(); /* Contacts part 4: now in contacts.js */

    zChatlockBind1(); /* Chatlock part 1: now in chatlock.js */
    /* kept messages: press and hold a message */
    function closeMsgBar() { var b = document.getElementById('zmbar'); if (b) b.remove(); var x = document.querySelector('#msgs .zmsel'); if (x) x.classList.remove('zmsel'); }
    function msgBar(el) {
      closeMsgBar(); var id = +el.getAttribute('data-id'), ph = openWith, m = thCache.filter(function (x) { return x && x.id === id; })[0]; if (!m || !ph) return;
      var map = keptMap(ph), on = !!map[id], txt = (typeof m.body === 'string' && m.body.indexOf('__') !== 0) ? m.body : '';
      var bar = mk('div', ''); bar.id = 'zmbar';
      function add(label, ic, fn) { var b = mk('button', ''); b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="' + ic + '"/></svg><span>' + label + '</span>'; b.addEventListener('click', function (e) { e.stopPropagation(); closeMsgBar(); fn(); }); bar.appendChild(b); }
      if (txt && !acpOn(ph)) add('Copy', 'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z', function () { try { navigator.clipboard.writeText(txt).then(function () { toast('Copied', true); }, function () { toast('Could not copy'); }); } catch (e) { toast('Could not copy'); } });
      add(on ? 'Unkeep' : 'Keep', 'M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z', function () { map = keptMap(ph); if (on) delete map[id]; else map[id] = { body: m.body, at: m.at, mine: !!m.mine }; lsSet('zaply_kept_' + ph, map); el.classList.toggle('kept', !on); toast(on ? 'Removed from kept messages' : 'Message kept. It won\u2019t disappear.', true); });
      if (txt && !acpOn(ph) && navigator.share) add('Share', 'M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z', function () { navigator.share({ text: txt }).catch(function () {}); });
      el.classList.add('zmsel'); document.body.appendChild(bar);
      var r = el.getBoundingClientRect(), w = bar.offsetWidth, top = r.top - bar.offsetHeight - 8; if (top < 70) top = Math.min(r.bottom + 8, window.innerHeight - bar.offsetHeight - 10);
      bar.style.top = top + 'px'; bar.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
      setTimeout(function () { document.addEventListener('touchstart', closeMsgBar, { once: true, passive: true }); document.addEventListener('mousedown', closeMsgBar, { once: true }); $('msgs').addEventListener('scroll', closeMsgBar, { once: true }); }, 350);
    }
    function keepSheet(el) {
      var id = +el.getAttribute('data-id'), ph = openWith, m = thCache.filter(function (x) { return x && x.id === id; })[0]; if (!m || !ph) return;
      var map = keptMap(ph), on = !!map[id];
      zsheet('Message', [[on ? 'Remove from kept messages' : 'Keep message', function () {
        map = keptMap(ph); if (on) delete map[id]; else map[id] = { body: m.body, at: m.at, mine: !!m.mine };
        lsSet('zaply_kept_' + ph, map); el.classList.toggle('kept', !on); toast(on ? 'Removed from kept messages' : 'Message kept. It won\u2019t disappear.', true);
      }]]);
    }
    (function () {
      /* Patch 5: press and hold (touch) or right-click (mouse) opens the message menu. Scrolling never opens it. */
      var tm = 0, sx = 0, sy = 0, armed = null, box = $('msgs'), lastScroll = 0, touching = false, touchUntil = 0, moved = false, lastOpen = 0;
      function bub(e) { return e.target.closest && e.target.closest('.bub[data-id]'); }
      function field(e) { return !!(e.target.closest && e.target.closest('input,textarea,select,[contenteditable="true"]')); }
      function cancel() { clearTimeout(tm); armed = null; }
      function buzz() { if (navigator.vibrate) { try { navigator.vibrate(15); } catch (x) {} } }
      function selOf(b) { try { var q = window.getSelection(); if (q && !q.isCollapsed && b.contains(q.anchorNode) && b.contains(q.focusNode)) return String(q).trim(); } catch (x) {} return ''; }
      function open(b, ev) {
        cancel(); lastOpen = Date.now();
        if (ev.touch) { try { var q = window.getSelection(); if (q && q.removeAllRanges) q.removeAllRanges(); } catch (x) {} }
        msgBar(b, ev);
      }
      box.addEventListener('touchstart', function (e) {
        cancel(); moved = false; touching = true;
        var t = e.touches[0]; sx = t.clientX; sy = t.clientY;
        var b = bub(e); if (!b || field(e) || e.touches.length > 1) return;
        if (Date.now() - lastScroll < 150) return; /* the finger landed while the list was still scrolling */
        tm = setTimeout(function () { armed = b; buzz(); }, 550);
      }, { passive: true });
      box.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10 || e.touches.length > 1) { moved = true; cancel(); } }, { passive: true });
      box.addEventListener('scroll', function () { lastScroll = Date.now(); cancel(); }, { passive: true });
      box.addEventListener('touchend', function (e) {
        touching = false; touchUntil = Date.now() + 700; clearTimeout(tm);
        if (armed) { e.preventDefault(); var b = armed; armed = null; open(b, { touch: true }); }
        else if (Date.now() - lastOpen < 800) e.preventDefault(); /* no tap after the menu opened */
      });
      box.addEventListener('touchcancel', function () { touching = false; touchUntil = Date.now() + 700; cancel(); });
      box.addEventListener('contextmenu', function (e) {
        var b = bub(e); if (!b || field(e)) return;
        var now = Date.now(), touch = e.pointerType === 'touch' || (!e.pointerType && (touching || now < touchUntil));
        e.preventDefault();
        if (touch) { if (moved || now - lastScroll < 250 || now - lastOpen < 700) return; buzz(); open(b, { touch: true }); return; }
        open(b, { mouse: true, x: e.clientX, y: e.clientY, sel: selOf(b) });
      });
      box.addEventListener('copy', function (e) { if (openWith && acpOn(openWith)) e.preventDefault(); });
    })();
    zContactsBind5(); /* Contacts part 5: now in contacts.js */

    zChatselectBind1(); /* Chatselect part 1: now in chatselect.js */
    zHomeBind4(); /* Home part 4: now in home.js */
    zNotificationbellBind1(); /* Notificationbell part 1: now in notificationbell.js */
    zHomeBind5(); /* Home part 5: now in home.js */
    zZanaiBind2(); /* Zanai part 2: now in zanai.js */
    zExploreBind1(); /* Explore part 1: now in explore.js */
    try { updateCounts(); renderStories(); } catch (e) {}

    zChatselectBind2(); /* Chatselect part 2: now in chatselect.js */
    /* cleared chats: hide messages older than the clear time */
    var _am2 = addMsg; addMsg = function (m) { try { if (openUser && m) { var t = (lsGet('zaply_cleared', {}) || {})[openUser.phone]; var at = new Date(m.at || m.created_at || 0).getTime(); if (t && at && at <= t) return null; } } catch (e) {} return _am2(m); };
    zWalletBind1(); /* Wallet part 1: now in wallet.js */
    try { renderChats(); } catch (e) {}

    /* ================= chat screen look: date pills + call card ================= */
    function dayLabel(d) {
      var n = new Date(), y = new Date(Date.now() - 864e5), f = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
      return d.toDateString() === n.toDateString() ? 'Today, ' + f : d.toDateString() === y.toDateString() ? 'Yesterday, ' + f : f;
    }
    var _am = addMsg;
    addMsg = function (m) {
      var box = $('msgs'), pv = box.querySelectorAll('.bub[data-at]'); pv = pv[pv.length - 1];
      var r = _am(m); if (!r) return r;
      var nb = box.lastElementChild; if (!nb || !nb.classList.contains('bub')) return r;
      var d = new Date(+nb.getAttribute('data-at')), pd = pv ? new Date(+pv.getAttribute('data-at')) : null;
      if (!pd || d.toDateString() !== pd.toDateString()) box.insertBefore(mk('div', 'dpill', dayLabel(d)), nb);
      if (/^\uD83D\uDCDE Call/.test(nb.textContent)) {
        var sm = nb.querySelector('small'); nb.classList.add('callb'); nb.innerHTML = '';
        var ic = mk('span', 'cic'); ic.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>';
        var tx = mk('div', 'ctx'); tx.appendChild(mk('b', '', 'Call')); if (sm) tx.appendChild(sm);
        var go = mk('button', 'cgo'); go.setAttribute('aria-label', 'Call back'); go.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>';
        go.addEventListener('click', function (e) { e.stopPropagation(); $('thAudio').click(); });
        nb.appendChild(ic); nb.appendChild(tx); nb.appendChild(go);
      }
      return r;
    };
    /* A web app is not allowed to write into the phone's address book directly. The closest thing the phone allows is
       handing it a contact card (.vcf): the phone's Contacts app opens it and the person taps Save once. */
    /* Contacts part 6: now in contacts.js */

    zMyprofileBind1(); /* Myprofile part 1: now in myprofile.js */

    zCallBind2(); /* Call part 2: now in call.js */
    function fmtDur(s) { s = Math.floor(s || 0); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
    zCallBind3(); /* Call part 3: now in call.js */

    zPushBind1(); /* Push part 1: now in push.js */
    zNativeBind1(); /* Native part 1: now in native.js */
    function startApp(user) {
      setTimeout(function () { try { runGroupLink(); } catch (e) {} }, 1500);
      setTimeout(function () { try { zpFolderImport(); } catch (e) {} }, 1500); var savedScr = null; try { savedScr = localStorage.getItem('zaply_screen'); } catch (e) {} /* showTab() below overwrites it, so grab it first */
      clearAuthStep();
      myPhone = user.phone; E2E.init(user.phone).catch(function () {}); try { RT.start(user.phone); } catch (e) {}
      try { allChats = JSON.parse(localStorage.getItem('zaply_chats') || '[]'); } catch (e) {}
      ccLoad().then(function (l) { if (l && !listLoaded && l.length > (allChats || []).length) { allChats = l; try { renderChats(); } catch (e) {} } });
      $('hello').textContent = 'Signed in as ' + user.name;
      $('pfName').textContent = user.name || ''; $('pfPhone').textContent = user.phone || ''; $('pfAv').textContent = (user.name || '#').charAt(0).toUpperCase();
      $('welcomeView').classList.add('hidden');
      $('authView').classList.add('hidden');
      $('appView').classList.remove('hidden');
      showTab('chats'); renderChats();
      initPush(); nativeInit();
      var qc = new URLSearchParams(location.search).get('chat');
      if (qc) { openChatWith(qc); history.replaceState(null, '', '/'); } else { try { restoreScreen(savedScr); } catch (e) {} }
      try { zInit(); applyTheme(); var _t = parseInt(localStorage.getItem('zaply_hid') || '0', 10); if (!_t || Date.now() - _t >= lockDelay()) showLock(); } catch (e) {}
    }

    /* ---------- overlays: Back button closes screens instead of exiting the app ---------- */
    overlays = overlays || [];
    function pushOv(close) { (overlays = overlays || []).push(close); try { history.pushState({ ov: 1 }, ''); } catch (e) {} }
    /* In-app Back closes the screen right away and then quietly steps the browser history back (popSkip makes the
       browser's own "popstate" for that step do nothing). Waiting for the browser first made every Back feel slow. */
    var popSkip = 0;
    function closeOv() {
      if (!overlays.length) return;
      var c = overlays.pop(); popSkip++; history.back();
      try { c(); } catch (e) { console.error(e); }
    }
    window.addEventListener('popstate', function () {
      if (popSkip > 0) { popSkip--; return; }
      var c = overlays.pop(); if (c) c();
    });

    zI18nBind1(); /* I18n part 1: now in i18n.js */

    /* ---------- start ---------- */
    function boot() {
      try { var gl0 = groupLinkName(); if (gl0) { localStorage.setItem('zaply_glink', gl0); history.replaceState(null, '', '/'); } } catch (e) {}
      pendingRestore = readAuthStep();
      if (!getToken()) {
        var pr = pendingRestore;
        if (pr && pr.step === 'stepCode' && pr.phoneValue) {
          phoneValue = pr.phoneValue;
          $('codeSub').textContent = 'We sent a 6-digit code to ' + phoneValue + '.';
          restoreFields('stepPhone', { dial: pr.dial, iso: pr.iso, phone: pr.phone }); /* so "Change number" shows what was typed */
          startVerifyTimers(pr);
          showStep('stepCode');
        } else if (pr && pr.step === 'stepPhone') showStep('stepPhone');
        else { pendingRestore = null; showWelcome(); }
        return;
      }
      var cu = null; try { cu = JSON.parse(localStorage.getItem('zaply_user') || 'null'); } catch (e) {}
      if (cu && cu.name) { /* open instantly, even with no internet */
        startApp(cu);
        call('me').then(function (res) { try { localStorage.setItem('zaply_user', JSON.stringify(res.user)); } catch (e) {} })
          .catch(function (e) { if (e && e.status >= 400 && e.status < 500) { clearToken(); showWelcome(); } });
        return;
      }
      ldReset(); $('ldText').textContent = T(22); $('loader').classList.remove('hidden');
      call('me')
        .then(function (res) { hideLoader(); afterAuth(res.user); })
        .catch(function (e) {
          if (e && e.status >= 400 && e.status < 500) { hideLoader(); clearToken(); showWelcome(); }
          else setTimeout(boot, 3000); /* network/server hiccup: stay signed in and retry */
        });
    }
    boot();
  
    zInstallBind1(); /* Install part 1: now in install.js */

    /* =====================================================================================================
       PROFILE v2: New Contact, Name / Username / About / Birthday / Pet / Links pages, profile picture flow,
       "No Internet connection" board, and the Business account. These definitions replace the older ones above.
       ===================================================================================================== */
    var BLUE = '#0b5fff';
    (function () {
      var st = document.createElement('style');
      st.textContent = '.gbtn{width:100%;padding:14px;border:0;border-radius:14px;color:#fff;font:inherit;font-size:16px;font-weight:600;cursor:pointer;background:linear-gradient(90deg,#25d366,#128c7e 50%,#1aa1d8)}' +
        '.gbtn:disabled{opacity:.5}.rbtn{border-radius:999px!important}.zblue{color:' + BLUE + '!important;text-decoration:underline;word-break:break-all;cursor:pointer}' +
        '.zwb{background:#fff!important;color:#000!important;text-align:center}.zwb button{color:#000}.zwb button.primary{color:#fff}.zwb .zline{display:flex;gap:10px}' +
        '.zwb .zspin{width:36px;height:36px;margin:6px auto 12px;border:4px solid #ddd;border-top-color:#128c7e;border-radius:50%;animation:zsp 1s linear infinite}@keyframes zsp{to{transform:rotate(360deg)}}' +
        '.zin.bad{border-color:#e53935!important;background:rgba(229,57,53,.08)}.zerr{color:#e53935;font-size:14px;margin:6px 0}.zchips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}' +
        '.zchip{padding:8px 12px;border-radius:999px;border:1px solid var(--border);background:var(--card);color:inherit;font:inherit;font-size:14px;cursor:pointer}' +
        '.zpets{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.zpet{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px;border:1px solid var(--border);border-radius:12px;background:var(--card);color:inherit;font:inherit;font-size:12px;cursor:pointer}' +
        '.zpet span{font-size:30px;line-height:1}.zpet.on{border-color:#128c7e;box-shadow:0 0 0 2px #128c7e inset}.zbizbadge{font-size:12px;font-weight:700;letter-spacing:1.5px;color:#128c7e;margin:6px 0 2px;text-align:center}' +
        '.zdate{display:flex;gap:10px}.zdate input{text-align:center}.zsoc{display:flex;align-items:center;gap:10px;margin:8px 0}.zsoc i{font-style:normal;font-size:24px;width:34px;text-align:center}' +
        '.zprof .zcard{background:transparent;border:0;border-radius:0;margin:0 0 4px}.zprof .zir{padding:16px 24px;gap:28px}.zprof .zir+.zir{border-top:0}.zprof .zir .zl{font-size:16px;color:var(--text);margin-bottom:3px}' +
        '.zprof .zir .zv{font-size:15px;color:var(--muted)}.zprof .zir .zv.empty{color:#21c063;font-weight:700;opacity:1;padding:0;text-align:left}.zprof .zir>span:last-child{display:none}.zprof .zcam{color:#0b141a}.zprof .zsec{padding:14px 24px 4px}' +
        '.zir .zv.empty{padding:0;text-align:left}' +
        '.zcrow{display:flex;align-items:center;gap:12px;width:100%;padding:12px 16px;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}.zcrow b{margin-left:auto;font-weight:400;opacity:.6}';
      document.head.appendChild(st);
    })();

    /* ---- small helpers ---- */
    function wboard(build) {
      var p = mk('div', 'zpop'), d = mk('div', 'zwb'); p.appendChild(d); document.body.appendChild(p); build(d, function () { p.remove(); }); return p;
    }
    /* white board: "No Internet connection" with OK and Retry again (only shown when the person tries to change something offline) */
    function noNet(retry) {
      wboard(function (d, close) {
        d.appendChild(mk('div', '', 'No Internet connection')).style.cssText = 'font-size:18px;font-weight:600;margin-bottom:6px';
        d.appendChild(mk('div', '', 'Check your data or Wi-Fi and try again.')).style.opacity = '.7';
        var l = mk('div', 'zline'), ok = mk('button', '', 'OK'), rt = mk('button', 'primary', 'Retry again'); l.style.marginTop = '16px'; ok.style.flex = '1'; rt.style.flex = '1';
        ok.addEventListener('click', close); rt.addEventListener('click', function () { close(); if (retry) retry(); });
        l.appendChild(ok); l.appendChild(rt); d.appendChild(l);
      });
    }
    function isOffErr(e) { return !!(e && e.offline); }
    /* runs fn when online, otherwise shows the board and offers Retry */
    function needNet(fn) { if (!navigator.onLine) { noNet(function () { needNet(fn); }); return false; } fn(); return true; }
    function blueLink(url, text) {
      var a = mk('a', 'zblue', text || url); a.href = /^https?:\/\//i.test(url) ? url : 'https://' + url; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a;
    }
    /* "@fatepagsfdampdosddakdd" -> "@fatep..." */
    function shortUser(n) { n = String(n || ''); return (n.charAt(0) === '@' && n.length > 12) ? n.slice(0, 6) + '...' : n; }
    function capName(v) {
      return String(v || '').replace(/[^\p{L}\s]/gu, '').replace(/\s+/g, ' ').replace(/^\s/, '').toLowerCase().split(' ').map(function (w) { var a = Array.from(w); return a.length ? a[0].toUpperCase() + a.slice(1).join('') : ''; }).join(' ');
    }
    function appLink(u) { return location.origin + '/@' + u; }
    function copyText(t, msg) {
      var done = function () { toast(msg || 'Copied', true); };
      try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(done, function () { fallbackCopy(t); done(); }); return; } } catch (e) {}
      fallbackCopy(t); done();
    }
    function fallbackCopy(t) { var x = document.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(x); x.select(); try { document.execCommand('copy'); } catch (e) {} x.remove(); }
    function acctType() { var P = cachedMyProf(); if (P && P.acct) return P.acct; try { return localStorage.getItem('zaply_acct_type') || 'personal'; } catch (e) { return 'personal'; } }
    function saveProfile(P, extra) { return chatCall('profile_set', Object.assign(fullBody(P), extra || {})); }
    function mergeProfile(P, r) { for (var k in (r.profile || {})) P[k] = r.profile[k]; cacheMyProf(P); }

    zProfileBind1(); /* Profile part 1: now in profile.js */

    zBusinessBind2(); /* Business part 2: now in business.js */
    zProfileBind2(); /* Profile part 2: now in profile.js */

    /* Contacts part 7: now in contacts.js */

    zProfileBind3(); /* Profile part 3: now in profile.js */

    /* Business part 3: now in business.js */

    zProfileBind4(); /* Profile part 4: now in profile.js */
    var VERIFIED_BLUE = '#1877F2';
    var DEVICE_LINKS = [location.origin + '/desktop.html', location.origin + '/desktop.html'];   // replace with your real desktop and web addresses when pairing is set up
    function nowOn() { return !!navigator.onLine; }

    /* ---------- labels: the name you saved, otherwise @username, otherwise the name ---------- */
    function labelOf(u) {
      if (!u) return '';
      if (u.group) return u.name || u.phone || '';
      var sv = savedName(u.phone); if (sv) return sv;
      var un = u.username, c = (allChats || []).filter(function (x) { return x.phone === u.phone; })[0];
      if (!un) un = c && c.username;
      if (un) return '@' + un;
      if (u.name) return u.name;
      return (u.hid || (c && c.hid)) ? 'Hidden number' : (u.phone || '');
    }

    zProfileBind5(); /* Profile part 5: now in profile.js */

    /* Devices part 2: now in devices.js */

    /* ---------- Zanply Business (switch account type here; the business inputs then appear in Profile) ---------- */
    function switchAcct(to, after) {
      needNet(function run() {
        myProf().then(function (P) { return saveProfile(P, { acct: to }).then(function (r) { mergeProfile(P, r); }); }).then(function () { return bizResetDefaults(); }).then(function () {
          try { localStorage.setItem('zaply_acct_type', to); } catch (e) {} toast(to === 'business' ? 'Switched to Business account' : 'Switched to Personal account', true); if (after) after();
        }).catch(function (e) { if (isOffErr(e)) noNet(run); else toast((e && e.message) || 'Could not switch.'); });
      });
    }
    function zInjectCss(id, css) { if (document.getElementById(id)) return; var st = document.createElement('style'); st.id = id; st.textContent = css; document.head.appendChild(st); }
    zBusinessBind4(); /* Business part 4: now in business.js */

    zVerificationBind1(); /* Verification part 1: now in verification.js */
    /* New channel now lives in channel.js */

    $('menuNewGroup').addEventListener('click', function () { $('menuBox').classList.add('hidden'); openNewGroup(); });
    $('menuNewChannel').addEventListener('click', function () { $('menuBox').classList.add('hidden'); openNewChannel(); });

/* ================= v3 ================= */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function ico(path, w) { return '<svg viewBox="0 0 24 24" width="' + (w || 24) + '" height="' + (w || 24) + '" fill="currentColor"><path d="' + path + '"/></svg>'; }
  function me() { try { return myPhone; } catch (e) { return ''; } }
  function chatOf(ph) { return (allChats || []).filter(function (c) { return c.phone === ph; })[0] || null; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var P = {
    pin: 'M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z',
    back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    reply: 'M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z',
    star: 'M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z',
    del: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
    fwd: 'M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z',
    dots: 'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    img: 'M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z',
    cam: 'M9 3 7.17 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.17L15 3H9zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-2a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    file: 'M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm1 7V3.5L19.5 9H15z',
    mute: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zM2.1 3.5 3.5 2.1 21.9 20.5l-1.4 1.4-2.6-2.6H4v-1l2-2v-5c0-1.7.7-3.2 1.9-4.3L2.1 3.5zM18 16.2V11c0-3.1-1.6-5.6-4.5-6.3V4a1.5 1.5 0 0 0-3 0v.7c-.4.1-.8.3-1.2.5L18 16.2z',
    mega: 'M3 10v4h3l5 4V6L6 10H3zm13.5 2c0-1.77-1-3.29-2.5-4.03v8.05A4.5 4.5 0 0 0 16.5 12z',
    link: 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
    more: 'M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z'
  };
  function sheet(build) { var w = document.createElement('div'); w.className = 'v3sheet'; var d = document.createElement('div'); w.appendChild(d); w.addEventListener('click', function (e) { if (e.target === w) w.remove(); }); build(d, function () { w.remove(); }); document.body.appendChild(w); return w; }
  /* channel code (patches over the chat list, the chat page and channel info) now lives in channel.js */

  zNotificationbellInner(esc); /* Notificationbell part 2: now in notificationbell.js */

  /* ---------- Forward & Share ---------- */
  var __zforward = zForwardInner(esc, sheet, ico, P); var brandTile = __zforward.brandTile; /* Forward: now in forward.js */

  /* ---------- Chat page three-dots menu ---------- */
  var __zchatmenu = zChatmenuInner(esc); var clearOpenChat = __zchatmenu.clearOpenChat, docsList = __zchatmenu.docsList, REASONS = __zchatmenu.REASONS; /* Chatmenu: now in chatmenu.js */
  /* per-chat wallpaper */
  var _at = applyTheme;
  applyTheme = function () {
    _at(); try { var w = openWith && lsGet('zaply_cwall_' + openWith, null), m = $('msgs'); if (w && w.css && !document.documentElement.classList.contains('zlive')) { m.style.setProperty('background', (w.k === 'preset' && w.css.indexOf('svg+xml') > -1) ? 'linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,.45)),' + w.css : w.css, 'important'); m.style.backgroundBlendMode = ''; } } catch (e) {}
  };
  var _sw = setWall;
  setWall = function (w) {
    if (window.__cw) { if (w) { if (!lsSet('zaply_cwall_' + window.__cw, w)) { toast('Not enough space to save that wallpaper'); return false; } try { window.zpLive && window.zpLive(0); } catch (e) {} } else { try { localStorage.removeItem('zaply_cwall_' + window.__cw); } catch (e) {} } applyTheme(); return true; }
    return _sw(w);
  };
  var _oa = openAppearance; openAppearance = function () { window.__cw = null; return _oa.apply(this, arguments); };

  /* ---------- composer: camera sheet (Gallery / Camera / Files), + menu only AI image + Location ---------- */
  /* live camera: opens the in-app viewfinder instead of the phone's file picker */
  zAttachInner(sheet, ico, P); /* Attach: now in attach.js */

  /* ---------- Info page ---------- */
  zChatinfoInner(esc, brandTile, clearOpenChat); /* Chatinfo: now in chatinfo.js */

  /* ---------- Message selection bar (top bar like screen C) ---------- */
  var __zmsgmenu = zMsgmenuInner(ico, P); var pinBarUpdate = __zmsgmenu.pinBarUpdate; /* Msgmenu: now in msgmenu.js */

  /* ---------- Biometric / app lock that also works on phones without browser fingerprint support ---------- */
  zApplockInner(); /* Applock: now in applock.js */

  try { renderChats(); } catch (e) {}
  /* shared with channel.js */
  window.ZV3 = { ico: ico, me: me, chatOf: chatOf, P: P, pinBarUpdate: pinBarUpdate, docsList: docsList, REASONS: REASONS };
})();

  