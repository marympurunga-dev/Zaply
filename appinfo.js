/* appinfo.js - App info: the App info page, plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zAppinfoBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== appinfo styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zAppinfoCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZAPPINFO_CSS = [
String.raw`.zlogo{width:84px;height:84px;margin:0 auto;border-radius:22px;background:linear-gradient(135deg,#25d366,#128c4a);color:#fff;font-size:46px;font-weight:800;display:flex;align-items:center;justify-content:center}
`
];
function zAppinfoCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-appinfo', n); s.textContent = ZAPPINFO_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== appinfo code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 4426-4446 of the main script) ---------- */
    function openAppInfo() {
      zOpenPage('App info', function (b) {
        var z = mk('div', 'zbz'); b.appendChild(z);
        var top = mk('div'); top.style.cssText = 'text-align:center;padding:6px 0 12px'; top.appendChild(mk('div', 'zlogo', 'Z')); var nm = mk('h2', '', 'Zanply'); nm.style.margin = '12px 0 2px'; top.appendChild(nm); top.appendChild(mk('div', 'sub', 'Version ' + APP_VERSION)); z.appendChild(top);
        z.appendChild(mk('p', '', 'Zanply is a modern messaging platform that brings private conversations, voice and video calls, community tools and business features together in one fast, simple app. It is built for individuals, families, communities and growing businesses who want to stay connected securely, without complexity.'));
        bizSection(z, 'What Zanply does', null, [
          ['Private messaging.', 'Send text, voice messages, photos, videos, documents, locations, stickers and emoji. One-to-one chats are end-to-end encrypted. Reply, forward, mute, archive, organise chats into folders and use disappearing messages.'],
          ['Voice and video calls.', 'Call your contacts for free over the internet, with an option to use less data on slow connections.'],
          ['Groups and channels.', 'Create groups of up to 100,000 members (up to 1 million with Premium) and channels to broadcast updates to a large audience.'],
          ['Status.', 'Share photos, videos, text and music updates that expire automatically, with views and likes.'],
          ['Zanply AI.', 'Ask questions, write and translate messages and create images with a built-in assistant.'],
          ['Zanply Business.', 'A professional profile with business name, category, address, links and opening hours, plus greeting and away messages that reply to customers automatically.'],
          ['Verification badge.', 'A blue check mark for accounts that pass ID verification, with protection against impersonation and access to human support.'],
          ['Privacy and security.', 'Control who sees your last seen, online status, profile picture and phone number. Block unwanted contacts and protect your account with app lock, two-step verification and passkeys.'],
          ['Personalisation.', 'Light, dark or system themes, chat themes, wallpapers, live wallpapers, chat bubbles, app icons and adjustable text size.'],
          ['Backup and devices.', 'Back up and transfer your chats, link a computer or browser with a QR code, and use more than one account on the same phone.'],
          ['Languages and accessibility.', 'Many languages, higher contrast and animation controls.'],
          ['Zanply Premium.', 'An optional subscription with extra Status, larger files, doubled limits, unlimited AI, cloud backup, stealth privacy tools, scheduled messages and more.']]);
        bizSection(z, 'Our commitment', ['We build Zanply to be reliable, respectful of your privacy and easy for everyone to use. We keep improving it with every update, guided by the feedback of the people who use it.']);
      });
    }
