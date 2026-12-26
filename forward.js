/* forward.js - Forward and Share: forwarding messages to other chats, the share sheet and the bottom sheet helper styles.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zForwardBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== forward styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zForwardCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZFORWARD_CSS = [
String.raw`.v3sheet{position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}
.v3sheet>div{background:var(--card);color:var(--text);width:100%;max-width:520px;border-radius:26px 26px 0 0;padding:16px 14px calc(22px + env(safe-area-inset-bottom,0px))}
.v3pill{display:flex;justify-content:space-around;background:var(--card);border-radius:40px;padding:10px 6px;margin:6px 6px 8px;border:1px solid var(--border)}
.v3pill button{display:flex;flex-direction:column;align-items:center;gap:6px;border:0;background:none;color:inherit;font-weight:600;font-size:15px;padding:8px 18px;border-radius:30px}
.v3pill button svg{width:30px;height:30px}
.v3pill button:first-child{background:rgba(37,211,102,.16);color:#25d366}
.v3grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;padding:10px 4px 4px;text-align:center}
.v3grid button{border:0;background:none;color:inherit;display:flex;flex-direction:column;align-items:center;gap:8px;font-size:13px;padding:0}
.v3grid .bi{width:54px;height:54px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff}
.v3grid .bi svg{width:30px;height:30px}
.v3grid .bi.big svg{width:38px;height:38px}
.v3sheet h3{margin:4px 8px 10px;font-size:17px}`,
String.raw`.v3row{display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid var(--border)}
.v3row input{width:22px;height:22px;margin:0;accent-color:#25d366}
.v3fwdsend{position:sticky;bottom:0;padding:12px 16px;background:var(--bg)}`,
String.raw`.v3radio{display:flex;align-items:center;gap:14px;padding:14px 6px;font-size:17px}.v3radio input{width:22px;height:22px;accent-color:#25d366}
.v3btns{display:flex;justify-content:flex-end;gap:10px;margin-top:10px}.v3btns button{padding:10px 22px;border-radius:999px;font-weight:600}
.v3pin{position:fixed;inset:0;z-index:300;background:#05090b;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px}
.v3pin input{width:220px;text-align:center;letter-spacing:12px;font-size:28px;border-radius:14px}`,
String.raw`.v3sheet>div.attsheet{background:#182126;color:#fff;border-radius:22px 22px 0 0;padding:10px 12px calc(20px + env(safe-area-inset-bottom,0px))}`,
String.raw`html.islight .v3sheet>div.attsheet{background:#fff;color:#111b21}`,
String.raw`html.islight .v3pin{background:#fff;color:#111b21}
html.islight .v3pin button:not(.primary){color:#111b21!important;border-color:#c5cdd2!important}
html.islight .v3pin input{color:#111b21}`,
String.raw`.v3sheet>div.attsheet{animation:zAttUp .18s ease-out;max-width:520px}`
];
function zForwardCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-forward', n); s.textContent = ZFORWARD_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== forward code (was in the main script of index.html) ===== */

/* The code of this part used to sit inside the big message-features function of the main script. It is moved here unchanged; the values it needs from
   that function are passed in as arguments, and the ones the rest of that function needs are handed back. index.html calls it at the exact place the code was. */
