/* voicefix.js - keep the voice player on screen while a voice note is still on its way to the server.
   keepPicture() in media.js does this for photos and videos only; this is the same step for audio. */
(function () {
  function keepVoice() {
    var out; try { out = JSON.parse(localStorage.getItem('zaply_out') || '[]'); } catch (e) { return; }
    Array.prototype.forEach.call(document.querySelectorAll('#msgs .bub.pending[data-t]:not(.media)'), function (old) {
      var it = out.filter(function (x) { return x.t === old.getAttribute('data-t'); })[0];
      if (!it || String(it.body).indexOf('__media__') !== 0) return;
      var meta; try { meta = JSON.parse(it.body.slice(9)); } catch (e) { return; }
      if (meta.k !== 'audio') return;
      var el = renderMedia({ body: it.body, mine: true });
      el.classList.add('pending'); el.setAttribute('data-t', it.t);
      var sm = mk('small', '', hhmm(parseInt(it.t, 10) || Date.now())); sm.appendChild(tickEl(0)); el.appendChild(sm);
      var fail = old.querySelector('.msfail'); if (fail) { el.appendChild(fail); el.classList.add('failed', 'msbad'); }
      old.replaceWith(el);
    });
  }
  function start() {
    var box = document.getElementById('msgs');
    if (!box || typeof window.renderMedia !== 'function') return setTimeout(start, 300);
    new MutationObserver(keepVoice).observe(box, { childList: true });
    keepVoice();
  }
  start();
})();
