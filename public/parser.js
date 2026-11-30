/*
 * Bolo Khata — voice command parser
 * Turns what a shopkeeper says (Hindi in Devanagari, Hinglish in Latin, or English)
 * into a ledger action. Runs fully offline: no API key, no network.
 *
 *   "रमेश को 250 का उधार दिया"         -> credit  Ramesh 250
 *   "Sunita ne dedh hazaar wapas diye" -> payment Sunita 1500
 *   "How much does Salim owe?"         -> balance Salim
 */
(function (root) {
  'use strict';

  /* ---------- 1. Devanagari -> Latin transliteration ---------- */
  var VOWELS = { 'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o', 'ऍ': 'e' };
  var MATRAS = { 'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'e' };
  var CONS = {
    'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
    'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
    'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v',
    'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h'
  };
  var NUKTA_CONS = { 'क': 'k', 'ख': 'kh', 'ग': 'g', 'ज': 'z', 'ड': 'r', 'ढ': 'rh', 'फ': 'f' };
  var PRECOMPOSED = { 'क़': 'क़', 'ख़': 'ख़', 'ग़': 'ग़', 'ज़': 'ज़', 'ड़': 'ड़', 'ढ़': 'ढ़', 'फ़': 'फ़' };
  var NUKTA = '़', HALANT = '्';
  var DEV_DIGITS = '०१२३४५६७८९';

  function translitWord(w) {
    var out = '', endsWithSchwa = false, syllables = 0;
    for (var i = 0; i < w.length; i++) {
      var c = w[i];
      if (CONS[c]) {
        var latin = CONS[c], j = i + 1;
        if (w[j] === NUKTA) { latin = NUKTA_CONS[c] || latin; j++; }
        var next = w[j];
        if (next && MATRAS[next]) { out += latin + MATRAS[next]; i = j; endsWithSchwa = false; }
        else if (next === HALANT) { out += latin; i = j; endsWithSchwa = false; continue; }
        else { out += latin + 'a'; i = j - 1; endsWithSchwa = true; }
        syllables++;
      } else if (VOWELS[c]) { out += VOWELS[c]; endsWithSchwa = false; syllables++; }
      else if (c === 'ं' || c === 'ँ') { out += 'n'; endsWithSchwa = false; }
      else if (c === 'ः') { out += 'h'; endsWithSchwa = false; }
      else if (MATRAS[c]) { out += MATRAS[c]; endsWithSchwa = false; }
      else if (c === NUKTA) { /* stray nukta */ }
      else { out += c; endsWithSchwa = false; }
    }
    // Hindi drops the final inherent "a": रमेश -> ramesh, not ramesha
    if (endsWithSchwa && syllables > 1) out = out.slice(0, -1);
    return out;
  }

  function translit(s) {
    s = String(s || '');
    for (var k in PRECOMPOSED) s = s.split(k).join(PRECOMPOSED[k]);
    return s.replace(/[ऀ-ॿ]+/g, translitWord);
  }

  /* A loose spelling key so "udhaar", "udhar" and "उधार" all compare equal. */
  function key(s) {
    s = translit(s).toLowerCase();
    s = s.replace(/[^a-z0-9]/g, '');
    s = s.replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/w/g, 'v').replace(/z/g, 'j')
         .replace(/ph/g, 'f').replace(/q/g, 'k').replace(/ck/g, 'k');
    s = s.replace(/([a-z])\1+/g, '$1');
    return s;
  }

  function set(words) {
    var o = {};
    words.forEach(function (w) { o[key(w)] = true; });
    return o;
  }

  /* ---------- 2. Vocabulary ---------- */
  var NUM_WORDS = {
    // Hindi / Hinglish
    ek: 1, 'एक': 1, do: 2, 'दो': 2, teen: 3, tin: 3, 'तीन': 3, char: 4, chaar: 4, 'चार': 4,
    panch: 5, paanch: 5, 'पांच': 5, 'पाँच': 5, chhe: 6, chhah: 6, chah: 6, che: 6, 'छह': 6, 'छः': 6, 'छे': 6,
    saat: 7, 'सात': 7, aath: 8, 'आठ': 8, nau: 9, 'नौ': 9, das: 10, 'दस': 10,
    gyarah: 11, 'ग्यारह': 11, barah: 12, 'बारह': 12, terah: 13, 'तेरह': 13, chaudah: 14, 'चौदह': 14,
    pandrah: 15, pandrah2: 15, 'पंद्रह': 15, 'पन्द्रह': 15, solah: 16, 'सोलह': 16, satrah: 17, 'सत्रह': 17,
    atharah: 18, 'अठारह': 18, unnis: 19, 'उन्नीस': 19, bees: 20, bis: 20, 'बीस': 20,
    ikkis: 21, 'इक्कीस': 21, bais: 22, 'बाईस': 22, teis: 23, 'तेईस': 23, chaubis: 24, 'चौबीस': 24,
    pachchis: 25, pachis: 25, 'पच्चीस': 25, chhabbis: 26, 'छब्बीस': 26, satais: 27, 'सत्ताईस': 27, athais: 28, 'अट्ठाईस': 28,
    tees: 30, 'तीस': 30, paintis: 35, 'पैंतीस': 35, chalis: 40, chaalis: 40, 'चालीस': 40, paintalis: 45, 'पैंतालीस': 45,
    pachas: 50, pachaas: 50, 'पचास': 50, pachpan: 55, 'पचपन': 55, saath: 60, 'साठ': 60, painsath: 65, 'पैंसठ': 65,
    sattar: 70, 'सत्तर': 70, pachattar: 75, 'पचहत्तर': 75, assi: 80, 'अस्सी': 80, pachasi: 85, 'पचासी': 85,
    nabbe: 90, nabbay: 90, 'नब्बे': 90,
    // English
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
    eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
    seventy: 70, eighty: 80, ninety: 90
  };
  var MULT_WORDS = {
    sau: 100, 'सौ': 100, hundred: 100,
    hazaar: 1000, hazar: 1000, hajar: 1000, 'हज़ार': 1000, 'हजार': 1000, thousand: 1000, k: 1000,
    lakh: 100000, lac: 100000, 'लाख': 100000
  };
  var FRAC_WORDS = { dedh: 1.5, derh: 1.5, der: 1.5, 'डेढ़': 1.5, 'डेढ': 1.5, dhai: 2.5, dhaai: 2.5, 'ढाई': 2.5, adha: 0.5, 'आधा': 0.5 };
  var MOD_WORDS = { sava: 0.25, savaa: 0.25, 'सवा': 0.25, sade: 0.5, saade: 0.5, sadhe: 0.5, saadhe: 0.5, 'साढ़े': 0.5, 'साढे': 0.5, paune: -0.25, 'पौने': -0.25 };

  var NUMK = {}, MULTK = {}, FRACK = {}, MODK = {};
  Object.keys(NUM_WORDS).forEach(function (w) { NUMK[key(w)] = NUM_WORDS[w]; });
  Object.keys(MULT_WORDS).forEach(function (w) { MULTK[key(w)] = MULT_WORDS[w]; });
  Object.keys(FRAC_WORDS).forEach(function (w) { FRACK[key(w)] = FRAC_WORDS[w]; });
  Object.keys(MOD_WORDS).forEach(function (w) { MODK[key(w)] = MOD_WORDS[w]; });
  // Words that are numbers but also everyday words ("likh do", "saath mein", "ek baar")
  var AMBIGUOUS_NUM = set(['do', 'ek', 'saath', 'one', 'nau']);

  var CURRENCY = set(['rs', 'rupaye', 'rupaiye', 'rupay', 'rupees', 'rupee', 'rupya', 'रुपये', 'रुपए', 'रुपया', 'रूपये', 'inr']);
  var POST = { ko: 'ko', ne: 'ne', se: 'se', ka: 'ka', ki: 'ka', ke: 'ka' };
  var POSTK = {}; Object.keys(POST).forEach(function (w) { POSTK[key(w)] = POST[w]; });
  ['को', 'ने', 'से', 'का', 'की', 'के'].forEach(function (w, i) { POSTK[key(w)] = ['ko', 'ne', 'se', 'ka', 'ka', 'ka'][i]; });

  var PAY = set(['jama', 'जमा', 'vapas', 'wapas', 'वापस', 'वापिस', 'lautaye', 'lautaya', 'लौटाए', 'लौटाया', 'chukaya', 'chukaye', 'chuka', 'चुकाया', 'चुकाए', 'चुका',
    'paid', 'pay', 'payment', 'pays', 'received', 'receive', 'returned', 'repaid', 'deposit', 'deposited', 'mila', 'mile', 'mili', 'मिला', 'मिले', 'मिली', 'bhara', 'bhare', 'भरा', 'भरे', 'पेमेंट']);
  var CREDIT = set(['udhaar', 'udhar', 'उधार', 'udhari', 'उधारी', 'credit', 'क्रेडिट', 'likh', 'likho', 'likhdo', 'likhna', 'लिख', 'लिखो', 'लिखना', 'लिखें', 'khata', 'khate', 'खाता', 'खाते',
    'saman', 'samaan', 'सामान', 'maal', 'माल', 'lent', 'borrowed', 'bought', 'purchased', 'kharida', 'kharide', 'खरीदा', 'खरीदे', 'owes']);
  var GIVE = set(['diya', 'diye', 'dia', 'di', 'de', 'diyе', 'दिया', 'दिए', 'दिये', 'दी', 'दे', 'gave', 'give', 'given']);
  var TAKE = set(['liya', 'liye', 'lia', 'li', 'le', 'लिया', 'लिए', 'लिये', 'ली', 'ले', 'took', 'take', 'taken']);
  var BAL = set(['kitna', 'kitne', 'kitni', 'kitana', 'kitane', 'कितना', 'कितने', 'कितनी', 'baki', 'baaki', 'बाकी', 'बाक़ी', 'bakaya', 'बकाया', 'hisab', 'hisaab', 'हिसाब',
    'balance', 'बैलेंस', 'owe', 'due', 'pending', 'outstanding', 'much']);
  var SUMMARY = set(['aaj', 'आज', 'today', 'todays', 'total', 'टोटल', 'kul', 'कुल', 'sab', 'सब', 'sabka', 'सबका', 'summary', 'overall', 'everyone', 'bazaar', 'बाज़ार', 'बाजार', 'market', 'din', 'दिन']);
  var TODAY = set(['aaj', 'आज', 'today', 'todays']);
  var REMIND = set(['reminder', 'remind', 'रिमाइंडर', 'yaad', 'याद', 'tagada', 'तगादा', 'whatsapp', 'व्हाट्सएप', 'message', 'मैसेज', 'msg', 'sms', 'bhejo', 'भेजो', 'send']);
  var UNDO = set(['undo', 'अनडू', 'hatao', 'हटाओ', 'hata', 'हटा', 'mitao', 'मिटाओ', 'mita', 'मिटा', 'delete', 'डिलीट', 'remove']);
  var HELP = set(['help', 'हेल्प', 'madad', 'मदद']);
  var YES = set(['haan', 'han', 'ha', 'haa', 'हाँ', 'हां', 'हा', 'ji', 'जी', 'haanji', 'yes', 'yeah', 'yep', 'yup', 'sahi', 'सही', 'theek', 'thik', 'ठीक', 'ok', 'okay', 'ओके',
    'correct', 'confirm', 'bilkul', 'बिल्कुल', 'save', 'सेव', 'done', 'sure', 'right']);
  var NO = set(['nahi', 'nahin', 'nai', 'नहीं', 'नही', 'na', 'ना', 'no', 'nope', 'galat', 'गलत', 'ग़लत', 'mat', 'मत', 'wrong', 'ruko', 'रुको', 'cancel', 'कैंसल', 'stop']);
  var STOP = set([
    // Hindi / Hinglish fillers
    'aaj', 'abhi', 'bhai', 'bhaiya', 'bhaiyya', 'ji', 'sir', 'madam', 'didi', 'aunty', 'uncle', 'saab', 'sahab', 'seth',
    'hai', 'he', 'h', 'tha', 'thi', 'the', 'hain', 'ho', 'hua', 'hue', 'mein', 'me', 'main', 'mai', 'maine', 'mera', 'meri', 'mere', 'humne', 'hamne',
    'aap', 'ap', 'unka', 'unke', 'unki', 'uska', 'uske', 'uski', 'iska', 'ye', 'yeh', 'vo', 'wo', 'woh', 'aur', 'ab', 'bhi', 'to', 'toh',
    'kar', 'karo', 'kiya', 'kiye', 'kia', 'ki', 'kardo', 'kar do', 'karna', 'dena', 'lena', 'gaya', 'gayi', 'gaye', 'gai', 'diye', 'liye', 'wala', 'wali', 'vale',
    'kya', 'kitna', 'please', 'plz', 'zara', 'jara', 'naya', 'nayi', 'grahak', 'customer', 'entry', 'ka', 'ke', 'ko', 'ne', 'se', 'par', 'pe',
    'हैं', 'है', 'था', 'थी', 'थे', 'में', 'मैंने', 'मेरा', 'आप', 'उनका', 'और', 'भी', 'तो', 'कर', 'करो', 'किया', 'किए', 'गया', 'गई', 'गए', 'क्या', 'भाई', 'जी', 'अभी', 'वाला', 'वाले', 'पर',
    // English fillers
    'how', 'what', 'whats', 'does', 'did', 'is', 'are', 'was', 'were', 'has', 'have', 'had', 'a', 'an', 'my', 'of', 'to', 'from', 'for', 'by', 'on',
    'in', 'at', 'with', 'i', 'we', 'he', 'she', 'they', 'it', 'add', 'worth', 'amount', 'rupees', 'account', 'and', 'just', 'now', 'there', 'this', 'that',
    'can', 'you', 'tell', 'me', 'show', 'all', 'sabko', 'got', 'credit', 'debit', 'cash', 'upi', 'online', 'paytm', 'gpay', 'phonepe', 'him', 'her', 'them', 'mr', 'mrs', 'ms', 'shri', 'smt', 'last', 'pichla', 'pichli', 'पिछला', 'पिछली', 'baar', 'बार'
  ]);

  function isKeyword(k) {
    return PAY[k] || CREDIT[k] || GIVE[k] || TAKE[k] || BAL[k] || SUMMARY[k] || REMIND[k] || UNDO[k] || HELP[k] ||
      STOP[k] || CURRENCY[k] || POSTK[k] || NUMK[k] !== undefined || MULTK[k] || FRACK[k] || MODK[k];
  }

  /* ---------- 3. Tokenising ---------- */
  function tokenize(text) {
    var s = String(text || '');
    s = s.replace(/[०-९]/g, function (d) { return String(DEV_DIGITS.indexOf(d)); });
    s = s.replace(/(\d),(?=\d)/g, '$1');                 // 1,500 -> 1500
    s = s.replace(/₹\s*/g, ' rs ');
    s = s.replace(/\brs\.?(?=\s*\d)/gi, ' rs ');
    s = s.replace(/(\d)\s*(k)\b/gi, '$1 k');              // 2k -> 2 k
    s = s.replace(/(\d)(?=[^\d\s.])/g, '$1 ').replace(/([^\d\s.])(?=\d)/g, '$1 ');
    s = s.replace(/[’']s\b/gi, ' ');                     // Ramesh's -> Ramesh
    s = s.replace(/[.,!?;:"“”()\[\]{}।॥\-–—\/\\|]+/g, ' ');
    var raw = s.split(/\s+/).filter(Boolean);
    return raw.map(function (w) { return { raw: w, k: key(w), isDigit: /^\d+(\.\d+)?$/.test(w) }; });
  }

  /* ---------- 4. Numbers ---------- */
  function isNumTok(t) {
    return t.isDigit || NUMK[t.k] !== undefined || MULTK[t.k] || FRACK[t.k] || MODK[t.k];
  }

  function evalRun(toks) {
    var total = 0, current = 0, mod = 0;
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i], k = t.k;
      if (t.isDigit) { current += parseFloat(t.raw) + mod; mod = 0; }
      else if (MODK[k] !== undefined) { mod = MODK[k]; }
      else if (FRACK[k] !== undefined) { current += FRACK[k]; }
      else if (NUMK[k] !== undefined) { current += NUMK[k] + mod; mod = 0; }
      else if (MULTK[k]) {
        var m = MULTK[k];
        if (mod) { current = (current || 1) + mod; mod = 0; }
        if (m === 100) current = (current || 1) * 100;
        else { total += (current || 1) * m; current = 0; }
      }
    }
    return Math.round((total + current) * 100) / 100;
  }

  function findAmount(toks) {
    var runs = [], i = 0;
    while (i < toks.length) {
      if (!isNumTok(toks[i])) { i++; continue; }
      var start = i, run = [];
      while (i < toks.length) {
        if (isNumTok(toks[i])) { run.push(toks[i]); i++; }
        else if ((toks[i].k === 'aur' || toks[i].k === 'and') && toks[i + 1] && isNumTok(toks[i + 1]) && run.length) { i++; }
        else break;
      }
      var hasDigit = run.some(function (t) { return t.isDigit; });
      var hasMult = run.some(function (t) { return MULTK[t.k] || FRACK[t.k]; });
      var value = evalRun(run);
      var next = toks[i];
      var followedByMoney = next && (CURRENCY[next.k] || POSTK[next.k] === 'ka');
      var prev = toks[start - 1];
      var precededByMoney = prev && CURRENCY[prev.k];
      var onlyAmbiguous = run.every(function (t) { return AMBIGUOUS_NUM[t.k]; });
      var accept = hasDigit || hasMult || followedByMoney || precededByMoney || (!onlyAmbiguous && value >= 10);
      // A lone "k" is not a number
      if (run.length === 1 && run[0].k === 'k') accept = false;
      if (accept && value > 0) runs.push({ start: start, end: i, value: value, strong: hasDigit || hasMult });
    }
    if (!runs.length) return null;
    runs.sort(function (a, b) { return (b.strong - a.strong) || (b.value - a.value); });
    return runs[0];
  }

  /* ---------- 5. Names ---------- */
  function lev(a, b) {
    if (a === b) return 0;
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) d[i] = [i];
    for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }

  function nameKeys(c) {
    var keys = [];
    [c.name, c.nameHi].concat(c.aliases || []).forEach(function (n) {
      if (!n) return;
      keys.push(key(n));
      var first = String(n).split(/\s+/)[0];
      if (first && first !== n) keys.push(key(first));
    });
    return keys;
  }

  function matchCustomer(candidate, customers) {
    var ck = key(candidate);
    if (!ck || ck.length < 3) return null;
    var best = null, bestScore = Infinity;
    (customers || []).forEach(function (c) {
      nameKeys(c).forEach(function (nk) {
        var dist = lev(ck, nk);
        var allowed = nk.length <= 4 ? 1 : Math.max(1, Math.floor(nk.length * 0.3));
        if (dist <= allowed && dist < bestScore) { best = c; bestScore = dist; }
      });
    });
    return best;
  }

  function titleCase(s) {
    return s.split(/\s+/).map(function (w) { return /^[a-z]/i.test(w) ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w; }).join(' ');
  }

  // Groups of words that are not keywords or numbers: the first is the name, the rest is a note ("doodh", "ration")
  function contentRuns(toks, skip, skip2) {
    var runs = [], cur = [];
    toks.forEach(function (t, idx) {
      var free = !(skip && idx >= skip.start && idx < skip.end) && !(skip2 && idx >= skip2.start && idx < skip2.end) && !t.isDigit && !isKeyword(t.k) && t.k.length >= 2 && /[a-z]/.test(t.k);
      if (free) cur.push(t); else if (cur.length) { runs.push(cur); cur = []; }
    });
    if (cur.length) runs.push(cur);
    return runs;
  }

  function findName(toks, amountRun, customers) {
    // 1) any word (or pair of words) that matches someone already in the khata
    for (var i = 0; i < toks.length; i++) {
      if (amountRun && i >= amountRun.start && i < amountRun.end) continue;
      if (isKeyword(toks[i].k) && !(customers || []).some(function (c) { return nameKeys(c).indexOf(toks[i].k) >= 0; })) continue;
      var pair = toks[i + 1] ? toks[i].raw + ' ' + toks[i + 1].raw : null;
      var pairHit = pair && matchCustomer(pair, customers);
      var hit = pairHit || matchCustomer(toks[i].raw, customers);
      if (hit) return { customer: hit, display: hit.name, index: i, span: { start: i, end: i + (pairHit ? 2 : 1) } };
    }
    // 2) otherwise: the first run of free words is a new customer's name
    var runs = contentRuns(toks, amountRun);
    if (!runs.length) return null;
    var nameToks = runs[0].slice(0, 2);
    var spoken = nameToks.map(function (t) { return t.raw; }).join(' ');
    var isDev = /[ऀ-ॿ]/.test(spoken);
    return {
      customer: null,
      display: isDev ? titleCase(translit(spoken)) : titleCase(spoken),
      displayHi: isDev ? spoken : null,
      index: toks.indexOf(nameToks[0]),
      noteRuns: runs.slice(1)
    };
  }

  function has(toks, dict) { return toks.some(function (t) { return dict[t.k]; }); }
  function after(toks, idx, dict, span) {
    for (var i = idx + 1; i < Math.min(toks.length, idx + 1 + (span || 2)); i++) if (dict[toks[i].k]) return true;
    return false;
  }

  /* ---------- 6. Intent ---------- */
  function parse(text, customers) {
    var toks = tokenize(text);
    var res = { raw: text, intent: 'unknown', amount: null, name: null, nameHi: null, customer: null, isNew: false, note: '' };
    if (!toks.length) return res;

    var amt = findAmount(toks);
    if (amt) res.amount = amt.value;

    if (has(toks, HELP)) { res.intent = 'help'; return res; }

    var undo = has(toks, UNDO) && (toks.length <= 5 || toks.some(function (t) { return t.k === 'entry' || t.k === 'last' || t.k === 'pichla' || t.k === 'pichli' || t.k === key('पिछली') || t.k === key('पिछला'); }));
    if (undo && !amt) { res.intent = 'undo'; return res; }

    var who = findName(toks, amt, customers);
    if (who) {
      res.customer = who.customer;
      res.name = who.customer ? who.customer.name : who.display;
      res.nameHi = who.customer ? (who.customer.nameHi || null) : (who.displayHi || null);
      res.isNew = !who.customer;
      var noteRuns = who.customer ? contentRuns(toks, amt, who.span) : (who.noteRuns || []);
      res.note = noteRuns.map(function (r) { return r.map(function (t) { return t.raw; }).join(' '); }).join(', ');
    }

    if (amt) {
      res.intent = transactionType(toks, who);
      return res;
    }

    if (has(toks, REMIND) && who) { res.intent = 'remind'; return res; }
    var summaryish = has(toks, SUMMARY);
    if (summaryish && (!who || has(toks, TODAY))) {
      res.intent = 'summary'; res.today = has(toks, TODAY); res.customer = null; res.name = null; res.isNew = false;
      return res;
    }
    if (who && (has(toks, BAL) || who.customer)) { res.intent = 'balance'; return res; }
    if (has(toks, BAL)) { res.intent = 'summary'; res.today = false; return res; }
    return res;
  }

  function transactionType(toks, who) {
    // Clear words win: "jama", "wapas", "paid" -> payment; "udhaar", "likh do", "credit" -> credit
    if (has(toks, PAY)) return 'payment';
    if (has(toks, CREDIT)) return 'credit';
    // Hindi grammar: "X ne diye" = X paid me; "X ko diya" = I gave X; "X se liye" = got from X; "X ne liya" = X took goods
    var i = who ? who.index : -1;
    for (var p = Math.max(0, i); p < toks.length; p++) {
      var post = POSTK[toks[p].k];
      if (!post) continue;
      var restGive = has(toks.slice(p + 1), GIVE), restTake = has(toks.slice(p + 1), TAKE);
      if (post === 'ne' && restGive) return 'payment';
      if (post === 'ne' && restTake) return 'credit';
      if (post === 'ko' && restGive) return 'credit';
      if (post === 'se' && (restTake || restGive)) return 'payment';
      if (post === 'ko' || post === 'ne' || post === 'se') break;
    }
    // English word order: "gave Ramesh 200" = credit, "Ramesh gave 200" = payment, "Ramesh took" = credit
    for (var j = 0; j < toks.length; j++) {
      if (GIVE[toks[j].k]) return (who && who.index > j) ? 'credit' : (who ? 'payment' : 'ask');
      if (TAKE[toks[j].k]) return 'credit';
    }
    return 'ask';
  }

  /* For the "Is this right?" step: yes / no / a corrected amount / which type */
  function parseReply(text) {
    var toks = tokenize(text);
    if (!toks.length) return { kind: 'none' };
    var amt = findAmount(toks);
    var isNo = has(toks, NO), isYes = has(toks, YES);
    if (amt && !has(toks, CREDIT) && !has(toks, PAY)) return { kind: 'amount', amount: amt.value };
    if (has(toks, PAY) && !isNo) return { kind: 'type', type: 'payment', amount: amt ? amt.value : null };
    if (has(toks, CREDIT) && !isNo) return { kind: 'type', type: 'credit', amount: amt ? amt.value : null };
    if (isNo) return { kind: 'no' };
    if (isYes) return { kind: 'yes' };
    return { kind: 'none' };
  }

  var api = { parse: parse, parseReply: parseReply, translit: translit, key: key, tokenize: tokenize, findAmount: function (t) { var r = findAmount(tokenize(t)); return r ? r.value : null; }, matchCustomer: matchCustomer };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BoloParser = api;
})(typeof window !== 'undefined' ? window : this);
