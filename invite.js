/* invite.js - Invite a friend: the invite page and share flow, plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zInviteBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules in this part: any styles it needs are written by the code below when it runs. */

/* ===== invite code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 4231-4327 of the main script) ---------- */
    function invite() {
      var url = location.origin, txt = 'Let\u2019s chat on Zanply! It\u2019s fast, simple, secure messaging and calling for free. This invite expires soon. ' + url;
      function copy(msg) { if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast(msg || 'Invite link copied', true); }, function () { toast('Link: ' + url); }); else toast('Link: ' + url); }
      function irow(box, iconHtml, title, desc, fn) {
        var r = mk('button', 'zrow zrow2'); r.innerHTML = iconHtml + '<div class="rt"><span></span><small></small></div>';
        r.querySelector('.rt span').textContent = title; var s = r.querySelector('small'); if (desc) s.textContent = desc; else s.remove(); r.addEventListener('click', fn); box.appendChild(r); return r;
      }
      var st = document.getElementById('zinvCss') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'zinvCss' }));
      st.textContent = '.zinv-ic{flex:none;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff}.zinv-ic svg{width:24px;height:24px;fill:#fff}';
      function ico(bg, path) { return '<span class="zinv-ic" style="background:' + bg + '"><svg viewBox="0 0 24 24"><path d="' + path + '"/></svg></span>'; }
      function plain(bg, t) { return '<span class="zinv-ic" style="background:' + bg + ';font-weight:800;font-size:22px">' + t + '</span>'; }
      var P = { link: 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
        mail: 'M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z', send: 'M2.01 21L23 12 2.01 3 2 10l15 2-15 2z', chat: 'M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z',
        wa: 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 13.9c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.2z',
        ig: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zm5.2-3.2a1.05 1.05 0 1 1 0 2.1 1.05 1.05 0 0 1 0-2.1z' };
      var igBg = 'linear-gradient(45deg,#f9ce34,#ee2a7b 55%,#6228d7)';
      function openIG() { var go = function () { try { window.open('https://www.instagram.com/direct/new/', '_blank'); } catch (e) {} }; if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast('Invite copied. Paste it in your Instagram message.', true, 4000); go(); }, go); else go(); }
      function openShare() {
        zOpenPage('Share link', function (b) {
          var u = encodeURIComponent(url), t = encodeURIComponent(txt);
          function go(href) { return function () { try { window.open(href, '_blank'); } catch (e) { location.href = href; } }; }
          irow(b, ico('#25d366', P.wa), 'WhatsApp', '', go('https://wa.me/?text=' + t));
          irow(b, plain('#1877f2', 'f'), 'Facebook', '', go('https://www.facebook.com/sharer/sharer.php?u=' + u));
          irow(b, ico('linear-gradient(135deg,#00b2ff,#006aff 50%,#a033ff)', P.chat), 'Messenger', '', function () { location.href = 'fb-messenger://share?link=' + u; setTimeout(go('https://www.facebook.com/sharer/sharer.php?u=' + u), 1200); });
          irow(b, ico('#27a7e7', P.send), 'Telegram', '', go('https://t.me/share/url?url=' + u + '&text=' + encodeURIComponent('Join me on Zanply!')));
          irow(b, plain('#000', 'X'), 'X (Twitter)', '', go('https://twitter.com/intent/tweet?text=' + t));
          irow(b, ico('#34c759', P.chat), 'Messages (SMS)', '', function () { location.href = 'sms:?&body=' + t; });
          irow(b, ico('#6b7280', P.mail), 'Email', '', function () { location.href = 'mailto:?subject=' + encodeURIComponent('Join me on Zanply') + '&body=' + t; });
          irow(b, ico('#475569', P.link), 'Copy link', '', function () { copy('Link copied'); });
          if (navigator.share) irow(b, ico('#21c063', P.send), 'More apps\u2026', '', function () { navigator.share({ title: 'Zanply', text: txt, url: url }).catch(function () {}); });
        });
      }
      function smsTo(num) { location.href = 'sms:' + num + (/iPhone|iPad/.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent(txt); }
      /* Invite a friend: clean contacts list (avatar, name, number, green Invite), A to Z, with search */
      st.textContent += '.zic-sec{position:sticky;top:0;z-index:2;background:var(--bg);padding:14px 20px 8px;font-size:14px;font-weight:600;color:var(--muted)}.zic-row{display:flex;align-items:center;gap:16px;padding:10px 20px}.zic-av{flex:none;width:52px;height:52px;border-radius:50%;background:rgba(128,128,128,.2);display:flex;align-items:center;justify-content:center;color:var(--muted)}.zic-av svg{width:28px;height:28px;fill:currentColor}.zic-t{flex:1;min-width:0}.zic-t b{display:block;font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.zic-t small{display:block;margin-top:2px;font-size:14px;color:var(--muted)}.zic-go{flex:none;border:0;border-radius:8px;background:transparent;color:#21c063;font-size:15px;font-weight:700;padding:10px 4px 10px 12px}.zic-go.done{color:var(--muted);font-weight:600}';
      var PERSON = 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z';
      var SEARCH = 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z';
      function invList(raw) {
        var seen = {}, out = [];
        (raw || []).forEach(function (c) { var d = String((c && c.p) || '').replace(/\D/g, ''); if (!d || seen[d]) return; seen[d] = 1; out.push({ n: String(c.n || '').trim(), p: String(c.p) }); });
        out.sort(function (x, y) { return (x.n || x.p).toLowerCase().localeCompare((y.n || y.p).toLowerCase()); });
        return out;
      }
      function invPage(getAll) {
        zOpenPage('Invite a friend', function (b) {
          var hd = b.parentNode.querySelector('.zpg-h'), sb = mk('button'); sb.style.marginLeft = 'auto'; sb.setAttribute('aria-label', 'Search');
          sb.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="' + SEARCH + '"/></svg>'; hd.appendChild(sb);
          var bar = mk('div', 'hidden'), q = mk('input', 'zin'); bar.style.padding = '8px 16px 2px'; q.placeholder = 'Search name or number'; bar.appendChild(q); b.appendChild(bar);
          var list = mk('div'); b.appendChild(list);
          function paint() {
            list.innerHTML = '';
            var all = getAll(list, paint); if (!all) return;
            var t = q.value.trim().toLowerCase(), td = t.replace(/\D/g, ''), n = 0, rows = mk('div');
            all.forEach(function (c) {
              if (n >= 300) return;
              if (t && (c.n || '').toLowerCase().indexOf(t) < 0 && (!td || String(c.p).replace(/\D/g, '').indexOf(td) < 0)) return; n++;
              var r = mk('div', 'zic-row'), av = mk('div', 'zic-av'), tx = mk('div', 'zic-t'), go = mk('button', 'zic-go', 'Invite');
              av.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + PERSON + '"/></svg>';
              tx.appendChild(mk('b', '', c.n || c.p)); if (c.n) tx.appendChild(mk('small', '', c.p));
              go.addEventListener('click', function () { smsTo(String(c.p).replace(/[^\d+]/g, '')); go.textContent = 'Invited'; go.className = 'zic-go done'; });
              r.appendChild(av); r.appendChild(tx); r.appendChild(go); rows.appendChild(r);
            });
            if (!n) { zempty(list, all.length ? 'No contact matches your search.' : 'No contacts with a phone number were found on this phone.'); return; }
            list.appendChild(mk('div', 'zic-sec', 'From contacts')); list.appendChild(rows);
          }
          sb.addEventListener('click', function () { var hid = bar.classList.toggle('hidden'); if (hid) { q.value = ''; paint(); } else q.focus(); });
          q.addEventListener('input', paint); paint();
        });
      }
      /* In the Android app, use the same contacts permission as the New chat screen (so once allowed there, it works here too). */
      function inviteNative() {
        var N = window.ZanplyNative, cache = null;
        invPage(function (list, repaint) {
          var granted = false; try { granted = N.contactsGranted(); } catch (e) {}
          if (!granted) { zempty(list, 'Allow Zanply to see your phone contacts so you can invite friends from your address book.', 'Allow contacts', function () { askContactsThen(function (ok) { if (ok) repaint(); else toast('Contacts permission was not allowed'); }); }); return null; }
          if (!cache) { var raw = []; try { raw = JSON.parse(N.phoneContacts() || '[]'); } catch (e) {} cache = invList(raw); }
          return cache;
        });
      }
      function fromContacts() {
        if (window.ZanplyNative && typeof window.ZanplyNative.contactsGranted === 'function') { inviteNative(); return; }
        if (navigator.contacts && navigator.contacts.select) {
          navigator.contacts.select(['name', 'tel'], { multiple: true }).then(function (list) {
            var rows = []; (list || []).forEach(function (c) { var n = (c.tel || [])[0]; if (n) rows.push({ n: (c.name || [])[0] || '', p: String(n).replace(/[^\d+]/g, '') }); });
            if (!rows.length) return toast('No contacts selected');
            var data = invList(rows); invPage(function () { return data; });
          }).catch(function () { toast('Allow contacts access to invite friends'); });
        } else if (navigator.share) { navigator.share({ title: 'Zanply', text: txt, url: url }).catch(function () {}); }
        else copy('Contact picking is not supported here. Invite link copied.');
      }
      zOpenPage('Invite a friend', function (b) {
        irow(b, ico(igBg, P.ig), 'Invite from Instagram', 'Anyone you invite can see your number when they join Zanply', openIG);
        irow(b, ico('#21c063', P.link), 'Share link', 'WhatsApp, Facebook, Messenger, Telegram, copy link and more', openShare);
        b.appendChild(mk('div', 'zsec', 'Invite'));
        irow(b, ico('#3b82f6', ZI.invite), 'Invite from contacts', 'Choose friends from your phone contacts', fromContacts);
      });
    }
