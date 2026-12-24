/* account.js - Account: the Account page, e-mail and phone numbers (add, change, verify), two-step verification, delete account and passkeys, plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zAccountBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules in this part: any styles it needs are written by the code below when it runs. */

/* ===== account code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 4 (was lines 2691-2825 of the main script) ---------- */
    function zpEmailFlow(done) {
      function okMail(x) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x); }
      function codePage(mm) {
        zOpenPage('Enter verification code', function (b) {
          var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
          w.appendChild(mk('div', 'sub', 'Enter verification code we just sent to ' + mm));
          var code = otpBoxes(6), cm = mk('div', 'zmsg'), vf = mk('button', 'primary', 'Verify'), rs = mk('button', '', ''), tm = 0, left = 60;
          vf.style.marginTop = '12px'; rs.style.cssText = 'margin-top:10px;width:100%'; cm.style.color = '#ef4444';
          w.appendChild(code); w.appendChild(cm); w.appendChild(vf); w.appendChild(rs);
          function used() { return parseInt(localStorage.getItem('zaply_em_n') || '0', 10); }
          function lock() { return parseInt(localStorage.getItem('zaply_em_lock') || '0', 10); }
          function paint() {
            if (lock() > Date.now()) { rs.disabled = true; rs.textContent = 'Resend code in 2 hours'; clearInterval(tm); return; }
            if (left > 0) { rs.disabled = true; rs.textContent = 'Resend code in ' + left + ' sec'; } else { rs.disabled = false; rs.textContent = 'Resend code'; clearInterval(tm); }
          }
          function start() { clearInterval(tm); left = 60; paint(); tm = setInterval(function () { left--; paint(); }, 1000); }
          rs.addEventListener('click', function () {
            rs.disabled = true; rs.textContent = 'Sending code\u2026';
            chatCall('email_change_send', { email: mm }).then(function () {
              var n = used() + 1; try { localStorage.setItem('zaply_em_n', String(n)); if (n >= 2) { localStorage.setItem('zaply_em_lock', String(Date.now() + 7200000)); localStorage.setItem('zaply_em_n', '0'); } } catch (e) {}
              toast('Code sent', true); start();
            }).catch(function (e) { toast((e && e.message) || 'Could not send the code.'); left = 0; paint(); });
          });
          vf.addEventListener('click', function () {
            cm.textContent = ''; var c = code.value.trim();
            if (!/^\d{6}$/.test(c)) { cm.textContent = 'Incorrect code'; return; }
            vf.disabled = true; vf.textContent = 'Verifying code\u2026';
            chatCall('email_change_verify', { email: mm, code: c }).then(function () {
              vf.textContent = '\u2713 Verified'; vf.style.background = '#21c063'; try { localStorage.removeItem('zaply_em_n'); localStorage.removeItem('zaply_em_lock'); } catch (e) {}
              setTimeout(function () { closeOv(); closeOv(); toast('Email verified', true); if (done) done(mm); }, 1100);
            }).catch(function () { vf.disabled = false; vf.textContent = 'Verify'; cm.textContent = 'Incorrect code'; });
          });
          start(); setTimeout(function () { try { code.focus(); } catch (e) {} }, 100);
        }, function () {});
      }
      zOpenPage('Enter email address', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
        w.appendChild(mk('div', 'sub', 'We will need to verify this email by sending a verification code to your email to confirm it belongs to you.'));
        var inp = zin('Email address', 'email', 120), m = mk('div', 'zmsg'), go = mk('button', 'primary', 'Send verification code'); go.style.marginTop = '12px'; m.style.color = '#ef4444';
        w.appendChild(inp); w.appendChild(m); w.appendChild(go);
        go.addEventListener('click', function () {
          var mm = inp.value.trim(); m.textContent = '';
          if (!okMail(mm)) { m.textContent = 'That email address doesn\u2019t look right.'; return; }
          if (!navigator.onLine) { m.textContent = 'You are offline. Connect to the internet and try again.'; return; }
          go.disabled = true; go.textContent = 'Sending code\u2026';
          chatCall('email_change_send', { email: mm }).then(function () { go.disabled = false; go.textContent = 'Send verification code'; codePage(mm); })
            .catch(function (e) { go.disabled = false; go.textContent = 'Send verification code'; m.textContent = (e && e.message) || 'Could not send the code.'; });
        });
      });
    }
    function emailPage(P, done, resumeMail) {
      var had = !!P.email;
      zOpenPage('Email', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w); var mail = '';
        var cur = mk('div', 'sub', P.email ? 'Your email: ' + P.email : ''), upd = mk('button', 'primary', 'Update email'), note = mk('div', 'sub', 'We will send a code to this address to check that it is yours.'), inp = zin('Add email', 'email', 120), m = mk('div', 'zmsg'), go = mk('button', 'primary', 'Next');
        inp.value = resumeMail || ''; go.style.marginTop = '12px';
        var form = mk('div'); form.appendChild(note); form.appendChild(inp); form.appendChild(m); form.appendChild(go);
        if (P.email && !resumeMail) { w.appendChild(cur); w.appendChild(upd); form.classList.add('hidden'); upd.addEventListener('click', function () { upd.classList.add('hidden'); form.classList.remove('hidden'); inp.focus(); }); }
        w.appendChild(form);
        var cb = mk('div', 'hidden'), code = otpBoxes(6), vf = mk('button', 'primary', 'Verify'), rs = mk('button', '', 'Resend code'), cm = mk('div', 'zmsg'); vf.style.marginTop = '12px'; rs.style.cssText = 'margin-top:10px;width:100%';
        cb.appendChild(code); cb.appendChild(cm); cb.appendChild(vf); cb.appendChild(rs); w.appendChild(cb);
        function toCode(mm) { mail = mm; form.classList.add('hidden'); cur.classList.add('hidden'); upd.classList.add('hidden'); cb.classList.remove('hidden'); setResume({ t: 'email', m: mm }); setTimeout(function () { code.focus(); }, 80); countdown(rs, 'Resend code', 180, 'zaply_emrs', 2); }
        go.addEventListener('click', function () {
          var mm = inp.value.trim(); m.textContent = '';
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mm)) { m.textContent = 'That email address doesn\u2019t look right.'; return; }
          if (!navigator.onLine) { m.textContent = 'You are offline. Connect to the internet to make changes.'; return; }
          showLoaderWhile('Connecting\u2026', Promise.resolve(), 4000).then(function () { return showLoaderWhile('Sending OTP\u2026', chatCall('email_change_send', { email: mm }), 3000); }).then(function () { hideLoader(); note.textContent = ''; toCode(mm); cm.textContent = 'We sent a code to ' + mm + '.'; cm.style.color = 'var(--muted)'; })
            .catch(function (e) { hideLoader(); m.textContent = (e && e.message) || 'Could not send the code.'; });
        });
        rs.addEventListener('click', function () {
          if (dayKey('zaply_emrs') >= 2) return toast('You can resend the code only twice a day.');
          dayBump('zaply_emrs'); chatCall('email_change_send', { email: mail }).then(function () { toast('Code sent', true); countdown(rs, 'Resend code', 180, 'zaply_emrs', 2); }).catch(function (e) { toast((e && e.message) || 'Could not send the code.'); });
        });
        vf.addEventListener('click', function () {
          cm.textContent = ''; cm.style.color = '';
          var job = chatCall('email_change_verify', { email: mail, code: code.value.trim() }).then(function () { return chatCall('profile_get', {}); });
          showLoaderWhile('Verifying\u2026', job, 3000).then(function (r) { for (var k in r.profile) P[k] = r.profile[k]; clearResume(); return loaderDone('Verified', 1500); })
            .then(function () { if (done) done(); zalert('Your email ' + mail + ' has been ' + (had ? 'updated' : 'added') + ' successfully.', function () { closeOv(); }); })
            .catch(function (e) { hideLoader(); cm.textContent = (e && e.message) || 'Wrong code. Try again.'; });
        });
        if (resumeMail) toCode(resumeMail);
      }, function () { clearResume(); });
    }
    /* ---------- change phone number ---------- */
    function phonePage(P) {
      zOpenPage('Phone number', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
        var n = mk('h3', '', myPhone || ''); n.style.margin = '0 0 12px'; w.appendChild(n);
        var go = mk('button', 'primary', 'Change number'); w.appendChild(go);
        go.addEventListener('click', function () { phoneChangePage(P); });
      });
    }
    function phoneChangePage(P) {
      zOpenPage('Changing your phone number will migrate account info', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
        w.appendChild(mk('div', 'sub', 'Enter the new phone number you want to change to, starting with the country code.'));
        var inp = zin('+254\u2026', 'tel', 16), m = mk('div', 'zmsg'), go = mk('button', 'primary', 'Next'); inp.inputMode = 'tel'; go.style.marginTop = '12px'; w.appendChild(inp); w.appendChild(m); w.appendChild(go); setTimeout(function () { inp.focus(); }, 80);
        go.addEventListener('click', function () {
          var np = inp.value.replace(/[\s\-]/g, ''); m.textContent = '';
          if (!/^\+\d{7,15}$/.test(np)) { m.textContent = 'Enter the number with the country code, for example +254712345678.'; return; }
          if (np === myPhone) { m.textContent = 'That is already your number.'; return; }
          if (!navigator.onLine) { m.textContent = 'You are offline. Connect to the internet to make changes.'; return; }
          var p = chatCall('phone_change_send', { phone: np, channel: 'sms' }); p.catch(function () {});
          showLoaderWhile('Connecting\u2026', Promise.resolve(), 4000).then(function () { return showLoaderWhile('Sending OTP\u2026', p, 3000); })
            .then(function () { hideLoader(); phoneCodePage(np, P); }).catch(function (e) { hideLoader(); m.textContent = (e && e.message) || 'Could not send the code.'; });
        });
      });
    }
    function phoneCodePage(np, P) {
      zOpenPage('Enter code', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
        w.appendChild(mk('div', 'sub', 'Enter the 6-digit code we sent to ' + np + '.'));
        var code = otpBoxes(6), m = mk('div', 'zmsg'), vf = mk('button', 'primary', 'Verify'); vf.style.marginTop = '12px'; w.appendChild(code); w.appendChild(m); w.appendChild(vf);
        var KEY = 'zaply_phrs', LIM = 2, opts = mk('div'); opts.style.marginTop = '14px'; w.appendChild(opts);
        function opt(label, channel) {
          var bt = mk('button', '', label); bt.style.cssText = 'width:100%;margin-top:8px'; opts.appendChild(bt); countdown(bt, label, 180, KEY, LIM);
          bt.addEventListener('click', function () {
            if (dayKey(KEY) >= LIM) return toast('You can ask for a code only twice a day.');
            if (!navigator.onLine) return offlineToast(); bt.disabled = true;
            chatCall('phone_change_send', { phone: np, channel: channel }).then(function () { dayBump(KEY); toast('Code sent', true); Array.prototype.forEach.call(opts.children, function (x) { countdown(x, x.getAttribute('data-l'), 180, KEY, LIM); }); })
              .catch(function (e) { bt.disabled = false; bt.textContent = label; toast((e && e.message) || 'Could not send the code.'); });
          }); bt.setAttribute('data-l', label);
        }
        opt('I didn\u2019t get the code, resend SMS', 'sms'); opt('Missed call', 'missedcall'); opt('Call me', 'call'); if (P.email) opt('Send code to my email', 'email');
        vf.addEventListener('click', function () {
          m.textContent = ''; var c = code.value.trim(); if (!/^\d{6}$/.test(c)) { m.textContent = 'Enter the 6-digit code.'; return; }
          if (!navigator.onLine) { m.textContent = 'You are offline. Connect to the internet to make changes.'; return; }
          showLoaderWhile('Connecting\u2026', chatCall('phone_change_verify', { phone: np, code: c }), 3000).then(function (r) { setToken(r.token); return loaderDone('Verified', 1500).then(function () { return r; }); })
            .then(function (r) {
              try { var cu = JSON.parse(localStorage.getItem('zaply_user') || '{}'); cu.phone = r.phone; localStorage.setItem('zaply_user', JSON.stringify(cu)); ['zaply_chats', 'zaply_screen'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
              zalert('Your phone number has been changed to ' + r.phone + ' successfully.', function () { location.reload(); });
            }).catch(function (e) { hideLoader(); m.textContent = (e && e.message) || 'Wrong code. Try again.'; });
        });
      });
    }

    /* ---------- part 2 of 4 (was lines 2831-2918 of the main script) ---------- */
    function needEmailPopup() {
      var p = mk('div', 'zpop'), d = mk('div'); d.appendChild(mk('div', '', 'Please add your email address to be able to add Two-Step-Verification.')); var l = mk('div', 'zline'), a = mk('button', 'primary', 'Add email'), bk = mk('button', '', 'Back');
      l.appendChild(bk); l.appendChild(a); d.appendChild(l); p.appendChild(d); document.body.appendChild(p);
      bk.addEventListener('click', function () { p.remove(); });
      a.addEventListener('click', function () { p.remove(); zpEmailFlow(function () { toast('Now you can turn on two-step verification', true); }); });
    }
    function maskEmail(e) { e = String(e || ''); var p = e.split('@'); return p.length < 2 ? e : p[0].slice(0, 2) + '***@' + p[1]; }
    function openTwoStep() {
      zOpenPage('Two-step verification', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
        var body = mk('div'); w.appendChild(body);
        var email = '';
        function head(text) { var n = mk('div', 'ai-res'); n.style.cssText = 'line-height:1.5;margin-bottom:14px'; n.textContent = text; return n; }
        function pinStep() {
          body.innerHTML = ''; body.appendChild(head('Choose a 6-digit PIN. You will need it, together with your email, to recover your chats.'));
          var a = zin('6-digit PIN', 'password', 6), c = zin('Confirm PIN', 'password', 6), m = mk('div', 'zmsg'), s2 = mk('button', 'primary', 'Save');
          [a, c].forEach(function (i) { i.inputMode = 'numeric'; i.style.marginBottom = '10px'; }); s2.style.marginTop = '6px';
          body.appendChild(a); body.appendChild(c); body.appendChild(m); body.appendChild(s2); a.focus();
          s2.addEventListener('click', function () {
            m.textContent = ''; if (!/^\d{6}$/.test(a.value)) return m.textContent = 'Enter 6 digits.'; if (a.value !== c.value) return m.textContent = 'The two PINs do not match.';
            s2.disabled = true; chatCall('ts_set', { pin: a.value }).then(function () { toast('Two-step verification added', true); added(); }, function (e) { if (e && e.needEmail) return needEmail(); m.textContent = (e && e.message) || 'Something went wrong.'; }).then(function () { s2.disabled = false; });
          });
        }
        function needEmail() {
          body.innerHTML = ''; body.appendChild(head('To use two-step verification you must first add an email address to this account. We send a 6-digit code to it to confirm it is yours.'));
          var bt = mk('button', 'primary', 'Add email'); body.appendChild(bt); bt.addEventListener('click', function () { zpEmailFlow(function () { closeOv(); setTimeout(openTwoStep, 80); }); });
        }
        function off() { body.innerHTML = ''; body.appendChild(head('Two-step verification is off. Turn it on to protect your chats with a 6-digit PIN.')); var bt = mk('button', 'primary', 'Turn on two-step verification'); body.appendChild(bt); bt.addEventListener('click', function () { if (!email) return needEmail(); pinStep(); }); }
        function added() {
          body.innerHTML = '';
          var card = mk('div'); card.style.cssText = 'display:flex;align-items:center;gap:12px;padding:14px;border-radius:14px;background:rgba(33,192,99,.14);margin-bottom:14px';
          var ck = mk('div', '', '\u2713'); ck.style.cssText = 'width:34px;height:34px;border-radius:50%;background:#21c063;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;flex:none';
          var tx = mk('div'); tx.appendChild(mk('div', '', 'Two-step verification added')).style.fontWeight = '700'; var sub = mk('div', 'sub', 'Email: ' + maskEmail(email)); tx.appendChild(sub);
          card.appendChild(ck); card.appendChild(tx); body.appendChild(card);
          var bt = mk('button', 'primary', 'Disable two-step verification'); bt.style.background = '#d9534f'; body.appendChild(bt);
          bt.addEventListener('click', sendOff);
        }
        function sendOff() {
          body.innerHTML = ''; body.appendChild(head('Sending a 6-digit code to ' + maskEmail(email) + '\u2026'));
          chatCall('ts_off_send', {}).then(function (r) { email = r.email || email; codeStep(); }, function (e) { if (e && e.needEmail) return needEmail(); toast((e && e.message) || 'Could not send the code'); added(); });
        }
        function codeStep() {
          body.innerHTML = ''; body.appendChild(head('To disable two-step verification, enter the 6-digit code we sent to ' + maskEmail(email) + '.'));
          var c = zin('6-digit code', 'text', 6), m = mk('div', 'zmsg'), go = mk('button', 'primary', 'Disable'), rs = mk('button', '', 'Send a new code'), bk = mk('button', '', 'Cancel');
          c.inputMode = 'numeric'; c.style.marginBottom = '10px'; go.style.marginTop = '6px'; rs.style.marginTop = '10px'; bk.style.marginTop = '4px';
          [c, m, go, rs, bk].forEach(function (x) { body.appendChild(x); }); c.focus();
          go.addEventListener('click', function () { m.textContent = ''; if (!/^\d{6}$/.test(c.value.trim())) return m.textContent = 'Enter the 6-digit code.'; go.disabled = true; chatCall('ts_off', { code: c.value.trim() }).then(function () { toast('Two-step verification disabled', true); off(); }, function (e) { m.textContent = (e && e.message) || 'Wrong code.'; }).then(function () { go.disabled = false; }); });
          rs.addEventListener('click', sendOff); bk.addEventListener('click', added);
        }
        body.appendChild(head('Loading\u2026'));
        Promise.all([chatCall('ts_status', {}).catch(function () { return { enabled: false }; }), myProf().catch(function () { return {}; })]).then(function (r) {
          email = (r[1] && r[1].email) || ''; if (r[0].enabled) added(); else if (!email) needEmail(); else off();
        });
      });
    }
    function openDeleteAccount() {
      zOpenPage('Delete account', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
        var t = mk('div', 'ai-res'); t.style.cssText = 'line-height:1.5;margin-bottom:14px'; t.textContent = 'We are not happy to see you delete this account. Please tell us what makes you delete this account!'; w.appendChild(t);
        var q = mk('div'); q.style.cssText = 'font-weight:700;margin-bottom:8px'; q.textContent = 'Why are you leaving?'; w.appendChild(q);
        var picked = '', reasons = ['I have another account', 'I am worried about my privacy', 'The app is not working well for me', 'I do not use Zanply anymore', 'Something else'], chips = mk('div'); chips.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px';
        reasons.forEach(function (r) { var x = mk('button', '', r); x.style.cssText = 'padding:8px 12px;border-radius:99px;border:1px solid #444;background:transparent;color:inherit'; x.addEventListener('click', function () { picked = r; Array.prototype.forEach.call(chips.children, function (y) { y.style.background = 'transparent'; y.style.borderColor = '#444'; }); x.style.background = 'rgba(33,192,99,.25)'; x.style.borderColor = '#21c063'; }); chips.appendChild(x); });
        w.appendChild(chips);
        var ta = mk('textarea'); ta.placeholder = 'Tell us what made you delete this account'; ta.maxLength = 1000; ta.style.cssText = 'display:block;width:100%;box-sizing:border-box;min-height:110px;border-radius:12px;padding:10px;margin-bottom:14px'; w.appendChild(ta);
        var del = mk('button', 'primary', 'Delete account'); del.style.background = '#d9534f'; w.appendChild(del);
        del.addEventListener('click', function () {
          var p = mk('div', 'zpop'), d = mk('div', 'zwb'); d.appendChild(mk('div', '', 'If this account is deleted, all chats and everything will be deleted and can\u2019t be restored.'));
          var l = mk('div', 'zline'), cancel = mk('button', '', 'Cancel'), ok = mk('button', 'primary', 'Delete account'); ok.style.background = '#d9534f'; l.appendChild(cancel); l.appendChild(ok); d.appendChild(l); p.appendChild(d); document.body.appendChild(p);
          cancel.addEventListener('click', function () { p.remove(); });
          ok.addEventListener('click', function () {
            p.remove();
            var reason = (picked ? picked + '. ' : '') + ta.value.trim(), result = { ok: false, err: '' };
            var call1 = chatCall('account_delete', { reason: reason }).then(function () { result.ok = true; }, function (e) { result.err = (e && e.message) || 'Could not delete the account.'; });
            showLoader('Deleting account', 5000).then(function () { return call1; }).then(function () {
              if (!result.ok) return toast(result.err || 'Could not delete the account.');
              var t0 = getToken(); putAccts(getAccts().filter(function (x) { return x.t !== t0; }));
              var done = mk('div', 'zpop'), dd = mk('div', 'zwb'); dd.appendChild(mk('div', '', 'Account deleted successfully.')); done.appendChild(dd); document.body.appendChild(done);
              setTimeout(function () {
                done.remove(); try { unsubPush(); } catch (e) {} try { if (window.ZanplyNative) ZanplyNative.clearChatKeys(); } catch (e) {}
                try { zpPks().filter(function (x) { return x.phone === myPhone; }).forEach(function (x) { try { ZanplyNative.pkDelete(x.keyId); } catch (e) {} }); zpPksSave(zpPks().filter(function (x) { return x.phone !== myPhone; })); } catch (e) {}
                clearToken(); try { Object.keys(localStorage).filter(function (k) { return /^zaply_/.test(k) && k !== 'zaply_accts' && k !== 'zaply_pks'; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
                document.querySelectorAll('.zpg').forEach(function (e) { e.remove(); }); showWelcome();
              }, 2500);
            });
          });
        });
      });
    }

    /* ---------- part 3 of 4 (was lines 2984-3062 of the main script) ---------- */
    function zPkOk() { try { return !!(window.ZanplyNative && ZanplyNative.pkSupported && ZanplyNative.pkSupported()); } catch (e) { return false; } }
    function zpPks() { var l = []; try { l = JSON.parse(localStorage.getItem('zaply_pks') || '[]'); } catch (e) {} return Array.isArray(l) ? l : []; }
    function zpPksSave(l) { try { localStorage.setItem('zaply_pks', JSON.stringify(l)); } catch (e) {} try { zpPkRefresh(); } catch (e) {} }
    function zPkSign(keyId, data) {
      return new Promise(function (res, rej) {
        var id = 'p' + Date.now() + Math.floor(Math.random() * 1e6); window.__zBioCb = window.__zBioCb || {};
        window.__zBioCb[id] = function (r) {
          delete window.__zBioCb[id]; if (/^ok:/.test(r)) return res(r.slice(3));
          var e = new Error(r === 'cancel' ? 'Cancelled' : r === 'invalid' ? 'This passkey stopped working because the phone\u2019s fingerprints or screen lock changed. Log in with your number and create a new passkey.' : r === 'lockout' ? 'Too many tries. Try again in a moment.' : r === 'none' ? 'Set up a fingerprint, face or screen lock in your phone Settings first.' : 'Could not use the passkey. Try again.'); e.name = r === 'cancel' ? 'NotAllowedError' : 'Error'; e.invalid = r === 'invalid'; rej(e);
        };
        try { ZanplyNative.pkSign(keyId, data, id); } catch (e) { delete window.__zBioCb[id]; rej(e); }
      });
    }
    function pkLogin() {
      var list = zpPks(); if (!list.length) return;
      function go(p) {
        chatCall('pk_challenge', { phone: p.phone, keyId: p.keyId }).then(function (c) {
          return zPkSign(p.keyId, c.challenge).then(function (sig) { return chatCall('pk_login', { phone: p.phone, keyId: p.keyId, challenge: c.challenge, sig: sig }); });
        }).then(function (r) {
          showLoader('Logging in\u2026', 1500).then(function () { setToken(r.token); try { ['zaply_user', 'zaply_chats'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {} location.reload(); });
        }).catch(function (e) {
          if (e && e.name === 'NotAllowedError') return;
          if ((e && e.gone) || (e && e.invalid)) { zpPksSave(zpPks().filter(function (x) { return x.keyId !== p.keyId; })); try { ZanplyNative.pkDelete(p.keyId); } catch (x) {} }
          toast((e && e.message) || 'Could not log in with the passkey.', false, 4500);
        });
      }
      if (list.length === 1) return go(list[0]);
      wboard(function (d, close) {
        var t = mk('div', '', 'Log in with passkey'); t.style.cssText = 'font-size:17px;font-weight:600;margin-bottom:10px'; d.appendChild(t);
        list.forEach(function (p) { var bt = mk('button', 'primary', p.name || 'Account'); bt.style.cssText = 'width:100%;margin-bottom:8px'; bt.addEventListener('click', function () { close(); go(p); }); d.appendChild(bt); });
        var cn = mk('button', '', 'Cancel'); cn.style.cssText = 'width:100%'; cn.addEventListener('click', close); d.appendChild(cn);
      });
    }
    function zpPkRefresh() {
      var send = document.getElementById('btnSend'); if (!send) return; var btn = document.getElementById('btnPasskey');
      if (!btn) { btn = mk('button', '', 'Log in with passkey'); btn.id = 'btnPasskey'; btn.style.cssText = 'margin-top:10px;width:100%'; send.parentNode.insertBefore(btn, send.nextSibling); btn.addEventListener('click', pkLogin); }
      btn.classList.toggle('hidden', !(zPkOk() && zpPks().length));
    }
    function openPasskey() {
      zOpenPage('Passkey', function (b) {
        var w = mk('div'); w.style.cssText = 'padding:22px 22px 30px;text-align:center'; b.appendChild(w);
        var ic = mk('div'); ic.style.cssText = 'width:84px;height:84px;margin:6px auto 14px;border-radius:50%;background:rgba(33,192,99,.16);color:#21c063;display:flex;align-items:center;justify-content:center'; ic.innerHTML = '<svg viewBox="0 0 24 24" width="46" height="46" fill="currentColor"><path d="' + ZI.passkey + '"/></svg>'; w.appendChild(ic);
        var t = mk('div', '', 'Passkey'); t.style.cssText = 'font-size:22px;font-weight:700;margin-bottom:8px'; w.appendChild(t);
        var d = mk('div', '', 'Log in to your account and protect your account.'); d.style.cssText = 'opacity:.8;line-height:1.5;margin-bottom:18px'; w.appendChild(d);
        var list = mk('div'); list.style.cssText = 'text-align:left;margin:0 auto 22px;max-width:380px'; w.appendChild(list);
        ['Log in with your face, fingerprint or screen lock', 'Your passkey is stored safely'].forEach(function (r) { var row = mk('div'); row.style.cssText = 'display:flex;gap:10px;align-items:flex-start;margin:10px 0;line-height:1.4'; var c = mk('span', '', '\u2713'); c.style.cssText = 'color:#21c063;font-weight:800;flex:none'; row.appendChild(c); row.appendChild(mk('span', '', r)); list.appendChild(row); });
        var act = mk('div'); w.appendChild(act);
        function mine() { return zpPks().filter(function (x) { return x.phone === myPhone; })[0]; }
        function render() {
          act.innerHTML = '';
          if (!zPkOk()) { var n = mk('div', '', 'Passkeys work in the Zanply Android app. Open Zanply on your phone to create one.'); n.style.cssText = 'opacity:.75;line-height:1.5'; act.appendChild(n); return; }
          var cur = mine();
          if (cur) {
            var ok = mk('div', '', 'Passkey created on this phone'); ok.style.cssText = 'color:#21c063;font-weight:700;margin-bottom:6px'; act.appendChild(ok);
            var s2 = mk('div', '', 'Use "Log in with passkey" on the login screen to open this account without an OTP.'); s2.style.cssText = 'opacity:.7;line-height:1.4;margin-bottom:14px'; act.appendChild(s2);
            var rm = mk('button', 'primary', 'Remove passkey'); rm.style.background = '#d9534f'; act.appendChild(rm);
            rm.addEventListener('click', function () {
              rm.disabled = true; chatCall('pk_remove', { keyId: cur.keyId }).catch(function () {}).then(function () { try { ZanplyNative.pkDelete(cur.keyId); } catch (e) {} zpPksSave(zpPks().filter(function (x) { return x.keyId !== cur.keyId; })); toast('Passkey removed', true); render(); });
            });
          } else {
            var cr = mk('button', 'primary', 'Create passkey'); act.appendChild(cr);
            cr.addEventListener('click', function () {
              var st = ''; try { st = ZanplyNative.pkState(); } catch (e) {}
              if (st === 'none') return toast('Set up a fingerprint, face or screen lock in your phone Settings first, then try again.', false, 4500);
              cr.disabled = true;
              var keyId = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(8)), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
              (window.zNativeBioAuth ? window.zNativeBioAuth('Create passkey') : Promise.resolve()).then(function () {
                var pub = ZanplyNative.pkCreate(keyId); if (!pub) throw new Error('Could not create the passkey on this phone.');
                var nm = (curUser && (curUser.name || curUser.username)) || myPhone || 'Account';
                return chatCall('pk_register', { keyId: keyId, pub: pub, label: nm }).then(function () { var l = zpPks().filter(function (x) { return x.phone !== myPhone; }); l.push({ phone: myPhone, keyId: keyId, name: nm, at: Date.now() }); zpPksSave(l); toast('Passkey created', true); render(); }, function (e) { try { ZanplyNative.pkDelete(keyId); } catch (x) {} throw e; });
              }).catch(function (e) { if (e && e.message !== 'Cancelled') toast((e && e.message) || 'Could not create the passkey.'); }).then(function () { cr.disabled = false; });
            });
          }
        }
        render();
      });
    }
    function zAccountBind3() {
        /* ---------- Passkey (Settings > Account) ---------- */
      ZI.passkey = 'M9 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM2 19.5c0-3 3.2-4.8 7-4.8 1 0 1.9.1 2.8.4a5.2 5.2 0 0 0 .9 3.9V21H3a1 1 0 0 1-1-1.5zM17.5 12a3.5 3.5 0 0 0-1.1 6.8L16.5 21h2v-1.2h1.3v-1.3h1.2l.2-.5-1.8-1.8A3.5 3.5 0 0 0 17.5 12zm0 2a1 1 0 1 1 0 2 1 1 0 0 1 0-2z';
      setTimeout(function () { try { zpPkRefresh(); } catch (e) {} }, 600);
    }

    /* ---------- part 4 of 4 (was lines 3247-3253 of the main script) ---------- */
    function openAccount() {
      zOpenPage('Account', function (b) {
        zrows(b, [['invite', 'Add account', addAccount], '-', ['shield', 'Two-step verification', openTwoStep], ['passkey', 'Passkey', openPasskey], '-',
          ['out', 'Log out', function () { $('btnLogout').click(); document.querySelectorAll('.zpg').forEach(function (e) { e.remove(); }); }, 1],
          ['trash', 'Delete account', openDeleteAccount, 1]]);
      });
    }
