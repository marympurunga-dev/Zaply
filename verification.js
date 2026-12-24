/* verification.js - Verification badge: the Verification badge page, the information page and the blue-tick artwork, plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zVerificationBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules in this part: any styles it needs are written by the code below when it runs. */

/* ===== verification code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 8711-8795 of the main script) ---------- */
    function vSvg() { return '<svg viewBox="0 0 24 24" fill="' + VERIFIED_BLUE + '"><path d="' + ZI.verified + '"/></svg>'; }
    function vScene(stage, html, cap) { var sc = mk('div', 'sc'); sc.innerHTML = html + '<div class="cap">' + cap + '</div>'; stage.appendChild(sc); return sc; }
    function openVerification() {
      var timer = 0;
      zOpenPage('Verification badge', function (b) {
        var w = mk('div', 'zvwrap'); b.appendChild(w);
        var stage = mk('div', 'zvc'); w.appendChild(stage);
        var scenes = [
          vScene(stage, '<div class="av">A</div><div class="nm">Amina Okoye</div><div class="sm">Anyone can copy a name and a photo</div>', 'Your profile'),
          vScene(stage, '<div class="idc"><div class="ph"></div><div style="flex:1"><b>IDENTITY CARD</b><div class="ln"></div><div class="ln" style="width:70%"></div><div class="ln" style="width:50%"></div><div class="scan"></div></div></div><div class="tick">\u2713 Name matches your profile</div>', 'Zanply checks your ID'),
          vScene(stage, '<div class="av">A</div><div class="nm">Amina Okoye <span class="bd"><span class="ring"></span><span class="pop" style="display:block;width:100%;height:100%">' + vSvg() + '</span></span></div><div class="sm">Verified account</div>', 'The blue check appears next to your name'),
          vScene(stage, '<div class="chip fake d1"><span class="a2">A</span>Amina Okoye<em class="rm">REMOVED</em></div><div class="chip d2"><span class="a2" style="background:#4aa3ff">A</span>Amina Okoye <span class="bd" style="width:18px;height:18px">' + vSvg() + '</span></div>', 'Fake copies of your account are removed faster'),
          vScene(stage, '<div class="chat"><div class="bub me d1">My account was hacked.</div><div class="bub hu d2">Hi Amina, I am on it. Securing your account now.</div><div class="bub hu d3">All fixed \u2713 You are safe again.</div></div>', '24/7 chat with a real person')
        ];
        var rp = mk('button', 'rp'); rp.innerHTML = '<i>\u21BA</i>Replay'; stage.appendChild(rp);
        var bar = mk('div', 'zvp'), tr = mk('div', 'tr'), fl = mk('div', 'fl'), tm = mk('span', '', '0:00 / 0:15'); tr.appendChild(fl); bar.appendChild(tr); bar.appendChild(tm); w.appendChild(bar);
        function play() {
          clearInterval(timer); rp.classList.remove('on'); var t0 = Date.now(), cur = -1;
          timer = setInterval(function () {
            if (!document.body.contains(stage)) { clearInterval(timer); return; }
            var el = Date.now() - t0, i = Math.min(4, Math.floor(el / 3000));
            if (i !== cur) { cur = i; scenes.forEach(function (sc, k) { sc.classList.toggle('on', k === i); }); }
            fl.style.width = Math.min(100, el / 150) + '%'; tm.textContent = '0:' + ('0' + Math.min(15, Math.floor(el / 1000))).slice(-2) + ' / 0:15';
            if (el >= 15000) { clearInterval(timer); rp.classList.add('on'); }
          }, 100);
        }
        rp.addEventListener('click', play); play();
        var info = mk('p', 'sub', 'See how the blue check mark appears on your account and what it does for you.'); info.style.margin = '16px 2px 0'; w.appendChild(info);
        var go = mk('button', 'primary', 'Get Trial'); go.style.cssText = 'width:100%;margin-top:14px'; go.addEventListener('click', openVerificationInfo); w.appendChild(go);
      }, function () { clearInterval(timer); });
    }
    function openVerificationInfo() {
      zOpenPage('Verification badge', function (b) {
        var z = mk('div', 'zbz'); b.appendChild(z);
        var hd = mk('h2'); hd.innerHTML = 'Zanply verification badge '; var bi = mk('span'); bi.innerHTML = vSvg(); bi.style.cssText = 'display:inline-block;width:22px;height:22px;vertical-align:-3px'; hd.appendChild(bi); z.appendChild(hd);
        var sub = mk('p', '', 'The blue check mark is Zanply verification badge.'); sub.style.fontWeight = '600'; z.appendChild(sub);
        z.appendChild(mk('p', '', 'It appears next to your name on your profile and in your chats, so everyone who talks to you can see that your account is genuine.'));
        bizSection(z, '1. What is special about it?', null, [
          ['It proves it\u2019s really you.', 'Zanply checks your Government ID, such as a passport or National ID, and makes sure your profile name matches it. So people know it\u2019s not a fake account.'],
          ['Protection from impersonators.', 'Zanply actively watches for fake accounts copying your name and photo, and removes them faster.'],
          ['Real human support.', 'Normal users get only automated forms. With the blue check, you get 24/7 chat with a real human. If your account gets hacked, it gets fixed fast.']]);
        bizSection(z, '2. What you need to get the verification badge', null, [
          ['Age:', 'be 18 years or older.'],
          ['Document:', 'a valid document, not just an ID. For example a National identity card (ID), driving licence, passport or church card.'],
          ['Fee:', 'first users to apply for the Zanply verification badge get a trial for ' + premPrice(1) + ' / month. After the first month you renew for ' + premPrice(8.99) + ' / month.']]);
        var rn = mk('p', 'sub', 'You can cancel any time and you can turn off renewal.'); rn.style.margin = '-4px 2px 10px'; z.appendChild(rn);
        z.appendChild(mk('p', '', 'For business accounts you can use a registered company certificate or business certificate to get your business verified.'));
        var nx = mk('button', 'primary cta', 'Next'); nx.addEventListener('click', function () { toast('This step is coming soon'); }); z.appendChild(nx);
      });
    }
    function zVerificationBind1() {
        /* ---------- Verification badge: 15 second clip, then "Get Trial" ---------- */
      zInjectCss('zvcss', [
      '.zvwrap{padding:16px 16px 30px}',
      '.zvc{position:relative;width:100%;aspect-ratio:16/10;border-radius:18px;overflow:hidden;background:linear-gradient(145deg,#0b1220,#13233f 60%,#0e1a30);color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.35)}',
      '.zvc .sc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;opacity:0;transition:opacity .5s;padding:14px 14px 50px;text-align:center}',
      '.zvc .sc.on{opacity:1}',
      '.zvc .cap{position:absolute;left:0;right:0;bottom:0;padding:22px 14px 11px;background:linear-gradient(transparent,rgba(0,0,0,.65));font-size:14px;font-weight:600;text-align:center}',
      '.zvc .av{width:62px;height:62px;border-radius:50%;background:linear-gradient(135deg,#4aa3ff,#7b5cff);display:flex;align-items:center;justify-content:center;font-size:27px;font-weight:700}',
      '.zvc .nm{display:flex;align-items:center;gap:7px;font-size:20px;font-weight:700}',
      '.zvc .bd{width:24px;height:24px;display:inline-block;position:relative}.zvc .bd svg{width:100%;height:100%;display:block}',
      '.zvc .ring{position:absolute;inset:0;border-radius:50%;border:2px solid #4aa3ff}',
      '.zvc .sm{font-size:12.5px;opacity:.7}',
      '.zvc .idc{position:relative;width:200px;height:118px;border-radius:12px;background:#f4f7fb;color:#13233f;padding:12px;display:flex;gap:10px;text-align:left;overflow:hidden}',
      '.zvc .idc .ph{width:42px;height:54px;border-radius:6px;background:#c9d6ea}.zvc .idc .ln{height:7px;border-radius:4px;background:#c9d6ea;margin-bottom:8px}.zvc .idc b{font-size:11px;display:block;margin-bottom:8px}',
      '.zvc .scan{position:absolute;left:0;right:0;top:6%;height:3px;background:#21c063;box-shadow:0 0 12px 3px rgba(33,192,99,.7)}',
      '.zvc .tick{background:#21c063;color:#fff;border-radius:999px;padding:5px 12px;font-size:12.5px;font-weight:700}',
      '.zvc .chip{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.1);border-radius:12px;padding:9px 14px;font-size:15px;font-weight:600;min-width:210px}',
      '.zvc .chip .a2{width:30px;height:30px;border-radius:50%;background:#7b5cff;display:flex;align-items:center;justify-content:center;font-size:14px}',
      '.zvc .chip em{margin-left:auto;font-style:normal;font-size:11px;font-weight:700;color:#ff7b7f}',
      '.zvc .bub{max-width:78%;padding:8px 12px;border-radius:14px;font-size:13.5px;text-align:left}.zvc .me{align-self:flex-end;background:#2b5fd9}.zvc .hu{align-self:flex-start;background:rgba(255,255,255,.14)}',
      '.zvc .chat{display:flex;flex-direction:column;gap:8px;width:88%}',
      '.zvc .rp{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(8,12,20,.6);border:0;color:#fff;font-size:16px;font-weight:700;flex-direction:column;gap:8px}.zvc .rp.on{display:flex}',
      '.zvc .rp i{width:56px;height:56px;border-radius:50%;background:#4aa3ff;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:24px}',
      '.zvp{display:flex;align-items:center;gap:10px;margin:10px 2px 0;font-size:12px;opacity:.8}.zvp .tr{flex:1;height:4px;border-radius:3px;background:rgba(128,128,128,.35);overflow:hidden}.zvp .fl{height:100%;width:0;background:#4aa3ff}',
      '.zvc .sc.on .pop{animation:zvPop .7s .5s cubic-bezier(.2,1.6,.4,1) both}',
      '.zvc .sc.on .ring{animation:zvRing 1.5s .7s ease-out both}',
      '.zvc .sc.on .scan{animation:zvScan 1.6s .3s ease-in-out both}',
      '.zvc .sc.on .tick{animation:zvPop .5s 2s both}',
      '.zvc .sc.on .fake{animation:zvFake .9s 1.3s forwards}',
      '.zvc .sc.on .rm{animation:zvIn .4s 1.5s both}',
      '.zvc .sc.on .d1{animation:zvIn .5s .3s both}.zvc .sc.on .d2{animation:zvIn .5s 1.1s both}.zvc .sc.on .d3{animation:zvIn .5s 1.9s both}',
      '@keyframes zvRing{0%{transform:scale(.6);opacity:.9}100%{transform:scale(2.8);opacity:0}}',
      '@keyframes zvScan{0%{top:6%}100%{top:90%}}',
      '@keyframes zvIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
      '@keyframes zvFake{to{opacity:.3;filter:grayscale(1)}}'
    ].join('\n'));
    }
