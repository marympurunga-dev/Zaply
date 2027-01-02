/* introstyle.js - sizes and corner shapes that bring the intro card closer to the approved picture. Card and unread pill only. */
(function () {
  var s = document.createElement('style');
  s.textContent =
    '#msgs .zintro{width:calc(100% - 20px);padding:13px 11px 14px;border-radius:24px}' +
    '#msgs .zintro>*{position:relative}' +
    '#msgs .zintro:before,#msgs .zintro:after{content:"";position:absolute;border-radius:50%;background:rgba(88,62,190,.38);pointer-events:none}' +
    '#msgs .zintro:before{width:112px;height:76px;left:-42px;top:-28px;transform:rotate(-35deg)}' +
    '#msgs .zintro:after{width:104px;height:104px;right:-58px;top:92px}' +
    'html.islight #msgs .zintro:before,html.islight #msgs .zintro:after{background:rgba(124,92,246,.18)}' +
    '#msgs .zintro .zic-av{width:98px;height:98px}' +
    '#msgs .zintro .zic-name{font-size:23px}' +
    '#msgs .zintro .zic-sub{font-size:15.5px}' +
    '#msgs .zintro .zic-sub svg{width:15px;height:15px}' +
    '#msgs .zintro .zic-join,#msgs .zintro .zic-note{font-size:15px}' +
    '#msgs .zintro .zic-join svg{width:21px;height:21px}' +
    '#msgs .zintro .zic-btns button{height:46px;font-size:15.5px}' +
    '#msgs .zintro .zic-btns svg{width:22px;height:22px}' +
    '#msgs .zic-div span{padding:9px 24px;font-size:14px}';
  document.head.appendChild(s);
})();
