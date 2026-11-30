// Run with: npm test
const test = require('node:test');
const assert = require('node:assert');
const P = require('../public/parser.js');

const customers = [
  { id: 'c1', name: 'Ramesh', nameHi: 'रमेश' },
  { id: 'c2', name: 'Sunita', nameHi: 'सुनीता' },
  { id: 'c3', name: 'Salim', nameHi: 'सलीम' },
  { id: 'c4', name: 'Priya', nameHi: 'प्रिया' },
  { id: 'c5', name: 'Gopal', nameHi: 'गोपाल' }
];

test('transliteration', () => {
  assert.strictEqual(P.translit('रमेश'), 'ramesh');
  assert.strictEqual(P.translit('सुनीता'), 'suneetaa');
  assert.strictEqual(P.key('उधार'), P.key('udhaar'));
  assert.strictEqual(P.key('हज़ार'), P.key('hazaar'));
});

test('amounts: digits, Hindi words, fractions, English', () => {
  const cases = {
    '250': 250, '₹1,500': 1500, 'dhai sau': 250, 'ढाई सौ': 250, 'dedh hazaar': 1500, 'डेढ़ हज़ार': 1500,
    'do hazaar paanch sau': 2500, 'दो हज़ार पांच सौ': 2500, 'saade teen sau rupaye': 350, 'sava sau': 125,
    'paune do sau': 175, '15 सौ': 1500, '2 हज़ार': 2000, 'two thousand five hundred': 2500, 'fifty rupees': 50,
    'pachas ka': 50, '2k': 2000, 'ek lakh': 100000
  };
  for (const [text, want] of Object.entries(cases)) assert.strictEqual(P.findAmount(text), want, text);
  assert.strictEqual(P.findAmount('likh do'), null);
  assert.strictEqual(P.findAmount('saath mein'), null);
});

function check(text, intent, name, amount) {
  const r = P.parse(text, customers);
  assert.strictEqual(r.intent, intent, `${text} -> intent ${r.intent}`);
  if (name !== undefined) assert.strictEqual(r.name, name, `${text} -> name ${r.name}`);
  if (amount !== undefined) assert.strictEqual(r.amount, amount, `${text} -> amount ${r.amount}`);
  return r;
}

test('credit in Hindi, Hinglish and English', () => {
  check('रमेश को 250 का उधार दिया', 'credit', 'Ramesh', 250);
  check('Ramesh ko dhai sau ka udhaar diya', 'credit', 'Ramesh', 250);
  check('रमेश को 50 का दूध दिया', 'credit', 'Ramesh', 50);
  check('Salim ne 300 ka saman liya', 'credit', 'Salim', 300);
  check('Priya ke khate mein 120 likh do', 'credit', 'Priya', 120);
  check('Gave Ramesh 400 on credit', 'credit', 'Ramesh', 400);
  check('Gopal took 200', 'credit', 'Gopal', 200);
});

test('payment in Hindi, Hinglish and English', () => {
  check('सुनीता ने 500 जमा किए', 'payment', 'Sunita', 500);
  check('Sunita ne 500 diye', 'payment', 'Sunita', 500);
  check('Salim ne dedh hazaar wapas diye', 'payment', 'Salim', 1500);
  check('Ramesh se 200 mile', 'payment', 'Ramesh', 200);
  check('Ramesh paid 300', 'payment', 'Ramesh', 300);
  check('Received 700 from Priya', 'payment', 'Priya', 700);
});

test('fuzzy names and new customers', () => {
  check('Rames ko 100 udhaar', 'credit', 'Ramesh', 100);       // recogniser dropped a letter
  check('Suneeta ne 100 jama kiye', 'payment', 'Sunita', 100);
  const r = check('Mahesh ko 80 ka udhaar diya', 'credit', 'Mahesh', 80);
  assert.strictEqual(r.isNew, true);
  const d = check('महेश को 80 का उधार दिया', 'credit', 'Mahesh', 80);
  assert.strictEqual(d.nameHi, 'महेश');
});

test('notes are kept', () => {
  const r = check('रमेश को 50 का दूध दिया', 'credit', 'Ramesh', 50);
  assert.strictEqual(r.note, 'दूध');
});

test('questions, summary, reminders, undo', () => {
  check('Ramesh ka kitna baaki hai', 'balance', 'Ramesh');
  check('रमेश का कितना बाकी है?', 'balance', 'Ramesh');
  check('How much does Salim owe?', 'balance', 'Salim');
  check("Sunita's balance", 'balance', 'Sunita');
  assert.strictEqual(check('आज का हिसाब', 'summary').today, true);
  assert.strictEqual(check("Today's summary", 'summary').today, true);
  check('total kitna baaki hai', 'summary');
  check('Ramesh ko reminder bhejo', 'remind', 'Ramesh');
  check('पिछली एंट्री हटाओ', 'undo');
  check('undo', 'undo');
});

test('ambiguous direction asks', () => {
  check('Ramesh 500', 'ask', 'Ramesh', 500);
});

test('confirmation replies', () => {
  assert.strictEqual(P.parseReply('हाँ').kind, 'yes');
  assert.strictEqual(P.parseReply('haan sahi hai').kind, 'yes');
  assert.strictEqual(P.parseReply('नहीं').kind, 'no');
  assert.deepStrictEqual(P.parseReply('nahi 300 tha'), { kind: 'amount', amount: 300 });
  assert.strictEqual(P.parseReply('jama').type, 'payment');
  assert.strictEqual(P.parseReply('उधार').type, 'credit');
});
