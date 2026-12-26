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
  /* paperclip: Gallery / Camera / Files / Location. All four feed the existing attachment tray above the composer. */
  function openAttachSheet() {
    if (!openWith || document.querySelector('.v3sheet > .attsheet')) return;
    camChat = openWith; $('plusMenu').classList.add('hidden'); $('emojiBox').classList.add('hidden');
    var PIN = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>';
    sheet(function (d, close) {
      d.className = 'attsheet'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Attach');
      d.appendChild(mk('div', 'ath')); d.appendChild(mk('div', 'att-title', 'Attach'));
      var g = mk('div', 'attgrid');
      function add(label, icon, color, fn) {
        var b = mk('button'); b.type = 'button'; b.setAttribute('aria-label', label);
        b.innerHTML = '<span class="atic" style="background:' + color + '">' + icon + '</span><span class="atl">' + label + '</span>';
        b.addEventListener('click', function () { close(); camChat = openWith; fn(); }); g.appendChild(b);
      }
      add('Gallery', ico(P.img), '#7b5cf0', function () { $('fileImg').click(); });
      add('Camera', ico(P.cam), '#ef5a3c', function () { chatCamera(); });
      add('Files', ico(P.file), '#2f8cf0', function () { $('fileAny').click(); });
      add('Location', PIN, '#1fa855', function () {
        if (window.sendLocation) return window.sendLocation();
        var src = $('plusMenu').querySelector('button[data-a="loc"]'); if (src) src.click();
      });
      d.appendChild(g);
      var onKey = function (e) { if (!document.body.contains(d)) { document.removeEventListener('keydown', onKey); return; } if (e.key === 'Escape') { document.removeEventListener('keydown', onKey); close(); } };
      document.addEventListener('keydown', onKey);
      setTimeout(function () { try { g.firstChild.focus({ preventScroll: true }); } catch (x) {} }, 30);
    });
  }
  window.zOpenAttach = openAttachSheet;
  $('btnPlus').addEventListener('click', function (e) { e.stopImmediatePropagation(); openAttachSheet(); }, true);
}
