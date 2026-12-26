/* contacts.js - Contacts: the contact info page, saved contacts and contact sync to the server, Save contact, New contact, Add to phone contacts, starred messages, shared links and media of a contact, and report.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zContactsBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== contacts styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zContactsCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZCONTACTS_CSS = [
String.raw`#infoView{background:radial-gradient(ellipse at 15% 8%,rgba(20,160,80,.45),transparent 45%),radial-gradient(ellipse at 100% 30%,rgba(37,211,102,.22),transparent 45%),#020604}
#infoView .th-head{background:transparent!important;border:none!important;box-shadow:none!important;justify-content:space-between;position:relative;padding-top:calc(14px + env(safe-area-inset-top,0px))}
#infoView .th-head button{width:50px;height:50px;border-radius:50%!important;border:1.5px solid rgba(61,255,140,.7)!important;background:rgba(6,24,15,.8)!important;color:#fff!important;padding:0!important;display:flex;align-items:center;justify-content:center;box-shadow:0 0 14px rgba(37,211,102,.45)}`,
String.raw`#infoView .si-top{text-align:center;margin-top:6px}`,
String.raw`#infoView .acts{flex-direction:row!important;justify-content:space-around;align-items:flex-start;margin:20px 0 18px}
#infoView .cbtn{width:86px;height:86px;border-radius:50%;border:3px solid #25d366;background:radial-gradient(circle at 50% 30%,#0f4a2c,#04140b);color:#fff;box-shadow:0 0 18px rgba(37,211,102,.55);display:flex;align-items:center;justify-content:center;padding:0}
#infoView .act{font-size:20px;font-weight:600;gap:10px}`,
String.raw`#infoView{background:#000}
#infoView::before{content:'';position:absolute;left:0;right:0;top:0;height:400px;background:radial-gradient(circle at 24% 16%,#e3e8f2 0 18px,#9ea9c2 22px,transparent 44px),linear-gradient(180deg,#0b1a3a 0%,#0a2036 45%,#04101c 78%,#000 100%);pointer-events:none}
#infoView>*{position:relative;z-index:1}
#infoView .th-head{background:transparent!important;border:none!important;box-shadow:none!important}
#infoView .th-head button{width:auto;height:auto;border:none!important;background:transparent!important;box-shadow:none!important;border-radius:0!important;padding:8px 10px!important}`,
String.raw`#infoView::before{background:radial-gradient(circle at 17% 30%,#eef2f8 0 13px,rgba(190,205,230,.35) 16px,transparent 34px),linear-gradient(180deg,#0b1a3a 0%,#0a2036 45%,#04101c 78%,#000 100%)!important}`,
String.raw`#infoView .cbtn{width:72px!important;height:72px!important}`,
String.raw`#infoView{background:#030604!important}`,
String.raw`#infoView .itl,#infoView #inName{color:#fff!important}
#infoView .zsoc2 .bt b,#infoView .prow b{color:#fff!important}
#infoView .prow small{color:#9fb0ba!important}
#infoView .zsoc2 .bt small{color:#4d9bff!important}
#infoView .zsoc2 a:first-child{padding-top:10px}`,
String.raw`#infoView #inSoc .zsoc2 a{gap:16px;padding:12px 0}
#infoView #inSoc .zsoc2 .bi{width:44px;height:44px;border-radius:50%}
#infoView #inSoc .zsoc2 .bt b{color:#fff!important;font-size:19px;font-weight:600}
#infoView #inSoc .zsoc2 .bt small{color:#4d9bff!important;font-size:15px}
html.islight #infoView #inSoc .zsoc2 .bt b{color:#111b21!important}
html.islight #infoView #inSoc .zsoc2 .bt small{color:#0b5fff!important}`,
String.raw`html.islight #infoView{background:#f0f2f5!important}
html.islight #infoView .th-head{background:transparent!important}
html.islight #infoView .th-head button{color:#111b21!important}
html.islight #infoView .itl,html.islight #infoView #inName{color:#111b21!important}
html.islight #infoView #inPhone{color:#54656f!important}
html.islight #infoView .zcard{background:#fff!important;border:1px solid #e1e5e8!important}
html.islight #infoView .zcard .rt,html.islight #infoView .zcard .chev{color:#111b21}
html.islight #infoView .zcard:not(.redlist) .srow i{color:#54656f}
html.islight #infoView .zcard .srow i.g{color:#1fa855}
html.islight #infoView .zsoc2 .bt b,html.islight #infoView .prow b,html.islight #infoView .zcard.bizc .prow b{color:#111b21!important}
html.islight #infoView .prow small{color:#667781!important}
html.islight #infoView .zsoc2 .bt small{color:#0b5fff!important}
html.islight #infoView .zsoc2 a{border-bottom-color:#e1e5e8}
html.islight #infoView .prow{border-bottom-color:#e1e5e8}`,
String.raw`#infoView::before{height:270px!important}`,
String.raw`#infoView .itl{font-size:20px!important}`,
String.raw`html.islight #infoView::before{background:linear-gradient(180deg,#d9f3e5 0%,#e8f6ee 55%,#f0f2f5 100%)!important}
html.islight #infoView #inAv{border-color:#25d366!important}`
];
function zContactsCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-contacts', n); s.textContent = ZCONTACTS_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== contacts code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 7 (was lines 2848-2958 of the main script) ---------- */
    var BIZ_IC, BIZ_DAYS;
    function closeInfo() { $('infoView').classList.add('hidden'); }
    /* business accounts: social links and the "Business Account" notice live on this page (next to Call / Video / Profile / Save), not in the profile */
    /* Social Media card: always shown, like the design (icons are dimmed when the contact has not added that link) */
    function infoSocialCard(soc, p) {
      var B = (p && p.biz && p.biz.social) || (p && p.social) || {}, hd = mk('div', 'srow');
      var anySoc = ['whatsapp', 'facebook', 'instagram', 'tiktok'].some(function (k) { return B[k]; }); soc.style.display = anySoc ? '' : 'none'; if (!anySoc) return;
      hd.innerHTML = '<i class="g"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg></i><span class="rt"><b>Social Media</b></span>';
      soc.appendChild(hd); var sr = mk('div', 'socrow');
      [['whatsapp', 'WhatsApp', 'ico-wa', '\u260E'], ['facebook', 'Facebook', 'ico-fb', 'f'], ['instagram', 'Instagram', 'ico-ig', '\u25CE'], ['tiktok', 'TikTok', 'ico-tt', '\u266A']].filter(function (o) { return B[o[0]]; }).forEach(function (o) {
        var u = B[o[0]] ? String(B[o[0]]) : '', a = mk('a', 'soc' + (u ? '' : ' off'));
        if (u) { if (!/^https?:\/\//i.test(u)) u = 'https://' + u.replace(/^\/+/, ''); a.href = u; a.target = '_blank'; a.rel = 'noopener'; }
        else a.addEventListener('click', function (e) { e.preventDefault(); toast(o[1] + ' not added'); });
        a.appendChild(mk('span', 'sic ' + o[2], o[3])); a.appendChild(mk('span', '', o[1])); sr.appendChild(a);
      });
      soc.appendChild(sr);
    }
    function bizHref(u) { u = String(u || '').trim(); return /^(https?:|mailto:|tel:)/i.test(u) ? u : 'https://' + u.replace(/^\/+/, ''); }
    function bizRow(icon, text, label, href, opt) {
      opt = opt || {};
      var r = href ? mk('a', 'zbrow g') : mk('div', 'zbrow'); if (opt.cls) r.className += ' ' + opt.cls; if (href) { r.href = href; if (!/^(mailto|tel):/i.test(href)) { r.target = '_blank'; r.rel = 'noopener noreferrer'; } }
      r.innerHTML = '<span class="bi' + (opt.mu ? ' mu' : '') + '">' + BIZ_IC[icon] + '</span><span class="bt"><b></b>' + (label ? '<small></small>' : '') + '</span>';
      r.querySelector('b').textContent = text; if (label) r.querySelector('small').textContent = label; return r;
    }
    function bizHours(B) {
      var days = Array.isArray(B.days) ? B.days.filter(Boolean) : [], f = B.from || '', t = B.to || '';
      if (!days.length && !f && !t && !B.hours && !B.open24) return null;
      var all = !!B.open24 || (f === '00:00' && (t === '23:59' || t === '00:00' || t === '24:00')), now = new Date(), open = null;
      var today = BIZ_DAYS[now.getDay()], dayOk = !days.length || days.indexOf(today) > -1;
      if (all) open = dayOk;
      else if (f && t) {
        var m = now.getHours() * 60 + now.getMinutes(), a = f.split(':'), b = t.split(':'), A = (+a[0]) * 60 + (+a[1] || 0), Z = (+b[0]) * 60 + (+b[1] || 0);
        open = dayOk && (A <= Z ? (m >= A && m < Z) : (m >= A || m < Z));
      } else if (days.length) open = dayOk;
      var right = all ? 'Open 24 hours' : (f && t ? f + ' \u2013 ' + t : (B.hours || ''));
      return { open: open, right: right, days: days, all: all };
    }
    function bizHoursRow(H) {
      var r = mk('div', 'zbrow hrs'), st = H.open === null ? '' : (H.open ? 'Open now' : 'Closed now');
      r.innerHTML = '<span class="bi mu">' + BIZ_IC.clock + '</span><span class="hs"><span class="st' + (H.open === false ? ' c' : '') + '"></span><span class="rt2"></span><span class="hchev"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></span></span>';
      r.querySelector('.st').textContent = st || 'Opening hours'; r.querySelector('.rt2').textContent = H.right;
      var x = mk('div', 'zhrsx'), order = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], todayN = BIZ_DAYS[new Date().getDay()];
      order.forEach(function (d) { var on = !H.days.length || H.days.indexOf(d) > -1, l = mk('div', ''); l.innerHTML = '<span class="td"></span>'; l.querySelector('.td').textContent = d + (d === todayN ? ' (today)' : ''); l.appendChild(document.createTextNode(': ' + (on ? (H.right || 'Open') : 'Closed'))); x.appendChild(l); });
      r.addEventListener('click', function () { r.classList.toggle('open'); x.classList.toggle('on'); });
      return [r, x];
    }
    function renderInfoBiz(phone, p) {
      var box = $('inBiz'), soc = $('inSoc'); if (!box) return; box.innerHTML = ''; box.style.display = 'none'; soc.innerHTML = '';
      var bio = $('inBio'), det = $('inBizD');
      if (!bio) { bio = mk('div', 'zcard'); bio.id = 'inBio'; var anchor = document.querySelector('#infoView .acts4'); var after = $('sProfileBtn') || anchor; after.parentNode.insertBefore(bio, after.nextSibling); }
      if (!det) { det = mk('div', 'zcard'); det.id = 'inBizD'; } if (det.parentNode !== soc.parentNode || det.nextSibling !== soc) soc.parentNode.insertBefore(det, soc); /* details card (phone, hours...) first, then the social media card */
      bio.innerHTML = ''; det.innerHTML = ''; bio.style.display = 'none'; det.style.display = 'none';
      infoSocialCard(soc, p);
      var ipEl = $('inPhone'); if (ipEl) ipEl.style.display = (p && p.acct === 'business') ? 'none' : ''; /* business: the number is in the details card, the header shows only the name */
      var per = $('inPers'); if (!per) { per = mk('div', 'zcard'); per.id = 'inPers'; soc.parentNode.insertBefore(per, soc.nextSibling); }
      per.innerHTML = ''; per.style.display = 'none';
      var lkc = $('inLinksCard'); if (lkc && lkc.previousSibling !== per) per.parentNode.insertBefore(lkc, per.nextSibling); /* chat shared links sit after the profile details */
      if (!p || p.acct !== 'business') {
        if (!p) return;
        /* personal account: about, links, social media (card above), pet, birthday. Plain rows, nothing opens another page; only links are tappable (blue) */
        var r1 = [], r2 = [], ab = String(p.bio || '').trim(), pls = String(p.links || '').split(/[\s,]+/).filter(function (u) { return /^(https?:\/\/)?[\w.-]+\.\w{2,}/i.test(u); });
        if (ab) r1.push(bizRow('info', ab, 'About', '', { mu: true }));
        pls.forEach(function (u) { r1.push(bizRow('link', u, '', bizHref(u), { cls: 'one', mu: true })); });
        if (p.pet) r2.push(bizRow('paw', petIcon(p.pet) + ' ' + p.pet, 'Pet', '', { mu: true }));
        if (p.birthday) r2.push(bizRow('cake', fmtBday(p.birthday), 'Birthday', '', { mu: true }));
        if (r1.length) { bio.style.display = ''; r1.forEach(function (e) { bio.appendChild(e); }); bio.querySelector('.zbrow').style.borderTop = '0'; }
        if (r2.length) { per.style.display = ''; r2.forEach(function (e) { per.appendChild(e); }); per.querySelector('.zbrow').style.borderTop = '0'; }
        return;
      }
      var B = p.biz || {}, cat = B.cat === 'Other' && B.catOther ? B.catOther : (B.cat || ''), links = (B.links || []).filter(Boolean), els = [];
      /* same order as WhatsApp Business: phone, hours, what it does, address, email, website, other links. No small grey labels, and the business username is not shown to the other person */
      var ph = (phone && !p.phone_hidden) ? phone : ''; if (ph) els.push(bizRow('phone', ph, '', '', { cls: 'one wh', mu: true }));
      var H = bizHours(B); if (H) bizHoursRow(H).forEach(function (e) { els.push(e); });
      var what = String(B.bio || '').trim() || cat; if (what) els.push(bizRow('shapes', what, '', '', { mu: true }));
      if (B.address) els.push(bizRow('pin', B.address, '', 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(B.address), { mu: true }));
      if (B.email) els.push(bizRow('mail', B.email, '', 'mailto:' + B.email, { cls: 'one', mu: true }));
      if (B.link) els.push(bizRow('globe', String(B.link), '', bizHref(B.link), { cls: 'one', mu: true }));
      links.forEach(function (u) { els.push(bizRow('link', String(u), '', bizHref(u), { cls: 'one', mu: true })); });
      det.style.display = ''; els.forEach(function (e) { det.appendChild(e); });
      var first = det.querySelector('.zbrow'); if (first) first.style.borderTop = '0';
      det.querySelectorAll('.zbrow.wh').forEach(function (e) { e.classList.remove('g'); e.style.color = 'inherit'; });
      det.appendChild(bizRow('info', 'Business Account', 'This account uses Zanply Business', '', { cls: 'note', mu: true }));
    }
    function openInfo() {
      if (openWith && /^c:/.test(openWith) && window.chanInfoOpen) return window.chanInfoOpen(openWith);
      if (!openUser) return; pushOv(closeInfo);
      setAv($('inAv'), openUser); $('inName').textContent = openUser.name || openUser.phone || '';
      $('inPhone').textContent = openUser.name && openUser.name !== openUser.phone ? (openUser.phone || '') : '';
      var fn = (openUser.name || openUser.phone || '').split(' ')[0];
      $('sGroupT').textContent = 'Create group with ' + fn; $('sBlockT').textContent = (curBlocked ? 'Unblock ' : 'Block ') + fn;
      renderInfoBiz(openUser.phone, cp0(openUser.phone));
      if (!openUser.group) chatCall('profile_get', { phone: openUser.phone }).then(function (r) {
        try { localStorage.setItem('zaply_prof_' + openUser.phone, JSON.stringify(r.profile || {})); } catch (e) {}
        if (openUser && !$('infoView').classList.contains('hidden')) renderInfoBiz(openUser.phone, r.profile || {});
      }).catch(function () {});
      $('infoView').classList.remove('hidden');
    }
    function zContactsBind1() {
      BIZ_IC = {
      mail: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4.2-8 5-8-5V6l8 5 8-5v2.2z"/></svg>',
      pin: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>',
      planet: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5.2"/><path d="M3.2 15.4C2 13.2 5.6 9 11.4 6.6M20.8 8.6c1.2 2.2-2.4 6.4-8.2 8.8"/></svg>',
      link: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M3.9 12a3.1 3.1 0 0 1 3.1-3.1h4V7H7a5 5 0 0 0 0 10h4v-1.9H7A3.1 3.1 0 0 1 3.9 12zM8 13h8v-2H8v2zm9-6h-4v1.9h4a3.1 3.1 0 0 1 0 6.2h-4V17h4a5 5 0 0 0 0-10z"/></svg>',
      at: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/></svg>',
      phone: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.34 1.78.66 2.62a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.46-1.27a2 2 0 0 1 2.11-.45c.84.32 1.72.54 2.62.66A2 2 0 0 1 22 16.92z"/></svg>',
      globe: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.6 2.6 4 5.9 4 9.5s-1.4 6.9-4 9.5c-2.6-2.6-4-5.9-4-9.5s1.4-6.9 4-9.5z"/></svg>',
      shapes: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 8 9.5h8z"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><circle cx="17.2" cy="17" r="3.5"/></svg>',
      info: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5M12 7.6v.1"/></svg>',
      clock: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 6.8V12l3.4 2"/></svg>',
      paw: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><circle cx="6.5" cy="10" r="2"/><circle cx="10" cy="5.8" r="2"/><circle cx="14" cy="5.8" r="2"/><circle cx="17.5" cy="10" r="2"/><path d="M12 11c-3 0-5.5 3.2-5.5 5.6 0 1.6 1.2 2.4 2.6 2.4 1 0 1.8-.5 2.9-.5s1.9.5 2.9.5c1.4 0 2.6-.8 2.6-2.4C17.5 14.2 15 11 12 11z"/></svg>',
      cake: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6zM4 16c2 1.5 3 1.5 4 0s2-1.5 4 0 3 1.5 4 0 2-1.5 4 0M12 12V8M12 5.2c.8-.9.8-1.6 0-2.4-.8.8-.8 1.5 0 2.4z"/></svg>'
    };
      BIZ_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    }

    /* ---------- part 2 of 7 (was lines 2960-2973 of the main script) ---------- */
    function zContactsBind2() {
      $('infoView').addEventListener('click', function (e) {
      if (e.target.closest('#sProfileBtn')) return openProfile();
      var r = e.target.closest('.srow'); if (!r || !openUser) return;
      if (r.id === 'sUnread') {
        try { localStorage.setItem('zaply_unread_' + openUser.phone, '1'); } catch (x) {}
        keepUnread = openUser.phone; toast('Marked as unread'); closeOv(); setTimeout(closeOv, 80);
      } else if (r.id === 'sShare') {
        var tx = (openUser.name || '') + ' ' + openUser.phone;
        if (navigator.share) navigator.share({ text: tx }).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(tx).then(function () { toast('Contact copied'); });
      }
    });
      $('thInfo').addEventListener('click', openInfo);
      $('thInfoBtn').addEventListener('click', openInfo);
      $('infoBack').addEventListener('click', closeOv);
    }

    /* ---------- part 3 of 7 (was lines 3782-3793 of the main script) ---------- */
    var csT;
    function contacts() { try { return JSON.parse(localStorage.getItem('zaply_contacts') || '{}'); } catch (e) { return {}; } }
    function syncSavedContacts() {
      clearTimeout(csT);
      csT = setTimeout(function () {
        if (!getToken()) return;
        var ph = Object.keys(contacts()).filter(function (k) { return /^\+\d{7,15}$/.test(k); });
        chatCall('contacts_sync', { phones: ph }).catch(function () {});
      }, 800);
    }
    function savedName(ph) { var c = contacts()[ph]; return c ? (c.first + ' ' + c.last).trim() : ''; }
    function zContactsBind3() {
      csT = 0;
      setTimeout(syncSavedContacts, 6000);
    }

    /* ---------- part 4 of 7 (was lines 3801-3882 of the main script) ---------- */
    var oi, svSel;
    function openSave() {
      var u = openUser, c = countryOf(u.phone), d = (u.phone || '').replace(/\D/g, ''), sv = contacts()[u.phone];
      var nm = sv ? (sv.first + ' ' + sv.last).trim() : (u.name && u.name !== u.phone ? u.name : ''), sp = nm.indexOf(' ');
      $('svFirst').value = sv ? sv.first : (sp > -1 ? nm.slice(0, sp) : nm); $('svLast').value = sv ? sv.last : (sp > -1 ? nm.slice(sp + 1) : '');
      if (c) svSel.value = c.iso; $('svPhone').value = c ? d.slice(c.code.length) : d;
      openPage('saveView');
    }
    function zContactsBind4() {
        /* profile details of the other person */
      oi = openInfo;
      openInfo = function () {
      if (openWith && /^c:/.test(openWith) && window.chanInfoOpen) return window.chanInfoOpen(openWith);
      if (openUser && openUser.group) return openGroupInfo();
      oi(); if (!openUser) return;
      chatCall('blockstate', { with: openUser.phone }).then(function (r) { curBlocked = !!r.blocked; setBlockedUI(); }).catch(function () {});
    };
      $('thInfo').removeEventListener('click', oi);
      $('thInfoBtn').removeEventListener('click', oi);
      $('thInfo').addEventListener('click', function () { openInfo(); });
      (function () {
      function closeDd() { var d = document.getElementById('zdd'); if (d) d.remove(); }
      document.addEventListener('click', closeDd);
      $('thInfoBtn').addEventListener('click', function (e) {
        return; e.stopPropagation(); if (document.getElementById('zdd')) return closeDd();
        if (!openUser) return; if (openUser.group) return openInfo();
        var ph = openUser.phone, fn = (openUser.name || ph || '').split(' ')[0];
        $('sBlockT').textContent = (curBlocked ? 'Unblock ' : 'Block ') + fn;
        var items = [['View profile', function () { openInfo(); }],
          [isMuted(ph) ? 'Unmute notifications' : 'Mute notifications', function () { $('sNotif').click(); }],
          [isLocked(ph) ? 'Unlock chat' : 'Lock chat', function () { $('sLock').click(); }],
          [curBlocked ? 'Unblock' : 'Block', function () { $('sBlock').click(); }],
          ['Report', function () { $('sReport').click(); }]];
        var d = mk('div', ''); d.id = 'zdd';
        items.forEach(function (it) { var b = mk('button', '', it[0]); b.addEventListener('click', function (ev) { ev.stopPropagation(); closeDd(); it[1](); }); d.appendChild(b); });
        document.body.appendChild(d);
      });
    })();
      $('infoView').addEventListener('click', function (e) {
      if (!openUser) return; var id = (e.target.closest('[id]') || {}).id, rw = e.target.closest('.srow'); if (rw) id = rw.id;
      if (id === 'sCall') { closeOv(); setTimeout(function () { startCall(false); }, 200); }
      else if (id === 'sVideoBtn') { closeOv(); setTimeout(function () { startCall(true); }, 200); }
      else if (id === 'sSaveBtn') openSave();
      else if (id === 'sDisap') { var v = localStorage.getItem('zaply_dis_' + openUser.phone) || 'off'; Array.prototype.forEach.call(document.getElementsByName('dis'), function (r) { r.checked = r.value === v; }); openPage('disapView'); }
      else if (id === 'sRead') { $('rrToggle').checked = localStorage.getItem('zaply_rr') !== 'off'; $('rrName').textContent = (openUser.name || openUser.phone || '').split(' ')[0]; openPage('readView'); }
      else if (id === 'sEnc') {
        var who = openUser;
        $('encWho').textContent = 'You, ' + (who.name || who.phone || ''); openPage('encView');
        $('encCodeBox').classList.add('hidden');
        E2E.fingerprint(who.phone).then(function (g) {
          var fn2 = (who.name || who.phone || '').split(' ')[0];
          $('encCode').innerHTML = ''; $('encCodeBox').classList.remove('hidden');
          if (!g) { $('encCode').style.display = 'none'; $('encCodeNote').textContent = fn2 + ' has not set up encryption yet. They need to open the latest Zanply.'; return; }
          $('encCode').style.display = ''; g.forEach(function (n) { $('encCode').appendChild(mk('span', '', n)); });
          $('encCodeNote').textContent = 'To verify, compare this code with the one on ' + fn2 + '\u2019s phone. If they match, your chat is end-to-end encrypted. If it ever changes, one of you signed in on a new device.';
        }).catch(function () {});
      }
      else if (id === 'sBlock') { if (curBlocked) doUnblock(); else openBlockSheet(); }
      else if (id === 'sGroup') openGroupCreate(openUser.phone);
      else if (id === 'sReport') { $('rpText').value = ''; openPage('reportView'); }
    });
      Array.prototype.forEach.call(document.getElementsByName('dis'), function (r) { r.addEventListener('change', function () { try { localStorage.setItem('zaply_dis_' + openUser.phone, r.value); } catch (e) {} }); });
      $('disLearn').addEventListener('click', function (e) { e.preventDefault(); toast('Messages in this chat disappear after the time you choose.'); });
      $('rrToggle').addEventListener('change', function () { try { localStorage.setItem('zaply_rr', this.checked ? 'on' : 'off'); } catch (e) {}
      try { thCache.forEach(function (m) { if (m && m.mine && m.st) { var el = document.querySelector('#msgs .bub[data-id="' + m.id + '"] small .tk'); if (el) el.replaceWith(tickEl(m.st)); } }); } catch (e) {}
      toast(this.checked ? 'Read receipts are on' : 'Read receipts are off. You also won\u2019t see blue ticks.', true); });
      $('rpSend').addEventListener('click', function () {
      var tx = $('rpText').value.trim(); if (!tx) return toast('Please write what you want to report');
      this.disabled = true; var b = this;
      chatCall('report', { to: openUser.phone, text: tx }).then(function () {
        b.disabled = false; closeOv(); toast('Report submitted successfully. Our team will review your report and reply to you within 24 hours.', true);
      }).catch(function (e) { b.disabled = false; toast(e && e.offline ? 'No internet connection. Try again.' : 'Could not send your report. Please try again.'); });
    });
      try { if (window.ZanplyNative && ZanplyNative.saveContact) { $('svPhoneAdd').checked = true; (($('svPhoneAdd').closest('label')) || $('svPhoneAdd').parentNode).style.display = 'none'; } } catch (e) {}
      svSel = $('svCountry');
      COUNTRIES.forEach(function (c) { var o = document.createElement('option'); o.value = c.iso; o.textContent = c.name + ' ' + flag(c.iso) + ' +' + c.code; svSel.appendChild(o); });
      $('svSave').addEventListener('click', function () {
      var a = contacts(), c = byIso(svSel.value), first = $('svFirst').value.trim(), last = $('svLast').value.trim();
      a[openUser.phone] = { first: first, last: last, iso: svSel.value, number: $('svPhone').value.trim(), cc: c ? c.code : '' };
      try { localStorage.setItem('zaply_contacts', JSON.stringify(a)); } catch (e) {} syncSavedContacts();
      var full = (first + ' ' + last).trim() || openUser.phone; openUser.name = full; $('thName').textContent = full; setAv($('thAv'), openUser);
      var wantPhone = (!!(window.ZanplyNative && ZanplyNative.saveContact) || $('svPhoneAdd').checked) && (first || last);
      var tel = c && a[openUser.phone].number ? '+' + c.code + a[openUser.phone].number.replace(/\D/g, '').replace(/^0+/, '') : openUser.phone;
      if (wantPhone) addToPhoneContacts(first, last, tel); /* must run inside this tap so the phone allows the share sheet */
      renderChats(); closeOv(); if (!(window.ZanplyNative && ZanplyNative.saveContact)) toast(wantPhone ? 'Saved. Tap Save in your phone’s Contacts to finish.' : 'Contact saved', true);
    });
    }

    /* ---------- part 5 of 7 (was lines 3991-4089 of the main script) ---------- */
    var _oi2;
    function openKept() {
      zOpenPage('Starred messages', function (b) {
        var items = [];
        try {
          for (var i = 0; i < localStorage.length; i++) {
            var key = localStorage.key(i);
            if (!key || key.indexOf('zaply_kept_') !== 0) continue;
            var ph = key.slice('zaply_kept_'.length), map = lsGet(key, {}) || {};
            Object.keys(map).forEach(function (id) { var k = map[id]; if (k) items.push({ ph: ph, id: id, k: k }); });
          }
        } catch (e) {}
        items.sort(function (x, y) { return new Date(y.k.at) - new Date(x.k.at); });
        if (!items.length) return zempty(b, 'No starred messages. Press and hold a message in a chat to star it.');
        items.forEach(function (it) {
          var k = it.k, r = mk('div', 'row'); r.style.padding = '12px 16px'; var mid = mk('div', 'mid');
          var who = '';
          try { who = (openUser && openUser.phone === it.ph) ? labelOf(openUser) : labelOf((allChats || []).filter(function (x) { return x.phone === it.ph; })[0] || { phone: it.ph }); } catch (e) { who = it.ph; }
          mid.appendChild(mk('b', '', (k.mine ? 'You' : shortUser(who)) + (k.mine && who ? ' \u2192 ' + shortUser(who) : '')));
          mid.appendChild(mk('span', '', previewOf(k.body))); r.appendChild(mid); r.appendChild(mk('time', '', new Date(k.at).toLocaleDateString()));
          r.addEventListener('click', function () { zsheet('Starred message', [['Remove from starred', function () { var mm = keptMap(it.ph); delete mm[it.id]; lsSet('zaply_kept_' + it.ph, mm); r.remove(); if (!b.querySelector('.row')) zempty(b, 'No starred messages.'); }]]); });
          b.appendChild(r);
        });
      });
    }
    /* contact page rows */
    function infoLinks() { var out = []; (thCache || []).forEach(function (m) { if (m && typeof m.body === 'string' && m.body.indexOf('__') !== 0) (m.body.match(/https?:\/\/[^\s]+/g) || []).forEach(function (u) { if (out.indexOf(u) < 0) out.push(u); }); }); return out; }
    function openLinks() {
      zOpenPage('Shared links', function (b) {
        var l = infoLinks(); if (!l.length) return zempty(b, 'No links shared in this chat yet.');
        l.forEach(function (u) { var r = mk('div', 'row'); r.style.padding = '14px 16px'; var mid = mk('div', 'mid'); mid.appendChild(blueLink(u, u)); r.appendChild(mid); b.appendChild(r); });
      });
    }
    function mediaStats() { var ph = 0, vd = 0; (thCache || []).forEach(function (m) { if (m && typeof m.body === 'string' && m.body.indexOf('__media__') === 0) { var t = parseTail(m.body, 9); if (!t) return; if (t.k === 'image') ph++; else if (t.k === 'video') vd++; } else if (m && typeof m.body === 'string' && m.body.indexOf('__album__') === 0) { var al1 = parseTail(m.body, 9); ph += (al1 && al1.i ? al1.i.length : 0); } }); return { ph: ph, vd: vd }; }
    function mediaImgs() { return Array.prototype.slice.call(document.querySelectorAll('#msgs .bub.media img')).filter(function (i) { return i.src; }); }
    function openMediaGrid() {
      zOpenPage('Shared media', function (b) {
        var im = mediaImgs(); if (!im.length) return zempty(b, 'No photos loaded in this chat yet.');
        var g = mk('div', 'mgrid'); g.style.padding = '12px'; im.forEach(function (i) { var t = mk('div', 'mt'), c = document.createElement('img'); c.src = i.src; t.appendChild(c); t.addEventListener('click', function () { openViewer(i.src, 'photo'); }); g.appendChild(t); }); b.appendChild(g);
      });
    }
    function renderInfoMedia() {
      var box = $('inMedia'); if (!box) return; box.innerHTML = ''; var s = mediaStats();
      var hd = mk('div', 'srow'); hd.innerHTML = '<i class="g"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg></i>';
      var parts = []; if (s.ph) parts.push(s.ph + (s.ph === 1 ? ' photo' : ' photos')); if (s.vd) parts.push(s.vd + (s.vd === 1 ? ' video' : ' videos')); if (!parts.length) parts.push('0 photos, 0 videos');
      var rt = mk('span', 'rt'); rt.appendChild(mk('b', '', 'Shared Media')); rt.appendChild(mk('small', '', parts.join(', '))); hd.appendChild(rt);
      hd.insertAdjacentHTML('beforeend', '<svg class="chev" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>'); box.appendChild(hd);
      var im = mediaImgs(), total = s.ph + s.vd;
      if (im.length) { var g = mk('div', 'mgrid'); im.slice(0, total > 4 ? 3 : 4).forEach(function (i) { var t = mk('div', 'mt'), c = document.createElement('img'); c.src = i.src; t.appendChild(c); g.appendChild(t); }); if (total > 4) g.appendChild(mk('div', 'mt', '+' + (total - 3))); box.appendChild(g); }
      box.onclick = openMediaGrid;
    }
    function refreshInfoRows() {
      if (!openUser || openUser.group) return; var ph = openUser.phone;
      $('sAddC').style.display = savedName(ph) ? 'none' : '';
      $('sNotifS').textContent = isMuted(ph) ? 'Muted' : 'On';
      $('sMediaS').textContent = mediaOff(ph) ? 'Off' : 'On';
      $('sLockSw').classList.toggle('on', isLocked(ph));
      $('sAdvS').textContent = acpOn(ph) ? 'On' : 'Off';
      $('sNotifSw').classList.toggle('on', !isMuted(ph));
      $('sKeptS').textContent = String(Object.keys(keptMap(ph)).length);
      var dv = localStorage.getItem('zaply_dis_' + ph) || 'off', de = document.querySelector('input[name="dis"][value="' + dv + '"]');
      $('sDisapS').textContent = dv === 'off' ? 'Off' : ((de && de.parentNode && de.parentNode.textContent.trim()) || dv);
      var bio = ((cp0(ph) || {}).bio || '').trim(); $('sAboutS').textContent = bio; $('sAbout').parentNode.style.display = bio ? '' : 'none';
      renderInfoMedia();
      var nl = infoLinks().length; $('sLinksS').textContent = nl ? nl + (nl === 1 ? ' link' : ' links') : 'No links'; $('sLinks').style.display = nl ? '' : 'none';
      $('inAv').classList.toggle('onl', !!(typeof ONL !== 'undefined' && ONL && ONL[ph]));
    }
    function zContactsBind5() {
      $('infoMenu').addEventListener('click', function () { zsheet('Contact', [['Share contact', function () { $('sShare').click(); }], ['Report', function () { $('sReport').click(); }], [$('sBlockT').textContent, function () { $('sBlock').click(); }]]); });
      $('sMoreBtn').addEventListener('click', function () { $('infoMenu').click(); });
      $('sMsgBtn').addEventListener('click', function () { $('infoBack').click(); });
      $('sShareBtn').addEventListener('click', function () { $('sShare').click(); });
      _oi2 = openInfo;
      openInfo = function () { _oi2.apply(this, arguments); try { refreshInfoRows(); } catch (e) {} };
      $('infoView').addEventListener('click', function (e) {
      var rw = e.target.closest('.srow'); if (!rw || !openUser || openUser.group) return; var ph = openUser.phone, id = rw.id;
      if (id === 'sAbout') $('sProfileBtn').click();
      else if (id === 'sLinks') openLinks();
      else if (id === 'sAddC') openSave();
      else if (id === 'sNotif') {
        var H = 3600000, D = 24 * H;
        var go = function (ms, label) { return [label, function () { setMute(ph, Date.now() + ms); refreshInfoRows(); renderChats(); toast('Muted ' + (ms > 3650 * D ? 'always' : 'for ' + label.toLowerCase()), true); }]; };
        var items = [go(8 * H, '8 hours'), go(7 * D, '1 week'), go(36500 * D, 'Always')];
        if (isMuted(ph)) { setMute(ph, 0); refreshInfoRows(); renderChats(); return toast('Notifications are on', true); }
        zsheet('Notifications', items);
      }
      else if (id === 'sMedia') {
        if (acpOn(ph)) return toast('Turn off Advanced chat privacy to change this.');
        pcSet('mvoff', ph, !pcGet('mvoff', ph)); refreshInfoRows(); toast(pcGet('mvoff', ph) ? 'Photos from this chat won\u2019t download or save by themselves' : 'Media visibility is on', true);
      }
      else if (id === 'sKept') openKept();
      else if (id === 'sLock') {
        var want = !isLocked(ph);
        lockAuth().then(function () {
          pcSet('clock', ph, want); unlockedChats[ph] = 1; refreshInfoRows(); renderChats(); toast(want ? 'Chat locked. It\u2019s now in Locked chats.' : 'Chat unlocked', true);
        }).catch(lockFail);
      }
      else if (id === 'sAdv') {
        if (acpOn(ph)) { pcSet('acp', ph, false); applyThreadPrivacy(openUser); refreshInfoRows(); return toast('Advanced chat privacy is off', true); }
        zconfirm('Advanced chat privacy stops this chat from being exported, blocks saving and auto-downloading its photos, and stops copying its messages.', function () { pcSet('acp', ph, true); applyThreadPrivacy(openUser); refreshInfoRows(); toast('Advanced chat privacy is on', true); }, 'Turn on');
      }
    });
    }

    /* ---------- part 6 of 7 (was lines 4257-4284 of the main script) ---------- */
    function addToPhoneContacts(first, last, tel) {
      if (window.ZanplyNative && ZanplyNative.saveContact) {
        var done = function () {
          var r = ''; try { r = ZanplyNative.saveContact(first, last, tel); } catch (e) {}
          toast(r === 'saved' ? 'Saved to your phone contacts' : r === 'exists' ? 'Saved. This number is already in your phone contacts' : 'Saved. Tap Save in your phone’s Contacts to finish', true);
        };
        var ok = false; try { ok = ZanplyNative.contactsGranted(); } catch (e) {}
        if (ok) done(); else askContactsThen(function () { done(); });
        return;
      }
      var clean = function (x) { return String(x || '').replace(/[\r\n]+/g, ' ').replace(/([,;\\])/g, '\\$1'); };
      var full = (first + ' ' + last).trim();
      function viaCard() {
        var card = 'BEGIN:VCARD\r\nVERSION:3.0\r\nN:' + clean(last) + ';' + clean(first) + ';;;\r\nFN:' + clean(full) + '\r\nTEL;TYPE=CELL:' + tel + '\r\nEND:VCARD\r\n';
        var fname = (full.replace(/[^\w\- ]+/g, '').trim() || 'contact') + '.vcf', file = null; try { file = new File([card], fname, { type: 'text/vcard' }); } catch (e) {}
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(function () {}); return; }
        try { var url = URL.createObjectURL(new Blob([card], { type: 'text/vcard' })), a = document.createElement('a'); a.href = url; a.download = fname; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 4000); } catch (e) {}
      }
      /* Android: open the Contacts app's "new contact" screen with the name and number already filled in (tap Save once) */
      if (/Android/i.test(navigator.userAgent)) {
        var u = 'intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.dir/contact;S.name=' + encodeURIComponent(full) + ';S.phone=' + encodeURIComponent(tel) + ';end';
        var left = false; var hid = function () { if (document.hidden) left = true; }; document.addEventListener('visibilitychange', hid);
        setTimeout(function () { document.removeEventListener('visibilitychange', hid); if (!left) viaCard(); }, 1800);
        try { window.location.href = u; } catch (e) { viaCard(); }
        return;
      }
      viaCard();
    }

    /* ---------- part 7 of 7 (was lines 5218-5270 of the main script) ---------- */
    /* =============================== NEW CONTACT =============================== */
    function openNewContact() {
      zOpenPage('New Contact', function (b) {
        var w = mk('div'); w.style.padding = '12px 20px 28px'; b.appendChild(w);
        var sel = byIso((cur && cur.iso) || (countryOf(myPhone) || {}).iso || 'KE') || COUNTRIES[0];
        var fi = zin('First name', 'text', 40), la = zin('Last name', 'text', 40), un = zin('Username (optional)', 'text', 30);
        [fi, la].forEach(function (i) { i.style.marginBottom = '10px'; i.setAttribute('autocapitalize', 'words'); });
        un.style.marginBottom = '10px'; un.setAttribute('autocapitalize', 'none'); un.addEventListener('input', function () { un.value = un.value.replace(/^@/, '').replace(/[^a-zA-Z0-9.]/g, '').toLowerCase(); });
        var nr = mk('div', 'zl', 'Name'); nr.style.margin = '4px 0 6px'; w.appendChild(nr); w.appendChild(fi); w.appendChild(la);
        var ul = mk('div', 'zl', 'Username'); ul.style.margin = '4px 0 6px'; w.appendChild(ul); w.appendChild(un);
        var pl = mk('div', 'zl', 'Phone number'); pl.style.margin = '4px 0 6px'; w.appendChild(pl);
        var prow = mk('div'); prow.style.cssText = 'display:flex;gap:10px;align-items:stretch'; w.appendChild(prow);
        var cb = mk('button', 'zin'); cb.style.cssText = 'width:auto;white-space:nowrap;text-align:left;cursor:pointer'; var ph = zin('Phone number', 'tel', 15); ph.inputMode = 'tel'; ph.style.flex = '1';
        function paintC() { cb.textContent = flag(sel.iso) + '  +' + sel.code + '  \u25BE'; } paintC();
        cb.addEventListener('click', function () {
          zOpenPage('Select country', function (bb) {
            var s = mk('input', 'zin'); s.placeholder = 'Search country'; s.style.cssText = 'margin:10px 16px;width:calc(100% - 32px)'; bb.appendChild(s); var l = mk('div'); bb.appendChild(l);
            function pc() { l.innerHTML = ''; var t = s.value.toLowerCase().trim(); COUNTRIES.forEach(function (c) { if (t && c.name.toLowerCase().indexOf(t) < 0 && c.code.indexOf(t.replace('+', '')) < 0) return; var r = mk('button', 'zcrow'); r.appendChild(mk('span', '', flag(c.iso))); r.lastChild.style.fontSize = '24px'; r.appendChild(mk('span', '', c.name)); r.appendChild(mk('b', '', '+' + c.code)); r.addEventListener('click', function () { sel = c; paintC(); closeOv(); }); l.appendChild(r); }); }
            s.addEventListener('input', pc); pc();
          });
        });
        prow.appendChild(cb); prow.appendChild(ph);
        var swr = mk('div'); swr.style.marginTop = '14px'; var syncOn = true; zswitchRow(swr, 'Sync contact to phone', 'Also save this contact in your phone\u2019s Contacts', true, function (v) { syncOn = v; }); w.appendChild(swr);
        var m = mk('div', 'zerr'); w.appendChild(m);
        var sv = mk('button', 'gbtn', 'Save'); sv.style.marginTop = '10px'; w.appendChild(sv); setTimeout(function () { fi.focus(); }, 80);
        sv.addEventListener('click', function () {
          m.textContent = ''; var first = capName(fi.value).trim(), last = capName(la.value).trim(), digits = ph.value.replace(/\D/g, '').replace(/^0+/, '');
          if (!first && !last) { m.textContent = 'Enter a first or last name.'; return; }
          if (digits.length < 6 || digits.length > 13) { m.textContent = 'Enter a valid phone number.'; return; }
          var tel = '+' + sel.code + digits;
          if (tel === myPhone) { m.textContent = 'That is your own number.'; return; }
          function go() {
            sv.disabled = true;
            var a = contacts(); a[tel] = { first: first, last: last, iso: sel.iso, number: digits, cc: sel.code, username: un.value.trim() };
            try { localStorage.setItem('zaply_contacts', JSON.stringify(a)); } catch (e) {} syncSavedContacts();
            if (syncOn) { try { addToPhoneContacts(first, last, tel); } catch (e) {} }
            chatCall('start', { phone: tel }).then(function (r) { return r.user; }, function (e) { if (e && e.status === 404) return null; throw e; }).then(function (user) {
              sv.disabled = false; try { renderChats(); } catch (e) {}
              wboard(function (d, close) {
                d.appendChild(mk('div', '', 'Contact saved successfully')).style.cssText = 'font-size:17px;font-weight:600;margin:4px 0 14px';
                var l = mk('div', 'zline');
                if (user) {
                  var back = mk('button', 'rbtn', 'Back'), msg = mk('button', 'primary rbtn', 'Message'); back.style.flex = msg.style.flex = '1';
                  back.addEventListener('click', function () { close(); closeOv(); }); msg.addEventListener('click', function () { close(); closeOv(); setTimeout(function () { user.name = (first + ' ' + last).trim() || user.name; openThread(user); }, 60); });
                  l.appendChild(back); l.appendChild(msg);
                } else { var ok = mk('button', 'primary', 'OK'); ok.style.flex = '1'; ok.addEventListener('click', function () { close(); closeOv(); }); l.appendChild(ok); }
                d.appendChild(l);
              });
            }).catch(function (e) { sv.disabled = false; if (isOffErr(e)) noNet(go); else m.textContent = (e && e.message) || 'Could not save the contact.'; });
          }
          needNet(go);
        });
      });
    }

