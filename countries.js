/* countries.js - Country list and picker: the country data (names, dial codes, flags) and the country picker screen with its styles.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zCountriesBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== countries styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zCountriesCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZCOUNTRIES_CSS = [
String.raw`.cv { position: fixed; inset: 0; z-index: 30; background: #0b1014; color: #fff; display: flex; flex-direction: column; }
    .cv-head { display: flex; align-items: center; gap: 14px; padding: calc(12px + env(safe-area-inset-top, 0px)) 14px 12px; border-bottom: 1px solid #1f262d; }
    .cv-head button { border: none; padding: 8px; line-height: 0; border-radius: 50%; }
    .cv-head svg { width: 22px; height: 22px; fill: #fff; }
    .cv-head h3 { flex: 1; margin: 0; font-size: 18px; font-weight: 500; }
    .cv-head input { flex: 1; margin: 0; padding: 6px 0; font-size: 15px; border: none; background: transparent; color: #fff; outline: none; }
    .cv-list { flex: 1; overflow-y: auto; list-style: none; margin: 0; padding: 0 0 env(safe-area-inset-bottom, 0px); }
    .cv-row { display: flex; align-items: center; gap: 12px; margin: 0 14px; padding: 10px 6px; border-bottom: 1px solid #1a2128; cursor: pointer; }
    .cv-row .f { font-size: 22px; width: 30px; text-align: center; }
    .cv-row .n { flex: 1; min-width: 0; }
    .cv-row .n b { display: block; font-size: 15px; font-weight: 600; }
    .cv-row .n small { color: #8a949c; font-size: 12px; }
    .cv-row .c { color: #9aa3ab; font-weight: 600; }
    .cv-row .ck { width: 20px; color: var(--acc,#21c063); }
    .cv-row.sel b { color: var(--acc,#21c063); }`,
String.raw`.cv-list{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}`,
String.raw`html.islight .cv-head{border-bottom-color:#e1e5e8}
html.islight .cv-head svg{fill:#54656f}`
];
function zCountriesCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-countries', n); s.textContent = ZCOUNTRIES_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== countries code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 1315-1620 of the main script) ---------- */
    var RAW, COUNTRIES, PINNED, cur;
    function byIso(i) { return COUNTRIES.find(function (c) { return c.iso === i; }); }
    function flag(iso) { return String.fromCodePoint.apply(null, iso.split('').map(function (c) { return 127397 + c.charCodeAt(0); })); }
    function updateNext() {
      $('btnSend').disabled = !(cur && $('phone').value.replace(/\D/g, '').length >= 5);
    }
    function setCountry(c) {
      cur = c;
      $('cName').textContent = c.name;
      $('dial').value = c.code;
      updateNext();
      savePhoneDraft();
    }
    function savePhoneDraft() { patchAuth({ dial: $('dial').value, iso: cur ? cur.iso : '', phone: $('phone').value }); }
    function renderList(q) {
      q = (q || '').toLowerCase().trim();
      var list;
      if (q) {
        var digits = q.replace('+', '');
        list = COUNTRIES.filter(function (c) {
          return c.name.toLowerCase().indexOf(q) > -1 || c.native.toLowerCase().indexOf(q) > -1 || c.code.indexOf(digits) === 0;
        });
      } else {
        var top = (cur ? [cur] : []).concat(PINNED.map(byIso).filter(function (c) { return c !== cur; }));
        list = top.concat(COUNTRIES.filter(function (c) { return top.indexOf(c) < 0; }));
      }
      $('cvList').innerHTML = list.map(function (c) {
        return '<li class="cv-row' + (c === cur ? ' sel' : '') + '" data-iso="' + c.iso + '">' +
          '<span class="f">' + flag(c.iso) + '</span>' +
          '<span class="n"><b></b>' + (c.native ? '<small></small>' : '') + '</span>' +
          '<span class="c">+' + c.code + '</span><span class="ck">' + (c === cur ? '\u2713' : '') + '</span></li>';
      }).join('');
      var rows = $('cvList').children;
      list.forEach(function (c, i) {
        rows[i].querySelector('b').textContent = c.name;
        if (c.native) rows[i].querySelector('small').textContent = c.native;
      });
      $('cvList').scrollTop = 0;
    }
    function closePicker() {
      $('cvSearch').value = '';
      $('cvSearch').classList.add('hidden');
      $('cvTitle').classList.remove('hidden');
      $('countryView').classList.add('hidden');
    }
    function zCountriesBind1() {
      RAW = `AF|Afghanistan|93|افغانستان
AX|Åland Islands|358|Åland
AL|Albania|355|Shqipëri
DZ|Algeria|213|الجزائر
AS|American Samoa|1
AD|Andorra|376
AO|Angola|244
AI|Anguilla|1
AG|Antigua & Barbuda|1
AR|Argentina|54
AM|Armenia|374|Հայաստան
AW|Aruba|297
AU|Australia|61
AT|Austria|43|Österreich
AZ|Azerbaijan|994|Azərbaycan
BS|Bahamas|1
BH|Bahrain|973|البحرين
BD|Bangladesh|880|বাংলাদেশ
BB|Barbados|1
BY|Belarus|375|Беларусь
BE|Belgium|32|België
BZ|Belize|501
BJ|Benin|229|Bénin
BM|Bermuda|1
BT|Bhutan|975
BO|Bolivia|591
BA|Bosnia & Herzegovina|387
BW|Botswana|267
BR|Brazil|55|Brasil
VG|British Virgin Islands|1
BN|Brunei|673
BG|Bulgaria|359|България
BF|Burkina Faso|226
BI|Burundi|257
KH|Cambodia|855|កម្ពុជា
CM|Cameroon|237|Cameroun
CA|Canada|1
CV|Cape Verde|238|Cabo Verde
KY|Cayman Islands|1
CF|Central African Republic|236
TD|Chad|235|Tchad
CL|Chile|56
CN|China|86|中国
CO|Colombia|57
KM|Comoros|269
CG|Congo - Brazzaville|242
CD|Congo - Kinshasa|243
CK|Cook Islands|682
CR|Costa Rica|506
CI|Côte d'Ivoire|225
HR|Croatia|385|Hrvatska
CU|Cuba|53
CW|Curaçao|599
CY|Cyprus|357|Κύπρος
CZ|Czechia|420|Česko
DK|Denmark|45|Danmark
DJ|Djibouti|253
DM|Dominica|1
DO|Dominican Republic|1
EC|Ecuador|593
EG|Egypt|20|مصر
SV|El Salvador|503
GQ|Equatorial Guinea|240
ER|Eritrea|291
EE|Estonia|372|Eesti
SZ|Eswatini|268
ET|Ethiopia|251|ኢትዮጵያ
FK|Falkland Islands|500
FO|Faroe Islands|298
FJ|Fiji|679
FI|Finland|358|Suomi
FR|France|33
GF|French Guiana|594
PF|French Polynesia|689
GA|Gabon|241
GM|Gambia|220
GE|Georgia|995|საქართველო
DE|Germany|49|Deutschland
GH|Ghana|233
GI|Gibraltar|350
GR|Greece|30|Ελλάδα
GL|Greenland|299
GD|Grenada|1
GP|Guadeloupe|590
GU|Guam|1
GT|Guatemala|502
GG|Guernsey|44
GN|Guinea|224
GW|Guinea-Bissau|245
GY|Guyana|592
HT|Haiti|509
HN|Honduras|504
HK|Hong Kong|852|香港
HU|Hungary|36|Magyarország
IS|Iceland|354|Ísland
IN|India|91
ID|Indonesia|62
IR|Iran|98|ایران
IQ|Iraq|964|العراق
IE|Ireland|353|Éire
IM|Isle of Man|44
IL|Israel|972|ישראל
IT|Italy|39|Italia
JM|Jamaica|1
JP|Japan|81|日本
JE|Jersey|44
JO|Jordan|962|الأردن
KZ|Kazakhstan|7|Қазақстан
KE|Kenya|254
KI|Kiribati|686
XK|Kosovo|383
KW|Kuwait|965|الكويت
KG|Kyrgyzstan|996|Кыргызстан
LA|Laos|856
LV|Latvia|371|Latvija
LB|Lebanon|961|لبنان
LS|Lesotho|266
LR|Liberia|231
LY|Libya|218|ليبيا
LI|Liechtenstein|423
LT|Lithuania|370|Lietuva
LU|Luxembourg|352
MO|Macao|853|澳門
MG|Madagascar|261
MW|Malawi|265
MY|Malaysia|60
MV|Maldives|960
ML|Mali|223
MT|Malta|356
MH|Marshall Islands|692
MQ|Martinique|596
MR|Mauritania|222|موريتانيا
MU|Mauritius|230
YT|Mayotte|262
MX|Mexico|52|México
FM|Micronesia|691
MD|Moldova|373
MC|Monaco|377
MN|Mongolia|976|Монгол
ME|Montenegro|382|Crna Gora
MS|Montserrat|1
MA|Morocco|212|المغرب
MZ|Mozambique|258|Moçambique
MM|Myanmar|95
NA|Namibia|264
NR|Nauru|674
NP|Nepal|977|नेपाल
NL|Netherlands|31|Nederland
NC|New Caledonia|687
NZ|New Zealand|64
NI|Nicaragua|505
NE|Niger|227
NG|Nigeria|234
NU|Niue|683
NF|Norfolk Island|672
KP|North Korea|850|조선
MK|North Macedonia|389|Македонија
MP|Northern Mariana Islands|1
NO|Norway|47|Norge
OM|Oman|968|عُمان
PK|Pakistan|92|پاکستان
PW|Palau|680
PS|Palestine|970|فلسطين
PA|Panama|507|Panamá
PG|Papua New Guinea|675
PY|Paraguay|595
PE|Peru|51|Perú
PH|Philippines|63
PL|Poland|48|Polska
PT|Portugal|351
PR|Puerto Rico|1
QA|Qatar|974|قطر
RE|Réunion|262
RO|Romania|40|România
RU|Russia|7|Россия
RW|Rwanda|250
WS|Samoa|685
SM|San Marino|378
ST|São Tomé & Príncipe|239
SA|Saudi Arabia|966|السعودية
SN|Senegal|221|Sénégal
RS|Serbia|381|Србија
SC|Seychelles|248
SL|Sierra Leone|232
SG|Singapore|65
SX|Sint Maarten|1
SK|Slovakia|421|Slovensko
SI|Slovenia|386|Slovenija
SB|Solomon Islands|677
SO|Somalia|252|Soomaaliya
ZA|South Africa|27|iNingizimu Afrika
KR|South Korea|82|대한민국
SS|South Sudan|211
ES|Spain|34|España
LK|Sri Lanka|94|ශ්‍රී ලංකාව
BL|St. Barthélemy|590
SH|St. Helena|290
KN|St. Kitts & Nevis|1
LC|St. Lucia|1
MF|St. Martin|590
PM|St. Pierre & Miquelon|508
VC|St. Vincent & Grenadines|1
SD|Sudan|249|السودان
SR|Suriname|597
SE|Sweden|46|Sverige
CH|Switzerland|41|Schweiz
SY|Syria|963|سوريا
TW|Taiwan|886|台灣
TJ|Tajikistan|992|Тоҷикистон
TZ|Tanzania|255
TH|Thailand|66|ไทย
TL|Timor-Leste|670
TG|Togo|228
TK|Tokelau|690
TO|Tonga|676
TT|Trinidad & Tobago|1
TN|Tunisia|216|تونس
TR|Türkiye|90
TM|Turkmenistan|993|Türkmenistan
TC|Turks & Caicos Islands|1
TV|Tuvalu|688
UG|Uganda|256
UA|Ukraine|380|Україна
AE|United Arab Emirates|971|الإمارات
GB|United Kingdom|44
US|United States|1
UY|Uruguay|598
VI|U.S. Virgin Islands|1
UZ|Uzbekistan|998|Oʻzbekiston
VU|Vanuatu|678
VA|Vatican City|39
VE|Venezuela|58
VN|Vietnam|84|Việt Nam
WF|Wallis & Futuna|681
YE|Yemen|967|اليمن
ZM|Zambia|260
ZW|Zimbabwe|263`;
      COUNTRIES = RAW.split('\n').map(function (l) {
      var p = l.split('|');
      return { iso: p[0], name: p[1], code: p[2], native: p[3] || '' };
    }).sort(function (a, b) { return a.name.localeCompare(b.name); });
      PINNED = ['KE', 'IN', 'PK', 'ZA', 'GB', 'US'];
      cur = null;
      $('btnCountry').addEventListener('click', function () {
      pushOv(closePicker);
      renderList('');
      $('countryView').classList.remove('hidden');
    });
      $('cvBack').addEventListener('click', closeOv);
      $('cvFind').addEventListener('click', function () {
      $('cvTitle').classList.add('hidden');
      $('cvSearch').classList.remove('hidden');
      $('cvSearch').focus();
    });
      $('cvSearch').addEventListener('input', function () { renderList(this.value); });
      $('cvList').addEventListener('click', function (e) {
      var row = e.target.closest('.cv-row');
      if (!row) return;
      setCountry(byIso(row.getAttribute('data-iso')));
      closeOv();
    });
    }

/* ---------- Screen markup ----------
   The HTML of this feature's screens. index.html calls zCountriesHtml(n) at the exact place each screen sits in the page,
   and the markup is written there while the page is being parsed, so the page is built exactly as before. */
var ZCOUNTRIES_HTML = [
/* countryView */ String.raw`<div id="countryView" class="cv hidden">
      <div class="cv-head">
        <button id="cvBack" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg></button>
        <h3 id="cvTitle">Choose a country</h3>
        <input id="cvSearch" class="hidden" type="search" placeholder="Search country or code" autocomplete="off">
        <button id="cvFind" aria-label="Search"><svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg></button>
      </div>
      <ul class="cv-list" id="cvList"></ul>
    </div>`
];
function zCountriesHtml(n) { document.write(ZCOUNTRIES_HTML[n]); }
