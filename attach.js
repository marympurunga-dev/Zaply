/* attach.js - Attach sheet: the camera / gallery / files sheet and the plus button that open from the composer.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zAttachBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== attach styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zAttachCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZATTACH_CSS = [
String.raw`.attsheet .ath{width:40px;height:5px;border-radius:3px;background:rgba(255,255,255,.22);margin:0 auto 16px}
.attsheet .attgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.attsheet .attgrid button{display:flex;flex-direction:column;align-items:center;gap:8px;background:none;border:0;border-radius:14px;color:#fff;padding:8px 2px}
.attsheet .atic{width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff}
.attsheet .atic svg{width:28px;height:28px}
.attsheet .atl{font-size:14px;font-weight:600}`,
String.raw`html.islight .attsheet .attgrid button{color:#111b21}
html.islight .attsheet .ath{background:rgba(0,0,0,.2)}`,
String.raw`.attsheet .ath{margin-bottom:10px}
.attsheet .att-title{font-size:16px;font-weight:700;text-align:center;margin:0 0 14px;letter-spacing:.2px}
.attsheet .attgrid button{min-height:88px;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .12s,transform .12s}
.attsheet .attgrid button:active{background:rgba(255,255,255,.09);transform:scale(.95)}
.attsheet .attgrid button:focus-visible{outline:2px solid #4d9bff;outline-offset:2px}
.attsheet .atic{box-shadow:0 2px 8px rgba(0,0,0,.25)}
html.islight .attsheet .attgrid button:active{background:rgba(0,0,0,.07)}`,
String.raw`html body .attsheet{max-height:85vh;max-height:85dvh;overflow-y:auto;box-sizing:border-box}`
];
function zAttachCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-attach', n); s.textContent = ZATTACH_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== attach code (was in the main script of index.html) ===== */

/* The code of this part used to sit inside the big message-features function of the main script. It is moved here unchanged; the values it needs from
   that function are passed in as arguments, and the ones the rest of that function needs are handed back. index.html calls it at the exact place the code was. */