/* ---------- Screen markup ----------
   The HTML of this feature's screens. index.html calls zContactsHtml(n) at the exact place each screen sits in the page,
   and the markup is written there while the page is being parsed, so the page is built exactly as before. */
var ZCONTACTS_HTML = [
/* infoView */ String.raw`<div id="infoView" class="th hidden"><div class="th-head"><button id="infoBack" aria-label="Back"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" ><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg></button><div class="itl">Profile info</div><button id="infoMenu" aria-label="More" style="display:none"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button></div>
    <div class="sset"><div id="inCover" class="hidden"></div><div class="pv-top si-top"><div class="av big" id="inAv"></div><div class="pv-name" id="inName"></div><div class="sub" id="inPhone" style="margin:4px 0 0"></div></div>
    <div class="acts4"><button id="sMsgBtn" class="abtn" style="display:none" aria-hidden="true"></button><button id="sVideoBtn" class="abtn" aria-label="Video call"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="3"/><path d="M15.5 10.5l5-3v9l-5-3"/></svg><span>Video</span></button><button id="sCall" class="abtn" aria-label="Voice call"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg><span>Call</span></button><button id="sFwdBtn" class="abtn" aria-label="Forward"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 14 20 9 15 4"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/></svg><span>Forward</span></button><button id="sShareBtn" class="abtn" aria-label="Share"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/></svg><span>Share</span></button></div>
    <button id="sProfileBtn" style="display:none" aria-hidden="true"></button><button id="sMoreBtn" style="display:none" aria-hidden="true"></button>
    <div class="zcard gc abx"><div class="srow" id="sAbout"><i class="g"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg></i><span class="rt">About<small id="sAboutS">Available</small></span><svg class="chev" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></div></div>
    <div class="zcard" id="inLinksCard"><div class="srow" id="sLinks"><i class=""><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg></i><span class="rt">Shared links<small id="sLinksS">No links</small></span><svg class="chev" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></div></div>
    <div class="zcard" id="inSoc"></div>
    <div class="zcard" id="inMedia"></div>
    <div class="zcard gc" id="inBiz"></div>
    <div class="zcard"><div class="srow" id="sNotif"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg></i><span class="rt">Notifications</span><span class="val" id="sNotifS">On</span><b class="zsw2" id="sNotifSw"></b></div><div class="srow" id="sMedia"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg></i><span class="rt">Media visibility</span><span class="val" id="sMediaS">On</span><svg class="chev" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></div><div class="srow" id="sKept"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15-5-2.18L7 18V5h10v13z"/></svg></i><span class="rt">Starred messages</span><span class="val" id="sKeptS">0</span><svg class="chev" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></div><div class="srow" id="sDisap"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" ><path d="M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.03-6.61 1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42C16.07 4.74 14.12 4 12 4c-4.97 0-9 4.03-9 9s4.02 9 9 9 9-4.03 9-9c0-2.12-.74-4.07-1.97-5.61zM12 20c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/></svg></i><span class="rt">Disappearing messages</span><span class="val" id="sDisapS">Off</span><svg class="chev" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></div><div class="srow" id="sEnc" style="display:none"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg></i><span class="rt">Encryption<small id="sEncS">Messages and calls are end-to-end encrypted</small></span><svg class="chev" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></div></div>
    <div class="zcard"><div class="srow" id="sAddC"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg></i><span class="rt">Add to contacts</span></div><div class="srow" id="sLock"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg></i><span class="rt">Chat lock<small id="sLockS">Lock and hide this chat on this device.</small></span><b class="zsw2" id="sLockSw"></b></div><div class="srow" id="sAdv"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg></i><span class="rt">Advanced chat privacy<small id="sAdvS">Off</small></span><svg class="chev" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></div><div class="srow" id="sRead"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" ><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg></i><span class="rt">Read receipts</span></div><div class="srow" id="sUnread"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" ><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg></i><span class="rt">Mark as unread</span></div><div class="srow" id="sShare"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" ><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg></i><span class="rt">Share contact</span></div><div class="srow" id="sGroup"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" ><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg></i><span class="rt"><span id="sGroupT">Create group</span></span></div></div>
        <div class="zcard redlist"><div class="srow" id="sBlock"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" ><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11H7v-2h10v2z"/></svg></i><span class="rt"><span id="sBlockT">Block contact</span></span></div><div class="srow" id="sReport"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" ><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg></i><span class="rt">Report</span></div><div class="srow" id="sClear"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" ><path d="M15 16h4v2h-4zm0-8h7v2h-7zm0 4h6v2h-6zM3 18c0 1.1.9 2 2 2h6c1.1 0 2-.9 2-2V8H3v10zM14 5h-3l-1-1H6L5 5H2v2h12z"/></svg></i><span class="rt">Clear chat</span></div></div></div></div>`,
/* profileView */ String.raw`<div id="profileView" class="th hidden"><div class="th-head"><button class="pgback" aria-label="Back"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg></button></div><div class="pv"><div class="pv-top"><div class="av big" id="pvAv"></div><div class="pv-name" id="pvName"></div></div><div class="pv-card" id="pvCard"></div></div></div>`,
/* reportView */ String.raw`<div id="reportView" class="th hidden"><div class="th-head"><button class="pgback" aria-label="Back"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg></button><b>Report</b></div><div class="pg"><p class="sub">Tell us what you want to report.</p><textarea id="rpText" rows="6" placeholder="Write here…" style="width:100%;border-radius:12px;padding:14px;font:inherit;box-sizing:border-box"></textarea><button class="primary" id="rpSend" style="margin-top:16px;width:100%">Submit report</button></div></div>`,
/* saveView */ String.raw`<div id="saveView" class="th hidden"><div class="th-head"><button class="pgback" aria-label="Back"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg></button><b>New Contact</b></div><div class="pg"><input id="svFirst" placeholder="First name"><input id="svLast" placeholder="Last name"><select id="svCountry"></select><input id="svPhone" type="tel" placeholder="Phone number"><label class="opt" style="padding:8px 0">Also add to my phone contacts<input type="checkbox" id="svPhoneAdd" class="sw" checked></label><button class="primary" id="svSave" style="margin-top:16px;width:100%">Save</button></div></div>`
];
function zContactsHtml(n) { document.write(ZCONTACTS_HTML[n]); }
