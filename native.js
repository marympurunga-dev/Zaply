/* native.js - Android app bridge: the bridge used inside the Zanply Android app: native check, push token, ringtone and opening a chat from a notification.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zNativeBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules belong to this part. */

/* ===== native code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 2666-2703 of the main script) ---------- */
    var toneRef;
    function N0() { return !!window.ZanplyNative; }
    function openChatWith(phone) {
      if (!phone) return;
      if (isGroupId(phone)) { var gc = allChats.filter(function (c) { return c.phone === phone; })[0] || {}; return openThread({ phone: phone, name: gc.name || 'Group', group: true }); }
      chatCall('start', { phone: phone }).then(function (r) { openThread(r.user); }).catch(function () {});
    }
    /* ---------- Android app bridge (only active inside the Zanply Android app) ---------- */
    function nativeCheck() {
      var N = window.ZanplyNative; if (!N || !getToken()) return;
      try {
        var a = N.takeAnswer();
        if (a) { var o = JSON.parse(a), d = JSON.parse(String(o.body).slice(8)); rang[o.body] = 1; openCall(d.u, d.v, { phone: o.phone, name: o.name || '' }, false, o.body); }
      } catch (e) {}
      try { var c = N.takeOpenChat(); if (c) openChatWith(c); } catch (e) {}
      try { JSON.parse((N.takeRead && N.takeRead()) || '[]').forEach(function (ph) { markSeen(ph); }); renderChats(); } catch (e) {}
    }
    function nChan() { try { return (window.ZanplyNative && ZanplyNative.channelId && ZanplyNative.channelId()) || ''; } catch (e) { return ''; } }
    function nativeInit() {
      var N = window.ZanplyNative; if (!N) return;
      pushPrefs(); pushSession();
      try { var t = N.fcmToken(); if (t) window.onFcmToken(t); } catch (e) {}
      try { JSON.parse(N.handled() || '[]').forEach(function (b) { rang[b] = 1; }); } catch (e) {}
      setTimeout(nativeCheck, 700);
    }
    function zNativeBind1() {
      if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', function (e) {
        if (e.data && e.data.openChat) openChatWith(e.data.openChat);
      });
    }
      window.zNativeCheck = nativeCheck;
      window.onFcmToken = function (t) { if (t && getToken()) chatCall('fcmreg', { ftoken: t, chan: nChan() }).catch(function () {}); };
      toneRef = null;
      window.onToneChosen = function () {
      try { var t = ZanplyNative.fcmToken(); if (t) window.onFcmToken(t); } catch (e) {}
      try { if (toneRef) toneRef(); } catch (e) {}
      toast('Notification tone changed', true);
    };
    }
