/* voice.js - Voice messages: recording, cancelling and sending voice messages.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zVoiceBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules belong to this part. */

/* ===== voice code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 2375-2404 of the main script) ---------- */
    var rec;
    function cancelRec() { if (rec) { rec.cancelled = true; try { rec.mr.stop(); } catch (e) { endRec(); } } }
    function endRec() {
      var r = rec; if (!r) return; rec = null;
      clearInterval(r.timer); try { r.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      $('recBar').classList.add('hidden'); $('comp').style.display = '';
      if (r.cancelled || !r.chunks.length) return;
      var dur = Math.round((Date.now() - r.t0) / 1000);
      if (dur < 1) return toast('Hold on a little longer to record');
      sendMedia(r.chat, 'audio', new Blob(r.chunks, { type: r.mime }), { m: r.mime, d: dur, n: 'voice.' + (r.mime.indexOf('mp4') > -1 ? 'm4a' : 'webm') });
    }
    function startRec() {
      if (rec || !openWith) return;
      if (!navigator.mediaDevices || !window.MediaRecorder) return toast('Voice recording is not supported on this phone');
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        var mt = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].filter(function (x) { return MediaRecorder.isTypeSupported(x); })[0] || '';
        var mr = new MediaRecorder(stream, mt ? { mimeType: mt, audioBitsPerSecond: 32000 } : { audioBitsPerSecond: 32000 });
        var r = rec = { mr: mr, stream: stream, chunks: [], t0: Date.now(), cancelled: false, chat: openWith, mime: (mr.mimeType || mt || 'audio/webm').split(';')[0] };
        mr.ondataavailable = function (e) { if (e.data && e.data.size) r.chunks.push(e.data); };
        mr.onstop = endRec;
        mr.start(300);
        $('comp').style.display = 'none'; $('recBar').classList.remove('hidden'); $('recT').textContent = '0:00'; $('plusMenu').classList.add('hidden'); $('emojiBox').classList.add('hidden');
        r.timer = setInterval(function () {
          var sec = (Date.now() - r.t0) / 1000; $('recT').textContent = fmtDur(sec);
          if (sec >= 120) { try { mr.stop(); } catch (e) {} }
        }, 250);
      }).catch(function () { toast('Allow microphone access to record voice messages'); });
    }
    function zVoiceBind1() {
        /* voice messages */
      rec = null;
      $('recCancel').addEventListener('click', cancelRec);
      $('recSend').addEventListener('click', function () { if (rec) { try { rec.mr.stop(); } catch (e) { endRec(); } } });
    }
