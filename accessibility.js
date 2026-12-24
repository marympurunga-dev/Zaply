/* accessibility.js - Accessibility: contrast, text size and animation, plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zAccessibilityBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== accessibility styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zAccessibilityCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZACCESSIBILITY_CSS = [
String.raw`html.hc:not(.isdark){--muted:#374151;--border:#8b93a1;--accent:#3730a3}
    html.hc:not(.isdark) .zsw{border-color:#4b5563}
    html.hc:not(.isdark) .zir .zl,html.hc:not(.isdark) .zrow2 .rt small,html.hc:not(.isdark) .sub{color:#374151}
    /* Increase contrast: bold letters everywhere + stronger colours (light and dark) */
    html.hc,html.hc body,html.hc *{font-weight:700!important;text-shadow:none!important}
    html.hc{--muted:#1f2937;--border:#6b7280}
    html.hc.isdark{--muted:#e5e7eb;--border:#9ca3af;--text:#fff}
    html.hc input::placeholder,html.hc textarea::placeholder{opacity:1;color:var(--muted)}
    /* Font size: Small / Large scale the whole app, Medium is normal */
    html.fs-s :is(#welcomeView,#countryView,#authView,#appView,#threadView,#groupView,#infoView,#ginfoView,#profileView,#createView,#aiView,#callView,.zpg,.zpop,.zgs,.zlock){zoom:.88}
    html.fs-l :is(#welcomeView,#countryView,#authView,#appView,#threadView,#groupView,#infoView,#ginfoView,#profileView,#createView,#aiView,#callView,.zpg,.zpop,.zgs,.zlock){zoom:1.18}
    /* Chat bubble colour picker */
    `
];
function zAccessibilityCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-accessibility', n); s.textContent = ZACCESSIBILITY_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== accessibility code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 3946-3979 of the main script) ---------- */
    /* ---------- Accessibility ---------- */
    function accSet() { var d = { contrast: false, msgs: true, emoji: true, stickers: true, gifs: true }; var s = lsGet('zaply_acc', {}); for (var k in s) d[k] = s[k]; return d; }
    function accSave(k, v) { var s = accSet(); s[k] = v; lsSet('zaply_acc', s); applyAcc(); }
    function applyAcc() {
      var a = accSet(), h = document.documentElement.classList;
      h.toggle('hc', !!a.contrast); h.toggle('noanim-msg', !a.msgs); h.toggle('noanim-emoji', !a.emoji); h.toggle('noanim-stk', !a.stickers); try { applyGifs(); } catch (e) {}
    }
    function gifFreezeNow(img) {
      try { if (img._gsrc || !img.naturalWidth) return; var c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); var o = img.src; img._gsrc = o; img.src = c.toDataURL('image/png'); } catch (e) {}
    }
    function gifFreeze(img, meta) {
      if (!(meta && (meta.m === 'image/gif' || /\.gif$/i.test(meta.n || '')))) return; img.setAttribute('data-gif', '1');
      if (accSet().gifs) return;
      img.addEventListener('load', function once() { img.removeEventListener('load', once); if (!accSet().gifs) gifFreezeNow(img); });
    }
    function applyGifs() {
      var on = accSet().gifs;
      Array.prototype.forEach.call(document.querySelectorAll('img[data-gif]'), function (im) { if (on) { if (im._gsrc) { im.src = im._gsrc; im._gsrc = null; } } else gifFreezeNow(im); });
    }
    function openAccess() {
      zOpenPage('Accessibility', function (b) {
        zswitchRow(b, 'Increase contrast', 'Darken key colours to make things easier to see while in light mode.', accSet().contrast, function (v) { accSave('contrast', v); });
        var r = mk('button', 'zir'), t = mk('div', 'zt'); t.appendChild(mk('div', '', 'Animation')); t.appendChild(mk('div', 'zl', 'Choose whether chat elements animate automatically.')); r.appendChild(t); b.appendChild(r);
        r.addEventListener('click', openAnimation);
      });
    }
    function openAnimation() {
      zOpenPage('Animation', function (b) {
        b.appendChild(mk('div', 'zfoot', 'When turned on, messages, emoji, stickers or GIFs will animate automatically.'));
        var A = accSet();
        [['smile', 'Messages', 'msgs'], ['smile', 'Emoji', 'emoji'], ['smile', 'Stickers', 'stickers'], ['smile', 'Gifs', 'gifs']].forEach(function (x) {
          var sw = zswitchRow(b, x[1], '', A[x[2]], function (v) { accSave(x[2], v); });
        });
      });
    }
