/* notificationbell.js - App notifications (the bell): the bell button, the app notifications list and the new-notification dot (not the Settings notification options, those are in notifications.js).
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zNotificationbellBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* "is this a channel?" - defined here so it exists from the start; channel.js defines the same function again when it loads */
function isCh(c) { return !!(c && window.isChan && window.isChan(c)); }

/* ===== notificationbell styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zNotificationbellCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZNOTIFICATIONBELL_CSS = [
String.raw`.v3notif{display:flex;gap:14px;padding:14px 16px;border-bottom:1px solid var(--border);align-items:flex-start}
.v3notif .ic{width:42px;height:42px;border-radius:50%;background:rgba(37,211,102,.18);color:#25d366;display:flex;align-items:center;justify-content:center;flex:none;font-size:20px}
.v3notif small{display:block;color:var(--muted);margin-top:2px}
#btnBell.hasnew{position:relative}#btnBell.hasnew::after{content:'';position:absolute;top:10px;right:11px;width:10px;height:10px;border-radius:50%;background:#ef4444}
/* page is at least screen height, so the three-dots menu is not cut off on short pages */
body{box-sizing:border-box;min-height:100vh;min-height:100dvh}
/* dark mode: pure black background, no green glow at the top */
@media (prefers-color-scheme: dark){html:root:not([data-theme="light"]){--bg:#000!important}html:root:not([data-theme="light"]) body #appView::before{display:none!important}}
html:root[data-theme="dark"]{--bg:#000!important}
html:root[data-theme="dark"] body #appView::before{display:none!important}
/* home list (chats, groups, channels): flat rows instead of cards */
html body #appView #paneChats .row{background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important;padding:10px 4px!important}
html body #appView #paneChats .row:active{background:rgba(127,127,127,.12)!important}
html body #appView #paneChats :has(> .row){gap:0!important}`
];
function zNotificationbellCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-notificationbell', n); s.textContent = ZNOTIFICATIONBELL_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== notificationbell code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 4163-4163 of the main script) ---------- */
    function zNotificationbellBind1() {
      $('btnBell').addEventListener('click', function () { showTab('notifications'); });
    }

    /* ---------- part 2 (was lines 5341-5360 inside the big block at the end of the main script) ----------
       That block has its own local esc() helper which this code uses, so index.html hands it in. ---------- */
    function zNotificationbellInner(esc) {
/* ---------- notifications (bell) ---------- */
  function notifs() { var a = lsGet('zaply_appnotifs', []); return Array.isArray(a) ? a : []; }
  window.addAppNotif = function (icon, title, text, key) {
    var a = notifs(); if (key && a.some(function (n) { return n.key === key; })) return;
    a.unshift({ icon: icon, title: title, text: text, at: Date.now(), key: key || '' }); lsSet('zaply_appnotifs', a.slice(0, 100)); bellDot();
  };
  function bellDot() { var n = notifs().length, seen = lsGet('zaply_notif_seen', 0); $('btnBell').classList.toggle('hasnew', n > seen); }
  function renderNotifs() {
    var box = $('paneNotifications'); box.innerHTML = ''; var a = notifs();
    if (!a.length) { box.appendChild(mk('div', 'empty', 'No notifications yet. Verification badges and account updates will show here.')); }
    a.forEach(function (n) { var r = mk('div', 'v3notif'); r.innerHTML = '<div class="ic">' + esc(n.icon || '\uD83D\uDD14') + '</div><div><b>' + esc(n.title) + '</b><small>' + esc(n.text) + '</small><small>' + esc(new Date(n.at).toLocaleString()) + '</small></div>'; box.appendChild(r); });
    lsSet('zaply_notif_seen', a.length); bellDot();
  }
  var _st3 = showTab; showTab = function (t) { _st3(t); if (t === 'notifications') renderNotifs(); };
  var _cm = cacheMyProf;
  cacheMyProf = function (Pf) {
    try { if (Pf && Pf.verified) addAppNotif('\u2705', 'Verification badge', 'Your account now has the verified badge.', 'verified'); if (Pf && Pf.acct === 'business') addAppNotif('\uD83C\uDFEA', 'Business account', 'Your Zanply Business account is active.', 'biz'); } catch (e) {}
    return _cm.apply(this, arguments);
  };
  bellDot();
    }
