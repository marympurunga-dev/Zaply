/* wallet.js - Zanply Wallet: the Wallet tab in the bottom bar (it used to be the Starred tab) and the Zanply Wallet page, which says "coming soon" for now. This is the only change made in this patch that is not a plain move: the tab is now Wallet instead of Starred messages. Starred messages is still reachable from the contact info page.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zWalletBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules belong to this part. */

/* ===== wallet code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 4230-4230 of the main script) ---------- */
    function zWalletBind1() {
        /* bottom bar: Status tab becomes Starred messages */
      (function () { var t = $('tabStatus'); if (!t) return; var n = t.cloneNode(false); n.id = 'tabStatus'; n.innerHTML = '<span class="ni"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg></span><span class="nl">Wallet</span>'; t.parentNode.replaceChild(n, t); n.addEventListener('click', function () { zOpenPage('Zanply Wallet', function (b) { zempty(b, 'Zanply Wallet is coming soon.'); }); }); })();
    }
