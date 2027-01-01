/* newintro.js - introduction card for new one-to-one conversations. Lives inside #msgs; never touches the chat header. */
(function () {
  var CSS =
    '.zintro{--ib:#fff;--it:#111b21;--is:#667781;--il:#e1e5e8;align-self:center;flex:none;box-sizing:border-box;width:100%;max-width:440px;margin:6px 0 10px;padding:22px 16px 16px;border-radius:24px;background:var(--ib);color:var(--it);border:1px solid var(--il);box-shadow:0 6px 20px rgba(0,0,0,.14);text-align:center;white-space:normal}' +
    'html:not(.islight) .zintro{--ib:#151a28;--it:#fff;--is:#9aa0b5;--il:#2b3145}' +
    '.zintro.prem{--ib:#0d1030;--it:#fff;--is:#b7b4d8;border:2px solid transparent;background:linear-gradient(#0d1030,#0d1030) padding-box,linear-gradient(135deg,#8b5cf6,#2f80ff,#d9b65d) border-box;box-shadow:0 0 24px rgba(139,92,246,.45)}' +
    '.zi-av{position:relative;width:108px;height:108px;margin:0 auto 12px;border-radius:50%;padding:3px;background:linear-gradient(135deg,#8b5cf6,#2f80ff)}' +
    '.zintro.prem .zi-av{background:linear-gradient(135deg,#d9b65d,#8b5cf6,#2f80ff);box-shadow:0 0 18px rgba(139,92,246,.7)}' +
    '.zi-pic{width:100%;height:100%;border-radius:50%;background:#6d5bd0 center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:700;color:#fff}' +
    '.zi-ok{position:absolute;right:2px;bottom:4px;width:28px;height:28px;border-radius:50%;background:#1d8cf8;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center}' +
    '.zi-name{font-size:23px;font-weight:700;overflow-wrap:anywhere}' +
    '.zi-sub{margin-top:4px;color:var(--is);font-size:15px;display:flex;flex-wrap:wrap;justify-content:center;gap:4px 14px}' +
    '.zi-more{margin-top:14px;padding-top:12px;border-top:1px solid var(--il);color:var(--is);font-size:14px;line-height:1.9}' +
    '.zi-btns{display:flex;gap:10px;margin-top:12px}' +
    '.zi-btns button{flex:1;width:auto;padding:12px 8px;border-radius:999px;border:1px solid var(--il);background:transparent;color:var(--it);font:inherit;font-size:15px;font-weight:600}' +
    '.zi-btns button.zi-block{color:#f0355b}' +
    '.zintro.prem .zi-btns button{border-color:#6d55c9}' +
    '.zi-div{align-self:stretch;flex:none;display:flex;align-items:center;gap:10px;margin:4px 0 8px;color:#8b8fa3;font-size:13px;font-weight:600}' +
    '.zi-div:before,.zi-div:after{content:"";flex:1;height:1px;background:currentColor;opacity:.4}';

  var state = null;

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }

  function joinedText(ms) {
    if (!ms) return '';
    var days = Math.floor((Date.now() - ms) / 864e5);
    function f(n, unit) { return n + ' ' + unit + (n === 1 ? '' : 's') + ' ago'; }
    var when = days < 1 ? 'today' : days < 30 ? f(days, 'day') : days < 365 ? f(Math.floor(days / 30), 'month') : f(Math.floor(days / 365), 'year');
    return 'Joined Zanply ' + when;
  }

  function build(d, phone) {
    var card = el('div', 'zintro' + (d.premium ? ' prem' : ''));
    var saved = '';
    try { saved = savedName(phone) || ''; } catch (e) {}
    var name = d.name || saved || d.username || d.phone || 'Zanply user';
    var av = el('div', 'zi-av'), pic = el('div', 'zi-pic');
    if (d.photo) pic.style.backgroundImage = 'url("' + String(d.photo).replace(/["\\\n]/g, '') + '")';
    else pic.textContent = name.replace(/^[+@\s]+/, '').charAt(0).toUpperCase() || '?';
    av.appendChild(pic);
    if (d.verified) av.appendChild(el('span', 'zi-ok', '\u2713'));
    card.appendChild(av);
    card.appendChild(el('div', 'zi-name', name));
    var sub = el('div', 'zi-sub');
    var id = d.phone || (d.username ? '@' + d.username : '');
    if (id) sub.appendChild(el('span', '', id));
    sub.appendChild(el('span', '', d.business ? 'Business Account' : 'Personal Account'));
    card.appendChild(sub);
    var more = el('div', 'zi-more');
    var j = joinedText(d.joined);
    if (j) more.appendChild(el('div', '', j));
    more.appendChild(el('div', '', d.contact || saved ? 'This person is in your contacts' : 'This person is not in your contacts'));
    card.appendChild(more);
    var row = el('div', 'zi-btns'), block = el('button', 'zi-block', 'Block'), view = el('button', '', 'View profile');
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
      if (s.div.textContent !== label) s.div.textContent = label;
      if (s.div.nextSibling !== unread[0]) { box.insertBefore(s.div, unread[0]); changed = true; }
    }
    if (changed && atEnd) box.scrollTop = box.scrollHeight;
  }

  function load(user, seen) {
    var phone = user.phone;
    var s = state = { phone: phone, seen: seen, opened: Date.now(), card: null, div: el('div', 'zi-div') };
    apiFetch('/intro', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: getToken(), with: phone }) })
      .then(function (r) { return r && typeof r.json === 'function' ? r.json() : r; })
      .then(function (d) {
        if (state !== s || openWith !== phone || !d || !d.show) return;
        s.card = build(d, phone);
        place();
      })
      .catch(function () {});
  }

  function start() {
    var box = document.getElementById('msgs');
    if (!box || typeof window.openThread !== 'function') return setTimeout(start, 300);
    var style = el('style', '', CSS);
    document.head.appendChild(style);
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
