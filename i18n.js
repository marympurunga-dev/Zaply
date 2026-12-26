/* i18n.js - Languages and translation: the language list, the translated texts for the welcome and sign-in screens, applying the language (including right-to-left), the live message translator and the language pickers, plus their styles.
   Moved out of index.html unchanged. Loaded in <head>, before the main app script.
   Nothing here touches the page while it loads: every function is a plain declaration and every variable is only declared here. The statements that used to run
   while the page loaded (variable values, listeners, timers) are in the zI18nBind* functions, which index.html calls at the exact place in the
   app script where that code used to be, so the order of everything is unchanged. */

/* ===== i18n styles =====
   Each entry is a run of rules taken out of index.html. index.html keeps a <script>zI18nCss(n)</script> at the exact place the run used to be, so the
   order of every style rule in the page (and so the way rules override each other) is exactly what it was. */
var ZI18N_CSS = [
String.raw`#lang2{width:100%;padding:12px;border-radius:12px;border:1px solid var(--border);background:var(--card);color:var(--text);font:inherit}`
];
function zI18nCss(n) {
  var s = document.createElement('style'); s.setAttribute('data-i18n', n); s.textContent = ZI18N_CSS[n];
  var me = document.currentScript;
  if (me && me.parentNode) me.parentNode.insertBefore(s, me); else (document.head || document.documentElement).appendChild(s);
}

