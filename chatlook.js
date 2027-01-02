/* chatlook.js - navy background, navy bubbles and purple mic from the approved picture.
   Dark mode, one-to-one chats only. Light mode, Premium themes, groups, channels and the header are left as they are. */
(function () {
  var ON = 'html:not(.islight):not([data-premtheme]) body #threadView.zone:not(.chanview) ';
  var DOODLE = 'url("data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" fill="none" stroke="#8f97c9" stroke-opacity=".09" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M14 22h30a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H28l-10 9v-9h-4a6 6 0 0 1-6-6V28a6 6 0 0 1 6-6z"/>' +
    '<path d="M96 24h10l5-7h16l5 7h10v28H96z"/><circle cx="119" cy="37" r="8"/>' +
    '<path d="M34 108c-8-10-22 2-10 12l10 9 10-9c12-10-2-22-10-12z"/>' +
    '<path d="M108 92l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"/>' +
    '<circle cx="158" cy="132" r="12"/><path d="M153 129h.5M163 129h.5M152 136q6 5 12 0"/>' +
    '<path d="M66 148l34-12-12 34-7-15zM70 70l14 14M84 70L70 84M150 74v18l-6 2M44 162h18"/></svg>') + '")';

  var css = [
    ['', 'background:#0c0e1a ' + DOODLE + '!important'],
    ['#msgs', 'background:transparent!important'],
    ['#comp.comp', 'background:transparent!important;border-top:0!important'],
    ['#comp .inbox', 'background:#1c1f30!important;border-color:#2c3045!important'],
    ['#comp #btnMic', 'background:#6236f5!important;color:#fff!important'],
    ['#comp #btnSendMsg', 'background:#6236f5!important;color:#fff!important'],
    ['#msgs .bub:not(.mine):not(.stk)', 'background:#1f2336!important;border-color:#1f2336!important;color:#fff!important'],
    ['#msgs .bub.mine:not(.stk)', 'background:#4a32b5!important;border-color:#4a32b5!important;color:#fff!important']
  ].map(function (r) { return ON + r[0] + '{' + r[1] + '}'; }).join('');

  function start() {
    var view = document.getElementById('threadView');
    if (!view || typeof window.openThread !== 'function') return setTimeout(start, 300);
    var s = document.createElement('style');
    s.textContent = css;
    document.head.appendChild(s);
    var original = window.openThread;
    window.openThread = function (user) {
      view.classList.toggle('zone', !!(user && !user.group && /^\+\d{7,15}$/.test(user.phone)));
      return original.apply(this, arguments);
    };
  }
  start();
})();
