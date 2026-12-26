/* games.js - Games: Tic-Tac-Toe played through the chat: the game bubble, moves, winner check and the games sheet.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zGamesBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules belong to this part. */

/* ===== games code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 2428-2473 of the main script) ---------- */
    var GWIN;
    function gWinner(b) {
      for (var i = 0; i < GWIN.length; i++) { var l = GWIN[i]; if (b[l[0]] !== '-' && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return b[l[0]]; }
      return b.indexOf('-') < 0 ? 'D' : '';
    }
    function renderGame(m) {
      var g = parseTail(m.body, 8);
      if (!g || g.g !== 'ttt' || typeof g.b !== 'string' || g.b.length !== 9) return mk('div', 'bub' + (m.mine ? ' mine' : ''), '\ud83c\udfae Game');
      var old = gameEls[g.id];
      if (old && old._n > g.n) return null;
      if (old && old.parentNode) old.remove();
      delete gameBusy[g.id];
      var mySym = g.x === myPhone ? 'X' : 'O', w = gWinner(g.b), myTurn = !w && g.t === mySym;
      var nm = openUser ? (openUser.name || openUser.phone) : 'them';
      var b = mk('div', 'bub game' + (m.mine ? ' mine' : ''));
      b.appendChild(mk('div', 'gtitle', '\ud83c\udfae Tic-Tac-Toe'));
      b.appendChild(mk('div', 'gstat', w ? (w === 'D' ? 'It\u2019s a draw' : w === mySym ? 'You won! \ud83c\udf89' : nm + ' won') : myTurn ? 'Your turn (' + mySym + ')' : 'Waiting for ' + nm));
      var grid = mk('div', 'ggrid');
      for (var i = 0; i < 9; i++) {
        (function (i) {
          var c = g.b[i], cell = mk('button', 'gcell' + (c === 'X' ? ' x' : c === 'O' ? ' o' : ''), c === '-' ? '' : c);
          if (myTurn && c === '-') cell.addEventListener('click', function () { playMove(g, i, mySym); }); else cell.disabled = true;
          grid.appendChild(cell);
        })(i);
      }
      b.appendChild(grid);
      if (w) { var again = mk('button', 'gagain', 'Play again'); again.addEventListener('click', startGame); b.appendChild(again); }
      b._n = g.n; gameEls[g.id] = b; return b;
    }
    function playMove(g, i, sym) {
      if (gameBusy[g.id] || !openWith) return;
      gameBusy[g.id] = true; setTimeout(function () { delete gameBusy[g.id]; }, 8000);
      queueMsg(openWith, '__game__' + JSON.stringify({ g: 'ttt', id: g.id, b: g.b.slice(0, i) + sym + g.b.slice(i + 1), x: g.x, t: sym === 'X' ? 'O' : 'X', n: g.n + 1 }));
    }
    function startGame() {
      if (!openWith) return;
      if (isGroupId(openWith)) return toast('Games work in one-to-one chats for now.');
      queueMsg(openWith, '__game__' + JSON.stringify({ g: 'ttt', id: Math.random().toString(36).slice(2, 8), b: '---------', x: myPhone, t: 'X', n: 0 }));
    }
    function closeGames() { $('gameSheet').classList.add('hidden'); }
    function openGames() {
      if (isGroupId(openWith)) return toast('Games work in one-to-one chats for now.');
      pushOv(closeGames); $('gameSheet').classList.remove('hidden');
    }
    function zGamesBind1() {
        /* games: Tic-Tac-Toe, played through the chat itself. Each move is a message; only the newest board is shown. */
      GWIN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
      $('gameSheet').addEventListener('click', function (e) { if (e.target === this) closeOv(); });
      $('gmTtt').addEventListener('click', function () { closeOv(); startGame(); });
    }

/* ---------- Screen markup ----------
   The HTML of this feature's screens. index.html calls zGamesHtml(n) at the exact place each screen sits in the page,
   and the markup is written there while the page is being parsed, so the page is built exactly as before. */
var ZGAMES_HTML = [
/* gameSheet */ String.raw`<div id="gameSheet" class="bsh hidden"><div class="bsh-box"><h3>Play games</h3><button class="bsh-b" id="gmTtt" style="text-align:left">&#10060;&#11093; Tic-Tac-Toe<br><small style="font-weight:400;opacity:.7">Play with the person in this chat</small></button><p class="sub" style="margin:12px 2px 0">More games are coming soon.</p></div></div>`
];
function zGamesHtml(n) { document.write(ZGAMES_HTML[n]); }
