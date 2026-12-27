/* chats.js - Zanply chats code: the chat list, starting a chat, the chat screen (messages, ticks, online / last seen, open / close, send, outbox),
   Settings > Chats (chat history, chat settings, archive, chat folders) and the styles that belong to the chat list and the chat screen.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script, so these functions exist when the app starts (boot() uses them straight away).
   Nothing here touches the page while it loads: the statements that attach listeners / timers are in the chatsBind* functions, which index.html calls
   at the same place in the app script where that code used to be. */

/* ===== chat styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zChatsCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZCHATS_CSS = [
String.raw`#msgs { flex: 1; overflow-y: auto; padding: 14px 12px; display: flex; flex-direction: column; gap: 6px; }
    .bub { max-width: 78%; padding: 8px 12px; border-radius: 14px; background: var(--card); border: 1px solid var(--border); align-self: flex-start; word-wrap: break-word; white-space: pre-wrap; }
    .bub.mine { align-self: flex-end; background: var(--acc,#21c063); border-color: var(--acc,#21c063); color: #06140c; }
    .bub small { display: block; text-align: right; font-size: 11px; opacity: .65; margin-top: 2px; }
    .comp { display: flex; gap: 8px; padding: 10px 12px calc(10px + env(safe-area-inset-bottom, 0px)); border-top: 1px solid var(--border); background: var(--card); }
    .comp input { margin: 0; flex: 1 1 auto; width: auto; min-width: 0; border-radius: 999px; }
    .comp button { flex: none; width: auto; padding: 0 22px; }
    .comp button { border-radius: 999px; background: var(--acc,#21c063); border-color: var(--acc,#21c063); color: #06140c; font-weight: 600; }
    `,
String.raw`.thinfo{flex:1;min-width:0;cursor:pointer}
    `,
String.raw`.comp{align-items:center}
    .comp .ic{width:42px;height:42px;padding:0;border-radius:50%;font-size:22px;flex:none}
    .plusmenu{position:absolute;left:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));background:var(--card);border:1px solid var(--border);border-radius:16px;padding:6px;z-index:9;display:flex;flex-direction:column;min-width:190px;box-shadow:0 8px 24px rgba(0,0,0,.4)}
    .plusmenu button{border:none;text-align:left;padding:10px 12px;border-radius:10px;width:auto}
    .emojibox{position:absolute;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));background:var(--card);border:1px solid var(--border);border-radius:16px;padding:8px;z-index:9;display:flex;flex-wrap:wrap;gap:2px}
    .emojibox button{border:none;background:transparent;font-size:26px;padding:4px 8px;width:auto}
    `,
String.raw`.bub.pending{opacity:1}
      `,
String.raw`.th-head #thAudio,.th-head #thVideo,.th-head #thInfoBtn{border:none;background:transparent;padding:6px 8px;color:var(--text)}
    .thinfo small{display:block;color:var(--muted)}
    .comp input{background:var(--card);border:none;border-radius:999px;padding:12px 18px}
    .comp .send{background:#25d366;color:#06140c}
    `,
String.raw`.bub.kept small::before{content:"\1F516 "}#msgs.acp,#msgs.acp *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
    `,
String.raw`.gfrom{display:block;font-size:12px;font-weight:600;color:#8b5cf6;margin-bottom:2px}
    .blockbar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;background:#2a1a1a;color:#ffb4b4;font-size:14px}
    .blockbar.hidden{display:none}
    .blockbar button{background:none;border:1px solid #ffb4b4;color:#ffb4b4;border-radius:999px;padding:6px 14px;font:inherit;font-size:13px}
    #threadView.isblocked .comp,#threadView.isblocked #plusMenu,#threadView.isblocked #emojiBox{display:none}
    `,
String.raw`#threadView .th-head{gap:2px;padding-left:4px;padding-right:4px}
    #threadView .th-head #thBack{padding:6px 2px}
    #threadView .th-head .av{width:38px;height:38px;font-size:16px;border-radius:50%;margin:0 6px 0 2px}
    #thName{font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #thPhone:empty{display:none}
    #thPhone{font-size:13px}
    #thPhone.pon{color:#25d366;font-weight:600}
    `,
String.raw`#threadView .th-head #thVideo,#threadView .th-head #thAudio,#threadView .th-head #thInfoBtn{padding:8px 7px}
    `,
String.raw`.bub.media{padding:4px}
    .bub.media small{padding:0 8px 2px}
    .mimg{width:min(240px,62vw);min-height:90px;border-radius:12px;background:rgba(0,0,0,.25);overflow:hidden;position:relative;display:flex;align-items:center;justify-content:center;color:#9aa3ab;font-size:13px;text-align:center}
    .mimg img{width:100%;height:100%;object-fit:cover;display:none}
    .mimg.ok img{display:block}
    .mimg:not(.ok):not(.err)::after{content:'';width:26px;height:26px;border:3px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:ldspin .8s linear infinite}
    .maud{display:flex;align-items:center;gap:10px;min-width:210px;padding:6px 8px}
    .mplay{width:38px;height:38px;border-radius:50%;border:none;background:rgba(0,0,0,.25);color:inherit;font-size:15px;padding:0;flex:none}
    .mbar{flex:1;height:5px;border-radius:3px;background:rgba(127,127,127,.4);overflow:hidden}
    .mbar i{display:block;height:100%;width:0;background:currentColor}
    .mdur{font-size:12px;opacity:.8;min-width:34px;text-align:right}
    .mfile{display:flex;align-items:center;gap:10px;padding:6px 8px;min-width:200px;cursor:pointer}
    .mfile .fic{width:40px;height:40px;border-radius:10px;background:rgba(0,0,0,.22);display:flex;align-items:center;justify-content:center;flex:none}
    .mfile b{display:block;font-size:14px;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .mfile .fs{font-size:12px;opacity:.7}
    .bub.loc,.bub.game{padding:10px 12px}
    .locb,.gagain{margin-top:8px;border:none;border-radius:10px;padding:9px 14px;font:inherit;font-size:14px;font-weight:600;background:rgba(0,0,0,.25);color:inherit}
    .locs{font-size:12px;opacity:.75;margin-top:2px}
    .gtitle{font-weight:700}.gstat{font-size:13px;opacity:.85;margin-top:2px}
    .ggrid{display:grid;grid-template-columns:repeat(3,62px);gap:6px;margin:10px 0 2px}
    .gcell{width:62px;height:62px;border-radius:10px;border:1px solid rgba(127,127,127,.45);background:rgba(0,0,0,.2);color:inherit;font-size:28px;font-weight:800;padding:0}
    .gcell.x{color:#ff5a5a}.gcell.o{color:#4da3ff}
    .recbar{display:flex;align-items:center;gap:12px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));background:var(--card);border-top:1px solid var(--border)}
    .recbar.hidden{display:none}
    .recbar button{border:none;background:transparent;color:var(--text);padding:8px}
    #recSend{background:var(--acc,#21c063);color:#06140c;border-radius:50%;width:46px;height:46px;display:flex;align-items:center;justify-content:center;padding:0}
    .recdot{width:12px;height:12px;border-radius:50%;background:#ef4444;animation:recblink 1s infinite}
    @keyframes recblink{50%{opacity:.25}}
    `,
String.raw`.emojibox{max-height:300px;overflow-y:auto;align-content:flex-start}
    .emojibox .ect{display:flex;width:100%;gap:2px;border-bottom:1px solid var(--border);padding-bottom:4px;margin-bottom:4px;position:sticky;top:-8px;background:var(--card);z-index:2;overflow-x:auto;scrollbar-width:none}
    .emojibox .ect::-webkit-scrollbar{display:none}
    .emojibox .ect button{font-size:22px;opacity:.55;flex:0 0 auto;padding:4px 11px}
    .emojibox .ect button.on{opacity:1;border-bottom:2px solid var(--acc,#21c063)}
    .emojibox .etone{display:flex;width:100%;gap:10px;align-items:center;justify-content:center;padding:4px 0 8px}
    .emojibox .etone.hidden{display:none}
    .emojibox .etone button{width:24px;height:24px;min-width:24px;padding:0;border-radius:50%;border:2px solid transparent;flex:none}
    .emojibox .etone button.on{border-color:var(--accent);box-shadow:0 0 0 2px var(--card) inset}
    .emojibox .egrid{display:flex;flex-wrap:wrap;gap:2px;width:100%}

    `,
String.raw`.bub.mine{background:var(--thmine,var(--acc,#21c063));border-color:var(--thmine,var(--acc,#21c063));color:var(--thtxt,#06140c)}
    .bub{font-size:var(--msgfs,16px)}
    `,
String.raw`.comp{gap:2px;padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));align-items:center}
    .comp .ghost{display:flex;align-items:center;justify-content:center;width:42px;height:42px;padding:0;border:none;border-radius:50%;background:transparent;color:#25d366;flex:none}
    .comp .cl{display:flex;align-items:center;flex:none;overflow:hidden;max-width:200px;opacity:1;transition:max-width .2s ease,opacity .15s ease}
    .comp.typing .cl{max-width:0;opacity:0;pointer-events:none}
    .comp #btnExpand{display:none;width:34px}
    .comp.typing #btnExpand{display:flex}
    .comp .inbox{flex:1 1 auto;min-width:0;display:flex;align-items:center;background:rgba(127,127,127,.2);border-radius:26px;padding-right:2px}
    .comp .inbox input{flex:1 1 auto;width:100%;min-width:0;margin:0;border:none;border-radius:0;background:transparent;padding:13px 6px 13px 16px;font-size:16px;transition:padding .15s ease,font-size .15s ease}
    .comp.typing .inbox input{padding:16px 6px 16px 18px;font-size:18px}
    .comp .inbox input:focus{outline:none}
    .comp .inbox .ghost{width:38px;height:38px}
    .comp #btnLike{display:flex}
    .comp #btnSendMsg{display:none;width:44px;height:44px;border:none;background:#25d366;color:#06140c;align-items:center;justify-content:center;padding:0}
    .comp.hastext #btnLike{display:none}
    .comp.hastext #btnSendMsg{display:flex}

    `,
String.raw`.plusmenu{left:10px;bottom:calc(72px + env(safe-area-inset-bottom,0px));border-radius:20px;padding:8px 0;min-width:230px;box-shadow:0 10px 30px rgba(0,0,0,.5)}
    .plusmenu button{display:flex;align-items:center;gap:20px;width:100%;padding:15px 22px;font-size:18px;border-radius:0;color:var(--text)}
    .plusmenu button svg{width:26px;height:26px;flex:none;color:#25d366}

    `,
String.raw`.comp .inbox{align-items:flex-end}
    .comp .inbox .ghost{align-self:flex-end}
    .comp .inbox textarea{flex:1 1 auto;width:100%;min-width:0;margin:0;border:none;border-radius:0;background:transparent;color:var(--text);padding:15px 6px 15px 18px;font:inherit;font-size:18px;line-height:22px;min-height:52px;height:52px;resize:none;max-height:132px;overflow-y:auto;box-sizing:border-box;display:block;transition:padding .15s ease,font-size .15s ease}
    .comp.typing .inbox textarea{padding:15px 6px 15px 18px;font-size:18px}
    .comp .inbox textarea::placeholder{font-size:18px;line-height:22px;opacity:.7}
    .comp .inbox{min-height:52px;border-radius:26px}
    .comp .inbox .ghost svg{width:30px;height:30px}
    .comp .inbox .ghost{align-self:center}
    .comp .inbox textarea:focus{outline:none}
    `,
String.raw`#msgs .bub{font-size:var(--msgfs,16px)!important}
    #msgs .bub small{font-size:11px!important}
    #msgs .bub small .tk{display:inline-block;margin-left:4px;vertical-align:-1px;line-height:0}
    `,
String.raw`#msgs .bub{position:relative;border:none;border-radius:12px;background:#2b3238;color:#fff}
    #msgs .bub:not(.mine){border-top-left-radius:3px}
    #msgs .bub.mine{border-top-right-radius:3px;background:var(--thmine,#005c4b);color:var(--thtxt,#fff)}
    #msgs .bub::before{content:"";position:absolute;top:0;width:9px;height:13px;background:inherit}
    #msgs .bub:not(.mine)::before{left:-8px;clip-path:polygon(100% 0,100% 100%,0 0)}
    #msgs .bub.mine::before{right:-8px;clip-path:polygon(0 0,0 100%,100% 0)}
    `,
String.raw`#msgs .bub:not(.mine) + .bub:not(.mine){border-top-left-radius:12px}
    #msgs .bub.mine + .bub.mine{border-top-right-radius:12px}
    #msgs .bub small .tk.r{color:#8be9fd;opacity:1}
    `,
String.raw`#msgs .bub.fresh{animation:bubin .22s ease}
    `,
String.raw`html.noanim-emoji #emojiBox,html.noanim-emoji #plusMenu{animation:none!important}
    `,
String.raw`#threadView{background:#030806}
#threadView .th-head{background:radial-gradient(ellipse at 78% -40%,rgba(37,211,102,.35),transparent 60%),linear-gradient(#07140d,#040a07);border-bottom:1.5px solid rgba(37,211,102,.55);box-shadow:0 2px 18px rgba(37,211,102,.25);padding-top:calc(12px + env(safe-area-inset-top,0px));padding-bottom:12px}
#threadView .th-head #thBack{color:#fff}
#threadView .th-head .av{width:54px;height:54px;margin:0 8px 0 2px;position:relative;box-shadow:0 0 0 2px #0d5a31,0 0 12px rgba(37,211,102,.5);overflow:visible}
#threadView .th-head:has(#thPhone.pon) #thAv::after{content:'';position:absolute;right:0;bottom:0;width:15px;height:15px;border-radius:50%;background:#25d366;border:2.5px solid #07140d}
.thinfo b{font-size:21px;font-weight:700}
.thinfo small{display:block;font-size:15px}
#thPhone.pon{color:#25d366}#thPhone.pon::before{content:'';display:inline-block;width:10px;height:10px;border-radius:50%;background:#25d366;margin-right:6px}
#threadView .th-head #thAudio,#threadView .th-head #thVideo{order:2;width:50px;height:50px;border-radius:50%;padding:0!important;margin-left:8px;display:flex;align-items:center;justify-content:center;color:#fff;background:radial-gradient(circle at 50% 30%,#14703f,#06301c)!important;border:1.5px solid rgba(61,255,140,.6)!important;box-shadow:0 0 14px rgba(37,211,102,.45)}
#threadView .th-head #thAudio{order:2}#threadView .th-head #thVideo{order:3}#threadView .th-head #thInfoBtn{order:4;color:#fff}
#msgs{background:radial-gradient(ellipse at 75% 28%,rgba(20,140,70,.38),transparent 55%),radial-gradient(ellipse at 60% 80%,rgba(37,211,102,.20),transparent 50%),#020504;gap:8px;padding:14px 14px}`,
String.raw`.bub{border-radius:24px 24px 24px 8px;background:linear-gradient(145deg,rgba(40,48,52,.95),rgba(16,21,24,.95))!important;border:1px solid rgba(255,255,255,.08)!important;box-shadow:0 0 0 1px rgba(37,211,102,.10),0 4px 14px rgba(0,0,0,.4);color:#fff!important;padding:10px 18px}
.bub.mine{border-radius:24px 24px 8px 24px;background:linear-gradient(135deg,#0b5f33,#16a255)!important;border:1px solid rgba(61,255,140,.6)!important;box-shadow:0 0 16px rgba(37,211,102,.4)}`,
String.raw`.bub .gfrom{flex-basis:100%}
.bub.media,.bub.loc,.bub.game{padding:5px;border-radius:26px;border:1.5px solid rgba(61,255,140,.6)!important;box-shadow:0 0 16px rgba(37,211,102,.35);overflow:hidden}
.bub.media small,.bub.loc small{padding:2px 10px 4px}`,
String.raw`.bub.mine .tk{color:#bfe9d0}.bub.mine .tk.r{color:#3cc8ff}
.bub.callb{display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:28px;border:1.5px solid rgba(61,255,140,.55)!important;min-width:250px}
.bub.callb .cic{width:50px;height:50px;border-radius:50%;background:#1b2428;display:flex;align-items:center;justify-content:center;flex:none;color:#fff}
.bub.callb .ctx{flex:1;min-width:0}.bub.callb .ctx b{display:block;font-size:20px}.bub.callb .ctx small{display:block;text-align:left;font-size:16px;opacity:.8;margin:0}
.bub.callb .cgo{width:54px;height:54px;border-radius:50%;border:none;padding:0;background:radial-gradient(#2fe27a,#0d9b4a);color:#04150b;display:flex;align-items:center;justify-content:center;flex:none;box-shadow:0 0 14px rgba(37,211,102,.55)}`,
String.raw`#comp.comp{background:linear-gradient(#07140d,#040a07);border-top:1.5px solid rgba(37,211,102,.55);box-shadow:0 -4px 22px rgba(37,211,102,.25);border-radius:32px 32px 0 0;padding:12px 12px calc(12px + env(safe-area-inset-bottom,0px));gap:6px}
#comp .cl{display:contents}
#comp.typing #btnPlus,#comp.typing #btnCamera,#comp.typing #btnGallery{display:none}
#comp .inbox{order:1;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:30px;min-height:58px;align-items:center}
#comp .inbox #btnEmoji{order:-1;color:#fff;margin-left:6px}
#comp .inbox textarea{padding-left:6px}
#comp #btnPlus{order:2}#comp #btnCamera{order:3}#comp #btnGallery{order:4}
#comp .ghost{color:#e8f5ee}
#comp #btnLike{display:none!important}
#comp #btnMic,#comp #btnSendMsg{order:5;width:62px;height:62px;border-radius:50%;padding:0;border:1.5px solid #5dffa5;background:radial-gradient(circle at 50% 30%,#2fe27a,#0d9b4a)!important;color:#04150b;box-shadow:0 0 20px rgba(37,211,102,.6);display:flex;align-items:center;justify-content:center;flex:none}
#comp #btnMic svg,#comp #btnSendMsg svg{width:30px;height:30px}
#comp.hastext #btnMic{display:none}
#comp:not(.hastext) #btnSendMsg{display:none}`,
String.raw`#threadView{background:#070b0d}
#threadView .th-head{background:#0f1519!important;border-bottom:1px solid var(--border)!important;box-shadow:none!important}
#threadView .th-head .av{box-shadow:none!important}
#threadView .th-head #thAudio,#threadView .th-head #thVideo{box-shadow:none!important;background:rgba(255,255,255,.07)!important;border:none!important}
#msgs{background:#070b0d!important}`,
String.raw`.bub{box-shadow:none!important;border:1px solid rgba(255,255,255,.06)!important;background:#1a2227!important}
.bub.mine{background:#0f5f38!important;border-color:transparent!important}
.bub.media,.bub.loc,.bub.game,.bub.callb{border:1px solid rgba(255,255,255,.10)!important;box-shadow:none!important}
.bub.callb .cgo{box-shadow:none}
#comp.comp{background:#0f1519;border-top:1px solid var(--border);box-shadow:none;border-radius:0}
#comp .inbox{border-color:rgba(255,255,255,.10)}
#comp #btnMic,#comp #btnSendMsg{box-shadow:none;border:none;background:#1fa95b!important}`,
String.raw`#comp #btnGallery{display:none!important}`,
String.raw`#comp .inbox{min-width:0;flex:1 1 auto}
#comp .inbox textarea{min-width:0;font-size:16px}
#comp .inbox textarea::placeholder{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`,
String.raw`#newMsg:empty{display:none}`,
String.raw`#threadView,#msgs{background-color:#040806!important}
#threadView .th-head,#comp.comp{background:#09110c!important}
.bub:not(.mine){background:#131c17!important}`,
String.raw`#msgs{background:#070b0d url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' fill='none' stroke='rgba%28255%2C255%2C255%2C0.07%29' stroke-width='2' stroke-linejoin='round'%3E%3Cpath d='M20 40 70 20 52 70 42 50z'/%3E%3Ccircle cx='150' cy='45' r='16'/%3E%3Cpath d='M143 42h1M157 42h1M143 51q7 6 14 0'/%3E%3Cpath d='M40 150c-12-10-16-22-8-28 6-4 12 0 14 4 2-4 8-8 14-4 8 6 4 18-8 28z'/%3E%3Cpath d='M140 130h44a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8h-30l-12 10v-10a8 8 0 0 1-2-8z'/%3E%3C/svg%3E")!important}
#threadView .th-head #thInfoBtn{width:40px;height:50px;padding:0;display:flex;align-items:center;justify-content:center}`,
String.raw`#comp.comp{padding:14px 10px calc(14px + env(safe-area-inset-bottom,0px))!important}
#comp .inbox{min-height:70px!important;border-radius:35px!important}
#comp .inbox textarea{box-sizing:border-box!important;min-height:70px!important;font-size:19px!important;padding-top:24px!important;padding-bottom:24px!important}
#comp .inbox textarea::placeholder{font-size:19px!important}
#plusMenu{position:fixed!important;left:0!important;right:0!important;bottom:0!important;min-width:0!important;border-radius:28px 28px 0 0!important;padding:26px 12px calc(26px + env(safe-area-inset-bottom,0px))!important;display:grid!important;grid-template-columns:repeat(3,1fr);gap:22px 4px;background:#10171b!important;border:none!important;border-top:1px solid rgba(255,255,255,.1)!important;z-index:60!important;box-shadow:0 -10px 40px rgba(0,0,0,.6)!important}
#plusMenu.hidden{display:none!important}
#plusMenu button{display:flex!important;flex-direction:column!important;align-items:center!important;gap:9px!important;padding:0!important;width:auto!important;background:none!important;font-size:14px!important;text-align:center}
#plusMenu button svg{width:62px!important;height:62px!important;padding:17px;border-radius:50%;background:rgba(37,211,102,.16);color:#25d366!important;box-sizing:border-box}`,
String.raw`#msgs .zmsel{outline:2px solid rgba(37,211,102,.7);outline-offset:2px}
#msgs .bub{-webkit-touch-callout:none}#msgs .bub img,#msgs .bub video{-webkit-touch-callout:none;-webkit-user-drag:none}`,
String.raw`#comp .inbox{min-height:60px!important;border-radius:32px!important}
#comp .inbox textarea{min-height:60px!important;padding-top:19px!important;padding-bottom:19px!important;font-size:18px!important}
#comp #btnMic{width:46px!important;height:46px!important;min-width:46px}
#comp #btnMic svg{width:22px!important;height:22px!important}
#comp #btnPlus svg,#comp #btnCamera svg{width:26px!important;height:26px!important}`,
String.raw`#msgs .bub.vsel{outline:2px solid #25d366;box-shadow:0 0 0 999px rgba(37,211,102,.14) inset}`,
String.raw`#threadView{background:#0b1115!important}`,
String.raw`#threadView .th-head{background:#0e1519!important;border:0!important;box-shadow:none!important;min-height:64px;align-items:center;gap:0!important;padding:calc(8px + env(safe-area-inset-top,0px)) 4px 8px 2px!important}
#threadView .th-head #thBack{color:#fff!important;padding:8px 2px 8px 6px!important}
#threadView .th-head .av{width:42px!important;height:42px!important;font-size:18px!important;margin:0 12px 0 4px!important;border-radius:50%!important;box-shadow:none!important}
#threadView .th-head #thAv{position:relative;overflow:visible}
html body #threadView .th-head #thAv.onl::after{content:'';display:block!important;position:absolute;right:-1px;bottom:-1px;width:10px!important;height:10px!important;border-radius:50%;background:#25d366;border:2px solid var(--card,#fff)!important}
#threadView .th-head:has(#thPhone.pon) #thAv:not(.onl)::after{display:none!important}
html body #threadView #thHeadBar.th-head .thinfo small.pon{color:#1fa855!important}
#threadView .th-head .thinfo{flex:1;min-width:0}
#threadView #thName{color:#fff!important;font-size:21px!important;font-weight:500!important}
#threadView #thPhone{color:#8696a0!important;font-size:13px!important}
#threadView #thPhone.pon::before{display:none}
#threadView .th-head #thVideo,#threadView .th-head #thAudio,#threadView .th-head #thInfoBtn{width:44px!important;height:44px!important;border-radius:0!important;padding:0!important;margin:0!important;display:flex;align-items:center;justify-content:center;background:transparent!important;border:0!important;box-shadow:none!important;color:#fff!important}
#threadView .th-head #thVideo{order:2}#threadView .th-head #thAudio{order:3}#threadView .th-head #thInfoBtn{order:4}`,
String.raw`#msgs{background-color:#0b1115!important;gap:3px!important;padding:10px 10px!important}
#msgs:not([style*="background"]){background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260' fill='none' stroke='rgba(255,255,255,0.055)' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M22 40 70 20 54 66 44 48z'/%3E%3Ccircle cx='150' cy='38' r='15'/%3E%3Cpath d='M144 35h1M156 35h1M144 43q6 5 12 0'/%3E%3Cpath d='M214 52c-10-8-14-18-7-23 5-3 9 0 11 3 2-3 6-6 11-3 7 5 3 15-7 23z' transform='translate(-12 0)'/%3E%3Cpath d='M30 120h40a7 7 0 0 1 7 7v18a7 7 0 0 1-7 7H50l-10 9v-9a7 7 0 0 1-10-7z'/%3E%3Cpath d='M120 100l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z'/%3E%3Crect x='180' y='108' width='40' height='30' rx='6'/%3E%3Ccircle cx='200' cy='123' r='8'/%3E%3Cpath d='M40 210V186l24-5v24'/%3E%3Ccircle cx='34' cy='210' r='6'/%3E%3Ccircle cx='58' cy='205' r='6'/%3E%3Cpath d='M120 190c8 0 14 5 14 12s-6 12-14 12-14-5-14-12 6-12 14-12z'/%3E%3Cpath d='M114 202q6 6 12 0'/%3E%3Cpath d='M190 180h8l4 10-5 3a20 20 0 0 0 10 10l3-5 10 4v8a5 5 0 0 1-5 5 38 38 0 0 1-34-34 5 5 0 0 1 5-5z' transform='translate(0 8) scale(.9)'/%3E%3C/svg%3E")!important;background-size:260px 260px!important}`,
String.raw`#msgs .bub{background:#1f2a30!important;border:0!important;box-shadow:none!important;border-radius:12px!important;color:#fff!important;font-weight:600;padding:7px 10px 6px 12px!important;max-width:82%;gap:0 14px!important}
#msgs .bub:not(.mine){border-top-left-radius:3px!important}
#msgs .bub.mine{background:#124d38!important;border-top-right-radius:3px!important;border-top-left-radius:12px!important}
#msgs .bub.media,#msgs .bub.loc,#msgs .bub.game,#msgs .bub.callb{padding:4px!important}
#msgs .bub.callb{padding:12px 14px!important}`,
String.raw`#msgs .bub small{font-size:12px!important;font-weight:400!important;color:rgba(255,255,255,.6)!important;opacity:1!important}
#msgs .bub.mine small{color:rgba(255,255,255,.65)!important}
#msgs .bub.shit{outline:1px solid rgba(255,213,74,.45)}
#msgs .bub.scur{outline:2px solid #ffd54a}`,
String.raw`#msgs .dpill{align-self:center;padding:5px 14px!important;border-radius:10px!important;border:0!important;background:#1d282e!important;color:#9fb0ba!important;font-size:14px!important;font-weight:500;box-shadow:none!important;margin:10px 0 6px!important}`,
String.raw`#comp.comp{background:#0b1115!important;border:0!important;box-shadow:none!important;border-radius:0!important;gap:6px!important;align-items:center;padding:6px 8px calc(8px + env(safe-area-inset-bottom,0px))!important}
#comp .inbox{flex:1 1 auto!important;width:auto;min-width:0;background:#1c262b!important;border:0!important;border-radius:28px!important;min-height:52px!important;padding-right:100px!important;align-items:center}
#comp.typing .inbox{padding-right:52px!important}
#comp .inbox textarea{box-sizing:border-box!important;min-height:52px!important;padding:15px 4px!important;font-size:19px!important;font-weight:600;line-height:22px!important;color:#fff}
#comp .inbox textarea::placeholder{color:#8a98a0!important;font-size:19px!important;font-weight:600}
#comp .inbox #btnEmoji{color:#a8b4bb!important;margin-left:8px}
#comp #btnCamera,#comp #btnGallery{display:none!important}
#comp #btnPlus{width:44px!important;height:44px!important;padding:0!important;display:flex;align-items:center;justify-content:center;color:#a8b4bb!important;position:relative;z-index:1;margin-left:-105px!important}
#comp.typing #btnPlus{display:none!important}
#comp #btnMic,#comp #btnSendMsg{width:42px!important;height:42px!important;min-width:42px;border-radius:50%!important;border:0!important;box-shadow:none!important;background:#1fa855!important;color:#06140c!important;position:relative;z-index:1;margin-left:-4px!important}
#comp.typing #btnMic,#comp.typing #btnSendMsg{margin-left:-53px!important}
#comp #btnMic svg,#comp #btnSendMsg svg{width:22px!important;height:22px!important}`,
String.raw`html.islight #threadView{background:#efeae2!important}
html.islight #threadView .th-head{background:#f7f8fa!important;border-bottom:1px solid #e1e5e8!important}
html.islight #threadView .th-head #thBack,html.islight #threadView .th-head #thVideo,html.islight #threadView .th-head #thAudio,html.islight #threadView .th-head #thInfoBtn{color:#54656f!important}
html.islight #threadView #thName{color:#111b21!important}
html.islight #threadView #thPhone{color:#667781!important}
html.islight #msgs{background-color:#efeae2!important}
html.islight #msgs:not([style*="background"]){background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260' fill='none' stroke='rgba(0,0,0,0.07)' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M22 40 70 20 54 66 44 48z'/%3E%3Ccircle cx='150' cy='38' r='15'/%3E%3Cpath d='M144 35h1M156 35h1M144 43q6 5 12 0'/%3E%3Cpath d='M214 52c-10-8-14-18-7-23 5-3 9 0 11 3 2-3 6-6 11-3 7 5 3 15-7 23z' transform='translate(-12 0)'/%3E%3Cpath d='M30 120h40a7 7 0 0 1 7 7v18a7 7 0 0 1-7 7H50l-10 9v-9a7 7 0 0 1-10-7z'/%3E%3Cpath d='M120 100l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z'/%3E%3Crect x='180' y='108' width='40' height='30' rx='6'/%3E%3Ccircle cx='200' cy='123' r='8'/%3E%3Cpath d='M40 210V186l24-5v24'/%3E%3Ccircle cx='34' cy='210' r='6'/%3E%3Ccircle cx='58' cy='205' r='6'/%3E%3Cpath d='M120 190c8 0 14 5 14 12s-6 12-14 12-14-5-14-12 6-12 14-12z'/%3E%3Cpath d='M114 202q6 6 12 0'/%3E%3Cpath d='M190 180h8l4 10-5 3a20 20 0 0 0 10 10l3-5 10 4v8a5 5 0 0 1-5 5 38 38 0 0 1-34-34 5 5 0 0 1 5-5z' transform='translate(0 8) scale(.9)'/%3E%3C/svg%3E")!important}
html.islight #msgs .bub{background:#fff!important;color:#111b21!important;box-shadow:0 1px 1px rgba(11,20,26,.13)!important}
html.islight #msgs .bub.mine{background:#d9fdd3!important}`,
String.raw`html.islight #msgs .bub small,html.islight #msgs .bub.mine small{color:rgba(17,27,33,.55)!important}
html.islight #msgs .tk,html.islight #msgs .bub.mine .tk{color:#8696a0}
html.islight #msgs .tk.r,html.islight #msgs .bub.mine .tk.r{color:#34b7f1}
html.islight #msgs .bub.callb .cic{background:#e9edef;color:#111b21}
html.islight #msgs .dpill{background:#fff!important;color:#54656f!important;box-shadow:0 1px 1px rgba(11,20,26,.12)!important}
html.islight #comp.comp{background:#efeae2!important}
html.islight #comp .inbox{background:#fff!important;box-shadow:0 1px 1px rgba(11,20,26,.1)}
html.islight #comp .inbox textarea{color:#111b21!important}
html.islight #comp .inbox textarea::placeholder{color:#667781!important}
html.islight #comp .inbox #btnEmoji,html.islight #comp #btnPlus,html.islight #comp .ghost{color:#54656f!important}
html.islight #comp #btnMic,html.islight #comp #btnSendMsg{color:#fff!important}`,
String.raw`html.islight .blockbar,html.islight .blockbar button{color:#b42318}
html.islight .blockbar{background:#fdecec}`,
String.raw`#msgs .bub.media{overflow:visible!important}`,
String.raw`.bub.media.mine .mfwd{left:-46px}.bub.media:not(.mine) .mfwd{right:-46px}`,
String.raw`#msgs .bub.media.ovt small{position:absolute!important;right:12px;bottom:10px;margin:0!important;background:rgba(0,0,0,.45);color:#fff!important;border-radius:10px;padding:1px 7px!important;line-height:1.5}`,
String.raw`.maud{display:grid!important;align-items:center;column-gap:10px;min-width:240px;padding:6px 8px 0!important}
.maud.mine{grid-template-columns:46px 32px 1fr;grid-template-areas:"av play bar" ". dur dur"}
.maud.rx{grid-template-columns:32px 1fr 46px;grid-template-areas:"play bar av" "dur dur ."}
.maud .mav{grid-area:av;position:relative;width:44px;height:44px}
.maud .mav .av{width:44px!important;height:44px!important;font-size:18px!important}
.maud .mmic{position:absolute;bottom:-3px;color:#25d366;display:flex;background:inherit}
.maud.mine .mmic{right:-5px}.maud.rx .mmic{left:-5px}
.maud .mplay{grid-area:play;background:transparent!important;color:#c9d2d6;font-size:20px;width:32px;height:32px}
.maud .mbar{grid-area:bar;position:relative;height:26px;background:none!important;overflow:visible!important;display:flex;align-items:center;border-radius:0}
.maud .wv{display:flex;align-items:center;gap:2px;width:100%;height:26px}
.maud .wv i{display:block;width:3px;flex:none;border-radius:2px;background:currentColor;opacity:.4;height:8px}
.maud .kn{position:absolute;left:0;top:50%;width:13px!important;height:13px!important;margin:-6px 0 0 0;border-radius:50%;background:#25d366!important;transition:left .15s linear}
.maud .mdur{grid-area:dur;text-align:left!important;min-width:0!important;margin-top:-2px}`,
String.raw`.bub.pending .mretry{display:none}
.bub.pending.failed .mretry{display:block;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;background:rgba(0,0,0,.72);color:#fff;border:1px solid rgba(255,255,255,.5);border-radius:18px;padding:7px 20px;font-size:14px;font-weight:600}
.bub.pending.failed.vo .mretry{position:static;transform:none;margin:4px 8px 6px;display:inline-block}`,
String.raw`html.zlive #msgs{position:relative;z-index:1}
html.zlive #threadView .th-head,html.zlive #comp{position:relative;z-index:2}`,
String.raw`html.noanim-msg #msgs{scroll-behavior:auto!important}`,
String.raw`#threadView{--dockH:0px}
#threadView #msgs#msgs{padding-bottom:calc(var(--dockH) + 10px)!important}
#threadView #comp.comp{position:relative;z-index:6;background:transparent!important;border:none!important;box-shadow:none!important;border-radius:0!important;overflow:visible!important;
  margin:calc(-1*var(--dockH)) 0 0 0!important;padding:6px 8px calc(8px + env(safe-area-inset-bottom,0px))!important;gap:8px!important;align-items:flex-end!important}`,
String.raw`#threadView #comp .inbox{display:flex!important;flex:1 1 0!important;min-width:0;order:1;align-items:center;background:var(--card,#fff)!important;border:none!important;border-radius:26px!important;min-height:44px!important;
  box-shadow:0 1px 5px rgba(0,0,0,.28);padding:0 4px!important}
#threadView #comp .inbox textarea,#threadView #comp #msgInput{flex:1 1 0!important;width:0!important;min-width:0!important;order:3;background:transparent!important;border:none!important;border-radius:0!important;
  box-shadow:none!important;padding:10px 6px!important;min-height:44px!important;height:44px;line-height:22px!important;font-size:17px!important}
#threadView #comp .inbox #btnEmoji{order:1;margin:0}
#threadView #comp .inbox #btnPlus,#threadView #comp .inbox #btnCamera{order:4;width:40px!important;height:40px!important;margin:0!important;position:static!important;background:transparent!important;border:none!important;color:var(--muted,#8a949c)!important}
#threadView #comp .inbox #btnEmoji{color:var(--muted,#8a949c)!important}
#threadView #comp .inbox .ghost svg{width:24px!important;height:24px!important}
#threadView #comp .inbox .ghost{width:38px!important;height:38px!important}
#threadView #comp .inbox #btnPlus,#threadView #comp .inbox #btnCamera{width:38px!important;height:38px!important}
#threadView #comp.typing .inbox textarea,#threadView #comp.typing #msgInput{padding:10px 6px!important;font-size:17px!important}
#threadView #comp #msgInput::placeholder{font-size:16px!important}
#threadView #comp #btnExpand,#threadView #comp #btnLike,#threadView #comp #btnGallery{display:none!important}`,
String.raw`#threadView #comp #msgInput{overflow:hidden!important}
#threadView #comp #msgInput::placeholder{font-size:16px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`,
String.raw`#threadView #comp:not(.hastext) #btnSendMsg{display:none!important}
#threadView #comp.hastext #btnSendMsg{display:flex!important}`,
String.raw`#threadView{--topH:0px}
html body #threadView #thHeadBar.th-head{position:relative;z-index:6;background:transparent!important;border:none!important;box-shadow:none!important;gap:8px!important;
  padding:calc(8px + env(safe-area-inset-top,0px)) 8px 6px!important;align-items:center!important}`,
String.raw`#threadView #msgs#msgs{margin-top:calc(-1*var(--topH))!important;padding-top:calc(var(--topH) + 8px)!important}`,
String.raw`html body #threadView #thHeadBar.th-head .thp button{background:transparent!important;border:none!important;box-shadow:none!important;border-radius:50%!important;box-sizing:border-box;
  width:34px!important;height:40px!important;min-width:0;padding:8px 5px!important;margin:0!important;color:var(--text)!important;order:0!important}
html body #threadView #thHeadBar.th-head .thp button svg{display:block;width:24px!important;height:24px!important;margin:auto}
html body #threadView #thHeadBar.th-head .thp-back button{width:44px!important;height:44px!important;padding:10px!important;color:var(--text)!important}
html body #threadView #thHeadBar.th-head .thp .av{width:36px!important;height:36px!important;min-width:36px;margin:0 10px 0 4px!important;box-shadow:none!important;font-size:16px!important;flex:none}
html body #threadView #thHeadBar.th-head .thinfo{flex:1 1 0;min-width:0;padding:0}
html body #threadView #thHeadBar.th-head .thinfo b{font-size:17px!important;line-height:1.2;font-weight:700;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html body #threadView #thHeadBar.th-head .thinfo small{font-size:13px!important;line-height:1.2;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`,
String.raw`#threadView #comp.typing #btnPlus{display:flex!important}
#threadView #comp #btnMic,#threadView #comp #btnSendMsg,#threadView #comp.typing #btnMic,#threadView #comp.typing #btnSendMsg{margin:0!important}
#threadView #comp .inbox,#threadView #comp.typing .inbox{padding-right:4px!important;min-height:46px!important}
#threadView #comp .inbox #btnPlus{margin:0!important}
#threadView #comp #msgInput{font-weight:600}
#threadView #comp #msgInput::placeholder{color:var(--muted,#8a949c)!important;font-weight:600;opacity:1}`,
String.raw`#comp.ztray #btnSendMsg,#threadView #comp.ztray #btnSendMsg{display:flex!important}
#comp.ztray #btnMic,#comp.ztray #btnLike,#threadView #comp.ztray #btnMic,#threadView #comp.ztray #btnLike{display:none!important}`,
String.raw`#comp.zbusy #btnSendMsg{opacity:.55;pointer-events:none}`,
String.raw`html body #plusMenu{max-height:70vh;max-height:70dvh;overflow-y:auto;grid-template-columns:repeat(3,minmax(0,1fr))!important}
@media (min-width:700px){html body #plusMenu{max-width:460px;margin:0 auto;border-radius:24px 24px 0 0!important}}`,
String.raw`#msgs .bub{overflow-wrap:anywhere;line-height:1.4}
#msgs .bub.mine + .bub:not(.mine),#msgs .bub:not(.mine) + .bub.mine{margin-top:8px}`,
String.raw`html body #msgs .bub.media:has(>.mcap)>.mimg,html body #msgs .bub.media:has(>.mcap)>.mvx{width:100%!important;max-width:none!important;max-height:440px;border-radius:0!important;grid-column:auto!important}
html body #msgs .bub.media:has(>.mcap)>.mimg:first-child,html body #msgs .bub.media:has(>.mcap)>.mvx:first-child{border-radius:16px 16px 0 0!important}
html body #msgs .bub.media:has(>.mcap)>.mimg img{height:100%;object-fit:cover}
html body #threadView #msgs .bub.media:has(>.mcap) :is(img,video){border-radius:0!important}
html body #msgs .bub.media:has(>.mcap)>.mcap{padding:8px 12px 2px!important;font-size:15px;line-height:1.4;grid-column:auto!important}
html body #msgs .bub.media:has(>.mcap)>.mcap.zclamp{display:-webkit-box;-webkit-line-clamp:12;-webkit-box-orient:vertical;overflow:hidden}`,
String.raw`html body.x #msgs .bub.media.ovt small,html body #msgs .bub.media.ovt small,html.islight body #msgs .bub.media.ovt small,html.islight body #msgs .bub.media.ovt.mine small{color:#fff!important;display:flex;align-items:center;gap:2px;opacity:1!important}
html body #msgs .bub.media.ovt small .tk{margin-left:2px;color:#fff}
html body #msgs .bub.media.ovt small .tk.r{color:#8be9fd}`
];
function zChatsCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-chats', n); s.textContent = ZCHATS_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== chats code (was in the main script of index.html) ===== */

    /* ---------- Chats ---------- */
    function openChats() {
      zOpenPage('Chats', function (b) {
        var s = chatSet();
        b.appendChild(mk('div', 'zsec', 'Chat settings'));
        zswitchRow(b, 'Enter is send', 'Enter key will send your message', s.enterSend, function (v) { setChatSet('enterSend', v); });
        zswitchRow(b, 'Media visibility', 'Show newly downloaded media in your device\u2019s gallery', s.media, function (v) { setChatSet('media', v); });
        var fr = mk('button', 'zir'), ft = mk('div', 'zt'); ft.appendChild(mk('div', '', 'Font size')); var fv = mk('div', 'zl', { small: 'Small', medium: 'Medium', large: 'Large' }[s.font]); ft.appendChild(fv); fr.appendChild(ft); b.appendChild(fr);
        fr.addEventListener('click', function () { zOpenPage('Font size', function (c) { zradios(c, '', [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']], chatSet().font, function (v) { setChatSet('font', v); fv.textContent = { small: 'Small', medium: 'Medium', large: 'Large' }[v]; }); }); });
        zswitchRow(b, 'Sticker suggestions', 'See suggested stickers as you type a message', s.stickers, function (v) { setChatSet('stickers', v); });
        b.appendChild(mk('div', 'zsep')); b.appendChild(mk('div', 'zsec', 'Archived chats'));
        zswitchRow(b, 'Keep chats archived', 'Archived chats will remain archived when you receive a new message', s.keepArch, function (v) { setChatSet('keepArch', v); });
        zrow2(b, 'archive', 'Archived chats', 'Press and hold a chat in your list to archive it', openArchived);
        b.appendChild(mk('div', 'zsep'));
        zrows(b, [['storage', 'Chat backup', function () { window.zpOpen.backup(); }], ['device', 'Transfer chats', openTransfer], ['chat', 'Chat history', openChatHistory]]);
      });
    }
    /* ---------- Chat history: every chat, with a readable copy you can keep on the phone ---------- */
    function bodyText(c, m) {
      var b = typeof m.body === 'string' ? m.body : '';
      if (b.indexOf('__call__') === 0) return Promise.resolve('[Call]');
      if (b.indexOf('__media__') === 0) return Promise.resolve('[Photo, video or file]');
      if (b.indexOf('__loc__') === 0) return Promise.resolve('[Location]');
      if (b.indexOf('__fwd__') === 0) return Promise.resolve('[Forwarded post]');
      if (b.indexOf('__game__') === 0) return Promise.resolve('[Game]');
      return E2E.decrypt(c.phone, b).catch(function () { return '[could not be read]'; });
    }
    function allMessagesOf(c) {
      var out = [], after = 0;
      return new Promise(function (res, rej) {
        (function next() {
          chatCall('history', { with: c.phone, after: after }).then(function (r) {
            var ms = r.messages || []; ms.forEach(function (m) { out.push(m); if (m.id > after) after = m.id; });
            if (ms.length < 200) res(out); else next();
          }).catch(rej);
        })();
      });
    }
    function chatToText(c) {
      var title = c.name || c.phone;
      return allMessagesOf(c).then(function (ms) {
        return Promise.all(ms.map(function (m) { return bodyText(c, m); })).then(function (tx) {
          var lines = ['Zanply chat with ' + title, ''];
          ms.forEach(function (m, i) {
            var d = new Date(m.at), p2 = function (n) { return ('0' + n).slice(-2); };
            var when = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
            lines.push('[' + when + '] ' + (m.mine ? 'Me' : (c.group && m.from ? m.from : title)) + ': ' + tx[i]);
          });
          return { text: lines.join('\n'), count: ms.length };
        });
      });
    }
    function openChatHistory() {
      /* only three actions; the chat list is read fresh when a button is tapped, locked chats are never touched */
      function pool(kind) {
        return (allChats || []).filter(function (c) {
          if (!c || !c.phone || isLocked(c.phone)) return false;
          if (kind === 'archive') return !isArchived(c) && !isHidden(c);
          return !isHidden(c);
        });
      }
      function done(msg) { try { renderChats(); } catch (e) {} try { updateCounts(); } catch (e) {} toast(msg, true); closeOv(); }
      zOpenPage('Chat history', function (b) {
        zrow2(b, 'archive', 'Archive all chats', 'Move every chat to Archived chats', function () {
          var l = pool('archive'); if (!l.length) return toast('There are no chats to archive');
          zconfirm('Archive all ' + l.length + (l.length === 1 ? ' chat?' : ' chats?'), function () { l.forEach(function (c) { setArchived(c.phone, true); }); done('All chats archived'); }, 'Archive');
        });
        zrow2(b, 'clear', 'Clear all chats', 'Remove the messages but keep the chats', function () {
          var l = pool('clear'); if (!l.length) return toast('There are no chats to clear');
          zconfirm('Clear all messages in every chat on this phone?', function () {
            var m = lsGet('zaply_cleared', {}), now = Date.now();
            l.forEach(function (c) { m[c.phone] = now; try { localStorage.removeItem('zaply_th_' + c.phone); } catch (e) {} });
            lsSet('zaply_cleared', m);
            try { if (openUser && m[openUser.phone] === now) { thCache = []; $('msgs').innerHTML = ''; } } catch (e) {}
            done('All chats cleared');
          }, 'Clear');
        });
        zrow2(b, 'delete', 'Delete all chats', 'Remove every chat from this phone', function () {
          var l = pool('delete'); if (!l.length) return toast('There are no chats to delete');
          zconfirm('Delete all chats? They are removed from your account and a chat comes back only if a new message arrives.', function () {
            deleteChats(l, function () { done('All chats deleted'); });
          }, 'Delete');
        });
      });
    }


    /* ---------- Chat settings (Enter is send, font size, stickers, archive) ---------- */
    function chatSet() { var d = { enterSend: false, media: true, font: 'medium', stickers: true, keepArch: true }; try { var s = JSON.parse(localStorage.getItem('zaply_chatset') || '{}'); for (var k in s) d[k] = s[k]; } catch (e) {} return d; }
    function setChatSet(k, v) { var s = chatSet(); s[k] = v; try { localStorage.setItem('zaply_chatset', JSON.stringify(s)); } catch (e) {} applyChatSet(); }
    function applyChatSet() {
      var s = chatSet(), hh = document.documentElement;
      hh.style.setProperty('--msgfs', '16px'); hh.classList.toggle('fs-s', s.font === 'small'); hh.classList.toggle('fs-l', s.font === 'large');
      var i = $('msgInput'); if (i) i.setAttribute('enterkeyhint', s.enterSend ? 'send' : 'enter');
      try { stkUpdate(); } catch (e) {}
    }
    function autoGrow() { var i = $('msgInput'); if (!i) return; i.style.height = 'auto'; var h = i.scrollHeight; if (!h) { i.style.height = ''; return; } i.style.height = Math.min(Math.max(h, 44), 132) + 'px'; }

    /* sticker suggestions: big emoji "stickers" that you can tap to send while typing */
    var STK = {
      hi: ['\ud83d\udc4b', '\ud83d\ude4b', '\ud83d\ude0a', '\ud83e\udd17'], hello: ['\ud83d\udc4b', '\ud83d\ude0a', '\ud83e\udd17', '\ud83d\ude4b'], hey: ['\ud83d\udc4b', '\ud83d\ude04', '\ud83d\ude4c'],
      love: ['\u2764\ufe0f', '\ud83d\ude0d', '\ud83d\ude18', '\ud83e\udd70', '\ud83d\udc95'], 'i love you': ['\u2764\ufe0f', '\ud83d\ude18', '\ud83e\udd70', '\ud83d\udc96'], miss: ['\ud83e\udd7a', '\ud83d\ude22', '\ud83d\udc94', '\u2764\ufe0f'],
      happy: ['\ud83d\ude04', '\ud83d\ude01', '\ud83e\udd73', '\ud83d\ude0a'], sad: ['\ud83d\ude22', '\ud83d\ude2d', '\ud83e\udd7a', '\ud83d\udc94'], lol: ['\ud83d\ude02', '\ud83e\udd23', '\ud83d\ude06', '\ud83d\ude39'],
      haha: ['\ud83d\ude02', '\ud83e\udd23', '\ud83d\ude06'], funny: ['\ud83d\ude02', '\ud83e\udd23', '\ud83d\ude1c'], thanks: ['\ud83d\ude4f', '\ud83d\ude4c', '\ud83d\ude0a', '\ud83e\udd1d'], thank: ['\ud83d\ude4f', '\ud83d\ude4c', '\ud83d\ude0a'],
      ok: ['\ud83d\udc4c', '\ud83d\udc4d', '\u2705', '\ud83c\udd97'], okay: ['\ud83d\udc4c', '\ud83d\udc4d', '\u2705'], yes: ['\u2705', '\ud83d\udc4d', '\ud83d\udcaf', '\ud83d\ude4c'], no: ['\ud83d\ude45', '\u274c', '\ud83d\udc4e'],
      sorry: ['\ud83d\ude4f', '\ud83d\ude14', '\ud83d\ude1e'], congrats: ['\ud83c\udf89', '\ud83e\udd73', '\ud83d\udc4f', '\ud83c\udf7e'], congratulations: ['\ud83c\udf89', '\ud83e\udd73', '\ud83d\udc4f', '\ud83c\udf7e'],
      birthday: ['\ud83c\udf82', '\ud83c\udf89', '\ud83c\udf88', '\ud83c\udf81', '\ud83e\udd73'], 'good morning': ['\u2600\ufe0f', '\ud83c\udf05', '\u2615', '\ud83d\ude0a'], morning: ['\u2600\ufe0f', '\ud83c\udf05', '\u2615'],
      'good night': ['\ud83c\udf19', '\ud83d\ude34', '\ud83d\udca4', '\ud83c\udf1f'], night: ['\ud83c\udf19', '\ud83d\ude34', '\ud83d\udca4'], sleep: ['\ud83d\ude34', '\ud83d\udca4', '\ud83d\ude2a'], cool: ['\ud83d\ude0e', '\ud83c\udd92', '\ud83d\udd25'],
      angry: ['\ud83d\ude21', '\ud83d\ude20', '\ud83e\udd2c'], mad: ['\ud83d\ude21', '\ud83d\ude20', '\ud83e\udd2c'], hungry: ['\ud83c\udf55', '\ud83c\udf54', '\ud83c\udf5f', '\ud83d\ude0b'], food: ['\ud83c\udf55', '\ud83c\udf54', '\ud83c\udf5c', '\ud83d\ude0b'],
      tired: ['\ud83d\ude34', '\ud83e\udd71', '\ud83d\ude29'], wow: ['\ud83d\ude2e', '\ud83e\udd2f', '\ud83d\ude32'], fire: ['\ud83d\udd25', '\ud83d\udca5'], kiss: ['\ud83d\ude18', '\ud83d\udc8b', '\ud83d\ude17'], hug: ['\ud83e\udd17', '\ud83e\udec2'],
      party: ['\ud83c\udf89', '\ud83e\udd73', '\ud83c\udf7e', '\ud83e\udea9'], money: ['\ud83d\udcb0', '\ud83e\udd11', '\ud83d\udcb5'], bye: ['\ud83d\udc4b', '\ud83d\ude22', '\u270c\ufe0f'], please: ['\ud83d\ude4f', '\ud83e\udd7a'], good: ['\ud83d\udc4d', '\ud83d\ude0a', '\ud83d\udcaf'],
      home: ['\ud83c\udfe0', '\ud83d\ude0c'], work: ['\ud83d\udcbc', '\ud83d\udcbb', '\ud83d\ude2e\u200d\ud83d\udca8'], phone: ['\ud83d\udcde', '\ud83d\udcf1'], call: ['\ud83d\udcde', '\ud83d\udcf1']
    };
    var EMO_RE = null; try { EMO_RE = new RegExp('^(?:\\p{Extended_Pictographic}(?:\\uFE0F|\\u200D\\p{Extended_Pictographic}|[\\u{1F3FB}-\\u{1F3FF}])*\\s*){1,3}$', 'u'); } catch (e) {}
    function isStickerBody(s) { return !!(EMO_RE && typeof s === 'string' && s.length > 0 && s.length <= 28 && EMO_RE.test(s.trim())); }
    var stkBar = null;
    function stkUpdate() {
      if (!stkBar) { stkBar = mk('div', 'stkbar hidden'); var c = $('comp'); if (c && c.parentNode) c.parentNode.insertBefore(stkBar, c); }
      var i = $('msgInput'), t = (i.value || '').toLowerCase().replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim(), list = null;
      if (chatSet().stickers && t && t.length < 40 && openWith) {
        list = STK[t]; if (!list) { var w = t.split(' '); list = STK[w.slice(-2).join(' ')] || STK[w[w.length - 1]]; }
      }
      stkBar.innerHTML = '';
      if (!list) { stkBar.classList.add('hidden'); return; }
      list.forEach(function (e) {
        var b = mk('button', 'stkb', e); b.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
        b.addEventListener('click', function () { if (!openWith) return; i.value = ''; syncComp(); queueMsg(openWith, e); });
        stkBar.appendChild(b);
      });
      stkBar.classList.remove('hidden');
    }

    /* ---------- Archive ---------- */
    function archMap() { return lsGet('zaply_arch', {}); }
    function isArchived(c) { return !!archMap()[c.phone]; }
    function setArchived(ph, on) { var a = archMap(); if (on) a[ph] = Date.now(); else delete a[ph]; lsSet('zaply_arch', a); }
    function archiveSweep() {
      if (chatSet().keepArch) return;
      var a = archMap(), ch = false;
      allChats.forEach(function (c) { if (a[c.phone] && !c.mine && new Date(c.at).getTime() > a[c.phone]) { delete a[c.phone]; ch = true; } });
      if (ch) lsSet('zaply_arch', a);
    }
    function archRow(box) {
      var n = allChats.filter(isArchived).length; if (!n || filt !== 'all' || ($('chatSearch').value || '').trim()) return;
      var r = mk('div', 'row archrow'), ic = mk('div', 'av'); ic.style.background = 'transparent'; ic.style.color = 'var(--muted)'; ic.innerHTML = zico('archive');
      var mid = mk('div', 'mid'); mid.appendChild(mk('b', '', 'Archived')); r.appendChild(ic); r.appendChild(mid); r.appendChild(mk('time', '', String(n)));
      r.addEventListener('click', openArchived); box.insertBefore(r, box.firstChild);
    }
    function openArchived() {
      zOpenPage('Archived chats', function (b) {
        var list = allChats.filter(isArchived);
        if (!list.length) return zempty(b, 'No archived chats. Press and hold a chat in your chat list to archive it.');
        list.forEach(function (c) {
          var r = mk('div', 'row'); r.style.padding = '12px 16px'; r.appendChild(avatar(c));
          var mid = mk('div', 'mid'); mid.appendChild(mk('b', '', shortUser(labelOf(c)))); mid.appendChild(mk('span', '', previewOf(c.last))); r.appendChild(mid);
          var u = mk('button', '', 'Unarchive'); u.addEventListener('click', function (e) { e.stopPropagation(); setArchived(c.phone, false); r.remove(); renderChats(); if (!b.querySelector('.row')) zempty(b, 'No archived chats.'); });
          r.appendChild(u); r.addEventListener('click', function () { closeOv(); openThread({ phone: c.phone, name: c.name, group: !!c.group }); }); b.appendChild(r);
        });
      });
    }
    function attachLong(r, c) {
      var tm = 0, sx = 0, sy = 0;
      function fire() { r._lp = true; if (navigator.vibrate) { try { navigator.vibrate(15); } catch (e) {} } chatActions(c); }
      r.addEventListener('touchstart', function (e) { r._lp = false; var t = e.touches[0]; sx = t.clientX; sy = t.clientY; clearTimeout(tm); tm = setTimeout(fire, 520); }, { passive: true });
      r.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (Math.abs(t.clientX - sx) > 8 || Math.abs(t.clientY - sy) > 8) clearTimeout(tm); }, { passive: true });
      ['touchend', 'touchcancel'].forEach(function (n) { r.addEventListener(n, function () { clearTimeout(tm); }, { passive: true }); });
      r.addEventListener('contextmenu', function (e) { e.preventDefault(); clearTimeout(tm); fire(); });
      r.addEventListener('click', function (e) { if (r._lp) { e.stopImmediatePropagation(); e.preventDefault(); r._lp = false; } }, true);
    }
    function chatActions(c) {
      var arch = isArchived(c), un = isUnread(c), fv = favs().indexOf(c.phone) > -1, items = [], pn = pinsGet().indexOf(c.phone) > -1;
      items.push([pn ? 'Unpin chat' : 'Pin chat', function () { togglePin(c.phone); }]);
      items.push([arch ? 'Unarchive' : 'Archive', function () { setArchived(c.phone, !arch); renderChats(); toast(arch ? 'Chat unarchived' : 'Chat archived', true); }]);
      items.push([un ? 'Mark as read' : 'Mark as unread', function () { if (un) markSeen(c.phone); else { try { localStorage.setItem('zaply_unread_' + c.phone, '1'); } catch (e) {} } renderChats(); }]);
      items.push([fv ? 'Remove from favourites' : 'Add to favourites', function () { var a = favs(), i = a.indexOf(c.phone); if (i > -1) a.splice(i, 1); else a.push(c.phone); lsSet('zaply_favs', a); renderChats(); }]);
      var mu = isMuted(c.phone);
      items.push([mu ? 'Unmute notifications' : 'Mute notifications\u2026', function () { if (mu) { setMute(c.phone, 0); renderChats(); toast('Notifications on', true); } else muteChoose(c); }]);
      var fl = folders(); if (fl.length) items.push(['Add to folder\u2026', function () {
        zsheet('Add to folder', fl.map(function (f) { return [f.name, function () { if (f.inc.indexOf(c.phone) < 0) f.inc.push(c.phone); var i = f.exc.indexOf(c.phone); if (i > -1) f.exc.splice(i, 1); saveFolders(fl); renderChats(); toast('Added to ' + f.name, true); }]; }));
      }]);
      zsheet(c.name || c.phone, items);
    }

    /* ---------- Chat folders ---------- */
    var FCOLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#f87171', '#8b5cf6', '#14b8a6', '#ec4899'];
    function folders() { var a = lsGet('zaply_folders', []); return Array.isArray(a) ? a : []; }
    function saveFolders(a) { lsSet('zaply_folders', a); renderFolderTabs(); }
    function folderById(id) { return folders().filter(function (f) { return f.id === id; })[0]; }
    function inFolder(id, c) {
      var f = folderById(id); if (!f) return false; var fv = favs().indexOf(c.phone) > -1, it = f.it || {}, et = f.et || {};
      var inc = f.inc.indexOf(c.phone) > -1 || (it.contacts && !c.group) || (it.groups && !!c.group) || (it.unread && isUnread(c)) || (it.fav && fv);
      if (!inc) return false;
      if (f.exc.indexOf(c.phone) > -1) return false;
      if (et.read && !isUnread(c)) return false;
      if (et.fav && fv) return false;
      return true;
    }
    function folderTags(c) {
      var out = []; folders().forEach(function (f) { if (f.color && inFolder(f.id, c) && out.length < 2) { var t = mk('span', 'ftag', f.name); t.style.background = f.color; out.push(t); } }); return out;
    }
    function renderFolderTabs() {
      var nav = $('filterNav'); if (!nav) return;
      Array.prototype.slice.call(nav.querySelectorAll('.fold')).forEach(function (e) { e.remove(); });
      var plus = $('btnPlusList'), fl = folders();
      if (/^f:/.test(filt) && !folderById(filt.slice(2))) { filt = 'all'; var fa = $('fAll'); if (fa) fa.click(); }
      fl.forEach(function (f) {
        var b = mk('button', 'fold' + (filt === 'f:' + f.id ? ' active' : ''), f.name); if (f.color) b.style.setProperty('--fc', f.color);
        b.addEventListener('click', function () {
          filt = 'f:' + f.id; Array.prototype.forEach.call(nav.querySelectorAll('button'), function (x) { x.classList.toggle('active', x === b); }); renderChats();
        });
        nav.insertBefore(b, plus);
      });
      if (/^f:/.test(filt)) Array.prototype.forEach.call(['fAll', 'fUnread', 'fFav', 'fGroups'], function (id) { $(id).classList.remove('active'); });
    }

    var folderRepaint = null;
    function openFolders() {
      zOpenPage('Chat folders', function (b) {
       function paint() {
        b.innerHTML = '';
        b.appendChild(mk('div', 'zsec', 'Your folders'));
        var allr = zrow2(b, 'chat', 'All', 'All your chats (this folder is always there)', function () {}); allr.style.opacity = '.75';
        var fl = folders();
        fl.forEach(function (f) {
          var n = (f.inc || []).length + Object.keys(f.it || {}).filter(function (k) { return f.it[k]; }).length;
          var r = zrow2(b, 'folder', f.name, n ? n + ' included' : 'No chats added yet', function () { editFolder(f.id, function () { closeOv(); paint(); }); });
          if (f.color) r.querySelector('svg').style.color = f.color;
        });
        var addr = zrow2(b, 'add', 'Create new chat folder', '', function () { editFolder(null, function () { closeOv(); paint(); }); }); addr.style.color = '#21c063';
        b.appendChild(mk('div', 'zfoot', 'Folders show as tabs above your chat list. Add chats or whole types of chats, exclude the ones you don\u2019t want, and pick a colour.'));
       }
       paint(); folderRepaint = paint;
      }, function () { folderRepaint = null; });
    }
    function editFolder(id, done) {
      var ex = id ? folderById(id) : null;
      var F = ex ? JSON.parse(JSON.stringify(ex)) : { id: 'f' + Date.now().toString(36), name: '', emoji: '', color: FCOLORS[0], inc: [], exc: [], it: {}, et: {} };
      zOpenPage(ex ? 'Edit folder' : 'New folder', function (b) {
        var card1 = mk('div', 'zcard fcard'); card1.appendChild(mk('div', 'fl', 'Folder name'));
        var rw = mk('div', 'zline'), nm = zin('Folder name', 'text', 24); nm.value = F.name; var em = mk('button', 'femo', F.emoji || '\ud83d\ude42');
        rw.appendChild(nm); rw.appendChild(em); card1.appendChild(rw); b.appendChild(card1);
        var EM = ['files', '\ud83d\udcbc', '\ud83c\udfe0', '\u2764\ufe0f', '\ud83d\udc65', '\u2b50', '\ud83c\udf93', '\u2708\ufe0f', '\ud83c\udfae', '\ud83d\uded2', '\ud83d\udcb0', '\ud83d\ude42'];
        em.addEventListener('click', function () { zsheet('Folder icon', EM.map(function (e) { return [e, function () { F.emoji = e; em.textContent = e; }]; })); });
        function sumOf(inc, exc, types, labels) {
          var parts = []; Object.keys(types || {}).forEach(function (k) { if (types[k]) parts.push(labels[k]); });
          if ((inc || []).length) parts.push(inc.length + (inc.length === 1 ? ' chat' : ' chats')); return parts.join(', ');
        }
        var ILAB = { contacts: 'Contacts', groups: 'Groups', unread: 'Unread', fav: 'Favourites' }, ELAB = { read: 'Read chats', fav: 'Favourites' };
        var c2 = mk('div', 'zcard fcard'); c2.appendChild(mk('div', 'fl', 'Included chats')); var r2 = mk('button', 'zrow fadd'); r2.innerHTML = zico('chatplus') + '<span></span>';
        c2.appendChild(r2); var s2 = mk('div', 'fsum'); c2.appendChild(s2); b.appendChild(c2); b.appendChild(mk('div', 'zfoot', 'Choose chats or types of chats that will appear in this folder.'));
        var c3 = mk('div', 'zcard fcard'); c3.appendChild(mk('div', 'fl', 'Excluded chats')); var r3 = mk('button', 'zrow fadd'); r3.innerHTML = zico('chatplus') + '<span></span>';
        c3.appendChild(r3); var s3 = mk('div', 'fsum'); c3.appendChild(s3); b.appendChild(c3); b.appendChild(mk('div', 'zfoot', 'Choose chats or types of chats that will not appear in this folder.'));
        function refresh() {
          r2.lastChild.textContent = 'Add chats'; r3.lastChild.textContent = 'Add chats to exclude';
          s2.textContent = sumOf(F.inc, null, F.it, ILAB); s3.textContent = sumOf(F.exc, null, F.et, ELAB); s2.style.display = s2.textContent ? '' : 'none'; s3.style.display = s3.textContent ? '' : 'none';
        }
        r2.addEventListener('click', function () { pickFolderChats('Included chats', F, 'inc', 'it', [['contacts', 'Contacts'], ['groups', 'Groups'], ['unread', 'Unread'], ['fav', 'Favourites']], refresh); });
        r3.addEventListener('click', function () { pickFolderChats('Excluded chats', F, 'exc', 'et', [['read', 'Read chats'], ['fav', 'Favourites']], refresh); });
        refresh();
        var c4 = mk('div', 'zcard fcard'); c4.appendChild(mk('div', 'fl', 'Folder colour in chat list')); var cr = mk('div', 'fcols'); c4.appendChild(cr); b.appendChild(c4);
        function drawCols() {
          cr.innerHTML = ''; FCOLORS.concat(['']).forEach(function (c) {
            var d = mk('button', 'fcol' + ((F.color || '') === c ? ' on' : '')); if (c) d.style.background = c; else { d.classList.add('none'); d.textContent = '\u2715'; }
            d.addEventListener('click', function () { F.color = c; drawCols(); }); cr.appendChild(d);
          });
        }
        drawCols(); b.appendChild(mk('div', 'zfoot', 'Choose a colour for the tag of this folder.'));
        var msg = mk('div', 'zmsg'); msg.style.margin = '0 20px'; b.appendChild(msg);
        var lk = mk('button', 'zbtn2', 'Create invitation link'); b.appendChild(lk);
        lk.addEventListener('click', function () {
          var nme = (nm.value || '').trim(); if (!nme) return toast('Give the folder a name first');
          var link = location.origin + '/#folder=' + encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify({ n: nme, e: F.emoji || '', c: F.color || '' })))));
          var tx = 'Add my \u201c' + nme + '\u201d chat folder on Zanply: ' + link;
          if (navigator.share) navigator.share({ title: nme, text: tx }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(tx).then(function () { toast('Invitation link copied', true); }, function () { toast(link); }); else toast(link);
        });
        var save = mk('button', 'primary zbtn2', 'Save folder'); b.appendChild(save);
        save.addEventListener('click', function () {
          F.name = nm.value.trim(); if (!F.name) { msg.textContent = 'Give the folder a name.'; return; }
          var fl = folders(), i = -1; fl.forEach(function (x, k) { if (x.id === F.id) i = k; }); if (i > -1) fl[i] = F; else fl.push(F);
          saveFolders(fl); renderChats(); toast('Folder saved', true); if (done) done(); else closeOv();
        });
        if (ex) {
          var del = mk('button', 'zbtn2', 'Delete folder'); del.style.color = '#ff5a5f'; del.style.borderColor = '#ff5a5f'; b.appendChild(del);
          del.addEventListener('click', function () { zconfirm('Delete the folder \u201c' + ex.name + '\u201d? Your chats are not deleted.', function () { saveFolders(folders().filter(function (x) { return x.id !== F.id; })); renderChats(); if (done) done(); else closeOv(); }, 'Delete'); });
        }
      });
    }
    function pickFolderChats(title, F, listKey, typeKey, types, after) {
      zOpenPage(title, function (b) {
        var cat = 'contacts', list = (allChats || []).filter(function (c) { return c && c.phone; });
        function kind(c) { return (window.isChan && isChan(c)) ? 'channels' : (c.group ? 'groups' : 'contacts'); }
        var tabs = mk('div'); tabs.style.cssText = 'display:flex;gap:8px;padding:10px 16px;overflow-x:auto'; b.appendChild(tabs);
        var holder = mk('div'); b.appendChild(holder);
        function box(on) { var x = mk('span'); x.style.cssText = 'flex:none;width:24px;height:24px;border-radius:6px;border:2px solid ' + (on ? '#21c063' : '#8a9aa3') + ';background:' + (on ? '#21c063' : 'transparent') + ';color:#04160b;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px'; x.textContent = on ? '\u2713' : ''; return x; }
        function draw() {
          tabs.innerHTML = ''; holder.innerHTML = '';
          [['contacts', 'Contacts'], ['groups', 'Groups'], ['channels', 'Channels']].forEach(function (t) {
            var tb = mk('button', '', t[1]); tb.style.cssText = 'flex:none;padding:8px 18px;border-radius:999px;border:1px solid var(--border);background:' + (cat === t[0] ? '#103629' : 'transparent') + ';color:' + (cat === t[0] ? '#25d366' : 'var(--muted)'); tb.addEventListener('click', function () { cat = t[0]; draw(); }); tabs.appendChild(tb);
          });
          var rows = list.filter(function (c) { return kind(c) === cat; });
          if (!rows.length) { holder.appendChild(mk('div', 'zfoot', cat === 'channels' ? 'You are not in any channels yet.' : cat === 'groups' ? 'You are not in any groups yet.' : 'No contacts yet. Start a chat first.')); return; }
          var allOn = rows.every(function (c) { return F[listKey].indexOf(c.phone) > -1; });
          var sa = mk('div', 'zir'); sa.style.cursor = 'pointer'; sa.appendChild(mk('div', 'zt', 'Select all')); sa.appendChild(box(allOn));
          sa.addEventListener('click', function () { rows.forEach(function (c) { var i = F[listKey].indexOf(c.phone); if (allOn) { if (i > -1) F[listKey].splice(i, 1); } else if (i < 0) F[listKey].push(c.phone); }); draw(); }); holder.appendChild(sa);
          rows.forEach(function (c) {
            var on = F[listKey].indexOf(c.phone) > -1, r = mk('div', 'zir'), av = avatar(c); av.style.width = av.style.height = '40px'; av.style.fontSize = '17px'; av.style.flex = 'none'; r.style.cursor = 'pointer';
            r.appendChild(av); r.appendChild(mk('div', 'zt', savedName(c.phone) || c.name || c.phone)); r.appendChild(box(on));
            r.addEventListener('click', function () { var i = F[listKey].indexOf(c.phone); if (i > -1) F[listKey].splice(i, 1); else F[listKey].push(c.phone); draw(); }); holder.appendChild(r);
          });
        }
        draw();
      }, after);
    }
    function zpFolderImport() {
      var m = /^#folder=(.+)$/.exec(location.hash || ''); if (!m) return;
      var d; try { d = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1]))))); } catch (e) { return; }
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      if (!d || !d.n) return;
      zconfirm('Add the folder \u201c' + String(d.n).slice(0, 24) + '\u201d to your chats?', function () {
        var fl = folders(); fl.push({ id: 'f' + Date.now(), name: String(d.n).slice(0, 24), emoji: d.e || '', color: d.c || '', inc: [], exc: [], it: {}, et: {} }); saveFolders(fl); renderChats(); toast('Folder added', true);
      }, 'Add');
    }


    /* ---- statements of this block that act on the page when it loads (listeners, timers). They run from index.html at the position the block used to have, so their order against the rest of the app is unchanged. ---- */
    function chatsBindSettings() {
      $('msgInput').addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && chatSet().enterSend) { e.preventDefault(); sendMsg(); }
      });
      ['fAll', 'fUnread', 'fFav', 'fGroups'].forEach(function (id) {
        $(id).addEventListener('click', function () { Array.prototype.forEach.call(document.querySelectorAll('#filterNav .fold'), function (x) { x.classList.remove('active'); }); });
      });
    }

    function favs() { try { return JSON.parse(localStorage.getItem('zaply_favs') || '[]'); } catch (e) { return []; } }
    var UC = {}, ucBusy = {}, ucTimer = 0;
    function ucSoon() { clearTimeout(ucTimer); ucTimer = setTimeout(function () { renderChats(); }, 150); }
    function unreadN(c) { if (!c.mine && new Date(c.at).getTime() > seenAt(c.phone)) { var u = UC[c.phone]; return u && String(u.at) === String(c.at) ? u.n : 1; } return 0; }
    function countUnread() {
      allChats.forEach(function (c) {
        if (c.mine || !(new Date(c.at).getTime() > seenAt(c.phone))) return;
        var u = UC[c.phone]; if ((u && String(u.at) === String(c.at)) || ucBusy[c.phone]) return;
        ucBusy[c.phone] = 1;
        var sid = 0; try { sid = +localStorage.getItem('zaply_sid_' + c.phone) || 0; } catch (e) {}
        var sa = seenAt(c.phone), at0 = c.at;
        chatCall('history', { with: c.phone, after: sid, track: [] }).then(function (res) {
          var n = 0; (res.messages || []).forEach(function (m) { if (!m.mine && !isCallMsg(m.body) && new Date(m.at).getTime() > sa) n++; });
          UC[c.phone] = { at: at0, n: Math.max(1, n) };
        }).catch(function () {}).then(function () { ucBusy[c.phone] = 0; if (UC[c.phone] && UC[c.phone].n > 1) ucSoon(); });
      });
    }
    function markSeen(ph) { delete UC[ph]; try { localStorage.setItem('zaply_seen_' + ph, String(Date.now())); localStorage.removeItem('zaply_unread_' + ph); } catch (e) {} }
    function seenAt(ph) { try { return +localStorage.getItem('zaply_seen_' + ph) || 0; } catch (e) { return 0; } }
    function forcedUnread(ph) { try { return localStorage.getItem('zaply_unread_' + ph) === '1'; } catch (e) { return false; } }
    function isUnread(c) { return forcedUnread(c.phone) || (!c.mine && new Date(c.at).getTime() > seenAt(c.phone)); }
    function updateCounts() {
      var n = allChats.filter(function (c) { return !isArchived(c) && isUnread(c); }).length;
      $('fUnread').innerHTML = T(28) + (n ? ' <span class="cnt">' + n + '</span>' : '');
      $('btnNew').classList.toggle('ext', !allChats.length);
      var nb = $('navBadge'); nb.textContent = n; nb.classList.toggle('hidden', !n);
      try { if (navigator.setAppBadge) { if (n && nset().badge) navigator.setAppBadge(n); else navigator.clearAppBadge(); } } catch (e) {}
    }
    /* unsent messages (outbox) show in the chat list with a clock, like WhatsApp */
    function withPending(list) {
      var ob; try { ob = outbox(); } catch (e) { return list; } if (!ob || !ob.length) return list;
      var lastBy = {}; ob.forEach(function (it) { lastBy[it.to] = it; });
      var hit = [], rest = [];
      list.forEach(function (c) {
        var it = lastBy[c.phone]; if (!it) { rest.push(c); return; } delete lastBy[c.phone];
        hit.push(Object.assign({}, c, { mine: true, last: it.body, st: 0, from: '', at: new Date(parseInt(it.t, 10) || Date.now()).toISOString() }));
      });
      Object.keys(lastBy).forEach(function (ph) {
        var it = lastBy[ph]; hit.push({ phone: ph, name: savedName(ph) || ph, mine: true, last: it.body, st: 0, group: false, at: new Date(parseInt(it.t, 10) || Date.now()).toISOString() });
      });
      return hit.concat(rest);
    }
    function renderChats() {
      updateCounts(); try { archiveSweep(); } catch (e) {}
      allChats.forEach(function (c) { var s = savedName(c.phone); if (s) c.name = s; if (!c.mine && isCallMsg(c.last)) ringFor(c.last, c.at, c); });
      var q = ($('chatSearch').value || '').toLowerCase().trim(), fv = favs();
      var base = withPending(allChats).filter(function (c) { if (isLocked(c.phone)) return false; if (chatExpired(c)) return false; return !q || (c.name || '').toLowerCase().indexOf(q) > -1 || (c.phone || '').indexOf(q) > -1 || (typeof c.last === 'string' && c.last.indexOf(E2E.PREFIX) !== 0 && c.last.toLowerCase().indexOf(q) > -1); });
      var shown = base.filter(function (c) {
        if (isArchived(c) || isHidden(c)) return false;
        if (/^f:/.test(filt)) return inFolder(filt.slice(2), c);
        return filt === 'all' ? true : filt === 'unread' ? isUnread(c) : filt === 'fav' ? fv.indexOf(c.phone) > -1 : filt === 'groups' ? (!!c.group && !(window.isChan && isChan(c))) : filt === 'channels' ? !!(window.isChan && isChan(c)) : false;
      });
      var box = $('chatList'), cb = $('contactList'); box.innerHTML = ''; cb.innerHTML = '';
      var emptyMsg = q ? 'No results.' : /^f:/.test(filt) ? 'No chats in this folder yet.' : filt === 'unread' ? 'No unread messages.' : filt === 'fav' ? 'No favourites yet. Tap \u2606 on a chat to add it.' : filt === 'channels' ? 'No channels yet. Tap + then New channel.' : filt === 'groups' ? 'No groups yet. Tap + then Create group.' : 'No chats yet. Tap + and enter a friend\u2019s phone number. They must be registered on Zanply.';
      if (!allChats.length && !listLoaded && !loadErr && filt === 'all' && !q) box.innerHTML = '<div class="empty zload">Loading\u2026</div>';
      else if (!allChats.length && filt === 'all' && !q) box.innerHTML = '<div class="start"><svg viewBox="0 0 120 100" width="170"><circle cx="60" cy="52" r="30" fill="#25d366"/><path d="M30 52h60M60 22v60M38 36q22 10 44 0M38 68q22-10 44 0" stroke="#0b141a" fill="none" stroke-width="2"/><path d="M12 70 40 28l-6 24z" fill="#fff"/><rect x="80" y="20" width="34" height="26" rx="10" fill="#e8e8e8"/></svg><h3>' + (loadErr ? 'Couldn\u2019t load chats' : 'Start chatting') + '</h3><p>' + (loadErr ? loadErr + '. Check your internet and try again.' : 'Zanply is better with friends. Use the button below to invite your contacts.') + '</p><button id="' + (loadErr ? 'btnRetry' : 'btnInvite') + '" class="inv">' + (loadErr ? 'Try again' : 'Invite a friend') + '</button></div>';
      else if (!shown.length) box.appendChild(mk('div', 'empty', emptyMsg));
      if (!base.length) cb.appendChild(mk('div', 'empty', q ? 'No results.' : 'No contacts yet.'));
      function row(c, withChat) {
        var r = mk('div', 'row'), un = withChat && isUnread(c), isFav = fv.indexOf(c.phone) > -1;
        if (un) r.classList.add('unread');
        if (withChat && pinsGet().indexOf(c.phone) > -1) { r.classList.add('pinned'); r.appendChild(mk('span', 'pintag', '\uD83D\uDCCC Pinned')); }
        if (withChat && isMuted(c.phone)) r.classList.add('muted');
        r.appendChild(avatar(c));
        var mid = mk('div', 'mid'); mid.appendChild(mk('b', '', shortUser(labelOf(c))));
        if (withChat) { try { folderTags(c).forEach(function (t) { mid.lastChild.appendChild(t); }); } catch (e) {} }
        var pv = mk('span', '', withChat ? ((c.mine && !(!c.group && !isCallMsg(c.last))) ? 'You: ' : (!c.mine && c.group && c.from ? c.from + ': ' : '')) + previewOf(c.last) : c.phone);
        if (withChat && c.mine && !c.group && !isCallMsg(c.last)) { var tkl = tickEl(c.st === 0 ? 0 : (c.st || 1)); tkl.classList.add('lt'); pv.insertBefore(tkl, pv.firstChild); }
        if (withChat && !c.group && window.zpTypers && window.zpTypers[c.phone]) { pv.textContent = 'typing...'; pv.style.cssText = 'color:#25d366;font-weight:600'; }
        mid.appendChild(pv);
        r.appendChild(mid);
        if (withChat) {
          var side = mk('div', 'side'); side.appendChild(mk('time', '', hhmm(c.at)));
          if (un) { var uc = unreadN(c); side.appendChild(uc ? mk('i', 'ubn', uc > 99 ? '99+' : String(uc)) : mk('i', 'ub')); }
          var st = mk('button', 'star', isFav ? '\u2605' : '\u2606');
          st.addEventListener('click', function (e) {
            e.stopPropagation();
            var a = favs(), i = a.indexOf(c.phone);
            if (i > -1) a.splice(i, 1); else a.push(c.phone);
            try { localStorage.setItem('zaply_favs', JSON.stringify(a)); } catch (x) {}
            renderChats();
          });
          side.appendChild(st); if (isMuted(c.phone)) { var mb = mk('span', 'mbell'); mb.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zM2.1 3.5 3.5 2.1 21.9 20.5l-1.4 1.4-2.6-2.6H4v-1l2-2v-5c0-1.4.4-2.7 1.1-3.7L2.1 3.5zM18 11v4.6L8.4 6A5.7 5.7 0 0 1 10.5 4.7V4c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5v.7C16.4 5.4 18 7.9 18 11z"/></svg>'; side.appendChild(mb); }
          r.appendChild(side);
        }
        r.addEventListener('click', function () { openThread({ phone: c.phone, name: c.name, group: !!c.group }); });
        if (withChat) attachLong(r, c);
        return r;
      }
      var pins = pinsGet(); shown.sort(function (x, y) { return (pins.indexOf(y.phone) > -1) - (pins.indexOf(x.phone) > -1); });
      shown.forEach(function (c) { box.appendChild(swipeWrap(row(c, true), c)); });
      try { archRow(box); } catch (e) {}
      try { lockedRow(box); } catch (e) {}
      base.filter(function (c) { return !c.group; }).forEach(function (c) { cb.appendChild(row(c, false)); });
    }
    /* If the server's list leaves out a one-to-one chat we already had (a slow or partial answer), keep it for up to 20 answers so the row does not vanish */
    /* Chat-list cache: localStorage can be full (wallpapers, photos, histories) and then setItem fails silently, leaving an OLD list that
       makes chats vanish and reappear. So the list is also mirrored in IndexedDB (no tiny quota) and read from there on start. */
    var CCDB = null;
    function ccOpen() {
      return new Promise(function (res, rej) {
        if (CCDB) return res(CCDB);
        try { var q = indexedDB.open('zanply-chatlist', 1); q.onupgradeneeded = function () { q.result.createObjectStore('c'); }; q.onsuccess = function () { CCDB = q.result; res(CCDB); }; q.onerror = function () { rej(q.error); }; } catch (e) { rej(e); }
      });
    }
    function ccSave(list) {
      var s; try { s = JSON.stringify(list); } catch (e) { return; }
      try { localStorage.setItem('zaply_chats', s); } catch (e) {
        try { localStorage.removeItem('zaply_photos'); PH = {}; } catch (x) {} /* safe to re-download; frees space */
        try { localStorage.setItem('zaply_chats', s); } catch (x) {}
      }
      ccOpen().then(function (d) { d.transaction('c', 'readwrite').objectStore('c').put({ phone: myPhone, list: list }, 'list'); }).catch(function () {});
    }
    function ccLoad() {
      return ccOpen().then(function (d) {
        return new Promise(function (res) { var r = d.transaction('c').objectStore('c').get('list'); r.onsuccess = function () { var v = r.result; res(v && v.phone === myPhone && Array.isArray(v.list) ? v.list : null); }; r.onerror = function () { res(null); }; });
      }).catch(function () { return null; });
    }
    var chatMiss = {};
    function keepMissing(chats) {
      var have = {}, added = false; chats.forEach(function (c) { have[c.phone] = 1; delete chatMiss[c.phone]; });
      (allChats || []).forEach(function (o) {
        if (!o || have[o.phone]) return;
        chatMiss[o.phone] = (chatMiss[o.phone] || 0) + 1;
        if (o.group && chatMiss[o.phone] > 3) return; /* a group the server stopped listing (left / removed) goes after 3 answers */
        try { if (window.zLog) window.zLog('Server list left out ' + (o.name || o.phone) + ' (miss ' + chatMiss[o.phone] + ')', true); } catch (e) {}
        chats.push(o); added = true; /* never drop a single chat just because one server list left it out */
      });
      if (added) chats.sort(function (a, b) { return (new Date(b.at).getTime() || 0) - (new Date(a.at).getTime() || 0); });
      return chats;
    }
    function loadChats() {
      chatCall('list').then(function (res) {
        return Promise.all((res.chats || []).map(function (c) {
          if (c.group || typeof c.last !== 'string' || c.last.indexOf(E2E.PREFIX) !== 0) return c;
          return E2E.decrypt(c.phone, c.last).then(function (t) { c.last = t; return c; }, function () { c.last = '\ud83d\udd12 Message'; return c; });
        }));
      }).then(function (chats) {
        try { if (window.zLog) window.zLog('Server returned ' + chats.length + ' chats: ' + chats.map(function (c) { return c.name || c.phone; }).join(', ')); } catch (e) {}
        chats = keepMissing(chats);
        var wasErr = !!loadErr, sig = JSON.stringify(chats.map(function (c) { return [c.phone, c.name, c.last, c.mine, c.at, c.group ? 1 : 0, c.st || 0]; }));
        try { chatListFx(chats); } catch (e) {} allChats = chats; loadErr = ''; try { RT.watchChats(allChats); } catch (e) {} try { migrateHidden(); } catch (e) {}
        listLoaded = true; ccSave(allChats);
        try { warmProfiles(); } catch (e) {}
        try { bizAuto(chats); } catch (e) {}
        try { countUnread(); } catch (e) {}
        try { if (!localStorage.getItem('zaply_seen_init')) { allChats.forEach(function (c) { localStorage.setItem('zaply_seen_' + c.phone, String(Date.now())); }); localStorage.setItem('zaply_seen_init', '1'); } } catch (e) {}
        if (sig !== chatSig || wasErr) { chatSig = sig; renderChats(); } else updateCounts();
      }).catch(function (e) { loadErr = e && e.status ? 'Server error (' + e.status + ')' : 'Can\u2019t reach the server'; renderChats(); });
    }
    /* Zanply Business: greeting message and away message are sent automatically (while the app is open on this phone) */
    function bizAuto(chats) {
      return; /* greeting + away replies are now sent by the server, so they also work when the app is closed */
      if (acctType() !== 'business') return;
      var s = bizSet(); if (!s.greet && !s.away) return;
      var since = lsGet('zaply_bizauto_since', 0), done = lsGet('zaply_bizauto_h', {}), greeted = lsGet('zaply_bizauto_g', {}), awayAt = lsGet('zaply_bizauto_a', {}), now = Date.now(), ch = false;
      var H = null; try { H = bizHours(s); } catch (e) {}
      var away = !!s.away && (!H || H.open === null || H.open === false);
      (chats || []).forEach(function (c) {
        if (c.group || c.mine || !c.phone || typeof c.last !== 'string' || isCallMsg(c.last)) return;
        var t = new Date(c.at).getTime(); if (!t || t <= since || (done[c.phone] || 0) >= t) return;
        done[c.phone] = t; ch = true;
        var out = [];
        if (s.greet && s.greetText && !greeted[c.phone]) { greeted[c.phone] = 1; out.push(s.greetText); }
        if (away && s.awayText && now - (awayAt[c.phone] || 0) > 864e5) { awayAt[c.phone] = now; out.push(s.awayText); }
        out.forEach(function (txt) { var it = { t: Date.now() + '_' + Math.random().toString(36).slice(2), to: c.phone, body: txt }, a = outbox(); a.push(it); setOutbox(a); });
      });
      if (ch) { lsSet('zaply_bizauto_h', done); lsSet('zaply_bizauto_g', greeted); lsSet('zaply_bizauto_a', awayAt); flushOutbox(); }
    }

    function openNumberBox() { $('newBox').classList.toggle('hidden'); $('newMsg').textContent = ''; $('newPhone').focus(); }
    var contactsPermCbs = [];
    window.onContactsPerm = function (ok) { var l = contactsPermCbs.splice(0); l.forEach(function (f) { try { f(ok); } catch (e) {} }); };
    function askContactsThen(fn) { contactsPermCbs.push(fn); try { ZanplyNative.askContacts(); } catch (e) { contactsPermCbs.pop(); fn(false); } }
    function contactNum(raw) {
      var d = String(raw || '').replace(/\D/g, ''), t = String(raw || '').trim();
      if (t.charAt(0) === '+') return d.length >= 7 && d.length <= 15 ? '+' + d : '';
      if (d.indexOf('00') === 0) d = d.slice(2); else if (d.charAt(0) === '0') d = (cur ? cur.code : '254') + d.replace(/^0+/, ''); else if (d.length <= 9) d = (cur ? cur.code : '254') + d;
      return d.length >= 7 && d.length <= 15 ? '+' + d : '';
    }
    function openContactPicker() {
      var N = window.ZanplyNative;
      zOpenPage('New chat', function (b) {
        var top = mk('div'); top.style.padding = '10px 16px 4px';
        var q = mk('input', 'zin'); q.placeholder = 'Search your contacts'; top.appendChild(q); b.appendChild(top);
        zrow2(b, 'add', 'New Contact', 'Save a name and number', function () { closeOv(); setTimeout(openNewContact, 80); });
        var list = mk('div'), all = null; b.appendChild(list);
        function start(c) {
          var num = contactNum(c.p); if (!num) return toast('That number does not look right');
          chatCall('start', { phone: num }).then(function (res) { closeOv(); setTimeout(function () { openThread(res.user); }, 60); })
            .catch(function (e) { toast(e && e.status === 404 ? (c.n || num) + ' is not on Zanply yet' : ((e && e.message) || 'Could not start the chat')); });
        }
        function paint() {
          list.innerHTML = '';
          var granted = false; try { granted = N.contactsGranted(); } catch (e) {}
          if (!granted) { zempty(list, 'Allow Zanply to see your phone contacts so you can start a chat with anyone in your address book.', 'Allow contacts', function () { askContactsThen(function (ok) { if (ok) paint(); else toast('Contacts permission was not allowed'); }); }); return; }
          if (!all) { try { all = JSON.parse(N.phoneContacts() || '[]'); } catch (e) { all = []; } }
          var t = q.value.trim().toLowerCase(), n = 0;
          all.forEach(function (c) {
            if (n >= 150) return; if (t && (c.n || '').toLowerCase().indexOf(t) < 0 && c.p.indexOf(t.replace(/\D/g, '') || '\u0000') < 0) return; n++;
            var r = mk('button', 'zrow zrow2'), av = mk('div', 'av'), nm = c.n || c.p;
            av.textContent = nm.replace(/^[+\s]+/, '').charAt(0).toUpperCase() || '#'; av.style.background = AVC[(nm.charCodeAt(0) + nm.length) % AVC.length];
            av.style.cssText += ';width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:600;flex:none';
            var rt = mk('div', 'rt'); rt.appendChild(mk('span', '', nm)); if (c.n) rt.appendChild(mk('small', '', c.p));
            r.appendChild(av); r.appendChild(rt); r.addEventListener('click', function () { start(c); }); list.appendChild(r);
          });
          if (!n) zempty(list, all.length ? 'No contact matches your search.' : 'No contacts with a phone number were found on this phone.');
        }
        q.addEventListener('input', paint); paint();
      });
    }

    function startChat() {
      var raw = $('newPhone').value.trim(), d = raw.replace(/\D/g, ''), num;
      if (raw.charAt(0) === '+') num = '+' + d;
      else if (d.charAt(0) === '0') num = '+' + (cur ? cur.code : '254') + d.replace(/^0+/, '');
      else num = '+' + d;
      $('newMsg').textContent = '';
      chatCall('start', { phone: num }).then(function (res) {
        $('newPhone').value = ''; $('newBox').classList.add('hidden');
        openThread(res.user);
      }).catch(function (e) { $('newMsg').textContent = e.message; });
    }

    function addMsg(m) {
      if (m.id <= lastId) return false;
      lastId = m.id; if (msgExpired(m)) return false; thCache.push(m);
      var b = buildBubble(m); if (b) $('msgs').appendChild(b);
      return true;
    }
    var REPLY_RE = /^\u21A9 \u201C([^\n]*)\u201D\n/;
    function buildBubble(m) {
      var wasCall = isCallMsg(m.body);
      if (isCallMsg(m.body)) { if (!m.mine) ringFor(m.body, m.at, openUser); m = Object.assign({}, m, { body: '\ud83d\udcde Call' }); }
      var b, bd = typeof m.body === 'string' ? m.body : '';
      if (bd === '__deleted__') b = mk('div', 'bub gone' + (m.mine ? ' mine' : ''), previewOf(bd));
      else if (bd.indexOf('__game__') === 0) { b = renderGame(m); if (!b) return null; }
      else if (bd.indexOf('__chpost__') === 0 && window.chRefCard) b = window.chRefCard(m);
      else if (bd.indexOf('__media__') === 0) b = renderMedia(m);
      else if (bd.indexOf('__album__') === 0) b = renderAlbum(m);
      else if (bd.indexOf('__loc__') === 0) b = renderLoc(m);
      else {
        b = mk('div', 'bub' + (m.mine ? ' mine' : '') + (isStickerBody(m.body) ? ' stk' : ''), m.body);
        /* a reply travels as ordinary text with the quote on its first line; draw that line as a tappable quote */
        var rq = REPLY_RE.exec(bd); if (rq) { b.textContent = ''; b.appendChild(mk('span', 'rq', '\u21A9 \u201C' + rq[1] + '\u201D')); b.appendChild(document.createTextNode(bd.slice(rq[0].length))); }
      }
      var sm = mk('small', '', (m.edited && openWith && !/^c:/.test(openWith) ? 'edited ' : '') + hhmm(m.at)); b.appendChild(sm);
      if (m.mine && m.st && !wasCall && bd !== '__deleted__' && bd.indexOf('__game__') !== 0 && !(openUser && openUser.group)) sm.appendChild(tickEl(m.st));
      if (m.id) b.setAttribute('data-id', String(m.id)); if (m.views != null) b.setAttribute('data-views', String(m.views)); if (m.edited) b.setAttribute('data-ed', '1');
      if (m.id && openWith && keptMap(openWith)[m.id]) b.classList.add('kept');
      if (openUser && openUser.group && !m.mine && m.from) b.insertBefore(mk('span', 'gfrom', m.from), b.firstChild);
      if (m.tp && !m.root && window.chRefReply) { try { window.chRefReply(b, m); } catch (e) {} }
      if (m.id && openWith && /^c:/.test(openWith) && window.chanRxRow) b.appendChild(window.chanRxRow(m.id));
      if (m.id && openWith && /^c:/.test(openWith) && window.chDiscBtn) { try { b.appendChild(window.chDiscBtn(m.id)); } catch (e) {} }
      b.setAttribute('data-at', String(new Date(m.at).getTime())); if (Date.now() - new Date(m.at).getTime() < 15000) b.classList.add('fresh');
      paintRx(b, m.rx);
      return b;
    }
    function paintRx(b, rx) {
      var old = b.querySelector('.mrxw'); if (old) old.remove();
      var list = rx ? [rx.them, rx.me].filter(Boolean) : []; if (!list.length) return;
      var n = {}; list.forEach(function (e) { n[e] = (n[e] || 0) + 1; });
      var chip = mk('button', 'mrx' + (rx.me ? ' own' : '')); chip.type = 'button';
      Object.keys(n).forEach(function (e) { var s = mk('span', '', e); s.appendChild(mk('i', '', String(n[e]))); chip.appendChild(s); });
      chip.setAttribute('aria-label', 'Reactions: ' + Object.keys(n).map(function (e) { return e + ' ' + n[e]; }).join(', ') + '. Tap to see who reacted');
      var line = mk('div', 'mrxw'); line.appendChild(chip); b.appendChild(line); /* a full-width line, so the chip always sits under the message */
    }
    /* draw one message again after it was edited, deleted or reacted to */
    function repaintMsg(m, whole) {
      var el = document.querySelector('#msgs .bub[data-id="' + m.id + '"]'); if (!el) return;
      if (!whole) return paintRx(el, m.rx);
      var n = buildBubble(m); if (!n) return; n.classList.remove('fresh'); if (el.classList.contains('vsel')) n.classList.add('vsel'); el.replaceWith(n);
    }
    function setDeleted(m, ph) {
      m.body = '__deleted__'; m.del = 1; m.edited = false; m.rx = null;
      var km = keptMap(ph); if (km[m.id]) { delete km[m.id]; lsSet('zaply_kept_' + ph, km); }
      var pm = lsGet('zaply_pm_' + ph, null); if (pm && pm.id === m.id) { lsSet('zaply_pm_' + ph, null); if (window.ZV3) window.ZV3.pinBarUpdate(); }
      repaintMsg(m, true);
    }
    /* what the server says changed since a message was loaded */
    function applyChanges(changes, ids, who) {
      var jobs = thCache.filter(function (m) { return m && ids.indexOf(m.id) > -1; }).map(function (m) {
        var c = changes[m.id] || {}, rx = c.rx && (c.rx.me || c.rx.them) ? c.rx : null;
        if (c.d) { if (m.del) return null; setDeleted(m, who); return true; }
        if (window.zRxPending && window.zRxPending[m.id]) rx = m.rx || null; /* my own change is still on its way */
        var rxNew = JSON.stringify(rx) !== JSON.stringify(m.rx || null);
        return (c.e ? E2E.decrypt(who, c.body) : Promise.resolve(null)).then(function (t) {
          if (who !== openWith) return false;
          var edited = t != null && (t !== m.body || !m.edited);
          if (edited) { m.body = t; m.edited = true; }
          if (rxNew) m.rx = rx;
          if (edited || rxNew) repaintMsg(m, edited);
          return edited || rxNew;
        }, function () { return false; });
      }).filter(Boolean);
      return Promise.all(jobs).then(function (done) { if (who === openWith && done.some(Boolean)) saveThread(who); });
    }
    /* message ticks: 1 grey = sent, 2 grey = delivered (their app is open), 2 blue = read */
    function tickEl(st) {
      if (st >= 3 && localStorage.getItem('zaply_rr') === 'off') st = 2;
      var s = document.createElement('span'); s.className = 'tk' + (st >= 3 ? ' r' : ''); s.title = st >= 3 ? 'Read' : st === 2 ? 'Delivered' : st === 1 ? 'Sent' : 'Sending'; s.setAttribute('role', 'img'); s.setAttribute('aria-label', s.title);
      if (!st || st < 1) { s.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6.2"/><path d="M8 4.4V8l2.4 1.5"/></svg>'; return s; }
      s.innerHTML = st >= 2
        ? '<svg viewBox="0 0 20 12" width="20" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1.2 6.4l3.4 3.4L11 1.6"/><path d="M6.4 6.4l3.4 3.4 6.4-8.2"/></svg>'
        : '<svg viewBox="0 0 20 12" width="20" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 6.4l3.4 3.4L14 1.6"/></svg>';
      return s;
    }
    function applyTicks(map, who) {
      var changed = false;
      thCache.forEach(function (m) {
        var n = m && map[m.id];
        if (!n || n <= (m.st || 0)) return;
        m.st = n; changed = true;
        var el = document.querySelector('#msgs .bub[data-id="' + m.id + '"] small');
        if (el) { var old = el.querySelector('.tk'); var nt = tickEl(n); if (old) old.replaceWith(nt); else el.appendChild(nt); }
      });
      if (changed) saveThread(who);
    }
    function fetchMsgs() {
      var who = openWith;
      if (!who) return;
      if (fmBusy && Date.now() - fmBusy < 5000) { fmAgain = true; return; } fmBusy = Date.now();
      var track = /^c:/.test(who) ? ((window.chFeed && window.chFeed.track) ? window.chFeed.track(who) : thCache.filter(function (m) { return m && typeof m.id === 'number'; }).map(function (m) { return m.id; }).slice(-40)) : isGroupId(who) ? [] : thCache.filter(function (m) { return m && m.mine && m.st && m.st < 3 && typeof m.id === 'number'; }).map(function (m) { return m.id; }).slice(-100);
      var tk = null;
      var dm = !/^c:/.test(who) && !isGroupId(who), have = dm ? thCache.filter(function (m) { return m && typeof m.id === 'number'; }).map(function (m) { return m.id; }).slice(-200) : [];
      var seen = chatOnScreen(); unseenFetch = !seen;
      chatCall('history', { with: who, after: lastId, track: track, have: have, seen: seen }).then(function (res) {
        tk = res.ticks || null; var chg = res.changes || null;
        try { if (window.chFeed) window.chFeed.res(who, res); } catch (e) {}
        if (res.rx) { try { window.chanRxMerge(res.rx); } catch (e) {} }
        if (res.vw) { try { window.chanViewsMerge(res.vw); } catch (e) {} }
        if (res.pv) { try { window.chanPollMerge(res.pv); } catch (e) {} }
        if (res.dl !== undefined) { try { window.chanDiscMerge(who, res); } catch (e) {} }
        if (res.upd || res.gone || res.pin !== undefined) { try { window.chanSync(res); } catch (e) {} }
        return Promise.all(res.messages.map(function (m) {
          if (isGroupId(who) || isCallMsg(m.body)) return m;
          return E2E.decrypt(who, m.body).then(function (t) { return Object.assign({}, m, { body: t }); });
        })).then(function (msgs) { msgs.chg = chg; return msgs; });
      }).then(function (msgs) {
        if (who !== openWith) return;
        var added = false, addedN = 0, wasNear = window.chFeed ? window.chFeed.near(who) : true;
        msgs.forEach(function (m) { if (addMsg(m)) { added = true; addedN++; if (!m.mine && Date.now() - new Date(m.at).getTime() < 20000 && !isCallMsg(m.body)) { try { incomingFx(isGroupId(who), who); } catch (e) {} } } });
        if (tk) applyTicks(tk, who);
        if (msgs.chg) applyChanges(msgs.chg, have.concat(msgs.map(function (m) { return m.id; })), who);
        var feedOn = !!(window.chFeed && /^c:/.test(who));
        if (added) { if (!feedOn) $('msgs').scrollTop = $('msgs').scrollHeight; saveThread(who); try { localStorage.setItem('zaply_sid_' + who, String(lastId)); } catch (e) {} }
        if (feedOn) { try { window.chFeed.after(who, wasNear, addedN); } catch (e) {} }
      }).catch(function () { try { if (window.chFeed && /^c:/.test(who)) window.chFeed.fail(who); } catch (e) {} }).then(function () { fmBusy = 0; if (fmAgain) { fmAgain = false; fetchMsgs(); } });
    }
    var fmBusy = 0, fmAgain = false, unseenFetch = false;
    /* is the person really looking at this chat? (app in front, and nothing such as a page or the app lock covering the messages) */
    function chatOnScreen() {
      try {
        if (document.visibilityState !== 'visible' || $('threadView').classList.contains('hidden')) return false;
        var r = $('msgs').getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !!hit && $('threadView').contains(hit);
      } catch (e) { return false; }
    }

    /* ----- online / last seen (header of a chat) ----- */
    function presText(p) {
      if (!p || p.hidden) return ''; if (p.online) return 'online'; if (!p.last) return '';
      var d = new Date(p.last); if (isNaN(d.getTime())) return '';
      var n = new Date(), t0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime(), tm = hhmm(d);
      if (d.getTime() >= t0) return 'last seen today at ' + tm;
      if (d.getTime() >= t0 - 864e5) return 'last seen yesterday at ' + tm;
      return 'last seen ' + d.toLocaleDateString() + ' at ' + tm;
    }
    function presShow(ph, p) {
      if (ph !== openWith || isGroupId(ph)) return; var t = presText(p);
      $('thAv').classList.toggle('onl', t === 'online');
      if (window.__typWho === ph && Date.now() < window.__typUntil) return; /* keep "typing\u2026" on screen */
      $('thPhone').textContent = t; $('thPhone').classList.remove('istyping'); if (window.zpTypingBubble) window.zpTypingBubble(false); $('thPhone').classList.toggle('pon', t === 'online');
    }
    /* what to show the instant a chat opens: "online" if we already know they are online (chat list / real-time),
       otherwise their saved last seen, otherwise nothing (never a stale "last seen" for someone who is online) */
    function presOpenNow(ph) {
      if (ONL && ONL[ph]) return { online: true, last: null, hidden: false };
      if (!onlLoaded) return null;
      return presCached(ph);
    }
    function presCached(ph) { try { var p = JSON.parse(localStorage.getItem('zaply_pres_' + ph) || 'null'); if (p) p.online = false; return p; } catch (e) { return null; } }
    function presFetch() {
      var ph = openWith; if (!ph || isGroupId(ph) || !getToken() || document.visibilityState !== 'visible') return;
      chatCall('presence_get', { with: ph }).then(function (r) {
        var p = { online: !!r.online, last: r.last || null, hidden: !!r.hidden };
        try { localStorage.setItem('zaply_pres_' + ph, JSON.stringify(p)); } catch (e) {}
        if (p.online) ONL[ph] = 1; else delete ONL[ph];
        try { onlApply(); } catch (e) {}
        presShow(ph, p);
      }).catch(function () {});
    }
    function presPing(on) { if (!getToken()) return Promise.resolve(); return chatCall('presence_ping', { online: on !== false }).catch(function () {}); }

    var presN = 0, bulkN = 0;

    function onlApply() { Array.prototype.forEach.call(document.querySelectorAll('.row .av[data-ph]'), function (a) { a.classList.toggle('onl', !!(ONL && ONL[a.getAttribute('data-ph')])); }); }
    function presBulk() {
      if (!getToken() || document.visibilityState !== 'visible' || !allChats || !allChats.length) return;
      if (!$('threadView').classList.contains('hidden')) return;
      var ph = allChats.filter(function (c) { return !c.group && /^\+\d{7,15}$/.test(c.phone); }).map(function (c) { return c.phone; }).slice(0, 80);
      if (!ph.length) return;
      chatCall('presence_bulk', { phones: ph }).then(function (r) { ONL = r.online || {}; onlLoaded = true; onlApply(); }).catch(function () {});
    }



    /* ---- statements of this block that act on the page when it loads (listeners, timers). They run from index.html at the position the block used to have, so their order against the rest of the app is unchanged. ---- */
    function chatsBindList() {
      $('chatSearch').addEventListener('input', renderChats);
      $('chatList').addEventListener('click', function (e) {
        if (e.target.id === 'btnRetry') { loadErr = ''; loadChats(); return; }
        if (e.target.id !== 'btnInvite') return;
        var m = 'Join me on Zanply: ' + location.origin;
        if (navigator.share) navigator.share({ text: m }).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(m).then(function () { toast('Invite link copied'); });
      });
      $('btnNew').addEventListener('click', function () {
        if (window.ZanplyNative && ZanplyNative.phoneContacts) { openContactPicker(); return; }
        openNewContact();
      });
      $('btnStart').addEventListener('click', startChat);
      $('newPhone').addEventListener('keydown', function (e) { if (e.key === 'Enter') startChat(); });
      setInterval(function () { if (document.visibilityState === 'visible') presPing(true); }, 25000);
      setInterval(function () { if (!RT.up() || ++presN % 4 === 0) presFetch(); }, 4000);
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { presPing(true); presFetch(); presBulk(); } else presPing(false); });
      window.addEventListener('pagehide', function () { presPing(false); });
      setTimeout(function () { presPing(true); }, 3000);
      setInterval(function () { if (!RT.up() || ++bulkN % 3 === 0) presBulk(); }, 5000);
      setTimeout(presBulk, 4000);
    }

    function openThread(u) {
      if ($('threadView').classList.contains('hidden')) pushOv(closeThread);
      markSeen(u.phone); openWith = u.phone; try { window.zpLastChat = u.phone; window.zpPeerWall && window.zpPeerWall(u.phone); } catch (e) {} saveScreen(); lastId = 0; $('msgs').innerHTML = ''; thCache = []; gameEls = {}; openUser = u;
      var svn = u.group ? '' : savedName(u.phone); if (svn) u.name = svn; $('thName').textContent = shortUser(labelOf(u)); $('thPhone').textContent = ''; $('thPhone').classList.remove('pon', 'istyping'); if (window.zpTypingBubble) window.zpTypingBubble(false); window.__typUntil = 0; $('thAv').classList.remove('onl'); setAv($('thAv'), u);
      $('thVideo').style.display = u.group ? 'none' : ''; $('thAudio').style.display = u.group ? 'none' : '';
      curBlocked = false; setBlockedUI();
      try { applyGroupSend(u.group ? u.phone : null); } catch (e) {}
      if (u.group && !/^c:/.test(u.phone)) { var gc1 = gcGet(u.phone); if (gc1) grpHead(u.phone, gc1.members); grpOnline(u.phone); gcFetch(u.phone).then(function (c) { grpHead(u.phone, c.members); applyGroupSend(u.phone); grpOnline(u.phone); }).catch(function () {}); }
      else chatCall('blockstate', { with: u.phone }).then(function (r) { if (openWith === u.phone) { curBlocked = !!r.blocked; setBlockedUI(); } }).catch(function () {});
      if (!u.group) { presShow(u.phone, presOpenNow(u.phone)); presFetch(); try { RT.watch(u.phone); } catch (e) {} }
      compExpanded = false; syncComp();
      /* show the chat at once, then fill in the saved messages on the next frame, so the tap feels instant */
      $('threadView').classList.remove('hidden');
      requestAnimationFrame(function () { if (openWith !== u.phone) return; try { autoGrow(); } catch (e) {} loadCachedThread(u.phone); fetchMsgs(); });
    }
    function closeThread() { try { if (window.chFeed) window.chFeed.save(); } catch (e) {} try { if (openWith && lastId) localStorage.setItem('zaply_sid_' + openWith, String(lastId)); } catch (e) {} stopAudio(); cancelRec(); if (openWith && openWith !== keepUnread) markSeen(openWith); keepUnread = null; openWith = null; saveScreen(); $('threadView').classList.add('hidden'); loadChats(); }

    function sendMsg() {
      var body = $('msgInput').value.trim();
      if (!body || !openWith) return;
      if (body.length > 4000000) return toast('That message is too large to send.');
      $('msgInput').value = ''; syncComp(); queueMsg(openWith, body);
    }

    window.zpChatApi = { send: function (to, body) { queueMsg(to, body); }, cur: function () { return openWith; }, text: function () { return $('msgInput').value; }, clear: function () { $('msgInput').value = ''; try { syncComp(); } catch (e) {} }, encrypt: function (to, body) { return (isGroupId(to) || isCallMsg(body)) ? Promise.resolve(body) : E2E.encrypt(to, body); }, thread: function () { return thCache.slice(-120); } };
    /* fast refresh so new messages and ticks show up within about a second */
    var pollN = 0;

    var thCache = [], openUser = null, flushing = false, gameEls = {}, gameBusy = {};
    function saveThread(ph) { try { localStorage.setItem('zaply_th_' + ph, JSON.stringify(thCache.filter(function (x) { return !msgExpired(x, ph); }).slice(-200))); } catch (e) {} }
    function loadCachedThread(ph) {
      var c = []; try { c = JSON.parse(localStorage.getItem('zaply_th_' + ph) || '[]'); } catch (e) {}
      c.forEach(addMsg); outbox().filter(function (x) { return x.to === ph; }).forEach(pendBubble); mout().filter(function (x) { return x.to === ph; }).forEach(function (it) { moGet(it.t).then(function (bl) { if (bl) pendMediaBubble(it, bl); }).catch(function () {}); });
      $('msgs').scrollTop = $('msgs').scrollHeight;
      try { if (/^c:/.test(ph) && window.chanReplay) window.chanReplay(ph); } catch (e) {}
      try { if (window.chFeed && /^c:/.test(ph)) window.chFeed.cached(ph, c.length); } catch (e) {}
    }
    function outbox() { try { return JSON.parse(localStorage.getItem('zaply_out') || '[]'); } catch (e) { return []; } }
    function setOutbox(a) { try { localStorage.setItem('zaply_out', JSON.stringify(a)); } catch (e) {} }
    function pendBubble(it) {
      var b = mk('div', 'bub mine pending', previewOf(it.body, true)); b.setAttribute('data-t', it.t); var psm = mk('small', '', hhmm(parseInt(it.t, 10) || Date.now())); psm.appendChild(tickEl(0)); b.appendChild(psm);
      paintFail(b, it);
      $('msgs').appendChild(b); $('msgs').scrollTop = $('msgs').scrollHeight;
    }
    /* a message the server has not accepted: say so, and offer Retry and Delete */
    function paintFail(b, it) {
      var old = b.querySelector('.msfail'); if (old) old.remove();
      b.classList.toggle('failed', !!it.f); b.classList.toggle('msbad', !!it.f); if (!it.f) return;
      var row = mk('div', 'msfail'); row.setAttribute('role', 'alert'); row.appendChild(mk('span', '', '\u26A0 Not sent. ' + it.f));
      var again = mk('button', '', 'Retry'), del = mk('button', '', 'Delete'); again.type = del.type = 'button';
      again.addEventListener('click', function (e) { e.stopPropagation(); retryMsg(it.t); });
      del.addEventListener('click', function (e) { e.stopPropagation(); zconfirm('Delete this unsent message?', function () { dropPending(it); }, 'Delete'); });
      row.appendChild(again); row.appendChild(del); b.appendChild(row);
    }
    function patchOut(t, fn) {
      var a = outbox(), hit = null; a.forEach(function (x) { if (x.t === t) { fn(x); hit = x; } }); setOutbox(a);
      var el = document.querySelector('.bub[data-t="' + t + '"]'); if (!el || !hit) return;
      var box = $('msgs'), atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
      paintFail(el, hit); if (atEnd) box.scrollTop = box.scrollHeight; /* keep Retry and Delete above the composer */
    }
    function retryMsg(t) {
      patchOut(t, function (x) { delete x.f; delete x.n; delete x.net; });
      if (navigator.onLine === false) toast('No internet. It will send when you are back online.'); flushOutbox();
    }
    function dropPending(it) {
      setOutbox(outbox().filter(function (x) { return x.t !== it.t; }));
      var el = document.querySelector('.bub[data-t="' + it.t + '"]'); if (el) el.remove();
      try { renderChats(); } catch (e) {}
    }
    function linkedBlock() { try { return !!(localStorage.getItem('zaply_linked_dev') && localStorage.getItem('zaply_linked_dev') === getToken()); } catch (e) { return false; } }
    var LINKED_MSG = 'Sending from a linked browser is not available yet. Use your phone.';
    /* builds one outbox entry. With defer = true the one-shot flags (discussion "reply to" context, silent channel post) are only used up once the message is really delivered */
    function mkOutItem(to, body, defer) {
      var it = { t: Date.now() + '_' + Math.random().toString(36).slice(2), to: to, body: body }, post = [];
      try { var dx = window.__discCtx; if (dx && dx.g === to && isGroupId(to) && (body.indexOf('__') !== 0 || body.indexOf('__media__') === 0 || body.indexOf('__loc__') === 0)) { it.disc = { ch: dx.ch, post: dx.post, rp: dx.rp || 0 }; post.push(function () { window.__discAfterQueue(); }); } } catch (e) {}
      if (window.__chSilentNext && /^c:\d+$/.test(to)) { it.silent = 1; post.push(function () { window.__chSilentNext = false; try { document.dispatchEvent(new Event('chsilent')); } catch (e) {} }); }
      if (defer) it.post = post; else post.forEach(function (f) { try { f(); } catch (e) {} });
      return it;
    }
    function queueMsg(to, body) {
      if (linkedBlock()) return toast(LINKED_MSG);
      var it = mkOutItem(to, body, false);
      var a = outbox(); a.push(it); setOutbox(a); pendBubble(it); try { renderChats(); } catch (e) {} flushOutbox();
    }
    /* encrypt (one-to-one chats) and send one outbox entry; resolves with the server's answer */
    function deliverItem(it) {
      var plainBody = it.body;
      var prep = (isGroupId(it.to) || isCallMsg(plainBody)) ? Promise.resolve(plainBody) : E2E.encrypt(it.to, plainBody);
      return prep.then(function (wire) { return chatCall('send', Object.assign(it.silent ? { to: it.to, body: wire, silent: 1 } : { to: it.to, body: wire }, { cid: it.t }, it.disc ? { disc: it.disc } : {})); }).then(function (res) { return { res: res, plainBody: plainBody }; });
    }
    function afterDelivered(it, res, plainBody) {
      try { outgoingFx(); } catch (e) {}
      try { loadChats(); } catch (e) {}
      if (it.to === openWith) { addMsg(Object.assign({}, res.message, { body: plainBody })); saveThread(openWith); $('msgs').scrollTop = $('msgs').scrollHeight; }
    }
    /* like queueMsg, but nothing is queued or retried in the background: the promise resolves only after the server has accepted the message and rejects if it has not */
    function sendNow(to, body) {
      if (linkedBlock()) return Promise.reject(new Error(LINKED_MSG));
      var it = mkOutItem(to, body, true);
      return deliverItem(it).then(function (r) {
        try { afterDelivered(it, r.res, r.plainBody); } catch (e) { try { console.error(e); } catch (x) {} }   /* the message is delivered: a display problem must never look like a failed send */
        (it.post || []).forEach(function (f) { try { f(); } catch (e) {} });
        return r.res;
      });
    }
    function flushOutbox() {
      if (flushing) return; var it = outbox().filter(function (x) { return !x.f; })[0]; if (!it) return;
      flushing = true;
      deliverItem(it).then(function (r) {
        dropPending(it); afterDelivered(it, r.res, r.plainBody);
        flushing = false; flushOutbox();
      }).catch(function (e) {
        flushing = false;
        var status = (e && e.status) || 0;
        if (status === 401) return;
        /* refused for good: keep the message, marked as not sent, and carry on with the next one */
        if ((e && e.e2e) || (status >= 400 && status < 500 && status !== 429)) {
          patchOut(it.t, function (x) { x.f = e.message || 'The server did not accept it.'; });
          if (e.blocked && it.to === openWith) { curBlocked = true; setBlockedUI(); }
          return flushOutbox();
        }
        /* no connection or a server problem: keep trying, but stop pretending after five attempts while online */
        if (navigator.onLine === false) return;
        patchOut(it.t, function (x) { x.n = (x.n || 0) + 1; if (x.n >= 5) { x.f = 'Could not reach the server.'; x.net = 1; } });
      });
    }
    function retryOnline() { outbox().filter(function (x) { return x.net; }).forEach(function (x) { patchOut(x.t, function (y) { delete y.f; delete y.n; delete y.net; }); }); flushOutbox(); }



    /* ---- statements of this block that act on the page when it loads (listeners, timers). They run from index.html at the position the block used to have, so their order against the rest of the app is unchanged. ---- */
    function chatsBindThread() {
      $('thBack').addEventListener('click', closeOv);
      $('btnSendMsg').addEventListener('click', sendMsg);
      /* tell the other person I am typing: at most once every 3 seconds, one-to-one chats only */
      var typAt = 0, typTo = '';
      $('msgInput').addEventListener('input', function () {
        var to = openWith;
        if (!to || !/^\+\d{7,15}$/.test(to) || curBlocked || !$('msgInput').value.trim()) { typAt = 0; return; }
        if (to === typTo && Date.now() - typAt < 3000) return;
        typTo = to; typAt = Date.now();
        chatCall('typing', { to: to }).catch(function () {});
      });
      $('btnSendMsg').addEventListener('click', function () { typAt = 0; });
      setInterval(function () {
        if ($('appView').classList.contains('hidden') || document.hidden) return;
        pollN++;
        if (RT.up() && pollN % 15 !== 0) return;
        if (openWith) fetchMsgs(); else if (!$('paneChats').classList.contains('hidden') && pollN % 2 === 0) loadChats();
      }, 1000);
      document.addEventListener('visibilitychange', function () { if (!document.hidden && !$('appView').classList.contains('hidden')) { if (openWith) fetchMsgs(); else loadChats(); } });
      window.addEventListener('online', retryOnline);
      setInterval(flushOutbox, 5000);
      /* messages fetched while the chat was not on screen are marked read once it is */
      setInterval(function () { if (unseenFetch && openWith && chatOnScreen()) { unseenFetch = false; fetchMsgs(); } }, 1000);
    }

