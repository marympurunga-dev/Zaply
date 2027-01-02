/* listvoice.js - voice note, photo and video lines in the chat list, with drawn icons.
   Voice: "Voice message (0:02)", grey mic when sent, green when received. Photo and video: small grey icon.
   Photos or videos picked together show "5 photos" or "6 videos": each one carries its place in the batch (gc) inside the message.
   Ticks (the app already adds them for sent messages), icon and words share one centre line.
   The chat list shows no online dot, as in the reference pictures. */
(function () {
  var VOICE = '\ud83c\udfa4 Voice message', PHOTO = '\ud83d\udcf7 Photo', VIDEO = '\ud83c\udfa5 Video';
  var SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">';
  var MIC = SVG + '<path d="M12 15a3.5 3.5 0 0 0 3.500-3.500v-6a3.500 3.500 0 0 0-7 0v6A3.500 3.500 0 0 0 12 15zm6-3.500a6 6 0 0 1-12 0H4a8 8 0 0 0 7 7.900V22h2v-2.600a8 8 0 0 0 7-7.900z"/></svg>';
  var PIC = SVG + '<path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm1 14h12l-4-5.500-3 4-2-2.500z"/></svg>';
  var CAM = SVG + '<path d="M4 6h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm13 4.500 5-3.500v10l-5-3.500z"/></svg>';
  var LINE = /\ud83c\udfa4 Voice message|\ud83d\udcf7 (?:\d+ photos|Photo)|\ud83c\udfa5 (?:\d+ videos|Video)/;

  function length(sec) {
    var n = Math.max(0, Math.round(+sec || 0));
    return Math.floor(n / 60) + ':' + ('0' + (n % 60)).slice(-2);
  }

  function draw(list) {
    var walk = document.createTreeWalker(list, NodeFilter.SHOW_TEXT), found = [], node;
    while ((node = walk.nextNode())) if (LINE.test(node.nodeValue)) found.push(node);
    found.forEach(function (t) {
      var at = t.nodeValue.search(LINE), before = t.nodeValue.slice(0, at), line = t.parentNode;
      var rest = t.nodeValue.slice(at), voice = rest.indexOf(VOICE) === 0, video = rest.indexOf('\ud83c\udfa5') === 0, videos = /^\ud83c\udfa5 \d+ videos/.test(rest);
      var mine = !!line.querySelector('.lt') || before.indexOf('You: ') === 0;
      var icon = document.createElement('span');
      icon.className = 'zlv-icon';
      icon.innerHTML = voice ? MIC : video && !videos ? CAM : PIC;
      icon.style.color = voice && !mine ? '#1fa855' : '#8b969c';
      var words = document.createElement('span');
      words.className = 'zlv-words';
      words.textContent = rest.slice(3);
      var frag = document.createDocumentFragment();
      if (before) frag.appendChild(document.createTextNode(before));
      frag.appendChild(icon);
      frag.appendChild(words);
      line.classList.add('zlv');
      line.replaceChild(frag, t);
    });
  }

  /* the photo and video editors send picked files one by one; cedQ holds the ones still waiting.
     gc is the place in a run of the same kind, so a mixed pick counts only its last run. */
  function countBatches() {
    var original = window.sendMedia, batch = null;
    if (typeof original !== 'function') return;
    window.sendMedia = function (chat, kind, blob, meta) {
      if ((kind === 'image' || kind === 'video') && meta && !meta.vo) {
        var waiting = (window.cedQ && window.cedQ.length) || 0;
        if (batch && (batch.chat !== chat || waiting !== batch.total - batch.sent - 1)) batch = null;
        if (!batch && waiting) batch = { chat: chat, total: waiting + 1, sent: 0, kind: kind, run: 0 };
        if (batch) {
          batch.sent += 1;
          batch.run = batch.kind === kind ? batch.run + 1 : 1;
          batch.kind = kind;
          if (batch.run > 1) meta.gc = batch.run;
          if (!waiting) batch = null;
        }
      }
      return original.apply(this, arguments);
    };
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
      if (typeof out === 'string' && String(body).indexOf('__media__') === 0) {
        try {
          var meta = JSON.parse(String(body).slice(9));
          if (meta.k === 'audio' && meta.d) out = out.replace(VOICE, VOICE + ' (' + length(meta.d) + ')');
          if (meta.k === 'image' && meta.gc > 1) out = out.replace(PHOTO, '\ud83d\udcf7 ' + Math.floor(meta.gc) + ' photos');
          if (meta.k === 'video' && meta.gc > 1) out = out.replace(VIDEO, '\ud83c\udfa5 ' + Math.floor(meta.gc) + ' videos');
        } catch (e) {}
      }
      return out;
    };
    countBatches();
    new MutationObserver(function () { draw(list); }).observe(list, { childList: true, subtree: true });
    draw(list);
  }
  start();
})();

/* Show usernames in full (@chrismuchuike, not @chris...). A name too long for its row ends in an ellipsis. */
(function () {
  window.shortUser = function (n) { return String(n || ''); };
  var s = document.createElement('style');
  s.textContent = '.row .mid b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
  document.head.appendChild(s);
})();
