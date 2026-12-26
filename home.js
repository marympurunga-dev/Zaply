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

    /* ---------- part 1 of 5 (was lines 2393-2406 of the main script) ---------- */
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

    /* ---------- part 2 of 5 (was lines 2662-2671 of the main script) ---------- */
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

    /* ---------- part 3 of 5 (was lines 3780-3780 of the main script) ---------- */
    function zHomeBind3() {
      ['Chats', 'Status', 'Notifications', 'Calls'].forEach(function (n) { var tb = $('tab' + n); if (tb) tb.addEventListener('click', function () { showTab(n.toLowerCase()); }); });
    }

    /* ---------- part 4 of 5 (was lines 4162-4162 of the main script) ---------- */
    var _st2;
    function zHomeBind4() {
      _st2 = showTab;
      showTab = function (t) { _st2(t); $('storyStrip').classList.toggle('hidden', t !== 'chats'); };
    }

    /* ---------- part 5 of 5 (was lines 4164-4164 of the main script) ---------- */
    function zHomeBind5() {
      /* Fix: the Premium button used to switch to the (empty) Settings tab first and open Premium 60 ms later, so the old Settings tab with its language list showed for a moment and Back landed on it. It now opens Premium straight from the chat list. */
    $('btnPremium').addEventListener('click', function () { openPremium(); });
    }

/* ---------- Screen markup ----------
   The HTML of this feature's screens. index.html calls zHomeHtml(n) at the exact place each screen sits in the page,
   and the markup is written there while the page is being parsed, so the page is built exactly as before. */