function zForwardInner(esc, sheet, ico, P) {
  'use strict';
  window.openForward = function (text) {
    if (!text) return toast('Nothing to forward');
    zOpenPage('Forward to\u2026', function (b) {
      var sel = {}, q = document.createElement('input'); q.type = 'search'; q.placeholder = 'Search chats, groups and channels'; q.style.cssText = 'margin:10px 16px;width:calc(100% - 32px)'; b.appendChild(q);
      var list = mk('div'); b.appendChild(list);
      var go = mk('button', 'primary', 'Send'); var bar = mk('div', 'v3fwdsend'); bar.appendChild(go); b.appendChild(bar);
      function paint() {
        list.innerHTML = ''; var t = q.value.toLowerCase().trim();
        (allChats || []).filter(function (c) { return !isArchived(c) && !isLocked(c.phone) && (!isChan(c) || !!c.mine) && (!t || (labelOf(c) || '').toLowerCase().indexOf(t) > -1); }).forEach(function (c) {
          var r = mk('label', 'v3row'), cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!sel[c.phone];
          cb.addEventListener('change', function () { if (cb.checked) sel[c.phone] = 1; else delete sel[c.phone]; go.textContent = Object.keys(sel).length ? 'Send (' + Object.keys(sel).length + ')' : 'Send'; });
          r.appendChild(cb); r.appendChild(avatar(c)); r.appendChild(mk('b', '', shortUser(labelOf(c)))); list.appendChild(r);
        });
        if (!list.children.length) list.appendChild(mk('div', 'empty', 'No chats to forward to.'));
      }
      q.addEventListener('input', paint); paint();
      go.addEventListener('click', function () { var ks = Object.keys(sel); if (!ks.length) return toast('Select at least one chat'); ks.forEach(function (ph) { if (typeof text === 'function') text(ph); else queueMsg(ph, text); }); toast('Forwarded to ' + ks.length + (ks.length === 1 ? ' chat' : ' chats'), true); closeOv(); try { loadChats(); } catch (e) {} });
    });
  };
  var BR = {
    wa: ['#25D366', 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-1.4-.7-2.4-1.3-3.3-2.9-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.7.8-1 1.600-1 2.600.1 1.200.6 2.300 1.300 3.200 1.300 1.700 3 3 5.200 3.800 1.900.7 2.600.6 3.500.5.700-.1 1.800-.7 2-1.400.3-.7.3-1.300.2-1.400-.1-.1-.3-.2-.6-.3z'],
    fb: ['#1877F2', 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z'],
    ig: ['linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)', 'M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.2-3.2a1.2 1.2 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400z'],
    tt: ['#000000', 'M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 0 1-2.59-2.59 2.59 2.59 0 0 1 2.59-2.59c.27 0 .53.04.77.12V9.68a5.7 5.7 0 0 0-.77-.05A5.68 5.68 0 0 0 4.18 15.3a5.68 5.68 0 0 0 5.68 5.68 5.68 5.68 0 0 0 5.68-5.68V9.01a7.35 7.35 0 0 0 4.28 1.37V7.3a4.3 4.3 0 0 1-3.22-1.48z'],
    tg: ['#2AABEE', 'M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z'],
    x: ['#000000', 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z'],
    yt: ['#FF0000', 'M23.5 6.2a3 3 0 0 0-2.1-2.1C19.500 3.600 12 3.600 12 3.600s-7.500 0-9.400.5A3 3 0 0 0 .5 6.200C0 8.100 0 12 0 12s0 3.900.5 5.800a3 3 0 0 0 2.100 2.100c1.900.5 9.400.5 9.400.5s7.500 0 9.400-.5a3 3 0 0 0 2.100-2.100c.5-1.900.5-5.800.5-5.800s0-3.900-.5-5.800zM9.600 15.600V8.400l6.200 3.600-6.200 3.600z'],
    li: ['#0A66C2', 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452z'],
    wc: ['#07C160', "M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z"],
    dc: ['#5865F2', "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"],
    sp: ['#000000', "M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z", '#1ED760'],
    sc: ['#FFFC00', 'M12 2c3 0 5 2.2 5 5v2.500c.3.200.8.300 1.300.300.400 0 .700.500.400.900-.4.500-1.100.800-1.800 1 .600 1.400 1.700 2.400 3.100 2.800.400.100.400.700 0 .900-.6.300-1.300.500-2 .600-.1.400-.3.800-.5 1.200-.2.400-.6.400-1.100.300-.7-.2-1.300-.200-2 .100-.800.400-1.400 1.200-2.400 1.200s-1.600-.8-2.400-1.200c-.700-.3-1.300-.3-2-.1-.500.100-.900.100-1.100-.3-.2-.4-.4-.8-.5-1.200-.7-.1-1.400-.3-2-.6-.4-.2-.4-.8 0-.9 1.400-.4 2.500-1.400 3.100-2.800-.700-.2-1.400-.5-1.800-1-.3-.4 0-.9.400-.9.500 0 1-.1 1.300-.3V7c0-2.800 2-5 5-5z']
  };
  function brandTile(k, fb) { var b = BR[k]; if (!b) return '<span class="bi" style="background:#667">' + esc((fb || '?').charAt(0).toUpperCase()) + '</span>'; return '<span class="bi' + (k === 'wc' || k === 'dc' || k === 'sp' ? ' big' : '') + '" style="background:' + b[0] + ';color:' + (b[2] || (k === 'sc' ? '#000' : '#fff')) + '"><svg viewBox="0 0 24 24" fill="currentColor"><path d="' + b[1] + '"/></svg></span>'; }
  window.openShareSheet = function (title, text, url) {
    var full = (text ? text + (url ? ' ' : '') : '') + (url || '');
    function enc(s) { return encodeURIComponent(s); }
    var apps = [
      ['Copy link', null, function () { copyText(url || text, 'Copied'); }],
      ['WhatsApp', 'wa', function () { window.open('https://wa.me/?text=' + enc(full), '_blank'); }],
      ['Facebook', 'fb', function () { window.open('https://www.facebook.com/sharer/sharer.php?u=' + enc(url || location.origin) + '&quote=' + enc(text || ''), '_blank'); }],
      ['Instagram', 'ig', function () { copyText(full, 'Copied. Paste it in Instagram'); setTimeout(function () { window.open('https://www.instagram.com/', '_blank'); }, 600); }],
      ['TikTok', 'tt', function () { copyText(full, 'Copied. Paste it in TikTok'); setTimeout(function () { window.open('https://www.tiktok.com/', '_blank'); }, 600); }],
      ['Telegram', 'tg', function () { window.open('https://t.me/share/url?url=' + enc(url || location.origin) + '&text=' + enc(text || ''), '_blank'); }],
      ['X', 'x', function () { window.open('https://twitter.com/intent/tweet?text=' + enc(full), '_blank'); }],
      ['More apps', null, function () { if (navigator.share) navigator.share({ title: title, text: text, url: url }).catch(function () {}); else copyText(full, 'Copied'); }]
    ];
    sheet(function (d, close) {
      d.appendChild(mk('h3', '', title || 'Share'));
      var g = mk('div', 'v3grid');
      apps.forEach(function (a) {
        var b = mk('button'); b.innerHTML = (a[1] ? brandTile(a[1]) : '<span class="bi" style="background:#3b4a54">' + ico(a[0] === 'Copy link' ? P.link : P.more) + '</span>') + '<span>' + a[0] + '</span>';
        b.addEventListener('click', function () { close(); a[2](); }); g.appendChild(b);
      });
      d.appendChild(g);
      var people = (allChats || []).filter(function (c) { return c && !isArchived(c) && !isLocked(c.phone) && !isChan(c); }).slice(0, 12);
      if (people.length) {
        d.appendChild(mk('div', 'zshh', 'People you chat with'));
        var pr = mk('div', 'zshp');
        people.forEach(function (c) {
          var b = mk('button', ''); b.appendChild(avatar(c)); b.appendChild(mk('span', '', shortUser(labelOf(c)).split(' ')[0]));
          b.addEventListener('click', function () { close(); queueMsg(c.phone, full); toast('Shared with ' + shortUser(labelOf(c)), true); try { loadChats(); } catch (e) {} }); pr.appendChild(b);
        });
        var all = mk('button', ''); all.innerHTML = '<span class="zshall">' + ico(P.more) + '</span><span>All chats</span>'; all.addEventListener('click', function () { close(); setTimeout(function () { openForward(full); }, 60); }); pr.appendChild(all);
        d.appendChild(pr);
      }
    });
  };
  return { brandTile: brandTile };
}
