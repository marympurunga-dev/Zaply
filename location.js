/* location.js - Location sharing: the location message bubble and sending your current location.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zLocationBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules belong to this part. */

/* ===== location code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 2407-2425 of the main script) ---------- */
    /* location */
    function renderLoc(m) {
      var l = parseTail(m.body, 7), b = mk('div', 'bub loc' + (m.mine ? ' mine' : ''));
      if (!l || isNaN(+l.lat) || isNaN(+l.lng)) { b.textContent = '\ud83d\udccd Location'; return b; }
      b.appendChild(mk('div', 'gtitle', '\ud83d\udccd Location'));
      b.appendChild(mk('div', 'locs', (+l.lat).toFixed(5) + ', ' + (+l.lng).toFixed(5)));
      var o = mk('button', 'locb', 'Open in Maps');
      o.addEventListener('click', function () { window.open('https://www.google.com/maps?q=' + (+l.lat) + ',' + (+l.lng), '_blank', 'noopener'); });
      b.appendChild(o);
      if (l.t) b.appendChild(mk('div', 'mcap', String(l.t)));
      return b;
    }
    function sendLocation() {
      var chat = openWith; if (!chat) return;
      if (!navigator.geolocation) return toast('Location is not available on this phone');
      toast('Getting your location\u2026');
      navigator.geolocation.getCurrentPosition(function (p) {
        queueMsg(chat, '__loc__' + JSON.stringify({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) }));
      }, function (e) { toast(e && e.code === 1 ? 'Allow location access to share where you are' : 'Could not get your location'); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
    }