var ZHOME_HTML = [
/* appView */ String.raw`<div id="appView" class="hidden">
      <header>
        <div class="brand"><svg viewBox="0 0 64 64" width="52" height="52"><defs><linearGradient id="zg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#45ff93"/><stop offset="1" stop-color="#0a9a4a"/></linearGradient></defs><path d="M6 8h50v11L24 43h32v13H6V45l32-24H6z" fill="url(#zg)"/></svg><div><h1>Zanply</h1><small>Chat • Connect • Belong</small></div></div>
        <div class="hr"><button id="btnPremium" class="premium"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5L3 7zm2 13h14v2H5z"/></svg>Premium</button><button id="btnBell" class="bellb" aria-label="Notifications"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg></button><button id="btnCam" aria-label="Camera"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" ><rect x="3" y="6.5" width="18" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 6.5 9.5 4h5L16 6.5" fill="none" stroke="currentColor" stroke-width="2"/></svg></button><div class="menuwrap"><button id="menuBtn" aria-label="Menu">⋮</button>
          <div id="menuBox" class="menubox hidden"><button id="menuNewGroup">New group</button><button id="menuNewChannel">New channel</button><button id="menuLinked">Devices</button><button id="menuReadAll">Read all</button><button id="menuTheme">Theme</button><button id="menuDiag">Check notifications</button><button id="menuSettings">Settings</button><button id="menuSwitch" class="hidden">Switch account &#8963;</button><button id="btnLogout" class="hidden">Log out</button></div></div></div>
      </header>
      <div class="searchbox" id="searchBox"><svg class="si" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="chatSearch" type="search" placeholder="Search chats, people or messages…" autocomplete="off"></div>
      <div id="storyStrip"></div>
      <nav class="tabs4" id="filterNav"><button id="fAll" class="active">All</button><button id="fUnread">Unread</button><button id="fGroups">Groups</button><button id="fChan">Channels</button><button id="fFav">Favorites</button><button id="btnPlusList" class="plusb" aria-label="Create">+</button></nav>

      <div id="paneChats">
        <button class="fab hidden" id="btnNotif" style="background:transparent;color:var(--text);border-color:var(--border)">🔔 Turn on notifications</button>
        <button class="link hidden" id="btnTest" style="width:100%;margin-bottom:8px">Send a test notification to this phone (build 19)</button>
        <div id="diagBox" class="hidden" style="margin:8px;padding:12px;border:1px solid var(--border);border-radius:12px;font-size:13px;line-height:1.5">
          <div id="diagOut" style="white-space:pre-wrap;word-break:break-word"></div>
          <div id="diagLive" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border)">
            <div style="font-weight:700;margin-bottom:6px">App log (live) <span id="diagLiveN" style="font-weight:400;color:var(--muted)"></span></div>
            <div id="diagLiveOut" style="white-space:pre-wrap;word-break:break-word;font-family:monospace;font-size:12px;max-height:260px;overflow:auto"></div>
            <div style="display:flex;gap:8px;margin-top:8px"><button class="link" id="diagLiveCopy" style="flex:1">Copy log</button><button class="link" id="diagLiveClear" style="flex:1">Clear log</button></div>
            <button class="link" id="diagRestore" style="width:100%;margin-top:8px">Restore chats deleted from this phone</button>
          </div>
          <button class="link" id="diagTest" style="width:100%;margin-top:10px">Send a real test (then close Zanply)</button>
          <button class="link" id="diagClose" style="width:100%;margin-top:6px">Close</button>
        </div>
        <button id="btnNew" class="fabr" aria-label="New chat"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-3 9h-4v4h-2v-4H7V9h4V5h2v4h4v2z"/></svg><span class="fl">Send message</span></button>
        <div class="newbox hidden" id="newBox">
          <input id="newPhone" type="tel" inputmode="tel" placeholder="Friend's number, e.g. +254712345678">
          <button class="primary" id="btnStart">Start</button>
        </div>
        <div class="nmsg" id="newMsg"></div>
        <div id="chatList"></div>
      </div>

      <nav id="bottomNav">
        <button id="tabChats" class="active"><span class="ni"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg><span class="bd hidden" id="navBadge"></span></span><span class="nl">Chats</span></button>
        <button id="tabStatus"><span class="ni"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3"/></svg></span><span class="nl">Status</span></button>
        <button id="tabAi" class="aib" aria-label="Zanply AI"><span class="aic">AI</span></button>
        <button id="tabCalls"><span class="ni"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg></span><span class="nl">Calls</span></button>
        <button id="tabExplore"><span class="ni"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z" fill="currentColor"/></svg></span><span class="nl">Explore</span></button>
      </nav>
      <div id="paneStatus" class="hidden"><div class="empty zload">Loading…</div></div>
      <div id="paneNotifications" class="hidden"><div class="empty">No notifications yet.</div></div>
      <div id="paneCalls" class="hidden">
        <nav class="tabs4" id="callFilter"><button id="cfAll" class="active">All</button><button id="cfMissed">Missed</button></nav>
        <div id="callList"></div>
      </div>
      <div id="paneContacts" class="hidden"><div id="contactList"></div></div>
      <div id="paneSettings" class="hidden"><div class="card"><div class="sub" style="margin-top:0">Language</div><select id="lang2"></select></div></div>
      <div id="paneProfile" class="hidden"><div class="card pf"><div class="av big" id="pfAv"></div><b id="pfName" style="font-size:20px"></b><span id="pfPhone" class="sub" style="margin:0"></span><div class="sub" id="hello" style="margin:0"></div></div>
        <div class="card pfedit"><h4>About you</h4>
          <div class="pfin"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10h5v-2h-5c-4.34 0-8-3.66-8-8s3.66-8 8-8 8 3.66 8 8v1.43c0 .79-.71 1.57-1.5 1.57S17 14.22 17 13.43V12c0-2.76-2.24-5-5-5s-5 2.24-5 5 2.24 5 5 5c1.38 0 2.64-.56 3.54-1.47.65.89 1.77 1.47 2.96 1.47 1.97 0 3.5-1.6 3.5-3.57V12c0-5.52-4.48-10-10-10zm0 13c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/></svg><input id="pfUser" type="text" maxlength="30" placeholder="Username" autocomplete="off" autocapitalize="off"></div>
          <div class="pfin"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg><input id="pfMail" type="email" maxlength="120" placeholder="Email" autocomplete="off" autocapitalize="off"></div>
          <div class="pfin"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg><input id="pfAddr" type="text" maxlength="120" placeholder="Address" autocomplete="off"></div>
          <div class="pfin"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg><textarea id="pfBio" rows="3" maxlength="200" placeholder="Bio (up to 200 letters)"></textarea></div>
          <div class="pfcount" id="pfCount">0 / 200</div>
          <div class="pfin"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 6c1.11 0 2-.9 2-2 0-.38-.1-.73-.29-1.03L12 0l-1.71 2.97c-.19.3-.29.65-.29 1.03 0 1.1.9 2 2 2zm4.6 9.99-1.07-1.07-1.08 1.07c-1.3 1.3-3.58 1.31-4.89 0l-1.07-1.07-1.09 1.07C6.75 16.64 5.88 17 4.96 17c-.73 0-1.4-.23-1.96-.61V21c0 .55.45 1 1 1h16c.55 0 1-.45 1-1v-4.61c-.56.38-1.23.61-1.96.61-.92 0-1.79-.36-2.44-1.01zM18 9h-5V7h-2v2H6c-1.66 0-3 1.34-3 3v1.54c0 1.08.88 1.96 1.96 1.96.52 0 1.02-.2 1.38-.57l2.14-2.13 2.13 2.13c.74.74 2.03.74 2.77 0l2.14-2.13 2.13 2.13c.37.37.86.57 1.38.57 1.08 0 1.96-.88 1.96-1.96V12C21 10.34 19.66 9 18 9z"/></svg><input id="pfBday" type="date" aria-label="Birthday"></div>
          <div class="pfin"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.5 9.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm4-4.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm4 4.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 11c-2.5 0-5.5 3.2-5.5 5.7 0 1.4 1 2.3 2.4 2.3 1 0 2-.5 3.1-.5s2.1.5 3.1.5c1.4 0 2.4-.9 2.4-2.3C17.5 14.2 14.5 11 12 11z"/></svg><input id="pfPet" type="text" maxlength="40" placeholder="Pet (name or kind)" autocomplete="off"></div>
          <div class="msg" id="pfMsg"></div>
          <button class="primary" id="pfSave">Save profile</button>
        </div></div>

      <div id="paneChart" class="hidden">
      <div class="card">
        <div class="toolbar">
          <button data-type="bar" class="active">Bar</button>
          <button data-type="line">Line</button>
          <button data-type="pie">Pie</button>
          <button class="refresh" id="refresh">Refresh</button>
        </div>

        <div id="status" class="status">Loading...</div>
        <div class="chart-wrap hidden" id="wrap"><canvas id="chart"></canvas></div>

        <div class="stats hidden" id="stats">
          <div class="stat"><b id="sTotal">0</b><span>Total</span></div>
          <div class="stat"><b id="sMax">0</b><span>Highest</span></div>
          <div class="stat"><b id="sAvg">0</b><span>Average</span></div>
        </div>
      </div>
      <footer id="updated"></footer>
      </div>
    </div>`
];
function zHomeHtml(n) { document.write(ZHOME_HTML[n]); }
