/* chatinfo.js - Chat info page: the contact info page actions, disappearing-messages row, business and social cards and the profile rows.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zChatinfoBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== chatinfo styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zChatinfoCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZCHATINFO_CSS = [
String.raw`.dpill{align-self:center;padding:8px 22px;border-radius:999px;border:1.5px solid rgba(37,211,102,.6);background:rgba(7,20,13,.88);color:#fff;font-size:16px;box-shadow:0 0 14px rgba(37,211,102,.35);margin:2px 0 6px}`,
String.raw`.itl{position:absolute;left:0;right:0;text-align:center;font-size:22px;font-weight:700;pointer-events:none}`,
String.raw`#inAv{width:172px!important;height:172px!important;border-radius:50%;border:4px solid #25d366;padding:7px;box-sizing:border-box;box-shadow:0 0 22px rgba(37,211,102,.65),inset 0 0 14px rgba(37,211,102,.3);margin:0 auto;position:relative;font-size:64px}
#inAv img{border-radius:50%}
#inAv.onl::after{content:'';position:absolute;right:8px;bottom:12px;width:30px;height:30px;border-radius:50%;background:#25d366;border:4px solid #03140a}
#inName{font-size:36px;font-weight:700;margin-top:16px}
#inPhone{font-size:22px;color:var(--muted)}`,
String.raw`.dpill{border:1px solid var(--border);box-shadow:none;background:rgba(255,255,255,.06)}`,
String.raw`.itl{position:static!important;flex:1;text-align:left!important;font-size:26px!important;font-weight:700;padding-left:10px}
#inAv{width:236px!important;height:236px!important;border:4px solid rgba(150,205,190,.9)!important;box-shadow:none!important;padding:5px!important;font-size:80px!important}
#inAv.onl::after{width:28px!important;height:28px!important;right:18px!important;bottom:20px!important;border-color:#031008!important}
#inName{font-size:40px!important}#inPhone{font-size:26px!important;color:#d4dbe0!important}
.acts4{display:flex;gap:10px;margin:20px 0 14px}
.abtn{flex:1;min-width:0;height:108px;border-radius:30px;border:1px solid rgba(255,255,255,.10);background:linear-gradient(#11181c,#080c0e);color:#fff;font-size:20px;font-weight:600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:0}
.abtn svg{color:#4be39b}`,
String.raw`.socrow{display:flex;justify-content:space-around;padding:6px 0 14px}.soc{display:flex;flex-direction:column;align-items:center;gap:8px;color:#fff;text-decoration:none;font-size:17px}
.soc .sic{width:68px;height:68px;border-radius:50%;background:#10171b;border:1px solid rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center;font-size:34px}`,
String.raw`#inAv{width:min(40vw,150px)!important;height:min(40vw,150px)!important;font-size:56px!important;margin-top:18px!important}`,
String.raw`#inName{font-size:30px!important}#inPhone{font-size:18px!important}`,
String.raw`.socrow{gap:6px}.soc{font-size:13px!important;min-width:0}
.sic{width:50px;height:50px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800;color:#fff;background:#1b2420}
.sic.ico-wa{background:#25d366}.sic.ico-fb{background:#1877f2;font-size:30px}.sic.ico-ig{background:linear-gradient(45deg,#f9a03f,#e1306c,#7b3fe4)}.sic.ico-tt{background:#000;border:1px solid #2a2f2c}
.soc.off{opacity:.45}`,
String.raw`#inCover{height:150px;margin:-8px -16px 0;background:#10171b center/cover no-repeat;border-radius:0 0 26px 26px}
#inCover.hidden{display:none}
.zsoc2{display:flex;flex-direction:column}
.zsoc2 a{display:flex;align-items:center;gap:14px;padding:12px 0;text-decoration:none;color:inherit;border-bottom:1px solid rgba(255,255,255,.09)}
.zsoc2 a:last-child{border-bottom:none}
.zsoc2 .bi{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex:none;color:#fff;font-weight:700}
.zsoc2 .bi svg{width:26px;height:26px}
.zsoc2 .bi.big svg{width:32px;height:32px}
.zsoc2 .bt b{display:block;font-size:18px}.zsoc2 .bt small{display:block;color:var(--muted);font-size:14px;word-break:break-all}`,
String.raw`html.islight .abtn{background:#fff!important;color:#111b21;border:1px solid #e1e5e8}
html.islight .soc,html.islight .sic{color:#111b21}`,
String.raw`html.islight #inCover{background-color:#e9edef}`,
String.raw`#inAv{width:104px!important;height:104px!important;font-size:42px!important;margin-top:6px!important;padding:4px!important}
#inAv.onl::after{width:20px!important;height:20px!important;right:6px!important;bottom:8px!important}
#inName{font-size:24px!important;margin-top:10px!important}
#inPhone{font-size:15px!important}`,
String.raw`.acts4{margin:16px 0 12px!important}
.abtn{height:84px!important;border-radius:24px!important;font-size:15px!important;gap:8px!important}
.abtn svg{width:24px!important;height:24px!important}`,
String.raw`.acts4{gap:8px!important}
.abtn{height:66px!important;border-radius:20px!important;font-size:13px!important;font-weight:600!important;gap:6px!important}
.abtn svg{color:inherit!important;width:22px!important;height:22px!important}
.abtn svg{fill:none!important}`
];
function zChatinfoCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-chatinfo', n); s.textContent = ZCHATINFO_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== chatinfo code (was in the main script of index.html) ===== */

