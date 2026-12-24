/* channel.js - Zanply channel code: channel posts (photo albums, viewer, documents, captions), New Channel, channel info and administration,
   subscribers, reactions, discussion groups, channel feed, channel design and the channel data kept on this device.
   Moved out of index.html unchanged. Loaded right after the main app script, so every function the main app defines already exists.
   The channel styles live here too (see "channel styles" below). */

/* ===== channel styles =====
   Each entry is a run of channel rules taken out of index.html. index.html keeps a <script>zChannelCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZCHANNEL_CSS = [
String.raw`/* ---- Channel layout (colours come from the app theme) ---- */
#threadView.chanview #msgs{gap:12px!important;padding:10px 12px 14px!important}
#threadView.chanview #msgs .bub{align-self:flex-start!important;width:calc(100% - 56px)!important;max-width:calc(100% - 56px)!important;min-width:0!important;box-sizing:border-box;margin-right:56px;border-radius:18px!important;padding:10px 14px 8px!important;font-size:16px;line-height:1.45;display:block!important;position:relative;overflow:visible!important}
#threadView.chanview #msgs .bub::before{display:none!important}
#threadView.chanview #msgs .bub.media{padding:10px 10px 8px!important}
#threadView.chanview #msgs .bub.media img,#threadView.chanview #msgs .bub.media video{width:100%;border-radius:12px;display:block}
#threadView.chanview #msgs .bub small{display:block!important;text-align:right;margin:4px 0 0!important;padding:0!important;font-size:12.5px!important}
.chph{display:flex;align-items:center;gap:6px;margin-bottom:6px}
.chph b{color:inherit;font-size:17px;font-weight:800}
.chph .adm{margin-left:auto;background:rgba(128,128,128,.22);color:inherit;font-size:12.5px;padding:3px 12px;border-radius:999px}
.chshare{position:absolute;right:-52px;bottom:6px;width:42px;height:42px;border-radius:50%;border:1px solid var(--border);background:var(--card);color:var(--text);display:flex;align-items:center;justify-content:center;padding:0}
.chshare svg{width:22px;height:22px;fill:currentColor}
#threadView.chanview .crx{margin:8px 0 0;gap:8px}
#threadView.chanview .crx button{padding:5px 12px;font-size:15px}
#chBanner{display:none;align-items:center;gap:10px;margin:8px 10px 0;padding:10px 12px;border-radius:16px;border:1px solid var(--border);background:var(--card);color:var(--text)}
#threadView.chanview #chBanner:not(.off){display:flex}
#chBanner .mi{flex:none;font-size:24px}
#chBanner .tx{flex:1;min-width:0}#chBanner .tx b{display:block;color:var(--acc,#21c063);font-size:14.5px}#chBanner .tx span{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#chBanner .vw{border:none;background:var(--acc,#21c063);color:#06140c;font-weight:700;padding:9px 18px;border-radius:999px}
#chBanner .cl{border:none;background:none;color:var(--muted);font-size:20px;padding:4px}
#chRO{display:none;margin:6px 10px calc(10px + env(safe-area-inset-bottom,0px));padding:12px;border-radius:999px;background:var(--acc,#21c063);color:#06140c;text-align:center;font-size:16px;font-weight:600}
#threadView.chanro #chRO{display:block}
#threadView.chanview:not(.chanro) .comp{border-radius:32px;margin:6px 10px calc(8px + env(safe-area-inset-bottom,0px))}
#threadView.chanview #msgs .bub .chtitle{font-size:19px;font-weight:700;margin:0 0 6px}
#threadView.chanview #msgs .bub .chck{display:flex;align-items:center;gap:10px;margin:3px 0}
.chck i{flex:none;width:22px;height:22px;border-radius:6px;background:var(--acc,#21c063);display:flex;align-items:center;justify-content:center}
.chck i svg{width:15px;height:15px}
.chft{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;margin-top:8px}
.chft .crx{margin:0!important;flex:1}
#threadView.chanview #msgs .bub .chft small{margin:0!important;white-space:nowrap;display:flex!important;align-items:center;gap:4px}
.chvw{display:inline-flex;align-items:center;gap:4px;margin-right:6px}.chvw svg{width:16px;height:16px;fill:currentColor}
.chlearn{display:inline-flex;align-items:center;gap:6px;margin-top:10px;padding:9px 16px;border-radius:999px;background:rgba(128,128,128,.22);color:var(--acc,#21c063)!important;font-weight:600;text-decoration:none}
.chvf{display:inline-flex;vertical-align:-3px;margin-left:5px}.chvf svg{width:18px;height:18px}
#thName .chvf{margin-left:6px}
#chHBell,#chGift,#chBell{display:none;border:none;padding:0;align-items:center;justify-content:center;flex:none}
#chHBell{background:none;color:inherit;width:42px;height:42px}#chHBell svg{width:26px;height:26px}
#chGift,#chBell{width:46px;height:46px;border-radius:50%;background:var(--acc,#21c063);color:#06140c}#chGift svg,#chBell svg{width:24px;height:24px}
#threadView.chanview #chHBell{display:flex}
#threadView.chanview #chGift{display:flex;order:1}
#threadView.chanview.chanro #chBell{display:flex;order:9}
#threadView.chanview .comp{align-items:center}
#threadView.chanview #btnExpand,#threadView.chanview #btnGallery,#threadView.chanview #btnMic{display:none!important}
#threadView.chanview #compLeft{display:contents!important}
#threadView.chanview .inbox{display:contents!important}
#threadView.chanview #btnEmoji{order:2}
#threadView.chanview #msgInput{order:3;flex:1 1 0;width:0;min-width:0;border-radius:24px;padding:10px 12px;background:rgba(128,128,128,.16)}
#threadView.chanview #btnEmoji,#threadView.chanview #btnPlus,#threadView.chanview #btnCamera,#threadView.chanview #btnLike,#threadView.chanview #btnSendMsg,#threadView.chanview #chGift,#threadView.chanview #chBell{flex:none}
#threadView.chanview .comp{gap:4px!important;overflow:hidden}
#threadView.chanview #chGift,#threadView.chanview #chBell{width:42px;height:42px}
#threadView.chanview #btnPlus{order:4}#threadView.chanview #btnCamera{order:5}
#threadView.chanview #btnLike,#threadView.chanview #btnSendMsg{order:9}
#threadView.chanview.chanro #comp,#threadView.chanview.chanro .comp{display:flex!important}
#threadView.chanview.chanro #btnLike,#threadView.chanview.chanro #btnSendMsg{display:none!important}
#threadView.chanview.chanro #btnEmoji,#threadView.chanview.chanro #btnPlus,#threadView.chanview.chanro #btnCamera,#threadView.chanview.chanro #msgInput{pointer-events:none;opacity:.7}
#threadView.chanview #msgs .bub.media .chshare{display:none}
#threadView.chanview #msgs .bub.media .mfwd{left:auto!important;right:-52px!important;top:auto;bottom:6px;margin-top:0;width:42px;height:42px;background:var(--card);color:var(--text);border:1px solid var(--border)}
.chov{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:20px}.chov>div{background:var(--card);color:var(--text);border-radius:18px;padding:18px;max-width:420px;width:100%;max-height:70vh;overflow:auto;white-space:pre-wrap;word-break:break-word}
#chBanner.nopin,#chBanner{display:none!important}
#chPollB{border:none;background:none;color:inherit;width:42px;height:42px;padding:0;align-items:center;justify-content:center}#chPollB svg{width:24px;height:24px}
.chpoll{display:block}.chopt{position:relative;display:flex;align-items:center;gap:8px;width:100%;margin:6px 0;padding:11px 14px;border-radius:12px;border:1px solid var(--border);background:rgba(128,128,128,.12);color:inherit;font:inherit;overflow:hidden;text-align:left}
.chopt i{position:absolute;left:0;top:0;bottom:0;background:rgba(128,128,128,.28);transition:width .3s}.chopt.on{border-color:var(--acc,#21c063)}.chopt span{position:relative;flex:1}.chopt b{position:relative}.chpf{font-size:12.5px;opacity:.7;margin-top:2px}
.chmore{border:none;background:none;color:inherit;font-size:20px;line-height:1;padding:0 4px;margin-left:6px;opacity:.8}
.chsheet{background:var(--card);color:var(--text);border-radius:18px;width:100%;max-width:420px;padding:8px;white-space:normal}
.chsheet button{display:block;width:100%;text-align:left;border:none;background:none;color:inherit;font-size:16px;padding:14px 16px;border-radius:12px}
.chsheet button:active{background:rgba(128,128,128,.18)}.chsheet textarea{width:100%;min-height:140px;border:1px solid var(--border);border-radius:12px;background:transparent;color:inherit;font:inherit;padding:10px;margin:6px 0}
.ched{font-size:12px;opacity:.65;margin-left:6px}
#chSearch{display:none;border:none;background:none;color:inherit;width:42px;height:42px;padding:0;align-items:center;justify-content:center}#chSearch svg{width:24px;height:24px}#threadView.chanview #chSearch{display:flex}
.chbul{padding-left:4px}.chbody em{font-style:italic}.chbody strong{font-weight:800}
`,
String.raw`.chsec .zrow svg,.chsec .zir>svg{width:24px;height:24px;min-width:24px;flex:none;fill:currentColor}
`,
String.raw`/* Channel polish: reference layout, app colours (--acc / --card / --border) */
#threadView.chanview #msgs{background-image:radial-gradient(circle at 85% 12%,color-mix(in srgb,var(--acc,#21c063) 22%,transparent),transparent 45%),radial-gradient(circle at 10% 70%,color-mix(in srgb,var(--acc,#21c063) 14%,transparent),transparent 50%),radial-gradient(circle,rgba(255,255,255,.07) 1px,transparent 1.5px);background-size:auto,auto,26px 26px;background-attachment:fixed,fixed,fixed}
#threadView.chanview #msgs .bub{border:1px solid var(--border);box-shadow:0 2px 10px rgba(0,0,0,.18);transition:transform .15s}
#threadView.chanview #msgs .bub:active{transform:scale(.99)}
#threadView.chanview #msgs .bub.media:has(>.mcap){display:grid!important;grid-template-columns:40% 1fr;column-gap:12px;align-items:start}
#threadView.chanview #msgs .bub.media:has(>.mcap)>*{grid-column:1/-1}
#threadView.chanview #msgs .bub.media:has(>.mcap)>.mimg,#threadView.chanview #msgs .bub.media:has(>.mcap)>.mvx{grid-column:1;grid-row:2;width:100%!important;max-width:100%;min-width:0;border-radius:16px;overflow:hidden}
#threadView.chanview #msgs .bub.media:has(>.mcap)>.mcap{grid-column:2;grid-row:2;padding:0;font-size:15px;line-height:1.35;overflow-wrap:anywhere}
#threadView.chanview #msgs .bub.media>.chph{padding:4px 8px 0}
@media(max-width:340px){#threadView.chanview #msgs .bub.media:has(>.mcap){grid-template-columns:1fr}#threadView.chanview #msgs .bub.media:has(>.mcap)>*{grid-column:1!important;grid-row:auto!important}}
#threadView.chanview .chph b{color:var(--acc,#21c063)}
#threadView.chanview #comp #btnCamera{display:flex!important}
#threadView.chanview #comp #msgInput{flex:1 1 0!important;width:0!important;min-width:0!important;}
#threadView.chanview .dpill{display:none!important}
.chbody a.chlink,.mcap a.chlink{color:var(--acc,#21c063);text-decoration:underline;word-break:break-all}
.chlp{display:flex;flex-direction:column;margin:10px 0 2px;border-radius:14px;overflow:hidden;border:1px solid var(--border);background:rgba(128,128,128,.12);color:inherit!important;text-decoration:none}
.chlp-i{width:100%;max-height:190px;object-fit:cover;display:block}
.chlp-t{padding:9px 12px 10px;display:flex;flex-direction:column;gap:2px;min-width:0}
.chlp-s{font-size:12px;opacity:.65}.chlp-h{font-weight:700;font-size:15px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.chlp-d{font-size:13.5px;opacity:.8;line-height:1.35;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
#threadView.chanview #msgs .bub.media.chcapb,#threadView.chanview #msgs .bub.media.chcapb:has(>.mcap){display:block!important}
#threadView.chanview #msgs .bub.media.chcapb>.mcap{padding:8px 4px 2px;font-size:15px;line-height:1.4}
.chal{display:grid;gap:3px;border-radius:14px;overflow:hidden;grid-template-columns:1fr 1fr}.chal.n3 .chal-t:first-child{grid-column:1/-1;aspect-ratio:16/9}
.chal-t{position:relative;aspect-ratio:1/1;background:rgba(0,0,0,.25);overflow:hidden;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#9aa3ab;font-size:13px;text-align:center;padding:6px}
.chal-t img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none}.chal-t.ok img{display:block}
.chal-t.err::after{content:attr(data-l)}
.chal-t:not(.ok):not(.err)::after{content:'';width:22px;height:22px;border:3px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:ldspin .8s linear infinite}
.chal-more{position:absolute;inset:0;background:rgba(0,0,0,.55);color:#fff;font-size:30px;font-weight:700;display:flex;align-items:center;justify-content:center}
.chdoc{display:flex;align-items:center;gap:12px;padding:8px 6px;cursor:pointer}
.chdoc-i{flex:none;width:46px;height:54px;border-radius:8px;background:#5b6b78;color:#fff;font-weight:800;font-size:12px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px}
.chdoc-i.pdf{background:#e5463c}.chdoc-i.doc{background:#2b6cd4}.chdoc-i.xls{background:#1f9d55}.chdoc-i.ppt{background:#e0782b}.chdoc-i.zip{background:#8a6d3b}
.chdoc-t{flex:1;min-width:0}.chdoc-t b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}.chdoc-t span{font-size:12.5px;opacity:.7}
.chdoc-b{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid var(--border);background:none;color:inherit;display:flex;align-items:center;justify-content:center;padding:0}.chdoc-b svg{width:20px;height:20px}
.chaud-n{padding:2px 8px 0;font-size:14.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.chaud-a{display:flex;justify-content:flex-end;padding:2px 4px 0}
.chmv{position:fixed;inset:0;z-index:100002;background:rgba(0,0,0,.94);display:flex;flex-direction:column;color:#fff;user-select:none;-webkit-user-select:none}
.chmv-top{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top,0px)) 10px 8px;position:relative;z-index:2;background:linear-gradient(rgba(0,0,0,.6),transparent)}
.chmv-n{flex:1;text-align:center;font-weight:600}.chmv-b{width:44px;height:44px;border:none;background:none;color:#fff;display:flex;align-items:center;justify-content:center;border-radius:50%;padding:0}.chmv-b svg{width:26px;height:26px}
.chmv-st{flex:1;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;touch-action:none}
.chmv-m{max-width:100%;max-height:100%;object-fit:contain;will-change:transform}
.chmv-sp{width:34px;height:34px;border:3px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:ldspin .8s linear infinite}.chmv-err{padding:20px;text-align:center;opacity:.85}
.chmv-nav{position:absolute;top:50%;margin-top:-24px;width:48px;height:48px;border-radius:50%;border:none;background:rgba(255,255,255,.16);color:#fff;font-size:28px;z-index:2;display:none;align-items:center;justify-content:center;padding:0}
@media (hover:hover) and (pointer:fine){.chmv-nav{display:flex}}.chmv-nav.l{left:12px}.chmv-nav.r{right:12px}

.chday{align-self:center;padding:6px 18px;border-radius:999px;border:1px solid var(--border);background:var(--card);color:var(--text);font-size:15px;font-weight:600;margin:10px 0 6px}
#chBanner{border-color:color-mix(in srgb,var(--acc,#21c063) 55%,var(--border));background:color-mix(in srgb,var(--acc,#21c063) 12%,var(--card));animation:chIn .25s ease}
#chBanner .tx span{color:var(--muted)}
#chBanner button:active,#chRO:active,#chGift:active,#chBell:active,.chshare:active{transform:scale(.92)}
#chRO{display:none;align-items:center;justify-content:center;gap:8px}#threadView.chanro #chRO{display:flex}
#chTools{display:none;position:absolute;left:10px;right:10px;bottom:100%;margin-bottom:4px;gap:8px;align-items:center;overflow-x:auto;white-space:nowrap;z-index:7}
#chTools.on{display:flex}
#chTools button{flex:none;border:1px solid var(--border);background:var(--card);color:var(--text);border-radius:999px;padding:6px 14px;font-size:14px;box-shadow:0 1px 4px rgba(0,0,0,.22)}
#chTools button[aria-pressed="true"]{background:var(--acc,#21c063);color:#06140c;border-color:transparent}
#chTools button:disabled{opacity:.45}
#chTools .chds{flex:none;margin-left:auto;font-size:12px;color:var(--muted);padding-left:6px}
.chpvh{display:flex;align-items:center;gap:6px;font-size:17px;margin:2px 4px 2px}
.chpvs,.chns{font-size:13px;color:var(--muted);padding:2px 4px 8px;line-height:1.4}
.chnt{font-size:18px;font-weight:700;padding:4px 4px 2px}
.chpvb{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:10px 12px;margin:6px 0 10px;max-width:100%;word-break:break-word;overflow:hidden}
.chpvb .chtitle{font-weight:700}.chpvb .chbul,.chpvb .chck{display:flex;gap:6px;align-items:flex-start}
.chpvb .chck i{flex:none;width:20px;height:20px;border-radius:50%;background:#21c063;display:flex;align-items:center;justify-content:center}.chpvb .chck i svg{width:14px;height:14px}
.chpvb .chlearn{display:block;margin-top:6px;color:var(--acc,#21c063)}

@keyframes chIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
#threadView.chanview .crx button{transition:transform .15s,background .15s}#threadView.chanview .crx button:active{transform:scale(1.2)}
`,
String.raw`/* Channel info (patch 2) */
.chcards{gap:12px!important}
.chcard{border-radius:18px!important;padding:14px 6px 12px!important;gap:8px!important;font-weight:600;transition:transform .15s,background .15s}
.chcard:active{transform:scale(.96)}
.chcard .ci{width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--acc,#21c063) 16%,transparent);color:var(--acc,#21c063)}
.chcard .ci svg{width:24px!important;height:24px!important;fill:none!important}
.chcard.out .ci{background:rgba(255,90,95,.14);color:#ff5a5f}
.chcard:disabled{opacity:.6}
.chcam{position:absolute;left:-2px;bottom:-2px;width:40px;height:40px;border-radius:50%;border:3px solid var(--bg,#0b141a);background:var(--acc,#21c063);color:#06140c;display:flex;align-items:center;justify-content:center;padding:0;box-shadow:0 2px 8px rgba(0,0,0,.35)}
.chcam svg{width:20px;height:20px}.chcam:active{transform:scale(.92)}.chcam:disabled{opacity:.6}
.chdclamp{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.chtabs{display:flex;gap:8px;padding:12px 16px}
.chtabs button{flex:1;padding:9px 6px;border-radius:999px;border:1px solid var(--border);background:var(--card);color:var(--text);font-weight:600;font-size:15px}
.chtabs button.on{background:var(--acc,#21c063);color:#06140c;border-color:transparent}
`,
String.raw`/* Channel patch 1: no scroll animation, one post width, forward button, post menu, editor, See more */
#threadView.chanview #msgs{scroll-behavior:auto!important}
#threadView.chanview #msgs .bub{width:calc(100% - 56px)!important;max-width:calc(100% - 56px)!important;min-width:0!important;box-sizing:border-box}
#threadView.chanview #msgs .bub .chbody,#threadView.chanview #msgs .bub .mcap{overflow-wrap:anywhere;word-break:break-word}
@media(min-width:760px){#threadView.chanview #msgs .bub{width:640px!important;max-width:calc(100% - 112px)!important;align-self:center!important;margin-left:56px!important}}
.chshare,#threadView.chanview #msgs .bub.media .mfwd{right:-50px!important;bottom:8px!important;width:40px!important;height:40px!important;border-radius:50%!important;border:1px solid color-mix(in srgb,var(--border) 75%,transparent)!important;background:color-mix(in srgb,var(--card) 90%,transparent)!important;color:var(--text)!important;box-shadow:0 2px 8px rgba(0,0,0,.28);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:0;transition:transform .15s,background .15s}
`,
String.raw`.chbody.chclamp,.mcap.chclamp{overflow:hidden}
.chsm{display:inline-block;margin:6px 0 0;padding:4px 0;border:none;background:none;color:#21c063;font-weight:800;font-size:15px}
`,
String.raw`.chsheet .chea{padding:2px 4px 8px}.chsheet .chen{font-size:15px;padding:4px 0 6px;overflow-wrap:anywhere}
.chsheet .chea button{display:inline-block;width:auto;padding:8px 14px;margin:2px 8px 4px 0;border:1px solid var(--border);border-radius:999px;font-size:14px}
.chsheet .chet{width:100%;box-sizing:border-box;min-height:130px;max-height:38vh;resize:vertical;border:1px solid var(--border);border-radius:12px;background:transparent;color:inherit;font:inherit;padding:12px;margin:4px 0 8px}
.chsheet .chsv{color:var(--acc,#21c063);font-weight:700}
`,
String.raw`#threadView.chanro #comp.comp{margin-top:0!important}
#threadView.chanro #chRO{position:relative;z-index:6;margin:calc(-1*var(--dockH)) 8px 6px!important}
`,
String.raw`#threadView #comp #chGift{order:0;flex:none;width:44px;height:44px;box-shadow:0 1px 5px rgba(0,0,0,.28)}
#threadView.chanview #comp #btnCamera{display:flex!important}
#threadView.chanview #comp #btnMic{display:none!important}
#threadView:not(.chanview) #comp #chBell,#threadView:not(.chanview) #comp #chGift{display:none!important}
#threadView.chanview #comp #chBell{display:flex!important}
#threadView.chanview.chanro #comp #btnSendMsg{display:none!important}
`,
String.raw`#threadView #chBanner,#threadView #chTop{position:relative;z-index:6}
`,
String.raw`/* the poll button is for channel owners only; never show it in 1:1 or group chats */
#threadView:not(.chanview) #chPollB,#threadView:not(.chanview) #chSearch,#threadView:not(.chanview) #chHBell,#threadView:not(.chanview) #chGift{display:none!important}
/* Patch 8: reactions switched off by an admin hide the reaction bar for everyone */
#threadView.chreactsoff .crx{display:none!important}
`,
String.raw`html body .chmore{min-width:40px;min-height:36px;margin:-6px -4px -6px 4px}
`,
String.raw`html body #msgs .bub.media:has(>.mcap)>.mcap.chclamp{box-sizing:content-box}
html body #msgs .bub.media:has(>.mcap)>.chsm{margin:0 12px;padding:2px 0}
`,
String.raw`html body #threadView.chanview #msgs .bub.media:has(>.mcap)>.chph{padding:8px 12px 6px}
`
];
function zChannelCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-channel', n); s.textContent = ZCHANNEL_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}
/* Channel rules that used to sit in the <head> of index.html (the "Channels" filter chip and the read-only channel bar).
   index.html keeps two empty <style data-zchan="0|1"></style> tags at the exact place these rules used to be, so every rule keeps its
   original place in the cascade. They are filled in here, as soon as this file loads. */
(function () {
  var parts = [String.raw`#fChan{flex:none}
`, String.raw`#chanBar{display:none;align-items:center;justify-content:center;gap:10px;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px));color:var(--muted);background:var(--card);border-top:1px solid var(--border);font-size:16px}
#chanBar svg{width:22px;height:22px;fill:currentColor}
#threadView.chanro #chanBar{display:flex}#threadView.chanro .comp,#threadView.chanro #plusMenu{display:none!important}
`];
  for (var i = 0; i < parts.length; i++) {
    var s = document.querySelector('style[data-zchan="' + i + '"]');
    if (!s) { s = document.createElement('style'); s.setAttribute('data-zchan', i); (document.head || document.documentElement).appendChild(s); }
    s.textContent = parts[i];
  }
})();


/* ===== channel posts: viewer, photo albums, documents, captions (were top-level functions of the main script) ===== */
    /* ---------- channel posts: full-screen viewer, photo albums, documents, captions ---------- */
    function isCh(c) { return !!(c && window.isChan && window.isChan(c)); }
    var CHX_SVG = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>';
    function chDownload(meta, chat, name) {
      toast('Downloading\u2026');
      mediaObjUrl(meta, chat).then(function (url) { var a = document.createElement('a'); a.href = url; a.download = name || meta.n || 'file'; document.body.appendChild(a); a.click(); a.remove(); }).catch(function () { toast('Could not download this file'); });
    }
    function chOpenDoc(meta, chat) {
      var viewable = /^(application\/pdf|text\/|image\/|audio\/|video\/)/.test(meta.m || '') || /\.(pdf|txt|png|jpe?g|gif|webp|mp3|m4a|wav|mp4|webm)$/i.test(meta.n || '');
      if (!viewable) return chDownload(meta, chat);
      var w = null; try { w = window.open('', '_blank'); } catch (e) {}
      mediaObjUrl(meta, chat).then(function (url) {
        if (w && !w.closed) { w.location.href = url; return; }
        var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
      }).catch(function () { try { if (w) w.close(); } catch (e) {} toast('Could not open this file'); });
    }
    /* full-screen viewer for photos and videos: swipe or arrows, pinch / double-tap / wheel zoom, save, Back button closes it */
    function chViewer(items, start) {
      var idx = start || 0, sc = 1, tx = 0, ty = 0, ptrs = {}, pinch0 = 0, sc0 = 1, sw = null, tok = 0, lastTap = 0, closed = false;
      var o = mk('div', 'chmv'), top = mk('div', 'chmv-top'), stage = mk('div', 'chmv-st'), cnt = mk('span', 'chmv-n');
      var cl = mk('button', 'chmv-b'), dl = mk('a', 'chmv-b'), pv = mk('button', 'chmv-nav l', '\u2039'), nx = mk('button', 'chmv-nav r', '\u203A');
      cl.type = 'button'; cl.setAttribute('aria-label', 'Close'); cl.innerHTML = CHX_SVG; dl.setAttribute('aria-label', 'Save'); dl.innerHTML = DLD_SVG; dl.removeAttribute('href');
      pv.type = nx.type = 'button'; pv.setAttribute('aria-label', 'Previous'); nx.setAttribute('aria-label', 'Next');
      top.appendChild(cl); top.appendChild(cnt); top.appendChild(dl); o.appendChild(top); o.appendChild(stage); o.appendChild(pv); o.appendChild(nx); document.body.appendChild(o);
      function key(e) { if (e.key === 'Escape') { if (!closed) closeOv(); } else if (e.key === 'ArrowLeft') show(idx - 1); else if (e.key === 'ArrowRight') show(idx + 1); }
      function shut() { if (closed) return; closed = true; try { var v = stage.querySelector('video'); if (v) v.pause(); } catch (e) {} o.remove(); document.removeEventListener('keydown', key); }
      document.addEventListener('keydown', key); pushOv(shut);
      cl.addEventListener('click', function () { if (!closed) closeOv(); });
      pv.addEventListener('click', function () { show(idx - 1); }); nx.addEventListener('click', function () { show(idx + 1); });
      function apply() { var el = stage.querySelector('.chmv-m'); if (el && el.tagName === 'IMG') el.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + sc + ')'; }
      function show(i) {
        if (i < 0 || i >= items.length) return; idx = i; sc = 1; tx = ty = 0; stage.innerHTML = '';
        var it = items[i], token = ++tok; cnt.textContent = items.length > 1 ? (i + 1) + ' / ' + items.length : '';
        pv.style.display = i > 0 ? '' : 'none'; nx.style.display = i < items.length - 1 ? '' : 'none'; stage.appendChild(mk('div', 'chmv-sp'));
        mediaObjUrl(it.meta, it.chat).then(function (url) {
          if (token !== tok || closed) return; stage.innerHTML = ''; dl.href = url; dl.setAttribute('download', it.meta.n || (it.meta.k === 'video' ? 'video.mp4' : 'photo-' + (i + 1) + '.jpg'));
          var el; if (it.meta.k === 'video') { el = document.createElement('video'); el.controls = true; el.autoplay = true; el.setAttribute('playsinline', ''); el.src = url; } else { el = document.createElement('img'); el.alt = 'Photo'; el.draggable = false; el.src = url; }
          el.className = 'chmv-m'; stage.appendChild(el);
        }).catch(function () { if (token !== tok || closed) return; stage.innerHTML = ''; var er = mk('div', 'chmv-err', 'Couldn\u2019t load this file. Tap to try again.'); er.onclick = function () { show(i); }; stage.appendChild(er); });
        [i + 1, i - 1].forEach(function (j) { if (items[j] && items[j].meta.k === 'image') mediaObjUrl(items[j].meta, items[j].chat).catch(function () {}); });
      }
      function pts() { var k = Object.keys(ptrs); return [ptrs[k[0]], ptrs[k[1]]]; }
      function dist(p) { return Math.sqrt(Math.pow(p[0].x - p[1].x, 2) + Math.pow(p[0].y - p[1].y, 2)) || 1; }
      stage.addEventListener('pointerdown', function (e) {
        if (e.target.tagName === 'VIDEO') return; try { stage.setPointerCapture(e.pointerId); } catch (x) {}
        ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; if (Object.keys(ptrs).length === 2) { pinch0 = dist(pts()); sc0 = sc; sw = null; } else sw = { x: e.clientX, y: e.clientY };
      });
      stage.addEventListener('pointermove', function (e) {
        var p0 = ptrs[e.pointerId]; if (!p0) return; var dx = e.clientX - p0.x, dy = e.clientY - p0.y; ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
        if (Object.keys(ptrs).length === 2) { if (pinch0) { sc = Math.min(5, Math.max(1, sc0 * dist(pts()) / pinch0)); apply(); } return; }
        if (sc > 1) { tx += dx; ty += dy; apply(); sw = null; }
      });
      function up(e) {
        if (!ptrs[e.pointerId]) return; delete ptrs[e.pointerId]; if (Object.keys(ptrs).length < 2) pinch0 = 0;
        if (sc < 1.03) { sc = 1; tx = ty = 0; apply(); }
        if (sw && sc === 1 && !Object.keys(ptrs).length) {
          var dx = e.clientX - sw.x, dy = e.clientY - sw.y;
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) show(idx + (dx < 0 ? 1 : -1));
          else if (dy > 120 && dy > Math.abs(dx) * 1.5) { if (!closed) closeOv(); }
          else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) { var n = Date.now(); if (n - lastTap < 320) { sc = sc > 1 ? 1 : 2.5; tx = ty = 0; apply(); lastTap = 0; } else lastTap = n; }
        } else if (sw && sc > 1 && Math.abs(e.clientX - sw.x) < 8 && Math.abs(e.clientY - sw.y) < 8) { var n2 = Date.now(); if (n2 - lastTap < 320) { sc = 1; tx = ty = 0; apply(); lastTap = 0; } else lastTap = n2; }
        sw = null;
      }
      stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
      stage.addEventListener('wheel', function (e) { if (e.target.tagName === 'VIDEO') return; e.preventDefault(); sc = Math.min(5, Math.max(1, sc * (e.deltaY < 0 ? 1.15 : 0.87))); if (sc === 1) tx = ty = 0; apply(); }, { passive: false });
      show(idx);
    }
    /* a post with 2 to 10 photos: __album__ + {t: caption, i: [{id, w, h}]} */
    function renderAlbum(m) {
      var al = parseTail(m.body, 9) || {}, its = Array.isArray(al.i) ? al.i.slice(0, 10) : [], chat = openWith, b = mk('div', 'bub media album chcapb' + (m.mine ? ' mine' : ''));
      if (!its.length) { b.textContent = '\ud83d\udcf7 Photos'; return b; }
      var metas = its.map(function (x) { return { id: x.id, c: 1, e: 0, k: 'image', m: 'image/jpeg', w: x.w, h: x.h, n: 'photo.jpg' }; });
      var shown = Math.min(metas.length, 4), g = mk('div', 'chal n' + shown); b.appendChild(g);
      metas.slice(0, shown).forEach(function (mt, i) {
        var t = mk('div', 'chal-t'), img = document.createElement('img'); img.alt = 'Photo'; img.draggable = false; t.appendChild(img); g.appendChild(t);
        function load() { t.classList.remove('err'); mediaObjUrl(mt, chat).then(function (url) { img.src = url; t.classList.add('ok'); }).catch(function () { t.classList.add('err'); t.setAttribute('data-l', 'Couldn\u2019t load. Tap to retry'); }); }
        if (m.mine || autoDl('photos')) load(); else { t.classList.add('err'); t.setAttribute('data-l', 'Tap to download'); }
        t.addEventListener('click', function () { if (!t.classList.contains('ok')) { load(); return; } chViewer(metas.map(function (x) { return { meta: x, chat: chat }; }), i); });
        if (i === shown - 1 && metas.length > shown) t.appendChild(mk('div', 'chal-more', '+' + (metas.length - shown)));
      });
      if (al.t) b.appendChild(mk('div', 'mcap', al.t));
      var fb = mk('button', 'mfwd'); fb.setAttribute('aria-label', 'Forward'); fb.innerHTML = FWD_SVG; b.appendChild(fb);
      return b;
    }
    /* captions for videos / documents / audio, documents that open or download, audio with a title and a save button */
    function chMediaExtras(b, meta, chat) {
      if (meta.t && meta.k !== 'image') { b.appendChild(mk('div', 'mcap', meta.t)); if (meta.k !== 'video') b.classList.add('chcapb'); }
      var f = b.querySelector('.mfile');
      if (f) {
        var ext = String((meta.n || '').split('.').pop() || 'file').toUpperCase().slice(0, 4), cls = /^PDF$/.test(ext) ? 'pdf' : /^(DOC|DOCX|ODT|RTF|TXT)$/.test(ext) ? 'doc' : /^(XLS|XLSX|CSV|ODS)$/.test(ext) ? 'xls' : /^(PPT|PPTX|ODP)$/.test(ext) ? 'ppt' : /^(ZIP|RAR|7Z|TAR|GZ)$/.test(ext) ? 'zip' : '';
        var d = mk('div', 'chdoc'), ic = mk('div', 'chdoc-i ' + cls, ext), t = mk('div', 'chdoc-t'), db = mk('button', 'chdoc-b');
        t.appendChild(mk('b', '', meta.n || 'File')); t.appendChild(mk('span', '', (meta.s ? fmtSize(meta.s) + ' \u00b7 ' : '') + ext));
        db.type = 'button'; db.setAttribute('aria-label', 'Download'); db.innerHTML = DLD_SVG; d.appendChild(ic); d.appendChild(t); d.appendChild(db); b.replaceChild(d, f);
        d.addEventListener('click', function () { chOpenDoc(meta, chat); }); db.addEventListener('click', function (e) { e.stopPropagation(); chDownload(meta, chat); });
      }
      var au = b.querySelector('.maud');
      if (au) {
        if (meta.n && !/^voice\./i.test(meta.n)) b.insertBefore(mk('div', 'chaud-n', meta.n.replace(/\.[a-z0-9]{2,4}$/i, '')), au);
        var ac = mk('div', 'chaud-a'), ab = mk('button', 'chdoc-b'); ab.type = 'button'; ab.setAttribute('aria-label', 'Download'); ab.innerHTML = DLD_SVG; ac.appendChild(ab); b.appendChild(ac);
        ab.addEventListener('click', function () { chDownload(meta, chat); });
      }
    }
    /* caption box shown before a channel post with photos, a video or a file goes out */
    function chCaptionSheet(title, preview, onSend) {
      var o = mk('div', 'chov'), c = mk('div', 'chsheet'); o.appendChild(c);
      var h = mk('b', '', title); h.style.cssText = 'display:block;padding:8px 12px'; c.appendChild(h); if (preview) c.appendChild(preview);
      var t = document.createElement('textarea'); t.placeholder = 'Add a caption (optional)'; t.maxLength = 600; t.style.minHeight = '96px'; c.appendChild(t);
      var tip = mk('div', '', 'Tip: **bold**, *italic*, "- " for bullets, \u2705 for a checklist. Links work too.'); tip.style.cssText = 'font-size:12.5px;opacity:.65;padding:2px 12px 8px'; c.appendChild(tip);
      var go = mk('button', '', 'Post'); go.type = 'button'; go.style.cssText = 'text-align:center;background:var(--acc,#21c063);color:#06140c;font-weight:700;border-radius:999px;margin-bottom:4px';
      var cx = mk('button', '', 'Cancel'); cx.type = 'button'; cx.style.textAlign = 'center';
      go.addEventListener('click', function () { var v = t.value.trim(); o.remove(); onSend(v); }); cx.addEventListener('click', function () { o.remove(); });
      c.appendChild(go); c.appendChild(cx); o.addEventListener('click', function (e) { if (e.target === o) o.remove(); }); document.body.appendChild(o); setTimeout(function () { try { t.focus(); } catch (e) {} }, 80);
    }
    function audioInfo(f) {
      return new Promise(function (res) {
        var a = new Audio(), u = URL.createObjectURL(f), done = false;
        function fin(d) { if (done) return; done = true; try { URL.revokeObjectURL(u); } catch (e) {} res(d); }
        a.preload = 'metadata'; a.onloadedmetadata = function () { fin(isFinite(a.duration) ? Math.round(a.duration) : 0); }; a.onerror = function () { fin(0); }; setTimeout(function () { fin(0); }, 3000); a.src = u;
      });
    }
    function chCaptionThen(chat, f, kind) {
      var chip = mk('div', '', '\ud83d\udcce ' + (f.name || 'file') + (f.size ? ' \u00b7 ' + fmtSize(f.size) : '')); chip.style.cssText = 'padding:6px 12px 8px;font-size:14px;opacity:.85;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
      chCaptionSheet(kind === 'video' ? 'Post video' : kind === 'audio' ? 'Post audio' : 'Post document', chip, function (cap) {
        if (kind === 'video') return videoInfo(f).then(function (vi) { var mt = { m: f.type || 'video/mp4', n: f.name || 'video.mp4', s: f.size }; if (vi) { if (vi.d) mt.d = Math.round(vi.d); if (vi.w) { mt.w = vi.w; mt.h = vi.h; } } if (cap) mt.t = cap; return sendMedia(chat, 'video', f, mt); });
        if (kind === 'audio') return audioInfo(f).then(function (d) { var mt = { m: f.type || 'audio/mpeg', n: f.name || 'audio', s: f.size }; if (d) mt.d = d; if (cap) mt.t = cap; return sendMedia(chat, 'audio', f, mt); });
        var mt2 = { m: f.type || 'application/octet-stream', n: f.name || 'file', s: f.size }; if (cap) mt2.t = cap; return sendMedia(chat, 'file', f, mt2);
      });
    }
    function chAlbumCompose(chat, files) {
      var strip = mk('div'); strip.style.cssText = 'display:flex;gap:6px;overflow-x:auto;padding:4px 12px 8px'; var urls = [];
      files.forEach(function (f) { var u = URL.createObjectURL(f); urls.push(u); var im = document.createElement('img'); im.src = u; im.style.cssText = 'width:64px;height:64px;object-fit:cover;border-radius:8px;flex:none'; strip.appendChild(im); });
      chCaptionSheet(files.length + ' photos in one post', strip, function (cap) {
        var prog = mk('div', 'chov'), pb = mk('div', 'chsheet'), pt = mk('div', '', 'Uploading 1 of ' + files.length + '\u2026'); pb.style.padding = '22px'; pb.appendChild(pt); prog.appendChild(pb); document.body.appendChild(prog);
        var uq = upQ(), done = [];
        files.reduce(function (p, f, i) {
          return p.then(function () {
            pt.textContent = 'Uploading ' + (i + 1) + ' of ' + files.length + '\u2026';
            return prepImage(f, uq.side, uq.q).catch(function () { return null; }).then(function (r) {
              if (!r && f.size > MEDIA_MAX) throw new Error('One of the photos could not be read.');
              return uploadMedia(chat, r ? r.blob : f).then(function (u) { done.push({ id: u.id, w: r ? r.w : 0, h: r ? r.h : 0 }); });
            });
          });
        }, Promise.resolve()).then(function () { queueMsg(chat, '__album__' + JSON.stringify({ t: cap, i: done })); prog.remove(); toast('Posted', true); })
          .catch(function (e) { prog.remove(); toast((e && e.message) || 'Could not upload the photos. Try again.'); });
        urls.forEach(function (u) { setTimeout(function () { try { URL.revokeObjectURL(u); } catch (e) {} }, 60000); });
      });
    }

/* ===== New channel ===== */
    function openNewChannel() {
      var timer = 0;
      zOpenPage('', function (b) {
        var w = mk('div', 'zdev'); w.style.cssText += ';padding-top:30px'; b.appendChild(w);
        var art = mk('div'); art.innerHTML = '<div style="position:relative;width:260px;height:300px;margin:0 auto"><div style="position:absolute;left:40px;top:40px;width:150px;height:250px;border:6px solid #3d5a73;border-radius:22px;background:#bcd9f2"></div>' +
          '<div style="position:absolute;left:0;top:10px;width:120px;height:120px;border-radius:50%;background:#4a7aa6;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center"><b style="font-size:20px;font-weight:500">Channel</b><span id="chCount" style="font-size:13px">10k subscribers</span></div>' +
          '<div style="position:absolute;left:160px;top:100px;width:96px;height:80px;border-radius:44px 44px 44px 8px;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.15);display:flex;align-items:center;justify-content:center;color:#6b8cae;font-size:18px">\uD83D\uDC41 1K</div>' +
          '<div style="position:absolute;left:62px;top:150px;font-size:96px;line-height:1">\uD83D\uDC25</div></div>'; w.appendChild(art);
        w.appendChild(mk('h2', '', 'What is a Channel?'));
        w.appendChild(mk('p', '', 'Channels are a one-to-many tool for broadcasting your messages to unlimited audiences.'));
        var go = mk('button', 'gbtn rbtn', 'Create Channel'); go.style.cssText += ';margin-top:26px'; go.addEventListener('click', openChannelCreate); w.appendChild(go);
        var n = 10, el = art.querySelector('#chCount');
        timer = setInterval(function () { n += 1; if (n >= 100) { el.textContent = '100,000 subscribers'; clearInterval(timer); timer = 0; return; } el.textContent = n + 'k subscribers'; }, 110);
      }, function () { clearInterval(timer); });
    }
    function openChannelCreate() {
      zOpenPage('New channel', function (b) {
        var w = mk('div'); w.style.padding = '26px 20px'; b.appendChild(w);
        var wrap = mk('div'); wrap.style.cssText = 'position:relative;width:120px;height:120px;margin:4px auto 26px';
        var av = mk('div', 'zav'); av.style.cssText = 'width:120px;height:120px;margin:0;font-size:48px;cursor:pointer;background-color:#8b9bb0;background-size:cover;background-position:center'; av.textContent = '\uD83D\uDCE2'; wrap.appendChild(av);
        var cam = mk('button'); cam.type = 'button'; cam.setAttribute('aria-label', 'Add channel picture');
        cam.style.cssText = 'position:absolute;right:-2px;bottom:-2px;width:42px;height:42px;border-radius:50%;background:#21c063;border:3px solid var(--bg);padding:0;display:flex;align-items:center;justify-content:center;color:#fff';
        cam.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M9 3 7.17 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.17L15 3H9zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-2a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/></svg>';
        wrap.appendChild(cam); w.appendChild(wrap);
        var file = null, fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.hidden = true; w.appendChild(fi);
        var nm = zin('Channel name', 'text', 100); w.appendChild(nm);
        var ds = mk('textarea', 'zin'); ds.placeholder = 'Description (optional)'; ds.rows = 3; ds.maxLength = 255; ds.style.marginTop = '12px'; w.appendChild(ds);
        function letter() { if (file) return; var t = Array.from(nm.value.trim())[0]; av.style.backgroundImage = ''; av.textContent = t ? t.toUpperCase() : '\uD83D\uDCE2'; }
        nm.addEventListener('input', letter);
        function pick() { fi.click(); }
        av.addEventListener('click', pick); cam.addEventListener('click', pick);
        fi.addEventListener('change', function () { var f = fi.files && fi.files[0]; fi.value = ''; if (!f) return; squarePic(f, 512).then(function (bl) { file = bl; av.textContent = ''; av.style.backgroundImage = 'url("' + URL.createObjectURL(bl) + '")'; }); });
        var msg = mk('div', 'zerr'); w.appendChild(msg);
        var cr = mk('button', 'gbtn', 'Create channel'); cr.style.marginTop = '14px'; w.appendChild(cr);
        cr.addEventListener('click', function () {
          var name = nm.value.trim(); if (!name) { msg.textContent = 'Enter a channel name.'; return; } msg.textContent = '';
          needNet(function run() {
            cr.disabled = true;
            var up = file ? chatCall('avatar_sign', {}).then(function (sg) { var fd = new FormData(); fd.append('file', file); fd.append('api_key', sg.api_key); fd.append('timestamp', sg.timestamp); fd.append('signature', sg.signature); fd.append('public_id', sg.public_id);
              return fetch('https://api.cloudinary.com/v1_1/' + sg.cloud_name + '/image/upload', { method: 'POST', body: fd }).then(function (r) { return r.json(); }); }).then(function (j) { if (!j.secure_url) throw new Error('Upload failed. Try again.'); return j.secure_url; }) : Promise.resolve('');
            var req = up.then(function (url) { return chatCall('channel_create', { name: name, description: ds.value.trim(), photo_url: url }); });
            /* loads for at least 4 seconds, says "Channel created", then disappears after 2 seconds */
            showLoaderWhile('Creating channel\u2026', req, 4000).then(function (r) {
              return loaderDone('Channel created', 2000).then(function () { return r; });
            }).then(function (r) {
              var rc = (r && r.channel) || {}; closeOv(); closeOv();
              setTimeout(function () { try { openThread({ phone: 'c:' + rc.id, name: rc.name || name, group: true, channel: true, owner: myPhone, photo_url: rc.photo_url || '' }); } catch (e) {} }, 80);
            }).catch(function (e) { hideLoader(); if (isOffErr(e)) noNet(run); else msg.textContent = (e && e.message) || 'Could not create the channel.'; }).then(function () { cr.disabled = false; });
          });
        });
      });
    }

/* ===== channel code that was inside the main app's v3 block (patches over the chat list, the chat page and the info page) ===== */
(function () {
  'use strict';
  /* shared with the main app (set at the end of its v3 block) */
  var ico = ZV3.ico, me = ZV3.me, chatOf = ZV3.chatOf, P = ZV3.P, pinBarUpdate = ZV3.pinBarUpdate, docsList = ZV3.docsList, REASONS = ZV3.REASONS;


  /* ---------- Channels ---------- */
  function localChans() { var o = lsGet('zaply_channels', {}); return o && typeof o === 'object' ? o : {}; }
  window.isChan = function (c) { var ph = typeof c === 'string' ? c : (c && c.phone); var o = typeof c === 'object' ? c : (chatOf(ph) || {}); return !!(o.channel || o.is_channel || o.type === 'channel' || /^c:/.test(ph || '') || localChans()[ph]); };
  function ownsChan(ph) { var l = localChans()[ph], o = chatOf(ph) || {}; return !!((l && l.owner === me()) || o.owner === me() || o.admin === me() || o.is_owner || o.is_admin); }
  var _wp = withPending;
  withPending = function (list) {
    var out = _wp(list), l = localChans();
    Object.keys(l).forEach(function (k) { if (!out.some(function (x) { return x.phone === k; })) out.push({ phone: k, name: l[k].name, last: l[k].last || 'Channel created', mine: true, st: 0, group: true, channel: true, owner: l[k].owner, at: new Date(l[k].at).toISOString() }); });
    return out;
  };
  var _cc = chatCall;
  chatCall = function (a, d) {
    var p = _cc(a, d);
    if (a === 'channel_create') p = p.then(function (r) {
      var rc = (r && (r.channel || r)) || {}, id = String(rc.id || rc.phone || r.id || r.phone || ('c:' + Date.now()));
      if (!/^[gc]:/.test(id)) id = 'c:' + id;
      var l = localChans(); l[id] = { name: d.name, photo: d.photo_url || '', owner: me(), at: Date.now() }; lsSet('zaply_channels', l);
      try { filt = 'channels'; FILTERS.forEach(function (g) { $(g[0]).classList.toggle('active', g[1] === filt); }); } catch (e) {}
      setTimeout(function () { try { loadChats(); renderChats(); } catch (e) {} }, 50);
      return r;
    });
    return p;
  };
  var chanBar = document.createElement('div'); chanBar.id = 'chanBar'; chanBar.innerHTML = ico(P.mute) + '<span>Only the channel owner and admins can send messages</span>';
  $('comp').parentNode.insertBefore(chanBar, $('comp'));
  var _ot = openThread;
  openThread = function (u) {
    window.__cw = null;
    if (isChan(u)) { u.group = true; u.channel = true; }
    _ot.apply(this, arguments);
    var ch = isChan(u); $('threadView').classList.toggle('chanro', ch && !ownsChan(u.phone)); $('threadView').classList.toggle('chanview', !!ch); window.__chPh = ch ? u.phone : ''; try { window.chFeed.open(u.phone, ch); } catch (e) {}
    if (ch) {
      $('thVideo').style.display = 'none'; $('thAudio').style.display = 'none';
      if (!CHI[u.phone]) { var ci0 = chiLoad(u.phone); if (ci0) CHI[u.phone] = ci0; }
      var ci = CHI[u.phone];
      if (ci) {
        try { chPerm8(u.phone, ci); if (ci.name) $('thName').textContent = ci.name; setAv($('thAv'), { phone: u.phone, name: ci.name || u.name, group: true, channel: true, photo_url: ci.photo_url || u.photo_url }); } catch (x) {}
      }
      chanHeadStart(u.phone);
      if (ci) { try { document.dispatchEvent(new Event('chaninfo')); } catch (x) {} }
      chanFetchRetry(u.phone, CHK[u.phone], 0).then(function (c) {
        if (openWith !== u.phone) return;
        $('threadView').classList.toggle('chanro', !c.canPost); $('threadView').classList.toggle('chreactsoff', !!c.reactsOff);
        $('thName').textContent = c.name;
        try { setAv($('thAv'), { phone: u.phone, name: c.name, group: true, channel: true, photo_url: c.photo_url }); } catch (e) {}
        chanHeadStart(u.phone, true); try { document.dispatchEvent(new Event('chaninfo')); } catch (x) {}
      }).catch(function (e) { if (e && (e.gone || e.status === 404) && openWith === u.phone) toast('This channel no longer exists.'); });
    }
    try { applyTheme(); pinBarUpdate(); } catch (e) {}
  };


  /* ---------- Channels: header, reactions, info page, subscribe ---------- */
  var CHI = {}, CHK = {}, CHX = {}, chHeadT = 0, chPhase = '', chInfoAt = 0;
  var CH_EMO = ['\uD83D\uDC4D', '\u2764\uFE0F', '\uD83D\uDD25', '\uD83D\uDE02', '\uD83D\uDE2E', '\uD83D\uDE22', '\uD83D\uDE4F'];
  (function () {
    var st = document.createElement('style');
    st.textContent = '#chanBar{display:none!important}#threadView.chanro #comp,#threadView.chanro .comp,#threadView.chanro #plusMenu,#threadView.chanro #emojiBox{display:none!important}' +
      '.crx{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;align-items:center;clear:both}.crx button{border:1px solid var(--border);background:rgba(128,128,128,.15);color:inherit;border-radius:999px;padding:3px 10px;font-size:14px;line-height:1.3}' +
      '.crx button.on{border-color:#21c063;background:rgba(33,192,99,.22)}.crxp{display:none;gap:4px}.crx.open .crxp{display:flex}.crx.open .crxa{display:none}' +
      '.chcards{display:flex;gap:10px;margin:18px 0 6px}.chcard{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 6px;border-radius:14px;border:1px solid var(--border);background:var(--card);color:var(--text);font-size:14px}' +
      '.chcard svg{width:24px;height:24px;fill:currentColor}.chcard.on{color:#21c063;border-color:#21c063}' +
      '.chsec{background:var(--card);border:1px solid var(--border);border-radius:14px;margin-top:14px;overflow:hidden}.chsec .zrow,.chsec .zir{border-radius:0}' +
      '.chfoot{position:fixed;left:12px;right:12px;bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:100000;background:#1f2c34;color:#fff;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:10px;font-size:15px;box-shadow:0 6px 24px rgba(0,0,0,.35);animation:chfoot .25s ease-out}' +
      '.chfoot i{flex:none;width:22px;height:22px;border-radius:50%;background:#21c063;display:flex;align-items:center;justify-content:center}@keyframes chfoot{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}';
    document.head.appendChild(st);
  })();
  function shortNum(n) {
    n = Number(n) || 0; var u = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
    for (var i = 0; i < u.length; i++) if (n >= u[i][0]) { var v = n / u[i][0], t = v >= 100 ? Math.floor(v) : Math.floor(v * 10) / 10; return String(t).replace(/\.0$/, '') + u[i][1]; }
    return String(n);
  }
  function fullNum(n) { return (Number(n) || 0).toLocaleString('en-US'); }
  function chStatsPage(ph) {
    var CARD = 'background:var(--card);border:1px solid var(--border);border-radius:16px;margin:0 16px 14px;padding:14px 16px';
    var HEAD = 'font-size:13px;font-weight:700;color:var(--muted);margin-bottom:10px;text-transform:uppercase;letter-spacing:.4px';
    zOpenPage('Analytics', function (b) {
      var load = mk('div', '', 'Loading\u2026'); load.style.cssText = 'padding:24px;text-align:center;color:var(--muted)'; b.appendChild(load);
      chatCall('channel_stats', { channel: ph }).then(function (r) {
        var x = r.stats || {}; b.textContent = '';
        var g = mk('div'); g.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 16px';
        [['Subscribers', x.subs], ['New this week', '+' + x.new7], ['New this month', '+' + x.new30], ['Posts', x.posts + ' (' + x.posts7 + ' this week)'], ['Post views', x.views], ['People who viewed', x.viewers], ['Avg views per post', x.avgViews], ['Reach per post', x.reach + '%'], ['Reactions', x.reactions]].concat((CHI[ph] && CHI[ph].linked && x.comments !== undefined) ? [['Comments', x.comments]] : []).forEach(function (k) {
          var c = mk('div'); c.style.cssText = 'background:var(--card);border:1px solid var(--border);border-radius:14px;padding:12px 14px';
          var v = mk('div', '', String(k[1])); v.style.cssText = 'font-size:20px;font-weight:700'; var l = mk('div', '', k[0]); l.style.cssText = 'font-size:12.5px;color:var(--muted);margin-top:2px'; c.appendChild(v); c.appendChild(l); g.appendChild(c);
          if (k[0] === 'Subscribers' && can8(CHI[ph] || {}, 'subs')) { l.textContent = 'Subscribers \u203A  see all'; c.style.cursor = 'pointer'; c.addEventListener('click', function () { chMembersPage(ph, CHI[ph] || {}); }); }
        });
        b.appendChild(g);
        function hl(title, p2) {
          var cd = mk('div'); cd.style.cssText = CARD; cd.appendChild(Object.assign(mk('div', '', title), { style: HEAD }));
          if (!p2 || !(p2.views || p2.reactions)) cd.appendChild(Object.assign(mk('div', '', 'Nothing yet.'), { style: 'color:var(--muted)' }));
          else {
            var tt = mk('div', '', p2.text || '(empty post)'); tt.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
            var mt = mk('div', '', p2.views + ' views \u2022 ' + p2.reactions + ' reactions \u2022 ' + new Date(p2.at).toLocaleDateString()); mt.style.cssText = 'font-size:12.5px;color:var(--muted);margin-top:2px'; cd.appendChild(tt); cd.appendChild(mt);
          }
          b.appendChild(cd);
        }
        hl('Most viewed post', x.mostViewed); hl('Most reacted post', x.mostReacted);
        var gc = mk('div'); gc.style.cssText = CARD; gc.appendChild(Object.assign(mk('div', '', 'New subscribers, last 14 days'), { style: HEAD }));
        var mx = Math.max.apply(null, (x.growth || []).map(function (d) { return d.n; }).concat([1])), bars = mk('div'); bars.style.cssText = 'display:flex;align-items:flex-end;gap:4px;height:90px';
        (x.growth || []).forEach(function (d) { var bar = mk('div'); bar.title = d.d + ': ' + d.n; bar.style.cssText = 'flex:1;border-radius:4px 4px 0 0;background:var(--acc,#21c063);min-height:3px;opacity:' + (d.n ? 1 : .25) + ';height:' + Math.max(3, Math.round(d.n / mx * 90)) + 'px'; bars.appendChild(bar); });
        gc.appendChild(bars); var ax = mk('div'); ax.style.cssText = 'display:flex;justify-content:space-between;font-size:11.5px;color:var(--muted);margin-top:6px'; var gl = x.growth || []; ax.appendChild(mk('span', '', gl.length ? gl[0].d.slice(5) : '')); ax.appendChild(mk('span', '', 'today')); gc.appendChild(ax); b.appendChild(gc);
        var rc = mk('div'); rc.style.cssText = CARD; rc.appendChild(Object.assign(mk('div', '', 'Reactions'), { style: HEAD }));
        if (!(x.reactionsBy || []).length) rc.appendChild(Object.assign(mk('div', '', 'No reactions yet.'), { style: 'color:var(--muted)' }));
        (x.reactionsBy || []).forEach(function (e) { var row = mk('div'); row.style.cssText = 'display:flex;justify-content:space-between;padding:5px 0;font-size:16px'; row.appendChild(mk('span', '', e.e)); row.appendChild(Object.assign(mk('b', '', String(e.n)), { style: 'font-weight:600' })); rc.appendChild(row); });
        b.appendChild(rc);
        var tc = mk('div'); tc.style.cssText = CARD; tc.appendChild(Object.assign(mk('div', '', 'Top posts'), { style: HEAD }));
        if (!(x.top || []).length) tc.appendChild(Object.assign(mk('div', '', 'No posts yet.'), { style: 'color:var(--muted)' }));
        (x.top || []).forEach(function (p2) {
          var row = mk('div'); row.style.cssText = 'padding:8px 0;border-top:1px solid var(--border)';
          var t = /^__\w+__/.test(p2.text) ? 'Media or poll post' : (p2.text || '(empty post)'); var tt = mk('div', '', t); tt.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
          var mt = mk('div', '', p2.views + ' views \u2022 ' + p2.reactions + ' reactions \u2022 ' + new Date(p2.at).toLocaleDateString()); mt.style.cssText = 'font-size:12.5px;color:var(--muted);margin-top:2px'; row.appendChild(tt); row.appendChild(mt); tc.appendChild(row);
        });
        b.appendChild(tc);
        var note = mk('div', '', 'Counts come from your channel\u2019s real subscribers, views and reactions. Views count each person once per post, and the owner\u2019s own views are not counted.'); note.style.cssText = 'margin:0 20px 24px;font-size:12.5px;color:var(--muted)'; b.appendChild(note);
      }).catch(function (e) { load.textContent = (e && e.message) || 'Could not load analytics.'; });
    });
  }
  function chMembersPage(ph, c) {
    zOpenPage('Subscribers', function (b) {
      var head = mk('div'); head.style.cssText = 'padding:14px 20px 6px;color:var(--muted);font-size:13.5px'; b.appendChild(head);
      if (can8(c, 'subs')) { var bnr = mk('button', 'zir'); bnr.type = 'button'; var bnt = mk('div', 'zt'); bnt.appendChild(mk('div', '', 'Banned people')); bnt.appendChild(mk('div', 'zl', 'See who is banned and unban them')); bnr.appendChild(bnt); bnr.addEventListener('click', function () { chBans(ph, c); }); b.appendChild(bnr); }
      var list = mk('div'); b.appendChild(list); var more = mk('button', '', 'Show more'); more.type = 'button'; more.style.cssText = 'display:none;margin:10px auto 24px;border:none;background:none;color:var(--acc,#21c063);font-weight:700;padding:10px'; b.appendChild(more);
      var off = 0;
      function addRow(m) {
        var row = mk('div'); row.style.cssText = 'display:flex;align-items:center;gap:12px;padding:9px 20px';
        var av = mk('div'); av.style.cssText = 'width:42px;height:42px;border-radius:50%;flex:none;background:#3a4750 center/cover;display:flex;align-items:center;justify-content:center;font-weight:700;color:#fff'; if (m.photo_url && /^https:/.test(m.photo_url)) av.style.backgroundImage = 'url("' + m.photo_url.replace(/"/g, '') + '")'; else av.textContent = (m.name || '?').charAt(0).toUpperCase();
        var t = mk('div'); t.style.cssText = 'flex:1;min-width:0'; var nm = mk('div', '', m.name + (m.you ? ' (you)' : '')); nm.style.cssText = 'font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
        var sub = mk('div', '', (m.role ? (m.role === 'owner' ? 'Owner' : 'Admin') + ' \u2022 ' : '') + 'Joined ' + new Date(m.joined).toLocaleDateString()); sub.style.cssText = 'font-size:12.5px;color:var(--muted)'; t.appendChild(nm); t.appendChild(sub); row.appendChild(av); row.appendChild(t);
        var canRm = can8(c, 'subs') && m.role !== 'owner' && !m.you && (m.role !== 'admin' || c.isOwner);
        if (canRm) {
          var rm = mk('button', '', 'Manage'); rm.type = 'button'; rm.style.cssText = 'border:none;background:none;color:#ff5a5f;font-weight:600;padding:6px 4px';
          function act(action, msg) { rm.disabled = true; chatCall(action, { channel: ph, ref: m.ref }).then(function (r) { row.remove(); c.subscribers = r.subscribers; CHI[ph] = c; toast(msg, true); }).catch(function (e) { rm.disabled = false; toast((e && e.message) || 'Could not do this.'); }); }
          rm.addEventListener('click', function () {
            zsheet(m.name, [['Remove (they can rejoin)', function () { act('channel_member_remove', 'Subscriber removed'); }], ['Ban (they cannot rejoin)', function () { act('channel_member_ban', 'Subscriber banned'); }]]);
          });
          row.appendChild(rm);
        }
        list.appendChild(row);
      }
      function load() {
        chatCall('channel_members', { channel: ph, offset: off }).then(function (r) {
          head.textContent = r.total + ' subscriber' + (r.total === 1 ? '' : 's') + '. Phone numbers stay private.';
          (r.members || []).forEach(addRow); off += (r.members || []).length; more.style.display = r.more ? 'block' : 'none';
        }).catch(function (e) { head.textContent = (e && e.message) || 'Could not load subscribers.'; });
      }
      more.addEventListener('click', load); load();
    });
  }
  /* ---------- Patch 8: channel administration. Roles: the owner (everything) and admins (only what the owner gave them).
     The server checks every action again, so these screens only decide what to show. ---------- */
  var PERM8 = [
    ['post', 'Publish posts', 'Send posts and polls'],
    ['edit', 'Edit posts', 'Change the text of posts'],
    ['delete', 'Delete posts', 'Remove posts for everyone'],
    ['moderate', 'Manage other admins\u2019 posts', 'Edit and delete posts written by other admins'],
    ['pin', 'Pin posts', 'Pin and unpin a post'],
    ['announce', 'Announcements', 'Create, edit and remove the announcement'],
    ['schedule', 'Schedule posts', 'Queue posts to go out later'],
    ['subs', 'Manage subscribers', 'Remove and ban subscribers'],
    ['reacts', 'Control reactions', 'Turn reactions on or off and choose the emoji'],
    ['invites', 'Invitation links', 'Create and revoke invite links'],
    ['fwd', 'Forwarding', 'Allow or restrict forwarding'],
    ['settings', 'Channel settings', 'Change the name and description'],
    ['admins', 'Manage admins', 'Add admins and set their permissions. Only the owner can give this.']
  ];
  var DEF8 = ['post', 'edit', 'delete', 'pin', 'announce', 'subs', 'schedule'];
  function can8(c, k) { return !!(c && c.can && c.can[k]); }
  function row8(box, title, sub, fn, red) {
    var r = mk('button', 'zir'), t = mk('div', 'zt'); r.type = 'button'; var tt = mk('div', '', title); if (red) tt.style.color = '#ff5a5f'; t.appendChild(tt); if (sub) t.appendChild(mk('div', 'zl', sub)); r.appendChild(t);
    if (fn) r.addEventListener('click', fn); else r.style.cursor = 'default'; box.appendChild(r); return r;
  }
  function sw8(box, title, sub, on) {
    var r = mk('div', 'zir p8sw'), t = mk('div', 'zt'), s = mk('button', 'zsw' + (on ? ' on' : '')); s.type = 'button';
    t.appendChild(mk('div', '', title)); if (sub) t.appendChild(mk('div', 'zl', sub)); r.appendChild(t); r.appendChild(s);
    s.addEventListener('click', function () { s.classList.toggle('on'); });
    box.appendChild(r);
    return { row: r, sw: s, get: function () { return s.classList.contains('on'); }, lock: function () { r.classList.add('dis'); } };
  }
  function btn8(label, red) {
    var b = mk('button', '', label); b.type = 'button';
    b.style.cssText = 'width:100%;margin-top:14px;border:none;border-radius:999px;padding:13px;font-weight:700;' + (red ? 'background:none;color:#ff5a5f' : 'background:var(--acc,#21c063);color:#06140c');
    return b;
  }
  function inp8(ph, type) { var i = mk('input'); i.type = type || 'text'; i.placeholder = ph || ''; i.style.cssText = 'width:100%;box-sizing:border-box;border:1px solid var(--border);border-radius:12px;background:transparent;color:inherit;font:inherit;padding:11px 12px;margin-top:8px'; return i; }
  function sel8(opts) { var s = mk('select'); s.style.cssText = 'width:100%;box-sizing:border-box;border:1px solid var(--border);border-radius:12px;background:transparent;color:inherit;font:inherit;padding:11px 12px;margin-top:8px'; opts.forEach(function (o) { var e = mk('option', '', o[0]); e.value = o[1]; e.style.color = '#000'; s.appendChild(e); }); return s; }
  function pad8(b) { var w = mk('div'); w.style.cssText = 'padding:8px 16px 48px'; b.appendChild(w); return w; }
  function err8(e, d) { toast((e && e.message) || d); }
  /* one switch per permission; ones this person cannot hand out are shown off and locked */
  function permBox8(box, have, grantable) {
    var sws = {};
    PERM8.forEach(function (p) {
      var ok = grantable.indexOf(p[0]) > -1;
      var s = sw8(box, p[1], ok || p[0] === 'admins' ? p[2] : p[2] + ' (you do not have this yourself)', ok && have.indexOf(p[0]) > -1);
      if (!ok) s.lock(); sws[p[0]] = s;
    });
    return function () { return PERM8.filter(function (p) { return sws[p[0]].get(); }).map(function (p) { return p[0]; }); };
  }
  function chMyPerms(c) {
    zOpenPage('My permissions', function (b) {
      var w = pad8(b); w.appendChild(mk('div', 'p8note', c.isOwner ? 'As the owner you have every permission.' : 'These are the things the owner allows you to do in this channel.'));
      var sec = mk('div', 'chsec'); w.appendChild(sec);
      PERM8.forEach(function (p) { var on = can8(c, p[0]); row8(sec, (on ? '\u2713  ' : '\u2717  ') + p[1], p[2]).style.opacity = on ? '1' : '.5'; });
    });
  }

  /* ---- administrators ---- */
  function chAdmins(ph, c, onDone) {
    zOpenPage('Administrators', function (b) {
      var w = pad8(b), list = mk('div', 'chsec'), addBox = mk('div'), grantable = [];
      w.appendChild(mk('div', 'p8note', 'Each admin can only do what you allow. Owners can give any permission. An admin who can manage admins can only give permissions they have themselves, and only change admins they added.'));
      w.appendChild(list); w.appendChild(addBox);
      function paintList(r) {
        grantable = r.grantable || []; list.textContent = '';
        var a = r.admins || [];
        if (!a.length) row8(list, 'No admins yet', '', null);
        a.forEach(function (x) {
          var n = (x.perms || []).length;
          row8(list, x.name || x.phone || 'Admin', (x.phone && x.name ? x.phone + ' \u2022 ' : '') + (n ? n + ' of ' + PERM8.length + ' permissions' : 'No permissions'), x.canEdit ? function () { editAdmin(x); } : null);
        });
      }
      function editAdmin(x) {
        zOpenPage(x.name || x.phone || 'Admin', function (eb) {
          var ew = pad8(eb); ew.appendChild(mk('div', 'p8h', 'Permissions'));
          var get = permBox8(ew, x.perms || [], grantable), save = btn8('Save permissions'), rm = btn8('Remove admin', true), armed = 0;
          save.addEventListener('click', function () { save.disabled = true; chatCall('channel_admin_set', { channel: ph, ref: x.ref, perms: get() }).then(function (r) { paintList(r); toast('Permissions saved', true); closeOv(); }).catch(function (e) { save.disabled = false; err8(e, 'Could not save.'); }); });
          rm.addEventListener('click', function () {
            if (!armed) { armed = 1; rm.textContent = 'Tap again to remove'; setTimeout(function () { armed = 0; rm.textContent = 'Remove admin'; }, 3000); return; }
            rm.disabled = true; chatCall('channel_admin_remove', { channel: ph, ref: x.ref }).then(function (r) { paintList(r); toast('Admin removed', true); closeOv(); }).catch(function (e) { rm.disabled = false; err8(e, 'Could not remove this admin.'); });
          });
          ew.appendChild(save); ew.appendChild(rm);
        });
      }
      function buildAdd() {
        addBox.textContent = '';
        if (!grantable.length) { addBox.appendChild(mk('div', 'p8note', 'You can view the admins here. You have no permissions to hand out.')); return; }
        addBox.appendChild(mk('div', 'p8h', 'Add an admin'));
        var inp = inp8('Phone number with country code, e.g. +254712345678', 'tel'); addBox.appendChild(inp);
        addBox.appendChild(mk('div', 'p8h', 'What they can do'));
        var get = permBox8(addBox, DEF8.filter(function (k) { return grantable.indexOf(k) > -1; }), grantable), add = btn8('Add admin'); addBox.appendChild(add);
        add.addEventListener('click', function () {
          var v = String(inp.value || '').replace(/[\s\-()]/g, ''); if (!v) return; if (v.charAt(0) !== '+') v = '+' + v;
          add.disabled = true;
          chatCall('channel_admin_add', { channel: ph, phone: v, perms: get() }).then(function (r) { add.disabled = false; inp.value = ''; paintList(r); toast('Admin added', true); }).catch(function (e) { add.disabled = false; err8(e, 'Could not add this admin.'); });
        });
      }
      chatCall('channel_admins', { channel: ph }).then(function (r) { paintList(r); buildAdd(); }).catch(function (e) { err8(e, 'Could not load admins.'); closeOv(); });
    }, onDone);
  }

  /* ---- invitation links ---- */
  function chInvites(ph, c, onDone) {
    zOpenPage('Invitation links', function (b) {
      var w = pad8(b), box = mk('div'); w.appendChild(box);
      var cid = Number(String(ph).slice(2));
      function link(tok) { return c.slug ? location.origin + '/channel/' + c.slug + (tok ? '?k=' + tok : '') : location.origin + '/?channel=' + cid + (tok ? '&k=' + tok : ''); }
      function share(u) { var t = (c.name || 'Channel') + ' on Zanply'; if (navigator.share) navigator.share({ title: t, text: t, url: u }).catch(function () {}); else copyText(u, 'Invitation link copied'); }
      function ago(ms) { var d = ms - Date.now(); if (d <= 0) return 'expired'; var h = Math.round(d / 3600000); return h < 48 ? 'ends in ' + Math.max(1, h) + ' h' : 'ends in ' + Math.round(h / 24) + ' days'; }
      function paint(r) {
        box.textContent = '';
        if (!r.isPrivate) { box.appendChild(mk('div', 'p8note', 'This channel is public, so anyone with its link can join. Make it private to use links with an expiry date, a limit on joins, or the ability to revoke them.')); return; }
        if (r.primary) {
          c.key = r.primary; CHK[ph] = r.primary; CHI[ph] = c;
          box.appendChild(mk('div', 'p8h', 'Main link')); var s1 = mk('div', 'chsec'); box.appendChild(s1);
          row8(s1, 'Main invitation link', link(r.primary), function () {
            var its = [['Copy link', function () { copyText(link(r.primary), 'Invitation link copied'); }], ['Share link', function () { share(link(r.primary)); }]];
            if (r.canReset) its.push(['Reset main link', function () { zsheet('Reset the main link? Every copy of the old link stops working.', [['Reset link', function () { chatCall('channel_invite_reset', { channel: ph }).then(function (x) { paint(x); toast('Main link reset', true); }).catch(function (e) { err8(e, 'Could not reset the link.'); }); }]]); }]);
            zsheet('Main link', its);
          });
        }
        var nb = btn8('Create a new link'); nb.style.marginTop = '12px'; nb.addEventListener('click', newLink); box.appendChild(nb);
        box.appendChild(mk('div', 'p8h', 'Your links')); var s2 = mk('div', 'chsec'); box.appendChild(s2);
        if (!(r.invites || []).length) row8(s2, 'No extra links yet', 'Create one to set an expiry date or a limit.', null);
        (r.invites || []).forEach(function (x) {
          var st = x.state === 'active' ? 'Active' : x.state === 'revoked' ? 'Revoked' : x.state === 'expired' ? 'Expired' : 'Limit reached';
          var sub = st + ' \u2022 ' + x.uses + (x.maxUses ? ' / ' + x.maxUses : '') + ' joined' + (x.expires && x.state === 'active' ? ' \u2022 ' + ago(x.expires) : '') + (x.mine ? '' : ' \u2022 made by another admin');
          row8(s2, x.label || 'Invite link', sub, x.state === 'active' ? function () {
            zsheet(x.label || 'Invite link', [['Copy link', function () { copyText(link(x.token), 'Invitation link copied'); }], ['Share link', function () { share(link(x.token)); }],
              ['Revoke link', function () { chatCall('channel_invite_revoke', { channel: ph, id: x.id }).then(function (y) { paint(y); toast('Link revoked', true); }).catch(function (e) { err8(e, 'Could not revoke the link.'); }); }]]);
          } : null).style.opacity = x.state === 'active' ? '1' : '.55';
        });
      }
      function newLink() {
        zOpenPage('New link', function (nb) {
          var nw = pad8(nb), lb = inp8('Name, e.g. Instagram bio (optional)'); lb.maxLength = 40; nw.appendChild(lb);
          nw.appendChild(mk('div', 'p8h', 'Expires')); var ex = sel8([['Never', '0'], ['In 1 hour', '1'], ['In 1 day', '24'], ['In 7 days', '168'], ['In 30 days', '720']]); nw.appendChild(ex);
          nw.appendChild(mk('div', 'p8h', 'Limit joins')); var lm = sel8([['No limit', '0'], ['1 person', '1'], ['10 people', '10'], ['100 people', '100'], ['1000 people', '1000']]); nw.appendChild(lm);
          var go = btn8('Create link'); nw.appendChild(go);
          go.addEventListener('click', function () {
            go.disabled = true;
            chatCall('channel_invite_create', { channel: ph, label: lb.value, hours: Number(ex.value), max_uses: Number(lm.value) }).then(function (r) {
              closeOv(); paint(r); if (r.made) copyText(link(r.made), 'Link created and copied'); else toast('Link created', true);
            }).catch(function (e) { go.disabled = false; err8(e, 'Could not create the link.'); });
          });
        });
      }
      chatCall('channel_invites', { channel: ph }).then(paint).catch(function (e) { err8(e, 'Could not load links.'); closeOv(); });
    }, onDone);
  }

  /* ---- reactions ---- */
  function chReactions(ph, c, onDone) {
    zOpenPage('Reactions', function (b) {
      var w = pad8(b), set = (c.reactSet || []).slice();
      var on = sw8(w, 'Allow reactions', 'When off, nobody can react and the reaction bar is hidden', !c.reactsOff);
      var lim = sw8(w, 'Limit to selected emoji', 'Subscribers can only use the emoji you pick', set.length > 0);
      var grid = mk('div'); grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;padding:14px 4px'; w.appendChild(grid);
      var opts = CH_EMO.slice(); set.forEach(function (e) { if (opts.indexOf(e) < 0) opts.push(e); });
      var picked = {}; set.forEach(function (e) { picked[e] = 1; });
      opts.forEach(function (e) {
        var x = mk('button', '', e); x.type = 'button'; x.style.cssText = 'font-size:24px;border-radius:14px;padding:8px 12px;border:2px solid var(--border);background:transparent';
        function paint() { x.style.borderColor = picked[e] ? 'var(--acc,#21c063)' : 'var(--border)'; x.style.background = picked[e] ? 'rgba(33,192,99,.18)' : 'transparent'; }
        x.addEventListener('click', function () { if (picked[e]) delete picked[e]; else picked[e] = 1; paint(); }); paint(); grid.appendChild(x);
      });
      function vis() { grid.style.display = lim.get() ? 'flex' : 'none'; }
      lim.sw.addEventListener('click', vis); vis();
      var save = btn8('Save'); w.appendChild(save);
      save.addEventListener('click', function () {
        var chosen = opts.filter(function (e) { return picked[e]; });
        if (lim.get() && !chosen.length) { toast('Pick at least one emoji, or turn the limit off.'); return; }
        save.disabled = true;
        chatCall('channel_update', { channel: ph, reacts_off: !on.get(), react_set: lim.get() ? chosen : null }).then(function () {
          c.reactsOff = !on.get(); c.reactSet = lim.get() ? chosen : null; CHI[ph] = c; chPerm8(ph, c); toast('Reactions updated', true); closeOv();
        }).catch(function (e) { save.disabled = false; err8(e, 'Could not save.'); });
      });
    }, onDone);
  }

  /* ---- name and description ---- */
  function chSettings(ph, c, onDone) {
    zOpenPage('Channel settings', function (b) {
      var w = pad8(b); w.appendChild(mk('div', 'p8h', 'Name'));
      var nm = inp8('Channel name'); nm.value = c.name || ''; nm.maxLength = 100; nm.style.marginTop = '0'; w.appendChild(nm);
      w.appendChild(mk('div', 'p8h', 'Description'));
      var ds = mk('textarea'); ds.rows = 4; ds.maxLength = 255; ds.value = c.description || ''; ds.style.cssText = 'width:100%;box-sizing:border-box;border:1px solid var(--border);border-radius:12px;background:transparent;color:inherit;font:inherit;padding:11px 12px'; w.appendChild(ds);
      var save = btn8('Save'); w.appendChild(save);
      save.addEventListener('click', function () {
        var n = nm.value.trim(); if (!n) { toast('The channel needs a name.'); return; }
        save.disabled = true;
        chatCall('channel_update', { channel: ph, name: n, description: ds.value }).then(function () {
          c.name = n; c.description = ds.value.trim(); CHI[ph] = c; try { if (openWith === ph) $('thName').textContent = n; } catch (e) {} try { loadChats(); } catch (e) {} toast('Channel updated', true); closeOv();
        }).catch(function (e) { save.disabled = false; err8(e, 'Could not save.'); });
      });
    }, onDone);
  }

  /* ---- scheduled posts ---- */
  function chSched(ph, c, onDone) {
    zOpenPage('Scheduled posts', function (b) {
      var w = pad8(b), box = mk('div', 'chsec'); w.appendChild(mk('div', 'p8note', 'To schedule a post, write it in the message box and tap Schedule above it. Permissions are checked again when the post goes out.')); w.appendChild(box);
      function paint(r) {
        box.textContent = '';
        if (!(r.items || []).length) { row8(box, 'Nothing scheduled', '', null); return; }
        r.items.forEach(function (x) {
          var sub = (x.failed ? 'Not published: ' + (x.err || 'error') : new Date(x.at).toLocaleString()) + (x.silent ? ' \u2022 silent' : '') + (x.mine ? '' : ' \u2022 by another admin');
          row8(box, x.text || '(empty)', sub, function () {
            zsheet(x.failed ? 'Remove this failed post?' : 'Cancel this scheduled post?', [[x.failed ? 'Remove' : 'Cancel post', function () { chatCall('channel_sched_cancel', { channel: ph, id: x.id }).then(function () { return chatCall('channel_sched_list', { channel: ph }); }).then(paint).catch(function (e) { err8(e, 'Could not cancel.'); }); }]]);
          });
        });
      }
      chatCall('channel_sched_list', { channel: ph }).then(paint).catch(function (e) { err8(e, 'Could not load scheduled posts.'); closeOv(); });
    }, onDone);
  }

  /* ---- banned people ---- */
  function chBans(ph, c) {
    zOpenPage('Banned people', function (b) {
      var w = pad8(b), box = mk('div', 'chsec'); w.appendChild(mk('div', 'p8note', 'Banned people cannot join the channel again, even with an invitation link, until you unban them.')); w.appendChild(box);
      function paint(r) {
        box.textContent = '';
        if (!(r.bans || []).length) { row8(box, 'Nobody is banned', '', null); return; }
        r.bans.forEach(function (x) {
          row8(box, x.name, 'Banned ' + new Date(x.at).toLocaleDateString(), function () {
            zsheet(x.name, [['Unban', function () { chatCall('channel_member_unban', { channel: ph, ref: x.ref }).then(function () { return chatCall('channel_bans', { channel: ph }); }).then(paint).catch(function (e) { err8(e, 'Could not unban.'); }); }]]);
          });
        });
      }
      chatCall('channel_bans', { channel: ph }).then(paint).catch(function (e) { err8(e, 'Could not load the list.'); closeOv(); });
    });
  }

  /* ---- the hub: shows only what this person is allowed to do ---- */
  function chAdminHub(ph, c) {
    zOpenPage('Administration', function (b) {
      var w = pad8(b);
      function paint() {
        c = CHI[ph] || c; w.textContent = '';
        w.appendChild(mk('div', 'p8note', c.isOwner ? 'You are the owner. You have every permission.' : 'You are an admin. The owner decides what you can do; anything you cannot do is hidden and refused by the server.'));
        var sec = mk('div', 'chsec'); w.appendChild(sec); var n = 0;
        function add(t, s, f) { row8(sec, t, s, f); n++; }
        if (c.isOwner) add('Administrators', 'Add admins and choose what each one can do', function () { chAdmins(ph, c, paint); });
        if (!c.isOwner) add('My permissions', PERM8.filter(function (p) { return can8(c, p[0]); }).length + ' of ' + PERM8.length, function () { chMyPerms(c); });
        if (can8(c, 'invites')) add('Invitation links', c.is_private ? 'Create, limit and revoke links' : 'Public channel', function () { chInvites(ph, c, paint); });
        if (can8(c, 'subs')) { add('Subscribers', fullNum(c.subscribers) + ' subscribers', function () { chMembersPage(ph, c); }); add('Banned people', 'See who is banned and unban them', function () { chBans(ph, c); }); }
        if (can8(c, 'reacts')) add('Reactions', c.reactsOff ? 'Off' : (c.reactSet ? 'Only selected emoji' : 'On, all emoji'), function () { chReactions(ph, c, paint); });
        if (false) add('Scheduled posts', 'See and cancel posts waiting to go out', function () { chSched(ph, c, paint); });
        if (can8(c, 'settings')) add('Name and description', c.name || '', function () { chSettings(ph, c, paint); });
        if (can8(c, 'fwd')) {
          var fr = sw8(sec, 'Restrict forwarding', c.noFwd ? 'Subscribers cannot share or forward posts' : 'Subscribers can share and forward posts', !!c.noFwd); n++;
          fr.sw.addEventListener('click', function () {
            var nv = fr.get(); fr.sw.disabled = true;
            chatCall('channel_update', { channel: ph, no_fwd: nv }).then(function () { c.noFwd = nv; CHI[ph] = c; fr.sw.disabled = false; fr.row.querySelector('.zl').textContent = nv ? 'Subscribers cannot share or forward posts' : 'Subscribers can share and forward posts'; toast(nv ? 'Forwarding restricted' : 'Forwarding allowed', true); })
              .catch(function (e) { fr.sw.disabled = false; fr.sw.classList.toggle('on', !nv); err8(e, 'Could not change this.'); });
          });
        }
        if (!n) w.appendChild(mk('div', 'p8note', 'You have no administration permissions yet.'));
      }
      paint();
    });
  }
  function chPerm8(ph, c) { try { if (openWith === ph) { var t = $('threadView'); t.classList.toggle('chanro', !c.canPost); t.classList.toggle('chreactsoff', !!c.reactsOff); } } catch (e) {} }
  /* channel info is kept on the device (like groups), so the header, subscribers, announcement and pinned post show at once when a channel opens */
  function chiSave(ph, c) { try { if (!c) return; var o = Object.assign({}, c); delete o.key; localStorage.setItem('zaply_ci_' + ph, JSON.stringify(o)); } catch (e) {} }
  function chiLoad(ph) { try { var o = JSON.parse(localStorage.getItem('zaply_ci_' + ph) || 'null'); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  function chiDrop(ph) { try { localStorage.removeItem('zaply_ci_' + ph); localStorage.removeItem('zaply_cs_' + ph); } catch (e) {} }
  /* the same drop-down the group menu uses: slides in from the top, under the header */
  function zDrop(items) {
    var old = document.getElementById('zdd'); if (old) old.remove();
    var d = mk('div', ''); d.id = 'zdd';
    items.forEach(function (it) {
      var b = mk('button', it[2] || '', it[0]);
      b.addEventListener('click', function (ev) { ev.stopPropagation(); d.remove(); try { it[1](); } catch (e) {} });
      d.appendChild(b);
    });
    document.body.appendChild(d);
    try { var hd = document.querySelector('#threadView .th-head'); if (hd) d.style.top = Math.max(0, hd.getBoundingClientRect().bottom - 8) + 'px'; } catch (e) {}
    return d;
  }
  window.zDrop = zDrop;
  window.__chiSaveCur = function (ph) { try { chiSave(ph, CHI[ph]); } catch (e) {} };
  function chanFetch(ph, k) { return chatCall('channel_info', { channel: ph, k: k || '' }).then(function (r) { var c = r.channel; CHI[ph] = c; try { window.chDiscInfo && window.chDiscInfo(ph, c); } catch (e) {} if (c.key) CHK[ph] = c.key; chiSave(ph, c); chPerm8(ph, c); return c; }); }
  /* the first request after the app wakes up can fail or be slow: try again by itself while the channel is still open */
  function chanFetchRetry(ph, k, tries) {
    tries = tries || 0;
    return chanFetch(ph, k).catch(function (e) {
      if (e && e.status === 404) chiDrop(ph);
      if (!e || e.status === 401 || e.status === 403 || e.status === 404 || tries >= 3 || openWith !== ph) throw e;
      return new Promise(function (ok) { setTimeout(ok, 1000 * (tries + 1)); }).then(function () { if (openWith !== ph) throw e; return chanFetchRetry(ph, k, tries + 1); });
    });
  }
  /* a private channel's link only works for people who may hand it out; everyone else cannot copy or share it */
  function linkOk8(c, ph) { return !c.is_private || !!c.key || (!c.subscribed && !c.mine && !!CHK[ph]); }
  function chanLink(c) { var kk = c.is_private && (c.key || CHK['c:' + c.id]) ? (c.key || CHK['c:' + c.id]) : ''; return c.slug ? location.origin + '/channel/' + c.slug + (kk ? '?k=' + kk : '') : location.origin + '/?channel=' + c.id + (kk ? '&k=' + kk : ''); }
  /* header of a channel chat: "Public channel" / "Private channel" for 2 seconds, then the number of subscribers (short: 1k, 1M, 1B, 1T) */
  function chanHeadStart(ph, refresh) {
    var el = $('thPhone'); if (!el || openWith !== ph) return; el.classList.remove('pon');
    var c = CHI[ph];
    function count() { var cc = CHI[ph] || {}, n = Number(cc.subscribers) || 0; return shortNum(n) + (n === 1 ? ' subscriber' : ' subscribers'); }
    if (refresh && chPhase === 'count') { el.textContent = count(); return; }
    if (refresh && chPhase === 'type') { el.textContent = c.is_private ? 'Private channel' : 'Public channel'; return; }
    clearTimeout(chHeadT);
    if (!c) { el.textContent = ''; chPhase = ''; return; }
    chPhase = 'type'; el.textContent = c.is_private ? 'Private channel' : 'Public channel';
    chHeadT = setTimeout(function () { if (openWith !== ph) return; chPhase = 'count'; el.textContent = count(); }, 2000);
  }
  function chFooter(text) {
    var old = document.querySelector('.chfoot'); if (old) old.remove();
    var d = mk('div', 'chfoot'); d.innerHTML = '<i><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>'; d.appendChild(mk('span', '', text));
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600);
  }
  /* reactions: subscribers cannot post, but they can react to every post */
  window.chanRxRow = function (id) { var row = mk('div', 'crx'); row.setAttribute('data-rx', String(id)); rxPaint(row, id); return row; };
  window.chanRxMerge = function (map) {
    Object.keys(map || {}).forEach(function (id) { CHX[id] = map[id]; var el = document.querySelector('#msgs .bub[data-id="' + id + '"] .crx'); if (el) rxPaint(el, id); });
  };
  function rxPaint(row, id) {
    var d = CHX[id] || { c: {}, m: '' }; row.innerHTML = '';
    Object.keys(d.c).forEach(function (e) {
      if (!d.c[e]) return; var b = mk('button', d.m === e ? 'on' : '', e + ' ' + shortNum(d.c[e])); b.type = 'button';
      b.addEventListener('click', function (ev) { ev.stopPropagation(); if (b._lp) { b._lp = 0; return; } rxSend(id, d.m === e ? '' : e); });
      (function (emo) {
        var t = 0; function who() { b._lp = 1; if (window.chReact && window.chReact.who) window.chReact.who(id, emo); }
        b.addEventListener('touchstart', function () { clearTimeout(t); t = setTimeout(who, 480); }, { passive: true });
        ['touchend', 'touchmove', 'touchcancel'].forEach(function (n) { b.addEventListener(n, function () { clearTimeout(t); }, { passive: true }); });
        b.addEventListener('contextmenu', function (ev) { ev.preventDefault(); ev.stopPropagation(); who(); });
      })(e); row.appendChild(b);
    });
    var add = mk('button', 'crxa', '+'); add.type = 'button'; add.setAttribute('aria-label', 'React');
    add.addEventListener('click', function (ev) { ev.stopPropagation(); row.classList.add('open'); }); row.appendChild(add);
    var pk = mk('span', 'crxp');
    CH_EMO.forEach(function (e) { var b = mk('button', '', e); b.type = 'button'; b.addEventListener('click', function (ev) { ev.stopPropagation(); row.classList.remove('open'); rxSend(id, d.m === e ? '' : e); }); pk.appendChild(b); });
    var more = mk('button', '', '\uFF0B'); more.type = 'button'; more.setAttribute('aria-label', 'More emoji'); more.addEventListener('click', function (ev) { ev.stopPropagation(); row.classList.remove('open'); if (window.chReact) window.chReact.pick(function (e) { rxSend(id, e); }); }); pk.appendChild(more);
    row.appendChild(pk);
  }
  var RXBUSY = {}, RXNEXT = {};
  function rxSend(id, emoji) {
    /* one request at a time per post: a quick second tap waits for the first, so the server never sees duplicates racing */
    if (RXBUSY[id]) { RXNEXT[id] = { e: emoji }; return; }
    var d = CHX[id] || (CHX[id] = { c: {}, m: '' }), old = d.m;
    if (old === emoji) return;
    RXBUSY[id] = 1;
    if (old) d.c[old] = Math.max(0, (d.c[old] || 1) - 1);
    if (emoji) d.c[emoji] = (d.c[emoji] || 0) + 1;
    d.m = emoji; var one = {}; one[id] = d; window.chanRxMerge(one);
    chatCall('channel_react', { post: id, emoji: emoji }).then(function (r) { if (r && r.rx) { var o = {}; o[id] = r.rx; window.chanRxMerge(o); } })
      .catch(function (e) { toast((e && e.message) || 'Could not react.'); try { fetchMsgs(); } catch (x) {} })
      .then(function () { delete RXBUSY[id]; var nx = RXNEXT[id]; if (nx) { delete RXNEXT[id]; rxSend(id, nx.e); } });
  }
  /* hooks used by the channel design script */
  window.chanUI = {
    state: function (ph) {
      var c = CHI[ph] || {}, ver = false, mu = false;
      try { ver = !!(c.verified || c.owner_verified || (c.mine && typeof Pf !== 'undefined' && Pf && Pf.verified)); } catch (e) {}
      try { mu = isMuted(ph) || !!c.muted; } catch (e) {}
      return { name: c.name || '', verified: ver, muted: mu, mine: !!c.mine, noFwd: !!c.noFwd, subs: Number(c.subscribers) || 0, can: c.can || {}, role: c.role || '' };
    },
    perm: function (r) { var ph = window.__chPh, c = ph ? CHI[ph] : null; if (!c || !r || !r.can) return; c.can = r.can; c.role = r.role || ''; c.canPost = !!r.can.post; c.reactsOff = !!r.reactsOff; c.reactSet = r.reactSet || null; chPerm8(ph, c); },
    bell: function (ph, cb) {
      var c = CHI[ph]; if (!c) return; var nv = !(isMuted(ph) || !!c.muted);
      try { setMute(ph, nv ? Date.now() + 36500 * 864e5 : 0); renderChats(); } catch (e) {}
      chatCall('channel_mute', { channel: ph, muted: nv }).then(function () { c.muted = nv; CHI[ph] = c; toast(nv ? 'Channel muted' : 'Notifications on', true); if (cb) cb(); })
        .catch(function (e) { try { setMute(ph, !nv ? Date.now() + 36500 * 864e5 : 0); } catch (x) {} toast((e && e.message) || 'Could not change this.'); if (cb) cb(); });
      if (cb) cb();
    },
    api: function (a, d) { return chatCall(a, d); },
    toast: function (m, ok) { try { toast(m, ok); } catch (e) {} },
    notif: function (ph) {
      var c = CHI[ph] || {}, cu = Number(c.muteUntil) > Date.now() ? Number(c.muteUntil) : 0, lu = 0; try { lu = muteUntil(ph); } catch (e) {}
      var perm = ('Notification' in window) ? Notification.permission : 'unsupported';
      return { subscribed: !!(c.subscribed || c.mine), muted: !!(lu || c.muted), until: lu || cu, noPreview: !!c.noPreview, perm: perm };
    },
    muteMode: function (ph, mode) {
      var c = CHI[ph]; if (!c) return Promise.reject(new Error('Open the channel first.'));
      var H = 3600000, until = mode === 'off' ? 0 : mode === 'always' ? Date.now() + 36500 * 864e5 : Date.now() + mode * H, prev = 0;
      try { prev = muteUntil(ph); setMute(ph, until); renderChats(); } catch (e) {}
      var d = { channel: ph, muted: mode !== 'off' }; if (typeof mode === 'number') d.hours = mode;
      return chatCall('channel_mute', d).then(function () { c.muted = mode === 'always'; c.muteUntil = typeof mode === 'number' ? until : 0; CHI[ph] = c; })
        .catch(function (e) { try { setMute(ph, prev); renderChats(); } catch (x) {} throw e; });
    },
    preview: function (ph, on) { var c = CHI[ph] || {}; return chatCall('channel_pref', { channel: ph, no_preview: !on }).then(function () { c.noPreview = !on; CHI[ph] = c; }); },
    allowNotif: function () {
      if (!('Notification' in window)) return Promise.resolve('unsupported');
      return Notification.requestPermission().then(function (p) { if (p === 'granted') { try { subscribePush(); } catch (e) {} } return p; });
    },
    refresh: function () { try { fetchMsgs(); } catch (e) {} },
    gift: function () { try { if (typeof openGift === 'function') openGift(); else toast('Gifts are not available here'); } catch (e) { toast('Gifts are not available here'); } }
  };
  /* runs fn once the channel's posts are loaded in the thread (info can be opened from a link) */
  function chWithThread(c, ph, fn) {
    if (openWith === ph) return fn();
    toast('Loading\u2026');
    try { openThread({ phone: ph, name: c.name, group: true, channel: true, owner: c.owner, photo_url: c.photo_url }); } catch (e) {}
    var tries = 0, t = setInterval(function () { tries++; if (openWith === ph && (thCache.length || tries > 6)) { clearInterval(t); fn(); } else if (tries > 10) clearInterval(t); }, 400);
  }
  /* channel info page */
  /* Shared media: media, files and links in one page with tabs */
  function openChanShared() {
    zOpenPage('Shared media', function (b) {
      var bar = mk('div', 'chtabs'), box = mk('div'), cur = 'media', btns = {};
      b.appendChild(bar); b.appendChild(box);
      function show() {
        box.textContent = ''; Object.keys(btns).forEach(function (k) { btns[k].classList.toggle('on', k === cur); });
        if (cur === 'media') {
          var im = mediaImgs(); if (!im.length) return zempty(box, 'No photos shared in this channel yet.');
          var g = mk('div', 'mgrid'); g.style.padding = '12px';
          im.forEach(function (i) { var t = mk('div', 'mt'), c = document.createElement('img'); c.src = i.src; t.appendChild(c); t.addEventListener('click', function () { openViewer(i.src, 'photo'); }); g.appendChild(t); }); box.appendChild(g);
        } else if (cur === 'files') {
          var l = docsList(); if (!l.length) return zempty(box, 'No files shared in this channel yet.');
          l.forEach(function (x) { var r = mk('div', 'row'); r.style.padding = '14px 16px'; var mid = mk('div', 'mid'); mid.appendChild(mk('b', '', x.t.n || 'File')); mid.appendChild(mk('span', '', (x.t.s ? fmtSize(x.t.s) + ' \u00B7 ' : '') + hhmm(x.m.at))); r.appendChild(mid); box.appendChild(r); });
        } else {
          var u = infoLinks(); if (!u.length) return zempty(box, 'No links shared in this channel yet.');
          u.forEach(function (x) { var r = mk('div', 'row'); r.style.padding = '14px 16px'; var mid = mk('div', 'mid'); mid.appendChild(blueLink(x, x)); r.appendChild(mid); box.appendChild(r); });
        }
      }
      [['media', 'Media'], ['files', 'Files'], ['links', 'Links']].forEach(function (d) { var x = mk('button', '', d[1]); x.type = 'button'; x.addEventListener('click', function () { cur = d[0]; show(); }); btns[d[0]] = x; bar.appendChild(x); });
      show();
    });
  }
  /* Mute notifications: 8 hours, 1 week, 1 month or custom. A timed mute turns itself off when the time is up. */
  function chMuteCustom(ph, done) {
    var o = mk('div', 'chov'), box = mk('div', 'chfrm'); o.appendChild(box);
    var h = mk('b', '', 'Mute for\u2026'); h.style.cssText = 'display:block;font-size:17px;margin-bottom:6px;color:var(--acc,#21c063)'; box.appendChild(h);
    var row = mk('div'); row.style.cssText = 'display:flex;gap:8px'; box.appendChild(row);
    var n = document.createElement('input'); n.type = 'number'; n.min = '1'; n.max = '999'; n.value = '3'; n.inputMode = 'numeric'; n.style.flex = '1'; row.appendChild(n);
    var u = document.createElement('select'); u.style.cssText = 'flex:1;border:1px solid var(--border);border-radius:12px;background:transparent;color:inherit;font:inherit;padding:12px;margin:6px 0'; [['Hours', 1], ['Days', 24], ['Weeks', 168]].forEach(function (x) { var op = document.createElement('option'); op.textContent = x[0]; op.value = x[1]; op.style.color = '#000'; u.appendChild(op); }); row.appendChild(u);
    var r2 = mk('div', 'row2'); box.appendChild(r2);
    var cn = mk('button', 'sec', 'Cancel'), ok = mk('button', '', 'Mute'); r2.appendChild(cn); r2.appendChild(ok);
    cn.onclick = function () { o.remove(); }; o.addEventListener('click', function (e) { if (e.target === o) o.remove(); });
    ok.onclick = function () {
      var hrs = Math.round(Number(n.value) * Number(u.value));
      if (!(hrs >= 1)) { toast('Enter a number of hours, days or weeks.'); return; }
      if (hrs > 24 * 365) { toast('The longest time is 1 year.'); return; }
      ok.disabled = true;
      window.chanUI.muteMode(ph, hrs).then(function () { o.remove(); done('Muted for ' + n.value + ' ' + u.options[u.selectedIndex].text.toLowerCase()); }).catch(function (e) { ok.disabled = false; toast((e && e.message) || 'Could not change this.'); });
    };
    document.body.appendChild(o); setTimeout(function () { n.focus(); n.select(); }, 60);
  }
  window.chMuteSheet = function (ph, after) {
    var c = CHI[ph] || {};
    function done(msg) { toast(msg, true); try { renderChats(); } catch (e) {} if (after) after(CHI[ph] || c); }
    function go(h, label) { return [label, function () { window.chanUI.muteMode(ph, h).then(function () { done('Muted for ' + label); }).catch(function (e) { toast((e && e.message) || 'Could not change this.'); }); }]; }
    var on = muteUntil(ph) > 0 || !!c.muted, items = [];
    if (on) items.push(['Turn notifications on', function () { window.chanUI.muteMode(ph, 'off').then(function () { done('Notifications on'); }).catch(function (e) { toast((e && e.message) || 'Could not change this.'); }); }]);
    items.push(go(8, '8 hours'), go(168, '1 week'), go(720, '1 month'), ['Custom\u2026', function () { chMuteCustom(ph, done); }]);
    zsheet('Mute notifications', items);
  };
  window.chanInfoOpen = function (ph) {
    if (Date.now() - chInfoAt < 600) return; chInfoAt = Date.now();
    zOpenPage((CHI[ph] || chatOf(ph) || {}).name || 'Channel', function (b) {
      var w = mk('div'); w.style.cssText = 'padding:20px 16px 48px'; b.appendChild(w);
      function svg(p) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="' + p + '"/></svg>'; }
      var ICO = { fwd: 'M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z', share: 'M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z', plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z', chk: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z', bell: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z', img: 'M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z', lock: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6z', out: 'M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5-5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z', flag: 'M14.4 6 14 4H5v17h2v-7h5.6l.4 2h7V6z', bars: 'M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.2z', people: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z' };
      function SI(inner) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>'; }
      var IC = {
        bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
        bellOff: '<path d="M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5"/><path d="M17 17H3s3-2 3-9a4.67 4.67 0 0 1 .3-1.7"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="m2 2 20 20"/>',
        fwd: '<path d="M15 4l6 6-6 6"/><path d="M21 10H9a6 6 0 0 0-6 6v3"/>',
        share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>',
        cam: '<path d="M14.5 4h-5L7.5 6.5H5a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a2 2 0 0 0-2-2h-2.5L14.5 4z"/><circle cx="12" cy="13" r="3.6"/>'
      };
      function doUnsub(c) {
        zsheet('Unsubscribe from ' + (c.name || 'this channel') + '?', [['Unsubscribe', function () {
          chatCall('channel_unsubscribe', { channel: ph }).then(function (r) {
            c.subscribed = false; c.muted = false; c.subscribers = r.subscribers; CHI[ph] = c; chFooter('You have unsubscribed');
            try { var l = localChans(); delete l[ph]; lsSet('zaply_channels', l); loadChats(); } catch (e) {} chanHeadStart(ph, true); paint(c);
          }).catch(function (e) { toast((e && e.message) || 'Could not unsubscribe.'); });
        }]]);
      }
      function changePhoto(c, cam) {
        var fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.style.display = 'none'; document.body.appendChild(fi);
        fi.addEventListener('change', function () {
          var f = fi.files && fi.files[0]; fi.remove(); if (!f) return;
          cam.disabled = true; toast('Uploading picture\u2026');
          squarePic(f, 512).then(function (bl) {
            return chatCall('avatar_sign', {}).then(function (sg) {
              var fd = new FormData(); fd.append('file', bl); fd.append('api_key', sg.api_key); fd.append('timestamp', sg.timestamp); fd.append('signature', sg.signature); fd.append('public_id', sg.public_id);
              return fetch('https://api.cloudinary.com/v1_1/' + sg.cloud_name + '/image/upload', { method: 'POST', body: fd }).then(function (r) { return r.json(); });
            });
          }).then(function (j) {
            if (!j.secure_url) throw new Error('Upload failed. Try again.');
            return chatCall('channel_update', { channel: ph, photo_url: j.secure_url }).then(function () { return j.secure_url; });
          }).then(function (url) {
            c.photo_url = url; CHI[ph] = c;
            try { (allChats || []).forEach(function (x) { if (x.phone === ph) x.photo_url = url; }); var l = localChans(); if (l[ph]) { l[ph].photo = url; lsSet('zaply_channels', l); } renderChats(); } catch (e) {}
            try { if (openWith === ph) setAv($('thAv'), { phone: ph, name: c.name, group: true, channel: true, photo_url: url }); } catch (e) {}
            paint(c); toast('Channel picture updated', true);
          }).catch(function (e) { cam.disabled = false; toast((e && e.message) || 'Could not change the picture.'); });
        });
        fi.click();
      }
      function editDesc(c) {
        var o = mk('div', 'chov'), box = mk('div', 'chfrm'); o.appendChild(box);
        var h = mk('b', '', 'Channel description'); h.style.cssText = 'display:block;font-size:17px;margin-bottom:6px;color:var(--acc,#21c063)'; box.appendChild(h);
        var ta = document.createElement('textarea'); ta.maxLength = 500; ta.placeholder = 'Tell people what this channel is about'; ta.value = c.description || ''; ta.style.minHeight = '150px'; box.appendChild(ta);
        var cnt = mk('small'); function k() { cnt.textContent = ta.value.length + ' / 500'; } ta.addEventListener('input', k); k(); box.appendChild(cnt);
        var row = mk('div', 'row2'); box.appendChild(row);
        var cn = mk('button', 'sec', 'Cancel'), sv = mk('button', '', 'Save'); row.appendChild(cn); row.appendChild(sv);
        cn.onclick = function () { o.remove(); }; o.addEventListener('click', function (e) { if (e.target === o) o.remove(); });
        sv.onclick = function () {
          var v = ta.value.trim(); sv.disabled = true;
          chatCall('channel_update', { channel: ph, description: v }).then(function () { c.description = v; CHI[ph] = c; o.remove(); paint(c); toast('Description saved', true); })
            .catch(function (e) { sv.disabled = false; toast((e && e.message) || 'Could not save the description.'); });
        };
        document.body.appendChild(o); setTimeout(function () { ta.focus(); }, 60);
      }
      function paint(c) {
        w.innerHTML = '';
        var canSet = !!(c.mine && can8(c, 'settings'));
        try { var pg = w.closest && w.closest('.zpg'), hs = pg && pg.querySelector('.zpg-h span'); if (hs && c.name) hs.textContent = c.name; } catch (e) {}
        /* picture: admins get a camera button on its left corner */
        var ap = mk('div'); ap.style.cssText = 'position:relative;width:120px;height:120px;margin:0 auto 12px';
        var av = mk('div', 'zav'); av.style.cssText = 'width:120px;height:120px;font-size:48px'; try { setAv(av, { phone: ph, name: c.name || '', group: true, channel: true, photo_url: c.photo_url || '' }); } catch (e) { av.textContent = Array.from(c.name || '#')[0]; } ap.appendChild(av);
        if (canSet) { var cam = mk('button', 'chcam'); cam.type = 'button'; cam.setAttribute('aria-label', 'Change channel picture'); cam.innerHTML = SI(IC.cam); cam.addEventListener('click', function () { changePhoto(c, cam); }); ap.appendChild(cam); }
        w.appendChild(ap);
        try { window.chEditBtn(w, c, ph, function () { paint(CHI[ph] || c); }, canSet); } catch (e) {}
        var nm = mk('h2', '', c.name || ''); nm.style.cssText = 'text-align:center;margin:6px 0 4px;font-size:22px;word-break:break-word'; w.appendChild(nm);
        if (c.verified) { var vb = mk('span', 'chvf'); vb.style.cssText = 'display:inline-block;vertical-align:middle;margin-left:6px;width:22px;height:22px'; vb.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="#1877F2"><path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/></svg>'; nm.appendChild(vb); }
        var sc = mk('div', '', fullNum(c.subscribers) + (Number(c.subscribers) === 1 ? ' subscriber' : ' subscribers')); sc.style.cssText = 'text-align:center;color:#21c063;font-weight:700;font-size:16px'; w.appendChild(sc);
        if (c.verified) { var vl = mk('div', '', 'Verified channel'); vl.style.cssText = 'text-align:center;font-size:13px;margin-top:2px;color:#1877F2'; w.appendChild(vl); }
        /* cards: Subscribe / Unsubscribe, Forward, Share */
        var cards = mk('div', 'chcards'); w.appendChild(cards);
        function card(cls, icon, label, fn) { var b2 = mk('button', 'chcard' + (cls ? ' ' + cls : '')); b2.type = 'button'; b2.innerHTML = '<span class="ci">' + SI(icon) + '</span><span></span>'; b2.lastChild.textContent = label; b2.addEventListener('click', function () { fn(b2); }); cards.appendChild(b2); return b2; }
        if (!c.mine) {
          if (c.subscribed) card('out', IC.bellOff, 'Unsubscribe', function () { doUnsub(c); });
          else card('', IC.bell, 'Subscribe', function (sb) {
            sb.disabled = true;
            chatCall('channel_subscribe', { channel: ph, k: CHK[ph] || '' }).then(function (r) {
              c.subscribed = true; c.subscribers = r.subscribers; CHI[ph] = c; chFooter('You have subscribed');
              try { loadChats(); } catch (e) {} chanHeadStart(ph, true); paint(c);
            }).catch(function (e) { sb.disabled = false; toast((e && e.message) || 'Could not update your subscription.'); });
          });
        }
        var fw = card('', IC.fwd, 'Forward', function () { window.openForward(c.name + '\n' + chanLink(c)); });
        var sh = card('', IC.share, 'Share', function () { window.openShareSheet(c.name || 'Channel', (c.name || 'Channel') + ' on Zanply', chanLink(c)); });
        if ((c.noFwd && !c.mine) || !linkOk8(c, ph)) { fw.remove(); sh.remove(); }
        /* description: admins tap it to edit; a long one is shortened with a green See more */
        var dtxt = (c.description || '').trim();
        if (dtxt || canSet) {
          var ds = mk('div', 'chsec'); ds.style.padding = '14px 16px';
          var dl = mk('div', '', 'Description'); dl.style.cssText = 'color:var(--muted);font-size:13px;margin-bottom:6px'; ds.appendChild(dl);
          var dt = mk('div', '', dtxt || 'Tap to add a description'); dt.style.cssText = 'font-size:16px;line-height:1.45;white-space:pre-wrap;word-break:break-word' + (dtxt ? '' : ';color:var(--muted)'); ds.appendChild(dt);
          if (dtxt.length > 180 || (dtxt.match(/\n/g) || []).length >= 3) {
            dt.classList.add('chdclamp');
            var more = mk('button', 'chsm', 'Read more'); more.type = 'button';
            more.addEventListener('click', function (e) { e.stopPropagation(); var open = dt.classList.toggle('chdclamp') === false; more.textContent = open ? 'See less' : 'See more'; });
            ds.appendChild(more);
          }
          if (canSet) { ds.style.cursor = 'pointer'; ds.setAttribute('role', 'button'); ds.addEventListener('click', function () { editDesc(c); }); }
          w.appendChild(ds);
        }
        var sec = mk('div', 'chsec'); w.appendChild(sec);
        function own8() { var x = mk('div', 'chsec'); w.appendChild(x); return x; }
        /* mute notifications: 8 hours, 1 week, 1 month or custom */
        if (c.subscribed || c.mine) {
          var mu = muteUntil(ph), on = mu > 0 || (!!c.muted && !(Number(c.muteUntil) && Number(c.muteUntil) < Date.now()));
          var mr = mk('button', 'zir'); mr.type = 'button'; var mt = mk('div', 'zt');
          mt.appendChild(mk('div', '', 'Mute notifications')); mt.appendChild(mk('div', 'zl', on ? (mu && mu < Date.now() + 400 * 864e5 ? 'Muted until ' + new Date(mu).toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : 'Muted') : 'On')); mr.appendChild(mt); sec.appendChild(mr);
          mr.addEventListener('click', function () { window.chMuteSheet(ph, function () { paint(CHI[ph] || c); }); });
        }
        /* Patch 8: public / private is the owner's; every other admin tool lives in Administration and follows each admin's permissions */
        if (c.isOwner) {
          var r2 = mk('div', 'zir'), t2 = mk('div', 'zt'), sw2 = mk('button', 'zsw' + (c.is_private ? ' on' : '')); sw2.type = 'button';
          t2.appendChild(mk('div', '', 'Private channel')); t2.appendChild(mk('div', 'zl', c.is_private ? 'Only people with your invite link can subscribe' : 'Public: anyone can find the link and subscribe')); r2.appendChild(t2); r2.appendChild(sw2); sec.appendChild(r2);
          sw2.addEventListener('click', function () {
            var nv = !sw2.classList.contains('on'); sw2.disabled = true;
            chatCall('channel_update', { channel: ph, is_private: nv }).then(function () { c.is_private = nv; CHI[ph] = c; chanFetch(ph).then(function (x) { c = x; chanHeadStart(ph, true); paint(c); }).catch(function () { paint(c); }); toast(nv ? 'Channel is now private' : 'Channel is now public', true); })
              .catch(function (e) { sw2.disabled = false; toast((e && e.message) || 'Could not change this.'); });
          });
        }
        if (c.mine) {
          var adb = mk('button', 'zrow'); adb.type = 'button'; adb.innerHTML = svg(ICO.plus) + '<span>Administration</span>'; own8().appendChild(adb);
          adb.addEventListener('click', function () { chAdminHub(ph, c); });
        }
        if (!c.isOwner) {
          var r3 = mk('div', 'zir'), t3 = mk('div', 'zt'); t3.appendChild(mk('div', '', c.is_private ? 'Private channel' : 'Public channel')); t3.appendChild(mk('div', 'zl', c.is_private ? 'Only people with the invite link can subscribe' : 'Anyone with the link can subscribe')); r3.appendChild(t3); sec.appendChild(r3);
        }
        try { window.chDiscRows(w, c, ph, function () { paint(CHI[ph] || c); }); } catch (e) {}
        /* one Shared media option: media, files and links inside it */
        var sm = mk('button', 'zrow'); sm.type = 'button'; sm.innerHTML = svg(ICO.img) + '<span>Shared media</span>'; own8().appendChild(sm);
        sm.addEventListener('click', function () { chWithThread(c, ph, openChanShared); });
        if (c.mine && window.chPatch2) {
          var P2 = window.chPatch2;
          if (can8(c, 'announce')) { var an = mk('button', 'zrow'); an.type = 'button'; an.innerHTML = svg('M3 10v4a1 1 0 0 0 1 1h2l5 4V5L6 9H4a1 1 0 0 0-1 1zm13.5 2A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z') + '<span>' + (c.ann ? 'Edit announcement' : 'Create announcement') + '</span>'; own8().appendChild(an); an.addEventListener('click', function () { P2.annEdit(ph, function () { paint(CHI[ph] || c); }); }); }
          if (c.pinInfo && c.pinInfo.id && can8(c, 'pin')) { var pu = mk('button', 'zrow'); pu.type = 'button'; pu.innerHTML = svg('M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z') + '<span>Unpin post</span>'; own8().appendChild(pu); pu.addEventListener('click', function () { P2.pin(ph, c.pinInfo.id, false, function () { paint(CHI[ph] || c); }); }); }
        }
        if (c.mine) {
          var st5 = mk('button', 'zrow'); st5.type = 'button'; st5.innerHTML = svg(ICO.bars) + '<span>Analytics</span>'; own8().appendChild(st5);
          st5.addEventListener('click', function () { chStatsPage(ph); });
        }
        /* Unsubscribe (when subscribed) and Report channel */
        if (!c.isOwner && (c.subscribed || !c.mine)) {
          var sec2 = mk('div', 'chsec'); w.appendChild(sec2);
          if (c.subscribed) { var un = mk('button', 'zrow'); un.type = 'button'; un.innerHTML = svg(ICO.out) + '<span>Unsubscribe channel</span>'; sec2.appendChild(un); un.addEventListener('click', function () { doUnsub(c); }); }
          if (!c.mine) {
            var rp = mk('button', 'zrow red'); rp.type = 'button'; rp.style.color = '#ff5a5f'; rp.innerHTML = svg(ICO.flag) + '<span>Report channel</span>'; sec2.appendChild(rp);
            rp.addEventListener('click', function () {
              var rs = (typeof REASONS !== 'undefined' && REASONS.length ? REASONS : ['Spam', 'Scam or fraud', 'Sexual content', 'Hate speech', 'Threats or violence']);
              zsheet('Report channel', rs.map(function (r) { return [r, function () { chatCall('report', { to: ph, text: '[Channel: ' + (c.name || ph) + '] ' + r }).then(function () { toast('Thank you. Your report was sent.', true); }).catch(function (e) { toast((e && e.message) || 'Could not send the report.'); }); }]; }));
            });
          }
        }
      }
      var cs0 = CHI[ph] || chiLoad(ph); if (cs0 && !CHI[ph]) CHI[ph] = cs0;
      var c0 = cs0 || chatOf(ph) || {};
      if (cs0 && cs0.id) paint(cs0); else paint({ id: Number(String(ph).slice(2)), name: c0.name || '', photo_url: c0.photo_url || '', description: c0.description || '', subscribers: c0.subscribers || 0, is_private: !!(c0.is_private || c0.priv), mine: !!(c0.mine || ownsChan(ph)), subscribed: c0.subscribed !== false, muted: !!c0.muted });
      chanFetch(ph, CHK[ph]).then(paint).catch(function (e) { if (cs0 && cs0.id && !(e && e.status === 404)) return; toast((e && e.message) || 'Could not load the channel.'); });
    });
  };
  /* open a channel from its link: zanply link /?channel=ID  (private ones carry &k=KEY) */
  function openChanLink(ph, k) {
    CHK[ph] = k || '';
    chanFetch(ph, k).then(function (c) {
      openThread({ phone: ph, name: c.name, group: true, channel: true, owner: c.owner, photo_url: c.photo_url });
      setTimeout(function () { window.chanInfoOpen(ph); }, 200);
    }).catch(function (e) { toast((e && e.message) || 'This channel could not be opened.'); });
  }
  (function () {
    var q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
    var id = q.get('channel'); if (!id || !/^\d{1,9}$/.test(id)) return; var k = q.get('k') || '', tries = 0;
    var t = setInterval(function () {
      if (++tries > 80) return clearInterval(t);
      var av = $('appView'); if (getToken() && av && !av.classList.contains('hidden')) { clearInterval(t); try { history.replaceState(null, '', location.pathname); } catch (e) {} openChanLink('c:' + id, k); }
    }, 500);
  })();

  /* ---------- Patch 1: channel header controls ---------- */
  (function () {
    function cur() { var tv = $('threadView'); return (openWith && /^c:/.test(openWith) && tv && tv.classList.contains('chanview')) ? openWith : ''; }
    function repaint() { try { chanHeadStart(cur(), true); document.dispatchEvent(new Event('chaninfo')); } catch (e) {} var b = $('chHBell'); if (b) b.setAttribute('data-m', ''); try { var t = $('thName'); t.appendChild(document.createTextNode('')); } catch (e) {} }
    /* bell: instant mute / unmute, reverts if the server refuses */
    window.chanUI.bell = function (ph, cb) {
      var c = CHI[ph]; if (!c) return;
      if (c.subscribed === false && !c.mine) { toast('Subscribe to this channel to change notifications'); return; }
      var nv = !(isMuted(ph) || !!c.muted), old = !!c.muted, FOREVER = Date.now() + 36500 * 864e5;
      c.muted = nv; try { setMute(ph, nv ? FOREVER : 0); renderChats(); } catch (e) {} if (cb) cb();
      chatCall('channel_mute', { channel: ph, muted: nv }).then(function () { toast(nv ? 'Channel muted' : 'Notifications on', true); })
        .catch(function (e) { c.muted = old; try { setMute(ph, old ? FOREVER : 0); renderChats(); } catch (x) {} toast((e && e.message) || 'Could not change this.'); if (cb) cb(); });
    };
    function after(ph, c) { CHI[ph] = c; try { loadChats(); } catch (e) {} chanHeadStart(ph, true); repaint(); }
    function reportSheet(ph, c) {
      var rs = (typeof REASONS !== 'undefined' && REASONS.length ? REASONS : ['Spam', 'Scam or fraud', 'Sexual content', 'Hate speech', 'Threats or violence']);
      zsheet('Report channel', rs.map(function (r) { return [r, function () { chatCall('report', { to: ph, text: '[Channel: ' + (c.name || ph) + '] ' + r }).then(function () { toast('Thank you. Your report was sent.', true); }).catch(function (e) { toast((e && e.message) || 'Could not send the report.'); }); }]; }));
    }
    function menu(ph) {
      var c = CHI[ph] || chatOf(ph) || {}, muted = isMuted(ph) || !!c.muted, sub = c.subscribed !== false || !!c.mine, items = [], S = {};
      try { S = window.chanUI.state(ph) || {}; } catch (e) {}
      /* the channel menu has five items: Channel info, Search post, Mute / Unmute notifications, Post announcement (admins only), Chat theme */
      items.push(['Channel info', function () { window.chanInfoOpen(ph); }]);
      items.push(['Search post', function () { if (window.chanSearch) window.chanSearch(); }]);
      if (sub) items.push([muted ? 'Unmute notifications' : 'Mute notifications', function () { if (muted || !window.chMuteSheet) window.chanUI.bell(ph, repaint); else window.chMuteSheet(ph, repaint); }]);
      else items.push(['Subscribe', function () {
        chatCall('channel_subscribe', { channel: ph, k: CHK[ph] || '' }).then(function (r) { c.subscribed = true; c.subscribers = r.subscribers; after(ph, c); chFooter('You have subscribed'); }).catch(function (e) { toast((e && e.message) || 'Could not subscribe.'); });
      }]);
      if (c.mine && S.can && S.can.announce) items.push(['Post announcement', function () { if (window.chPatch2) window.chPatch2.annEdit(ph); }]);
      items.push(['Chat theme', function () { window.__cw = ph; openWallpaper(); }]);
      zDrop(items);
    }
    /* three-dot opens the menu; tapping the picture / name / count opens Channel info */
    document.addEventListener('click', function (e) {
      var ph = cur(); if (!ph || !e.target || !e.target.closest) return;
      if (e.target.closest('#thInfoBtn')) { e.stopPropagation(); e.stopImmediatePropagation(); e.preventDefault(); var oldDd = document.getElementById('zdd'); if (oldDd) { oldDd.remove(); return; } menu(ph); return; }
      if (e.target.closest('#thHeadBar .thp-id') && !e.target.closest('button')) { e.stopPropagation(); e.stopImmediatePropagation(); window.chanInfoOpen(ph); }
    }, true);
    /* keep the subscriber count real while the channel is open */
    setInterval(function () { var ph = cur(); if (!ph || document.hidden) return; chanFetch(ph, CHK[ph]).then(function (c) { if (cur() === ph) { chanHeadStart(ph, true); try { document.dispatchEvent(new Event('chaninfo')); } catch (e) {} } }).catch(function () {}); }, 45000);
    var tb = $('thInfoBtn'); if (tb) { tb.setAttribute('aria-label', 'More options'); tb.title = 'More'; }
  })();

  /* ---------- Patch 2: announcement banner + pinned post banner ---------- */
  (function () {
    var topEl, annEl, pinEl, ICO_M = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M3 10v4a1 1 0 0 0 1 1h2l5 4V5L6 9H4a1 1 0 0 0-1 1zm13.5 2A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
      ICO_P = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z"/></svg>';
    (function () {
      var st = document.createElement('style');
      st.textContent = '#chTop{display:none;margin:0}#chTop.on{display:block}' +
        '#chTop .chb{display:none;align-items:center;gap:10px;margin:8px 10px 0;padding:10px 12px;border-radius:16px;border:1px solid var(--border);background:var(--card);color:var(--text);animation:chIn .25s ease}#chTop .chb.on{display:flex}' +
        '#chAnn{border-color:color-mix(in srgb,var(--acc,#21c063) 55%,var(--border))!important;background:color-mix(in srgb,var(--acc,#21c063) 12%,var(--card))!important}' +
        '#chTop .mi{flex:none;display:flex;color:var(--acc,#21c063)}#chTop .tx{flex:1;min-width:0}#chTop .tx b{display:block;font-size:14.5px;color:var(--acc,#21c063);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
        '#chTop .tx span{display:block;font-size:14px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
        '#chTop .vw{border:none;background:var(--acc,#21c063);color:#06140c;font-weight:700;padding:9px 18px;border-radius:999px}#chTop .cl{border:none;background:none;color:var(--muted);font-size:20px;padding:4px 6px;line-height:1}' +
        '#chPin{cursor:pointer;padding:8px 12px}#chPin .tx b{font-size:13px}#chPin .tx span{color:var(--text)}' +
        '#chTop button:active{transform:scale(.94)}.chflash{animation:chflash 1.7s ease}@keyframes chflash{0%,60%{box-shadow:0 0 0 3px var(--acc,#21c063)}100%{box-shadow:0 0 0 0 transparent}}' +
        '.chfrm input,.chfrm textarea{width:100%;box-sizing:border-box;border:1px solid var(--border);border-radius:12px;background:transparent;color:inherit;font:inherit;padding:12px;margin:6px 0}.chfrm textarea{min-height:110px;resize:vertical}' +
        '.chfrm .row2{display:flex;gap:8px;margin-top:8px}.chfrm button{flex:1;border:none;border-radius:999px;padding:12px;font-weight:700;font-size:15px;background:var(--acc,#21c063);color:#06140c}.chfrm button.sec{background:rgba(128,128,128,.2);color:inherit}.chfrm button.dng{background:#ff5a5f;color:#fff}.chfrm small{opacity:.6;display:block;text-align:right}';
      document.head.appendChild(st);
    })();
    function cur() { var tv = $('threadView'); return (openWith && /^c:/.test(openWith) && tv && tv.classList.contains('chanview')) ? openWith : ''; }
    function jget(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }
    function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function mkb(cls, html, label) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = html; if (label) b.setAttribute('aria-label', label); return b; }
    function build() {
      if (topEl) return; var tv = $('threadView'), head = tv.querySelector('.th-head');
      topEl = document.createElement('div'); topEl.id = 'chTop';
      annEl = document.createElement('div'); annEl.id = 'chAnn'; annEl.className = 'chb';
      annEl.innerHTML = '<span class="mi">' + ICO_M + '</span><div class="tx"><b></b><span></span></div>';
      var vw = mkb('vw', 'View'); vw.textContent = 'View'; var cl = mkb('cl', '\u2715', 'Dismiss announcement'); annEl.appendChild(vw); annEl.appendChild(cl);
      vw.addEventListener('click', function () { annView(cur()); });
      cl.addEventListener('click', function () { var ph = cur(), c = CHI[ph]; if (!ph || !c || !c.ann) return; var d = jget('zaply_chann'); d[ph] = c.ann.at; jset('zaply_chann', d); paint(); });
      pinEl = document.createElement('div'); pinEl.id = 'chPin'; pinEl.className = 'chb'; pinEl.setAttribute('role', 'button');
      pinEl.innerHTML = '<span class="mi">' + ICO_P + '</span><div class="tx"><b>Pinned post</b><span></span></div>';
      var un = mkb('cl', '\u2715', 'Unpin post'); un.style.display = 'none'; pinEl.appendChild(un);
      pinEl.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.cl')) return; var c = CHI[cur()] || {}; if (c.pinInfo) goTo(c.pinInfo.id); });
      un.addEventListener('click', function (e) { e.stopPropagation(); var ph = cur(), c = CHI[ph] || {}; if (c.pinInfo) pin(ph, c.pinInfo.id, false); });
      topEl.appendChild(annEl); topEl.appendChild(pinEl); head.parentNode.insertBefore(topEl, head.nextSibling);
    }
    function paint() {
      var ph = cur(); if (!ph) { if (topEl) topEl.classList.remove('on'); return; }
      build(); var c = CHI[ph] || {}, an = c.ann, dm = jget('zaply_chann');
      var showA = !!(an && an.title && dm[ph] !== an.at);
      if (showA) { annEl.querySelector('b').textContent = an.title; annEl.querySelector('span:not(.mi)').textContent = an.body || ''; }
      annEl.classList.toggle('on', showA);
      var pc = jget('zaply_chpin'), pi = c.pinInfo;
      if (pi === undefined) pi = pc[ph] || null; else if ((pc[ph] || null) !== null || pi) { if (pi) pc[ph] = pi; else delete pc[ph]; jset('zaply_chpin', pc); }
      var showP = !!(pi && pi.id);
      if (showP) { var sp = pinEl.querySelector('.tx span'); if (sp.textContent !== pi.text) sp.textContent = pi.text || 'Pinned post'; pinEl.querySelector('.cl').style.display = c.mine ? '' : 'none'; if (c.pinInfo === undefined) c.pinInfo = pi; }
      pinEl.classList.toggle('on', showP);
      topEl.classList.toggle('on', showA || showP);
    }
    function bubText(b) {
      if (!b) return ''; var q = b.querySelector('.chpoll .chtitle'); if (q) return q.textContent.trim().slice(0, 140);
      var c = b.cloneNode(true); Array.prototype.forEach.call(c.querySelectorAll('small,.crx,.chph,.chshare,.chft,.chlearn,.ched,.chmore,.chsm'), function (x) { x.remove(); });
      var t = (c.textContent || '').replace(/\s+/g, ' ').trim(); if (!t && b.querySelector('img')) t = '\uD83D\uDCF7 Photo'; return t.slice(0, 140);
    }
    function goTo(id) {
      var el = document.querySelector('#msgs .bub[data-id="' + id + '"]'); if (!el) { if (window.chFeed && window.chFeed.jump) { window.chFeed.jump(id); return; } toast('The pinned post is not loaded yet'); return; }
      el.style.display = ''; try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { el.scrollIntoView(); }
      el.classList.remove('chflash'); void el.offsetWidth; el.classList.add('chflash'); setTimeout(function () { el.classList.remove('chflash'); }, 1800);
    }
    /* called by the post menu after pin / unpin / delete */
    function pinned(ph, id, bub) {
      var c = CHI[ph]; if (!c) return; c.pin = id || 0;
      if (!id) c.pinInfo = null; else { var el = bub || document.querySelector('#msgs .bub[data-id="' + id + '"]'); c.pinInfo = { id: id, text: bubText(el) || 'Pinned post' }; }
      paint();
    }
    function pin(ph, id, on, done) {
      chatCall('channel_post_pin', { post: Number(id), pin: !!on }).then(function (r) {
        window.__chPinId = r.pin || 0; pinned(ph, r.pin || 0); toast(on ? 'Post pinned' : 'Post unpinned', true); if (done) done();
      }).catch(function (e) { toast((e && e.message) || 'Could not change the pinned post.'); });
    }
    /* history poll and channel_info both feed here */
    function sync(r) {
      var ph = window.__chPh, c = ph && CHI[ph]; if (!c) return;
      if (r.ann !== undefined) c.ann = r.ann || null;
      if (r.pin !== undefined) { c.pin = r.pin || 0; if (r.pinInfo !== undefined) c.pinInfo = r.pinInfo || null; else if (!r.pin) c.pinInfo = null; else if (!c.pinInfo || c.pinInfo.id !== r.pin) c.pinInfo = { id: r.pin, text: bubText(document.querySelector('#msgs .bub[data-id="' + r.pin + '"]')) || 'Pinned post' }; }
      try { chiSave(ph, c); } catch (e) {}
      paint();
    }
    function overlay(fn) {
      var o = document.createElement('div'), c = document.createElement('div'); o.className = 'chov'; o.appendChild(c);
      function close() { o.remove(); } o.addEventListener('click', function (e) { if (e.target === o) close(); }); fn(c, close); document.body.appendChild(o); return o;
    }
    function annView(ph) {
      var c = CHI[ph]; if (!c || !c.ann) return;
      overlay(function (box, close) {
        var h = document.createElement('div'); h.style.cssText = 'display:flex;gap:10px;align-items:center;color:var(--acc,#21c063);font-weight:700;font-size:17px;margin-bottom:10px'; h.innerHTML = ICO_M; var t = document.createElement('span'); t.textContent = c.ann.title; h.appendChild(t); box.appendChild(h);
        var d = document.createElement('div'); d.style.cssText = 'font-size:16px;line-height:1.5;white-space:pre-wrap;word-break:break-word'; d.textContent = c.ann.body || ''; box.appendChild(d);
        var f = document.createElement('div'); f.className = 'chfrm'; var r2 = document.createElement('div'); r2.className = 'row2'; f.appendChild(r2); box.appendChild(f);
        if (c.mine) {
          var ed = mkb('sec', 'Edit'); ed.textContent = 'Edit'; ed.onclick = function () { close(); annEdit(ph); }; r2.appendChild(ed);
          var rm = mkb('dng', 'Remove'); rm.textContent = 'Remove'; rm.onclick = function () { close(); annRemove(ph); }; r2.appendChild(rm);
        }
        var ok = mkb('', 'Close'); ok.textContent = 'Close'; ok.onclick = close; r2.appendChild(ok);
      });
    }
    function annEdit(ph, done) {
      var c = CHI[ph]; if (!c || !c.mine) { toast('Only the owner and admins can manage announcements'); return; }
      overlay(function (box, close) {
        box.className = 'chfrm'; var h = document.createElement('b'); h.textContent = c.ann ? 'Edit announcement' : 'New announcement'; h.style.cssText = 'display:block;font-size:17px;margin-bottom:6px;color:var(--acc,#21c063)'; box.appendChild(h);
        var ti = document.createElement('input'); ti.type = 'text'; ti.maxLength = 80; ti.placeholder = 'Title'; ti.value = c.ann ? c.ann.title : ''; box.appendChild(ti);
        var bd = document.createElement('textarea'); bd.maxLength = 1000; bd.placeholder = 'Description'; bd.value = c.ann ? c.ann.body : ''; box.appendChild(bd);
        var cnt = document.createElement('small'); box.appendChild(cnt); function k() { cnt.textContent = bd.value.length + ' / 1000'; } bd.addEventListener('input', k); k();
        var row = document.createElement('div'); row.className = 'row2'; box.appendChild(row);
        var cn = mkb('sec', 'Cancel'); cn.textContent = 'Cancel'; cn.onclick = close; row.appendChild(cn);
        var sv = mkb('', 'Save'); sv.textContent = 'Save'; row.appendChild(sv);
        sv.onclick = function () {
          var t = ti.value.trim(); if (!t) { toast('Give the announcement a title.'); return; } sv.disabled = true;
          chatCall('channel_announce', { channel: ph, title: t, body: bd.value.trim() }).then(function (r) {
            c.ann = r.ann; CHI[ph] = c; close(); paint(); toast(c.ann ? 'Announcement saved' : 'Saved', true); if (done) done();
          }).catch(function (e) { sv.disabled = false; toast((e && e.message) || 'Could not save the announcement.'); });
        };
        setTimeout(function () { ti.focus(); }, 60);
      });
    }
    function annRemove(ph, done) {
      var c = CHI[ph]; if (!c || !c.mine) { toast('Only the owner and admins can manage announcements'); return; }
      zsheet('Remove this announcement for everyone?', [['Remove announcement', function () {
        chatCall('channel_announce_remove', { channel: ph }).then(function () { c.ann = null; CHI[ph] = c; paint(); toast('Announcement removed', true); if (done) done(); }).catch(function (e) { toast((e && e.message) || 'Could not remove the announcement.'); });
      }]]);
    }
    function annSet(ph, title, body, done) {
      var c = CHI[ph]; if (!c || !c.mine) { toast('Only the owner and admins can manage announcements'); return; }
      chatCall('channel_announce', { channel: ph, title: title, body: body }).then(function (r) { c.ann = r.ann; CHI[ph] = c; paint(); toast('Posted as announcement', true); if (done) done(); }).catch(function (e) { toast((e && e.message) || 'Could not post the announcement.'); });
    }
    window.chPatch2 = { sync: sync, paint: paint, goTo: goTo, pin: pin, pinned: pinned, annEdit: annEdit, annRemove: annRemove, annView: annView, annSet: annSet };
    document.addEventListener('chaninfo', paint);
    var tv0 = $('threadView'); if (tv0) new MutationObserver(function () { paint(); }).observe(tv0, { attributes: true, attributeFilter: ['class'] });
  })();

  /* ---------- Patch 3: channel feed (paging, date separators, new-post indicator, scroll restore) ---------- */
  window.chDayLabel = function (t) {
    var d = new Date(t), n = new Date(); if (isNaN(d)) return 'Today';
    var d0 = new Date(d.getFullYear(), d.getMonth(), d.getDate()), n0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()), diff = Math.round((n0 - d0) / 864e5);
    if (diff === 0) return 'Today'; if (diff === 1) return 'Yesterday';
    if (diff > 1 && diff < 7) return d.toLocaleDateString(undefined, { weekday: 'long' });
    return d.toLocaleDateString(undefined, d.getFullYear() === n.getFullYear() ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' });
  };
  (function () {
    var CF = null, scT = 0, hooked = false, PAGE = 30, pillEl = null, loadEl = null, emptyEl = null, floatEl = null, floatT = 0, rafP = 0, midT = 0, moP = false, mo = null;
    (function () {
      var st = document.createElement('style');
      st.textContent = '#threadView.chanview #msgs{overflow-anchor:none;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}' +
        '#msgs.chwait .bub,#msgs.chwait .chday,#msgs.chwait .chnew{visibility:hidden}' +
        '.chload{align-self:center;display:none;align-items:center;gap:8px;padding:8px 16px;margin:6px 0;border-radius:999px;font-size:13.5px;color:var(--muted);background:var(--card);border:1px solid var(--border)}.chload.on{display:flex}' +
        '.chload i{width:16px;height:16px;border-radius:50%;border:2.5px solid var(--border);border-top-color:var(--acc,#21c063);animation:chspin .8s linear infinite}.chload.end i,.chload.err i{display:none}.chload.err{cursor:pointer;color:#ff5a5f}' +
        '.chnew{align-self:stretch;display:flex;align-items:center;gap:10px;margin:10px 4px;color:var(--acc,#21c063);font-size:13.5px;font-weight:700}.chnew:before,.chnew:after{content:"";flex:1;height:1px;background:color-mix(in srgb,var(--acc,#21c063) 55%,transparent)}' +
        '.chempty{align-self:center;margin:40px 20px;color:var(--muted);font-size:15px;text-align:center}' +
        '#chFloat{position:absolute;left:50%;transform:translateX(-50%);z-index:7;pointer-events:none;opacity:0;transition:opacity .2s;padding:6px 18px;border-radius:999px;border:1px solid var(--border);background:var(--card);color:var(--text);font-size:14.5px;font-weight:600;box-shadow:0 1px 6px rgba(0,0,0,.25);white-space:nowrap}#chFloat.on{opacity:1}' +
        '#chNewPill{position:absolute;right:14px;bottom:calc(var(--dockH,0px) + 14px);z-index:8;display:none;align-items:center;gap:6px;min-width:44px;height:44px;padding:0 14px;border-radius:999px;border:1px solid var(--border);background:var(--card);color:var(--text);box-shadow:0 2px 10px rgba(0,0,0,.3);font-size:15px;font-weight:700;justify-content:center}' +
        '#chNewPill.on{display:flex;animation:chIn .2s ease}#chNewPill.has{background:var(--acc,#21c063);color:#06140c;border-color:transparent}#chNewPill svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}' +
        '@keyframes chspin{to{transform:rotate(360deg)}}';
      document.head.appendChild(st);
    })();
    function M() { return $('msgs'); }
    function lsj(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }
    function near(px) { var m = M(); return m.scrollHeight - m.scrollTop - m.clientHeight < (px || 140); }
    function seenGet(ph) { try { return Number(localStorage.getItem('zaply_chseen_' + ph)) || 0; } catch (e) { return 0; } }
    function seenSet(ph, id) { try { if (id > seenGet(ph)) localStorage.setItem('zaply_chseen_' + ph, String(id)); } catch (e) {} }
    function bubs() { return Array.prototype.slice.call(M().querySelectorAll('.bub[data-id]')); }
    function oldestId() { var b = M().querySelector('.bub[data-id]'); return b ? Number(b.getAttribute('data-id')) : 0; }
    function reduce() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
    function rafs(fn) { fn(); requestAnimationFrame(function () { requestAnimationFrame(fn); }); }
    function atOf(el) { return Number(el.getAttribute('data-at')) || parseInt(el.getAttribute('data-t'), 10) || Date.now(); }
    function isOwnerView(ph) { try { var c = CHI[ph] || {}; return !!(c.mine || c.isOwner); } catch (e) { return false; } }

    /* ---------- date separators: one pill per day, kept in sync in place (no rebuilding), never in private chats or groups ---------- */
    function regroup() {
      var m = M(), tv = $('threadView'); if (!m || !tv) return;
      if (mo) mo.disconnect();
      try {
        var on = tv.classList.contains('chanview'), kids = Array.prototype.slice.call(m.children), keep = [], prev = '', i, el;
        if (on) {
          for (i = 0; i < kids.length; i++) { if (kids[i].classList.contains('dpill')) kids[i].remove(); }
          for (el = m.firstElementChild; el; el = el.nextElementSibling) {
            if (!el.classList.contains('bub')) continue;
            var L = window.chDayLabel(atOf(el));
            if (L === prev) continue; prev = L;
            var anchor = el, p = el.previousElementSibling;
            while (p && p.classList.contains('chnew')) { anchor = p; p = p.previousElementSibling; }
            if (p && p.classList.contains('chday')) { if (p.textContent !== L) p.textContent = L; keep.push(p); }
            else { var n = document.createElement('div'); n.className = 'chday'; n.textContent = L; m.insertBefore(n, anchor); keep.push(n); }
          }
        }
        for (i = 0; i < kids.length; i++) { if (kids[i].classList.contains('chday') && keep.indexOf(kids[i]) < 0) kids[i].remove(); }
      } catch (e) {}
      if (mo) { try { mo.observe(m, { childList: true }); } catch (e) {} }
    }
    window.chRegroupDays = regroup;
    function startWatch() {
      if (mo || !M()) return;
      mo = new MutationObserver(function () { if (!moP) { moP = true; requestAnimationFrame(function () { moP = false; regroup(); }); } });
      mo.observe(M(), { childList: true });
      var tv = $('threadView'); if (tv) new MutationObserver(function () { if (!moP) { moP = true; requestAnimationFrame(function () { moP = false; regroup(); }); } }).observe(tv, { attributes: true, attributeFilter: ['class'] });
      /* "Today" and "Yesterday" must change at midnight and when the app wakes up */
      (function midnight() { clearTimeout(midT); var n = new Date(); midT = setTimeout(function () { regroup(); midnight(); }, Math.max(1000, new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0, 2) - n)); })();
      document.addEventListener('visibilitychange', function () { if (!document.hidden) regroup(); });
    }

    /* ---------- floating date: shows the day of the post at the top while you scroll ---------- */
    function floatMk() { if (floatEl) return floatEl; floatEl = document.createElement('div'); floatEl.id = 'chFloat'; floatEl.setAttribute('aria-hidden', 'true'); $('threadView').appendChild(floatEl); return floatEl; }
    function floatUpdate() {
      rafP = 0; var s = CF; if (!s || !s.done || openWith !== s.ph) return;
      var m = M(), mt = m.getBoundingClientRect().top, list = bubs(), top = null, i;
      for (i = 0; i < list.length; i++) { if (list[i].getBoundingClientRect().bottom > mt + 4) { top = list[i]; break; } }
      if (!top) return;
      var f = floatMk(), L = window.chDayLabel(atOf(top)), pills = m.querySelectorAll('.chday'), hide = false;
      for (i = 0; i < pills.length; i++) { var r = pills[i].getBoundingClientRect(); if (r.bottom <= mt) continue; hide = r.top - mt < 56; break; }
      if (f.textContent !== L) f.textContent = L;
      f.style.top = Math.round(mt - $('threadView').getBoundingClientRect().top + 8) + 'px';
      f.classList.toggle('on', !hide);
      clearTimeout(floatT); floatT = setTimeout(function () { if (floatEl) floatEl.classList.remove('on'); }, 1300);
    }
    function floatKick() { if (!rafP) rafP = requestAnimationFrame(floatUpdate); }

    /* ---------- indicators ---------- */
    function setLoader(mode, text) {
      var m = M(); if (!loadEl) { loadEl = document.createElement('div'); loadEl.className = 'chload'; loadEl.innerHTML = '<i></i><span></span>'; loadEl.addEventListener('click', function () {
        var s = CF; if (!s || !loadEl.classList.contains('err')) return;
        if (!s.done && s.failed) { s.failed = false; setLoader('loading', 'Loading posts\u2026'); try { fetchMsgs(); } catch (e) {} }
        else { s.errAt = 0; loadOlder(); }
      }); }
      if (mode === 'off') { loadEl.className = 'chload'; return; }
      if (loadEl.parentNode !== m || m.firstChild !== loadEl) m.insertBefore(loadEl, m.firstChild);
      loadEl.className = 'chload on ' + (mode === 'loading' ? '' : mode); loadEl.querySelector('span').textContent = text || '';
    }
    function setEmpty(on) {
      var m = M(); if (!on) { if (emptyEl && emptyEl.parentNode) emptyEl.remove(); return; }
      if (!emptyEl) { emptyEl = document.createElement('div'); emptyEl.className = 'chempty'; emptyEl.textContent = 'No posts yet.'; }
      if (emptyEl.parentNode !== m) m.appendChild(emptyEl);
    }
    function pill() {
      if (pillEl) return pillEl; pillEl = document.createElement('button'); pillEl.id = 'chNewPill'; pillEl.type = 'button'; pillEl.setAttribute('aria-label', 'Scroll to the latest posts');
      pillEl.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12l7 7 7-7"/></svg><b></b>'; pillEl.addEventListener('click', function () { if (CF) { CF.newCount = 0; toBottom(true); } });
      $('threadView').appendChild(pillEl); return pillEl;
    }
    function pillUpdate() {
      var p = pill(), s = CF, show = !!(s && s.done && openWith === s.ph && !near(240)), c = s ? s.newCount : 0;
      p.classList.toggle('on', show); p.classList.toggle('has', show && c > 0);
      var b = p.querySelector('b'), t = c > 0 ? (c > 99 ? '99+' : String(c)) + (c === 1 ? ' new post' : ' new posts') : ''; if (b.textContent !== t) b.textContent = t;
    }
    function toBottom(smooth) {
      var m = M(); if (smooth && !reduce()) { try { m.scrollTo({ top: m.scrollHeight, behavior: 'smooth' }); } catch (e) { m.scrollTop = m.scrollHeight; } } else m.scrollTop = m.scrollHeight;
    }

    /* images that finish loading change the height above what you are looking at: put the view back where it was */
    function hold(el, user) { var s = CF; if (s && el) s.anchor = { el: el, top: el.getBoundingClientRect().top, until: Date.now() + 1500, user: !!user }; }
    function anchorFix() {
      var s = CF, a = s && s.anchor; if (!a || Date.now() > a.until || !a.el.isConnected) return;
      if (!a.user && s.userMoved) return;
      var d = a.el.getBoundingClientRect().top - a.top; if (Math.abs(d) > 0.5) M().scrollTop += d;
    }

    /* ---------- older posts: one page above the oldest loaded post, no duplicates, scroll position kept ---------- */
    function insertOlder(list, fin) {
      var m = M(), have = {}; thCache.forEach(function (x) { if (x && x.id) have[x.id] = 1; });
      var fresh = (list || []).filter(function (x) { if (!x || !x.id || have[x.id] || m.querySelector('.bub[data-id="' + x.id + '"]')) return false; have[x.id] = 1; return true; }).sort(function (a, b) { return a.id - b.id; });
      if (!fresh.length) { if (fin) fin(); return 0; }
      var ref = m.querySelector('.bub'), top0 = ref ? ref.getBoundingClientRect().top : 0, L = lastId, n = 0;
      fresh.forEach(function (x) {
        lastId = 0; try { addMsg(x); } catch (e) {}
        var el = m.querySelector('.bub[data-id="' + x.id + '"]');
        if (el && el.parentNode === m) { if (ref) m.insertBefore(el, ref); n++; }
      });
      lastId = L; thCache.sort(function (a, b) { return ((a && a.id) || 0) - ((b && b.id) || 0); });
      /* the new-post marker stays right above the first unread post, whatever was inserted */
      var s = CF; if (s && s.newDiv && s.newDiv.isConnected) { var first = bubs().filter(function (b) { return Number(b.getAttribute('data-id')) > s.seen; })[0]; if (first && s.newDiv.nextElementSibling !== first) m.insertBefore(s.newDiv, first); }
      if (fin) fin();
      regroup();
      if (ref && n) { var d = ref.getBoundingClientRect().top - top0; if (Math.abs(d) > 0.5) m.scrollTop += d; hold(ref, true); }
      return n;
    }
    function loadOlder() {
      var s = CF; if (!s || openWith !== s.ph) return Promise.resolve(false);
      if (s.loading) return s.loadP; if (s.hasMore === false) return Promise.resolve(false);
      if (s.errAt && Date.now() - s.errAt < 4000) return Promise.resolve(false);
      var before = oldestId(); if (!before) return Promise.resolve(false);
      if (s.cursor && s.cursor < before) before = s.cursor;
      var gen = s.gen; s.loading = true; setLoader('loading', 'Loading older posts\u2026');
      s.loadP = chatCall('history', { with: s.ph, before: before, limit: PAGE }).then(function (res) {
        if (CF !== s || openWith !== s.ph || s.gen !== gen) return false;
        if (res.rx) { try { window.chanRxMerge(res.rx); } catch (e) {} }
        if (res.vw) { try { window.chanViewsMerge(res.vw); } catch (e) {} }
        if (res.pv) { try { window.chanPollMerge(res.pv); } catch (e) {} }
        if (res.dl !== undefined) { try { window.chanDiscMerge(s.ph, res); } catch (e) {} }
        var msgs = res.messages || [];
        s.hasMore = !!res.hasMore; s.errAt = 0;
        s.cursor = msgs.length ? Math.min.apply(null, msgs.map(function (x) { return Number(x.id) || before; })) : 0;
        if (!msgs.length) s.hasMore = false;
        insertOlder(msgs, function () { setLoader(s.hasMore === false && bubs().length ? 'end' : 'off', 'Beginning of the channel'); }); return true;
      }).catch(function () { if (CF === s && s.gen === gen) { s.errAt = Date.now(); setLoader('err', 'Could not load older posts. Tap to retry'); } return false; })
        .then(function (v) { s.loading = false; if (CF === s && s.gen === gen && !s.errAt) setLoader(s.hasMore === false && bubs().length ? 'end' : 'off', s.hasMore === false ? 'Beginning of the channel' : ''); return v; });
      return s.loadP;
    }
    /* keep loading until a given post is on screen (restore / first unread), then run fn */
    function ensure(id, fn, tries) {
      var s = CF; if (!s) return;
      if (!id || oldestId() <= id || s.hasMore === false || (tries || 0) > 8) return fn();
      loadOlder().then(function (ok) { if (CF !== s) return; if (!ok && !(s.hasMore === false)) return fn(); ensure(id, fn, (tries || 0) + 1); });
    }
    /* a short feed (or a tall screen) has nothing to scroll, so nothing would ever ask for older posts: ask for them */
    function fill(n) {
      var s = CF; if (!s || !s.done || openWith !== s.ph || s.hasMore === false || s.loading || (n || 0) > 12) return;
      var m = M(); if (m.scrollHeight > m.clientHeight + 300) return;
      loadOlder().then(function (ok) { if (ok) setTimeout(function () { fill((n || 0) + 1); }, 40); });
    }
    function saveScroll() {
      var s = CF; if (!s || !s.done || openWith !== s.ph) return;
      var m = M(), list = bubs(), mt = m.getBoundingClientRect().top, a = null;
      if (near(80)) seenSet(s.ph, lastId);
      for (var i = 0; i < list.length; i++) { if (list[i].getBoundingClientRect().bottom > mt + 2) { a = list[i]; break; } }
      if (!a) return;
      var all = lsj('zaply_chscroll'); all[s.ph] = { id: Number(a.getAttribute('data-id')), off: Math.round(a.getBoundingClientRect().top - mt), bottom: near(80), t: Date.now() };
      var keys = Object.keys(all); if (keys.length > 60) { keys.sort(function (x, y) { return (all[x].t || 0) - (all[y].t || 0); }); keys.slice(0, keys.length - 60).forEach(function (k) { delete all[k]; }); }
      try { localStorage.setItem('zaply_chscroll', JSON.stringify(all)); } catch (e) {}
    }
    function finish(s) {
      s.done = true; M().classList.remove('chwait'); regroup();
      setLoader(s.hasMore === false && bubs().length ? 'end' : 'off', 'Beginning of the channel'); setEmpty(!bubs().length && s.hasMore === false);
      pillUpdate(); setTimeout(function () { fill(0); }, 60);
    }
    /* where the feed opens: first unread post, else where you left off, else the newest post */
    function initial() {
      var s = CF; if (!s || s.starting) return; s.starting = true; clearTimeout(s.timer);
      var m = M(); regroup(); setLoader(s.hasMore === false && bubs().length ? 'end' : 'off', 'Beginning of the channel');
      if (!bubs().length) { finish(s); return; }
      var seen = s.seen, saved = s.saved;
      function atBottom() { rafs(function () { toBottom(false); }); s.stick = Date.now() + 1500; finish(s); seenSet(s.ph, lastId); }
      function unread() {
        var first = bubs().filter(function (b) { return Number(b.getAttribute('data-id')) > seen; })[0];
        if (!first || isOwnerView(s.ph)) { atBottom(); return; }
        var cnt = bubs().filter(function (b) { return Number(b.getAttribute('data-id')) > seen; }).length, d = document.createElement('div'); d.className = 'chnew'; d.textContent = cnt + (cnt === 1 ? ' new post' : ' new posts');
        m.insertBefore(d, first); s.newDiv = d; s.newCount = 0; regroup();
        rafs(function () { if (s.userMoved) return; m.scrollTop += d.getBoundingClientRect().top - m.getBoundingClientRect().top - 48; });
        hold(d, false); finish(s);
      }
      function anchor() {
        var el = m.querySelector('.bub[data-id="' + saved.id + '"]') || bubs().filter(function (b) { return Number(b.getAttribute('data-id')) >= saved.id; })[0];
        if (!el) { atBottom(); return; }
        rafs(function () { if (s.userMoved) return; m.scrollTop += el.getBoundingClientRect().top - m.getBoundingClientRect().top - (saved.off || 0); });
        hold(el, false); finish(s);
      }
      if (seen > 0 && lastId > seen) ensure(seen, unread);
      else if (saved && !saved.bottom && saved.id) ensure(saved.id, anchor);
      else atBottom();
    }
    function onScroll() {
      var s = CF; if (!s || openWith !== s.ph) return;
      if (s.anchor && s.anchor.user && s.anchor.el.isConnected) s.anchor.top = s.anchor.el.getBoundingClientRect().top;
      if (s.done) {
        if (near(140)) { s.newCount = 0; seenSet(s.ph, lastId); }
        if (M().scrollTop < 260) loadOlder();
        clearTimeout(scT); scT = setTimeout(saveScroll, 120);
        floatKick();
      }
      pillUpdate();
    }
    window.chFeed = {
      open: function (ph, isCh) {
        if (CF) clearTimeout(CF.timer);
        clearTimeout(floatT); if (floatEl) floatEl.classList.remove('on');
        startWatch();
        if (!isCh) { CF = null; M().classList.remove('chwait'); if (pillEl) pillEl.classList.remove('on'); if (loadEl) loadEl.className = 'chload'; setEmpty(false); regroup(); return; }
        var saved = lsj('zaply_chscroll')[ph] || null, s = CF = { ph: ph, hasMore: undefined, loading: false, newCount: 0, done: false, starting: false, saved: saved, seen: seenGet(ph), errAt: 0, gen: 0, cursor: 0, userMoved: false, anchor: null, stick: 0, failed: false, newDiv: null };
        s.timer = setTimeout(function () { if (CF === s && !s.starting && bubs().length) initial(); }, 5000);
        if (!hooked) {
          hooked = true; var mm = M();
          mm.addEventListener('scroll', onScroll, { passive: true });
          ['touchstart', 'wheel', 'mousedown', 'keydown'].forEach(function (ev) { mm.addEventListener(ev, function () { if (CF) CF.userMoved = true; }, { passive: true }); });
          mm.addEventListener('load', function () { var c = CF; if (!c || openWith !== c.ph) return; if (c.stick && Date.now() < c.stick && !c.userMoved) toBottom(false); else anchorFix(); }, true);
          document.addEventListener('visibilitychange', function () { if (document.hidden) saveScroll(); }); window.addEventListener('pagehide', saveScroll);
          var tb = $('thBack'); if (tb) tb.addEventListener('click', saveScroll, true);
        }
        M().classList.add('chwait'); setEmpty(false); setLoader('loading', 'Loading posts\u2026'); pillUpdate();
      },
      /* saved posts are on screen: show them from where you left off without waiting for the network for long */
      cached: function (ph, n) {
        var s = CF; if (!s || s.ph !== ph || s.done || s.starting || !n) return;
        clearTimeout(s.timer); s.timer = setTimeout(function () { if (CF === s && !s.starting) initial(); }, 900); regroup();
      },
      /* the first load failed: show the saved posts if there are any, otherwise a retry */
      fail: function (who) {
        var s = CF; if (!s || s.ph !== who || openWith !== who || s.done) return;
        if (bubs().length) { initial(); return; }
        s.failN = (s.failN || 0) + 1;
        if (s.failN <= 4) {
          setLoader('loading', 'Loading posts\u2026'); clearTimeout(s.retryT);
          s.retryT = setTimeout(function () { if (CF === s && openWith === who && !s.done && !s.starting) { try { fetchMsgs(); } catch (e) {} } }, 900 * s.failN);
          return;
        }
        s.failed = true; s.failN = 0; setLoader('err', 'Could not load posts. Tap to retry');
      },
      save: function () { try { saveScroll(); } catch (e) {} },
      /* posts to ask the server about: the ones on screen first, then the newest (reactions, views, edits, deletions) */
      track: function (who) {
        var s = CF, out = [], got = {};
        function add(id) { id = Number(id); if (id && !got[id] && out.length < 60) { got[id] = 1; out.push(id); } }
        if (s && s.ph === who && s.done) {
          var m = M(), r0 = m.getBoundingClientRect(), list = bubs();
          for (var i = 0; i < list.length; i++) { var r = list[i].getBoundingClientRect(); if (r.bottom > r0.top - 300 && r.top < r0.bottom + 300) add(list[i].getAttribute('data-id')); else if (r.top >= r0.bottom + 300) break; }
        }
        thCache.filter(function (x) { return x && typeof x.id === 'number'; }).map(function (x) { return x.id; }).slice(-40).reverse().forEach(add);
        return out;
      },
      jump: function (id) {
        var s = CF; if (!s) return; id = Number(id);
        function go() {
          var el = M().querySelector('.bub[data-id="' + id + '"]'); if (!el) { toast('That post is no longer available'); return; }
          el.style.display = ''; try { el.scrollIntoView({ block: 'center', behavior: reduce() ? 'auto' : 'smooth' }); } catch (e) { el.scrollIntoView(); }
          el.classList.remove('chflash'); void el.offsetWidth; el.classList.add('chflash'); setTimeout(function () { el.classList.remove('chflash'); }, 1800);
        }
        var t0 = Date.now(); (function wait() { if (CF !== s) return; if (!s.done && Date.now() - t0 < 6000) return setTimeout(wait, 150); ensure(id, go); })();
      },
      near: function (who) { var s = CF; return !s || s.ph !== who || !s.done ? true : near(140); },
      res: function (who, r) {
        var s = CF; if (!s || s.ph !== who || openWith !== who) return;
        if (r.reset) { s.gen++; lastId = 0; thCache = []; M().innerHTML = ''; s.hasMore = !!r.hasMore; s.done = false; s.starting = false; s.saved = null; s.anchor = null; s.cursor = 0; s.newDiv = null; M().classList.add('chwait'); setLoader('loading', 'Loading posts\u2026'); }
        else if (r.hasMore !== undefined && !r.older) s.hasMore = !!r.hasMore;
      },
      after: function (who, wasNear, n) {
        var s = CF; if (!s || s.ph !== who || openWith !== who) return;
        if (!s.done) { if (!s.starting) initial(); return; }
        regroup();
        if (n) { setEmpty(false); if (wasNear) { s.stick = Date.now() + 1500; s.userMoved = false; toBottom(true); seenSet(who, lastId); s.newCount = 0; } else s.newCount += n; }
        pillUpdate();
      }
    };
  })();

  /* ---------- Patch 4: custom reactions, real views, forward with attribution ---------- */
  (function () {
    var EMO = ['\u2764\uFE0F', '\uD83D\uDC4D', '\uD83D\uDD25', '\uD83D\uDE02', '\uD83D\uDE2E', '\uD83D\uDE22', '\uD83D\uDE4F', '\uD83D\uDC4F', '\uD83C\uDF89', '\uD83D\uDE0D', '\uD83E\uDD29', '\uD83D\uDE0E', '\uD83E\uDD14', '\uD83D\uDE21', '\uD83D\uDE31', '\uD83E\uDD23', '\uD83D\uDE0A', '\uD83D\uDE0C', '\uD83E\uDD70', '\uD83D\uDE18', '\uD83D\uDE09', '\uD83D\uDE0B', '\uD83D\uDE34', '\uD83E\uDD2F',
      '\uD83D\uDCAF', '\u2705', '\u274C', '\u2B50', '\uD83C\uDF1F', '\u26A1', '\uD83D\uDCA5', '\uD83D\uDCA1', '\uD83C\uDF08', '\u2600\uFE0F', '\uD83C\uDF1A', '\uD83C\uDF39', '\uD83C\uDF40', '\uD83C\uDF55', '\uD83C\uDF54', '\uD83C\uDF7B', '\u26BD', '\uD83C\uDFC6', '\uD83C\uDFB5', '\uD83D\uDCF8',
      '\uD83D\uDC4B', '\uD83D\uDC4C', '\u270C\uFE0F', '\uD83E\uDD1D', '\uD83D\uDCAA', '\uD83D\uDE4C', '\uD83E\uDEF6', '\uD83D\uDC40', '\uD83D\uDC8E', '\uD83D\uDCB0', '\uD83D\uDE80', '\uD83C\uDF0D', '\uD83D\uDC96', '\uD83D\uDC99', '\uD83D\uDC9A', '\uD83D\uDC9B', '\uD83D\uDDA4', '\uD83D\uDC94', '\uD83D\uDC4E', '\uD83E\uDD26'];
    var EMO_RE = /(?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic})(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*\uFE0F?/u;
    (function () {
      var st = document.createElement('style');
      st.textContent = '.chemo{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;max-height:40vh;overflow:auto;margin-top:8px}.chemo button{border:none;background:none;font-size:24px;padding:6px 0;border-radius:10px}.chemo button:active{background:rgba(128,128,128,.25)}' +
        '.chemo-in{display:flex;gap:8px}.chemo-in input{flex:1;min-width:0;border:1px solid var(--border);border-radius:12px;background:transparent;color:inherit;font:inherit;padding:10px 12px;font-size:18px}.chemo-in button{border:none;border-radius:999px;padding:0 16px;font-weight:700;background:var(--acc,#21c063);color:#06140c}' +
        '.crxp{flex-wrap:wrap}.chfw{padding-top:8px!important}.chfwb{border-left:3px solid var(--acc,#21c063);padding:2px 0 2px 10px;margin:0 0 6px;cursor:pointer}.chfwb .fh{font-size:12.5px;color:var(--muted)}.chfwb .fn{display:flex;align-items:center;gap:4px;font-weight:700;color:var(--acc,#21c063);font-size:14.5px}.chfwb .fn svg{width:15px;height:15px}' +
        '.chfwb .ft{white-space:pre-wrap;word-break:break-word;font-size:15.5px;line-height:1.4;margin-top:3px}.chfwb .fo{font-size:12.5px;color:var(--acc,#21c063);margin-top:4px;font-weight:600}' +
        '.chfwp{display:flex;gap:10px;align-items:flex-start;padding:12px 16px;border-bottom:1px solid var(--border)}.chfwp .fq{flex:1;min-width:0}.chfwp b{display:block;font-size:13px;color:var(--acc,#21c063)}.chfwp span{display:block;font-size:14.5px;white-space:pre-wrap;max-height:4.4em;overflow:hidden}' +
        '.chfwh{padding:10px 16px 4px;font-size:12.5px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.4px}';
      document.head.appendChild(st);
    })();
    function cur() { var tv = $('threadView'); return (openWith && /^c:/.test(openWith) && tv && tv.classList.contains('chanview')) ? openWith : ''; }
    function ovl(fn) { var o = document.createElement('div'), c = document.createElement('div'); o.className = 'chov'; c.className = 'chsheet'; c.style.cssText = 'padding:14px;max-height:80vh;overflow:auto'; o.appendChild(c); function close() { o.remove(); } o.addEventListener('click', function (e) { if (e.target === o) close(); }); fn(c, close); document.body.appendChild(o); }
    /* ----- reactions: pick any emoji ----- */
    function recent() { try { return JSON.parse(localStorage.getItem('zaply_chrecent') || '[]') || []; } catch (e) { return []; } }
    function pushRecent(e) { var r = recent().filter(function (x) { return x !== e; }); r.unshift(e); try { localStorage.setItem('zaply_chrecent', JSON.stringify(r.slice(0, 16))); } catch (x) {} }
    window.chReact = {
      who: function (id, emoji) {
        ovl(function (c, close) {
          var h = document.createElement('b'); h.textContent = 'Reactions'; h.style.cssText = 'display:block;margin-bottom:8px'; c.appendChild(h);
          var box = document.createElement('div'); box.textContent = 'Loading\u2026'; box.style.opacity = '.7'; c.appendChild(box);
          chatCall('channel_react_who', { post: id, emoji: emoji || '' }).then(function (r) {
            box.textContent = ''; box.style.opacity = '';
            (r.who || []).forEach(function (x) {
              var row = document.createElement('div'); row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:8px 2px';
              var em = document.createElement('span'); em.textContent = x.emoji; em.style.fontSize = '20px';
              var nm = document.createElement('span'); nm.textContent = x.me ? 'You' : x.name; nm.style.cssText = 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
              row.appendChild(em); row.appendChild(nm);
              if (x.phone && !x.me) { var ph = document.createElement('small'); ph.textContent = x.phone; ph.style.opacity = '.6'; row.appendChild(ph); }
              box.appendChild(row);
            });
            if (r.hidden) { var hd = document.createElement('div'); hd.textContent = (r.who && r.who.length ? '+ ' : '') + r.hidden + (r.hidden === 1 ? ' person' : ' people') + ' chose to keep their reactions private'; hd.style.cssText = 'font-size:12.5px;opacity:.65;padding:8px 2px'; box.appendChild(hd); }
            if (!r.total) box.textContent = 'No reactions yet.';
          }).catch(function (e) { box.textContent = (e && e.message) || 'Could not load reactions.'; });
        });
      },
      pick: function (cb) {
        ovl(function (c, close) {
          var h = document.createElement('b'); h.textContent = 'React with any emoji'; h.style.cssText = 'display:block;margin-bottom:8px'; c.appendChild(h);
          var row = document.createElement('div'); row.className = 'chemo-in'; var inp = document.createElement('input'); inp.type = 'text'; inp.placeholder = 'Type or paste an emoji'; inp.setAttribute('aria-label', 'Emoji'); var ok = document.createElement('button'); ok.type = 'button'; ok.textContent = 'React'; row.appendChild(inp); row.appendChild(ok); c.appendChild(row);
          function choose(e) { pushRecent(e); close(); cb(e); }
          function fromInput() { var m = String(inp.value || '').match(EMO_RE); if (!m) { toast('Type or paste an emoji'); return; } choose(m[0]); }
          ok.addEventListener('click', fromInput); inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') fromInput(); });
          function grid(list, title) { if (!list.length) return; var t = document.createElement('div'); t.textContent = title; t.style.cssText = 'font-size:12.5px;opacity:.65;margin:10px 2px 0'; c.appendChild(t); var g = document.createElement('div'); g.className = 'chemo'; list.forEach(function (e) { var b = document.createElement('button'); b.type = 'button'; b.textContent = e; b.addEventListener('click', function () { choose(e); }); g.appendChild(b); }); c.appendChild(g); }
          grid(recent(), 'Recent'); grid(EMO, 'Emoji');
        });
      }
    };
    /* ----- views: a post counts once it has really been on screen for a moment ----- */
    (function () {
      var io = null, timers = new WeakMap(), queue = {}, sent = {}, fT = 0;
      function flush() {
        fT = 0; var ph = cur(); if (!ph || document.hidden) return;
        var c = CHI[ph] || {}; if (c.isOwner || c.mine) { queue = {}; return; }
        var ids = Object.keys(queue).filter(function (k) { return queue[k] === ph; }); if (!ids.length) return;
        ids.slice(0, 50).forEach(function (k) { delete queue[k]; (sent[ph] = sent[ph] || {})[k] = 1; });
        var take = ids.slice(0, 50).map(Number);
        chatCall('channel_view', { channel: ph, ids: take }).then(function (r) { if (r && r.vw) { try { window.chanViewsMerge(r.vw); } catch (e) {} } })
          .catch(function () { take.forEach(function (k) { delete (sent[ph] || {})[k]; }); });
        if (ids.length > 50) fT = setTimeout(flush, 300);
      }
      function mark(id, ph) { if ((sent[ph] || {})[id] || queue[id]) return; queue[id] = ph; if (!fT) fT = setTimeout(flush, 1500); }
      function mkIO() {
        io = new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            var el = e.target, t = timers.get(el); if (t) { clearTimeout(t); timers.delete(el); }
            if (e.isIntersecting && e.intersectionRatio >= 0.3) {
              timers.set(el, setTimeout(function () { var ph = cur(), id = el.getAttribute('data-id'); if (ph && id && !document.hidden && el.isConnected) mark(id, ph); }, 800));
            }
          });
        }, { root: $('msgs'), threshold: [0, 0.3, 0.6] });
      }
      function scan() { var ph = cur(); if (!ph || !('IntersectionObserver' in window)) return; if (!io) mkIO(); Array.prototype.forEach.call($('msgs').querySelectorAll('.bub[data-id]:not([data-vwo])'), function (b) { b.setAttribute('data-vwo', '1'); io.observe(b); }); }
      var pend = false; function kick() { if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; scan(); }); } }
      new MutationObserver(kick).observe($('msgs'), { childList: true });
      document.addEventListener('chaninfo', kick); document.addEventListener('visibilitychange', function () { if (!document.hidden) { kick(); if (!fT && Object.keys(queue).length) fT = setTimeout(flush, 500); } });
      var tv = $('threadView'); if (tv) new MutationObserver(kick).observe(tv, { attributes: true, attributeFilter: ['class'] });
    })();
    /* ----- forward / share a channel post ----- */
    function parseF(body, n) { try { return JSON.parse(body.slice(n)); } catch (e) { return null; } }
    function postSource(b) {
      var ph = cur(), id = Number(b.getAttribute('data-id')), c = CHI[ph] || {}; if (!ph || !id) return null;
      var m = (thCache || []).filter(function (x) { return x && x.id === id; })[0], body = m && typeof m.body === 'string' ? m.body : '';
      var raw = b.getAttribute('data-raw') || '';
      var src = { ph: ph, id: id, name: c.name || ($('thName') && $('thName').textContent) || 'Channel', verified: !!c.verified, priv: !!c.is_private, kind: 'text', text: '' };
      if (body.indexOf('__fwd__') === 0) { var f = parseF(body, 7) || {}; if (f.c && f.p) { src.ph = f.c; src.id = Number(f.p); src.name = f.n || src.name; src.verified = !!f.v; src.priv = !!f.pr; src.text = f.t || ''; src.kind = f.k || 'text'; src.fromFwd = true; return src; } }
      if (body.indexOf('__album__') === 0) { src.kind = 'album'; src.album = parseF(body, 9) || {}; src.text = src.album.t || ''; return src; }
      if (body.indexOf('__media__') === 0) { src.kind = 'media'; src.meta = parseF(body, 9); src.text = (src.meta && src.meta.t) || ''; return src; }
      if (raw.indexOf('__poll__') === 0 || body.indexOf('__poll__') === 0) { src.kind = 'poll'; var q = parseF(raw.indexOf('__poll__') === 0 ? raw : body, 8) || {}; src.text = '\uD83D\uDCCA ' + (q.q || 'Poll') + '\n' + (q.o || []).slice(0, 4).map(function (o) { return '\u2022 ' + o; }).join('\n'); return src; }
      var t = body && body.indexOf('__') !== 0 ? body : (raw || ''); if (!t) { var cl = b.cloneNode(true); Array.prototype.forEach.call(cl.querySelectorAll('small,.crx,.chph,.chshare,.chft,.chlearn,.ched,.chmore,.chsm'), function (x) { x.remove(); }); t = (cl.textContent || '').trim(); }
      src.text = t; return src;
    }
    function destinations(srcPh) {
      var out = { chats: [], groups: [], channels: [] };
      (allChats || []).forEach(function (c) {
        if (!c || isArchived(c) || isLocked(c.phone) || c.phone === srcPh) return;
        if (isChan(c)) { if (c.mine) out.channels.push(c); } else if (c.group) out.groups.push(c); else out.chats.push(c);
      }); return out;
    }
    function envelope(src) { return '__fwd__' + JSON.stringify({ c: src.ph, n: src.name, p: src.id, k: src.kind, v: src.verified ? 1 : 0, pr: src.priv ? 1 : 0, t: String(src.text || '').slice(0, 600) }); }
    function sendTo(src, ph, cap) {
      if (src.kind === 'album' && src.album) {
        var capt = '\u21AA Forwarded from ' + src.name + (src.text ? '\n' + src.text : '');
        return (src.album.i || []).slice(0, 10).reduce(function (p, it, i) {
          return p.then(function () { return mediaBlob({ id: it.id, c: 1, e: 0, k: 'image', m: 'image/jpeg' }, src.ph).then(function (bl) { var mt = { m: 'image/jpeg', w: it.w, h: it.h, n: 'photo.jpg' }; if (i === 0) mt.t = capt; return sendMedia(ph, 'image', new Blob([bl], { type: 'image/jpeg' }), mt); }); });
        }, Promise.resolve());
      }
      if (src.kind === 'media' && src.meta) {
        var meta = src.meta, kind = meta.k, chat = src.ph === cur() ? cur() : src.ph;
        return mediaBlob(meta, chat).then(function (bl) { var mt = Object.assign({}, meta); ['id', 'c', 'e', 'vo'].forEach(function (k) { delete mt[k]; }); mt.t = '\u21AA Forwarded from ' + src.name + (src.text ? '\n' + src.text : ''); return sendMedia(ph, kind, new Blob([bl], { type: meta.m || '' }), mt); });
      }
      queueMsg(ph, envelope(src)); return Promise.resolve();
    }
    function openFwd(b) {
      var ph = cur(), c = CHI[ph] || {};
      if (c.noFwd && !c.mine) { toast('The owner restricted forwarding from this channel'); return true; }
      var src = postSource(b); if (!src) return false;
      zOpenPage('Forward post', function (page) {
        var sel = {}, pv = mk('div', 'chfwp'), q = mk('div', 'fq'); var hd = mk('b', '', '\u21AA ' + src.name); q.appendChild(hd); q.appendChild(mk('span', '', (src.kind === 'media' || src.kind === 'album') && !src.text ? '\uD83D\uDCF7 ' + (src.kind === 'album' ? ((src.album.i || []).length + ' photos') : 'Media') : src.text)); pv.appendChild(q); page.appendChild(pv);
        var ext = mk('button', 'zrow'); ext.type = 'button'; ext.innerHTML = '<span>Share outside Zanply\u2026</span>'; page.appendChild(ext);
        ext.addEventListener('click', function () {
          var ci = CHI[src.ph] || {}, link = chanLink(ci.id ? ci : { id: Number(String(src.ph).slice(2)), is_private: !!src.priv }), txt = String(src.text || '').slice(0, 20000);
          if (navigator.share) { navigator.share({ title: src.name, text: txt, url: link }).catch(function () {}); return; }
          if (window.openShareSheet) window.openShareSheet(src.name, txt.slice(0, 300), link); else copyText(link, 'Link copied');
        });
        var qi = document.createElement('input'); qi.type = 'search'; qi.placeholder = 'Search chats, groups and channels'; qi.style.cssText = 'margin:10px 16px;width:calc(100% - 32px)'; page.appendChild(qi);
        var list = mk('div'); page.appendChild(list);
        var go = mk('button', 'primary', 'Send'), bar = mk('div', 'v3fwdsend'); bar.appendChild(go); page.appendChild(bar);
        function paint() {
          list.innerHTML = ''; var t = qi.value.toLowerCase().trim(), d = destinations(src.ph), any = false;
          [['Chats', d.chats], ['Groups', d.groups], ['Channels you manage', d.channels]].forEach(function (sec) {
            var rows = sec[1].filter(function (x) { return !t || (labelOf(x) || '').toLowerCase().indexOf(t) > -1; }); if (!rows.length) return; any = true;
            list.appendChild(mk('div', 'chfwh', sec[0]));
            rows.forEach(function (x) {
              var r = mk('label', 'v3row'), cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!sel[x.phone];
              cb.addEventListener('change', function () { if (cb.checked) sel[x.phone] = 1; else delete sel[x.phone]; var n = Object.keys(sel).length; go.textContent = n ? 'Send (' + n + ')' : 'Send'; });
              r.appendChild(cb); r.appendChild(avatar(x)); r.appendChild(mk('b', '', shortUser(labelOf(x)))); list.appendChild(r);
            });
          });
          if (!any) list.appendChild(mk('div', 'empty', 'No chats to forward to.'));
        }
        qi.addEventListener('input', paint); paint();
        go.addEventListener('click', function () {
          var ks = Object.keys(sel); if (!ks.length) return toast('Select at least one chat'); go.disabled = true;
          var why = '';
          Promise.all(ks.map(function (k) {
            return chatCall('channel_fwd_check', { channel: src.ph, post: src.id, to: k }).then(function () { return sendTo(src, k); }).catch(function (e) { why = why || (e && e.message) || ''; return 'x'; });
          })).then(function (rs) {
            var bad = rs.filter(function (x) { return x === 'x'; }).length; toast(bad ? (bad === ks.length && why ? why : 'Could not forward to ' + bad + ' chat(s)') : 'Forwarded to ' + ks.length + (ks.length === 1 ? ' chat' : ' chats'), !bad);
            go.disabled = false;
            closeOv(); try { loadChats(); } catch (e) {}
          });
        });
      });
      return true;
    }
    /* helpers for the post editor in the channel module */
    window.chPostBody = function (id) { var m = (thCache || []).filter(function (x) { return x && Number(x.id) === Number(id); })[0]; return m && typeof m.body === 'string' ? m.body : ''; };
    /* draw one post again from its new body (after it was edited, here or on another device) without moving the list */
    window.chRerender = function (id, body, edited) {
      id = Number(id); var m = (thCache || []).filter(function (x) { return x && Number(x.id) === id; })[0], old = document.querySelector('#msgs .bub[data-id="' + id + '"]');
      if (!m || !old || m.body === body) return false;
      var box = $('msgs'), keep = box.scrollTop, mark = document.createComment('rr'), L = lastId, ix = thCache.indexOf(m), views = old.getAttribute('data-views');
      old.parentNode.insertBefore(mark, old); old.remove(); if (ix > -1) thCache.splice(ix, 1);
      m.body = body; if (edited) m.edited = true; lastId = 0;
      try { addMsg(m); } catch (e) {}
      lastId = L; thCache.sort(function (a, b) { return ((a && a.id) || 0) - ((b && b.id) || 0); });
      var el = box.querySelector('.bub[data-id="' + id + '"]');
      if (el && mark.parentNode) { if (views != null && el.getAttribute('data-views') == null) el.setAttribute('data-views', views); mark.parentNode.insertBefore(el, mark); }
      else if (mark.parentNode) mark.parentNode.insertBefore(old, mark);
      mark.remove(); box.scrollTop = keep;
      try { saveThread(openWith); } catch (e) {}
      return true;
    };
    /* uploads a picture, video, audio or any file for a post that is being edited; resolves to the media description */
    window.chUploadForEdit = function (chat, f) {
      var kind = isVidF(f) ? 'video' : (/^image\//.test(f.type || '') ? 'image' : (/^audio\//.test(f.type || '') ? 'audio' : 'file')), prep;
      if (kind === 'image') { var uq = upQ(); prep = prepImage(f, uq.side, uq.q).then(function (r) { return { blob: r.blob, meta: { m: 'image/jpeg', w: r.w, h: r.h, n: 'photo.jpg' } }; }, function () { return { blob: f, meta: { m: f.type || 'image/jpeg', n: f.name || 'photo' } }; }); }
      else if (kind === 'video') prep = videoInfo(f).then(function (vi) { var mt = { m: f.type || 'video/mp4', n: f.name || 'video.mp4', s: f.size }; if (vi) { if (vi.d) mt.d = Math.round(vi.d); if (vi.w) { mt.w = vi.w; mt.h = vi.h; } } return { blob: f, meta: mt }; });
      else prep = Promise.resolve({ blob: f, meta: { m: f.type || 'application/octet-stream', n: f.name || 'file', s: f.size } });
      return prep.then(function (pp) { return uploadMedia(chat, pp.blob).then(function (r) { var group = isGroupId(chat); mediaCache[r.id] = Promise.resolve(new Blob([pp.blob], { type: pp.meta.m })); return { kind: kind, meta: Object.assign({ id: r.id, c: 1, k: kind, e: group ? 0 : 1 }, pp.meta) }; }); });
    };
    window.chFwd = { open: openFwd };
    /* media posts in a channel use the forward button the app already draws */
    document.addEventListener('click', function (e) {
      var f = e.target && e.target.closest && e.target.closest('#threadView.chanview .mfwd'); if (!f || !cur()) return;
      var b = f.closest('.bub'); if (!b) return; e.stopPropagation(); e.stopImmediatePropagation(); e.preventDefault(); openFwd(b);
    }, true);
    /* a forwarded post is shown with where it came from; tap it to open the original */
    function openOriginal(f) {
      var ph = f.c; if (!ph) return;
      if (cur() === ph) { if (window.chFeed) window.chFeed.jump(f.p); return; }
      chanFetch(ph, CHK[ph]).then(function (c) {
        openThread({ phone: ph, name: c.name, group: true, channel: true, owner: c.owner, photo_url: c.photo_url });
        setTimeout(function () { if (window.chFeed) window.chFeed.jump(f.p); }, 300);
      }).catch(function (e) { toast((e && e.message) || (f.pr ? 'This is a private channel. Ask the owner for the invite link.' : 'This channel could not be opened.')); });
    }
    var VER = '<svg viewBox="0 0 24 24" fill="#1877F2"><path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/></svg>';
    function decorate(m) {
      var b = $('msgs').querySelector('.bub[data-id="' + m.id + '"]'); if (!b || b.getAttribute('data-fwd')) return;
      var f = parseF(m.body, 7); if (!f || !f.c) return; b.setAttribute('data-fwd', '1'); b.classList.add('chfw');
      Array.prototype.slice.call(b.childNodes).forEach(function (n) { if (n.nodeType === 3) n.remove(); });
      var box = mk('div', 'chfwb'); box.appendChild(mk('div', 'fh', 'Forwarded from'));
      var fn = mk('div', 'fn'), nm = mk('span', '', f.n || 'Channel'); fn.appendChild(nm); var vb = mk('span'); vb.style.display = 'inline-flex'; if (f.v) { vb.innerHTML = VER; fn.appendChild(vb); } box.appendChild(fn);
      box.appendChild(mk('div', 'ft', f.t || '')); box.appendChild(mk('div', 'fo', 'View original \u203A'));
      box.addEventListener('click', function (e) { e.stopPropagation(); openOriginal(f); });
      b.insertBefore(box, b.firstChild);
      /* use the channel's current name and badge when it can be read */
      var known = CHI[f.c]; function upd(c) { if (!c) return; nm.textContent = c.name || nm.textContent; if (c.verified && !vb.innerHTML) { vb.innerHTML = VER; fn.appendChild(vb); } }
      if (known) upd(known); else if (!f.pr) { chanFetch(f.c, '').then(upd).catch(function () {}); }
    }
    var _amP4 = addMsg;
    addMsg = function (m) { var r = _amP4(m); try { if (r && m && typeof m.body === 'string' && m.body.indexOf('__fwd__') === 0) decorate(m); } catch (e) {} return r; };
  })();

  /* ---------- filter chip: Channels ---------- */
  FILTERS.push(['fChan', 'channels']);
  $('fChan').addEventListener('click', function () {
    filt = 'channels'; FILTERS.forEach(function (g) { $(g[0]).classList.toggle('active', g[1] === filt); });
    Array.prototype.forEach.call(document.querySelectorAll('#filterNav .fold'), function (x) { x.classList.remove('active'); });
    renderChats();
  });
  var _uc3 = updateCounts;
  updateCounts = function () { _uc3(); $('fChan').innerHTML = chipHtml(P.mega, 'Channels', 0); };


  /* ---------- Patch 3: linked discussion groups ----------
     Channel posts get a Discuss button; comments live in the channel's linked group (group members only). Everything is checked again on the server. */
  (function () {
    var DCN = {}, DRX = {};
    function dst(ph) {
      if (DCN[ph]) return DCN[ph]; var o = null; try { o = JSON.parse(localStorage.getItem('zaply_dc_' + ph) || 'null'); } catch (e) {}
      return (DCN[ph] = { linked: !!(o && o.linked), n: (o && o.n && typeof o.n === 'object') ? o.n : {} });
    }
    function dsave(ph) { try { var s = dst(ph), k = Object.keys(s.n); if (k.length > 250) k.sort(function (a, c) { return a - c; }).slice(0, k.length - 250).forEach(function (x) { delete s.n[x]; }); localStorage.setItem('zaply_dc_' + ph, JSON.stringify(s)); } catch (e) {} }
    var sty = document.createElement('style');
    sty.textContent = [
      '.cdisc{display:flex;align-items:center;gap:8px;width:100%;margin:8px 0 0;padding:9px 2px 2px;border:0;border-top:1px solid rgba(127,127,127,.28);background:transparent;color:var(--acc,#21c063);font-size:14px;font-weight:700;text-align:left;cursor:pointer}',
      '.cdisc[hidden]{display:none!important}.cdisc span{flex:1}.cdisc i{font-style:normal;opacity:.7;font-size:18px}',
      '.chref{min-width:230px;max-width:100%;border-left:3px solid var(--acc,#21c063)!important}.rh{display:flex;align-items:center;gap:6px}.chref .rr button{display:inline-flex;align-items:center;gap:6px}.chref .rh{font-weight:700;font-size:13px;color:var(--acc,#21c063);margin-bottom:3px}',
      '.chref .rt{font-size:15px;line-height:1.35;white-space:pre-wrap;word-break:break-word;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}',
      '.chref .rr{display:flex;gap:8px;margin-top:8px}.chref .rr button,.dgo{border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:700}',
      '.crep{font-size:12.5px;opacity:.8;border-left:2px solid var(--acc,#21c063);padding:1px 0 1px 7px;margin-bottom:4px;cursor:pointer;word-break:break-word}',
      '.cquote{display:block;margin-bottom:6px;padding:6px 10px;border-left:4px solid var(--acc,var(--accent,#21c063));border-radius:8px;background:color-mix(in srgb,currentColor 12%,transparent);cursor:pointer;word-break:break-word;-webkit-tap-highlight-color:transparent}.cquote:active{opacity:.7}.cquote b{display:block;font-size:13.5px;color:var(--acc,var(--accent,#21c063));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cquote span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13.5px;opacity:.85;white-space:pre-wrap}',
      '.dpg{display:flex;flex-direction:column;overflow:hidden!important;padding:0!important}.dlist{flex:1;overflow-y:auto;padding-bottom:10px}',
      '.dhead{margin:12px;padding:12px 14px;border-radius:14px;background:rgba(127,127,127,.14)}.dhead .rh{font-size:13px;font-weight:700;color:var(--acc,#21c063)}',
      '.dhead .rt{margin-top:4px;font-size:15px;line-height:1.4;white-space:pre-wrap;word-break:break-word;max-height:7.5em;overflow:hidden}.dhead .dgo{margin-top:10px}',
      '.dcount{margin:6px 16px;font-size:13px;color:var(--muted,#8a94a0);font-weight:700}',
      '.dc{margin:8px 12px;padding:2px 0 2px 10px;border-left:2px solid rgba(127,127,127,.3)}.dc.top{border-left-color:transparent;padding-left:0}',
      '.dc .who{font-size:13.5px;font-weight:700;color:var(--acc,#21c063)}.dc.mine .who{color:inherit;opacity:.85}.dc .tx{font-size:15.5px;line-height:1.38;white-space:pre-wrap;word-break:break-word}',
      '.dc .bub{max-width:100%!important;background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;margin:2px 0!important;color:inherit!important}',
      '.dc .meta{display:flex;gap:14px;align-items:center;font-size:12px;color:var(--muted,#8a94a0);margin-top:2px}.dc .meta button{border:0;background:transparent;color:inherit;font-weight:700;font-size:12.5px;padding:2px 0}',
      '.dc .drx{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}.dc .drx button{border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;border-radius:999px;padding:2px 9px;font-size:13px}.dc .drx button.on{border-color:var(--acc,#21c063);background:rgba(33,192,99,.18)}',
      '.dc .dpk{display:none;gap:4px;margin-top:4px;flex-wrap:wrap}.dc.pk .dpk{display:flex}.dc .dpk button{border:0;background:rgba(127,127,127,.18);border-radius:999px;padding:4px 8px;font-size:18px}',
      '.dfoot{flex:none;border-top:1px solid var(--border,rgba(127,127,127,.3));padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));background:var(--bg)}',
      '.drep{display:flex;align-items:center;gap:8px;font-size:13px;padding:2px 4px 6px;color:var(--acc,#21c063)}.drep span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.drep button{border:0;background:transparent;color:inherit;font-size:18px}',
      '.dbar{display:flex;align-items:flex-end;gap:8px}.dbar textarea{flex:1;resize:none;max-height:120px;min-height:40px;border-radius:20px;border:1px solid var(--border,rgba(127,127,127,.4));background:rgba(127,127,127,.12);color:inherit;padding:9px 14px;font:inherit;font-size:16px}',
      '.dbar button{flex:none;width:42px;height:42px;border-radius:50%;border:0;background:transparent;color:inherit;display:flex;align-items:center;justify-content:center}.dbar .dsend{background:var(--acc,#21c063);color:#06140c}.dbar button:disabled{opacity:.5}',
      '.dnote{margin:26px 20px;text-align:center;line-height:1.5;color:var(--muted,#8a94a0)}.dnote button{margin-top:12px;border:0;border-radius:999px;background:var(--acc,#21c063);color:#06140c;font-weight:700;padding:10px 20px;font-size:15px}'
    ].join('\n');
    document.head.appendChild(sty);

    function label(n) { return n > 0 ? shortNum(n) + (n === 1 ? ' comment' : ' comments') : 'Discuss'; }
    function paintBtn(b, ph, id) { var s = dst(ph), n = s.n[id] || 0; b.hidden = !s.linked || !!(s.off && s.off[id]); b.querySelector('span').textContent = label(n); }
    function applyAll(ph) { if (openWith !== ph) return; Array.prototype.forEach.call(document.querySelectorAll('#msgs .cdisc'), function (b) { paintBtn(b, ph, Number(b.getAttribute('data-disc'))); }); }
    /* the Discuss button under a channel post: opens that post's own discussion */
    window.chDiscBtn = function (id) {
      var ph = openWith, b = mk('button', 'cdisc'); b.type = 'button'; b.setAttribute('data-disc', String(id)); b.innerHTML = ic(P_CHAT, 18) + '<span></span><i>\u203A</i>';
      paintBtn(b, ph, id); b.addEventListener('click', function (ev) { ev.stopPropagation(); window.chDiscGo(ph, id); }); return b;
    };
    window.chanDiscMerge = function (ph, res) {
      var s = dst(ph); if (res.dl !== undefined) s.linked = !!res.dl;
      Object.keys(res.dc || {}).forEach(function (k) { s.n[k] = Number(res.dc[k]) || 0; });
      if (res.dn) { s.off = s.off || {}; Object.keys(res.dn).forEach(function (k) { if (res.dn[k]) s.off[k] = 1; else delete s.off[k]; }); }
      if (res.lk !== undefined) { var cc = CHI[ph]; if (cc) { cc.linked = res.lk ? Object.assign({}, cc.linked || {}, res.lk) : null; chiSave(ph, cc); } }
      dsave(ph); applyAll(ph);
    };
    /* comments on ONE post: the post menu's switch. The channel's group stays linked. */
    window.chPostComments = {
      off: function (ph, id) { var s = dst(ph); return !!(s.off && s.off[id]); },
      set: function (ph, id, off) {
        return chatCall('channel_post_comments', { post: Number(id), off: !!off }).then(function () {
          var s = dst(ph); s.off = s.off || {}; if (off) s.off[id] = 1; else delete s.off[id]; dsave(ph); applyAll(ph);
          toast(off ? 'Comments turned off for this post' : 'Comments turned on for this post', true);
        }).catch(function (e) { toast((e && e.message) || 'Could not change comments for this post.'); });
      }
    };
    window.chDiscInfo = function (ph, c) { dst(ph).linked = !!(c && c.linked); dsave(ph); applyAll(ph); };

    /* ---- navigation: post -> discussion (button), discussion / group card -> post ---- */
    function goPost(ph, pid) {
      if (openWith === ph && window.chFeed) { closeOv(); setTimeout(function () { window.chFeed.jump(pid); }, 150); return; }
      var ci = CHI[ph] || {}, c = chatOf(ph) || { phone: ph, name: ci.name || 'Channel', group: true, channel: true, owner: ci.owner, photo_url: ci.photo_url || '' };
      while (overlays && overlays.length) closeOv();
      setTimeout(function () { openThread(c); setTimeout(function () { if (window.chFeed) window.chFeed.jump(pid); }, 500); }, 250);
    }
    window.chGoPost = goPost;
    var KIND = { image: 'Photo', video: 'Video', file: 'File', poll: 'Poll', fwd: 'Forwarded post' };
    var P_MEGA = 'M3 10v4a1 1 0 0 0 1 1h2l5 4V5L6 9H4a1 1 0 0 0-1 1zm13.5 2A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z', P_CHAT = 'M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6zm8 5H6v-2h8zm4-6H6V6h12z';
    function ic(d, px) { px = px || 24; return '<svg viewBox="0 0 24 24" width="' + px + '" height="' + px + '" fill="currentColor" aria-hidden="true"><path d="' + d + '"/></svg>'; }
    function head(t) { var h = mk('div', 'rh'); h.innerHTML = ic(P_MEGA, 16) + '<span></span>'; h.lastChild.textContent = t; return h; }
    /* the reference card the server writes into the group for every channel post */
    window.chRefCard = function (m) {
      var j = parseTail(m.body, 10) || {}, b = mk('div', 'bub chref');
      b.appendChild(head(j.n || 'Channel'));
      b.appendChild(mk('div', 'rt', j.t || KIND[j.k] || 'Channel post'));
      var r = mk('div', 'rr'), v = mk('button', '', 'View post'), c = mk('button', ''); c.innerHTML = ic(P_CHAT, 15) + '<span>Comments</span>'; v.type = c.type = 'button';
      v.addEventListener('click', function (e) { e.stopPropagation(); goPost(j.c, j.p); }); c.addEventListener('click', function (e) { e.stopPropagation(); window.chDiscGo(j.c, j.p); });
      r.appendChild(v); r.appendChild(c); b.appendChild(r); return b;
    };
    /* a comment shown in the group: what it answers, tap to open the discussion */
    window.chRefReply = function (b, m) {
      if (!m.tp || m.root) return;
      /* quote card like a normal reply: channel name on top, the post (or the comment you answered) below; a tap opens that post in the channel */
      var pq = m.pq || {}, ci = (m.ch && CHI[m.ch]) || {};
      var name = pq.n || ci.name || 'Channel';
      var t = (m.rpi && m.rpi.t) ? previewOf(m.rpi.t) : (pq.t || KIND[pq.k] || 'Channel post');
      var q = mk('div', 'cquote'); q.appendChild(mk('b', '', name)); q.appendChild(mk('span', '', String(t).replace(/\s+/g, ' ').slice(0, 140)));
      if (m.ch) q.addEventListener('click', function (e) { e.stopPropagation(); goPost(m.ch, m.tp); });
      var first = b.firstChild; if (first && first.className === 'gfrom') first = first.nextSibling; b.insertBefore(q, first);
      if (window.chDiscActs) window.chDiscActs(b, m);
    };

    /* ---- the discussion page ---- */
    function order(msgs) {
      var by = {}, kids = {}, out = [];
      msgs.forEach(function (m) { by[m.id] = m; });
      msgs.forEach(function (m) { var p = m.rp && by[m.rp] ? m.rp : 0; (kids[p] = kids[p] || []).push(m); });
      (function walk(p, d) { (kids[p] || []).forEach(function (m) { out.push({ m: m, d: d }); walk(m.id, d + 1); }); })(0, 0);
      return out;
    }
    window.chDiscOrder = order;
    function openDisc(ph, pid) {
      if (!ph || !pid) return;
      var S = { d: null, reply: null, busy: false, sig: '', timer: 0, err: '' }, page, list, foot, ta;
      function setCount(n) { dst(ph).n[pid] = n; dsave(ph); applyAll(ph); }
      function react(mid, emoji) {
        var d = S.d.rx[mid] || (S.d.rx[mid] = { c: {}, m: '' }), old = d.m; if (old === emoji) return;
        if (old) d.c[old] = Math.max(0, (d.c[old] || 1) - 1); if (emoji) d.c[emoji] = (d.c[emoji] || 0) + 1; d.m = emoji; S.sig = ''; draw();
        chatCall('disc_react', { msg: mid, emoji: emoji }).then(function (r) { if (r && r.rx) { S.d.rx[mid] = r.rx; S.sig = ''; draw(); } })
          .catch(function (e) { toast((e && e.message) || 'Could not react.'); load(true); });
      }
      function rxRow(m) {
        var d = S.d.rx[m.id] || { c: {}, m: '' }, row = mk('div', 'drx');
        Object.keys(d.c).forEach(function (e) { if (!d.c[e]) return; var b = mk('button', d.m === e ? 'on' : '', e + ' ' + shortNum(d.c[e])); b.type = 'button'; b.addEventListener('click', function () { react(m.id, d.m === e ? '' : e); }); row.appendChild(b); });
        return row;
      }
      function commentEl(m, d, byId) {
        var w = mk('div', 'dc' + (m.mine ? ' mine' : '') + (d ? '' : ' top')); w.style.marginLeft = (12 + Math.min(d, 5) * 14) + 'px';
        w.appendChild(mk('div', 'who', m.mine ? 'You' : (m.from || 'Member') + (d >= 5 && byId[m.rp] ? ' \u203A ' + (byId[m.rp].mine ? 'You' : byId[m.rp].from) : '')));
        if (String(m.body).indexOf('__media__') === 0) { try { w.appendChild(renderMedia({ body: m.body, mine: false, at: m.at })); } catch (e) { w.appendChild(mk('div', 'tx', 'Attachment')); } }
        else w.appendChild(mk('div', 'tx', m.body));
        var meta = mk('div', 'meta'); meta.appendChild(mk('span', '', hhmm(m.at)));
        if (S.d.canSend) { var rb = mk('button', '', 'Reply'); rb.type = 'button'; rb.addEventListener('click', function () { S.reply = m; drawFoot(); ta && ta.focus(); }); meta.appendChild(rb); }
        var pk = mk('div', 'dpk');
        CH_EMO.forEach(function (e) { var b = mk('button', '', e); b.type = 'button'; b.addEventListener('click', function () { w.classList.remove('pk'); var cur = (S.d.rx[m.id] || {}).m; react(m.id, cur === e ? '' : e); }); pk.appendChild(b); });
        var more = mk('button', '', '\uFF0B'); more.type = 'button'; more.addEventListener('click', function () { w.classList.remove('pk'); if (window.chReact && window.chReact.pick) window.chReact.pick(function (e) { react(m.id, e); }); }); pk.appendChild(more);
        if (S.d.member) { var rx = mk('button', '', 'React'); rx.type = 'button'; rx.addEventListener('click', function () { w.classList.toggle('pk'); }); meta.appendChild(rx); }
        w.appendChild(meta); w.appendChild(rxRow(m)); w.appendChild(pk); return w;
      }
      function draw() {
        var d = S.d; if (!d || !list) return;
        var sig = JSON.stringify([d.member, d.canSend, d.messages.map(function (m) { return m.id; }), d.rx, S.err]);
        if (sig === S.sig) return; S.sig = sig;
        var near = list.scrollHeight - list.scrollTop - list.clientHeight < 140, top0 = list.scrollTop, first = !list.firstChild;
        list.innerHTML = '';
        var hd = mk('div', 'dhead'); hd.appendChild(head((CHI[ph] && CHI[ph].name) || 'Channel post'));
        hd.appendChild(mk('div', 'rt', (d.post && (d.post.t || KIND[d.post.k])) || 'Channel post'));
        var go = mk('button', 'dgo', 'Go to post'); go.type = 'button'; go.addEventListener('click', function () { goPost(ph, pid); }); hd.appendChild(go); list.appendChild(hd);
        if (!d.member) {
          var nt = mk('div', 'dnote'); nt.appendChild(mk('div', '', 'Only members of \u201C' + ((d.group && d.group.name) || 'the discussion group') + '\u201D can read and write comments. Being subscribed to the channel does not add you to the group.' + (d.count ? ' (' + d.count + (d.count === 1 ? ' comment)' : ' comments)') : '')));
          if (d.group && d.group.joinable) { var jb = mk('button', '', 'Join group'); jb.type = 'button'; jb.addEventListener('click', function () { jb.disabled = true; chatCall('group_join', { username: d.group.username }).then(function (r) { toast(r.pending ? 'Request sent. An admin must approve it.' : 'You joined the group', true); try { loadChats(); } catch (e) {} load(); }).catch(function (e) { jb.disabled = false; toast((e && e.message) || 'Could not join.'); }); }); nt.appendChild(jb); }
          else nt.appendChild(mk('div', '', 'Ask an admin of the group to add you.'));
          list.appendChild(nt); return;
        }
        var n = d.messages.length; list.appendChild(mk('div', 'dcount', (n ? n + (n === 1 ? ' comment' : ' comments') : 'No comments yet. Start the discussion.') + (d.group && d.group.members ? ' \u00B7 ' + fullNum(d.group.members) + ' members' : '')));
        var byId = {}; d.messages.forEach(function (m) { byId[m.id] = m; });
        order(d.messages).forEach(function (x) { list.appendChild(commentEl(x.m, x.d, byId)); });
        if (S.err) list.appendChild(mk('div', 'dnote', S.err));
        if (first || near) list.scrollTop = list.scrollHeight; else list.scrollTop = top0;
      }
      function drawFoot() {
        if (!foot) return; foot.innerHTML = '';
        var d = S.d; if (!d || !d.member) return;
        if (!d.canSend) { foot.appendChild(mk('div', 'dnote', 'Only admins can write in this group.')); foot.firstChild.style.margin = '6px'; return; }
        if (S.reply) {
          var rp = mk('div', 'drep'), t = String(S.reply.body).indexOf('__media__') === 0 ? previewOf(S.reply.body) : S.reply.body;
          rp.appendChild(mk('span', '', 'Replying to ' + (S.reply.mine ? 'yourself' : S.reply.from) + ': ' + String(t).replace(/\s+/g, ' ').slice(0, 60)));
          var x = mk('button', '', '\u2715'); x.type = 'button'; x.addEventListener('click', function () { S.reply = null; drawFoot(); }); rp.appendChild(x); foot.appendChild(rp);
        }
        var bar = mk('div', 'dbar'), at = mk('button'), snd = mk('button', 'dsend'), fi = document.createElement('input'); fi.type = 'file'; fi.style.display = 'none';
        at.type = snd.type = 'button'; at.setAttribute('aria-label', 'Attach'); snd.setAttribute('aria-label', 'Send');
        at.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/></svg>';
        snd.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg>';
        var keep = ta ? ta.value : ''; ta = document.createElement('textarea'); ta.rows = 1; ta.placeholder = 'Write a comment\u2026'; ta.value = keep;
        ta.addEventListener('input', function () { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; });
        bar.appendChild(at); bar.appendChild(ta); bar.appendChild(snd); bar.appendChild(fi); foot.appendChild(bar);
        at.addEventListener('click', function () { fi.click(); });
        fi.addEventListener('change', function () { var f = fi.files && fi.files[0]; fi.value = ''; if (f) sendFile(f); });
        snd.addEventListener('click', function () { var t = ta.value.trim(); if (t) post(t, snd); });
      }
      function post(body, btn) {
        if (S.busy) return; S.busy = true; if (btn) btn.disabled = true;
        return chatCall('disc_send', { channel: ph, post: pid, body: body, reply_to: S.reply ? S.reply.id : 0 }).then(function (r) {
          S.d.messages.push(r.message); S.d.count = r.count; setCount(r.count); S.reply = null; if (ta && body.indexOf('__media__') !== 0) ta.value = ''; if (ta) ta.style.height = 'auto';
          S.sig = ''; draw(); drawFoot(); list.scrollTop = list.scrollHeight; return true;
        }).catch(function (e) { toast((e && e.message) || 'Could not send.'); if (e && e.status === 403) load(true); return false; })
          .then(function (ok) { S.busy = false; if (btn) btn.disabled = false; return ok; });
      }
      /* photo, video or any file: uploaded to the group's own storage, then posted as a comment */
      function sendFile(f) {
        var gid = 'g:' + S.d.group.id, isImg = /^image\//.test(f.type || ''), vid = isVidF(f), kind = isImg ? 'image' : vid ? 'video' : 'file';
        var cap = ((window.zIsPremium && window.zIsPremium()) ? 150 : 30) * 1048576; if (f.size > cap) return toast(cap > 31e6 ? 'That file is too big. The limit is 150 MB.' : 'To send a file above 30 MB you have to subscribe to Zanply Premium');
        var cp = ta ? ta.value.trim() : '';
        var prep = isImg ? prepImage(f, upQ().side, upQ().q).then(function (r) { return { blob: r.blob, meta: { m: 'image/jpeg', w: r.w, h: r.h, n: 'photo.jpg' } }; }, function () { return { blob: f, meta: { m: f.type || 'image/jpeg', n: f.name || 'photo' } }; })
          : vid ? videoInfo(f).then(function (vi) { var mt = { m: f.type || 'video/mp4', n: f.name || 'video.mp4' }; if (vi) { if (vi.d) mt.d = Math.round(vi.d); if (vi.w) { mt.w = vi.w; mt.h = vi.h; } } return { blob: f, meta: mt }; })
            : Promise.resolve({ blob: f, meta: { m: f.type || 'application/octet-stream', n: f.name || 'file' } });
        toast('Sending ' + (kind === 'file' ? 'file' : kind) + '\u2026', true, 1800);
        prep.then(function (p) {
          p.meta.s = p.blob.size;
          return uploadMedia(gid, p.blob).then(function (up) {
            mediaCache[up.id] = Promise.resolve(new Blob([p.blob], { type: p.meta.m }));
            var body = '__media__' + JSON.stringify(Object.assign({ id: up.id, c: 1, k: kind }, p.meta, cp ? { t: cp } : {}));
            return post(body).then(function (ok) { if (ok && ta) ta.value = ''; });
          });
        }).catch(function (e) { toast((e && e.message) || 'Could not send that file.'); });
      }
      function decorate() {
        try {
          var g = S.d && S.d.group; if (!g || !g.id) return; var pg = page.closest && page.closest('.zpg'), hd = pg && pg.querySelector('.zpg-h'), hs = hd && hd.querySelector('span'); if (!hs) return;
          hs.textContent = g.name || 'Discussion';
          if (!hd.querySelector('.dgav')) { var av = mk('span', 'zav dgav'); av.style.cssText = 'width:34px;height:34px;font-size:15px;flex:none;margin:0 10px 0 2px'; try { setAv(av, { phone: 'g:' + g.id, name: g.name, group: true, photo_url: g.photo_url }); } catch (e) { av.textContent = Array.from(g.name || '#')[0]; } hs.parentNode.insertBefore(av, hs); }
          hs.style.cursor = 'pointer'; hs.onclick = function () { if (!S.d.member) return; var gc = chatOf('g:' + g.id) || { phone: 'g:' + g.id, name: g.name, group: true, photo_url: g.photo_url || '' }; while (overlays && overlays.length) closeOv(); setTimeout(function () { openThread(gc); }, 250); };
        } catch (e) {}
      }
      function load(silent) {
        return chatCall('disc_thread', { channel: ph, post: pid }).then(function (r) {
          S.err = ''; r.rx = r.rx || {}; var hadFoot = !!(S.d && S.d.member && S.d.canSend);
          S.d = r; setCount(r.count || 0); draw(); decorate(); if (hadFoot !== !!(r.member && r.canSend) || !foot.firstChild && r.member) drawFoot();
        }).catch(function (e) {
          if (silent && S.d) return;
          S.d = { member: false, canSend: false, messages: [], rx: {}, count: 0, group: {} }; S.sig = ''; list.innerHTML = '';
          list.appendChild(mk('div', 'dnote', (e && e.status === 404) ? 'This post or its discussion is no longer available.' : ((e && e.message) || 'Could not load the discussion.')));
        });
      }
      zOpenPage('Discussion', function (b) {
        page = b; b.classList.add('dpg'); list = mk('div', 'dlist'); foot = mk('div', 'dfoot'); b.appendChild(list); b.appendChild(foot);
        list.appendChild(mk('div', 'dnote', 'Loading\u2026'));
        load().then(function () { drawFoot(); decorate(); });
        S.timer = setInterval(function () { if (!b.isConnected) return clearInterval(S.timer); if (document.visibilityState === 'visible' && !S.busy) load(true); }, 3500);
      }, function () { clearInterval(S.timer); });
    }
    window.chDiscOpen = openDisc;

    /* ---- channel info: every feature in its own card ---- */
    var P_LINK = 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
      P_GADD = 'M8 10H5V7H3v3H0v2h3v3h2v-3h3zm10 1c1.66 0 2.99-1.34 2.99-3S19.66 5 18 5c-.32 0-.63.05-.91.14.57.81.9 1.79.9 2.86s-.34 2.04-.9 2.86c.28.09.59.14.91.14zm-5 0c1.66 0 2.99-1.34 2.99-3S14.66 5 13 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm6.62 2.16c.83.73 1.38 1.66 1.38 2.84v2h3v-2c0-1.54-2.37-2.49-4.38-2.84zM13 13c-2 0-6 1-6 3v2h12v-2c0-2-4-3-6-3z',
      P_OFF = 'M17 7h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1 0 1.43-.98 2.63-2.31 3l1.46 1.44C20.88 15.61 22 13.95 22 12c0-2.76-2.24-5-5-5zm-1 4h-2.19l2 2H16zM2 4.27l3.11 3.11C3.29 8.12 2 9.91 2 12c0 2.76 2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1 0-1.59 1.21-2.9 2.76-3.07L8.73 11H8v2h2.73L13 15.27V17h1.73l4.01 4L20 19.74 3.27 3z';
    function textRow(host, d, title, sub, fn, red) {
      var r = mk('button', 'zrow'); r.type = 'button'; r.innerHTML = ic(d) + '<span style="flex:1;min-width:0"></span>';
      r.lastChild.appendChild(mk('div', '', title)); if (sub) { var z = mk('div', '', sub); z.style.cssText = 'font-size:13px;color:var(--muted);margin-top:2px'; r.lastChild.appendChild(z); }
      if (red) r.style.color = '#ff5a5f'; r.addEventListener('click', fn); host.appendChild(r); return r;
    }
    /* page opened by "Link group": the two ways to get a discussion group */
    function linkPage(c, ph, done) {
      zOpenPage('Link group', function (b) {
        var wrap = mk('div'); wrap.style.padding = '0 14px 20px'; b.appendChild(wrap);
        var note = mk('div', '', 'Subscribers discuss each post in a linked group. Only members of that group can read and write comments.'); note.style.cssText = 'margin:16px 6px 0;font-size:14px;line-height:1.45;color:var(--muted)'; wrap.appendChild(note);
        var card = mk('div', 'chsec'); wrap.appendChild(card);
        textRow(card, P_LINK, 'Link existing group', 'Groups you own or manage as an admin', function () { pickGroup(c, ph, done); });
        textRow(card, P_GADD, 'Create new group', 'Start a new group and link it automatically', function () { createGroup(c, ph); });
      });
    }
    function pickGroup(c, ph, done) {
      zOpenPage('Link existing group', function (b) {
        var wrap = mk('div'); wrap.style.padding = '0 14px 20px'; b.appendChild(wrap);
        var box = mk('div', 'dnote', 'Loading\u2026'); wrap.appendChild(box);
        chatCall('channel_link_groups', { channel: ph }).then(function (r) {
          wrap.textContent = '';
          if (!r.groups.length) { var n = mk('div', 'dnote', 'You do not own or manage any group that can be linked yet.'); var nb = mk('button', '', 'Create new group'); nb.type = 'button'; nb.addEventListener('click', function () { createGroup(c, ph); }); n.appendChild(nb); wrap.appendChild(n); return; }
          var lab = mk('div', '', 'Your groups'); lab.style.cssText = 'margin:16px 6px 0;font-size:13px;color:var(--muted)'; wrap.appendChild(lab);
          var card = mk('div', 'chsec'); wrap.appendChild(card);
          r.groups.forEach(function (g) {
            var row = mk('button', 'zrow'); row.type = 'button'; var av = mk('span', 'zav'); av.style.cssText = 'width:42px;height:42px;font-size:18px;flex:none'; try { setAv(av, { phone: g.id, name: g.name, group: true, photo_url: g.photo_url }); } catch (e) { av.textContent = Array.from(g.name || '#')[0]; }
            var tx = mk('span'); tx.style.cssText = 'flex:1;min-width:0'; var t1 = mk('div', '', g.name); t1.style.cssText = 'font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'; var t2 = mk('div', '', fullNum(g.members) + (g.members === 1 ? ' member' : ' members') + (g.owner ? ' \u00B7 Owner' : ' \u00B7 Admin') + (('g:' + r.current) === g.id ? ' \u00B7 Linked now' : '')); t2.style.cssText = 'font-size:13px;color:var(--muted)'; tx.appendChild(t1); tx.appendChild(t2);
            row.appendChild(av); row.appendChild(tx);
            row.addEventListener('click', function () {
              zsheet('Link \u201C' + g.name + '\u201D to ' + (c.name || 'this channel') + '?', [['Link group', function () {
                chatCall('channel_link_set', { channel: ph, group: g.id }).then(function (x) {
                  c.linked = x.linked; CHI[ph] = c; dst(ph).linked = true; applyAll(ph); closeOv(); closeOv(); toast('Group linked. New posts appear in the group.', true); done();
                }).catch(function (e) { toast((e && e.message) || 'Could not link the group.'); });
              }]]);
            });
            card.appendChild(row);
          });
        }).catch(function (e) { box.textContent = (e && e.message) || 'Could not load your groups.'; });
      });
    }
    function createGroup(c, ph) {
      window.__linkAfterCreate = { ph: ph, at: Date.now() }; window.__linkFromBtn = true;
      try { openNewGroup(); } finally { window.__linkFromBtn = false; }
    }
    var _ong = window.openNewGroup;
    if (typeof _ong === 'function') { try { openNewGroup = function () { if (!window.__linkFromBtn) window.__linkAfterCreate = null; return _ong.apply(this, arguments); }; } catch (e) {} }
    var _ccL = chatCall;
    chatCall = function (a, p) {
      /* a message typed in the group while a post is being discussed is that post's comment (the server checks membership and rules again) */
      if (a === 'send' && p && p.disc) {
        var dd = p.disc;
        return _ccL.call(this, 'disc_send', { channel: dd.ch, post: dd.post, body: p.body, reply_to: dd.rp || 0 }).then(function (r) { if (r && r.message) { r.message.tp = dd.post; r.message.ch = dd.ch; try { var cx = window.__discCtx; if (cx && cx.post === dd.post) r.message.pq = { n: ((CHI[dd.ch] || chatOf(dd.ch) || {}).name || ''), t: cx.label || '' }; } catch (e) {} } return r; });
      }
      var q = _ccL.apply(this, arguments); if (a !== 'group_create') return q;
      return q.then(function (r) {
        var L = window.__linkAfterCreate;
        if (L && r && r.group && r.group.phone && Date.now() - L.at < 900000) {
          window.__linkAfterCreate = null;
          chatCall('channel_link_set', { channel: L.ph, group: r.group.phone }).then(function (x) { var c = CHI[L.ph]; if (c) { c.linked = x.linked; } dst(L.ph).linked = true; applyAll(L.ph); toast('Group created and linked to the channel', true); })
            .catch(function (e) { toast((e && e.message) || 'The group was created but could not be linked. Open the channel info to link it.'); });
        }
        return r;
      });
    };
    /* Patch 4: the channel post menu uses these. Same server actions as the channel info page; the server checks the "settings" permission again. */
    window.chPostLink = {
      can: function (ph) { var c = CHI[ph]; return !!(c && c.mine && c.can && c.can.settings); },
      linked: function (ph) { var c = CHI[ph]; return c ? !!c.linked : !!dst(ph).linked; },
      canUnlink: function (ph) { var c = CHI[ph]; return !!(c && c.linked && c.linked.canUnlink !== false && c.mine && c.can && c.can.settings); },
      add: function (ph) {
        var c = CHI[ph];
        if (!c || !(c.mine && c.can && c.can.settings)) { toast('Only the channel owner and admins who can change settings can link a discussion group.'); return; }
        if (c.linked) { toast('This channel already has a discussion group.'); return; }
        linkPage(c, ph, function () {});
      },
      remove: function (ph) {
        var c = CHI[ph], g = c && c.linked;
        if (!g) return;
        if (!window.chPostLink.canUnlink(ph)) { toast('Only the channel owner and admins who can change settings can remove the discussion group.'); return; }
        zsheet('Remove \u201C' + g.name + '\u201D as the discussion group? The group and its messages are not deleted. Only the Discuss buttons go away.', [['Remove group', function () {
          chatCall('channel_link_remove', { channel: ph }).then(function () {
            c.linked = null; CHI[ph] = c; try { chiSave(ph, c); } catch (e) {}
            dst(ph).linked = false; dsave(ph); applyAll(ph); toast('Group removed', true);
          }).catch(function (e) { toast((e && e.message) || 'Could not remove the group.'); });
        }]]);
      }
    };
    /* "w" is the channel info column: each block below is its own card, like Description */
    window.chDiscRows = function (w, c, ph, done) {
      function card() { var x = mk('div', 'chsec'); w.appendChild(x); return x; }
      var g = c.linked, canLink = !!(c.mine && c.can && c.can.settings);
      function openGroup() {
        if (!g.member) return toast('You are not a member of this group. Ask an admin to add you.');
        var gc = chatOf(g.id) || { phone: g.id, name: g.name, group: true, photo_url: g.photo_url || '' };
        while (overlays && overlays.length) closeOv(); setTimeout(function () { openThread(gc); }, 250);
      }
      function removeGroup() {
        zsheet('Remove \u201C' + g.name + '\u201D as the discussion group? Comments stay in the group, but the Discuss buttons go away.', [['Remove group', function () {
          chatCall('channel_link_remove', { channel: ph }).then(function () { c.linked = null; CHI[ph] = c; dst(ph).linked = false; applyAll(ph); toast('Group removed', true); done(); }).catch(function (e) { toast((e && e.message) || 'Could not remove the group.'); });
        }]]);
      }
      if (g) {
        var r = mk('button', 'zrow'); r.type = 'button'; var av = mk('span', 'zav'); av.style.cssText = 'width:40px;height:40px;font-size:17px;flex:none'; try { setAv(av, { phone: g.id, name: g.name, group: true, photo_url: g.photo_url }); } catch (e) { av.textContent = Array.from(g.name || '#')[0]; }
        var tx = mk('span'); tx.style.cssText = 'flex:1;min-width:0'; var a2 = mk('div', '', g.name); a2.style.cssText = 'font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'; tx.appendChild(a2); r.appendChild(av); r.appendChild(tx);
        /* admins get options (open / remove); everyone else just opens the group */
        r.addEventListener('click', function () { if (canLink && g.canUnlink) zsheet(g.name, [['Open group', openGroup], ['Remove group', removeGroup]]); else openGroup(); });
        card().appendChild(r);
      } else if (canLink) {
        textRow(card(), P_LINK, 'Link group', 'Let subscribers discuss your posts', function () { linkPage(c, ph, done); });
      }
    };
  })();


  /* ---------- Patch 3b: subscriber bar, one set of colours, edit pencil, public channel links ---------- */
  (function () {
    var sty = document.createElement('style');
    sty.textContent = [
      /* subscribers never get a message box: only owner and admins who may post keep it */
      '#threadView.chanview.chanro #comp.comp,#threadView.chanview.chanro .comp,#threadView.chanview.chanro #comp,#threadView.chanview.chanro #plusMenu,#threadView.chanview.chanro #emojiBox,#threadView.chanview.chanro #chGift,#threadView.chanview.chanro #chBell{display:none!important}',
      '#chRO{display:none!important}',
      '#chSubBar{display:none;margin:8px 12px calc(10px + env(safe-area-inset-bottom,0px));position:relative;z-index:6}#chSubBar.on{display:block}',
      '#chSubBar button,#chSubBar .ro{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;box-sizing:border-box;padding:13px 16px;border-radius:999px;font-size:16px;font-weight:700;font-family:inherit;border:1px solid color-mix(in srgb,var(--acc,#21c063) 45%,var(--border));background:color-mix(in srgb,var(--acc,#21c063) 14%,var(--card));color:var(--acc,#21c063)}',
      '#chSubBar .ro{font-weight:600}#chSubBar button:active{transform:scale(.98)}#chSubBar button:disabled{opacity:.6}#chSubBar svg{width:20px;height:20px;fill:currentColor;flex:none}',
      /* Subscribe, Forward, Share, Unsubscribe and the forward circles all share the app colour */
      '.chshare,#threadView.chanview #msgs .bub.media .mfwd{background:color-mix(in srgb,var(--acc,#21c063) 14%,var(--card))!important;color:var(--acc,#21c063)!important;border-color:color-mix(in srgb,var(--acc,#21c063) 45%,var(--border))!important}',
      '.chcard .ci,.chcard.out .ci{background:color-mix(in srgb,var(--acc,#21c063) 16%,transparent)!important;color:var(--acc,#21c063)!important}',
      '.chsm,.chsm:visited{color:#21c063!important;font-weight:800!important}:root[data-theme="light"] .chsm,:root[data-theme="light"] .chsm:visited{color:#0f9d4f!important}',
      /* picture button on the right, edit pencil at the top right of the info page */
      '.chcam{left:auto!important;right:-2px!important}',
      '.chedit{position:absolute;top:4px;right:10px;width:42px;height:42px;border-radius:50%;border:1px solid var(--border);background:var(--card);color:var(--text);display:flex;align-items:center;justify-content:center;padding:0;z-index:2}.chedit svg{width:22px;height:22px;fill:currentColor}.chedit:active{transform:scale(.92)}',
      /* Discuss button under a post */
      '.cdisc{border:1px solid color-mix(in srgb,var(--acc,#21c063) 40%,var(--border))!important;border-radius:12px!important;background:color-mix(in srgb,var(--acc,#21c063) 10%,transparent)!important;padding:10px 12px!important;margin-top:10px!important}'
    ].join('\n');
    document.head.appendChild(sty);

    var P_BELL = 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1z', P_INFO = 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2zm0-8h-2V7h2z', P_PEN = 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75z';
    function svg(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }
    var bar = null, mode = '';
    function ensureBar() {
      if (bar && bar.isConnected) return bar; var comp = $('comp'); if (!comp || !comp.parentNode) return null;
      bar = mk('div'); bar.id = 'chSubBar'; comp.parentNode.insertBefore(bar, comp); mode = ''; return bar;
    }
    function drawBar(m, ph, c) {
      bar.className = m ? 'on' : ''; mode = m; bar.textContent = '';
      if (m === 'ro') { var ro = mk('div', 'ro'); ro.innerHTML = svg(P_INFO) + '<span>This channel is read-only</span>'; bar.appendChild(ro); }
      if (m === 'sub') {
        var b = mk('button'); b.type = 'button'; b.innerHTML = svg(P_BELL) + '<span>Subscribe</span>'; bar.appendChild(b);
        b.addEventListener('click', function () {
          b.disabled = true;
          chatCall('channel_subscribe', { channel: ph, k: CHK[ph] || '' }).then(function (r) {
            c.subscribed = true; c.subscribers = r.subscribers; CHI[ph] = c; chiSave(ph, c);
            try { loadChats(); } catch (e) {} try { chanHeadStart(ph, true); } catch (e) {} try { chFooter('You have subscribed'); } catch (e) {} sync();
          }).catch(function (e) { b.disabled = false; toast((e && e.message) || 'Could not subscribe.'); });
        });
      }
    }
    function sync() {
      var tv = $('threadView'); if (!tv) return; var ph = openWith, on = tv.classList.contains('chanview') && /^c:/.test(ph || '');
      if (!ensureBar()) return;
      if (!on) { if (mode) { bar.className = ''; mode = ''; } return; }
      var c = CHI[ph] || chatOf(ph) || {}, m = '';
      if (tv.classList.contains('chanro')) { if (c.mine || c.subscribed) m = 'ro'; else if (c.subscribed === false) m = 'sub'; }
      if (m + '|' + ph + '|' + (c.subscribed ? 1 : 0) !== bar.getAttribute('data-k')) { bar.setAttribute('data-k', m + '|' + ph + '|' + (c.subscribed ? 1 : 0)); drawBar(m, ph, c); }
    }
    setInterval(sync, 500);

    window.chEditBtn = function (w, c, ph, done, canSet) {
      if (!canSet) return; w.style.position = 'relative';
      var b = mk('button', 'chedit'); b.type = 'button'; b.setAttribute('aria-label', 'Edit channel'); b.innerHTML = svg(P_PEN);
      b.addEventListener('click', function () { chSettings(ph, CHI[ph] || c, function () { done(); }); }); w.appendChild(b);
    };

    /* public link: /channel/<13 letters> */
    (function () {
      var m; try { m = location.pathname.match(/^\/channel\/([A-Za-z]{13})\/?$/); } catch (e) { return; } if (!m) return;
      var k = ''; try { k = new URLSearchParams(location.search).get('k') || ''; } catch (e) {} var tries = 0;
      var t = setInterval(function () {
        if (++tries > 80) return clearInterval(t);
        var av = $('appView'); if (!(getToken() && av && !av.classList.contains('hidden'))) return; clearInterval(t);
        try { history.replaceState(null, '', '/'); } catch (e) {}
        chatCall('channel_resolve', { slug: m[1] }).then(function (r) { openChanLink(r.id, k); }).catch(function (e) { toast((e && e.message) || 'This channel link does not work.'); });
      }, 500);
    })();
  })();

  /* ---------- Patch 3c: Discuss opens the real group chat; its message box then comments on that post ---------- */
  (function () {
    var CTX = null, RXS = {}, lastKey = '', bar = null;
    Object.defineProperty(window, '__discCtx', { get: function () { return CTX; } });
    var KINDS = { image: 'Photo', video: 'Video', file: 'File', poll: 'Poll', fwd: 'Forwarded post' };
    var sty = document.createElement('style');
    sty.textContent = [
      '#discCtx{display:none;margin:6px 10px 0;padding:0 0 0 12px;overflow:hidden;border-radius:14px;border:0;border-left:4px solid var(--acc,var(--accent,#21c063));background:var(--card);color:var(--text);font-size:13.5px;position:relative;z-index:7;transform:translateY(calc(-1*var(--dockH,0px)));box-shadow:0 1px 5px color-mix(in srgb,var(--text) 22%,transparent)}',
      '#discCtx.on{display:flex;align-items:stretch;gap:10px}#discCtx .t{flex:1;min-width:0;padding:8px 0;cursor:pointer}#discCtx b{display:block;color:var(--acc,#21c063);font-size:13px}#discCtx .p{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;opacity:.85;line-height:1.3;word-break:break-word}#discCtx .p svg{width:15px;height:15px;vertical-align:-3px;margin-right:5px;opacity:.8}#discCtx .th{flex:none;position:relative;width:64px;min-height:56px;background:rgba(127,127,127,.25);cursor:pointer;overflow:hidden}#discCtx .th img,#discCtx .th video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}#discCtx .x{border:0;background:rgba(0,0,0,.55);color:#fff;font-size:12px;line-height:1;width:24px;height:24px;border-radius:50%;padding:0;display:flex;align-items:center;justify-content:center}#discCtx .th .x{position:absolute;top:4px;right:4px}#discCtx .t+.x{align-self:center;margin:0 10px;background:transparent;color:inherit;font-size:18px;width:32px;height:32px}',
      '.cdact{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px}.cdact button{border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;border-radius:999px;padding:3px 10px;font-size:13px;font-weight:600;font-family:inherit}.cdact button.on{border-color:var(--acc,#21c063);background:color-mix(in srgb,var(--acc,#21c063) 18%,transparent)}.cdact button.cdr{color:var(--acc,#21c063);border-color:transparent;padding-left:4px;padding-right:6px}',
      '.dflash{animation:dfl 1.8s ease-out}@keyframes dfl{0%,45%{box-shadow:0 0 0 3px var(--acc,#21c063)}100%{box-shadow:0 0 0 0 transparent}}'
    ].join('\n');
    document.head.appendChild(sty);

    function ensureBar() { if (bar && bar.isConnected) return bar; var comp = $('comp'); if (!comp || !comp.parentNode) return null; bar = mk('div'); bar.id = 'discCtx'; comp.parentNode.insertBefore(bar, comp); return bar; }
    function chName(ph) { var n = ''; try { n = ((typeof CHI !== 'undefined' && CHI[ph]) || chatOf('c:' + ph) || chatOf(ph) || {}).name || ''; } catch (e) {} return n || 'Channel'; }
    function drawCtx() {
      if (!ensureBar()) return; bar.textContent = ''; if (!CTX) { bar.className = ''; return; } bar.className = 'on';
      var ICO = { image: 'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z', video: 'M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z', file: 'M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm1 7V3.5L19.5 9H15z' };
      var t = mk('div', 't'), p = mk('span', 'p'), kd = CTX.rp ? '' : CTX.kind;
      t.appendChild(mk('b', '', chName(CTX.ch)));
      if (kd && ICO[kd]) p.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + ICO[kd] + '"/></svg>';
      p.appendChild(document.createTextNode(CTX.rp ? CTX.rpText : CTX.label)); t.appendChild(p);
      var x = mk('button', 'x', '\u2715'); x.type = 'button'; x.setAttribute('aria-label', 'Stop commenting');
      x.addEventListener('click', function (e) { e.stopPropagation(); if (CTX && CTX.rp) { CTX.rp = 0; } else { CTX = null; } drawCtx(); });
      /* a tap on the text or the picture opens the post itself */
      function toPost() { if (CTX && window.chGoPost) window.chGoPost(CTX.ch, CTX.post); }
      t.addEventListener('click', toPost); bar.appendChild(t);
      if (CTX.th && !CTX.rp) {
        var th = mk('div', 'th'); th.setAttribute('role', 'button'); th.setAttribute('aria-label', 'Open the post'); th.addEventListener('click', toPost);
        var key = CTX.post; th.appendChild(x); bar.appendChild(th);
        if (window.zMediaThumb) window.zMediaThumb(CTX.th).then(function (u) {
          if (!CTX || CTX.post !== key || !th.isConnected) return;
          var el = document.createElement(CTX.th.k === 'video' ? 'video' : 'img');
          if (el.tagName === 'VIDEO') { el.muted = true; el.preload = 'metadata'; el.setAttribute('playsinline', ''); el.src = u + '#t=0.1'; } else { el.alt = ''; el.src = u; }
          th.insertBefore(el, th.firstChild);
        }).catch(function () {});
      } else bar.appendChild(x);
    }
    window.__discAfterQueue = function () { if (CTX && CTX.rp) { CTX.rp = 0; drawCtx(); } };

    function focusRoot(root) {
      var tries = 0, t = setInterval(function () {
        if (!CTX || ++tries > 130) { clearInterval(t); if (CTX && tries > 130) toast('The post card is far back in this group. Keep scrolling up to find it.'); return; }
        var el = document.querySelector('#msgs .bub[data-id="' + root + '"]');
        if (!el) { try { fetchMsgs(); } catch (e) {} return; } /* a big group loads 200 messages per request: keep asking until the card has arrived */
        clearInterval(t);
        try { el.scrollIntoView({ block: 'center' }); } catch (e) {} el.classList.remove('dflash'); void el.offsetWidth; el.classList.add('dflash'); setTimeout(function () { el.classList.remove('dflash'); }, 1900);
      }, 300);
    }
    /* Discuss / Comments: members land in the linked group chat itself; everyone else gets the join note */
    window.chDiscGo = function (ph, pid) {
      if (!ph || !pid) return;
      chatCall('disc_thread', { channel: ph, post: pid }).then(function (r) {
        if (!r.member) return window.chDiscOpen(ph, pid);
        var g = 'g:' + r.group.id, p = r.post || {};
        CTX = { ch: ph, post: pid, g: g, rp: 0, rpName: '', rpText: '', label: p.t || KINDS[p.k] || 'Channel post', kind: p.k, th: p.th || null, opened: openWith === g };
        drawCtx(); try { window.chanDiscMerge(ph, { dc: (function () { var o = {}; o[pid] = r.count || 0; return o; })() }); } catch (e) {}
        if (openWith === g) { focusRoot(r.root); return; }
        var gc = chatOf(g) || { phone: g, name: r.group.name, group: true, photo_url: r.group.photo_url || '' };
        while (overlays && overlays.length) closeOv();
        setTimeout(function () { openThread(gc); setTimeout(function () { drawCtx(); focusRoot(r.root); }, 300); }, 250);
      }).catch(function (e) { toast((e && e.message) || 'Could not open the discussion.'); });
    };
    /* the context ends when you leave the group */
    setInterval(function () {
      if (CTX) { if (openWith === CTX.g) CTX.opened = true; else if (CTX.opened) CTX = null; }
      var k = CTX ? CTX.g + CTX.post + CTX.rp : ''; if (k !== lastKey) { lastKey = k; drawCtx(); }
    }, 600);

    /* reactions + reply on every comment shown in the group */
    function paintRx(chips, mid) {
      var d = RXS[mid] || { c: {}, m: '' }; chips.textContent = '';
      Object.keys(d.c).forEach(function (e) {
        if (!d.c[e]) return; var b = mk('button', d.m === e ? 'on' : '', e + ' ' + shortNum(d.c[e])); b.type = 'button';
        b.addEventListener('click', function () { react(mid, d.m === e ? '' : e); }); chips.appendChild(b);
      });
    }
    function paintAll(mid) { Array.prototype.forEach.call(document.querySelectorAll('.cdrx[data-mid="' + mid + '"]'), function (c) { paintRx(c, mid); }); }
    function react(mid, emoji) {
      var d = RXS[mid] || (RXS[mid] = { c: {}, m: '' }), old = d.m; if (old === emoji) return;
      if (old) d.c[old] = Math.max(0, (d.c[old] || 1) - 1); if (emoji) d.c[emoji] = (d.c[emoji] || 0) + 1; d.m = emoji; paintAll(mid);
      chatCall('disc_react', { msg: mid, emoji: emoji }).then(function (r) { if (r && r.rx) { RXS[mid] = r.rx; paintAll(mid); } }).catch(function (e) { toast((e && e.message) || 'Could not react.'); });
    }
    window.chDiscActs = function (b, m) {
      RXS[m.id] = m.rx || RXS[m.id] || { c: {}, m: '' };
      var act = mk('div', 'cdact'), chips = mk('span'); chips.className = 'cdrx'; chips.setAttribute('data-mid', m.id); chips.style.display = 'contents'; act.appendChild(chips); paintRx(chips, m.id);
      var rb = mk('button', 'cdr', 'React'); rb.type = 'button';
      rb.addEventListener('click', function (e) { e.stopPropagation(); if (window.chReact && window.chReact.pick) window.chReact.pick(function (em) { react(m.id, em); }); });
      var pb = mk('button', 'cdr', 'Reply'); pb.type = 'button';
      pb.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!CTX || CTX.post !== m.tp) { if (!m.ch) return toast('Open the post\u2019s discussion from the channel to reply.'); CTX = { ch: m.ch, post: m.tp, g: openWith, rp: 0, label: 'Channel post', opened: true }; }
        CTX.rp = m.id; CTX.rpName = m.mine ? 'yourself' : (m.from || 'member'); CTX.rpText = String(previewOf(m.body) || '').replace(/\s+/g, ' ').slice(0, 70); drawCtx();
        try { $('msgInput').focus(); } catch (er) {}
      });
      act.appendChild(rb); act.appendChild(pb); b.appendChild(act);
    };
    /* keep reactions and the count of the post you are discussing fresh: every time the group is refreshed (a push from the server, or the 5 s timer) */
    var lastRef = 0;
    function refresh() {
      if (!CTX || openWith !== CTX.g || document.hidden || Date.now() - lastRef < 900) return; lastRef = Date.now(); var c = CTX;
      chatCall('disc_thread', { channel: c.ch, post: c.post }).then(function (r) {
        if (!r.member) return; Object.keys(r.rx || {}).forEach(function (id) { RXS[id] = r.rx[id]; paintAll(id); });
        var o = {}; o[c.post] = r.count || 0; try { window.chanDiscMerge(c.ch, { dc: o }); } catch (e) {}
      }).catch(function () {});
    }
    setInterval(refresh, 5000);
    var _fm = window.fetchMsgs; if (typeof _fm === 'function') { try { fetchMsgs = function () { var r = _fm.apply(this, arguments); try { refresh(); } catch (e) {} return r; }; } catch (e) {} }
  })();
  try { renderChats(); } catch (e) {}
})();

/* ===== channel design: header bell + verified badge, banner, formatted posts, views, share, gift, admin tools ===== */
/* Zanply channel design: header bell + verified badge, banner, formatted posts, views, share, gift and bell */
(function () {
  var tv = document.getElementById('threadView'), msgs = document.getElementById('msgs'), inp = document.getElementById('msgInput'), comp = document.getElementById('comp');
  if (!tv || !msgs || !comp) return;
  var ph0 = inp ? inp.getAttribute('placeholder') : 'Message', banner, ro, gift, bell, hbell, srch, pollB, nameEl = document.getElementById('thName');
  var I = {
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4l6 6-6 6"/><path d="M21 10H9a6 6 0 0 0-6 6v3"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M12 5C7 5 2.7 8.1 1 12.5 2.7 16.9 7 20 12 20s9.3-3.1 11-7.5C21.3 8.1 17 5 12 5zm0 12.5a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>',
    ck: '<svg viewBox="0 0 24 24" fill="none" stroke="#06140c" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 16V11a6 6 0 1 0-12 0v5l-2 2h16zM10 21h4"/></svg>',
    bellOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 16V11a6 6 0 0 0-9.3-5M6 11v5l-2 2h14M10 21h4M3 3l18 18"/></svg>',
    poll: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 20V10M12 20V4M19 20v-7"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 7h-2.2A3 3 0 0 0 12 4.8 3 3 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3h18V8a1 1 0 0 0-1-1zM9 7a1 1 0 1 1 2 0v0H9zm4 0a1 1 0 1 1 2 0h-2zM4 13v7a1 1 0 0 0 1 1h6v-8zm9 0v8h6a1 1 0 0 0 1-1v-7z"/></svg>',
    ver: '<svg viewBox="0 0 24 24" fill="#1877F2"><path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/></svg>'
  };
  function st() { try { return window.chanUI.state(window.__chPh); } catch (e) { return { name: '', verified: false, muted: false, mine: false, can: {} }; } }
  function short(n) { n = +n || 0; var u = [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']]; for (var i = 0; i < u.length; i++) if (n >= u[i][0]) return (Math.floor(n / u[i][0] * 10) / 10 + '').replace(/\.0$/, '') + u[i][1]; return '' + n; }
  function btn(id, cls, html, label) { var b = document.createElement('button'); b.type = 'button'; b.id = id; if (cls) b.className = cls; b.setAttribute('aria-label', label); b.innerHTML = html; return b; }
  function build() {
    if (banner) return;
    banner = document.createElement('div'); banner.id = 'chBanner';
    banner.innerHTML = '<span class="mi">\uD83D\uDCE2</span><div class="tx"><b>Channel Announcement</b><span></span></div><button class="vw" type="button">View</button><button class="cl" type="button" aria-label="Close">\u2715</button>';
    var head = tv.querySelector('.th-head'); head.parentNode.insertBefore(banner, head.nextSibling);
    banner.querySelector('.cl').onclick = function () { var m = dis(); m[window.__chPh] = curFull; try { localStorage.setItem('zaply_chban', JSON.stringify(m)); } catch (e) {} banner.classList.add('off'); };
    banner.querySelector('.vw').onclick = function () {
      var o = document.createElement('div'); o.className = 'chov'; var c = document.createElement('div'); var h = document.createElement('b'); h.textContent = 'Channel Announcement'; h.style.cssText = 'display:block;margin-bottom:8px;color:var(--acc,#21c063)';
      var t = document.createElement('div'); t.textContent = curFull; t.style.cssText = 'font-size:16px;line-height:1.5'; c.appendChild(h); c.appendChild(t); o.appendChild(c); o.onclick = function () { o.remove(); }; document.body.appendChild(o);
    };
    ro = document.createElement('div'); ro.id = 'chRO'; ro.textContent = '\u24D8  This channel is read-only.'; comp.parentNode.insertBefore(ro, comp);
    srch = btn('chSearch', 'ic ghost', I.search, 'Search'); srch.onclick = searchPosts;
    pollB = btn('chPollB', 'ic ghost', I.poll, 'Create poll'); pollB.onclick = newPoll; pollB.style.display = 'none';
    hbell = btn('chHBell', 'ic ghost', I.bell, 'Notifications'); var ib = document.getElementById('thInfoBtn'); ib.parentNode.insertBefore(pollB, ib); ib.parentNode.insertBefore(srch, ib); ib.parentNode.insertBefore(hbell, ib);
    hbell.onclick = function () { try { notifSheet(window.__chPh); } catch (e) {} };
  }
  var curFull = '';
  function dis() { try { return JSON.parse(localStorage.getItem('zaply_chban') || '{}') || {}; } catch (e) { return {}; } }
  function paintBell() { var m = st().muted ? '1' : '0'; [hbell, bell].forEach(function (x) { if (x && x.getAttribute('data-m') !== m) { x.setAttribute('data-m', m); x.innerHTML = m === '1' ? I.bellOff : I.bell; x.setAttribute('aria-pressed', m === '1' ? 'true' : 'false'); x.setAttribute('aria-label', m === '1' ? 'Unmute notifications' : 'Mute notifications'); x.title = m === '1' ? 'Unmute' : 'Mute'; } }); }
  function dayLabel(t) {
    if (window.chDayLabel) return window.chDayLabel(t);
    var d = new Date(t), n = new Date(); if (isNaN(d)) return 'Today';
    if (d.toDateString() === n.toDateString()) return 'Today';
    var y = new Date(n); y.setDate(n.getDate() - 1); if (d.toDateString() === y.toDateString()) return 'Yesterday';
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function postText(b) {
    var raw = b.getAttribute('data-raw'); if (raw != null && raw.indexOf('__') !== 0) return raw;
    var cap = b.querySelector('.mcap'); if (cap && !b.querySelector('.chbody')) return (cap.textContent || '').trim();
    return plainText(b);
  }
  function plainText(b) { var c = b.cloneNode(true); Array.prototype.forEach.call(c.querySelectorAll('small,.crx,.chph,.chshare,.chft,.chlearn,.chlp,.chsm'), function (x) { x.remove(); }); return (c.textContent || '').trim(); }
  function linkify(d, str) {
    str.split(/(https?:\/\/[^\s<>"']+)/).forEach(function (p) {
      if (!p) return;
      if (/^https?:\/\//.test(p)) {
        var m = p.match(/^(.*?)([.,;:!?)\]]*)$/), u = m[1], tail = m[2], a = document.createElement('a');
        a.className = 'chlink'; a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = u; a.onclick = function (e) { e.stopPropagation(); };
        d.appendChild(a); if (tail) d.appendChild(document.createTextNode(tail));
      } else d.appendChild(document.createTextNode(p));
    });
  }
  /* plain, **bold**, *italic*, "- " bullets, checklists, emojis and clickable links: used by posts and by media captions */
  function fmtLines(body, lines, titleFirst) {
    var multi = lines.filter(function (l) { return l.trim(); }).length > 1, first = true;
    lines.forEach(function (l) {
      if (!l.trim()) return; var d = document.createElement('div');
      var m = l.match(/^\s*(?:\u2705|\u2611\uFE0F?|\u2714\uFE0F?)\s*(.*)$/);
      if (m) { d.className = 'chck'; var i = document.createElement('i'); i.innerHTML = I.ck; var sp = document.createElement('span'); sp.textContent = m[1]; d.appendChild(i); d.appendChild(sp); }
      else {
        var tx = l.trim(), bl = /^[-\u2022]\s+/.test(tx); if (bl) { tx = tx.replace(/^[-\u2022]\s+/, ''); d.className = 'chbul'; d.appendChild(document.createTextNode('\u2022 ')); }
        tx.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/).forEach(function (part) {
          if (!part) return; var m2 = part.match(/^\*\*([^*]+)\*\*$/), m3 = part.match(/^\*([^*\s][^*]*)\*$/);
          if (m2) { var st = document.createElement('strong'); st.textContent = m2[1]; d.appendChild(st); } else if (m3) { var em = document.createElement('em'); em.textContent = m3[1]; d.appendChild(em); } else linkify(d, part);
        });
        if (first && multi && titleFirst && !bl) d.className = 'chtitle';
      }
      first = false; body.appendChild(d);
    });
  }
  function captionFmt(b) {
    var c = b.querySelector('.mcap'); if (!c || c.getAttribute('data-fmt')) return; c.setAttribute('data-fmt', '1');
    var text = c.textContent || ''; c.setAttribute('data-raw', text); c.textContent = ''; c.style.whiteSpace = 'normal'; fmtLines(c, text.split(/\n/), false);
  }
  /* rich link preview (title, description, picture) for the first link in a post or caption */
  var LP = {};
  function firstUrl(b) {
    var raw = b.getAttribute('data-raw') || ''; if (raw.indexOf('__') === 0) return '';
    if (!raw) { var c = b.querySelector('.mcap'); raw = c ? (c.getAttribute('data-raw') || '') : ''; }
    var m = raw.match(/https?:\/\/[^\s<>"']+/); return m ? m[0].replace(/[.,;:!?)\]]+$/, '') : '';
  }
  function lpCard(b) {
    if (b.getAttribute('data-lp')) return; var u = firstUrl(b);
    if (!u) { if (b.getAttribute('data-raw') != null || b.querySelector('.mcap[data-fmt]')) b.setAttribute('data-lp', '0'); return; }
    b.setAttribute('data-lp', '1');
    (LP[u] || (LP[u] = window.chanUI.api('link_preview', { url: u }).then(function (r) { return r && r.p; }).catch(function () { return null; }))).then(function (p) {
      if (!p || !p.t || !b.isConnected || b.querySelector('.chlp')) return;
      var a = document.createElement('a'); a.className = 'chlp'; a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.onclick = function (e) { e.stopPropagation(); };
      if (p.i) { var im = document.createElement('img'); im.className = 'chlp-i'; im.alt = ''; im.loading = 'lazy'; im.referrerPolicy = 'no-referrer'; im.onerror = function () { im.remove(); }; im.src = p.i; a.appendChild(im); }
      var tx = document.createElement('div'); tx.className = 'chlp-t';
      [['chlp-s', p.s], ['chlp-h', p.t], ['chlp-d', p.d]].forEach(function (x) { if (x[1]) { var e = document.createElement('div'); e.className = x[0]; e.textContent = x[1]; tx.appendChild(e); } });
      a.appendChild(tx); var ref = b.querySelector('.chft') || b.querySelector('small'); if (ref && ref.parentNode === b) b.insertBefore(a, ref); else b.appendChild(a);
      var ln = b.querySelector('.chlearn'); if (ln) ln.remove();
    });
  }
  function format(b) {
    if (b.getAttribute('data-fmt')) return; b.setAttribute('data-fmt', '1');
    if (b.className.indexOf('media') > -1 || b.className.indexOf('loc') > -1 || b.className.indexOf('game') > -1 || b.className.indexOf('stk') > -1 || b.className.indexOf('callb') > -1) return;
    var tn = null; Array.prototype.forEach.call(b.childNodes, function (n) { if (n.nodeType === 3 && !tn) tn = n; }); if (!tn) return;
    var text0 = tn.nodeValue || ''; if (text0.indexOf('__poll__') === 0) { b.setAttribute('data-raw', text0); var pb = document.createElement('div'); pb.className = 'chpoll'; b.replaceChild(pb, tn); paintPoll(b); return; }
    var text = tn.nodeValue || '', lines = text.split(/\n/); b.setAttribute('data-raw', text); var BIG = 8000, trunc = text.length > BIG; if (trunc) { var cutAt = text.lastIndexOf('\n', BIG); if (cutAt < BIG / 2) cutAt = BIG; lines = text.slice(0, cutAt).split(/\n/); } var edMark = b.getAttribute('data-ed') === '1'; var _l = lines, body = document.createElement('div'); body.className = 'chbody'; body.style.whiteSpace = 'normal';
    fmtLines(body, lines, true); if (trunc) body.setAttribute('data-more', '1');
    if (edMark) { var ed = document.createElement('span'); ed.className = 'ched'; ed.textContent = 'edited'; body.appendChild(ed); }
    b.replaceChild(body, tn);
    var u = text.match(/https?:\/\/[^\s<>"']+/);
    if (u) { var a = document.createElement('a'); a.className = 'chlearn'; a.href = u[0]; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Learn More \u2192'; b.appendChild(a); }
  }

  /* posts longer than 15 lines show 15 lines and a green See more; very long ones draw the rest only when opened */
  function expandBig(b, body) {
    var full = b.getAttribute('data-raw') || '', ed0 = body.querySelector('.ched'), ls = full.split(/\n/), i = 0, CH = 300; body.setAttribute('data-more', '0'); body.textContent = '';
    (function step() { if (!body.isConnected) return; fmtLines(body, ls.slice(i, i + CH), true); i += CH; if (i < ls.length) setTimeout(step, 16); else if (ed0) body.appendChild(ed0); })();
  }
  function clampText(b) {
    var body = b.querySelector('.chbody') || b.querySelector('.mcap'); if (!body || body.getAttribute('data-cl')) return;
    if (!body.clientHeight) return;
    var cs = getComputedStyle(body), lh = parseFloat(cs.lineHeight); if (!(lh > 0)) lh = (parseFloat(cs.fontSize) || 16) * 1.45;
    var max = Math.round(lh * 15);
    if (body.getAttribute('data-more') !== '1' && body.scrollHeight <= max + lh * 1.5) { body.setAttribute('data-cl', '0'); return; }
    body.setAttribute('data-cl', '1'); body.classList.add('chclamp'); body.style.maxHeight = max + 'px';
    var sm = document.createElement('button'); sm.type = 'button'; sm.className = 'chsm'; sm.textContent = 'Read more';
    sm.onclick = function (e) {
      e.stopPropagation(); var open = !body.classList.contains('chopen');
      if (open && body.getAttribute('data-more') === '1') expandBig(b, body);
      body.classList.toggle('chopen', open); body.style.maxHeight = open ? 'none' : max + 'px'; sm.textContent = open ? 'Read less' : 'Read more';
    };
    body.parentNode.insertBefore(sm, body.nextSibling);
  }
  function sheet(build) { var o = document.createElement('div'), oc = null; o.className = 'chov'; var c = document.createElement('div'); c.className = 'chsheet'; o.appendChild(c); function shut() { o.remove(); if (oc) oc(); } o.onclick = function (e) { if (e.target === o) shut(); }; build(c, shut, function (f) { oc = f; }); document.body.appendChild(o); }
  /* same drop-down as the group menu; `item()` calls inside `build` become its rows */
  function ddSheet(build) {
    var old = document.getElementById('zdd'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'zdd';
    build(d, function () { d.remove(); }, function () {});
    Array.prototype.forEach.call(d.querySelectorAll('button'), function (b) {
      var f = b.onclick; b.onclick = function (ev) { ev.stopPropagation(); return f && f.call(this, ev); };
      if (/^(Delete post|Remove)/.test(b.textContent)) b.classList.add('dng');
    });
    /* added after the tap that opened it has finished, so the page's outside-click closer does not remove it at once */
    setTimeout(function () {
      document.body.appendChild(d);
      try { var hd = document.querySelector('#threadView .th-head'); if (hd) d.style.top = Math.max(0, hd.getBoundingClientRect().bottom - 8) + 'px'; } catch (e) {}
    }, 0);
  }
  function item(c, label, fn) { var x = document.createElement('button'); x.type = 'button'; x.textContent = label; x.onclick = fn; c.appendChild(x); }
  function kick() { if (!pend) { pend = true; requestAnimationFrame(run); } }
  var PV = {};
  function pollData(b) { var r = b.getAttribute('data-raw') || ''; try { return JSON.parse(r.slice(8)); } catch (e) { return null; } }
  function paintPoll(b) {
    var box = b.querySelector('.chpoll'), d = pollData(b); if (!box || !d) return; var id = b.getAttribute('data-id'), v = PV[id] || { c: [0, 0, 0, 0], m: -1 }, tot = v.c.reduce(function (a, x) { return a + x; }, 0);
    var sig = JSON.stringify(v); if (box.getAttribute('data-s') === sig) return; box.setAttribute('data-s', sig); box.textContent = '';
    var q = document.createElement('div'); q.className = 'chtitle'; q.textContent = '\uD83D\uDCCA ' + (d.q || 'Poll'); box.appendChild(q);
    (d.o || []).slice(0, 4).forEach(function (o, i) {
      var pc = tot ? Math.round(v.c[i] * 100 / tot) : 0, r = document.createElement('button'); r.type = 'button'; r.className = 'chopt' + (v.m === i ? ' on' : '');
      var bar = document.createElement('i'); bar.style.width = pc + '%'; var l = document.createElement('span'); l.textContent = o; var n = document.createElement('b'); n.textContent = pc + '%';
      r.appendChild(bar); r.appendChild(l); r.appendChild(n); r.onclick = function (e) { e.stopPropagation(); vote(b, id, i); }; box.appendChild(r);
    });
    var f = document.createElement('div'); f.className = 'chpf'; f.textContent = tot + (tot === 1 ? ' vote' : ' votes'); box.appendChild(f);
  }
  function vote(b, id, i) {
    var v = PV[id] || (PV[id] = { c: [0, 0, 0, 0], m: -1 }); var old = JSON.stringify(v);
    if (v.m === i) return; if (v.m > -1) v.c[v.m] = Math.max(0, v.c[v.m] - 1); v.c[i]++; v.m = i; paintPoll(b);
    window.chanUI.api('channel_vote', { post: Number(id), opt: i }).then(function (r) { if (r && r.pv) { PV[id] = r.pv; paintPoll(b); } }).catch(function (e) { PV[id] = JSON.parse(old); paintPoll(b); alert((e && e.message) || 'Could not vote.'); });
  }
  window.chanPollMerge = function (map) { Object.keys(map || {}).forEach(function (id) { PV[id] = map[id]; var b = msgs.querySelector('.bub[data-id="' + id + '"]'); if (b) paintPoll(b); }); };
  function newPoll() {
    sheet(function (c, close) {
      function inp2(ph) { var t = document.createElement('input'); t.placeholder = ph; t.maxLength = 80; t.style.cssText = 'width:100%;border:1px solid var(--border);border-radius:12px;background:transparent;color:inherit;font:inherit;padding:12px;margin:4px 0'; c.appendChild(t); return t; }
      var q = inp2('Question'), os = [inp2('Option 1'), inp2('Option 2'), inp2('Option 3 (optional)'), inp2('Option 4 (optional)')];
      item(c, 'Publish poll', function () {
        var o = os.map(function (x) { return x.value.trim(); }).filter(Boolean), qq = q.value.trim(); if (!qq || o.length < 2) { alert('Add a question and at least 2 options.'); return; }
        window.chanUI.api('send', { to: window.__chPh, body: '__poll__' + JSON.stringify({ q: qq, o: o }) }).then(function () { close(); try { window.chanUI.refresh(); } catch (e) {} }).catch(function (e) { alert((e && e.message) || 'Could not publish.'); });
      });
      item(c, 'Cancel', close);
    });
  }
  function applyEdit(id, body, edited) {
    var b = msgs.querySelector('.bub[data-id="' + id + '"]'); if (!b) return;
    var special = /^__(media|album)__/.test(body || ''), wasMedia = b.className.indexOf('media') > -1 || !!b.querySelector('.chal');
    if (special || wasMedia) { try { if (window.chRerender) window.chRerender(id, body, edited); } catch (e) {} return; }
    if (b.getAttribute('data-raw') === body) return;
    var old = b.querySelector('.chbody'); if (!old) return; var lk = b.querySelector('.chlearn'); if (lk) lk.remove(); var lp0 = b.querySelector('.chlp'); if (lp0) lp0.remove(); b.removeAttribute('data-lp');
    var sm0 = b.querySelector('.chsm'); if (sm0) sm0.remove();
    b.replaceChild(document.createTextNode(body), old); b.removeAttribute('data-fmt'); if (edited) b.setAttribute('data-ed', '1'); format(b);
  }
  window.chanSync = function (r) {
    if (r.pin !== undefined) window.__chPinId = r.pin || 0;
    try { if (window.chPatch2) window.chPatch2.sync(r); } catch (e) {}
    (r.noedit || []).forEach(function (id) { (window.__chNoEdit = window.__chNoEdit || {})[id] = 1; });
    (r.nodel || []).forEach(function (id) { (window.__chNoDel = window.__chNoDel || {})[id] = 1; });
    try { window.chanUI.perm(r); } catch (e) {}
    Object.keys(r.upd || {}).forEach(function (id) { applyEdit(id, r.upd[id].body, r.upd[id].edited); });
    (r.gone || []).forEach(function (id) { var el = msgs.querySelector('.bub[data-id="' + id + '"]'); if (el) el.remove(); });
    kick();
  };
  var popAnchor = null;
  var PI = {
    edit: '<path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>',
    pin: '<path d="M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z"/>',
    copy: '<path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>',
    ann: '<path d="M3 10v4a1 1 0 0 0 1 1h2l5 4V5L6 9H4a1 1 0 0 0-1 1zm13.5 2A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/>',
    del: '<path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>',
    link: '<path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/>',
    unlink: '<path d="M17 7h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1 0 1.43-.98 2.63-2.31 3l1.46 1.44C20.88 15.61 22 13.95 22 12c0-2.76-2.24-5-5-5zm-1 4h-2.19l2 2H16zM2 4.27l3.11 3.11C3.29 8.12 2 9.91 2 12c0 2.76 2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1 0-1.59 1.21-2.9 2.76-3.07L8.73 11H8v2h2.73L13 15.27V17h1.73l4.01 4L20 19.74 3.27 3z"/>'
  };
  function popItem(c, icon, label, fn, danger) {
    var x = document.createElement('button'); x.type = 'button'; if (danger) x.className = 'dng';
    x.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">' + PI[icon] + '</svg><span></span>'; x.lastChild.textContent = label; x.onclick = function (e) { e.stopPropagation(); fn(e); }; c.appendChild(x);
  }
  function popOut(e) { var o = document.getElementById('zpm'); if (o && !o.contains(e.target) && !(e.target.closest && e.target.closest('.chmore'))) closePop(); }
  function popKey(e) { if (e.key === 'Escape') closePop(); }
  function closePop() {
    var o = document.getElementById('zpm'); if (o) o.remove(); popAnchor = null;
    document.removeEventListener('pointerdown', popOut, true); document.removeEventListener('keydown', popKey, true); window.removeEventListener('resize', closePop);
    var m = document.getElementById('msgs'); if (m) m.removeEventListener('scroll', closePop);
  }
  /* a small menu that opens right at the post's \u22EF button */
  function popMenu(anchor, build) {
    if (document.getElementById('zpm')) { var same = popAnchor === anchor; closePop(); if (same) return; }
    popAnchor = anchor;
    var d = document.createElement('div'); d.id = 'zpm'; d.setAttribute('role', 'menu'); build(d, closePop);
    d.style.visibility = 'hidden'; document.body.appendChild(d);
    var r = anchor.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight, w = d.offsetWidth, h = d.offsetHeight;
    var left = Math.min(Math.max(8, r.right - w), vw - w - 8), top = r.bottom + 6;
    if (top + h > vh - 8) { var up = r.top - h - 6; top = up >= 8 ? up : Math.max(8, vh - h - 8); d.style.transformOrigin = 'bottom right'; }
    d.style.left = left + 'px'; d.style.top = top + 'px'; d.style.maxHeight = (vh - 16) + 'px'; d.style.visibility = '';
    setTimeout(function () { if (!document.getElementById('zpm')) return; document.addEventListener('pointerdown', popOut, true); document.addEventListener('keydown', popKey, true); window.addEventListener('resize', closePop); var m = document.getElementById('msgs'); if (m) m.addEventListener('scroll', closePop, { passive: true }); }, 0);
  }
  function copyOut(t) {
    t = t || ''; if (!t) { window.chanUI.toast('Nothing to copy'); return; }
    function fb() { try { var a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); window.chanUI.toast('Copied', true); } catch (e) { window.chanUI.toast('Could not copy'); } }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { window.chanUI.toast('Copied', true); }).catch(fb); else fb();
  }
  function postAsAnn(b, ph) {
    var t = postText(b).trim(); if (!t) { window.chanUI.toast('This post has no text to use as an announcement.'); return; }
    var lines = t.split(/\n+/), first = lines[0].replace(/\s+/g, ' ').trim(), title = first.slice(0, 80), body = lines.length > 1 ? lines.slice(1).join('\n').trim() : (first.length > 80 ? first : '');
    try { window.chPatch2.annSet(ph, title, body.slice(0, 1000)); } catch (e) { window.chanUI.toast('Could not post the announcement.'); }
  }
  function delPost(b, id) {
    sheet(function (c, close) {
      var t = document.createElement('div'); t.className = 'chnt'; t.textContent = 'Delete this post?'; c.appendChild(t);
      var n = document.createElement('div'); n.className = 'chns'; n.textContent = 'It is deleted for everyone and removed from the server, together with its reactions, views, votes, pictures, files and its discussion thread. This cannot be undone.'; c.appendChild(n);
      item(c, 'Delete for everyone', function () { close(); doDelPost(b, id); }); c.lastChild.style.color = '#ff5a5f';
      item(c, 'Cancel', close);
    });
  }
  function doDelPost(b, id) {
    window.chanUI.api('channel_post_delete', { post: Number(id) }).then(function () { b.remove(); if (String(window.__chPinId) === String(id)) { window.__chPinId = 0; try { window.chPatch2.pinned(window.__chPh, 0); } catch (e) {} } kick(); }).catch(function (e) { window.chanUI.toast((e && e.message) || 'Could not delete.'); });
  }
  /* what the long-press top bar may do with a channel post: the same rights as the post menu, nothing more */
  window.chSel = {
    can: function (id) { var S = st(), cn = (S && S.can) || {}, adm = !!(S && S.mine); return { pin: adm && !!cn.pin, del: adm && !!cn.delete && !(window.__chNoDel && window.__chNoDel[id]), pinned: String(window.__chPinId) === String(id) }; },
    pin: function (id) {
      var b = document.querySelector('#msgs .bub[data-id="' + id + '"]'), pinned = String(window.__chPinId) === String(id);
      window.chanUI.api('channel_post_pin', { post: Number(id), pin: !pinned }).then(function (r) { window.__chPinId = r.pin || 0; if (banner) banner.classList.remove('off'); try { window.chPatch2.pinned(window.__chPh, r.pin || 0, b); } catch (e) {} kick(); window.chanUI.toast(pinned ? 'Unpinned' : 'Pinned', true); }).catch(function (e) { window.chanUI.toast((e && e.message) || 'Could not pin.'); });
    },
    del: function (id) { var b = document.querySelector('#msgs .bub[data-id="' + id + '"]'); if (b) delPost(b, id); }
  };
  /* post menu (admins only; each row only when this admin may do it): Edit post, Pin / Unpin post, Copy text, Post as announcement, Add / Remove discussion group, Delete post */
  function postMenu(b, S, anchor) {
    var id = b.getAttribute('data-id'), pinned = String(window.__chPinId) === String(id), noEd = !!(window.__chNoEdit && window.__chNoEdit[id]), noDl = !!(window.__chNoDel && window.__chNoDel[id]), cn = (S && S.can) || {}, ph = window.__chPh, PL = window.chPostLink, canLink = false, isLinked = false, rawB = '';
    if (!(S && S.mine)) return;
    try { canLink = !!(PL && PL.can(ph)); isLinked = !!(PL && PL.linked(ph)); } catch (e) {}
    try { rawB = window.chPostBody ? String(window.chPostBody(id) || '') : ''; } catch (e) {}
    var fixed = /^__(poll|fwd|game|loc)__/.test(rawB);
    popMenu(anchor || b.querySelector('.chmore') || b, function (c, close) {
      if (cn.edit && !noEd && !fixed && !b.querySelector('.chpoll')) popItem(c, 'edit', 'Edit post', function () { close(); editPost(b, id); });
      if (cn.pin) popItem(c, 'pin', pinned ? 'Unpin post' : 'Pin post', function () { close(); window.chanUI.api('channel_post_pin', { post: Number(id), pin: !pinned }).then(function (r) { window.__chPinId = r.pin || 0; if (banner) banner.classList.remove('off'); try { window.chPatch2.pinned(window.__chPh, r.pin || 0, b); } catch (e) {} kick(); }).catch(function (e) { alert((e && e.message) || 'Could not pin.'); }); });
      if (postText(b).trim()) popItem(c, 'copy', 'Copy text', function () { close(); copyOut(postText(b)); });
      if (cn.announce) popItem(c, 'ann', 'Post as announcement', function () { close(); postAsAnn(b, ph); });
      if (canLink && !isLinked) popItem(c, 'link', 'Add discussion group', function () { close(); PL.add(ph); });
      if (isLinked && cn.edit && !noEd && window.chPostComments) { var cOff = window.chPostComments.off(ph, id); popItem(c, 'cmt', cOff ? 'Turn on comments' : 'Turn off comments', function () { close(); window.chPostComments.set(ph, id, !cOff); }); }
      if (cn.delete && !noDl) popItem(c, 'del', 'Delete post', function () { close(); delPost(b, id); }, true);
    });
  }
  window.chanSearch = function () { searchPosts(); };
  function searchPosts() {
    sheet(function (c, close, onClose) {
      var t = document.createElement('input'); t.type = 'search'; t.placeholder = 'Search this channel'; t.style.cssText = 'width:100%;border:1px solid var(--border);border-radius:12px;background:transparent;color:inherit;font:inherit;padding:12px;margin:4px 0'; c.appendChild(t);
      var n = document.createElement('div'); n.style.cssText = 'padding:6px 4px;opacity:.7;font-size:14px'; c.appendChild(n);
      function show() { var q = t.value.trim().toLowerCase(), hit = 0, all = msgs.querySelectorAll('.bub'); Array.prototype.forEach.call(all, function (b) { var ok = !q || postText(b).toLowerCase().indexOf(q) > -1; b.style.display = ok ? '' : 'none'; if (ok && q) hit++; }); n.textContent = q ? (hit ? hit + (hit === 1 ? ' post found' : ' posts found') : 'No posts found') : ''; }
      t.oninput = show; onClose(function () { t.value = ''; show(); });
      item(c, 'Done', close); setTimeout(function () { t.focus(); }, 50);
    });
  }

  /* ---- Patch 7: admin composer tools (preview, drafts, silent posts) and notification settings ---- */
  var tools = null, silent = false, draftT = 0, draftSrvT = 0, draftFor = '', draftSaved = '';
  function isAdminView() { return tv.classList.contains('chanview') && !tv.classList.contains('chanro') && !!st().mine; }
  function dKey(ph) { return 'zaply_chdraft_' + ph; }
  function lsRead(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lsWrite(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function buildTools() { /* the Preview, Save draft, Schedule and Silent strip was removed */ }
  function paintTools() {
    if (!tools) return; var v = inp.value || '', has = !!v.trim();
    var pv = tools.querySelector('[data-a=pv]'), dr = tools.querySelector('[data-a=dr]'), si = tools.querySelector('[data-a=si]'), ds = tools.querySelector('.chds');
    var sc = tools.querySelector('[data-a=sc]'), S8 = st(); sc.style.display = (S8.can && S8.can.schedule && S8.can.post) ? '' : 'none'; sc.disabled = !has;
    pv.disabled = !has; dr.disabled = !has; si.setAttribute('aria-pressed', silent ? 'true' : 'false'); si.textContent = silent ? 'Silent on' : 'Silent';
    ds.textContent = (draftSaved && draftSaved === v) ? 'Draft saved' : '';
  }
  function toolsTick() { if (tools) tools.classList.remove('on'); }
  function saveDraft(explicit) {
    var ph = window.__chPh; if (!ph || !isAdminView()) return; var v = (inp.value || '').slice(0, 2000), keep = v.trim() ? v : '';
    lsWrite(dKey(ph), keep); draftSaved = keep; clearTimeout(draftSrvT);
    function push() { window.chanUI.api('channel_draft_set', { channel: ph, body: keep }).then(function () { if (explicit) window.chanUI.toast(keep ? 'Draft saved' : 'Draft cleared', true); }).catch(function () { if (explicit) window.chanUI.toast('Saved on this phone. Could not reach the server.'); }); }
    if (explicit) push(); else draftSrvT = setTimeout(push, 1500);
    paintTools();
  }
  function restoreDraft(ph) {
    function put(v) { inp.value = v; draftSaved = v; try { inp.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} paintTools(); }
    setTimeout(function () {
      if (window.__chPh !== ph || !isAdminView() || (inp.value || '').trim()) return;
      var loc = lsRead(dKey(ph)); if (loc) put(loc);
      window.chanUI.api('channel_draft_get', { channel: ph }).then(function (r) { if (window.__chPh !== ph || (inp.value || '').trim() || !r || !r.draft) return; put(r.draft); }).catch(function () {});
    }, 450);
  }
  /* Patch 8: schedule the text in the box as a post that goes out later (needs the "schedule" permission; the server checks it again when the post is published) */
  function schedulePost() {
    var v = (inp.value || '').trim(), ph = window.__chPh; if (!v) { window.chanUI.toast('Write something to schedule.'); return; }
    function loc(dt) { function p(n) { return ('0' + n).slice(-2); } return dt.getFullYear() + '-' + p(dt.getMonth() + 1) + '-' + p(dt.getDate()) + 'T' + p(dt.getHours()) + ':' + p(dt.getMinutes()); }
    sheet(function (c, close) {
      var t = document.createElement('div'); t.className = 'chnt'; t.textContent = 'Schedule post'; c.appendChild(t);
      var d = document.createElement('input'); d.type = 'datetime-local'; d.style.cssText = 'width:100%;border:1px solid var(--border);border-radius:12px;background:transparent;color:inherit;font:inherit;padding:12px;margin:6px 0';
      var def = new Date(Date.now() + 3600000); def.setSeconds(0, 0); d.value = loc(def); d.min = loc(new Date(Date.now() + 60000)); c.appendChild(d);
      var n = document.createElement('div'); n.className = 'chns'; n.textContent = silent ? 'Silent: no notification when it goes out.' : 'Subscribers get a notification when it goes out.'; c.appendChild(n);
      item(c, 'Schedule', function () {
        var at = new Date(d.value).getTime(); if (!at || at < Date.now() + 25000) { window.chanUI.toast('Pick a time at least a minute from now.'); return; }
        window.chanUI.api('channel_sched_add', { channel: ph, body: v, at: at, silent: silent }).then(function () {
          close(); inp.value = ''; try { inp.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} window.chanUI.toast('Scheduled for ' + new Date(at).toLocaleString(), true);
        }).catch(function (e) { window.chanUI.toast((e && e.message) || 'Could not schedule this post.'); });
      });
      item(c, 'Cancel', close);
    });
  }
  function previewPost() {
    var v = (inp.value || '').trim(); if (!v) { window.chanUI.toast('Write something to preview.'); return; } var S = st();
    sheet(function (c, close) {
      c.classList.add('chprevw');
      var hd = document.createElement('div'); hd.className = 'chpvh'; var n = document.createElement('b'); n.textContent = S.name || 'Channel'; hd.appendChild(n);
      if (S.verified) { var vv = document.createElement('span'); vv.className = 'chvf'; vv.innerHTML = I.ver; hd.appendChild(vv); }
      c.appendChild(hd);
      var sm = document.createElement('div'); sm.className = 'chpvs'; sm.textContent = silent ? 'Preview: this is how subscribers will see the post. Silent, so no notification.' : 'Preview: this is how subscribers will see the post.'; c.appendChild(sm);
      var b = document.createElement('div'); b.className = 'bub chpvb'; b.appendChild(document.createTextNode(v)); c.appendChild(b); format(b); try { lpCard(b); } catch (e) {}
      item(c, 'Publish', function () { close(); var sbn = document.getElementById('btnSendMsg'); if (sbn) sbn.click(); });
      item(c, 'Keep editing', close);
    });
  }
  function notifSheet(ph) {
    ph = ph || window.__chPh; if (!ph) return; var n0 = window.chanUI.notif(ph);
    if (!n0.subscribed) { window.chanUI.toast('Subscribe to the channel first.'); return; }
    sheet(function (c, close) {
      var t = document.createElement('div'); t.className = 'chnt'; t.textContent = 'Notifications'; c.appendChild(t);
      var sub = document.createElement('div'); sub.className = 'chns'; c.appendChild(sub);
      var opts = [['All posts', 'off'], ['Mute for 8 hours', 8], ['Mute for 1 week', 168], ['Mute always', 'always']], btns = [];
      function current() { var m = window.chanUI.notif(ph); if (!m.muted) return 'off'; var left = m.until ? m.until - Date.now() : 0; if (!m.until || left > 400 * 864e5) return 'always'; return left <= 9 * 3600000 ? 8 : 168; }
      function paint() {
        var m = window.chanUI.notif(ph), cur = current();
        sub.textContent = !m.muted ? 'On: you get a notification for every new post.' : (m.until && m.until < Date.now() + 400 * 864e5 ? 'Muted until ' + new Date(m.until).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }) + '.' : 'Muted until you turn it back on.');
        btns.forEach(function (x) { x.b.textContent = (x.v === cur ? '\u25CF  ' : '\u25CB  ') + x.l; });
        pv.textContent = 'Show post preview in notifications: ' + (m.noPreview ? 'Off' : 'On');
      }
      var pv = document.createElement('button'); pv.type = 'button';
      opts.forEach(function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.onclick = function () {
          window.chanUI.muteMode(ph, o[1]).then(function () { paintBell(); paint(); window.chanUI.toast(o[1] === 'off' ? 'Notifications on' : 'Channel muted', true); }).catch(function (e) { window.chanUI.toast((e && e.message) || 'Could not change this.'); });
        }; c.appendChild(b); btns.push({ b: b, v: o[1], l: o[0] });
      });
      c.appendChild(pv);
      pv.onclick = function () { var m = window.chanUI.notif(ph); window.chanUI.preview(ph, !!m.noPreview).then(paint).catch(function (e) { window.chanUI.toast((e && e.message) || 'Could not change this.'); }); };
      if (n0.perm === 'default') item(c, 'Allow notifications on this device', function () { window.chanUI.allowNotif().then(function (p) { window.chanUI.toast(p === 'granted' ? 'Notifications allowed' : 'Notifications are blocked on this device'); close(); }); });
      else if (n0.perm === 'denied') { var dn = document.createElement('div'); dn.className = 'chns'; dn.textContent = 'Notifications are blocked for this device. Turn them on in your phone or browser settings.'; c.appendChild(dn); }
      item(c, 'Done', close); paint();
    });
  }
  window.chanNotif = function (ph) { notifSheet(ph); };
  function editPost(b, id) {
    var ph = window.__chPh, raw = ''; try { raw = window.chPostBody ? window.chPostBody(id) : ''; } catch (e) {}
    var kind = 'text', meta = null, album = null, text = raw;
    if (raw.indexOf('__media__') === 0) { try { meta = JSON.parse(raw.slice(9)); kind = 'media'; text = String(meta.t || ''); } catch (e) { meta = null; } if (!meta) { alert('This post cannot be edited here.'); return; } }
    else if (raw.indexOf('__album__') === 0) { try { album = JSON.parse(raw.slice(9)); kind = 'album'; text = String(album.t || ''); } catch (e) { album = null; } if (!album) { alert('This post cannot be edited here.'); return; } }
    else if (/^__[a-z]+__/.test(raw)) { alert('This kind of post cannot be edited.'); return; }
    else if (!raw) text = b.getAttribute('data-raw') || plainText(b);
    function attLabel(m) { var k = m && m.k; return k === 'image' ? '\uD83D\uDCF7 Photo' : k === 'video' ? '\uD83C\uDFAC Video' : k === 'audio' ? '\uD83C\uDFB5 Audio' : '\uD83D\uDCCE ' + ((m && m.n) || 'File'); }
    sheet(function (c, close) {
      var hd = document.createElement('div'); hd.className = 'chnt'; hd.textContent = 'Edit post'; c.appendChild(hd);
      var file = null, removed = false, busy = false, att = document.createElement('div'); att.className = 'chea'; c.appendChild(att);
      var pick = document.createElement('input'); pick.type = 'file'; pick.style.display = 'none'; c.appendChild(pick);
      pick.onchange = function () { var f = pick.files && pick.files[0]; pick.value = ''; if (f) { file = f; removed = false; paint(); } };
      var t = document.createElement('textarea'); t.className = 'chet'; t.placeholder = (kind === 'text' && !file) ? 'Write your post' : 'Add a caption'; t.value = text; c.appendChild(t);
      function btn1(label, fn) { var x = document.createElement('button'); x.type = 'button'; x.textContent = label; x.onclick = fn; return x; }
      function paint() {
        att.textContent = '';
        if (kind === 'album') { var n = document.createElement('div'); n.className = 'chns'; n.textContent = '\uD83D\uDDBC ' + ((album.i || []).length) + ' photos. The photos stay the same; you can edit the caption.'; att.appendChild(n); return; }
        var has = (kind === 'media' && !removed) || !!file, nm = document.createElement('div'); nm.className = 'chen';
        nm.textContent = file ? '\uD83D\uDCCE New: ' + file.name : (has ? attLabel(meta) : 'No picture, video or file'); att.appendChild(nm);
        att.appendChild(btn1(has ? 'Change file' : 'Add picture, video or file', function () { pick.click(); }));
        if (has) att.appendChild(btn1('Remove', function () { file = null; removed = true; paint(); }));
        t.placeholder = has ? 'Add a caption' : 'Write your post';
      }
      paint();
      item(c, 'Save', function () {
        if (busy) return; var cap = t.value.trim(), hasMedia = (kind === 'media' && !removed) || !!file, sv = c.querySelector('.chsv');
        if (!hasMedia && kind !== 'album' && !cap) { window.chanUI.toast('A post cannot be empty.'); return; }
        busy = true; sv.disabled = true; sv.textContent = file ? 'Uploading\u2026' : 'Saving\u2026';
        var step;
        if (file) step = window.chUploadForEdit(ph, file).then(function (u) { var m = u.meta; if (cap) m.t = cap; return '__media__' + JSON.stringify(m); });
        else if (kind === 'media' && !removed) { var m2 = Object.assign({}, meta); if (cap) m2.t = cap; else delete m2.t; step = Promise.resolve('__media__' + JSON.stringify(m2)); }
        else if (kind === 'album') { var a2 = Object.assign({}, album); a2.t = cap; step = Promise.resolve('__album__' + JSON.stringify(a2)); }
        else step = Promise.resolve(cap);
        step.then(function (nb) { return window.chanUI.api('channel_post_edit', { post: Number(id), body: nb }).then(function (r) { return (r && r.body) || nb; }); })
          .then(function (nb) { close(); if (kind === 'text' && nb.indexOf('__') !== 0) applyEdit(id, nb, true); else try { window.chRerender(id, nb, true); } catch (e) {} })
          .catch(function (e) { busy = false; sv.disabled = false; sv.textContent = 'Save'; alert((e && e.message) || 'Could not save.'); });
      });
      c.lastChild.className = 'chsv';
      item(c, 'Cancel', close);
    });
  }
  var camEl = document.getElementById('btnCamera'), camMark = null;
  function camOut() { if (camEl && camEl.parentNode) { if (!camMark) camMark = document.createComment('cam'); camEl.parentNode.insertBefore(camMark, camEl); camEl.remove(); } }
  function camBack() { if (camEl && !camEl.parentNode && camMark && camMark.parentNode) { camMark.parentNode.insertBefore(camEl, camMark); camMark.remove(); camMark = null; } }
  function enhance() {
    if (!tv.classList.contains('chanview')) { draftFor = ''; silent = false; window.__chSilentNext = false; if (tools) tools.classList.remove('on'); return; } build(); camOut(); toolsTick();
    var S = st(), name = (nameEl && nameEl.getAttribute('data-n')) || (nameEl ? nameEl.textContent : '') || S.name || 'Channel', first = msgs.querySelector('.bub');
    if (nameEl) { var cur = nameEl.querySelector('.chvf'); if (S.verified && !cur) { var v = document.createElement('span'); v.className = 'chvf'; v.innerHTML = I.ver; nameEl.appendChild(v); } else if (!S.verified && cur) cur.remove(); }
    paintBell(); var pd = S.mine ? 'flex' : 'none'; if (pollB.style.display !== pd) pollB.style.display = pd;
    if (inp) { if (inp.getAttribute('placeholder') !== 'Broadcast a message\u2026') inp.setAttribute('placeholder', 'Broadcast a message\u2026'); var ro2 = tv.classList.contains('chanro'); if (inp.disabled !== ro2) inp.disabled = ro2; }
    var day = first ? dayLabel(+first.getAttribute('data-at')) : 'Today'; if (msgs.getAttribute('data-day') !== day) msgs.setAttribute('data-day', day);
    var pinId = window.__chPinId || 0, pb = pinId ? msgs.querySelector('.bub[data-id="' + pinId + '"]') : null;
    if (!!pb === banner.classList.contains('nopin')) banner.classList.toggle('nopin', !pb);
    if (pb) {
      curFull = plainText(pb); var sp = banner.querySelector('.tx span'), nt = curFull.slice(0, 90) || 'Pinned post'; if (sp.textContent !== nt) sp.textContent = nt;
      var hide = dis()[window.__chPh] === curFull; if (hide !== banner.classList.contains('off')) banner.classList.toggle('off', hide);
    }
    var key = name + '|' + (S.verified ? 1 : 0) + '|' + (S.mine ? 1 : 0);
    Array.prototype.forEach.call(msgs.querySelectorAll('.bub'), function (b) {
      format(b); captionFmt(b); clampText(b);
      var mf = b.querySelector('.mfwd'); if (mf && !mf.getAttribute('data-ic')) { mf.setAttribute('data-ic', '1'); mf.innerHTML = I.share; }
      var pk = key + '|' + (String(b.getAttribute('data-id')) === String(window.__chPinId) ? 'p' : '');
      if (b.getAttribute('data-chv') !== pk) {
        b.setAttribute('data-chv', pk);
        var old = b.querySelector('.chph'); if (old) old.remove();
        var h = document.createElement('div'); h.className = 'chph'; var n = document.createElement('b'); n.textContent = name; h.appendChild(n);
        if (S.verified) { var vv = document.createElement('span'); vv.className = 'chvf'; vv.innerHTML = I.ver; h.appendChild(vv); }
        var a = document.createElement('span'); a.className = 'adm'; a.textContent = 'Admin'; h.appendChild(a);
        if (pk.slice(-1) === 'p') { var pn = document.createElement('span'); pn.textContent = '\uD83D\uDCCC'; pn.style.marginLeft = '4px'; n.after(pn); }
        if (S.mine) { var mo = btn('', 'chmore', '\u22EF', 'Post options'); mo.onclick = function (e) { e.stopPropagation(); postMenu(b, S, mo); }; h.appendChild(mo); }
        b.insertBefore(h, b.firstChild);
      }
      var shOld = b.querySelector('.chshare'); if (shOld && S.noFwd && !S.mine) shOld.remove();
      if (!b.querySelector('.chshare') && !(S.noFwd && !S.mine)) {
        var sh = btn('', 'chshare', I.share, 'Share'); sh.onclick = function (e) { e.stopPropagation(); try { if (window.chFwd && window.chFwd.open(b)) return; } catch (x) {} var tx = plainText(b); try { if (navigator.share) navigator.share({ title: name, text: tx }); else if (navigator.clipboard) navigator.clipboard.writeText(tx); } catch (x) {} }; b.appendChild(sh);
      }
      var sm = b.querySelector('small'), rx = b.querySelector('.crx'), ft = b.querySelector('.chft');
      if (sm && !ft) { ft = document.createElement('div'); ft.className = 'chft'; b.insertBefore(ft, sm); if (rx) ft.appendChild(rx); ft.appendChild(sm); }
      else if (ft && rx && rx.parentNode !== ft) ft.insertBefore(rx, ft.firstChild);
      lpCard(b);
      var vw = b.getAttribute('data-views'); if (sm && vw != null) { var e = sm.querySelector('.chvw'); if (!e) { e = document.createElement('span'); e.className = 'chvw'; sm.insertBefore(e, sm.firstChild); } var lab = I.eye + short(vw); if (e.getAttribute('data-l') !== lab) { e.setAttribute('data-l', lab); e.innerHTML = lab; } }
    });
  }
  function off() { camBack(); try { if (tools) tools.classList.remove('on'); draftFor = ''; silent = false; window.__chSilentNext = false; } catch (e) {} if (inp) { if (inp.getAttribute('placeholder') !== ph0) inp.setAttribute('placeholder', ph0); if (inp.disabled) inp.disabled = false; } if (banner && banner.classList.contains('off')) banner.classList.remove('off'); }
  var cfg = { attributes: true, attributeFilter: ['class'], childList: true, subtree: true }, pend = false, obs;
  function run() {
    pend = false; obs.disconnect();
    try { if (tv.classList.contains('chanview')) enhance(); else off(); } catch (e) {}
    obs.observe(tv, cfg);
  }
  obs = new MutationObserver(function () { if (!pend) { pend = true; requestAnimationFrame(run); } });
  obs.observe(tv, cfg);
  window.chanViewsMerge = function (map) {
    Object.keys(map || {}).forEach(function (id) { var el = msgs.querySelector('.bub[data-id="' + id + '"]'); if (el) el.setAttribute('data-views', String(map[id])); });
    if (!pend) { pend = true; requestAnimationFrame(run); }
  };
  document.addEventListener('chaninfo', function () { if (!pend) { pend = true; requestAnimationFrame(run); } });
})();

/* ===== channel side data kept on the device ===== */
/* Channel side data (views, reactions, poll results, edits, deleted posts, who may edit or delete) is kept on the device next to the posts,
   so a channel looks the same offline as it did the last time it was online. */
(function () {
  var KEY = 'zaply_cs_', MAXN = 250, orig = null, mem = {}, dirty = {}, tm = 0;
  function load(ph) { try { var o = JSON.parse(localStorage.getItem(KEY + ph) || 'null'); if (o && typeof o === 'object') { ['rx', 'vw', 'pv', 'upd'].forEach(function (k) { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; }); ['gone', 'ne', 'nd'].forEach(function (k) { if (!Array.isArray(o[k])) o[k] = []; }); return o; } } catch (e) {} return { rx: {}, vw: {}, pv: {}, upd: {}, gone: [], ne: [], nd: [] }; }
  function st(ph) { return mem[ph] || (mem[ph] = load(ph)); }
  function trim(map) { var k = Object.keys(map); if (k.length <= MAXN) return; k.sort(function (a, b) { return Number(a) - Number(b); }).slice(0, k.length - MAXN).forEach(function (x) { delete map[x]; }); }
  function flush() {
    tm = 0;
    Object.keys(dirty).forEach(function (ph) {
      var s = mem[ph]; if (!s) return;
      ['rx', 'vw', 'pv', 'upd'].forEach(function (k) { trim(s[k]); }); ['gone', 'ne', 'nd'].forEach(function (k) { if (s[k].length > MAXN) s[k] = s[k].slice(-MAXN); });
      try { localStorage.setItem(KEY + ph, JSON.stringify(s)); } catch (e) {}
    });
    dirty = {};
  }
  function mark(ph) { dirty[ph] = 1; if (!tm) tm = setTimeout(flush, 400); }
  function addAll(arr, ids) { (ids || []).forEach(function (i) { i = Number(i); if (i && arr.indexOf(i) < 0) arr.push(i); }); }
  function put(ph, kind, map) { if (!ph || !map) return; var s = st(ph); Object.keys(map).forEach(function (id) { s[kind][id] = map[id]; }); mark(ph); }
  function install() {
    if (orig) return true;
    if (!(window.chanRxMerge && window.chanViewsMerge && window.chanPollMerge && window.chanSync)) return false;
    orig = { rx: window.chanRxMerge, vw: window.chanViewsMerge, pv: window.chanPollMerge, sy: window.chanSync };
    window.chanRxMerge = function (m) { put(window.__chPh, 'rx', m); return orig.rx.apply(this, arguments); };
    window.chanViewsMerge = function (m) { put(window.__chPh, 'vw', m); return orig.vw.apply(this, arguments); };
    window.chanPollMerge = function (m) { put(window.__chPh, 'pv', m); return orig.pv.apply(this, arguments); };
    window.chanSync = function (r) {
      var ph = window.__chPh;
      if (ph && r) { var s = st(ph); put(ph, 'upd', r.upd); addAll(s.gone, r.gone); addAll(s.ne, r.noedit); addAll(s.nd, r.nodel); mark(ph); }
      var v = orig.sy.apply(this, arguments);
      if (ph && r && r.can) { try { window.__chiSaveCur(ph); } catch (e) {} }
      return v;
    };
    return true;
  }
  /* called when the saved posts of a channel are on screen */
  window.chanReplay = function (ph) {
    if (!ph || !install()) return; var s = st(ph);
    try { if (Object.keys(s.rx).length) orig.rx(s.rx); } catch (e) {}
    try { if (Object.keys(s.vw).length) orig.vw(s.vw); } catch (e) {}
    try { if (Object.keys(s.pv).length) orig.pv(s.pv); } catch (e) {}
    try { orig.sy({ upd: s.upd, gone: s.gone, noedit: s.ne, nodel: s.nd }); } catch (e) {}
  };
  install(); window.addEventListener('load', install);
  window.addEventListener('pagehide', function () { if (tm) { clearTimeout(tm); flush(); } });
  document.addEventListener('visibilitychange', function () { if (document.hidden && tm) { clearTimeout(tm); flush(); } });
})();
