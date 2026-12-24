/* storage.js - Storage and data: storage and data, network usage, manage storage, auto-download, Transfer chats and Chat backup login, plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zStorageBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules in this part: any styles it needs are written by the code below when it runs. */

/* ===== storage code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 3 (was lines 3065-3246 of the main script) ---------- */
    /* ---------- Chat backup with email + Transfer chats ---------- */
    function zBoard(title, text) { return wboard(function (d, close) { if (title) { var h1 = mk('div', '', title); h1.style.cssText = 'font-size:17px;font-weight:600;margin-bottom:6px'; d.appendChild(h1); } if (text) d.appendChild(mk('div', '', text)).style.opacity = '.75'; var ok = mk('button', 'primary', 'OK'); ok.style.cssText = 'width:100%;margin-top:16px'; ok.addEventListener('click', close); d.appendChild(ok); }); }
    function backupWithEmail(b) {
      var sec = mk('div'); sec.style.cssText = 'padding:4px 20px 18px'; b.appendChild(sec);
      var t = mk('div', '', 'Back up chats with your email'); t.style.cssText = 'font-weight:700;margin-bottom:6px'; sec.appendChild(t);
      var d = mk('div', '', 'Enter the email that was added to your account. If that account was on another phone, you can bring its chats here.'); d.style.cssText = 'opacity:.75;line-height:1.45;margin-bottom:10px'; sec.appendChild(d);
      var em = zin('Email address', 'text', 120); em.type = 'email'; em.autocomplete = 'email'; em.style.marginBottom = '10px'; sec.appendChild(em);
      var go = mk('button', 'primary', 'Continue'); sec.appendChild(go);
      go.addEventListener('click', function () {
        var v = em.value.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return toast('Enter a valid email address.');
        var res = {}, call = chatCall('backup_lookup', { email: v }).then(function (r) { res.r = r; }, function (e) { res.e = e; });
        go.disabled = true;
        showLoader('Checking account related to this email', 5000).then(function () { return call; }).then(function () {
          go.disabled = false;
          if (res.e) return toast((res.e && res.e.message) || 'Could not check this email.');
          if (!res.r.found) return zBoard('', 'This email doesn\u2019t have account added.');
          if (res.r.same) { zpBackupRun(false).then(function (r) { toast('Backed up ' + r.count + ' messages', true, 3000); }, function (e) { toast((e && e.message) || 'Backup failed'); }); return; }
          backupVerify(v, res.r.mode);
        });
      });
    }
    function backupVerify(email, mode) {
      zOpenPage('Two-step verification', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
        var t = mk('div', 'ai-res'); t.style.cssText = 'line-height:1.5;margin-bottom:14px'; t.textContent = mode === 'pin' ? 'Enter the two-step verification PIN of the account linked to this email.' : 'We sent a 6-digit code to ' + maskEmail(email) + '. Enter it to confirm this account is yours.'; w.appendChild(t);
        var c = zin(mode === 'pin' ? '6-digit PIN' : '6-digit code', mode === 'pin' ? 'password' : 'text', 6); c.inputMode = 'numeric'; c.style.marginBottom = '10px'; w.appendChild(c);
        var m = mk('div', 'zmsg'); w.appendChild(m);
        var go = mk('button', 'primary', 'Back up chat'); go.style.marginTop = '6px'; w.appendChild(go); c.focus();
        go.addEventListener('click', function () {
          m.textContent = ''; if (!/^\d{6}$/.test(c.value.trim())) return m.textContent = 'Enter 6 digits.';
          go.disabled = true; var res = {}, call = chatCall('backup_claim', { email: email, secret: c.value.trim() }).then(function (r) { res.r = r; }, function (e) { res.e = e; });
          showLoader('Backing up chat', 3000).then(function () { return call; }).then(function () {
            go.disabled = false; if (res.e) return m.textContent = (res.e && res.e.message) || 'Something went wrong.';
            closeOv(); try { loadChats(); } catch (e) {} zBoard('Chat backed up', res.r.count ? res.r.count + ' messages were added to this account.' : 'Everything from that account is already here.');
          });
        });
      });
    }
    function transferArt() {
      return '<svg viewBox="0 0 220 120" width="220" height="120" fill="none" aria-hidden="true">' +
        '<rect x="14" y="14" width="56" height="96" rx="12" stroke="var(--acc,#21c063)" stroke-width="4"/><rect x="24" y="28" width="36" height="58" rx="5" fill="var(--acc,#21c063)" opacity=".22"/><circle cx="42" cy="98" r="3" fill="var(--acc,#21c063)"/>' +
        '<rect x="150" y="14" width="56" height="96" rx="12" stroke="var(--acc,#21c063)" stroke-width="4"/><rect x="160" y="28" width="36" height="58" rx="5" fill="var(--acc,#21c063)" opacity=".22"/><circle cx="178" cy="98" r="3" fill="var(--acc,#21c063)"/>' +
        '<path d="M84 50h40m0 0-9-9m9 9-9 9" stroke="var(--acc,#21c063)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M136 78H96m0 0 9-9m-9 9 9 9" stroke="var(--acc,#21c063)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>' +
        '<path d="M32 40h20v12h-9l-5 5v-5h-6z" fill="var(--acc,#21c063)"/><path d="M168 40h20v12h-9l-5 5v-5h-6z" fill="var(--acc,#21c063)" opacity=".7"/></svg>';
    }
    function openTransfer() {
      var kind = 'android';
      var pg = zOpenPage('Transfer chats', function (b) {
        var hd = b.parentNode.querySelector('.zpg-h'), more = mk('button'); hd.style.borderBottom = '0'; hd.querySelector('span').textContent = '';
        more.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>';
        more.setAttribute('aria-label', 'More options'); more.style.marginLeft = 'auto'; hd.appendChild(more);
        more.addEventListener('click', function () { zsheet('Transfer chats', [['Transfer with QR code', function () { transferPick('qr'); }], ['Receive chats on this account (show QR)', openReceive]]); });
        b.style.cssText = 'display:flex;flex-direction:column;padding:0'; var w = mk('div', 'ztr'); b.appendChild(w);
        var art = mk('div', 'art'); art.innerHTML = transferArt(); w.appendChild(art);
        w.appendChild(mk('h2', '', 'Move your chats to a new phone'));
        w.appendChild(mk('div', 'sub2', 'Which kind of phone are you moving to?'));
        var opts = [['android', 'Android', 'Samsung, Pixel, Xiaomi and more'], ['ios', 'iPhone', 'Any iPhone model']], els = {};
        opts.forEach(function (o) {
          var r = mk('button', 'opt' + (o[0] === kind ? ' on' : '')), rd = mk('span', 'rd'), tx = mk('div');
          tx.appendChild(mk('b', '', o[1])); tx.appendChild(mk('small', '', o[2])); r.appendChild(rd); r.appendChild(tx); els[o[0]] = r;
          r.addEventListener('click', function () { kind = o[0]; for (var k in els) els[k].classList.toggle('on', k === kind); });
          w.appendChild(r);
        });
        w.appendChild(mk('div', 'sp'));
        w.appendChild(mk('div', 'note', 'You will be asked to allow a few permissions on the next step.'));
        var go = mk('button', 'go', 'Continue'); w.appendChild(go);
        go.addEventListener('click', function () { transferPick('email'); });
      });
    }
    function transferMethods(kind) {
      zOpenPage('Choose how to transfer', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
        var t = mk('div', 'ai-res'); t.style.cssText = 'line-height:1.5;margin-bottom:16px';
        t.textContent = 'Moving to ' + (kind === 'ios' ? 'an iPhone' : 'an Android phone') + '. Install Zanply on the new phone and sign in there first. All of the chat history since this account was created is moved. Choose how to find the other account.'; w.appendChild(t);
        var be = mk('button', 'primary', 'Transfer with email'), bq = mk('button', 'primary', 'Transfer with QR code'), br = mk('button', '', 'Receive chats on this account (show QR)');
        bq.style.marginTop = '10px'; br.style.marginTop = '10px'; [be, bq, br].forEach(function (x) { w.appendChild(x); });
        be.addEventListener('click', function () { transferPick('email'); }); bq.addEventListener('click', function () { transferPick('qr'); }); br.addEventListener('click', openReceive);
      });
    }
    function openReceive() {
      zOpenPage('Receive chats', function (b) {
        var w = mk('div'); w.style.cssText = 'padding:20px;text-align:center'; b.appendChild(w);
        var t = mk('div', 'ai-res', 'Open Transfer chats on your other account and scan this QR code, or type the code.'); t.style.cssText = 'line-height:1.5;margin-bottom:14px'; w.appendChild(t);
        var box = mk('div', '', 'Making your code\u2026'); w.appendChild(box);
        chatCall('transfer_code_new', {}).then(function (r) {
          box.innerHTML = ''; var qw = mk('div'); qw.style.cssText = 'display:inline-block;background:#fff;padding:8px;border-radius:12px;line-height:0'; qw.innerHTML = zQR.svg('zanply-transfer:' + r.code, 220); box.appendChild(qw);
          var cd = mk('div', '', r.code); cd.style.cssText = 'font-size:28px;letter-spacing:4px;font-weight:800;margin-top:14px'; box.appendChild(cd);
          var n = mk('div', '', 'This code works for 10 minutes.'); n.style.cssText = 'opacity:.7;margin-top:6px'; box.appendChild(n);
        }, function (e) { box.textContent = (e && e.message) || 'Could not make a code.'; });
      });
    }
    function scanTransferCode(onCode) {
      if (!('BarcodeDetector' in window) || !navigator.mediaDevices) return toast('QR scanning is not supported on this phone. Type the code instead.');
      var ov = mk('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#000;display:flex;flex-direction:column'; var v = document.createElement('video'); v.setAttribute('playsinline', ''); v.muted = true; v.style.cssText = 'flex:1;object-fit:cover;width:100%'; ov.appendChild(v);
      var x = mk('button', 'primary', 'Cancel'); x.style.cssText = 'margin:14px'; ov.appendChild(x); document.body.appendChild(ov);
      var stream = null, stop = false; function end() { stop = true; try { stream && stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} ov.remove(); } x.addEventListener('click', end);
      var det = new BarcodeDetector({ formats: ['qr_code'] });
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (s) { stream = s; v.srcObject = s; return v.play(); }).then(function () {
        (function loop() { if (stop) return; det.detect(v).then(function (r) { var m = r && r[0] && /^zanply-transfer:([A-Za-z0-9]{4,12})$/.exec(r[0].rawValue || ''); if (m) { end(); onCode(m[1].toUpperCase()); } else setTimeout(loop, 350); }, function () { setTimeout(loop, 500); }); })();
      }, function () { end(); toast('Allow the camera to scan, or type the code.'); });
    }
    function transferPick(kind) {
      zOpenPage(kind === 'email' ? 'Transfer with email' : 'Transfer with QR code', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
        var tgt = kind === 'email' ? zin('Email of the other account', 'text', 120) : zin('Code from the other account', 'text', 12);
        if (kind === 'email') { tgt.type = 'email'; tgt.autocomplete = 'email'; } else tgt.style.textTransform = 'uppercase'; tgt.style.marginBottom = '10px'; w.appendChild(tgt);
        if (kind === 'email') { var alt = mk('button', '', 'Use a QR code instead'); alt.style.cssText = 'display:block;margin:0 0 12px;padding:0;background:none;border:0;color:var(--acc,#21c063);font-weight:600;font-size:14px'; alt.addEventListener('click', function () { closeOv(); setTimeout(function () { transferPick('qr'); }, 80); }); w.appendChild(alt); }
        if (kind === 'qr') { var sc = mk('button', '', 'Scan QR code'); sc.style.marginBottom = '12px'; sc.addEventListener('click', function () { scanTransferCode(function (c) { tgt.value = c; toast('Code scanned', true, 1800); }); }); w.appendChild(sc); }
        var hd = mk('div', '', 'Choose chats to transfer'); hd.style.cssText = 'font-weight:700;font-size:16px;margin:10px 0 8px'; w.appendChild(hd);
        var list = (typeof allChats !== 'undefined' ? allChats : []).filter(function (c) { return c && !c.group && /^\+\d{7,15}$/.test(c.phone || ''); }), picks = {}, boxes = [];
        function ckBox(on) { var x = mk('span'); x.style.cssText = 'flex:none;width:24px;height:24px;border-radius:6px;border:2px solid ' + (on ? '#21c063' : '#8a9aa3') + ';background:' + (on ? '#21c063' : 'transparent') + ';color:#04160b;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px'; x.textContent = on ? '\u2713' : ''; return x; }
        var card = mk('div'); card.style.cssText = 'border:1px solid var(--border);border-radius:16px;overflow:hidden;background:var(--card)'; w.appendChild(card);
        var allRow = mk('div'); allRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid var(--border);font-weight:700;cursor:pointer'; var cnt = mk('span', '', 'Select all'); allRow.appendChild(cnt); card.appendChild(allRow);
        function paint() {
          var n = Object.keys(picks).length, on = list.length > 0 && n === list.length; cnt.textContent = n ? 'Select all \u2022 ' + n + ' selected' : 'Select all';
          if (allRow._b) allRow._b.remove(); allRow._b = ckBox(on); allRow.appendChild(allRow._b);
          boxes.forEach(function (p) { var o = p.row._b; if (o) o.remove(); p.row._b = ckBox(!!picks[p.ph]); p.row.appendChild(p.row._b); });
        }
        allRow.addEventListener('click', function () { var every = list.length && Object.keys(picks).length === list.length; list.forEach(function (c) { if (every) delete picks[c.phone]; else picks[c.phone] = 1; }); paint(); });
        list.forEach(function (c) {
          var r = mk('div'); r.style.cssText = 'display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid var(--border);cursor:pointer';
          var av = avatar(c); av.style.cssText += ';width:42px;height:42px;font-size:18px;flex:none'; var nm = mk('div', '', labelOf(c) || c.phone); nm.style.cssText = 'flex:1;min-width:0;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
          r.appendChild(av); r.appendChild(nm); boxes.push({ row: r, ph: c.phone });
          r.addEventListener('click', function () { if (picks[c.phone]) delete picks[c.phone]; else picks[c.phone] = 1; paint(); }); card.appendChild(r);
        });
        if (!list.length) { var em = mk('div', '', 'You have no chats to transfer yet.'); em.style.cssText = 'padding:16px;opacity:.7'; card.appendChild(em); }
        paint();
        var go = mk('button', 'primary', 'Transfer'); go.style.marginTop = '16px'; w.appendChild(go);
        go.addEventListener('click', function () {
          var v = tgt.value.trim(); if (kind === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return toast('Enter a valid email address.'); if (kind === 'qr' && !/^[A-Za-z0-9]{4,12}$/.test(v)) return toast('Scan or type the code first.');
          var peers = Object.keys(picks); if (!peers.length) return toast('Choose at least one chat.');
          runTransfer(kind === 'email' ? { email: v } : { code: v.toUpperCase() }, peers, kind);
        });
      });
    }
    function runTransfer(who, peers, kind) {
      var board = wboard(function (d, close) {
        var sp = mk('div', 'zspin'); d.appendChild(sp); var t = mk('div', '', kind === 'email' ? 'Finding account linked to this email' : 'Finding the other account'); t.style.fontWeight = '600'; d.appendChild(t); d._t = t; d._sp = sp; d._close = close;
      });
      var d = board.firstChild, res = {};
      var look = chatCall('transfer_lookup', who).then(function (r) { res.r = r; }, function (e) { res.e = e; });
      var wait = new Promise(function (r) { setTimeout(r, 3000); });
      function msg(title, text) { d.innerHTML = ''; var h1 = mk('div', '', title); h1.style.cssText = 'font-size:17px;font-weight:600;margin-bottom:6px'; d.appendChild(h1); if (text) d.appendChild(mk('div', '', text)).style.opacity = '.75'; var ok = mk('button', 'primary', 'OK'); ok.style.cssText = 'width:100%;margin-top:16px'; ok.addEventListener('click', function () { board.remove(); }); d.appendChild(ok); }
      Promise.all([look, wait]).then(function () {
        if (res.e) return msg('Could not find the account', (res.e && res.e.message) || 'Try again.');
        if (!res.r.found) return msg(res.r.self ? 'That is this account' : 'No account found', res.r.self ? 'Use the email or code of your other account.' : (kind === 'email' ? 'This email doesn\u2019t have account added.' : 'This code is not valid or has expired.'));
        if (res.r.needPin && !who.pin) {
          d.innerHTML = ''; var ph = mk('div', '', 'Two-step verification'); ph.style.cssText = 'font-size:17px;font-weight:700;margin-bottom:6px'; d.appendChild(ph);
          d.appendChild(mk('div', '', 'This account is protected. Enter its 6-digit two-step verification PIN to continue.')).style.opacity = '.75';
          var pin = zin('6-digit PIN', 'password', 6); pin.inputMode = 'numeric'; pin.style.margin = '12px 0 6px'; d.appendChild(pin); var pe = mk('div', 'zmsg'); pe.style.color = '#ef4444'; d.appendChild(pe);
          var pg = mk('button', 'primary', 'Continue'); pg.style.cssText = 'width:100%;margin-top:8px'; d.appendChild(pg); var pc2 = mk('button', '', 'Cancel'); pc2.style.cssText = 'width:100%;margin-top:8px'; pc2.addEventListener('click', function () { board.remove(); }); d.appendChild(pc2);
          pg.addEventListener('click', function () { if (!/^\d{6}$/.test(pin.value.trim())) { pe.textContent = 'Enter the 6-digit PIN.'; return; } who.pin = pin.value.trim(); pg.disabled = true; pg.textContent = 'Checking\u2026';
            chatCall('transfer_chat', Object.assign({ peer: peers[0] }, who)).then(function () { startTransfer(true); }, function (e) { pg.disabled = false; pg.textContent = 'Continue'; delete who.pin; pe.textContent = (e && e.message) || 'Wrong PIN. Try again.'; }); });
          return;
        }
        startTransfer(false);
        function startTransfer(firstDone) {
        d.innerHTML = ''; var t = mk('div', '', 'Transferring chat'); t.style.cssText = 'font-weight:600;margin-bottom:12px'; d.appendChild(t);
        var track = mk('div'); track.style.cssText = 'height:12px;border-radius:99px;background:rgba(128,128,128,.3);overflow:hidden'; var fill = mk('div'); fill.style.cssText = 'height:100%;width:0;background:#21c063;border-radius:99px;transition:width .35s ease'; track.appendChild(fill); d.appendChild(track);
        var pc = mk('div', '', '0%'); pc.style.cssText = 'margin-top:8px;opacity:.7;font-size:13px'; d.appendChild(pc);
        var i = firstDone ? 1 : 0, failed = 0;
        (function next() {
          if (i >= peers.length) { fill.style.width = '100%'; pc.textContent = '100%'; return setTimeout(function () { failed ? msg('Chats transferred', failed + ' chat(s) could not be transferred.') : msg('Successfully chat transferred', ''); }, 500); }
          chatCall('transfer_chat', Object.assign({ peer: peers[i] }, who)).then(function () {}, function () { failed++; }).then(function () { i++; var p = Math.round(i / peers.length * 100); fill.style.width = p + '%'; pc.textContent = p + '%'; setTimeout(next, 350); });
        })();
        }
      });
    }
    function zStorageBind1() {
        /* ---------- Transfer chats: step 1 = choose the type of the new phone, step 2 = choose how to find the other account ---------- */
      zInjectCss('ztrcss', [
      '.ztr{display:flex;flex-direction:column;align-items:center;flex:1 0 auto;padding:8px 22px calc(18px + env(safe-area-inset-bottom,0px));box-sizing:border-box;text-align:center}',
      '.ztr .art{margin:clamp(12px,6vh,56px) 0 clamp(16px,5vh,40px)}',
      '.ztr h2{margin:0 0 10px;font-size:25px;line-height:1.25;font-weight:700}',
      '.ztr .sub2{margin:0 0 26px;color:var(--muted);font-size:15px;line-height:1.45}',
      '.ztr .opt{display:flex;align-items:center;gap:16px;width:100%;box-sizing:border-box;text-align:left;padding:16px 18px;margin-bottom:12px;border-radius:18px;border:1.5px solid var(--border);background:var(--card);color:inherit;font:inherit}',
      '.ztr .opt .rd{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid var(--muted);display:flex;align-items:center;justify-content:center}',
      '.ztr .opt.on{border-color:var(--acc,#21c063);box-shadow:0 0 0 1px var(--acc,#21c063) inset}',
      '.ztr .opt.on .rd{border-color:var(--acc,#21c063)}.ztr .opt.on .rd:after{content:"";width:11px;height:11px;border-radius:50%;background:var(--acc,#21c063)}',
      '.ztr .opt b{display:block;font-size:17px;font-weight:600}.ztr .opt small{display:block;margin-top:2px;color:var(--muted);font-size:14px}',
      '.ztr .sp{flex:1}',
      '.ztr .note{margin:22px 0 14px;color:var(--muted);font-size:13.5px;line-height:1.4}',
      '.ztr .go{width:100%;padding:15px;border-radius:999px;border:0;background:var(--acc,#21c063);color:#06140c;font-size:16px;font-weight:700}'
    ].join('\n'));
    }

    /* ---------- part 2 of 3 (was lines 3982-4072 of the main script) ---------- */
    var NET, netT, DL_KINDS;
    function netCat(body) { var a = ''; try { a = (JSON.parse(body) || {}).action || ''; } catch (e) {} return /^(media|avatar)/.test(a) ? 'media' : /status/.test(a) ? 'status' : /call/.test(a) ? 'calls' : 'messages'; }
    function netAdd(k, n, cat) { NET[k] += n; if (cat) { var q = NET.c[cat] = NET.c[cat] || { s: 0, r: 0 }; q[k] += n; } clearTimeout(netT); netT = setTimeout(function () { lsSet('zaply_net', NET); }, 2500); }
    function fmtBytes(n) { if (n < 1024) return n + ' B'; if (n < 1048576) return (n / 1024).toFixed(1) + ' KB'; if (n < 1073741824) return (n / 1048576).toFixed(1) + ' MB'; return (n / 1073741824).toFixed(2) + ' GB'; }
    function dlDefault() { return { mobile: { photos: true, audio: false, video: false, docs: false }, wifi: { photos: true, audio: true, video: true, docs: true }, roaming: { photos: false, audio: false, video: false, docs: false } }; }
    function stSet() {
      var d = { lessData: false, upHD: false, net: 'auto', dl: dlDefault() }, s = lsGet('zaply_stor', {}); for (var k in s) d[k] = s[k];
      var D = dlDefault(); ['mobile', 'wifi', 'roaming'].forEach(function (n) { var v = d.dl && d.dl[n]; if (v && typeof v === 'object') for (var q in v) D[n][q] = !!v[q]; else if (typeof v === 'boolean') for (var q2 in D[n]) D[n][q2] = q2 === 'photos' ? v : false; });
      d.dl = D; return d;
    }
    function stSave(k, v) { var s = stSet(); s[k] = v; lsSet('zaply_stor', s); }
    function upQ() { return stSet().upHD ? { side: 2560, q: 0.92 } : { side: 1280, q: 0.82 }; }
    function autoDl(kind) { return !!stSet().dl[netKind()][kind || 'photos']; }
    function localBytes() { var n = 0; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); n += (k.length + (localStorage.getItem(k) || '').length) * 2; } } catch (e) {} return n; }
    function openStorage() {
      zOpenPage('Storage and data', function (b) {
        zrow2(b, 'folder', 'Manage storage', '', openManageStorage);
        var nr = zrow2(b, 'net', 'Network usage', fmtBytes(NET.s) + ' sent \u2022 ' + fmtBytes(NET.r) + ' received', openNetUsage);
        zswitchRow(b, 'Use less data for calls', '', stSet().lessData, function (v) { stSave('lessData', v); });
        b.appendChild(mk('div', 'zsep'));
        zoptRow(b, 'Media upload quality', function () { return stSet().upHD ? 'HD quality' : 'Standard quality'; }, function (ref) { zpick('Media upload quality', [['std', 'Standard quality'], ['hd', 'HD quality']], stSet().upHD ? 'hd' : 'std', function (v) { stSave('upHD', v === 'hd'); ref(); }); });
        b.appendChild(mk('div', 'zsec', 'Media auto-download'));
        b.appendChild(mk('div', 'zfoot', 'Choose which media downloads by itself on each connection. Anything not downloaded loads when you tap it.'));
        zoptRow(b, 'Connection type', function () { var n = stSet().net; return n === 'mobile' ? 'Mobile data' : n === 'wifi' ? 'Wi-Fi' : 'Automatic (now: ' + netNow() + ')'; }, function (ref) { zpick('Connection type', [['auto', 'Detect automatically'], ['mobile', 'Mobile data'], ['wifi', 'Wi-Fi']], stSet().net, function (v) { stSave('net', v); ref(); }); });
        [['mobile', 'When using mobile data'], ['wifi', 'When connected on Wi-Fi'], ['roaming', 'When roaming']].forEach(function (x) {
          function lab() { var on = DL_KINDS.filter(function (k) { return stSet().dl[x[0]][k[0]]; }).map(function (k) { return k[1]; }); return on.length ? on.join(', ') : 'No media'; }
          zoptRow(b, x[1], lab, function (ref) {
            zOpenPage(x[1], function (c) {
              DL_KINDS.forEach(function (k) { zswitchRow(c, k[1], '', stSet().dl[x[0]][k[0]], function (v) { var d = stSet().dl; d[x[0]][k[0]] = v; stSave('dl', d); ref(); }); });
              var nm = mk('button', '', 'No media'); nm.style.cssText = 'margin:14px 20px;width:calc(100% - 40px)'; c.appendChild(nm);
              nm.addEventListener('click', function () { var d = stSet().dl; DL_KINDS.forEach(function (k) { d[x[0]][k[0]] = false; }); stSave('dl', d); ref(); closeOv(); });
            });
          });
        });
        zswitchRow(b, 'I am roaming', 'Turn on while roaming so the roaming rules above apply (browsers cannot detect roaming).', localStorage.getItem('zaply_roam') === '1', function (v) { try { localStorage.setItem('zaply_roam', v ? '1' : '0'); } catch (e) {} });
      });
    }
    function openNetUsage() {
      zOpenPage('Network usage', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
        var tot = mk('div'); function paint() {
          tot.innerHTML = '<div class="sub">Usage</div><div style="font-size:30px;font-weight:700;margin:2px 0 8px">' + fmtBytes(NET.s + NET.r) + '</div><div style="display:flex;gap:40px"><div><span class="sub">\u2191 Sent</span><br><b>' + fmtBytes(NET.s) + '</b></div><div><span class="sub">\u2193 Received</span><br><b>' + fmtBytes(NET.r) + '</b></div></div>';
          rows.innerHTML = ''; var max = 1; ['calls', 'media', 'messages', 'status'].forEach(function (k) { var q = NET.c[k] || { s: 0, r: 0 }; max = Math.max(max, q.s + q.r); });
          [['calls', 'Calls'], ['media', 'Media'], ['messages', 'Messages'], ['status', 'Status']].forEach(function (k) {
            var q = NET.c[k[0]] || { s: 0, r: 0 }, r = mk('div'); r.style.margin = '22px 0 0';
            r.innerHTML = '<div style="display:flex;justify-content:space-between"><b>' + k[1] + '</b><span class="sub">\u2191 ' + fmtBytes(q.s) + ' &nbsp; \u2193 ' + fmtBytes(q.r) + '</span></div><div style="height:5px;border-radius:3px;background:rgba(128,128,128,.25);margin-top:8px"><div style="height:5px;border-radius:3px;background:var(--acc,#21c063);width:' + Math.max(2, Math.round((q.s + q.r) / max * 100)) + '%"></div></div>';
            rows.appendChild(r);
          });
        }
        var rows = mk('div'); w.appendChild(tot); w.appendChild(rows); paint();
        var rs = mk('button', '', 'Reset statistics'); rs.style.marginTop = '28px'; w.appendChild(rs); rs.addEventListener('click', function () { NET.s = 0; NET.r = 0; NET.c = {}; lsSet('zaply_net', NET); paint(); });
        w.appendChild(mk('div', 'sub', 'Counts what this app sends and receives on this phone.'));
      });
    }
    function openManageStorage() {
      zOpenPage('Manage storage', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px 6px'; b.appendChild(w);
        var top = mk('div'); w.appendChild(top); var bar = mk('div'); bar.style.cssText = 'height:10px;border-radius:5px;background:rgba(128,128,128,.25);margin:12px 0 4px;overflow:hidden'; var fill = mk('div'); fill.style.cssText = 'height:10px;background:var(--acc,#21c063);width:2%'; bar.appendChild(fill); w.appendChild(bar);
        var chips = mk('div'); chips.style.cssText = 'display:flex;gap:8px;margin:14px 0'; w.appendChild(chips); var list = mk('div'); b.appendChild(list); var flt = 'all';
        function items() {
          var out = [];
          try { Object.keys(localStorage).forEach(function (k) { var m = /^zaply_th_(.+)$/.exec(k); if (!m) return; var id = m[1], c = (allChats || []).filter(function (x) { return x && (x.id === id || x.phone === id || String(x.chat) === id); })[0]; out.push({ k: k, id: id, name: (c && (savedName(c.phone) || c.name)) || id, group: /^g:/.test(id) || !!(c && c.group), bytes: (k.length + (localStorage.getItem(k) || '').length) * 2 }); }); } catch (e) {}
          return out.sort(function (a, c) { return c.bytes - a.bytes; });
        }
        function paint() {
          var all = items(), tot = all.reduce(function (s, x) { return s + x.bytes; }, 0) + 0;
          top.innerHTML = '<span style="font-size:26px;font-weight:700">' + fmtBytes(localBytes()) + '</span> <span class="sub">used by Zanply</span>';
          if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (e) { if (e && e.quota) { fill.style.width = Math.max(2, Math.min(100, (e.usage || 0) / e.quota * 100)) + '%'; top.innerHTML += '<div class="sub" style="margin-top:4px">' + fmtBytes(Math.max(0, e.quota - (e.usage || 0))) + ' free on this phone</div>'; } }).catch(function () {});
          list.innerHTML = ''; var shown = all.filter(function (x) { return flt === 'all' || (flt === 'groups' ? x.group : !x.group); });
          if (!shown.length) list.appendChild(mk('div', 'zfoot', 'Nothing saved on this phone.'));
          shown.forEach(function (x) { var r = mk('button', 'zir'), t = mk('div', 'zt', x.name), s = mk('span', 'sub', fmtBytes(x.bytes)); r.appendChild(t); r.appendChild(s); list.appendChild(r);
            r.addEventListener('click', function () { zconfirm('Clear the saved history of ' + x.name + ' on this phone? Messages stay on the server.', function () { try { localStorage.removeItem(x.k); } catch (e) {} paint(); toast('Cleared', true); }, 'Clear'); }); });
        }
        [['all', 'All'], ['chats', 'Chats'], ['groups', 'Groups']].forEach(function (f) { var c = mk('button', '', f[1]); c.style.cssText = 'padding:6px 16px;border-radius:18px;width:auto'; c.addEventListener('click', function () { flt = f[0]; paint(); }); chips.appendChild(c); });
        var c2 = mk('button', '', 'Clear downloaded pictures'); c2.style.cssText = 'margin:8px 20px 20px;display:block'; b.appendChild(c2);
        c2.addEventListener('click', function () { zconfirm('Remove downloaded pictures kept on this phone?', function () {
          try { localStorage.removeItem('zaply_photos'); } catch (e) {} PH = {}; if (window.caches) caches.keys().then(function (ks) { ks.forEach(function (k) { if (/^zanply-v/.test(k)) caches.delete(k); }); }).catch(function () {}); paint(); toast('Cleared', true); }, 'Clear'); });
        paint();
      });
    }
    function zStorageBind2() {
        /* ---------- Storage and data ---------- */
      NET = lsGet('zaply_net', { s: 0, r: 0 });
      netT = 0;
      NET.c = NET.c || {};
      (function () {
      var f = window.fetch; if (!f || window.__zfetch) return; window.__zfetch = 1;
      window.fetch = function (u, init) {
        var cat = 'media'; try { var bd = init && init.body; if (typeof bd === 'string') { cat = netCat(bd); netAdd('s', bd.length, cat); } else if (bd && bd.size) netAdd('s', bd.size, 'media'); } catch (e) {}
        return f.apply(this, arguments).then(function (res) {
          try { var cl = +res.headers.get('content-length'); if (cl) netAdd('r', cl, cat); else if (res.type !== 'opaque') res.clone().blob().then(function (x) { netAdd('r', x.size, cat); }).catch(function () {}); } catch (e) {}
          return res;
        });
      };
    })();
      DL_KINDS = [['photos', 'Photos'], ['audio', 'Audio'], ['video', 'Videos'], ['docs', 'Documents']];
    }

    /* ---------- part 3 of 3 (was lines 4522-4550 of the main script) ---------- */
    var NETT;
    function netSet(t) { t = String(t || '').toLowerCase(); if (t === 'none' || t === 'unknown') t = ''; NETT = t; }
    function netPoll() {
      try { var NZ = window.ZanplyNative; if (NZ && NZ.netType) { var v = NZ.netType(); if (v && typeof v.then !== 'function') { netSet(v); return; } } } catch (e) {}
      try { var N = (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Network) || (window.Capacitor && window.Capacitor.nativePromise && null);
        if (N && N.getStatus) N.getStatus().then(function (s) { netSet(s && s.connectionType); }, function () {}); } catch (e) {}
    }
    /* returns 'wifi' | 'mobile' | 'roaming' | 'unknown' (never guesses Wi-Fi when it cannot tell) */
    function netDetect() {
      var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection, ty = ((c && c.type && c.type !== 'unknown' && c.type !== 'none') ? c.type : NETT) || '';
      if (ty === 'wifi' || ty === 'ethernet') return 'wifi';
      if (/^(cellular|[2-5]g|wimax)$/.test(ty)) return 'mobile';
      if (c && (c.saveData || /^(slow-2g|2g|3g)$/.test(c.effectiveType || ''))) return 'mobile';
      return 'unknown';
    }
    function netKind() {
      if (localStorage.getItem('zaply_roam') === '1') return 'roaming';
      var m = stSet().net; if (m === 'mobile' || m === 'wifi') return m;
      var d = netDetect(); return d === 'unknown' ? 'mobile' : d; /* if unsure, protect the user's data */
    }
    function netNow() { if (localStorage.getItem('zaply_roam') === '1') return 'Roaming'; var m = stSet().net; if (m === 'mobile' || m === 'wifi') return { wifi: 'Wi-Fi', mobile: 'Mobile data' }[m]; var d = netDetect(); return d === 'unknown' ? 'Mobile data (could not detect)' : { wifi: 'Wi-Fi', mobile: 'Mobile data' }[d]; }
    function zStorageBind3() {
        /* ---------- Connection used for auto-download ---------- */
      NETT = '';
      (function () {
      netPoll();
      try { var N = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Network; if (N && N.addListener) N.addListener('networkStatusChange', function (s) { netSet(s && s.connectionType); }); } catch (e) {}
      try { var c = navigator.connection; if (c && c.addEventListener) c.addEventListener('change', netPoll); } catch (e) {}
      window.addEventListener('online', netPoll); window.addEventListener('offline', netPoll);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) netPoll(); });
      setInterval(netPoll, 15000);
    })();
    }
