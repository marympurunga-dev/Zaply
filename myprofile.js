/* myprofile.js - My profile page: the profile page you edit yourself: view, edit and save of your username, email, address, bio, birthday and links, plus its styles.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zMyprofileBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== myprofile styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zMyprofileCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZMYPROFILE_CSS = [
String.raw`.pfedit{margin-top:12px;text-align:left}
    .pfedit h4{margin:0 0 12px;font-size:15px}
    .pfin{display:flex;align-items:center;gap:12px;margin-bottom:12px}
    .pfin svg{flex:none;width:24px;height:24px;color:#25d366}
    .pfin input,.pfin textarea{flex:1;width:auto;min-width:0;margin:0;font:inherit;font-size:16px;padding:12px 14px;border-radius:12px;border:1px solid var(--border);background:transparent;color:var(--text)}
    .pfin textarea{resize:none;width:100%}
    .pfin input[type=date]{min-height:48px}
    .pfcount{text-align:right;color:var(--muted);font-size:12px;margin:-6px 0 12px}`
];
function zMyprofileCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-myprofile', n); s.textContent = ZMYPROFILE_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== myprofile code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 2310-2384 of the main script) ---------- */
    var PIC, MONTHS, warmAt, pfDirty;
    function fmtBirthday(s) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return '';
      var y = +m[1], mo = +m[2], d = +m[3], now = new Date(), age = now.getFullYear() - y;
      if (now.getMonth() + 1 < mo || (now.getMonth() + 1 === mo && now.getDate() < d)) age--;
      return MONTHS[mo - 1] + ' ' + d + ', ' + y + (age >= 0 ? ' (' + age + ' years old)' : '');
    }
    function profRow(icon, text, label) {
      var r = mk('div', 'prow'); r.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="' + PIC[icon] + '"/></svg>';
      var box = mk('div'); box.appendChild(mk('b', text ? '' : 'none', text || 'Not added')); box.appendChild(mk('small', '', label));
      r.appendChild(box); return r;
    }
    function cp0(ph) { try { return JSON.parse(localStorage.getItem('zaply_prof_' + ph) || '{}') || {}; } catch (e) { return {}; } }
    function openProfile() {
      var u = openUser; if (!u || u.group) return;
      setAv($('pvAv'), u); $('pvName').textContent = shortUser(savedName(u.phone) || u.name || (cp0(u.phone).phone_hidden ? 'Hidden number' : u.phone));
      var cp = {}; try { cp = JSON.parse(localStorage.getItem('zaply_prof_' + u.phone) || '{}') || {}; } catch (e) {}
      if (!savedName(u.phone) && cp.display_name) $('pvName').textContent = shortUser(cp.display_name);
      renderProfileRows(u.phone, cp); openPage('profileView');
      chatCall('profile_get', { phone: u.phone }).then(function (r) {
        try { localStorage.setItem('zaply_prof_' + u.phone, JSON.stringify(r.profile || {})); } catch (e) {}
        if (openUser && openUser.phone === u.phone) { renderProfileRows(u.phone, r.profile || {}); if (!savedName(u.phone) && (r.profile || {}).display_name) $('pvName').textContent = shortUser(r.profile.display_name); if (!u.name && (r.profile || {}).phone_hidden) $('pvName').textContent = 'Hidden number'; }
      }).catch(function () {});
    }
    function warmProfiles() {
      if (!getToken() || Date.now() - warmAt < 600000) return; warmAt = Date.now();
      chatCall('profile_get', {}).then(function (r) { cacheMyProf(r.profile || {}); }).catch(function () {});
      var list = (allChats || []).filter(function (c) { return c && !c.group && /^\+\d{7,15}$/.test(c.phone || ''); }).slice(0, 40), i = 0;
      (function next() {
        if (i >= list.length) return; var c = list[i++];
        chatCall('profile_get', { phone: c.phone }).then(function (r) { try { localStorage.setItem('zaply_prof_' + c.phone, JSON.stringify(r.profile || {})); } catch (e) {} setTimeout(next, 150); },
          function (e) { if (!(e && e.offline)) setTimeout(next, 150); });
      })();
    }
    function bioCount() { $('pfCount').textContent = Array.from($('pfBio').value).length + ' / 200'; }
    function fillMyProfile(p) {
      $('pfUser').value = p.username || ''; $('pfMail').value = p.email || ''; $('pfAddr').value = p.address || '';
      $('pfBio').value = p.bio || ''; $('pfBday').value = p.birthday || ''; $('pfPet').value = p.pet || ''; bioCount();
    }
    function loadMyProfile() {
      if (!myPhone) return;
      $('pfBday').max = new Date().toISOString().slice(0, 10);
      var cached = null; try { cached = JSON.parse(localStorage.getItem('zaply_myprof') || 'null'); } catch (e) {}
      if (!pfDirty) fillMyProfile(cached || {});
      chatCall('profile_get', { phone: myPhone }).then(function (r) {
        try { localStorage.setItem('zaply_myprof', JSON.stringify(r.profile)); } catch (e) {}
        if (!pfDirty) fillMyProfile(r.profile || {});
      }).catch(function () {});
    }
    function zMyprofileBind1() {
        /* ---------- profiles ---------- */
      PIC = {
      at: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10h5v-2h-5c-4.34 0-8-3.66-8-8s3.66-8 8-8 8 3.66 8 8v1.43c0 .79-.71 1.57-1.5 1.57S17 14.22 17 13.43V12c0-2.76-2.24-5-5-5s-5 2.24-5 5 2.24 5 5 5c1.38 0 2.64-.56 3.54-1.47.65.89 1.77 1.47 2.96 1.47 1.97 0 3.5-1.6 3.5-3.57V12c0-5.52-4.48-10-10-10zm0 13c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z',
      mail: 'M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z',
      home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
      phone: 'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z',
      info: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z',
      cake: 'M12 6c1.11 0 2-.9 2-2 0-.38-.1-.73-.29-1.03L12 0l-1.71 2.97c-.19.3-.29.65-.29 1.03 0 1.1.9 2 2 2zm4.6 9.99-1.07-1.07-1.08 1.07c-1.3 1.3-3.58 1.31-4.89 0l-1.07-1.07-1.09 1.07C6.75 16.64 5.88 17 4.96 17c-.73 0-1.4-.23-1.96-.61V21c0 .55.45 1 1 1h16c.55 0 1-.45 1-1v-4.61c-.56.38-1.23.61-1.96.61-.92 0-1.79-.36-2.44-1.01zM18 9h-5V7h-2v2H6c-1.66 0-3 1.34-3 3v1.54c0 1.08.88 1.96 1.96 1.96.52 0 1.02-.2 1.38-.57l2.14-2.13 2.13 2.13c.74.74 2.03.74 2.77 0l2.14-2.13 2.13 2.13c.37.37.86.57 1.38.57 1.08 0 1.96-.88 1.96-1.96V12C21 10.34 19.66 9 18 9z',
      paw: 'M4.5 9.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm4-4.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm4 4.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 11c-2.5 0-5.5 3.2-5.5 5.7 0 1.4 1 2.3 2.4 2.3 1 0 2-.5 3.1-.5s2.1.5 3.1.5c1.4 0 2.4-.9 2.4-2.3C17.5 14.2 14.5 11 12 11z'
    };
      PIC.link = 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z';
      MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        /* save everyone's profile on the phone ahead of time so it opens with no loading, even offline */
      warmAt = 0;
        /* my own profile (Menu > Profile) */
      pfDirty = false;
      ['pfUser', 'pfMail', 'pfAddr', 'pfBio', 'pfBday', 'pfPet'].forEach(function (id) { $(id).addEventListener('input', function () { pfDirty = true; if (id === 'pfBio') bioCount(); }); });
      $('pfSave').addEventListener('click', function () {
      var b = this; $('pfMsg').textContent = ''; b.disabled = true;
      chatCall('profile_set', {
        username: $('pfUser').value.trim().replace(/^@/, ''), email: $('pfMail').value.trim(), address: $('pfAddr').value.trim(),
        bio: $('pfBio').value.trim(), birthday: $('pfBday').value, pet: $('pfPet').value.trim()
      }).then(function (r) {
        pfDirty = false; try { localStorage.setItem('zaply_myprof', JSON.stringify(r.profile)); } catch (e) {}
        fillMyProfile(r.profile || {}); toast('Profile saved', true);
      }).catch(function (e) { $('pfMsg').textContent = (e && e.offline) ? 'No internet connection. Try again.' : ((e && e.message) || 'Could not save your profile.'); })
        .then(function () { b.disabled = false; });
    });
    }
