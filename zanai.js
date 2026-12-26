/* zanai.js - Zanply AI: the AI tab, the Zanply AI page and the "Create image" (AI image) sheet with its styles.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zZanaiBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== zanai styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zZanaiCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZZANAI_CSS = [
String.raw`#aiImg{width:100%;border-radius:12px;display:block}
    #aiPrev.hidden{display:none}
    #aiView{z-index:10}`,
String.raw`.ai{padding:16px;display:flex;flex-direction:column;gap:14px;overflow-y:auto}
    .ai-hero{display:flex;gap:14px;align-items:center}
    .ai-ico{width:52px;height:52px;border-radius:16px;background:linear-gradient(135deg,var(--accent),#a855f7);color:#fff;display:flex;align-items:center;justify-content:center;flex:none}
    .ai-hero h2{margin:0;font-size:19px}
    .ai-hero p{margin:2px 0 0;color:var(--muted);font-size:13.5px;line-height:1.4}
    .ai-card{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:12px 14px}
    .ai-card label{display:block;font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}
    .ai-card textarea{width:100%;border:none;outline:none;background:transparent;color:var(--text);font:inherit;font-size:16px;line-height:1.45;resize:none;padding:8px 0 0;margin:0;box-sizing:border-box;border-radius:0}
    .ai-count{text-align:right;font-size:12px;color:var(--muted)}
    .ai-lbl{font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin:2px 0 -6px}
    .ai-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
    .ai-chips::-webkit-scrollbar{display:none}
    .ai-chips button{flex:none;width:auto;border-radius:999px;padding:8px 14px;font-size:13.5px}
    .ai-skel{aspect-ratio:1;width:100%;border-radius:16px;border:1px solid var(--border);background:linear-gradient(110deg,var(--card) 30%,var(--border) 50%,var(--card) 70%);background-size:200% 100%;animation:aisk 1.2s linear infinite}
    .ai-skel.hidden{display:none}
    @keyframes aisk{to{background-position:-200% 0}}
    .ai-res{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:10px}
    .ai-note{display:flex;gap:10px;align-items:flex-start;color:var(--muted);font-size:12.5px;line-height:1.5;padding:2px 2px 8px}
    .ai-note svg{flex:none;margin-top:1px}`
];
function zZanaiCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-zanai', n); s.textContent = ZZANAI_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== zanai code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 2 (was lines 3656-3688 of the main script) ---------- */
    var aiBlob, aiStyle;
    function closeAi() { $('aiView').classList.add('hidden'); }
    function aiCount() { $('aiCount').textContent = $('aiPrompt').value.length + ' / 300'; }
    function openAi() {
      aiBlob = null; aiStyle = ''; $('aiPrompt').value = ''; aiCount();
      Array.prototype.forEach.call($('aiChips').children, function (c) { c.classList.remove('active'); });
      $('aiPrev').classList.add('hidden'); $('aiLoad').classList.add('hidden'); $('aiGo').textContent = 'Create image'; $('aiGo').disabled = false;
      pushOv(closeAi); $('aiView').classList.remove('hidden'); setTimeout(function () { $('aiPrompt').focus(); }, 120);
    }
    function zZanaiBind1() {
        /* AI images */
      aiBlob = null;
      aiStyle = '';
      $('aiPrompt').addEventListener('input', aiCount);
      $('aiChips').addEventListener('click', function (e) {
      var c = e.target.closest('button'); if (!c) return;
      var on = !c.classList.contains('active');
      Array.prototype.forEach.call($('aiChips').children, function (x) { x.classList.remove('active'); });
      if (on) c.classList.add('active'); aiStyle = on ? c.getAttribute('data-s') : '';
    });
      $('aiGo').addEventListener('click', function () {
      var pr = $('aiPrompt').value.trim(); if (!pr) return toast('Describe the image first');
      var full = aiStyle ? pr + ', ' + aiStyle : pr;
      var ctl = window.AbortController ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, 60000) : 0, go = $('aiGo');
      go.disabled = true; go.textContent = 'Creating\u2026'; $('aiPrev').classList.add('hidden'); $('aiLoad').classList.remove('hidden'); aiBlob = null;
      fetch('https://image.pollinations.ai/prompt/' + encodeURIComponent(full) + '?width=768&height=768&nologo=true&seed=' + Math.floor(Math.random() * 1e6), ctl ? { signal: ctl.signal } : {})
        .then(function (r) { if (!r.ok) throw new Error('bad'); return r.blob(); })
        .then(function (b) { if (!/^image\//.test(b.type)) throw new Error('bad'); aiBlob = b; $('aiImg').src = URL.createObjectURL(b); $('aiPrev').classList.remove('hidden'); })
        .catch(function () { toast('Couldn\u2019t create the image. Try again in a moment.'); })
        .then(function () { clearTimeout(t); $('aiLoad').classList.add('hidden'); go.disabled = false; go.textContent = aiBlob ? 'Try again' : 'Create image'; });
    });
      $('aiSend').addEventListener('click', function () {
      var chat = openWith, blob = aiBlob; if (!blob || !chat) return;
      closeOv();
      prepImage(blob, 1024, 0.85).then(function (r) { return sendMedia(chat, 'image', r.blob, { m: 'image/jpeg', w: r.w, h: r.h, n: 'ai-image.jpg', ai: 1 }); })
        .catch(function () { toast('Could not send the image'); });
    });
    }

    /* ---------- part 2 of 2 (was lines 4165-4165 of the main script) ---------- */
    function zZanaiBind2() {
      $('tabAi').addEventListener('click', function () { zOpenPage('Zanply AI', function (b) { zempty(b, 'Zanply AI is coming soon.'); }); });
    }

/* ---------- Screen markup ----------
   The HTML of this feature's screens. index.html calls zZanaiHtml(n) at the exact place each screen sits in the page,
   and the markup is written there while the page is being parsed, so the page is built exactly as before. */
var ZZANAI_HTML = [
/* aiView */ String.raw`<div id="aiView" class="th hidden"><div class="th-head"><button class="pgback" aria-label="Back"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg></button><b>AI images</b></div><div class="pg ai"><div class="ai-hero"><div class="ai-ico"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9L12 2zm7 11l.9 2.6 2.6.9-2.6.9L19 20l-.9-2.6-2.6-.9 2.6-.9L19 13zM5 14l.7 2 2 .7-2 .7L5 19.4l-.7-2-2-.7 2-.7L5 14z"/></svg></div><div><h2>Create an image</h2><p>Describe what you want to see and we&rsquo;ll make it for you.</p></div></div><div class="ai-card"><label for="aiPrompt">Your description</label><textarea id="aiPrompt" rows="4" maxlength="300" placeholder="A lion wearing sunglasses on a sunny beach"></textarea><div class="ai-count" id="aiCount">0 / 300</div></div><div class="ai-lbl">Style (optional)</div><div class="ai-chips" id="aiChips"><button type="button" data-s="realistic photo, high detail">Realistic</button><button type="button" data-s="cartoon style">Cartoon</button><button type="button" data-s="3D render">3D</button><button type="button" data-s="anime style">Anime</button><button type="button" data-s="watercolor painting">Watercolor</button><button type="button" data-s="pencil sketch">Sketch</button></div><button class="primary" id="aiGo">Create image</button><div id="aiLoad" class="ai-skel hidden"></div><div id="aiPrev" class="ai-res hidden"><img id="aiImg" alt="AI image preview"><button class="primary" id="aiSend" style="margin-top:10px">Send</button></div><div class="ai-note"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg><span>Your description is sent to the Zanply Ai image service to make the picture. Don&rsquo;t put private details in it.</span></div></div></div>`
];
function zZanaiHtml(n) { document.write(ZZANAI_HTML[n]); }
