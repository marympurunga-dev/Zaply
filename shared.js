/* PATCH 6: shared content + search for one-to-one chats.
   Messages are end-to-end encrypted, so the server cannot search them: the phone
   pages through the real 'history' action, decrypts, and searches here. */
(function () {
  var TABS = [['all', 'All'], ['media', 'Media'], ['doc', 'Documents'], ['link', 'Links'], ['voice', 'Voice'], ['gif', 'GIFs & stickers']];
  var LINK = /\b(?:https?:\/\/|www\.)[^\s<>"]+/gi;
  var run = 0, st = null;

  var css = document.createElement('style');
  css.textContent = '#zsh{position:fixed;inset:0;z-index:55;background:var(--bg,#111);color:var(--text,#eee);display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}' +
    '#zsh .top,#zsh .dates{display:flex;gap:8px;padding:8px 12px;align-items:center}#zsh input{flex:1;min-width:0;padding:10px;border-radius:10px;border:1px solid var(--muted,#888);background:var(--card,#222);color:inherit;font:inherit}' +
    '#zsh button{background:none;border:0;color:inherit;font:inherit;padding:8px}#zsh .tabs{display:flex;overflow-x:auto;flex:none;border-bottom:1px solid var(--card,#333)}' +
    '#zsh .tabs button{white-space:nowrap;border-bottom:3px solid transparent}#zsh .tabs button.on{border-color:#7c6cff;font-weight:700}#zsh .st{padding:6px 14px;font-size:13px;color:var(--muted,#999)}' +
    '#zsh .list{flex:1;overflow-y:auto;padding:0 12px 24px}#zsh .it{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--card,#333);cursor:pointer}' +
    '#zsh .th{width:56px;height:56px;flex:none;border-radius:8px;background:var(--card,#222) center/cover;display:flex;align-items:center;justify-content:center;font-size:22px}' +
    '#zsh .tx{min-width:0;flex:1;overflow-wrap:anywhere}#zsh small{display:block;color:var(--muted,#999)}#zsh a{color:#7c6cff}mark.zhl{background:#ffd54a;color:#000;border-radius:2px}';
  document.head.appendChild(css);

  function json(b, n) { try { return JSON.parse(b.slice(n)) || {}; } catch (e) { return {}; } }

  /* one message -> {cats, text, icon, meta}; null = never list it */
  function classify(body) {
    if (typeof body !== 'string' || !body || body === '__deleted__' || body === E2E.HIDDEN) return null;
    var r = { cats: [], text: '', icon: '💬', meta: null }, m;
    if (body.indexOf('__media__') === 0) {
      m = json(body, 9); if (m.vo) return null; /* view-once stays private */
      r.meta = m; r.text = [m.n, m.t].filter(Boolean).join(' · ');
      if (m.m === 'image/gif') { r.cats = ['gif']; r.icon = 'GIF'; }
      else if (m.k === 'image' || m.k === 'video') { r.cats = ['media']; r.icon = m.k === 'video' ? '🎥' : '📷'; }
      else if (m.k === 'audio' && /^voice\./.test(m.n || '')) { r.cats = ['voice']; r.icon = '🎤'; r.text = 'Voice message' + (m.d ? ' · ' + Math.round(m.d) + ' s' : '') + (m.t ? ' · ' + m.t : ''); }
      else { r.cats = ['doc']; r.icon = '📄'; }
      r.text = r.text || (m.k === 'video' ? 'Video' : m.k === 'image' ? 'Photo' : 'File');
    } else if (body.indexOf('__album__') === 0) {
      m = json(body, 9); r.cats = ['media']; r.icon = '📷'; r.text = ((m.i || []).length || 2) + ' photos' + (m.t ? ' · ' + m.t : '');
    } else if (body.indexOf('__') === 0) return null; /* calls, games, locations */
    else { r.text = body; if (isStickerBody(body)) { r.cats = ['gif']; r.icon = body; } }
    if ((r.text.match(LINK) || []).length) r.cats.push('link');
    return r;
  }

  function hidden(m) {
    var t = (lsGet('zaply_cleared', {}) || {})[st.phone];
    return (t && new Date(m.at).getTime() <= t) || (typeof msgExpired === 'function' && msgExpired(m, st.phone));
  }

  function load() {
    var id = ++run, s = st;
    s.all = []; s.bad = 0; s.done = false; s.err = '';
    function page(after) {
      return chatCall('history', { with: s.phone, after: after, seen: false }).then(function (res) {
        var rows = res.messages || [];
        return Promise.all(rows.map(function (m) {
          return E2E.decrypt(s.phone, m.body).then(function (t) { return Object.assign({}, m, { body: t }); });
        })).then(function (list) {
          if (id !== run) return;
          list.forEach(function (m) { if (m.body === E2E.HIDDEN) s.bad++; if (!hidden(m)) s.all.push(m); });
          draw();
          if (rows.length === 200) return page(rows[rows.length - 1].id);
          s.done = true; draw();
        });
      });
    }
    draw();
    page(0).catch(function (e) { if (id === run) { s.err = e.message || 'Could not load messages.'; draw(); } });
  }

  function marked(el, text, q) {
    var low = text.toLowerCase(), i = 0, p;
    while (q && (p = low.indexOf(q, i)) > -1) {
      el.appendChild(document.createTextNode(text.slice(i, p)));
      el.appendChild(mk('mark', 'zhl', text.slice(p, p + q.length)));
      i = p + q.length;
    }
    el.appendChild(document.createTextNode(text.slice(i)));
  }

  var thumbs = window.IntersectionObserver ? new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return; var el = en.target; thumbs.unobserve(el);
      mediaBlob(el._meta, el._chat).then(function (b) {
        var u = URL.createObjectURL(b); if (st) st.urls.push(u);
        el.textContent = ''; el.style.backgroundImage = 'url(' + u + ')';
      }).catch(function () {});
    });
  }) : null;

  function draw() {
    if (!st) return;
    var s = st, q = s.q.value.trim().toLowerCase(), from = s.from.value ? new Date(s.from.value + 'T00:00:00').getTime() : 0,
      to = s.to.value ? new Date(s.to.value + 'T23:59:59.999').getTime() : Infinity, hits = [];
    for (var i = s.all.length - 1; i >= 0; i--) {
      var m = s.all[i], c = classify(m.body), at = new Date(m.at).getTime();
      if (!c || at < from || at > to) continue;
      if (s.tab === 'all' ? (!q && !s.from.value && !s.to.value) : c.cats.indexOf(s.tab) < 0) continue;
      if (q && c.text.toLowerCase().indexOf(q) < 0) continue;
      hits.push({ m: m, c: c });
    }
    var idle = s.tab === 'all' && !q && !s.from.value && !s.to.value;
    s.status.textContent = s.err ? s.err + ' Close and reopen to try again.' :
      (!s.done ? 'Loading messages… ' + s.all.length + ' so far. ' : '') +
      (idle ? 'Type a word, pick a date, or choose a category.' : hits.length + (hits.length === 1 ? ' result' : ' results')) +
      (s.bad ? ' ' + s.bad + ' older messages can’t be read on this device.' : '');
    s.list.textContent = ''; if (thumbs) thumbs.disconnect();
    hits.slice(0, s.max).forEach(function (h) {
      var row = mk('div', 'it'), ic = mk('div', 'th', h.c.icon), tx = mk('div', 'tx'), line = mk('div');
      row.tabIndex = 0; row.setAttribute('role', 'button');
      var t = h.c.text, p = q ? t.toLowerCase().indexOf(q) : -1, a = Math.max(0, p - 40);
      marked(line, (a ? '…' : '') + t.slice(a, a + 160) + (t.length > a + 160 ? '…' : ''), q);
      tx.appendChild(line);
      (s.tab === 'link' ? h.c.text.match(LINK) || [] : []).forEach(function (u) {
        var l = mk('a', '', 'Open ' + u.slice(0, 50)); l.href = /^www\./i.test(u) ? 'https://' + u : u; l.target = '_blank'; l.rel = 'noopener noreferrer';
        l.addEventListener('click', function (e) { e.stopPropagation(); }); tx.appendChild(mk('div')).appendChild(l);
      });
      tx.appendChild(mk('small', '', (h.m.mine ? 'You' : s.name) + ' · ' + new Date(h.m.at).toLocaleDateString() + ' ' + hhmm(h.m.at)));
      var mt = h.c.meta;
      if (thumbs && mt && mt.k === 'image') { ic._meta = mt; ic._chat = s.phone; thumbs.observe(ic); }
      row.appendChild(ic); row.appendChild(tx);
      row.addEventListener('click', function () { go(h.m.id, q); });
      row.addEventListener('keydown', function (e) { if (e.key === 'Enter') row.click(); });
      s.list.appendChild(row);
    });
    if (hits.length > s.max) { var more = mk('button', '', 'Show more'); more.onclick = function () { s.max += 100; draw(); }; s.list.appendChild(more); }
  }

  function highlight(el, q) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = w.nextNode())) if (!n.parentNode.closest('small,button') && n.nodeValue.toLowerCase().indexOf(q) > -1) nodes.push(n);
    nodes.forEach(function (node) { var f = document.createDocumentFragment(); marked(f, node.nodeValue, q); node.replaceWith(f); });
    setTimeout(function () { el.querySelectorAll('mark.zhl').forEach(function (k) { k.replaceWith(k.textContent); }); el.normalize(); }, 6000);
  }

  function go(id, q) {
    var all = st.all, phone = st.phone;
    history.back();
    setTimeout(function () {
      if (openWith !== phone) return;
      var sel = '#msgs .bub[data-id="' + id + '"]', el = document.querySelector(sel);
      if (!el) { /* older than what is on screen: redraw from just before the match */
        var i = all.findIndex(function (m) { return m.id === id; });
        $('msgs').innerHTML = ''; lastId = 0; thCache = [];
        all.slice(Math.max(0, i - 30)).forEach(function (m) { addMsg(m); });
        el = document.querySelector(sel); fetchMsgs();
      }
      if (!el) return toast('That message is no longer available');
      setTimeout(function () { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); if (q) highlight(el, q); setTimeout(function () { el.classList.remove('flash'); }, 1600); }, 120);
    }, 150);
  }

  function close() { run++; if (!st) return; st.urls.forEach(URL.revokeObjectURL); st.box.remove(); if (thumbs) thumbs.disconnect(); st = null; }

  function open() {
    if (!openWith || st || !openUser || openUser.group || /^c:/.test(openWith)) return;
    var box = mk('div'); box.id = 'zsh';
    box.innerHTML = '<div class="top"><button aria-label="Back">←</button><input type="search" placeholder="Search this chat" aria-label="Search this chat"></div>' +
      '<div class="dates"><input type="date" aria-label="From date"><input type="date" aria-label="To date"><button>Clear</button></div><div class="tabs"></div><div class="st" aria-live="polite"></div><div class="list"></div>';
    var f = box.querySelectorAll('input'), b = box.querySelectorAll('button');
    st = { phone: openWith, name: openUser.name || openWith, box: box, q: f[0], from: f[1], to: f[2], tab: 'all', max: 100, urls: [], status: box.querySelector('.st'), list: box.querySelector('.list') };
    TABS.forEach(function (t) {
      var x = mk('button', t[0] === 'all' ? 'on' : '', t[1]);
      x.onclick = function () { st.tab = t[0]; st.max = 100; box.querySelectorAll('.tabs button').forEach(function (y) { y.classList.toggle('on', y === x); }); draw(); };
      box.querySelector('.tabs').appendChild(x);
    });
    var timer; f.forEach(function (i) { i.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { if (st) { st.max = 100; draw(); } }, 200); }); });
    b[0].onclick = function () { history.back(); };
    b[1].onclick = function () { f[0].value = f[1].value = f[2].value = ''; draw(); };
    document.body.appendChild(box); pushOv(close); load();
  }

  /* header button, shown only in one-to-one chats */
  var info = $('thInfoBtn');
  if (info) {
    var btn = mk('button'); btn.id = 'thShared'; btn.type = 'button'; btn.setAttribute('aria-label', 'Search and shared content');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/></svg>';
    info.parentNode.insertBefore(btn, info); btn.onclick = open;
    var sync = function () { btn.style.display = openUser && !openUser.group && !/^c:/.test(openWith || '') ? '' : 'none'; };
    new MutationObserver(sync).observe($('thName'), { childList: true, characterData: true, subtree: true }); sync();
  }
})();
