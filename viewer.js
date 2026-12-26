/* viewer.js - Photo and video viewer: the full-screen viewer for photos and videos, its close button and its styles.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zViewerBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== viewer styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zViewerCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZVIEWER_CSS = [
String.raw`#viewer{position:fixed;inset:0;background:#000;z-index:70;display:flex;align-items:center;justify-content:center}
    #viewer.hidden{display:none}
    #viewer img{max-width:100%;max-height:100%;object-fit:contain}
    .vw-top{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 10px;background:linear-gradient(rgba(0,0,0,.6),transparent)}
    .vw-top button,.vw-top a{background:transparent;border:none;color:#fff;padding:8px;display:flex}`
];
function zViewerCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-viewer', n); s.textContent = ZVIEWER_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== viewer code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 1804-1809 of the main script) ---------- */
    /* showing them */
    function openViewer(url, name) {
      $('vwImg').src = url; $('vwDl').href = url; $('vwDl').setAttribute('download', name || 'photo.jpg');
      pushOv(closeViewer); $('viewer').classList.remove('hidden');
    }
    function closeViewer() { $('viewer').classList.add('hidden'); $('vwImg').removeAttribute('src'); }
    function zViewerBind1() {
      $('vwClose').addEventListener('click', closeOv);
    }

/* ---------- Screen markup ----------
   The HTML of this feature's screens. index.html calls zViewerHtml(n) at the exact place each screen sits in the page,
   and the markup is written there while the page is being parsed, so the page is built exactly as before. */
var ZVIEWER_HTML = [
/* viewer */ String.raw`<div id="viewer" class="hidden"><div class="vw-top"><button id="vwClose" aria-label="Close"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg></button><a id="vwDl" aria-label="Save"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg></a></div><img id="vwImg" alt=""></div>`
];
function zViewerHtml(n) { document.write(ZVIEWER_HTML[n]); }
