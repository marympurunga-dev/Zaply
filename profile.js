/* profile.js - Profile: the Profile page (name, username, about, e-mail, phone, links, pet and person profiles, social accounts manager, profile photo sheet, camera and AI profile picture), plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zProfileBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== profile styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zProfileCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZPROFILE_CSS = [
String.raw`.prow{display:flex;align-items:flex-start;gap:16px;padding:14px 0;border-bottom:1px solid var(--border)}
    .prow:last-child{border-bottom:none}
    .prow svg{flex:none;width:24px;height:24px;margin-top:1px;color:#25d366}
    .prow div{flex:1;min-width:0}
    .prow b{display:block;font-size:17px;font-weight:600;word-break:break-word;white-space:pre-wrap}
    .prow b.none{color:var(--muted);font-weight:400}
    .prow small{display:block;margin-top:2px;color:var(--muted);font-size:13px}`
];
function zProfileCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-profile', n); s.textContent = ZPROFILE_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== profile code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 5 (was lines 7901-7911 of the main script) ---------- */
    var PETS;
    function petIcon(name) { for (var i = 0; i < PETS.length; i++) if (PETS[i][1] === name) return PETS[i][0]; return name ? '🐾' : ''; }
    function zProfileBind1() {
        /* ---- the 100 pets (picture + name) ---- */
      PETS = [['🐶','Dog'],['🐱','Cat'],['🐭','Mouse'],['🐹','Hamster'],['🐰','Rabbit'],['🦊','Fox'],['🐻','Bear'],['🐼','Panda'],['🐨','Koala'],['🐯','Tiger'],
      ['🦁','Lion'],['🐮','Cow'],['🐷','Pig'],['🐸','Frog'],['🐵','Monkey'],['🐔','Chicken'],['🐧','Penguin'],['🐦','Bird'],['🐤','Chick'],['🦆','Duck'],
      ['🦅','Eagle'],['🦉','Owl'],['🦇','Bat'],['🐺','Wolf'],['🐗','Boar'],['🐴','Horse'],['🦄','Unicorn'],['🐝','Bee'],['🐛','Caterpillar'],['🦋','Butterfly'],
      ['🐌','Snail'],['🐞','Ladybug'],['🐜','Ant'],['🦗','Cricket'],['🕷️','Spider'],['🦂','Scorpion'],['🐢','Turtle'],['🐍','Snake'],['🦎','Lizard'],['🦖','T-Rex'],
      ['🐙','Octopus'],['🦑','Squid'],['🦐','Shrimp'],['🦞','Lobster'],['🦀','Crab'],['🐡','Pufferfish'],['🐠','Tropical fish'],['🐟','Fish'],['🐬','Dolphin'],['🐳','Whale'],
      ['🦈','Shark'],['🐊','Crocodile'],['🐅','Tiger cub'],['🐆','Leopard'],['🦓','Zebra'],['🦍','Gorilla'],['🦧','Orangutan'],['🐘','Elephant'],['🦛','Hippo'],['🦏','Rhino'],
      ['🐪','Camel'],['🐫','Two-hump camel'],['🦒','Giraffe'],['🦘','Kangaroo'],['🐃','Buffalo'],['🐂','Ox'],['🐄','Dairy cow'],['🐎','Racehorse'],['🐖','Pig (large)'],['🐏','Ram'],
      ['🐑','Sheep'],['🦙','Llama'],['🐐','Goat'],['🦌','Deer'],['🐕','Dog (large)'],['🐩','Poodle'],['🦮','Guide dog'],['🐈','Cat (tabby)'],['🐓','Rooster'],['🦃','Turkey'],
      ['🦚','Peacock'],['🦜','Parrot'],['🦢','Swan'],['🦩','Flamingo'],['🕊️','Dove'],['🐇','Hare'],['🦝','Raccoon'],['🦨','Skunk'],['🦡','Badger'],['🦦','Otter'],
      ['🦥','Sloth'],['🐁','Rat'],['🐀','Field mouse'],['🐿️','Chipmunk'],['🦔','Hedgehog'],['🐾','Other pet'],['🦭','Seal'],['🪲','Beetle'],['🪱','Worm'],['🦫','Beaver']];
    }

    /* ---------- part 2 of 5 (was lines 7924-7927 of the main script) ---------- */
    var SOCIALS;
    function zProfileBind2() {
      SOCIALS = [['facebook','📘','Facebook'],['instagram','📸','Instagram'],['x','✖️','X (Twitter)'],['tiktok','🎵','TikTok'],['youtube','▶️','YouTube'],['linkedin','💼','LinkedIn'],['snapchat','👻','Snapchat'],['pinterest','📌','Pinterest'],
      ['reddit','👽','Reddit'],['telegram','✈️','Telegram'],['whatsapp','💬','WhatsApp'],['wechat','🟢','WeChat'],['threads','🧵','Threads'],['discord','🎮','Discord'],['twitch','📺','Twitch'],['tumblr','📝','Tumblr'],
      ['medium','✍️','Medium'],['github','🐙','GitHub'],['behance','🎨','Behance'],['dribbble','🏀','Dribbble'],['vimeo','🎬','Vimeo'],['soundcloud','☁️','SoundCloud'],['spotify','🎧','Spotify'],['line','🟩','LINE'],
      ['vk','🔵','VK'],['viber','📞','Viber'],['kakaotalk','💛','KakaoTalk'],['quora','❓','Quora'],['flickr','📷','Flickr'],['signal','🔒','Signal']];
    }

    /* ---------- part 3 of 5 (was lines 7985-8332 of the main script) ---------- */
    var DFIELDS, ZSM_BR, ZSM, ZSM_PLUS, ZSM_CLOSE, ZSM_DOWN;
    function fmtLinks(v) { return String(v || '').split(/\n/).filter(Boolean).join(', '); }
    function openDetails() {
      zOpenPage('Profile', function (b) {
        var P = cachedMyProf(), head = mk('div', 'zhead'), list = mk('div');
        b.classList.add('zprof'); b.appendChild(head); b.appendChild(list);
        var wrap = mk('div', 'zavw'), av = mk('div', 'zav'), cam = mk('button', 'zcam');
        cam.setAttribute('aria-label', 'Change profile photo'); cam.innerHTML = zico('cam'); wrap.appendChild(av); wrap.appendChild(cam); head.appendChild(wrap);
        function myName() { return P.name || (curUser && curUser.name) || nameOf(myPhone) || ''; }
        function paintAv() {
          var u = P.photo_url || PH[myPhone];
          if (u) { av.style.backgroundImage = 'url("' + u + '")'; av.style.backgroundSize = 'cover'; av.style.backgroundPosition = 'center'; av.textContent = ''; }
          else { av.style.backgroundImage = ''; av.textContent = (myName() || myPhone || '?').charAt(0).toUpperCase(); }
        }
        /* picture: gallery, selfie or the back camera */
        function mkIn(capture) { var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; if (capture) f.setAttribute('capture', capture); f.hidden = true; wrap.appendChild(f); f.addEventListener('click', function (e) { e.stopPropagation(); }); return f; }
        var fG = mkIn('');
        function picked(f) {
          var had = !!(P.photo_url || PH[myPhone]);
          function run() {
            wboard(function (d, close) {
              d.appendChild(mk('div', 'zspin')); var t = mk('div', '', had ? 'Updating profile picture' : 'Adding profile picture'); t.style.fontWeight = '600'; d.appendChild(t);
              var wait = new Promise(function (r) { setTimeout(r, 3000); });
              Promise.all([uploadAvatar(f), wait]).then(function (a) {
                var r = a[0]; P.photo_url = r.photo_url; PH[myPhone] = r.photo_url; try { localStorage.setItem('zaply_photos', JSON.stringify(PH)); } catch (e) {} cacheMyProf(P); paintAv();
                d.innerHTML = ''; var ck = mk('div', '', '\u2714'); ck.style.cssText = 'font-size:34px;color:#128c7e;margin-bottom:6px'; d.appendChild(ck);
                var tt = mk('div', '', had ? 'Profile picture updated successfully' : 'Profile picture added successfully'); tt.style.cssText = 'font-weight:600;color:#000'; d.appendChild(tt);
                setTimeout(close, 1800);
              }).catch(function (e) { close(); if (isOffErr(e) || !navigator.onLine) noNet(run); else toast((e && e.message) || 'Could not upload the picture'); });
            });
          }
          needNet(run);
        }
        [fG].forEach(function (f) { f.addEventListener('change', function () { var x = f.files && f.files[0]; f.value = ''; if (x) picked(x); }); });
        function removePhoto() {
          needNet(function run() {
            wboard(function (d, close) {
              d.appendChild(mk('div', 'zspin')); var t = mk('div', '', 'Removing profile picture'); t.style.fontWeight = '600'; d.appendChild(t);
              Promise.all([chatCall('profile_photo_delete', {}), new Promise(function (r) { setTimeout(r, 1500); })]).then(function () {
                P.photo_url = ''; delete PH[myPhone]; try { localStorage.setItem('zaply_photos', JSON.stringify(PH)); } catch (e) {} cacheMyProf(P); paintAv();
                d.innerHTML = ''; var tt = mk('div', '', 'Profile picture removed'); tt.style.cssText = 'font-weight:600;color:#000'; d.appendChild(tt); setTimeout(close, 1500);
              }).catch(function (e) { close(); if (isOffErr(e) || !navigator.onLine) noNet(run); else toast((e && e.message) || 'Could not remove the picture'); });
            });
          });
        }
        wrap.addEventListener('click', function () {
          photoSheet({ has: function () { return !!(P.photo_url || PH[myPhone]); }, del: removePhoto, gallery: function () { fG.click(); }, camera: function () { openCamera(picked); }, ai: function () { openAiPic(picked); } });
        });
        function row(card, icon, label, val, empty, fn, extra, locked) {
          var r = mk('button', 'zir'), t = mk('div', 'zt'), l = mk('div', 'zl', label), v = mk('div', 'zv', val || empty);
          if (!val) v.classList.add('empty'); if (extra) { var x = mk('span', 'zok', extra); v.appendChild(x); }
          t.appendChild(l); t.appendChild(v); r.innerHTML = zico(icon); r.appendChild(t);
          if (!locked) { var c = mk('span'); c.innerHTML = zico('next'); c.style.opacity = '.45'; r.appendChild(c); r.addEventListener('click', fn); } else r.style.cursor = 'default';
          card.appendChild(r);
        }
        function after() { var c = cachedMyProf(); for (var k in c) P[k] = c[k]; render(); paintAv(); }
        function edit(f) { return function () { fieldPage(f, P, after); }; }
        function render() {
          list.innerHTML = '';
          var isBiz = acctType() === 'business', c = mk('div', 'zcard'), D = DFIELDS, ct = countryOf(myPhone);
          row(c, 'person', 'Name', myName(), 'Your name', edit(D.name));
          row(c, 'info', 'About', P.bio, 'About you', edit(D.bio));
          row(c, 'at', 'Username', P.username ? '@' + P.username : '', '@username', edit(D.username));
          row(c, 'phone', 'Phone', myPhone || '', '', function () { phonePage(P); });
          if (ct) row(c, 'pin', 'Country', flag(ct.iso) + '  ' + ct.name, '', null, '', true);
          row(c, 'mail', 'Email', P.email, 'name@email.com', function () { emailPage(P, after); }, P.email ? 'Verified' : '');
          row(c, 'cake', 'Birthday', fmtBday(P.birthday), 'DD/MM/YYYY', edit(D.birthday));
          row(c, 'paw', 'Pet', P.pet ? petIcon(P.pet) + '  ' + P.pet : '', 'Pet', edit(D.pet));
          row(c, 'link', 'Links', fmtLinks(P.links), 'http://url.com', edit(D.links));
          if (!isBiz) { var nsoc = Object.keys(P.social || {}).length; row(c, 'person', 'Social media links', nsoc ? nsoc + ' added' : '', 'Add social media links', function () { socialPage(P, after); }); }
          if (!isBiz) list.appendChild(c);
          if (isBiz) {
            var B = P.biz || {}, cb = mk('div', 'zcard'); cb.appendChild(mk('div', 'zsec', 'Business profile'));
            row(cb, 'phone', 'Phone', myPhone || '', '', function () { phonePage(P); }); if (ct) row(cb, 'pin', 'Country', flag(ct.iso) + '  ' + ct.name, '', null, '', true);
            function br(icon, label, val, empty, key) { row(cb, icon, label, val, empty, function () { bizPage(key, P, after); }); }
            br('brief', 'Business name', B.name, 'Add business name', 'name'); br('at', 'Business username', B.username ? '@' + B.username : '', 'Add business username', 'username');
            br('mail', 'Business email', B.email, 'info@business.com', 'email'); br('pin', 'Business address', B.address, 'Add business address', 'address');
            br('link', 'Business link', B.link, 'Add business link', 'link'); br('info', 'What does the business do', B.bio, 'Explain what your business does', 'bio');
            br('link', 'Links', (B.links || []).join(', '), 'Add up to 5 links', 'links'); br('person', 'Social media links', Object.keys(B.social || {}).length ? Object.keys(B.social).length + ' added' : '', 'Add social media links', 'social');
            list.appendChild(cb);
          }
        }
        paintAv(); render();
        myProf().then(function (p) { P = p; cacheMyProf(P); paintAv(); render(); }).catch(function () {});
      });
    }
    function zsmEsc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function zsmBy(k) { for (var i = 0; i < ZSM.length; i++) if (ZSM[i].k === k) return ZSM[i]; return null; }
    function zsmTile(p) {
      var o = ZSM_BR[p.b];
      if (o) return '<span class="zsm-bi' + (p.b === 'wc' || p.b === 'dc' || p.b === 'sp' ? ' big' : '') + '" style="background:' + o[0] + ';color:' + (o[2] || (p.b === 'sc' ? '#000' : '#fff')) + '"><svg viewBox="0 0 24 24" fill="currentColor"><path d="' + o[1] + '"/></svg></span>';
      return '<span class="zsm-bi" style="background:' + (p.c || '#667') + ';color:' + (p.f || '#fff') + '">' + zsmEsc(p.m || p.n.charAt(0)) + '</span>';
    }
    function zsmShort(v) { return String(v || '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, ''); }
    function zsmHandle(p, v) {
      var t = zsmShort(v);
      if (p.u && t.toLowerCase().indexOf(p.u.toLowerCase()) === 0) t = t.slice(p.u.length);
      return p.t === 'phone' && /^\d+$/.test(t) ? '+' + t : t;
    }
    function zsmLabel(p) { return 'Link'; }
    function zsmHint(p) { return 'Enter link'; }
    /* turns what the person typed (a username, a number or a pasted link) into the value we store */
    function zsmBuild(p, raw) {
      var v = String(raw || '').trim();
      if (!v) return { err: 'Enter a link.' };
      if (/^https?:\/\//i.test(v) || /^[\w-]+(\.[\w-]+)+\/\S+/.test(v)) return { value: /^https?:\/\//i.test(v) ? v : 'https://' + v, show: zsmShort(v) };
      if (p.t === 'phone') {
        var d = v.replace(/\D/g, '');
        if (d.length < 7 || d.length > 15) return { err: 'Enter a valid link.' };
        return p.k === 'whatsapp' ? { value: 'https://wa.me/' + d, show: 'wa.me/' + d } : { value: '+' + d, show: '+' + d };
      }
      var h = v.replace(/^@+/, '').replace(/\s+/g, '');
      if (!h) return { err: 'Enter a valid link.' };
      if (p.t === 'raw') return h.length > 80 ? { err: 'That is too long.' } : { value: h, show: h };
      if (!/^[\w.\-~%]+$/.test(h)) return { err: 'Enter a valid link.' };
      if (h.length > 100) return { err: 'That is too long.' };
      return { value: 'https://' + p.u + h, show: p.u + h };
    }
    function zsmCss() {
      if (document.getElementById('zsmCss')) return;
      var st = document.createElement('style'); st.id = 'zsmCss';
      st.textContent =
        '.zsm{padding:4px 16px 8px}.zsm-h{margin:20px 4px 8px;font-size:12.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
        '.zsm-card{background:var(--card);border:1px solid var(--border);border-radius:16px;overflow:hidden}' +
        '.zsm-row{display:flex;align-items:center;gap:14px;width:100%;padding:12px 14px;border:0;border-radius:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}' +
        '.zsm-row+.zsm-row{border-top:1px solid var(--border)}.zsm-row:active{background:rgba(127,127,127,.12)}' +
        '.zsm-bi{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex:none;font-weight:800;font-size:17px;letter-spacing:-.3px}.zsm-bi svg{width:24px;height:24px}.zsm-bi.big svg{width:31px;height:31px}' +
        '.zsm-tx{flex:1;min-width:0}.zsm-tx b{display:block;font-size:16px;font-weight:600}.zsm-tx small{display:block;font-size:13.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
        '.zsm-x{flex:none;width:34px;height:34px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--muted);display:flex;align-items:center;justify-content:center}.zsm-x:active{background:rgba(127,127,127,.2)}' +
        '.zsm-add{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:16px;padding:14px;border-radius:14px;border:1px solid var(--border);background:var(--card);color:var(--acc,#21c063);font:inherit;font-size:16px;font-weight:600;cursor:pointer}' +
        '.zsm-add svg{width:20px;height:20px}' +
        '.zsm-bar{position:sticky;bottom:0;padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));background:var(--bg);border-top:1px solid var(--border)}' +
        '.zsm-save{width:100%;padding:14px;border:0;border-radius:999px;background:var(--acc,#21c063);color:#06140c;font:inherit;font-size:16px;font-weight:700;cursor:pointer}.zsm-save:disabled{background:var(--card);color:var(--muted);box-shadow:inset 0 0 0 1px var(--border);cursor:default}' +
        '.zsm-bg{position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.55);display:flex;align-items:flex-end}' +
        '.zsm-sheet{width:100%;max-height:86vh;display:flex;flex-direction:column;background:var(--card);color:var(--text);border-radius:24px 24px 0 0;padding:8px 0 calc(10px + env(safe-area-inset-bottom,0px));animation:zsmup .22s ease both}@keyframes zsmup{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}' +
        '.zsm-grab{width:40px;height:4px;border-radius:3px;background:rgba(128,128,128,.5);margin:4px auto 6px}' +
        '.zsm-sh{display:flex;align-items:center;padding:8px 16px}.zsm-sh b{flex:1;font-size:18px}.zsm-sh button{border:0;background:transparent;color:inherit;padding:6px;display:flex}' +
        '.zsm-q{margin:4px 16px 8px;width:calc(100% - 32px)}' +
        '.zsm-list{overflow-y:auto;padding:0 6px}.zsm-opt{display:flex;align-items:center;gap:16px;width:100%;padding:10px 12px;border:0;border-radius:12px;background:transparent;color:inherit;font:inherit;font-size:16px;font-weight:500;text-align:left;cursor:pointer}.zsm-opt:active{background:rgba(127,127,127,.14)}' +
        '.zsm-opt[disabled]{opacity:.5;cursor:default}.zsm-opt span.s{margin-left:auto;font-size:13px;color:var(--muted);font-weight:500}' +
        '.zsm-none{padding:24px;text-align:center;color:var(--muted)}' +
        '.zsm-f{padding:16px}.zsm-plat{display:flex;align-items:center;gap:14px;width:100%;padding:12px 14px;border:1px solid var(--border);border-radius:14px;background:var(--card);color:inherit;font:inherit;text-align:left}.zsm-plat .zsm-tx small{font-size:12.5px}' +
        '.zsm-lb{margin:20px 4px 8px;font-size:14px;color:var(--muted);font-weight:600}.zsm-prev{margin:10px 4px 0;font-size:13.5px;color:var(--muted);word-break:break-all;min-height:20px}.zsm-prev b{color:var(--text);font-weight:600}' +
        '.zsm-rm{display:block;width:100%;margin-top:28px;padding:13px;border:1px solid rgba(229,57,53,.45);border-radius:14px;background:transparent;color:#e53935;font:inherit;font-size:15px;font-weight:600;cursor:pointer}' +
        '.zsm-next{margin-left:auto;padding:6px 8px!important;font-size:16px;font-weight:700;color:var(--acc,#21c063)!important}.zsm-next:disabled{color:var(--muted)!important;opacity:.6}';
      document.head.appendChild(st);
    }
    /* screen 2: bottom sheet with every platform and its icon */
    function zsmPicker(taken, onPick) {
      var bg = mk('div', 'zsm-bg'), sh = mk('div', 'zsm-sheet'), list = mk('div', 'zsm-list');
      function close() { bg.remove(); }
      bg.addEventListener('click', function (e) { if (e.target === bg) close(); });
      sh.appendChild(mk('div', 'zsm-grab'));
      var h = mk('div', 'zsm-sh'), x = mk('button'); h.appendChild(mk('b', '', 'Select platform')); x.innerHTML = ZSM_CLOSE; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', close); h.appendChild(x); sh.appendChild(h);
      var q = zin('Search platforms', 'search', 30); q.className = 'zin zsm-q'; q.setAttribute('autocomplete', 'off'); sh.appendChild(q); sh.appendChild(list);
      function paint() {
        list.innerHTML = ''; var t = q.value.toLowerCase().trim(), n = 0;
        ZSM.forEach(function (p) {
          if (t && p.n.toLowerCase().indexOf(t) < 0) return; n++;
          var b = mk('button', 'zsm-opt'), has = !!(taken && taken[p.k]);
          b.innerHTML = zsmTile(p) + '<span>' + zsmEsc(p.n) + '</span>' + (has ? '<span class="s">Added</span>' : '');
          if (has) b.disabled = true; else b.addEventListener('click', function () { close(); onPick(p); });
          list.appendChild(b);
        });
        if (!n) list.appendChild(mk('div', 'zsm-none', 'No platform found.'));
      }
      q.addEventListener('input', paint); paint(); bg.appendChild(sh); document.body.appendChild(bg);
    }
    /* screen 3: username / number entry for the chosen platform (also used to edit or remove a link) */
    function zsmEntry(draft, p0, editing, rerender) {
      var p = p0, inp, form, nxt, prev, err;
      zOpenPage('Social media', function (b) {
        var hd = b.parentNode.querySelector('.zpg-h'); nxt = mk('button', 'zsm-next', editing ? 'Done' : 'Add'); nxt.disabled = true; hd.appendChild(nxt);
        form = mk('div', 'zsm-f'); b.appendChild(form);
        function draw(keep) {
          form.innerHTML = '';
          var pb = mk('button', 'zsm-plat'); pb.innerHTML = zsmTile(p) + '<span class="zsm-tx"><small>Platform</small><b>' + zsmEsc(p.n) + '</b></span>' + (editing ? '' : ZSM_DOWN);
          if (editing) pb.style.cursor = 'default'; else pb.addEventListener('click', function () { var cur = inp ? inp.value : ''; zsmPicker(draft, function (np) { p = np; draw(''); }); });
          form.appendChild(pb);
          form.appendChild(mk('div', 'zsm-lb', zsmLabel(p)));
          inp = zin(zsmHint(p), 'text', 300); inp.setAttribute('autocapitalize', 'none'); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('autocorrect', 'off'); inp.setAttribute('spellcheck', 'false');
          inp.setAttribute('inputmode', 'url');
          inp.value = keep != null ? keep : (editing && draft[p.k] ? draft[p.k] : '');
          form.appendChild(inp);
          prev = mk('div', 'zsm-prev'); form.appendChild(prev); err = mk('div', 'zerr'); form.appendChild(err);
          if (editing) { var rm = mk('button', 'zsm-rm', 'Remove link'); rm.addEventListener('click', function () { delete draft[p.k]; rerender(); closeOv(); }); form.appendChild(rm); }
          inp.addEventListener('input', check); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (!nxt.disabled) nxt.click(); } });
          check(); setTimeout(function () { try { inp.focus(); } catch (e) {} }, 350);
        }
        function check() {
          var r = zsmBuild(p, inp.value); err.textContent = '';
          nxt.disabled = !!r.err;
          prev.innerHTML = r.err ? '' : 'Saved as <b>' + zsmEsc(r.show) + '</b>';
        }
        nxt.addEventListener('click', function () {
          var r = zsmBuild(p, inp.value); if (r.err) { err.textContent = r.err; return; }
          draft[p.k] = r.value; rerender(); closeOv();
        });
        draw(null);
      });
    }
    /* screen 1: the landing page. mode 'me' = personal profile, 'biz' = business profile */
    function socialManager(P, mode, done) {
      zsmCss();
      var src = mode === 'biz' ? ((P.biz && P.biz.social) || {}) : (P.social || {}), draft = {}, body, sv, msg;
      for (var k in src) if (src[k] && zsmBy(k)) draft[k] = src[k];
      function sig(o) { return JSON.stringify(Object.keys(o).sort().map(function (x) { return [x, o[x]]; })); }
      var orig = sig(draft);
      function render() {
        body.innerHTML = '';
        var wrap = mk('div', 'zsm'), keys = ZSM.filter(function (p) { return draft[p.k]; }), extra = Object.keys(draft).filter(function (x) { return !zsmBy(x); });
        wrap.style.flex = '1';
        if (keys.length || extra.length) {
          wrap.appendChild(mk('div', 'zsm-h', 'Links on your profile'));
          var card = mk('div', 'zsm-card');
          keys.forEach(function (p) {
            var r = mk('div', 'zsm-row'), x = mk('button', 'zsm-x');
            r.setAttribute('role', 'button'); r.tabIndex = 0;
            r.innerHTML = zsmTile(p) + '<span class="zsm-tx"><b>' + zsmEsc(p.n) + '</b><small>' + zsmEsc(zsmHandle(p, draft[p.k])) + '</small></span>';
            x.innerHTML = ZSM_CLOSE; x.setAttribute('aria-label', 'Remove ' + p.n);
            x.addEventListener('click', function (e) { e.stopPropagation(); delete draft[p.k]; render(); });
            r.appendChild(x); r.addEventListener('click', function () { zsmEntry(draft, p, true, render); });
            card.appendChild(r);
          });
          wrap.appendChild(card);
        }
        var add = mk('button', 'zsm-add'); add.innerHTML = ZSM_PLUS + '<span>Add social link</span>';
        add.addEventListener('click', function () { zsmPicker(draft, function (p) { zsmEntry(draft, p, false, render); }); });
        wrap.appendChild(add); body.appendChild(wrap);
        var bar = mk('div', 'zsm-bar'); msg = mk('div', 'zerr'); msg.style.textAlign = 'center'; bar.appendChild(msg);
        sv = mk('button', 'zsm-save', 'Save'); sv.disabled = sig(draft) === orig; bar.appendChild(sv); body.appendChild(bar);
        sv.addEventListener('click', function () {
          msg.textContent = '';
          function go() {
            sv.disabled = true;
            var ex;
            if (mode === 'biz') { var B = JSON.parse(JSON.stringify(P.biz || {})); B.links = B.links || []; B.social = draft; ex = { biz: B }; } else ex = { social: draft };
            saveProfile(P, ex).then(function (r) { mergeProfile(P, r); if (mode !== 'biz' && !(r && r.profile && r.profile.social)) { P.social = draft; cacheMyProf(P); } toast('Saved', true); done(); closeOv(); })
              .catch(function (e) { if (isOffErr(e)) noNet(go); else { msg.textContent = (e && e.message) || 'Could not save.'; sv.disabled = false; } });
          }
          needNet(go);
        });
      }
      zOpenPage('Social media', function (b) { body = b; b.style.display = 'flex'; b.style.flexDirection = 'column'; b.style.padding = '0'; render(); });
    }
    function socialPage(P, done) { socialManager(P, 'me', done); }
    /* one edit page per field, each with its own placeholder and a Save button */
    function fieldPage(f, P, done) {
      zOpenPage(f.t, function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
        var m = mk('div', 'zerr'), sv = mk('button', 'primary', 'Save'), getVal, ready = function () { return true; };
        var cur = f.k === 'name' ? (P.name || (curUser && curUser.name) || '') : (P[f.k] || '');
        if (f.k === 'name') {
          w.appendChild(mk('div', 'sub', 'Letters only, up to 40.'));
          var i1 = zin('Your name', 'text', 40); i1.value = capName(cur); i1.setAttribute('autocapitalize', 'words'); w.appendChild(i1);
          i1.addEventListener('input', function () { var v = capName(i1.value); if (Array.from(v).length > 40) v = Array.from(v).slice(0, 40).join(''); i1.value = v; });
          getVal = function () { return i1.value.trim(); }; ready = function () { if (!getVal()) { m.textContent = 'Enter your name using letters only.'; return false; } return true; };
          setTimeout(function () { i1.focus(); }, 80);
        } else if (f.k === 'username') {
          w.appendChild(mk('div', 'sub', 'Letters, numbers and dots only (3 to 30).'));
          var row = mk('div'); row.style.cssText = 'display:flex;align-items:center;gap:6px'; var at = mk('span', '', ''); at.style.display = 'none';
          var i2 = zin('@username', 'text', 30); i2.value = cur; i2.setAttribute('autocapitalize', 'none'); i2.setAttribute('autocomplete', 'off'); row.appendChild(at); row.appendChild(i2); w.appendChild(row);
          var linkBox = mk('div'); linkBox.style.cssText = 'margin:8px 0;font-size:14px'; w.appendChild(linkBox); var chips = mk('div', 'zchips'); w.appendChild(chips);
          var ok = !!cur, timer = 0, seq = 0;
          function paintLink() { linkBox.innerHTML = ''; var v = i2.value; if (!v) return; var a = mk('a', 'zblue', appLink(v)); a.href = '#'; a.addEventListener('click', function (e) { e.preventDefault(); copyText(appLink(i2.value), 'Link copied'); }); linkBox.appendChild(a); }
          function check() {
            var v = i2.value; chips.innerHTML = ''; m.textContent = ''; i2.classList.remove('bad'); ok = false;
            if (v.length < 3) return; if (v === (P.username || '')) { ok = true; return; }
            if (!navigator.onLine) { return; } var me = ++seq;
            chatCall('username_check', { username: v }).then(function (r) {
              if (me !== seq) return; ok = !!r.available; if (r.available) return;
              i2.classList.add('bad'); m.textContent = 'Username already taken. Try one of these:';
              (r.suggestions || []).slice(0, 5).forEach(function (s) { var c = mk('button', 'zchip', '@' + s); c.addEventListener('click', function () { i2.value = s; paintLink(); check(); }); chips.appendChild(c); });
            }).catch(function () {});
          }
          i2.addEventListener('input', function () { i2.value = i2.value.replace(/^@/, '').replace(/[^a-zA-Z0-9.]/g, '').toLowerCase(); paintLink(); clearTimeout(timer); timer = setTimeout(check, 600); });
          paintLink(); getVal = function () { return i2.value.trim(); };
          ready = function () { var v = getVal(); if (v && !/^[a-z0-9.]{3,30}$/.test(v)) { m.textContent = 'Username must be 3 to 30 letters, numbers or dots.'; return false; } if (v && i2.classList.contains('bad')) return false; return true; };
          setTimeout(function () { i2.focus(); }, 80);
        } else if (f.k === 'bio') {
          var ta = mk('textarea', 'zin'); ta.rows = 4; ta.placeholder = 'About you'; ta.value = Array.from(cur).slice(0, 114).join(''); w.appendChild(ta);
          var cnt = mk('div', 'sub'); cnt.style.textAlign = 'right'; w.appendChild(cnt);
          function pc() { var a = Array.from(ta.value); if (a.length > 114) { ta.value = a.slice(0, 114).join(''); a = a.slice(0, 114); } cnt.textContent = a.length + '/114'; } ta.addEventListener('input', pc); pc();
          getVal = function () { return ta.value.trim(); }; setTimeout(function () { ta.focus(); }, 80);
        } else if (f.k === 'birthday') {
          w.appendChild(mk('div', 'sub', 'Type your birthday: day / month / year.'));
          var dr = mk('div', 'zdate'), dd = zin('DD', 'text', 2), mm = zin('MM', 'text', 2), yy = zin('YYYY', 'text', 4);
          [dd, mm, yy].forEach(function (x) { x.inputMode = 'numeric'; dr.appendChild(x); x.addEventListener('input', function () { x.value = x.value.replace(/\D/g, ''); }); });
          dd.addEventListener('input', function () { if (dd.value.length === 2) mm.focus(); }); mm.addEventListener('input', function () { if (mm.value.length === 2) yy.focus(); });
          if (/^\d{4}-\d{2}-\d{2}$/.test(cur)) { yy.value = cur.slice(0, 4); mm.value = cur.slice(5, 7); dd.value = cur.slice(8, 10); } w.appendChild(dr);
          getVal = function () { return dd.value || mm.value || yy.value ? yy.value + '-' + ('0' + mm.value).slice(-2) + '-' + ('0' + dd.value).slice(-2) : ''; };
          ready = function () {
            if (!getVal()) return true; var d = +dd.value, mo = +mm.value, y = +yy.value, t = new Date(Date.UTC(y, mo - 1, d));
            if (yy.value.length !== 4 || !mo || !d || t.getUTCFullYear() !== y || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d || t > new Date() || y < 1900) { m.textContent = 'Enter a real date, for example 22 / 12 / 2005.'; return false; } return true;
          };
          setTimeout(function () { dd.focus(); }, 80);
        } else if (f.k === 'pet') {
          var sel = cur, grid = mk('div', 'zpets');
          function pg() { grid.innerHTML = ''; PETS.forEach(function (p) { var c = mk('button', 'zpet' + (sel === p[1] ? ' on' : '')); c.appendChild(mk('span', '', p[0])); c.appendChild(mk('div', '', p[1])); c.addEventListener('click', function () { sel = p[1]; pg(); }); grid.appendChild(c); }); }
          pg(); w.appendChild(mk('div', 'sub', 'Choose your pet.')); w.appendChild(grid); getVal = function () { return sel; };
        } else if (f.k === 'links') {
          w.appendChild(mk('div', 'sub', 'Add up to 3 links.')); var ins = [], have = String(cur).split(/\n/).filter(Boolean);
          for (var n = 0; n < 3; n++) { var li = zin('http://url.com', 'url', 200); li.value = have[n] || ''; li.style.marginTop = '10px'; li.setAttribute('autocapitalize', 'none'); ins.push(li); w.appendChild(li); }
          getVal = function () { return ins.map(function (x) { return x.value.trim(); }).filter(Boolean).join('\n'); };
        }
        w.appendChild(m); sv.style.marginTop = '12px'; w.appendChild(sv);
        sv.addEventListener('click', function () {
          m.textContent = ''; if (!ready()) return;
          function go() {
            var v = getVal(); sv.disabled = true;
            saveProfile(P, (function () { var o = {}; o[f.k] = v; return o; })()).then(function (r) {
              mergeProfile(P, r);
              if (f.k === 'name' && r.profile && r.profile.name) { try { if (curUser) curUser.name = r.profile.name; var cu = JSON.parse(localStorage.getItem('zaply_user') || '{}'); cu.name = r.profile.name; localStorage.setItem('zaply_user', JSON.stringify(cu)); localStorage.setItem('zaply_name_' + myPhone, r.profile.name); } catch (e) {} }
              toast('Saved', true); done(); closeOv();
            }).catch(function (e) { if (isOffErr(e)) noNet(go); else m.textContent = (e && e.message) || 'Could not save.'; }).then(function () { sv.disabled = false; });
          }
          needNet(go);
        });
      });
    }
    function zProfileBind3() {
        /* =============================== MY PROFILE =============================== */
      DFIELDS = {
      name: { k: 'name', t: 'Name', ph: 'Your name' }, username: { k: 'username', t: 'Username', ph: 'Reserve username' }, bio: { k: 'bio', t: 'About', ph: 'About you' },
      email: { k: 'email', t: 'Email', ph: 'Add email' }, birthday: { k: 'birthday', t: 'Birthday', ph: 'Add birthday' }, pet: { k: 'pet', t: 'Pet', ph: 'Add pet' }, links: { k: 'links', t: 'Links', ph: 'Add links' }
    };
        /* =============================== SOCIAL MEDIA LINKS (personal + business) ===============================
       Screen 1: your added links + Add button.  Screen 2: platform picker sheet.  Screen 3: username / number entry. */
      ZSM_BR = {"wa": ["#25D366", "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-1.4-.7-2.4-1.3-3.3-2.9-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.7.8-1 1.600-1 2.600.1 1.200.6 2.300 1.300 3.200 1.300 1.700 3 3 5.200 3.800 1.900.7 2.600.6 3.500.5.700-.1 1.800-.7 2-1.400.3-.7.3-1.300.2-1.400-.1-.1-.3-.2-.6-.3z"], "fb": ["#1877F2", "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"], "ig": ["linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)", "M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.2-3.2a1.2 1.2 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400z"], "tt": ["#000000", "M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 0 1-2.59-2.59 2.59 2.59 0 0 1 2.59-2.59c.27 0 .53.04.77.12V9.68a5.7 5.7 0 0 0-.77-.05A5.68 5.68 0 0 0 4.18 15.3a5.68 5.68 0 0 0 5.68 5.68 5.68 5.68 0 0 0 5.68-5.68V9.01a7.35 7.35 0 0 0 4.28 1.37V7.3a4.3 4.3 0 0 1-3.22-1.48z"], "tg": ["#2AABEE", "M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z"], "x": ["#000000", "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"], "yt": ["#FF0000", "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.500 3.600 12 3.600 12 3.600s-7.500 0-9.400.5A3 3 0 0 0 .5 6.200C0 8.100 0 12 0 12s0 3.900.5 5.800a3 3 0 0 0 2.100 2.100c1.900.5 9.400.5 9.400.5s7.500 0 9.400-.5a3 3 0 0 0 2.100-2.100c.5-1.900.5-5.800.5-5.800s0-3.900-.5-5.800zM9.600 15.600V8.400l6.200 3.600-6.200 3.600z"], "li": ["#0A66C2", "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452z"], "sc": ["#FFFC00", "M12 2c3 0 5 2.2 5 5v2.500c.3.200.8.300 1.300.300.400 0 .700.500.400.900-.4.500-1.100.800-1.800 1 .600 1.400 1.700 2.400 3.100 2.800.400.100.400.700 0 .900-.6.300-1.300.500-2 .600-.1.400-.3.800-.5 1.200-.2.400-.6.400-1.100.300-.7-.2-1.300-.200-2 .100-.800.400-1.400 1.200-2.400 1.200s-1.600-.8-2.400-1.200c-.700-.3-1.300-.3-2-.1-.500.100-.900.100-1.100-.3-.2-.4-.4-.8-.5-1.200-.7-.1-1.400-.3-2-.6-.4-.2-.4-.8 0-.9 1.400-.4 2.500-1.400 3.100-2.800-.700-.2-1.400-.5-1.800-1-.3-.4 0-.9.400-.9.500 0 1-.1 1.300-.3V7c0-2.800 2-5 5-5z"], "wc": ["#07C160", "M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z"], "dc": ["#5865F2", "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"], "sp": ["#000000", "M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z", "#1ED760"]};
      ZSM = [
      { k: 'instagram', n: 'Instagram', b: 'ig', u: 'instagram.com/', t: 'user' },
      { k: 'whatsapp', n: 'WhatsApp', b: 'wa', u: 'wa.me/', t: 'phone' },
      { k: 'facebook', n: 'Facebook', b: 'fb', u: 'facebook.com/', t: 'user' },
      { k: 'tiktok', n: 'TikTok', b: 'tt', u: 'tiktok.com/@', t: 'user' },
      { k: 'youtube', n: 'YouTube', b: 'yt', u: 'youtube.com/@', t: 'user' },
      { k: 'x', n: 'X', b: 'x', u: 'x.com/', t: 'user' },
      { k: 'telegram', n: 'Telegram', b: 'tg', u: 't.me/', t: 'user' },
      { k: 'linkedin', n: 'LinkedIn', b: 'li', u: 'linkedin.com/in/', t: 'user' },
      { k: 'snapchat', n: 'Snapchat', b: 'sc', u: 'snapchat.com/add/', t: 'user' },
      { k: 'spotify', n: 'Spotify', b: 'sp', u: 'open.spotify.com/user/', t: 'user' },
      { k: 'discord', n: 'Discord', b: 'dc', u: '', t: 'raw' },
      { k: 'wechat', n: 'WeChat', b: 'wc', u: '', t: 'raw' }
    ];
      ZSM_PLUS = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>';
      ZSM_CLOSE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>';
      ZSM_DOWN = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" style="flex:none;opacity:.7"><path d="M7 10l5 5 5-5z"/></svg>';
    }

    /* ---------- part 4 of 5 (was lines 8377-8445 of the main script) ---------- */
    /* =============================== SOMEONE ELSE'S PROFILE =============================== */
    function linkRow(icon, label, urls) {
      var r = mk('div', 'prow'); r.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="' + PIC[icon] + '"/></svg>';
      var box = mk('div'), b = mk('b', urls.length ? '' : 'none'); if (!urls.length) b.textContent = 'Not added'; else urls.forEach(function (u, i) { if (i) b.appendChild(document.createElement('br')); b.appendChild(blueLink(u)); });
      box.appendChild(b); box.appendChild(mk('small', '', label)); r.appendChild(box); return r;
    }
    function renderProfileRows(phone, p) {
      var card = $('pvCard'); card.innerHTML = '';
      var nm = $('pvName'), badge = $('pvBiz'), phEl = $('pvPhone');
      if (badge) badge.style.display = 'none'; /* the "Business Account" notice is a row at the bottom of the card, like WhatsApp */
      if (!phEl && nm) { phEl = mk('div'); phEl.id = 'pvPhone'; phEl.style.cssText = 'text-align:center;color:var(--muted);font-size:17px;margin-top:4px'; nm.parentNode.insertBefore(phEl, nm.nextSibling); }
      var biz = p.acct === 'business';
      if (phEl) phEl.style.display = 'none'; /* the business phone number is a row near the bottom of the card, not in the header */
      function proRow(icon, node, label) {
        var r = mk('div', 'prow'); r.innerHTML = icon === 'clock' ? BIZ_IC.clock : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="' + PIC[icon] + '"/></svg>';
        var bx = mk('div'), b = mk('b'); if (typeof node === 'string') b.textContent = node; else b.appendChild(node);
        bx.appendChild(b); if (label) bx.appendChild(mk('small', '', label)); r.appendChild(bx); return r;
      }
      function blueHref(href, text) { var a = mk('a', 'zblue', text); a.href = href; if (!/^mailto:/i.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } return a; }
      var add = function (el, has) { if (has) card.appendChild(el); };
      if (!biz) {
        /* personal account: bio, links, social media (added by the wrapper below), pets. Only what was added is shown */
        var bio = String(p.bio || '').trim(), pl = String(p.links || '').split(/\n/).map(function (x) { return x.trim(); }).filter(Boolean);
        add(profRow('info', bio, 'About'), !!bio);
        add(linkRow('link', 'Links', pl), pl.length > 0);
        if (p.pet) { var pr = profRow('paw', petIcon(p.pet) + ' ' + p.pet, 'Pet'); pr.classList.add('pv-after'); card.appendChild(pr); }
        if (p.birthday) { var bd = profRow('cake', fmtBday(p.birthday), 'Birthday'); bd.classList.add('pv-after'); card.appendChild(bd); }
      } else {
        /* business account: what it does, opening hours, email, address, links, social media (added by the wrapper below), phone number, then the Business Account text. Only what was added is shown */
        var B = p.biz || {}, catTxt = String(B.bio || '').trim() || (B.cat === 'Other' && B.catOther ? B.catOther : B.cat), blinks = [];
        [B.link].concat(B.links || []).forEach(function (u) { u = String(u || '').trim(); if (u && blinks.indexOf(u) < 0) blinks.push(u); });
        add(profRow('brief', catTxt, 'What the business does'), !!catTxt);
        var H = null; try { H = bizHours(B); } catch (e) {}
        if (H) {
          var order = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], st = H.open === null ? '' : (H.open ? 'Open now' : 'Closed now');
          var ds = H.days.length && H.days.length < 7 ? order.filter(function (d) { return H.days.indexOf(d) > -1; }).join(', ') : 'Every day';
          card.appendChild(proRow('clock', (st ? st + '\n' : '') + ds + (H.right ? ': ' + H.right : ''), 'Opening hours'));
        }
        if (B.email) card.appendChild(proRow('mail', blueHref('mailto:' + B.email, B.email), 'Business email'));
        if (B.address) card.appendChild(proRow('pin', blueHref('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(B.address), B.address), 'Business address'));
        add(linkRow('link', 'Business links', blinks), blinks.length > 0);
        if (phone && !p.phone_hidden) { var ph = proRow('phone', String(phone), 'Business phone number'); ph.classList.add('pv-after'); card.appendChild(ph); }
        var nt = proRow('info', 'This is a business account', ''); nt.classList.add('pv-after'); card.appendChild(nt);
      }
    }
    function zProfileBind4() {
        /* =====================================================================================================
       v3: profile picture sheet (Camera / Gallery / AI image / delete), Devices, Zanply Business, verification badge,
       New group, New channel, and @username labels.
       ===================================================================================================== */
      (function () {
      var st = document.createElement('style');
      st.textContent = '.zsheetbg{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.5);display:flex;align-items:flex-end}' +
        '.zsheet{width:100%;background:var(--card);color:var(--text);border-radius:22px 22px 0 0;padding:8px 0 22px}' +
        '.zsheet .zgrab{width:40px;height:4px;border-radius:3px;background:rgba(128,128,128,.5);margin:4px auto 10px}' +
        '.zsheet .zsh-h{display:flex;align-items:center;padding:6px 14px 10px}.zsheet .zsh-h b{flex:1;text-align:center;font-size:18px}' +
        '.zsheet .zsh-h button{background:none;border:0;color:inherit;padding:8px;display:flex}' +
        '.gbtn.zgrey{background:#b8bdc2;color:#fff}.gbtn.zgreen{background:#21c063}' +
        '.zcode{display:flex;gap:10px;justify-content:center;margin:24px 0}.zcode input{width:46px;height:56px;text-align:center;font-size:24px;border-radius:12px;border:1.5px solid var(--border);background:var(--card);color:inherit}' +
        '.zcode input:focus{border-color:#21c063;outline:0}' +
        '.zdev{display:flex;flex-direction:column;align-items:center;text-align:center;padding:20px 28px}.zdev h2{margin:18px 0 6px;font-size:22px}.zdev p{margin:6px 0;color:var(--muted);line-height:1.4}' +
        '@keyframes zmove{0%{transform:translateX(0);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateX(150px);opacity:0}}' +
        '@keyframes zline{0%,40%{width:0}70%,100%{width:46px}}.zbub{animation:zmove 2.4s ease-in-out infinite}' +
        '.zdays{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}.zday{padding:8px 12px;border-radius:999px;border:1px solid var(--border);background:var(--card);color:inherit;font:inherit;font-size:14px}.zday.on{background:#21c063;border-color:#21c063;color:#fff}' +
        '.zpick{display:flex;align-items:center;gap:14px;width:100%;padding:10px 18px;border:0;background:transparent;color:inherit;font:inherit;text-align:left}' +
        '.zpick .zav2{width:46px;height:46px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;background:#1fb5a8 center/cover no-repeat}' +
        '.zpick .zck{margin-left:auto;width:24px;height:24px;border-radius:50%;border:2px solid var(--border);display:flex;align-items:center;justify-content:center;color:#fff;font-size:15px}.zpick.on .zck{background:#21c063;border-color:#21c063}' +
        '.zfab{position:fixed;right:20px;bottom:24px;width:58px;height:58px;border-radius:50%;border:0;color:#fff;font-size:26px;background:linear-gradient(135deg,#25d366,#1aa1d8);box-shadow:0 4px 14px rgba(0,0,0,.3);z-index:70}';
      document.head.appendChild(st);
    })();
    }

    /* ---------- part 5 of 5 (was lines 8463-8530 of the main script) ---------- */
    /* ---------- profile picture: sheet with Camera, Gallery, AI image and delete ---------- */
    function photoSheet(o) {
      var bg = mk('div', 'zsheetbg'), sh = mk('div', 'zsheet'); bg.appendChild(sh);
      function close() { bg.remove(); }
      bg.addEventListener('click', function (e) { if (e.target === bg) close(); });
      sh.appendChild(mk('div', 'zgrab'));
      var h = mk('div', 'zsh-h'), x = mk('button'), t = mk('b', '', 'Profile picture'), d = mk('button');
      x.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>'; x.setAttribute('aria-label', 'Close');
      d.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>'; d.setAttribute('aria-label', 'Delete profile picture');
      if (!o.has()) d.style.visibility = 'hidden';
      x.addEventListener('click', close); d.addEventListener('click', function () { close(); o.del(); });
      h.appendChild(x); h.appendChild(t); h.appendChild(d); sh.appendChild(h);
      [['cam', 'Camera', o.camera], ['image', 'Gallery', o.gallery], ['sparkle', 'AI image', o.ai]].forEach(function (r) {
        var b = mk('button', 'zcrow'); b.innerHTML = zico(r[0]); b.appendChild(mk('span', '', r[1])); b.style.padding = '16px 22px'; b.style.gap = '22px';
        b.addEventListener('click', function () { close(); r[2](); }); sh.appendChild(b);
      });
      document.body.appendChild(bg);
    }
    function openCamera(onFile, startFace) {
      var stream = null, face = startFace || 'user';
      function stop() { if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } }
      zOpenPage('Camera', function (b) {
        b.style.cssText += ';display:flex;flex-direction:column;background:#000';
        var v = document.createElement('video'); v.autoplay = true; v.muted = true; v.setAttribute('playsinline', ''); v.style.cssText = 'width:100%;flex:1;min-height:0;object-fit:cover;background:#000';
        var msg = mk('div', 'zerr'); msg.style.cssText = 'color:#fff;padding:0 20px;text-align:center';
        var bar = mk('div'); bar.style.cssText = 'display:flex;justify-content:space-around;align-items:center;padding:18px 0 26px';
        var flip = mk('button'); flip.innerHTML = '<svg viewBox="0 0 24 24" width="30" height="30" fill="#fff"><path d="M9 12c0 1.66 1.34 3 3 3s3-1.34 3-3-1.34-3-3-3-3 1.34-3 3zm8-6h-1.17L14.5 4.5h-5L8.17 6H7c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2z"/></svg>'; flip.style.cssText = 'background:none;border:0'; flip.setAttribute('aria-label', 'Switch camera');
        var shot = mk('button'); shot.style.cssText = 'width:70px;height:70px;border-radius:50%;border:5px solid #fff;background:rgba(255,255,255,.25)'; shot.setAttribute('aria-label', 'Take picture');
        var sp = mk('div'); sp.style.width = '30px';
        bar.appendChild(sp); bar.appendChild(shot); bar.appendChild(flip); b.appendChild(v); b.appendChild(msg); b.appendChild(bar);
        function start() {
          stop(); msg.textContent = '';
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg.textContent = 'This phone cannot open the camera here.'; return; }
          navigator.mediaDevices.getUserMedia({ video: { facingMode: face }, audio: false }).then(function (s) { stream = s; v.srcObject = s; v.style.transform = face === 'user' ? 'scaleX(-1)' : ''; })
            .catch(function () { msg.textContent = 'Camera is not allowed. Turn on Camera for Zanply in your phone settings.'; });
        }
        flip.addEventListener('click', function () { face = face === 'user' ? 'environment' : 'user'; start(); });
        shot.addEventListener('click', function () {
          if (!stream || !v.videoWidth) return;
          var c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; var g = c.getContext('2d');
          if (face === 'user') { g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(v, 0, 0);
          c.toBlob(function (bl) { if (!bl) return; var f = new File([bl], 'camera.jpg', { type: 'image/jpeg' }); stop(); closeOv(); onFile(f); }, 'image/jpeg', 0.92);
        });
        start();
      }, stop);
    }
    function openAiPic(onFile) {
      zOpenPage('AI image', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px'; b.appendChild(w);
        w.appendChild(mk('div', 'sub', 'Describe the picture you want for your profile.'));
        var pr = zin('For example: a lion wearing sunglasses', 'text', 200); pr.style.margin = '10px 0'; w.appendChild(pr);
        var go = mk('button', 'gbtn', 'Create image'); w.appendChild(go);
        var box = mk('div'); box.style.cssText = 'margin:16px auto;text-align:center'; w.appendChild(box);
        var use = mk('button', 'primary', 'Use this picture'); use.style.display = 'none'; use.style.width = '100%'; w.appendChild(use); var blob = null;
        go.addEventListener('click', function () {
          var t = pr.value.trim(); if (!t) return toast('Describe the picture first');
          needNet(function () {
            go.disabled = true; go.textContent = 'Creating\u2026'; use.style.display = 'none'; box.innerHTML = ''; var ctl = window.AbortController ? new AbortController() : null, tm = ctl ? setTimeout(function () { ctl.abort(); }, 60000) : 0;
            fetch('https://image.pollinations.ai/prompt/' + encodeURIComponent(t) + '?width=768&height=768&nologo=true&seed=' + Math.floor(Math.random() * 1e6), ctl ? { signal: ctl.signal } : {})
              .then(function (r) { if (!r.ok) throw new Error('bad'); return r.blob(); })
              .then(function (bl) { if (!/^image\//.test(bl.type)) throw new Error('bad'); blob = bl; var im = document.createElement('img'); im.src = URL.createObjectURL(bl); im.style.cssText = 'width:240px;height:240px;border-radius:50%;object-fit:cover'; box.appendChild(im); use.style.display = ''; })
              .catch(function () { toast('Couldn\u2019t create the image. Try again in a moment.'); })
              .then(function () { clearTimeout(tm); go.disabled = false; go.textContent = blob ? 'Try again' : 'Create image'; });
          });
        });
        use.addEventListener('click', function () { if (!blob) return; var f = new File([blob], 'ai.jpg', { type: blob.type || 'image/jpeg' }); closeOv(); onFile(f); });
      });
    }
    function zProfileBind5() {
      window.zOpenCamera = openCamera;
    }
