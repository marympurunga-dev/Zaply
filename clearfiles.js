/* PATCH 7: "Clear conversation" also removes the readable copies kept on this phone:
   the saved thread and the decrypted attachment cache (files download again when opened). */
(function () {
  var save = lsSet;
  lsSet = function (key, val) {
    var before = key === 'zaply_cleared' ? (lsGet(key, {}) || {}) : null;
    var ok = save.apply(this, arguments);
    if (before && val) Object.keys(val).forEach(function (ph) {
      if (val[ph] === before[ph]) return;
      try { localStorage.removeItem('zaply_th_' + ph); localStorage.removeItem('zaply_kept_' + ph); } catch (e) {}
      if (window.caches) caches.delete('zaply-media').catch(function () {});
    });
    return ok;
  };
})();

/* offline media */
(function () {
  var s = document.createElement('script'); s.src = '/offlinemedia.js?v=1'; s.async = false;
  document.head.appendChild(s);
})();
