/* ===== video editor: trim, sound on/off, caption. openEditor() (editor.js) hands every video to this screen ===== */
(function () {
  'use strict';
  var css = document.createElement('style');
  css.textContent = '#vedEd{position:fixed;inset:0;z-index:1200;background:#000;color:#fff;display:flex;flex-direction:column}' +
    '#vedEd button{border:0;margin:0;padding:0;cursor:pointer;color:#fff;display:flex;align-items:center;justify-content:center}' +
    '#vedEd .ved-top{display:flex;align-items:center;justify-content:space-between;padding:12px}' +
    '#vedEd .ved-top button{width:44px;height:44px;border-radius:50%;background:#1f2326;font-size:20px}' +
    '#vedEd .ved-top button.on{background:#21c063;color:#06140c}' +
    '#vedEd .ved-strip{position:relative;height:52px;margin:0 22px;display:flex;touch-action:none;background:#1f2326}' +
    '#vedEd .ved-strip canvas{flex:1;min-width:0;height:52px;object-fit:cover}' +
    '#vedEd .ved-dim{position:absolute;top:0;bottom:0;background:rgba(0,0,0,.65);pointer-events:none}' +
    '#vedEd .ved-sel{position:absolute;top:-2px;bottom:-2px;border:2px solid #fff;pointer-events:none}' +
    '#vedEd .ved-h{position:absolute;top:-2px;width:16px;height:56px;background:#fff;touch-action:none}' +
    '#vedEd .ved-h::after{content:"";position:absolute;left:7px;top:18px;width:2px;height:20px;background:#555}' +
    '#vedEd .ved-h.a{margin-left:-16px;border-radius:8px 0 0 8px}#vedEd .ved-h.b{border-radius:0 8px 8px 0}' +
    '#vedEd .ved-info{font-size:13px;padding:8px 22px 0;color:#c5ced3}' +
    '#vedEd .ved-stage{flex:1;min-height:0;position:relative;display:flex;align-items:center;justify-content:center;margin-top:8px}' +
    '#vedEd .ved-stage video{width:100%;height:100%;object-fit:contain;background:#000}' +
    '#vedEd .ved-play{position:absolute;width:68px;height:68px;border-radius:50%;background:rgba(0,0,0,.55);font-size:28px}' +
    '#vedEd .ved-bottom{display:flex;align-items:center;gap:10px;padding:10px 12px 16px}' +
    '#vedEd .ved-bottom input{flex:1;min-width:0;border:0;border-radius:24px;background:#1f2326;color:#fff;font:inherit;padding:14px 16px;outline:none}' +
    '#vedEd .ved-send{flex:none;width:52px;height:52px;border-radius:50%;background:#21c063;color:#06140c!important}' +
    '#vedEd .ved-busy{position:absolute;inset:0;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font-size:16px;z-index:2}';
  document.head.appendChild(css);

  var cur = null;   /* the video that is open */

  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt) n.textContent = txt; return n; }
  function clock(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }

  function close() {
    if (!cur) return;
    var c = cur; cur = null; c.gone = true; cedQ = [];
    try { c.video.pause(); } catch (e) {}
    c.root.remove(); URL.revokeObjectURL(c.url);
  }

  /* recordings made by a phone camera or browser sometimes do not say how long they are; seeking far ahead makes the browser work it out */
  function length(v) {
    return new Promise(function (res) {
      if (isFinite(v.duration) && v.duration > 0) return res(v.duration);
      var done = false;
      function fin() { if (done) return; done = true; var d = isFinite(v.duration) ? v.duration : 0; v.currentTime = 0; res(d); }
      v.addEventListener('durationchange', function () { if (isFinite(v.duration)) fin(); });
      setTimeout(fin, 3000); v.currentTime = 1e7;
    });
  }

  function thumbs(c, strip) {
    var v = document.createElement('video'), n = 8, i = 0, cells = [];
    for (var k = 0; k < n; k++) { var cv = document.createElement('canvas'); cv.width = 60; cv.height = 90; cells.push(cv); strip.appendChild(cv); }
    v.muted = true; v.preload = 'auto'; v.setAttribute('playsinline', ''); v.src = c.url;
    function next() { if (c.gone || i >= n) { v.removeAttribute('src'); return; } v.currentTime = Math.min(c.dur - 0.05, (i + 0.5) * c.dur / n); }
    v.onseeked = function () { try { cells[i].getContext('2d').drawImage(v, 0, 0, 60, 90); } catch (e) {} i++; next(); };
    v.onloadeddata = function () { v.onloadeddata = null; next(); };
  }

  /* plays the chosen part once and records it. This is how a phone browser can cut a video, so it takes as long as the part itself */
  function record(c, onProgress) {
    return new Promise(function (resolve, reject) {
      var v = document.createElement('video'), ac = null, rec = null, timer = null, chunks = [];
      v.playsInline = true; v.preload = 'auto'; v.src = c.url; v.muted = c.mute;
      function stopAll() { clearInterval(timer); try { v.pause(); } catch (e) {} if (ac) { try { ac.close(); } catch (e) {} } }
      function fail(e) { stopAll(); reject(e || new Error('record')); }
      v.onerror = function () { fail(); };
      v.onloadedmetadata = function () {
        v.onseeked = function () {
          v.onseeked = null;
          try {
            var src = (v.captureStream || v.mozCaptureStream).call(v), stream = new MediaStream(src.getVideoTracks());
            if (!c.mute) {
              try {   /* the sound goes into the recording only, not to the speaker */
                ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
                var dest = ac.createMediaStreamDestination(); ac.createMediaElementSource(v).connect(dest);
                dest.stream.getAudioTracks().forEach(function (t) { stream.addTrack(t); });
              } catch (e) { src.getAudioTracks().forEach(function (t) { stream.addTrack(t); }); }
            }
            var type = ['video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'].filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0] || '';
            rec = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 2500000 } : { videoBitsPerSecond: 2500000 });
          } catch (e) { return fail(e); }
          rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
          rec.onstop = function () {
            stopAll();
            var mt = (rec.mimeType || 'video/webm').split(';')[0], blob = new Blob(chunks, { type: mt });
            if (!blob.size) return reject(new Error('empty'));
            resolve(new File([blob], 'video.' + (/mp4/.test(mt) ? 'mp4' : 'webm'), { type: mt }));
          };
          v.play().then(function () {
            rec.start(500);
            timer = setInterval(function () {
              if (c.gone) { rec.onstop = null; try { rec.stop(); } catch (e) {} return fail(new Error('closed')); }
              onProgress(Math.min(1, (v.currentTime - c.a) / (c.b - c.a)));
              if (v.currentTime >= c.b || v.ended) { clearInterval(timer); rec.stop(); }
            }, 100);
          }, fail);
        };
        v.currentTime = c.a || 0.001;
      };
    });
  }

  function send(c) {
    if (c.busy) return; c.busy = true;
    var cap = c.cap.value.trim(), trimmed = c.dur > 0 && (c.a > 0.1 || c.b < c.dur - 0.1), change = trimmed || c.mute;
    var job = Promise.resolve(c.file), shade = null;
    try { c.video.pause(); } catch (e) {}
    if (change) {
      shade = el('div', 'ved-busy', 'Preparing video\u2026'); c.root.appendChild(shade);
      job = window.MediaRecorder && (c.video.captureStream || c.video.mozCaptureStream)
        ? record(c, function (f) { shade.textContent = 'Preparing video\u2026 ' + Math.round(f * 100) + '%'; })
        : Promise.reject(new Error('unsupported'));
    }
    job.then(function (f) {
      if (c.gone) return;
      var meta = { m: f.type || 'video/mp4', n: f.name || 'video.mp4', s: f.size };
      var d = trimmed ? c.b - c.a : c.dur;
      if (d) meta.d = Math.round(d);
      if (c.video.videoWidth) { meta.w = c.video.videoWidth; meta.h = c.video.videoHeight; }
      if (cap) meta.t = cap;
      var chat = c.chat, rest = cedQ.slice(); closeOv(); cedQ = rest;
      if (rest.length) setTimeout(function () { var nf = cedQ.shift(); if (nf) openEditor(nf, chat); }, 400);
      return sendMedia(chat, 'video', f, meta);
    }).catch(function () {
      if (c.gone) return;
      c.busy = false; if (shade) shade.remove();
      toast('This phone could not cut the video. Send it without trimming and with sound on.');
    });
  }

  function open(file, chat, done) {
    if (cur) close();
    var c = cur = { file: file, chat: chat, url: URL.createObjectURL(file), a: 0, b: 0, dur: 0, mute: false, gone: false, busy: false };
    var root = c.root = el('div'); root.id = 'vedEd';
    var top = el('div', 'ved-top'), x = el('button', '', '\u2715'), snd = el('button', '', '\ud83d\udd0a');
    x.type = snd.type = 'button'; x.setAttribute('aria-label', 'Close'); snd.setAttribute('aria-label', 'Sound off'); top.appendChild(x); top.appendChild(snd);
    var strip = el('div', 'ved-strip'), info = el('div', 'ved-info');
    var stage = el('div', 'ved-stage'), v = c.video = document.createElement('video'), play = el('button', 'ved-play', '\u25b6');
    v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; play.type = 'button'; play.setAttribute('aria-label', 'Play');
    stage.appendChild(v); stage.appendChild(play);
    var bottom = el('div', 'ved-bottom'), cap = c.cap = el('input'), go = el('button', 'ved-send');
    cap.placeholder = 'Add a caption\u2026'; cap.maxLength = 600; go.type = 'button'; go.setAttribute('aria-label', 'Send');
    go.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M3 20l18-8L3 4v6l12 2-12 2z"/></svg>';
    bottom.appendChild(cap); bottom.appendChild(go);
    [top, strip, info, stage, bottom].forEach(function (n) { root.appendChild(n); });
    document.body.appendChild(root); pushOv(close);

    var dimA = el('div', 'ved-dim'), dimB = el('div', 'ved-dim'), sel = el('div', 'ved-sel'), hA = el('div', 'ved-h a'), hB = el('div', 'ved-h b');
    function paint() {
      var pa = c.dur ? c.a / c.dur * 100 : 0, pb = c.dur ? c.b / c.dur * 100 : 100;
      dimA.style.left = '0'; dimA.style.width = pa + '%'; dimB.style.left = pb + '%'; dimB.style.right = '0';
      sel.style.left = pa + '%'; sel.style.width = (pb - pa) + '%'; hA.style.left = pa + '%'; hB.style.left = pb + '%';
      info.textContent = clock(c.b - c.a) + ' of ' + clock(c.dur);
    }
    function drag(h, isStart) {
      var on = false;
      h.addEventListener('pointerdown', function (e) { if (c.busy) return; e.preventDefault(); on = true; h.setPointerCapture(e.pointerId); v.pause(); });
      h.addEventListener('pointermove', function (e) {
        if (!on) return;
        var r = strip.getBoundingClientRect(), t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * c.dur, min = Math.min(1, c.dur);
        if (isStart) c.a = Math.min(t, c.b - min); else c.b = Math.max(t, c.a + min);
        v.currentTime = isStart ? c.a : c.b; paint();
      });
      ['pointerup', 'pointercancel'].forEach(function (k) { h.addEventListener(k, function () { on = false; }); });
    }

    function toggle() {
      if (c.busy) return;
      if (!v.paused) return v.pause();
      if (v.currentTime < c.a || v.currentTime >= c.b - 0.1) v.currentTime = c.a;
      v.play().catch(function () {});
    }
    play.addEventListener('click', toggle); v.addEventListener('click', toggle);
    v.addEventListener('play', function () { play.style.display = 'none'; });
    v.addEventListener('pause', function () { play.style.display = ''; });
    v.addEventListener('timeupdate', function () { if (!v.paused && c.b && v.currentTime >= c.b) { v.pause(); v.currentTime = c.a; } });
    v.addEventListener('error', function () { info.textContent = 'This video cannot be played here. You can still send it.'; });
    snd.addEventListener('click', function () {
      if (c.busy) return; c.mute = !c.mute; v.muted = c.mute;
      snd.textContent = c.mute ? '\ud83d\udd07' : '\ud83d\udd0a'; snd.classList.toggle('on', c.mute); toast(c.mute ? 'Sound off' : 'Sound on');
    });
    x.addEventListener('click', closeOv);
    go.addEventListener('click', function () { send(c); });

    v.onloadedmetadata = function () {
      v.onloadedmetadata = null;
      length(v).then(function (d) {
        if (c.gone || !d) return;
        c.dur = c.b = d; thumbs(c, strip);
        [dimA, dimB, sel, hA, hB].forEach(function (n) { strip.appendChild(n); });
        drag(hA, true); drag(hB, false); paint();
      });
    };
    v.src = c.url;
    if (done) done();
  }

  window.zOpenVideoEditor = open;
})();
