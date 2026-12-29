/* attachpanel.js - Shows the app's own attach sheet as a keyboard-style panel under the composer.
   The buttons and their actions are the existing ones; only the layout changes. */
(function () {
  var style = document.createElement('style');
  style.textContent =
    'html body .v3sheet.zkb{background:transparent!important;backdrop-filter:none!important;align-items:flex-end!important}' +
    'html body .v3sheet.zkb>.attsheet{width:100%!important;max-width:100%!important;margin:0!important;border-radius:22px 22px 0 0!important;background:#111b21!important;padding:8px 8px calc(14px + env(safe-area-inset-bottom,0px))!important;max-height:45dvh!important}' +
    'html body .zkb .att-title{display:none}' +
    'html body .zkb .atic{width:100%;max-width:74px;height:42px;border-radius:22px;border:1px solid rgba(255,255,255,.18);box-shadow:none}' +
    'html body .zkb .atl{font-size:13px;opacity:.7}' +
    'html.islight body .v3sheet.zkb>.attsheet{background:#fff!important}' +
    'html.islight body .zkb .atic{border-color:rgba(0,0,0,.14)}';
  document.head.appendChild(style);

  var lifted = null, oldPad = '', oldBox = '';

  /* the full-height chat screen that holds the composer */
  function chatScreen() {
    var el = document.getElementById('btnPlus');
    while (el && el.parentElement && el.parentElement !== document.body && el.offsetHeight < window.innerHeight * 0.8) el = el.parentElement;
    return el;
  }

  function restore() {
    if (!lifted) return;
    lifted.style.paddingBottom = oldPad;
    lifted.style.boxSizing = oldBox;
    lifted = null;
  }

  function update() {
    var sheet = document.querySelector('.v3sheet > .attsheet');
    if (!sheet) { restore(); return; }
    if (lifted) return;
    sheet.parentElement.classList.add('zkb');
    /* recolour icons: the existing colour moves from the background to the icon */
    Array.prototype.forEach.call(sheet.querySelectorAll('.atic'), function (i) {
      i.style.color = i.style.backgroundColor;
      i.style.background = 'transparent';
    });
    if (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) document.activeElement.blur();
    var screen = chatScreen();
    if (!screen) return;
    lifted = screen;
    oldPad = screen.style.paddingBottom;
    oldBox = screen.style.boxSizing;
    screen.style.boxSizing = 'border-box';
    screen.style.paddingBottom = sheet.offsetHeight + 'px';
  }

  new MutationObserver(update).observe(document.body, { childList: true, subtree: true });
})();
