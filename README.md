# बोलो खाता · Bolo Khata

**A voice-first credit ledger (udhaar khata) for Indian kirana shops.**
The shopkeeper speaks, and the khata writes itself, in Hindi, Hinglish or English.

> “रमेश को ढाई सौ का उधार दिया” → *Ramesh, ₹250 credit. Is that right?* → “हाँ” → saved, and the new balance is read aloud.

Theme: **Livelihoods and small business**

**Live demo:** https://bolo-khata-seven.vercel.app (open in Google Chrome and allow the microphone)

---

## Run it (one command)

```bash
docker compose up --build
```

Then open **http://localhost:3000** in **Google Chrome** and allow the microphone.

- No API keys are needed. The app starts and every feature works without a `.env` file.
- Voice input uses Chrome's built-in speech recognition. In other browsers you can still type.
- Without Docker: `node server.js` (Node 18+, no npm install needed).

## What you can say

| You say | What happens |
|---|---|
| रमेश को 250 का उधार दिया · *Ramesh ko dhai sau ka udhaar diya* · *Gave Ramesh 250 on credit* | Credit entry, confirmed by voice |
| सुनीता ने 500 जमा किए · *Salim ne dedh hazaar wapas diye* · *Sunita paid 500* | Payment entry |
| “हाँ” / “नहीं” / “नहीं, 300 था” | Confirm, cancel, or correct the amount |
| रमेश का कितना बाकी है? · *How much does Ramesh owe?* | Speaks the balance and opens the account |
| आज का हिसाब · *Today's summary* | Speaks today's credit, payments and total due |
| प्रिया को रिमाइंडर भेजो | Opens a ready WhatsApp reminder |
| पिछली एंट्री हटाओ · *undo* | Removes the last entry |
| *Mahesh ko 80 ka udhaar* (new name) | Adds a new customer after confirmation |

It understands amounts the way people say them: `250`, `₹1,500`, *dhai sau* (250), *dedh hazaar* (1,500), *saade teen sau* (350), *do hazaar paanch sau* (2,500), `15 सौ`.

## How it works

```
 Mic ──► Chrome speech recognition (hi-IN or en-IN)
          │  up to 4 alternatives per phrase
          ▼
 parser.js: offline Hindi/Hinglish/English understanding
   • Devanagari → Latin transliteration, so रमेश = Ramesh
   • Hindi number words, fractions (dedh, dhai, saade, sava, paune)
   • Grammar cues: "X ne diye" = payment, "X ko diya" = credit
   • Fuzzy name match against the customer list
          │   (only if unsure, and only if available)
          ├──► Gemini via server key, or Chrome's on-device Gemini Nano
          ▼
 Confirmation slip + spoken read-back ──► "haan" ──► ledger (localStorage)
```

**What happens when voice goes wrong**

- **Unclear or noisy speech:** it says "Sorry, it's a bit noisy" and asks again. After two misses it opens a text box.
- **Direction unclear** (*"Ramesh 500"*): it asks "credit given or payment received?"
- **Microphone blocked:** it explains how to allow it, with a *Try again* button.
- **No internet for speech:** it shows a message, and typing still works.
- **Not Chrome:** a banner appears and typing still works.

## Optional AI fallback

The built-in parser handles the core flow on its own. For unusual sentences you can add a free Gemini key:

```bash
cp .env.example .env      # then put your key from https://aistudio.google.com/apikey
docker compose up --build
```

Without a key, Settings shows *"Off: API key not set"* and nothing breaks.
If the browser offers Chrome's built-in AI (Prompt API, Gemini Nano), the app uses it automatically, still with no key.

## Project layout

```
public/index.html    app shell
public/styles.css    bahi-khata visual design
public/app.js        voice loop, confirmation, ledger, reminders, settings
public/parser.js     offline Hinglish command parser
public/fonts/        Kalam + Mukta (OFL), self-hosted
server.js            zero-dependency Node server + optional /api/parse
tests/               parser tests: npm test
```

## Tests

```bash
npm test
```

## Privacy

The ledger is stored only in the browser (localStorage). To recognise speech, Chrome sends audio to Google's speech service. No other data leaves the device unless you add a Gemini key.

## License

MIT. Fonts: Kalam and Mukta, SIL Open Font License.