/* ===== i18n code (was in the main script of index.html) ===== */

    /* ---------- part 1 of 1 (was lines 2428-2741 of the main script) ---------- */
    var LANGS, TR_RAW, TR, RTL, lang, MAP, triedLang, ZTR, langSel, sv, l2;
    function T(i) { if (!TR || !lang) return ''; var d = TR[lang] || TR[lang.split('-')[0]] || TR.en; return (d && d[i]) || (TR.en && TR.en[i]) || ''; }
    function applyLang() {
      var b0 = lang.split('-')[0];
      if (!TR[lang] && !TR[b0] && !triedLang[b0]) { /* load lang/<code>.txt on demand */
        triedLang[b0] = 1;
        fetch('/lang/' + b0 + '.txt').then(function (r) { if (!r.ok) throw 0; return r.text(); })
          .then(function (s) { TR[b0] = s.trim().split('|'); applyLang(); }).catch(function () {});
      }
      MAP.forEach(function (m) {
        var e = document.querySelector(m[0]); if (!e) return;
        var s = T(m[1]);
        if (m[2] === 'p') e.placeholder = s; else if (m[2] === 'h') e.innerHTML = s; else e.textContent = s;
      });
      if (!cur && !$('dial').value) $('cName').textContent = T(7);
      document.documentElement.lang = lang;
      document.documentElement.dir = RTL.indexOf(lang.split('-')[0]) > -1 ? 'rtl' : 'ltr';
      try { ZTR.apply(); } catch (e) { console.warn(e); }
    }
    function zI18nBind1() {
        /* ---------- languages ---------- */
      LANGS = `en|English
zh|中文 (简体)
zh-TW|中文 (繁體)
es|Español
hi|हिन्दी
ar|العربية
pt|Português
bn|বাংলা
ru|Русский
ja|日本語
sw|Kiswahili
fr|Français
de|Deutsch
ur|اردو
id|Bahasa Indonesia
tr|Türkçe
it|Italiano
ko|한국어
vi|Tiếng Việt
fa|فارسی
pa|ਪੰਜਾਬੀ
mr|मराठी
te|తెలుగు
ta|தமிழ்
gu|ગુજરાતી
kn|ಕನ್ನಡ
ml|മലയാളം
or|ଓଡ଼ିଆ
as|অসমীয়া
ne|नेपाली
si|සිංහල
my|မြန်မာ
km|ខ្មែរ
lo|ລາວ
th|ไทย
ms|Bahasa Melayu
fil|Filipino
ceb|Cebuano
jv|Basa Jawa
su|Basa Sunda
mg|Malagasy
am|አማርኛ
ti|ትግርኛ
om|Oromoo
so|Soomaali
ha|Hausa
yo|Yorùbá
ig|Igbo
zu|isiZulu
xh|isiXhosa
af|Afrikaans
st|Sesotho
tn|Setswana
sn|chiShona
rw|Kinyarwanda
rn|Ikirundi
lg|Luganda
ny|Chichewa
ln|Lingála
wo|Wolof
ff|Pulaar
bm|Bamanankan
ee|Eʋegbe
ts|Xitsonga
ak|Akan
ss|SiSwati
ve|Tshivenda
nd|isiNdebele
kg|Kikongo
lu|Tshiluba
sg|Sängö
ki|Gikuyu
luo|Dholuo
kam|Kikamba
gaa|Ga
nso|Sepedi
pl|Polski
uk|Українська
ro|Română
nl|Nederlands
el|Ελληνικά
cs|Čeština
sv|Svenska
hu|Magyar
be|Беларуская
bg|Български
sr|Српски
hr|Hrvatski
bs|Bosanski
sk|Slovenčina
sl|Slovenščina
mk|Македонски
sq|Shqip
lt|Lietuvių
lv|Latviešu
et|Eesti
fi|Suomi
da|Dansk
no|Norsk
is|Íslenska
ga|Gaeilge
cy|Cymraeg
gd|Gàidhlig
br|Brezhoneg
ca|Català
eu|Euskara
gl|Galego
oc|Occitan
co|Corsu
lb|Lëtzebuergesch
mt|Malti
fo|Føroyskt
fy|Frysk
sc|Sardu
rm|Rumantsch
an|Aragonés
ast|Asturianu
hy|Հայերեն
ka|ქართული
az|Azərbaycanca
kk|Қазақша
ky|Кыргызча
uz|Oʻzbekcha
tk|Türkmençe
tg|Тоҷикӣ
mn|Монгол
ps|پښتو
ku|Kurdî
ckb|کوردی
sd|سنڌي
ug|ئۇيغۇرچە
he|עברית
yi|ייִדיש
dv|ދިވެހި
bo|བོད་སྐད
dz|རྫོང་ཁ
yue|粵語
wuu|吴语
tt|Татар
ba|Башҡорт
cv|Чӑваш
sah|Саха
ce|Нохчийн
os|Ирон
ab|Аҧсуа
kl|Kalaallisut
se|Davvisámegiella
haw|ʻŌlelo Hawaiʻi
mi|Te Reo Māori
sm|Gagana Samoa
to|Lea fakatonga
fj|Na Vosa Vakaviti
ty|Reo Tahiti
ch|Chamoru
mh|Kajin M̧ajeļ
tpi|Tok Pisin
bi|Bislama
gn|Avañeʼẽ
qu|Runa Simi
ay|Aymar aru
ht|Kreyòl Ayisyen
pap|Papiamentu
nah|Nāhuatl
nv|Diné bizaad
iu|ᐃᓄᒃᑎᑐᑦ
chr|ᏣᎳᎩ
oj|Anishinaabemowin
cr|Nēhiyawēwin
eo|Esperanto
la|Latina
ia|Interlingua
vo|Volapük
io|Ido
sa|संस्कृतम्
pi|Pāli
kok|कोंकणी
mai|मैथिली
bho|भोजपुरी
mwr|मारवाड़ी
raj|राजस्थानी
sat|ᱥᱟᱱᱛᱟᱲᱤ
mni|ꯃꯅꯤꯄꯨꯔꯤ
doi|डोगरी
ks|कॉशुर
brx|बड़ो
tcy|ತುಳು
lus|Mizo ṭawng
kha|Khasi
hil|Hiligaynon
ilo|Ilokano
war|Winaray
pam|Kapampangan
min|Minangkabau
ban|Basa Bali
ace|Bahsa Acèh
mad|Madhura
bug|Basa Ugi
tet|Tetun
shn|ၵႂၢမ်းတႆး
zgh|ⵜⴰⵎⴰⵣⵉⵖⵜ
kab|Taqbaylit`.split('\n').map(function (l) { var p = l.split('|'); return { c: p[0], n: p[1] }; });
      TR_RAW = {
en:`Welcome to Zanply|Read our <a href="#">Privacy Policies</a>. Tap "Next" to accept our <a href="#">Terms of Service</a>.|Next|Download app|Enter your phone number|Zanply will need to verify your phone number. Carrier charges may apply.|Phone number|Choose a country|Enter the code|Didn't receive code?|Change number|Add your email|Your name|Continue|Log out|Chats|+ New chat|Message|Send|Is this phone number correct?|Yes|No|Connecting…|Search chats|Contacts|Settings|Profile|All|Unread|Favourites|Groups|Skip`,
zh:`欢迎使用 Zanply|阅读我们的<a href="#">隐私政策</a>。点击“下一步”即表示接受我们的<a href="#">服务条款</a>。|下一步|下载应用|输入你的手机号码|Zanply 需要验证你的手机号码。可能会产生运营商费用。|手机号码|选择国家/地区|输入验证码|没有收到验证码？|更改号码|添加你的电子邮箱|你的名字|继续|退出登录|聊天|+ 新聊天|消息|发送|这个手机号码正确吗？|是|否|正在连接…`,
es:`Bienvenido a Zanply|Lee nuestras <a href="#">Políticas de privacidad</a>. Toca "Siguiente" para aceptar nuestros <a href="#">Términos del servicio</a>.|Siguiente|Descargar app|Ingresa tu número de teléfono|Zanply necesitará verificar tu número de teléfono. Pueden aplicarse cargos del operador.|Número de teléfono|Elige un país|Ingresa el código|¿No recibiste el código?|Cambiar número|Agrega tu correo|Tu nombre|Continuar|Cerrar sesión|Chats|+ Nuevo chat|Mensaje|Enviar|¿Es correcto este número de teléfono?|Sí|No|Conectando…`,
fr:`Bienvenue sur Zanply|Lisez nos <a href="#">Politiques de confidentialité</a>. Appuyez sur « Suivant » pour accepter nos <a href="#">Conditions d'utilisation</a>.|Suivant|Télécharger l'app|Saisissez votre numéro de téléphone|Zanply doit vérifier votre numéro de téléphone. Des frais d'opérateur peuvent s'appliquer.|Numéro de téléphone|Choisir un pays|Saisissez le code|Code non reçu ?|Changer de numéro|Ajoutez votre e-mail|Votre nom|Continuer|Se déconnecter|Discussions|+ Nouvelle discussion|Message|Envoyer|Ce numéro est-il correct ?|Oui|Non|Connexion…`,
ar:`مرحبًا بك في Zanply|اقرأ <a href="#">سياسات الخصوصية</a>. اضغط "التالي" لقبول <a href="#">شروط الخدمة</a>.|التالي|تنزيل التطبيق|أدخل رقم هاتفك|سيحتاج Zanply إلى التحقق من رقم هاتفك. قد تُطبَّق رسوم المشغّل.|رقم الهاتف|اختر دولة|أدخل الرمز|لم يصلك الرمز؟|تغيير الرقم|أضف بريدك الإلكتروني|اسمك|متابعة|تسجيل الخروج|المحادثات|+ محادثة جديدة|رسالة|إرسال|هل رقم الهاتف هذا صحيح؟|نعم|لا|جارٍ الاتصال…`,
sw:`Karibu Zanply|Soma <a href="#">Sera za Faragha</a>. Gusa "Endelea" ili ukubali <a href="#">Masharti ya Huduma</a>.|Endelea|Pakua programu|Weka namba yako ya simu|Zanply itahitaji kuthibitisha namba yako ya simu. Gharama za mtoa huduma zinaweza kutumika.|Namba ya simu|Chagua nchi|Weka msimbo|Hukupokea msimbo?|Badilisha namba|Ongeza barua pepe yako|Jina lako|Endelea|Toka|Gumzo|+ Gumzo jipya|Ujumbe|Tuma|Je, namba hii ya simu ni sahihi?|Ndiyo|Hapana|Inaunganisha…`,
hi:`Zanply में आपका स्वागत है|हमारी <a href="#">गोपनीयता नीतियाँ</a> पढ़ें। हमारी <a href="#">सेवा की शर्तें</a> स्वीकार करने के लिए "आगे" पर टैप करें।|आगे|ऐप डाउनलोड करें|अपना फ़ोन नंबर दर्ज करें|Zanply को आपके फ़ोन नंबर की पुष्टि करनी होगी। कैरियर शुल्क लग सकते हैं।|फ़ोन नंबर|देश चुनें|कोड दर्ज करें|कोड नहीं मिला?|नंबर बदलें|अपना ईमेल जोड़ें|आपका नाम|जारी रखें|लॉग आउट|चैट|+ नई चैट|संदेश|भेजें|क्या यह फ़ोन नंबर सही है?|हाँ|नहीं|कनेक्ट हो रहा है…`,
pt:`Bem-vindo ao Zanply|Leia nossas <a href="#">Políticas de Privacidade</a>. Toque em "Avançar" para aceitar nossos <a href="#">Termos de Serviço</a>.|Avançar|Baixar app|Digite seu número de telefone|O Zanply precisará verificar seu número de telefone. Podem ser aplicadas tarifas da operadora.|Número de telefone|Escolha um país|Digite o código|Não recebeu o código?|Alterar número|Adicione seu e-mail|Seu nome|Continuar|Sair|Conversas|+ Nova conversa|Mensagem|Enviar|Este número de telefone está correto?|Sim|Não|Conectando…`,
ru:`Добро пожаловать в Zanply|Прочитайте нашу <a href="#">Политику конфиденциальности</a>. Нажмите «Далее», чтобы принять <a href="#">Условия использования</a>.|Далее|Скачать приложение|Введите номер телефона|Zanply необходимо подтвердить ваш номер телефона. Может взиматься плата оператора.|Номер телефона|Выберите страну|Введите код|Не получили код?|Изменить номер|Добавьте свою почту|Ваше имя|Продолжить|Выйти|Чаты|+ Новый чат|Сообщение|Отправить|Этот номер телефона верный?|Да|Нет|Подключение…`,
de:`Willkommen bei Zanply|Lies unsere <a href="#">Datenschutzrichtlinie</a>. Tippe auf „Weiter“, um unsere <a href="#">Nutzungsbedingungen</a> zu akzeptieren.|Weiter|App herunterladen|Gib deine Telefonnummer ein|Zanply muss deine Telefonnummer bestätigen. Es können Gebühren deines Anbieters anfallen.|Telefonnummer|Land auswählen|Code eingeben|Keinen Code erhalten?|Nummer ändern|E-Mail hinzufügen|Dein Name|Fortfahren|Abmelden|Chats|+ Neuer Chat|Nachricht|Senden|Ist diese Telefonnummer korrekt?|Ja|Nein|Verbindung wird hergestellt…`,
ja:`Zanplyへようこそ|<a href="#">プライバシーポリシー</a>をお読みください。「次へ」をタップすると<a href="#">利用規約</a>に同意したことになります。|次へ|アプリをダウンロード|電話番号を入力してください|Zanplyは電話番号の確認が必要です。通信料がかかる場合があります。|電話番号|国を選択|コードを入力|コードが届きませんか？|番号を変更|メールアドレスを追加|お名前|続ける|ログアウト|チャット|+ 新しいチャット|メッセージ|送信|この電話番号で合っていますか？|はい|いいえ|接続中…`,
tr:`Zanply'e hoş geldiniz|<a href="#">Gizlilik Politikalarımızı</a> okuyun. <a href="#">Hizmet Şartlarımızı</a> kabul etmek için "İleri"ye dokunun.|İleri|Uygulamayı indir|Telefon numaranızı girin|Zanply telefon numaranızı doğrulamalıdır. Operatör ücretleri uygulanabilir.|Telefon numarası|Bir ülke seçin|Kodu girin|Kodu almadınız mı?|Numarayı değiştir|E-postanızı ekleyin|Adınız|Devam|Çıkış yap|Sohbetler|+ Yeni sohbet|Mesaj|Gönder|Bu telefon numarası doğru mu?|Evet|Hayır|Bağlanıyor…`,
id:`Selamat datang di Zanply|Baca <a href="#">Kebijakan Privasi</a> kami. Ketuk "Berikutnya" untuk menerima <a href="#">Ketentuan Layanan</a> kami.|Berikutnya|Unduh aplikasi|Masukkan nomor telepon Anda|Zanply perlu memverifikasi nomor telepon Anda. Biaya operator mungkin berlaku.|Nomor telepon|Pilih negara|Masukkan kode|Tidak menerima kode?|Ubah nomor|Tambahkan email Anda|Nama Anda|Lanjutkan|Keluar|Obrolan|+ Obrolan baru|Pesan|Kirim|Apakah nomor telepon ini benar?|Ya|Tidak|Menghubungkan…`
    };
      TR = {};
      Object.keys(TR_RAW).forEach(function (k) { TR[k] = TR_RAW[k].split('|'); });
      RTL = ['ar', 'ur', 'fa', 'he', 'yi', 'ps', 'sd', 'ug', 'dv', 'ckb'];
      lang = 'en';
      MAP = [['#welcomeView h1', 0], ['#welcomeView .w-terms', 1, 'h'], ['#btnAgree', 2], ['#btnInstall', 3], ['#stepPhone h2', 4], ['#stepPhone .sub', 5], ['#phone', 6, 'p'], ['#cvTitle', 7], ['#stepCode h2', 8], ['#btnDidnt', 9], ['#btnBack', 10], ['#stepEmail h2', 11], ['#stepName h2', 12], ['#btnName', 13], ['#btnLogout', 14], ['#tabChats .nl', 15], ['#msgInput', 17, 'p'], ['.cf-box p', 19], ['#btnConfirmYes', 20], ['#btnConfirmNo', 21], ['#chatSearch', 23, 'p'], ['#menuContacts', 24], ['#menuSettings', 25], ['#menuProfile', 26], ['#fAll', 27], ['#fUnread', 28], ['#fFav', 29], ['#fGroups', 30], ['#btnEmailSkip', 31], ['#btnSend', 2], ['#btnEmail', 2]];
      triedLang = {};
        /* ---------- Whole-app translation: every screen, any language in the list ---------- */
      ZTR = (function () {
      var GM = { he: 'iw', fil: 'tl', jv: 'jw', nb: 'no', zh: 'zh-CN', yue: 'zh-TW', wuu: 'zh-CN', bo: 'zh-CN', dz: 'ne', mni: 'mni-Mtei', rn: 'rw', wo: 'fr', ff: 'fr', ss: 'zu', nd: 'zu', ve: 'st', tn: 'st', kg: 'ln', lu: 'lg', sg: 'fr', ki: 'sw', luo: 'sw', kam: 'sw', gaa: 'ak', br: 'fr', oc: 'ca', fo: 'da', sc: 'it', rm: 'de', an: 'es', ast: 'es', ba: 'ru', cv: 'ru', sah: 'ru', ce: 'ru', os: 'ru', ab: 'ka', kl: 'da', se: 'no', to: 'sm', fj: 'sm', ty: 'mi', ch: 'sm', mh: 'sm', tpi: 'en', bi: 'en', pap: 'es', nah: 'es', nv: 'en', iu: 'en', chr: 'en', oj: 'en', cr: 'en', ia: 'es', vo: 'de', io: 'eo', pi: 'sa', mwr: 'hi', raj: 'hi', sat: 'hi', ks: 'ur', brx: 'hi', tcy: 'kn', kha: 'en', war: 'ceb', pam: 'tl', min: 'id', ban: 'id', ace: 'id', mad: 'id', bug: 'id', tet: 'pt', shn: 'th', zgh: 'ar', kab: 'fr' }, cache = {}, cl = '', waiting = [], timer = 0, busy = false, lnames = null, obs = null;
      var SKIP = '#msgs,#chatList,#msgInput,.bub,.av,.zav,.znm,.zhead .sub,script,style,textarea,input,select,option,code,pre,svg,[data-notr],[contenteditable="true"]';
      function tl() { return GM[lang] || GM[lang.split('-')[0]] || lang; }
      function isEn() { return lang === 'en' || lang.indexOf('en-') === 0; }
      function loadC() { if (cl === lang) return; cl = lang; try { cache = JSON.parse(localStorage.getItem('zaply_trc_' + lang) || '{}'); } catch (e) { cache = {}; } }
      function saveC() { try { localStorage.setItem('zaply_trc_' + lang, JSON.stringify(cache)); } catch (e) { try { cache = {}; localStorage.removeItem('zaply_trc_' + lang); } catch (x) {} } }
      function isLangName(s) { if (!lnames) { lnames = {}; LANGS.forEach(function (l) { lnames[l.n] = 1; }); } return !!lnames[s]; }
      function staticOwns(n) { var b0 = lang.split('-')[0]; return !!(TR[lang] || TR[b0]) && n.parentNode && n.parentNode.closest && n.parentNode.closest('#welcomeView,#authView,#countryView'); }
      function okNode(n) { var p = n.parentNode; if (!p || p.nodeType !== 1) return false; if (p.closest && p.closest(SKIP)) return false; return true; }
      function keyOf(s) { return s.replace(/\s+/g, ' ').trim(); }
      function handle(n) {
        if (n._zt !== undefined && n._zt === n.nodeValue) return;
        var v = n.nodeValue; if (!/[A-Za-z]{2}/.test(v) || !okNode(n)) return;
        n._zo = v; if (isEn() || staticOwns(n)) return;
        var k = keyOf(v); if (isLangName(k)) return;
        if (cache[k]) put(n, k); else waiting.push(n);
      }
      function put(n, k) { var o = n._zo, lead = (o.match(/^\s*/) || [''])[0], trail = (o.match(/\s*$/) || [''])[0]; n._zt = lead + cache[k] + trail; n.nodeValue = n._zt; }
      function scan(root) {
        if (!root) return;
        if (root.nodeType === 3) return handle(root);
        if (root.nodeType !== 1) return;
        var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) handle(n);
        var els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[aria-label]') : []; Array.prototype.forEach.call(els, attrs); if (root.hasAttribute && (root.hasAttribute('placeholder') || root.hasAttribute('aria-label'))) attrs(root);
      }
      function attrs(el) {
        if (el.closest && el.closest(SKIP.replace('input,', '').replace('textarea,', ''))) return;
        ['placeholder', 'aria-label'].forEach(function (a) {
          var v = el.getAttribute(a); if (!v || !/[A-Za-z]{2}/.test(v)) return; el._zoa = el._zoa || {}; var z = el._zoa[a];
          if (!z || (z.t !== v && z.o !== v)) z = el._zoa[a] = { o: v, t: v };
          if (isEn()) return; var k = keyOf(z.o);
          if (cache[k]) { if (v !== cache[k]) { z.t = cache[k]; el.setAttribute(a, cache[k]); } } else if (v === z.o) waiting.push({ el: el, a: a, k: k });
        });
      }
      function gt(texts) {
        var url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=' + encodeURIComponent(tl()) + '&dt=t&q=' + encodeURIComponent(texts.join('\n'));
        return fetch(url).catch(function () { try { if (!window.__ztn) { window.__ztn = 1; toast('No internet. The language will switch as soon as you are online.'); setTimeout(function () { window.__ztn = 0; }, 15000); } } catch (e2) {} var er = new Error('net'); er.net = 1; throw er; }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { var out = (j[0] || []).map(function (x) { return x[0] || ''; }).join(''), parts = out.replace(/\n+$/, '').split('\n'); if (parts.length !== texts.length) throw 0; return parts.map(function (s) { return s.trim(); }); });
      }
      function one(t) { return gt([t]).then(function (a) { return a[0]; }).catch(function () { return null; }); }
      function flush() {
        timer = 0; if (busy || isEn()) return; var items = waiting; waiting = []; if (!items.length) return; busy = true; loadC();
        var keys = {}, list = []; items.forEach(function (it) { var k = it.k || keyOf(it.nodeValue != null ? it._zo : ''); if (k && !cache[k] && !keys[k]) { keys[k] = 1; list.push(k); } });
        var batches = [], cur = [], len = 0; list.forEach(function (k) { if (len + k.length > 1400 || cur.length >= 40) { batches.push(cur); cur = []; len = 0; } cur.push(k); len += k.length + 3; }); if (cur.length) batches.push(cur);
        var myLang = lang;
        var chain = batches.reduce(function (p, bt) { return p.then(function () { return gt(bt).catch(function (e) { return e && e.net ? [] : Promise.all(bt.map(one)); }).then(function (res) { if (myLang !== lang) return; bt.forEach(function (k, i) { if (res[i]) cache[k] = res[i]; }); }); }); }, Promise.resolve());
        chain.then(function () { busy = false; if (myLang !== lang) { api.apply(); return; } saveC(); items.forEach(function (it) { if (it.el) { var k = it.k; if (cache[k] && it.el.isConnected !== false) { it.el._zoa[it.a].t = cache[k]; it.el.setAttribute(it.a, cache[k]); } } else if (it.isConnected !== false && it._zo != null && it._zt !== it.nodeValue) { var k2 = keyOf(it._zo); if (cache[k2]) put(it, k2); } }); if (waiting.length) kick(); });
      }
      function kick() { if (!timer) timer = setTimeout(flush, 150); }
      function restore() {
        var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) if (n._zo != null && n._zt === n.nodeValue) { n.nodeValue = n._zo; n._zt = undefined; }
        Array.prototype.forEach.call(document.querySelectorAll('[placeholder],[aria-label]'), function (el) { if (!el._zoa) return; ['placeholder', 'aria-label'].forEach(function (a) { var x = el._zoa[a]; if (x && el.getAttribute(a) === x.t) el.setAttribute(a, x.o); }); });
      }
      var api = {
        apply: function () {
          loadC(); restore(); waiting = [];
          if (!obs) { obs = new MutationObserver(function (ms) { if (isEn()) return; ms.forEach(function (m) { if (m.type === 'characterData') handle(m.target); else if (m.type === 'attributes') attrs(m.target); else Array.prototype.forEach.call(m.addedNodes, scan); }); if (waiting.length) kick(); }); obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label'] }); }
          if (isEn()) return; scan(document.body); if (waiting.length) kick();
        }
      };
      return api;
    })();
      window.addEventListener('online', function () { try { ZTR.apply(); } catch (e) {} });
      langSel = $('lang');
      LANGS.forEach(function (l) { var o = document.createElement('option'); o.value = l.c; o.textContent = l.n; langSel.appendChild(o); });
      try { sv = localStorage.getItem('zaply_lang'); if (sv && LANGS.some(function (l) { return l.c === sv; })) lang = sv; } catch (e) {}
      langSel.value = lang;
      langSel.addEventListener('change', function () { lang = langSel.value; try { localStorage.setItem('zaply_lang', lang); } catch (e) {} applyLang(); });
      applyLang();
      l2 = $('lang2');
      LANGS.forEach(function (l) { var o = document.createElement('option'); o.value = l.c; o.textContent = l.n; l2.appendChild(o); });
      l2.value = lang;
      l2.addEventListener('change', function () { lang = l2.value; langSel.value = lang; try { localStorage.setItem('zaply_lang', lang); } catch (e) {} applyLang(); });
    }
