/* media.js - Media messages: sending and receiving photos, videos, files and voice notes: upload queue and retry, offline storage, thumbnails, image preparation and the media and audio message bubbles, plus their styles.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zMediaBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== media styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zMediaCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZMEDIA_CSS = [
String.raw`.mcap{padding:6px 4px 2px;font-size:15px;line-height:1.35;white-space:pre-wrap;word-break:break-word}
    .mvo{border:none;background:transparent;color:inherit;font:inherit;font-weight:600;padding:12px 14px;display:flex;gap:8px;align-items:center}
    .mvo:disabled{opacity:.65}`,
String.raw`.mfwd{position:absolute;top:50%;margin-top:-18px;width:36px;height:36px;border-radius:50%;border:none;background:rgba(18,26,30,.78);color:#d5dde0;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}`,
String.raw`.mimg,.mvx{overflow:hidden}`,
String.raw`.mvx{position:relative;width:min(250px,66vw);border-radius:14px;background:#10181c;cursor:pointer}
.mvx video{width:100%;height:100%;object-fit:cover;display:block}
.mvx.playing{aspect-ratio:auto!important}.mvx.playing video{max-height:62vh;object-fit:contain;background:#000}
.mvposter{position:absolute;inset:0;pointer-events:none}
.mvpl{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;border:none;background:rgba(0,0,0,.5);color:#fff;display:flex;align-items:center;justify-content:center;padding:0}
.mvi{position:absolute;left:8px;bottom:8px;display:flex;align-items:center;gap:5px;color:#fff;font-size:12px;background:rgba(0,0,0,.45);border-radius:12px;padding:2px 8px}`,
String.raw`.mvo{padding:10px 16px 6px 10px!important;gap:10px!important;font-size:17px}
.mvo .vi{color:#25d366;display:flex}
.mvo:disabled{opacity:1!important}`,
String.raw`.mvid{width:min(260px,70vw);border-radius:12px;overflow:hidden;background:#000}.mvid video{width:100%;display:block;max-height:60vh}
.mvidb{width:100%;min-height:150px;border:none;border-radius:0;background:#111;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-size:14px}
.mvp{width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-size:20px}`
];
function zMediaCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-media', n); s.textContent = ZMEDIA_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== media code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 2 (was lines 1590-1762 of the main script) ---------- */
    var MEDIA_MAX, mediaCache, mediaUrl, moDbP, mflush;
    function bytesToB64(u8) { var s = '', CH = 0x8000; for (var i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH)); return btoa(s); }
    function b64ToBytes(t) { var b = atob(t), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
    function fmtSize(n) { return n < 1024 ? n + ' B' : n < 1048576 ? Math.round(n / 1024) + ' KB' : (n / 1048576).toFixed(1) + ' MB'; }
    function fmtDur(s) { s = Math.round(s || 0); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
    function parseTail(body, n) { try { return JSON.parse(body.slice(n)); } catch (e) { return null; } }
    function previewOf(b, pending) {
      if (typeof b !== 'string') return '';
      if (b === '__deleted__') return '\ud83d\udeab This message was deleted';
      if (b.indexOf('__call__') === 0) return '\ud83d\udcde Call';
      if (b.indexOf('__loc__') === 0) { var lc0 = parseTail(b, 7); return '\ud83d\udccd ' + ((lc0 && lc0.t) ? String(lc0.t).replace(/\s+/g, ' ').slice(0, 60) : 'Location'); }
      if (b.indexOf('__fwd__') === 0) { var fw0 = parseTail(b, 7) || {}; return '\u21AA ' + String(fw0.t || 'Forwarded post').replace(/\s+/g, ' ').slice(0, 60); }
      if (b.indexOf('__chpost__') === 0) { var cp0 = parseTail(b, 10) || {}; return '\ud83d\udce2 ' + String(cp0.t || 'Channel post').replace(/\s+/g, ' ').slice(0, 60); }
      if (b.indexOf('__game__') === 0) return '\ud83c\udfae Tic-Tac-Toe';
      if (b.indexOf('__album__') === 0) { var al0 = parseTail(b, 9) || {}; return '\ud83d\udcf7 ' + ((al0.i || []).length || 2) + ' photos'; }
      if (b.indexOf('__media__') === 0) {
        var m = parseTail(b, 9) || {}, t = m.k === 'image' ? '\ud83d\udcf7 Photo' : m.k === 'video' ? '\ud83c\udfa5 Video' : m.k === 'audio' ? '\ud83c\udfa4 Voice message' : '\ud83d\udcce ' + (m.n || 'File');
        return t;
      }
      return b;
    }
    function moDb() { return moDbP || (moDbP = new Promise(function (res, rej) { var r = indexedDB.open('zanply_mout', 1); r.onupgradeneeded = function () { r.result.createObjectStore('b'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; })); }
    function moTx(mode, fn) { return moDb().then(function (d) { return new Promise(function (res, rej) { var t = d.transaction('b', mode), q = fn(t.objectStore('b')); t.oncomplete = function () { res(q && q.result); }; t.onerror = t.onabort = function () { rej(t.error); }; }); }); }
    function moPut(t, blob) { return moTx('readwrite', function (st) { return st.put(blob, t); }); }
    function moGet(t) { return moTx('readonly', function (st) { return st.get(t); }); }
    function moDel(t) { return moTx('readwrite', function (st) { return st.delete(t); }); }
    function mout() { try { return JSON.parse(localStorage.getItem('zaply_mout') || '[]') || []; } catch (e) { return []; } }
    function setMout(a) { try { localStorage.setItem('zaply_mout', JSON.stringify(a)); } catch (e) {} }
    var upNow = null;   /* {t, xhr} of the upload running right now, so the cross can stop it */
    (function () {
      var st2 = document.createElement('style');
      st2.textContent = '#msgs .mimg,#msgs .mvx{position:relative}#msgs .mblur{position:absolute;inset:-12px;background-size:cover;background-position:center;filter:blur(10px);pointer-events:none}' +
        '#msgs .mimg.ok .mblur{display:none}#msgs .mimg:not(.ok):not(.err)::after{position:relative;z-index:1}' +
        '#msgs .mimg .mdl{position:relative;z-index:1;display:flex;align-items:center;gap:8px;padding:12px 18px;border-radius:26px;background:rgba(0,0,0,.5);color:#fff;font-size:15px}#msgs .mimg .mdl svg{width:22px;height:22px}';
      document.head.appendChild(st2);
    })();
    (function () {
      var st = document.createElement('style');
      st.textContent = '#msgs .bub.pending .mfwd{display:none!important}#msgs .bub.pending .mimg,#msgs .bub.pending .mvx{position:relative}' +
        '#msgs .bub.pending .mupx{position:absolute;left:50%;top:50%;z-index:4;width:54px;height:54px;margin:-27px 0 0 -27px;padding:0;border:0;border-radius:50%;background:rgba(0,0,0,.6);color:#fff;display:flex;align-items:center;justify-content:center;font-size:21px;line-height:1}' +
        '#msgs .bub.pending .mupx svg{position:absolute;left:3px;top:3px;width:48px;height:48px;transform:rotate(-90deg)}#msgs .bub.pending .mupx circle{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-dasharray:138;stroke-dashoffset:110;transition:stroke-dashoffset .2s}' +
        '#msgs .bub.pending .mupx.wait svg{animation:zmupx 1.1s linear infinite}@keyframes zmupx{from{transform:rotate(-90deg)}to{transform:rotate(270deg)}}' +
        '#msgs .bub.pending.failed .mupx{display:none}';
      document.head.appendChild(st);
    })();
    function upRing(el, it) {
      if (it.kind !== 'image' && it.kind !== 'video') return;
      var host = el.querySelector('.mimg,.mvx') || el;
      var b = mk('button', 'mupx wait'); b.type = 'button'; b.setAttribute('aria-label', 'Cancel upload');
      b.innerHTML = '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22"/></svg><span>\u2715</span>';
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var x = upNow && upNow.t === it.t ? upNow.xhr : null;
        dropMedia(it); if (x) x.abort();
      });
      host.appendChild(b);
    }
    function upProgress(t, f) {
      var b = document.querySelector('#msgs .bub.pending[data-t="' + t + '"] .mupx'); if (!b) return;
      b.classList.remove('wait'); b.querySelector('circle').style.strokeDashoffset = String(138 * (1 - Math.max(0.05, f)));
    }
    function stillQueued(t) { return mout().some(function (x) { return x.t === t; }); }
    function pendMediaBubble(it, blob) {
      if (document.querySelector('#msgs .bub[data-t="' + it.t + '"]')) return;
      var pid = 'p_' + it.t; mediaCache[pid] = Promise.resolve(new Blob([blob], { type: (it.meta && it.meta.m) || blob.type }));
      var el = renderMedia({ body: '__media__' + JSON.stringify(Object.assign({ id: pid, k: it.kind }, it.meta)), mine: true });
      el.classList.add('pending'); el.setAttribute('data-t', it.t);
      var sm = mk('small', '', hhmm(parseInt(it.t, 10) || Date.now())); sm.appendChild(tickEl(0)); el.appendChild(sm);
      var rb = mk('button', 'mretry', 'Retry'); rb.addEventListener('click', function (e) { e.stopPropagation(); retryMedia(it.t); }); el.appendChild(rb);
      el.classList.toggle('failed', it.st === 'f');
      upRing(el, it);
      $('msgs').appendChild(el); $('msgs').scrollTop = $('msgs').scrollHeight;
    }
    /* after the upload the message itself still has to reach the server. The app draws that step as a line of text ("Photo");
       keep the picture on screen instead, with the clock on it, until the server has it. */
    function keepPicture() {
      var out; try { out = JSON.parse(localStorage.getItem('zaply_out') || '[]'); } catch (e) { return; }
      Array.prototype.forEach.call(document.querySelectorAll('#msgs .bub.pending[data-t]:not(.media)'), function (old) {
        var it = out.filter(function (x) { return x.t === old.getAttribute('data-t'); })[0];
        if (!it || String(it.body).indexOf('__media__') !== 0) return;
        var meta; try { meta = JSON.parse(it.body.slice(9)); } catch (e) { return; }
        if ((meta.k !== 'image' && meta.k !== 'video') || meta.vo) return;
        var el = renderMedia({ body: it.body, mine: true }); el.classList.add('pending'); el.setAttribute('data-t', it.t);
        var sm = mk('small', '', hhmm(parseInt(it.t, 10) || Date.now())); sm.appendChild(tickEl(0)); el.appendChild(sm);
        var fail = old.querySelector('.msfail'); if (fail) { el.appendChild(fail); el.classList.add('failed', 'msbad'); }
        old.replaceWith(el);
      });
    }
    function paintPending() {
      var a = mout(); Array.prototype.forEach.call(document.querySelectorAll('#msgs .bub.pending[data-t]'), function (el) { var it = a.filter(function (x) { return x.t === el.getAttribute('data-t'); })[0]; if (it) el.classList.toggle('failed', it.st === 'f'); });
    }
    function dropMedia(it) { setMout(mout().filter(function (x) { return x.t !== it.t; })); moDel(it.t).catch(function () {}); var el = document.querySelector('#msgs .bub[data-t="' + it.t + '"]'); if (el) el.remove(); }
    function retryMedia(t) {
      var a = mout(); a.forEach(function (x) { if (x.t === t) x.st = 'p'; }); setMout(a); paintPending();
      if (navigator.onLine === false) toast('No internet. It will send when you are back online.'); flushMedia();
    }
    function uploadMedia(chat, blob, onProgress) {
      var group = isGroupId(chat);
      return blob.arrayBuffer().then(function (ab) { var u8 = new Uint8Array(ab); return group ? u8 : E2E.encryptBytes(chat, u8); }).then(function (out) {
        return chatCall('media_sign', { to: chat, size: out.length }).then(function (sg) {
          var fd = new FormData(); fd.append('file', new Blob([out]));
          fd.append('api_key', sg.api_key); fd.append('timestamp', sg.timestamp); fd.append('signature', sg.signature); fd.append('public_id', sg.public_id); fd.append('type', sg.type);
          var upUrl = 'https://api.cloudinary.com/v1_1/' + sg.cloud_name + '/raw/upload';
          if (onProgress && window.XMLHttpRequest) {   /* fetch cannot report upload progress, so a caller that wants it gets the same request through XMLHttpRequest */
            return new Promise(function (resolve, reject) {
              var xh = new XMLHttpRequest(); xh.open('POST', upUrl);
              if (onProgress.onXhr) onProgress.onXhr(xh);
              xh.upload.onprogress = function (ev) { if (ev && ev.lengthComputable && ev.total) { try { onProgress(Math.min(0.99, ev.loaded / ev.total)); } catch (e) {} } };
              xh.onload = function () { if (xh.status >= 200 && xh.status < 300) { try { onProgress(1); } catch (e) {} resolve({ id: sg.id }); } else reject(new Error('Upload failed. Try again.')); };
              xh.onerror = xh.ontimeout = xh.onabort = function () { reject(new Error('Could not reach the file server. Check your internet.')); };
              xh.send(fd);
            });
          }
          return fetch(upUrl, { method: 'POST', body: fd }).then(function (up) { if (!up.ok) throw new Error('Upload failed. Try again.'); return { id: sg.id }; });
        });
      });
    }
    function flushMedia() {
      if (mflush || navigator.onLine === false) return;
      var it = mout().filter(function (x) { return x.st !== 'f'; })[0]; if (!it) return;
      mflush = true;
      moGet(it.t).then(function (blob) {
        if (!blob) { var e0 = new Error('gone'); e0.gone = 1; throw e0; }
        if (!stillQueued(it.t)) { var e1 = new Error('cancelled'); e1.gone = 1; throw e1; }
        var prog = function (f) { upProgress(it.t, f); };
        prog.onXhr = function (x) { upNow = { t: it.t, xhr: x }; if (!stillQueued(it.t)) setTimeout(function () { x.abort(); }, 0); };
        return uploadMedia(it.to, blob, prog).then(function (r) { return { r: r, blob: blob }; });
      }).then(function (x) {
        upNow = null;
        if (!stillQueued(it.t)) { mflush = false; return flushMedia(); }   /* cancelled: nothing is sent */
        mediaCache[x.r.id] = Promise.resolve(new Blob([x.blob], { type: (it.meta && it.meta.m) || x.blob.type }));
        if (mediaUrl['p_' + it.t]) mediaUrl[x.r.id] = mediaUrl['p_' + it.t];   /* same picture, so it does not load a second time */
        var group = isGroupId(it.to); dropMedia(it);
        queueMsg(it.to, '__media__' + JSON.stringify(Object.assign({ id: x.r.id, c: 1, k: it.kind, e: group ? 0 : 1 }, it.meta)));
        mflush = false; flushMedia();
      }).catch(function (e) {
        mflush = false; upNow = null;
        if (!stillQueued(it.t)) return flushMedia();   /* cancelled with the cross */
        if (e && e.gone) { dropMedia(it); return flushMedia(); }
        if (e && e.blocked) { curBlocked = true; setBlockedUI(); dropMedia(it); return toast((e && e.message) || 'You blocked this contact.'); }
        var why = (e && e.message) ? String(e.message) : ''; if (/failed to fetch|networkerror|load failed/i.test(why)) why = 'Could not reach the file server. Check your internet.'; try { console.error('media send failed', e); } catch (x) {}
        var a = mout(); a.forEach(function (y) { if (y.t === it.t) { y.st = 'f'; y.why = why; } }); setMout(a); paintPending();
        toast(why ? 'Could not send: ' + why : 'Could not send. Tap Retry.'); flushMedia();
      });
    }
    /* size limit (30 MB, 150 MB with Premium). Returns true when the file is blocked; onCut receives the shortened file if the person chooses "Cut file to 30 MB" */
    function mediaTooBig(blob, onCut) {
      var zpCap = (window.zIsPremium && window.zIsPremium() ? 150 : 30) * 1048576; if (blob.size <= zpCap) return false;
      if (window.zPremGate && !window.zIsPremium()) window.zPremGate('To send a file above 30 MB you have to subscribe to Zanply Premium', { label: 'Cut file to 30 MB', fn: function () { window.zCutTo30(blob, onCut); } });
      else toast('That file is too big. The limit is 150 MB.');
      return true;
    }
    /* upload + send as ONE message (the caption, if any, is meta.t). Resolves only after the server accepted it; rejects otherwise so the caller can keep the draft.
       holder remembers the finished upload, so a retry does not upload the file again. */
    function sendMediaNow(chat, kind, blob, meta, onCut, holder, onProgress) {
      if (!chat) return Promise.reject(new Error('Open a chat first.'));
      if (mediaTooBig(blob, onCut)) { var eg = new Error('That file is too big to send.'); eg.handled = true; return Promise.reject(eg); }
      var group = isGroupId(chat);
      var up = holder && holder.id ? (onProgress && onProgress(1), Promise.resolve({ id: holder.id })) : uploadMedia(chat, blob, onProgress).then(function (r) { if (holder) holder.id = r.id; return r; });
      return up.then(function (r) { return withPreview(kind, blob, meta).then(function (o) {
        meta = o;
        mediaCache[r.id] = Promise.resolve(new Blob([blob], { type: (meta && meta.m) || blob.type }));
        return sendNow(chat, '__media__' + JSON.stringify(Object.assign({ id: r.id, c: 1, k: kind, e: group ? 0 : 1 }, meta || {}))).catch(function (e) { delete mediaCache[r.id]; throw e; });
      }); });
    }
    /* a very small copy of the picture (or of the first moment of a video), about 1 KB, shown blurred to the receiver before downloading */
    function tinyPreview(kind, blob) {
      function shrink(src, w, h) {
        var sc = 28 / Math.max(w, h), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * sc)); c.height = Math.max(1, Math.round(h * sc));
        c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
        return c.toDataURL('image/jpeg', 0.5).split(',')[1] || '';
      }
      var job;
      if (kind === 'image') job = loadBitmap(blob).then(function (bm) { return shrink(bm, bm.width, bm.height); });
      else if (kind === 'video') job = new Promise(function (res) {
        var v = document.createElement('video'), u = URL.createObjectURL(blob), done = false;
        function fin(x) { if (done) return; done = true; URL.revokeObjectURL(u); res(x); }
        v.muted = true; v.preload = 'auto'; v.setAttribute('playsinline', '');
        v.onloadeddata = function () { v.currentTime = 0.1; };
        v.onseeked = function () { try { fin(shrink(v, v.videoWidth, v.videoHeight)); } catch (e) { fin(''); } };
        v.onerror = function () { fin(''); }; setTimeout(function () { fin(''); }, 3000); v.src = u;
      });
      else return Promise.resolve('');
      return job.catch(function () { return ''; });
    }
    function withPreview(kind, blob, meta) {
      var o = Object.assign({}, meta || {}); if (!o.s) o.s = blob.size;
      if (o.bl || o.vo || (kind !== 'image' && kind !== 'video')) return Promise.resolve(o);   /* nothing to preview, and view-once photos never leave one */
      return tinyPreview(kind, blob).then(function (x) { if (x) o.bl = x; return o; });
    }
    function blurLayer(meta) {
      var i = mk('i', 'mblur');
      if (meta.bl && /^[A-Za-z0-9+\/=]{20,6000}$/.test(meta.bl)) i.style.backgroundImage = 'url(data:image/jpeg;base64,' + meta.bl + ')';
      return i;
    }
    function sendMedia(chat, kind, blob, meta) {
      if (!chat) return Promise.resolve();
      if (mediaTooBig(blob, function (f) { sendMedia(chat, kind, f, Object.assign({}, meta || {}, { m: f.type || (meta && meta.m), n: f.name || (meta && meta.n), s: f.size })); })) return Promise.resolve();
      var it = { t: Date.now() + '_' + Math.random().toString(36).slice(2), to: chat, kind: kind, meta: meta || {}, st: 'p' };
      return withPreview(kind, blob, meta).then(function (o) { it.meta = o; return moPut(it.t, blob); }).then(function () {
        var a = mout(); a.push(it); setMout(a);
        if (openWith === chat) pendMediaBubble(it, blob);
        if (navigator.onLine === false) toast('You are offline. It will send when you are back online.');
        flushMedia();
      }).catch(function () { toast('Could not prepare this file to send.'); });
    }
    function mcGet(id) { try { if (!window.caches) return Promise.resolve(null); return caches.open('zaply-media').then(function (c) { return c.match('/__zm/' + id); }).then(function (r) { return r ? r.blob() : null; }).catch(function () { return null; }); } catch (e) { return Promise.resolve(null); } }
    function mcPut(id, b) { try { if (window.caches && b && b.size < 40e6) caches.open('zaply-media').then(function (c) { return c.put('/__zm/' + id, new Response(b)); }).catch(function () {}); } catch (e) {} }
    function mediaBlob(meta, chat) {
      var p = mediaCache[meta.id]; if (p) return p;
      p = mcGet(meta.id).then(function (hit) { if (hit) return hit; return chatCall('media_get', { id: meta.id, c: meta.c ? 1 : 0 }).then(function (r) {
        if (!r.url) return b64ToBytes(r.data);
        return fetch(r.url).then(function (f) { if (!f.ok) throw new Error('Could not load this file.'); return f.arrayBuffer(); }).then(function (ab) { return new Uint8Array(ab); });
      })
        .then(function (u8) { return meta.e ? E2E.decryptBytes(chat, u8) : u8; })
        .then(function (u8) { return new Blob([u8], { type: meta.m || 'application/octet-stream' }); }).then(function (bb) { mcPut(meta.id, bb); return bb; }); });
      mediaCache[meta.id] = p; p.catch(function () { delete mediaCache[meta.id]; });
      return p;
    }
    function mediaObjUrl(meta, chat) { return mediaBlob(meta, chat).then(function (b) { return mediaUrl[meta.id] || (mediaUrl[meta.id] = URL.createObjectURL(b)); }); }
    /* photos */
    function loadBitmap(file) {
      function viaImg() {
        return new Promise(function (res, rej) {
          var u = URL.createObjectURL(file), im = new Image();
          im.onload = function () { URL.revokeObjectURL(u); res(im); };
          im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('bad image')); };
          im.src = u;
        });
      }
      return window.createImageBitmap ? createImageBitmap(file).catch(viaImg) : viaImg();
    }
    function prepImage(file, maxSide, q) {
      return loadBitmap(file).then(function (bm) {
        var w = bm.width, h = bm.height, sc = Math.min(1, maxSide / Math.max(w, h));
        var cw = Math.max(1, Math.round(w * sc)), ch = Math.max(1, Math.round(h * sc));
        var cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
        cv.getContext('2d').drawImage(bm, 0, 0, cw, ch);
        return new Promise(function (res, rej) { cv.toBlob(function (b) { b ? res({ blob: b, w: cw, h: ch }) : rej(new Error('encode')); }, 'image/jpeg', q); });
      });
    }
    function sendPhoto(chat, f) {
      var uq = upQ(); return prepImage(f, uq.side, uq.q).then(function (r) {
        return sendMedia(chat, 'image', r.blob, { m: 'image/jpeg', w: r.w, h: r.h, n: 'photo.jpg' });
      }, function () {
        if (f.size <= MEDIA_MAX) return sendMedia(chat, 'image', f, { m: f.type || 'image/jpeg', n: f.name || 'photo' });
        toast('Could not read that photo');
      });
    }
    function onPhotos() {
      var fs = Array.prototype.slice.call(this.files || [], 0, 5), chat = openWith; this.value = '';
      fs.reduce(function (p, f) { return p.then(function () { return sendPhoto(chat, f); }); }, Promise.resolve());
    }
    function zMediaBind1() {
        /* ---------- photos, camera, files, voice notes, location, games, AI images ---------- */
      MEDIA_MAX = 10 * 1024 * 1024 - 200;
        /* sending a file: scramble it on this phone (one-to-one chats), upload it, then send a small message that points to it */
      mediaCache = {};
      mediaUrl = {};
        /* photos, videos, voice notes and files wait in a queue when you are offline (like unsent messages), with a Retry button */
      moDbP = null;
      mflush = false;
      if (window.MutationObserver && $('msgs')) new MutationObserver(keepPicture).observe($('msgs'), { childList: true });
      window.addEventListener('online', function () { var a = mout(); a.forEach(function (x) { if (x.st === 'f') x.st = 'p'; }); setMout(a); paintPending(); flushMedia(); });
      setInterval(flushMedia, 6000);
      window.zMediaThumb = function (meta) { return mediaObjUrl({ id: meta.id, c: meta.c ? 1 : 0, e: 0, m: meta.m || '' }, ''); };
    }

    /* ---------- part 2 of 2 (was lines 1810-1921 of the main script) ---------- */
    var curAudio, curBtn, FWD_SVG, ONE_SVG, MIC_SVG, PLAY_SVG, VID_SVG, DLD_SVG;
    function stopAudio() { if (curAudio) { try { curAudio.pause(); } catch (e) {} curAudio = null; } if (curBtn) { curBtn.textContent = '\u25b6'; curBtn = null; } }
    function waveBars(seed, peaks) {
      var h = 7, i; seed = String(seed || 'x'); for (i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
      var real = /^\d{34}$/.test(peaks || ''); /* messages recorded before the waveform was measured keep the plain bars */
      var w = mk('div', 'wv'); for (i = 0; i < 34; i++) { h = (h * 1664525 + 1013904223) >>> 0; var bar = mk('i'); bar.style.height = (real ? 4 + (+peaks[i]) * 2 : 4 + (h >>> 24) % 18) + 'px'; w.appendChild(bar); } return w;
    }
    /* playback speed, the same for every voice message */
    function voiceRate() { var r = 1; try { r = +localStorage.getItem('zaply_rate') || 1; } catch (e) {} return r === 1.5 || r === 2 ? r : 1; }
    function nextRate() {
      var r = voiceRate(); r = r === 1 ? 1.5 : r === 1.5 ? 2 : 1; try { localStorage.setItem('zaply_rate', String(r)); } catch (e) {}
      if (curAudio) curAudio.playbackRate = r;
      Array.prototype.forEach.call(document.querySelectorAll('.mrate'), function (b) { b.textContent = r + '\u00d7'; });
    }
    /* received voice messages not yet played on this phone (only ones that arrived after this feature did) */
    function heardMap() { try { return JSON.parse(localStorage.getItem('zaply_heard') || '{}') || {}; } catch (e) { return {}; } }
    function voiceSince() { try { var t = +localStorage.getItem('zaply_heard_since'); if (!t) { t = Date.now(); localStorage.setItem('zaply_heard_since', String(t)); } return t; } catch (e) { return Infinity; } }
    function markHeard(id, el) {
      var h = heardMap(); if (!h[id]) { h[id] = 1; var k = Object.keys(h); if (k.length > 2000) delete h[k[0]]; try { localStorage.setItem('zaply_heard', JSON.stringify(h)); } catch (e) {} }
      if (el) { el.classList.remove('unplayed'); var d = el.querySelector('.mnew'); if (d) d.remove(); }
    }
    function renderMedia(m) {
      var meta = parseTail(m.body, 9), chat = openWith, b = mk('div', 'bub media' + (m.mine ? ' mine' : ''));
      if (!meta) { b.textContent = '\ud83d\udcce Attachment'; return b; }
      function addFwd() {
        if (meta.vo || (m.mine && String(meta.id || '').indexOf('p_') === 0)) return;
        var fb = mk('button', 'mfwd'); fb.setAttribute('aria-label', 'Forward'); fb.innerHTML = FWD_SVG; b.appendChild(fb);
        fb.addEventListener('click', function (e) {
          e.stopPropagation();
          openForward(function (ph) {
            mediaBlob(meta, chat).then(function (bl) { var mt = Object.assign({}, meta); ['id', 'c', 'e', 'vo'].forEach(function (k) { delete mt[k]; }); return sendMedia(ph, meta.k, new Blob([bl], { type: meta.m || '' }), mt); }).catch(function () { toast('Could not forward that'); });
          });
        });
      }
      if (meta.k === 'image' && meta.vo) {
        b.classList.add('vo');
        var vk = 'zaply_vo_' + meta.id, vdone = false; try { vdone = !!localStorage.getItem(vk); } catch (e) {}
        var vb = mk('button', 'mvo');
        function vlabel(t) { vb.innerHTML = '<span class="vi">' + ONE_SVG + '</span><b></b>'; vb.lastChild.textContent = t; }
        vlabel(vdone ? 'Opened' : 'Photo');
        vb.disabled = !!(m.mine || vdone); b.appendChild(vb);
        vb.addEventListener('click', function () {
          vb.disabled = true; vlabel('Opening\u2026');
          mediaObjUrl(meta, chat).then(function (url) {
            try { localStorage.setItem(vk, '1'); } catch (e) {}
            vlabel('Opened'); openViewer(url, meta.n);
            delete mediaCache[meta.id]; delete mediaUrl[meta.id];
          }).catch(function () { vb.disabled = false; vlabel('Tap to retry'); });
        });
        return b;
      }
      if (meta.k === 'image') {
        var box = mk('div', 'mimg'), img = document.createElement('img');
        if (!meta.t) b.classList.add('ovt');
        box.style.aspectRatio = (meta.w || 4) + ' / ' + (meta.h || 3); img.alt = 'Photo'; box.appendChild(img); b.appendChild(box); if (meta.t) b.appendChild(mk('div', 'mcap', meta.t));
        box.zItem = { video: false, name: meta.n, caption: meta.t, get: function () { return mediaObjUrl(meta, chat); } };   /* gallery.js */
        var load = function () {
          box.classList.remove('err'); box.textContent = ''; if (!m.mine && meta.bl) box.appendChild(blurLayer(meta)); box.appendChild(img);
          mediaObjUrl(meta, chat).then(function (url) {
            try { gifFreeze(img, meta); } catch (e) {} img.src = url; box.classList.add('ok');
            box.onclick = function () { if (isCh(chat)) chViewer([{ meta: meta, chat: chat }], 0); else openViewer(url, meta.n); };
          }).catch(function () { box.classList.add('err'); box.textContent = 'Couldn\u2019t load the photo. Tap to try again.'; box.onclick = load; });
        };
        var hold = function () {
          box.classList.add('err', 'hold'); box.textContent = ''; box.appendChild(blurLayer(meta));
          var pill = mk('span', 'mdl'); pill.innerHTML = DLD_SVG + '<b></b>'; pill.lastChild.textContent = meta.s ? fmtSize(meta.s) : 'Download'; box.appendChild(pill);
          box.onclick = function () { box.classList.remove('hold'); load(); };
        };
        if (m.mine || autoDl('photos')) load();
        else {
          hold();   /* blurred until B taps; a photo that was downloaded before opens straight away */
          if (mediaCache[meta.id]) load(); else mcGet(meta.id).then(function (hit) { if (hit && box.classList.contains('hold')) { box.classList.remove('hold'); load(); } });
        }
        addFwd();
      } else if (meta.k === 'video') {
        if (!meta.t || isCh(chat)) b.classList.add('ovt');   /* the time sits on the picture only when there is no caption under it */
        var vx = mk('div', 'mvx'), ar = (meta.w && meta.h) ? Math.min(Math.max(meta.w / meta.h, 0.56), 1.78) : 0.5625;
        vx.style.aspectRatio = String(ar); var vinfo = mk('div', 'mvi'), vpl = mk('button', 'mvpl'); vpl.setAttribute('aria-label', 'Play'); vpl.innerHTML = PLAY_SVG;
        vx.appendChild(vpl); vx.appendChild(vinfo); b.appendChild(vx);
        var got = !!m.mine || !!mediaCache[meta.id];
        if (!got && meta.bl) vx.insertBefore(blurLayer(meta), vx.firstChild);
        function paintInfo() { vx.setAttribute('data-held', got ? '0' : '1'); vinfo.innerHTML = got ? VID_SVG + '<span>' + (meta.d ? fmtDur(meta.d) : 'Video') + '</span>' : DLD_SVG + '<span>' + (meta.s ? fmtSize(meta.s) : 'Download') + '</span>'; }
        function poster(url) { if (vx.querySelector('video')) return; var pv = document.createElement('video'); pv.className = 'mvposter'; pv.preload = 'metadata'; pv.muted = true; pv.setAttribute('playsinline', ''); pv.src = url + '#t=0.4'; vx.insertBefore(pv, vx.firstChild); }
        vx.zItem = { video: true, name: meta.n, caption: meta.t, get: function () { return mediaObjUrl(meta, chat); } };   /* gallery.js */
        /* album.js: download without playing */
        vx.zGet = function () { return mediaBlob(meta, chat).then(function () { got = true; paintInfo(); return mediaObjUrl(meta, chat).then(poster); }).catch(function () { toast('Could not load the video. Check your internet.'); }); };
        paintInfo();
        if (got) mediaObjUrl(meta, chat).then(poster).catch(function () {});
        else if (autoDl('video')) mediaBlob(meta, chat).then(function () { got = true; paintInfo(); return mediaObjUrl(meta, chat).then(poster); }).catch(function () {});
        vx.addEventListener('click', function () {
          if (isCh(chat)) { chViewer([{ meta: meta, chat: chat }], 0); return; }
          if (vx.querySelector('.mvplay')) return;
          vpl.disabled = true; vinfo.innerHTML = '<span>Loading\u2026</span>';
          mediaObjUrl(meta, chat).then(function (url) {
            got = true; var v = document.createElement('video'); v.className = 'mvplay'; v.setAttribute('playsinline', ''); v.controls = true; v.src = url;
            vx.innerHTML = ''; vx.classList.add('playing'); vx.appendChild(v); v.play().catch(function () {});
          }).catch(function () { vpl.disabled = false; paintInfo(); toast('Could not load the video. Check your internet.'); });
        });
        addFwd();
      } else if (meta.k === 'audio') {
        var row = mk('div', 'maud ' + (m.mine ? 'mine' : 'rx')), btn = mk('button', 'mplay', '\u25b6'), bar = mk('div', 'mbar'), kn = mk('i', 'kn'), dur = mk('span', 'mdur', fmtDur(meta.d));
        var av = mk('div', 'mav'), who = m.mine ? (window.zMyStoryAv ? window.zMyStoryAv() : avatar({ phone: myPhone, name: 'Me' })) : avatar(openUser || { phone: chat, name: chat });
        av.appendChild(who); var mc = mk('span', 'mmic'); mc.innerHTML = MIC_SVG; av.appendChild(mc);
        bar.appendChild(waveBars(meta.id || m.id, meta.p)); bar.appendChild(kn);
        if (!m.mine && autoDl('audio')) mediaBlob(meta, chat).catch(function () {});
        row.appendChild(av); row.appendChild(btn); row.appendChild(bar); row.appendChild(dur); b.appendChild(row);
        var foot = mk('div', 'mfoot'); row.appendChild(foot); foot.appendChild(dur);
        var rate = mk('button', 'mrate', voiceRate() + '\u00d7'); rate.type = 'button'; rate.setAttribute('aria-label', 'Playback speed'); rate.addEventListener('click', function (e) { e.stopPropagation(); nextRate(); }); foot.appendChild(rate);
        if (!m.mine && m.at && new Date(m.at).getTime() > voiceSince() && !heardMap()[meta.id]) { row.classList.add('unplayed'); var dot = mk('span', 'mnew'); dot.title = 'Not played yet'; dot.setAttribute('role', 'img'); dot.setAttribute('aria-label', 'Not played yet'); foot.appendChild(dot); }
        var paint = function (f) { Array.prototype.forEach.call(bar.querySelectorAll('.wv i'), function (x, n) { x.classList.toggle('on', n < f * 34); }); };
        btn.addEventListener('click', function () {
          if (curAudio && curAudio._id === meta.id) { if (curAudio.paused) curAudio.play(); else curAudio.pause(); return; }
          stopAudio(); btn.textContent = '\u2026';
          mediaObjUrl(meta, chat).then(function (url) {
            var a = new Audio(url); a._id = meta.id; curAudio = a; curBtn = btn; a.defaultPlaybackRate = a.playbackRate = voiceRate();
            a.addEventListener('playing', function () { a.playbackRate = voiceRate(); if (!m.mine) markHeard(meta.id, row); });
            a.addEventListener('play', function () { btn.textContent = '\u23f8'; });
            a.addEventListener('pause', function () { if (!a.ended) btn.textContent = '\u25b6'; });
            a.addEventListener('timeupdate', function () { var f = a.currentTime / (meta.d || a.duration || 1); paint(f); kn.style.left = Math.min(100, f * 100) + '%'; dur.textContent = fmtDur(a.currentTime); });
            a.addEventListener('ended', function () { btn.textContent = '\u25b6'; paint(0); kn.style.left = '0'; dur.textContent = fmtDur(meta.d); });
            return a.play();
          }).catch(function () { btn.textContent = '\u25b6'; toast('Could not play this voice message'); });
        });
      } else {
        var f = mk('div', 'mfile'), ic = mk('div', 'fic'), tx = mk('div', '');
        ic.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 7V3.5L18.5 9H13z"/></svg>';
        tx.appendChild(mk('b', '', meta.n || 'File')); tx.appendChild(mk('span', 'fs', meta.s ? fmtSize(meta.s) : 'Tap to download'));
        f.appendChild(ic); f.appendChild(tx); b.appendChild(f);
        if (!m.mine && autoDl('docs')) mediaBlob(meta, chat).catch(function () {});
        f.addEventListener('click', function () {
          toast('Opening\u2026');
          mediaObjUrl(meta, chat).then(function (url) {
            var a = document.createElement('a'); a.href = url; a.download = meta.n || 'file'; document.body.appendChild(a); a.click(); a.remove();
          }).catch(function () { toast('Could not open this file'); });
        });
      }
      if (isCh(chat)) chMediaExtras(b, meta, chat);
      else if (meta.t && meta.k !== 'image' && meta.k !== 'audio') b.appendChild(mk('div', 'mcap', meta.t));   /* videos and documents show their caption in every chat (channels do it in chMediaExtras) */
      return b;
    }
    function zMediaBind2() {
      curAudio = null;
      curBtn = null;
      FWD_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z"/></svg>';
      ONE_SVG = '<svg viewBox="0 0 24 24" width="28" height="28"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2.6 3.1" stroke-linecap="round"/><text x="12" y="16.6" text-anchor="middle" font-size="12.5" font-weight="700" fill="currentColor" font-family="sans-serif">1</text></svg>';
      MIC_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/></svg>';
      var vs = document.createElement('style');
      vs.textContent = '.maud .mfoot{grid-area:dur;display:flex;align-items:center;gap:8px;min-height:26px}html body #msgs .bub .maud button.mrate{width:auto;min-width:40px;min-height:24px;margin:0;padding:1px 8px!important;border:0;border-radius:999px;background:rgba(127,127,127,.25);color:inherit;font-size:12px!important;font-weight:700}' +
        '#msgs .maud .mbar{min-width:0}#msgs .maud .wv{min-width:0}#msgs .maud .wv i{flex:1 1 0;min-width:1px;max-width:3px}.maud .wv i.on{opacity:1}.maud .mnew{width:9px;height:9px;border-radius:50%;background:#34b7f1}.maud.unplayed .kn{background:#34b7f1!important}.maud.unplayed .mmic{color:#34b7f1}';
      document.head.appendChild(vs); voiceSince();
      PLAY_SVG = '<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
      VID_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11l-4 4z"/></svg>';
      DLD_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>';
    }

/* ===== chats: photos wait for a tap (blurred, with the size) unless the person turns automatic download on in Storage and data ===== */
(function () {
  var baseDefault = window.dlDefault, baseAuto = window.autoDl;
  if (!baseDefault || !baseAuto) return;
  window.dlDefault = function () { var d = baseDefault(); d.mobile.photos = false; d.wifi.photos = false; return d; };
  window.autoDl = function (kind) {
    /* channels keep loading their photos by themselves unless the person has chosen otherwise */
    var saved = {}; try { saved = JSON.parse(localStorage.getItem('zaply_stor') || '{}') || {}; } catch (e) {}
    if ((kind || 'photos') === 'photos' && !saved.dl && window.isCh && typeof openWith !== 'undefined' && openWith && isCh(openWith)) return baseDefault().wifi.photos && localStorage.getItem('zaply_roam') !== '1';
    return baseAuto(kind);
  };
})();