function zAttachInner(sheet, ico, P) {
  'use strict';
  function chatCamera() {
    camChat = openWith;
    function native() { camChat = openWith; $('fileCam').click(); }   /* the phone's own camera app (or a file chooser on a computer) */
    function live() {
      window.zOpenCamera(function (f) {
        try { var dt = new DataTransfer(); dt.items.add(f); $('fileCam').files = dt.files; $('fileCam').dispatchEvent(new Event('change')); }
        catch (e) { toast('Could not use the photo'); }
      }, 'environment');
    }
    if (!(window.zOpenCamera && navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { native(); return; }
    /* if the in-app camera cannot work (permission blocked, or no camera on this computer) use the native picker instead of a dead screen */
    var blocked = (navigator.permissions && navigator.permissions.query) ? navigator.permissions.query({ name: 'camera' }).then(function (s) { return s.state === 'denied'; }, function () { return false; }) : Promise.resolve(false);
    var hasCam = navigator.mediaDevices.enumerateDevices ? navigator.mediaDevices.enumerateDevices().then(function (d) { return d.some(function (x) { return x.kind === 'videoinput'; }); }, function () { return true; }) : Promise.resolve(true);
    Promise.all([blocked, hasCam]).then(function (r) { if (r[0] || !r[1]) native(); else live(); }, live);
  }
  Array.prototype.forEach.call($('plusMenu').querySelectorAll('button'), function (b) { var a = b.getAttribute('data-a'); if (a !== 'ai' && a !== 'loc') b.remove(); });
  $('btnCamera').addEventListener('click', function (e) {
    e.stopImmediatePropagation(); if (!openWith) return; camChat = openWith; $('plusMenu').classList.add('hidden');
    sheet(function (d, close) {
      var pill = mk('div', 'v3pill');
      [['Gallery', P.img, 'fileImg'], ['Camera', P.cam, 'fileCam'], ['Files', P.file, 'fileAny']].forEach(function (x) {
        var b = mk('button'); b.innerHTML = ico(x[1]) + '<span>' + x[0] + '</span>'; b.addEventListener('click', function () { close(); camChat = openWith; if (x[2] === 'fileCam') chatCamera(); else $(x[2]).click(); }); pill.appendChild(b);
      }); d.appendChild(pill);
    });
  }, true);
  /* paperclip: Gallery / Camera / Files / Location, in a panel that takes the keyboard's place under the message box */
  var kbH = 0, closePanel = null;
  var vv = window.visualViewport, fullH = window.innerHeight;
  function measure() { var h = vv ? vv.height : window.innerHeight; fullH = Math.max(fullH, h); if (fullH - h > 150) kbH = Math.round(fullH - h); }
  (vv || window).addEventListener('resize', measure);
  var css = document.createElement('style');
  css.textContent = '#zkbAttach{flex:none;box-sizing:border-box;overflow-y:auto;position:relative;z-index:6;background:#111b21;border-radius:22px 22px 0 0;padding:10px 8px}' +
    '#zkbAttach .ath{width:40px;height:5px;border-radius:3px;background:rgba(127,127,127,.6);margin:0 auto 14px}' +
    '#zkbAttach .kbg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}' +
    '#zkbAttach button{display:flex;flex-direction:column;align-items:center;gap:8px;background:none;border:0;padding:4px 0;color:#c5ced3;font-size:14px;font-weight:600}' +
    '#zkbAttach button i{display:flex;align-items:center;justify-content:center;width:64px;height:40px;border-radius:22px;border:1px solid rgba(127,127,127,.35)}' +
    '#zkbAttach button svg{width:24px;height:24px}' +
    '#zkbAttach .kbm{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin-top:14px}' +
    '#zkbAttach .kbm button{display:block;position:relative;border-radius:4px!important;width:100%;height:auto;margin:0;padding:0;aspect-ratio:1;overflow:hidden}#zkbAttach .kbm img{width:100%;height:100%;border-radius:4px!important;margin:0;object-fit:cover;display:block}' +
    '#zkbAttach .kbm .kbt{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:6px;padding:14px 7px 5px;color:#fff;font-size:13px;line-height:16px;background:linear-gradient(transparent,rgba(0,0,0,.65));pointer-events:none}' +
    '#zkbAttach .kbm .kbt svg{width:17px;height:17px}' +
    '#zkbAttach .kbm .kba{grid-column:1/-1;aspect-ratio:auto;padding:10px;color:#1d8bff}' +
    '#zkbAttach{touch-action:none;overflow:hidden}#zkbAttach .kbh{display:flex;align-items:center;justify-content:space-between;height:0;opacity:0;overflow:hidden;position:sticky;top:-10px;z-index:2;background:inherit;font-size:19px;color:#e9edef}' +
    '#zkbAttach .kbg{overflow:hidden}' +
    '#zkbAttach.float{position:fixed;left:0;right:0;bottom:0;z-index:60;will-change:transform;transition:transform .28s cubic-bezier(.2,.8,.2,1),box-shadow .28s}' +
    '#zkbAttach.float .kbg,#zkbAttach.float .kbh{transition:height .28s cubic-bezier(.2,.8,.2,1),opacity .28s}' +
    '#zkbAttach.float.drag,#zkbAttach.float.drag .kbg,#zkbAttach.float.drag .kbh{transition:none}' +
    '#zkbAttach.big{overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y}' +
    '#zkbAttach.big .kbm{margin-top:0}#zkbAttach .kbh .kbx{width:44px;height:36px;justify-content:center;font-size:20px}' +
    'html.islight #zkbAttach .kbh{color:#111b21}' +
    '#zkbAttach .kbm button{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#zkbAttach .kbm img{pointer-events:none}' +
    '#zkbAttach .kbm button[data-n] img{opacity:.55}#zkbAttach .kbm button[data-n]::before{content:attr(data-n);position:absolute;z-index:1;top:6px;right:6px;width:26px;height:26px;border-radius:50%;background:#e92a6b;color:#fff;font:700 14px/26px sans-serif;text-align:center}' +
    '#zkbBar{position:fixed;left:0;right:0;bottom:0;z-index:61;display:flex;align-items:center;gap:10px;padding:10px;background:#1f2629}' +
    '#zkbBar input{flex:1;min-width:0;border:0;border-radius:24px;padding:13px 16px;font-size:16px;background:rgba(127,127,127,.22);color:#fff;outline:0}' +
    '#zkbBar .kbsend{position:relative;flex:none;display:flex;align-items:center;justify-content:center;width:50px;height:50px;border:0;border-radius:50%;background:#e92a6b;color:#fff;font-size:20px;padding:0}' +
    '#zkbBar em{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;border-radius:10px;background:#fff;color:#111;font:700 12px/20px sans-serif;font-style:normal}' +
    'html.islight #zkbBar{background:#f0f2f5}html.islight #zkbBar input{color:#111b21;background:#fff}' +
    'html.islight #zkbAttach{background:#fff}html.islight #zkbAttach button{color:#54656f}';
  document.head.appendChild(css);
  /* picked thumbnails go into the same tray as photos picked from the Gallery button */
  function readPicked(N, m) {
    try {
      var r = N.readMedia(m.id, m.v); if (!r) return null;
      var o = JSON.parse(r), bin = atob(o.data), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new File([bytes], o.name, { type: o.type });
    } catch (e) { return null; }
  }
  /* picked photos open in the photo editor first, one after another, and are sent from there. The editor is for photos only,
     so videos wait in the attachment tray above the message box. */
  function openPicked(N, items, text) {
    var photos = [], vids = new DataTransfer(), bad = 0;
    items.forEach(function (m) { var f = readPicked(N, m); if (!f) bad++; else if (m.v) vids.items.add(f); else photos.push(f); });
    if (bad) toast('Some files are too large or could not be opened. Use Gallery for those.');
    if (vids.files.length) { $('fileImg').files = vids.files; $('fileImg').dispatchEvent(new Event('change')); }
    if (!photos.length) {
      if (text && vids.files.length) { $('msgInput').value = text; $('msgInput').dispatchEvent(new Event('input', { bubbles: true })); }
      return;
    }
    openEditor(photos.shift(), openWith, function () { setTimeout(function () { if (text) $('cedCap').value = text; }, 0); });
    cedQ = photos;   /* the editor opens the next one after each send; closing it drops the rest */
  }
  /* long press a thumbnail to select several: taps then add or remove, with numbers, a caption box and one send button */
  function multiSelect(N, d, leave) {
    var sel = [], MAX = 10;   /* the attachment tray takes up to 10 */
    var bar = mk('div'), cap = mk('input'), send = mk('button', 'kbsend');
    bar.id = 'zkbBar'; cap.type = 'text'; cap.placeholder = 'Add a caption\u2026'; cap.setAttribute('aria-label', 'Caption');
    send.type = 'button'; send.setAttribute('aria-label', 'Next');
    bar.appendChild(cap); bar.appendChild(send);
    function paint() {
      sel.forEach(function (x, i) { x.b.setAttribute('data-n', String(i + 1)); });
      send.innerHTML = '<span>\u27A4</span><em>' + sel.length + '</em>';
      if (sel.length) d.parentNode.appendChild(bar); else bar.remove();
      d.style.paddingBottom = sel.length ? '84px' : '';
    }
    function toggle(m, b) {
      var i = sel.map(function (x) { return x.b; }).indexOf(b);
      if (i >= 0) { sel.splice(i, 1); b.removeAttribute('data-n'); }
      else if (sel.length >= MAX) { toast('Up to ' + MAX + ' items at a time'); return; }
      else sel.push({ m: m, b: b });
      paint();
    }
    send.addEventListener('click', function () {
      var items = sel.map(function (x) { return x.m; }), text = cap.value.trim();
      leave(); camChat = openWith;
      openPicked(N, items, text);
    });
    return {
      reset: function () { sel = []; cap.value = ''; bar.remove(); d.style.paddingBottom = ''; },
      bind: function (m, b) {
        var timer = 0, held = false, x0 = 0, y0 = 0;
        function stop() { clearTimeout(timer); }
        b.addEventListener('pointerdown', function (e) {
          held = false; x0 = e.clientX; y0 = e.clientY; stop();
          timer = setTimeout(function () { held = true; if (!b.hasAttribute('data-n')) toggle(m, b); }, 450);
        });
        b.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10) stop(); });
        b.addEventListener('pointerup', stop); b.addEventListener('pointercancel', stop); b.addEventListener('pointerleave', stop);
        b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        b.addEventListener('click', function () {
          if (held) { held = false; return; }
          if (sel.length) { toggle(m, b); return; }
          leave(); camChat = openWith; openPicked(N, [m], '');
        });
      }
    };
  }
  /* the sheet follows the finger between small and full screen, then glides to the nearer position */
  function bigOnSwipe(d, strip, leave) {
    var head = mk('div', 'kbh'), x = mk('button', 'kbx', '\u2715');
    x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', leave);
    head.appendChild(x); head.appendChild(mk('b', '', 'Recents'));
    var all = mk('button', 'kbx'); all.type = 'button'; all.setAttribute('aria-label', 'Open gallery'); all.innerHTML = ico(P.img);
    all.addEventListener('click', function () { leave(); camChat = openWith; $('fileImg').click(); });
    head.appendChild(all); d.insertBefore(head, strip);

    var grid = d.querySelector('.kbg'), ath = d.querySelector('.ath');
    var small = parseInt(d.style.height, 10) || 290, gridH = grid.offsetHeight, full = 0, shown = 0;
    /* the sheet floats over the screen; this empty block keeps the message box where it was */
    var gap = mk('div', 'kbgap'); gap.style.cssText = 'flex:none;height:' + small + 'px';
    d.parentNode.insertBefore(gap, d); d.classList.add('float');
    function measureFull() { full = Math.max(small, window.innerHeight - 72); d.style.height = full + 'px'; }
    /* h = how much of the sheet is on screen */
    function show(h) {
      shown = h;
      var p = full > small ? Math.min(1, Math.max(0, (h - small) / (full - small))) : 0;
      d.style.transform = 'translate3d(0,' + Math.max(0, full - h) + 'px,0)';
      d.style.boxShadow = '0 0 0 100vmax rgba(0,0,0,' + (0.55 * p).toFixed(3) + ')';
      grid.style.height = (gridH * (1 - p)) + 'px'; grid.style.opacity = 1 - p;
      head.style.height = (54 * p) + 'px'; head.style.opacity = p;
    }
    function settle(big) {
      d.classList.remove('drag'); d.classList.toggle('big', big);
      if (!big) d.scrollTop = 0;
      show(big ? full : small);
    }
    function dismiss() {
      d.classList.remove('drag', 'big'); show(0);
      setTimeout(leave, 240);
    }
    measureFull(); d.classList.add('drag'); show(0); void d.offsetHeight; settle(false);   /* slides up when it opens */
    function onResize() { if (!d.isConnected) { window.removeEventListener('resize', onResize); return; } measureFull(); show(d.classList.contains('big') ? full : small); }
    window.addEventListener('resize', onResize);

    var y0 = null, x0 = 0, from = 0, dragging = false, path = [];
    d.addEventListener('touchstart', function (e) {
      if (e.touches.length > 1 || e.target.closest('input')) { y0 = null; return; }
      var t = e.touches[0]; y0 = t.clientY; x0 = t.clientX; path = [{ y: y0, t: e.timeStamp }]; dragging = false;
    }, { passive: true });
    d.addEventListener('touchmove', function (e) {
      if (y0 === null) return;
      var t = e.touches[0], dy = t.clientY - y0;
      if (!dragging) {
        var big = d.classList.contains('big');
        if (Math.abs(dy) < 6 || Math.abs(dy) < Math.abs(t.clientX - x0)) return;
        if (big && (dy < 0 || d.scrollTop > 0)) { y0 = null; return; }   /* the photos scroll as usual */
        dragging = true; y0 = t.clientY; dy = 0; from = shown; d.classList.add('drag');
      }
      if (e.cancelable) e.preventDefault();
      path.push({ y: t.clientY, t: e.timeStamp });
      while (path.length > 2 && e.timeStamp - path[0].t > 100) path.shift();   /* only the last moment counts towards a flick */
      show(Math.min(full, Math.max(0, from - dy)));
    }, { passive: false });
    function release(e) {
      if (y0 === null || !dragging) { y0 = null; return; }
      y0 = null; dragging = false;
      var a = path[0], z = path[path.length - 1], flick = e.timeStamp - z.t < 90 && z.t > a.t ? (z.y - a.y) / (z.t - a.t) : 0;   /* px per ms, positive is downwards */
      if (flick < -0.3) settle(true);
      else if (flick > 0.3) { if (shown > small + 20) settle(false); else dismiss(); }
      else if (shown > (small + full) / 2) settle(true);
      else if (shown > small * 0.6) settle(false);
      else dismiss();
    }
    d.addEventListener('touchend', release, { passive: true });
    d.addEventListener('touchcancel', release, { passive: true });
    d.zBig = settle;
    ath.addEventListener('click', function () { settle(!d.classList.contains('big')); });
  }
  function openAttachSheet() {
    if (!openWith) return;
    if (closePanel) { closePanel(); return; }
    camChat = openWith; $('plusMenu').classList.add('hidden'); $('emojiBox').classList.add('hidden');
    measure(); $('msgInput').blur();
    var PIN = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>';
    var d = mk('div'); d.id = 'zkbAttach'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Attach');
    d.style.height = Math.min(kbH || 290, Math.round(window.innerHeight * 0.5)) + 'px';
    d.appendChild(mk('div', 'ath'));
    var g = mk('div', 'kbg');
    function close() {
      if (!closePanel) return;
      closePanel = null; var sb = document.getElementById('zkbBar'); if (sb) sb.remove(); if (d.previousElementSibling && d.previousElementSibling.className === 'kbgap') d.previousElementSibling.remove(); d.remove(); watch.disconnect();
      document.removeEventListener('click', outside, true); $('msgInput').removeEventListener('focus', leave);
    }
    /* closing from inside the app also takes back the history step, so the phone's Back button stays in step */
    function leave() { if (closePanel) closeOv(); }
    function outside(e) { if (!d.contains(e.target) && !e.target.closest('#btnPlus,#zkbBar')) leave(); }
    function add(label, icon, color, fn) {
      var b = mk('button'); b.type = 'button';
      b.innerHTML = '<i style="color:' + color + '">' + icon + '</i><span>' + label + '</span>';
      b.addEventListener('click', function () { leave(); camChat = openWith; fn(); }); g.appendChild(b);
    }
    add('Gallery', ico(P.img), '#1d8bff', function () { $('fileImg').click(); });
    add('Camera', ico(P.cam), '#ff2e74', function () { chatCamera(); });
    add('Files', ico(P.file), '#8b6cff', function () { $('fileAny').click(); });
    add('Location', PIN, '#0fce8f', function () {
      if (window.sendLocation) return window.sendLocation();
      var src = $('plusMenu').querySelector('button[data-a="loc"]'); if (src) src.click();
    });
    d.appendChild(g);
    /* inside the Android app: the newest photos and videos under the buttons (a website cannot read the gallery, so browsers skip this) */
    var N = window.ZanplyNative;
    if (N && N.recentMedia) {
      var strip = mk('div', 'kbm'), asked = false; d.appendChild(strip);
      var next = 0, done = true, multi = multiSelect(N, d, leave);
      /* one batch of thumbnails; the newer app can hand over the whole gallery this way, an older one only the newest 24 */
      function loadMore() {
        var list = [];
        try {
          if (N.mediaPage) { var r = JSON.parse(N.mediaPage(next)); list = r.items; done = r.done || r.next <= next; next = r.next; }
          else { list = JSON.parse(N.recentMedia()); done = true; }
        } catch (e) { done = true; }
        list.forEach(function (m) {
          var b = mk('button', m.v ? 'kbv' : ''); b.type = 'button'; b.setAttribute('aria-label', m.v ? 'Video' : 'Photo');
          var img = mk('img'); img.alt = ''; img.src = 'data:image/jpeg;base64,' + m.t; b.appendChild(img);
          if (m.v) {   /* camera icon and length; older app versions do not send the length */
            var tag = mk('span', 'kbt'), sec = Math.round((m.d || 0) / 1000), hr = Math.floor(sec / 3600), min = Math.floor(sec / 60) % 60;
            tag.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="6" width="13" height="12" rx="2.5"/><path d="M16 10.5 22 7v10l-6-3.5z"/></svg>';
            if (m.d) tag.appendChild(document.createTextNode((hr ? hr + ':' + ('0' + min).slice(-2) : min) + ':' + ('0' + sec % 60).slice(-2)));
            b.appendChild(tag);
          }
          multi.bind(m, b);
          strip.appendChild(b);
        });
      }
      d.addEventListener('scroll', function () {
        if (!done && d.classList.contains('big') && d.scrollTop + d.clientHeight > d.scrollHeight - 400) loadMore();
      }, { passive: true });
      var fill = function () {
        if (!d.isConnected) return;
        strip.textContent = ''; next = 0; done = true; multi.reset();
        var access = N.mediaAccess();
        /* no permission yet: the phone's own permission box opens straight away, and the photos appear once it is allowed */
        if (access === 'none') { if (!asked) { asked = true; N.askMedia(); } return; }
        if (access === 'some') { /* Android's "selected photos only": offer to pick more */
          var more = mk('button', 'kba', 'Choose more photos'); more.type = 'button';
          more.addEventListener('click', function () { N.askMedia(); }); strip.appendChild(more);
        }
        loadMore();
      };
      window.onMediaPerm = fill;
      setTimeout(fill, 320);   /* after the slide-up, so loading thumbnails does not stutter it */
    }
    $('comp').parentNode.insertBefore(d, $('comp').nextSibling);
    if (N && N.recentMedia) bigOnSwipe(d, strip, leave);   /* needs the sheet on screen to measure it */
    var watch = new MutationObserver(function () { if ($('threadView').classList.contains('hidden')) leave(); });
    watch.observe($('threadView'), { attributes: true, attributeFilter: ['class'] });
    closePanel = close; pushOv(close);
    $('msgInput').addEventListener('focus', leave);
    setTimeout(function () { if (closePanel === close) document.addEventListener('click', outside, true); }, 0);
  }
  window.zOpenAttach = openAttachSheet;
  $('btnPlus').addEventListener('click', function (e) { e.stopImmediatePropagation(); openAttachSheet(); }, true);
}
