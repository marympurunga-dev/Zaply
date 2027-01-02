/* listvoice.js - voice note line in the chat list: drawn mic and length, e.g. "Voice message (0:02)".
   Sent: grey mic after the ticks (the app already adds those). Received: green mic.
   Ticks, mic and words share one centre line. The chat list shows no online dot, as in the reference pictures. */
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
      mic.className = 'zlv-mic';
      mic.innerHTML = MIC;
      mic.style.color = mine ? '#8b969c' : '#1fa855';
      var words = document.createElement('span');
      words.className = 'zlv-words';
      words.textContent = t.nodeValue.slice(at + 3);
      var frag = document.createDocumentFragment();
      if (before) frag.appendChild(document.createTextNode(before));
      frag.appendChild(mic);
      frag.appendChild(words);
      line.classList.add('zlv');
      line.replaceChild(frag, t);
    });
  }

  function start() {
    var list = document.getElementById('chatList');
    if (!list || typeof window.previewOf !== 'function') return setTimeout(start, 300);
    var style = document.createElement('style');
    style.textContent =
      'html body #chatList .zlv{display:flex!important;align-items:center!important;gap:4px!important;min-width:0}' +
      'html body #chatList .zlv>*{margin:0!important;flex:none;align-self:center!important}' +
      'html body #chatList .zlv .lt{display:inline-flex;align-items:center}' +
      'html body #chatList .zlv-mic{display:inline-flex;align-items:center}' +
      'html body #chatList .zlv>.zlv-words{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      'html body #chatList .av.onl::after{display:none!important}';
    document.head.appendChild(style);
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
