/* voice.js - Voice messages: recording, cancelling and sending voice messages.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zVoiceBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules belong to this part. */

/* ===== voice code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 2375-2404 of the main script) ---------- */
    var rec;
    /* one recording at a time. rec.mode: 'hold' (finger on the mic), 'bar' (tap or locked: the recording bar); rec.preview: stopped, waiting for Send */
    function cancelRec() { if (!rec) return; if (rec.preview) return closeRec(); rec.cancelled = true; try { rec.mr.stop(); } catch (e) { endRec(); } }
    function releaseMic(r) { clearInterval(r.timer); try { r.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} try { if (r.ac) r.ac.close(); } catch (e) {} r.ac = null; }
    function closeRec() {
      var r = rec; if (!r) return; rec = null; releaseMic(r);
      if (r.audio) r.audio.pause(); if (r.url) URL.revokeObjectURL(r.url);
      var h = $('zhold'); if (h) h.remove();
      $('recBar').classList.add('hidden'); $('recBar').classList.remove('preview'); $('comp').style.display = '';
    }
    /* the loudness samples taken while recording, squeezed into 34 digits (0-9) that travel with the message */
    function peaksOf(a) {
      if (a.length < 3) return ''; var out = '', top = Math.max.apply(null, a) || 1;
      for (var i = 0; i < 34; i++) { var from = Math.floor(i * a.length / 34), to = Math.max(from + 1, Math.floor((i + 1) * a.length / 34)), m = 0; for (var k = from; k < to && k < a.length; k++) m = Math.max(m, a[k]); out += Math.round(m / top * 9); }
      return out;
    }
    function sendRec(r) {
      var meta = { m: r.mime, d: r.dur, n: 'voice.' + (r.mime.indexOf('mp4') > -1 ? 'm4a' : 'webm') }, p = peaksOf(r.levels); if (p) meta.p = p;
      sendMedia(r.chat, 'audio', r.blob, meta);
    }
    /* the recorder has stopped: throw away, send, or show the preview, depending on what was asked */
    function endRec() {
      var r = rec; if (!r || r.preview) return;
      releaseMic(r);
      if (r.cancelled || !r.chunks.length) return closeRec();
      r.dur = Math.round((Date.now() - r.t0) / 1000);
      if (r.dur < 1) { closeRec(); return toast('Hold on a little longer to record'); }
      r.blob = new Blob(r.chunks, { type: r.mime });
      if (r.want === 'preview') return showPreview(r);
      closeRec(); sendRec(r);
    }
    function stopRec(want) { if (!rec || rec.preview) return; rec.want = want; try { rec.mr.stop(); } catch (e) { endRec(); } }
    function showBar(r) {
      r.mode = 'bar'; var h = $('zhold'); if (h) h.remove();
      $('comp').style.display = 'none'; $('recBar').classList.remove('hidden', 'preview'); $('recT').textContent = fmtDur((Date.now() - r.t0) / 1000);
    }
    function showPreview(r) {
      r.preview = true; showBar(r); $('recBar').classList.add('preview'); $('recT').textContent = fmtDur(r.dur);
      r.url = URL.createObjectURL(r.blob); r.audio = new Audio(r.url);
      var wave = $('recWave'), btn = $('recPlay'), p = peaksOf(r.levels); wave.textContent = '';
      for (var i = 0; i < 34; i++) { var bar = mk('i'); bar.style.height = (4 + (p ? +p[i] : 4) * 2) + 'px'; wave.appendChild(bar); }
      function paint(f) { Array.prototype.forEach.call(wave.children, function (b, n) { b.classList.toggle('on', n < f * 34); }); }
      btn.textContent = '\u25b6';
      r.audio.addEventListener('play', function () { btn.textContent = '\u23f8'; });
      r.audio.addEventListener('pause', function () { btn.textContent = '\u25b6'; });
      r.audio.addEventListener('timeupdate', function () { paint(r.audio.currentTime / r.dur); $('recT').textContent = fmtDur(r.audio.currentTime); });
      r.audio.addEventListener('ended', function () { paint(0); btn.textContent = '\u25b6'; $('recT').textContent = fmtDur(r.dur); });
    }
    function showHold() {
      var mic = $('btnMic').getBoundingClientRect(), c = $('comp').getBoundingClientRect(), h = mk('div'); h.id = 'zhold';
      h.innerHTML = '<div class="zh-bar"><span class="recdot"></span><b>0:00</b><span class="zh-hint">\u2039 Slide to cancel</span></div><div class="zh-lock"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M17 9V7A5 5 0 0 0 7 7v2H5v12h14V9zM9 7a3 3 0 0 1 6 0v2H9z"/></svg><span>\u25b2</span></div>';
      var bar = h.firstChild, lock = h.lastChild;
      bar.style.left = Math.max(6, c.left + 6) + 'px'; bar.style.width = Math.max(120, mic.left - c.left - 14) + 'px'; bar.style.top = (mic.top + mic.height / 2 - 24) + 'px';
      lock.style.left = (mic.left + mic.width / 2 - 22) + 'px'; lock.style.top = (mic.top - 92) + 'px';
      document.body.appendChild(h);
    }
    /* live loudness, for the waveform. Phones without Web Audio still record; they just get the plain bars */
    function meter(r) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        r.ac = new AC(); var an = r.ac.createAnalyser(); an.fftSize = 512; r.ac.createMediaStreamSource(r.stream).connect(an); r.an = an; r.buf = new Uint8Array(an.fftSize);
      } catch (e) {}
    }
    function sample(r) { if (!r.an) return; r.an.getByteTimeDomainData(r.buf); var sum = 0; for (var i = 0; i < r.buf.length; i++) { var v = (r.buf[i] - 128) / 128; sum += v * v; } r.levels.push(Math.sqrt(sum / r.buf.length)); }
    var recStarting = null;
    function startRec(opt) {
      if (rec || recStarting || !openWith) return;
      if (!navigator.mediaDevices || !window.MediaRecorder) return toast('Voice recording is not supported on this phone');
      var job = recStarting = { hold: !!(opt && opt.hold), chat: openWith };
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        recStarting = null;
        if (job.dropped || openWith !== job.chat) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
        var mt = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].filter(function (x) { return MediaRecorder.isTypeSupported(x); })[0] || '';
        var mr = new MediaRecorder(stream, mt ? { mimeType: mt, audioBitsPerSecond: 32000 } : { audioBitsPerSecond: 32000 });
        var r = rec = { mr: mr, stream: stream, chunks: [], levels: [], t0: Date.now(), cancelled: false, want: 'send', mode: 'bar', chat: job.chat, mime: (mr.mimeType || mt || 'audio/webm').split(';')[0] };
        mr.ondataavailable = function (e) { if (e.data && e.data.size) r.chunks.push(e.data); };
        mr.onstop = endRec;
        mr.start(300); meter(r); try { stopAudio(); } catch (e) {}
        $('plusMenu').classList.add('hidden'); $('emojiBox').classList.add('hidden');
        if (job.hold) { r.mode = 'hold'; showHold(); } else showBar(r);
        r.timer = setInterval(function () {
          var sec = (Date.now() - r.t0) / 1000; sample(r);
          var t = r.mode === 'hold' ? document.querySelector('#zhold b') : $('recT'); if (t) t.textContent = fmtDur(sec);
          if (sec >= 120) { toast('Voice messages can be up to 2 minutes'); stopRec('preview'); }
        }, 100);
      }).catch(function () { recStarting = null; toast('Allow microphone access to record voice messages'); });
    }
    /* press and hold the mic: release sends, slide left cancels, slide up locks. A quick tap still opens the recording bar, as before. */
    function bindMicHold() {
      var mic = $('btnMic'), g = null, eatClick = 0;
      function finish(how) {
        var was = g; if (!was) return; clearTimeout(was.tm); g = null; if (!was.held) return;
        eatClick = Date.now() + 500;
        if (recStarting) { recStarting.dropped = true; recStarting = null; return toast('Hold the microphone to record'); } /* let go before the microphone was ready */
        if (!rec || rec.mode !== 'hold') return;
        if (how === 'cancel') { cancelRec(); toast('Recording cancelled'); }
        else if (how === 'lock') { showBar(rec); toast('Recording locked'); }
        else stopRec('send');
      }
      mic.addEventListener('pointerdown', function (e) {
        if (e.button || rec) return;
        var me = g = { id: e.pointerId, x: e.clientX, y: e.clientY, held: false };
        try { mic.setPointerCapture(e.pointerId); } catch (x) {}
        me.tm = setTimeout(function () { if (g !== me) return; me.held = true; if (navigator.vibrate) { try { navigator.vibrate(20); } catch (x) {} } startRec({ hold: true }); }, 300);
      });
      mic.addEventListener('pointermove', function (e) {
        if (!g || !g.held || e.pointerId !== g.id) return;
        var dx = e.clientX - g.x, dy = e.clientY - g.y;
        if (dx < -90) return finish('cancel');
        if (dy < -70 && rec) return finish('lock');
        var hint = document.querySelector('#zhold .zh-hint'); if (hint) hint.style.transform = 'translateX(' + Math.min(0, dx / 2) + 'px)';
      });
      mic.addEventListener('pointerup', function (e) { if (g && e.pointerId === g.id) finish('send'); });
      /* the system took the finger away (a permission box, a call): keep what was recorded rather than send or lose it */
      mic.addEventListener('pointercancel', function (e) { if (g && e.pointerId === g.id) finish('lock'); });
      mic.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      window.addEventListener('click', function (e) { if (Date.now() < eatClick && e.target.closest && e.target.closest('#btnMic')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    }
    function zVoiceBind1() {
        /* voice messages */
      rec = null;
      var bar = $('recBar'), label = bar.children[3], send = $('recSend');
      label.id = 'recLabel';
      var play = mk('button', '', '\u25b6'), wave = mk('div'), stop = mk('button', '', '\u25a0');
      play.id = 'recPlay'; play.type = 'button'; play.setAttribute('aria-label', 'Play or pause the recording'); wave.id = 'recWave';
      stop.id = 'recStop'; stop.type = 'button'; stop.setAttribute('aria-label', 'Stop and preview');
      bar.insertBefore(play, label); bar.insertBefore(wave, label); bar.insertBefore(stop, send);
      $('recCancel').addEventListener('click', cancelRec);
      stop.addEventListener('click', function () { stopRec('preview'); });
      play.addEventListener('click', function () { if (!rec || !rec.audio) return; if (rec.audio.paused) rec.audio.play().catch(function () { toast('This phone cannot play the preview'); }); else rec.audio.pause(); });
      send.addEventListener('click', function () { if (!rec) return; if (rec.preview) { var r = rec; closeRec(); sendRec(r); } else stopRec('send'); });
      var st = document.createElement('style');
      st.textContent = '#btnMic{touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
        '#recPlay,#recWave{display:none!important}.recbar.preview #recPlay{display:block!important;font-size:18px}.recbar.preview #recWave{display:flex!important;flex:1;min-width:0;align-items:center;gap:2px;height:28px;overflow:hidden}.recbar.preview #recLabel,.recbar.preview #recStop,.recbar.preview .recdot{display:none}' +
        '#recWave i{flex:1;max-width:4px;border-radius:2px;background:currentColor;opacity:.35}#recWave i.on{opacity:1;background:#25d366}#recStop{font-size:18px;color:#e5484d!important}' +
        '#zhold{position:fixed;inset:0;z-index:60;pointer-events:none}#zhold .zh-bar{position:absolute;box-sizing:border-box;height:48px;display:flex;align-items:center;gap:10px;padding:0 14px;border-radius:24px;background:var(--card,#fff);color:var(--text,#111);box-shadow:0 2px 10px rgba(0,0,0,.3)}#zhold .zh-hint{margin-left:auto;opacity:.65;font-size:13px;white-space:nowrap}' +
        '#zhold .zh-lock{position:absolute;width:44px;height:64px;border-radius:22px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:var(--card,#fff);color:var(--text,#111);box-shadow:0 2px 10px rgba(0,0,0,.3);animation:zhUp 1s ease-in-out infinite alternate}@keyframes zhUp{to{transform:translateY(-7px)}}' +
        '@media (prefers-reduced-motion:reduce){#zhold .zh-lock{animation:none}}';
      document.head.appendChild(st);
      bindMicHold();
    }
