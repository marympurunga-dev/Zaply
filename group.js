/* group.js - Zanply group chat code (group helpers, group info cache, group header, online count, Group Information page, New Group wizard) and the styles that belong to them.
   Moved out of index.html unchanged. Loaded in <head> (right after chats.js), before the main app script, so these functions exist when it runs.
   The group styles live here too: index.html keeps a <script>zGroupCss()</script> at the exact place the rules used to be, so the order of every
   style rule in the page (and so the way rules override each other) is exactly what it was. */
/* ===== group styles (Group Information page) ===== */
var ZGROUP_CSS = String.raw`/* ---- group info page ---- */
#ginfoView{background:#030604;z-index:10}
#ginfoView .th-head{background:transparent!important;border:none!important;box-shadow:none!important;justify-content:flex-start;padding-top:calc(14px + env(safe-area-inset-top,0px))}
#ginfoView .th-head button{background:transparent;border:0;color:var(--text);padding:8px 10px}
#ginfoView .itl{color:var(--text)}
#ginfoView .sset{flex:1;overflow-y:auto;padding:0 16px 40px}
#ginfoView .zcard{margin:0 0 14px}
#ginfoView .gi-top{text-align:center;padding:4px 0 4px}
#ginfoView .gi-top .zav{width:112px;height:112px;font-size:46px;margin:0 auto 12px}
#ginfoView .gi-name{font-size:24px;font-weight:700;word-break:break-word;color:#fff;padding:0 8px}
#ginfoView .gi-count{color:var(--muted);font-size:16px;margin-top:4px}
#ginfoView .gi-desc{margin:10px 10px 0;opacity:.8;line-height:1.45;white-space:pre-wrap;word-break:break-word}
#ginfoView .gi-t{margin:12px 0 4px;font-size:15px;font-weight:700;color:var(--muted)}
#ginfoView .gi-wait{padding:14px 0;color:var(--muted)}
#ginfoView .gi-more{display:block;width:100%;text-align:left;background:none;border:0;border-top:1px solid rgba(255,255,255,.09);padding:16px 0;color:#25d366;font:inherit;font-size:18px;font-weight:600;cursor:pointer}
#ginfoView .gi-th{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:2px 0 14px}
#ginfoView .gi-tt{aspect-ratio:1/1;border-radius:12px;overflow:hidden;background:#10171b}
#ginfoView .gi-tt img{width:100%;height:100%;object-fit:cover;display:block}
#ginfoView .zcard .rt{font-size:19px!important}
#ginfoView .zcard .rt small{font-size:14px!important}
#ginfoView .zpick{color:#fff}
html.islight #ginfoView{background:#f0f2f5!important}
html.islight #ginfoView .gi-name,html.islight #ginfoView .zpick{color:#111b21}
html.islight #ginfoView .zcard{background:#fff!important;border:1px solid #e1e5e8!important}
html.islight #ginfoView .zcard:not(.redlist) .rt,html.islight #ginfoView .zcard .chev{color:#111b21}
html.islight #ginfoView .zcard:not(.redlist) .srow i{color:#54656f}
html.islight #ginfoView .gi-more{border-top-color:#e1e5e8;color:#1fa855}
`;
function zGroupCss() {
  var s = document.createElement('style'); s.setAttribute('data-group', '1'); s.textContent = ZGROUP_CSS;
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ----- group helpers: what a group id looks like, and the group details kept on this device ----- */
function isGroupId(x) { return typeof x === 'string' && /^[gc]:\d+$/.test(x); }
function gMeta() { try { return JSON.parse(localStorage.getItem('zaply_gmeta') || '{}') || {}; } catch (e) { return {}; } }
function gMetaSet(id, patch) { var m = gMeta(); m[id] = Object.assign(m[id] || {}, patch); try { localStorage.setItem('zaply_gmeta', JSON.stringify(m)); } catch (e) {} }
function groupPhoto(c) { var id = c && c.phone; return (c && c.photo_url) || (id && (gMeta()[id] || {}).photo) || (id && isGroupId(id) && ((gcGet(id) || {}).extra || {}).photo_url) || ''; }
/* ----- group info cache: members are ready the moment a group opens (no "loading") ----- */
var GON = {}, gInfoHook = null, gSynced = {};
function gcGet(ph) { try { return JSON.parse(localStorage.getItem('zaply_gi_' + ph) || 'null'); } catch (e) { return null; } }
function gcSet(ph, c) { try { localStorage.setItem('zaply_gi_' + ph, JSON.stringify({ members: c.members || [], extra: c.extra || {} })); } catch (e) {} }
function gSyncLocal(ph, c) {
  try {
    var x = c.extra || {}, gm = gMeta()[ph] || {}; if (gSynced[ph] || !(x.my_role === 'owner' || x.my_role === 'admin')) return;
    var todo = []; if (!x.username && gm.username) todo.push(['username', gm.username]); if (!x.description && gm.desc) todo.push(['description', gm.desc]); if (!x.photo_url && gm.photo && /^https:/.test(gm.photo)) todo.push(['photo_url', gm.photo]);
    if (!todo.length) return; gSynced[ph] = 1;
    todo.forEach(function (t) {
      var req = { group: ph }; req[t[0]] = t[1];
      chatCall('group_update', req).then(function () { var cc = gcGet(ph); if (cc) { cc.extra = cc.extra || {}; cc.extra[t[0]] = t[1]; gcSet(ph, cc); } if (gInfoHook) gInfoHook(); }).catch(function () {});
    });
  } catch (e) {}
}
function gcFetch(ph) { return chatCall('group_info', { group: ph }).then(function (r) { var c = { members: r.members || [], extra: r.group || r }; gcSet(ph, c); gSyncLocal(ph, c); return c; }); }
/* group link: yourapp/chat/<group username> (the older /chats/ form still works) */
function groupLinkName() { var m = /^\/chats?\/([A-Za-z0-9]{1,25})\/?$/.exec(location.pathname); return m ? m[1] : ''; }
function runGroupLink() {
  var un = ''; try { un = localStorage.getItem('zaply_glink') || ''; localStorage.removeItem('zaply_glink'); } catch (e) {} if (!un) return;
  chatCall('group_join', { username: un }).then(function (r) {
    if (r.pending) return toast('Request sent. An admin has to approve it.', true);
    try { loadChats(); } catch (e) {} setTimeout(function () { try { openThread(r.group); } catch (e) {} }, 300);
  }).catch(function (e) { toast(srvErr(e, 'This group link is not valid.')); });
}
function srvErr(e, fb) { var m = (e && e.message) || ''; return /unknown action/i.test(m) ? 'The server does not support this yet. It needs a backend update.' : (m || fb); }
function uname(m) { var c = (allChats || []).filter(function (x) { return x.phone === m.phone; })[0] || {}, un = m.username || c.username; return un ? '@' + un : (m.name || c.name || (m.hid ? 'Hidden number' : m.phone) || ''); }
function nameKey(x) { return String(x || '').replace(/^@/, '').toLowerCase(); }
function sortMembers(list) { return (list || []).slice().sort(function (a, b) { if (a.phone === myPhone) return -1; if (b.phone === myPhone) return 1; return nameKey(uname(a)).localeCompare(nameKey(uname(b))); }); }
function gOwnerOf(ph, c) { var x = (c && c.extra) || {}, gm0 = gMeta()[ph] || {}; return [x.owner, x.created_by, x.creator, x.owner_phone, gm0.owner].filter(function (v) { return typeof v === 'string' && v; })[0] || ''; }
function gAdminsOf(ph, c) {
  var st = {}, x = (c && c.extra) || {}, gm0 = gMeta()[ph] || {};
  function add(v) { if (typeof v === 'string' && v) st[v] = 1; }
  [x.creator, x.owner, x.created_by, x.owner_phone].forEach(add);
  if (Array.isArray(x.admins)) x.admins.forEach(add); else { add(x.admin); add(gm0.owner); }
  ((c && c.members) || []).forEach(function (m) { if (m.is_admin || m.is_owner || m.admin === true || m.role === 'admin' || m.role === 'owner') add(m.phone); });
  if (x.my_role === 'admin' || x.my_role === 'owner' || x.is_admin || x.is_owner) add(myPhone);
  return st;
}
function gPermsOf(ph, c) { var gm1 = gMeta()[ph] || {}; return Object.assign({ edit: 'admins', send: 'all', add: 'admins', approval: false }, gm1.perms || {}, ((c && c.extra) || {}).permissions || {}); }
/* only admins can send, when an admin chose that in Group permissions */
function applyGroupSend(ph) {
  var ban = $('zSendBan'), comp = $('comp'), block = false; if (!comp) return;
  if (ph && isGroupId(ph)) { var c = gcGet(ph); if (c) block = gPermsOf(ph, c).send === 'admins' && !gAdminsOf(ph, c)[myPhone]; }
  if (block) {
    if (!ban) { ban = document.createElement('div'); ban.id = 'zSendBan'; ban.textContent = 'Only admins can send messages to this group.'; ban.style.cssText = 'padding:16px;text-align:center;font-size:15px;opacity:.75;background:var(--card);border-top:1px solid var(--border)'; comp.parentNode.insertBefore(ban, comp.nextSibling); }
    comp.style.display = 'none'; comp.dataset.zhid = '1';
  } else { if (ban) ban.remove(); if (comp.dataset.zhid) { comp.style.display = ''; delete comp.dataset.zhid; } }
}
/* header of a group chat: name, then "200 members  (green dot) 100 online" */
function grpHead(ph, members) {
  if (openWith !== ph) return; var n = (members || []).length, el = $('thPhone'); el.classList.remove('pon'); el.textContent = '';
  var cnt = document.createElement('span'); cnt.style.color = '#3b9cf5'; cnt.style.fontWeight = '600'; cnt.textContent = n + (n === 1 ? ' member' : ' members'); el.appendChild(cnt);
  if (GON[ph] != null) {
    var sp = document.createElement('span'), dt = document.createElement('i'); sp.style.cssText = 'margin-left:14px;white-space:nowrap;font-weight:700;color:var(--text)';
    dt.style.cssText = 'display:inline-block;width:9px;height:9px;border-radius:50%;background:#25d366;margin-right:6px'; sp.appendChild(dt); sp.appendChild(document.createTextNode(GON[ph] + ' online')); el.appendChild(sp);
  }
}
function grpOnline(ph) {
  var c = gcGet(ph); if (!c || !getToken() || document.visibilityState !== 'visible') return;
  var all = (c.members || []).map(function (m) { return m.phone; }).filter(function (x) { return x && x !== myPhone; }), parts = [];
  for (var i = 0; i < all.length; i += 80) parts.push(all.slice(i, i + 80));
  Promise.all(parts.map(function (ch) { return chatCall('presence_bulk', { phones: ch }).then(function (r) { var o = r.online || {}; return Object.keys(o).filter(function (k) { return o[k]; }).length; }); })).then(function (a) {
    GON[ph] = a.reduce(function (x, y) { return x + y; }, 0) + 1; var cc = gcGet(ph); grpHead(ph, cc ? cc.members : c.members); if (gInfoHook) gInfoHook();
  }).catch(function () {});
}
setInterval(function () { if (openWith && isGroupId(openWith)) grpOnline(openWith); }, 12000);

function openGroupInfo() {
  var g = openUser; if (!g) return;
  var ph = g.phone, body = $('giBody'), gc0 = gcGet(g.phone), members = gc0 ? gc0.members : null, extra = gc0 ? gc0.extra : null, permsRedraw = null, allRedraw = null;
  gInfoHook = function () { if (!$('ginfoView').classList.contains('hidden')) paint(); };
  var SV = {
    msg: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    belloff: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13.73 21a2 2 0 0 1-3.46 0M18.63 13A17.9 17.9 0 0 1 18 8M6.26 6.26A5.9 5.9 0 0 0 6 8c0 7-3 9-3 9h14M18 8a6 6 0 0 0-9.33-5M1 1l22 22"/></svg>',
    leave: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
    img: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    hearton: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg>',
    warn: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>'
  };
  function srow(icon, title, sub, o) {
    o = o || {}; var r = mk('div', 'srow'), i = mk('i'); i.innerHTML = icon; r.appendChild(i);
    var rt = mk('span', 'rt'); rt.appendChild(document.createTextNode(title)); if (sub) rt.appendChild(mk('small', '', sub)); r.appendChild(rt);
    if (o.sw) { r.appendChild(mk('b', 'zsw2' + (o.on ? ' on' : ''))); } else if (o.chev) r.insertAdjacentHTML('beforeend', SV.chev);
    if (o.fn) r.addEventListener('click', o.fn); return r;
  }
  /* member row: picture + username on the left, phone number (and green "Group admin") on the right */
  function memberRow(m, o) {
    o = o || {}; var me = m.phone === myPhone, lab = me ? 'You' : uname(m);
    var r = mk('div', 'zpick'), a = mk('div', 'zav2'), t = mk('div'), rt = mk('div'), isAd = !!adminSet()[m.phone];
    r.style.cssText = 'padding:9px 0;cursor:' + ((me || o.plain) ? 'default' : 'pointer'); t.style.cssText = 'flex:1;min-width:0;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    a.textContent = firstCh(lab.replace(/^@/, '')); usePhoto(a, m.phone); t.textContent = lab; rt.style.cssText = 'text-align:right;flex:none;max-width:46%';
    if (m.phone) { var pn = mk('div', '', m.hid ? 'Hidden number' : m.phone); pn.style.cssText = 'font-size:13px;opacity:.65'; rt.appendChild(pn); }
    if (isAd) { var tg = mk('div', '', 'Group admin'); tg.style.cssText = 'font-size:12px;font-weight:700;color:#25d366;margin-top:2px'; rt.appendChild(tg); }
    r.appendChild(a); r.appendChild(t); r.appendChild(rt);
    if (o.adminDots) {
      var dt = mk('button'); dt.setAttribute('aria-label', 'Admin options'); dt.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
      dt.style.cssText = 'flex:none;border:0;background:transparent;color:inherit;opacity:.7;padding:8px;margin-right:-8px;display:flex;cursor:pointer';
      dt.addEventListener('click', function (e) { e.stopPropagation(); zsheet(lab, [['Admin permissions', function () { adminPermPage(m); }]]); }); r.appendChild(dt);
    }
    if (!me && !o.plain && m.phone) r.addEventListener('click', function () { memberSheet(m); });
    return r;
  }
  function leaveGroup() {
    zconfirm('Leave this group?', function () {
      chatCall('group_leave', { group: ph }).then(function () { try { forgetChats([ph]); } catch (e) {} closeOv(); setTimeout(closeOv, 80); toast('You left the group', true); setTimeout(loadChats, 300); }).catch(function (e) { toast((e && e.message) || 'Could not leave'); });
    }, 'Leave');
  }
  function muteGroup() {
    if (isMuted(ph)) { setMute(ph, 0); try { renderChats(); } catch (e) {} toast('Notifications on', true); return paint(); }
    var H = 3600000, D = 24 * H;
    function go(ms, l) { return [l, function () { setMute(ph, Date.now() + ms); try { renderChats(); } catch (e) {} toast('Muted', true); paint(); }]; }
    zsheet('Mute notifications', [go(8 * H, '8 hours'), go(7 * D, '1 week'), go(36500 * D, 'Always')]);
  }
  /* ---- who is an admin / owner (server fields first, then what this device knows) ---- */
  function ownerPhone() { return gOwnerOf(ph, { extra: extra }); }
  function adminSet() { return gAdminsOf(ph, { members: members, extra: extra }); }
  function iAmAdmin() { return !!adminSet()[myPhone]; }
  function gPerms() { return gPermsOf(ph, { extra: extra }); }
  function adminCan(p, key) { if (p === ownerPhone()) return true; var ap = (gPerms().adminPerms || {})[p] || {}; return ap[key] !== false; }
  function canEdit() { return (iAmAdmin() && adminCan(myPhone, 'edit')) || gPerms().edit === 'all'; }
  function canAdd() { return (iAmAdmin() && adminCan(myPhone, 'add')) || gPerms().add === 'all'; }
  function savePerm(k, v) {
    var next = Object.assign({}, gPerms()); next[k] = v; extra = extra || {}; extra.permissions = next; gcSet(ph, { members: members, extra: extra });
    try { applyGroupSend(ph); } catch (e) {}
    chatCall('group_permissions', { group: ph, permissions: next }).catch(function (e) {
      toast(srvErr(e, 'Could not save this setting'));
      gcFetch(ph).then(function (c) { members = c.members; extra = c.extra; paint(); if (permsRedraw) permsRedraw(); try { applyGroupSend(ph); } catch (e2) {} }).catch(function () {});
    });
  }
  function makeAdmins(arr) {
    return chatCall('group_admin', { group: ph, members: arr, admin: true }).then(function () { return gcFetch(ph).then(function (c) { members = c.members; extra = c.extra; }); });
  }
  function removeMember(m) {
    chatCall('group_remove', { group: ph, member: m.phone }).then(function () {
      members = (members || []).filter(function (x) { return x.phone !== m.phone; }); gcSet(ph, { members: members, extra: extra });
      toast('Member removed', true); paint(); if (allRedraw) allRedraw(); if (permsRedraw) permsRedraw();
    }).catch(function (e) { toast(srvErr(e, 'Could not remove this member')); });
  }
  function msgMember(m) {
    chatCall('start', { phone: m.phone }).then(function (r) { var n = 0; while (!$('ginfoView').classList.contains('hidden') && n++ < 8) closeOv(); openThread(r.user); }).catch(function () { toast('Could not open the chat'); });
  }
  /* tap a member: View profile / Message / (admins) Remove */
  function memberSheet(m) {
    var u = uname(m), ad = iAmAdmin(), items = [['View ' + u + ' profile', function () { openMemberProfile(m); }], ['Message ' + u + (ad ? '' : ' privately'), function () { msgMember(m); }]];
    if (ad && adminCan(myPhone, 'remove') && m.phone !== ownerPhone()) items.push(['Remove ' + u + ' from group', function () { zconfirm('Remove ' + u + ' from this group?', function () { removeMember(m); }, 'Remove'); }]);
    zsheet(u, items);
  }
  function adminPermPage(m) {
    var key = m.phone, u = uname(m);
    zOpenPage('Admin permissions', function (b) {
      var w = mk('div'); w.style.paddingBottom = '30px'; b.appendChild(w);
      var nt = mk('div', 'sub', 'Choose what ' + u + ' can and cannot do as an admin.'); nt.style.cssText = 'margin:12px 20px 6px;line-height:1.5'; w.appendChild(nt);
      var ap = Object.assign({}, (gPerms().adminPerms || {})[key] || {});
      function set(k, v) { ap[k] = v; var all = Object.assign({}, gPerms().adminPerms || {}); all[key] = Object.assign({}, ap); savePerm('adminPerms', all); }
      [['edit', 'Edit group info', 'Change the group picture, name, username and description.'], ['approve', 'Approve new members', 'Accept or decline people who ask to join.'], ['add', 'Add members', 'Add new people to the group.'], ['remove', 'Remove members', 'Remove people from the group.']].forEach(function (x) {
        zswitchRow(w, x[1], x[2], ap[x[0]] !== false, function (v) { set(x[0], v); });
      });
    });
  }
  function openMemberProfile(m) {
    if (!m.phone || m.phone === myPhone) return;
    var prev = openUser, pv = $('profileView'); openUser = { phone: m.phone, name: savedName(m.phone) || m.name || '' }; pv.style.zIndex = '70';
    var ob = new MutationObserver(function () { if (pv.classList.contains('hidden')) { ob.disconnect(); pv.style.zIndex = ''; if (openUser && openUser.phone === m.phone) openUser = prev; } });
    ob.observe(pv, { attributes: true, attributeFilter: ['class'] }); openProfile();
  }
  function prow(box, title, val, fn) {
    var r = mk('button', 'zir'), t = mk('div', 'zt'); t.appendChild(mk('div', '', title)); if (val) t.appendChild(mk('div', 'zl', val)); r.appendChild(t); r.insertAdjacentHTML('beforeend', SV.chev); r.addEventListener('click', fn); box.appendChild(r);
  }
  function subRadio(title, key, opts, note) {
    zOpenPage(title, function (b) { zradios(b, '', opts, gPerms()[key], function (v) { savePerm(key, v); }); if (note) b.appendChild(mk('div', 'zfoot', note)); }, function () { if (permsRedraw) permsRedraw(); paint(); });
  }
  function openPerms() {
    zOpenPage('Group permissions', function (b) {
      function draw() {
        b.innerHTML = ''; var pr = gPerms(), w = mk('div'); w.style.paddingBottom = '30px'; b.appendChild(w);
        w.appendChild(mk('div', 'zsec', 'Members can'));
        prow(w, 'Add members', pr.add === 'all' ? 'Everyone' : 'Only admins', function () { subRadio('Add members', 'add', [['all', 'Everyone'], ['admins', 'Only admins']]); });
        zswitchRow(w, 'Require admin approval', 'New members wait for an admin to approve them before they join.', !!pr.approval, function (v) { savePerm('approval', v); });
        prow(w, 'Send new messages', pr.send === 'admins' ? 'Admins only' : 'Everyone', function () { subRadio('Send new messages', 'send', [['all', 'Everyone'], ['admins', 'Admins only']]); });
        prow(w, 'Edit group info', pr.edit === 'all' ? 'Everyone' : 'Only admins', function () { subRadio('Edit group info', 'edit', [['all', 'Everyone'], ['admins', 'Only admins']], 'This includes the group name, group picture, description, and other features.'); });
        var ad = adminSet(), list = sortMembers(members), adm = list.filter(function (m) { return ad[m.phone]; }), oth = list.filter(function (m) { return !ad[m.phone]; });
        w.appendChild(mk('div', 'zsec', 'Admins'));
        var ac = mk('div'); ac.style.padding = '0 18px'; adm.forEach(function (m) { ac.appendChild(memberRow(m, { plain: true, adminDots: m.phone !== ownerPhone() && myPhone === ownerPhone() })); }); w.appendChild(ac);
        var aa = mk('button', 'zir'); aa.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-5px;margin-right:10px"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6"/></svg><div class="zt" style="color:#25d366;font-weight:600">Add admin</div>'; aa.addEventListener('click', addAdminPage); w.appendChild(aa);
        if (oth.length) { w.appendChild(mk('div', 'zsec', 'Members')); var oc2 = mk('div'); oc2.style.padding = '0 18px'; oth.forEach(function (m) { oc2.appendChild(memberRow(m, { plain: true })); }); w.appendChild(oc2); }
      }
      permsRedraw = draw; draw();
    }, function () { permsRedraw = null; });
  }
  function editDesc() {
    var gm2 = gMeta()[ph] || {}, cur = (extra && typeof extra.description === 'string') ? extra.description : (gm2.desc || '');
    zOpenPage(cur ? 'Edit description' : 'Add description', function (b) {
      var w = mk('div'); w.style.padding = '18px 20px'; b.appendChild(w);
      var sbt = mk('div', 'sub', 'Tell members what this group is for.'); sbt.style.cssText = 'margin:0 2px 10px;line-height:1.4'; w.appendChild(sbt);
      var ta = document.createElement('textarea'); ta.value = cur; ta.maxLength = 1200; ta.rows = 5; ta.placeholder = 'Group description';
      ta.style.cssText = 'width:100%;font:inherit;font-size:17px;padding:12px 14px;border-radius:12px;border:1px solid var(--border);background:transparent;color:inherit;resize:vertical;box-sizing:border-box'; w.appendChild(ta);
      var cn = mk('div', 'sub'); cn.style.cssText = 'text-align:right;margin-top:6px;font-size:13px'; w.appendChild(cn); function cc() { cn.textContent = ta.value.length + '/1200'; } ta.addEventListener('input', cc); cc();
      var sv = mk('button', 'primary', 'Save'); sv.style.marginTop = '14px'; w.appendChild(sv);
      sv.addEventListener('click', function () {
        var v = ta.value.trim(); if (sv.disabled) return; sv.disabled = true; sv.textContent = 'Saving...';
        chatCall('group_update', { group: ph, description: v }).then(function () {
          gMetaSet(ph, { desc: v }); extra = extra || {}; extra.description = v; extra.desc = v; gcSet(ph, { members: members, extra: extra });
          closeOv(); toast(v ? 'Description saved' : 'Description removed', true); paint();
        }).catch(function (e) { sv.disabled = false; sv.textContent = 'Save'; toast(srvErr(e, 'Could not save the description')); });
      });
    });
  }
  function editGroup() {
    var gm3 = gMeta()[ph] || {}, curName = g.name || '', curUn = (extra && typeof extra.username === 'string' ? extra.username : gm3.username) || '', curPhoto = (extra && extra.photo_url) || gm3.photo || groupPhoto(g) || '';
    zOpenPage('Edit group', function (b) {
      var w = mk('div'); w.style.cssText = 'padding:18px 20px 30px;text-align:center'; b.appendChild(w);
      var av = mk('div', 'zav'); av.style.cssText = 'width:112px;height:112px;font-size:46px;margin:0 auto 6px;position:relative;cursor:pointer';
      var newPic = null;
      function paintAv(url) { av.textContent = url ? '' : firstCh(nm.value || curName); if (url) { paintBg(av, url); } else av.style.background = AVC[((curName || '#').charCodeAt(0) + (curName || '#').length) % AVC.length]; }
      var cap = mk('div', '', 'Change group profile'); cap.style.cssText = 'color:#25d366;font-weight:600;font-size:15px;margin-bottom:18px;cursor:pointer';
      var fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.hidden = true;
      var nmL = mk('div', 'sub', 'Group name'); nmL.style.cssText = 'text-align:left;margin:0 2px 6px';
      var nm = zin('Group name', 'text', 80); nm.value = curName;
      var unL = mk('div', 'sub', 'Group username'); unL.style.cssText = 'text-align:left;margin:12px 2px 6px';
      var un2 = zin('username', 'text', 25); un2.value = curUn; un2.autocapitalize = 'none'; un2.autocomplete = 'off';
      un2.addEventListener('input', function () { var v = un2.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 25); if (v !== un2.value) un2.value = v; });
      var hint = mk('div', 'sub', 'Letters and numbers only. People can join with the link /chat/username.'); hint.style.cssText = 'text-align:left;margin:6px 2px 0;font-size:13px';
      var msg = mk('div', 'msg'); msg.style.cssText = 'text-align:left;margin:10px 2px 0;min-height:20px;color:#ff5a5f';
      var sv = mk('button', 'primary', 'Save'); sv.style.marginTop = '10px';
      [nm, un2].forEach(function (i) { i.style.cssText += ';width:100%;margin:0'; });
      paintAv(curPhoto);
      function pick() { fi.click(); } av.addEventListener('click', pick); cap.addEventListener('click', pick);
      fi.addEventListener('change', function () {
        var f = fi.files && fi.files[0]; fi.value = ''; if (!f) return;
        squarePic(f, 512).then(function (blob) { newPic = blob; paintAv(URL.createObjectURL(blob)); }).catch(function () { toast('Could not use that picture. Try another one.'); });
      });
      [av, cap, fi, nmL, nm, unL, un2, hint, msg, sv].forEach(function (e) { w.appendChild(e); });
      var busy = false;
      sv.addEventListener('click', function () {
        var name = nm.value.trim(), user = un2.value.trim();
        if (!name) { msg.textContent = 'Give the group a name.'; return; }
        if (busy) return; busy = true; msg.textContent = ''; sv.disabled = true; sv.textContent = 'Saving...';
        var up = newPic ? chatCall('avatar_sign', {}).then(function (sg) {
          var fd = new FormData(); fd.append('file', newPic); fd.append('api_key', sg.api_key); fd.append('timestamp', sg.timestamp); fd.append('signature', sg.signature); fd.append('public_id', sg.public_id);
          return fetch('https://api.cloudinary.com/v1_1/' + sg.cloud_name + '/image/upload', { method: 'POST', body: fd }).then(function (r) { return r.json(); });
        }).then(function (j) { if (!j.secure_url) throw new Error('Upload failed. Try again.'); return j.secure_url; }) : Promise.resolve('');
        up.then(function (url) {
          var req = { group: ph, name: name, username: user }; if (url) req.photo_url = url;
          return chatCall('group_update', req).then(function () {
            var patch = { name: name, username: user }; if (url) patch.photo = url; gMetaSet(ph, patch); g.name = name; if (url) g.photo_url = url;
            (allChats || []).forEach(function (c) { if (c.phone === ph) { c.name = name; c.username = user; if (url) c.photo_url = url; } });
            extra = extra || {}; extra.name = name; extra.username = user; if (url) extra.photo_url = url; gcSet(ph, { members: members, extra: extra });
            try { renderChats(); } catch (e) {} try { $('thName').textContent = name; } catch (e) {}
            closeOv(); toast('Group updated', true); paint();
          });
        }).catch(function (e) { busy = false; sv.disabled = false; sv.textContent = 'Save'; msg.textContent = (e && e.message) || 'Could not save. Try again.'; });
      });
    });
  }
  function personRow(c, lab, picked, draw, onTap) {
    var r = mk('button', 'zpick' + (picked[c.phone] ? ' on' : '')), av = mk('div', 'zav2'), tx = mk('div'), pn = mk('div'), ck = mk('span', 'zck', picked[c.phone] ? '\u2713' : '');
    tx.style.cssText = 'flex:1;min-width:0;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'; tx.textContent = lab; av.textContent = firstCh(lab.replace(/^@/, '')); usePhoto(av, c.phone);
    pn.textContent = c.phone; pn.style.cssText = 'font-size:13px;opacity:.65;flex:none';
    r.appendChild(av); r.appendChild(tx); r.appendChild(pn); r.appendChild(ck); r.addEventListener('click', function () { if (onTap) onTap(); else { picked[c.phone] = !picked[c.phone]; draw(); } }); return r;
  }
  function pickedIds(o) { return Object.keys(o).filter(function (k) { return o[k]; }); }
  function notRegistered(num) {
    var pp = mk('div', 'zpop'), d = mk('div'); d.appendChild(mk('div', '', 'This number is not registered to Zanply.'));
    var l = mk('div', 'zline'), ok = mk('button', '', 'OK'), inv = mk('button', 'primary', 'Invite'); l.appendChild(ok); l.appendChild(inv); d.appendChild(l); pp.appendChild(d); document.body.appendChild(pp);
    ok.addEventListener('click', function () { pp.remove(); });
    inv.addEventListener('click', function () { pp.remove(); location.href = 'sms:' + String(num).replace(/[^\d+]/g, '') + (/iPhone|iPad/.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent('Let\u2019s chat on Zanply! ' + location.origin); });
  }
  function addMemberPage() {
    var have = {}; (members || []).forEach(function (m) { have[m.phone] = 1; });
    var chats = (allChats || []).filter(function (c) { return !c.group && c.phone && !isGroupId(c.phone) && !have[c.phone]; }).map(function (c) { return { phone: c.phone, label: uname(c) }; }), seen = {}; chats.forEach(function (c) { seen[c.phone] = 1; });
    var ct = contacts(), cons = Object.keys(ct).filter(function (x) { return x && !have[x] && !seen[x]; }).map(function (x) { return { phone: x, label: savedName(x) || x, contact: true }; }), picked = {}, reg = {};
    function az(a, b) { return nameKey(a.label).localeCompare(nameKey(b.label)); } chats.sort(az); cons.sort(az);
    if (!chats.length && !cons.length) return toast('There is no one left to add.');
    zOpenPage('Add member', function (b) {
      var q = zin('Search', 'search', 40); q.style.cssText = 'margin:8px 16px;width:calc(100% - 32px);border-radius:999px'; b.appendChild(q);
      var list = mk('div'); b.appendChild(list); var gap = mk('div'); gap.style.height = '96px'; b.appendChild(gap);
      function tapContact(c) {
        if (picked[c.phone]) { picked[c.phone] = false; return draw(); }
        if (reg[c.phone]) { picked[c.phone] = true; return draw(); }
        chatCall('start', { phone: c.phone }).then(function (r) { reg[c.phone] = true; if (r && r.user && r.user.username && !savedName(c.phone)) c.label = '@' + r.user.username; picked[c.phone] = true; draw(); }, function (e) { if (e && e.status === 404) notRegistered(c.phone); else toast('Could not check this number. Try again.'); });
      }
      function draw() {
        list.innerHTML = ''; var t = q.value.toLowerCase().trim();
        function sect(title, arr) {
          var rows = arr.filter(function (c) { return !t || c.label.toLowerCase().indexOf(t) > -1 || c.phone.indexOf(t) > -1; }); if (!rows.length) return;
          list.appendChild(mk('div', 'zsec', title)); var bx = mk('div'); bx.style.padding = '0 16px'; rows.forEach(function (c) { bx.appendChild(personRow(c, c.label, picked, draw, c.contact ? function () { tapContact(c); } : null)); }); list.appendChild(bx);
        }
        sect('Chats', chats); sect('Contacts', cons);
      }
      q.addEventListener('input', draw); draw();
      var fab = mk('button', 'zfab'); fab.textContent = '\u2713'; fab.style.cssText = 'display:flex;align-items:center;justify-content:center;padding:0;font-size:26px'; fab.setAttribute('aria-label', 'Add'); b.parentNode.appendChild(fab);
      var busy = false;
      fab.addEventListener('click', function () {
        var ids = pickedIds(picked); if (!ids.length) return toast('Pick at least one person'); if (busy) return; busy = true;
        chatCall('group_add', { group: ph, members: ids }).then(function (r) {
          closeOv(); toast(r && r.pending ? 'Sent to an admin for approval' : (ids.length === 1 ? 'Member added' : ids.length + ' members added'), true);
          return gcFetch(ph).then(function (c) { members = c.members; extra = c.extra; paint(); try { grpHead(ph, members); grpOnline(ph); } catch (e) {} });
        }).catch(function (e) { busy = false; toast(srvErr(e, 'Could not add members')); });
      });
    });
  }
  function openRequests() {
    zOpenPage('Join requests', function (b) {
      var w = mk('div'); w.style.padding = '8px 18px 30px'; b.appendChild(w);
      function draw(list) {
        w.innerHTML = ''; if (!list.length) { var e0 = mk('div', 'sub', 'No one is waiting for approval.'); e0.style.padding = '18px 2px'; w.appendChild(e0); return; }
        list.forEach(function (q) {
          var m = { phone: q.phone, name: q.name }, lab = uname(m), r = mk('div', 'zpick'), av = mk('div', 'zav2'), tx = mk('div'), ok = mk('button', '', 'Approve'), no = mk('button', '', 'Decline');
          r.style.padding = '9px 0'; av.textContent = firstCh(lab.replace(/^@/, '')); usePhoto(av, q.phone); tx.style.cssText = 'flex:1;min-width:0;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'; tx.textContent = lab;
          ok.style.cssText = 'border:0;border-radius:999px;padding:8px 14px;background:#25d366;color:#fff;font-weight:600;font-size:14px;flex:none'; no.style.cssText = 'border:1px solid var(--border);border-radius:999px;padding:8px 12px;background:transparent;color:inherit;font-size:14px;flex:none';
          function act(yes) {
            ok.disabled = no.disabled = true;
            chatCall('group_approve', { group: ph, members: [q.phone], approve: yes }).then(function () {
              list = list.filter(function (x) { return x.phone !== q.phone; }); extra = extra || {}; extra.pending = list.length; draw(list);
              if (yes) gcFetch(ph).then(function (c) { members = c.members; extra = c.extra; paint(); }).catch(function () {}); else paint();
            }).catch(function (e) { ok.disabled = no.disabled = false; toast(srvErr(e, 'Could not update the request')); });
          }
          ok.addEventListener('click', function () { act(true); }); no.addEventListener('click', function () { act(false); });
          r.appendChild(av); r.appendChild(tx); r.appendChild(no); r.appendChild(ok); w.appendChild(r);
        });
      }
      chatCall('group_requests', { group: ph }).then(function (r) { draw(r.requests || []); }).catch(function (e) { toast(srvErr(e, 'Could not load requests')); });
    });
  }
  function addAdminPage() {
    var ad = adminSet(), cand = sortMembers(members).filter(function (m) { return m.phone && m.phone !== myPhone && !ad[m.phone]; }), picked = {};
    if (!cand.length) return toast('Everyone in this group is already an admin.');
    zOpenPage('Add admin', function (b) {
      var q = zin('Search members', 'search', 40); q.style.cssText = 'margin:8px 16px;width:calc(100% - 32px);border-radius:999px'; b.appendChild(q);
      var list = mk('div'); list.style.padding = '0 16px'; b.appendChild(list);
      function draw() {
        list.innerHTML = ''; var t = q.value.toLowerCase().trim();
        cand.forEach(function (m) { var lab = uname(m); if (t && (lab + ' ' + m.phone).toLowerCase().indexOf(t) < 0) return; list.appendChild(personRow(m, lab, picked, draw)); });
      }
      q.addEventListener('input', draw); draw();
      var go = mk('button', 'primary', 'Add admin'); go.style.cssText = 'position:sticky;bottom:14px;display:block;width:calc(100% - 32px);margin:18px 16px 0'; b.appendChild(go);
      var busy = false;
      go.addEventListener('click', function () {
        var ids = pickedIds(picked); if (!ids.length) return toast('Pick at least one member'); if (busy) return; busy = true; go.disabled = true; go.textContent = 'Adding admin...';
        Promise.all([makeAdmins(ids), new Promise(function (r) { setTimeout(r, 700); })]).then(function () {
          closeOv(); toast(ids.length === 1 ? 'Admin added' : ids.length + ' admins added', true); paint(); if (permsRedraw) permsRedraw();
        }).catch(function (e) { busy = false; go.disabled = false; go.textContent = 'Add admin'; toast(srvErr(e, 'Could not add admin')); });
      });
    });
  }
  function openAllMembers() {
    zOpenPage('Members (' + (members || []).length + ')', function (bd) {
      function draw() { bd.innerHTML = ''; var w = mk('div'); w.style.padding = '6px 18px 30px'; sortMembers(members).forEach(function (m) { w.appendChild(memberRow(m)); }); bd.appendChild(w); }
      allRedraw = draw; draw();
    }, function () { allRedraw = null; });
  }
  function paint() {
    var st = body.scrollTop; body.innerHTML = '';
    try { var tl0 = $('ginfoView').querySelector('.itl'); tl0.textContent = g.name || 'Group'; tl0.style.cssText += ';min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'; } catch (e) {}
    try {
      var hd0 = $('ginfoView').querySelector('.th-head'), pen0 = $('giEdit');
      if (members && canEdit()) {
        if (!pen0) { pen0 = mk('button'); pen0.id = 'giEdit'; pen0.setAttribute('aria-label', 'Edit group'); pen0.style.marginLeft = 'auto'; pen0.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>'; hd0.appendChild(pen0); }
        pen0.onclick = editGroup;
      } else if (pen0) pen0.remove();
    } catch (e) {}
    var gm = gMeta()[ph] || {}, un = (extra && typeof extra.username === 'string' ? extra.username : gm.username) || '', ds = (extra && typeof extra.description === 'string') ? extra.description : (gm.desc || '');
    /* top: picture, name, member count */
    var top = mk('div', 'gi-top'), av = mk('div', 'zav'), photo = (extra && extra.photo_url) || gm.photo || groupPhoto(g);
    av.textContent = firstCh(g.name); if (photo) paintBg(av, photo); else av.style.background = AVC[((g.name || '#').charCodeAt(0) + (g.name || '#').length) % AVC.length];
    top.appendChild(av); top.appendChild(mk('div', 'gi-name', g.name || 'Group'));
    if (members) { var gcnt = mk('div', 'gi-count', members.length + (members.length === 1 ? ' member' : ' members')); gcnt.style.cssText = 'color:#3b9cf5;font-weight:600'; top.appendChild(gcnt); }
    if (GON[ph] != null) { var gol = mk('div', 'gi-count'); gol.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:6px;margin-top:3px;font-weight:700;color:var(--text)'; gol.innerHTML = '<i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#25d366"></i>' + GON[ph] + ' online'; top.appendChild(gol); }
    var admin = !!members && iAmAdmin();
    body.appendChild(top);
    /* Message / Mute / Leave */
    var acts = mk('div', 'acts4'), muted = isMuted(ph);
    function ab(svg, label, fn, red) { var b = mk('button', 'abtn'); b.innerHTML = svg + '<span>' + label + '</span>'; if (red) b.style.color = '#ff5a5f'; b.addEventListener('click', fn); acts.appendChild(b); }
    ab(SV.msg, 'Message', function () { closeOv(); });
    ab(muted ? SV.belloff : SV.bell, muted ? 'Unmute' : 'Mute', muteGroup);
    ab('<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/></svg>', 'Share', function () { var nm = g.name || 'this group', u2 = un ? ' (@' + un + ')' : ''; if (window.openShareSheet) window.openShareSheet('Share', 'Join the group ' + nm + u2 + ' on Zanply', location.origin + '/'); else toast('Sharing is not available'); });
    ab(SV.leave, 'Leave', leaveGroup, true);
    body.appendChild(acts);
    /* members: first 5, then "See all" */
    var mc = mk('div', 'zcard'); mc.appendChild(mk('div', 'gi-t', 'Members'));
    if (!members) { for (var k = 0; k < 4; k++) { var sk = mk('div'); sk.style.cssText = 'height:44px;margin:9px 0;border-radius:10px;background:rgba(127,127,127,.12)'; mc.appendChild(sk); } }
    else {
      sortMembers(members).slice(0, 5).forEach(function (m) { mc.appendChild(memberRow(m)); });
      if (canAdd()) { var am = mk('button', 'gi-more'); am.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-5px;margin-right:10px"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6"/></svg>Add member'; am.addEventListener('click', addMemberPage); mc.appendChild(am); }
      if (members.length > 5) { var more = mk('button', 'gi-more', 'See all (' + (members.length - 5) + ' more)'); more.addEventListener('click', openAllMembers); mc.appendChild(more); }
    }
    body.appendChild(mc);
    /* group permissions (admin / owner only) */
    if (members && iAmAdmin()) {
      var pc = mk('div', 'zcard');
      pc.appendChild(srow('<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3z"/><path d="M9 12l2 2 4-4"/></svg>', 'Group permissions', 'Choose what members can do', { chev: true, fn: openPerms }));
      body.appendChild(pc);
    }
    if (members && extra && Number(extra.pending) > 0 && iAmAdmin() && adminCan(myPhone, 'approve')) {
      var rq = mk('div', 'zcard');
      rq.appendChild(srow('<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6"/></svg>', 'Join requests', extra.pending + (Number(extra.pending) === 1 ? ' person is waiting' : ' people are waiting'), { chev: true, fn: openRequests }));
      body.appendChild(rq);
    }
    /* description: shortened to 13 words with a green "Read more" */
    var ced = !!members && canEdit();
    if (ds || ced) {
      var dc = mk('div', 'zcard'), PEN = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>';
      if (ds) {
        var words = ds.split(/\s+/).filter(Boolean), cut = words.length > 13, dr = mk('div'), dh = mk('div'), dht = mk('b', '', 'Description'), dtx = mk('div');
        dr.style.padding = '14px 18px'; dh.style.cssText = 'display:flex;align-items:center;margin-bottom:6px'; dht.style.flex = '1'; dh.appendChild(dht);
        if (ced) { var eb = mk('button', '', 'Edit'); eb.style.cssText = 'background:none;border:0;color:#25d366;font-weight:600;font-size:15px;padding:4px'; eb.addEventListener('click', editDesc); dh.appendChild(eb); }
        dtx.style.cssText = 'line-height:1.45;white-space:pre-wrap;word-break:break-word'; dtx.textContent = cut ? words.slice(0, 13).join(' ') + '... ' : ds;
        if (cut) {
          var rm = mk('button', '', 'Read more'); rm.style.cssText = 'display:inline;background:none;border:0;color:#21c063;font:inherit;font-weight:800;padding:0';
          rm.addEventListener('click', function () { zOpenPage('Description', function (b2) { var w2 = mk('div'); w2.style.cssText = 'padding:18px 20px;line-height:1.5;white-space:pre-wrap;word-break:break-word'; w2.textContent = ds; b2.appendChild(w2); }); }); dtx.appendChild(rm);
        }
        dr.appendChild(dh); dr.appendChild(dtx); dc.appendChild(dr);
      } else dc.appendChild(srow(PEN, 'Add description', 'Tell members what this group is for.', { chev: true, fn: editDesc }));
      body.appendChild(dc);
    }
    /* shared medias */
    var sc = mk('div', 'zcard'), ms = {}; try { ms = mediaStats(); } catch (e) {}
    var parts = []; if (ms.ph) parts.push(ms.ph + (ms.ph === 1 ? ' photo' : ' photos')); if (ms.vd) parts.push(ms.vd + (ms.vd === 1 ? ' video' : ' videos'));
    sc.appendChild(srow(SV.img, 'Shared medias', parts.length ? parts.join(', ') : 'No media shared yet', { chev: true, fn: function () { openMediaGrid(); } }));
    var im = []; try { im = mediaImgs().slice(-4).reverse(); } catch (e) {}
    if (im.length) { var th = mk('div', 'gi-th'); im.forEach(function (i) { var t = mk('div', 'gi-tt'), c = document.createElement('img'); c.src = i.src; t.appendChild(c); t.addEventListener('click', function () { openViewer(i.src, 'photo'); }); th.appendChild(t); }); sc.appendChild(th); }
    body.appendChild(sc);
    /* copy group link: app link / chats / group username */
    if (un) {
      var lc = mk('div', 'zcard'), glink = location.origin + '/chat/' + un;
      lc.appendChild(srow('<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/></svg>', 'Copy group link', '', { fn: function () {
        if (navigator.clipboard) navigator.clipboard.writeText(glink).then(function () { toast('Group link copied', true); }, function () { toast('Link: ' + glink); }); else toast('Link: ' + glink);
      } }));
      body.appendChild(lc);
    }
    /* chat lock + favourites */
    var oc = mk('div', 'zcard'), locked = isLocked(ph), fv = favs().indexOf(ph) > -1;
    oc.appendChild(srow(SV.lock, 'Chat lock', 'Lock and hide this chat on this device.', { sw: true, on: locked, fn: function () {
      var want = !isLocked(ph);
      lockAuth().then(function () { pcSet('clock', ph, want); unlockedChats[ph] = 1; try { renderChats(); } catch (e) {} toast(want ? 'Chat locked. It\u2019s now in Locked chats.' : 'Chat unlocked', true); paint(); }).catch(lockFail);
    } }));
    oc.appendChild(srow(fv ? SV.hearton : SV.heart, fv ? 'Remove from favourites' : 'Add to favourites', '', { fn: function () {
      var a = favs(), k = a.indexOf(ph); if (k > -1) a.splice(k, 1); else a.push(ph); lsSet('zaply_favs', a); try { renderChats(); } catch (e) {} toast(k > -1 ? 'Removed from favourites' : 'Added to favourites', true); paint();
    } }));
    body.appendChild(oc);
    /* red: clear chat + report group */
    var rc = mk('div', 'zcard redlist');
    rc.appendChild(srow(SV.trash, 'Clear chat', '', { fn: function () { if (window.clearOpenChat) window.clearOpenChat(); } }));
    rc.appendChild(srow(SV.warn, 'Report group', '', { fn: function () { $('rpText').value = ''; openPage('reportView'); } }));
    body.appendChild(rc);
    body.scrollTop = st;
  }
  body.scrollTop = 0; paint(); openPage('ginfoView');
  gcFetch(ph).then(function (c) { members = c.members; extra = c.extra; if (!$('ginfoView').classList.contains('hidden')) paint(); }).catch(function (e) { if (!members) toast((e && e.message) || 'Could not load the group'); });
}

/* ---------- New group ---------- */
function openGroupCreate(pre) { openNewGroup(typeof pre === 'string' ? pre : ''); }
function openNewGroup(pre) {
  var people = (allChats || []).filter(function (c) { return !c.group; }), picked = {};
  if (pre) picked[pre] = true;
  if (!people.length) return toast('Start a chat with someone first, then add them to a group.');
  var S = { members: [], name: '', pic: null, picUrl: '', user: '' };
  var CAM = '<svg viewBox="0 0 24 24" width="46" height="46" fill="currentColor"><path d="M12 12m-3.2 0a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/></svg>';
  var ARROW = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  function okMark() { var c = mk('div'); c.style.cssText = 'width:58px;height:58px;border-radius:50%;background:#21c063;margin:4px auto 12px;display:flex;align-items:center;justify-content:center'; c.innerHTML = '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'; return c; }
  function pageIntro(b, text) { var w = mk('div'); w.style.padding = '18px 20px'; b.appendChild(w); if (text) { var p = mk('div', 'sub', text); p.style.cssText = 'margin:0 2px 16px;line-height:1.5;font-size:15px'; w.appendChild(p); } return w; }

  /* step 1: pick members */
  zOpenPage('New Group', function (b) {
    var hd = b.parentNode.querySelector('.zpg-h span'); hd.innerHTML = ''; hd.appendChild(document.createTextNode('New Group'));
    var q = zin('Who would you like to add?', 'search', 40); q.style.cssText = 'margin:8px 16px;width:calc(100% - 32px);border-radius:999px'; b.appendChild(q);
    var list = mk('div'); b.appendChild(list);
    var gap = mk('div'); gap.style.height = '96px'; b.appendChild(gap);
    function count() { return Object.keys(picked).filter(function (k) { return picked[k]; }).length; }
    function paint() {
      list.innerHTML = ''; var t = q.value.toLowerCase().trim();
      people.forEach(function (c) {
        var lab = labelOf(c); if (t && (lab + ' ' + (c.name || '')).toLowerCase().indexOf(t) < 0 && c.phone.indexOf(t) < 0) return;
        var r = mk('button', 'zpick' + (picked[c.phone] ? ' on' : '')), av = mk('div', 'zav2'), tx = mk('div'), ck = mk('span', 'zck', picked[c.phone] ? '\u2713' : '');
        av.textContent = firstCh(lab); usePhoto(av, c.phone); tx.appendChild(mk('div', '', shortUser(lab))); var sub = mk('div', 'zl', c.phone); sub.style.cssText = 'font-size:13px;opacity:.6'; tx.appendChild(sub);
        r.appendChild(av); r.appendChild(tx); r.appendChild(ck); r.addEventListener('click', function () { picked[c.phone] = !picked[c.phone]; paint(); }); list.appendChild(r);
      });
    }
    q.addEventListener('input', paint); paint();
    var fab = mk('button', 'zfab'); fab.innerHTML = ARROW; fab.style.cssText = 'display:flex;align-items:center;justify-content:center;padding:0'; fab.setAttribute('aria-label', 'Next'); b.parentNode.appendChild(fab);
    fab.addEventListener('click', function () { if (!count()) return toast('Pick at least one person'); S.members = Object.keys(picked).filter(function (k) { return picked[k]; }); stepName(); });
  });

  /* step 2: group name + picture */
  function stepName() {
    zOpenPage('New Group', function (b) {
      var w = pageIntro(b);
      var wrap = mk('div'); wrap.style.cssText = 'display:flex;justify-content:center;margin:6px 0 20px'; w.appendChild(wrap);
      var av = mk('button'); av.setAttribute('aria-label', 'Add group picture');
      av.style.cssText = 'width:124px;height:124px;border-radius:50%;border:0;padding:0;display:flex;align-items:center;justify-content:center;background:var(--card) center/cover no-repeat;color:#21c063;box-shadow:0 4px 18px rgba(0,0,0,.2);cursor:pointer';
      av.innerHTML = CAM; wrap.appendChild(av);
      var fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.hidden = true; w.appendChild(fi);
      av.addEventListener('click', function () { fi.click(); });
      function paintAv() { if (S.picUrl) { av.innerHTML = ''; av.style.backgroundImage = 'url("' + S.picUrl + '")'; av.style.backgroundSize = 'cover'; av.style.backgroundPosition = 'center'; } }
      if (S.picUrl) paintAv();
      fi.addEventListener('change', function () {
        var f = fi.files && fi.files[0]; fi.value = ''; if (!f) return;
        wboard(function (d, close) {
          d.appendChild(mk('div', 'zspin')); var t = mk('div', '', 'Adding group profile picture'); t.style.fontWeight = '600'; d.appendChild(t);
          var wait = new Promise(function (r) { setTimeout(r, 4000); });
          Promise.all([squarePic(f, 512), wait]).then(function (a) {
            S.pic = a[0]; if (S.picUrl) { try { URL.revokeObjectURL(S.picUrl); } catch (e) {} } S.picUrl = URL.createObjectURL(S.pic); paintAv();
            d.innerHTML = ''; d.appendChild(okMark()); var tt = mk('div', '', 'Profile picture added'); tt.style.cssText = 'font-weight:600;color:#000'; d.appendChild(tt);
            setTimeout(close, 1800);
          }).catch(function () { close(); toast('Could not use that picture. Try another one.'); });
        });
      });
      var nm = zin('Group name', 'text'); nm.value = S.name; nm.style.width = '100%'; w.appendChild(nm);
      var hh = mk('div', 'zsec', S.members.length + (S.members.length === 1 ? ' member' : ' members')); hh.style.cssText = 'color:#3b9cf5;padding:18px 2px 6px'; w.appendChild(hh);
      S.members.forEach(function (p) { var c = people.filter(function (x) { return x.phone === p; })[0] || { phone: p }, lab = labelOf(c); var r = mk('div', 'zpick'), a = mk('div', 'zav2'), t = mk('div'); r.style.padding = '8px 2px'; a.textContent = firstCh(lab); usePhoto(a, p); t.appendChild(mk('div', '', shortUser(lab))); r.appendChild(a); r.appendChild(t); w.appendChild(r); });
      var msg = mk('div', 'zerr'); w.appendChild(msg);
      var nx = mk('button', 'gbtn', 'Next'); nx.style.marginTop = '14px'; w.appendChild(nx);
      nx.addEventListener('click', function () { var name = nm.value.trim(); if (!name) { msg.textContent = 'Give the group a name.'; return; } msg.textContent = ''; S.name = name; stepUser(); });
    });
  }

  /* step 3: group username */
  function stepUser() {
    zOpenPage('Add group username', function (b) {
      var w = pageIntro(b, 'A group username is a unique name for your group. People can search for @username to find your group, and it gives your group a short link that anyone can use to join. Use up to 25 letters and numbers only. No spaces or symbols.');
      var row = mk('div'); row.style.cssText = 'display:flex;align-items:center;gap:8px'; w.appendChild(row);
      var at = mk('span', '', '@'); at.style.cssText = 'font-size:20px;font-weight:600;opacity:.7'; row.appendChild(at);
      var un = zin('groupusername', 'text'); un.style.flex = '1'; un.value = S.user; un.maxLength = 25; un.setAttribute('autocapitalize', 'none'); un.setAttribute('autocomplete', 'off'); un.setAttribute('autocorrect', 'off'); un.spellcheck = false; row.appendChild(un);
      var cnt = mk('div', 'sub', S.user.length + '/25'); cnt.style.cssText = 'text-align:right;margin:6px 2px 0;font-size:13px'; w.appendChild(cnt);
      un.addEventListener('input', function () { var v = un.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 25); if (v !== un.value) un.value = v; cnt.textContent = v.length + '/25'; });
      var msg = mk('div', 'zerr'); w.appendChild(msg);
      var nx = mk('button', 'gbtn', 'Next'); nx.style.marginTop = '14px'; w.appendChild(nx);
      setTimeout(function () { un.focus(); }, 120);
      nx.addEventListener('click', function () { var v = un.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 25); if (!v) { msg.textContent = 'Enter a username for the group.'; return; } msg.textContent = ''; S.user = v; stepDesc(); });
    });
  }

  /* step 4: description, then create */
  function stepDesc() {
    zOpenPage('Group description', function (b) {
      var w = pageIntro(b, 'Tell people what this group is about. You can also add or change it later.');
      var ds = mk('textarea', 'zin'); ds.placeholder = 'Group description'; ds.rows = 5; ds.maxLength = 500; ds.style.cssText += ';width:100%;resize:none'; w.appendChild(ds);
      var msg = mk('div', 'zerr'); w.appendChild(msg);
      var line = mk('div'); line.style.cssText = 'display:flex;gap:12px;margin-top:16px'; w.appendChild(line);
      var later = mk('button', '', 'Add later'); later.style.cssText = 'flex:1;padding:14px;border-radius:14px;border:1px solid var(--border);background:transparent;color:inherit;font:inherit;font-size:16px;font-weight:600;cursor:pointer';
      var cr = mk('button', 'gbtn', 'Create Group'); cr.style.flex = '1.4'; line.appendChild(later); line.appendChild(cr);
      later.addEventListener('click', function () { create(''); });
      cr.addEventListener('click', function () { create(ds.value.trim()); });
    });
  }

  function gUpload(blob) {
    return chatCall('avatar_sign', {}).then(function (sg) {
      var fd = new FormData(); fd.append('file', blob); fd.append('api_key', sg.api_key); fd.append('timestamp', sg.timestamp); fd.append('signature', sg.signature); fd.append('public_id', sg.public_id);
      return fetch('https://api.cloudinary.com/v1_1/' + sg.cloud_name + '/image/upload', { method: 'POST', body: fd }).then(function (r) { return r.json(); });
    }).then(function (j) { if (!j.secure_url) throw new Error('Upload failed. Try again.'); return j.secure_url; });
  }

  function create(desc) {
    needNet(function run() {
      wboard(function (d, close) {
        d.appendChild(mk('div', 'zspin')); var t = mk('div', '', 'Creating Group....'); t.style.fontWeight = '600'; d.appendChild(t);
        var wait = new Promise(function (r) { setTimeout(r, 3000); });
        var up = S.pic ? gUpload(S.pic) : Promise.resolve('');
        var job = up.then(function (url) {
          var p = { name: S.name, members: S.members, username: S.user, description: desc }; if (url) p.photo_url = url;
          return chatCall('group_create', p).then(function (r) { return { r: r, url: url }; });
        });
        Promise.all([job, wait]).then(function (a) {
          var x = a[0], g = x.r.group || {}; if (!g.phone) throw new Error('Could not create the group.');
          gMetaSet(g.phone, { photo: x.url || '', username: S.user, desc: desc, name: g.name || S.name, owner: myPhone });
          d.innerHTML = ''; d.appendChild(okMark()); var tt = mk('div', '', 'Group Created'); tt.style.cssText = 'font-weight:700;font-size:18px;color:#000'; d.appendChild(tt);
          setTimeout(function () {
            close();
            while (overlays && overlays.length) closeOv();
            if (!(allChats || []).some(function (c) { return c.phone === g.phone; })) allChats.unshift({ phone: g.phone, name: g.name || S.name, last: 'Group created', mine: true, st: 0, group: true, photo_url: x.url || '', at: new Date().toISOString() });
            try { renderChats(); } catch (e) {}
            setTimeout(function () { try { loadChats(); } catch (e) {} }, 500);
          }, 1600);
        }).catch(function (e) {
          close(); if (isOffErr(e) || !navigator.onLine) noNet(function () { create(desc); }); else if (!(e && e.premium)) toast((e && e.message) || 'Could not create the group.');
        });
      });
    });
  }
}

/* ---------- Screen markup ----------
   The HTML of this feature's screens. index.html calls zGroupHtml(n) at the exact place each screen sits in the page,
   and the markup is written there while the page is being parsed, so the page is built exactly as before. */
var ZGROUP_HTML = [
/* groupView */ String.raw`<div id="groupView" class="th hidden"><div class="th-head"><button class="pgback" aria-label="Back"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg></button><b>New group</b></div><div class="pg"><input id="grName" type="text" maxlength="80" placeholder="Group name"><p class="sub" style="margin:4px 0 10px">Add members (people you already chat with)</p><div id="grList"></div><div class="msg" id="grMsg"></div><button class="primary" id="grCreate">Create group</button></div></div>`,
/* ginfoView */ String.raw`<div id="ginfoView" class="th hidden"><div class="th-head"><button class="pgback" aria-label="Back"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg></button><div class="itl" style="font-size:20px;font-weight:600">Group info</div></div><div class="sset" id="giBody"></div></div>`,
/* createView */ String.raw`<div id="createView" class="th hidden"><div class="th-head"><button id="crBack" aria-label="Back"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg></button><b>Create</b></div><div style="padding:12px"><div class="row" data-a="new"><div class="av" style="background:#21c063">💬</div><div class="mid"><b>New chat</b><span>Message someone by phone number</span></div></div><div class="row" data-a="group"><div class="av" style="background:#3b82f6">👥</div><div class="mid"><b>Create group</b><span>Chat with many people</span></div></div><div class="row" data-a="channel"><div class="av" style="background:#8b5cf6">📢</div><div class="mid"><b>Create channel</b><span>Broadcast to followers</span></div></div><div class="row" data-a="community"><div class="av" style="background:#f59e0b">🏘</div><div class="mid"><b>Create community</b><span>Bring groups together</span></div></div></div></div>`
];
function zGroupHtml(n) { document.write(ZGROUP_HTML[n]); }
