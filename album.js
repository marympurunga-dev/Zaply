/* album.js - 4 or more photos sent together in a one-to-one or group chat are shown as a 2x2 grid.
   Screen only: each photo stays its own message (same sending, ticks, long-press and encryption).
   Bubbles are not moved in the page; the second column is pulled up beside the first. */
(function () {
  var T = 'min(136px,37vw)', opened = {}, box, watcher, waiting = false;
  var css =
    'html body #msgs .bub.zalb{width:' + T + '!important;min-width:0!important;max-width:none!important;padding:2px!important;box-sizing:border-box;overflow:visible!important}' +
    'html body #msgs .bub.zalb::before{display:none!important}' +
    'html body #msgs .bub.zalb .mimg{width:100%!important;height:auto!important;max-width:none!important;max-height:none!important;aspect-ratio:1/1!important;border-radius:10px;overflow:hidden}' +
    'html body #msgs .bub.zalb .mimg img{width:100%!important;height:100%!important;max-height:none!important;object-fit:cover}' +
    'html body #msgs .bub.zalb .mfwd,html body #msgs .bub.zalb .mimg .mdl{display:none!important}' +
    'html body #msgs .bub.zalb-noTime>small{display:none!important}' +
    'html body #msgs .bub.zalb-hide{display:none!important}' +
    '#msgs .zalb-more{position:absolute;inset:2px;border-radius:10px;background:rgba(0,0,0,.55);color:#fff;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:700;z-index:3;cursor:pointer}' +
    '#msgs .zalb-get{position:absolute;top:100%;transform:translate(-50%,-50%);z-index:5;border:0;border-radius:999px;padding:10px 18px;background:#fff;color:#111b21;font:inherit;font-size:14px;font-weight:700;white-space:nowrap;box-shadow:0 2px 10px rgba(0,0,0,.3)}';

  function isPhoto(el) {
    return el.classList && el.classList.contains('bub') && el.classList.contains('media') && !el.classList.contains('vo') &&
      !!el.querySelector(':scope > .mimg') && !el.querySelector(':scope > .mcap');
  }
  function when(el) { return +el.getAttribute('data-at') || parseInt(el.getAttribute('data-t'), 10) || 0; }

  function reset() {
    Array.prototype.forEach.call(box.querySelectorAll('.zalb,.zalb-hide'), function (el) {
      el.classList.remove('zalb', 'zalb-noTime', 'zalb-hide');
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
      el.classList.add('zalb');
      if (i < 3) el.classList.add('zalb-noTime');
      var left = i % 2 === 0;
      if (mine) el.style.setProperty('margin-right', left ? T : '0', 'important');
      else el.style.setProperty('margin-left', left ? '0' : T, 'important');
    });
    [1, 3].forEach(function (i) {
      var a = shown[i - 1], b = shown[i], own = parseFloat(getComputedStyle(b).marginTop) || 0;
      b.style.setProperty('margin-top', (own - (b.offsetTop - a.offsetTop)) + 'px', 'important');
    });
    if (group.length > 4) {
      var more = document.createElement('div');
      more.className = 'zalb-more';
      more.textContent = '+ ' + (group.length - 3);
      more.addEventListener('click', function (e) { e.stopPropagation(); opened[key] = true; run(); });
      shown[3].appendChild(more);
    }
    var held = group.filter(function (el) { return el.querySelector('.mimg.hold'); });
    if (held.length) {
      var get = document.createElement('button');
      get.type = 'button';
      get.className = 'zalb-get';
      get.textContent = '\u2913 ' + held.length + (held.length === 1 ? ' photo' : ' photos');
      get.style.left = mine ? '0' : '100%';
      if (mine) get.style.left = '100%';
      get.addEventListener('click', function (e) {
        e.stopPropagation();
        held.forEach(function (el) { var p = el.querySelector('.mimg.hold'); if (p) p.click(); });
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
      if (!isPhoto(el)) return close();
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
    watcher = new MutationObserver(later);
    watch();
    later();
  }
  start();
})();
