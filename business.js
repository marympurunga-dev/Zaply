/* business.js - Zanply Business: the Business page and its settings (business profile, hours, quick replies, auto replies, categories) and the Business section on the profile page, plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zBusinessBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== business styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zBusinessCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZBUSINESS_CSS = [
String.raw`/* business info on the contact page */
.zbio{padding:14px 16px}.zbio small{display:block;color:var(--muted);font-size:12.5px;margin-bottom:4px}.zbio .bt{font-size:16px;line-height:1.4;font-weight:600}
.zbrow{display:flex;align-items:center;gap:16px;padding:12px 16px;text-decoration:none;color:inherit;border-top:1px solid var(--border)}
.zbrow .bi{flex:none;display:flex;color:#21c063}
.zbrow .bt{display:flex;flex-direction:column;min-width:0}.zbrow .bt b{font-weight:600;font-size:16px;word-break:break-word}.zbrow .bt small{color:var(--muted);font-size:12.5px;margin-top:2px}
.zbrow.g .bt b{color:#0b5fff}
html.isdark .zbrow.g .bt b,html[data-theme=dark] .zbrow.g .bt b{color:#4d9bff}
.zbrow .bt{flex:1}
.zbrow.one .bt b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;word-break:normal;font-size:16px}
.zbrow .bi{width:26px;justify-content:center}
.zbrow .bi.mu{color:var(--muted)}
.zbrow.hrs{cursor:pointer}
#infoView .abx{display:none!important}
.zbrow .hs{flex:1;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:10px}
.zbrow .hs .st{color:#21c063;font-weight:600;font-size:16px;white-space:nowrap}.zbrow .hs .st.c{color:#e5484d}
.zbrow .hs .rt2{font-weight:600;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.zbrow .hs .hchev{flex:none;display:flex;color:var(--muted);transition:transform .2s}.zbrow.open .hs .hchev{transform:rotate(180deg)}
.zhrsx{display:none;padding:2px 16px 12px 58px;color:var(--muted);font-size:14.5px;line-height:1.7}.zhrsx.on{display:block}
.zhrsx .td{color:inherit;font-weight:600}
.zbrow.note .bt small{font-size:14.5px;margin-top:3px}`
];
function zBusinessCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-business', n); s.textContent = ZBUSINESS_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== business code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 4 (was lines 4447-4447 of the main script) ---------- */
    function bizSet() { return lsGet('zaply_biz', { name: '', cat: '', addr: '', hours: '', greet: false, away: false, awayText: '' }); }

    /* ---------- part 2 of 4 (was lines 7914-7923 of the main script) ---------- */
    var BIZ_CATS;
    function zBusinessBind2() {
        /* ---- business: what the business does (about 100 options, "Other" last) ---- */
      BIZ_CATS = ['Accounting & Tax','Advertising & Marketing','Agriculture & Farming','Airline & Aviation','Animal & Pet Care','Antiques & Collectibles','Architecture','Art & Design','Auto Dealer','Auto Repair & Parts',
      'Bakery & Pastry','Banking','Bar & Nightclub','Barber & Salon','Beauty & Cosmetics','Bookstore & Publishing','Bus & Coach Travel','Car Rental','Catering','Charity & Non-profit',
      'Childcare & Education','Cleaning Services','Clothing & Fashion','Coffee Shop','Computer & IT Services','Construction','Consulting','Courier & Delivery','Dental','Digital Services',
      'E-commerce','Electronics','Electricity & Energy','Engineering','Entertainment','Event Planning','Farm Produce','Fast Food','Financial Services','Fitness & Gym',
      'Florist','Food & Beverage','Freight & Logistics','Funeral Services','Furniture','Gaming','Garden & Landscaping','Government Office','Grocery & Supermarket','Hardware Store',
      'Health & Wellness','Home Services','Hospital & Clinic','Hotel & Lodging','Insurance','Interior Design','Jewelry','Law & Legal','Library & Archives','Manufacturing',
      'Media & News','Medical Supplies','Mining','Mobile Money & Payments','Money Transfer','Music & Recording','Non-governmental Organization','Optician','Pharmacy','Photography & Video',
      'Plumbing','Printing','Property & Real Estate','Radio & TV','Recruitment & Jobs','Religious Organization','Repairs & Maintenance','Restaurant','Retail & Shop','Safari & Tours',
      'School & University','Security Services','Shipping & Ports','Shopping','Software & Apps','Sports & Recreation','Supermarket','Tailoring','Taxi & Ride Hailing','Telecommunications',
      'Textiles','Tourism','Toys & Games','Training & Coaching','Translation Services','Travel & Transport','Veterinary','Video Production','Wedding Services','Wholesale & Distribution','Other'];
    }

    /* ---------- part 3 of 4 (was lines 8335-8374 of the main script) ---------- */
    /* =============================== BUSINESS PROFILE =============================== */
    function bizPage(key, P, done) {
      if (key === 'social') return socialManager(P, 'biz', done);
      var T = { name: 'Business name', username: 'Business username', email: 'Business email', address: 'Business address', link: 'Business link', bio: 'What does the business do', cat: 'What does the business do', links: 'Links', social: 'Social media links' };
      zOpenPage(T[key], function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w); var B = JSON.parse(JSON.stringify(P.biz || {})); B.links = B.links || []; B.social = B.social || {};
        var m = mk('div', 'zerr'), sv = mk('button', 'primary', 'Save'), collect;
        if (key === 'name') { var a = zin('Business name', 'text', 60); a.value = B.name || ''; w.appendChild(a); w.appendChild(mk('div', 'sub', 'Up to 60 characters.')); collect = function () { B.name = a.value.trim(); }; }
        else if (key === 'username') { var u = zin('Business username', 'text', 30); u.value = B.username || ''; u.setAttribute('autocapitalize', 'none'); u.addEventListener('input', function () { u.value = u.value.replace(/^@/, '').replace(/[^a-zA-Z0-9.]/g, '').toLowerCase(); }); w.appendChild(u); collect = function () { B.username = u.value.trim(); }; }
        else if (key === 'email') { var e1 = zin('business@email.com', 'email', 120); e1.value = B.email || ''; w.appendChild(e1); collect = function () { B.email = e1.value.trim(); }; }
        else if (key === 'address') { var ad = zin('Business address', 'text', 160); ad.value = B.address || ''; w.appendChild(ad); collect = function () { B.address = ad.value.trim(); }; }
        else if (key === 'link') { var l1 = zin('http://url.com', 'url', 200); l1.value = B.link || ''; l1.setAttribute('autocapitalize', 'none'); w.appendChild(l1); collect = function () { B.link = l1.value.trim(); }; }
        else if (key === 'bio') {
          w.appendChild(mk('div', 'sub', 'Tell people what your business does. Up to 204 letters.')); var bt = mk('textarea', 'zin'); bt.rows = 5; bt.placeholder = 'What does your business do?'; bt.value = Array.from(B.bio || '').slice(0, 204).join(''); w.appendChild(bt);
          var bc = mk('div', 'sub', ''); bc.style.textAlign = 'right'; w.appendChild(bc);
          function bcnt() { var a = Array.from(bt.value); if (a.length > 204) { bt.value = a.slice(0, 204).join(''); a = a.slice(0, 204); } bc.textContent = a.length + '/204'; } bt.addEventListener('input', bcnt); bcnt();
          collect = function () { B.bio = bt.value.trim(); };
        } else if (key === 'cat') {
          var s = zin('Search', 'text', 40), box = mk('div'), other = zin('Please tell us what your business does', 'text', 60), chosen = B.cat || ''; s.style.marginBottom = '8px'; w.appendChild(s); w.appendChild(box); other.style.marginTop = '10px'; w.appendChild(other);
          function pc() { box.innerHTML = ''; var q = s.value.toLowerCase().trim(); BIZ_CATS.forEach(function (c) { if (q && c.toLowerCase().indexOf(q) < 0) return; var r = mk('button', 'zir'); r.appendChild(mk('div', 'zt', c)); var d = mk('span', '', chosen === c ? '\u25CF' : '\u25CB'); d.style.color = chosen === c ? 'var(--acc,#21c063)' : 'var(--muted)'; r.appendChild(d); r.addEventListener('click', function () { chosen = c; pc(); other.style.display = chosen === 'Other' ? '' : 'none'; }); box.appendChild(r); }); }
          other.value = B.catOther || ''; other.style.display = chosen === 'Other' ? '' : 'none'; s.addEventListener('input', pc); pc();
          collect = function () { B.cat = chosen; B.catOther = chosen === 'Other' ? other.value.trim() : ''; if (chosen === 'Other' && !B.catOther) return 'Tell us what your business does.'; };
        } else if (key === 'links') {
          w.appendChild(mk('div', 'sub', 'Add up to 5 links.')); var ls = []; for (var i = 0; i < 5; i++) { var x = zin('http://url.com', 'url', 200); x.value = B.links[i] || ''; x.style.marginTop = '10px'; x.setAttribute('autocapitalize', 'none'); ls.push(x); w.appendChild(x); }
          collect = function () { B.links = ls.map(function (q) { return q.value.trim(); }).filter(Boolean); };
        } else if (key === 'social') {
          var ss = {}; SOCIALS.forEach(function (o) { var r = mk('div', 'zsoc'), ic = mk('i', '', o[1]), x = zin(o[2] + ' link', 'url', 200); x.value = B.social[o[0]] || ''; x.setAttribute('autocapitalize', 'none'); ss[o[0]] = x; r.appendChild(ic); r.appendChild(x); w.appendChild(r); });
          collect = function () { B.social = {}; for (var k in ss) if (ss[k].value.trim()) B.social[k] = ss[k].value.trim(); };
        }
        w.appendChild(m); sv.style.marginTop = '12px'; w.appendChild(sv);
        sv.addEventListener('click', function () {
          m.textContent = ''; var bad = collect(); if (bad) { m.textContent = bad; return; }
          function go() {
            sv.disabled = true;
            saveProfile(P, { biz: B }).then(function (r) { mergeProfile(P, r); toast('Saved', true); done(); closeOv(); })
              .catch(function (e) { if (isOffErr(e)) noNet(go); else m.textContent = (e && e.message) || 'Could not save.'; }).then(function () { sv.disabled = false; });
          }
          needNet(go);
        });
      });
    }

    /* ---------- part 4 of 4 (was lines 8617-8708 of the main script) ---------- */
    /* Every time the account is switched (to Business or back to Personal) ALL business data is erased, so the next Business account starts empty: business details (name, username, email, address, link, about, category, links, social links, cover) and the Zanply Business settings (greeting, away message, open days, open 24 hours, open hours). */
    function bizResetDefaults() {
      try { localStorage.setItem('zaply_biz', JSON.stringify({ name: '', cat: '', addr: '', hours: '', greet: false, greetText: '', away: false, awayText: '', days: [], from: '', to: '', open24: false })); } catch (e) {}
      ['zaply_bizauto_since', 'zaply_bizauto_h', 'zaply_bizauto_g', 'zaply_bizauto_a'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
      return myProf().then(function (P0) {
        var B2 = { name: '', username: '', email: '', address: '', link: '', bio: '', cat: '', catOther: '', links: [], social: {}, cover: '', cover_url: '',
          greet: false, greetText: '', away: false, awayText: '', days: [], from: '', to: '', open24: false };
        return saveProfile(P0, { biz: B2 }).then(function (r) { mergeProfile(P0, r); });
      }).catch(function () {});
    }
    /* Switching between Personal and Business: a full-screen loader (5 s to Business, 4 s back to Personal), then "Switched successfully" or "Something went wrong" */
    function bizSwitch(to, after) {
      var back = to === 'personal', ms = back ? 4000 : 5000, ov = mk('div', 'zbsw'), ic = mk('div', 'sp'), tx = mk('div', 'tx', back ? 'Switching back to personal account..' : 'Switching...');
      ov.appendChild(ic); ov.appendChild(tx); document.body.appendChild(ov);
      var real = myProf().then(function (P) { return saveProfile(P, { acct: to }).then(function (r) { mergeProfile(P, r); }); })
        .then(function () { try { localStorage.setItem('zaply_acct_type', to); } catch (e) {} return bizResetDefaults().then(function () { return true; }); }, function () { return false; });
      var wait = new Promise(function (r) { setTimeout(r, ms); });
      Promise.all([real, wait]).then(function (a) {
        if (a[0]) {
          ic.className = 'ok'; ic.textContent = '\u2713'; tx.textContent = 'Switched successfully';
          setTimeout(function () { ov.remove(); if (after) after(); }, 1600);
        } else {
          ic.className = 'er'; ic.textContent = '!'; tx.textContent = 'Something went wrong';
          var again = mk('button', 'pr', 'Try again'), close = mk('button', '', 'Close');
          again.addEventListener('click', function () { ov.remove(); bizSwitch(to, after); }); close.addEventListener('click', function () { ov.remove(); });
          ov.appendChild(again); ov.appendChild(close);
        }
      });
    }
    function bizSection(w, head, paras, bullets) {
      w.appendChild(mk('h3', '', head));
      (paras || []).forEach(function (t) { w.appendChild(mk('p', '', t)); });
      if (bullets) { var ul = mk('ul'); bullets.forEach(function (b2) { var li = mk('li'); var bb = mk('b', '', b2[0]); li.appendChild(bb); li.appendChild(document.createTextNode(' ' + b2[1])); ul.appendChild(li); }); w.appendChild(ul); }
    }
    function openBusiness() {
      zOpenPage('Zanply Business', function (b) {
        var on = acctType() === 'business';
        if (!on) {
          var z = mk('div', 'zbz'); b.appendChild(z);
          z.appendChild(mk('h2', '', 'Zanply Business'));
          z.appendChild(mk('p', '', 'Zanply Business is a special account type for shops, services, brands and anyone who works with customers on Zanply. It turns your normal account into a professional business presence, so people can learn who you are, what you offer and when you are available, all inside the app they already use every day. Your chats, calls, groups and statuses keep working exactly as before. You simply get extra tools designed for doing business.'));
          bizSection(z, 'How it is used', [
            'Once you switch, your Profile gets business fields. Add your business name, what your business does, address, email, website and social links. Customers who message you will see your business name instead of your personal name, together with a clear Business Account label.',
            'Next, open Zanply Business to set up your messages and opening times. Turn on a greeting message to welcome new customers, turn on an away message for the times you are offline, and choose the days and hours you are open, or select Open 24 hours.',
            'Share your number with customers and let them chat with you directly. Use Status to show new products, offers and news.']);
          bizSection(z, 'Who is it for?', ['Small shops and online sellers, tailors and designers, restaurants and caterers, schools and tutors, freelancers, clinics, event planners and any service that talks to customers every day. If people often ask you about prices, availability or orders, Zanply Business will save you time.']);
          bizSection(z, 'Benefits', null, [
            ['A professional first impression.', 'Your business name, category, cover photo and links make your profile look trusted and complete.'],
            ['Faster replies without extra work.', 'The greeting message welcomes first-time customers instantly, and the away message lets people know you have received their message even when your app is closed.'],
            ['Clear opening times.', 'Customers can see your open days and hours, or that you are open 24 hours, so nobody is left guessing.'],
            ['Everything in one place.', 'Messages, voice and video calls, groups, channels and status all live in the same app, with no extra tools to learn.'],
            ['Room to grow.', 'You can also get the Zanply verification badge to show customers that your business is real.'],
            ['No lock-in.', 'You can switch back to a personal account whenever you like, and your chats stay safe.']]);
          bizSection(z, 'Tips to get the most from it', ['Fill in every field in your profile, write a short and clear description of what you do, set honest opening hours and keep your greeting friendly and short. A complete profile builds trust quickly and helps customers decide to buy.']);
          var sw = mk('button', 'primary cta', 'Switch to Business account'); sw.addEventListener('click', function () { bizSwitch('business', function () { closeOv(); setTimeout(openBusiness, 80); }); }); z.appendChild(sw);
          return;
        }
        var w = mk('div'); w.style.padding = '18px 20px 30px'; b.appendChild(w);
        var s = bizSet(); function sv() { lsSet('zaply_biz', s); }
        w.appendChild(mk('div', 'sub', 'Your business details are in Profile. Set your messages and opening times here.'));
        zswitchRow(w, 'Greeting message', 'Sent once, the first time a person messages you.', s.greet, function (v) { s.greet = v; sv(); });
        var g = zin('Hello! Thanks for contacting us.', 'text', 300); g.value = s.greetText || ''; g.addEventListener('input', function () { s.greetText = g.value; sv(); }); w.appendChild(g);
        zswitchRow(w, 'Away message', 'Sent whenever you are offline and your app is closed.', s.away, function (v) { s.away = v; sv(); });
        var a = zin('Thanks! We will reply soon.', 'text', 300); a.value = s.awayText || ''; a.addEventListener('input', function () { s.awayText = a.value; sv(); }); w.appendChild(a);
        zlbl(w, 'Open days'); var dr = mk('div', 'zdays'); s.days = s.days || [];
        ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(function (d) { var x = mk('button', 'zday' + (s.days.indexOf(d) > -1 ? ' on' : ''), d); x.addEventListener('click', function () { var i = s.days.indexOf(d); if (i > -1) s.days.splice(i, 1); else s.days.push(d); x.classList.toggle('on'); sv(); }); dr.appendChild(x); }); w.appendChild(dr);
        /* settings are saved on the phone and also sent to the server, so greeting and away messages work when the app is closed */
        var pushT = 0, sv0 = sv; sv = function () { sv0(); clearTimeout(pushT); pushT = setTimeout(function () { try { myProf().then(function (P0) { var B2 = JSON.parse(JSON.stringify(P0.biz || {})); B2.days = s.days || []; B2.from = s.from || ''; B2.to = s.to || ''; B2.open24 = !!s.open24; B2.greet = !!s.greet; B2.greetText = s.greetText || ''; B2.away = !!s.away; B2.awayText = s.awayText || ''; return saveProfile(P0, { biz: B2 }); }).catch(function () {}); } catch (e) {} }, 900); };
        if (s.greet || s.away) sv(); /* re-send the saved messages to the server once, so they work even if they were switched on before server sync existed */
        var hw = mk('div');
        zswitchRow(w, 'Open 24 hours', 'Customers will see that you are open all day.', s.open24, function (v) { s.open24 = v; hw.style.display = v ? 'none' : ''; sv(); });
        zlbl(hw, 'Open hours'); var hr = mk('div'); hr.style.cssText = 'display:flex;gap:10px;align-items:center';
        var f = zin('08:00', 'time'), t = zin('17:00', 'time'); f.value = s.from || ''; t.value = s.to || ''; f.addEventListener('input', function () { s.from = f.value; sv(); }); t.addEventListener('input', function () { s.to = t.value; sv(); });
        hr.appendChild(f); hr.appendChild(mk('span', '', 'to')); hr.appendChild(t); hw.appendChild(hr); w.appendChild(hw); hw.style.display = s.open24 ? 'none' : '';
        w.appendChild(mk('div', 'zfoot', 'The greeting is sent only the first time someone messages you. The away message is sent when you are offline and Zanply is closed. Open days and hours are shown on your business profile.'));
        var back = mk('button', '', 'Switch back to Personal account'); back.style.cssText = 'width:100%;margin-top:22px'; back.addEventListener('click', function () { bizSwitch('personal', function () { closeOv(); setTimeout(openBusiness, 80); }); }); w.appendChild(back);
      });
    }
    function zBusinessBind4() {
      zInjectCss('zbizcss', [
      '.zbsw{position:fixed;inset:0;z-index:99999;background:rgba(8,12,20,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;color:#fff;text-align:center;padding:24px}',
      '.zbsw .sp{width:52px;height:52px;border-radius:50%;border:4px solid rgba(255,255,255,.2);border-top-color:#21c063;animation:zbspin .9s linear infinite}',
      '.zbsw .ok{width:60px;height:60px;border-radius:50%;background:#21c063;display:flex;align-items:center;justify-content:center;font-size:34px;animation:zvPop .45s both}',
      '.zbsw .er{width:60px;height:60px;border-radius:50%;background:#e5484d;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:700;animation:zvPop .45s both}',
      '.zbsw .tx{font-size:18px;font-weight:600}',
      '.zbsw button{min-width:150px;padding:11px 18px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;font-size:15px;font-weight:600}',
      '.zbsw button.pr{background:#21c063;border-color:#21c063}',
      '@keyframes zbspin{to{transform:rotate(360deg)}}',
      '.zbz{padding:18px 20px 34px;line-height:1.55;font-size:15px}.zbz h2{margin:0 0 6px;font-size:22px}.zbz h3{margin:22px 0 8px;font-size:17px}.zbz p{margin:0 0 10px;opacity:.88}.zbz ul{margin:0 0 10px;padding-left:20px}.zbz li{margin:0 0 8px;opacity:.88}.zbz li b{opacity:1}',
      '.zbz .cta{width:100%;margin-top:22px}',
      '@keyframes zvPop{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}}'
    ].join('\n'));
    }
