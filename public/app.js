/* Bolo Khata — app: voice loop, ledger, confirmation, reminders */
(function () {
  'use strict';
  var P = window.BoloParser;
  var $ = function (id) { return document.getElementById(id); };
  var STORE = 'boloKhata.v1';

  /* ---------- Words on screen and spoken ---------- */
  var STR = {
    hi: {
      coverTag: 'आप बोलिए, खाता लिखेगा।', coverNote: 'हिंदी, हिंग्लिश या English में उधार और जमा बोलिए। हिसाब इसी डिवाइस पर रहता है।',
      coverKey: '<kbd>Space</kbd> दबाकर भी बोल सकते हैं।', settings: 'सेटिंग्स', outstanding: 'बाज़ार में बाकी',
      todayCredit: 'आज उधार दिया', todayPaid: 'आज जमा मिला', ledgerTitle: 'ग्राहकों का खाता', colCustomer: 'ग्राहक', colBalance: 'बाकी',
      empty: 'खाता खाली है। माइक दबाकर पहली एंट्री बोलिए।', settled: 'हिसाब साफ़', advance: 'अग्रिम',
      trySaying: 'ऐसे बोलकर देखें', typeInstead: 'टाइप करें', typePh: 'जैसे: रमेश को 250 का उधार दिया', enter: 'लिखो',
      tapToSpeak: 'बोलने के लिए दबाएँ', idle: 'माइक दबाएँ और बोलें', listening: 'सुन रहा हूँ…', thinking: 'समझ रहा हूँ…', speaking: 'बोल रहा हूँ…',
      credit: 'उधार', payment: 'जमा', newCustomer: 'नया ग्राहक', confirmQ: 'सही है?', askQ: 'उधार दिया या जमा मिला?',
      confirmYes: 'हाँ, लिखो', confirmNo: 'नहीं', pickCredit: 'उधार दिया', pickPayment: 'जमा मिला',
      confirmHint: 'बोलिए “हाँ”, “नहीं”, या सही रकम, जैसे “300 था”', askHint: 'बोलिए “उधार” या “जमा”',
      saved: 'लिख दिया', undo: 'वापस लें', undone: 'एंट्री हटा दी', close: 'बंद करें',
      phone: 'मोबाइल नंबर (WhatsApp)', remindBtn: 'WhatsApp पर याद दिलाएँ', colDate: 'तारीख़', colDetails: 'विवरण',
      shopNameLabel: 'दुकान का नाम', smartTitle: 'स्मार्ट समझ (AI)', privacyTitle: 'आपका डेटा',
      privacyBody: 'सारा हिसाब इसी ब्राउज़र में सेव होता है। आवाज़ पहचानने के लिए Chrome आपकी आवाज़ Google को भेजता है।',
      resetDemo: 'डेमो हिसाब फिर से भरें', clearAll: 'सारा हिसाब मिटाएँ', clearConfirm: 'सारे ग्राहक और एंट्री मिट जाएँगे। यह वापस नहीं होगा। मिटाएँ?',
      aiOff: 'बंद: API key सेट नहीं है। ऐप में बनी समझ (बिना इंटरनेट AI के) सारे काम कर रही है।',
      aiServer: 'चालू: Gemini (सर्वर key से)। जब ऐप की अपनी समझ से बात साफ़ न हो, तब इस्तेमाल होता है।',
      aiChrome: 'चालू: Chrome में बनी AI (Gemini Nano, डिवाइस पर)। जब ऐप की अपनी समझ से बात साफ़ न हो, तब इस्तेमाल होता है।',
      today: 'आज', yesterday: 'कल', daysAgo: '{n} दिन पहले', lastOn: 'आखिरी एंट्री {when}',
      noVoice: 'इस ब्राउज़र में आवाज़ नहीं चलती। Google Chrome में खोलें, या नीचे टाइप करें।',
      micDenied: 'माइक बंद है। पता-बार में ताले के निशान पर दबाकर माइक की इजाज़त दें।', retry: 'फिर कोशिश करें',
      network: 'आवाज़ पहचानने के लिए इंटरनेट चाहिए। तब तक नीचे टाइप कर सकते हैं।', noMic: 'कोई माइक नहीं मिला। माइक लगाकर फिर कोशिश करें।',
      typeFallback: 'बोलने में दिक्कत आ रही है? नीचे टाइप कर दीजिए।', insecure: 'माइक के लिए ऐप को localhost या https पर खोलें।',
      waMsg: 'नमस्ते {name} जी, {shop} में आपका {balance} बाकी है। सुविधा अनुसार चुका दें। धन्यवाद।',
      sayHello: 'नमस्ते! बोलिए, जैसे: रमेश को ढाई सौ का उधार दिया।',
      sayConfirmCredit: '{name} को {amount} उधार। सही है?', sayConfirmPayment: '{name} से {amount} जमा। सही है?',
      sayAsk: '{name}, {amount}। उधार दिया या जमा मिला?', sayAskAgain: 'उधार बोलिए या जमा।', sayYesNo: 'हाँ या नहीं बोलिए।',
      saySaved: 'लिख दिया। {name} का कुल बाकी {balance}।', saySavedSettled: 'लिख दिया। {name} का हिसाब साफ़ है।',
      saySavedAdvance: 'लिख दिया। {name} का {balance} अग्रिम जमा है।', sayCancelled: 'ठीक है, नहीं लिखा।',
      sayBalance: '{name} का बाकी {balance} है।', sayBalanceZero: '{name} का कोई बाकी नहीं है।', sayBalanceAdvance: '{name} का {balance} अग्रिम जमा है।',
      sayNoCustomer: '{name} नाम का कोई ग्राहक नहीं मिला।',
      saySummaryToday: 'आज {credit} उधार गया और {paid} जमा आया। बाज़ार में कुल {total} बाकी है।',
      saySummary: 'बाज़ार में कुल {total} बाकी है, {count} ग्राहकों पर।',
      sayRemind: '{name} के लिए WhatsApp संदेश तैयार है। हरे बटन पर दबाइए।', sayRemindZero: '{name} का कोई बाकी नहीं है, याद दिलाने की ज़रूरत नहीं।',
      sayUnknown: 'समझ नहीं आया। ऐसे बोलिए: रमेश को 250 का उधार दिया।', sayNoName: 'किसका हिसाब है? नाम के साथ फिर से बोलिए।',
      sayNoisy: 'थोड़ा शोर है। फिर से बोलिए?', sayNothing: 'कुछ सुनाई नहीं दिया। फिर से बोलिए।',
      sayHelp: 'आप बोल सकते हैं: रमेश को 250 का उधार दिया। सुनीता ने 500 जमा किए। रमेश का कितना बाकी है। या, आज का हिसाब।',
      sayUndo: 'पिछली एंट्री हटा दी: {name}, {amount}।', sayNothingUndo: 'हटाने के लिए कोई एंट्री नहीं है।',
      rupees: '{n} रुपये',
      chips: ['रमेश को 250 का उधार दिया', 'सुनीता ने 500 जमा किए', 'रमेश का कितना बाकी है?', 'आज का हिसाब', 'Salim ne dedh hazaar wapas diye', 'प्रिया को रिमाइंडर भेजो']
    },
    en: {
      coverTag: 'Speak, and your khata writes itself.', coverNote: 'Say credit and payments in Hindi, Hinglish or English. Your ledger stays on this device.',
      coverKey: 'You can also press <kbd>Space</kbd> to talk.', settings: 'Settings', outstanding: 'Owed to you',
      todayCredit: 'Credit today', todayPaid: 'Paid today', ledgerTitle: 'Customer ledger', colCustomer: 'Customer', colBalance: 'Balance',
      empty: 'Your khata is empty. Tap the mic and say your first entry.', settled: 'Settled', advance: 'Advance',
      trySaying: 'Try saying', typeInstead: 'Type instead', typePh: 'e.g. Gave Ramesh 250 on credit', enter: 'Enter',
      tapToSpeak: 'Tap to speak', idle: 'Tap the mic and speak', listening: 'Listening…', thinking: 'Working it out…', speaking: 'Speaking…',
      credit: 'Credit', payment: 'Paid', newCustomer: 'New customer', confirmQ: 'Is this right?', askQ: 'Credit given or payment received?',
      confirmYes: 'Yes, save', confirmNo: 'No', pickCredit: 'Credit given', pickPayment: 'Payment received',
      confirmHint: 'Say “yes”, “no”, or the right amount, like “it was 300”', askHint: 'Say “credit” or “paid”',
      saved: 'Saved', undo: 'Undo', undone: 'Entry removed', close: 'Close',
      phone: 'Mobile number (WhatsApp)', remindBtn: 'Remind on WhatsApp', colDate: 'Date', colDetails: 'Details',
      shopNameLabel: 'Shop name', smartTitle: 'Smart understanding (AI)', privacyTitle: 'Your data',
      privacyBody: 'Your ledger is saved in this browser only. To recognise speech, Chrome sends your voice to Google.',
      resetDemo: 'Reload demo ledger', clearAll: 'Erase all entries', clearConfirm: 'All customers and entries will be erased. This cannot be undone. Erase?',
      aiOff: 'Off: API key not set. The built-in parser is handling everything, with no AI service needed.',
      aiServer: 'On: Gemini (server key). Used only when the built-in parser is unsure.',
      aiChrome: 'On: Chrome built-in AI (Gemini Nano, on device). Used only when the built-in parser is unsure.',
      today: 'today', yesterday: 'yesterday', daysAgo: '{n} days ago', lastOn: 'Last entry {when}',
      noVoice: 'Voice input needs Google Chrome. You can still type below.',
      micDenied: 'The microphone is blocked. Click the lock icon in the address bar and allow the microphone.', retry: 'Try again',
      network: 'Speech recognition needs internet. You can type below meanwhile.', noMic: 'No microphone found. Connect one and try again.',
      typeFallback: 'Having trouble? Type it below.', insecure: 'Open the app on localhost or https to use the microphone.',
      waMsg: 'Hello {name}, {balance} is due at {shop}. Please pay when convenient. Thank you.',
      sayHello: 'Hello! Say something like: gave Ramesh 250 on credit.',
      sayConfirmCredit: '{amount} credit to {name}. Is that right?', sayConfirmPayment: '{amount} received from {name}. Is that right?',
      sayAsk: '{name}, {amount}. Was that credit given or payment received?', sayAskAgain: 'Say credit or paid.', sayYesNo: 'Please say yes or no.',
      saySaved: 'Saved. {name} now owes {balance}.', saySavedSettled: 'Saved. {name} is all settled.',
      saySavedAdvance: 'Saved. {name} has {balance} in advance.', sayCancelled: 'Okay, not saved.',
      sayBalance: '{name} owes {balance}.', sayBalanceZero: '{name} owes nothing.', sayBalanceAdvance: '{name} has {balance} in advance.',
      sayNoCustomer: 'There is no customer called {name}.',
      saySummaryToday: 'Today you gave {credit} on credit and received {paid}. In total, {total} is owed to you.',
      saySummary: '{total} is owed to you by {count} customers.',
      sayRemind: 'A WhatsApp reminder for {name} is ready. Tap the green button.', sayRemindZero: '{name} owes nothing, so no reminder is needed.',
      sayUnknown: 'I did not get that. Try: gave Ramesh 250 on credit.', sayNoName: 'Whose entry is this? Please say it again with the name.',
      sayNoisy: 'It is a bit noisy. Could you say that again?', sayNothing: 'I did not hear anything. Please try again.',
      sayHelp: 'You can say: gave Ramesh 250 on credit. Sunita paid 500. How much does Ramesh owe. Or, today\'s summary.',
      sayUndo: 'Removed the last entry: {name}, {amount}.', sayNothingUndo: 'There is no entry to remove.',
      rupees: '{n} rupees',
      chips: ['Gave Ramesh 250 on credit', 'Sunita paid 500', 'How much does Ramesh owe?', "Today's summary", 'Salim ne dedh hazaar wapas diye', 'Send Priya a reminder']
    }
  };

  /* ---------- State ---------- */
  var state = load();
  var ui = { pending: null, failures: 0, listening: false, rec: null, lastSource: 'voice', micGranted: false, ai: 'off', toastTimer: null, openCustomer: null };

  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(STORE));
      if (s && s.customers && s.entries) return s;
    } catch (e) { /* storage unavailable or corrupt */ }
    return demoData();
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* private mode */ } }

  function demoData() {
    var d = function (daysAgo, h) { var t = new Date(); t.setDate(t.getDate() - daysAgo); t.setHours(h || 11, 15, 0, 0); return t.getTime(); };
    var c = [
      { id: 'c1', name: 'Ramesh', nameHi: 'रमेश', phone: '' },
      { id: 'c2', name: 'Sunita', nameHi: 'सुनीता', phone: '' },
      { id: 'c3', name: 'Salim', nameHi: 'सलीम', phone: '' },
      { id: 'c4', name: 'Priya', nameHi: 'प्रिया', phone: '' },
      { id: 'c5', name: 'Gopal', nameHi: 'गोपाल', phone: '' }
    ];
    var e = [
      ['c3', 'credit', 2500, 'चावल 10 किलो, तेल', 8, 10], ['c2', 'credit', 1200, 'महीने का राशन', 6, 18], ['c5', 'credit', 600, 'आटा, दाल', 5, 9],
      ['c1', 'credit', 800, 'राशन', 5, 19], ['c2', 'payment', 500, '', 3, 12], ['c5', 'payment', 600, '', 2, 17],
      ['c1', 'credit', 400, 'दूध, ब्रेड', 2, 8], ['c1', 'payment', 300, '', 1, 20], ['c4', 'credit', 350, 'साबुन, तेल', 0, 9]
    ].map(function (x, i) { return { id: 'e' + i, customerId: x[0], type: x[1], amount: x[2], note: x[3], at: d(x[4], x[5]) }; });
    return { customers: c, entries: e, settings: { lang: 'hi', shop: { hi: 'शर्मा किराना', en: 'Sharma Kirana' } } };
  }

  var lang = function () { return state.settings.lang || 'hi'; };
  function t(k, vars) {
    var s = STR[lang()][k]; if (s === undefined) s = STR.en[k] || k;
    if (vars) Object.keys(vars).forEach(function (v) { s = s.split('{' + v + '}').join(vars[v]); });
    return s;
  }
  function shopName() { var s = state.settings.shop; return typeof s === 'string' ? s : (s[lang()] || s.hi || s.en); }
  function money(n) { var neg = n < 0; n = Math.abs(Math.round(n)); return (neg ? '−' : '') + '₹' + n.toLocaleString('en-IN'); }
  function spokenMoney(n) { return t('rupees', { n: Math.abs(Math.round(n)) }); }
  function displayName(c) { return (lang() === 'hi' && c.nameHi) ? c.nameHi : c.name; }
  function pendingName(p) { return p.customer ? displayName(p.customer) : ((lang() === 'hi' && p.nameHi) ? p.nameHi : p.name); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---------- Ledger maths ---------- */
  function balanceOf(id) {
    return state.entries.reduce(function (s, e) { return e.customerId !== id ? s : s + (e.type === 'credit' ? e.amount : -e.amount); }, 0);
  }
  function lastEntryAt(id) { return state.entries.reduce(function (m, e) { return e.customerId === id && e.at > m ? e.at : m; }, 0); }
  function isToday(ts) { var a = new Date(ts), b = new Date(); return a.toDateString() === b.toDateString(); }
  function totals() {
    var out = 0, count = 0, credit = 0, paid = 0;
    state.customers.forEach(function (c) { var b = balanceOf(c.id); if (b > 0) { out += b; count++; } });
    state.entries.forEach(function (e) { if (isToday(e.at)) { if (e.type === 'credit') credit += e.amount; else paid += e.amount; } });
    return { out: out, count: count, credit: credit, paid: paid };
  }
  function when(ts) {
    var days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(ts).setHours(0, 0, 0, 0)) / 864e5);
    return days <= 0 ? t('today') : days === 1 ? t('yesterday') : t('daysAgo', { n: days });
  }

  /* ---------- Rendering ---------- */
  function applyStrings() {
    document.documentElement.lang = lang();
    document.querySelectorAll('[data-t]').forEach(function (el) {
      var v = t(el.getAttribute('data-t'));
      if (v.indexOf('<kbd>') >= 0) el.innerHTML = v; else el.textContent = v;
    });
    document.querySelectorAll('[data-t-label]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-t-label'))); });
    document.querySelectorAll('.lang-btn').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang())); });
    $('typeInput').placeholder = t('typePh');
    $('shopName').textContent = shopName();
    var chips = $('chips'); chips.innerHTML = '';
    t('chips').forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = c;
      b.addEventListener('click', function () { stopListening(); handle(c, 'chip'); });
      chips.appendChild(b);
    });
    if (!ui.listening && !ui.pending) setStatus(t('idle'));
    renderAi();
  }

  function render(highlightId) {
    var tot = totals();
    $('totalOut').textContent = money(tot.out);
    $('todayCredit').textContent = money(tot.credit);
    $('todayPaid').textContent = money(tot.paid);
    var list = $('ledger'); list.innerHTML = '';
    var rows = state.customers.map(function (c) { return { c: c, bal: balanceOf(c.id), last: lastEntryAt(c.id) }; });
    rows.sort(function (a, b) { return (b.bal > 0) - (a.bal > 0) || b.last - a.last; });
    rows.forEach(function (r) {
      var li = document.createElement('li');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'row'; b.dataset.id = r.c.id;
      var amtClass = r.bal > 0 ? '' : r.bal < 0 ? ' advance' : ' settled';
      var amtText = r.bal > 0 ? money(r.bal) : r.bal < 0 ? t('advance') + ' ' + money(-r.bal) : t('settled');
      b.innerHTML = '<span><span class="row-name"></span><span class="row-when"></span></span><span class="row-amt' + amtClass + '"></span>';
      b.querySelector('.row-name').textContent = displayName(r.c);
      b.querySelector('.row-when').textContent = r.last ? t('lastOn', { when: when(r.last) }) : '';
      b.querySelector('.row-amt').textContent = amtText;
      b.addEventListener('click', function () { openCustomer(r.c.id); });
      if (r.c.id === highlightId) {
        b.classList.add('inked');
        setTimeout(function () { b.classList.remove('inked'); }, 4200);
      }
      li.appendChild(b); list.appendChild(li);
    });
    $('empty').hidden = state.customers.length > 0;
    if (highlightId) {
      var row = list.querySelector('[data-id="' + highlightId + '"]');
      if (row) row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    if (ui.openCustomer && $('custSheet').open) fillCustomer(ui.openCustomer);
  }

  function setStatus(s) { $('status').textContent = s; }
  function setMic(s) { $('mic').dataset.state = s; }
  function showHeard(text, interim) { var h = $('heard'); h.textContent = text ? '“' + text + '”' : ''; h.classList.toggle('interim', !!interim); }

  function banner(text, actionLabel, action) {
    $('banner').hidden = !text; $('bannerText').textContent = text || '';
    var btn = $('bannerAction'); btn.hidden = !actionLabel; btn.textContent = actionLabel || ''; btn.onclick = action || null;
  }

  function toast(text, withUndo) {
    $('toastText').textContent = text; $('toastUndo').hidden = !withUndo; $('toast').hidden = false;
    clearTimeout(ui.toastTimer); ui.toastTimer = setTimeout(function () { $('toast').hidden = true; }, 6000);
  }

  /* ---------- Speaking ---------- */
  var voices = [];
  function loadVoices() { if ('speechSynthesis' in window) voices = speechSynthesis.getVoices(); }
  if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function pickVoice() {
    var want = lang() === 'hi' ? 'hi-IN' : 'en-IN';
    var norm = function (v) { return (v.lang || '').replace('_', '-'); };
    return voices.find(function (v) { return norm(v) === want && /google|natural|neural/i.test(v.name); }) ||
      voices.find(function (v) { return norm(v) === want; }) ||
      (lang() === 'en' ? voices.find(function (v) { return /^en-(GB|US)/.test(norm(v)); }) : voices.find(function (v) { return norm(v).indexOf('hi') === 0; })) || null;
  }
  function speak(text, then) {
    setStatus(text);
    if (!('speechSynthesis' in window)) { if (then) setTimeout(then, 400); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    var v = pickVoice(); if (v) u.voice = v;
    u.lang = v ? v.lang : (lang() === 'hi' ? 'hi-IN' : 'en-IN');
    u.rate = 1.0;
    var done = false;
    var finish = function () { if (done) return; done = true; clearTimeout(guard); if (!ui.listening) setMic('idle'); if (then) then(); };
    var guard = setTimeout(finish, 1800 + text.length * 85);   // Chrome sometimes never fires onend
    u.onend = finish; u.onerror = finish;
    setMic('speaking');
    speechSynthesis.speak(u);
  }

  /* ---------- Listening ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var audio = { stream: null, ctx: null, raf: 0 };

  function startLevelMeter(stream) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      audio.ctx = audio.ctx || new Ctx();
      var src = audio.ctx.createMediaStreamSource(stream), an = audio.ctx.createAnalyser();
      an.fftSize = 512; src.connect(an);
      var buf = new Uint8Array(an.fftSize), mic = $('mic');
      var tick = function () {
        an.getByteTimeDomainData(buf);
        var sum = 0; for (var i = 0; i < buf.length; i++) { var x = (buf[i] - 128) / 128; sum += x * x; }
        mic.style.setProperty('--lvl', Math.min(1, Math.sqrt(sum / buf.length) * 5).toFixed(3));
        audio.raf = requestAnimationFrame(tick);
      };
      tick();
    } catch (e) { /* level meter is decoration only */ }
  }
  function stopLevelMeter() {
    cancelAnimationFrame(audio.raf); $('mic').style.setProperty('--lvl', 0);
    if (audio.stream) { audio.stream.getTracks().forEach(function (tr) { tr.stop(); }); audio.stream = null; }
  }

  function startListening() {
    if (!SR) { banner(t('noVoice')); openTyping(); return; }
    if (!window.isSecureContext) { banner(t('insecure')); openTyping(); return; }
    if (ui.listening) return;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    var go = function (stream) {
      ui.micGranted = true; banner('');
      if (stream) { audio.stream = stream; startLevelMeter(stream); }
      var rec = new SR();
      rec.lang = lang() === 'hi' ? 'hi-IN' : 'en-IN';
      rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 4;
      var finalGot = false, errored = false;
      rec.onresult = function (ev) {
        var interim = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          var r = ev.results[i];
          if (r.isFinal) {
            finalGot = true;
            var alts = []; for (var a = 0; a < r.length; a++) alts.push({ text: r[a].transcript.trim(), conf: r[a].confidence });
            stopListening();
            onFinal(alts);
            return;
          }
          interim += r[0].transcript;
        }
        showHeard(interim.trim(), true);
      };
      rec.onerror = function (ev) {
        errored = true; stopListening();
        if (ev.error === 'no-speech') return fail('sayNothing');
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') return micBlocked();
        if (ev.error === 'network') { banner(t('network')); openTyping(); return setStatus(t('network')); }
        if (ev.error === 'audio-capture') { banner(t('noMic')); openTyping(); return; }
        setStatus(t('idle'));
      };
      rec.onend = function () { if (ui.rec === rec) stopListening(); if (!finalGot && !errored && !ui.pending) setStatus(t('idle')); };
      ui.rec = rec; ui.listening = true;
      setMic('listening'); setStatus(t('listening')); showHeard('');
      try { rec.start(); } catch (e) { stopListening(); }
    };
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
        .then(go)
        .catch(function (err) {
          if (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) micBlocked();
          else if (err && err.name === 'NotFoundError') { banner(t('noMic')); openTyping(); }
          else go(null);
        });
    } else go(null);
  }

  function stopListening() {
    ui.listening = false;
    var rec = ui.rec; ui.rec = null;
    if (rec) { rec.onresult = null; try { rec.abort(); } catch (e) { /* already stopped */ } }
    stopLevelMeter();
    if ($('mic').dataset.state === 'listening') setMic('idle');
  }

  function micBlocked() {
    setMic('idle');
    banner(t('micDenied'), t('retry'), function () { banner(''); startListening(); });
    openTyping();
  }

  function onFinal(alts) {
    var best = alts[0];
    if (!best || !best.text) return fail('sayNothing');
    // Chrome often reports confidence 0 (unknown); only treat a real low score as noise
    var lowConf = best.conf > 0 && best.conf < 0.35;
    // Prefer the first alternative the parser can act on
    var chosen = best;
    if (!ui.pending) {
      for (var i = 0; i < alts.length; i++) {
        if (P.parse(alts[i].text, state.customers).intent !== 'unknown') { chosen = alts[i]; break; }
      }
      if (lowConf && chosen === best && P.parse(best.text, state.customers).intent === 'unknown') { showHeard(best.text); return fail('sayNoisy'); }
    }
    handle(chosen.text, 'voice');
  }

  function fail(key) {
    ui.failures++;
    setMic('idle');
    if (ui.failures >= 2) {
      openTyping(true);
      speak(t(key) + ' ' + t('typeFallback'));
      setStatus(t('typeFallback'));
    } else speak(t(key));
  }

  function openTyping(focus) {
    $('typeForm').hidden = false; $('typeToggle').setAttribute('aria-expanded', 'true');
    if (focus) $('typeInput').focus();
  }

  function listenAgainIfVoice() {
    if ((ui.lastSource === 'voice' || ui.lastSource === 'chip') && ui.micGranted && SR) startListening();
    else setStatus(ui.pending ? t(ui.pending.stage === 'ask' ? 'askHint' : 'confirmHint') : t('idle'));
  }

  /* ---------- Understanding ---------- */
  function handle(text, source) {
    text = String(text || '').trim();
    if (!text) return;
    ui.lastSource = source;
    showHeard(text);
    if (ui.pending) return handleReply(text);
    var r = P.parse(text, state.customers);
    if (r.intent === 'unknown' && ui.ai !== 'off') {
      setMic('thinking'); setStatus(t('thinking'));
      aiParse(text).then(function (a) { act(a || r); }).catch(function () { act(r); });
      return;
    }
    act(r);
  }

  function act(r) {
    switch (r.intent) {
      case 'credit': case 'payment': case 'ask':
        if (!r.name) return fail('sayNoName');
        ui.failures = 0;
        ui.pending = { type: r.intent === 'ask' ? null : r.intent, amount: r.amount, customer: r.customer, name: r.name, nameHi: r.nameHi, isNew: r.isNew, note: r.note || '', stage: r.intent === 'ask' ? 'ask' : 'confirm', retries: 0 };
        return showSlip(true);
      case 'balance': return sayBalance(r);
      case 'summary': ui.failures = 0; return saySummary(r.today);
      case 'remind': return remind(r);
      case 'undo': ui.failures = 0; return undoLast(true);
      case 'help': ui.failures = 0; return speak(t('sayHelp'));
      default: return fail('sayUnknown');
    }
  }

  function handleReply(text) {
    var p = ui.pending, rep = P.parseReply(text);
    if (p.stage === 'ask') {
      if (rep.kind === 'type') { p.type = rep.type; if (rep.amount) p.amount = rep.amount; p.stage = 'confirm'; return showSlip(true); }
      if (rep.kind === 'no') return cancelPending();
      return retryReply('sayAskAgain');
    }
    if (rep.kind === 'yes') return commit();
    if (rep.kind === 'no') return cancelPending();
    if (rep.kind === 'amount') { p.amount = rep.amount; return showSlip(true); }
    if (rep.kind === 'type') { p.type = rep.type; if (rep.amount) p.amount = rep.amount; return showSlip(true); }
    // Maybe they simply said a fresh entry instead of answering
    var fresh = P.parse(text, state.customers);
    if (fresh.intent === 'credit' || fresh.intent === 'payment') { ui.pending = null; return act(fresh); }
    retryReply('sayYesNo');
  }

  function retryReply(key) {
    var p = ui.pending; p.retries++;
    if (p.retries >= 2) { setMic('idle'); setStatus(t(p.stage === 'ask' ? 'askHint' : 'confirmHint')); speak(t(key)); return; }
    speak(t(key), listenAgainIfVoice);
  }

  function showSlip(speakIt) {
    var p = ui.pending, slip = $('slip');
    var ask = p.stage === 'ask';
    slip.hidden = false;
    slip.className = 'slip' + (ask ? ' is-ask' : p.type === 'payment' ? ' is-payment' : '');
    $('slipBadge').textContent = ask ? '' : t(p.type); $('slipBadge').hidden = ask;
    $('toast').hidden = true;
    $('slipNew').hidden = !p.isNew;
    $('slipName').textContent = pendingName(p);
    $('slipAmount').textContent = money(p.amount);
    $('slipNote').hidden = !p.note; $('slipNote').textContent = p.note;
    $('slipQ').textContent = ask ? t('askQ') : t('confirmQ');
    $('slipChoices').hidden = ask; $('typeChoices').hidden = !ask;
    $('slipHint').textContent = ask ? t('askHint') : t('confirmHint');
    $('tries').hidden = true;
    if (speakIt) {
      var vars = { name: pendingName(p), amount: spokenMoney(p.amount) };
      var line = ask ? t('sayAsk', vars) : t(p.type === 'credit' ? 'sayConfirmCredit' : 'sayConfirmPayment', vars);
      speak(line, listenAgainIfVoice);
    }
    (ask ? $('pickCredit') : $('yesBtn')).focus({ preventScroll: true });
  }

  function hideSlip() { $('slip').hidden = true; $('tries').hidden = false; }

  function commit() {
    var p = ui.pending; if (!p || !p.type) return;
    stopListening();
    var c = p.customer;
    if (!c) {
      // Recheck by name in case the same new person was added a moment ago
      c = P.matchCustomer(p.nameHi || p.name, state.customers);
      if (!c) { c = { id: 'c' + uid(), name: p.name, nameHi: p.nameHi || null, phone: '' }; state.customers.push(c); }
    }
    var entry = { id: 'e' + uid(), customerId: c.id, type: p.type, amount: p.amount, note: p.note, at: Date.now(), createdCustomer: !p.customer };
    state.entries.push(entry); save();
    ui.pending = null; ui.failures = 0; hideSlip();
    render(c.id);
    toast(t('saved') + ': ' + displayName(c) + ' ' + money(entry.amount), true);
    var bal = balanceOf(c.id), name = displayName(c);
    speak(bal > 0 ? t('saySaved', { name: name, balance: spokenMoney(bal) }) : bal < 0 ? t('saySavedAdvance', { name: name, balance: spokenMoney(-bal) }) : t('saySavedSettled', { name: name }));
  }

  function cancelPending() { stopListening(); ui.pending = null; hideSlip(); speak(t('sayCancelled')); }

  function undoLast(spoken) {
    stopListening();
    if (!state.entries.length) return speak(t('sayNothingUndo'));
    var last = state.entries.reduce(function (m, e) { return !m || e.at > m.at ? e : m; }, null);
    state.entries = state.entries.filter(function (e) { return e !== last; });
    var c = state.customers.find(function (x) { return x.id === last.customerId; });
    if (last.createdCustomer && !state.entries.some(function (e) { return e.customerId === last.customerId; }))
      state.customers = state.customers.filter(function (x) { return x.id !== last.customerId; });
    save(); render(); $('toast').hidden = true;
    var line = t('sayUndo', { name: c ? displayName(c) : '', amount: spokenMoney(last.amount) });
    if (spoken) speak(line); else { setStatus(line); toast(t('undone'), false); }
  }

  function findCustomer(r) {
    if (r.customer) return r.customer;
    if (r.name) return P.matchCustomer(r.nameHi || r.name, state.customers);
    return null;
  }

  function sayBalance(r) {
    var c = findCustomer(r);
    if (!c) return r.name ? speak(t('sayNoCustomer', { name: r.nameHi && lang() === 'hi' ? r.nameHi : r.name })) : fail('sayNoName');
    ui.failures = 0;
    var b = balanceOf(c.id), name = displayName(c);
    openCustomer(c.id);
    speak(b > 0 ? t('sayBalance', { name: name, balance: spokenMoney(b) }) : b < 0 ? t('sayBalanceAdvance', { name: name, balance: spokenMoney(-b) }) : t('sayBalanceZero', { name: name }));
  }

  function saySummary(todayOnly) {
    var tot = totals();
    speak(todayOnly ? t('saySummaryToday', { credit: spokenMoney(tot.credit), paid: spokenMoney(tot.paid), total: spokenMoney(tot.out) })
      : t('saySummary', { total: spokenMoney(tot.out), count: tot.count }));
  }

  function remind(r) {
    var c = findCustomer(r);
    if (!c) return r.name ? speak(t('sayNoCustomer', { name: r.name })) : fail('sayNoName');
    ui.failures = 0;
    var b = balanceOf(c.id);
    openCustomer(c.id);
    speak(t(b > 0 ? 'sayRemind' : 'sayRemindZero', { name: displayName(c) }));
  }

  /* ---------- Optional AI (only when the built-in parser is unsure) ---------- */
  function detectAi() {
    fetch('api/health', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (j && j.ai) { ui.ai = 'server'; renderAi(); }
      else checkChromeAi();
    }).catch(checkChromeAi);
  }
  function checkChromeAi() {
    try {
      if (window.LanguageModel && LanguageModel.availability) {
        LanguageModel.availability(LM_OPTS).then(function (a) { if (a === 'available') { ui.ai = 'chrome'; renderAi(); } }).catch(function () {});
      }
    } catch (e) { /* not supported */ }
  }
  function renderAi() { $('aiStatus').textContent = ui.ai === 'server' ? t('aiServer') : ui.ai === 'chrome' ? t('aiChrome') : t('aiOff'); }

  var LM_OPTS = { expectedInputs: [{ type: 'text', languages: ['en'] }], expectedOutputs: [{ type: 'text', languages: ['en'] }] };
  var AI_SCHEMA = {
    type: 'object',
    properties: {
      intent: { type: 'string', enum: ['credit', 'payment', 'balance', 'summary', 'remind', 'undo', 'unknown'] },
      name: { type: 'string' }, amount: { type: 'number' }, note: { type: 'string' }, today: { type: 'boolean' }
    },
    required: ['intent']
  };
  function aiPrompt(text) {
    return 'You read one sentence a shopkeeper in India said to their credit ledger app. It may be Hindi, Hinglish or English. ' +
      'credit = shopkeeper gave goods or money on credit (udhaar) to the customer. payment = customer paid back (jama). ' +
      'balance = asking how much a customer owes. summary = asking for totals. remind = send a payment reminder. undo = remove last entry. ' +
      'Known customers: ' + state.customers.map(function (c) { return c.name; }).join(', ') + '. ' +
      'Amount is in rupees as a plain number. Reply with JSON only.\nSentence: ' + text;
  }
  function aiParse(text) {
    var req = ui.ai === 'server'
      ? fetch('api/parse', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: aiPrompt(text), schema: AI_SCHEMA }) })
          .then(function (r) { return r.ok ? r.json() : null; })
      : LanguageModel.create(LM_OPTS).then(function (s) { return s.prompt(aiPrompt(text), { responseConstraint: AI_SCHEMA }); }).then(function (out) { return JSON.parse(out); });
    var timeout = new Promise(function (res) { setTimeout(function () { res(null); }, 6000); });
    return Promise.race([req, timeout]).then(function (j) {
      if (!j || !j.intent || j.intent === 'unknown') return null;
      var c = j.name ? P.matchCustomer(j.name, state.customers) : null;
      var needsAmount = j.intent === 'credit' || j.intent === 'payment';
      if (needsAmount && !(j.amount > 0)) return null;
      return { intent: j.intent, amount: j.amount || null, name: c ? c.name : (j.name || null), nameHi: c ? c.nameHi : null, customer: c, isNew: !c && !!j.name, note: j.note || '', today: !!j.today };
    });
  }

  /* ---------- Customer page ---------- */
  function openCustomer(id) {
    ui.openCustomer = id; fillCustomer(id);
    var d = $('custSheet'); if (!d.open) d.showModal();
  }
  function fillCustomer(id) {
    var c = state.customers.find(function (x) { return x.id === id; }); if (!c) return;
    var b = balanceOf(id);
    $('custName').textContent = displayName(c);
    $('custBal').innerHTML = '';
    var span = document.createElement('span');
    span.className = 'ink ' + (b > 0 ? 'red' : 'green');
    span.style.fontSize = '24px'; span.style.fontWeight = '700';
    span.textContent = b > 0 ? money(b) + ' ' + t('colBalance').toLowerCase() : b < 0 ? t('advance') + ' ' + money(-b) : t('settled');
    $('custBal').appendChild(span);
    $('custPhone').value = c.phone || '';
    $('custPhone').placeholder = '98xxxxxxxx';
    updateWa(c);
    var tb = $('custEntries'); tb.innerHTML = '';
    state.entries.filter(function (e) { return e.customerId === id; }).sort(function (a, z) { return z.at - a.at; }).forEach(function (e) {
      var tr = document.createElement('tr');
      var dt = new Date(e.at).toLocaleDateString(lang() === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' });
      tr.innerHTML = '<td class="date"></td><td class="det"></td><td class="num cr"></td><td class="num pd"></td>';
      tr.children[0].textContent = dt;
      tr.children[1].textContent = e.note || (e.type === 'credit' ? t('credit') : t('payment'));
      tr.children[2].textContent = e.type === 'credit' ? money(e.amount) : '';
      tr.children[3].textContent = e.type === 'payment' ? money(e.amount) : '';
      tb.appendChild(tr);
    });
  }
  function updateWa(c) {
    var b = balanceOf(c.id);
    var msg = t('waMsg', { name: displayName(c), shop: shopName(), balance: money(Math.max(b, 0)) });
    var phone = (c.phone || '').replace(/\D/g, '');
    $('waBtn').href = 'https://wa.me/' + (phone.length === 10 ? '91' + phone : '') + '?text=' + encodeURIComponent(msg);
    $('waBtn').setAttribute('aria-disabled', String(b <= 0));
    $('waBtn').style.opacity = b > 0 ? '' : '.5';
  }

  /* ---------- Wiring ---------- */
  $('mic').addEventListener('click', function () {
    if (ui.listening) { stopListening(); setStatus(t('idle')); return; }
    if ('speechSynthesis' in window && speechSynthesis.speaking) { speechSynthesis.cancel(); }
    ui.lastSource = 'voice';
    startListening();
  });
  $('yesBtn').addEventListener('click', commit);
  $('noBtn').addEventListener('click', cancelPending);
  $('pickCredit').addEventListener('click', function () { ui.pending.type = 'credit'; ui.pending.stage = 'confirm'; ui.lastSource = 'tap'; stopListening(); showSlip(true); });
  $('pickPayment').addEventListener('click', function () { ui.pending.type = 'payment'; ui.pending.stage = 'confirm'; ui.lastSource = 'tap'; stopListening(); showSlip(true); });
  $('toastUndo').addEventListener('click', function () { undoLast(false); });
  $('typeToggle').addEventListener('click', function () {
    var f = $('typeForm'), open = f.hidden;
    f.hidden = !open; this.setAttribute('aria-expanded', String(open));
    if (open) $('typeInput').focus();
  });
  $('typeForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('typeInput').value; $('typeInput').value = '';
    stopListening(); handle(v, 'text');
  });
  document.querySelectorAll('.lang-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      stopListening(); state.settings.lang = b.dataset.lang; save(); applyStrings(); render();
      if (ui.pending) showSlip(false);
    });
  });
  $('custClose').addEventListener('click', function () { $('custSheet').close(); });
  $('custSheet').addEventListener('close', function () { ui.openCustomer = null; });
  $('custPhone').addEventListener('input', function () {
    var c = state.customers.find(function (x) { return x.id === ui.openCustomer; }); if (!c) return;
    c.phone = this.value.replace(/\D/g, '').slice(0, 10); save(); updateWa(c);
  });
  $('waBtn').addEventListener('click', function (e) { if (this.getAttribute('aria-disabled') === 'true') e.preventDefault(); });
  $('settingsBtn').addEventListener('click', function () { $('shopInput').value = shopName(); $('setSheet').showModal(); });
  $('setClose').addEventListener('click', function () { $('setSheet').close(); });
  $('shopInput').addEventListener('input', function () {
    var s = state.settings.shop; if (typeof s === 'string') s = state.settings.shop = { hi: s, en: s };
    s[lang()] = this.value; save(); $('shopName').textContent = shopName();
  });
  $('demoBtn').addEventListener('click', function () { var l = lang(); state = demoData(); state.settings.lang = l; save(); applyStrings(); render(); $('setSheet').close(); });
  $('clearBtn').addEventListener('click', function () {
    if (!window.confirm(t('clearConfirm'))) return;
    state.customers = []; state.entries = []; save(); render(); $('setSheet').close();
  });
  // Light dismiss for sheets
  ['custSheet', 'setSheet'].forEach(function (id) {
    $(id).addEventListener('click', function (e) { if (e.target === this) this.close(); });
  });
  // Space bar talks, when you are not typing
  document.addEventListener('keydown', function (e) {
    if (e.code !== 'Space' || e.repeat) return;
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    if (/^(INPUT|TEXTAREA|BUTTON|A|SELECT)$/.test(tag) || document.querySelector('dialog[open]')) return;
    e.preventDefault(); $('mic').click();
  });

  /* ---------- Start ---------- */
  applyStrings();
  render();
  if (!SR) { banner(t('noVoice')); openTyping(); setMic('disabled'); }
  else if (!window.isSecureContext) { banner(t('insecure')); openTyping(); }
  detectAi();
  // Expose a tiny hook so the demo/tests can drive the app without a microphone
  window.boloKhata = { say: function (text) { handle(text, 'text'); }, state: function () { return state; } };
})();
