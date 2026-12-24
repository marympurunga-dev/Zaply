/* notifications.js - Notifications: message, group and call tones, custom tones, mute, and the sounds the app plays, plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zNotificationsBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules in this part: any styles it needs are written by the code below when it runs. */

/* ===== notifications code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 3699-3943 of the main script) ---------- */
    var TONE_OPTS, POP_OPTS, LIGHT_OPTS, VIB_OPTS, RING_OPTS, VIB_PAT, TONES, TONE_TYPE, ZDB, AUDURL, CURAUD, AC, PARTS, lastAtMap;
    /* recorded tones: put audio files in /tones and /ringtones, then list them in list.json inside each folder */
    function loadTonePacks() {
      [['/tones/', TONE_OPTS], ['/ringtones/', RING_OPTS]].forEach(function (p) {
        fetch(p[0] + 'list.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : []; }).then(function (arr) {
          if (!Array.isArray(arr)) return; var add = [];
          arr.forEach(function (o) { if (!o || !o.file || !o.name) return; var id = 'f:' + p[0] + String(o.file).replace(/^\/+/, ''); if (!p[1].some(function (x) { return x[0] === id; })) add.push([id, String(o.name)]); });
          Array.prototype.splice.apply(p[1], [0, 0].concat(add));
        }).catch(function () {});
      });
    }
    function tfKey(id) { return id && id.indexOf('file:') === 0 ? 'zaply_tf_' + id.slice(5) : ''; }
    function zdb() {
      return new Promise(function (res, rej) {
        if (ZDB) return res(ZDB);
        try { var q = indexedDB.open('zanply-audio', 1); q.onupgradeneeded = function () { q.result.createObjectStore('a'); }; q.onsuccess = function () { ZDB = q.result; res(ZDB); }; q.onerror = function () { rej(q.error); }; } catch (e) { rej(e); }
      });
    }
    function zdbPut(k, blob) { return zdb().then(function (d) { return new Promise(function (res, rej) { var t = d.transaction('a', 'readwrite'); t.objectStore('a').put(blob, k); t.oncomplete = function () { res(); }; t.onerror = function () { rej(t.error); }; }); }); }
    function zdbGet(k) { return zdb().then(function (d) { return new Promise(function (res, rej) { var r = d.transaction('a').objectStore('a').get(k); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }); }
    function stopAudio() { if (CURAUD) { try { CURAUD.pause(); } catch (e) {} CURAUD = null; } }
    function playCustom(key, loop, maxSec) {
      stopAudio();
      var go = function (url) {
        var a = new Audio(url); a.loop = !!loop; CURAUD = a; a.play().catch(function () {});
        setTimeout(function () { if (CURAUD === a) stopAudio(); }, (maxSec || 6) * 1000);
      };
      if (AUDURL[key]) return go(AUDURL[key]);
      zdbGet(key).then(function (b) { if (b) { AUDURL[key] = URL.createObjectURL(b); go(AUDURL[key]); } }).catch(function () {});
    }
    function pickAudioFile(key, done) {
      var f = $('fileAudio'); f.value = '';
      try { localStorage.setItem('zaply_pickwait', String(Date.now())); } catch (e) {}
      f.onchange = function () {
        toast('File chosen: ' + ((f.files && f.files[0] && f.files[0].name) || 'none'), false, 3000);
        try { localStorage.removeItem('zaply_pickwait'); } catch (e) {}
        var fl = f.files && f.files[0]; if (!fl) return;
        if (!/^audio\//.test(fl.type || '') && !/\.(mp3|m4a|aac|ogg|oga|opus|wav|amr|flac|mp4|3gp|webm|mid|midi)$/i.test(fl.name || '')) return toast('That is not a sound file. Pick an .mp3, .m4a, .ogg or .wav file.', false, 6000);
        if (fl.size > 80000000) return toast('That file is too big (max 80 MB).', false, 6000);
        toast('Saving ' + (fl.name || 'audio') + '\u2026');
        zdbPut('zaply_tf_' + key, fl).then(function () {
          delete AUDURL['zaply_tf_' + key];
          lsSet('zaply_tf_' + key, { n: fl.name || 'Audio' }); nsave(key, 'file:' + key); toast('Audio set', true); done && done();
        }).catch(function (e) { toast('Could not save that audio: ' + ((e && (e.name || e.message)) || 'storage error'), false, 8000); });
      };
      f.click();
    }
    function withCustom(opts, key) { var o = opts.concat([['file:' + key, 'Custom audio' + ((lsGet('zaply_tf_' + key, null) || {}).n ? ' (' + lsGet('zaply_tf_' + key, null).n + ')' : '')], ['__file', 'Choose audio from files\u2026'], ['none', 'Silent']]); return o; }
    function openTonePicker(title, key, base, done, ring) {
      zOpenPage(title, function (b) {
        var rows = [];
        function mark() { rows.forEach(function (r) { r._ck.textContent = r._id === nset()[key] ? '\u2713' : ''; }); }
        function row(host, id, label, canPlay, custom) {
          var r = mk('div', 'zir'); r.style.cssText = 'display:flex;align-items:center;gap:14px;cursor:pointer';
          var pl = mk('button', '', '\u25b6'); pl.style.cssText = 'width:44px;height:44px;border-radius:22px;border:1px solid rgba(128,128,128,.5);background:none;color:var(--acc,#21c063);font-size:16px;flex:none;padding:0;opacity:' + (canPlay ? 1 : .35);
          var t = mk('div', 'zt', label); t.style.flex = '1'; var ck = mk('span'); ck.style.cssText = 'color:var(--acc,#21c063);font-size:22px;font-weight:700';
          pl.addEventListener('click', function (e) { e.stopPropagation(); if (canPlay) playTone(id, 1); });
          r.addEventListener('click', function () {
            if (id === 'file:' + key && !lsGet('zaply_tf_' + key, null)) return pickAudioFile(key, function () { mark(); done && done(); });
            nsave(key, id); mark(); done && done(); if (canPlay) playTone(id, 1);
          });
          r.appendChild(pl); r.appendChild(t); r.appendChild(ck); r._id = id; r._ck = ck; rows.push(r); host.appendChild(r); return r;
        }
        b.appendChild(mk('div', 'zsec', ring ? 'Standard ringtones' : 'Standard tones'));
        var host = mk('div'), more = [], cur = nset()[key]; b.appendChild(host);
        row(host, 'none', 'None', false);
        base.forEach(function (o, i) { var r = row(host, o[0], o[1], true); if (i >= 5) { r.style.display = 'none'; more.push(r); } });
        if (more.some(function (r) { return r._id === cur; })) more.forEach(function (r) { r.style.display = 'flex'; });
        else { var sa = mk('button', '', 'See all'); sa.style.cssText = 'margin:12px 20px;width:auto;padding:12px 26px;border-radius:26px;color:var(--acc,#21c063)'; sa.addEventListener('click', function () { more.forEach(function (r) { r.style.display = 'flex'; }); sa.remove(); }); b.appendChild(sa); }
        b.appendChild(mk('div', 'zsec', 'Your audio'));
        var mine = mk('div'); b.appendChild(mine); var f0 = lsGet('zaply_tf_' + key, null);
        if (f0) row(mine, 'file:' + key, 'Custom audio (' + (f0.n || 'file') + ')', true);
        var ch = mk('button', 'zir'); ch.appendChild(mk('div', 'zt', 'Choose audio from files\u2026')); ch.addEventListener('click', function () { pickAudioFile(key, function () { done && done(); closeOv(); setTimeout(function () { openTonePicker(title, key, base, done, ring); }, 80); }); }); b.appendChild(ch);
        mark();
      });
    }
    function nset() {
      var d = { tones: true, reminders: true, m_tone: 'brightline', m_vib: 'default', m_high: true, m_react: true, g_tone: 'brightline', g_vib: 'default', g_high: true, g_react: true, c_ring: 'brightline', c_vib: 'default', s_tone: 'brightline', s_vib: 'default', s_high: true, s_react: true, badge: true };
      var s = lsGet('zaply_notif', {}); for (var k in s) d[k] = s[k]; return d;
    }
    function pushPrefs() { try { if (window.ZanplyNative && ZanplyNative.setPrefs) ZanplyNative.setPrefs(JSON.stringify(nset())); } catch (e) {} }
    function pushSession() { try { if (window.ZanplyNative && ZanplyNative.setSession) ZanplyNative.setSession(getToken() || '', (typeof APIS !== 'undefined' && APIS[0]) || ''); } catch (e) {} }
    /* ---------- Mute (per chat). Inside the Android app the list lives in the app, so the notification's Mute button and this screen share it. ---------- */
    function muteMap() {
      var N = window.ZanplyNative;
      if (N && N.mutes) { try { var nm = JSON.parse(N.mutes() || '{}'); if (nm && typeof nm === 'object') { lsSet('zaply_mutes', nm); return nm; } } catch (e) {} }
      var m = lsGet('zaply_mutes', {}); return m && typeof m === 'object' ? m : {};
    }
    function muteUntil(ph) { var u = Number(muteMap()[ph]) || 0; return u > Date.now() ? u : 0; }
    function isMuted(ph) { return muteUntil(ph) > 0; }
    function setMute(ph, until) {
      var on = until > Date.now(), m = lsGet('zaply_mutes', {}); if (!m || typeof m !== 'object') m = {};
      if (on) m[ph] = until; else delete m[ph];
      lsSet('zaply_mutes', m);
      try { if (window.ZanplyNative && ZanplyNative.setMute) ZanplyNative.setMute(ph, on ? String(until) : '0'); } catch (e) {}
      try { syncSWPrefs(); } catch (e) {}
    }
    function muteChoose(c) {
      var H = 3600000, DAY = 24 * H;
      function go(ms, label) { return [label, function () { setMute(c.phone, Date.now() + ms); renderChats(); toast('Muted ' + (ms > 3650 * DAY ? 'always' : 'for ' + label.toLowerCase()), true); }]; }
      zsheet('Mute notifications', [go(8 * H, '8 hours'), go(7 * DAY, '1 week'), go(36500 * DAY, 'Always')]);
    }
    function nsave(k, v) { var s = nset(); s[k] = v; lsSet('zaply_notif', s); syncSWPrefs(); pushPrefs(); if (k === 'badge') { try { updateCounts(); } catch (e) {} } }
    function syncSWPrefs() {
      try {
        var n = nset(), o = { vib: VIB_PAT[n.m_vib] || VIB_PAT['default'], silent: false, popup: n.m_pop || 'always', muted: muteMap() };
        if (window.caches) caches.open('zanply-prefs').then(function (c) { return c.put('/__prefs', new Response(JSON.stringify(o), { headers: { 'Content-Type': 'application/json' } })); }).catch(function () {});
      } catch (e) {}
    }
    function actx() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (C) { try { AC = new C(); } catch (e) {} } } if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e) {} } return AC; }
    function playTone(id, loops) {
      if (!id || id === 'none') return;
      if (id.indexOf('f:') === 0) { try { var ra = new Audio(id.slice(2)); ra.play().catch(function () {}); } catch (e) {} return; }
      if (tfKey(id)) { playCustom(tfKey(id), loops === 'ring', loops === 'ring' ? 40 : 6); return; }
      var c = actx(); if (!c) return; var t = c.currentTime + .02, seq = TONES[id] || TONES.brightline, ty = TONE_TYPE[id] || 'sine', pa = PARTS[ty] || [[1, 1]];
      for (var l = 0; l < (loops || 1); l++) {
        seq.forEach(function (n) {
          var len = ty === 'bell' || ty === 'glass' ? Math.max(n[1] * 3.2, .5) : (ty === 'marimba' ? Math.max(n[1] * 2, .3) : n[1]);
          pa.forEach(function (p) {
            var o = c.createOscillator(), g = c.createGain(); o.type = PARTS[ty] ? 'sine' : ty; o.frequency.value = n[0] * p[0];
            g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2 * p[1], t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
            o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + len + .03);
          });
          t += n[1] * .9;
        });
        t += .6;
      }
    }
    function buzz(kind) { try { if (navigator.vibrate) navigator.vibrate(VIB_PAT[kind] || VIB_PAT['default']); } catch (e) {} }
    function incomingFx(group, ph) {
      var n = nset(); if (document.hidden) return; if (ph && isMuted(ph)) return;
      if (window.ZanplyNative) { try { if (n.tones) { if (ZanplyNative.notifSoundFor) ZanplyNative.notifSoundFor(group ? 'g' : 'm'); else ZanplyNative.notifSound(); } } catch (e) {} buzz(group ? n.g_vib : n.m_vib); return; }
      if (n.tones) playTone(group ? n.g_tone : n.m_tone);
      buzz(group ? n.g_vib : n.m_vib);
    }
    function outgoingFx() {}
    function callFx() {
      var n = nset(); buzz(n.c_vib);
      if (window.ZanplyNative) { try { ZanplyNative.ringStart(); } catch (e) {} return; }
      if (n.tones && n.c_ring && n.c_ring !== 'none') { if (tfKey(n.c_ring)) playTone(n.c_ring, 'ring'); else { playTone(n.c_ring, 3); } }
    }
    function chatListFx(chats) {
      var first = !lastAtMap; lastAtMap = lastAtMap || {};
      chats.forEach(function (c) {
        var t = new Date(c.at).getTime(), p = lastAtMap[c.phone]; lastAtMap[c.phone] = t;
        if (first || p == null || t <= p || c.mine || c.phone === openWith || isCallMsg(c.last)) return;
        if (isArchived(c) && chatSet().keepArch) return; incomingFx(!!c.group, c.phone);
      });
    }
    function openNotif() {
      zOpenPage('Notifications', function (b) {
        function sw(title, desc, key) { zswitchRow(b, title, desc, !!nset()[key], function (v) { nsave(key, v); }); }
        function tone(title, key, opts) {
          if (window.ZanplyNative) {
            var kind = key === 'm_tone' ? 'm' : key === 'g_tone' ? 'g' : key === 'c_ring' ? 'c' : '';
            if (kind && ZanplyNative.pickToneFor) zoptRow(b, title, function () { try { return ZanplyNative.toneNameFor(kind); } catch (e) { return 'Default'; } }, function (ref) { toneRef = ref; try { ZanplyNative.pickToneFor(kind); } catch (e) {} });
            return;
          }
          var base = opts || TONE_OPTS;
          zoptRow(b, title, function () { return labOf(withCustom(base, key), nset()[key]); }, function (ref) {
            openTonePicker(title, key, base, ref, base === RING_OPTS);
          });
        }
        function vib(key) { zoptRow(b, 'Vibrate', function () { return labOf(VIB_OPTS, nset()[key]); }, function (ref) { zpick('Vibrate', VIB_OPTS, nset()[key], function (v) { nsave(key, v); buzz(v); ref(); }); }); }
        function opt2(title, key, opts) { zoptRow(b, title, function () { return labOf(opts, nset()[key] || opts[0][0]); }, function (ref) { zpick(title, opts, nset()[key] || opts[0][0], function (v) { nsave(key, v); ref(); }); }); }
        function na(title) { zoptRow(b, title, function () { return 'Not available'; }, null, true); }
        b.appendChild(mk('div', 'zsec', 'Sounds and alerts'));
        sw('Conversation tones', 'Play sounds for incoming and outgoing messages and calls', 'tones');
        sw('Reminders', 'Get occasional reminders about messages, calls or status updates you haven\u2019t seen', 'reminders');
        b.appendChild(mk('div', 'zsep')); b.appendChild(mk('div', 'zsec', 'Messages'));
        tone('Notification tone', 'm_tone'); vib('m_vib'); opt2('Popup notification', 'm_pop', POP_OPTS); opt2('Light', 'm_light', LIGHT_OPTS);
        sw('Use high priority notifications', 'Show previews of notifications at the top of the screen', 'm_high');
        sw('Reaction notifications', 'Show notifications for reactions to messages you send', 'm_react');
        b.appendChild(mk('div', 'zsep')); b.appendChild(mk('div', 'zsec', 'Groups'));
        tone('Notification tone', 'g_tone'); vib('g_vib'); opt2('Popup notification', 'g_pop', POP_OPTS); opt2('Light', 'g_light', LIGHT_OPTS);
        sw('Use high priority notifications', 'Show previews of notifications at the top of the screen', 'g_high');
        sw('Reaction notifications', 'Show notifications for reactions to messages you send', 'g_react');
        b.appendChild(mk('div', 'zsep')); b.appendChild(mk('div', 'zsec', 'Calls'));
        tone('Ringtone', 'c_ring', RING_OPTS); vib('c_vib');
        b.appendChild(mk('div', 'zsep')); b.appendChild(mk('div', 'zsec', 'Status'));
        vib('s_vib');
        sw('Use high priority notifications', 'Show previews of notifications at the top of the screen', 's_high');
        sw('Reactions', 'Show notifications when you get likes on a status', 's_react');
        sw('App icon badge', 'Clears when you view all messages and calls', 'badge');
        
      });
    }
    function zNotificationsBind1() {
        /* ---------- Notifications ---------- */
      TONE_OPTS = [['brightline', 'Default (Brightline)'], ['chime', 'Chime'], ['pop', 'Pop'], ['ding', 'Ding'], ['drop', 'Drop']];
      POP_OPTS = [['always', 'Always show popup'], ['screenon', 'Only when screen is on'], ['off', 'No popup']];
      LIGHT_OPTS = [['white', 'White'], ['green', 'Green'], ['blue', 'Blue'], ['red', 'Red'], ['yellow', 'Yellow'], ['none', 'None']];
      VIB_OPTS = [['default', 'Default'], ['short', 'Short'], ['long', 'Long'], ['off', 'Off']];
      RING_OPTS = [['brightline', 'Default (Brightline)'], ['classic', 'Classic'], ['chime', 'Soft chime']];
      VIB_PAT = { off: [], short: [120], default: [200, 100, 200], long: [550, 150, 550] };
      TONES = { brightline: [[880, .09], [1318, .15]], chime: [[784, .1], [988, .1], [1175, .2]], pop: [[600, .05], [900, .08]], ding: [[1568, .28]], drop: [[1200, .06], [720, .06], [420, .13]], classic: [[800, .2], [600, .2], [800, .2], [600, .2]] };
      TONE_TYPE = {};
      (function () {
      var NM = ['Aurora', 'Bamboo', 'Bell tower', 'Bloom', 'Breeze', 'Bubble', 'Cascade', 'Coral', 'Crystal', 'Dawn', 'Echo', 'Ember', 'Fable', 'Firefly', 'Flute', 'Glow', 'Harp', 'Honey', 'Ivory', 'Jade', 'Kite', 'Lagoon', 'Lark', 'Lotus', 'Marimba', 'Meadow', 'Melody', 'Mist', 'Moon', 'Nimbus', 'Opal', 'Orbit', 'Pearl', 'Pebble', 'Piano', 'Pixel', 'Rain', 'Ripple', 'Sparkle', 'Spring', 'Starlight', 'Sunrise', 'Tulip', 'Twinkle', 'Zephyr'],
        SC = [523, 587, 659, 784, 880, 988, 1047, 1175, 1319, 1568], ST = [1, 2, -1, 3, 1, -2, 2, 1], WV = ['glass', 'marimba', 'triangle', 'sine'], WR = ['bell', 'marimba', 'glass', 'bell'];
      function mk2(i, long) {
        var n = (long ? 6 : 2) + (i % 4), at = (i * 3) % 6, d = .07 + (i % 3) * .035, seq = [];
        for (var k = 0; k < n; k++) { seq.push([SC[((at % SC.length) + SC.length) % SC.length], k === n - 1 ? d * 2.4 : d]); at += ST[(i + k) % ST.length]; }
        return seq;
      }
      NM.forEach(function (nm, i) { var id = 't' + (i + 6); TONES[id] = mk2(i, false); TONE_TYPE[id] = WV[i % 4]; TONE_OPTS.push([id, nm]); });
      NM.concat(['Alpine', 'Velvet']).forEach(function (nm, i) { var id = 'r' + (i + 4); TONES[id] = mk2(i + 2, true); TONE_TYPE[id] = WR[i % 4]; RING_OPTS.push([id, nm]); });
    })();
        /* space-style tones (original, made in code) */
      (function () {
      var AS = [
        ['a1', 'Astro', 'glass', [[523, .09], [659, .09], [784, .09], [1047, .09], [784, .09], [1047, .09], [1319, .34]]],
        ['a2', 'Astro Orbit', 'glass', [[880, .1], [1319, .1], [1760, .1], [1319, .1], [988, .1], [1319, .1], [1760, .1], [2093, .38]]],
        ['a3', 'Astro Pulse', 'bell', [[1047, .12], [1047, .12], [1568, .12], [1047, .12], [1568, .12], [2093, .4]]],
        ['a4', 'Cosmic', 'marimba', [[392, .1], [523, .1], [659, .1], [784, .1], [1047, .1], [1319, .1], [1568, .36]]],
        ['a5', 'Nebula', 'sine', [[659, .16], [988, .16], [1319, .16], [988, .16], [1319, .16], [1760, .5]]],
        ['a6', 'Comet', 'glass', [[2093, .07], [1760, .07], [1568, .07], [1319, .07], [1047, .07], [784, .07], [1047, .07], [1568, .4]]]
      ];
      AS.slice().reverse().forEach(function (x) { TONES[x[0]] = x[3]; TONE_TYPE[x[0]] = x[2]; TONE_OPTS.splice(1, 0, [x[0], x[1]]); RING_OPTS.splice(1, 0, [x[0], x[1]]); });
    })();
        /* public-domain melodies, played by the app itself */
      (function () {
      var N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
      function hz(n) { var m = /^([A-G])(#|b)?(\d)$/.exec(n), semi = N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0), midi = 12 * (+m[3] + 1) + semi; return Math.round(440 * Math.pow(2, (midi - 69) / 12) * 100) / 100; }
      function mel(str, d) { return str.split(' ').map(function (t) { var p = t.split(':'); return [hz(p[0]), (p[1] ? +p[1] : 1) * d]; }); }
      var SG = [
        ['m1', 'Ode to Joy', 'marimba', 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2'],
        ['m2', 'F\u00fcr Elise', 'glass', 'E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 C4 E4 A4 B4:2 E4 G#4 B4 C5:2'],
        ['m3', 'Twinkle', 'bell', 'C5 C5 G5 G5 A5 A5 G5:2 F5 F5 E5 E5 D5 D5 C5:2'],
        ['m4', 'Greensleeves', 'glass', 'A4 C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:2 A4 A4:1.5 G#4:.5 A4 B4:2 G#4 E4:2'],
        ['m5', 'Canon', 'marimba', 'F#5 E5 D5 C#5 B4 A4 B4 C#5 D5:2']
      ];
      SG.slice().reverse().forEach(function (x) { TONES[x[0]] = mel(x[3], x[0] === 'm1' || x[0] === 'm3' ? .26 : .22); TONE_TYPE[x[0]] = x[2]; TONE_OPTS.splice(1, 0, [x[0], x[1]]); RING_OPTS.splice(1, 0, [x[0], x[1]]); });
    })();
      TONE_TYPE.classic = 'bell';
      TONE_TYPE.chime = 'bell';
      TONE_TYPE.ding = 'bell';
      TONE_TYPE.brightline = 'glass';
      TONE_TYPE.drop = 'marimba';
      loadTonePacks();
        /* custom audio from the phone: stored in IndexedDB (no tiny localStorage limit), name kept in localStorage */
      ZDB = null;
      AUDURL = {};
      CURAUD = null;
        /* if Android closed the app while the file chooser was open, say so instead of failing silently */
      (function () { try { var w = +localStorage.getItem('zaply_pickwait'); if (w) { localStorage.removeItem('zaply_pickwait'); if (Date.now() - w < 300000) setTimeout(function () { toast('Android restarted Zanply while you were choosing the file. Please try again.'); }, 1500); } } catch (e) {} })();
      AC = null;
      PARTS = { bell: [[1, 1], [2.76, .45], [5.4, .2], [8.9, .08]], marimba: [[1, 1], [3.9, .3], [9.9, .1]], glass: [[1, 1], [2, .35], [3, .15]] };
      lastAtMap = null;
      setInterval(function () {
      if (!nset().reminders || document.hidden || $('appView').classList.contains('hidden')) return;
      var n = allChats.filter(function (c) { return !isArchived(c) && isUnread(c); }).length; if (n) toast('You have ' + n + ' unread ' + (n === 1 ? 'chat' : 'chats'));
    }, 20 * 60 * 1000);
    }