/* The code of this part used to sit inside the big message-features function of the main script. It is moved here unchanged; the values it needs from
   that function are passed in as arguments, and the ones the rest of that function needs are handed back. index.html calls it at the exact place the code was. */
function zChatinfoInner(esc, brandTile, clearOpenChat) {
  'use strict';
  function contactText() { return (savedName(openUser.phone) || openUser.name || '') + ' ' + openUser.phone; }
  $('infoView').addEventListener('click', function (e) {
    if (!openUser) return;
    var t = e.target, id = t.closest('#sFwdBtn') ? 'sFwdBtn' : t.closest('#sShareBtn') ? 'sShareBtn' : (t.closest('.srow') || {}).id;
    if (id === 'sFwdBtn') { e.stopImmediatePropagation(); openForward('\uD83D\uDC64 ' + contactText().trim()); }
    else if (id === 'sShareBtn') { e.stopImmediatePropagation(); openShareSheet('Share', 'Chat with ' + (openUser.name || openUser.phone) + ' on Zanply', location.origin + '/'); }
    else if (id === 'sShare') {
      e.stopImmediatePropagation(); var nm = (savedName(openUser.phone) || openUser.name || openUser.phone), tel = openUser.phone;
      var vcf = 'BEGIN:VCARD\nVERSION:3.0\nFN:' + nm + '\nTEL;TYPE=CELL:' + tel + '\nEND:VCARD';
      try { var f = new File([vcf], nm.replace(/[^\w ]/g, '') + '.vcf', { type: 'text/vcard' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: nm }).catch(function () {}); return; } } catch (x) {}
      openShareSheet('Share contact', nm + ' ' + tel, '');
    }
    else if (id === 'sClear') { e.stopImmediatePropagation(); clearOpenChat(); }
    else if (id === 'sNotif') {
      e.stopImmediatePropagation(); var ph = openUser.phone;
      if (isMuted(ph)) { setMute(ph, 0); toast('Notifications on', true); } else { setMute(ph, Date.now() + 36500 * 864e5); toast('Notifications off for this chat', true); }
      refreshInfoRows(); renderChats();
    }
    else if (id === 'sMedia') {
      e.stopImmediatePropagation(); var ph2 = openUser.phone; if (acpOn(ph2)) return toast('Turn off Advanced chat privacy to change this.');
      var cur = lsGet('zaply_mv_' + ph2, 'default');
      var p = mk('div', 'zpop'), d = mk('div'); d.appendChild(mk('div', '', 'Show newly downloaded media from this chat in your device\u2019s gallery?')).style.cssText = 'font-weight:600;font-size:18px;margin-bottom:8px';
      [['default', 'Default (Yes)'], ['yes', 'Yes'], ['no', 'No']].forEach(function (o) { var l = mk('label', 'v3radio'), r = document.createElement('input'); r.type = 'radio'; r.name = 'mvopt'; r.value = o[0]; r.checked = cur === o[0]; l.appendChild(r); l.appendChild(mk('span', '', o[1])); d.appendChild(l); });
      var bt = mk('div', 'v3btns'), c = mk('button', '', 'Cancel'), ok = mk('button', 'primary', 'OK'); ok.style.width = 'auto'; bt.appendChild(c); bt.appendChild(ok); d.appendChild(bt); p.appendChild(d); document.body.appendChild(p);
      c.addEventListener('click', function () { p.remove(); });
      ok.addEventListener('click', function () { var v = (d.querySelector('input:checked') || {}).value || 'default'; lsSet('zaply_mv_' + ph2, v); pcSet('mvoff', ph2, v === 'no'); p.remove(); refreshInfoRows(); $('sMediaS').textContent = v === 'no' ? 'No' : v === 'yes' ? 'Yes' : 'Default (Yes)'; toast('Saved', true); });
      $('sMediaS').textContent = cur === 'no' ? 'No' : cur === 'yes' ? 'Yes' : 'Default (Yes)';
    }
  }, true);
  var _rir = refreshInfoRows;
  refreshInfoRows = function () {
    _rir(); try {
      var l = $('sLinks').style.display; $('inLinksCard').style.display = l === 'none' ? 'none' : '';
      var ph = openUser && openUser.phone, mv = lsGet('zaply_mv_' + ph, 'default'); $('sMediaS').textContent = mv === 'no' ? 'No' : mv === 'yes' ? 'Yes' : 'Default (Yes)';
      var k = lsGet('zaply_dis_' + ph, 'off') ; $('sDisapS').textContent = DIS_LBL[k] || 'Off';
    } catch (e) {}
  };
  /* Disappearing messages: choose hours / days */
  var DIS_MS = { '1h': 36e5, '6h': 216e5, '12h': 432e5, '24h': 864e5, '7d': 6048e5 }, DIS_LBL = { off: 'Off', '1h': '1 hour', '6h': '6 hours', '12h': '12 hours', '24h': '24 hours', '7d': '7 days' };
  (function () {
    var pg = document.querySelector('#disapView .pg'); if (!pg) return;
    Array.prototype.slice.call(pg.querySelectorAll('label.opt')).forEach(function (l) { l.remove(); });
    Object.keys(DIS_LBL).forEach(function (k) {
      var l = mk('label', 'opt'); l.appendChild(document.createTextNode(DIS_LBL[k])); var r = document.createElement('input'); r.type = 'radio'; r.name = 'dis'; r.value = k;
      r.addEventListener('change', function () { if (!openUser) return; try { localStorage.setItem('zaply_dis_' + openUser.phone, k); } catch (e) {} toast(k === 'off' ? 'Disappearing messages off' : 'Messages will disappear after ' + DIS_LBL[k], true); refreshInfoRows(); });
      l.appendChild(r); pg.appendChild(l);
    });
  })();
  var _ex = expiryMs;
  expiryMs = function (ph) { var own = ''; try { own = localStorage.getItem('zaply_dis_' + (ph || openWith)) || ''; } catch (e) {} if (DIS_MS[own]) return DIS_MS[own]; return _ex.apply(this, arguments); };

  /* cover photo only for business accounts; social links: vertical, official icons, only when added */
  var _rib = renderInfoBiz;
  renderInfoBiz = function (phone, p) {
    _rib.apply(this, arguments);
    var cv = $('inCover'), url = p && p.acct === 'business' && ((p.biz && (p.biz.cover || p.biz.cover_url)) || p.cover || p.cover_url || '');
    if (url) { cv.style.backgroundImage = 'url("' + String(url).replace(/"/g, '%22') + '")'; cv.classList.remove('hidden'); } else { cv.style.backgroundImage = ''; cv.classList.add('hidden'); }
  };
  var HOSTS = [['wa', 'WhatsApp', /wa\.me|whatsapp\.com/i], ['fb', 'Facebook', /facebook\.com|fb\.com|fb\.me/i], ['ig', 'Instagram', /instagram\.com/i], ['tt', 'TikTok', /tiktok\.com/i], ['tg', 'Telegram', /t\.me|telegram\./i], ['x', 'X', /twitter\.com|x\.com/i], ['yt', 'YouTube', /youtube\.com|youtu\.be/i], ['li', 'LinkedIn', /linkedin\.com/i], ['sc', 'Snapchat', /snapchat\.com/i], ['sp', 'Spotify', /spotify\.com/i], ['dc', 'Discord', /discord\.(com|gg)/i]];
  var KEYMAP = { whatsapp: 'wa', facebook: 'fb', instagram: 'ig', tiktok: 'tt', telegram: 'tg', x: 'x', twitter: 'x', youtube: 'yt', linkedin: 'li', snapchat: 'sc', wechat: 'wc', discord: 'dc', spotify: 'sp' }, KNAME = { wa: 'WhatsApp', fb: 'Facebook', ig: 'Instagram', tt: 'TikTok', tg: 'Telegram', x: 'X', yt: 'YouTube', li: 'LinkedIn', sc: 'Snapchat', wc: 'WeChat', dc: 'Discord', sp: 'Spotify' };
  /* personal accounts keep social links in p.social, business accounts in p.biz.social; an empty p.biz.social ({}) must not hide p.social */
  function socOf(p) { var a = (p && p.social) || {}, b = (p && p.biz && p.biz.social) || {}, biz = !!(p && p.acct === 'business'), o = {}; [biz ? a : b, biz ? b : a].forEach(function (x) { if (x && typeof x === 'object') for (var k in x) if (x[k]) o[k] = x[k]; }); return o; }
  infoSocialCard = function (soc, p) {
    var B = socOf(p), found = {}, order = [];
    Object.keys(B).forEach(function (k) { var c = KEYMAP[k.toLowerCase()], v = String(B[k] || '').trim(); if (c && v && !found[c]) { found[c] = v; order.push(c); } });
    String((p && p.links) || '').split(/[\s,]+/).forEach(function (u) { if (!/^(https?:\/\/)?[\w.-]+\.\w{2,}/i.test(u)) return; HOSTS.forEach(function (h) { if (h[2].test(u) && !found[h[0]]) { found[h[0]] = u; order.push(h[0]); } }); });
    soc.style.display = order.length ? '' : 'none'; if (!order.length) return;
    var list = mk('div', 'zsoc2');
    order.forEach(function (c) {
      var u = found[c], href = /^https?:\/\//i.test(u) ? u : (/\./.test(u) ? 'https://' + u.replace(/^\/+/, '') : '#');
      if ((c === 'wc' || c === 'dc') && !/^https?:\/\//i.test(u)) href = '#';
      var a = mk('a'); a.href = href; a.target = '_blank'; a.rel = 'noopener'; if (href === '#') { a.removeAttribute('target'); a.addEventListener('click', function (e) { e.preventDefault(); try { copyText(u, 'Copied'); } catch (x) {} }); }
      a.innerHTML = brandTile(c) + '<span class="bt"><b>' + esc(KNAME[c]) + '</b><small>' + esc(u.replace(/^https?:\/\/(www\.)?/i, '')) + '</small></span>';
      list.appendChild(a);
    });
    soc.appendChild(list);
  };

  /* someone else's Profile page: show every social link they added (all 12 networks), for personal and business accounts */
  var _rpr = renderProfileRows;
  renderProfileRows = function (phone, p) {
    _rpr.apply(this, arguments);
    var card = $('pvCard'); if (!card || !p) return;
    var old = card.querySelector('.pvsoc'); if (old) old.remove();
    var S = socOf(p), found = {}, order = [];
    Object.keys(S).forEach(function (k) { var c = KEYMAP[String(k).toLowerCase()], v = String(S[k] || '').trim(); if (c && v && !found[c]) { found[c] = v; order.push(c); } });
    if (!order.length) return;
    var box = document.createElement('div'); box.className = 'pvsoc';
    box.innerHTML = '<div class="pvsoc-h">Social media</div>';
    var list = document.createElement('div'); list.className = 'zsoc2';
    order.forEach(function (c) {
      var u = found[c], href = /^https?:\/\//i.test(u) ? u : (/\./.test(u) ? 'https://' + u.replace(/^\/+/, '') : '#');
      if ((c === 'wc' || c === 'dc') && !/^https?:\/\//i.test(u)) href = '#';
      var a = document.createElement('a'); a.href = href; a.target = '_blank'; a.rel = 'noopener';
      if (href === '#') { a.removeAttribute('target'); a.addEventListener('click', function (e) { e.preventDefault(); try { copyText(u, 'Copied'); } catch (x) {} }); }
      a.innerHTML = brandTile(c) + '<span class="bt"><b>' + esc(KNAME[c]) + '</b><small>' + esc(u.replace(/^https?:\/\/(www\.)?/i, '')) + '</small></span>';
      list.appendChild(a);
    });
    box.appendChild(list); var anc = card.querySelector('.pv-after'); if (anc) card.insertBefore(box, anc); else card.appendChild(box);
  };
}
