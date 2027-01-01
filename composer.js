/* composer.js - Message composer: the message box and its buttons (camera, gallery, attach, mic, emoji, like), the expanding input, the plus menu, the emoji picker and the file pickers, plus their styles.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zComposerBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== composer styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zComposerCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZCOMPOSER_CSS = [
String.raw`.plusb{flex:none!important;width:44px;font-size:22px;padding:0!important}`
];
function zComposerCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-composer', n); s.textContent = ZCOMPOSER_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== composer code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 2 (was lines 1763-1798 of the main script) ---------- */
    var cedQ, camChat;
    function videoInfo(f) {
      return new Promise(function (res) {
        var v = document.createElement('video'), u = URL.createObjectURL(f), done = false;
        function fin(o) { if (done) return; done = true; try { URL.revokeObjectURL(u); } catch (e) {} res(o); }
        v.preload = 'metadata'; v.muted = true; v.setAttribute('playsinline', '');
        v.onloadedmetadata = function () { fin({ d: v.duration, w: v.videoWidth, h: v.videoHeight }); };
        v.onerror = function () { fin(null); }; setTimeout(function () { fin(null); }, 4000); v.src = u;
      });
    }
    function isVidF(f) { return /^video\//.test(f.type || '') || /\.(mp4|mov|3gp|webm|mkv|m4v)$/i.test(f.name || ''); }
    function zComposerBind1() {
      cedQ = [];
      $('fileImg').addEventListener('change', function () {
      var inp = this, fs = Array.prototype.slice.call(inp.files || [], 0, 10), chat = openWith || camChat;
      if (!(chat && isCh(chat))) fs = fs.slice(0, 10);
      if (!fs.length) return; if (!chat) { inp.value = ''; return; }
      var vids = fs.filter(isVidF), imgs = fs.filter(function (f) { return !isVidF(f); });
      if (chat && isCh(chat)) {
        if (fs.length === 1 && vids.length === 1) { inp.value = ''; chCaptionThen(chat, vids[0], 'video'); return; }
        if (imgs.length > 1) { inp.value = ''; chAlbumCompose(chat, imgs.slice(0, 10)); imgs = []; }
      }
      if (chat && isCh(chat)) {
        vids.reduce(function (p, v) { return p.then(function () { return videoInfo(v).then(function (vi) { var mt = { m: v.type || 'video/mp4', n: v.name || 'video.mp4', s: v.size }; if (vi) { if (vi.d) mt.d = Math.round(vi.d); if (vi.w) { mt.w = vi.w; mt.h = vi.h; } } return sendMedia(chat, 'video', v, mt); }); }); }, Promise.resolve());
      }
      var queue = (chat && isCh(chat)) ? imgs : fs;
      if (!queue.length) { inp.value = ''; return; }
      queue = queue.slice(); var first = queue.shift(); openEditor(first, chat, function () { inp.value = ''; }); cedQ = queue;
    });
      camChat = null;
      $('fileCam').addEventListener('change', function () {
      var inp = this, f = inp.files && inp.files[0], chat = openWith || camChat; if (!f) return;
      if (!chat) { toast('Open a chat and try the camera again'); inp.value = ''; return; }
      openEditor(f, chat, function () { inp.value = ''; });
    });
      $('fileAny').addEventListener('change', function () {
      var f = this.files && this.files[0], chat = openWith; this.value = '';
      if (!f) return;
      if (chat && isCh(chat)) return chCaptionThen(chat, f, /^audio\//.test(f.type || '') ? 'audio' : 'file');
      sendMedia(chat, 'file', f, { m: f.type || 'application/octet-stream', n: f.name || 'file', s: f.size });
    });
    }

    /* ---------- part 2 of 2 (was lines 1932-2014 of the main script) ---------- */
    var compExpanded, EMOJI;
    function syncComp() {
      var inp = $('msgInput'); if (inp.value && !inp.value.trim()) inp.value = '';
      var has = inp.value.length > 0;
      $('comp').classList.toggle('typing', has && !compExpanded);
      $('comp').classList.toggle('hastext', has);
      try { autoGrow(); stkUpdate(); } catch (e) {}
    }
    function zComposerBind2() {
      $('btnCam').addEventListener('click', function () { toast('Camera is coming soon'); });
      $('btnPlus').addEventListener('click', function () { $('emojiBox').classList.add('hidden'); $('plusMenu').classList.toggle('hidden'); });
      $('btnCamera').addEventListener('click', function () { if (openWith) { camChat = openWith; $('fileCam').click(); } });
      $('btnGallery').addEventListener('click', function () { if (openWith) { camChat = openWith; $('fileImg').click(); } });
      $('btnMic').addEventListener('click', function () { startRec(); }); /* press-and-hold is handled in voice.js */
      $('btnEmoji').addEventListener('click', function () { $('plusMenu').classList.add('hidden'); $('emojiBox').classList.toggle('hidden'); });
      $('btnLike').addEventListener('click', function () { if (openWith) queueMsg(openWith, '\ud83d\udc4d'); });
        /* Message box: when you start typing it takes the space of the side buttons (they fold into a ">" button), like a chat app should. */
      compExpanded = false;
      $('msgInput').addEventListener('focus', function () { compExpanded = false; syncComp(); });
      $('msgInput').addEventListener('input', function () { compExpanded = false; syncComp(); });
      $('msgInput').addEventListener('blur', function () { setTimeout(syncComp, 150); });
      $('btnExpand').addEventListener('mousedown', function (e) { e.preventDefault(); });
      $('btnExpand').addEventListener('click', function () { compExpanded = true; syncComp(); });
        /* Full Unicode emoji set. A trailing + marks emoji that accept skin tones. */
      EMOJI = {"people": "☝️+ ☠️ ☹️ ☺️ ♥️ ✊+ ✋+ ✌️+ ✍️+ ✝️ ❣️ ❤️ ➡️ 🌽 🎀 🎁 🎂 🎙️ 🎚️ 🎛️ 🎞️ 🎦 🎩 🏂+ 🏃+ 🏄+ 🏇+ 🏊+ 🏋️+ 🏌️+ 🏷️ 👀 👁️ 👂+ 👃+ 👄 👅 👆+ 👇+ 👈+ 👉+ 👊+ 👋+ 👌+ 👍+ 👎+ 👏+ 👐+ 👑 👒 👓 👔 👕 👖 👗 👘 👙 👚 👛 👜 👝 👞 👟 👠 👡 👢 👣 👤 👥 👦+ 👧+ 👨+ 👩+ 👪 👫+ 👬+ 👭+ 👮+ 👯+ 👰+ 👱+ 👲+ 👳+ 👴+ 👵+ 👶+ 👷+ 👸+ 👹 👺 👻 👼+ 👽 👾 👿 💀 💁+ 💂+ 💃+ 💄 💅+ 💆+ 💇+ 💈 💉 💊 💋 💌 💍 💎 💏+ 💑+ 💒 💓 💔 💕 💖 💗 💘 💙 💚 💛 💜 💝 💞 💟 💩 💪+ 🕳️ 🕴️+ 🕵️+ 🕺+ 🖐️+ 🖕+ 🖖+ 🖤 🗣️ 😀 😁 😂 😃 😄 😅 😆 😇 😈 😉 😊 😋 😌 😍 😎 😏 😐 😑 😒 😓 😔 😕 😖 😗 😘 😙 😚 😛 😜 😝 😞 😟 😠 😡 😢 😣 😤 😥 😦 😧 😨 😩 😪 😫 😬 😭 😮 😯 😰 😱 😲 😳 😴 😵 😶 😷 😸 😹 😺 😻 😼 😽 😾 😿 🙀 🙁 🙂 🙃 🙄 🙅+ 🙆+ 🙇+ 🙈 🙉 🙊 🙋+ 🙌+ 🙍+ 🙎+ 🙏+ 🚴+ 🚵+ 🚶+ 🛘 🟰 🤌+ 🤍 🤎 🤏+ 🤐 🤑 🤒 🤓 🤔 🤕 🤖 🤗 🤘+ 🤙+ 🤚+ 🤛+ 🤜+ 🤝+ 🤞+ 🤟+ 🤠 🤡 🤢 🤣 🤤 🤥 🤦+ 🤧 🤨 🤩 🤪 🤫 🤬 🤭 🤮 🤯 🤰+ 🤱+ 🤲+ 🤳+ 🤴+ 🤵+ 🤶+ 🤷+ 🤸+ 🤹+ 🤺 🤼+ 🤽+ 🤾+ 🥀 🥂 🥃 🥄 🥰 🥱 🥲 🥳 🥴 🥵 🥶 🥷+ 🥸 🥹 🥺 🥻 🥼 🥽 🥾 🥿 🦰 🦱 🦲 🦳 🦴 🦵+ 🦶+ 🦷 🦸+ 🦹+ 🦺 🦻+ 🦾 🦿 🧌 🧍+ 🧎+ 🧏+ 🧐 🧑+ 🧒+ 🧓+ 🧔+ 🧕+ 🧖+ 🧗+ 🧘+ 🧙+ 🧚+ 🧛+ 🧜+ 🧝+ 🧞 🧟 🧠 🧡 🧢 🧣 🧤 🧥 🧦 🧧 🧨 🧪 🧫 🧬 🧮 🪐 🪑 🪒 🪓 🪔 🪖 🪙 🪚 🪛 🪜 🪝 🪞 🪟 🫀 🫁 🫂 🫃+ 🫄+ 🫅+ 🫆 🫈 🫍 🫎 🫏 🫠 🫡 🫢 🫣 🫤 🫥 🫦 🫧 🫨 🫩 🫪 🫯 🫰+ 🫱+ 🫲+ 🫳+ 🫴+ 🫵+ 🫶+ 🫷+ 🫸+ ❤️‍🔥 ❤️‍🩹 🏃‍♀️+ 🏃‍♂️+ 🏃‍➡️+ 🏄‍♀️+ 🏄‍♂️+ 🏊‍♀️+ 🏊‍♂️+ 🏋️‍♀️+ 🏋️‍♂️+ 🏌️‍♀️+ 🏌️‍♂️+ 👁️‍🗨️ 👨‍⚕️+ 👨‍⚖️+ 👨‍✈️+ 👨‍❤️‍👨 👨‍❤️‍💋‍👨 👨‍🌾+ 👨‍🍳+ 👨‍🍼+ 👨‍🎓+ 👨‍🎤+ 👨‍🎨+ 👨‍🏫+ 👨‍🏭+ 👨‍👦 👨‍👦‍👦 👨‍👧 👨‍👧‍👦 👨‍👧‍👧 👨‍👨‍👦 👨‍👨‍👦‍👦 👨‍👨‍👧 👨‍👨‍👧‍👦 👨‍👨‍👧‍👧 👨‍👩‍👦 👨‍👩‍👦‍👦 👨‍👩‍👧 👨‍👩‍👧‍👦 👨‍👩‍👧‍👧 👨‍💻+ 👨‍💼+ 👨‍🔧+ 👨‍🔬+ 👨‍🚀+ 👨‍🚒+ 👨‍🦯+ 👨‍🦰+ 👨‍🦱+ 👨‍🦲+ 👨‍🦳+ 👨‍🦼+ 👨‍🦽+ 👩‍⚕️+ 👩‍⚖️+ 👩‍✈️+ 👩‍❤️‍👨 👩‍❤️‍👩 👩‍❤️‍💋‍👨 👩‍❤️‍💋‍👩 👩‍🌾+ 👩‍🍳+ 👩‍🍼+ 👩‍🎓+ 👩‍🎤+ 👩‍🎨+ 👩‍🏫+ 👩‍🏭+ 👩‍👦 👩‍👦‍👦 👩‍👧 👩‍👧‍👦 👩‍👧‍👧 👩‍👩‍👦 👩‍👩‍👦‍👦 👩‍👩‍👧 👩‍👩‍👧‍👦 👩‍👩‍👧‍👧 👩‍💻+ 👩‍💼+ 👩‍🔧+ 👩‍🔬+ 👩‍🚀+ 👩‍🚒+ 👩‍🦯+ 👩‍🦰+ 👩‍🦱+ 👩‍🦲+ 👩‍🦳+ 👩‍🦼+ 👩‍🦽+ 👮‍♀️+ 👮‍♂️+ 👯‍♀️+ 👯‍♂️+ 👰‍♀️+ 👰‍♂️+ 👱‍♀️+ 👱‍♂️+ 👳‍♀️+ 👳‍♂️+ 👷‍♀️+ 👷‍♂️+ 💁‍♀️+ 💁‍♂️+ 💂‍♀️+ 💂‍♂️+ 💆‍♀️+ 💆‍♂️+ 💇‍♀️+ 💇‍♂️+ 🕵️‍♀️+ 🕵️‍♂️+ 😮‍💨 😵‍💫 😶‍🌫️ 🙂‍↔️ 🙂‍↕️ 🙅‍♀️+ 🙅‍♂️+ 🙆‍♀️+ 🙆‍♂️+ 🙇‍♀️+ 🙇‍♂️+ 🙋‍♀️+ 🙋‍♂️+ 🙍‍♀️+ 🙍‍♂️+ 🙎‍♀️+ 🙎‍♂️+ 🚴‍♀️+ 🚴‍♂️+ 🚵‍♀️+ 🚵‍♂️+ 🚶‍♀️+ 🚶‍♂️+ 🚶‍➡️+ 🤦‍♀️+ 🤦‍♂️+ 🤵‍♀️+ 🤵‍♂️+ 🤷‍♀️+ 🤷‍♂️+ 🤸‍♀️+ 🤸‍♂️+ 🤹‍♀️+ 🤹‍♂️+ 🤼‍♀️+ 🤼‍♂️+ 🤽‍♀️+ 🤽‍♂️+ 🤾‍♀️+ 🤾‍♂️+ 🦸‍♀️+ 🦸‍♂️+ 🦹‍♀️+ 🦹‍♂️+ 🧍‍♀️+ 🧍‍♂️+ 🧎‍♀️+ 🧎‍♂️+ 🧎‍➡️+ 🧏‍♀️+ 🧏‍♂️+ 🧑‍⚕️+ 🧑‍⚖️+ 🧑‍✈️+ 🧑‍🌾+ 🧑‍🍳+ 🧑‍🍼+ 🧑‍🎄+ 🧑‍🎓+ 🧑‍🎤+ 🧑‍🎨+ 🧑‍🏫+ 🧑‍🏭+ 🧑‍💻+ 🧑‍💼+ 🧑‍🔧+ 🧑‍🔬+ 🧑‍🚀+ 🧑‍🚒+ 🧑‍🤝‍🧑 🧑‍🦯+ 🧑‍🦰+ 🧑‍🦱+ 🧑‍🦲+ 🧑‍🦳+ 🧑‍🦼+ 🧑‍🦽+ 🧑‍🧑‍🧒 🧑‍🧑‍🧒‍🧒 🧑‍🧒 🧑‍🧒‍🧒 🧑‍🩰+ 🧔‍♀️+ 🧔‍♂️+ 🧖‍♀️+ 🧖‍♂️+ 🧗‍♀️+ 🧗‍♂️+ 🧘‍♀️+ 🧘‍♂️+ 🧙‍♀️+ 🧙‍♂️+ 🧚‍♀️+ 🧚‍♂️+ 🧛‍♀️+ 🧛‍♂️+ 🧜‍♀️+ 🧜‍♂️+ 🧝‍♀️+ 🧝‍♂️+ 🧞‍♀️ 🧞‍♂️ 🧟‍♀️ 🧟‍♂️", "animals": "☘️ 🌱 🌲 🌳 🌴 🌵 🌶️ 🌷 🌸 🌹 🌺 🌻 🌼 🌾 🌿 🍀 🍁 🍂 🍃 🍄 🏵️ 🐀 🐁 🐂 🐃 🐄 🐅 🐆 🐇 🐈 🐉 🐊 🐋 🐌 🐍 🐎 🐏 🐐 🐑 🐒 🐓 🐔 🐕 🐖 🐗 🐘 🐙 🐚 🐛 🐜 🐝 🐞 🐟 🐠 🐡 🐢 🐣 🐤 🐥 🐦 🐧 🐨 🐩 🐪 🐫 🐬 🐭 🐮 🐯 🐰 🐱 🐲 🐳 🐴 🐵 🐶 🐷 🐸 🐹 🐺 🐻 🐼 🐽 🐾 🐿️ 💐 💮 🕊️ 🕷️ 🕸️ 🦀 🦁 🦂 🦃 🦄 🦅 🦆 🦇 🦈 🦉 🦊 🦋 🦌 🦍 🦎 🦏 🦐 🦑 🦒 🦓 🦔 🦕 🦖 🦗 🦘 🦙 🦚 🦛 🦜 🦝 🦞 🦟 🦠 🦡 🦢 🦣 🦤 🦥 🦦 🦧 🦨 🦩 🦪 🦫 🦬 🦭 🦮 🪰 🪱 🪲 🪳 🪴 🪵 🪶 🪷 🪸 🪹 🪺 🪻 🪼 🪽 🪾 🪿 🍄‍🟫 🐈‍⬛ 🐕‍🦺 🐦‍⬛ 🐦‍🔥 🐻‍❄️", "food": "☕ 🌭 🌮 🌯 🌰 🍅 🍆 🍇 🍈 🍉 🍊 🍋 🍌 🍍 🍎 🍏 🍐 🍑 🍒 🍓 🍔 🍕 🍖 🍗 🍘 🍙 🍚 🍛 🍜 🍝 🍞 🍟 🍠 🍡 🍢 🍣 🍤 🍥 🍦 🍧 🍨 🍩 🍪 🍫 🍬 🍭 🍮 🍯 🍰 🍱 🍲 🍳 🍴 🍵 🍶 🍷 🍸 🍹 🍺 🍻 🍼 🍽️ 🍾 🍿 🏺 🔪 🥐 🥑 🥒 🥓 🥔 🥕 🥖 🥗 🥘 🥙 🥚 🥛 🥜 🥝 🥞 🥟 🥠 🥡 🥢 🥣 🥤 🥥 🥦 🥧 🥨 🥩 🥪 🥫 🥬 🥭 🥮 🥯 🧀 🧁 🧂 🧃 🧄 🧅 🧆 🧇 🧈 🧉 🧊 🧋 🫐 🫑 🫒 🫓 🫔 🫕 🫖 🫗 🫘 🫙 🫚 🫛 🫜 🫟 🍋‍🟩", "activities": "♟️ ♠️ ♣️ ♦️ ⚽ ⚾ ⛳ ⛸️ 🀄 🃏 🎃 🎄 🎅+ 🎆 🎇 🎈 🎉 🎊 🎋 🎍 🎎 🎏 🎐 🎑 🎒 🎓 🎖️ 🎗️ 🎟️ 🎣 🎤 🎨 🎫 🎬 🎭 🎮 🎯 🎰 🎱 🎲 🎳 🎴 🎽 🎾 🎿 🏀 🏅 🏆 🏈 🏉 🏏 🏐 🏑 🏒 🏓 🏸 🏹 🔮 🤿 🥅 🥇 🥈 🥉 🥊 🥋 🥌 🥍 🥎 🥏 🧩 🧵 🧶 🧸 🧿 🪀 🪁 🪂 🪃 🪄 🪅 🪆 🪩 🪬", "travel": "⌚ ⌛ ⏰ ⏱️ ⏲️ ⏳ ☀️ ☁️ ☂️ ☃️ ☄️ ☔ ⚓ ⚡ ⛄ ⛅ ⛈️ ⛎ ⛩️ ⛪ ⛰️ ⛱️ ⛲ ⛴️ ⛵ ⛷️ ⛹️+ ⛺ ⛽ ✈️ ✨ ✳️ ❄️ ⭐ 🌀 🌁 🌂 🌃 🌄 🌅 🌆 🌇 🌈 🌉 🌊 🌋 🌌 🌍 🌎 🌏 🌐 🌑 🌒 🌓 🌔 🌕 🌖 🌗 🌘 🌙 🌚 🌛 🌜 🌝 🌞 🌟 🌠 🌡️ 🌤️ 🌥️ 🌦️ 🌧️ 🌨️ 🌩️ 🌪️ 🌫️ 🌬️ 🎠 🎡 🎢 🎪 🏍️ 🏎️ 🏔️ 🏕️ 🏖️ 🏗️ 🏘️ 🏙️ 🏚️ 🏛️ 🏜️ 🏝️ 🏞️ 🏟️ 🏠 🏡 🏢 🏣 🏤 🏥 🏦 🏧 🏨 🏩 🏪 🏫 🏬 🏭 🏮 🏯 🏰 💥 💦 💧 💨 💫 🔥 🕐 🕑 🕒 🕓 🕔 🕕 🕖 🕗 🕘 🕙 🕚 🕛 🕜 🕝 🕞 🕟 🕠 🕡 🕢 🕣 🕤 🕥 🕦 🕧 🗺️ 🗻 🗼 🗽 🗾 🗿 🚀 🚁 🚂 🚃 🚄 🚅 🚆 🚇 🚈 🚉 🚊 🚋 🚌 🚍 🚎 🚏 🚐 🚑 🚒 🚓 🚔 🚕 🚖 🚗 🚘 🚙 🚚 🚛 🚜 🚝 🚞 🚟 🚠 🚡 🚢 🚣+ 🚤 🚥 🚦 🚧 🚨 🚪 🚬 🚲 🚳 🛒 🛕 🛖 🛗 🛜 🛝 🛞 🛟 🛣️ 🛤️ 🛥️ 🛩️ 🛫 🛬 🛰️ 🛳️ 🛴 🛵 🛶 🛷 🛸 🛹 🛺 🛻 🛼 🧭 🧳 ⛹️‍♀️+ ⛹️‍♂️+ 🚣‍♀️+ 🚣‍♂️+", "objects": "⌨️ ☎️ ⚒️ ⚔️ ⚕️ ⚖️ ⚙️ ⚰️ ⚱️ ⛏️ ⛑️ ⛓️ ✂️ ✉️ ✏️ ✒️ 🎥 🎧 🎵 🎶 🎷 🎸 🎹 🎺 🎻 🎼 💡 💣 💰 💱 💲 💳 💴 💵 💶 💷 💸 💹 💺 💻 💼 💽 💾 💿 📀 📁 📂 📃 📄 📅 📆 📇 📈 📉 📊 📋 📌 📍 📎 📏 📐 📑 📒 📓 📔 📕 📖 📗 📘 📙 📚 📛 📜 📝 📞 📟 📠 📡 📢 📣 📤 📥 📦 📧 📨 📩 📪 📫 📬 📭 📮 📯 📰 📱 📲 📷 📸 📹 📺 📻 📼 📽️ 📿 🔇 🔈 🔉 🔊 🔋 🔌 🔍 🔎 🔏 🔐 🔑 🔒 🔓 🔔 🔕 🔖 🔗 🔦 🔧 🔨 🔩 🔫 🔬 🔭 🕯️ 🕰️ 🕶️ 🕹️ 🖇️ 🖊️ 🖋️ 🖌️ 🖍️ 🖥️ 🖨️ 🖱️ 🖲️ 🖼️ 🗂️ 🗃️ 🗄️ 🗑️ 🗒️ 🗓️ 🗜️ 🗝️ 🗞️ 🗡️ 🗳️ 🚽 🚿 🛀+ 🛁 🛋️ 🛌+ 🛍️ 🛎️ 🛏️ 🛠️ 🛡️ 🛢️ 🥁 🦯 🦼 🦽 🧯 🧰 🧱 🧲 🧴 🧷 🧹 🧺 🧻 🧼 🧽 🧾 🩰 🩱 🩲 🩳 🩴 🩵 🩶 🩷 🩸 🩹 🩺 🩻 🩼 🪇 🪈 🪉 🪊 🪎 🪏 🪕 🪗 🪘 🪠 🪡 🪢 🪣 🪤 🪥 🪦 🪧 🪨 🪪 🪫 🪭 🪮 🪯 ⛓️‍💥", "symbols": "©️ ®️ ‼️ ⁉️ ™️ ℹ️ ↔️ ↕️ ↖️ ↗️ ↘️ ↙️ ↩️ ↪️ ⏏️ ⏩ ⏪ ⏫ ⏬ ⏭️ ⏮️ ⏯️ ⏸️ ⏹️ ⏺️ Ⓜ️ ▪️ ▫️ ▶️ ◀️ ◻️ ◼️ ◽ ◾ ☑️ ☢️ ☣️ ☦️ ☪️ ☮️ ☯️ ☸️ ♀️ ♂️ ♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓ ♨️ ♻️ ♾️ ♿ ⚗️ ⚛️ ⚜️ ⚠️ ⚧️ ⚪ ⚫ ⛔ ✅ ✔️ ✖️ ✡️ ✴️ ❇️ ❌ ❎ ❓ ❔ ❕ ❗ ➕ ➖ ➗ ➰ ➿ ⤴️ ⤵️ ⬅️ ⬆️ ⬇️ ⬛ ⬜ ⭕ 〰️ 〽️ ㊗️ ㊙️ 🅰️ 🅱️ 🅾️ 🅿️ 🆎 🆑 🆒 🆓 🆔 🆕 🆖 🆗 🆘 🆙 🆚 🈁 🈂️ 🈚 🈯 🈲 🈳 🈴 🈵 🈶 🈷️ 🈸 🈹 🈺 🉐 🉑 💠 💢 💤 💬 💭 💯 📳 📴 📵 📶 🔀 🔁 🔂 🔃 🔄 🔅 🔆 🔘 🔙 🔚 🔛 🔜 🔝 🔞 🔟 🔠 🔡 🔢 🔣 🔤 🔯 🔰 🔱 🔲 🔳 🔴 🔵 🔶 🔷 🔸 🔹 🔺 🔻 🔼 🔽 🕉️ 🕋 🕌 🕍 🕎 🗨️ 🗯️ 🚫 🚭 🚮 🚯 🚰 🚱 🚷 🚸 🚹 🚺 🚻 🚼 🚾 🛂 🛃 🛄 🛅 🛐 🛑 🟠 🟡 🟢 🟣 🟤 🟥 🟦 🟧 🟨 🟩 🟪 🟫 #️⃣ *️⃣ 0️⃣ 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣", "flags": "🎌 🏁 🏳️ 🏴 🚩 🏳️‍⚧️ 🏳️‍🌈 🏴‍☠️ 🇦🇨 🇦🇩 🇦🇪 🇦🇫 🇦🇬 🇦🇮 🇦🇱 🇦🇲 🇦🇴 🇦🇶 🇦🇷 🇦🇸 🇦🇹 🇦🇺 🇦🇼 🇦🇽 🇦🇿 🇧🇦 🇧🇧 🇧🇩 🇧🇪 🇧🇫 🇧🇬 🇧🇭 🇧🇮 🇧🇯 🇧🇱 🇧🇲 🇧🇳 🇧🇴 🇧🇶 🇧🇷 🇧🇸 🇧🇹 🇧🇻 🇧🇼 🇧🇾 🇧🇿 🇨🇦 🇨🇨 🇨🇩 🇨🇫 🇨🇬 🇨🇭 🇨🇮 🇨🇰 🇨🇱 🇨🇲 🇨🇳 🇨🇴 🇨🇵 🇨🇶 🇨🇷 🇨🇺 🇨🇻 🇨🇼 🇨🇽 🇨🇾 🇨🇿 🇩🇪 🇩🇬 🇩🇯 🇩🇰 🇩🇲 🇩🇴 🇩🇿 🇪🇦 🇪🇨 🇪🇪 🇪🇬 🇪🇭 🇪🇷 🇪🇸 🇪🇹 🇪🇺 🇫🇮 🇫🇯 🇫🇰 🇫🇲 🇫🇴 🇫🇷 🇬🇦 🇬🇧 🇬🇩 🇬🇪 🇬🇫 🇬🇬 🇬🇭 🇬🇮 🇬🇱 🇬🇲 🇬🇳 🇬🇵 🇬🇶 🇬🇷 🇬🇸 🇬🇹 🇬🇺 🇬🇼 🇬🇾 🇭🇰 🇭🇲 🇭🇳 🇭🇷 🇭🇹 🇭🇺 🇮🇨 🇮🇩 🇮🇪 🇮🇱 🇮🇲 🇮🇳 🇮🇴 🇮🇶 🇮🇷 🇮🇸 🇮🇹 🇯🇪 🇯🇲 🇯🇴 🇯🇵 🇰🇪 🇰🇬 🇰🇭 🇰🇮 🇰🇲 🇰🇳 🇰🇵 🇰🇷 🇰🇼 🇰🇾 🇰🇿 🇱🇦 🇱🇧 🇱🇨 🇱🇮 🇱🇰 🇱🇷 🇱🇸 🇱🇹 🇱🇺 🇱🇻 🇱🇾 🇲🇦 🇲🇨 🇲🇩 🇲🇪 🇲🇫 🇲🇬 🇲🇭 🇲🇰 🇲🇱 🇲🇲 🇲🇳 🇲🇴 🇲🇵 🇲🇶 🇲🇷 🇲🇸 🇲🇹 🇲🇺 🇲🇻 🇲🇼 🇲🇽 🇲🇾 🇲🇿 🇳🇦 🇳🇨 🇳🇪 🇳🇫 🇳🇬 🇳🇮 🇳🇱 🇳🇴 🇳🇵 🇳🇷 🇳🇺 🇳🇿 🇴🇲 🇵🇦 🇵🇪 🇵🇫 🇵🇬 🇵🇭 🇵🇰 🇵🇱 🇵🇲 🇵🇳 🇵🇷 🇵🇸 🇵🇹 🇵🇼 🇵🇾 🇶🇦 🇷🇪 🇷🇴 🇷🇸 🇷🇺 🇷🇼 🇸🇦 🇸🇧 🇸🇨 🇸🇩 🇸🇪 🇸🇬 🇸🇭 🇸🇮 🇸🇯 🇸🇰 🇸🇱 🇸🇲 🇸🇳 🇸🇴 🇸🇷 🇸🇸 🇸🇹 🇸🇻 🇸🇽 🇸🇾 🇸🇿 🇹🇦 🇹🇨 🇹🇩 🇹🇫 🇹🇬 🇹🇭 🇹🇯 🇹🇰 🇹🇱 🇹🇲 🇹🇳 🇹🇴 🇹🇷 🇹🇹 🇹🇻 🇹🇼 🇹🇿 🇺🇦 🇺🇬 🇺🇲 🇺🇳 🇺🇸 🇺🇾 🇺🇿 🇻🇦 🇻🇨 🇻🇪 🇻🇬 🇻🇮 🇻🇳 🇻🇺 🇼🇫 🇼🇸 🇽🇰 🇾🇪 🇾🇹 🇿🇦 🇿🇲 🇿🇼 🏴󠁧󠁢󠁥󠁮󠁧󠁿 🏴󠁧󠁢󠁳󠁣󠁴󠁿 🏴󠁧󠁢󠁷󠁬󠁳󠁿"};
      (function () {
      var TABS = [['recent', '\ud83d\udd58'], ['people', '\ud83d\ude00'], ['animals', '\ud83d\udc36'], ['food', '\ud83c\udf54'], ['activities', '\u26bd'], ['travel', '\ud83d\ude97'], ['objects', '\ud83d\udca1'], ['symbols', '\u2764\ufe0f'], ['flags', '\ud83c\udff3\ufe0f']];
      var MODS = ['\ud83c\udffb', '\ud83c\udffc', '\ud83c\udffd', '\ud83c\udffe', '\ud83c\udfff'], TONE_COL = ['#ffc83d', '#f7d7c4', '#d7a98c', '#b07d5b', '#8a5a3c', '#5c3a26'];
      var box = $('emojiBox'), tabs = mk('div', 'ect'), toneBar = mk('div', 'etone hidden'), grid = mk('div', 'egrid'), cur = null, tone = 0;
      try { tone = Math.min(5, Math.max(0, parseInt(localStorage.getItem('zaply_tone') || '0', 10) || 0)); } catch (e) {}
      function recent() { try { return JSON.parse(localStorage.getItem('zaply_emoji') || '[]'); } catch (e) { return []; } }
      function toned(e) {
        var t = e.charAt(e.length - 1) === '+'; if (t) e = e.slice(0, -1);
        if (!t || !tone) return e;
        var ch = Array.from(e), rest = ch.slice(1); if (rest[0] === '\ufe0f') rest = rest.slice(1);
        return ch[0] + MODS[tone - 1] + rest.join('');
      }
      function pick(e) {
        var i = $('msgInput'), st = i.selectionStart == null ? i.value.length : i.selectionStart, en = i.selectionEnd == null ? st : i.selectionEnd;
        i.value = i.value.slice(0, st) + e + i.value.slice(en);
        try { var pos = st + e.length; i.setSelectionRange(pos, pos); } catch (x) {}
        compExpanded = false; syncComp();
        try { var r = recent().filter(function (x) { return x !== e; }); r.unshift(e); localStorage.setItem('zaply_emoji', JSON.stringify(r.slice(0, 32))); } catch (x) {}
      }
      function show(key) {
        cur = key; grid.innerHTML = '';
        Array.prototype.forEach.call(tabs.children, function (t) { t.classList.toggle('on', t.getAttribute('data-k') === key); });
        toneBar.classList.toggle('hidden', key !== 'people');
        Array.prototype.forEach.call(toneBar.children, function (t, i) { t.classList.toggle('on', i === tone); });
        var list = key === 'recent' ? recent() : EMOJI[key].split(' ');
        if (!list.length) { grid.appendChild(mk('div', 'sub', 'Emoji you use will show here.')); box.scrollTop = 0; return; }
        var frag = document.createDocumentFragment();
        list.forEach(function (raw) {
          var e = toned(raw), b = mk('button', '', e);
          b.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
          b.addEventListener('click', function () { pick(e); if (cur === 'recent') show('recent'); });
          frag.appendChild(b);
        });
        grid.appendChild(frag); box.scrollTop = 0;
      }
      TABS.forEach(function (tb) {
        var t = mk('button', '', tb[1]); t.setAttribute('data-k', tb[0]); t.setAttribute('aria-label', tb[0]);
        t.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
        t.addEventListener('click', function () { show(tb[0]); }); tabs.appendChild(t);
      });
      TONE_COL.forEach(function (c, i) {
        var t = mk('button', ''); t.style.background = c; t.setAttribute('aria-label', i ? 'Skin tone ' + i : 'Default skin tone');
        t.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
        t.addEventListener('click', function () { tone = i; try { localStorage.setItem('zaply_tone', String(i)); } catch (x) {} show('people'); });
        toneBar.appendChild(t);
      });
      box.appendChild(tabs); box.appendChild(toneBar); box.appendChild(grid);
      $('btnEmoji').addEventListener('click', function () { if (!box.classList.contains('hidden')) show(recent().length ? 'recent' : 'people'); });
    })();
      $('plusMenu').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-a]'); if (!btn || !openWith) return;
      var a = btn.getAttribute('data-a'); $('plusMenu').classList.add('hidden');
      if (a === 'loc') sendLocation();
      else if (a === 'files') $('fileAny').click();
      else if (a === 'ai') openAi();
      else if (a === 'play') openGames();
      else if (a === 'cam') $('btnCamera').click();
      else if (a === 'gal') $('btnGallery').click();
    });
      document.addEventListener('click', function (e) { if (!e.target.closest('#btnPlus,#plusMenu,#emojiBox,#btnEmoji')) { $('plusMenu').classList.add('hidden'); $('emojiBox').classList.add('hidden'); } });
    }
