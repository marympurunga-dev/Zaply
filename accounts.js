/* accounts.js - Saved accounts: accounts saved on this phone, switch account, log out and Add account.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zAccountsBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules belong to this part. */

/* ===== accounts code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 1312-1337 of the main script) ---------- */
    /* accounts saved on this phone (verified once, switch without a code) */
    function getAccts() { try { return JSON.parse(localStorage.getItem('zaply_accts') || '[]'); } catch (e) { return []; } }
    function putAccts(a) { try { localStorage.setItem('zaply_accts', JSON.stringify(a)); } catch (e) {} }
    function regAcct(u) {
      var t = getToken(); if (!t || !u) return; var k = String(u.phone || u.id || u.username || ''); if (!k) return;
      var a = getAccts().filter(function (x) { return x.k !== k && x.t !== t; }); a.push({ k: k, n: u.name || u.username || k, t: t }); putAccts(a); refreshSwitch();
    }
    function refreshSwitch() { $('menuSwitch').classList.toggle('hidden', getAccts().length < 2); }
    function addAccount() {
      showLoader('Wait a moment\u2026', 5000).then(function () {
        try { sessionStorage.setItem('zaply_prev', getToken() || ''); } catch (e) {}
        clearToken(); $('appView').classList.add('hidden'); $('welcomeView').classList.add('hidden'); $('authView').classList.remove('hidden');
        document.querySelectorAll('.zpg').forEach(function (e) { e.remove(); }); showStep('stepPhone'); $('addAcctNote').classList.remove('hidden');
      });
    }
    function zAccountsBind1() {
      $('menuSwitch').addEventListener('click', function () {
      $('menuBox').classList.add('hidden'); var cur = getToken();
      zOpenPage('Switch account', function (b) {
        getAccts().forEach(function (x) {
          var r = mk('button', 'zrow'); r.innerHTML = zico('account') + '<span></span>'; r.lastChild.textContent = x.n + (x.t === cur ? '  (current)' : '');
          r.addEventListener('click', function () { if (x.t === cur) return closeOv(); setToken(x.t); try { ['zaply_user', 'zaply_chats'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {} location.reload(); });
          b.appendChild(r);
        });
      });
    });
      $('btnLogout').addEventListener('click', function () { var t = getToken(); putAccts(getAccts().filter(function (x) { return x.t !== t; })); refreshSwitch(); });
      $('addAcctBack').addEventListener('click', function () { var p = ''; try { p = sessionStorage.getItem('zaply_prev') || ''; } catch (e) {} if (p) setToken(p); location.reload(); });
    }
