/* auth.js - Sign-in: the welcome screen, phone number step, SMS and call verification, the one-time code boxes, the e-mail step, the name step, log out, the loader and the confirm-number dialog, plus all of their styles.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zAuthBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== auth styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zAuthCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZAUTH_CSS = [
String.raw`.auth { max-width: 420px; margin: 8vh auto 0; }`,
String.raw`.welcome {
      position: fixed; inset: 0; z-index: 10; background: #0b1014; color: #fff;
      display: flex; flex-direction: column; align-items: center;
      padding: env(safe-area-inset-top, 0px) 24px calc(22px + env(safe-area-inset-bottom, 0px));
    }
    .w-top { flex: 1; display: flex; align-items: center; justify-content: center; }
    .w-logo { width: 88px; height: 88px; filter: drop-shadow(0 14px 32px rgba(33,192,99,.35)); }
    .w-bottom { width: 100%; max-width: 420px; text-align: center; }
    .w-bottom h1 { font-size: 22px; font-weight: 400; margin-bottom: 12px; }
    .w-terms { color: #9aa3ab; font-size: 12.5px; line-height: 1.5; margin: 0 0 18px; }
    .w-terms a { color: #53bdeb; font-weight: 600; text-decoration: none; }
    .w-lang { display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 18px; }
    .w-lang svg { width: 20px; height: 20px; }
    .w-lang select {
      width: auto; margin: 0; padding: 8px 4px; border: none; background: transparent;
      color: #fff; font: inherit; font-size: 14px;
    }
    .w-lang select option { color: #000; }
    .w-btn {
      width: 100%; border: none; background: var(--acc,#21c063); color: #06140c;
      font: inherit; font-size: 15px; font-weight: 600; padding: 12px; border-radius: 999px;
    }
    .auth { position: fixed; inset: 0; z-index: 5; max-width: none; margin: 0; overflow-y: auto; background: #0b1014; color: #fff; padding: env(safe-area-inset-top, 0px) 20px env(safe-area-inset-bottom, 0px); }
    .auth .card { background: transparent; border: none; border-radius: 0; max-width: 420px; margin: 0 auto; padding: 36px 0 20px; text-align: center; }
    .auth .card > div { display: flex; flex-direction: column; min-height: calc(100dvh - 100px); }
    .auth h2 { font-size: 20px; font-weight: 400; color: #c5ccd2; margin-bottom: 14px; }
    .auth .sub, .auth .hint { color: #9aa3ab; font-size: 13px; line-height: 1.5; }
    .auth input { color: #fff; border: none; border-bottom: 2px solid var(--acc,#21c063); border-radius: 0; padding: 8px 2px; text-align: left; font-size: 16px; margin-bottom: 0; }
    .auth input.code { text-align: center; }
    .auth input:focus { outline: none; }
    .auth .primary { margin-top: auto; background: var(--acc,#21c063); border-color: var(--acc,#21c063); color: #06140c; font-weight: 600; border-radius: 999px; padding: 12px; font-size: 15px; }
    .auth .primary:disabled { background: #1c2329; border-color: #1c2329; color: #4a555d; opacity: 1; }
    .auth .msg { min-height: 20px; margin: 14px 0; text-align: left; }
    .auth .link { color: var(--acc,#21c063); margin-top: 8px; }
    .country-btn { position: relative; width: 100%; border: none; border-bottom: 2px solid var(--acc,#21c063); border-radius: 0; padding: 9px 26px; margin: 20px 0 10px; font-size: 15px; color: #fff; }
    .country-btn::after { content: ""; position: absolute; right: 6px; top: 50%; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 7px solid var(--acc,#21c063); }
    .phone-row { display: flex; gap: 14px; direction: ltr; }
    .dial-wrap { display: flex; align-items: center; gap: 8px; width: 92px; border-bottom: 2px solid var(--acc,#21c063); color: #9aa3ab; font-size: 16px; }
    .auth .dial-wrap input { border: none; width: 100%; font-weight: 600; }
    .phone-row > input { flex: 1; min-width: 0; }`,
String.raw`.ld { position: fixed; inset: 0; z-index: 50; background: rgba(0,0,0,.35); display: flex; align-items: center; justify-content: center; padding: 24px; }
    .ld-box { width: 100%; max-width: 330px; background: #1f2a30; color: #fff; display: flex; align-items: center; gap: 30px; padding: 28px 30px; border-radius: 2px; box-shadow: 0 10px 40px rgba(0,0,0,.5); }
    .ld-spin { flex: none; width: 34px; height: 34px; border-radius: 50%; border: 4px solid transparent; border-top-color: var(--acc,#21c063); border-right-color: var(--acc,#21c063); animation: ldspin 1s linear infinite; }
    .ld-box b { font-size: 15px; font-weight: 700; }
    .cf { position: fixed; inset: 0; z-index: 45; background: rgba(0,0,0,.5); display: flex; align-items: center; justify-content: center; padding: 24px; }
    .cf-box { width: 100%; max-width: 330px; background: #1f2a30; color: #fff; padding: 24px 24px 12px; border-radius: 24px; }
    .cf-box p { margin: 0 0 18px; color: #9aa3ab; font-size: 15px; }
    .cf-box b { display: block; font-size: 22px; font-weight: 400; margin-bottom: 22px; }
    .cf-btns { display: flex; justify-content: flex-end; gap: 8px; }
    .cf-btns button { border: none; color: var(--acc,#21c063); font-weight: 600; font-size: 15px; padding: 10px 16px; }
    .vs { position: fixed; inset: 0; z-index: 46; display: flex; flex-direction: column; justify-content: flex-end; }
    .vs-back { position: absolute; inset: 0; background: rgba(0,0,0,.5); }
    .vs-panel { position: relative; background: #151b20; color: #fff; border-radius: 28px 28px 0 0; padding: 14px 20px calc(18px + env(safe-area-inset-bottom, 0px)); }
    .vs-handle { width: 40px; height: 4px; border-radius: 4px; background: #5b666e; margin: 0 auto 22px; }
    .vs-panel h3 { margin: 0 0 14px; text-align: center; font-size: 22px; font-weight: 400; }
    .vs-opt { display: flex; align-items: center; gap: 18px; padding: 18px 4px; cursor: pointer; }
    .vs-opt svg { flex: none; width: 28px; height: 28px; color: #9aa3ab; }
    .vs-t { flex: 1; min-width: 0; }
    .vs-t span { display: block; font-size: 17px; }
    .vs-t small { display: block; margin-top: 4px; font-size: 15px; }
    .vs-opt.locked { cursor: default; }
    .vs-opt.locked .vs-t span, .vs-opt.locked svg { color: #4a555d; }
    .vs-opt.locked .vs-t small { color: #c5ccd2; }
    .vs-r { flex: none; width: 24px; height: 24px; border-radius: 50%; border: 2px solid #5b666e; position: relative; }
    .vs-opt.sel .vs-r { border-color: var(--acc,#21c063); }
    .vs-opt.sel .vs-r::after { content: ""; position: absolute; inset: 4px; border-radius: 50%; background: var(--acc,#21c063); }
    #vsGo { width: 100%; margin-top: 8px; padding: 16px; border: none; border-radius: 999px; background: var(--acc,#21c063); color: #06140c; font-size: 16px; font-weight: 600; }
    #vsGo:disabled { background: #1c2329; color: #4a555d; opacity: 1; }`,
String.raw`.ld-ok { flex: none; width: 34px; height: 34px; border-radius: 50%; border: 3px solid var(--acc,#21c063); display: flex; align-items: center; justify-content: center; animation: ldpop .35s ease-out; }
    .ld-ok svg { width: 20px; height: 20px; }`,
String.raw`.didnt { text-align: center; color: #9aa3ab; font-size: 13px; margin-top: 14px; }
    .auth .link:disabled { color: #6b757d; opacity: 1; }
    .auth h2.long { font-size: 17px; line-height: 1.45; }
    .auth h2.long b { color: var(--acc,#21c063); font-weight: 600; word-break: break-all; }
    .otp { position: relative; display: flex; justify-content: center; gap: 8px; margin: 26px 0 10px; }
    .otp-box { width: 42px; height: 50px; border: 2px solid #2a343c; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 600; color: #fff; }
    .otp-box.on { border-color: var(--acc,#21c063); }
    .otp-box.err { border-color: #dc2626; }
    .auth .otp input.otp-in { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; border: none; padding: 0; margin: 0; font-size: 16px; caret-color: transparent; letter-spacing: 0; }
    .w-install { margin-top: 10px; width: 100%; background: transparent; border: 1px solid var(--acc,#21c063); color: var(--acc,#21c063); font: inherit; font-size: 14px; font-weight: 600; padding: 10px; border-radius: 999px; }
    .w-help { margin: 10px 0 0; color: #9aa3ab; font-size: 12.5px; line-height: 1.5; }`,
String.raw`.auth{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}
    .auth .card > div{min-height:calc(100dvh - 180px)}`,
String.raw`html.islight .w-terms{color:#667781}
html.islight .w-lang select{color:#111b21}
html.islight .w-lang svg{color:#111b21;fill:currentColor}
html.islight .auth h2{color:#3b4a54}
html.islight .auth .sub,html.islight .auth .hint{color:#667781}`,
String.raw`html.islight .auth .primary:disabled{background:#e9edef;border-color:#e9edef;color:#9aa3ab}
html.islight .ld-box,html.islight .cf-box,html.islight .vs-panel{background:#fff;color:#111b21;box-shadow:0 8px 28px rgba(0,0,0,.15)}`
];
function zAuthCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-auth', n); s.textContent = ZAUTH_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== auth code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 2 (was lines 1203-1313 of the main script) ---------- */
    var DEMO, DEMO_CODE, phoneValue;
    function nameOf(ph) { try { return localStorage.getItem('zaply_name_' + ph) || ''; } catch (e) { return ''; } }
    function demoCall(action, data) {
      var t = getToken();
      if (action === 'send') return Promise.resolve({ ok: true });
      if (action === 'verify') {
        if (data.code !== DEMO_CODE) return Promise.reject(new Error('Wrong code. Please try again.'));
        return Promise.resolve({ token: data.phone, user: { phone: data.phone, name: nameOf(data.phone) } });
      }
      if (action === 'profile') {
        var n = (data.name || '').trim();
        if (!n) return Promise.reject(new Error('Please enter your name.'));
        try { localStorage.setItem('zaply_name_' + t, n); } catch (e) {}
        return Promise.resolve({ user: { phone: t, name: n } });
      }
      if (action === 'me') {
        return t ? Promise.resolve({ user: { phone: t, name: nameOf(t) } }) : Promise.reject(new Error('No session'));
      }
      return Promise.resolve({});
    }
    function call(action, data) {
      if (DEMO) return demoCall(action, data || {});
      var payload = Object.assign({ action: action, token: getToken() }, data || {});
      return apiFetch('/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) {
        return r.json().then(function (j) {
          if (!r.ok) { var er = new Error(j.error || 'Something went wrong'); er.status = r.status; throw er; }
          return j;
        });
      });
    }
    function showStep(id) {
      ['stepPhone', 'stepCode', 'stepEmail', 'stepEmailCode', 'stepName'].forEach(function (s) {
        $(s).classList.toggle('hidden', s !== id);
      });
      $('welcomeView').classList.add('hidden');
      $('authView').classList.remove('hidden');
      $('appView').classList.add('hidden');
      if (id === 'stepCode') { phoneOtp.reset(); setTimeout(phoneOtp.focus, 100); }
      if (id === 'stepEmail') { $('btnEmail').disabled = !emailOk($('email').value.trim()); setTimeout(function () { $('email').focus(); }, 100); }
      if (id === 'stepEmailCode') { emailOtp.reset(); setTimeout(emailOtp.focus, 100); }
      patchAuth({ step: id });
      var rd = pendingRestore;
      if (rd && rd.step === id) { pendingRestore = null; restoreFields(id, rd); }
    }
    function restoreFields(id, rd) {
      if (id === 'stepPhone') {
        if (rd.dial != null) { $('dial').value = rd.dial; $('dial').dispatchEvent(new Event('input')); }
        var c = rd.iso && byIso(rd.iso);
        if (c && c.code === String(rd.dial)) setCountry(c);
        if (rd.phone != null) $('phone').value = rd.phone;
        updateNext();
        if (rd.confirm && rd.phoneValue) {
          phoneValue = rd.phoneValue;
          $('confirmNum').textContent = prettyPhone(phoneValue);
          $('confirmBox').classList.remove('hidden');
        }
      } else if (id === 'stepCode') {
        if (rd.code) { $('code').value = rd.code; $('code').dispatchEvent(new Event('blur')); }
      } else if (id === 'stepEmail') {
        if (rd.email) { $('email').value = rd.email; $('btnEmail').disabled = !emailOk($('email').value.trim()); }
      } else if (id === 'stepEmailCode') {
        if (rd.code2) { $('code2').value = rd.code2; $('code2').dispatchEvent(new Event('blur')); }
      } else if (id === 'stepName') {
        if (rd.name) $('name').value = rd.name;
      }
    }
    function showWelcome() {
      $('welcomeView').classList.remove('hidden');
      $('authView').classList.add('hidden');
      $('appView').classList.add('hidden');
    }
    function ldReset() { $('ldSpin').classList.remove('hidden'); $('ldOk').classList.add('hidden'); }
    function hideLoader() { $('loader').classList.add('hidden'); ldReset(); }
    function showLoaderWhile(text, promise, minMs) {
      ldReset();
      $('ldText').textContent = text;
      $('loader').classList.remove('hidden');
      var settled = promise.then(function (v) { return { ok: true, v: v }; }, function (e) { return { ok: false, e: e }; });
      var wait = new Promise(function (r) { setTimeout(r, minMs); });
      return Promise.all([settled, wait]).then(function (a) { if (a[0].ok) return a[0].v; throw a[0].e; });
    }
    function loaderDone(text, ms) {
      $('ldSpin').classList.add('hidden');
      $('ldOk').classList.remove('hidden');
      $('ldText').textContent = text;
      return new Promise(function (r) { setTimeout(function () { hideLoader(); r(); }, ms); });
    }
    function showLoader(text, ms) {
      ldReset();
      $('ldText').textContent = text === 'Connecting\u2026' ? T(22) : text;
      $('loader').classList.remove('hidden');
      return new Promise(function (res) {
        setTimeout(function () { $('loader').classList.add('hidden'); res(); }, ms);
      });
    }
    function busy(btn, on, label) { btn.disabled = on; if (label) btn.textContent = label === 'Next' ? T(2) : label === 'Continue' ? T(13) : label; }
    function zAuthBind1() {
      DEMO = false;
      DEMO_CODE = '123456';
      $('btnAgree').addEventListener('click', function () {
      showLoader('Connecting\u2026', 7000).then(function () {
        showStep('stepPhone');
        $('phone').focus();
      });
    });
      phoneValue = '';
    }

    /* ---------- part 2 of 2 (was lines 1621-1974 of the main script) ---------- */
    var FB_CFG, fbConf, SMS_WAIT, CALL_WAIT, LOCK_WAIT, SMS_MAX, CALL_MAX, vsLeft, vsCount, vsSel, vsTimer, resendTimer, PEND_KEY, curUser, phoneVerifying, phoneOtp, emailValue, EMAIL_DELAY, emailOk, emailVerifying, emailOtp;
    function prettyPhone(num) {
      var dial = $('dial').value.replace(/\D/g, '');
      var rest = num.slice(1 + dial.length);
      return '+' + dial + ' ' + rest.replace(/(\d{3})(?=\d)/g, '$1 ').trim();
    }
    function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function fbOn() { return !!(FB_CFG.apiKey && FB_CFG.projectId); }
    function fbLoad() {
      if (window.firebase && firebase.auth) return Promise.resolve();
      function ld(u) { return new Promise(function (ok, no) { var e = document.createElement('script'); e.src = u; e.onload = ok; e.onerror = function () { no(new Error('Could not load the verification service. Check your internet and try again.')); }; document.head.appendChild(e); }); }
      var B = 'https://www.gstatic.com/firebasejs/10.12.2/';
      return ld(B + 'firebase-app-compat.js').then(function () { return ld(B + 'firebase-auth-compat.js'); });
    }
    function fbErr(e) {
      var c = (e && e.code) || '';
      if (c === 'auth/invalid-phone-number') return 'That phone number does not look right.';
      if (c === 'auth/too-many-requests') return 'Too many tries. Please wait a while and try again.';
      if (c === 'auth/quota-exceeded') return 'The SMS limit was reached. Try again later.';
      if (c === 'auth/captcha-check-failed' || c === 'auth/missing-recaptcha-token') return 'Security check failed. Please try again.';
      if (c === 'auth/operation-not-allowed') return 'Phone sign-in is not turned on in Firebase (or this country is blocked).';
      if (c === 'auth/unauthorized-domain') return 'This website is not allowed in Firebase. Add zaply-gamma.vercel.app to Authorized domains.';
      if (c === 'auth/network-request-failed') return 'No internet connection. Check your data or WiFi and try again.';
      return (e && e.message) ? e.message : 'Could not send the code. Please try again.';
    }
    function fbSend(phone) {
      return fbLoad().then(function () {
        if (!firebase.apps.length) firebase.initializeApp(FB_CFG);
        try { if (window.fbVerifier) window.fbVerifier.clear(); } catch (e) {}
        $('fbCaptcha').innerHTML = '';
        window.fbVerifier = new firebase.auth.RecaptchaVerifier('fbCaptcha', { size: 'invisible' });
        return firebase.auth().signInWithPhoneNumber(phone, window.fbVerifier);
      }).then(function (cr) { fbConf = cr; return { ok: true }; })
        .catch(function (e) { console.error('Firebase send', e); throw new Error(fbErr(e)); });
    }
    function fbVerify(phone, code) {
      if (!fbConf) return Promise.reject(new Error('Please go back and ask for a new code.'));
      return fbConf.confirm(code).then(function (cred) { return cred.user.getIdToken(); })
        .then(function (t) { try { firebase.auth().signOut(); } catch (e) {} return call('verify', { phone: phone, idToken: t }); })
        .catch(function (e) {
          var c = (e && e.code) || '';
          if (c === 'auth/invalid-verification-code') throw new Error('Wrong code. Please try again.');
          if (c === 'auth/code-expired') throw new Error('That code has expired. Request a new one.');
          throw (e && e.message && !c ? e : new Error(fbErr(e)));
        });
    }
    function sendCode(data) { return fbOn() ? fbSend(data.phone) : call('send', data); }
    function verifyCode(phone, code) { return fbOn() ? fbVerify(phone, code) : call('verify', { phone: phone, code: code }); }
    /* "Connecting" 3s, then "Sending code" 3s. The SMS provider is only called after 5s so the message does not go out instantly. */
    function sendCodeFlow(data) {
      var api = delay(5000).then(function () { return sendCode(data); });
      api.catch(function () {});
      return showLoader('Connecting\u2026', 3000)
        .then(function () { return showLoaderWhile('Sending code\u2026', api, 3000); })
        .then(function () { hideLoader(); });
    }
    function vsFmt(s) {
      var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = ('0' + (s % 60)).slice(-2);
      return h > 0 ? h + ':' + ('0' + m).slice(-2) + ':' + sec : m + ':' + sec;
    }
    function vsWaitFor(m) {
      if (m === 'sms') return vsCount.sms >= SMS_MAX ? LOCK_WAIT : SMS_WAIT;
      return vsCount[m] >= CALL_MAX ? LOCK_WAIT : CALL_WAIT;
    }
    function vsRender() {
      document.querySelectorAll('.vs-opt').forEach(function (o) {
        var m = o.getAttribute('data-m'), left = vsLeft[m];
        o.classList.toggle('locked', left > 0);
        o.querySelector('small').textContent = left > 0 ? 'Try again in ' + vsFmt(left) : '';
        if (left > 0 && vsSel === m) vsSel = null;
        o.classList.toggle('sel', vsSel === m);
      });
      $('vsGo').disabled = !vsSel;
    }
    function persistVs() {
      var now = Date.now();
      patchAuth({ vsCount: vsCount, vsEnds: { sms: now + vsLeft.sms * 1000, missed: now + vsLeft.missed * 1000, voice: now + vsLeft.voice * 1000 } });
    }
    function startVerifyTimers(rd) {
      if (rd && rd.vsCount && rd.vsEnds) { /* app was reopened: the waits kept running while it was closed */
        vsCount = rd.vsCount; vsLeft = {};
        ['sms', 'missed', 'voice'].forEach(function (k) { vsLeft[k] = Math.max(0, Math.ceil(((rd.vsEnds[k] || 0) - Date.now()) / 1000)); });
      } else {
        vsCount = { sms: 1, missed: 0, voice: 0 }; /* the first SMS was just sent */
        vsLeft = { sms: vsWaitFor('sms'), missed: CALL_WAIT, voice: CALL_WAIT };
      }
      vsSel = null;
      clearInterval(vsTimer);
      vsTimer = setInterval(function () {
        ['sms', 'missed', 'voice'].forEach(function (k) { if (vsLeft[k] > 0) vsLeft[k]--; });
        vsRender();
      }, 1000);
      vsRender();
      persistVs();
    }
    function makeOtp(inputId, wrapId, onDone) {
      var inp = $(inputId), wrap = $(wrapId);
      function render() {
        var v = inp.value, focused = document.activeElement === inp;
        for (var i = 0; i < 6; i++) {
          wrap.children[i].textContent = v[i] || '';
          wrap.children[i].classList.toggle('on', focused && i === Math.min(v.length, 5));
          wrap.children[i].classList.remove('err');
        }
      }
      inp.addEventListener('input', function () {
        inp.value = inp.value.replace(/\D/g, '').slice(0, 6);
        render();
        if (inp.value.length === 6) onDone();
      });
      inp.addEventListener('focus', render);
      inp.addEventListener('blur', render);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') onDone(); });
      return {
        value: function () { return inp.value; },
        focus: function () { inp.focus(); },
        reset: function () { inp.value = ''; render(); },
        fail: function () {
          inp.value = ''; render();
          for (var i = 0; i < 6; i++) wrap.children[i].classList.add('err');
          inp.focus();
        }
      };
    }
    function startResendTimer(left) {
      clearInterval(resendTimer);
      var btn = $('btnEmailResend');
      function tick() {
        if (left <= 0) { clearInterval(resendTimer); btn.disabled = false; btn.textContent = 'Resend code'; return; }
        btn.disabled = true;
        btn.textContent = 'Resend code in ' + Math.floor(left / 60) + ':' + ('0' + (left % 60)).slice(-2);
        left--;
      }
      tick();
      resendTimer = setInterval(tick, 1000);
    }
    function savePending(email, ageSeconds) {
      try { localStorage.setItem(PEND_KEY, JSON.stringify({ email: email, at: Date.now() - (ageSeconds || 0) * 1000 })); } catch (e) {}
    }
    function clearPending() { try { localStorage.removeItem(PEND_KEY); } catch (e) {} }
    function readPending() {
      try {
        var d = JSON.parse(localStorage.getItem(PEND_KEY) || 'null');
        if (d && d.email && Date.now() - d.at < 10 * 60 * 1000) return { email: d.email, age: Math.floor((Date.now() - d.at) / 1000) };
      } catch (e) {}
      return null;
    }
    function showEmailCodeStep(email, ageSeconds) {
      savePending(email, ageSeconds);
      emailValue = email;
      startResendTimer(180 - (ageSeconds || 0));
      var t = $('emailCodeTitle');
      t.textContent = 'We just sent an OTP code to ';
      var b = document.createElement('b'); b.textContent = email; t.appendChild(b);
      t.appendChild(document.createTextNode(', please enter it to continue.'));
      showStep('stepEmailCode');
    }
    function emailSkipped() { try { return localStorage.getItem('zaply_email_skip') === '1'; } catch (e) { return false; } }
    function afterAuth(user) {
      curUser = user; try { regAcct(user); } catch (e) {} setTimeout(function () { try { resumeUi(); } catch (e) {} }, 900);
      try { localStorage.setItem('zaply_user', JSON.stringify(user)); } catch (e) {}
      var skipped = emailSkipped() && !user.email_verified;
      var pend = !user.email_verified && !skipped && (user.pending_email ? { email: user.pending_email, age: user.pending_age } : readPending());
      if (pend) showEmailCodeStep(pend.email, pend.age);
      else if (!user.email_verified && !skipped) showStep('stepEmail');
      else if (!user.name) { clearPending(); showStep('stepName'); }
      else { clearPending(); startApp(user); }
    }
    function doVerify() {
      var code = phoneOtp.value();
      if (code.length !== 6 || phoneVerifying) return;
      phoneVerifying = true;
      $('msgCode').textContent = '';
      showLoaderWhile('Checking OTP you just entered\u2026', verifyCode(phoneValue, code), 3000)
        .then(function (res) {
          return loaderDone('Verified', 1500).then(function () { setToken(res.token); afterAuth(res.user); });
        })
        .catch(function (e) { hideLoader(); $('msgCode').textContent = e.message; phoneOtp.fail(); })
        .then(function () { phoneVerifying = false; });
    }
    /* wait before the email code request is actually sent */
    function emailSend(email) {
      return new Promise(function (r) { setTimeout(r, EMAIL_DELAY); })
        .then(function () { return call('email_send', { email: email }); });
    }
    function doEmailVerify() {
      var code = emailOtp.value();
      if (code.length !== 6 || emailVerifying) return;
      emailVerifying = true;
      $('msgEmailCode').style.color = '';
      $('msgEmailCode').textContent = '';
      showLoaderWhile('Checking OTP you just entered\u2026', call('email_verify', { code: code }), 3000)
        .then(function (res) {
          return loaderDone('Verified', 1500).then(function () { afterAuth(res.user); });
        })
        .catch(function (e) { hideLoader(); $('msgEmailCode').textContent = e.message; emailOtp.fail(); })
        .then(function () { emailVerifying = false; });
    }
    function zAuthBind2() {
      $('dial').addEventListener('input', function () {
      var v = this.value.replace(/\D/g, '');
      this.value = v;
      if (cur && cur.code === v) return;
      var m = v && (COUNTRIES.find(function (c) { return c.code === v && (PINNED.indexOf(c.iso) > -1 || c.iso === 'RU'); }) || COUNTRIES.find(function (c) { return c.code === v; }));
      cur = m || null;
      $('cName').textContent = m ? m.name : (v ? 'Invalid country code' : T(7));
      updateNext();
    });
      $('phone').addEventListener('input', function () { updateNext(); savePhoneDraft(); });
      $('dial').addEventListener('input', function () { setTimeout(savePhoneDraft, 0); });
      $('phone').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !$('btnSend').disabled) $('btnSend').click(); });
      updateNext();
      $('btnSend').addEventListener('click', function () {
      phoneValue = '+' + $('dial').value.replace(/\D/g, '') + $('phone').value.replace(/\D/g, '').replace(/^0+/, '');
      $('msgPhone').textContent = '';
      $('btnSend').disabled = true;
      showLoader('Connecting\u2026', 4000).then(function () {
        $('confirmNum').textContent = prettyPhone(phoneValue);
        $('confirmBox').classList.remove('hidden');
        patchAuth({ confirm: true, phoneValue: phoneValue });
        updateNext();
      });
    });
      $('btnConfirmNo').addEventListener('click', function () {
      $('confirmBox').classList.add('hidden');
      patchAuth({ confirm: false });
      $('phone').focus();
    });
        /* ---------- Firebase phone sign-in (Google sends the SMS, so no Sender ID is needed) ----------
       Paste your Firebase web app settings below (Firebase Console > Project settings > Your apps > Web app).
       While apiKey is empty, sign-in keeps using the server's own SMS provider. */
      FB_CFG = { apiKey: 'AIzaSyAFwQDhrZD3FwNdKDZgizJ5UdXUDezgmDA', authDomain: 'zaply-85652.firebaseapp.com', projectId: 'zaply-85652', appId: '1:696809558328:web:67e7a3cf4de121d152b1cd' };
      fbConf = null;
      $('btnConfirmYes').addEventListener('click', function () {
      $('confirmBox').classList.add('hidden');
      patchAuth({ confirm: false });
      $('btnSend').disabled = true;
      /* "Connecting" on the number page, then the code page opens and shows "Sending code".
         The SMS provider is only called 5 seconds after the tap, so the message does not go out instantly. */
      var data = { phone: phoneValue, method: 'sms' };
      var api = delay(5000).then(function () { return sendCode(data); });
      api.catch(function () {});
      showLoader('Connecting\u2026', 3000)
        .then(function () {
          $('codeSub').textContent = 'We sent a 6-digit code to ' + phoneValue + '.';
          $('code').value = '';
          $('msgCode').textContent = '';
          startVerifyTimers();
          showStep('stepCode');
          patchAuth({ phoneValue: phoneValue, code: '' });
          return showLoaderWhile('Sending code\u2026', api, 2000);
        })
        .then(function () { hideLoader(); phoneOtp.focus(); })
        .catch(function (e) { hideLoader(); clearInterval(vsTimer); showStep('stepPhone'); $('msgPhone').textContent = e.message; })
        .then(function () { updateNext(); });
    });
        /* ---------- "Didn't receive code?" sheet ---------- */
    /* Seconds an option stays locked after it is used.
       SMS: 1st send (initial) -> wait 60s, 2nd send -> wait 24h.
       Missed call / voice call: 3 uses each, wait CALL_WAIT between uses, 24h after the 3rd. */
      SMS_WAIT = 60;
      CALL_WAIT = 74;
      LOCK_WAIT = 86400;
      SMS_MAX = 2;
      CALL_MAX = 3;
      vsLeft = { sms: 0, missed: 0, voice: 0 };
      vsCount = { sms: 0, missed: 0, voice: 0 };
      vsSel = null;
      vsTimer = null;
      $('btnDidnt').addEventListener('click', function () { vsSel = null; vsRender(); $('vsheet').classList.remove('hidden'); });
      $('vsBack').addEventListener('click', function () { $('vsheet').classList.add('hidden'); });
      document.querySelectorAll('.vs-opt').forEach(function (o) {
      o.addEventListener('click', function () {
        var m = o.getAttribute('data-m');
        if (vsLeft[m] > 0) return;
        vsSel = m; vsRender();
      });
    });
      $('vsGo').addEventListener('click', function () {
      var method = vsSel;
      if (!method) return;
      $('vsheet').classList.add('hidden');
      $('msgCode').textContent = '';
      sendCodeFlow({ phone: phoneValue, method: method })
        .then(function () {
          vsCount[method]++;
          vsLeft[method] = vsWaitFor(method);
          vsSel = null; vsRender(); persistVs();
          phoneOtp.reset(); phoneOtp.focus();
        })
        .catch(function (e) { hideLoader(); $('msgCode').textContent = e.message; });
    });
      resendTimer = null;
      PEND_KEY = 'zaply_pending_email';
      curUser = null;
        /* phone code */
      phoneVerifying = false;
      phoneOtp = makeOtp('code', 'otp', doVerify);
        /* email */
      emailValue = '';
      EMAIL_DELAY = 7000;
      emailOk = function (e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); };
      $('email').addEventListener('input', function () {
      $('btnEmail').disabled = !emailOk(this.value.trim());
      $('msgEmail').textContent = '';
    });
      $('email').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !$('btnEmail').disabled) $('btnEmail').click(); });
      $('btnEmail').addEventListener('click', function () {
      var btn = $('btnEmail');
      emailValue = $('email').value.trim().toLowerCase();
      $('msgEmail').textContent = '';
      busy(btn, true, 'Next');
      showLoaderWhile('Verifying\u2026', emailSend(emailValue), 3000)
        .then(function () {
          hideLoader();
          showEmailCodeStep(emailValue);
        })
        .catch(function (e) { hideLoader(); $('msgEmail').textContent = e.message; })
        .then(function () { busy(btn, false, 'Next'); $('btnEmail').disabled = !emailOk($('email').value.trim()); });
    });
      emailVerifying = false;
      emailOtp = makeOtp('code2', 'otp2', doEmailVerify);
      $('code').addEventListener('input', function () { patchAuth({ code: $('code').value }); });
      $('code2').addEventListener('input', function () { patchAuth({ code2: $('code2').value }); });
      $('email').addEventListener('input', function () { patchAuth({ email: $('email').value }); });
      $('name').addEventListener('input', function () { patchAuth({ name: $('name').value }); });
      $('btnEmailResend').addEventListener('click', function () {
      $('msgEmailCode').textContent = '';
      showLoaderWhile('Sending\u2026', emailSend(emailValue), 1500)
        .then(function () { hideLoader(); $('msgEmailCode').style.color = '#21c063'; $('msgEmailCode').textContent = 'A new code was sent.'; startResendTimer(180); emailOtp.reset(); emailOtp.focus(); })
        .catch(function (e) { hideLoader(); $('msgEmailCode').style.color = ''; $('msgEmailCode').textContent = e.message; });
    });
      $('btnEmailSkip').addEventListener('click', function () {
      try { localStorage.setItem('zaply_email_skip', '1'); } catch (e) {}
      clearPending();
      afterAuth(curUser || {});
    });
      $('btnEmailBack').addEventListener('click', function () { clearPending(); showStep('stepEmail'); });
      $('btnBack').addEventListener('click', function () { showStep('stepPhone'); });
      $('btnName').addEventListener('click', function () {
      var btn = $('btnName');
      $('msgName').textContent = '';
      busy(btn, true, 'Saving...');
      call('profile', { name: $('name').value })
        .then(function (res) { startApp(res.user); })
        .catch(function (e) { $('msgName').textContent = e.message; })
        .then(function () { busy(btn, false, 'Continue'); });
    });
      $('btnLogout').addEventListener('click', function () {
      unsubPush(); try { if (window.ZanplyNative) { var ft = ZanplyNative.fcmToken(); if (ft) chatCall('fcmunreg', { ftoken: ft }).catch(function () {}); try { ZanplyNative.clearChatKeys(); } catch (x) {} } } catch (e) {}
      call('logout').catch(function () {}).then(function () {
        clearToken();
        try { ['zaply_email_skip', 'zaply_user', 'zaply_chats', 'zaply_out', 'zaply_screen', 'zaply_myprof'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
        showWelcome();
      });
    });
    }

/* ---------- Screen markup ----------
   The HTML of this feature's screens. index.html calls zAuthHtml(n) at the exact place each screen sits in the page,
   and the markup is written there while the page is being parsed, so the page is built exactly as before. */
var ZAUTH_HTML = [
/* welcomeView */ String.raw`<div id="welcomeView" class="welcome hidden">
      <div class="w-top">
        <svg class="w-logo" viewBox="0 0 96 96" fill="none" aria-label="Zanply">
          <defs>
            <linearGradient id="zBg" x1="12" y1="6" x2="84" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0" stop-color="#3ddc84"/>
              <stop offset="1" stop-color="#0e8f47"/>
            </linearGradient>
          </defs>
          <clipPath id="zClip"><rect x="4" y="4" width="88" height="88" rx="26"/></clipPath>
          <rect x="4" y="4" width="88" height="88" rx="26" fill="url(#zBg)"/>
          <path d="M4 34C20 22 44 12 92 14v-2A26 26 0 0 0 66 4H30A26 26 0 0 0 4 30Z" fill="#fff" opacity=".12" clip-path="url(#zClip)"/>
          <path d="M24 26H72V37L41 59H72V70H24V59L55 37H24Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="w-bottom">
        <h1>Welcome to Zanply</h1>
        <p class="w-terms">Read our <a href="#">Privacy Policies</a>. Tap "Next" to accept our <a href="https://zaply-gamma.vercel.app/terms" target="_blank" rel="noopener">Terms of Service</a>.</p>
        <div class="w-lang">
          <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20M4 7h16M4 17h16"/></svg>
          <select id="lang" aria-label="Language"></select>
        </div>
        <button class="w-btn" id="btnAgree">Next</button>
        <button class="w-install" id="btnInstall">Download app</button>
        <p class="w-help hidden" id="installHelp"></p>
      </div>
    </div>`,
/* loader */ String.raw`<div id="loader" class="ld hidden"><div class="ld-box"><div class="ld-spin" id="ldSpin"></div><div class="ld-ok hidden" id="ldOk"><svg viewBox="0 0 24 24" fill="none" stroke="#21c063" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><b id="ldText">Connecting…</b></div></div>`,
/* confirmBox */ String.raw`<div id="confirmBox" class="cf hidden">
      <div class="cf-box">
        <p>Is this phone number correct?</p>
        <b id="confirmNum"></b>
        <div class="cf-btns"><button id="btnConfirmNo">No</button><button id="btnConfirmYes">Yes</button></div>
      </div>
    </div>`,
/* vsheet */ String.raw`<div id="vsheet" class="vs hidden">
      <div class="vs-back" id="vsBack"></div>
      <div class="vs-panel">
        <div class="vs-handle"></div>
        <h3>Choose how to verify</h3>
        <div class="vs-opt locked" data-m="sms">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M8 12h.01M12 12h.01M16 12h.01"/></svg>
          <div class="vs-t"><span>Receive new SMS</span><small></small></div>
          <i class="vs-r"></i>
        </div>
        <div class="vs-opt locked" data-m="missed">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L7 17"/><path d="M7 9v8h8"/></svg>
          <div class="vs-t"><span>Missed call</span><small></small></div>
          <i class="vs-r"></i>
        </div>
        <div class="vs-opt locked" data-m="voice">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>
          <div class="vs-t"><span>Voice call</span><small></small></div>
          <i class="vs-r"></i>
        </div>
        <button id="vsGo" disabled>Continue</button>
      </div>
    </div>`,
/* authView */ String.raw`<div id="authView" class="auth hidden">
      <div class="card">

        <div id="stepPhone">
          <div id="addAcctNote" class="hidden" style="background:var(--card);border:1px solid var(--border);border-radius:12px;padding:12px 14px;margin-bottom:12px;font-size:14px;line-height:1.5"><b>Enter your number to add another account.</b><br>An OTP is needed, because you are creating another account.<br><button id="addAcctBack" style="margin-top:8px">Back to my account</button></div>
          <h2>Enter your phone number</h2>
          <div class="sub">Zanply will need to verify your phone number. Carrier charges may apply.</div>
          <button class="country-btn" id="btnCountry"><span id="cName">Choose a country</span></button>
          <div class="phone-row">
            <div class="dial-wrap"><span>+</span><input id="dial" type="text" inputmode="numeric" maxlength="4" value="" autocomplete="off" aria-label="Country code"></div>
            <input id="phone" type="tel" inputmode="tel" placeholder="Phone number" autocomplete="off">
          </div>
          <div class="msg" id="msgPhone"></div>
          <button class="primary" id="btnSend" disabled>Next</button>
        </div>

        <div id="stepCode" class="hidden">
          <h2>Enter the code</h2>
          <div class="sub" id="codeSub">We sent a 6-digit code.</div>
          <div class="otp" id="otp">
            <div class="otp-box"></div><div class="otp-box"></div><div class="otp-box"></div><div class="otp-box"></div><div class="otp-box"></div><div class="otp-box"></div>
            <input id="code" class="code otp-in" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" aria-label="6-digit code">
          </div>
          <div class="msg" id="msgCode" style="text-align:center"></div>
          <button class="link" id="btnDidnt">Didn't receive code?</button>
          <button class="link" id="btnBack">Change number</button>
        </div>

        <div id="stepEmail" class="hidden">
          <h2>Add your email</h2>
          <div class="sub">Your email is used to recover your chats and your account if you lose your phone or change your number. We'll send a 6-digit code to confirm it.</div>
          <input id="email" type="email" inputmode="email" placeholder="you@example.com" autocomplete="email" autocapitalize="off" style="margin-top:24px">
          <div class="msg" id="msgEmail"></div>
          <button class="primary" id="btnEmail" disabled>Next</button>
          <button class="link" id="btnEmailSkip">Skip</button>
        </div>

        <div id="stepEmailCode" class="hidden">
          <h2 class="long" id="emailCodeTitle"></h2>
          <div class="otp" id="otp2">
            <div class="otp-box"></div><div class="otp-box"></div><div class="otp-box"></div><div class="otp-box"></div><div class="otp-box"></div><div class="otp-box"></div>
            <input id="code2" class="code otp-in" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" aria-label="6-digit email code">
          </div>
          <div class="msg" id="msgEmailCode" style="text-align:center"></div>
          <div class="didnt">Didn't receive the code?</div>
          <button class="link" id="btnEmailResend" disabled>Resend code in 3:00</button>
          <button class="link" id="btnEmailBack">Change email</button>
        </div>

        <div id="stepName" class="hidden">
          <h2>Your name</h2>
          <div class="sub">This is how you'll appear in the app.</div>
          <input id="name" type="text" maxlength="50" placeholder="Your name" autocomplete="name">
          <div class="msg" id="msgName"></div>
          <button class="primary" id="btnName">Continue</button>
        </div>

      </div>
    </div>`
];
function zAuthHtml(n) { document.write(ZAUTH_HTML[n]); }
