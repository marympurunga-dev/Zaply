/* call.js - Calls: the Calls tab and call history, starting, receiving and ending voice and video calls, the call screen, the incoming call screen and their styles.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zCallBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== call styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zCallCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZCALL_CSS = [
String.raw`#callView,#incoming{position:fixed;inset:0;z-index:100;background:#000;display:flex;flex-direction:column}
    #callFrame{flex:1;width:100%;border:0}
    #callEnd{margin:12px;padding:14px;border:none;border-radius:999px;background:#e53935;color:#fff;font-weight:700}
    #incoming{align-items:center;justify-content:center;background:#0b141a;color:#fff;text-align:center}`,
String.raw`#callView{background:#111;overflow:hidden;display:block}
    #callView video{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}
    #cvLocal{transform:scaleX(-1)}
    #cvLocal.pip{left:auto;top:auto;right:14px;bottom:130px;width:100px;height:150px;border-radius:14px;z-index:2}
    #cvAv{position:absolute;left:50%;top:28%;transform:translateX(-50%)}
    #cvTop{position:absolute;top:calc(16px + env(safe-area-inset-top,0px));left:0;right:0;text-align:center;color:#fff;z-index:3;text-shadow:0 1px 4px #000}
    #cvStat{opacity:.85;font-size:15px}
    #cvSide{position:absolute;right:16px;top:70px;display:flex;flex-direction:column;gap:14px;z-index:3}
    .cvb{width:56px;height:56px;border-radius:50%;border:none;background:rgba(20,28,33,.9);color:#fff;display:flex;align-items:center;justify-content:center;padding:0}
    .cvb.on{background:#fff;color:#111}
    #cvBar{position:absolute;left:14px;right:14px;bottom:calc(18px + env(safe-area-inset-bottom,0px));background:rgba(20,28,33,.92);border-radius:40px;padding:10px 12px;display:flex;justify-content:space-between;z-index:3}
    #cvBar .cvb{background:#2a343b}#cvBar .cvb.on{background:#fff;color:#111}#cvBar #cvEnd{background:#e5173f}
    /* audio call layout */
    #callView.cvaud{background:#0b141a}
    #callView.cvaud #cvLocal,#callView.cvaud #cvRemote,#callView.cvaud #cvSide,#callView.cvaud #cvBar{display:none}
    #callView.cvvid .aui,#callView.cvvid #cvAv{display:none}
    #callView.cvaud #cvAv{width:186px;height:186px;font-size:72px;top:30%;box-shadow:none}
    .amin,.aadd{position:absolute;top:calc(14px + env(safe-area-inset-top,0px));z-index:3;background:rgba(255,255,255,.1)!important;width:48px;height:48px}
    .amin{left:12px}.aadd{right:12px}
    #aPanel{position:absolute;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));background:#14191d;border:1px solid #242c32;border-radius:34px;padding:22px 12px 18px;display:grid;grid-template-columns:repeat(3,1fr);row-gap:18px;z-index:3}
    .ab{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:14px;color:#fff}
    .ab .cvb{width:64px;height:64px;background:#222c32}
    .ab .cvb.on{background:#fff;color:#111}
    .ab #aEnd{background:#e5173f}`,
String.raw`#incoming{display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;background:#0b141a;color:#fff;overflow:hidden;padding:calc(56px + env(safe-area-inset-top,0px)) 20px calc(34px + env(safe-area-inset-bottom,0px))}
    #incoming.hidden{display:none}
    #icVid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1);z-index:0}
    #icVid.hidden{display:none}
    #incoming .ic-shade{position:absolute;inset:0;z-index:0;display:none;background:linear-gradient(rgba(0,0,0,.6),rgba(0,0,0,.1) 40%,rgba(0,0,0,.65))}
    #incoming.icvid .ic-shade{display:block}
    .ic-top,.ic-mid,.ic-bar{position:relative;z-index:1}
    #icNum{font-size:26px;font-weight:700}
    #icWho{font-size:16px;color:#c3cbd1;margin-top:8px;min-height:20px}
    #icMeta{font-size:13px;color:#aab3ba;margin-top:12px}
    .ic-mid{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px}
    #icAv{width:190px;height:190px;border-radius:50%;font-size:72px;display:flex;align-items:center;justify-content:center;color:#fff}`,
String.raw`#incoming.icvid #icAv{width:118px;height:118px;font-size:46px}
    #icVidOff{display:flex;align-items:center;gap:10px;background:rgba(20,26,30,.85);color:#fff;border:none;border-radius:999px;padding:12px 18px;font:inherit;font-size:15px;font-weight:600}
    #icVidOff.hidden{display:none}
    .ic-bar{display:flex;justify-content:space-around;width:100%;max-width:420px}
    .ic-b{display:flex;flex-direction:column;align-items:center;gap:10px;font-size:12.5px;flex:1;text-align:center}
    .ic-b:nth-child(2){flex:1.5}
    .ic-b span{white-space:nowrap}
    .ic-b .rnd{width:68px;height:68px;padding:0;display:flex;align-items:center;justify-content:center;color:#fff;touch-action:none}`,
String.raw`#callList .row .mid span{white-space:normal;font-size:13.5px}`
];
function zCallCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-call', n); s.textContent = ZCALL_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== call code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 3 (was lines 2974-2975 of the main script) ---------- */
    function zCallBind1() {
      $('thAudio').addEventListener('click', function () { startCall(false); });
      $('thVideo').addEventListener('click', function () { startCall(true); });
    }

    /* ---------- part 2 of 3 (was lines 4364-4384 of the main script) ---------- */
    var CALLS_KEY, curCall, pendingKey, callFilt;
    function callLog() { try { return JSON.parse(localStorage.getItem(CALLS_KEY) || '[]'); } catch (e) { return []; } }
    /* only calls after this moment are listed as missed, so old call bubbles in old chats don't all turn into "missed" */
    function callsSince() { try { var s = +localStorage.getItem('zaply_calls_since'); if (!s) { s = Date.now(); localStorage.setItem('zaply_calls_since', String(s)); } return s; } catch (e) { return 0; } }
    function callEntry(key) { return callLog().filter(function (x) { return x.key === key; })[0]; }
    function logCall(e) {
      var a = callLog(), i = -1;
      for (var k = 0; k < a.length; k++) if (a[k].key === e.key) { i = k; break; }
      if (i > -1) a[i] = Object.assign(a[i], e); else a.push(e);
      a.sort(function (x, y) { return y.at - x.at; });
      try { localStorage.setItem(CALLS_KEY, JSON.stringify(a.slice(0, 200))); } catch (x) {}
      if (!$('paneCalls').classList.contains('hidden')) renderCalls();
    }
    function setCallStatus(key, status) { var e = key && callEntry(key); if (e && e.status === 'ringing') logCall({ key: key, status: status }); }
    function fmtWhen(t) {
      var d = new Date(t), n = new Date(), y = new Date(n.getTime() - 864e5), hm = hhmm(t);
      function same(a, b) { return a.toDateString() === b.toDateString(); }
      return same(d, n) ? hm : same(d, y) ? 'Yesterday, ' + hm : d.getDate() + ' ' + MONTHS[d.getMonth()] + ', ' + hm;
    }
    function zCallBind2() {
        /* ---------- call log (Calls tab) ---------- */
      CALLS_KEY = 'zaply_calls';
      curCall = null;
      pendingKey = null;
      callsSince();
      callFilt = 'all';
    }

    /* ---------- part 3 of 3 (was lines 4386-4568 of the main script) ---------- */
    var rang, pendingCall, co, cvTimer, cvT0, ringT, pendingWho, icStream, PERSON;
    function callBack(c) {
      openThread({ phone: c.phone, name: savedName(c.phone) || c.name || '' });
      setTimeout(function () { startCall(!!c.video); }, 350);
    }
    function renderCalls() {
      var box = $('callList'); box.innerHTML = '';
      var a = callLog().filter(function (c) { return callFilt === 'all' || c.status === 'missed'; });
      if (!a.length) { box.appendChild(mk('div', 'empty', callFilt === 'missed' ? 'No missed calls.' : 'No calls yet. Calls you make or receive in Zanply will show up here.')); return; }
      a.forEach(function (c) {
        var missed = c.status === 'missed', nm = savedName(c.phone) || c.name || c.phone, noun = c.video ? 'video call' : 'call';
        var label = c.dir === 'out' ? (c.status === 'answered' ? 'Outgoing ' + noun : 'No answer')
          : c.status === 'declined' ? 'Declined' : missed ? 'Missed ' + noun : 'Incoming ' + noun;
        var r = mk('div', 'row'); r.appendChild(avatar({ name: nm, phone: c.phone }));
        var mid = mk('div', 'mid'); mid.appendChild(mk('b', missed ? 'miss' : '', nm));
        mid.appendChild(mk('span', missed ? 'miss' : '', (c.dir === 'out' ? '↗ ' : '↙ ') + label + (c.dur ? ' · ' + fmtDur(c.dur) : '') + ' · ' + fmtWhen(c.at)));
        r.appendChild(mid);
        var cb = mk('button', 'cb'); cb.setAttribute('aria-label', 'Call back');
        cb.innerHTML = c.video ? '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>'
          : '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="' + PIC.phone + '"/></svg>';
        cb.addEventListener('click', function (e) { e.stopPropagation(); callBack(c); });
        r.appendChild(cb);
        r.addEventListener('click', function () { openThread({ phone: c.phone, name: savedName(c.phone) || c.name || '' }); });
        box.appendChild(r);
      });
    }
    function isCallMsg(b) { return typeof b === 'string' && b.indexOf('__call__') === 0; }
    function callApi(video) {
      return apiFetch('/call', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: getToken(), video: !!video }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Could not start the call'); return j; }); });
    }
    function loadDaily(cb) {
      if (window.DailyIframe) return cb();
      var s = document.createElement('script'); s.src = 'https://unpkg.com/@daily-co/daily-js'; s.onload = cb;
      s.onerror = function () { toast('Could not load calls. Check your internet'); closeOv(); };
      document.head.appendChild(s);
    }
    function others() { return co ? Object.keys(co.participants()).filter(function (k) { return k !== 'local'; }).length : 0; }
    function callOn() {
      clearTimeout(ringT); if (cvTimer || !others()) return; cvT0 = Date.now(); if (curCall && !curCall.t0) curCall.t0 = cvT0;
      cvTimer = setInterval(function () { var s = Math.floor((Date.now() - cvT0) / 1000); $('cvStat').textContent = ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2); }, 1000);
    }
    function onTrack(e) {
      var tr = e.track, p = e.participant; if (!tr || !p) return; var ms = new MediaStream([tr]);
      if (tr.kind === 'video') {
        var v = p.local ? $('cvLocal') : $('cvRemote'); v.srcObject = ms;
        if (!p.local) { v.classList.remove('hidden'); $('cvLocal').classList.add('pip'); $('cvAv').classList.add('hidden'); }
      } else if (!p.local) { $('cvAudio').srcObject = ms; }
      callOn();
    }
    function endCall() {
      clearTimeout(ringT); clearInterval(cvTimer); cvTimer = null;
      if (curCall) {
        var dur = curCall.t0 ? Math.round((Date.now() - curCall.t0) / 1000) : 0;
        logCall({ key: curCall.key, status: dur ? 'answered' : (curCall.out ? 'noanswer' : 'missed'), dur: dur }); curCall = null;
      }
      if (co) { try { co.leave(); co.destroy(); } catch (e) {} co = null; }
      ['cvLocal', 'cvRemote'].forEach(function (i) { $(i).srcObject = null; }); $('cvAudio').srcObject = null;
      $('callView').classList.add('hidden');
    }
    function callIcons() {
      [['aSpk', 'cvSpk'], ['aVid', 'cvVid'], ['aMute', 'cvMute'], ['aMore', 'cvMore'], ['aAdd', 'cvAdd'], ['aEnd', 'cvEnd']].forEach(function (p) { if (!$(p[0]).firstChild) $(p[0]).innerHTML = $(p[1]).innerHTML; });
    }
    function openCall(url, video, who, caller, logKey) {
      who = who || {}; pushOv(endCall); callIcons();
      curCall = logKey ? { key: logKey, out: !!caller, t0: 0 } : null;
      setAv($('cvAv'), who); $('cvAv').classList.remove('hidden'); $('cvName').textContent = who.name || who.phone || '';
      $('cvStat').textContent = caller ? 'Calling' : 'Connecting'; $('cvRemote').classList.add('hidden'); $('cvLocal').classList.remove('pip');
      $('callView').className = video ? 'cvvid' : 'cvaud'; $('aMute').classList.remove('on');
      $('cvVid').classList.toggle('on', false); $('cvMute').classList.remove('on'); $('callView').classList.remove('hidden');
      loadDaily(function () {
        co = window.DailyIframe.createCallObject();
        co.on('track-started', onTrack).on('participant-joined', callOn).on('joined-meeting', callOn)
          .on('participant-left', function (e) { if (e.participant && !e.participant.local) closeOv(); })
          .on('error', function () { toast('Call failed'); closeOv(); });
        co.join((function () { var o = { url: url, startVideoOff: !video }; if (stSet().lessData) o.sendSettings = { video: { maxQuality: 'low' } }; return o; })()).catch(function () { toast('Could not join the call'); closeOv(); });
        if (caller) ringT = setTimeout(function () { if (!others()) { toast('No answer'); closeOv(); } }, 45000);
      });
    }
    function startCall(video) {
      if (!openWith) return;
      if (!navigator.onLine) return toast('No internet connection');
      toast('Calling\u2026'); var to = openWith, who = openUser;
      callApi(video).then(function (j) {
        return chatCall('send', { to: to, body: '__call__' + JSON.stringify({ u: j.url, v: video ? 1 : 0 }) }).then(function () {
          var key = 'o' + Date.now() + Math.random().toString(36).slice(2, 6);
          logCall({ key: key, phone: to, name: (who && who.name) || '', dir: 'out', video: !!video, at: Date.now(), status: 'noanswer', dur: 0 });
          openCall(j.url, video, who, true, key);
        });
      }).catch(function (e) { toast(e && e.offline ? 'No internet connection' : (e.message || 'Could not start the call')); });
    }
    function ringFor(body, at, who) {
      if (rang[body]) return;
      var d; try { d = JSON.parse(body.slice(8)); } catch (e) { return; }
      who = who || {}; var t = new Date(at).getTime();
      if (Date.now() - t > 45000) { /* too old to ring: it came in while the app was closed, so it is a missed call */
        rang[body] = 1;
        var old = callEntry(body);
        if (who.phone && t >= callsSince() && (!old || old.status === 'ringing'))
          logCall({ key: body, phone: who.phone, name: who.name || '', dir: 'in', video: !!d.v, at: t, status: 'missed', dur: 0 });
        return;
      }
      rang[body] = 1; pendingCall = d; pendingKey = body; pendingWho = who;
      if (who.phone) logCall({ key: body, phone: who.phone, name: who.name || '', dir: 'in', video: !!d.v, at: t, status: 'ringing', dur: 0 });
      showIncoming(d, who);
      try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) {}
      setTimeout(function () { if (pendingCall === d) { pendingCall = null; hideIncoming(); setCallStatus(body, 'missed'); } }, 40000);
    }
    function stopIcCam() {
      if (icStream) { icStream.getTracks().forEach(function (t) { t.stop(); }); icStream = null; }
      $('icVid').srcObject = null; $('icVid').classList.add('hidden');
    }
    function hideIncoming() { $('incoming').classList.add('hidden'); stopIcCam(); stopAudio(); try { window.ZanplyNative && ZanplyNative.ringStop(); } catch (e) {} }
    function fmtPhone(ph) {
      var c = countryOf(ph), d = (ph || '').replace(/\D/g, '');
      return c ? '+' + c.code + ' ' + d.slice(c.code.length).replace(/^(\d{3})(\d+)$/, '$1 $2') : (ph || '');
    }
    function showIncoming(d, who) {
      try { callFx(); } catch (e) {}
      var c = countryOf(who.phone), sn = savedName(who.phone), nm = sn || who.name || '';
      $('icNum').textContent = fmtPhone(who.phone) || nm || 'Unknown number';
      $('icWho').textContent = nm ? '~ ' + nm : '';
      $('icMeta').textContent = [c ? c.name : '', sn ? 'In your contacts' : 'Not a contact'].filter(Boolean).join(' \u2022 ');
      var av = $('icAv');
      if (nm) setAv(av, { name: nm, phone: who.phone }); else { av.innerHTML = PERSON; av.style.background = '#3b1b2b'; }
      $('icNo').innerHTML = $('cvEnd').innerHTML;
      $('icYes').innerHTML = (d.v ? $('thVideo') : $('thAudio')).innerHTML;
      $('incoming').className = d.v ? 'icvid' : 'icaud';
      $('icVidOff').classList.toggle('hidden', !d.v); $('icVidOffT').textContent = 'Turn off your video';
      stopIcCam();
      if (d.v && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false }).then(function (st) {
          if (pendingCall !== d) { st.getTracks().forEach(function (t) { t.stop(); }); return; }
          icStream = st; $('icVid').srcObject = st; $('icVid').classList.remove('hidden');
        }).catch(function () {});
      }
    }
    function acceptIncoming() { var d = pendingCall, k = pendingKey; pendingCall = null; hideIncoming(); if (d) openCall(d.u, d.v, pendingWho, false, k); }
    function zCallBind3() {
      [['cfAll', 'all'], ['cfMissed', 'missed']].forEach(function (f) {
      $(f[0]).addEventListener('click', function () {
        callFilt = f[1];
        [['cfAll', 'all'], ['cfMissed', 'missed']].forEach(function (g) { $(g[0]).classList.toggle('active', g[1] === callFilt); });
        renderCalls();
      });
    });
      rang = {};
      pendingCall = null;
      co = null;
      cvTimer = null;
      cvT0 = 0;
      ringT = null;
      pendingWho = null;
      icStream = null;
      PERSON = '<svg viewBox="0 0 24 24" width="62%" height="62%" fill="#ff7eb3"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>';
      $('icVidOff').addEventListener('click', function () {
      if (!icStream) return;
      var tr = icStream.getVideoTracks()[0]; if (!tr) return;
      tr.enabled = !tr.enabled; $('icVid').classList.toggle('hidden', !tr.enabled);
      $('icVidOffT').textContent = tr.enabled ? 'Turn off your video' : 'Turn on your video';
    });
      $('icNo').addEventListener('click', function () { pendingCall = null; hideIncoming(); setCallStatus(pendingKey, 'declined'); });
      (function () {
      var y0 = null, moved = false, btn = $('icYes');
      btn.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; moved = false; }, { passive: true });
      btn.addEventListener('touchmove', function (e) {
        if (y0 == null) return; var dy = e.touches[0].clientY - y0;
        if (dy < -6) { moved = true; btn.style.transform = 'translateY(' + Math.max(dy, -160) + 'px)'; }
      }, { passive: true });
      btn.addEventListener('touchend', function (e) {
        var dy = y0 == null ? 0 : e.changedTouches[0].clientY - y0; btn.style.transform = ''; y0 = null;
        if (dy < -90) { e.preventDefault(); acceptIncoming(); }
      });
      btn.addEventListener('click', function () { if (moved) { moved = false; return; } acceptIncoming(); });
    })();
      $('icMsg').addEventListener('click', function () {
      var w = pendingWho; pendingCall = null; hideIncoming(); setCallStatus(pendingKey, 'declined');
      if (w && w.phone) openThread({ phone: w.phone, name: w.name || '' });
    });
      $('cvEnd').addEventListener('click', closeOv);
      $('cvMute').addEventListener('click', function () { if (!co) return; var on = co.localAudio(); co.setLocalAudio(!on); this.classList.toggle('on', on); });
      $('cvVid').addEventListener('click', function () { if (!co) return; var on = co.localVideo(); co.setLocalVideo(!on); this.classList.toggle('on', on); });
      $('cvFlip').addEventListener('click', function () { if (co) co.cycleCamera().catch(function () {}); });
      $('cvSpk').addEventListener('click', function () { toast('Use your volume buttons to change loudness'); });
      ['cvAdd', 'cvFx', 'cvMore'].forEach(function (i) { $(i).addEventListener('click', function () { toast('Coming soon'); }); });
      $('aEnd').addEventListener('click', closeOv);
      $('aMute').addEventListener('click', function () { if (!co) return; var on = co.localAudio(); co.setLocalAudio(!on); this.classList.toggle('on', on); $('cvMute').classList.toggle('on', on); });
      $('aVid').addEventListener('click', function () { if (!co) return; co.setLocalVideo(true); $('callView').className = 'cvvid'; });
      $('aSpk').addEventListener('click', function () { toast('Use your volume buttons to change loudness'); });
      ['aMore', 'aShare', 'aAdd', 'aMin'].forEach(function (i) { $(i).addEventListener('click', function () { toast('Coming soon'); }); });
    }

