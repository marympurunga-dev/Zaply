/* feedback.js - Send feedback: the Send feedback page, plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zFeedbackBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules in this part: any styles it needs are written by the code below when it runs. */

/* ===== feedback code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 4370-4418 of the main script) ---------- */
    function openFeedback() {
      zOpenPage('Send feedback', function (b) {
        var w = mk('div'); w.style.padding = '16px 20px 30px'; b.appendChild(w);
        w.appendChild(mk('div', 'sub', 'Tell us what you like or what we should improve. You can attach up to 3 screenshots or videos to show us exactly what happened.'));
        var ta = mk('textarea', 'zin'); ta.rows = 7; ta.maxLength = 1500; ta.placeholder = 'Write your feedback here'; ta.style.marginTop = '12px'; w.appendChild(ta);
        var files = [], list = mk('div'), inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*,video/*'; inp.multiple = true; inp.style.display = 'none'; w.appendChild(inp);
        var add = mk('button', '', 'Attach screenshot or video'); add.style.cssText = 'width:100%;margin-top:12px'; w.appendChild(add); list.style.marginTop = '8px'; w.appendChild(list);
        function size(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
        function paint() {
          list.innerHTML = '';
          files.forEach(function (f, i) {
            var r = mk('div'), th = mk('div'), nm = mk('div'), x = mk('button', '', '\u2715'); r.style.cssText = 'display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid rgba(128,128,128,.2)';
            th.style.cssText = 'width:48px;height:48px;border-radius:8px;overflow:hidden;background:rgba(128,128,128,.2);display:flex;align-items:center;justify-content:center;flex:none;font-size:18px';
            if (/^image\//.test(f.type)) { var im = document.createElement('img'); im.src = URL.createObjectURL(f); im.style.cssText = 'width:100%;height:100%;object-fit:cover'; th.appendChild(im); } else th.textContent = '\u25B6';
            nm.style.cssText = 'flex:1;min-width:0;font-size:14px'; var n1 = mk('div', '', f.name || (/^video\//.test(f.type) ? 'Video' : 'Screenshot')); n1.style.cssText = 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis'; nm.appendChild(n1); nm.appendChild(mk('div', 'zl', (/^video\//.test(f.type) ? 'Video' : 'Screenshot') + ' \u2022 ' + size(f.size)));
            x.style.cssText = 'background:none;border:0;color:inherit;font-size:18px;padding:6px'; x.addEventListener('click', function () { files.splice(i, 1); paint(); });
            r.appendChild(th); r.appendChild(nm); r.appendChild(x); list.appendChild(r);
          });
          add.textContent = files.length ? 'Add another file (' + files.length + '/3)' : 'Attach screenshot or video';
        }
        add.addEventListener('click', function () { if (files.length >= 3) return toast('You can attach up to 3 files'); inp.click(); });
        inp.addEventListener('change', function () {
          Array.prototype.forEach.call(inp.files, function (f) {
            if (files.length >= 3) return toast('You can attach up to 3 files');
            var vid = /^video\//.test(f.type), img = /^image\//.test(f.type);
            if (!vid && !img) return toast('Only screenshots and videos can be attached');
            if (f.size > (vid ? 50 : 10) * 1048576) return toast((vid ? 'Videos' : 'Screenshots') + ' must be under ' + (vid ? 50 : 10) + ' MB');
            files.push(f);
          }); inp.value = ''; paint();
        });
        var send = pBtn('Send feedback', function () {
          var t = ta.value.trim(); if (!t && !files.length) return toast('Write your feedback or attach a file first');
          send.disabled = true; add.disabled = true; var urls = [], i = 0;
          function step() {
            if (i >= files.length) return chatCall('feedback_send', { text: t, files: urls, version: APP_VERSION });
            send.textContent = 'Uploading ' + (i + 1) + ' of ' + files.length + '\u2026';
            var f = files[i], kind = /^video\//.test(f.type) ? 'video' : 'image';
            return chatCall('feedback_sign', {}).then(function (sg) {
              var fd = new FormData(); fd.append('file', f); fd.append('api_key', sg.api_key); fd.append('timestamp', sg.timestamp); fd.append('signature', sg.signature); fd.append('public_id', sg.public_id);
              return fetch('https://api.cloudinary.com/v1_1/' + sg.cloud_name + '/' + kind + '/upload', { method: 'POST', body: fd }).then(function (r) { return r.json(); });
            }).then(function (j) { if (!j || !j.secure_url) throw new Error('Upload failed. Try again.'); urls.push(j.secure_url); i++; return step(); });
          }
          send.textContent = 'Sending\u2026';
          step().then(function () { toast('Thank you! Your feedback was sent.', true); closeOv(); })
            .catch(function (e) { send.disabled = false; add.disabled = false; send.textContent = 'Send feedback'; toast((e && e.message) || 'Could not send. Check your internet and try again.'); });
        });
        send.style.marginTop = '16px'; w.appendChild(send);
      });
    }
