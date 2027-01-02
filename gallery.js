/* gallery.js - tapping a photo or video in a one-to-one or group chat opens it full screen. Swipe through every photo and video in
   the chat, with the sender, the time, "8 of 11" and a strip of small pictures. album.js calls window.zGallery for the tap.
   Media that has not been downloaded yet is left out; tapping it downloads it as before. */
(function () {
  var view = null, items = [], at = 0, token = 0;
  var ICON = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var style = document.createElement('style');
  style.textContent =
    '#zgal{position:fixed;inset:0;z-index:70;background:#000;color:#fff;display:flex;flex-direction:column}' +
    '#zgal .zg-top{display:flex;align-items:center;gap:6px;padding:calc(8px + env(safe-area-inset-top,0px)) 8px 8px}' +
    '#zgal .zg-top button,#zgal .zg-top a{background:none;border:0;color:#fff;padding:8px;display:flex;flex:none}' +
    '#zgal .zg-who{flex:1;min-width:0}#zgal .zg-who b,#zgal .zg-who span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#zgal .zg-who b{font-size:17px}#zgal .zg-who span{font-size:13px;opacity:.8}' +
    '#zgal .zg-n{align-self:center;flex:none;background:rgba(255,255,255,.18);border-radius:999px;padding:3px 12px;font-size:13px}' +
    '#zgal .zg-stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;touch-action:pinch-zoom}' +
    '#zgal .zg-stage img,#zgal .zg-stage video{max-width:100%;max-height:100%;object-fit:contain}' +
    '#zgal .zg-cap{text-align:center;padding:6px 16px;font-size:15px;max-height:18vh;overflow-y:auto}#zgal .zg-cap:empty{display:none}' +
    '#zgal .zg-strip{display:flex;gap:3px;overflow-x:auto;flex:none;padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px))}' +
    '#zgal .zg-strip button{flex:none;width:44px;height:52px;padding:0;border:2px solid transparent;border-radius:6px;background:#222;overflow:hidden}' +
    '#zgal .zg-strip button.on{border-color:#fff;width:52px}' +
    '#zgal .zg-strip img,#zgal .zg-strip video{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}';
  document.head.appendChild(style);

  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function button(label, paths) { var b = make('button'); b.type = 'button'; b.setAttribute('aria-label', label); b.innerHTML = ICON + paths + '</svg>'; return b; }

  function when(ms) {
    var d = new Date(ms), now = new Date(), y = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    var day = d.toDateString() === now.toDateString() ? 'today' : d.toDateString() === y.toDateString() ? 'yesterday' : d.toLocaleDateString();
    return day + ' at ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  function ready(m) { return !!m.zItem && !m.classList.contains('hold') && !m.classList.contains('err') && m.getAttribute('data-held') !== '1'; }

  function stop() { var v = view && view.stage.querySelector('video'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } }
  function close() { if (!view) return; token++; stop(); view.root.remove(); view = null; items = []; }
  function back() { if (typeof window.closeOv === 'function') window.closeOv(); else close(); }

  function show(i) {
    if (!view || i < 0 || i >= items.length) return;
    at = i;
    var it = items[i], mine = ++token, bub = it.bubble, from = bub.querySelector('.gfrom'), head = document.getElementById('thName');
    stop(); view.stage.textContent = 'Loading\u2026';
    view.who.textContent = bub.classList.contains('mine') ? 'You' : from ? from.textContent : head ? head.textContent : '';
    var time = +bub.getAttribute('data-at') || parseInt(bub.getAttribute('data-t'), 10);
    view.time.textContent = time ? when(time) : '';
    view.count.textContent = (i + 1) + ' of ' + items.length;
    view.cap.textContent = it.item.caption || '';
    view.fwd.style.visibility = bub.querySelector('.mfwd') ? '' : 'hidden';
    view.save.removeAttribute('href');
    Array.prototype.forEach.call(view.strip.children, function (t, n) { t.classList.toggle('on', n === i); });
    view.strip.children[i].scrollIntoView({ block: 'nearest', inline: 'center' });
    it.item.get().then(function (url) {
      if (mine !== token || !view) return;
      var el = document.createElement(it.item.video ? 'video' : 'img');
      if (it.item.video) { el.controls = true; el.autoplay = true; el.setAttribute('playsinline', ''); } else el.alt = 'Photo';
      el.src = url; view.stage.textContent = ''; view.stage.appendChild(el);
      view.save.href = url; view.save.setAttribute('download', it.item.name || (it.item.video ? 'video.mp4' : 'photo.jpg'));
    }, function () { if (mine === token && view) view.stage.textContent = 'Couldn\u2019t load. Check your internet.'; });
  }

  function thumb(it, i) {
    var t = make('button'); t.type = 'button'; t.setAttribute('aria-label', (it.item.video ? 'Video ' : 'Photo ') + (i + 1));
    var shown = it.media.querySelector(it.item.video ? 'video.mvposter' : 'img:not(.mblur)');
    if (shown && shown.src) { var c = document.createElement(it.item.video ? 'video' : 'img'); c.src = shown.src; if (it.item.video) { c.muted = true; c.preload = 'metadata'; } t.appendChild(c); }
    t.addEventListener('click', function () { show(i); });
    return t;
  }

  /* tile: the tapped .mimg or .mvx. Returns false when it can't be shown here, so the tap does what it did before. */
  window.zGallery = function (tile) {
    var box = document.getElementById('msgs'), thread = document.getElementById('threadView');
    if (view || !box || !tile || !ready(tile) || (thread && thread.classList.contains('chanview'))) return false;
    items = [];
    Array.prototype.forEach.call(box.querySelectorAll('.bub.media>.mimg, .bub.media>.mvx'), function (m) {
      if (ready(m)) items.push({ media: m, bubble: m.parentNode, item: m.zItem });
    });
    var start = -1; items.forEach(function (x, n) { if (x.media === tile) start = n; });
    if (start < 0) return false;

    var root = make('div'); root.id = 'zgal';
    var top = make('div', 'zg-top'), who = make('div', 'zg-who'), name = make('b'), time = make('span');
    var out = button('Close', '<path d="M19 12H5m6-7-7 7 7 7"/>');
    var fwd = button('Forward', '<path d="m14 5 7 7-7 7v-4c-6 0-9 2-11 5 0-7 4-11 11-11z"/>');
    var save = make('a'); save.setAttribute('aria-label', 'Save'); save.innerHTML = ICON + '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>';
    var count = make('div', 'zg-n'), stage = make('div', 'zg-stage'), cap = make('div', 'zg-cap'), strip = make('div', 'zg-strip');
    who.appendChild(name); who.appendChild(time);
    [out, who, fwd, save].forEach(function (e) { top.appendChild(e); });
    [top, count, stage, cap, strip].forEach(function (e) { root.appendChild(e); });
    items.forEach(function (it, n) { strip.appendChild(thumb(it, n)); });
    view = { root: root, who: name, time: time, count: count, stage: stage, cap: cap, strip: strip, fwd: fwd, save: save };

    out.addEventListener('click', back);
    fwd.addEventListener('click', function () { var b = items[at].bubble.querySelector('.mfwd'); back(); if (b) b.click(); });
    var x0 = null, y0 = 0;
    stage.addEventListener('pointerdown', function (e) { x0 = e.isPrimary ? e.clientX : null; y0 = e.clientY; });
    stage.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(at + (dx < 0 ? 1 : -1));
    });
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });

    document.body.appendChild(root);
    if (typeof window.pushOv === 'function') window.pushOv(close);
    show(start);
    return true;
  };
})();
