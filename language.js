/* language.js - App language: the app language page, plus every style that belongs to it.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers, injected styles) are in the zLanguageBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* No static style rules in this part: any styles it needs are written by the code below when it runs. */

/* ===== language code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 4138-4145 of the main script) ---------- */
    /* ---------- Language ---------- */
    function langName() { var n = 'English'; LANGS.forEach(function (l) { if (l.c === lang) n = l.n; }); return n; }
    function openLanguage() {
      zOpenPage('App language', function (b) {
        b.setAttribute('data-notr', '1'); zradios(b, '', LANGS.map(function (l) { return [l.c, l.n]; }), lang, function (v) {
          lang = v; var FBK = { wo: 'French', ff: 'French', sg: 'French', br: 'French', oc: 'Catalan', fo: 'Danish', sc: 'Italian', rm: 'German', ss: 'Zulu', nd: 'Zulu', ve: 'Sesotho', tn: 'Sesotho', kg: 'Lingala', lu: 'Luganda', ki: 'Swahili', luo: 'Swahili', kam: 'Swahili', gaa: 'Akan', dz: 'Nepali', rn: 'Kinyarwanda', bo: 'Chinese', wuu: 'Chinese' }; if (FBK[v]) toast('This language is not fully available yet. The app will show ' + FBK[v] + ' for now.', false, 4500); try { langSel.value = v; l2.value = v; } catch (e) {} try { localStorage.setItem('zaply_lang', v); } catch (e) {} applyLang();
        });
      });
    }
