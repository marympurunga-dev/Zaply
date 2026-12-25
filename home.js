/* home.js - Home (chat list page): the chat list page frame: switching between the five tabs (showTab and the tab clicks), the filter chips (All, Unread, Favorites, Groups), the menu button, and the styles of the header, search bar, chips, new-chat button and bottom bar.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zHomeBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== home styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zHomeCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZHOME_CSS = [
String.raw`.menubox{position:absolute;right:0;top:100%;z-index:20;background:var(--card);border:1px solid var(--border);border-radius:12px;padding:6px;display:flex;flex-direction:column;min-width:150px;box-shadow:0 8px 24px rgba(0,0,0,.3)}
    .menubox button{border:none;text-align:left;border-radius:8px;padding:10px 12px}
    .searchbox input{margin:0 0 12px;border-radius:999px;padding:14px 20px;background:var(--card);font-size:16px}
    .tabs4{display:flex;gap:6px;margin-bottom:10px;overflow-x:auto!important;flex-wrap:nowrap;min-width:0;max-width:100%;touch-action:pan-x pan-y;-webkit-overflow-scrolling:touch;scrollbar-width:none}.tabs4::-webkit-scrollbar{display:none}.tabs4 button{flex:none!important}
    .tabs4 button{flex:1;white-space:nowrap;padding:9px 10px;font-size:14px}`,
String.raw`.fabr{position:fixed;right:18px;bottom:calc(20px + env(safe-area-inset-bottom,0px));width:60px;height:60px;padding:0;border-radius:50%;border:none;background:var(--acc,#21c063);color:#06140c;font-size:34px;line-height:1;box-shadow:0 6px 18px rgba(0,0,0,.4);z-index:7}`,
String.raw`#bottomNav{position:fixed;left:0;right:0;bottom:0;z-index:6;display:flex;background:var(--card);border-top:1px solid var(--border);padding-bottom:env(safe-area-inset-bottom,0px)}
    #bottomNav button{flex:1;border:none;border-radius:0;padding:12px 4px;font-size:13px;background:transparent}
    #bottomNav button.active{color:var(--acc,#21c063);font-weight:700}`,
String.raw`.fabr{bottom:calc(84px + env(safe-area-inset-bottom,0px))}`,
String.raw`.hr{display:flex;align-items:center;gap:2px}`,
String.raw`.searchbox input{background:#1f2c34;border:none;padding:16px 22px}
    .tabs4{gap:10px;padding-bottom:2px}
    .tabs4 button{flex:none;border:1px solid var(--border);background:transparent;border-radius:999px;padding:9px 18px;font-size:16px;color:var(--muted)}
    .tabs4 button.active{background:#103629;border-color:#103629;color:#25d366}
    .tabs4 .plusb{width:44px!important;height:44px;border-radius:50%!important;padding:0!important;font-size:24px}`,
String.raw`.fabr{width:64px;height:64px;border-radius:20px;display:flex;align-items:center;justify-content:center;background:#25d366}
    #bottomNav button{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:13px;font-weight:600;padding:10px 4px 8px;color:var(--text)}
    .ni{position:relative;width:64px;height:32px;border-radius:16px;display:flex;align-items:center;justify-content:center}
    #bottomNav button.active .ni{background:#103629;color:#25d366}
    #bottomNav button.active{color:var(--text)}`,
String.raw`.fabr.ext{width:auto;padding:0 24px!important}
    .fabr.ext .fl{display:inline}
      .tabs4{gap:6px;overflow-x:auto;scrollbar-width:none}
    .tabs4::-webkit-scrollbar{display:none}
    .tabs4 button{padding:7px 11px;font-size:13px}
    .tabs4 .plusb{width:36px!important;height:36px;font-size:20px}`,
String.raw`.tabs4 button.fold{border-color:var(--fc,var(--border))}
    .tabs4 button.fold.active{background:var(--fc,#103629);color:#fff;border-color:var(--fc,#103629)}`,
String.raw`#appView::before{content:'';position:fixed;top:0;left:0;right:0;height:280px;background:radial-gradient(ellipse at 85% -15%,rgba(37,211,102,.30),transparent 62%);pointer-events:none;z-index:0}
#appView header{margin:4px 0 14px;align-items:center}
.brand{display:flex;align-items:center;gap:8px;min-width:0}.brand svg{width:42px;height:42px;flex:none}.brand h1{font-size:28px!important;line-height:1.05;margin:0}.brand small{display:block;color:var(--muted);font-size:12px;margin-top:2px;white-space:nowrap}#appView header{flex-wrap:nowrap;gap:6px}#appView .hr{flex:none}
.premium{display:flex;align-items:center;gap:6px;border:1.5px solid #8a6a1f;background:rgba(138,106,31,.18);color:#fff;border-radius:999px;padding:8px 11px;font-size:14px;font-weight:600}.premium svg{width:18px;height:18px}.premium svg{color:#f5b32a}`,
String.raw`#appView .hr{gap:0}
#searchBox{position:relative;margin-bottom:14px}
#searchBox input{border:1.5px solid var(--border)!important;border-radius:26px!important;background:var(--card)!important;padding:18px 56px 18px 56px!important;margin:0!important}
#searchBox .si{position:absolute;left:20px;top:50%;transform:translateY(-50%);color:var(--text);pointer-events:none}`,
String.raw`#filterNav{gap:10px!important;margin-bottom:14px}
#filterNav button{display:flex;align-items:center;gap:8px;border-radius:999px!important;border:1.5px solid var(--border)!important;background:var(--card)!important;color:var(--text)!important;padding:13px 18px!important;font-size:16px!important;font-weight:600}
#filterNav button svg{color:#25d366;flex:none}
#filterNav button.active{background:rgba(37,211,102,.14)!important;border-color:#25d366!important;box-shadow:0 0 14px rgba(37,211,102,.35)}
#filterNav .plusb{display:none!important}`,
String.raw`#filterNav button:not(.active) .cnt2{background:var(--border);color:var(--text)}`,
String.raw`.fabr{border-radius:50%!important;width:68px!important;height:68px!important;right:16px!important;bottom:calc(112px + env(safe-area-inset-bottom,0px))!important;background:#1fa95b!important;box-shadow:0 0 22px rgba(37,211,102,.55);border:2px solid #3dff8c!important}`,
String.raw`#bottomNav{left:12px!important;right:12px!important;bottom:calc(12px + env(safe-area-inset-bottom,0px))!important;border:1.5px solid #1e7d46!important;border-radius:32px;background:rgba(6,18,12,.92)!important;box-shadow:0 0 22px rgba(37,211,102,.25);padding:6px 6px;align-items:center}
#bottomNav button{padding:4px 0 2px!important;font-size:15px!important;color:var(--muted)!important}
#bottomNav button.active{color:var(--text)!important}
#bottomNav .ni{width:76px;height:44px;border-radius:22px;flex-direction:column}
#bottomNav button.active .ni{background:rgba(37,211,102,.20)!important;color:#25d366!important;box-shadow:0 0 14px rgba(37,211,102,.35) inset}
#bottomNav .aib{flex:none;width:84px}.aic{display:flex;width:68px;height:68px;border-radius:50%;border:2.5px solid #25d366;color:#25d366;font-weight:800;font-size:26px;align-items:center;justify-content:center;margin-top:-30px;background:#06120c;box-shadow:0 0 22px rgba(37,211,102,.6)}`,
String.raw`#appView::before{display:none}
.premium{border-color:#5b4a1e;background:transparent}
#filterNav button{box-shadow:none!important}
#filterNav button.active{background:rgba(37,211,102,.14)!important;border-color:rgba(37,211,102,.5)!important}`,
String.raw`.fabr{box-shadow:0 4px 14px rgba(0,0,0,.45)!important;border:none!important;background:#1fa95b!important}
#bottomNav{box-shadow:none!important;border:1px solid var(--border)!important;background:var(--card)!important}
#bottomNav button.active .ni{box-shadow:none!important;background:rgba(37,211,102,.18)!important}
.aic{box-shadow:none!important;border-width:2px;background:var(--card)}`,
String.raw`#bottomNav{display:flex!important;align-items:center;justify-content:space-between;left:8px!important;right:8px!important;padding:0 4px!important;overflow:visible}
#bottomNav button{flex:1 1 0;min-width:0;font-size:12px!important}
#bottomNav .ni{width:54px!important;height:36px!important;margin:0 auto}
#bottomNav .ni svg{width:22px;height:22px}
#bottomNav .aib{flex:0 0 68px!important;width:68px!important}
.aic{width:58px!important;height:58px!important;font-size:22px!important}`,
String.raw`#filterNav .cnt2{display:inline-flex;align-items:center;justify-content:center;line-height:1!important}
.fabr{width:58px!important;height:58px!important;bottom:calc(96px + env(safe-area-inset-bottom,0px))!important}`,
String.raw`#appView::before{display:block!important;content:'';position:fixed;top:0;left:0;right:0;height:260px;background:radial-gradient(ellipse at 90% -10%,rgba(37,211,102,.13),transparent 62%);pointer-events:none}`,
String.raw`.tabs4#filterNav{overflow:visible;gap:6px!important}
#filterNav button{padding:7px 5px!important;font-size:13px!important;gap:4px!important}#filterNav{gap:4px!important;margin-bottom:8px!important}
#filterNav button svg{width:16px;height:16px}
#filterNav .cnt2{min-width:20px;height:20px;line-height:20px;font-size:11px;border-radius:10px;padding:0 4px}
.brand{flex:1 1 auto;min-width:0}.brand h1{font-size:25px!important}.brand small{font-size:11px!important;overflow:hidden;text-overflow:ellipsis}
.premium{padding:7px 9px!important;font-size:13px!important;flex:none}`,
String.raw`.brand small{display:none!important}`,
String.raw`#filterNav{overflow-x:auto;overflow-y:hidden;flex-wrap:nowrap!important;max-width:100%;scrollbar-width:none;-webkit-overflow-scrolling:touch}
#filterNav::-webkit-scrollbar{display:none}
#filterNav button{flex:none!important;white-space:nowrap}`,
String.raw`html.islight .searchbox input{background:#f0f2f5;color:#111b21}
html.islight .tabs4 button.active:not(.fold){background:#d9fdd3;border-color:#d9fdd3;color:#0b5f33}
html.islight #bottomNav button.active .ni{background:#d9fdd3!important;color:#0b5f33!important}`,
String.raw`#filterNav{gap:6px!important;margin-bottom:8px!important}
#filterNav button{padding:4px 11px!important;font-size:12px!important;font-weight:600!important;gap:4px!important;line-height:1.2!important;min-height:0!important;height:auto!important;border-width:1px!important}
#filterNav .cnt2{min-width:16px!important;height:16px!important;line-height:16px!important;font-size:10px!important;padding:0 4px!important;border-radius:8px!important}
/* slimmer chat search bar */
#searchBox{margin-bottom:8px!important}
#searchBox input{padding:9px 16px 9px 42px!important;font-size:15px!important;border-radius:20px!important;height:40px!important;border-width:1px!important}
#searchBox .si{left:14px!important;width:19px!important;height:19px!important}`
];
function zHomeCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-home', n); s.textContent = ZHOME_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== home code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 4 (was lines 2393-2406 of the main script) ---------- */
    function showTab(t) {
      curTab = t; saveScreen();
      ['chats', 'contacts', 'settings', 'profile', 'chart', 'status', 'notifications', 'calls'].forEach(function (n) {
        var N = n.charAt(0).toUpperCase() + n.slice(1), P = $('pane' + N), B = $('tab' + N);
        if (P) P.classList.toggle('hidden', n !== t);
        if (B) B.classList.toggle('active', n === t);
      });
      $('searchBox').classList.toggle('hidden', t !== 'chats' && t !== 'contacts');
      $('filterNav').classList.toggle('hidden', t !== 'chats');
      if (t === 'settings') $('lang2').value = lang;
      if (t === 'chart') loadChart(); else if (t === 'chats' || t === 'contacts') loadChats();
      else if (t === 'calls') renderCalls();
      else if (t === 'profile') loadMyProfile();
    }

    /* ---------- part 2 of 4 (was lines 2662-2671 of the main script) ---------- */
    var filt, FILTERS;
    function zHomeBind2() {
      filt = 'all';
      FILTERS = [['fAll', 'all'], ['fUnread', 'unread'], ['fFav', 'fav'], ['fGroups', 'groups']];
      FILTERS.forEach(function (f) {
      $(f[0]).addEventListener('click', function () {
        filt = f[1];
        FILTERS.forEach(function (g) { $(g[0]).classList.toggle('active', g[1] === filt); });
        renderChats();
      });
    });
      $('menuBtn').addEventListener('click', function (e) { e.stopPropagation(); $('menuBox').classList.toggle('hidden'); });
      document.addEventListener('click', function () { $('menuBox').classList.add('hidden'); });
    }

    /* ---------- part 3 of 4 (was lines 3780-3780 of the main script) ---------- */
    function zHomeBind3() {
      ['Chats', 'Status', 'Notifications', 'Calls'].forEach(function (n) { var tb = $('tab' + n); if (tb) tb.addEventListener('click', function () { showTab(n.toLowerCase()); }); });
    }

    /* ---------- part 4 of 4 (was lines 4162-4162 of the main script) ---------- */
    var _st2;
    function zHomeBind4() {
      _st2 = showTab;
      showTab = function (t) { _st2(t); $('storyStrip').classList.toggle('hidden', t !== 'chats'); };
    }
