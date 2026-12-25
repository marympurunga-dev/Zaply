/* explore.js - Explore: the Explore tab.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zExploreBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules belong to this part. */

/* ===== explore code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 4166-4166 of the main script) ---------- */
    function zExploreBind1() {
      $('tabExplore').addEventListener('click', function () { zOpenPage('Explore', function (b) { zempty(b, 'Explore is coming soon.'); }); });
    }
