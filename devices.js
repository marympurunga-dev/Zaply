/* devices.js - Devices: the Devices page, linked devices, add a device, the device code and the device QR, plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zDevicesBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules in this part: any styles it needs are written by the code below when it runs. */

/* ===== devices code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 2 (was lines 4103-4119 of the main script) ---------- */
    /* ---------- Devices ---------- */
    function openDevices() {
      zOpenPage('Devices', function (b) {
        var ua = navigator.userAgent || '', model = (/Android[^;]*;\s*([^;)]+?)(?:\sBuild|[;)])/.exec(ua) || [])[1] || '', os = /Android/i.test(ua) ? 'Android' : /iPhone|iPad|iPod/i.test(ua) ? 'iOS' : /Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'macOS' : /Linux/i.test(ua) ? 'Linux' : 'Unknown';
        var br = /SamsungBrowser/i.test(ua) ? 'Samsung Internet' : /Edg\//i.test(ua) ? 'Edge' : /Firefox/i.test(ua) ? 'Firefox' : /Chrome/i.test(ua) ? 'Chrome' : /Safari/i.test(ua) ? 'Safari' : 'Browser';
        var inst = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
        var art = mk('div', 'zdev'); art.appendChild(deviceArt()); b.appendChild(art);
        b.appendChild(mk('div', 'zsec', 'This device'));
        zrow2(b, 'device', (model && model.length < 40 ? model : os) + ' \u2022 ' + os, 'Zanply app \u2022 Active now', function () {});
        b.appendChild(mk('div', 'zsec', 'Accounts on this device'));
        var cur = getToken(), accts = getAccts();
        if (!accts.length) zrow2(b, 'account', 'Your account', 'Signed in', function () {});
        accts.forEach(function (x) { zrow2(b, 'account', x.n, x.t === cur ? 'Current account' : 'Tap to switch', function () { if (x.t === cur) return; setToken(x.t); try { ['zaply_user', 'zaply_chats'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {} location.reload(); }); });
        b.appendChild(mk('div', 'zsec', 'Other devices'));
        zrow2(b, 'add', 'Link a device', 'Use one account on 2 devices', function () { openAddDevice(); });
        b.appendChild(mk('div', 'zfoot', 'If you see an account or device here that isn\u2019t yours, log out and change your two-step verification PIN.'));
      });
    }

    /* ---------- part 2 of 2 (was lines 8533-8606 of the main script) ---------- */
    /* ---------- Devices ---------- */
    function deviceArt() {
      var d = mk('div'); d.innerHTML = '<svg viewBox="0 0 300 150" width="280" height="140" role="img" aria-label="A message moving from a phone to a laptop">' +
        '<rect x="14" y="30" width="52" height="96" rx="9" fill="none" stroke="#128c7e" stroke-width="4"/><rect x="24" y="44" width="32" height="8" rx="4" fill="#21c063"/><rect x="24" y="58" width="22" height="8" rx="4" fill="#9ad9b3"/>' +
        '<rect x="188" y="34" width="96" height="64" rx="6" fill="none" stroke="#128c7e" stroke-width="4"/><path d="M176 108h120l-8 12H184z" fill="#128c7e"/>' +
        '<rect x="198" y="48" width="46" height="8" rx="4" fill="#21c063"><animate attributeName="width" values="0;0;46;46" keyTimes="0;.4;.7;1" dur="2.4s" repeatCount="indefinite"/></rect><rect x="198" y="64" width="30" height="8" rx="4" fill="#9ad9b3"><animate attributeName="width" values="0;0;0;30" keyTimes="0;.5;.75;1" dur="2.4s" repeatCount="indefinite"/></rect>' +
        '<g class="zbub"><rect x="70" y="58" width="30" height="20" rx="7" fill="#21c063"/><circle cx="80" cy="68" r="2.4" fill="#fff"/><circle cx="85" cy="68" r="2.4" fill="#fff"/><circle cx="90" cy="68" r="2.4" fill="#fff"/></g>' +
        '<g class="zbub" style="animation-delay:.8s"><rect x="70" y="58" width="30" height="20" rx="7" fill="#1aa1d8"/></g></svg>';
      return d;
    }
    function openLinked() {
      zOpenPage('Devices', function (b) {
        var w = mk('div', 'zdev'); b.appendChild(w); w.appendChild(deviceArt());
        w.appendChild(mk('h2', '', 'Use Zanply on desktop'));
        w.appendChild(mk('p', '', 'You can link other devices to this account, including Windows, Mac and Web.'));
        var a = mk('button', 'gbtn', 'Add device'); a.style.cssText += ';margin-top:22px;background:#21c063'; a.addEventListener('click', openAddDevice); w.appendChild(a);
      });
    }
    function openAddDevice() {
      zOpenPage('Add device', function (b) {
        var w = mk('div', 'zdev'); b.appendChild(w); w.appendChild(deviceArt());
        w.appendChild(mk('p', '', 'On your computer, open the link below, enter your email or phone number, then choose \u201cRequest code\u201d or \u201cRequest QR code\u201d.'));
        var lnk = mk('a', '', DEVICE_LINKS[0]); lnk.href = DEVICE_LINKS[0]; lnk.target = '_blank'; lnk.rel = 'noopener'; lnk.style.cssText = 'display:block;word-break:break-all;color:#21c063;font-weight:600;margin:6px 0 4px'; w.appendChild(lnk);
        var cp = mk('button', '', 'Copy link'); cp.style.marginBottom = '8px'; cp.addEventListener('click', function () { if (navigator.clipboard) navigator.clipboard.writeText(DEVICE_LINKS[0]).then(function () { toast('Link copied', true); }); else toast(DEVICE_LINKS[0]); }); w.appendChild(cp);
        var c = mk('button', 'gbtn', 'Add device with Code'), q = mk('button', 'gbtn', 'Scan QR to add device'); c.style.cssText += ';margin-top:20px;background:#21c063'; q.style.cssText += ';margin-top:12px;background:#21c063';
        c.addEventListener('click', openDeviceCode); q.addEventListener('click', openDeviceQR); w.appendChild(c); w.appendChild(q);
      });
    }
    /* pairing is not built on the server yet, so this says so plainly instead of pretending */
    function linkingBoard(code) {
      wboard(function (d, close) {
        d.appendChild(mk('div', 'zspin')); var t = mk('div', '', 'Linking device'); t.style.fontWeight = '600'; d.appendChild(t);
        function show(ok, h, msg) {
          d.innerHTML = ''; var hh = mk('div', '', (ok ? '\u2713 ' : '') + h); hh.style.cssText = 'font-size:17px;font-weight:600;margin-bottom:6px;color:' + (ok ? '#21c063' : 'inherit'); d.appendChild(hh);
          d.appendChild(mk('div', '', msg)).style.opacity = '.7';
          var ok2 = mk('button', 'primary', 'OK'); ok2.style.cssText = 'width:100%;margin-top:16px'; ok2.addEventListener('click', function () { close(); if (ok) { try { closeOv(); closeOv(); } catch (e) {} } }); d.appendChild(ok2);
        }
        chatCall('link_approve', { code: code }).then(function () { show(true, 'Device linked successfully', 'Your computer or browser is now signed in to this account.'); })
          .catch(function (e) { show(false, 'Couldn\u2019t link the device', (e && e.message) || 'Something went wrong. Check your internet and try again.'); });
      });
    }
    function openDeviceCode() {
      zOpenPage('Enter code to link a device', function (b) {
        var w = mk('div'); w.style.padding = '12px 20px'; b.appendChild(w); w.appendChild(mk('div', 'sub', 'Enter the 6-digit code shown on your desktop or web screen.'));
        var row = mk('div', 'zcode'), ins = []; w.appendChild(row);
        var go = mk('button', 'gbtn zgrey', 'Add device'); go.disabled = true;
        function val() { return ins.map(function (i) { return i.value; }).join(''); }
        function sync() { var ok = val().length === 6; go.disabled = !ok; go.classList.toggle('zgrey', !ok); go.classList.toggle('zgreen', ok); }
        for (var i = 0; i < 6; i++) (function (n) {
          var x = document.createElement('input'); x.type = 'text'; x.inputMode = 'numeric'; x.maxLength = 1; x.setAttribute('autocomplete', 'one-time-code'); x.setAttribute('aria-label', 'Digit ' + (n + 1)); ins.push(x); row.appendChild(x);
          x.addEventListener('input', function () { x.value = x.value.replace(/\D/g, '').slice(0, 1); if (x.value && n < 5) ins[n + 1].focus(); sync(); });
          x.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !x.value && n > 0) { ins[n - 1].focus(); ins[n - 1].value = ''; sync(); } });
          x.addEventListener('paste', function (e) { var t = ((e.clipboardData || window.clipboardData).getData('text') || '').replace(/\D/g, '').slice(0, 6); if (!t) return; e.preventDefault(); for (var k = 0; k < 6; k++) ins[k].value = t[k] || ''; ins[Math.min(t.length, 5)].focus(); sync(); });
        })(i);
        w.appendChild(go); setTimeout(function () { ins[0].focus(); }, 100);
        go.addEventListener('click', function () { var cd = val(); if (cd.length === 6) needNet(function () { linkingBoard(cd); }); });
      });
    }
    function openDeviceQR() {
      var stream = null, stopped = false;
      function stop() { stopped = true; if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } }
      zOpenPage('Scan QR code', function (b) {
        b.style.cssText += ';display:flex;flex-direction:column;background:#000';
        var v = document.createElement('video'); v.autoplay = true; v.muted = true; v.setAttribute('playsinline', ''); v.style.cssText = 'width:100%;flex:1;min-height:0;object-fit:cover';
        var m = mk('div'); m.style.cssText = 'color:#fff;text-align:center;padding:16px 20px 26px'; m.textContent = 'Point your camera at the QR code on your desktop or web screen.';
        b.appendChild(v); b.appendChild(m);
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { m.textContent = 'This phone cannot open the camera here.'; return; }
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(function (s) {
          if (stopped) { s.getTracks().forEach(function (t) { t.stop(); }); return; } stream = s; v.srcObject = s;
          if (!('BarcodeDetector' in window)) { m.textContent = 'QR scanning is not supported on this phone yet. Use "Add device with Code" instead.'; return; }
          var det = new BarcodeDetector({ formats: ['qr_code'] });
          (function tick() { if (stopped) return; det.detect(v).then(function (r) { if (r && r.length) { var raw = String(r[0].rawValue || ''), mm = /^zanply-link:[a-f0-9]+:(\d{6})$/.exec(raw); if (!mm) { m.textContent = 'That is not a Zanply link code. Scan the QR code on desktop.html.'; setTimeout(tick, 1200); return; } stop(); closeOv(); needNet(function () { linkingBoard(mm[1]); }); } else setTimeout(tick, 300); }).catch(function () { setTimeout(tick, 500); }); })();
        }).catch(function () { m.textContent = 'Camera is not allowed. Turn on Camera for Zanply in your phone settings.'; });
      }, stop);
    }
