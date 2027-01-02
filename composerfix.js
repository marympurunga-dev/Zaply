/* composerfix.js - slim typing bar with the "Message" placeholder, typed text and icons on one centre line. */
(function () {
  var C = 'html body #threadView #comp ';
  var css = [
    [C + '.inbox', 'min-height:42px!important;padding-top:0!important;padding-bottom:0!important;align-items:center!important'],
    [C + '.inbox textarea', 'box-sizing:border-box!important;align-self:center!important;min-height:42px!important;margin:0 0!important;line-height:22px!important;padding-top:10px!important;padding-bottom:10px!important;font-size:17px!important'],
    [C + '.inbox textarea::placeholder', 'font-size:17px!important;line-height:22px!important'],
    [C + '.inbox > button', 'height:40px!important;min-height:0!important;margin-top:0!important;margin-bottom:0!important;align-self:center!important'],
    [C + '#btnMic', 'width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important'],
    [C + '#btnSendMsg', 'width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important']
  ].map(function (r) { return r[0] + '{' + r[1] + '}'; }).join('');
  var s = document.createElement('style');
  s.textContent = css;
  document.head.appendChild(s);
})();
