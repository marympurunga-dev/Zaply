/* voicelook.js - slim voice note bubble: picture, play and wave on one line, length and time underneath.
   Your own notes have the picture on the left, received ones on the right. Looks only; playing is unchanged.
   Play and pause are drawn with CSS, because some phones show the pause character as an emoji. */
(function () {
  var B = 'html body #threadView #msgs .bub.media:has(> .maud)';
  var M = B + ' .maud';
  var P = M + ' button.mplay';
  var css = [
    [B, 'position:relative;width:min(280px,76vw);box-sizing:border-box;padding:3px 9px 2px!important'],
    [M, 'display:grid;width:100%;min-width:0;margin:0;padding:0;column-gap:8px;row-gap:0;align-items:center;grid-template-columns:38px 24px minmax(0,1fr);grid-template-rows:28px 15px;grid-template-areas:"av play bar" "av . dur"'],
    [M + '.rx', 'grid-template-columns:24px minmax(0,1fr) 38px;grid-template-areas:"play bar av" ". dur av"'],
    [M + ' .mav', 'grid-area:av;position:relative;align-self:center;width:38px;height:38px;margin:0'],
    [M + ' .mav > :not(.mmic)', 'width:38px!important;height:38px!important;min-width:38px;font-size:15px'],
    /* the online dot belongs to the header, not to the picture inside a voice note */
    [M + ' .mav .onl::after', 'display:none!important'],
    [P, 'grid-area:play;display:flex;align-items:center;justify-content:center;width:24px;min-width:24px;height:28px;min-height:28px;margin:0;padding:0!important;font-size:0!important'],
    [P + '::before', 'content:"";display:block;width:0;height:0;border-style:solid;border-width:8px 0 8px 13px;border-color:transparent transparent transparent currentColor'],
    [P + '[data-p="1"]::before', 'width:4px;height:15px;border-width:0 4px;border-color:currentColor'],
    [M + ' .mbar', 'grid-area:bar;height:28px;min-height:0;margin:0'],
    [M + ' .mfoot', 'grid-area:dur;min-height:15px;height:15px;gap:6px;margin:0;font-size:11px;line-height:15px'],
    [M + ' button.mrate', 'min-height:15px;height:15px;min-width:26px;padding:0 5px!important;font-size:10px!important;line-height:15px'],
    [B + ' > small', 'position:absolute;right:9px;bottom:2px;margin:0!important;padding:0!important;line-height:15px'],
    [B + ':has(> .maud.rx) > small', 'right:66px'],
    [B + '.failed > small', 'position:static;display:block;text-align:right']
  ].map(function (r) { return r[0] + '{' + r[1] + '}'; }).join('');
  var s = document.createElement('style');
  s.textContent = css;
  document.head.appendChild(s);

  /* note which buttons are showing pause; the button's own text is left as it is */
  function mark() {
    Array.prototype.forEach.call(document.querySelectorAll('#msgs .maud button.mplay'), function (b) {
      var p = b.textContent.indexOf('\u23F8') > -1 ? '1' : '0';
      if (b.getAttribute('data-p') !== p) b.setAttribute('data-p', p);
    });
  }
  function start() {
    var box = document.getElementById('msgs');
    if (!box) return setTimeout(start, 300);
    new MutationObserver(mark).observe(box, { childList: true, subtree: true, characterData: true });
    mark();
  }
  start();
})();
