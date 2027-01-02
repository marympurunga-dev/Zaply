/* listvoice.js - voice note, photo and video lines in the chat list, with drawn icons.
   Voice: "Voice message (0:02)", grey mic when sent, green when received. Photo and video: small grey icon.
   Ticks (the app already adds them for sent messages), icon and words share one centre line.
   The chat list shows no online dot, as in the reference pictures. */
(function () {
  var VOICE = '\ud83c\udfa4 Voice message', PHOTO = '\ud83d\udcf7 Photo', VIDEO = '\ud83c\udfa5 Video';
  var SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">';
  var ICONS = {};
  ICONS[VOICE] = SVG + '<path d="M12 15a3.5 3.5 0 0 0 3.500-3.500v-6a3.500 3.500 0 0 0-7 0v6A3.500 3.500 0 0 0 12 15zm6-3.500a6 6 0 0 1-12 0H4a8 8 0 0 0 7 7.900V22h2v-2.600a8 8 0 0 0 7-7.900z"/></svg>';
  ICONS[PHOTO] = SVG + '<path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm1 14h12l-4-5.500-3 4-2-2.500z"/></svg>';
  ICONS[VIDEO] = SVG + '<path d="M4 6h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm13 4.500 5-3.500v10l-5-3.500z"/></svg>';

  function length(sec) {
    var n = Math.max(0, Math.round(+sec || 0));
    return Math.floor(n / 60) + ':' + ('0' + (n % 60)).slice(-2);
  }

  function tagIn(text) {
    return [VOICE, PHOTO, VIDEO].filter(function (x) { return text.indexOf(x) > -1; })[0];
  }

  function draw(list) {
    var walk = document.createTreeWalker(list, NodeFilter.SHOW_TEXT), found = [], node;
    while ((node = walk.nextNode())) if (tagIn(node.nodeValue)) found.push(node);
    found.forEach(function (t) {
      var tag = tagIn(t.nodeValue);
      var at = t.nodeValue.indexOf(tag), before = t.nodeValue.slice(0, at), line = t.parentNode;
      var mine = !!line.querySelector('.lt') || before.indexOf('You: ') === 0;
      var icon = document.createElement('span');
      icon.className = 'zlv-icon';
      icon.innerHTML = ICONS[tag];
      icon.style.color = tag === VOICE && !mine ? '#1fa855' : '#8b969c';
      var words = document.createElement('span');
      words.className = 'zlv-words';
      words.textContent = t.nodeValue.slice(at + 3);
      var frag = document.createDocumentFragment();
      if (before) frag.appendChild(document.createTextNode(before));
      frag.appendChild(icon);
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
      'html body #chatList .zlv-icon{display:inline-flex;align-items:center}' +
      'html body #chatList .zlv>.zlv-words{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      'html body #chatList .av.onl::after{display:none!important}';
    document.head.appendChild(style);
    var original = window.previewOf;
    window.previewOf = function (body) {
      var out = original.apply(this, arguments);
      if (typeof out === 'string' && out.indexOf(VOICE) > -1 && String(body).indexOf('__media__') === 0) {
        try {
          var meta = JSON.parse(String(body).slice(9));
          if (meta.d) out = out.replace(VOICE, VOICE + ' (' + length(meta.d) + ')');
        } catch (e) {}
      }
      return out;
    };
    new MutationObserver(function () { draw(list); }).observe(list, { childList: true, subtree: true });
    draw(list);
  }
  start();
})();
