/* appearance.js - Appearance: chat themes, app theme, wallpapers (colours, AI, live), chat bubble colour, accent colours and the Appearance page, plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zAppearanceBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== appearance styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zAppearanceCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZAPPEARANCE_CSS = [
String.raw`    :root[data-theme="light"]{--bg:#f6f7fb;--card:#ffffff;--text:#1a1d29;--muted:#6b7280;--accent:#4f46e5;--border:#e5e7eb;color-scheme:light}
    :root[data-theme="dark"]{--bg:#0f1117;--card:#181b24;--text:#f3f4f6;--muted:#9ca3af;--accent:#818cf8;--border:#2a2f3b;color-scheme:dark}
    `,
String.raw`.zbc{display:grid;grid-template-columns:repeat(4,1fr);gap:22px 0;padding:22px 14px;justify-items:center}
    .zbc button{width:84px;height:84px;border-radius:50%;border:0;padding:0;position:relative;cursor:pointer}
    .zbc button.on{box-shadow:0 0 0 4px var(--bg),0 0 0 6px #fff}
    .zbc button .zwk{display:none;position:absolute;inset:0;align-items:center;justify-content:center;color:#fff}
    .zbc button.on .zwk{display:flex}`,
String.raw`.zwg{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 12px;padding:14px 16px}
    .zwi{aspect-ratio:3/4;border-radius:18px;border:2px solid transparent;position:relative;padding:0;overflow:hidden;background-size:cover}
    .zwi.on{border-color:var(--acc,#21c063)}
    .zwk{display:none;position:absolute;right:6px;top:6px;width:24px;height:24px;border-radius:50%;background:var(--acc,#21c063);color:#fff;align-items:center;justify-content:center}
    .zwk svg{width:16px;height:16px}
    .zwi.on .zwk,.zwci.on .zwk{display:flex}
    .zwc{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;padding:16px}
    .zwci{aspect-ratio:1;border-radius:50%;border:2px solid transparent;position:relative;padding:0}
    .zwci.on{border-color:var(--text)}
    .zwci .zwk{right:50%;top:50%;transform:translate(50%,-50%)}
    .zaiprev{margin-top:14px;border-radius:16px;overflow:hidden}
    .zaiprev img{width:100%;display:block}`
];
function zAppearanceCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-appearance', n); s.textContent = ZAPPEARANCE_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== appearance code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 4 (was lines 3452-3456 of the main script) ---------- */
    var THEMES;
    function curTheme() { var id = ''; try { id = localStorage.getItem('zaply_theme') || ''; } catch (e) {} return THEMES.filter(function (t) { return t.id === id; })[0] || THEMES[0]; }
    function zAppearanceBind1() {
        /* ---------- Appearance + chat theme ---------- */
      THEMES = [{ id: 'default', n: 'Default', bg: '', mine: '#005c4b', txt: '#fff' }, { id: 'midnight', n: 'Midnight', bg: 'linear-gradient(160deg,#0b1020,#1b2a4a)', mine: '#3b82f6', txt: '#fff' },
      { id: 'forest', n: 'Forest', bg: 'linear-gradient(160deg,#0f2a1d,#1d4d34)', mine: '#21c063', txt: '#06140c' }, { id: 'charcoal', n: 'Charcoal', bg: '#111418', mine: '#21c063', txt: '#06140c' },
      { id: 'orchid', n: 'Orchid', bg: 'linear-gradient(160deg,#cdb4f6,#f3b8e6)', mine: '#7c3aed', txt: '#fff' }, { id: 'rose', n: 'Rose', bg: 'linear-gradient(160deg,#f8c9d4,#e8a0bf)', mine: '#db2777', txt: '#fff' },
      { id: 'sunset', n: 'Sunset', bg: 'linear-gradient(160deg,#f6d365,#fda085)', mine: '#e4572e', txt: '#fff' }, { id: 'ocean', n: 'Ocean', bg: 'linear-gradient(160deg,#7fd6e8,#f6d6b0)', mine: '#0d9488', txt: '#fff' }];
    }

    /* ---------- part 2 of 4 (was lines 3528-3547 of the main script) ---------- */
    /* ---------- App theme (System default / Light / Dark) ---------- */
    function appThemePref() { var t = ''; try { t = localStorage.getItem('zaply_apptheme') || ''; } catch (e) {} return t === 'light' || t === 'dark' ? t : 'system'; }
    function isDarkNow() { var t = appThemePref(); if (t === 'dark') return true; if (t === 'light') return false; return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); }
    function applyAppTheme() {
      var t = appThemePref(), h = document.documentElement;
      if (t === 'system') h.removeAttribute('data-theme'); else h.setAttribute('data-theme', t);
      h.classList.toggle('isdark', isDarkNow()); h.classList.toggle('islight', !isDarkNow());
      try { var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', isDarkNow() ? '#0b1014' : '#f6f7fb'); } catch (e) {}
      try { applyTheme(); } catch (e) {}
      try { window.zpApplyPremTheme && window.zpApplyPremTheme(); } catch (e) {}
    }
    function openThemeChooser() {
      zOpenPage('Choose theme', function (b) {
        zradios(b, '', [['system', 'System default'], ['light', 'Light'], ['dark', 'Dark']], appThemePref(), function (v) {
          try { localStorage.setItem('zaply_apptheme', v); } catch (e) {} try { ZP.set('premtheme', 'off'); } catch (e) {} applyAppTheme();
        });
        var pt = mk('button', 'zpm-cta', 'Premium Theme'); pt.style.margin = '12px 18px'; pt.addEventListener('click', function () { window.zpOpen.themes(); }); b.appendChild(pt);
        b.appendChild(mk('div', 'zfoot', 'System default follows your phone\u2019s light or dark setting.'));
      });
    }
    function zAppearanceBind2() {
      try { if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { applyAppTheme(); }); } catch (e) {}
    }

    /* ---------- part 3 of 4 (was lines 3551-3696 of the main script) ---------- */
    var WALL_DIR, WALL_NAMES, WALLS, WCOLORS, DOODLE_BODY, DOODLE_CACHE, DEFAULT_WALL, DEF_WALL_OK, dwi, ACCENTS;
    /* ---------- Wallpapers (90 ready-made + gallery + colour + AI) ---------- */
    function emojiTile(list, size) {
      var pos = [[.24, .27, -14], [.74, .2, 12], [.5, .62, -6], [.16, .8, 10], [.86, .76, -12]], s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '">';
      list.forEach(function (e, i) { var p = pos[i % pos.length], x = Math.round(p[0] * size), y = Math.round(p[1] * size); s += '<text x="' + x + '" y="' + y + '" font-size="' + Math.round(size * .22) + '" text-anchor="middle" transform="rotate(' + p[2] + ' ' + x + ' ' + y + ')">' + e + '</text>'; });
      return 'data:image/svg+xml;utf8,' + encodeURIComponent(s + '</svg>');
    }
    function wallUrl(w, wd, ht) { return 'https://image.pollinations.ai/prompt/' + encodeURIComponent(w.p) + '?width=' + wd + '&height=' + ht + '&nologo=true&seed=' + w.s; }
    function doodleTile(dark) {
      var k = dark ? 'd' : 'l'; if (DOODLE_CACHE[k]) return DOODLE_CACHE[k];
      var c = dark ? 'rgba(150,185,215,.15)' : 'rgba(20,50,90,.13)';
      var s = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480" fill="none" stroke="' + c + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + DOODLE_BODY + '</svg>';
      return DOODLE_CACHE[k] = 'data:image/svg+xml;utf8,' + encodeURIComponent(s);
    }
    function defaultChatBg() {
      var d = isDarkNow();
      if (DEF_WALL_OK) { window.__defBlend = d ? 'difference' : 'normal'; return 'url("' + DEFAULT_WALL + '") center/cover no-repeat ' + (d ? '#f2f6fb' : '#eceff1'); }
      window.__defBlend = '';
      return 'url("' + doodleTile(d) + '") 0 0/480px 480px repeat,' + (d ? 'linear-gradient(170deg,#0e1b29,#0b1621 50%,#0f2031)' : 'linear-gradient(160deg,#dbe7f3,#eef3f8 55%,#d6e2ee)');
    }
    function applyTheme() {
      applyAccent(); applyIcon();
      var t = curTheme(), r = document.documentElement.style; r.setProperty('--thmine', t.mine); r.setProperty('--thtxt', t.txt); var bc = lsGet('zaply_bubble', null); if (bc && bc.c) { r.setProperty('--thmine', bc.c); r.setProperty('--thtxt', bc.t); } document.documentElement.classList.toggle('zbubc', !!((bc && bc.c) || t.id !== 'default'));
      var m = $('msgs'); if (!m) return; var w = (openWith && lsGet('zaply_cwall_' + openWith, null)) || lsGet('zaply_wall', null), bg = '';
      var usedDef = false;
      if (w && w.css) bg = (w.k === 'preset' && w.css.indexOf('svg+xml') > -1) ? 'linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,.45)),' + w.css : w.css; else if (t.bg) bg = t.bg; else { bg = defaultChatBg(); usedDef = true; }
      if (document.documentElement.classList.contains('zlive')) bg = 'transparent'; m.style.setProperty('background', bg, 'important'); m.style.backgroundBlendMode = (usedDef && window.__defBlend && bg !== 'transparent') ? window.__defBlend : '';
    }
    function setWall(w) { var wk = window.__cw ? 'zaply_cwall_' + window.__cw : 'zaply_wall'; try { if (w && !window.__cw) window.zpClearPrem && window.zpClearPrem(); } catch (e) {} try { if (window.__cw || openWith) ZP.set('wallown_' + (window.__cw || openWith), 1); } catch (e) {} if (w) { if (!lsSet(wk, w)) { toast('Not enough space to save that wallpaper'); return false; } } else { try { localStorage.removeItem(wk); } catch (e) {} } applyTheme(); try { if (window.__cw && w && window.zpChatApi) {} } catch (e) {} return true; }
    function openWallpaper() {
      zOpenPage('Wallpaper', function (b) {
        var hd = b.parentNode.querySelector('.zpg-h'), more = mk('button'); more.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>';
        more.style.marginLeft = 'auto'; hd.appendChild(more); more.addEventListener('click', function () { zsheet('Wallpaper', [['Reset to default wallpaper', function () { setWall(null); toast('Wallpaper reset', true); grid.querySelectorAll('.on').forEach(function (x) { x.classList.remove('on'); }); }]]); });
        var file = document.createElement('input'); file.type = 'file'; file.accept = 'image/*'; file.style.display = 'none'; b.appendChild(file);
        file.addEventListener('change', function () {
          var f = file.files && file.files[0]; if (!f) return; toast('Setting wallpaper\u2026');
          wallFromBlob(f, 'gallery').then(function (ok) { if (ok) toast('Wallpaper set', true); }).catch(function () { toast('Could not use that photo'); });
          file.value = '';
        });
        zrows(b, [['image', 'Choose from gallery', function () { file.click(); }]]);
        var grid = mk('div', 'zwg'), cur = lsGet(window.__cw ? 'zaply_cwall_' + window.__cw : 'zaply_wall', null);
        var io = window.IntersectionObserver ? new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); wallThumb(e.target); });
        }, { rootMargin: '300px' }) : null;
        WALLS.forEach(function (w, i) {
          var x = mk('button', 'zwi' + ((cur && ((cur.k === 'preset' && cur.css === w.css) || (cur.k === 'photo' && cur.i === i))) ? ' on' : '')); x.style.background = w.css; x._w = w; x.setAttribute('aria-label', w.c + ' ' + w.n); x.innerHTML = '<span class="zwk">' + zico('check') + '</span>';
          x.addEventListener('click', function () {
            toast('Setting wallpaper\u2026');
            wallResolve(w).then(function (src) {
              if (setWall({ css: 'url("' + src + '") center/cover no-repeat', k: 'photo', i: i })) { grid.querySelectorAll('.on').forEach(function (y) { y.classList.remove('on'); }); x.classList.add('on'); toast('Wallpaper set', true); }
            }).catch(function () { toast('Couldn\u2019t load that picture. Check your internet and try again.'); });
          });
          grid.appendChild(x); if (io) io.observe(x); else x._w = w;
        });
        b.appendChild(grid);
      }, function () { window.__cw = null; });
    }
    function openWallColors() {
      zOpenPage('Set a colour', function (b) {
        var g = mk('div', 'zwc'), cur = lsGet(window.__cw ? 'zaply_cwall_' + window.__cw : 'zaply_wall', null);
        WCOLORS.forEach(function (c) {
          var x = mk('button', 'zwci' + (cur && cur.css === c ? ' on' : '')); x.style.background = c; x.setAttribute('aria-label', 'Colour ' + c); x.innerHTML = '<span class="zwk">' + zico('check') + '</span>';
          x.addEventListener('click', function () { if (setWall({ css: c, k: 'color' })) { g.querySelectorAll('.on').forEach(function (y) { y.classList.remove('on'); }); x.classList.add('on'); toast('Wallpaper set', true); } }); g.appendChild(x);
        });
        b.appendChild(g);
      });
    }
    function openWallAI() {
      zOpenPage('Create with AI', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
        w.appendChild(mk('div', 'sub', 'Describe the wallpaper you want, for example \u201cgolden sunset over the sea\u201d.'));
        var inp = mk('textarea', 'zin'); inp.rows = 3; inp.maxLength = 200; inp.placeholder = 'Describe your wallpaper'; inp.style.marginTop = '8px'; w.appendChild(inp);
        var go = mk('button', 'primary', 'Create wallpaper'); go.style.marginTop = '12px'; w.appendChild(go);
        var prev = mk('div', 'zaiprev hidden'), img = document.createElement('img'); prev.appendChild(img); w.appendChild(prev);
        var use = mk('button', 'primary hidden', 'Set as wallpaper'); use.style.marginTop = '12px'; w.appendChild(use); var blob = null;
        go.addEventListener('click', function () {
          var pr = inp.value.trim(); if (!pr) return toast('Describe the wallpaper first');
          var ctl = window.AbortController ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, 60000) : 0;
          go.disabled = true; go.textContent = 'Creating\u2026'; use.classList.add('hidden'); blob = null;
          fetch('https://image.pollinations.ai/prompt/' + encodeURIComponent(pr + ', phone wallpaper, vertical, no text') + '?width=720&height=1280&nologo=true&seed=' + Math.floor(Math.random() * 1e6), ctl ? { signal: ctl.signal } : {})
            .then(function (r) { if (!r.ok) throw new Error('bad'); return r.blob(); }).then(function (bl) { if (!/^image\//.test(bl.type)) throw new Error('bad'); blob = bl; img.src = URL.createObjectURL(bl); prev.classList.remove('hidden'); use.classList.remove('hidden'); })
            .catch(function () { toast('Couldn\u2019t create the wallpaper. Try again in a moment.'); }).then(function () { clearTimeout(t); go.disabled = false; go.textContent = blob ? 'Try again' : 'Create wallpaper'; });
        });
        use.addEventListener('click', function () {
          if (!blob) return;
          wallFromBlob(blob, 'ai').then(function (ok) { if (ok) toast('Wallpaper set', true); }).catch(function () { toast('Could not set the wallpaper'); });
        });
      });
    }
    function applyAccent() { var a = lsGet('zaply_accent', null); if (a) document.documentElement.style.setProperty('--acc', a); else document.documentElement.style.removeProperty('--acc'); }
    function openAppColors() {
      zOpenPage('Text theme', function (b) {
        var g = mk('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(5,1fr);gap:16px 10px;padding:20px;justify-items:center'; b.appendChild(g);
        var cur = lsGet('zaply_accent', '#21c063');
        ACCENTS.forEach(function (c) {
          var x = mk('button'); x.setAttribute('aria-label', c[0]); x.style.cssText = 'width:52px;height:52px;border-radius:26px;border:3px solid ' + (c[1] === cur ? '#fff' : 'transparent') + ';background:' + c[1] + ';padding:0;box-shadow:0 1px 6px rgba(0,0,0,.3)';
          x.addEventListener('click', function () { lsSet('zaply_accent', c[1]); applyAccent(); Array.prototype.forEach.call(g.children, function (y) { y.style.borderColor = 'transparent'; }); x.style.borderColor = '#fff'; });
          g.appendChild(x);
        });
        b.appendChild(mk('div', 'zfoot', 'Buttons, switches and highlights use the colour you pick.'));
      });
    }
    function openAppearance() {
      zOpenPage('Appearance', function (b) {
        zrows(b, [['palette', 'Default chat theme', openThemes]]);
        b.appendChild(mk('div', 'zsep')); var h = mk('div', 'zsec'); h.innerHTML = '<span style="color:#21c063">\u25c6</span> Zanply Plus'; b.appendChild(h);
        zrows(b, [['smile', 'App icon', openAppIcons], ['image', 'Wallpaper for both sides', function () { window.zpOpen.wpBoth(); }], ['anim', 'Live wallpapers', function () { window.zpOpen.liveWp(); }], ['palette', 'Premium Themes', function () { window.zpOpen.themes(); }]]);
        var f = mk('div', 'zfoot'); f.innerHTML = 'Subscribe to Zanply Premium to unlock exclusive app icons, wallpapers for both sides and live wallpapers. <a href="#" style="color:#21c063;font-weight:600;text-decoration:none">Explore benefits</a>';
        f.querySelector('a').addEventListener('click', function (e) { e.preventDefault(); soon('Zanply Plus')(); }); b.appendChild(f);
      });
    }
    function openThemes() {
      zOpenPage('Chat theme', function (b) {
        b.appendChild(mk('div', 'zsec', 'Themes')); var g = mk('div', 'zth'); b.appendChild(g);
        THEMES.forEach(function (t) {
          var x = mk('button', t.id === curTheme().id ? 'on' : ''); x.style.background = t.bg || defaultChatBg(); x.style.setProperty('--mc', t.mine); x.setAttribute('aria-label', t.n); x.appendChild(mk('i')); x.appendChild(mk('i', 'm'));
          x.addEventListener('click', function () { try { window.zpClearPrem && window.zpClearPrem(); } catch (e) {} try { localStorage.setItem('zaply_theme', t.id); localStorage.removeItem('zaply_wall'); localStorage.removeItem('zaply_bubble'); } catch (e) {} applyTheme(); Array.prototype.forEach.call(g.children, function (y) { y.classList.remove('on'); }); x.classList.add('on'); });
          g.appendChild(x);
        });
        b.appendChild(mk('div', 'zfoot', 'The chat bubble and wallpaper will both change.'));
        b.appendChild(mk('div', 'zsec', 'Customise')); zrows(b, [['chat', 'Chat bubble', openBubble], ['palette', 'Wallpaper', openWallpaper]]);
      });
    }
    function zAppearanceBind3() {
        /* Your own wallpapers: upload the pictures to the "wallpapers" folder on GitHub and list the file names (without .jpg) here */
      WALL_DIR = '/wallpapers/';
      WALL_NAMES = ['1792135139884','1792582122960','1792582125502','1792582127468','1792582129411','1792582131257','1792582134621','1792582136304','1792582137959','1792582148635','1792582150995','1792582152726','1792582157823','1792582159484','1792582161411','1792582163398','1792582165741','1792582167671','1792582171617','1792582177909','1792582179891','1792582196319','1792582198128','1792582199900','1792582204591','1792582207389','1792582209418','1792582212172','1792582214809','1792582229933','1792582231670','1792582233748','1792582235825','1792582237870','1792582245677','1792582249540','1792582253938','1792582280084','1792582282491','1792582286869','1792582295472','1792582297134','1792582298806','1792582300513','1792582302142','1792582303983','1792582307107'];
      WALLS = WALL_NAMES.map(function (id, k) {
      var f = WALL_DIR + id + '.jpg';
      return { f: f, own: 1, c: 'Wallpapers', n: 'Wallpaper ' + (k + 1), css: 'linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,.28)),url("' + f + '") center/cover no-repeat,linear-gradient(160deg,#1f2937,#4b5563)' };
    });
      WCOLORS = (function () {
      var out = [], H = [0, 24, 45, 95, 150, 180, 205, 232, 272, 322], L = [22, 36, 50, 64, 80];
      L.forEach(function (l) { H.forEach(function (h) { out.push('hsl(' + h + ',' + (l > 70 ? 70 : 62) + '%,' + l + '%)'); }); }); return out;
    })();
      DOODLE_BODY = '<g transform="translate(45 40) rotate(-8) scale(0.9)"><path d="M-12 8a16 16 0 1124 0c0 6-6 8-6 14h-12c0-6-6-8-6-14z"/><path d="M-6 26h12M-4 31h8"/></g><g transform="translate(122 46) rotate(-16) scale(0.82)"><circle r="13"/><ellipse rx="26" ry="8" transform="rotate(-20)"/></g><g transform="translate(203 37) rotate(3) scale(0.78)"><rect x="-18" y="-6" width="36" height="26"/><rect x="-21" y="-14" width="42" height="9"/><path d="M0 -14V20M0 -14c-6-10-16-8-14-2M0 -14c6-10 16-8 14-2"/></g><g transform="translate(283 34) rotate(1) scale(0.86)"><path d="M-6 16V-18l18-4v32"/><circle cx="-12" cy="16" r="6"/><circle cx="6" cy="12" r="6"/></g><g transform="translate(359 41) rotate(25) scale(0.78)"><path d="M-12 4h24l-4 22h-16z"/><path d="M0 4V-12"/><circle cx="0" cy="-20" r="5"/><circle cx="-9" cy="-16" r="5"/><circle cx="9" cy="-16" r="5"/><circle cx="-5" cy="-26" r="5"/><circle cx="5" cy="-26" r="5"/></g><g transform="translate(444 37) rotate(-8) scale(0.82)"><ellipse cx="0" cy="8" rx="14" ry="18"/><path d="M-8 -10L-12 -26M0 -10V-30M8 -10L12 -26M-10 0l20 16M10 0l-20 16"/></g><g transform="translate(41 117) rotate(-27) scale(0.78)"><path d="M-16 -14h28v26a8 8 0 01-8 8h-12a8 8 0 01-8-8z"/><path d="M12 -8h6a6 6 0 010 14h-6"/><path d="M-6 -22q4-5 0-10M4 -22q4-5 0-10"/></g><g transform="translate(122 125) rotate(-22) scale(0.9)"><circle r="22"/><path d="M-18 -12q18-8 36 0M-18 12q18 8 36 0M0 -22q-12 22 0 44M0 -22q12 22 0 44"/></g><g transform="translate(194 126) rotate(-10) scale(0.9)"><path d="M-28 -4L28 -22L8 24L-2 6zM-28 -4L-2 6M28 -22L-2 6"/></g><g transform="translate(274 113) rotate(26) scale(0.78)"><path d="M-20 0a20 18 0 0140 0z"/><path d="M-8 0v14h16V0"/><circle cx="-8" cy="-8" r="3"/><circle cx="8" cy="-6" r="2.5"/></g><g transform="translate(356 116) rotate(-25) scale(0.9)"><circle cx="-10" cy="14" r="8"/><circle cx="12" cy="10" r="8"/><path d="M-10 6Q-8 -14 8 -22M12 2Q12 -12 8 -22M8 -22q8-6 14-2q-4 8-14 2"/></g><g transform="translate(439 124) rotate(-3) scale(0.9)"><path d="M-18 18C-22 -10 0 -24 22 -22 24 0 10 22 -18 18zM-18 18L8 -8"/></g><g transform="translate(34 202) rotate(12) scale(0.82)"><path d="M-22 -4a22 16 0 0144 0z"/><path d="M-24 4q6 6 12 0t12 0t12 0t12 0"/><path d="M-22 12h44a0 0 0 010 0 6 6 0 01-6 8h-32a6 6 0 01-6-8z"/></g><g transform="translate(125 203) rotate(-11) scale(0.86)"><path d="M-26 2a26 26 0 0152 0q-6-6-13 0-6-6-13 0-7-6-13 0-7-6-13 0z"/><path d="M0 2v24a5 5 0 01-10 0"/></g><g transform="translate(194 197) rotate(-7) scale(0.78)"><path d="M-12 0L0 30L12 0z"/><path d="M-12 0a12 12 0 0124 0"/><circle cx="0" cy="-17" r="4"/></g><g transform="translate(279 205) rotate(-21) scale(0.82)"><path d="M-10 -10L10 -2L-16 24z"/><path d="M-10 -10l-4-12M-10 -10l-12-4M-10 -10l-10 6"/></g><g transform="translate(356 204) rotate(-22) scale(0.78)"><circle r="20"/><circle r="7"/><path d="M-14 -10q4 2 6 0M8 -14q4 1 5 4M10 8q4-2 6 1M-12 8q3 3 6 1"/></g><g transform="translate(433 200) rotate(23) scale(0.9)"><rect x="-24" y="-16" width="48" height="32" rx="4"/><path d="M-24 -14L0 4L24 -14"/></g><g transform="translate(35 283) rotate(7) scale(0.82)"><path d="M-14 12c0-4 4-6 4-16a10 10 0 0120 0c0 10 4 12 4 16z"/><path d="M-4 16a4 4 0 008 0M0 -16v-4"/></g><g transform="translate(120 281) rotate(-16) scale(0.82)"><path d="M-22 12a10 10 0 010-20 14 14 0 0126-4 12 12 0 019 24z"/></g><g transform="translate(199 283) rotate(-4) scale(0.78)"><path d="M0 18C-30 -2 -18 -24 0 -10 18 -24 30 -2 0 18z"/></g><g transform="translate(279 279) rotate(-15) scale(0.78)"><circle cx="-20" cy="-6" r="6"/><circle cx="-20" cy="6" r="6"/><circle cx="20" cy="-6" r="6"/><circle cx="20" cy="6" r="6"/><path d="M-14 -5h28M-14 5h28"/></g><g transform="translate(357 286) rotate(23) scale(0.86)"><path d="M0 -28c10 8 12 24 8 36h-16c-4-12-2-28 8-36z"/><circle cx="0" cy="-8" r="4"/><path d="M-8 4l-9 10 9-1M8 4l9 10-9-1M-4 14l4 10 4-10"/></g><g transform="translate(447 273) rotate(-15) scale(0.82)"><path d="M0 -22l6 14 15 1-12 10 4 15-13-8-13 8 4-15-12-10 15-1z"/></g><g transform="translate(39 366) rotate(10) scale(0.78)"><path d="M-22 -8h44a10 10 0 0110 12l-4 12a6 6 0 01-10 0l-4-6h-24l-4 6a6 6 0 01-10 0l-4-12a10 10 0 0110-12z"/><path d="M-16 -2v8M-20 2h8"/><circle cx="14" cy="0" r="2"/><circle cx="20" cy="4" r="2"/></g><g transform="translate(113 355) rotate(-15) scale(0.9)"><circle cx="0" cy="-10" r="14"/><path d="M0 4V30M-8 -10a8 8 0 018-8M0 -10a4 4 0 014-4"/></g><g transform="translate(197 353) rotate(21) scale(0.86)"><path d="M-22 16L-26 -14L-12 -2L0 -20L12 -2L26 -14L22 16z"/><path d="M-22 22h44"/></g><g transform="translate(286 357) rotate(-4) scale(0.78)"><path d="M-24 0q14-18 32 0q-18 18-32 0z"/><path d="M8 0l16-10v20z"/><circle cx="-14" cy="-2" r="1.5"/></g><g transform="translate(354 354) rotate(-15) scale(0.82)"><path d="M-22 8a16 14 0 0030 0c8 0 14-6 10-12h-10c0-14-10-20-18-14-6 5-2 14-6 14z"/><circle cx="-6" cy="-12" r="1.5"/></g><g transform="translate(433 362) rotate(-5) scale(0.86)"><path d="M-24 8h48l-8 14h-32z"/><path d="M0 8V-26L18 2H0M-4 2L-14 -6"/></g><g transform="translate(42 440) rotate(-20) scale(0.9)"><path d="M-22 -18c2 22 16 34 38 30 4-1 3-5-1-5-18 0-28-10-30-27z"/></g><g transform="translate(126 442) rotate(-20) scale(0.9)"><rect x="-24" y="-12" width="48" height="32" rx="6"/><circle cx="0" cy="4" r="9"/><path d="M-10 -12l3-6h14l3 6"/></g><g transform="translate(195 443) rotate(-19) scale(0.86)"><circle r="18"/><path d="M-7 -5v2M7 -5v2M-9 5q9 9 18 0"/></g><g transform="translate(287 436) rotate(24) scale(0.82)"><path d="M-24 0q6-8 12 0t12 0t12 0t12 0"/></g><g transform="translate(364 436) rotate(-18) scale(0.82)"><path d="M12 -22a22 22 0 1012 30 18 18 0 01-12-30z"/></g><g transform="translate(443 439) rotate(28) scale(0.9)"><path d="M-22 4c-4-14 8-24 20-20 14-4 28 8 22 22-4 14-20 16-30 12-6-2-10-6-12-14z"/><circle cx="0" cy="2" r="8"/></g>';
      DOODLE_CACHE = {};
        /* The wallpaper everyone gets until they choose their own. Upload the picture to the "wallpapers" folder on GitHub with this name.
       In dark mode the same picture is turned dark automatically. */
      DEFAULT_WALL = '/wallpapers/default.jpg';
      DEF_WALL_OK = false;
      try { dwi = new Image(); dwi.onload = function () { DEF_WALL_OK = true; try { applyTheme(); } catch (e) {} }; dwi.src = DEFAULT_WALL; } catch (e) {}
        /* Chat bubble colour / chat theme: beats the fixed green bubbles in the stylesheet (only when the person picked one) */
      zInjectCss('zbubcss', 'html.zbubc #msgs .bub.mine,html.zbubc.islight #msgs .bub.mine,html.zbubc.isdark #msgs .bub.mine{background:var(--thmine)!important;color:var(--thtxt)!important}html.zbubc #msgs .bub.mine small,html.zbubc #msgs .bub.mine .tk,html.zbubc.islight #msgs .bub.mine small,html.zbubc.islight #msgs .bub.mine .tk{color:var(--thtxt)!important;opacity:.75}');
        /* ---------- Appearance ---------- */
    /* ---------- App icon + App theme ---------- */
      ACCENTS = [['Zanply green', '#21c063'], ['Emerald', '#059669'], ['Mint', '#10b981'], ['Teal', '#0d9488'], ['Cyan', '#06b6d4'], ['Sky', '#0ea5e9'], ['Blue', '#3b82f6'], ['Royal', '#2563eb'], ['Indigo', '#4f46e5'], ['Violet', '#7c3aed'],
      ['Purple', '#9333ea'], ['Orchid', '#c026d3'], ['Magenta', '#db2777'], ['Rose', '#e11d48'], ['Red', '#ef4444'], ['Coral', '#f97316'], ['Orange', '#ea580c'], ['Amber', '#f59e0b'], ['Gold', '#ca8a04'], ['Lime', '#65a30d'],
      ['Olive', '#4d7c0f'], ['Forest', '#15803d'], ['Jade', '#00a86b'], ['Ocean', '#0369a1'], ['Navy', '#1e3a8a'], ['Plum', '#86198f'], ['Wine', '#9f1239'], ['Brown', '#92400e'], ['Slate', '#475569'], ['Graphite', '#374151']];
    }

    /* ---------- part 4 of 4 (was lines 4489-4519 of the main script) ---------- */
    var BUBBLE_COLORS, WQ, WQB;
    function textOnColor(hex) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? '#06140c' : '#ffffff'; }
    function openBubble() {
      zOpenPage('Chat bubble', function (b) {
        var hd = b.parentNode.querySelector('.zpg-h'), more = mk('button');
        more.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>';
        more.style.marginLeft = 'auto'; hd.appendChild(more);
        var g = mk('div', 'zbc'), cur = lsGet('zaply_bubble', null);
        more.addEventListener('click', function () { zsheet('Chat bubble', [['Reset to default colour', function () { try { localStorage.removeItem('zaply_bubble'); } catch (e) {} applyTheme(); g.querySelectorAll('.on').forEach(function (y) { y.classList.remove('on'); }); toast('Bubble colour reset', true); }]]); });
        BUBBLE_COLORS.forEach(function (c) {
          var x = mk('button', cur && cur.c === c ? 'on' : ''); x.style.background = c; x.setAttribute('aria-label', 'Bubble colour ' + c); x.innerHTML = '<span class="zwk">' + zico('check') + '</span>';
          x.addEventListener('click', function () { lsSet('zaply_bubble', { c: c, t: textOnColor(c) }); applyTheme(); g.querySelectorAll('.on').forEach(function (y) { y.classList.remove('on'); }); x.classList.add('on'); });
          g.appendChild(x);
        });
        b.appendChild(g);
      });
    }
    function wallProbe(src, ms) { return new Promise(function (res, rej) { var im = new Image(), t = setTimeout(function () { im.src = ''; rej(new Error('slow')); }, ms || 45000); im.onload = function () { clearTimeout(t); res(src); }; im.onerror = function () { clearTimeout(t); rej(new Error('bad')); }; im.src = src; }); }
    function wallResolve(w) { if (w.own) return wallProbe(w.f, 30000).catch(function () { return wallProbe(w.f, 30000); }); return wallProbe(w.f, 8000).catch(function () { return wallProbe(wallUrl(w, 720, 1280), 60000).catch(function () { return new Promise(function (r) { setTimeout(r, 2500); }).then(function () { return wallProbe(wallUrl(w, 720, 1280), 60000); }); }); }); }
    function wallPump() { if (WQB || !WQ.length) return; WQB = true; var el = WQ.shift(), w = el._w; wallProbe(wallUrl(w, 720, 1280), 60000).then(function (s) { el.style.background = 'url("' + s + '") center/cover no-repeat'; }).catch(function () {}).then(function () { WQB = false; setTimeout(wallPump, 400); }); }
    function wallThumb(el) { var w = el._w; if (!w) return; if (w.own) { wallProbe(w.f, 30000).then(function (s) { el.style.background = 'url("' + s + '") center/cover no-repeat'; }).catch(function () {}); return; } wallProbe(w.f, 8000).then(function (s) { el.style.background = 'url("' + s + '") center/cover no-repeat'; }).catch(function () { WQ.push(el); wallPump(); }); }
    function wallFromBlob(blob, k) {
      function enc(side, q) { return prepImage(blob, side, q).then(function (r) { return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = rej; fr.readAsDataURL(r.blob); }); }).then(function (u) { return { css: 'url("' + u + '") center/cover no-repeat', k: k }; }); }
      return enc(1280, 0.72).then(function (w) { if (lsSet(window.__cw ? 'zaply_cwall_' + window.__cw : 'zaply_wall', w)) { applyTheme(); return true; } return enc(720, 0.55).then(function (w2) { return setWall(w2); }); });
    }
    function zAppearanceBind4() {
      $('menuTheme').addEventListener('click', function () { $('menuBox').classList.add('hidden'); openThemeChooser(); });
        /* ---------- Chat bubble colour (Appearance > Chat theme > Chat bubble) ---------- */
      BUBBLE_COLORS = ['#1f7a4d', '#17513b', '#0b4f9c', '#0a3566', '#4b3aa8', '#2f2a66', '#0d5a94', '#0a3a5a', '#7a3290', '#4b2468', '#4d4d4d', '#333333', '#8a3b22', '#52302a', '#415a3c', '#2e3a2c', '#05615b', '#0a3f3d', '#7d1030', '#5a1224', '#6b4128', '#3d2a20', '#7d6650', '#3f372d', '#0e7a64', '#0f4c40', '#b59a00', '#5c5000', '#577a28', '#2f4416', '#c0285f', '#5c2040'];
        /* ---------- Wallpapers: real file first (/themes/..), then a generated picture; never fills localStorage ---------- */
      WQ = [];
      WQB = false;
    }