/* ---------- Screen markup ----------
   The HTML of this feature's screens. index.html calls zCallHtml(n) at the exact place each screen sits in the page,
   and the markup is written there while the page is being parsed, so the page is built exactly as before. */
var ZCALL_HTML = [
/* callView */ String.raw`<div id="callView" class="hidden"><video id="cvRemote" autoplay playsinline class="hidden"></video><video id="cvLocal" autoplay playsinline muted></video><audio id="cvAudio" autoplay playsinline></audio>
    <div class="av big" id="cvAv"></div>
    <div id="cvTop"><b id="cvName" style="font-size:18px"></b><div id="cvStat">Calling</div></div>
    <button class="cvb aui amin" id="aMin" aria-label="Minimize"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M22 3.41 16.71 8.7 20 12h-8V4l3.29 3.29L20.59 2 22 3.41zM3.41 22l5.29-5.29L12 20v-8H4l3.29 3.29L2 20.59 3.41 22z"/></svg></button>
    <button class="cvb aui aadd" id="aAdd" aria-label="Add person"></button>
    <div id="aPanel" class="aui">
      <div class="ab"><button class="cvb" id="aSpk" aria-label="Speaker"></button><span>Speaker</span></div>
      <div class="ab"><button class="cvb" id="aVid" aria-label="Video"></button><span>Video</span></div>
      <div class="ab"><button class="cvb" id="aMute" aria-label="Mute"></button><span>Mute</span></div>
      <div class="ab"><button class="cvb" id="aMore" aria-label="More"></button><span>More</span></div>
      <div class="ab"><button class="cvb" id="aShare" aria-label="Share"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M16 5l-1.42 1.42-1.59-1.59V16h-1.98V4.83L9.42 6.42 8 5l4-4 4 4zm4 5v11c0 1.1-.9 2-2 2H6c-1.11 0-2-.9-2-2V10c0-1.11.89-2 2-2h3v2H6v11h12V10h-3V8h3c1.1 0 2 .89 2 2z"/></svg></button><span>Share</span></div>
      <div class="ab"><button class="cvb" id="aEnd" aria-label="End"></button><span>End</span></div>
    </div>
    <div id="cvSide"><button class="cvb" id="cvAdd"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" ><path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg></button><button class="cvb" id="cvFlip"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" ><path d="M12 6v3l4-4-4-4v3c-4.42 0-8 3.58-8 8 0 1.57.46 3.03 1.24 4.26L6.7 14.8A5.87 5.87 0 0 1 6 12c0-3.31 2.69-6 6-6zm6.76 1.74L17.3 9.2c.44.84.7 1.79.7 2.8 0 3.31-2.69 6-6 6v-3l-4 4 4 4v-3c4.42 0 8-3.58 8-8 0-1.57-.46-3.03-1.24-4.26z"/></svg></button><button class="cvb" id="cvFx"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" ><path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg></button></div>
    <div id="cvBar"><button class="cvb" id="cvMore"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" ><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button><button class="cvb" id="cvVid"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" ><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg></button><button class="cvb on" id="cvSpk"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" ><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg></button><button class="cvb" id="cvMute"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" ><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/></svg></button><button class="cvb" id="cvEnd"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" style="transform:rotate(135deg)"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg></button></div></div>`,
/* incoming */ String.raw`<div id="incoming" class="hidden icaud">
    <video id="icVid" class="hidden" autoplay muted playsinline></video><div class="ic-shade"></div>
    <div class="ic-top"><div id="icNum"></div><div id="icWho"></div><div id="icMeta"></div></div>
    <div class="ic-mid"><div class="av" id="icAv"></div>
      <button id="icVidOff" class="hidden"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.54-.18L19.73 21 21 19.73 3.27 2z"/></svg><span id="icVidOffT">Turn off your video</span></button></div>
    <div class="ic-bar">
      <div class="ic-b"><button id="icNo" class="rnd" style="background:#e5173f" aria-label="Decline"></button><span>Decline</span></div>
      <div class="ic-b"><button id="icYes" class="rnd" style="background:#1fa855" aria-label="Accept"></button><span>Swipe up to accept</span></div>
      <div class="ic-b"><button id="icMsg" class="rnd" style="background:#22282d" aria-label="Message"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/></svg></button><span>Message</span></div>
    </div></div>`
];
function zCallHtml(n) { document.write(ZCALL_HTML[n]); }