/* ---------- Screen markup ----------
   The HTML of this feature's screens. index.html calls zChatsHtml(n) at the exact place each screen sits in the page,
   and the markup is written there while the page is being parsed, so the page is built exactly as before. */
var ZCHATS_HTML = [
/* threadView */ String.raw`<div id="threadView" class="th hidden">
      <div class="th-head"><button id="thBack" aria-label="Back"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" ><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg></button><div class="av" id="thAv"></div><div class="thinfo" id="thInfo"><b id="thName"></b><small id="thPhone"></small></div><button id="thVideo" aria-label="Video call"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="12.5" height="12" rx="2.5"/><path d="M15 10.5 21 7v10l-6-3.5"/></svg></button><button id="thAudio" aria-label="Audio call"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h3.5l1.6 4-2 1.3a11 11 0 0 0 5.6 5.6l1.3-2 4 1.6V18a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg></button><button id="thInfoBtn" aria-label="Settings"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/></svg></button></div>
      <div id="msgs"></div>
      <div id="plusMenu" class="plusmenu hidden"><button data-a="files"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm1 7V3.5L19.5 9H15z"/></svg><span>Document</span></button><button data-a="cam"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 3 7.17 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.17L15 3H9zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10z"/></svg><span>Camera</span></button><button data-a="gal"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg><span>Gallery</span></button>
        <button data-a="ai"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2v3.59l-3.5-3.5a1 1 0 0 0-1.41 0L9 17.18l-2-2-2 2V5h7V3zm-9.5 8a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM19 3l.75 1.75L21.5 5.5l-1.75.75L19 8l-.75-1.75L16.5 5.5l1.75-.75L19 3zm-3 4-.5 1.1L14.4 8.6l1.1.5.5 1.1.5-1.1 1.1-.5-1.1-.5L16 7z"/></svg><span>AI images</span></button>
        <button data-a="loc"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 3 3 10.53v.98l6.84 2.65L12.48 21h.98L21 3z"/></svg><span>Location</span></button><button data-a="play"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H8v3H6v-3H3v-2h3V8h2v3h3v2zm4.5 2c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm4-3c-.83 0-1.5-.67-1.5-1.5S18.67 9 19.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg><span>Games</span></button>
      </div>
      <div id="emojiBox" class="emojibox hidden"></div>
      <div id="camEd" class="hidden"><div class="ced-top"><button id="cedX" aria-label="Close"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div style="display:flex;gap:6px"><button id="cedSave" aria-label="Save"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"/></svg></button><button id="cedHD" aria-label="HD quality">HD</button><button id="cedBri" aria-label="Brighten">☀</button><button id="cedRot" aria-label="Crop and rotate"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14"/></svg></button><button id="cedEmo" aria-label="Stickers"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6l8-8z"/><path d="M20 12h-4a2 2 0 0 0-2 2v4"/><path d="M8.5 9.5h.01M14.5 9.5h.01"/></svg></button><button id="cedTxt" aria-label="Text">Aa</button><button id="cedDraw" aria-label="Draw"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1z"/></svg></button></div></div><div class="ced-stage"><div class="ced-wrap" id="cedWrap"><canvas id="cedBase"></canvas><canvas id="cedInk"></canvas><div id="cedItems"></div></div></div><div id="cedTools"><div id="cedT_draw"><button class="ced-sw on" data-c="#ffffff" style="background:#ffffff"></button><button class="ced-sw" data-c="#ff3b30" style="background:#ff3b30"></button><button class="ced-sw" data-c="#ffcc00" style="background:#ffcc00"></button><button class="ced-sw" data-c="#34c759" style="background:#34c759"></button><button class="ced-sw" data-c="#0a84ff" style="background:#0a84ff"></button><button class="ced-sw" data-c="#bf5af2" style="background:#bf5af2"></button><button class="ced-sw" data-c="#000000" style="background:#000000"></button><button class="ced-b" id="cedUndo" style="background:#444">Undo</button></div><div id="cedT_txt"><input id="cedTxtIn" maxlength="80" placeholder="Type text"><button class="ced-b" id="cedTxtAdd">Add</button></div><div id="cedT_emo"><button class="ced-e">😀</button><button class="ced-e">😂</button><button class="ced-e">😍</button><button class="ced-e">🥰</button><button class="ced-e">😎</button><button class="ced-e">🤩</button><button class="ced-e">😭</button><button class="ced-e">😡</button><button class="ced-e">👍</button><button class="ced-e">🙏</button><button class="ced-e">👏</button><button class="ced-e">🔥</button><button class="ced-e">❤️</button><button class="ced-e">💯</button><button class="ced-e">🎉</button><button class="ced-e">✨</button><button class="ced-e">😅</button><button class="ced-e">🤣</button><button class="ced-e">😘</button><button class="ced-e">🥺</button><button class="ced-e">🙌</button><button class="ced-e">💪</button><button class="ced-e">🌹</button><button class="ced-e">🎂</button><button class="ced-e">🎁</button><button class="ced-e">⭐</button><button class="ced-e">😴</button><button class="ced-e">🤔</button><button class="ced-e">😜</button><button class="ced-e">💔</button></div></div><div class="ced-cap"><input id="cedCap" maxlength="300" placeholder="Add a caption..."><button id="cedVO" aria-label="View once">1</button></div><div class="ced-bot"><div class="ced-chip" id="cedTo"></div><button id="cedSend" aria-label="Send"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M3 20.5v-6.8l11-1.7-11-1.7V3.5L22 12z"/></svg></button></div><div id="cedTxtOv" class="hidden"><div class="cto-top"><button id="ctoDone" class="cto-t">Done</button><div style="display:flex;gap:8px"><button id="ctoAl" aria-label="Align"></button><button id="ctoBg" aria-label="Background">A</button></div></div><div class="cto-mid"><textarea id="ctoIn" rows="1" placeholder="Add text" maxlength="120"></textarea></div><div class="cto-bot"><input type="range" id="ctoHue" min="0" max="100" value="0" aria-label="Colour"><div id="ctoFonts"></div></div></div><div id="cedStk" class="hidden"><div class="stk-sheet"><div class="stk-h"></div><div class="stk-tabs"><button data-t="e">&#128578;</button><button data-t="s">Stickers</button><button data-t="p">&#11088; Premium</button></div><div class="stk-body" id="stkBody"></div></div></div><div id="cedCrop" class="hidden"><div id="ccStage"><div id="ccWrap"><canvas id="ccCv"></canvas><div id="ccBox"><i data-h="tl"></i><i data-h="tr"></i><i data-h="bl"></i><i data-h="br"></i></div></div></div><div class="cc-bar"><button id="ccCancel">Cancel</button><button id="ccRot" aria-label="Rotate"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0114-5.3L20 9M20 4v5h-5M20 12a8 8 0 01-14 5.3L4 15M4 20v-5h5"/></svg></button><button id="ccDone">Done</button></div></div></div>
      <input id="fileImg" type="file" accept="image/*,video/*" multiple hidden><input id="fileCam" type="file" accept="image/*" capture="environment" hidden><input id="fileAny" type="file" multiple hidden><input id="fileAudio" type="file" hidden>
      <div id="recBar" class="recbar hidden"><button id="recCancel" aria-label="Cancel recording"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg></button><span class="recdot"></span><span id="recT">0:00</span><span style="flex:1;opacity:.7;font-size:13px">Recording&hellip;</span><button id="recSend" aria-label="Send voice message"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z"/></svg></button></div>
      <div id="blockBar" class="blockbar hidden"><span id="blockBarT"></span><button id="blockBarBtn">Unblock</button></div>
      <div class="comp" id="comp">
        <button id="btnExpand" class="ic ghost" aria-label="Show more options"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8.59 16.59 13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg></button>
        <div class="cl" id="compLeft">
          <button id="btnPlus" class="ic ghost" aria-label="More"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 7v9.5a4.5 4.5 0 0 1-9 0V6.5a3 3 0 0 1 6 0V16a1.5 1.5 0 0 1-3 0V8"/></svg></button>
          <button id="btnCamera" class="ic ghost" aria-label="Camera"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5h3.2L8.2 6h7.6l1.5 2.5h3.2V19h-17z"/><circle cx="12" cy="13.2" r="3.6"/></svg></button>
          <button id="btnGallery" class="ic ghost" aria-label="Photos"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg></button>
          <button id="btnMic" class="ic ghost" aria-label="Voice message"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" ><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/></svg></button>
        </div>
        <div class="inbox"><textarea id="msgInput" rows="1" placeholder="Message" autocomplete="off" enterkeyhint="enter"></textarea><button id="btnEmoji" class="ic ghost" aria-label="Emoji"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M8.5 14.5q3.5 3.5 7 0"/><path d="M9 9.5h.01M15 9.5h.01" stroke-width="2.6"/></svg></button></div>
        <button id="btnLike" class="ic ghost" aria-label="Send a thumbs up"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/></svg></button>
        <button id="btnSendMsg" class="ic send" aria-label="Send"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" ><path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z"/></svg></button>
      </div>
    </div>`
];
function zChatsHtml(n) { document.write(ZCHATS_HTML[n]); }
