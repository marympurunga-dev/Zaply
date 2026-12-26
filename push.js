/* push.js - Push notifications and diagnostics: push subscribe and unsubscribe, the notification and test buttons, and the Check notifications diagnostics.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zPushBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules belong to this part. */

/* ===== push code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 2531-2665 of the main script) ---------- */
    /* ---------- notifications ---------- */
    function b64ToU8(b) {
      var s = (b + '='.repeat((4 - b.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/');
      var r = atob(s), o = new Uint8Array(r.length);
      for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i);
      return o;
    }
    function notifStatus(msg, ok) {
      var b = $('btnNotif'); b.textContent = msg; b.classList.remove('hidden');
      if (ok) setTimeout(function () { b.classList.add('hidden'); }, 4000);
    }
    function subscribePush() {
      navigator.serviceWorker.ready.then(function (reg) {
        return chatCall('pushkey').then(function (r) {
          if (!r.key) throw new Error('Server has no push key. Add the 3 VAPID settings in Vercel, then redeploy.');
          return reg.pushManager.getSubscription().then(function (sub) {
            return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(r.key) });
          });
        }).then(function (sub) { return chatCall('subscribe', { sub: sub.toJSON() }); })
          .then(function () { notifStatus('\u2705 Notifications are on', true); });
      }).catch(function (e) { notifStatus('\u26A0 ' + (e && e.message ? e.message : 'Could not turn on notifications'), false); });
    }
    function unsubPush() {
      if (!('serviceWorker' in navigator)) return;
      navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); })
        .then(function (sub) { if (sub) return chatCall('unsubscribe', { endpoint: sub.endpoint }); })
        .catch(function () {});
    }
    function initPush() {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return;
      if (Notification.permission === 'granted') { subscribePush(); $('btnTest').classList.remove('hidden'); }
      else if (Notification.permission === 'default') $('btnNotif').classList.remove('hidden');
    }
    /* ---------- Check notifications: says exactly what is missing ---------- */
    function diagRun() {
      var out = $('diagOut'), N = window.ZanplyNative, L = [], todo = [];
      $('diagBox').classList.remove('hidden'); out.textContent = 'Checking\u2026';
      var ok = function (t) { L.push('\u2705 ' + t); }, bad = function (t, fix) { L.push('\u274C ' + t); if (fix) todo.push(fix); };
      var tasks = [chatCall('pushdiag').catch(function (e) { return { err: (e && e.message) || 'Could not reach the server' }; })];
      tasks.push(('serviceWorker' in navigator) ? navigator.serviceWorker.getRegistration().then(function (r) { return r || null; }).catch(function () { return null; }) : Promise.resolve(false));
      Promise.all(tasks).then(function (res) {
        var sv = res[0], reg = res[1], sub = null;
        return (reg && reg.pushManager ? reg.pushManager.getSubscription().catch(function () { return null; }) : Promise.resolve(null)).then(function (s) {
          sub = s;
          if (sv.err) { bad('Server: ' + sv.err, 'Check that the app is online and you are signed in.'); }
          if (N) {
            L.push('Running as: Android app');
            var ft = ''; try { ft = N.fcmToken() || ''; } catch (e) {}
            if (ft) ok('This phone has a Firebase token'); else bad('This phone has NO Firebase token', 'The Android app was built without Firebase (google-services.json) or Google Play services is missing on this phone. Fix this in the Android app build, not in Vercel.');
            if (!sv.err) {
              if (sv.fcm) ok('Server has Firebase settings'); else bad('Server Firebase: ' + (sv.fcmWhy || 'not set up'), 'Fix FIREBASE_SERVICE_ACCOUNT in Vercel (Settings > Environment Variables), then redeploy.');
              if (sv.fcmTokens > 0) ok('Server saved this account\u2019s token (' + sv.fcmTokens + ')'); else if (ft) bad('Server did not save the token', 'Sign out and sign in again. If it stays, send me the Vercel log for the fcmreg action.');
            }
          } else {
            L.push('Running as: browser / installed web app');
            if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) bad('This browser cannot receive push while closed', 'Open Zanply in Chrome, or use the Android app.');
            else {
              if (Notification.permission === 'granted') ok('Notifications are allowed'); else bad('Notifications are ' + (Notification.permission === 'denied' ? 'BLOCKED' : 'not allowed yet'), 'Allow notifications for this site in the browser or phone settings, then reload.');
              if (reg) ok('Service worker is running'); else bad('Service worker is not running', 'Make sure sw.js is in your main folder, then reload the page.');
              if (sub) ok('This browser is subscribed'); else bad('This browser is not subscribed', 'Allow notifications, then reload. If it stays, the VAPID keys on the server may be missing.');
            }
            if (!sv.err) {
              var v = sv.vapid || {};
              if (v.public && v.private) ok('Server has VAPID keys'); else bad('Server is missing VAPID setting(s): ' + [!v.public && 'VAPID_PUBLIC_KEY', !v.private && 'VAPID_PRIVATE_KEY'].filter(Boolean).join(', '), 'Add them in Vercel > Environment Variables, then redeploy.');
              if (!v.subject) L.push('\u26A0 VAPID_SUBJECT is not set (optional, a default is used)');
              if (sv.webSubs > 0) ok('Server saved this account\u2019s address (' + sv.webSubs + ')'); else bad('Server has no notification address for this account', 'Allow notifications, then reload so the browser registers again.');
            }
          }
          if (N && N.diag) {
            var dg = {}; try { dg = JSON.parse(N.diag() || '{}'); } catch (e) {}
            L.push('\nOn this phone (' + (dg.maker || 'Android') + (dg.android ? ', Android ' + dg.android : '') + '):');
            if (dg.permission === false) bad('Zanply is NOT allowed to show notifications', 'Tap "Phone notification settings" below and switch notifications ON for Zanply.'); else ok('Zanply is allowed to show notifications');
            if (dg.enabled === false && dg.permission !== false) bad('Notifications for Zanply are switched OFF in the phone settings', 'Tap "Phone notification settings" below and switch them ON.');
            if (dg.channel === 'blocked') bad('The "Messages" notification type is turned OFF', 'Tap "Phone notification settings" below, open Messages and turn it ON.');
            else if (dg.channel === 'quiet') bad('The "Messages" notification type is set to silent or low importance, so it will not pop up or make a sound', 'Tap "Phone notification settings" below, open Messages and set it to Urgent / Pop on screen.');
            else if (dg.channel === 'missing') bad('The "Messages" notification type does not exist yet', 'Close and open Zanply once, then check again.'); else if (dg.channel === 'ok') ok('"Messages" notifications are on');
            if (dg.battery === false) bad('Battery saving is ON for Zanply. Phones like Tecno, Infinix, Xiaomi and Samsung then stop Zanply and block its notifications when it is closed', 'Tap "Battery settings" below and set Zanply to Unrestricted / Don\u2019t optimise. Also allow Auto-start for Zanply in the phone\u2019s security or battery app if it has that option.'); else if (dg.battery) ok('Battery saving is off for Zanply');
            if (dg.fsi === false) L.push('\u26A0 "Full-screen notifications" are off, so the incoming call screen will not appear over the lock screen');
            var CHN = dg.chans || {}, CHNAME = { m: 'Messages', g: 'Groups', c: 'Calls' };
            ['m', 'g', 'c'].forEach(function (k) {
              var x = CHN[k]; if (!x) return; var w = x.want || {}, g = x.got || {}, nm = CHNAME[k], pr = [];
              if (!g.exists) { bad(nm + ': the phone does not have the notification type for your settings yet', 'Close and open Zanply once, then check again.'); return; }
              if (g.imp === 0) pr.push('it is turned OFF in the phone settings');
              else {
                if (g.imp < w.imp) pr.push('your settings ask for a popup / high priority but the phone shows it quietly');
                if (w.sound && !g.sound) pr.push('a tone is chosen in Zanply but the phone has this type on silent');
                if (w.vib && !g.vib) pr.push('Vibrate is on in Zanply but the phone has vibration off for it');
                if (w.light && !g.light) pr.push('Light is on in Zanply but the phone has the notification light off for it');
              }
              if (pr.length) bad(nm + ' do not match your Zanply settings: ' + pr.join('; '), 'Tap \"Phone notification settings\" below, open ' + nm + ' and switch on what you want.');
              else ok(nm + ' notifications match your Zanply settings');
            });
            if (dg.dnd) L.push('\u26A0 Do Not Disturb is ON, so your phone may hide popups and sounds');
            if (dg.ringer === 0) L.push('\u26A0 The phone is on SILENT, so tones will not play'); else if (dg.ringer === 1) L.push('\u26A0 The phone is on VIBRATE only, so tones will not play');
            if (dg.notifVol === 0 && dg.ringer === 2) L.push('\u26A0 The notification volume is 0, so message tones will not play');
            if (dg.ringVol === 0 && dg.ringer === 2) L.push('\u26A0 The ringtone volume is 0, so calls will not ring');
            var lg = Array.isArray(dg.logs) ? dg.logs : [];
            L.push('\nRecent notification activity:');
            if (!lg.length) L.push('  Nothing yet. Close Zanply and send yourself a message.');
            lg.slice(-12).forEach(function (e) { var d = new Date(e.t); L.push('  ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2) + '  ' + e.m); });
            L.push(dg.lastPush ? 'Last push handled by the app: ' + new Date(dg.lastPush).toLocaleString() + (dg.lastType ? ' (' + dg.lastType + ')' : '') : 'No push has been handled by the app yet (pushes shown by the phone itself while the app is closed are not counted)');
            try { if (!$('diagSetApp')) {
              var bx = $('diagBox'), mkb = function (id, t, w) { var b = document.createElement('button'); b.className = 'link'; b.id = id; b.style.cssText = 'width:100%;margin-top:8px'; b.textContent = t; b.addEventListener('click', function () { try { N.openSettings(w); } catch (e) {} }); bx.insertBefore(b, $('diagTest')); };
              mkb('diagSetApp', 'Phone notification settings', 'app'); mkb('diagSetBat', 'Battery settings', 'battery');
            } } catch (e) {}
          }
          if (!sv.err) L.push((sv.ably ? '\u2705' : '\u274C') + ' Real-time (Ably) server key: ' + (sv.ably ? 'set' : 'ABLY_API_KEY is missing in Vercel'));
          L.push((RT.up() ? '\u2705' : '\u274C') + ' Real-time connection: ' + (RT.up() ? 'connected' : 'not connected'));
          if (!RT.up()) { try { var ri = RT.info(); L.push('    Ably library loaded: ' + (ri.lib ? 'yes' : 'NO') + ' \u2022 state: ' + ri.state + (ri.error ? ' \u2022 reason: ' + ri.error : '')); } catch (e) {} }
          L.push('\nAlso check on the phone: Settings > Apps > Zanply > Notifications is ON, and battery use is set to Unrestricted. Phones like Tecno, Infinix and Samsung close apps and block their notifications otherwise.');
          if (todo.length) L.push('\nWhat to fix:\n- ' + todo.join('\n- '));
          else if (!sv.err) L.push('\nEverything above looks right. Tap "Send a real test" and close Zanply.');
          out.textContent = L.join('\n');
        });
      });
    }
    function zPushBind1() {
      $('btnNotif').addEventListener('click', function () {
      Notification.requestPermission().then(function (p) {
        $('btnNotif').classList.add('hidden');
        if (p === 'granted') { subscribePush(); $('btnTest').classList.remove('hidden'); }
      });
    });
      $('btnTest').addEventListener('click', function () {
      var b = $('btnTest'); b.textContent = 'Now close Zanply completely. A test arrives in about 8 seconds...';
      chatCall('testpush').then(function (r) { b.textContent = 'Server result: ' + r.results.join(', '); })
        .catch(function (e) { b.textContent = '\u26A0 ' + e.message; });
    });
      $('menuDiag').addEventListener('click', function () { $('menuBox').classList.add('hidden'); try { showTab('chats'); } catch (e) {} diagRun(); });
      $('diagClose').addEventListener('click', function () { $('diagBox').classList.add('hidden'); });
      $('diagTest').addEventListener('click', function () {
      var b = $('diagTest'); b.disabled = true; b.textContent = 'Now close Zanply completely. A test arrives in about 8 seconds\u2026';
      chatCall('pushtest').then(function (r) {
        $('diagOut').textContent += '\n\nTest result from the server:\n' + (N0() ? 'Android app (Firebase): ' + r.fcm + '\n' : '') + 'Browser (web push): ' + r.web + '\n\n' + (/accepted/i.test(String(r.fcm)) ? 'Google delivered the test to this phone. If nothing appeared, Android or the phone blocked it. Look at the "On this phone" checks above: notification permission, the Messages notification type, and battery saving are the usual reasons.' : /refused|No Firebase|no Firebase/i.test(String(r.fcm)) ? 'The push did NOT reach the phone. The reason is in the line above (' + r.fcm + '). That is a server / Firebase setup problem, not the phone.' : 'If it says "sent" but nothing appeared, the problem is on the phone: notification settings or battery saving.');
      }).catch(function (e) { $('diagOut').textContent += '\n\nTest failed: ' + (e && e.message ? e.message : 'unknown'); })
        .then(function () { b.disabled = false; b.textContent = 'Send a real test (then close Zanply)'; });
    });
    }
