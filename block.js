/* block.js - Block and report: blocking and unblocking a contact, the block sheet and the blocked bar.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zBlockBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules belong to this part. */

/* ===== block code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 1680-1707 of the main script) ---------- */
    function setBlockedUI() {
      $('threadView').classList.toggle('isblocked', curBlocked);
      $('blockBar').classList.toggle('hidden', !curBlocked);
      var fn = openUser ? (openUser.name || openUser.phone || '').split(' ')[0] : '';
      $('blockBarT').textContent = 'You blocked ' + fn + '.';
      if (openUser && !openUser.group) $('sBlockT').textContent = (curBlocked ? 'Unblock ' : 'Block ') + fn;
    }
    function doBlock() {
      if (!openUser) return Promise.reject();
      return chatCall('block', { phone: openUser.phone }).then(function () { curBlocked = true; setBlockedUI(); });
    }
    function doUnblock() {
      if (!openUser) return;
      chatCall('unblock', { phone: openUser.phone }).then(function () { curBlocked = false; setBlockedUI(); toast('Unblocked'); }).catch(function (e) { toast(e.message || 'Could not unblock'); });
    }
    function closeSheet() { $('blockSheet').classList.add('hidden'); }
    function openBlockSheet() {
      $('bshTitle').textContent = 'Block ' + (openUser.name || openUser.phone) + '?';
      pushOv(closeSheet); $('blockSheet').classList.remove('hidden');
    }
    function zBlockBind1() {
      $('blockSheet').addEventListener('click', function (e) { if (e.target === this) closeOv(); });
      $('bshBlock').addEventListener('click', function () {
      doBlock().then(function () { closeOv(); toast('Blocked'); }).catch(function (e) { toast((e && e.message) || 'Could not block'); });
    });
      $('bshReport').addEventListener('click', function () {
      doBlock().then(function () { closeOv(); setTimeout(function () { $('rpText').value = ''; openPage('reportView'); }, 80); }).catch(function (e) { toast((e && e.message) || 'Could not block'); });
    });
      $('blockBarBtn').addEventListener('click', doUnblock);
    }

/* ---------- Screen markup ----------
   The HTML of this feature's screens. index.html calls zBlockHtml(n) at the exact place each screen sits in the page,
   and the markup is written there while the page is being parsed, so the page is built exactly as before. */
var ZBLOCK_HTML = [
/* blockSheet */ String.raw`<div id="blockSheet" class="bsh hidden"><div class="bsh-box">
      <h3 id="bshTitle">Block</h3>
      <div class="bsh-i"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h9.3A6.9 6.9 0 0 1 13 18c0-1.3.36-2.5.98-3.55C13.2 14.15 12.6 14 12 14z"/><path d="M18 14a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm-2.5 4a2.5 2.5 0 0 1 4-2l-3.5 3.5a2.5 2.5 0 0 1-.5-1.5zm2.5 2.5c-.55 0-1.05-.18-1.5-.5l3.5-3.5c.32.45.5.95.5 1.5a2.5 2.5 0 0 1-2.5 2.5z"/></svg><div><b>Prevents unwanted contact</b><span>They won't be able to call or message you outside groups.</span></div></div>
      <div class="bsh-i"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-8 10c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9A7.9 7.9 0 0 1 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1A7.9 7.9 0 0 1 20 12c0 4.42-3.58 8-8 8z"/></svg><div><b>They won't be notified</b><span>We won't tell them if you block or report them. You can unblock them anytime from Settings.</span></div></div>
      <button class="bsh-b blue" id="bshBlock">Block</button><button class="bsh-b" id="bshReport">Block and report</button>
    </div></div>`
];
function zBlockHtml(n) { document.write(ZBLOCK_HTML[n]); }
