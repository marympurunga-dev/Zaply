/* premium.js - Zanply Premium: the Premium page, plans and checkout, every Premium feature, Stars, Affiliate, the gift picker and Send a gift (with its AI quiz), plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zPremiumBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== premium styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zPremiumCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZPREMIUM_CSS = [
String.raw`/* Premium */
    :root{--zp-bg:#f3f5fa;--zp-card:#ffffff;--zp-line:rgba(0,0,0,.1)}
    @media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--zp-bg:#141a26;--zp-card:#202a3a;--zp-line:rgba(255,255,255,.12)}}
    :root[data-theme="dark"]{--zp-bg:#141a26;--zp-card:#202a3a;--zp-line:rgba(255,255,255,.12)}
    :root[data-theme="light"]{--zp-bg:#f3f5fa;--zp-card:#ffffff;--zp-line:rgba(0,0,0,.1)}
    .zpg.zprem{background:var(--zp-bg);color:var(--text)}
    .zprem .zpg-h{background:transparent}
    .zpm-hero{text-align:center;padding:10px 20px 6px;position:relative}
    .zpm-hero h2{font-size:24px;margin:14px 0 8px}
    .zpm-hero p{margin:0 auto;max-width:330px;line-height:1.4;opacity:.92}
    .zpm-plans,.zpm-list{background:var(--zp-card);border-radius:18px;margin:16px 14px}
    .zpm-plan,.zpm-f{border-radius:0}
    .zpm-plan{display:flex;align-items:center;gap:14px;padding:14px 16px;width:100%;background:none;border:0;color:inherit;text-align:left;cursor:pointer}
    .zpm-plan+.zpm-plan{border-top:1px solid var(--zp-line)}
    .zpm-plan .rd{width:34px;height:34px;border-radius:50%;border:2px solid #8a93a3;color:#fff;flex:none;display:flex;align-items:center;justify-content:center}
    .zpm-plan.on .rd{background:#4d9bff;border-color:#4d9bff}
    .zpm-plan .nm{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px}.zpm-plan .nm s{opacity:.6}
    .zpm-plan .nm>div{flex-basis:100%;color:var(--muted)}
    .zpm-plan .badge{background:#3b82f6;color:#fff;border-radius:999px;font-size:11px;font-weight:600;line-height:1.2;padding:3px 9px;margin:0;white-space:nowrap}
    .zpm-f{display:flex;gap:14px;align-items:flex-start;padding:14px 16px;width:100%;background:none;border:0;color:inherit;text-align:left;cursor:pointer}
    .zpm-f+.zpm-f{border-top:1px solid var(--zp-line)}
    .zpm-f .ic svg{display:block}.zpm-f .ic{width:36px;height:36px;border-radius:9px;flex:none;display:flex;align-items:center;justify-content:center;font-size:18px}
    .zpm-f .tx{flex:1}.zpm-f .tx small{display:block;opacity:.6;margin-top:3px;line-height:1.35;font-size:14px;font-weight:400}
    .zpm-f .ch{opacity:.55;align-self:center}
    .zpm-cta{position:sticky;bottom:14px;margin:8px 14px 14px;height:56px;border-radius:28px;border:0;color:#fff;font-size:17px;width:calc(100% - 28px);background:linear-gradient(90deg,#6c8cff,#c25cf0 60%,#ff6fb5);cursor:pointer}
    /* Stars + gift picker + affiliate */
    .zgs{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.55);display:flex;align-items:flex-end}
    .zgs-d{background:var(--card,#1f2a37);color:var(--text);width:100%;max-height:82vh;border-radius:18px 18px 0 0;display:flex;flex-direction:column;overflow:hidden;max-width:720px;margin:0 auto}
    .zgs-t{padding:18px 20px;font-size:20px;font-weight:700;border-bottom:1px solid var(--border)}
    .zgs-s{padding:14px 20px;border:0;border-bottom:1px solid var(--border);background:transparent;color:var(--text);font:inherit;width:100%;box-sizing:border-box;outline:none;border-radius:0;margin:0}
    .zgs-l{overflow-y:auto;flex:1}
    .zgs-h{padding:12px 20px 4px;color:var(--acc,#4d9bff);font-size:14px}
    .zgs-r{display:flex;align-items:center;gap:14px;padding:10px 20px;width:100%;box-sizing:border-box;background:none;border:0;color:var(--text);text-align:left;cursor:pointer}
    .zgs-r .av{width:48px;height:48px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;color:#fff;font-size:19px;background-size:cover;background-position:center}
    .zgs-r .nm{flex:1;min-width:0}.zgs-r .nm small{display:block;color:var(--muted);margin-top:2px}
    .zgs-r .kb{padding:6px 10px;opacity:.7}
    .zst-hero{text-align:center;padding:6px 20px}
    .zst-hero p{opacity:.9;line-height:1.4;margin:6px 0 0}
    .zst-hero a{color:#4d9bff;text-decoration:none}
    .zaf-circle{width:130px;height:130px;border-radius:50%;margin:10px auto 0;display:flex;align-items:center;justify-content:center;font-size:56px;background:radial-gradient(circle at 35% 30%,#c06bff,#6b3df0);box-shadow:0 0 0 5px #8f7bff55 inset}
    .zaf-card{background:var(--zp-card);border-radius:18px;margin:18px 14px;padding:6px 0;color:inherit}
    .zaf-row{display:flex;gap:16px;padding:12px 18px}
    .zaf-row .i{font-size:24px;width:30px;text-align:center}
    .zaf-row small{display:block;opacity:.6;margin-top:3px;font-weight:400;line-height:1.35}`,
String.raw`/* locked chats */
.zlk-btn{border:1px solid var(--border);background:transparent;color:var(--accent,#21c063);border-radius:16px;padding:6px 12px;font-size:13px;font-weight:600;display:flex;align-items:center;gap:6px;cursor:pointer}`,
String.raw`/* premium crown badge + selected tick */
.zcrown{position:absolute;top:-8px;right:-8px;width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#ffe27a,#f5a623);display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.4);z-index:2}
.zcrown svg{width:15px;height:15px;fill:#4a2f00}`,
String.raw`html body .zp-tr button{min-height:36px}`
];
function zPremiumCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-premium', n); s.textContent = ZPREMIUM_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== premium code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 2 (was lines 4331-4361 of the main script) ---------- */
    var QUIZ_FALLBACK;
    /* ---------- Settings home ---------- */
    /* ---------- Zanply Premium / Stars / Business / Send a gift ---------- */
    function pBtn(label, fn, ghost) { var x = mk('button', ghost ? '' : 'primary', label); x.style.cssText = 'width:100%;margin-top:10px'; x.addEventListener('click', fn); return x; }
    function aiQuiz(topic) {
      var pr = 'Write exactly 3 short, sweet quiz questions a person can ask their partner about: ' + topic + '. One question per line, no numbering, no extra text.';
      var ctl = window.AbortController ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, 25000) : 0;
      return fetch('https://text.pollinations.ai/' + encodeURIComponent(pr), ctl ? { signal: ctl.signal } : {}).then(function (r) { if (!r.ok) throw new Error('bad'); return r.text(); })
        .then(function (tx) { clearTimeout(t); var q = tx.split(/\n+/).map(function (s) { return s.replace(/^[\s\d.\-*)]+/, '').trim(); }).filter(function (s) { return s.length > 8 && s.length < 160; }).slice(0, 3); if (q.length < 3) throw new Error('bad'); return q; })
        .catch(function () { clearTimeout(t); return QUIZ_FALLBACK; });
    }
    function openGift(pre) {
      zOpenPage('Send a Gift', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
        w.appendChild(mk('div', 'sub', 'Send your partner a star gift as a quiz. Zanply AI writes the questions and they answer to unlock the gift.'));
        var list = (allChats || []).filter(function (c) { return c && !c.group && /^\+\d{7,15}$/.test(c.phone || ''); }), to = '';
        zlbl(w, 'Send to'); var sel = document.createElement('select'); sel.className = 'zin'; var o0 = document.createElement('option'); o0.value = ''; o0.textContent = list.length ? 'Choose a person' : 'Start a chat first'; sel.appendChild(o0);
        list.forEach(function (c) { var o = document.createElement('option'); o.value = c.phone; o.textContent = savedName(c.phone) || c.name || c.phone; sel.appendChild(o); }); w.appendChild(sel); if (typeof pre === 'string' && pre) sel.value = pre;
        zlbl(w, 'Quiz topic'); var tp = zin('For example: our love story', 'text', 80); w.appendChild(tp);
        zlbl(w, 'Stars in the gift'); var st = mk('div', 'sub', starsBal() > 0 ? 'You have ' + starsBal() + ' Stars.' : 'You have 0 Stars. The quiz is sent without Stars until you buy some.'); w.appendChild(st);
        var out = mk('div'); out.style.cssText = 'margin-top:14px;white-space:pre-wrap'; w.appendChild(out); var qs = null;
        var go = pBtn('Create quiz with Zanply AI', function () {
          if (!sel.value) return toast('Choose who to send it to'); if (!tp.value.trim()) return toast('Write a topic first');
          go.disabled = true; go.textContent = 'Creating\u2026';
          aiQuiz(tp.value.trim()).then(function (q) { qs = q; out.textContent = q.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n'); go.disabled = false; go.textContent = 'Create again'; send.classList.remove('hidden'); });
        });
        w.appendChild(go);
        var send = pBtn('Send gift quiz', function () {
          if (!qs || !sel.value) return;
          queueMsg(sel.value, '\u{1F381}\u2b50 Zanply Star Gift Quiz\nAnswer these to unlock your gift:\n' + qs.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n')); toast('Gift quiz sent', true); closeOv();
        }); send.classList.add('hidden'); w.appendChild(send);
      });
    }
    function zPremiumBind1() {
      QUIZ_FALLBACK = ['What is my favourite food?', 'Where did we first meet?', 'What is the one thing I always say?'];
    }

    /* ---------- part 2 of 2 (was lines 4553-5321 of the main script) ---------- */
    var PREM_USD, PREM_CUR, PREM_PLANS, PICON, PREM_FEATS, PVCSS, PV, PREM_ST, ZP, ZP_PRICE, ZP_GRAD, ZI_PAL, LIVE_DIR, LIVE_N, _cc, _zdb, ZP_WORLD, ZP_VARS, lpAt, zpTr;
    function premCur() {
      var p = ''; try { p = String((lsGet('zaply_user', {}) || {}).phone || '').replace(/\D/g, ''); } catch (e) {}
      var k = [3, 2, 1].map(function (n) { return p.slice(0, n); }).filter(function (x) { return PREM_CUR[x]; })[0];
      var cc = PREM_CUR[k] || PREM_CUR['1']; return ({ NGN: 1, GHS: 1, ZAR: 1, KES: 1, USD: 1 })[cc[0]] ? cc : PREM_CUR['1'];
    }
    function premPrice(usd) { var c = premCur(), v = usd * c[1]; v = c[1] >= 50 ? Math.round(v / 10) * 10 : Math.round(v * 100) / 100; return c[2] + ' ' + v.toLocaleString(); }
    function psvg(k, sz, col) {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="none" stroke="' + (col || '#fff') + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + PICON[k] + '</svg>';
    }
    function pvW(a, b) {
      var n = 'pw' + a + '_' + b;
      if (!PV.kf[n]) {
        var h = a <= 0 ? '0%{opacity:1}' : '0%,' + a + '%{opacity:0}' + (a + 3) + '%{opacity:1}';
        h += b >= 100 ? '94%{opacity:1}100%{opacity:0}' : b + '%{opacity:1}' + (b + 3) + '%{opacity:0}100%{opacity:0}';
        PV.kf[n] = '@keyframes ' + n + '{' + h + '}';
      }
      return 'animation:' + n + ' ' + PV.dur + 's infinite both';
    }
    function pvE(a, b, st, html) { return '<div class="pv-e" style="' + st + ';' + pvW(a, b) + '">' + html + '</div>'; }
    function premDemo(k) {
      PV.kf = {}; PV.dur = k === 'live' ? 7 : 5;
      var E = pvE, d = '', i;
      var C = function (l, t) { return 'left:' + l + '%;top:' + t + '%;transform:translate(-50%,-50%)'; };
      var pill = function (h, bg) { return '<span class="pv-pill" style="background:' + bg + '">' + h + '</span>'; };
      var cap = function (t) { return '<span class="pv-cap">' + t + '</span>'; };
      var ok = psvg('check', 16, '#4ade80'), lock = psvg('lock', 15), RED = '#b91c1c', GRN = '#166534', GOLD = '#b8893b';
      if (k === 'story') {
        d = E(0, 34, C(50, 20), pill(lock + ' Status 2/2 · Blocked', RED)) + E(36, 100, C(50, 20), pill(psvg('story', 15) + ' 13/13 Premium', GOLD));
        for (i = 0; i < 3; i++) d += E(46 + i * 16, 100, C(50, 44 + i * 18), '<div class="pv-row">' + ok + ' Status ' + (i + 1) + ' posted</div>');
      } else if (k === 'limits') {
        d = E(0, 100, C(50, 13), pill(psvg('plus', 14) + ' Create Group', 'rgba(255,255,255,.2)')) + E(0, 34, C(50, 32), pill(lock + ' 2/2 · Locked', RED)) + E(36, 100, C(50, 32), '<span class="pv-glow" style="border-radius:20px;display:inline-block">' + pill('10+ unlocked', GOLD) + '</span>');
        for (i = 0; i < 10; i++) d += E(38 + i * 4, 100, C(20 + 15 * (i % 5), 56 + 17 * Math.floor(i / 5)), '<span class="pv-dot">' + psvg('limits', 18) + '</span>');
      } else if (k === 'colors') {
        var cs = [[0, 22, 'color:#fff;font-weight:400', 'Normal'], [22, 40, 'color:#60a5fa;font-weight:800', 'Blue'], [40, 58, 'color:#c084fc;font-weight:800;font-style:italic', 'Purple'], [58, 76, 'color:#fbbf24;font-weight:800', 'Gold'], [76, 100, 'background:linear-gradient(90deg,#f43f5e,#f59e0b,#4ade80,#60a5fa,#c084fc);-webkit-background-clip:text;background-clip:text;color:transparent;font-weight:800', 'Rainbow']];
        d = E(0, 100, C(50, 14), cap('Profile › Name Colour'));
        cs.forEach(function (c) { d += E(c[0], c[1], C(50, 42), '<span class="pv-name" style="' + c[2] + '">Mary Wanjiku</span>') + E(c[0], c[1], C(50, 68), cap(c[3])); });
      } else if (k === 'icons') {
        var ts = [[0, 22, 'linear-gradient(135deg,#5f7fb8,#3b5998)', 'Default'], [22, 42, 'linear-gradient(135deg,#f6d365,#b8893b)', 'Gold'], [42, 60, '#0b0b0f', 'Black'], [60, 78, 'linear-gradient(135deg,#00f0ff,#ff00e6)', 'Neon'], [78, 100, 'conic-gradient(#f43f5e,#f59e0b,#4ade80,#60a5fa,#c084fc,#f43f5e)', 'Rainbow']];
        d = E(0, 100, C(50, 12), cap('Appearance › App Icons'));
        ts.forEach(function (t) { d += E(t[0], t[1], C(50, 46), '<span class="pv-app" style="background:' + t[2] + '">Z</span>') + E(t[0], t[1], C(50, 82), cap(t[3])); });
        [18, 38, 56, 74].forEach(function (t) { d += E(t, t + 6, C(50, 46), '<span class="pv-tap"></span>'); });
      } else if (k === 'ai') {
        d = E(0, 34, C(50, 30), pill(lock + ' Daily limit reached', RED)) + E(38, 100, 'right:8%;top:10%', '<div class="pv-b u">Write a message for my customers</div>') + E(48, 100, 'left:8%;top:30%', '<div class="pv-b">Done! Here is your message.</div>') +
          E(58, 100, 'right:8%;top:50%', '<div class="pv-b u">Translate it to Swahili</div>') + E(68, 100, 'left:8%;top:70%', '<div class="pv-b">Imekamilika. Anything else?</div>') + E(74, 100, C(86, 86), '<span class="pv-inf">∞</span>');
      } else if (k === 'wall') {
        var beach = 'linear-gradient(#8fd3f4 0 42%,#2b8fc4 42% 68%,#f3d9a0 68%)', ph = function (bg) { return '<div class="pv-ph"><div class="pv-ps" style="background:' + bg + '"></div></div>'; };
        var hearts = ''; for (i = 0; i < 3; i++) hearts += '<span style="position:absolute;left:' + (i * 22 - 22) + 'px;top:0;animation:pvheart 1.6s ease-out infinite;animation-delay:' + i * 0.5 + 's">' + psvg('heart', 18, '#fb7185') + '</span>';
        d = E(0, 100, C(26, 50), ph(beach) + '<div style="text-align:center">' + cap('User A sets it') + '</div>') + E(0, 38, C(74, 50), ph('#3a3f4a') + '<div style="text-align:center">' + cap('User B') + '</div>') + E(38, 100, C(74, 50), ph(beach) + '<div style="text-align:center">' + cap('User B sees it too') + '</div>') +
          E(24, 100, C(50, 48), '<span style="font-size:22px">→</span>') + E(42, 100, C(74, 36), '<div style="position:relative;width:0;height:0">' + hearts + '</div>');
      } else if (k === 'stealth') {
        d = E(0, 100, C(24, 44), '<span style="display:block;animation:pvf 2.4s ease-in-out infinite">' + psvg('ghost', 64, '#e5e7eb') + '</span>') + E(0, 100, C(24, 78), cap('Invisible'));
        ['Online', 'Typing...', 'Blue ticks', 'Last seen'].forEach(function (l, j) { d += E(14 + j * 16, 100, 'left:46%;top:' + (14 + j * 20) + '%', '<div class="pv-row">' + psvg('stealth', 15, '#f87171') + ' ' + l + ' · Hidden</div>'); });
      } else if (k === 'files') {
        d = E(0, 100, C(50, 18), '<div class="pv-row">' + psvg('files', 16) + ' Movie.mp4 · 150 MB</div>') + E(0, 100, 'left:12%;right:12%;top:48%', '<div class="pv-track"><i class="pv-fill"></i><span class="pv-bolt">' + psvg('bolt', 20, '#fbbf24') + '</span></div>') +
          E(0, 40, C(50, 72), cap('Uploading…')) + E(42, 100, C(50, 72), pill(ok + ' Sent in 2 seconds', GRN));
      } else if (k === 'stickers') {
        d = E(0, 34, 'inset:0;background:linear-gradient(135deg,#7a2c5a,#3a1d4d)', '') + E(34, 67, 'inset:0;background:linear-gradient(135deg,#1f6b45,#143a3a)', '') + E(67, 100, 'inset:0;background:linear-gradient(135deg,#8a6a1c,#4a3410)', '') +
          E(0, 100, 'left:10%;top:14%', '<div class="pv-b pv-cyc">Hey! New theme?</div>') + E(0, 100, 'right:10%;top:38%', '<div class="pv-b pv-cyc" style="animation-delay:-1.6s">Yes, and bubbles too</div>') +
          E(0, 100, C(50, 78), '<div style="display:flex;gap:22px"><span style="animation:pvjump .8s infinite">' + psvg('stickers', 34) + '</span><span style="animation:pvrock .9s infinite">' + psvg('ai', 34) + '</span><span style="animation:pvp 1s infinite">' + psvg('heart', 34, '#fb7185') + '</span></div>');
      } else if (k === 'sched') {
        var clock = '<svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M9 3h6"/><g style="transform-origin:12px 13px;animation:pvspin 2.5s linear infinite"><path d="M12 13V8.500"/></g></svg>', cf = '', cols = ['#f43f5e', '#fbbf24', '#4ade80', '#60a5fa', '#c084fc'];
        for (i = 0; i < 16; i++) cf += '<i class="pv-cf" style="left:' + (i * 6 + 3) + '%;background:' + cols[i % 5] + ';animation-delay:' + (i % 5) * 0.2 + 's"></i>';
        d = E(0, 100, C(50, 12), '<div class="pv-row">Happy Birthday</div>') + E(0, 52, C(50, 46), clock) + E(0, 30, C(50, 80), cap('11:58 PM')) + E(30, 52, C(50, 80), cap('11:59 PM')) +
          E(54, 100, C(50, 40), pill(ok + ' Happy Birthday!', GRN)) + E(54, 100, C(50, 62), cap('12:00 AM · Sent automatically')) + E(54, 100, 'inset:0', cf);
      } else if (k === 'backup') {
        d = E(0, 30, C(50, 38), '<span style="position:relative;display:block">' + psvg('phone', 64, '#9ca3af') + '<svg viewBox="0 0 24 24" width="64" height="64" style="position:absolute;left:0;top:0" fill="none" stroke="#f87171" stroke-width="1.6" stroke-linecap="round"><path d="M9 3l3 6-3 4 4 3-2 5"/></svg></span>') + E(0, 30, C(50, 72), pill('Phone broken', RED)) +
          E(32, 100, C(24, 40), '<span style="display:block;animation:pvp 1.6s infinite">' + psvg('backup', 56) + '</span>') + E(32, 100, C(24, 68), pill('Tap to restore', '#4f6fb8'));
        ['Chats', 'Photos', 'Videos'].forEach(function (l, j) { d += E(50 + j * 10, 100, 'left:46%;top:' + (16 + j * 17) + '%', '<div class="pv-row">' + ok + ' ' + l + ' restored</div>'); });
        d += E(80, 100, C(50, 90), pill(psvg('chat', 14) + ' Support replied in 5 min', GRN));
      } else if (k === 'translate') {
        var bars = ''; for (i = 0; i < 9; i++) bars += '<i style="animation-delay:' + (i % 4) * 0.12 + 's"></i>';
        d = E(0, 30, C(50, 24), '<div class="pv-row">' + psvg('mic', 16) + '<span class="pv-wave">' + bars + '</span> 0:12</div>') + E(32, 100, C(50, 24), '<div class="pv-row">Good morning, how are you today?</div>') +
          E(0, 50, C(50, 58), '<div class="pv-b">Good morning, my friend<span class="pv-chip">EN</span></div>') + E(50, 76, C(50, 58), '<div class="pv-b">Habari za asubuhi, rafiki yangu<span class="pv-chip">SW</span></div>') + E(76, 100, C(50, 58), '<div class="pv-b">Bonjour, mon ami<span class="pv-chip">FR</span></div>') +
          E(44, 52, C(86, 58), '<span class="pv-tap"></span>') + E(70, 78, C(86, 58), '<span class="pv-tap"></span>') + E(0, 100, C(50, 86), cap('Long press › Translate'));
      } else if (k === 'live') {
        var star = 'radial-gradient(2px 2px at 20% 30%,#fff,transparent),radial-gradient(2px 2px at 70% 20%,#fff,transparent),radial-gradient(1.5px 1.5px at 45% 60%,#fff,transparent),radial-gradient(2px 2px at 85% 70%,#fff,transparent),radial-gradient(1.5px 1.5px at 10% 80%,#fff,transparent),radial-gradient(2px 2px at 60% 85%,#fff,transparent),#0b1230';
        d = E(0, 28, 'inset:0', '<div style="width:100%;height:100%;background:radial-gradient(circle at 50% 130%,transparent 55%,rgba(255,255,255,.3) 56% 59%,transparent 60%) 0 40%/60px 30px,radial-gradient(circle at 50% 130%,transparent 55%,rgba(255,255,255,.2) 56% 59%,transparent 60%) 30px 75%/60px 30px,linear-gradient(#0b5394,#1ea0d8);animation:pvwv 3s linear infinite"></div>') +
          E(28, 52, 'inset:0', '<div style="width:100%;height:100%;background:repeating-linear-gradient(100deg,transparent 0 14px,rgba(255,255,255,.4) 14px 15px) 0 0/40px 40px,#1f2937;animation:pvrain .5s linear infinite"></div>') +
          E(52, 76, 'inset:0', '<div style="width:100%;height:100%;background:' + star + ';animation:pvtw 1.4s ease-in-out infinite"></div>') +
          E(76, 100, 'inset:0', '<div style="width:100%;height:100%;background:linear-gradient(0deg,#ff4500,#ff9e00 40%,#2b0a00);animation:pvfire .7s ease-in-out infinite"></div>') +
          E(0, 76, 'left:8%;top:22%', '<div class="pv-b">Hi! Look at this</div>') + E(0, 76, 'right:8%;top:42%', '<div class="pv-b u">Love the wallpaper</div>') + E(76, 100, C(50, 38), psvg('camera', 48)) +
          E(0, 28, C(50, 86), pill('Chat · Ocean waves', 'rgba(0,0,0,.45)')) + E(28, 52, C(50, 86), pill('Chat · Rain', 'rgba(0,0,0,.45)')) + E(52, 76, C(50, 86), pill('Chat · Stars', 'rgba(0,0,0,.45)')) + E(76, 100, C(50, 86), pill('Camera · Fire', 'rgba(0,0,0,.45)')) +
          E(0, 100, C(50, 10), pill(psvg('eye', 14) + ' Your friend sees it too', 'rgba(0,0,0,.45)'));
      }
      var kf = Object.keys(PV.kf).map(function (n) { return PV.kf[n]; }).join('');
      return '<style>' + PVCSS + kf + '</style><div class="pv">' + d + '</div>';
    }
    function premStatus(cb) { chatCall('premium_status').then(function (r) { PREM_ST = r || {}; cb(PREM_ST); }, function () { PREM_ST = { active: false }; cb(PREM_ST); }); }
    function startPremiumCheckout(plan, btn) {
      var t0 = btn && btn.textContent; if (btn) { btn.disabled = true; btn.textContent = 'Please wait\u2026'; }
      function back() { if (btn) { btn.disabled = false; btn.textContent = t0; } }
      chatCall('premium_checkout', { plan: plan, currency: premCur()[0] }).then(function (r) {
        if (r && r.url) { location.href = r.url; } else throw new Error('x');
      }).catch(function () { back(); toast('Payments are not available yet. No charge was made and Premium stays locked.'); });
    }
    function premCta(plan) { var P = PREM_PLANS[plan]; return 'Subscribe for ' + premPrice(P.usd) + ' / ' + P.per; }
    function premTerms() { var d = mk('div', 'pd-sec', premCur()[0] === 'USD' ? 'Billed in US dollars.' : ''); if (premCur()[0] !== 'USD') d.style.display = 'none'; return d; }
    function zpDay() { return new Date().toISOString().slice(0, 10); }
    function zpCount(k) { var o = ZP.get('cnt_' + k, {}); return o.d === zpDay() ? o.n : 0; }
    function zpBump(k) { ZP.set('cnt_' + k, { d: zpDay(), n: zpCount(k) + 1 }); }
    function zpGrid(title, items, key, msg, apply, cols) {
      zOpenPage(title, function (b) {
        var g = mk('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(' + (cols || 3) + ',1fr);gap:14px;padding:16px';
        function draw() {
          g.innerHTML = ''; var cur = ZP.get(key, items[0][0]);
          items.forEach(function (it) {
            var c = mk('div'); c.style.cssText = 'text-align:center;font-size:12px;cursor:pointer';
            var t = mk('div'); t.style.cssText = 'height:64px;border-radius:16px;margin:0 auto 4px;display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;background:' + it[2] + (cur === it[0] ? ';outline:3px solid #21c063' : ''); t.textContent = cur === it[0] ? '\u2713' : (it[3] || '');
            if (it[4]) window.zLockBadge(t);
            c.appendChild(t); c.appendChild(mk('div', '', it[1]));
            c.addEventListener('click', function () { if (it[4] && window.zPremGate(msg)) return; ZP.set(key, it[0]); if (apply) apply(it[0]); draw(); toast('Saved', true); });
            g.appendChild(c);
          });
        }
        draw(); b.appendChild(g);
        if (!window.zIsPremium()) { var s = mk('button', 'zpm-cta', 'Subscribe to Zanply Premium'); s.addEventListener('click', openPremium); b.appendChild(s); }
      });
    }
    function zpLocked(arr) { var p = window.zIsPremium(); return arr.map(function (a, i) { return [a[0], a[1], a[2], a[3], !p && a[4] !== false]; }); }
    function G(i) { return 'linear-gradient(135deg,' + ZP_GRAD[i % ZP_GRAD.length] + ')'; }
    function zIconSvg(i) {
      var p = ZI_PAL[i - 1];
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + p[1] + '"/><stop offset="1" stop-color="' + p[2] + '"/></linearGradient><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p[3] + '"/><stop offset="1" stop-color="' + p[4] + '"/></linearGradient><linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="c"><rect width="192" height="192" rx="44"/></clipPath></defs><rect width="192" height="192" rx="44" fill="url(#b)"/><g clip-path="url(#c)"><ellipse cx="96" cy="10" rx="130" ry="80" fill="url(#h)"/></g><rect x="7" y="7" width="178" height="178" rx="38" fill="none" stroke="url(#g)" stroke-width="2.5" opacity=".45"/><g transform="translate(34 32) scale(2)"><path d="M6 8h50v11L24 43h32v13H6V45l32-24H6z" fill="url(#g)"/></g></svg>';
    }
    function zIconUri(i) { return i ? 'data:image/svg+xml;utf8,' + encodeURIComponent(zIconSvg(i)) : '/icon-192.png'; }
    function zCrownBadge() { var s = mk('span', 'zcrown'); s.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 7l4.5 4.2L12 4l4.5 7.2L21 7l-1.6 11H4.6L3 7zm1.6 13h14.8v2H4.6v-2z"/></svg>'; return s; }
    function applyIcon() {
      try {
        var i = ZP.get('appicon_i', 0), links = document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"]');
        function put(u, t) { Array.prototype.forEach.call(links, function (l) { l.type = t; l.href = u; }); }
        if (!i) { put('/icon-192.png', 'image/png'); return; }
        var im = new Image(); im.onload = function () { try { var cv = document.createElement('canvas'); cv.width = cv.height = 192; cv.getContext('2d').drawImage(im, 0, 0, 192, 192); put(cv.toDataURL('image/png'), 'image/png'); } catch (e) { put(zIconUri(i), 'image/svg+xml'); } };
        im.onerror = function () { put(zIconUri(i), 'image/svg+xml'); }; im.src = zIconUri(i);
      } catch (e) {}
    }
    function openAppIcons() {
      zOpenPage('App icon', function (b) {
        var g = mk('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:26px 14px;padding:24px 22px;justify-items:center'; b.appendChild(g);
        function draw() {
          g.innerHTML = ''; var cur = ZP.get('appicon_i', 0), pr = window.zIsPremium();
          for (var i = 0; i < 15; i++) (function (i) {
            var w = mk('button'), nm = i ? ZI_PAL[i - 1][0] : 'Default'; w.style.cssText = 'position:relative;width:92px;padding:0;border:0;background:none;text-align:center;color:var(--text)'; w.setAttribute('aria-label', nm + ' icon');
            var t = mk('div'); t.style.cssText = 'position:relative;width:84px;height:84px;margin:0 auto;border-radius:22px;background:url("' + zIconUri(i) + '") center/cover no-repeat;box-shadow:0 3px 12px rgba(0,0,0,.35);' + (cur === i ? 'outline:3px solid var(--acc,#21c063);outline-offset:3px' : '');
            if (cur === i) t.innerHTML = '<span class="zic-ck"><i>' + zico('check') + '</i></span>';
            if (i && !pr) t.appendChild(zCrownBadge());
            w.appendChild(t); var n = mk('div', '', nm); n.style.cssText = 'font-size:12px;margin-top:9px;opacity:.85'; w.appendChild(n);
            w.addEventListener('click', function () {
              if (i && !window.zIsPremium()) { window.zPremGate('To set a Premium App Icon you need to subscribe to Zanply Premium'); return; }
              ZP.set('appicon_i', i); applyIcon(); draw(); toast('App icon changed. On Android the home-screen icon updates in the installed app.', true, 3500);
            });
            g.appendChild(w);
          })(i);
        }
        draw();
        b.appendChild(mk('div', 'zfoot', 'The icon changes in the app right away.'));
        if (!window.zIsPremium()) { var s = mk('button', 'zpm-cta', 'Subscribe to Zanply Premium'); s.addEventListener('click', openPremium); b.appendChild(s); }
      });
    }
    function liveSrc(n) { return LIVE_DIR + 'live' + n + '.mp4'; }
    function zpPush(phone, css, k) {
      if (!phone || !window.zIsPremium()) return; var key = 'wallsent_' + phone; if (ZP.get(key, '') === css) return;
      chatCall('wall_set', { to: phone, css: css, k: k }).then(function () { ZP.set(key, css); }, function () {});
    }
    function zpPushAll(css, k) { try { (allChats || []).forEach(function (c) { if (!c.group) zpPush(c.phone, css, k); }); } catch (e) {} }
    function zpTile(extra) { var t = mk('button'); t.style.cssText = 'position:relative;aspect-ratio:3/4;border-radius:14px;border:0;padding:0;overflow:visible;background:#1f2937 center/cover no-repeat;' + extra; return t; }
    function zpRemoveRow(b, fn) { var r = mk('button', 'zbtn2', 'Remove wallpaper'); r.addEventListener('click', fn); b.appendChild(r); }
    function openWpBoth() {
      zOpenPage('Wallpaper for both sides', function (b) {
        b.appendChild(mk('div', 'zfoot', 'Pick a wallpaper for your chats. The people you chat with will see it too. Zanply Premium only.'));
        var g = mk('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:6px 16px 20px'; b.appendChild(g);
        function draw() {
          g.innerHTML = ''; var cur = (ZP.get('both_def', null) || {}).id, pr = window.zIsPremium();
          WALLS.forEach(function (w, k) {
            var t = zpTile(cur === k ? 'outline:3px solid var(--acc,#21c063);outline-offset:2px' : ''); t._w = w; wallThumb(t);
            if (cur === k) { var ck = mk('span', 'zic-ck'); ck.innerHTML = '<i>' + zico('check') + '</i>'; t.appendChild(ck); }
            if (!pr) t.appendChild(zCrownBadge());
            t.addEventListener('click', function () {
              if (!window.zIsPremium()) { window.zPremGate('To use Wallpaper For Both Sides you need to subscribe to Zanply Premium'); return; }
              ZP.set('both_def', { id: k, css: w.css }); ZP.set('live_def', 0); window.zpUnshare(); zpPushAll(w.css, 'both'); draw();
              toast('Wallpaper set. Your chat partners will see it too.', true, 3000);
            });
            g.appendChild(t);
          });
        }
        draw();
        zpRemoveRow(b, function () { window.zpClearPrem(); draw(); toast('Wallpaper removed', true); });
        if (!window.zIsPremium()) { var s = mk('button', 'zpm-cta', 'Subscribe to Zanply Premium'); s.addEventListener('click', openPremium); b.appendChild(s); }
      });
    }
    function openLiveWp() {
      zOpenPage('Live wallpapers', function (b) {
        b.appendChild(mk('div', 'zfoot', 'A short video plays behind your messages while you chat. Zanply Premium only.'));
        var g = mk('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:6px 16px 20px'; b.appendChild(g);
        function draw() {
          g.innerHTML = ''; var cur = ZP.get('live_def', 0), pr = window.zIsPremium();
          for (var n = 1; n <= LIVE_N; n++) (function (n) {
            var t = zpTile('background:linear-gradient(160deg,#1f2937,#4b5563);' + (cur === n ? 'outline:3px solid var(--acc,#21c063);outline-offset:2px' : '')), v = document.createElement('video');
            v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'metadata'; v.src = liveSrc(n) + '#t=0.5'; v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:14px;pointer-events:none'; v.onerror = function () { v.remove(); };
            t.appendChild(v); var lb = mk('span', '', 'Live ' + n); lb.style.cssText = 'position:absolute;left:8px;bottom:6px;font-size:12px;font-weight:700;color:#fff;text-shadow:0 1px 3px #000'; t.appendChild(lb);
            if (cur === n) { var ck = mk('span', 'zic-ck'); ck.innerHTML = '<i>' + zico('check') + '</i>'; t.appendChild(ck); }
            if (!pr) t.appendChild(zCrownBadge());
            t.addEventListener('click', function () {
              if (!window.zIsPremium()) { window.zPremGate('To use Live Wallpapers you need to subscribe to Zanply Premium'); return; }
              ZP.set('live_def', n); ZP.set('both_def', null); window.zpUnshare(); zpPushAll('live:' + n, 'live'); draw();
              toast('Live wallpaper set. Open a chat to see it.', true, 3000);
            });
            g.appendChild(t);
          })(n);
        }
        draw();
        zpRemoveRow(b, function () { window.zpClearPrem(); draw(); toast('Live wallpaper removed', true); });
        if (!window.zIsPremium()) { var s = mk('button', 'zpm-cta', 'Subscribe to Zanply Premium'); s.addEventListener('click', openPremium); b.appendChild(s); }
      });
    }
    /* 9 premium themes */
    function openPremThemes() { zpGrid('Premium Themes', zpLocked([['blue', 'Blue', '#1d6bff'], ['purple', 'Purple', '#9b5de5'], ['green', 'Green', '#21c063'], ['gold', 'Gold', '#f5b32a'], ['ruby', 'Ruby', '#e63946'], ['rose', 'Rose', '#ff7eb3']]), 'premtheme', 'To use Premium Themes you need to subscribe to Zanply Premium', function (id) { document.documentElement.style.setProperty('--zp-accent', ({ blue: '#1d6bff', purple: '#9b5de5', green: '#21c063', gold: '#f5b32a', ruby: '#e63946', rose: '#ff7eb3' })[id]); document.documentElement.setAttribute('data-premtheme', id); }); }
    /* 1 status duration */
    function openStatusDuration() {
      var old = document.getElementById('zpDurSheet'); if (old) old.remove();
      var st = document.getElementById('zpDurCss') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'zpDurCss' }));
      st.textContent = '#zpDurSheet{position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;animation:zdfade .18s ease}#zpDurSheet .zd{width:100%;background:#1c1f26;color:#fff;border-radius:24px 24px 0 0;padding:10px 18px calc(22px + env(safe-area-inset-bottom,0px));animation:zdup .22s ease}#zpDurSheet .zd-h{width:42px;height:5px;border-radius:3px;background:#4b5563;margin:4px auto 14px}#zpDurSheet h3{margin:0 0 4px;font-size:20px}#zpDurSheet p{margin:0 0 14px;color:#9ca3af;font-size:14px}#zpDurSheet .zd-o{display:flex;align-items:center;gap:14px;width:100%;padding:14px;margin-bottom:10px;border-radius:16px;border:1.5px solid #2f3541;background:#242933;color:#fff;text-align:left}#zpDurSheet .zd-o.on{border-color:#21c063;background:rgba(33,192,99,.12)}#zpDurSheet .zd-n{flex:none;width:52px;height:52px;border-radius:50%;border:2px solid #fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px}#zpDurSheet .zd-o.on .zd-n{border-color:#21c063;color:#21c063}#zpDurSheet .zd-t{flex:1;min-width:0}#zpDurSheet .zd-t b{display:block;font-size:16px}#zpDurSheet .zd-t span{font-size:13px;color:#9ca3af}#zpDurSheet .zd-r{flex:none;position:relative;width:26px;height:26px}#zpDurSheet .zd-r .zcrown{top:0;right:0}#zpDurSheet .zd-ck{color:#21c063}@keyframes zdup{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}@keyframes zdfade{from{opacity:0}to{opacity:1}}';
      var o = mk('div'); o.id = 'zpDurSheet'; var d = mk('div', 'zd'); o.appendChild(d);
      d.appendChild(mk('div', 'zd-h')); d.appendChild(mk('h3', '', 'How long should your status stay?')); d.appendChild(mk('p', '', 'After this time your status disappears automatically.'));
      var cur = String(ZP.get('statushrs', '24')), pr = window.zIsPremium();
      [['24', '24 hours', '1 day'], ['48', '48 hours', '2 days'], ['72', '72 hours', '3 days'], ['96', '96 hours', '4 days']].forEach(function (x) {
        var on = cur === x[0], lock = x[0] !== '24' && !pr, r = mk('button', 'zd-o' + (on ? ' on' : ''));
        r.innerHTML = '<span class="zd-n">' + x[0] + 'h</span><span class="zd-t"><b></b><span></span></span><span class="zd-r"></span>';
        r.querySelector('b').textContent = x[1]; r.querySelector('.zd-t span').textContent = x[2] + (lock ? ' \u2022 Premium' : '');
        var rt = r.querySelector('.zd-r'); if (lock) rt.appendChild(zCrownBadge()); else if (on) { rt.className += ' zd-ck'; rt.innerHTML = zico('check'); }
        r.addEventListener('click', function () {
          if (lock) { o.remove(); window.zPremGate('To keep your Status for ' + x[1] + ' you need to subscribe to Zanply Premium'); return; }
          ZP.set('statushrs', x[0]); o.remove(); toast('Status will stay for ' + x[1], true, 2500);
        });
        d.appendChild(r);
      });
      o.addEventListener('click', function (e) { if (e.target === o) o.remove(); }); document.body.appendChild(o);
    }
    /* 7 privacy stealth */
    function openStealth() {
      zOpenPage('Last Seen & Online', function (b) {
        [['typ_see', 'Who can see when I\u2019m typing'], ['typ_view', 'Who can I see when he/she is typing']].forEach(function (r) {
          b.appendChild(mk('div', 'pd-sec', r[1])); var row = mk('div'); row.style.cssText = 'display:flex;gap:8px;padding:0 18px';
          function draw() { row.innerHTML = ''; var cur = ZP.get(r[0], 'Contacts'); ['Everyone', 'Contacts', 'Nobody'].forEach(function (o) { var x = mk('button', '', o); x.style.cssText = 'flex:1;padding:10px;border-radius:12px;border:0;font-weight:600;position:relative;background:' + (cur === o ? '#21c063' : '#2d3445') + ';color:#fff'; if (o === 'Everyone') window.zLockBadge(x); x.addEventListener('click', function () { if (o === 'Everyone' && window.zPremGate('To select Everyone you need to subscribe to Zanply Premium')) return; ZP.set(r[0], o); try { chatCall('premium_setting', { key: r[0], value: o }).catch(function () {}); } catch (e) {} draw(); }); row.appendChild(x); }); }
          draw(); b.appendChild(row);
        });
        [['hide_online', 'Hide Online'], ['hide_typing', 'Hide Typing'], ['hide_ticks', 'Hide Blue Ticks'], ['hide_seen', 'Hide Last Seen']].forEach(function (r) { zpToggle(b, r[0], r[1], 'To use Privacy Stealth Mode you need to subscribe to Zanply Premium'); });
      });
    }
    function zpToggle(b, k, label, msg, cb) { var row = mk('div', 'pd-sec'); row.style.cssText += ';display:flex;justify-content:space-between;align-items:center'; row.appendChild(mk('span', '', label)); var t = mk('button', '', ZP.get(k, false) ? 'ON' : 'OFF'); t.style.cssText = 'padding:6px 16px;border-radius:99px;border:0;font-weight:700;position:relative;background:' + (ZP.get(k, false) ? '#21c063' : '#2d3445') + ';color:#fff'; t.addEventListener('click', function () { if (window.zPremGate(msg)) return; var v = !ZP.get(k, false); ZP.set(k, v); t.textContent = v ? 'ON' : 'OFF'; t.style.background = v ? '#21c063' : '#2d3445'; try { chatCall('premium_setting', { key: k, value: v }).catch(function () {}); } catch (e) {} if (cb) cb(v); }); row.appendChild(t); b.appendChild(row); }
    /* 10 auto-reply */
    /* 11 backup */
    function openBackupPage() { zOpenPage('Chat Backup', function (b) { var bb = mk('button', 'zpm-cta', 'Back up now (manual)'); bb.addEventListener('click', function () { try { chatCall('backup_now', {}); } catch (e) {} toast('Backup is being connected. Not saved yet.'); }); b.appendChild(bb); zpToggle(b, 'cloud_unlimited', 'Unlimited Cloud Backup (auto: chats, photos, videos)', 'To use Unlimited Cloud Backup you need to subscribe to Zanply Premium'); b.appendChild(mk('div', 'pd-sec', window.zIsPremium() ? 'Premium Support: your tickets go to the front of the queue, reply in under 1 hour.' : 'Free: limited backup, manual only.')); }); }
    /* 10: scheduled messages. They live on the server, so they go out on time even when Zanply is closed.
       Direct messages are encrypted on this phone BEFORE they are scheduled, so the server never sees the text. */
    function zpSched() { return ZP.get('sched', []).filter(function (x) { return x && x.to && typeof x.id === 'number'; }); }
    function zpLoc(ms) { var d = new Date(ms - new Date().getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); }
    function zpSchedDialog(it, done) {
      var o = mk('div'); o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:99999;display:flex;align-items:center;justify-content:center;padding:24px';
      var c = mk('div'); c.style.cssText = 'background:#1f2430;color:#fff;border-radius:18px;padding:18px;max-width:340px;width:100%';
      c.appendChild(mk('div', '', 'Schedule Message')).style.cssText = 'font-weight:700;font-size:16px;margin-bottom:10px';
      var ta = mk('textarea'); ta.value = it.body; ta.maxLength = 2000; ta.style.cssText = 'width:100%;min-height:70px;border-radius:12px;padding:10px;box-sizing:border-box'; c.appendChild(ta);
      var di = document.createElement('input'); di.type = 'datetime-local'; di.min = zpLoc(Date.now() + 60000); di.value = zpLoc(it.at || Date.now() + 3600000); di.style.cssText = 'width:100%;margin-top:10px;padding:10px;border-radius:12px;box-sizing:border-box'; c.appendChild(di);
      function btn(t, fn, pri) { var x = mk('button', '', t); x.style.cssText = 'display:block;width:100%;margin:8px 0 0;padding:11px;border-radius:12px;border:0;font-weight:700;' + (pri ? 'background:#f5b32a;color:#000' : 'background:#2d3445;color:#fff'); x.addEventListener('click', fn); c.appendChild(x); }
      btn('Schedule', function () { var at = new Date(di.value).getTime(), body = ta.value.trim(); if (!body) return toast('Write a message first'); if (!(at > Date.now() + 30000)) return toast('Pick a time in the future'); it.body = body; it.at = at; o.remove(); done(it); }, true);
      btn('Cancel', function () { o.remove(); });
      o.appendChild(c); document.body.appendChild(o);
    }
    function zpAIErr(e) { if (e && e.premium) window.zPremGate(e.message); else toast((e && e.message) || 'Something went wrong. Try again.'); }
    /* it = { to, body (plain text), at (ms) }; oldId = the scheduled message this one replaces (edit) */
    function zpSchedPut(it, oldId) {
      var api = window.zpChatApi; if (!api || !api.encrypt) return Promise.reject(new Error('Open a chat first.'));
      return api.encrypt(it.to, it.body).then(function (wire) { return chatCall('sched_add', { to: it.to, body: wire, at: it.at }); }).then(function (r) {
        if (oldId) chatCall('sched_cancel', { id: oldId }).catch(function () {});
        var a = zpSched().filter(function (x) { return x.id !== oldId; }); a.push({ id: r.id, to: it.to, at: it.at, body: it.body }); ZP.set('sched', a); return r;
      });
    }
    function zpSchedSync(cb) {
      chatCall('sched_list', {}).then(function (r) {
        var old = {}; zpSched().forEach(function (x) { old[x.id] = x; });
        var a = (r.items || []).map(function (x) { return { id: x.id, to: x.to, at: x.at, failed: !!x.failed, err: x.err || '', body: (old[x.id] && old[x.id].body) || '' }; });
        ZP.set('sched', a); if (cb) cb(a);
      }, function () { if (cb) cb(zpSched()); });
    }
    /* messages scheduled by the old version (only saved on this phone) are moved to the server once */
    function zpSchedMigrate() {
      try {
        var all = ZP.get('sched', []), old = all.filter(function (x) { return x && typeof x.id === 'string' && x.to && x.body && x.at > Date.now() + 60000; });
        ZP.set('sched', all.filter(function (x) { return x && typeof x.id === 'number'; }));
        old.forEach(function (x) { zpSchedPut({ to: x.to, body: x.body, at: x.at }).catch(function () {}); });
      } catch (e) {}
    }
    function zpSchedList() {
      zOpenPage('Scheduled messages', function (b) {
        function draw(L) {
          b.innerHTML = ''; L = (L || zpSched()).slice().sort(function (x, y) { return x.at - y.at; });
          if (!L.length) return b.appendChild(mk('div', 'pd-sec', 'No scheduled messages.'));
          L.forEach(function (x) {
            var r = mk('div', 'pd-sec'); r.style.cssText += ';display:flex;gap:8px;align-items:center';
            var t = mk('div'); t.style.flex = '1';
            t.appendChild(mk('div', '', (x.failed ? '\u26A0 Not sent' : '\u23F0 Scheduled') + ' \u00b7 ' + new Date(x.at).toLocaleString()));
            t.appendChild(mk('div', '', x.failed ? (x.err || 'Could not send.') : (x.body ? x.body.slice(0, 120) : 'Scheduled message')));
            r.appendChild(t);
            var btns = [], c = mk('button', '', 'Cancel');
            if (x.body && !x.failed) { var e = mk('button', '', 'Edit'); btns.push(e); e.addEventListener('click', function () { zpSchedDialog({ to: x.to, body: x.body, at: x.at }, function (n) { zpSchedPut(n, x.id).then(function () { draw(); toast('Updated', true); }, zpAIErr); }); }); }
            btns.push(c); btns.forEach(function (z) { z.style.cssText = 'padding:6px 12px;border-radius:99px;border:0;background:#2d3445;color:#fff;font-weight:600'; r.appendChild(z); });
            c.addEventListener('click', function () { chatCall('sched_cancel', { id: x.id }).then(function () { ZP.set('sched', zpSched().filter(function (y) { return y.id !== x.id; })); draw(); toast('Cancelled', true); }, function () { toast('Could not cancel. Try again.'); }); });
            b.appendChild(r);
          });
        }
        draw(); zpSchedSync(draw);
      });
    }
    /* ===== Catch me up (AI summary) ===== */
    function zpTextDialog(title, text) {
      var o = mk('div'); o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:99999;display:flex;align-items:center;justify-content:center;padding:24px';
      var c = mk('div'); c.style.cssText = 'background:#1f2430;color:#fff;border-radius:18px;padding:18px;max-width:360px;width:100%;max-height:80vh;overflow:auto';
      c.appendChild(mk('div', '', title)).style.cssText = 'font-weight:700;font-size:16px;margin-bottom:10px';
      var p = mk('div', '', text); p.style.cssText = 'white-space:pre-wrap;font-size:14px;line-height:1.45;user-select:text'; c.appendChild(p);
      var x = mk('button', '', 'Close'); x.style.cssText = 'display:block;width:100%;margin-top:14px;padding:11px;border-radius:12px;border:0;font-weight:700;background:#2d3445;color:#fff'; x.addEventListener('click', function () { o.remove(); }); c.appendChild(x);
      o.appendChild(c); document.body.appendChild(o);
    }
    /* ===== 11 chat backup: real backup on the server, restore in 1 tap, auto-backup every 24h for Premium ===== */
    function zpFileMsgIds() { var ids = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('zaply_th_') === 0) { JSON.parse(localStorage.getItem(k) || '[]').forEach(function (m) { if (m && typeof m.id === 'number' && typeof m.body === 'string' && m.body.indexOf('__media__') === 0) ids.push(m.id); }); } } } catch (e) {} return ids; }
    function zpBackupRun(auto) { return chatCall('backup_now', { auto: !!auto, skip: window.zIsPremium() ? [] : zpFileMsgIds() }).then(function (r) { ZP.set('bk_last', Date.now()); return r; }); }
    function openBackupPage() {
      zOpenPage('Chat Backup', function (b) {
        backupWithEmail(b);
        var info = mk('div', 'pd-sec', 'Checking your backup\u2026'); b.appendChild(info);
        function refresh() { chatCall('backup_info', {}).then(function (r) { info.textContent = r.backup ? 'Last backup: ' + new Date(r.backup.at).toLocaleString() + ' \u2022 ' + r.backup.count + ' messages' : 'No backup yet.'; }, function () { info.textContent = 'Could not read backup status.'; }); }
        refresh();
        var bb = mk('button', 'zpm-cta', 'Back up now');
        bb.addEventListener('click', function () { bb.disabled = true; bb.textContent = 'Backing up\u2026'; zpBackupRun(false).then(function (r) { toast('Backed up ' + r.count + ' messages' + (r.limited ? ' (free backup keeps your latest 480 texts, no files)' : ' (everything, including files)'), true, 3500); refresh(); }, function (e) { toast((e && e.message) || 'Backup failed'); }).then(function () { bb.disabled = false; bb.textContent = 'Back up now'; }); });
        b.appendChild(bb); b.appendChild(mk('div', 'zfoot', 'Saves a copy of your one-to-one chats on Zanply\u2019s secure server.'));
        var rb = mk('button', 'zpm-cta', 'Restore from backup'); rb.style.marginTop = '10px';
        rb.addEventListener('click', function () { rb.disabled = true; chatCall('backup_restore', {}).then(function (r) { toast('Restored ' + r.restored + ' missing messages', true, 3500); try { loadChats(); } catch (e) {} }, function (e) { toast((e && e.message) || 'Restore failed'); }).then(function () { rb.disabled = false; }); });
        b.appendChild(rb); b.appendChild(mk('div', 'zfoot', 'Brings back messages that are missing from your chats (for example after deleting them or changing phone).'));
        zpToggle(b, 'cloud_unlimited', 'Unlimited Cloud Backup (auto-backup every day)', 'To use Unlimited Cloud Backup you need to subscribe to Zanply Premium');
        b.appendChild(mk('div', 'pd-sec', window.zIsPremium() ? 'Premium: up to 20,000 messages, automatic daily backup. Priority Support: replies in under 1 hour.' : 'Free: manual backup of your latest 480 text messages, without files. Premium backs up everything, including files.'));
      });
    }
    /* ===== 9 premium themes also colour your chat bubbles ===== */
    function zpTextOn(hex) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, bl = n & 255; return (r * 299 + g * 587 + bl * 114) / 1000 > 150 ? '#111111' : '#ffffff'; }
    function zpMix(hex, to, a) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, m = to === 'w' ? 255 : 0; function f(x) { return Math.max(0, Math.min(255, Math.round(x + (m - x) * a))); } return '#' + ((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1); }
    function openPremThemes() {
      var items = [['off', 'Default', '#2d3445', '', false]].concat(ZP_WORLD.map(function (x) { return [x[0], x[1], x[2]]; }));
      zpGrid('Premium Themes', zpLocked(items), 'premtheme', 'To use Premium Themes you need to subscribe to Zanply Premium', function (id) {
        if (id === 'off') { try { localStorage.removeItem('zaply_bubble'); } catch (e) {} window.zpApplyPremTheme(); try { applyAppTheme(); } catch (e) {} return; }
        window.zpApplyPremTheme();
        var hit = ZP_WORLD.filter(function (x) { return x[0] === id; })[0], c = hit[2], dark = zpTextOn(c) === '#ffffff', bc = dark ? zpMix(c, 'b', .35) : zpMix(c, 'w', .6);
        try { localStorage.setItem('zaply_bubble', JSON.stringify({ c: bc, t: zpTextOn(bc) })); applyTheme(); } catch (e) {}
      });
    }
    /* 12: Translate (free) / Transcribe (Premium) */
    function zpBubble(m) { return document.querySelector('#msgs .bub[data-id="' + m.id + '"]'); }
    function zpResult(el, txt) { var o = el.querySelector('.zp-res') || el.appendChild(mk('div', 'zp-res')); o.style.cssText = 'margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,.25);font-size:14px'; o.textContent = txt; }
    function zpTrKey(id) { var a = window.zpChatApi; return (a && a.cur()) + ':' + id; }
    function zpTrCopy(t) {
      function old() { var a = document.createElement('textarea'), ok = false; a.value = t; document.body.appendChild(a); a.select(); try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); toast(ok ? 'Translation copied' : 'Could not copy', ok); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast('Translation copied', true); }, old); else old();
    }
    function zpTrPaint(el) {
      var k = zpTrKey(el.getAttribute('data-id')), s = zpTr[k], o = el.querySelector('.zp-tr');
      if (!s) { if (o) o.remove(); return; }
      if (o && o.zs === s && o.zv === s.state) return;
      if (!o) { o = el.appendChild(mk('div', 'zp-tr')); o.style.cssText = 'margin-top:6px;padding-top:6px;border-top:1px solid rgba(128,128,128,.4);font-size:14px'; ['pointerdown', 'mousedown', 'touchstart', 'click', 'contextmenu'].forEach(function (n) { o.addEventListener(n, function (e) { e.stopPropagation(); }); }); }
      o.zs = s; o.zv = s.state; o.innerHTML = '';
      var head = mk('div', '', (s.state === 'loading' ? 'Translating to ' : s.state === 'error' ? 'Not translated to ' : 'AI translation: ') + s.lang + (s.state === 'loading' ? '\u2026' : '')); head.style.cssText = 'font-size:11px;opacity:.7'; o.appendChild(head);
      if (s.state !== 'loading') { var body = mk('div', '', s.text); body.dir = 'auto'; body.style.whiteSpace = 'pre-wrap'; o.appendChild(body); }
      function btn(label, fn) { var b = mk('button', '', label); b.type = 'button'; b.style.cssText = 'width:auto;margin:4px 8px 0 0;padding:4px 10px;font-size:12px;background:none;border:1px solid rgba(128,128,128,.5);border-radius:12px;color:inherit'; b.onclick = fn; o.appendChild(b); }
      if (s.state === 'done') btn('Copy', function () { zpTrCopy(s.text); });
      if (s.state === 'error') btn('Retry', function () { zpTrRun(k, el.getAttribute('data-id'), s.src, s.lang); });
      if (s.state !== 'loading') btn('Hide', function () { delete zpTr[k]; o.remove(); });
    }
    function zpTrRefresh(id) { var el = zpBubble({ id: id }); if (el) zpTrPaint(el); }
    function zpTrRun(k, id, src, lang) {
      var s = zpTr[k] = { src: src, lang: lang, state: 'loading', text: '' }; zpTrRefresh(id);
      function end(state, t) { if (zpTr[k] !== s) return; s.state = state; s.text = t; if (zpTrKey(id) === k) zpTrRefresh(id); }
      chatCall('ai_translate', { text: src, lang: lang }).then(function (r) { end('done', r.text); }, function (e) { end('error', (e && e.message) || 'Translation failed. Check your internet.'); });
    }
    function openPremium() {
      zOpenPage('Zanply Premium', function (b) {
        var pg = b.parentNode; pg.classList.add('zprem'); var ttl = pg.querySelector('.zpg-h span'); ttl.textContent = '';
        var plan = 'annual', hero = mk('div', 'zpm-hero');
        if (!document.getElementById('zCsStyle')) { var cst = document.createElement('style'); cst.id = 'zCsStyle'; cst.textContent = '.zcs{position:relative;width:76px;height:76px}.zcs>span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 0 10px rgba(245,179,42,.55))}.zcs .zc{animation:zcsA 4s ease-in-out infinite}.zcs .zs{animation:zcsB 4s ease-in-out infinite}.zcs .zs svg{animation:zcsSpin 2s linear infinite}@keyframes zcsA{0%,42%{opacity:1;transform:scale(1)}50%,92%{opacity:0;transform:scale(.6)}100%{opacity:1;transform:scale(1)}}@keyframes zcsB{0%,42%{opacity:0;transform:scale(.6)}50%,92%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.6)}}@keyframes zcsSpin{to{transform:rotate(360deg)}}'; document.head.appendChild(cst); }
        hero.innerHTML = '<div style="display:flex;justify-content:center"><div class="zcs"><span class="zc">' + psvg('crown', 64, '#f5b32a') + '</span><span class="zs"><svg viewBox="0 0 24 24" width="64" height="64" fill="#f5b32a"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg></span></div></div><h2></h2><p></p>';
        hero.querySelector('h2').textContent = 'Zanply Premium'; hero.querySelector('p').textContent = 'Go beyond with dozens of exclusive features by subscribing to Zanply Premium.'; b.appendChild(hero);
        var plans = mk('div', 'zpm-plans'), cta = mk('button', 'zpm-cta', premCta(plan));
        function drawPlans() {
          plans.textContent = '';
          ['monthly', 'six', 'annual'].forEach(function (k) {
            var P = PREM_PLANS[k], x = mk('button', 'zpm-plan' + (plan === k ? ' on' : '')), nm = mk('div', 'nm');
            x.innerHTML = '<span class="rd">' + (plan === k ? zico('check') : '') + '</span>';
            nm.innerHTML = '<b>' + P.label + '</b>' + (P.best ? '<span class="badge">Most Popular \u2013 Best Value</span>' : '') + '<div></div>';
            nm.lastChild.textContent = premPrice(P.usd) + ' / ' + P.per;
            x.appendChild(nm); x.addEventListener('click', function () { plan = k; cta.textContent = premCta(k); drawPlans(); }); plans.appendChild(x);
          });
        }
        var stc = mk('div', 'pd-st'); stc.style.display = 'none'; b.appendChild(stc); premStatus(function (r) { if (!window.zIsPremium()) return; stc.style.display = ''; var d = r.expires ? new Date(r.expires).toLocaleDateString() : ''; stc.textContent = 'Premium is active' + (d ? (r.renew === false ? ' until ' : ' \u2013 renews on ') + d : '') + '.'; var ab = mk('button', '', r.renew === false ? 'Turn auto-renewal ON' : 'Turn auto-renewal OFF'); ab.addEventListener('click', function () { chatCall('premium_autorenew', { on: r.renew === false }).then(function () { toast('Auto-renewal updated', true); openPremium(); }, function () { toast('Could not change auto-renewal. Try again.'); }); }); stc.appendChild(document.createElement('br')); stc.appendChild(ab); });
        var one = mk('div', 'pd-sec'); one.style.textAlign = 'center'; one.innerHTML = '<b>ONE Zanply Premium bundle \u2013 all ' + PREM_FEATS.length + ' features included.</b><br><span style="opacity:.8">Pick how long you want to subscribe. The features are the same on every plan.</span>'; b.appendChild(one); drawPlans(); b.appendChild(plans);
        var list = mk('div', 'zpm-list');
        PREM_FEATS.forEach(function (f) {
          var r = mk('button', 'zpm-f'); r.innerHTML = '<span class="ic"></span><span class="tx"><b></b><small></small></span><span class="ch">\u203a</span>';
          var ic = r.querySelector('.ic'); ic.innerHTML = psvg(f[4], 22); ic.style.background = f[3]; r.querySelector('b').textContent = f[1]; r.querySelector('small').textContent = f[2];
          r.addEventListener('click', function () {
            zOpenPage(f[1], function (c) {
              c.parentNode.classList.add('zprem');
              var w = mk('div', 'zpm-hero'); w.innerHTML = '<h2></h2><p></p>'; w.querySelector('h2').textContent = f[1]; w.querySelector('p').textContent = 'Included in your Zanply Premium bundle'; c.appendChild(w);
              var dm = mk('div'); dm.innerHTML = premDemo(f[4]); c.appendChild(dm);
              var sec = mk('div', 'pd-sec');
              [['What it is', f[5]], ['How it works', f[6]], ['Why it is useful', f[7]]].forEach(function (t) { var h = mk('h3', '', t[0]), p = mk('p', '', t[1]); sec.appendChild(h); sec.appendChild(p); });
              c.appendChild(sec); var cmp = mk('div', 'pd-cmp'); cmp.innerHTML = '<div><b>Free</b><span></span></div><div><b>Premium</b><span></span></div>'; cmp.children[0].lastChild.textContent = f[8]; cmp.children[1].lastChild.textContent = f[9]; c.appendChild(cmp); c.appendChild(premTerms());
              var s = mk('button', 'zpm-cta', premCta(plan)); s.addEventListener('click', function () { startPremiumCheckout(plan, s); }); c.appendChild(s);
            });
          });
          list.appendChild(r);
        });
        b.appendChild(list); b.appendChild(premTerms()); cta.addEventListener('click', function () { startPremiumCheckout(plan, cta); }); b.appendChild(cta);
        b.addEventListener('scroll', function () { ttl.textContent = b.scrollTop > 150 ? 'Zanply Premium' : ''; }, { passive: true });
      });
    }
    function starsBal() { return lsGet('zaply_stars', 0); }
    function starSvg(w) { return '<svg width="' + w + '" height="' + w + '" viewBox="0 0 100 100"><defs><linearGradient id="zsg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#d98a0b"/></linearGradient></defs><path d="M50 8l12 27 29 3-22 20 7 29-26-15-26 15 7-29L9 38l29-3z" fill="url(#zsg)" stroke="#f0b42c" stroke-width="5" stroke-linejoin="round"/></svg>'; }
    function openStars() {
      zOpenPage('Zanply Stars', function (b) {
        var w = mk('div'); w.style.padding = '6px 14px 24px'; b.appendChild(w);
        var hd = mk('div', 'zst-hero'); hd.innerHTML = starSvg(130) + '<h2 style="margin:10px 0 6px"></h2><p></p>'; hd.querySelector('h2').textContent = 'Zanply Stars';
        var p = hd.querySelector('p'); p.textContent = 'Buy Stars to unlock content and services in Zanply. '; var more = mk('a', '', 'More about Stars \u203a'); more.href = '#'; more.addEventListener('click', function (e) { e.preventDefault(); textPage('About Stars', [['What are Stars?', 'Stars are Zanply credits you can use to unlock content and services, and to send gifts to friends.'], ['Earning Stars', 'Join an affiliate program and earn a commission when people you refer spend Stars.']]); }); p.appendChild(more); w.appendChild(hd);
        var card = mk('div'); card.style.cssText = 'border-radius:16px;padding:22px 16px;text-align:center;background:rgba(128,128,128,.12);margin-top:14px'; card.innerHTML = '<div style="font-size:34px;font-weight:700"></div><div class="sub">your balance</div>'; card.firstChild.textContent = '\u2b50 ' + starsBal(); w.appendChild(card);
        var buy = pBtn('Buy Stars', function () { toast('Buying Stars opens soon.'); }); buy.style.borderRadius = '26px'; buy.style.height = '50px'; card.appendChild(buy);
        var g = mk('button', 'zir'); g.style.cssText = 'margin-top:14px;border-radius:14px;background:rgba(128,128,128,.12);width:100%;text-align:left'; g.innerHTML = '<div class="zt"><div><b>Gift Stars to Friends</b></div><div class="zl">Pick a friend and send them a star gift.</div></div>'; g.addEventListener('click', openGiftPicker); w.appendChild(g);
        var e = mk('button', 'zir'); e.style.cssText = 'margin-top:12px;border-radius:14px;background:rgba(128,128,128,.12);width:100%;text-align:left'; e.innerHTML = '<div class="zt"><div><b>Earn Stars</b> <span style="font-size:11px;padding:2px 6px;border-radius:6px;background:#3b82f6;color:#fff">NEW</span></div><div class="zl">Affiliate programs: earn a commission on referrals.</div></div>'; e.addEventListener('click', openAffiliate); w.appendChild(e);
      });
    }
    function openAffiliate() {
      zOpenPage('Affiliate Programs', function (b) {
        var pg = b.parentNode; pg.classList.add('zprem'); pg.querySelector('.zpg-h span').textContent = '';
        var h = mk('div', 'zpm-hero'); h.innerHTML = '<div class="zaf-circle">\ud83e\udd1d</div><h2></h2><p></p>'; h.querySelector('h2').textContent = 'Affiliate Programs'; h.querySelector('p').textContent = 'Earn a commission each time a user who first accessed a mini app through your referral link spends Stars within it.'; b.appendChild(h);
        var c = mk('div', 'zaf-card');
        [['\ud83d\udee1', 'Reliable', 'Receive guaranteed commissions for spending by users you refer.'], ['\ud83d\udd0d', 'Transparent', 'Track your commissions from referred users in real time.'], ['\ud83d\udc4d', 'Simple', 'Choose a mini app below, get your referral link, and start earning Stars.']].forEach(function (x) { var r = mk('div', 'zaf-row'); r.innerHTML = '<span class="i"></span><div><b></b><small></small></div>'; r.querySelector('.i').textContent = x[0]; r.querySelector('b').textContent = x[1]; r.querySelector('small').textContent = x[2]; c.appendChild(r); });
        b.appendChild(c);
        var e = mk('div', 'zaf-card'); e.style.cssText += ';min-height:70px;padding:22px 18px;opacity:.7'; e.textContent = 'No mini apps are available yet. They will appear here.'; b.appendChild(e);
      });
    }
    function openGiftPicker() {
      var p = mk('div', 'zgs'), d = mk('div', 'zgs-d'); p.appendChild(d);
      d.appendChild(mk('div', 'zgs-t', 'Gift Stars'));
      var q = mk('input', 'zgs-s'); q.placeholder = 'Search'; d.appendChild(q);
      var box = mk('div', 'zgs-l'); d.appendChild(box);
      var map = {}; (allChats || []).forEach(function (c) { if (c && !c.group && /^\+\d{7,15}$/.test(c.phone || '')) map[c.phone] = { phone: c.phone, name: savedName(c.phone) || c.name || c.phone, recent: true }; });
      var sv = contacts(); Object.keys(sv).forEach(function (ph) { if (/^\+\d{7,15}$/.test(ph) && !map[ph]) map[ph] = { phone: ph, name: savedName(ph) || ph }; });
      var all = Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b2) { return a.name.localeCompare(b2.name); });
      function row(c) {
        var r = mk('div', 'zgs-r'); r.setAttribute('data-notr', '1'); r.setAttribute('role', 'button'); var av = avatar({ name: c.name, phone: c.phone }); av.className = 'av'; r.appendChild(av);
        var nm = mk('div', 'nm'); nm.appendChild(mk('div', '', c.name)); nm.appendChild(mk('small', '', c.phone)); r.appendChild(nm);
        var kb = mk('button', 'kb', '\u22ee'); kb.setAttribute('aria-label', 'More'); kb.style.cssText = 'background:none;border:0;color:inherit;font-size:22px'; kb.addEventListener('click', function (e) { e.stopPropagation(); zsheet(c.name, [['Open chat', function () { closeOv(); try { openThread({ phone: c.phone, name: c.name, group: false }); } catch (x) {} }]]); }); r.appendChild(kb);
        r.addEventListener('click', function () { closeOv(); openGift(c.phone); }); return r;
      }
      function draw() {
        box.textContent = ''; var s = q.value.toLowerCase().trim(), list = all.filter(function (c) { return !s || c.name.toLowerCase().indexOf(s) > -1 || c.phone.indexOf(s) > -1; });
        if (!list.length) { box.appendChild(mk('div', 'zgs-h', 'No friends found. Start a chat first.')); return; }
        if (!s) { var fr = list.filter(function (c) { return c.recent; }).slice(0, 5); if (fr.length) { box.appendChild(mk('div', 'zgs-h', 'Frequent Contacts')); fr.forEach(function (c) { box.appendChild(row(c)); }); } }
        var last = ''; list.forEach(function (c) { var L = (c.name.charAt(0) || '#').toUpperCase(); if (L !== last) { last = L; var h = mk('div', 'zgs-h', L); h.setAttribute('data-notr', '1'); box.appendChild(h); } box.appendChild(row(c)); });
      }
      q.addEventListener('input', draw); draw();
      p.addEventListener('click', function (e) { if (e.target === p) closeOv(); });
      document.body.appendChild(p); pushOv(function () { p.remove(); });
    }
    function zPremiumBind2() {
        /* ---------- Zanply Premium: ONE bundle, 3 plans, 6 features with animated demos ---------- */
      PREM_USD = { monthly: 3.99, six: 19.99, annual: 29.99 };
      PREM_CUR = { '213': ['DZD', 135, 'DZD'], '244': ['AOA', 920, 'AOA'], '229': ['XOF', 600, 'XOF'], '267': ['BWP', 13.6, 'BWP'], '226': ['XOF', 600, 'XOF'], '257': ['BIF', 2950, 'BIF'], '238': ['CVE', 100, 'CVE'], '237': ['XAF', 600, 'XAF'], '236': ['XAF', 600, 'XAF'], '235': ['XAF', 600, 'XAF'], '269': ['KMF', 450, 'KMF'], '242': ['XAF', 600, 'XAF'], '243': ['CDF', 2850, 'CDF'], '225': ['XOF', 600, 'XOF'], '253': ['DJF', 178, 'DJF'], '20': ['EGP', 49, 'EGP'], '240': ['XAF', 600, 'XAF'], '291': ['ERN', 15, 'ERN'], '268': ['SZL', 18, 'SZL'], '251': ['ETB', 125, 'Br'], '241': ['XAF', 600, 'XAF'], '220': ['GMD', 72, 'GMD'], '233': ['GHS', 15, 'GH\u20b5'], '224': ['GNF', 8600, 'GNF'], '245': ['XOF', 600, 'XOF'], '254': ['KES', 129, 'KSh'], '266': ['LSL', 18, 'LSL'], '231': ['LRD', 190, 'LRD'], '218': ['LYD', 5.4, 'LYD'], '261': ['MGA', 4500, 'MGA'], '265': ['MWK', 1750, 'MWK'], '223': ['XOF', 600, 'XOF'], '222': ['MRU', 40, 'MRU'], '230': ['MUR', 46, 'MUR'], '212': ['MAD', 9.8, 'MAD'], '258': ['MZN', 64, 'MZN'], '264': ['NAD', 18, 'NAD'], '227': ['XOF', 600, 'XOF'], '234': ['NGN', 1550, '\u20a6'], '250': ['RWF', 1400, 'RF'], '239': ['STN', 23, 'STN'], '221': ['XOF', 600, 'XOF'], '248': ['SCR', 14, 'SCR'], '232': ['SLE', 23, 'SLE'], '252': ['SOS', 570, 'SOS'], '27': ['ZAR', 18, 'R'], '211': ['SSP', 4500, 'SSP'], '249': ['SDG', 600, 'SDG'], '255': ['TZS', 2600, 'TSh'], '228': ['XOF', 600, 'XOF'], '216': ['TND', 3.1, 'TND'], '256': ['UGX', 3700, 'USh'], '260': ['ZMW', 25, 'ZMW'], '263': ['ZWG', 26, 'ZWG'], '44': ['GBP', .78, '\u00a3'], '91': ['INR', 84, '\u20b9'], '1': ['USD', 1, '$'] };
      PREM_PLANS = {
      monthly: { label: 'Monthly', usd: PREM_USD.monthly, per: 'month' },
      six: { label: '6 Months', usd: PREM_USD.six, per: '6 months' },
      annual: { label: 'Annual', usd: PREM_USD.annual, per: 'year', best: true }
    };
      PICON = {
      story: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/>',
      limits: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
      colors: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5c0-4-4-7.2-9-7.2z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="14.5" cy="7" r="1"/>',
      icons: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
      ai: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
      wall: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.7"/><path d="M21 16l-5-5-8 9"/>',
      stealth: '<path d="M3 3l18 18"/><path d="M10.6 5.1A9.7 9.7 0 0 1 12 5c5 0 8.5 4.5 9.5 7a12 12 0 0 1-2.7 3.8M6.5 6.7A12 12 0 0 0 2.5 12C3.5 14.500 7 19 12 19c1.4 0 2.700-.3 3.800-.9"/><path d="M9.9 9.900a3 3 0 0 0 4.200 4.200"/>',
      files: '<path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M12 16v-5M9.500 13.500L12 11l2.500 2.500"/>',
      stickers: '<path d="M20 12a8 8 0 1 0-8 8h1.500a6.500 6.500 0 0 0 6.500-6.500z"/><path d="M20 13.500c-3.500.5-6 .5-6.500 6.500"/><path d="M9 10v.5M15 10v.5M8.800 14c.8.9 1.900 1.400 3.200 1.400"/>',
      sched: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.500 2M9 3h6"/>',
      backup: '<path d="M7 18a4.500 4.500 0 0 1-.6-8.960A6 6 0 0 1 18 9.500a4 4 0 0 1-.5 8.500z"/><path d="M12 17v-6M9.500 13.500L12 11l2.500 2.500"/>',
      translate: '<path d="M4 5h10M9 3v2M6 5c.5 3 2.500 5.500 6 7.500M12 5c-.5 3-3 6-8 8"/><path d="M13 20l4-9 4 9M14.500 17h5"/>',
      live: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 15c3-3 5 3 9 0s6 3 9 0"/><circle cx="16.500" cy="9.500" r="1.200"/>',
      check: '<path d="M5 12.500l4.500 4.500L19 7"/>',
      lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
      heart: '<path d="M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z"/>',
      phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
      mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
      ghost: '<path d="M5 21V11a7 7 0 0 1 14 0v10l-3-2-2 2-2-2-2 2-2-2z"/><circle cx="9.500" cy="11" r=".8"/><circle cx="14.500" cy="11" r=".8"/>',
      chat: '<path d="M4 5h16v11H9l-5 4z"/>',
      camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
      eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
      crown: '<path d="M3 8l4.500 4L12 5l4.500 7L21 8l-2 11H5z"/>'
    };
      PREM_FEATS = [
      ['story', 'Stories (Status)', 'Post up to 13 Status a day instead of 2.', '#b8893b', 'story',
        'Without Premium, you can share only 2 Status per day. With Premium, you can post up to 13 Status per day. Share more moments, more photos, more videos, without waiting for tomorrow.', 'Post Status normally. Premium removes the limit to 13 per day.', 'For creators, businesses, and active users who post a lot.', '2 Status per day', 'Up to 13 Status per day'],
      ['limits', 'Doubled Limits', 'Create up to 10+ Channels and 10+ Groups.', '#a86f4f', 'limits',
        'Free users: Groups up to 100,000 members. Premium users: Groups from 1 to 1M members. Free: 2 Groups + 2 Channels. Premium: 10+ of each.', 'Create Channels and Groups normally. Premium unlocks the higher limit.', 'For businesses, churches, schools and creators who run many communities.', '2 Channels and 2 Groups', 'Up to 10+ Channels and 10+ Groups'],
      ['icons', 'Premium App Icons', 'Unlock exclusive app icons.', '#5f7fb8', 'icons',
        'Unlock exclusive app icons. Change how Zanply looks on your home screen.', 'Go to Appearance > App Icons. Choose from Premium icons.', 'Personalise your phone and make it look cool and premium.', 'Default icon only', 'All exclusive app icons'],
      ['ai', 'Unlimited AI Usage', 'Use Zanply AI without a limit.', '#4f9a8a', 'ai',
        'Without Premium, AI usage is limited. With Premium, use AI without limit: ask anything, write messages, translate and create images.', 'Open AI Chat. No daily limit. Use as much as you want.', 'For students, businesses, and anyone who uses AI every day.', 'Limited daily AI usage', 'Unlimited AI usage'],
      ['wall', 'Wallpaper for Both Sides', 'Your wallpaper shows to the other person too.', '#b4607a', 'wall',
        'Without Premium, a wallpaper only shows on your own phone. With Premium, the wallpaper you set is also shown to the other person in your chat with them.', 'Set a wallpaper in the chat. If you are Premium, the other person sees it too, in your chat only, unless they change it.', 'Makes chats beautiful for both people. Perfect for couples and friends.', 'Wallpaper shows only on your phone', 'Wallpaper also shows to the other person in that chat'],
      ['stealth', 'Privacy Stealth Mode', 'Hide online, typing, read receipts and last seen.', '#6b7a8f', 'stealth',
        'Hide your Online status, hide "Typing...", hide Read Receipts (blue ticks) and hide "Last Seen". You can still see other people’s.', 'Go to Privacy > Stealth Mode. Turn ON all 4 switches.', 'Read messages privately without people knowing you are online.', 'Standard privacy settings', 'Hide online, typing, blue ticks and last seen'],
      ['files', 'Bigger Files & Faster Uploads', 'Free: 30 MB. Premium: 150 MB + Faster Uploads.', '#a3793a', 'files',
        'Free: 30 MB. Premium: 150 MB + Faster Uploads.', 'Select any big file in a chat. Premium uploads it fast with a progress bar.', 'Send big videos, movies, school work and business files without splitting them.', 'Up to 30 MB, normal speed', 'Up to 150 MB, fast upload'],
      ['stickers', 'Premium Stickers, Themes & Chat Bubbles', '500+ animated stickers, chat themes and bubble colours.', '#9a6fb0', 'stickers',
        'Unlock 500+ exclusive animated stickers, custom chat themes and chat bubble colours that free users can’t use.', 'Open Stickers / Themes in a chat. Choose a Premium pack.', 'Makes chats fun, colourful and different from everyone else.', 'Basic stickers and themes', '500+ animated stickers, themes and bubble colours'],
      ['sched', 'Scheduled Messages', 'Send messages later, at the time you choose.', '#5d8a6e', 'sched',
        'Schedule a message to send later, at the time you choose.', 'Type a message, long press Send, then tap Schedule.', 'Never forget birthdays or important messages.', 'Not available', 'Scheduled messages'],
      ['backup', 'Cloud Backup + Priority Support', 'Unlimited cloud backup and replies in under 1 hour.', '#5f7fb8', 'backup',
        'Without Premium, backup is limited. With Premium, you get unlimited cloud backup for chats, photos and videos, so you never lose chats. Plus priority support: we reply in under 1 hour.', 'Settings > Backup > turn ON Unlimited Cloud Backup. For support, your ticket goes to the front.', 'Change phone without losing anything. Get help fast.', 'Limited backup', 'Unlimited backup and priority support'],
      ['translate', 'Voice-to-Text', 'Turn voice notes into text in one tap.', '#4f8fa0', 'translate',
        'Convert voice notes to text automatically.', 'Long press a voice note > Transcribe.', 'For long voice notes and chatting with people from other countries.', 'Not available', 'Voice-to-text'],
      ['live', 'Live Wallpapers + Camera Live Wallpapers', 'Animated wallpapers in chats and in the Camera.', '#c06a4a', 'live',
        'Without Premium, only static wallpapers. With Premium, use Live Wallpapers: animated, moving wallpapers in chats and in the Camera. Set a live video as your chat wallpaper or as your Camera background for Status. The other person also sees your live wallpaper in your chat with them.', 'Go to Chat Wallpaper > Live Wallpapers and choose a video or animated wallpaper. For Camera, open Camera > Live Wallpaper.', 'Makes chats look alive, beautiful and premium, not boring.', 'Static wallpapers only', 'Live wallpapers in chats and Camera']
    ];
      PVCSS = '.pv{position:relative;width:min(320px,90%);height:190px;margin:14px auto;border-radius:20px;overflow:hidden;background:linear-gradient(135deg,#1d2a44,#3a2a5c);color:#fff;font-size:13px}.pv-e{position:absolute;white-space:nowrap;pointer-events:none}' +
      '.pv-pill{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:20px;font-weight:600;font-size:12.5px}.pv-row{display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-radius:12px;background:rgba(255,255,255,.16);font-size:12.5px}' +
      '.pv-b{display:inline-block;padding:8px 12px;border-radius:14px;font-size:12.5px;background:rgba(255,255,255,.2)}.pv-b.u{background:#3b82f6}.pv-cap{font-size:12px;opacity:.85;letter-spacing:.3px}.pv-name{font-size:26px}' +
      '.pv-app{width:72px;height:72px;border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:800}.pv-tap{display:block;width:30px;height:30px;border-radius:50%;border:2px solid #fff;animation:pvtap .6s ease-out infinite}' +
      '.pv-dot{width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center}.pv-glow{box-shadow:0 0 18px #fbbf24}' +
      '.pv-ph{width:76px;height:118px;border-radius:14px;border:3px solid #e5e7eb;overflow:hidden;background:#000;margin:0 auto 4px}.pv-ps{width:100%;height:100%}' +
      '.pv-track{position:relative;height:12px;border-radius:6px;background:rgba(255,255,255,.2)}.pv-fill{position:absolute;inset:0;border-radius:6px;background:linear-gradient(90deg,#4ade80,#fbbf24);transform-origin:left;animation:pvfill 5s infinite}.pv-bolt{position:absolute;top:-4px;left:0;animation:pvbolt 5s infinite}' +
      '.pv-wave{display:inline-flex;align-items:center;gap:3px;height:20px}.pv-wave i{width:3px;background:#fff;border-radius:2px;animation:pvw .6s ease-in-out infinite alternate}.pv-chip{margin-left:8px;font-size:10px;padding:2px 6px;border-radius:6px;background:#fbbf24;color:#000;font-weight:700}' +
      '.pv-cf{position:absolute;top:-10px;width:6px;height:10px;animation:pvfall 1.8s linear infinite}.pv-inf{font-size:34px;color:#fbbf24;font-weight:700}.pv-cyc{animation:pvcyc 5s infinite}' +
      '@keyframes pvtap{from{transform:scale(.4);opacity:1}to{transform:scale(1.5);opacity:0}}@keyframes pvfill{0%{transform:scaleX(0)}40%,100%{transform:scaleX(1)}}@keyframes pvbolt{0%{left:0}40%,100%{left:calc(100% - 20px)}}@keyframes pvw{from{height:4px}to{height:20px}}' +
      '@keyframes pvfall{to{transform:translateY(210px) rotate(540deg)}}@keyframes pvf{50%{transform:translateY(-6px)}}@keyframes pvp{50%{transform:scale(1.1)}}@keyframes pvjump{50%{transform:translateY(-10px)}}@keyframes pvrock{25%{transform:rotate(-14deg)}75%{transform:rotate(14deg)}}' +
      '@keyframes pvspin{to{transform:rotate(360deg)}}@keyframes pvcyc{0%{background:#ec4899}33%{background:#22c55e}66%{background:#eab308}100%{background:#ec4899}}@keyframes pvheart{from{transform:translateY(0);opacity:1}to{transform:translateY(-50px);opacity:0}}' +
      '@keyframes pvwv{to{background-position-x:60px}}@keyframes pvrain{to{background-position:-20px 40px}}@keyframes pvtw{50%{opacity:.25}}@keyframes pvfire{50%{filter:brightness(1.3) saturate(1.2)}}';
      PV = { dur: 5, kf: {} };
      (function () {
      var s = document.createElement('style');
      s.textContent = '.pd-demo{margin:14px auto;width:min(320px,86%);height:170px;border-radius:20px;background:linear-gradient(135deg,#1d2a44,#3a2a5c);position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:14px;color:#fff;flex-direction:column}' +
        '.pd-ring{width:84px;height:84px;border-radius:50%;border:5px solid #f59e0b;display:flex;flex-direction:column;align-items:center;justify-content:center;animation:pdp 2s infinite}.pd-ring b{font-size:28px}.pd-ring small{font-size:11px;opacity:.8}' +
        '.pd-time{position:relative;height:22px;width:60px;text-align:center}.pd-time span{position:absolute;inset:0;opacity:0;font-weight:700;animation:pdt 8s infinite}.pd-time span:nth-child(2){animation-delay:2s}.pd-time span:nth-child(3){animation-delay:4s}.pd-time span:nth-child(4){animation-delay:6s}' +
        '.pd-note{font-size:12px;opacity:.7}.pd-bars{display:flex;align-items:flex-end;gap:30px;height:100px}.pd-bars i{width:46px;height:var(--h);background:#f0793c;border-radius:8px;animation:pdg 2.4s infinite alternate}.pd-bars i:last-child{background:#4ade80}.pd-cap{display:flex;gap:22px;font-size:12px}' +
        '.pd-name{font-size:34px;font-weight:800;animation:pdc 4s infinite}.pd-sw{display:flex;gap:10px}.pd-sw i{width:26px;height:26px;border-radius:50%;background:#e55a69;animation:pdp 2s infinite}.pd-sw i:nth-child(2){background:#f59e0b;animation-delay:.3s}.pd-sw i:nth-child(3){background:#4ade80;animation-delay:.6s}.pd-sw i:nth-child(4){background:#60a5fa;animation-delay:.9s}' +
        '.pd-ic{display:flex;gap:16px}.pd-ic i{width:58px;height:58px;border-radius:16px;background:#4ade80;animation:pdr 3s infinite}.pd-ic i:nth-child(2){background:#f59e0b;animation-delay:.4s}.pd-ic i:nth-child(3){background:#a855f7;animation-delay:.8s}' +
        '.pd-chat{display:flex;flex-direction:column;gap:10px;width:80%}.pd-chat span{padding:9px 12px;border-radius:14px;background:#2b3a55;font-size:13px;opacity:0;animation:pdf 5s infinite}.pd-chat span+span{background:#1f8f5f;align-self:flex-end;animation-delay:1.5s}' +
        '.pd-ph{display:flex;gap:26px}.pd-ph div{width:76px;height:130px;border-radius:14px;background:#222;font-size:11px;padding:6px;text-align:center}.pd-ph .a{background:linear-gradient(160deg,#4ade80,#0e7490)}.pd-ph .b{animation:pdw 4s infinite}' +
        '@keyframes pdlv{from{background-position:0 0}to{background-position:0 100%}}@keyframes pdp{50%{transform:scale(1.1)}}@keyframes pdt{0%,3%{opacity:0}8%,22%{opacity:1}28%,100%{opacity:0}}@keyframes pdg{from{transform:scaleY(.4);transform-origin:bottom}to{transform:scaleY(1);transform-origin:bottom}}' +
        '@keyframes pdc{0%{color:#fff}25%{color:#f59e0b}50%{color:#4ade80}75%{color:#60a5fa}100%{color:#fff}}@keyframes pdr{50%{transform:rotate(12deg) scale(1.12)}}@keyframes pdf{0%{opacity:0}15%,80%{opacity:1}100%{opacity:0}}@keyframes pdw{0%,40%{background:#222}60%,100%{background:linear-gradient(160deg,#4ade80,#0e7490)}}' +
        '.pd-sec{margin:12px 18px;line-height:1.45}.pd-sec h3{margin:14px 0 4px;font-size:16px}.pd-sec p{margin:0;opacity:.9}';
      document.head.appendChild(s);
    })();
      PREM_ST = null;
      window.zIsPremium = function () { return !!(PREM_ST && PREM_ST.active && (!PREM_ST.expires || new Date(PREM_ST.expires).getTime() > Date.now())); };
        /* ---- Premium gate: lock icon + popup (Cancel / Subscribe) ---- */
      premStatus(function () {});
      (function () {
      try {
        var q = new URLSearchParams(location.search), ref = q.get('reference') || q.get('trxref'); if (!ref || !/^zpr?_[0-9a-f]+$/.test(ref)) return;
        try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
        var tries = 0;
        (function go() {
          chatCall('premium_verify', { ref: ref }).then(function (r) { PREM_ST = r || {}; toast('Zanply Premium is active. Thank you!', true, 4000); }, function (e) {
            if (e && e.status !== 400 && e.status !== 403 && tries++ < 8) return setTimeout(go, 4000);
            toast((e && e.message) || 'We could not confirm the payment yet. If you paid, Premium will unlock shortly.', false, 4500);
          });
        })();
      } catch (e) {}
    })();
      window.zLockSvg = '<svg viewBox="0 0 24 24" width="14" height="14"><path fill="#f5b32a" d="M3 7l4.5 4.2L12 4l4.5 7.2L21 7l-1.6 11H4.6L3 7zm1.6 13h14.8v2H4.6v-2z"/></svg>';
      window.zLockBadge = function (el) { if (window.zIsPremium() || !el) return; el.style.position = 'relative'; var b = document.createElement('span'); b.className = 'zpgold'; b.innerHTML = window.zLockSvg; b.style.cssText = 'position:absolute;top:-4px;right:-4px;background:#1b1b1b;border-radius:50%;width:20px;height:20px;display:flex;align-items:center;justify-content:center;border:1px solid #8a6a1f'; el.appendChild(b); };
      window.zPremGate = function (msg, extra) {
      if (window.zIsPremium()) return false;
      var o = mk('div'); o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:99999;display:flex;align-items:center;justify-content:center;padding:24px';
      var c = mk('div'); c.style.cssText = 'background:#1f2430;color:#fff;border-radius:18px;padding:20px;max-width:340px;width:100%;text-align:center';
      c.innerHTML = '<div style="margin-bottom:8px">' + window.zLockSvg.replace('width="14" height="14"', 'width="34" height="34"') + '</div>';
      c.appendChild(mk('div', '', msg)).style.cssText = 'font-size:15px;line-height:1.4;margin-bottom:14px';
      function btn(t, fn, pri) { var b = mk('button', '', t); b.style.cssText = 'display:block;width:100%;margin:6px 0;padding:11px;border-radius:12px;border:0;font-weight:700;font-size:14px;' + (pri ? 'background:#f5b32a;color:#000' : 'background:#2d3445;color:#fff'); b.addEventListener('click', function () { o.remove(); if (fn) fn(); }); c.appendChild(b); }
      if (extra) { btn('Subscribe to Zanply Premium', openPremium, true); btn(extra.label, extra.fn); btn('Cancel'); }
      else { btn('Cancel'); btn('Subscribe to Zanply Premium', openPremium, true); }
      o.appendChild(c); document.body.appendChild(o); return true;
    };
        /* ===== Zanply Premium features 1-13 (gated) ===== */
      ZP = { get: function (k, d) { try { var v = localStorage.getItem('zp_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem('zp_' + k, JSON.stringify(v)); } catch (e) {} } };
      ZP_PRICE = '';
      ZP_GRAD = ['#1d9bf0,#0a4fc2', '#9b5de5,#5a189a', '#f5b32a,#b8860b', '#ff0000,#ff9900,#33cc33,#0099ff,#9900ff', '#21c063,#0b6b3a', '#e63946,#7a0010', '#111,#444', '#39ff14,#0a0', '#ff7eb3,#ff758c', '#00c9ff,#92fe9d', '#fc4a1a,#f7b733', '#8e2de2,#4a00e0', '#232526,#414345', '#ff512f,#dd2476', '#43cea2,#185a9d'];
        /* 4 app icons: 15 (first = the current Zanply icon, other 14 are Premium) */
      ZI_PAL = [['Gold', '#2a2008', '#0d0a03', '#ffe9a6', '#d9a520'], ['Obsidian', '#2b2f36', '#0a0b0d', '#f3f4f6', '#9aa0a8'], ['Platinum', '#f4f5f7', '#c9ced6', '#2b3038', '#5b6470'], ['Rose Gold', '#f6d3c8', '#d9967f', '#5a2a22', '#8a4a3b'],
      ['Emerald', '#0f5a3a', '#052a1a', '#b9ffd9', '#3ddc97'], ['Sapphire', '#1e4fb3', '#0a1f55', '#d6e6ff', '#7fb0ff'], ['Ruby', '#b3123a', '#4a0716', '#ffd5de', '#ff8aa3'], ['Amethyst', '#6d2fc9', '#2a0e57', '#ecdcff', '#c39bff'],
      ['Midnight', '#1b2a4e', '#070b17', '#bfe3ff', '#5ab0f5'], ['Copper', '#c8743a', '#5a2a10', '#fff0e0', '#ffc08a'], ['Aurora', '#14b8a6', '#4338ca', '#ffffff', '#c7f9ee'], ['Ocean', '#0ea5c6', '#0b3d6b', '#ffffff', '#a5ecff'],
      ['Sunset', '#ff7a45', '#b0225e', '#fff3e6', '#ffd0a8'], ['Graphite', '#4b5563', '#14181d', '#e5e7eb', '#9ca3af']];
      applyIcon();
        /* 6 wallpaper for both sides + 13 live wallpapers (15 videos: /live/live1.mp4 ... /live/live15.mp4) */
      LIVE_DIR = '/live/';
      LIVE_N = 15;
      window.zpLive = function (n) {
      var th = document.getElementById('threadView'), v = document.getElementById('zpLiveVid'), root = document.documentElement;
      if (!n) { if (v) { try { v.pause(); } catch (e) {} v.remove(); } root.classList.remove('zlive'); return; }
      if (!th) return;
      if (!v) { v = document.createElement('video'); v.id = 'zpLiveVid'; v.muted = true; v.defaultMuted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = 'auto'; th.insertBefore(v, th.firstChild); }
      if (v.getAttribute('data-n') !== String(n)) { v.setAttribute('data-n', String(n)); v.onerror = function () { root.classList.remove('zlive'); v.remove(); try { applyTheme(); } catch (e) {} toast('This live wallpaper is not available yet'); }; v.src = liveSrc(n); }
      root.classList.add('zlive'); try { v.play().catch(function () {}); } catch (e) {}
    };
      window.zpPaintWall = function (css, kind) {
      var m = document.getElementById('msgs'); if (!m) return;
      if (kind === 'live') { var n = parseInt(String(css).replace(/\D/g, ''), 10) || 1; window.zpLive(n); try { applyTheme(); } catch (e) {} return; }
      window.zpLive(0); m.style.setProperty('background', css, 'important'); m.style.backgroundBlendMode = '';
    };
      window.zpUnshare = function () {
      try { var ks = []; for (var i = 0; i < localStorage.length; i++) { var q = localStorage.key(i); if (q && q.indexOf('zp_wallsent_') === 0) ks.push(q); }
        ks.forEach(function (q) { var ph = q.slice(12); try { localStorage.removeItem(q); } catch (e) {} chatCall('wall_set', { to: ph, css: '', k: '' }).catch(function () {}); }); } catch (e) {}
    };
      window.zpClearPrem = function () { if (ZP.get('both_def', null) || ZP.get('live_def', 0)) { ZP.set('both_def', null); ZP.set('live_def', 0); window.zpUnshare(); window.zpLive(0); } };
      window.zpPeerWall = function (phone) {
      setTimeout(function () {
        try {
          window.zpLive(0); if (typeof applyTheme === 'function') applyTheme();
          if (lsGet('zaply_cwall_' + phone, null)) return; /* this chat has its own wallpaper: it wins */
          var pr = window.zIsPremium(), live = ZP.get('live_def', 0), both = ZP.get('both_def', null);
          if (pr && live) { window.zpPaintWall('live:' + live, 'live'); zpPush(phone, 'live:' + live, 'live'); return; }
          if (pr && both && both.css) { window.zpPaintWall(both.css, 'both'); zpPush(phone, both.css, 'both'); return; }
          if (ZP.get('wallown_' + phone, 0) || lsGet('zaply_wall', null)) return; /* the user's own wallpaper wins over the other person's */
          chatCall('wall_get', { peer: phone }).then(function (r) {
            if (r && r.wall && window.zpChatApi && window.zpChatApi.cur() === phone) window.zpPaintWall(r.wall.css, r.wall.k === 'live' ? 'live' : 'both');
          }, function () {});
        } catch (e) {}
      }, 250);
    };
      window.zpStatusDurationButton = function (host) { var b = mk('button', '', (ZP.get('statushrs', '24')) + 'h'); b.style.cssText = 'width:38px;height:38px;border-radius:50%;border:2px solid #fff;background:transparent;color:#fff;font-weight:700;font-size:12px'; b.addEventListener('click', openStatusDuration); if (host) host.appendChild(b); return b; };
      window.zpOpen = { stealth: openStealth, backup: openBackupPage, wpBoth: openWpBoth, liveWp: openLiveWp, themes: openPremThemes, duration: openStatusDuration };
        /* hub */
      window.zpHub = function () { var w = mk('div'); [['Status duration', openStatusDuration], ['App Icon', openAppIcons], ['Wallpaper For Both Sides', openWpBoth], ['Live Wallpapers', openLiveWp], ['Premium Themes', openPremThemes], ['Chat Backup & Support', openBackupPage]].forEach(function (r) { var x = mk('button', '', r[0] + '  \u203A'); x.style.cssText = 'display:block;width:calc(100% - 36px);margin:6px 18px;padding:13px;border-radius:12px;border:0;text-align:left;font-weight:600;background:#2d3445;color:#fff'; x.addEventListener('click', r[1]); w.appendChild(x); }); return w; };
        /* intercept server actions for limits (2 + 13 Status, 2 groups / channels, AI media) */
      try {
      _cc = chatCall;
      chatCall = function (a, p) {
        var pr = window.zIsPremium(), f = null;
        if (/^status.*(post|create|add|publish)/.test(a)) { if (!pr && zpCount('status') >= 2) f = 'To post a 3rd Status you need to subscribe to Zanply Premium'; else if (pr && zpCount('status') >= 13) f = 'You reached 13 Status for today.'; else { p = Object.assign({ hours: +ZP.get('statushrs', '24') }, p || {}); if (!pr) p.hours = 24; } }
        if (/^ai.*(image|video)/.test(a) && !pr) f = 'To generate images/videos with AI you need Zanply Premium';
        if (f) { if (/Premium/.test(f)) window.zPremGate(f); else toast(f); return Promise.reject(new Error('premium')); }
        return _cc.call(this, a, p).then(function (r) { if (/^status.*(post|create|add|publish)/.test(a)) zpBump('status'); return r; }, function (e) { if (e && e.premium && !window.zIsPremium() && (a === 'group_create' || a === 'channel_create' || /^status/.test(a))) { setTimeout(function () { window.zPremGate(e.message); }, 0); } throw e; });
      };
    } catch (e) {}
        /* status duration button: keeps its label in sync, also in the photo editor */
      _zdb = window.zpStatusDurationButton;
      window.zpStatusDurationButton = function (host) { var b = _zdb(host); var iv = setInterval(function () { if (!b.isConnected) return clearInterval(iv); var v = ZP.get('statushrs', '24') + 'h'; if (b.textContent !== v) b.textContent = v; }, 400); return b; };
      window.zpCedDur = function (on) {
      var old = document.getElementById('zpCedDur'); if (old) old.remove(); if (!on) return;
      var b = window.zpStatusDurationButton(); b.id = 'zpCedDur'; b.style.cssText += ';flex:none;margin-left:10px';
      var chip = document.getElementById('cedTo'), w = chip.parentNode;
      if (!w.classList.contains('zp-tow')) { var g = document.createElement('div'); g.className = 'zp-tow'; g.style.cssText = 'display:flex;align-items:center;min-width:0'; w.insertBefore(g, chip); g.appendChild(chip); w = g; }
      w.appendChild(b);
      var iv = setInterval(function () { var e = document.getElementById('camEd'); if (!e || e.classList.contains('hidden') || !b.isConnected) { b.remove(); clearInterval(iv); } }, 500);
    };
        /* 8: cut a photo or video down to under 30 MB */
      window.zCutTo30 = function (file, cb) {
      var LIM = 30 * 1024 * 1024 - 300 * 1024, type = file.type || '';
      function fail(m) { toast(m || 'Could not make the file small enough. Pick a smaller one.', false, 5000); }
      if (/^image\//.test(type)) {
        toast('Compressing\u2026'); var img = new Image(), u = URL.createObjectURL(file);
        img.onload = function () {
          var sc = 1, q = 0.85;
          (function step() {
            var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * sc)); c.height = Math.max(1, Math.round(img.height * sc)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            c.toBlob(function (bl) {
              if (bl && bl.size <= LIM) { URL.revokeObjectURL(u); cb(new File([bl], (file.name || 'photo').replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })); }
              else if (sc < 0.1) fail(); else { sc *= 0.8; q = Math.max(0.5, q - 0.1); step(); }
            }, 'image/jpeg', q);
          })();
        };
        img.onerror = function () { fail('Could not read that photo.'); }; img.src = u; return;
      }
      if (/^video\//.test(type) && window.MediaRecorder) {
        var u2 = URL.createObjectURL(file), v = document.createElement('video'); v.src = u2; v.playsInline = true; v.preload = 'auto';
        v.onerror = function () { fail('Could not read that video.'); };
        v.onloadedmetadata = function () {
          var dur = v.duration; if (!isFinite(dur) || dur <= 0) return fail();
          var vb = Math.max(150000, Math.floor(LIM * 8 * 0.85 / dur) - 96000), chunks = [], ms, rec;
          try {
            var st = (v.captureStream || v.mozCaptureStream).call(v); ms = new MediaStream(st.getVideoTracks());
            try { var ac = new (window.AudioContext || window.webkitAudioContext)(), sr = ac.createMediaElementSource(v), ds = ac.createMediaStreamDestination(); sr.connect(ds); ds.stream.getAudioTracks().forEach(function (t) { ms.addTrack(t); }); } catch (e) {}
            var mt = ['video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].filter(function (m) { return MediaRecorder.isTypeSupported(m); })[0] || '';
            rec = new MediaRecorder(ms, mt ? { mimeType: mt, videoBitsPerSecond: vb, audioBitsPerSecond: 96000 } : { videoBitsPerSecond: vb });
          } catch (e) { return fail('This phone cannot compress video here. Pick a smaller file.'); }
          rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
          rec.onstop = function () { URL.revokeObjectURL(u2); var bl = new Blob(chunks, { type: rec.mimeType || 'video/webm' }); if (bl.size > LIM) return fail(); cb(new File([bl], (file.name || 'video').replace(/\.\w+$/, '') + (/mp4/.test(bl.type) ? '.mp4' : '.webm'), { type: bl.type })); };
          v.onended = function () { try { rec.stop(); } catch (e) {} };
          toast('Compressing video (about ' + Math.ceil(dur) + 's). Keep this screen open.', false, 6000);
          rec.start(1000); v.play().catch(function () { fail('Could not start compressing.'); });
        };
        return;
      }
      toast('Only photos and videos can be cut to 30 MB.');
    };
      setInterval(function () {
      var api = window.zpChatApi; if (!api) return;
      var chip = document.getElementById('zpSchedChip'), open = api.cur && api.cur(), n = open ? zpSched().filter(function (x) { return x.to === open && !x.failed; }).length : 0, cp = document.getElementById('comp');
      if (!n || !cp) { if (chip) chip.remove(); return; }
      if (!chip) { chip = mk('button'); chip.id = 'zpSchedChip'; chip.style.cssText = 'position:fixed;left:12px;z-index:50;padding:6px 12px;border-radius:99px;border:0;background:#2d3445;color:#fff;font-weight:600;font-size:12px'; chip.addEventListener('click', zpSchedList); document.body.appendChild(chip); }
      chip.textContent = '\u23F0 Scheduled (' + n + ')'; chip.style.bottom = Math.max(70, window.innerHeight - cp.getBoundingClientRect().top + 6) + 'px';
    }, 5000);
      setInterval(function () { if (window.zIsPremium()) zpSchedSync(); }, 60000);
      premStatus(function () { if (window.zIsPremium()) { zpSchedMigrate(); zpSchedSync(); } });
      window.zpOpen.scheduled = zpSchedList;
      window.zpCatchUp = function () {
      if (window.zPremGate('To get an AI summary of a chat you need to subscribe to Zanply Premium')) return;
      var api = window.zpChatApi, th = (api && api.thread && api.thread()) || [];
      var msgs = th.filter(function (m) { return m && typeof m.body === 'string' && m.body.indexOf('__') !== 0 && m.body.indexOf('e2e1:') !== 0 && m.body.trim(); }).slice(-120).map(function (m) { return { who: m.mine ? 'Me' : (m.fromName || m.from || 'Them'), text: m.body }; });
      if (msgs.length < 3) return toast('There are not enough messages to summarize yet.');
      toast('Reading the chat\u2026', true, 2500);
      chatCall('ai_summary', { messages: msgs }).then(function (r) { zpTextDialog('Catch me up', r.text || 'Nothing to report.'); }, zpAIErr);
    };
        /* ===== typing indicator (sent while typing, respects the Stealth settings on the server) ===== */
      (function () {
      var last = 0, inp = document.getElementById('msgInput'); if (!inp) return;
      inp.addEventListener('input', function () {
        var to = window.zpChatApi && window.zpChatApi.cur && window.zpChatApi.cur(), now = Date.now();
        if (!to || !/^\+\d{7,15}$/.test(to) || now - last < 3000 || !inp.value) return;
        last = now; chatCall('typing', { to: to }).catch(function () {});
      });
    })();
      window.zpOpen.backup = openBackupPage;
      try { setTimeout(function () { if (window.zIsPremium() && ZP.get('cloud_unlimited', false) && Date.now() - ZP.get('bk_last', 0) > 864e5) zpBackupRun(true).catch(function () {}); }, 8000); } catch (e) {}
        /* Premium themes: the WHOLE app takes the colour (background, cards, borders, accent) with white or black text, like Light and Dark do */
      ZP_WORLD = [['blue', 'Blue', '#1d6bff'], ['sky', 'Sky blue', '#3aa8ff'], ['navy', 'Navy', '#14306b'], ['cyan', 'Cyan', '#00b8d4'], ['teal', 'Teal', '#0f9d8a'], ['green', 'Green', '#21a05a'], ['emerald', 'Emerald', '#0b7a4b'], ['lime', 'Lime', '#a6d608'], ['olive', 'Olive', '#6b7a2a'], ['yellow', 'Yellow', '#ffd60a'], ['gold', 'Gold', '#f5b32a'], ['orange', 'Orange', '#ff8a1f'], ['coral', 'Coral', '#ff6f61'], ['red', 'Red', '#e53935'], ['ruby', 'Ruby', '#b3123a'], ['maroon', 'Maroon', '#6d1021'], ['pink', 'Pink', '#ff5fa2'], ['rose', 'Rose', '#ff8fb8'], ['magenta', 'Magenta', '#c2188f'], ['purple', 'Purple', '#8e44ad'], ['violet', 'Violet', '#6a4cff'], ['indigo', 'Indigo', '#3a3fa8'], ['brown', 'Brown', '#7a4a2b'], ['coffee', 'Coffee', '#4b2e1e'], ['slate', 'Slate', '#475569'], ['silver', 'Silver', '#c7ccd4'], ['black', 'Black', '#0a0a0a'], ['white', 'White', '#ffffff']];
      ZP_VARS = ['--bg', '--card', '--text', '--muted', '--border', '--accent', '--acc', '--zp-bg', '--zp-card', '--zp-line', '--zp-accent', 'color-scheme'];
      window.zpApplyPremTheme = function () {
      var h = document.documentElement, id = ZP.get('premtheme', 'off'), hit = null;
      ZP_WORLD.forEach(function (x) { if (x[0] === id) hit = x; });
      if (!hit || !window.zIsPremium()) { ZP_VARS.forEach(function (v) { h.style.removeProperty(v); }); h.removeAttribute('data-premtheme'); return false; }
      var c = hit[2], tx = zpTextOn(c), dark = tx === '#ffffff';
      var card = dark ? zpMix(c, 'b', .22) : zpMix(c, 'w', .45), bd = dark ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.16)', mu = dark ? 'rgba(255,255,255,.74)' : 'rgba(0,0,0,.62)', ac = dark ? '#ffffff' : '#000000';
      var set = { '--bg': c, '--card': card, '--text': tx, '--muted': mu, '--border': bd, '--accent': ac, '--acc': ac, '--zp-bg': c, '--zp-card': card, '--zp-line': bd, '--zp-accent': c, 'color-scheme': dark ? 'dark' : 'light' };
      for (var k in set) h.style.setProperty(k, set[k]);
      h.setAttribute('data-premtheme', id); h.classList.toggle('isdark', dark); h.classList.toggle('islight', !dark);
      try { var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', c); } catch (e) {}
      return true;
    };
      setTimeout(function () { try { window.zpApplyPremTheme(); } catch (e) {} }, 1200);
      setTimeout(function () { try { window.zpApplyPremTheme(); } catch (e) {} }, 5000);
      window.zpOpen.themes = openPremThemes;
        /* ===== 9 Premium Stickers pack (500+), in the sticker tray of the photo/status editor ===== */
      window.zpStickerPack = (function () { var a = [], cps = []; for (var c = 0x1F300; c <= 0x1F64F; c++) cps.push(c); for (var d = 0x1F680; d <= 0x1F6C5; d++) cps.push(d); for (var e = 0x1F900; e <= 0x1F9FF; e++) cps.push(e); cps.forEach(function (x) { var ch = String.fromCodePoint(x); try { if (/\p{Emoji_Presentation}/u.test(ch)) a.push(ch); } catch (er) { a.push(ch); } }); return a; })();
      lpAt = 0;
      document.addEventListener('click', function (e) { if (Date.now() - lpAt < 900 && e.target.closest && e.target.closest('#btnSendMsg')) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
      (function () { var t; document.addEventListener('pointerdown', function (e) { var el = e.target.closest && e.target.closest('#btnSendMsg'); if (!el) return; clearTimeout(t); t = setTimeout(function () {
      lpAt = Date.now(); if (window.zPremGate('To schedule messages you need to subscribe to Zanply Premium')) return;
      var api = window.zpChatApi, text = api && api.text().trim(), to = api && api.cur(); if (!text || !to) return toast('Type a message first');
      zpSchedDialog({ to: to, body: text, at: 0 }, function (it) { zpSchedPut(it).then(function () { api.clear(); toast('Scheduled \u23F0 ' + new Date(it.at).toLocaleString(), true); }, zpAIErr); });
    }, 600); }, true); ['pointerup', 'pointermove', 'pointercancel'].forEach(function (n) { document.addEventListener(n, function () { clearTimeout(t); }, true); }); })();
      zpTr = {};
      window.zpTranslate = function (m, text) {
      var k = zpTrKey(m.id);
      window.zLangPick(function (l) { zpTrRun(k, m.id, text, l); });
    };
        /* the chat redraws its bubbles, so put translations back */
      new MutationObserver(function () { Array.prototype.forEach.call(document.querySelectorAll('#msgs .bub[data-id]'), zpTrPaint); }).observe(document.getElementById('msgs'), { childList: true, subtree: true });
      window.zpTranscribe = function (m, aud) {
      if (window.zPremGate('To transcribe voice notes you need to subscribe to Zanply Premium')) return;
      var el = zpBubble(m); if (el) zpResult(el, 'Transcribing\u2026');
      fetch(aud.currentSrc || aud.src).then(function (r) { return r.blob(); }).then(function (bl) { return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { res({ d: String(fr.result).split(',')[1], t: bl.type }); }; fr.readAsDataURL(bl); }); })
        .then(function (o) { return chatCall('ai_transcribe', { audio: o.d, mime: o.t }); }).then(function (r) { if (el) zpResult(el, r.text || '(no speech found)'); }, function (e) { if (el) zpResult(el, (e && e.message) || 'Transcribe is not available yet.'); });
    };
    }
