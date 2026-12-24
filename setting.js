/* setting.js - Settings (home and shared parts): the Settings home page and its search, the Settings screen helpers (page, rows, switches, radio lists, sheets, confirm and pick dialogs, alerts), the icon set, the "restore the open screen" list, the version constants and the shared Settings styles, plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zSettingBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== setting styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zSettingCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZSETTING_CSS = [
String.raw`    /* settings pages */
    .zpg{position:fixed;inset:0;z-index:60;background:var(--bg);color:var(--text);display:flex;flex-direction:column;animation:zpgin .8s ease both}
    @keyframes zpgin{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
    .zpg-h{display:flex;align-items:center;gap:14px;padding:calc(env(safe-area-inset-top,0px) + 14px) 14px 12px;font-size:20px;font-weight:700;border-bottom:1px solid var(--border)}
    .zpg-h button{border:none;background:transparent;color:inherit;padding:4px;display:flex}
    .zpg-b{flex:1;overflow-y:auto;padding:6px 0 30px}
    .zrow{display:flex;align-items:center;gap:18px;width:100%;border:none;background:transparent;color:inherit;text-align:left;padding:15px 20px;font-size:16px;border-radius:0}
    .zrow svg{flex:none;opacity:.8}
    .zrow.red{color:#ff5a5f}
    .zsep{height:1px;background:var(--border);margin:6px 0}
    .zempty{padding:40px 24px;text-align:center;color:var(--muted);line-height:1.6}
    .zempty button{margin-top:16px}

    .zin{width:100%;box-sizing:border-box;padding:12px 14px;border:1px solid var(--border);border-radius:10px;background:var(--card);color:var(--text);font:inherit;font-size:16px}
    .zin[readonly]{opacity:.75}
    .zav{width:104px;height:104px;border-radius:50%;margin:6px auto 8px;background:#1fb5a8 center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:42px;color:#fff;font-weight:700}
    .zline{display:flex;gap:8px;align-items:center}.zline .zin{flex:1;min-width:0}.zline button{flex:none}
    .zpop{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:24px}
    .zpop>div{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:20px;max-width:340px;width:100%;line-height:1.5}

    .ld{z-index:200!important}.zpop{z-index:210!important}
    .zsw{flex:none;width:50px;height:28px;border-radius:999px;padding:0;border:2px solid var(--border);background:rgba(128,128,128,.35);position:relative}
    .zsw::after{content:"";position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#9aa3ad;transition:.15s}
    .zsw.on{background:var(--acc,#21c063);border-color:var(--acc,#21c063)}.zsw.on::after{left:24px;background:#fff}
    .zsec{padding:16px 20px 6px;font-size:13px;color:var(--muted);font-weight:600}
    .zfoot{padding:12px 20px;font-size:13px;color:var(--muted);line-height:1.5}
    .zrad .zdot{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid var(--muted)}
    .zrad.on .zdot{border-color:var(--acc,#21c063);box-shadow:inset 0 0 0 4px var(--bg),inset 0 0 0 20px var(--acc,#21c063)}
    .zth{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:14px 16px}
    .zth>button{height:130px;border-radius:12px;border:2px solid transparent;padding:8px;display:flex;flex-direction:column;gap:6px;justify-content:center;position:relative}
    .zth>button.on{border-color:#fff;outline:2px solid var(--acc,#21c063)}
    .zth i{display:block;height:18px;border-radius:8px;background:rgba(40,40,40,.85);width:70%}.zth i.m{align-self:flex-end;background:var(--mc)}
    .zlock{position:fixed;inset:0;z-index:300;background:var(--bg);color:var(--text);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px}
    .zbtn2{margin:12px 20px 0;width:calc(100% - 40px)}`,
String.raw`.zpop .zline{margin-top:16px}.zpop .zline button{flex:1}
    .zmsg{color:#ff5a5f;font-size:14px;min-height:18px;margin-top:10px}

    .zhead{display:flex;flex-direction:column;align-items:center;padding:22px 20px 18px}
    .zavw{position:relative;width:124px;height:124px;cursor:pointer}
    .zavw .zav{width:124px;height:124px;margin:0;font-size:52px;box-shadow:0 4px 18px rgba(0,0,0,.25)}
    .zavw.busy .zav{opacity:.5}
    .zcam{position:absolute;right:0;bottom:2px;width:40px;height:40px;border-radius:50%;background:var(--acc,#21c063);color:#fff;border:3px solid var(--bg);display:flex;align-items:center;justify-content:center;padding:0}
    .zhead h3{margin:14px 0 2px;font-size:20px}
    .zhead .sub{margin:0}
    .zcard{background:var(--card);border:1px solid var(--border);border-radius:16px;margin:0 16px 16px;overflow:hidden}
    .zcard-t{margin:14px 20px 8px;font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}
    .zir{display:flex;align-items:center;gap:16px;width:100%;border:none;border-radius:0;background:transparent;color:inherit;text-align:left;padding:14px 16px}
    .zir+.zir{border-top:1px solid var(--border)}
    .zir>svg{flex:none;color:var(--muted)}
    .zir .zt{flex:1;min-width:0}
    .zir .zl{font-size:12.5px;color:var(--muted);margin-bottom:2px}
    .zir .zv{font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:pre-wrap;word-break:break-word}
    .zir .zv.empty{color:var(--accent);opacity:.9}
    .zok{display:inline-block;margin-left:8px;font-size:11px;font-weight:700;color:var(--acc,#21c063);border:1px solid var(--acc,#21c063);border-radius:8px;padding:1px 6px;vertical-align:middle}`,
String.raw`    /* settings */
    .zrow2{align-items:center}
    .zrow2 .rt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
    .zrow2 .rt span{font-size:16px;font-weight:600}
    .zrow2 .rt small{color:var(--muted);font-size:13px;line-height:1.3}
    .zdis{opacity:.45;pointer-events:none}
    .zhead .znm{display:flex;align-items:center;gap:6px;margin-top:14px}
    .zhead .znm b{font-size:22px}
    .zchev{border:none;padding:3px;display:flex;border-radius:50%;background:rgba(127,127,127,.22);color:inherit}
    .zsrch{padding:6px 16px 10px}
    .zsheet{padding:8px!important}
    .zsheet-t{padding:10px 14px;font-weight:700}
    .zsheet-i{display:block;width:100%;text-align:left;border:none;border-radius:10px;padding:14px;font-size:16px}
    .zsheet-i:active{background:rgba(127,127,127,.2)}
    `,
String.raw`/* settings footer / app info */
.zver{text-align:center;color:var(--muted);font-size:13px;padding:22px 0 30px}
`,
String.raw`html body .zsheet-i{padding:11px 14px!important;font-size:15px!important}
html body .zsheet-t{padding:8px 14px!important;font-size:15px!important}`,
String.raw`html body .zsheet{max-height:85vh;max-height:85dvh;overflow-y:auto;box-sizing:border-box;padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))!important}
html body .zsheet-i{min-height:48px}`
];
function zSettingCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-setting', n); s.textContent = ZSETTING_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== setting code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 11 (was lines 2576-2576 of the main script) ---------- */
    function zico(k) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="' + (ZI[k] || ZI.info || '') + '"/></svg>'; }

    /* ---------- part 2 of 11 (was lines 2578-2597 of the main script) ---------- */
    function saveScreen() {
      try { var pg = []; Array.prototype.forEach.call(document.querySelectorAll('.zpg'), function (x) { var t = x.getAttribute('data-zt'); if (t) pg.push(t); }); ZSTACK = pg.slice(); localStorage.setItem('zaply_screen', JSON.stringify({ tab: curTab, chat: openWith || '', pages: pg })); } catch (e) {}
    }
    function zOpenPage(title, build, onClose) {
      var el = mk('div', 'zpg'), h = mk('div', 'zpg-h'), bk = mk('button'), bd = mk('div', 'zpg-b');
      bk.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>';
      bk.addEventListener('click', closeOv); h.appendChild(bk); h.appendChild(mk('span', '', title)); el.appendChild(h); el.appendChild(bd);
      el.setAttribute('data-zt', title); document.body.appendChild(el); ZSTACK.push(title); saveScreen(); pushOv(function () { el.remove(); var zi = ZSTACK.lastIndexOf(title); if (zi >= 0) ZSTACK.splice(zi, 1); saveScreen(); if (onClose) onClose(); }); build(bd); return el;
    }
    function zrows(box, rows) {
      rows.forEach(function (r) {
        if (r === '-') return box.appendChild(mk('div', 'zsep'));
        var b = mk('button', 'zrow' + (r[3] ? ' red' : '')); b.innerHTML = zico(r[0]) + '<span></span>'; b.lastChild.textContent = r[1];
        b.addEventListener('click', r[2]); box.appendChild(b);
      });
    }
    function zempty(box, text, btn, fn) {
      var d = mk('div', 'zempty', text); if (btn) { var b = mk('button', 'primary', btn); b.addEventListener('click', fn); d.appendChild(b); } box.appendChild(d);
    }
    function soon(name) { return function () { zOpenPage(name, function (b) { zempty(b, name + ' is being set up and will be available soon.'); }); }; }

    /* ---------- part 3 of 11 (was lines 2643-2644 of the main script) ---------- */
    function zin(ph, type, max) { var i = mk('input', 'zin'); i.type = type || 'text'; i.placeholder = ph; if (max) i.maxLength = max; return i; }
    function zlbl(box, t) { var l = mk('div', 'sub', t); l.style.margin = '16px 0 6px'; box.appendChild(l); }

    /* ---------- part 4 of 11 (was lines 3256-3271 of the main script) ---------- */
    /* ---------- small building blocks ---------- */
    function zalert(text, ok) {
      var p = mk('div', 'zpop'), d = mk('div'); d.appendChild(mk('div', '', text)); var l = mk('div', 'zline'), a = mk('button', 'primary', 'OK'); l.appendChild(a); d.appendChild(l); p.appendChild(d); document.body.appendChild(p);
      a.addEventListener('click', function () { p.remove(); if (ok) ok(); });
    }
    function zswitchRow(box, title, desc, on, fn) {
      var r = mk('div', 'zir'), t = mk('div', 'zt'), sw = mk('button', 'zsw' + (on ? ' on' : '')); t.appendChild(mk('div', '', title)); if (desc) t.appendChild(mk('div', 'zl', desc));
      sw.setAttribute('role', 'switch'); sw.addEventListener('click', function () { var v = !sw.classList.contains('on'); sw.classList.toggle('on', v); fn(v); });
      r.appendChild(t); r.appendChild(sw); box.appendChild(r); return sw;
    }
    function zradios(box, heading, opts, cur, fn) {
      if (heading) box.appendChild(mk('div', 'zsec', heading)); var rows = [];
      opts.forEach(function (o) {
        var r = mk('button', 'zir zrad' + (cur === o[0] ? ' on' : '')); r.appendChild(mk('span', 'zdot')); r.appendChild(mk('div', 'zt', o[1])); rows.push(r);
        r.addEventListener('click', function () { rows.forEach(function (x) { x.classList.remove('on'); }); r.classList.add('on'); fn(o[0]); }); box.appendChild(r);
      });
    }

    /* ---------- part 5 of 11 (was lines 3338-3342 of the main script) ---------- */
    function normPhone(n) {
      n = String(n || '').replace(/[\s\-().]/g, ''); if (n.indexOf('00') === 0) n = '+' + n.slice(2);
      if (n.charAt(0) !== '+') { if (n.charAt(0) === '0') n = '+254' + n.slice(1); else if (/^\d{9}$/.test(n)) n = '+254' + n; else n = '+' + n; }
      return /^\+\d{7,15}$/.test(n) ? n : '';
    }

    /* ---------- part 6 of 11 (was lines 3462-3525 of the main script) ---------- */
    var VERIFIED_BLUE;
    function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
    function labOf(opts, v) { for (var i = 0; i < opts.length; i++) if (opts[i][0] === v) return opts[i][1]; return opts[0][1]; }
    /* a settings row with a small description under the title */
    function zrow2(box, icon, title, desc, fn, red) {
      var b = mk('button', 'zrow zrow2' + (red ? ' red' : '')); b.innerHTML = zico(icon) + '<div class="rt"><span></span><small></small></div>';
      b.querySelector('span').textContent = title; var s = b.querySelector('small'); if (desc) s.textContent = desc; else s.remove();
      b.setAttribute('data-s', (title + ' ' + (desc || '')).toLowerCase()); b.addEventListener('click', fn); box.appendChild(b); return b;
    }
    /* a row showing a title and the current value; fn gets a "refresh" callback to call after the value changed */
    function zoptRow(box, title, getVal, fn, disabled) {
      var r = mk('button', 'zir' + (disabled ? ' zdis' : '')), t = mk('div', 'zt'); t.appendChild(mk('div', '', title));
      var v = mk('div', 'zl', getVal()); t.appendChild(v); r.appendChild(t); box.appendChild(r);
      if (!disabled) r.addEventListener('click', function () { fn(function () { v.textContent = getVal(); }); });
      return r;
    }
    function zpick(title, opts, cur, done) {
      zOpenPage(title, function (b) { zradios(b, '', opts, cur, function (v) { done(v); setTimeout(closeOv, 180); }); });
    }
    function zconfirm(text, yes, okLabel) {
      var p = mk('div', 'zpop'), d = mk('div'); d.appendChild(mk('div', '', text)); var l = mk('div', 'zline'), n = mk('button', '', 'Cancel'), y = mk('button', 'primary', okLabel || 'OK');
      l.appendChild(n); l.appendChild(y); d.appendChild(l); p.appendChild(d); document.body.appendChild(p);
      n.addEventListener('click', function () { p.remove(); }); y.addEventListener('click', function () { p.remove(); yes(); });
    }
    function zsheet(title, items) {
      var p = mk('div', 'zpop'), d = mk('div', 'zsheet'); if (title) d.appendChild(mk('div', 'zsheet-t', title));
      items.forEach(function (it) { var b = mk('button', 'zsheet-i', it[0]); b.addEventListener('click', function () { p.remove(); it[1](); }); d.appendChild(b); });
      var c = mk('button', 'zsheet-i', 'Cancel'); c.style.opacity = '.7'; c.addEventListener('click', function () { p.remove(); }); d.appendChild(c);
      p.appendChild(d); p.addEventListener('click', function (e) { if (e.target === p) p.remove(); }); document.body.appendChild(p);
    }
    function zSettingBind6() {
        /* more icons */
      ZI.folder = 'M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2z';
      ZI.clock = 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z';
      ZI.search = 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z';
      ZI.edit = 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 000-1.41l-2.34-2.34a.996.996 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z';
      ZI.diamond = 'M19 3H5L2 9l10 12L22 9l-3-6zM9.62 8l1.5-3h1.76l1.5 3H9.62zM11 10v6.68L5.44 10H11zm2 0h5.56L13 16.68V10zm6.26-2h-2.65l-1.5-3h2.65l1.5 3zM6.24 5h2.65l-1.5 3H4.74l1.5-3z';
      ZI.star = 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z';
      ZI.store = 'M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z';
      ZI.gift = 'M20 6h-2.18c.11-.31.18-.65.18-1 0-1.66-1.34-3-3-3-1.05 0-1.96.54-2.5 1.35l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z';
      ZI.ask = 'M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 12h-2v-2h2v2zm0-4h-2V6h2v4z';
      ZI.faq = 'M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z';
      ZI.bulb = 'M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z';
      ZI.contrast = 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18V4c4.41 0 8 3.59 8 8s-3.59 8-8 8z';
      ZI.anim = 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z';
      ZI.chev = 'M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z';
      ZI.theme = 'M20 8.69V4h-4.69L12 .69 8.69 4H4v4.69L.69 12 4 15.31V20h4.69L12 23.31 15.31 20H20v-4.69L23.31 12 20 8.69zM12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6zm0-10v8c2.21 0 4-1.79 4-4s-1.79-4-4-4z';
      ZI.smile = 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z';
      ZI.net = 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8c.67 0 1.32.09 1.94.24L12 12V4zm0 0';
      ZI.add = 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z';
      ZI.chatplus = 'M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-3 9h-4v4h-2v-4H7V9h4V5h2v4h4v2z';
      ZI.image = 'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z';
      ZI.colorize = 'M20.71 5.63l-2.34-2.34a.996.996 0 00-1.41 0l-3.12 3.12-1.93-1.91-1.41 1.41 1.42 1.42L3 16.25V21h4.75l8.92-8.92 1.42 1.42 1.41-1.41-1.92-1.92 3.12-3.12c.4-.4.4-1.03.01-1.42zM6.92 19L5 17.08l8.06-8.06 1.92 1.92L6.92 19z';
      ZI.sparkle = 'M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9L12 2zm7 11l.9 2.6 2.6.9-2.6.9L19 20l-.9-2.6-2.6-.9 2.6-.9L19 13z';
      ZI.check = 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z';
      ZI.hd = 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-8 12H9.5v-2h-2v2H6V9h1.5v2.5h2V9H11v6zm7-1c0 .55-.45 1-1 1h-2.5V9H17c.55 0 1 .45 1 1v4zm-2.5-4.5v3H16.5v-3H15.5z';
      ZI.archive = 'M20.54 5.23l-1.39-1.68C18.88 3.21 18.47 3 18 3H6c-.47 0-.88.21-1.16.55L3.46 5.23C3.17 5.57 3 6.02 3 6.5V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6.5c0-.48-.17-.93-.46-1.27zM12 17.5L6.5 12H10v-2h4v2h3.5L12 17.5zM5.12 5l.81-1h12l.94 1H5.12z';
      ZI.trash = 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z';
      ZI.delivery = 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z';
      ZI.clear = 'M15 16h4v2h-4zm0-8h7v2h-7zm0 4h6v2h-6zM3 18c0 1.1.9 2 2 2h6c1.1 0 2-.9 2-2V8H3v10zM14 5h-3l-1-1H6L5 5H2v2h12z';
      ZI.delete = ZI.trash;
      ZI.verified = 'M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z';
      VERIFIED_BLUE = '#1877F2';
    }

    /* ---------- part 7 of 11 (was lines 4148-4153 of the main script) ---------- */
    /* ---------- Help pages ---------- */
    function textPage(title, blocks) {
      zOpenPage(title, function (b) {
        var w = mk('div'); w.style.padding = '8px 20px 24px'; w.style.lineHeight = '1.6'; b.appendChild(w);
        blocks.forEach(function (x) { if (x[0]) { var h = mk('h4', '', x[0]); h.style.margin = '18px 0 4px'; w.appendChild(h); } var p = mk('div', 'sub', x[1]); p.style.margin = '0'; w.appendChild(p); });
      });
    }

    /* ---------- part 8 of 11 (was lines 4362-4362 of the main script) ---------- */
    var APP_VERSION, FEEDBACK_EMAIL, TERMS_URL;
    function zSettingBind8() {
      APP_VERSION = '2.6';
      FEEDBACK_EMAIL = 'admin@zaply.app';
      TERMS_URL = 'https://zaply-gamma.vercel.app/terms';
    }

    /* ---------- part 9 of 11 (was lines 4448-4488 of the main script) ---------- */
    function openSettings() {
      zOpenPage('Settings', function (b) {
        var pg = b.parentNode, hd = pg.querySelector('.zpg-h'), ttl = hd.querySelector('span'), u = lsGet('zaply_user', {}) || {}, P = cachedMyProf(), nm = P.name || u.name || u.phone || 'You';
        ttl.textContent = 'Settings'; ttl.style.flex = '1';
        var bs = mk('button'), be = mk('button'); bs.innerHTML = zico('search'); be.innerHTML = zico('edit'); bs.setAttribute('aria-label', 'Search settings'); be.setAttribute('aria-label', 'Edit profile'); hd.appendChild(bs); hd.appendChild(be);
        var head = mk('div', 'zhead'), av = mk('div', 'zav'); av.style.width = av.style.height = '116px'; av.style.fontSize = '48px'; av.textContent = nm.charAt(0).toUpperCase(); if (u.phone || myPhone) usePhoto(av, u.phone || myPhone);
        av.style.cursor = 'pointer'; av.addEventListener('click', openDetails); head.appendChild(av);
        var nr = mk('div', 'znm'); nr.appendChild(mk('b', '', nm)); if (getAccts().length > 1) { var ch = mk('button', 'zchev'); ch.innerHTML = zico('chev'); ch.setAttribute('aria-label', 'Switch account'); ch.addEventListener('click', function () { $('menuSwitch').click(); }); nr.appendChild(ch); }
        head.appendChild(nr); var ph = mk('div', 'sub', u.phone || myPhone || ''); ph.style.margin = '2px 0 0'; head.appendChild(ph); b.appendChild(head);
        var sbox = mk('div', 'zsrch hidden'), sin = zin('Search settings', 'search', 40); sbox.appendChild(sin); b.appendChild(sbox);
        var list = mk('div'); b.appendChild(list);
        zrow2(list, 'device', 'Devices', 'Use Zanply on desktop and web', openLinked);
        zrow2(list, 'account', 'Account', 'Profile, two-step verification, add account', openAccount);
        zrow2(list, 'lock', 'Security & privacy', 'Last seen, blocked users, app lock, auto-delete', openPrivacy);
        zrow2(list, 'chat', 'Chats', 'Enter is send, font size, archived chats', openChats);
        zrow2(list, 'folder', 'Chat folders', 'Organise your chats into folders', openFolders);
        zrow2(list, 'palette', 'Appearance', 'Chat theme, wallpaper, live wallpaper, app icon', openAppearance);
        zrow2(list, 'bell', 'Notifications', 'Message, group & call tones', openNotif);
        zrow2(list, 'storage', 'Storage and data', 'Network usage, auto-download', openStorage);
        zrow2(list, 'access', 'Accessibility', 'Contrast, animation', openAccess);
        zrow2(list, 'globe', 'App language', langName(), openLanguage);
        zrow2(list, 'invite', 'Invite a friend', 'Share Zanply with your contacts', invite);
        list.appendChild(mk('div', 'zsep'));
        zrow2(list, 'diamond', 'Zanply Premium', PREM_FEATS.length + ' features: more Status, bigger files, backup, AI', openPremium);
        var vr = zrow2(list, 'verified', 'Verification badge', 'Get the blue verified badge', openVerification); vr.querySelector('svg').style.color = VERIFIED_BLUE;
        zrow2(list, 'store', 'Zanply Business', 'Business profile and auto replies', openBusiness);
        var hh = mk('div', 'zsec', 'Help'); hh.style.color = '#3b9cf5'; hh.setAttribute('data-hdr', '1'); list.appendChild(hh);
        zrow2(list, 'faq', 'Help centre', 'Questions and contact us', openHelpCentre);
        zrow2(list, 'chat', 'Send feedback', 'Tell us what to improve', openFeedback);
        zrow2(list, 'shield', 'Terms and privacy policy', '', openTerms);
        zrow2(list, 'bulb', 'App info', 'About Zanply', openAppInfo);
        list.appendChild(mk('div', 'zver', 'Zanply \u00b7 Version ' + APP_VERSION));
        bs.addEventListener('click', function () { sbox.classList.toggle('hidden'); if (!sbox.classList.contains('hidden')) sin.focus(); else { sin.value = ''; sin.dispatchEvent(new Event('input')); } });
        be.addEventListener('click', openDetails);
        sin.addEventListener('input', function () {
          var q = sin.value.toLowerCase().trim();
          Array.prototype.forEach.call(list.children, function (e) { if (e.classList.contains('zrow')) e.style.display = !q || (e.getAttribute('data-s') || '').indexOf(q) > -1 ? '' : 'none'; else if (q) e.style.display = 'none'; else e.style.display = ''; });
        });
        b.addEventListener('scroll', function () { ttl.textContent = b.scrollTop > 120 ? nm : 'Settings'; }, { passive: true });
      });
    }

    /* ---------- part 10 of 11 (was lines 5328-5331 of the main script) ---------- */
    var ZRESTORE;
    function zSettingBind10() {
        /* open each saved screen again after the app was closed */
      ZRESTORE = { 'Settings': openSettings, 'Account': openAccount, 'Profile': openDetails, 'Privacy': openPrivacy, 'Security & privacy': openPrivacy, 'Last seen and online': openLastSeen, 'Profile picture': openPhotoPriv, 'Channel reactions': openReactPriv,
      'App lock': openAppLock, 'Blocked users': openBlocked, 'Hide phone number': openHidePhone, 'Sync contacts': openSync, 'Chats': openChats, 'Appearance': openAppearance, 'Chat theme': openThemes, 'Two-step verification': openTwoStep,
      'Chat folders': openFolders, 'Notifications': openNotif, 'Storage and data': openStorage, 'Accessibility': openAccess, 'Animation': openAnimation, 'App language': openLanguage, 'Auto-delete messages': openAutoDelete,
      'Devices': openDevices, 'Wallpaper': openWallpaper, 'Chat bubble': openBubble, 'Choose theme': openThemeChooser, 'Archived chats': openArchived, 'Zanply FAQ': openFaq, 'Zanply Features': openFeatures, 'Privacy Policy': openPolicy };
    }

    /* ---------- part 11 of 11 (was lines 5333-5340 of the main script) ---------- */
    function restoreScreen(raw) {
      var s = null; try { s = JSON.parse((raw != null ? raw : localStorage.getItem('zaply_screen')) || 'null'); } catch (e) {} if (!s) return;
      if (s.tab && s.tab !== 'chats') { try { showTab(s.tab); } catch (e) {} }
      if (s.chat && !/^c:/.test(s.chat)) { var c = (allChats || []).filter(function (x) { return x.phone === s.chat; })[0]; try { openThread(c ? { phone: c.phone, name: c.name, group: !!c.group } : { phone: s.chat, name: s.chat, group: /^g:/.test(s.chat) }); } catch (e) {} }
      var pgs = s.pages || [], okAll = pgs.every(function (t) { return !!ZRESTORE[t]; }); /* if any open page cannot be rebuilt, do not land on a half-restored Settings: stay on the chat / tab the person was on */
      if (okAll) pgs.forEach(function (t) { var f = ZRESTORE[t]; if (f) { try { f(); } catch (e) {} } });
    }
    function zSettingBind11() {
      $('menuSettings').addEventListener('click', function () { $('menuBox').classList.add('hidden'); try { openSettings(); } catch (e) { toast('Settings error: ' + e.message); } });
    }
