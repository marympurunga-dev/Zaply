/* offlinemedia.js - keeps downloaded and sent media on this phone so it opens with no internet. */
(function () {
  function start() {
    if (!window.caches || !window.mediaBlob || !window.renderMedia) return;
    var LIMIT = 150 * 1048576, skip = {};

    function remove(id) { caches.open('zaply-media').then(function (c) { return c.delete('/__zm/' + id); }).catch(function () {}); }

    window.mcPut = function (id, b) {
      if (skip[id] || !b || b.size > LIMIT) return;
      caches.open('zaply-media').then(function (c) { return c.put('/__zm/' + id, new Response(b, { headers: { 'Content-Type': b.type || 'application/octet-stream' } })); }).catch(function () {});
    };

    /* view-once media is never written to the phone */
    var blobOf = window.mediaBlob;
    window.mediaBlob = function (meta, chat) { if (meta.vo) skip[meta.id] = 1; return blobOf(meta, chat); };

    /* save what you send, not only what you download */
    var upload = window.uploadMedia;
    window.uploadMedia = function (chat, blob, onProgress) {
      return upload(chat, blob, onProgress).then(function (r) { mcPut(r.id, blob); return r; });
    };

    /* a video saved earlier shows its preview and play button straight away */
    var render = window.renderMedia;
    window.renderMedia = function (m) {
      var el = render(m), meta = parseTail(m.body, 9);
      if (!meta) return el;
      if (meta.vo) { skip[meta.id] = 1; remove(meta.id); return el; }
      if (meta.k !== 'video' || mediaCache[meta.id]) return el;
      var chat = openWith;
      mcGet(meta.id).then(function (hit) {
        var vx = el.querySelector('.mvx');
        if (!hit || !vx || vx.classList.contains('playing')) return;
        mediaCache[meta.id] = Promise.resolve(hit);
        var blur = vx.querySelector('.mblur'); if (blur) blur.remove();
        var info = vx.querySelector('.mvi'); if (info) info.innerHTML = VID_SVG + '<span>' + (meta.d ? fmtDur(meta.d) : 'Video') + '</span>';
        return mediaObjUrl(meta, chat).then(function (url) {
          if (vx.querySelector('video')) return;
          var v = document.createElement('video');
          v.className = 'mvposter'; v.preload = 'metadata'; v.muted = true; v.setAttribute('playsinline', ''); v.src = url + '#t=0.4';
          vx.insertBefore(v, vx.firstChild);
        });
      }).catch(function () {});
    return el;
    };

    /* ask the phone not to delete saved media when space runs low */
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
