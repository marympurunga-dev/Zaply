/* voicelook.js - compact voice note bubble: picture, play and wave on one line, length and time underneath.
   Your own notes have the picture on the left, received ones on the right. Looks only; playing is unchanged.
   Play and pause are drawn with CSS, because some phones show the pause character as an emoji. */
(function () {
  var B = 'html body #threadView #msgs .bub.media:has(> .maud)';
  var M = B + ' .maud';
  var P = M + ' button.mplay';
  var css = [
    [B, 'position:relative;width:min(290px,78vw);box-sizing:border-box;padding:6px 10px 4px!important'],
    [M, 'display:grid;width:100%;min-width:0;margin:0;padding:0;column-gap:8px;row-gap:0;align-items:center;grid-template-columns:46px 28px minmax(0,1fr);grid-template-rows:34px 18px;grid-template-areas:"av play bar" "av . dur"'],
    [M + '.rx', 'grid-template-columns:28px minmax(0,1fr) 46px;grid-template-areas:"play bar av" ". dur av"'],
    [M + ' .mav', 'grid-area:av;position:relative;align-self:center;width:46px;height:46px;margin:0'],
    [M + ' .mav > :not(.mmic)', 'width:46px!important;height:46px!important;min-width:46px;font-size:18px'],
    [P, 'grid-area:play;display:flex;align-items:center;justify-content:center;width:28px;min-width:28px;height:34px;min-height:34px;margin:0;padding:0!important;font-size:0!important'],
    [P + '::before', 'content:"";display:block;width:0;height:0;border-style:solid;border-width:9px 0 9px 15px;border-color:transparent transparent transparent currentColor'],
    [P + '[data-p="1"]::before', 'width:5px;height:17px;border-width:0 5px;border-color:currentColor'],
    [M + ' .mbar', 'grid-area:bar;height:34px;min-height:0;margin:0'],
    [M + ' .mfoot', 'grid-area:dur;min-height:18px;height:18px;gap:6px;margin:0;font-size:12px'],
    [M + ' button.mrate', 'min-height:18px;height:18px;min-width:30px;padding:0 6px!important;font-size:11px!important;line-height:18px'],
    [B + ' > small', 'position:absolute;right:10px;bottom:4px;margin:0!important;padding:0!important;line-height:18px'],
    [B + ':has(> .maud.rx) > small', 'right:64px'],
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
