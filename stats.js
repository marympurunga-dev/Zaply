/* stats.js - Chart screen: the chart loader and bar/line chart with its refresh and type buttons.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zStatsBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules belong to this part. */

/* ===== stats code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 1044-1136 of the main script) ---------- */
    var COLORS, dark, chartWaiters, chartLoading, chart, chartType, rows;
    function withChart(cb) {
      if (window.Chart) { cb(); return; }
      chartWaiters.push(cb);
      if (chartLoading) return;
      chartLoading = true;
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js';
      s.onload = function () {
        Chart.defaults.color = dark ? '#9ca3af' : '#6b7280';
        Chart.defaults.borderColor = dark ? '#2a2f3b' : '#e5e7eb';
        var w = chartWaiters; chartWaiters = []; chartLoading = false; w.forEach(function (f) { f(); });
      };
      s.onerror = function () { chartWaiters = []; chartLoading = false; s.remove(); showStatus('Could not load the chart tools. Check your internet.', true); };
      document.head.appendChild(s);
    }
    function showStatus(msg, isError) {
      $('status').textContent = msg;
      $('status').className = 'status' + (isError ? ' error' : '');
      $('status').classList.remove('hidden');
      $('wrap').classList.add('hidden');
      $('stats').classList.add('hidden');
    }
    function draw() { withChart(drawNow); }
    function drawNow() {
      if (chart) chart.destroy();
      var isPie = chartType === 'pie';
      chart = new Chart($('chart'), {
        type: chartType,
        data: {
          labels: rows.map(function (r) { return r.label; }),
          datasets: [{
            label: 'Value',
            data: rows.map(function (r) { return r.value; }),
            backgroundColor: isPie ? COLORS : COLORS[0],
            borderColor: COLORS[0],
            borderWidth: chartType === 'line' ? 3 : 0,
            borderRadius: chartType === 'bar' ? 8 : 0,
            tension: 0.3,
            fill: false
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: isPie } },
          scales: isPie ? {} : { y: { beginAtZero: true } }
        }
      });
    }
    function updateStats() {
      var vals = rows.map(function (r) { return Number(r.value) || 0; });
      var total = vals.reduce(function (a, b) { return a + b; }, 0);
      $('sTotal').textContent = total;
      $('sMax').textContent = Math.max.apply(null, vals);
      $('sAvg').textContent = (total / vals.length).toFixed(1);
    }
    function loadChart() {
      showStatus('Loading...', false);
      apiFetch('/chart')
        .then(function (r) { if (!r.ok) throw new Error('bad'); return r.json(); })
        .then(function (data) {
          if (!Array.isArray(data) || !data.length) { showStatus('No data yet.', false); return; }
          rows = data;
          $('status').classList.add('hidden');
          $('wrap').classList.remove('hidden');
          $('stats').classList.remove('hidden');
          draw();
          updateStats();
          $('updated').textContent = 'Updated ' + new Date().toLocaleTimeString();
        })
        .catch(function () { showStatus('Could not load data. Tap Refresh to try again.', true); });
    }
    function zStatsBind1() {
        /* ---------- chart ---------- */
      COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];
      dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        /* Chart.js is only needed on the Chart screen, so it loads the first time that screen is opened.
       (It used to load in the page head, which held up the whole app on slow data and broke start-up offline.) */
      chartWaiters = [];
      chartLoading = false;
      chart = null;
      chartType = 'bar';
      rows = [];
      document.querySelectorAll('button[data-type]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('button[data-type]').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        chartType = btn.getAttribute('data-type');
        if (rows.length) draw();
      });
    });
      $('refresh').addEventListener('click', loadChart);
    }
