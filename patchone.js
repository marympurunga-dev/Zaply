
(function () {
  'use strict';
  function g(n) { try { return window[n]; } catch (e) { return undefined; } }
  var SV = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; };
  var IC = {
    back: '<path d="M15 5l-7 7 7 7"/>', reply: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v3"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z"/>',
    del: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
    fwd: '<path d="M15 4l5 5-5 5"/><path d="M20 9H10a6 6 0 0 0-6 6v3"/>',
    more: '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    tr: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    wave: '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/>',
    pin: '<path d="M9 4h6l-1 5 3 3v2H7v-2l3-3zM12 14v6"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    pinloc: '<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'
  };

  /* ---------- selection header: clean, matching icons ---------- */
  function skinMsBar() {
    var map = { msBack: 'back', msReply: 'reply', msStar: 'star', msDel: 'del', msFwd: 'fwd', msMore: 'more' };
    Object.keys(map).forEach(function (id) { var b = document.getElementById(id); if (b && !b.getAttribute('data-p1')) { b.innerHTML = SV(IC[map[id]]); if (id === 'msMore') b.querySelector('svg').style.fill = 'currentColor'; b.setAttribute('data-p1', '1'); } });
  }
  skinMsBar();
  new MutationObserver(function (list) {
    list.forEach(function (r) {
      r.addedNodes.forEach(function (n) {
        if (n.nodeType !== 1 || n.id !== 'msMenu') return;
        var key = [[/^info/i, 'info'], [/^copy/i, 'copy'], [/translate/i, 'tr'], [/transcribe/i, 'wave'], [/pin/i, 'pin'], [/star/i, 'star'], [/delete/i, 'del']];
        Array.prototype.forEach.call(n.querySelectorAll('button'), function (b) {
          if (b.querySelector('svg')) return; var t = b.textContent, k = 'info';
          for (var i = 0; i < key.length; i++) if (key[i][0].test(t)) { k = key[i][1]; break; }
          b.insertAdjacentHTML('afterbegin', SV(IC[k])); var sp = document.createElement('span'); sp.textContent = t; Array.prototype.slice.call(b.childNodes).forEach(function (c) { if (c.nodeType === 3) b.removeChild(c); }); b.appendChild(sp);
        });
      });
    });
  }).observe(document.body, { childList: true });

  /* ---------- translate: any language, free for everyone ---------- */
  var LANGS = 'Afrikaans,Akan,Albanian,Amharic,Arabic,Armenian,Assamese,Aymara,Azerbaijani,Bambara,Basque,Belarusian,Bengali,Bhojpuri,Bosnian,Breton,Bulgarian,Burmese,Catalan,Cebuano,Chichewa,Chinese (Simplified),Chinese (Traditional),Corsican,Croatian,Czech,Danish,Dutch,English,Esperanto,Estonian,Ewe,Fijian,Filipino,Finnish,French,Frisian,Fula,Galician,Ganda (Luganda),Georgian,German,Greek,Guarani,Gujarati,Haitian Creole,Hausa,Hawaiian,Hebrew,Hindi,Hmong,Hungarian,Icelandic,Igbo,Ilocano,Indonesian,Irish,Italian,Japanese,Javanese,Kalenjin,Kamba,Kannada,Kazakh,Khmer,Kikuyu,Kinyarwanda,Kirundi,Kisii,Konkani,Korean,Krio,Kurdish (Kurmanji),Kurdish (Sorani),Kyrgyz,Lao,Latin,Latvian,Lingala,Lithuanian,Luhya,Luo,Luxembourgish,Macedonian,Maithili,Malagasy,Malay,Malayalam,Maltese,Maori,Marathi,Meru,Mizo,Mongolian,Nepali,Northern Sotho,Norwegian,Oromo,Odia,Pashto,Persian,Polish,Portuguese,Punjabi,Quechua,Romanian,Russian,Samoan,Sanskrit,Scots Gaelic,Serbian,Sesotho,Shona,Sindhi,Sinhala,Slovak,Slovenian,Somali,Spanish,Sundanese,Swahili,Swati,Swedish,Tajik,Tamil,Tatar,Telugu,Thai,Tigrinya,Tsonga,Tswana,Turkish,Turkmen,Twi,Ukrainian,Urdu,Uyghur,Uzbek,Venda,Vietnamese,Welsh,Wolof,Xhosa,Yiddish,Yoruba,Zarma,Zulu'.split(',');
  window.zLangCount = LANGS.length;
  window.zLangPick = function (cb) {
    var o = document.createElement('div'); o.className = 'zlp'; var box = document.createElement('div'); o.appendChild(box);
    var h = document.createElement('h3'); h.textContent = 'Translate to'; var q = document.createElement('input'); q.type = 'search'; q.placeholder = 'Search ' + LANGS.length + ' languages';
    var list = document.createElement('div'); list.className = 'zl-list'; box.appendChild(h); box.appendChild(q); box.appendChild(list);
    var rec = []; try { rec = JSON.parse(localStorage.getItem('zaply_tr_recent') || '[]'); } catch (e) {}
    function pick(l) { try { rec = [l].concat(rec.filter(function (x) { return x !== l; })).slice(0, 4); localStorage.setItem('zaply_tr_recent', JSON.stringify(rec)); } catch (e) {} o.remove(); cb(l); }
    function draw() {
      var t = q.value.trim().toLowerCase(); list.innerHTML = '';
      function add(l) { var b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.onclick = function () { pick(l); }; list.appendChild(b); }
      if (!t && rec.length) { var rh = document.createElement('div'); rh.className = 'zl-h'; rh.textContent = 'Recent'; list.appendChild(rh); rec.forEach(add); var ah = document.createElement('div'); ah.className = 'zl-h'; ah.textContent = 'All languages'; list.appendChild(ah); }
      var hit = LANGS.filter(function (l) { return !t || l.toLowerCase().indexOf(t) > -1; }); hit.forEach(add);
      if (!hit.length) { var n = document.createElement('div'); n.className = 'zl-h'; n.textContent = 'No language found'; list.appendChild(n); }
    }
    q.oninput = draw; draw(); o.addEventListener('click', function (e) { if (e.target === o) o.remove(); }); document.body.appendChild(o);
  };

  /* ---------- attachment tray: photos, videos, files and location sit above the composer, the caption is typed in the composer ---------- */
  var tray = { chat: null, items: [] }, el, row, meta, origPh = '', TRAY_MAX = 10;
  var inp = function () { return document.getElementById('msgInput'); };
  function ensure() {
    if (el) return el;
    el = document.createElement('div'); el.id = 'zTray'; row = document.createElement('div'); row.className = 'zt-row'; meta = document.createElement('div'); meta.className = 'zt-meta';
    el.appendChild(row); el.appendChild(meta); var c = document.getElementById('comp'); c.parentNode.insertBefore(el, c); inp().addEventListener('input', onCapInput); return el;
  }
  function kindOf(f) {
    if (/^image\//.test(f.type || '') || /\.(jpe?g|png|gif|webp|heic|heif|avif|bmp)$/i.test(f.name || '')) return 'image';
    if (g('isVidF') && isVidF(f)) return 'video';
    if (/^audio\//.test(f.type || '')) return 'audio';
    return 'file';
  }
  /* which attachment carries the caption: the first one (in a channel, the photo album comes first) */
  function capTarget() {
    var its = tray.items; if (!its.length) return null;
    var imgs = its.filter(function (x) { return x.kind === 'image'; });
    return (g('isCh') && isCh(tray.chat) && imgs.length > 1) ? imgs[0] : its[0];
  }
  function hasCap() { return (inp().value || '').trim().length > 0; }
  function markCap() { var t = capTarget(), show = tray.items.length > 1 && hasCap(); tray.items.forEach(function (y) { if (y.el) y.el.classList.toggle('zt-capt', show && y === t); }); }
  function metaLabel() {
    var its = tray.items, n = its.length; if (!n) return '';
    var bad = its.filter(function (y) { return y.st === 'failed'; })[0];
    if (tray.busy) return tray.msg || 'Sending\u2026';
    if (bad) return (bad.err || 'Could not send.') + ' \u00b7 tap send to retry';
    if (n === 1) return (its[0].kind === 'loc' ? 'Location' : its[0].kind === 'image' ? 'Photo' : its[0].kind === 'video' ? 'Video' : 'File') + ' \u00b7 add a caption';
    return n + ' items \u00b7 ' + (hasCap() ? 'caption goes with the first' : 'add a caption');
  }
  function onCapInput() { if (!tray.items.length) return; markCap(); var m = meta && meta.querySelector('.zt-mt'); if (m && !tray.busy) m.textContent = metaLabel(); }
  /* upload progress: only the few nodes that show it are touched (a full render would reload every preview) */
  function setProg(it, f) {
    it.pr = f; var pct = Math.round(f * 100);
    if (it.sb && it.st === 'sending') it.sb.textContent = (f > 0 && f < 1) ? pct + '%' : 'Sending\u2026';
    if (it.bar) it.bar.style.width = pct + '%';
  }
  function freeUrls() { tray.items.forEach(function (it) { if (it.url) { try { URL.revokeObjectURL(it.url); } catch (e) {} } }); }
  function clear() {
    freeUrls(); tray.items = []; tray.chat = null; tray.busy = null; render();
  }
  function render() {
    ensure(); row.innerHTML = '';
    var n = tray.items.length, on = n > 0, c = document.getElementById('comp'), i = inp();
    el.classList.toggle('on', on); c.classList.toggle('ztray', on); el.classList.toggle('busy', !!tray.busy); c.classList.toggle('zbusy', !!tray.busy);
    if (on) { if (!origPh) origPh = i.placeholder || 'Message'; i.placeholder = 'Add a caption'; } else if (origPh) { i.placeholder = origPh; origPh = ''; }
    var one = n === 1; el.classList.toggle('one', one && (tray.items[0].kind === 'image' || tray.items[0].kind === 'video')); el.classList.toggle('zt-wide', one);
    tray.items.forEach(function (it) {
      var d = document.createElement('div'); d.className = 'zt-i zt-' + (it.kind === 'image' || it.kind === 'video' ? 'img' : it.kind === 'loc' ? 'loc' : 'file'); it.el = d;
      if (it.kind === 'image') { var im = document.createElement('img'); im.src = it.url; im.alt = ''; d.appendChild(im); }
      else if (it.kind === 'video') { var v = document.createElement('video'); v.src = it.url + '#t=0.1'; v.muted = true; v.preload = 'metadata'; v.setAttribute('playsinline', ''); d.appendChild(v); var pl = document.createElement('span'); pl.className = 'zt-play'; pl.textContent = '\u25B6 ' + (g('fmtSize') && it.file.size ? fmtSize(it.file.size) : 'Video'); d.appendChild(pl); }
      else if (it.kind === 'loc') { var lf = document.createElement('div'); lf.className = 'zt-f'; lf.innerHTML = SV(IC.pinloc).replace('<svg', '<svg width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"') + '<b>Your location</b><span></span>'; lf.querySelector('span').textContent = it.loc.lat.toFixed(5) + ', ' + it.loc.lng.toFixed(5); d.appendChild(lf); }
      else { var ff = document.createElement('div'); ff.className = 'zt-f'; ff.innerHTML = SV(IC.file).replace('<svg', '<svg width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"') + '<b></b><span></span>'; ff.querySelector('b').textContent = it.file.name || 'file'; ff.querySelector('span').textContent = (g('fmtSize') && it.file.size ? fmtSize(it.file.size) : '') + (it.kind === 'audio' ? ' \u00b7 audio' : ''); d.appendChild(ff); }
      var x = document.createElement('button'); x.type = 'button'; x.className = 'zt-x'; x.setAttribute('aria-label', 'Remove'); x.innerHTML = SV(IC.x).replace('<svg', '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"');
      x.onclick = function () { if (tray.busy) return; if (it.url) { try { URL.revokeObjectURL(it.url); } catch (e) {} } tray.items = tray.items.filter(function (y) { return y !== it; }); if (!tray.items.length) tray.chat = null; render(); };
      d.appendChild(x);
      if (it.kind === 'image' && g('openEditor')) {
        var ed = document.createElement('button'); ed.type = 'button'; ed.className = 'zt-ed'; ed.setAttribute('aria-label', 'Edit photo'); ed.innerHTML = SV(IC.edit).replace('<svg', '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"');
        ed.onclick = function () { if (tray.busy) return; var f = it.file, chat = tray.chat, cap = inp().value; x.onclick(); try { openEditor(f, chat, function () {}); setTimeout(function () { var cc = document.getElementById('cedCap'); if (cc && cap) cc.value = cap; }, 80); } catch (e) {} };
        d.appendChild(ed);
      }
      it.sb = null; it.bar = null;
      if (it.st) {
        var sb = document.createElement('span'); sb.className = 'zt-st ' + it.st; sb.textContent = it.st === 'sending' ? ((it.pr > 0 && it.pr < 1) ? Math.round(it.pr * 100) + '%' : 'Sending\u2026') : 'Not sent'; d.appendChild(sb); it.sb = sb;
        if (it.st === 'sending' && it.kind !== 'loc') { var br = document.createElement('i'); br.className = 'zt-bar'; var bb = document.createElement('b'); bb.style.width = Math.round((it.pr || 0) * 100) + '%'; br.appendChild(bb); d.appendChild(br); it.bar = bb; }
      }
      row.appendChild(d);
    });
    var label = metaLabel(); markCap();
    var bad = tray.items.filter(function (y) { return y.st === 'failed'; })[0];
    meta.classList.toggle('err', !!bad && !tray.busy);
    meta.innerHTML = ''; var mtx = document.createElement('span'); mtx.className = 'zt-mt'; mtx.textContent = label; meta.appendChild(mtx);
    if (on && !tray.busy) {
      var maxN = TRAY_MAX;
      if (n < maxN) { var ad = document.createElement('button'); ad.type = 'button'; ad.className = 'zt-more'; ad.textContent = '+ Add'; ad.setAttribute('aria-label', 'Add another attachment'); ad.onclick = function () { if (window.zOpenAttach) window.zOpenAttach(); }; meta.appendChild(ad); }
      if (n > 1) { var cl = document.createElement('button'); cl.type = 'button'; cl.className = 'zt-clr'; cl.textContent = 'Clear all'; cl.setAttribute('aria-label', 'Remove all attachments'); cl.onclick = clear; meta.appendChild(cl); }
    }
    meta.style.display = on ? '' : 'none';
  }
  function addFiles(files) {
    var chat = g('openWith'); if (!chat) { if (g('toast')) toast('Open a chat first'); return; }
    if (tray.chat && tray.chat !== chat) clear();
    tray.chat = chat; var max = TRAY_MAX, skipped = 0, dup = 0;
    files.forEach(function (f) {
      var key = [f.name, f.size, f.lastModified, f.type].join('|');
      if (tray.items.some(function (x) { return x.key === key; })) { dup++; return; }   /* the same file picked twice is only added once */
      if (tray.items.length >= max) { skipped++; return; }
      var k = kindOf(f);
      tray.items.push({ kind: k, file: f, key: key, url: (k === 'image' || k === 'video') ? URL.createObjectURL(f) : '' });
    });
    if (g('toast')) { if (skipped) toast('Up to ' + max + ' items at a time'); else if (dup) toast(dup === 1 ? 'That file is already added' : dup + ' files were already added'); }
    render(); try { inp().focus(); } catch (e) {}
  }
  function mt(o, cap) { if (cap) o.t = cap; return o; }
  function whyMsg(e) {
    var m = e && e.message ? String(e.message) : '';
    if (!m) return 'Could not send. Try again.';
    if (/^(failed to fetch|load failed|network request failed)|networkerror/i.test(m)) return 'Could not reach the server. Check your internet.';
    return m;
  }
  function freeItem(it) { if (it.url) { try { URL.revokeObjectURL(it.url); } catch (e) {} it.url = ''; } }
  /* the shortened file from "Cut file to 30 MB" replaces the big one in the tray */
  function replaceFile(it, f) {
    freeItem(it); it.file = f; it.kind = kindOf(f); it.url = (it.kind === 'image' || it.kind === 'video') ? URL.createObjectURL(f) : '';
    it.prep = null; it.up = null; it.st = ''; it.err = ''; render();
  }
  /* what exactly gets uploaded for one tray item (worked out once, a retry reuses it) */
  function prepItem(chat, it) {
    if (it.prep) return it.prep;
    var f = it.file, p;
    if (it.kind === 'image') {
      var uq = upQ();
      p = prepImage(f, uq.side, uq.q).then(function (r) { return { kind: 'image', blob: r.blob, meta: { m: 'image/jpeg', w: r.w, h: r.h, n: 'photo.jpg' } }; }, function () {
        if (f.size <= MEDIA_MAX) return { kind: 'image', blob: f, meta: { m: f.type || 'image/jpeg', n: f.name || 'photo' } };
        throw new Error('Could not read that photo.');
      });
    } else if (it.kind === 'video') {
      p = videoInfo(f).then(function (vi) { var o = { m: f.type || 'video/mp4', n: f.name || 'video.mp4', s: f.size }; if (vi) { if (vi.d) o.d = Math.round(vi.d); if (vi.w) { o.w = vi.w; o.h = vi.h; } } return { kind: 'video', blob: f, meta: o }; });
    } else if (it.kind === 'audio' && isCh(chat)) {
      p = audioInfo(f).then(function (d) { var o = { m: f.type || 'audio/mpeg', n: f.name || 'audio', s: f.size }; if (d) o.d = d; return { kind: 'audio', blob: f, meta: o }; });
    } else p = Promise.resolve({ kind: 'file', blob: f, meta: { m: f.type || 'application/octet-stream', n: f.name || 'file', s: f.size } });
    it.prep = p; p.catch(function () { if (it.prep === p) it.prep = null; });
    return p;
  }
  /* ONE message per attachment: the caption travels inside the same message (media: meta.t, location: t). Resolves only when the server accepted it. */
  function sendOne(chat, it, cap, onProg) {
    if (it.kind === 'loc') return sendNow(chat, '__loc__' + JSON.stringify(mt({ lat: it.loc.lat, lng: it.loc.lng }, cap)));
    return prepItem(chat, it).then(function (p) {
      return sendMediaNow(chat, p.kind, p.blob, mt(Object.assign({}, p.meta), cap), function (f) { replaceFile(it, f); toast('The file was made smaller. Tap send to try again.'); }, it.up || (it.up = {}), function (f) { setProg(it, f); if (onProg) onProg(f); });
    });
  }
  /* channel photo album (2+ photos in one post). Photos that are already uploaded are not uploaded again on a retry; rejects on any failure so nothing is cleared. */
  function sendAlbum(chat, list, cap, onProg) {
    var prog = document.createElement('div'); prog.className = 'zlp'; var pb = document.createElement('div'); pb.style.cssText = 'border-radius:16px;margin:auto;padding:22px;max-width:300px'; var pt = document.createElement('div'); pb.appendChild(pt); prog.appendChild(pb); document.body.appendChild(prog);
    var uq = upQ(), total = list.length, doneN = 0;
    return list.reduce(function (p, it, i) {
      return p.then(function () {
        it.up = it.up || {};
        if (it.up.id) { setProg(it, 1); doneN++; if (onProg) onProg(doneN / total); return; }
        pt.textContent = 'Uploading ' + (i + 1) + ' of ' + total + '\u2026';
        return prepImage(it.file, uq.side, uq.q).catch(function () { return null; }).then(function (r) {
          if (!r && it.file.size > MEDIA_MAX) throw new Error('One of the photos could not be read.');
          return uploadMedia(chat, r ? r.blob : it.file, function (f) { setProg(it, f); pt.textContent = 'Uploading ' + (i + 1) + ' of ' + total + ' \u00b7 ' + Math.round(f * 100) + '%'; if (onProg) onProg((doneN + f) / total); })
            .then(function (u) { it.up.id = u.id; it.up.w = r ? r.w : 0; it.up.h = r ? r.h : 0; doneN++; });
        });
      });
    }, Promise.resolve()).then(function () { pt.textContent = 'Posting\u2026'; return sendNow(chat, '__album__' + JSON.stringify({ t: cap, i: list.map(function (it) { return { id: it.up.id, w: it.up.w, h: it.up.h }; }) })); })
      .then(function () { prog.remove(); toast('Posted', true); }, function (e) { prog.remove(); throw e; });
  }
  function doSend() {
    if (tray.busy) return;
    var chat = tray.chat, i = inp(); if (!chat || !tray.items.length) return; if (chat !== g('openWith')) { clear(); return; }
    var cap = (i.value || '').trim();
    if (cap.length > 600) { if (g('toast')) toast('A caption can have up to 600 characters.'); return; }
    var run = {}, units = [], rest = tray.items.slice(), imgs = rest.filter(function (x) { return x.kind === 'image'; });
    if (isCh(chat) && imgs.length > 1) { units.push({ album: imgs }); rest = rest.filter(function (x) { return x.kind !== 'image'; }); }
    rest.forEach(function (it) { units.push({ item: it }); });
    tray.busy = run; tray.msg = ''; tray.items.forEach(function (x) { x.st = ''; x.err = ''; }); render(); try { i.readOnly = true; } catch (e) {}
    function say(idx, f) {
      tray.msg = (units.length > 1 ? 'Sending ' + (idx + 1) + ' of ' + units.length : 'Sending') + (f > 0 && f < 1 ? ' \u00b7 ' + Math.round(f * 100) + '%' : '') + '\u2026';
      var m = meta && meta.querySelector('.zt-mt'); if (m && tray.busy === run) m.textContent = tray.msg;
    }
    var chain = Promise.resolve();
    units.forEach(function (u, idx) {
      chain = chain.then(function () {
        var list = u.album || [u.item], c = idx === 0 ? cap : '';   /* the caption goes with the first attachment only, inside that same message */
        list.forEach(function (x) { x.st = 'sending'; x.pr = (x.up && x.up.id) ? 1 : 0; }); say(idx, 0); render();
        return (u.album ? sendAlbum(chat, u.album, c, function (f) { say(idx, f); }) : sendOne(chat, u.item, c, function (f) { say(idx, f); })).then(function () {
          list.forEach(freeItem); tray.items = tray.items.filter(function (x) { return list.indexOf(x) < 0; });
          if (idx === 0 && cap && g('openWith') === chat) { i.value = ''; try { i.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} }   /* the caption is only used up once its message is delivered */
          if (!tray.items.length) tray.chat = null; render();
        }, function (e) { list.forEach(function (x) { x.st = 'failed'; x.err = whyMsg(e); }); throw e; });
      });
    });
    chain.catch(function (e) { if (!(e && e.handled) && g('toast')) toast(whyMsg(e)); }).then(function () {
      try { i.readOnly = false; } catch (e) {}
      if (tray.busy === run) tray.busy = null; tray.msg = ''; render();
    });
  }

  /* pickers: gallery, camera and files all fill the tray instead of sending or opening a pop-up (the pencil on a tray photo still opens the photo editor) */
  window.addEventListener('change', function (e) {
    var t = e.target; if (!t || (t.id !== 'fileImg' && t.id !== 'fileAny' && t.id !== 'fileCam')) return;
    e.stopImmediatePropagation(); var fs = Array.prototype.slice.call(t.files || []); t.value = ''; if (fs.length) addFiles(fs);
  }, true);
  document.addEventListener('click', function (e) {
    if (!tray.items.length) return; var b = e.target.closest && e.target.closest('#btnSendMsg'); if (!b) return;
    e.stopImmediatePropagation(); e.preventDefault(); doSend();
  }, true);
  window.addEventListener('keydown', function (e) {
    if (!tray.items.length || e.target !== inp() || e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    var es = false; try { es = !!chatSet().enterSend; } catch (x) {} if (!es) return; e.preventDefault(); e.stopImmediatePropagation(); doSend();
  }, true);
  setInterval(function () { if (tray.items.length && tray.chat !== g('openWith')) clear(); }, 400);
  new MutationObserver(function () { var i = inp(); if (tray.items.length && i && i.placeholder !== 'Add a caption') { if (!origPh) origPh = i.placeholder || 'Message'; i.placeholder = 'Add a caption'; } }).observe(inp(), { attributes: true, attributeFilter: ['placeholder'] });

  /* ---------- location: ask properly, explain when it is blocked ---------- */
  function locHelp(why) {
    var o = document.createElement('div'); o.className = 'zlp'; var b = document.createElement('div'); o.appendChild(b);
    var h = document.createElement('h3'); h.textContent = why === 'blocked' ? 'Location is turned off for Zanply' : why === 'insecure' ? 'Location needs a secure page' : 'Could not find your location';
    var p = document.createElement('div'); p.style.cssText = 'font-size:15px;line-height:1.5;padding:0 6px 10px;opacity:.9';
    p.innerHTML = why === 'blocked' ? '<b>On Android:</b><br>1. Open your phone <b>Settings \u2192 Apps</b> and choose <b>Zanply</b> (or <b>Chrome</b> if you use it in the browser).<br>2. Tap <b>Permissions \u2192 Location</b> and choose <b>Allow while using the app</b>.<br>3. In Chrome you can also tap the lock icon in the address bar \u2192 <b>Permissions \u2192 Location \u2192 Allow</b>.<br><br>Then come back and tap <b>Try again</b>.' : why === 'insecure' ? 'Open Zanply from its https:// address to share your location.' : 'Switch on your phone\u2019s <b>Location</b> (GPS) in the quick settings, move to where the signal is better and try again.';
    var go = document.createElement('button'); go.type = 'button'; go.textContent = 'Try again'; go.style.cssText = 'border:0;border-radius:999px;background:var(--acc,#21c063);color:#06140c;font:inherit;font-weight:700;padding:13px;margin-bottom:6px'; go.onclick = function () { o.remove(); window.sendLocation(); };
    var cx = document.createElement('button'); cx.type = 'button'; cx.textContent = 'Close'; cx.style.cssText = 'border:0;background:none;color:inherit;font:inherit;padding:11px'; cx.onclick = function () { o.remove(); };
    b.appendChild(h); b.appendChild(p); b.appendChild(go); b.appendChild(cx); o.addEventListener('click', function (e) { if (e.target === o) o.remove(); }); document.body.appendChild(o);
  }
  window.sendLocation = function () {
    var chat = g('openWith'); if (!chat) return;
    if (!navigator.geolocation) return toast('This phone or browser can\u2019t share location');
    if (window.isSecureContext === false) return locHelp('insecure');
    function go() {
      toast('Getting your location\u2026');
      navigator.geolocation.getCurrentPosition(function (p) {
        if (tray.chat && tray.chat !== chat) clear(); tray.chat = chat;
        tray.items = tray.items.filter(function (x) { return x.kind !== 'loc'; });
        tray.items.push({ kind: 'loc', loc: { lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) } }); render();
      }, function (e) { locHelp(e && e.code === 1 ? 'blocked' : 'failed'); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
    }
    if (navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: 'geolocation' }).then(function (st) { if (st.state === 'denied') locHelp('blocked'); else go(); }, go); else go();
  };
})();
