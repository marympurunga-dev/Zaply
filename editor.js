/* editor.js - Photo and video editor: the editor opened before sending a photo or video: draw, text, emoji and stickers, crop and rotate, brightness, HD and view-once, save and send, plus all of its styles.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zEditorBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== editor styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zEditorCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZEDITOR_CSS = [
String.raw`#camEd{position:fixed;inset:0;z-index:95;background:#000;color:#fff;display:flex;flex-direction:column}
    #camEd.hidden{display:none}
    .ced-top{display:flex;justify-content:space-between;gap:6px;padding:calc(env(safe-area-inset-top,0px) + 10px) 10px 8px;position:relative;z-index:3}
    .ced-top button,.ced-cap button{width:44px;height:44px;min-width:44px;padding:0;border-radius:50%;border:none;background:rgba(40,40,40,.85);color:#fff;font-size:17px;font-weight:700;display:flex;align-items:center;justify-content:center}
    .ced-top button.on{background:#fff;color:#000}
    .ced-stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}
    .ced-wrap{position:relative;line-height:0;touch-action:none}
    .ced-wrap canvas{display:block;max-width:100vw;max-height:100%}
    #cedInk{position:absolute;left:0;top:0;width:100%;height:100%}
    #cedItems{position:absolute;inset:0;overflow:hidden}
    .ced-i{position:absolute;transform:translate(-50%,-50%);white-space:pre;line-height:1.1;font-weight:700;text-shadow:0 1px 4px rgba(0,0,0,.6);touch-action:none;user-select:none}
    #cedTools{padding:6px 10px;min-height:46px;display:flex;align-items:center;position:relative;z-index:3}
    #cedTools>div{display:none;gap:10px;align-items:center;width:100%;overflow-x:auto;scrollbar-width:none}
    #cedTools>div.on{display:flex}
    .ced-sw{width:28px;height:28px;min-width:28px;border-radius:50%;border:3px solid rgba(255,255,255,.35);padding:0}
    .ced-sw.on{border-color:#fff}
    #cedTools .ced-e{font-size:28px;background:none;border:none;padding:0 4px;flex:none}
    #cedTools input{flex:1;min-width:0;border-radius:20px;border:none;padding:10px 14px;font-size:16px;background:rgba(40,40,40,.9);color:#fff}
    #cedTools .ced-b{background:var(--acc,#21c063);color:#fff;border:none;border-radius:20px;padding:10px 16px;font-weight:700;flex:none}
    .ced-cap{display:flex;align-items:center;gap:8px;margin:4px 10px;background:rgba(30,30,30,.92);border-radius:28px;padding:6px 8px 6px 14px}
    .ced-cap input{flex:1;min-width:0;border:none;background:transparent;color:#fff;font-size:16px;outline:none;padding:8px 0}
    .ced-cap button{background:transparent;border:2px dashed #aaa;width:36px;height:36px;min-width:36px;font-size:15px}
    .ced-cap button.on{background:var(--acc,#21c063);border:2px solid var(--acc,#21c063)}
    .ced-bot{display:flex;align-items:center;justify-content:space-between;padding:6px 12px calc(env(safe-area-inset-bottom,0px) + 12px)}
    .ced-chip{background:rgba(40,40,40,.9);border-radius:20px;padding:10px 16px;font-size:14px;font-weight:700;max-width:65%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-transform:uppercase}
    #cedSend{width:54px;height:54px;border-radius:50%;border:none;background:var(--acc,#21c063);color:#fff;display:flex;align-items:center;justify-content:center;padding:0}
    #cedSend:disabled{opacity:.6}

    #cedTxtOv,#cedStk,#cedCrop{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column}
    #cedTxtOv.hidden,#cedStk.hidden,#cedCrop.hidden{display:none}
    #cedTxtOv{background:rgba(0,0,0,.78)}
    .cto-top{display:flex;justify-content:space-between;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 6px}
    .cto-top button{height:44px;min-width:44px;border-radius:22px;border:none;background:rgba(60,60,60,.85);color:#fff;font-size:17px;font-weight:700;padding:0 14px;display:flex;align-items:center;justify-content:center}
    .cto-top button.on{background:#fff;color:#000}
    .cto-mid{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 16px}
    #ctoIn{width:100%;max-height:100%;resize:none;border:none;outline:none;background:transparent;color:#fff;font-size:34px;font-weight:700;text-align:center;border-radius:12px;padding:6px 10px;display:block}
    #ctoIn::placeholder{color:rgba(255,255,255,.5)}
    .cto-bot{padding:6px 12px calc(env(safe-area-inset-bottom,0px) + 8px)}
    #ctoHue{-webkit-appearance:none;appearance:none;width:100%;height:14px;border-radius:7px;margin:6px 0 10px;background:linear-gradient(to right,#fff 0 5%,#000 5% 10%,hsl(0 100% 50%) 10%,hsl(60 100% 50%) 25%,hsl(120 100% 50%) 40%,hsl(180 100% 50%) 55%,hsl(240 100% 50%) 70%,hsl(300 100% 50%) 85%,hsl(360 100% 50%) 100%)}
    #ctoHue::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;border-radius:50%;background:#fff;border:3px solid #555}
    #ctoFonts{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none}
    #ctoFonts button{flex:none;width:52px;height:52px;border-radius:50%;border:none;background:rgba(60,60,60,.85);color:#fff;font-size:19px;font-weight:700}
    #ctoFonts button.on{background:#fff;color:#000}
    #cedStk{background:rgba(0,0,0,.45);justify-content:flex-end}
    .stk-sheet{height:72%;background:#0b141a;border-radius:20px 20px 0 0;display:flex;flex-direction:column;overflow:hidden}
    .stk-h{width:44px;height:5px;border-radius:3px;background:#555;margin:10px auto 6px;flex:none}
    .stk-tabs{display:flex;margin:6px 16px 8px;border:1px solid #333;border-radius:20px;overflow:hidden;flex:none}
    .stk-tabs button{flex:1;border:none;background:transparent;color:#fff;padding:10px;font-size:16px;font-weight:700}
    .stk-tabs button.on{background:#2a3942}
    .stk-body{flex:1;overflow-y:auto;padding:4px 12px calc(env(safe-area-inset-bottom,0px) + 16px)}
    .stk-body h4{margin:14px 4px 8px;color:#aab;font-size:14px}
    .stk-g{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
    .stk-g button{border:none;background:transparent;font-size:30px;padding:6px 0;color:#fff}
    .stk-row{display:flex;gap:12px;flex-wrap:wrap}
    .stk-row button{border:none;background:transparent;padding:4px}
    .stk-pill{background:#fff!important;color:#000;border-radius:24px!important;padding:10px 18px!important;font-size:20px;font-weight:700}
    .stk-row svg{width:64px;height:64px;display:block}
    #cedCrop{background:#0b141a}
    #ccStage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:14px;overflow:hidden}
    #ccWrap{position:relative;line-height:0;touch-action:none}
    #ccCv{display:block}
    #ccBox{position:absolute;border:2px solid #fff;box-shadow:0 0 0 2000px rgba(0,0,0,.6);touch-action:none;background:linear-gradient(to right,transparent calc(33.33% - .5px),rgba(255,255,255,.55) 0 calc(33.33% + .5px),transparent 0 calc(66.66% - .5px),rgba(255,255,255,.55) 0 calc(66.66% + .5px),transparent 0),linear-gradient(to bottom,transparent calc(33.33% - .5px),rgba(255,255,255,.55) 0 calc(33.33% + .5px),transparent 0 calc(66.66% - .5px),rgba(255,255,255,.55) 0 calc(66.66% + .5px),transparent 0)}
    #ccBox i{position:absolute;width:44px;height:44px;border:0 solid #fff}
    #ccBox i[data-h=tl]{left:-3px;top:-3px;border-top-width:5px;border-left-width:5px}
    #ccBox i[data-h=tr]{right:-3px;top:-3px;border-top-width:5px;border-right-width:5px}
    #ccBox i[data-h=bl]{left:-3px;bottom:-3px;border-bottom-width:5px;border-left-width:5px}
    #ccBox i[data-h=br]{right:-3px;bottom:-3px;border-bottom-width:5px;border-right-width:5px}
    .cc-bar{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:12px 24px calc(env(safe-area-inset-bottom,0px) + 18px);background:#0b141a}
    .cc-bar button{border:none;background:transparent;color:#25d366;font-size:17px;font-weight:700;padding:8px}
    #ccRot{color:#fff}`,
String.raw`.stkbar{display:flex;gap:6px;padding:6px 12px;overflow-x:auto;background:var(--card);border-top:1px solid var(--border);animation:stkup .2s ease;scrollbar-width:none}
    .stkbar::-webkit-scrollbar{display:none}
    .stkb{border:none;background:transparent;font-size:34px;padding:2px 6px;border-radius:12px;line-height:1.2;flex:none}
    .stkb:active{background:rgba(127,127,127,.25)}`
];
function zEditorCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-editor', n); s.textContent = ZEDITOR_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== editor code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 2010-2251 of the main script) ---------- */
    var ced, CED_FONTS, SHAPES, cedBri, tx, EMOJIS, cc;
    function cedClose() { $('camEd').classList.add('hidden'); ced.src = null; $('cedItems').innerHTML = ''; cedQ = []; }
    function cedTool(m) {
      ced.mode = ced.mode === m ? '' : m;
      $('cedT_draw').classList.toggle('on', ced.mode === 'draw'); $('cedDraw').classList.toggle('on', ced.mode === 'draw');
      $('cedInk').style.pointerEvents = ced.mode === 'draw' ? 'auto' : 'none';
    }
    function cedLayout() {
      var sc = Math.min(1, 1600 / Math.max(ced.src.width, ced.src.height)), w = Math.round(ced.src.width * sc), h = Math.round(ced.src.height * sc);
      [$('cedBase'), $('cedInk')].forEach(function (c) { c.width = w; c.height = h; c.style.width = '100%'; c.style.height = '100%'; });
      var st = document.querySelector('.ced-stage'), f = Math.min(st.clientWidth / w, st.clientHeight / h), wrap = $('cedWrap');
      if (f > 0 && isFinite(f)) { wrap.style.width = Math.floor(w * f) + 'px'; wrap.style.height = Math.floor(h * f) + 'px'; }
      $('cedBase').getContext('2d').drawImage(ced.src, 0, 0, w, h); cedInk();
    }
    function cedInk() {
      var c = $('cedInk'), x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.lineCap = x.lineJoin = 'round';
      ced.strokes.forEach(function (st) {
        x.strokeStyle = st.c; x.lineWidth = c.width * 0.012; x.beginPath();
        st.p.forEach(function (p, i) { i ? x.lineTo(p[0] * c.width, p[1] * c.height) : x.moveTo(p[0] * c.width, p[1] * c.height); });
        if (st.p.length === 1) x.lineTo(st.p[0][0] * c.width + 0.1, st.p[0][1] * c.height); x.stroke();
      });
    }
    function hsl2hex(h) { var f = function (n) { var k = (n + h / 30) % 12, v = 0.5 - 0.5 * Math.max(-1, Math.min(k - 3, 9 - k, 1)); var t = Math.round(v * 255).toString(16); return t.length < 2 ? '0' + t : t; }; return '#' + f(0) + f(8) + f(4); }
    function cedFg(c) { var n = parseInt(c.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? '#000000' : '#ffffff'; }
    function cedRender(it) { var W = $('cedWrap').clientWidth; if (it.k === 's') it.el.style.width = Math.round(it.w * W) + 'px'; else it.el.style.fontSize = Math.round(it.f * W) + 'px'; }
    function cedAdd(it) {
      var el = mk('div', 'ced-i'); it.el = el; it.x = 0.5; it.y = 0.5;
      if (it.k === 's') {
        var S = SHAPES[it.s]; el.innerHTML = '<svg viewBox="0 0 100 100" style="width:100%;display:block;overflow:visible"><path d="' + S.d + '" fill="' + (S.fill ? '#fffde7' : 'none') + '" stroke="#3dff9a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      } else {
        el.textContent = it.t; el.style.fontFamily = it.fam || 'sans-serif'; el.style.textAlign = it.al || 'center';
        if (it.bg) { el.style.background = it.c; el.style.color = cedFg(it.c); el.style.padding = '.15em .4em'; el.style.borderRadius = '.3em'; el.style.textShadow = 'none'; }
        else if (it.k !== 'e') el.style.color = it.c;
      }
      el.style.left = '50%'; el.style.top = '50%'; cedRender(it);
      var pts = {}, sx, sy, ox, oy, last = 0, d0 = 1, b0 = 0;
      function cnt() { return Object.keys(pts).length; }
      function dist() { var k = Object.keys(pts); return Math.hypot(pts[k[0]].x - pts[k[1]].x, pts[k[0]].y - pts[k[1]].y); }
      el.addEventListener('pointerdown', function (e) {
        e.preventDefault(); el.setPointerCapture(e.pointerId); pts[e.pointerId] = { x: e.clientX, y: e.clientY };
        if (cnt() === 2) { d0 = dist() || 1; b0 = it.k === 's' ? it.w : it.f; return; }
        sx = e.clientX; sy = e.clientY; ox = it.x; oy = it.y;
        var n = Date.now(); if (n - last < 300) { el.remove(); ced.items = ced.items.filter(function (z) { return z !== it; }); } last = n;
      });
      el.addEventListener('pointermove', function (e) {
        if (!pts[e.pointerId]) return; pts[e.pointerId] = { x: e.clientX, y: e.clientY };
        if (cnt() === 2) { var v = Math.min(1.2, Math.max(0.03, b0 * dist() / d0)); if (it.k === 's') it.w = v; else it.f = v; cedRender(it); return; }
        var r = $('cedWrap').getBoundingClientRect();
        it.x = Math.min(1, Math.max(0, ox + (e.clientX - sx) / r.width)); it.y = Math.min(1, Math.max(0, oy + (e.clientY - sy) / r.height));
        el.style.left = it.x * 100 + '%'; el.style.top = it.y * 100 + '%';
      });
      function up(e) { delete pts[e.pointerId]; if (cnt() === 1) { var k = Object.keys(pts)[0]; sx = pts[k].x; sy = pts[k].y; ox = it.x; oy = it.y; } }
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      $('cedItems').appendChild(el); ced.items.push(it); toast('Drag to move \u00b7 pinch to resize \u00b7 double-tap to remove');
    }
    function cedExport(maxSide, q) {
      var sc = Math.min(1, maxSide / Math.max(ced.src.width, ced.src.height)), w = Math.round(ced.src.width * sc), h = Math.round(ced.src.height * sc);
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var x = cv.getContext('2d');
      x.filter = $('cedBase').getAttribute('data-f') || 'none'; x.drawImage(ced.src, 0, 0, w, h); x.filter = 'none'; x.drawImage($('cedInk'), 0, 0, w, h);
      ced.items.forEach(function (it) {
        var cx = it.x * w, cy = it.y * h;
        if (it.k === 's') {
          var S = SHAPES[it.s], sz = it.w * w, p = new Path2D(S.d); x.save(); x.translate(cx - sz / 2, cy - sz / 2); x.scale(sz / 100, sz / 100);
          x.lineWidth = 6; x.lineCap = x.lineJoin = 'round'; if (S.fill) { x.fillStyle = '#fffde7'; x.fill(p); } x.strokeStyle = '#3dff9a'; x.stroke(p); x.restore(); return;
        }
        var fs = Math.round(it.f * w), lh = fs * 1.1, ls = it.t.split('\n'), al = it.al || 'center';
        x.font = '700 ' + fs + 'px ' + (it.fam || 'sans-serif'); x.textBaseline = 'middle'; x.textAlign = al; x.shadowBlur = 0;
        var mw = Math.max.apply(null, ls.map(function (l) { return x.measureText(l).width; })), tot = ls.length * lh, tx0 = al === 'left' ? cx - mw / 2 : al === 'right' ? cx + mw / 2 : cx;
        if (it.bg) {
          var px = fs * 0.4, py = fs * 0.15; x.fillStyle = it.c; x.beginPath();
          if (x.roundRect) x.roundRect(cx - mw / 2 - px, cy - tot / 2 - py, mw + 2 * px, tot + 2 * py, fs * 0.3); else x.rect(cx - mw / 2 - px, cy - tot / 2 - py, mw + 2 * px, tot + 2 * py);
          x.fill(); x.fillStyle = cedFg(it.c);
        } else { x.fillStyle = it.c || '#fff'; if (it.k !== 'e') { x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 4; } }
        ls.forEach(function (ln, i) { x.fillText(ln, tx0, cy + (i - (ls.length - 1) / 2) * lh); });
        x.shadowBlur = 0;
      });
      return new Promise(function (res, rej) { cv.toBlob(function (b) { b ? res({ blob: b, w: w, h: h }) : rej(new Error('encode')); }, 'image/jpeg', q); });
    }
    function cedBuild() {
      var side = ced.hd ? 2560 : 1280, q = ced.hd ? 0.92 : 0.82;
      return cedExport(side, q).then(function (r) { return r.blob.size > MEDIA_MAX ? cedExport(side, 0.7) : r; });
    }
    function looksBlank(c) {
      try {
        var w = c.width, h = c.height, pts = [[.5,.5],[.25,.25],[.75,.75],[.25,.75],[.75,.25]];
        for (var i = 0; i < pts.length; i++) {
          var d = c.getContext('2d').getImageData(Math.floor(w*pts[i][0]), Math.floor(h*pts[i][1]), 4, 4).data;
          for (var k = 0; k < d.length; k += 4) if (d[k] || d[k+1] || d[k+2]) return false;
        }
        return true;
      } catch (e) { return false; }
    }
    function openEditor(file, chat, done) {
      if (window.zOpenVideoEditor && isVidF(file)) return window.zOpenVideoEditor(file, chat, done);   /* videos have their own editor: videoeditor.js */
      function build(bm, side) {
        var sc = Math.min(1, side / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(bm.width * sc)); c.height = Math.max(1, Math.round(bm.height * sc));
        c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
        return c;
      }
      loadBitmap(file).then(function (bm) {
        if (done) done();
        var c = build(bm, 2560);
        if (looksBlank(c)) c = build(bm, 1280);
        ced = { chat: chat, src: c, hd: false, vo: false, mode: '', color: '#ffffff', strokes: [], items: [], cur: null };
        cedBri = 0; $('cedBase').style.filter = 'none'; $('cedBase').removeAttribute('data-f'); $('cedBri').classList.remove('on');
        $('cedHD').classList.remove('on'); $('cedVO').classList.remove('on'); $('cedCap').value = ''; $('cedItems').innerHTML = ''; $('cedSend').disabled = false;
        try { window.zpCedDur && window.zpCedDur(chat === '__status__'); } catch (e) {} $('cedTo').textContent = chat === '__status__' ? 'STATUS (CONTACTS)' : (nameOf(chat) || chat); $('cedVO').style.display = chat === '__status__' ? 'none' : ''; cedTool(''); ['cedTxtOv','cedStk','cedCrop'].forEach(function (i) { $(i).classList.add('hidden'); }); pushOv(cedClose); $('camEd').classList.remove('hidden'); cedLayout();
      }).catch(function () { if (done) done(); toast('Could not open that photo. Try again.'); });
    }
    function alIcon(al) { var x = al === 'left' ? [4, 4, 4] : al === 'right' ? [20, 20, 20] : [12, 12, 12], an = al === 'left' ? 'start' : al === 'right' ? 'end' : 'middle'; var w = [16, 10, 14]; return '<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">' + [5, 12, 19].map(function (y, i) { var a = an === 'start' ? 4 : an === 'end' ? 20 - w[i] : 12 - w[i] / 2; return '<path d="M' + a + ' ' + y + 'h' + w[i] + '"/>'; }).join('') + '</svg>'; }
    function txApply() {
      var i = $('ctoIn'); i.style.fontFamily = CED_FONTS[tx.fam]; i.style.textAlign = tx.al;
      if (tx.bg) { i.style.background = tx.c; i.style.color = cedFg(tx.c); } else { i.style.background = 'transparent'; i.style.color = tx.c; }
      $('ctoBg').classList.toggle('on', tx.bg); $('ctoAl').innerHTML = alIcon(tx.al);
      Array.prototype.forEach.call($('ctoFonts').children, function (b, n) { b.classList.toggle('on', n === tx.fam); });
      i.style.height = 'auto'; i.style.height = Math.min(i.scrollHeight, window.innerHeight * 0.4) + 'px';
    }
    function stkTab(t) {
      Array.prototype.forEach.call(document.querySelectorAll('.stk-tabs button'), function (b) { b.classList.toggle('on', b.getAttribute('data-t') === t); });
      var h = '';
      if (t === 'p') { var pk = window.zpStickerPack || []; h = '<h4>Premium Stickers (' + pk.length + ')</h4><div class="stk-g">' + pk.map(function (e) { return '<button data-e="' + e + '" data-p="1">' + e + '</button>'; }).join('') + '</div>'; }
      else if (t === 'e') h = '<div class="stk-g">' + EMOJIS.map(function (e) { return '<button data-e="' + e + '">' + e + '</button>'; }).join('') + '</div>';
      else {
        var d = new Date(), tm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2), dt = d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
        h = '<h4>Content Stickers</h4><div class="stk-row"><button class="stk-pill" data-ct="' + tm + '">' + tm + '</button><button class="stk-pill" data-ct="' + dt + '">' + dt + '</button></div><h4>Shapes</h4><div class="stk-row">' +
          Object.keys(SHAPES).map(function (k) { var S = SHAPES[k]; return '<button data-sh="' + k + '"><svg viewBox="0 0 100 100"><path d="' + S.d + '" fill="' + (S.fill ? '#fffde7' : 'none') + '" stroke="#3dff9a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'; }).join('') + '</div>';
      }
      $('stkBody').innerHTML = h;
    }
    function ccBox() { var b = cc.b, e = $('ccBox'); e.style.left = b.x + 'px'; e.style.top = b.y + 'px'; e.style.width = b.w + 'px'; e.style.height = b.h + 'px'; }
    function ccDraw() {
      var s = cc.w, st = $('ccStage'); cc.sc = Math.min((st.clientWidth - 28) / s.width, (st.clientHeight - 28) / s.height);
      var W = Math.max(1, Math.round(s.width * cc.sc)), H = Math.max(1, Math.round(s.height * cc.sc)), c = $('ccCv'); c.width = W; c.height = H;
      c.getContext('2d').drawImage(s, 0, 0, W, H); cc.b = { x: 0, y: 0, w: W, h: H }; ccBox();
    }
    function zEditorBind1() {
        /* photo editor: shown after the camera takes a picture */
      ced = { chat: null, src: null, hd: false, vo: false, mode: '', color: '#ffffff', strokes: [], items: [], cur: null };
      CED_FONTS = ['system-ui,sans-serif', 'Georgia,serif', '"Brush Script MT","Segoe Script",cursive', '"Courier New",monospace', 'Impact,"Arial Black",sans-serif', '"Trebuchet MS",sans-serif', '"Comic Sans MS","Chalkboard SE",cursive', '"Palatino Linotype",serif'];
      SHAPES = {
      arrow: { d: 'M6 94L90 10M90 10H56M90 10V44', fill: false },
      circle: { d: 'M50 6a44 44 0 1 0 .01 0z', fill: false },
      square: { d: 'M6 6H94V94H6z', fill: false },
      bubble: { d: 'M14 12H86Q94 12 94 20V58Q94 66 86 66H44L22 90V66H14Q6 66 6 58V20Q6 12 14 12z', fill: true }
    };
      cedBri = 0;
      window.zOpenEditor = openEditor;
      $('cedX').addEventListener('click', closeOv);
      $('cedHD').addEventListener('click', function () { ced.hd = !ced.hd; this.classList.toggle('on', ced.hd); toast(ced.hd ? 'HD quality on' : 'Standard quality'); });
      $('cedBri').addEventListener('click', function () {
      cedBri = (cedBri + 1) % 4;
      this.classList.toggle('on', cedBri > 0);
      var f = ['none', 'brightness(1.5) contrast(1.05)', 'brightness(2.1) contrast(1.1)', 'brightness(2.8) contrast(1.15)'][cedBri];
      $('cedBase').style.filter = f; $('cedBase').setAttribute('data-f', f);
      toast(cedBri ? 'Brightness level ' + cedBri : 'Brightness off');
    });
      $('cedVO').addEventListener('click', function () { ced.vo = !ced.vo; this.classList.toggle('on', ced.vo); toast(ced.vo ? 'View once: on' : 'View once: off'); });
      $('cedDraw').addEventListener('click', function () { cedTool('draw'); });
      $('cedT_draw').addEventListener('click', function (e) {
      var b = e.target.closest('.ced-sw'); if (!b) return; ced.color = b.getAttribute('data-c');
      Array.prototype.forEach.call(document.querySelectorAll('.ced-sw'), function (z) { z.classList.toggle('on', z === b); });
    });
      $('cedUndo').addEventListener('click', function () { ced.strokes.pop(); cedInk(); });
        /* ----- text screen ----- */
      tx = { fam: 0, c: '#ffffff', bg: false, al: 'center' };
      CED_FONTS.forEach(function (f, n) { var b = mk('button', '', 'Aa'); b.style.fontFamily = f; b.addEventListener('click', function () { tx.fam = n; txApply(); $('ctoIn').focus(); }); $('ctoFonts').appendChild(b); });
      $('ctoIn').addEventListener('input', txApply);
      $('ctoHue').addEventListener('input', function () { var v = +this.value; tx.c = v < 5 ? '#ffffff' : v < 10 ? '#000000' : hsl2hex((v - 10) / 90 * 360); txApply(); });
      $('ctoBg').addEventListener('click', function () { tx.bg = !tx.bg; txApply(); });
      $('ctoAl').addEventListener('click', function () { tx.al = tx.al === 'center' ? 'left' : tx.al === 'left' ? 'right' : 'center'; txApply(); });
      $('cedTxt').addEventListener('click', function () { cedTool(''); $('ctoIn').value = ''; txApply(); $('cedTxtOv').classList.remove('hidden'); setTimeout(function () { $('ctoIn').focus(); }, 60); });
      $('ctoDone').addEventListener('click', function () {
      var v = $('ctoIn').value.replace(/\s+$/, ''); $('ctoIn').blur(); $('cedTxtOv').classList.add('hidden');
      if (v.trim()) cedAdd({ k: 't', t: v, c: tx.c, bg: tx.bg, al: tx.al, fam: CED_FONTS[tx.fam], f: 0.07 });
    });
        /* ----- stickers ----- */
      EMOJIS = '😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 😉 😍 🥰 😘 😋 😜 🤪 😎 🤩 🥳 😏 😒 😞 😔 😟 🙁 😣 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😓 🤗 🤔 🤭 🤫 😶 😑 😬 🙄 😯 😮 😲 🥱 😴 🤤 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤑 🤠 😈 👻 💀 👽 🤖 💩 🙈 🙉 🙊 👍 👎 👌 ✌️ 🤞 🤟 👏 🙌 🙏 💪 👀 💯 🔥 ✨ 🎉 🎂 🎁 ❤️ 🧡 💛 💚 💙 💜 🖤 💔 ⭐ 🌹 🌸 ☀️ 🌙 ⚡ 🍕 🍔 🍟 🍺 ☕ ⚽ 🏆 🎵 🚗 ✈️ 🏠'.split(' ');
      $('cedEmo').addEventListener('click', function () { cedTool(''); stkTab('e'); $('cedStk').classList.remove('hidden'); });
      $('cedStk').addEventListener('click', function (e) {
      if (e.target === this) { this.classList.add('hidden'); return; }
      var t = e.target.closest('[data-t]'), em = e.target.closest('[data-e]'), sh = e.target.closest('[data-sh]'), ct = e.target.closest('[data-ct]');
      if (t) { stkTab(t.getAttribute('data-t')); return; }
      if (em && em.getAttribute('data-p') && window.zPremGate('To use Premium Stickers you need to subscribe to Zanply Premium')) return;
      if (em) cedAdd({ k: 'e', t: em.getAttribute('data-e'), c: '#ffffff', f: 0.2 });
      else if (sh) cedAdd({ k: 's', s: sh.getAttribute('data-sh'), w: 0.4 });
      else if (ct) cedAdd({ k: 't', t: ct.getAttribute('data-ct'), c: '#ffffff', bg: true, al: 'center', fam: CED_FONTS[0], f: 0.08 });
      else return;
      $('cedStk').classList.add('hidden');
    });
        /* ----- crop / rotate ----- */
      cc = { w: null, sc: 1, b: null, ch: false };
      $('cedRot').addEventListener('click', function () { cedTool(''); cc.w = ced.src; cc.ch = false; $('cedCrop').classList.remove('hidden'); ccDraw(); });
      $('ccCancel').addEventListener('click', function () { $('cedCrop').classList.add('hidden'); });
      $('ccRot').addEventListener('click', function () {
      var s = cc.w, c = document.createElement('canvas'); c.width = s.height; c.height = s.width; var x = c.getContext('2d');
      x.translate(c.width, 0); x.rotate(Math.PI / 2); x.drawImage(s, 0, 0); cc.w = c; cc.ch = true; ccDraw();
    });
      $('ccDone').addEventListener('click', function () {
      var b = cc.b, s = cc.sc, cv = $('ccCv'), full = b.x < 1 && b.y < 1 && b.w >= cv.width - 1 && b.h >= cv.height - 1;
      if (!full || cc.ch) {
        var sw = full ? cc.w.width : Math.round(b.w / s), sh = full ? cc.w.height : Math.round(b.h / s), c = document.createElement('canvas'); c.width = sw; c.height = sh;
        c.getContext('2d').drawImage(cc.w, full ? 0 : Math.round(b.x / s), full ? 0 : Math.round(b.y / s), sw, sh, 0, 0, sw, sh);
        ced.src = c; ced.strokes = []; ced.items = []; $('cedItems').innerHTML = ''; cedLayout();
      }
      $('cedCrop').classList.add('hidden');
    });
      (function () {
      var box = $('ccBox'), mode = null, sx, sy, b0;
      box.addEventListener('pointerdown', function (e) { e.preventDefault(); box.setPointerCapture(e.pointerId); mode = (e.target.getAttribute && e.target.getAttribute('data-h')) || 'mv'; sx = e.clientX; sy = e.clientY; b0 = { x: cc.b.x, y: cc.b.y, w: cc.b.w, h: cc.b.h }; });
      box.addEventListener('pointermove', function (e) {
        if (!mode) return; var dx = e.clientX - sx, dy = e.clientY - sy, W = $('ccCv').width, H = $('ccCv').height, M = Math.min(100, W / 2, H / 2), n;
        if (mode === 'mv') n = { x: Math.min(W - b0.w, Math.max(0, b0.x + dx)), y: Math.min(H - b0.h, Math.max(0, b0.y + dy)), w: b0.w, h: b0.h };
        else {
          var l = b0.x, t = b0.y, r = b0.x + b0.w, bt = b0.y + b0.h;
          if (mode[1] === 'l') l = Math.min(r - M, Math.max(0, l + dx)); else r = Math.max(l + M, Math.min(W, r + dx));
          if (mode[0] === 't') t = Math.min(bt - M, Math.max(0, t + dy)); else bt = Math.max(t + M, Math.min(H, bt + dy));
          n = { x: l, y: t, w: r - l, h: bt - t };
        }
        cc.b = n; ccBox();
      });
      ['pointerup', 'pointercancel'].forEach(function (k) { box.addEventListener(k, function () { mode = null; }); });
    })();
      (function () {
      var ink = $('cedInk'), down = false;
      function pt(e) { var r = ink.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
      ink.addEventListener('pointerdown', function (e) { if (ced.mode !== 'draw') return; down = true; ink.setPointerCapture(e.pointerId); ced.strokes.push({ c: ced.color, p: [pt(e)] }); cedInk(); });
      ink.addEventListener('pointermove', function (e) { if (!down) return; ced.strokes[ced.strokes.length - 1].p.push(pt(e)); cedInk(); });
      ['pointerup', 'pointercancel'].forEach(function (n) { ink.addEventListener(n, function () { down = false; }); });
    })();
      $('cedSave').addEventListener('click', function () {
      cedBuild().then(function (r) { var a = document.createElement('a'); a.href = URL.createObjectURL(r.blob); a.download = 'photo.jpg'; document.body.appendChild(a); a.click(); a.remove(); toast('Saved'); }, function () { toast('Could not save'); });
    });
      $('cedSend').addEventListener('click', function () {
      var btn = this, chat = ced.chat, cap = $('cedCap').value.trim(), vo = ced.vo; btn.disabled = true;
      if (chat === '__status__') { cedBuild().then(function (r) { return window.zStatusPublishImage(r.blob, cap); }).then(function () { btn.disabled = false; }, function (e) { btn.disabled = false; toast((e && e.message) || 'Could not add your status. Try again.'); }); return; }
      cedBuild().then(function (r) {
        var meta = { m: 'image/jpeg', w: r.w, h: r.h, n: 'photo.jpg' }; if (cap) meta.t = cap; if (vo) meta.vo = 1;
        var rest = cedQ.slice(); closeOv(); cedQ = rest;
        if (rest.length) setTimeout(function () { var nf = cedQ.shift(); if (nf) openEditor(nf, chat); }, 400);
        return sendMedia(chat, 'image', r.blob, meta);
      }).catch(function () { btn.disabled = false; toast('Could not send the photo'); });
    });
    }
