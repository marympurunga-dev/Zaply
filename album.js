/* album.js - 4 or more photos or videos sent together in a one-to-one or group chat are shown as a 2x2 grid.
   Screen only: each one stays its own message (same sending, ticks, long-press and encryption).
   Bubbles are not moved in the page; the second column is pulled up beside the first. */
(function () {
  var T = 'min(136px,37vw)', opened = {}, box, watcher, waiting = false;
  var css =
    'html body #threadView #msgs .bub.media.zalb.zalb{width:' + T + '!important;min-width:0!important;max-width:none!important;padding:2px!important;box-sizing:border-box;overflow:visible!important}' +
    'html body #threadView #msgs .bub.media.zalb.zalb::before{display:none!important}' +
    'html body #threadView #msgs .bub.media.zalb.zalb.zalb :is(.mimg,.mvx){width:100%!important;height:auto!important;max-width:none!important;max-height:none!important;aspect-ratio:1/1!important;border-radius:10px;overflow:hidden}' +
    'html body #threadView #msgs .bub.media.zalb.zalb.zalb :is(.mimg img,.mvx video){width:100%!important;height:100%!important;max-height:none!important;object-fit:cover}' +
    'html body #threadView #msgs .bub.media.zalb.zalb .mfwd,html body #threadView #msgs .bub.media.zalb.zalb.zalb .mimg .mdl{display:none!important}' +
    'html body #threadView #msgs .bub.media.zalb-noTime>small{display:none!important}' +
    'html body #threadView #msgs .bub.media.zalb-hide.zalb-hide{display:none!important}' +
    '#msgs .zalb-more{position:absolute;inset:2px;border-radius:10px;background:rgba(0,0,0,.55);color:#fff;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:700;z-index:3;cursor:pointer}' +
    '#msgs .zalb-get{position:absolute;top:100%;transform:translate(-50%,-50%);z-index:5;border:0;border-radius:999px;display:flex;align-items:center;gap:10px;text-align:left;line-height:1.3;padding:10px 20px;background:#fff;color:#111b21;font:inherit;font-size:14px;font-weight:700;white-space:nowrap;box-shadow:0 2px 10px rgba(0,0,0,.3)}' +
    '#msgs .zalb-get b,#msgs .zalb-get i{display:block}#msgs .zalb-get i{font-style:normal;font-weight:400;font-size:13px}' +
    '#msgs .zalb-get svg{width:24px;height:24px;flex:none}#msgs .zalb-get small{display:block;margin:0;padding:0!important;font-weight:400;opacity:.8;font-size:13px!important}' +
    /* the four bubbles touch, so square the inner corners and they read as one */
    'html body #threadView #msgs .bub.media.zalb.zalb-0{border-radius:14px 0 0 0!important}' +
    'html body #threadView #msgs .bub.media.zalb.zalb-1{border-radius:0 14px 0 0!important}' +
    'html body #threadView #msgs .bub.media.zalb.zalb-2{border-radius:0 0 0 14px!important}' +
    'html body #threadView #msgs .bub.media.zalb.zalb-3{border-radius:0 0 14px 0!important}' +
    'html body #threadView #msgs .bub.media.zalb.zalb{border:0!important;box-shadow:none!important}';

  function isMedia(el) {
    return el.classList && el.classList.contains('bub') && el.classList.contains('media') && !el.classList.contains('vo') &&
      !!el.querySelector(':scope > .mimg, :scope > .mvx') && !el.querySelector(':scope > .mcap');
  }
  function when(el) { return +el.getAttribute('data-at') || parseInt(el.getAttribute('data-t'), 10) || 0; }

  function reset() {
    Array.prototype.forEach.call(box.querySelectorAll('.zalb,.zalb-hide'), function (el) {
      el.classList.remove('zalb', 'zalb-0', 'zalb-1', 'zalb-2', 'zalb-3', 'zalb-noTime', 'zalb-hide');
      ['margin-top', 'margin-left', 'margin-right'].forEach(function (p) { el.style.removeProperty(p); });
    });
    Array.prototype.forEach.call(box.querySelectorAll('.zalb-more,.zalb-get'), function (x) { x.remove(); });
  }

  function lay(group) {
    var key = group[0].getAttribute('data-id') || group[0].getAttribute('data-t') || when(group[0]);
    if (opened[key]) return;
    var mine = group[0].classList.contains('mine'), shown = group.slice(0, 4);
    group.slice(4).forEach(function (el) { el.classList.add('zalb-hide'); });
    shown.forEach(function (el, i) {
      el.classList.add('zalb', 'zalb-' + i);
      el.zkey = key;
      if (i < 3) el.classList.add('zalb-noTime');
      var left = i % 2 === 0;
      if (mine) el.style.setProperty('margin-right', left ? T : '0', 'important');
      else el.style.setProperty('margin-left', left ? '0' : T, 'important');
    });
    function up(el, by) { el.style.setProperty('margin-top', ((parseFloat(getComputedStyle(el).marginTop) || 0) - by) + 'px', 'important'); }
    up(shown[1], shown[1].offsetTop - shown[0].offsetTop);
    /* close the chat's usual space between messages, so the second row sits against the first */
    up(shown[2], shown[2].offsetTop - (shown[0].offsetTop + shown[0].offsetHeight));
    up(shown[3], shown[3].offsetTop - shown[2].offsetTop);
    if (group.length > 4) {
      var more = document.createElement('div');
      more.className = 'zalb-more';
      more.textContent = '+ ' + (group.length - 3);
      more.addEventListener('click', function (e) { e.stopPropagation(); opened[key] = true; run(); });
      shown[3].appendChild(more);
    }
    var held = group.filter(function (el) { return el.querySelector('.mimg.hold, .mvx[data-held="1"]'); });
    if (held.length) {
      var get = document.createElement('button');
      get.type = 'button';
      get.className = 'zalb-get';
      var bytes = 0;
      held.forEach(function (el) {
        var m = /([\d.]+) (B|KB|MB)/.exec((el.querySelector('.mdl, .mvi') || {}).textContent || '');
        if (m) bytes += m[1] * (m[2] === 'MB' ? 1048576 : m[2] === 'KB' ? 1024 : 1);
      });
      var videos = held.filter(function (el) { return el.querySelector('.mvx'); }).length;
      var word = !videos ? 'photo' : videos === held.length ? 'video' : 'item';
      var count = held.length + ' ' + word + (held.length === 1 ? '' : 's');
      var size = !bytes ? '' : bytes < 1048576 ? Math.max(1, Math.round(bytes / 1024)) + ' KB' : (bytes / 1048576).toFixed(1) + ' MB';
      get.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg><span></span>';
      if (size) { var big = document.createElement('b'); big.textContent = size; get.lastChild.appendChild(big); }
      var line = document.createElement(size ? 'i' : 'b'); line.textContent = count; get.lastChild.appendChild(line);
      get.style.left = '100%';   /* the middle of the grid: the right edge of the first tile */
      get.addEventListener('click', function (e) {
        e.stopPropagation();
        held.forEach(function (el) {
          var p = el.querySelector('.mimg.hold'), v = el.querySelector('.mvx[data-held="1"]');
          if (p) p.click(); else if (v && v.zGet) v.zGet();
        });
      });
      shown[0].appendChild(get);
    }
  }

  function run() {
    waiting = false;
    watcher.disconnect();
    var atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    reset();
    var group = [];
    function close() { if (group.length >= 4) lay(group); group = []; }
    Array.prototype.slice.call(box.children).forEach(function (el) {
      if (!isMedia(el)) return close();
      var last = group[group.length - 1];
      if (last && (last.classList.contains('mine') !== el.classList.contains('mine') || Math.abs(when(el) - when(last)) > 60000)) close();
      group.push(el);
    });
    close();
    if (atEnd) box.scrollTop = box.scrollHeight;
    watch();
  }
  function watch() { watcher.observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); }
  function later() { if (!waiting) { waiting = true; requestAnimationFrame(run); } }

  function start() {
    box = document.getElementById('msgs');
    if (!box) return setTimeout(start, 300);
    var s = document.createElement('style');
    s.textContent = css;
    document.head.appendChild(s);
    /* a tap on a photo or video (or on "+ 4") opens it full screen: gallery.js. Not while messages are being selected. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.target.closest('.mfwd,.mupx,.mretry,.zalb-get')) return;
      var more = e.target.closest('.zalb-more'), tile = more ? more.parentNode.querySelector(':scope > .mimg, :scope > .mvx') : e.target.closest('.mimg,.mvx');
      if (tile && window.zGallery && window.zGallery(tile)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      /* not downloaded yet: a video can't play inside a small tile, so open the grid first */
      var bub = e.target.closest('.bub.zalb');
      if (bub && !more && e.target.closest('.mvx') && bub.zkey) { opened[bub.zkey] = true; run(); }
    }, true);
    watcher = new MutationObserver(later);
    watch();
    later();
  }
  start();
})();
