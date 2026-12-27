/* PATCH 8: one-to-one chat polish */
(function () {
  var box = $('msgs'), away = false, sid = 0, openedAt = 0, fresh = 0, keep = null, more = false, busy = false;
  var dm = function (p) { return !!p && !/^(g:|c:)/.test(p); };
  var css = document.createElement('style');
  css.textContent = '.zstate,.zunread,.zolder{align-self:center;padding:6px 14px;font-size:13px;color:var(--muted,#999);border:0;background:none}.zunread{align-self:stretch;text-align:center;border-top:1px solid #7c6cff;color:#7c6cff}#zpill{position:fixed;right:14px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:40;border:0;border-radius:22px;min-width:44px;height:44px;padding:0 14px;background:#7c6cff;color:#fff;font:inherit}#msgs{overscroll-behavior:contain}#msgs img,#msgs video{max-width:100%}@media(prefers-reduced-motion:reduce){.fresh{animation:none!important}}';
  document.head.appendChild(css);
  var pill = mk('button'); pill.id = 'zpill'; pill.hidden = true; document.body.appendChild(pill);
  function paint() { pill.hidden = !(dm(openWith) && away && !$('threadView').classList.contains('hidden')); pill.textContent = fresh ? fresh + ' new ↓' : '↓'; pill.setAttribute('aria-label', 'Go to latest message'); }
  box.addEventListener('scroll', function () { away = box.scrollHeight - box.scrollTop - box.clientHeight > 120; if (!away) fresh = 0; paint(); }, { passive: true });
  pill.onclick = function () { box.scrollTop = box.scrollHeight; away = false; fresh = 0; paint(); };

  function state(text) { var e = box.querySelector('.zstate'); if (!text) { if (e) e.remove(); return; } if (!e) { e = mk('div', 'zstate'); box.appendChild(e); } e.textContent = text; }
  function olderButton() {
    var b = box.querySelector('.zolder');
    if (!more || !dm(openWith)) { if (b) b.remove(); return; }
    if (!b) { b = mk('button', 'zolder', 'Load earlier messages'); b.onclick = older; }
    box.insertBefore(b, box.firstChild);
  }

  var add = addMsg;
  addMsg = function (m) {
    var top = box.scrollTop, wasAway = away, live = lastId > 0, r = add.apply(this, arguments);
    if (!r || !dm(openWith)) return r;
    state('');
    var el = box.lastElementChild;
    if (sid && !m.mine && m.id > sid && new Date(m.at).getTime() < openedAt && !box.querySelector('.zunread') && el) {
      var d = mk('div', 'zunread', 'Unread messages'); box.insertBefore(d, el);
      queueMicrotask(function () { d.scrollIntoView({ block: 'start' }); });
    } else if (wasAway && live && !busy) { /* the reader is in older messages: don't pull them down */
      if (keep === null) { keep = top; queueMicrotask(function () { box.scrollTop = keep; keep = null; paint(); }); }
      if (!m.mine) fresh++;
    }
    return r;
  };

  var open = openThread;
  openThread = function (u) {
    var before = openWith;
    try { sid = Number(localStorage.getItem('zaply_sid_' + u.phone)) || 0; } catch (e) { sid = 0; }
    openedAt = Date.now(); away = false; fresh = 0; more = false;
    var r = open.apply(this, arguments);
    if (openWith === u.phone && dm(u.phone)) state('Loading messages…');
    paint(); return r;
  };

  var call = chatCall;
  chatCall = function (action, data) {
    if (action !== 'history' || !data || !data.have || !dm(data.with)) return call.apply(this, arguments);
    var who = data.with;
    if (!data.after) data = Object.assign({ latest: true }, data);
    return call(action, data).then(function (res) {
      setTimeout(function () {
        if (openWith !== who) return;
        if (res.more !== undefined && data.latest) more = res.more; else if (thCache.length >= 200) more = true;
        olderButton();
        state(box.querySelector('.bub') ? '' : 'No messages yet. Say hello.');
      }, 300);
      return res;
    }, function (e) {
      if (openWith === who && !box.querySelector('.bub')) state('Couldn’t load messages. Check your connection; Zanply will try again.');
      throw e;
    });
  };

  function older() {
    var who = openWith, first = thCache[0], b = box.querySelector('.zolder');
    if (busy || !first) return;
    busy = true; b.textContent = 'Loading…';
    call('history', { with: who, before: first.id, seen: false }).then(function (res) {
      if (!res.paged) throw new Error('Update the server to load earlier messages.');
      return Promise.all(res.messages.map(function (m) { return E2E.decrypt(who, m.body).then(function (t) { return Object.assign({}, m, { body: t }); }); })).then(function (list) {
        if (openWith !== who) return;
        var height = box.scrollHeight, top = box.scrollTop, pending = Array.prototype.slice.call(box.querySelectorAll('.bub.pending')), all = list.concat(thCache);
        box.innerHTML = ''; lastId = 0; thCache = []; sid = 0;
        all.forEach(function (m) { addMsg(m); });
        pending.forEach(function (p) { box.appendChild(p); });
        more = res.more; olderButton(); box.scrollTop = top + box.scrollHeight - height;
      });
    }).catch(function (e) { toast(e.message || 'Could not load earlier messages'); olderButton(); if (b) b.textContent = 'Load earlier messages'; })
      .then(function () { busy = false; });
  }

  new MutationObserver(function () { if ($('threadView').classList.contains('hidden')) { away = false; } paint(); }).observe($('threadView'), { attributes: true, attributeFilter: ['class'] });

  /* iPhone keyboard: it covers the page without resizing it */
  var vv = window.visualViewport;
  if (vv) vv.addEventListener('resize', function () {
    var t = $('threadView'), up = window.innerHeight - vv.height > 120 && vv.scale === 1;
    t.style.height = up ? vv.height + 'px' : ''; t.style.bottom = up ? 'auto' : '';
    if (up && !away) box.scrollTop = box.scrollHeight;
  });
})();
