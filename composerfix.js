/* composerfix.js - keep the "Message" placeholder and typed text in the middle of the typing bar. */
(function () {
  var s = document.createElement('style');
  s.textContent =
    'html body #threadView #comp .inbox textarea{box-sizing:border-box!important;align-self:center!important;min-height:0!important;margin-top:0!important;margin-bottom:0!important;line-height:22px!important;padding-top:13px!important;padding-bottom:13px!important}';
  document.head.appendChild(s);
})();
