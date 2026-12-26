/* install.js - Install app: the Download / Install app button, the install prompt and service worker registration.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zInstallBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules belong to this part. */

/* ===== install code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 3089-3111 of the main script) ---------- */
    var APK_URL, installEvt, standalone;
    function zInstallBind1() {
        /* Download / install app */
      APK_URL = '';
        /* put the link to your .apk here when you have one */
      installEvt = null;
      standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
      if (standalone) $('btnInstall').classList.add('hidden');
      window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; });
      window.addEventListener('appinstalled', function () { $('btnInstall').classList.add('hidden'); });
      $('btnInstall').addEventListener('click', function () {
      if (APK_URL) { window.location.href = APK_URL; return; }
      if (installEvt) {
        installEvt.prompt();
        installEvt.userChoice.then(function () { installEvt = null; });
        return;
      }
      var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
      var h = $('installHelp');
      h.textContent = ios
        ? 'On iPhone: tap the Share button, then "Add to Home Screen".'
        : 'Tap the Chrome menu (\u22EE) at the top right, then "Install app". If you only see "Add to Home screen", use that. If Zanply is already installed, open it from your home screen.';
      h.classList.remove('hidden');
    });
      if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
    }
    }
