/* newintro.js - introduction card for new one-to-one conversations. Lives inside #msgs; never touches the chat header.
   Light or dark follows the app theme (html.islight), for Premium too. Class names start with zic- (zi- is used by status.js).
   The last card for each chat is saved on this phone, so it still shows with no internet. */
(function () {
  var CSS =
    '.zintro{--ib:#151826;--it:#fff;--is:#9497b3;--il:#2c3045;--blob:rgba(91,63,196,.38);position:relative;overflow:hidden;align-self:center;flex:none;box-sizing:border-box;width:calc(100% - 36px);max-width:440px;margin:22px 0 13px;padding:11px 9px 12px;border-radius:20px;background:var(--ib);color:var(--it);border:1px solid var(--il);box-shadow:0 8px 22px rgba(0,0,0,.28);text-align:center;white-space:normal}' +
    'html.islight .zintro{--ib:#fff;--it:#111b21;--is:#667781;--il:#e1e4ea;--blob:rgba(124,92,246,.18);box-shadow:0 4px 14px rgba(0,0,0,.08)}' +
    '.zintro>*{position:relative}' +
    '.zintro:before,.zintro:after{content:"";position:absolute;background:var(--blob);border-radius:50%;pointer-events:none}' +
    '.zintro:before{width:110px;height:80px;left:-44px;top:-30px;transform:rotate(-35deg)}' +
    '.zintro:after{width:96px;height:96px;right:-56px;top:76px}' +
    '#msgs .zintro+.dpill{display:none!important}' +
    '.zintro.prem{border:1.5px solid transparent;background:linear-gradient(var(--ib),var(--ib)) padding-box,linear-gradient(135deg,#8b5cf6,#2f80ff,#d9b65d) border-box;box-shadow:0 0 20px rgba(139,92,246,.38)}' +
    '.zintro .zic-av{position:relative;width:93px;height:93px;margin:0 auto 12px;border-radius:50%;padding:3px;box-sizing:border-box;background:linear-gradient(160deg,#8b5cf6,#3b8cff)}' +
    '.zintro.prem .zic-av{box-shadow:0 0 18px rgba(139,92,246,.65)}' +
    '.zintro .zic-pic{width:100%;height:100%;border-radius:50%;background:#7c4ddb center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:38px;font-weight:700;color:#fff}' +
    '.zintro .zic-ok{position:absolute;right:0;bottom:1px;width:25px;height:25px}' +
    '.zic-name{font-size:20px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}' +
    '.zic-sub,.zic-join{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;color:var(--is);font-size:13px}' +
    '.zic-sub{gap:3px 7px;margin-top:6px}' +
    '.zic-sub span,.zic-join span{display:inline-flex;align-items:center;gap:4px}' +
    '.zic-sub svg{width:13px;height:13px;color:#2f80ff}' +
    '.zic-join{gap:14px;border-top:1px solid var(--il);margin:13px 2px 0;padding-top:12px}' +
    '.zic-join svg{width:18px;height:18px}' +
    '.zic-note{color:var(--is);font-size:13px;margin-top:11px}' +
    '.zic-btns{display:flex;gap:9px;margin-top:13px}' +
    '.zintro .zic-btns button{flex:1;width:auto;height:38px;padding:0 6px;display:flex;align-items:center;justify-content:center;gap:9px;border-radius:999px;border:1px solid var(--il);background:transparent;color:var(--it);font:inherit;font-size:13.5px;font-weight:600}' +
    '.zic-btns svg{width:19px;height:19px;flex:none}' +
    '.zintro .zic-btns button.zic-block{color:#ff4466}' +
    '.zic-div{align-self:stretch;flex:none;display:flex;align-items:center;gap:8px;margin:0 2px 10px}' +
    '.zic-div:before,.zic-div:after{content:"";flex:1;height:1px;background:#3a3f55}' +
    '.zic-div span{padding:7px 19px;border-radius:999px;border:1px solid #2c3045;background:#151826;color:#fff;font-size:12.5px;font-weight:600}' +
    'html.islight .zic-div:before,html.islight .zic-div:after{background:#cfd4da}' +
    'html.islight .zic-div span{background:#fff;color:#111b21;border-color:#e1e4ea}' +
    'html[data-premtheme] .zintro{--ib:var(--card);--it:var(--text);--is:var(--muted);--il:var(--border);--blob:color-mix(in srgb,var(--text) 12%,transparent)}' +
    'html[data-premtheme] .zic-sub svg{color:inherit}' +
    'html[data-premtheme] .zic-div:before,html[data-premtheme] .zic-div:after{background:var(--border)}' +
    'html[data-premtheme] .zic-div span{background:var(--card);color:var(--text);border-color:var(--border)}' +
    ['red', 'ruby', 'maroon', 'coral', 'pink', 'rose', 'magenta'].map(function (t) { return 'html[data-premtheme="' + t + '"] .zintro .zic-btns button.zic-block{color:var(--text)}'; }).join('');

  var ICON = {
    brief: '<path fill="currentColor" d="M9 4h6a2 2 0 0 1 2 2v1h3a2 2 0 0 1 2 2v3H2V9a2 2 0 0 1 2-2h3V6a2 2 0 0 1 2-2zm0 3h6V6H9zM2 14h8v2h4v-2h8v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/>',
    person: '<path fill="currentColor" d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4 0-9 2-9 5.500V22h18v-2.500C21 16 16 14 12 14z"/>',
    cal: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7.500 14h.01M12 14h.01M16.500 14h.01M7.500 17.500h.01M12 17.500h.01"/></g>',
    ban: '<g fill="none" stroke="currentColor" stroke-width="2.600"><circle cx="12" cy="12" r="9"/><path d="M5.600 5.600l12.800 12.800"/></g>',
    seal: '<path fill="#1d8cf8" d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12z"/><path fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M7.5 12.3l3 3 6-6"/>'
  };

  var state = null;

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }

  /* icon markup is fixed text from this file; the label is always set as text */
  function withIcon(tag, cls, icon, text) {
    var n = el(tag, cls);
    n.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[icon] + '</svg>';
    n.appendChild(document.createTextNode(text));
    return n;
  }

  function joinedText(ms) {
    var days = Math.floor((Date.now() - ms) / 864e5);
    function f(n, unit) { return n + ' ' + unit + (n === 1 ? '' : 's') + ' ago'; }
    var when = days < 1 ? 'today' : days < 30 ? f(days, 'day') : days < 365 ? f(Math.floor(days / 30), 'month') : f(Math.floor(days / 365), 'year');
    return 'Joined Zanply \u2022 ' + when;
  }

  /* +254712345678 -> +254 712 345 678 (East African numbers); others are shown as they are */
  function spaced(p) { return String(p).replace(/^\+(25[0456])(\d{3})(\d{3})(\d{3})$/, '+$1 $2 $3 $4'); }

  function build(d, phone) {
    var card = el('div', 'zintro' + (d.premium ? ' prem' : ''));
    var saved = '';
    try { saved = savedName(phone) || ''; } catch (e) {}
    var name = d.name || saved || d.username || d.phone || 'Zanply user';
    var av = el('div', 'zic-av'), pic = el('div', 'zic-pic');
    if (d.photo) pic.style.backgroundImage = 'url("' + String(d.photo).replace(/["\\\n]/g, '') + '")';
    else pic.textContent = name.replace(/^[+@\s]+/, '').charAt(0).toUpperCase() || '?';
    av.appendChild(pic);
    if (d.verified) av.appendChild(withIcon('span', 'zic-ok', 'seal', ''));
    card.appendChild(av);
    card.appendChild(el('div', 'zic-name', name));
    var sub = el('div', 'zic-sub');
    var id = d.phone ? spaced(d.phone) : (d.username ? '@' + d.username : '');
    if (id) { sub.appendChild(el('span', '', id)); sub.appendChild(el('span', '', '\u2022')); }
    sub.appendChild(withIcon('span', '', d.business ? 'brief' : 'person', d.business ? 'Business Account' : 'Personal Account'));
    card.appendChild(sub);
    if (d.joined) {
      var join = el('div', 'zic-join');
      join.appendChild(withIcon('span', '', 'cal', ''));
      join.appendChild(el('span', '', joinedText(d.joined)));
      card.appendChild(join);
    }
    card.appendChild(el('div', 'zic-note', d.contact || saved ? 'This person is in your contacts' : 'This person is not in your contacts'));
    var row = el('div', 'zic-btns'), block = withIcon('button', 'zic-block', 'ban', 'Block'), view = withIcon('button', '', 'person', 'View Profile');
    block.type = view.type = 'button';
    block.addEventListener('click', function () { openBlockSheet(); });
    view.addEventListener('click', function () { document.getElementById('thInfo').click(); });
    row.appendChild(block);
    row.appendChild(view);
    card.appendChild(row);
    return card;
  }

  /* keep the card first and the unread divider above the first unread incoming message */
  function place() {
    var s = state, box = document.getElementById('msgs');
    if (!s || !s.card || openWith !== s.phone) return;
    var atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    var changed = false;
    if (box.firstChild !== s.card) { box.insertBefore(s.card, box.firstChild); changed = true; }
    var unread = Array.prototype.filter.call(box.querySelectorAll('.bub[data-at]:not(.mine)'), function (b) {
      var at = +b.getAttribute('data-at');
      return at > s.seen && at <= s.opened + 5000;
    });
    if (unread.length) {
      var label = unread.length + (unread.length === 1 ? ' unread message' : ' unread messages');
      var pill = s.div.firstChild;
      if (pill.textContent !== label) pill.textContent = label;
      if (s.div.nextSibling !== unread[0]) { box.insertBefore(s.div, unread[0]); changed = true; }
    }
    if (changed && atEnd) box.scrollTop = box.scrollHeight;
  }

  /* saved copies are kept per signed-in account, so one account never sees another's cards */
  function storeKey(phone) {
    try {
      var me = JSON.parse(atob(getToken().split('.')[0].replace(/-/g, '+').replace(/_/g, '/'))).p;
      return me ? 'zintro:' + me + ':' + phone : '';
    } catch (e) { return ''; }
  }

  function show(s, d) {
    if (s.card) s.card.remove();
    s.card = build(d, s.phone);
    place();
  }

  function load(user, seen) {
    var phone = user.phone;
    var div = el('div', 'zic-div');
    div.appendChild(el('span'));
    var s = state = { phone: phone, seen: seen, opened: Date.now(), card: null, div: div };
    var key = storeKey(phone);
    /* the saved copy first, once the chat has finished opening */
    setTimeout(function () {
      if (state !== s || openWith !== phone || s.card || s.answered || !key) return;
      try { var old = JSON.parse(localStorage.getItem(key)); if (old && old.show) show(s, old); } catch (e) {}
    }, 0);
    apiFetch('/intro', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: getToken(), with: phone }) })
      .then(function (r) { return r && typeof r.json === 'function' ? r.json() : r; })
      .then(function (d) {
        if (!d || typeof d.show !== 'boolean') return; /* an error answer keeps the saved copy */
        s.answered = true;
        if (key) {
          try { if (d.show) localStorage.setItem(key, JSON.stringify(d)); else localStorage.removeItem(key); } catch (e) {}
        }
        if (state !== s || openWith !== phone) return;
        if (d.show) show(s, d);
        else { if (s.card) s.card.remove(); s.div.remove(); s.card = null; }
      })
      .catch(function () {});
  }

  function start() {
    var box = document.getElementById('msgs');
    if (!box || typeof window.openThread !== 'function') return setTimeout(start, 300);
    document.head.appendChild(el('style', '', CSS));
    new MutationObserver(place).observe(box, { childList: true });
    var original = window.openThread;
    window.openThread = function (user) {
      var one = user && !user.group && /^\+\d{7,15}$/.test(user.phone);
      var seen = one ? seenAt(user.phone) : 0; /* read before the app marks the chat as seen */
      state = null;
      var out = original.apply(this, arguments);
      if (one) load(user, seen);
      return out;
    };
  }
  start();
})();
