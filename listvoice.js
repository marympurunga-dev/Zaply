/* listvoice.js - voice note line in the chat list: drawn mic and length, e.g. "Voice message (0:02)".
   Sent: grey mic after the ticks (the app already adds those). Received: green mic. */
(function () {
  var TAG = '\ud83c\udfa4 Voice message';
  var MIC = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 15a3.5 3.5 0 0 0 3.500-3.500v-6a3.500 3.500 0 0 0-7 0v6A3.500 3.500 0 0 0 12 15zm6-3.500a6 6 0 0 1-12 0H4a8 8 0 0 0 7 7.900V22h2v-2.600a8 8 0 0 0 7-7.900z"/></svg>';

  function length(sec) {
    var n = Math.max(0, Math.round(+sec || 0));
    return Math.floor(n / 60) + ':' + ('0' + (n % 60)).slice(-2);
  }

  function draw(list) {
    var walk = document.createTreeWalker(list, NodeFilter.SHOW_TEXT), found = [], node;
    while ((node = walk.nextNode())) if (node.nodeValue.indexOf(TAG) > -1) found.push(node);
    found.forEach(function (t) {
      var at = t.nodeValue.indexOf(TAG), before = t.nodeValue.slice(0, at), line = t.parentNode;
      var mine = !!line.querySelector('.lt') || before.indexOf('You: ') === 0;
      var mic = document.createElement('span');
      mic.innerHTML = MIC;
      mic.style.cssText = 'display:inline-block;vertical-align:-3px;margin-right:4px;color:' + (mine ? '#8b969c' : '#1fa855');
      var frag = document.createDocumentFragment();
      if (before) frag.appendChild(document.createTextNode(before));
      frag.appendChild(mic);
      frag.appendChild(document.createTextNode(t.nodeValue.slice(at + 3)));
      line.replaceChild(frag, t);
    });
  }

  function start() {
    var list = document.getElementById('chatList');
    if (!list || typeof window.previewOf !== 'function') return setTimeout(start, 300);
    var original = window.previewOf;
    window.previewOf = function (body) {
      var out = original.apply(this, arguments);
      if (typeof out === 'string' && out.indexOf(TAG) > -1 && String(body).indexOf('__media__') === 0) {
        try {
          var meta = JSON.parse(String(body).slice(9));
          if (meta.d) out = out.replace(TAG, TAG + ' (' + length(meta.d) + ')');
        } catch (e) {}
      }
      return out;
    };
    new MutationObserver(function () { draw(list); }).observe(list, { childList: true, subtree: true });
    draw(list);
  }
  start();
})();
