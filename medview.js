/* medview.js - Full-screen viewer for photos and videos.
   Self-contained: adds its own styles and screen. Load AFTER the main app script:
   <script src="medview.js"></script>
   It replaces openViewer(url, name) and uses the app's pushOv/closeOv (back button) when present. */
(function () {
  var style = document.createElement('style');
  style.textContent =
    '#medview{position:fixed;inset:0;background:#000;z-index:70;display:flex;align-items:center;justify-content:center}' +
    '#medview[hidden]{display:none}' +
    '#medview img,#medview video{max-width:100%;max-height:100%;object-fit:contain}' +
    '.mv-top{position:absolute;top:0;left:0;right:0;z-index:1;display:flex;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 10px;background:linear-gradient(rgba(0,0,0,.6),transparent)}' +
    '.mv-top button,.mv-top a{background:none;border:0;color:#fff;font-size:16px;padding:8px;text-decoration:none}';
  document.head.appendChild(style);

  var box = document.createElement('div');
  box.id = 'medview';
  box.hidden = true;
  box.innerHTML =
    '<div class="mv-top"><button type="button" aria-label="Close">\u2715</button><a aria-label="Save">Save</a></div>' +
    '<img alt=""><video controls playsinline></video>';
  document.body.appendChild(box);

  var closeBtn = box.querySelector('button');
  var save = box.querySelector('a');
  var img = box.querySelector('img');
  var video = box.querySelector('video');

  function isVideo(url, name) {
    return /^data:video\//i.test(url) || /\.(mp4|webm|mov|m4v)($|\?)/i.test(name || url);
  }

  function close() {
    box.hidden = true;
    video.pause();
    video.removeAttribute('src');
    video.load();
    img.removeAttribute('src');
  }

  function open(url, name) {
    var v = isVideo(url, name);
    img.style.display = v ? 'none' : '';
    video.style.display = v ? '' : 'none';
    (v ? video : img).src = url;
    save.href = url;
    save.setAttribute('download', name || (v ? 'video.mp4' : 'photo.jpg'));
    if (typeof window.pushOv === 'function') window.pushOv(close);
    box.hidden = false;
  }

  closeBtn.addEventListener('click', function () {
    if (typeof window.closeOv === 'function') window.closeOv();
    else close();
  });

  window.openViewer = open;
  window.openMedView = open;

  /* load the keyboard-style attach panel */
  var panel = document.createElement('script');
  panel.src = 'attachpanel.js';
  document.body.appendChild(panel);
})();
