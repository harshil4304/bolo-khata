// Bolo Khata server: serves the app and, only if GEMINI_API_KEY is set, an AI fallback for hard sentences.
// No dependencies. The app works fully without any key.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const KEY = (process.env.GEMINI_API_KEY || '').trim();
const MODEL = (process.env.GEMINI_MODEL || 'gemini-flash-latest').trim();
const ROOT = path.join(__dirname, 'public');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2'
};

function send(res, status, body, type) {
  res.writeHead(status, {
    'Content-Type': type || 'application/json; charset=utf-8',
    'Cache-Control': type && type.startsWith('font/') ? 'public, max-age=31536000' : 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Permissions-Policy': 'microphone=(self)'
  });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > limit) { reject(new Error('too large')); req.destroy(); } });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

async function aiParse(req, res) {
  if (!KEY) return send(res, 503, { error: 'key not set', message: 'GEMINI_API_KEY is not set. The built-in parser is being used.' });
  let input;
  try { input = JSON.parse(await readBody(req, 20000)); } catch { return send(res, 400, { error: 'bad request' }); }
  if (!input || typeof input.prompt !== 'string') return send(res, 400, { error: 'prompt required' });
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`;
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: input.prompt.slice(0, 4000) }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0 }
      }),
      signal: AbortSignal.timeout(8000)
    });
    if (!r.ok) return send(res, 502, { error: 'ai error', status: r.status });
    const j = await r.json();
    const text = j?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '{}';
    let out; try { out = JSON.parse(text); } catch { out = { intent: 'unknown' }; }
    return send(res, 200, out);
  } catch (e) {
    return send(res, 502, { error: 'ai unavailable' });
  }
}

function serveStatic(req, res) {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT)) return send(res, 403, 'Forbidden', 'text/plain');
  fs.readFile(file, (err, buf) => {
    if (err) return send(res, 404, 'Not found', 'text/plain');
    send(res, 200, buf, TYPES[path.extname(file)] || 'application/octet-stream');
  });
}

const server = http.createServer((req, res) => {
  if (req.url === '/api/health') return send(res, 200, { ok: true, ai: Boolean(KEY), model: KEY ? MODEL : null });
  if (req.url === '/api/parse' && req.method === 'POST') return aiParse(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'method not allowed' });
  return serveStatic(req, res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Bolo Khata running on http://localhost:${PORT}`);
  console.log(KEY ? `AI fallback: on (${MODEL})` : 'AI fallback: key not set, using the built-in parser');
});
