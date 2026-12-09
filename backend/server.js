require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server: IOServer } = require('socket.io');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-production';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'redteam123';
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
const GROQ_BASE = process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1';

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '1mb' }));

// Serve static frontend from root directory (index.html, demo.html, docs.html, admin.html, css, js, assets)
app.use(express.static(path.join(__dirname, '..')));

const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use('/api/', apiLimiter);

const server = http.createServer(app);
const io = new IOServer(server, { cors: { origin: '*' } });

io.on('connection', (socket) => {
  socket.emit('demo:status', demoState);
});

let demoState = { isRunning: false, currentPhase: 0, vulnerabilities: [], status: 'idle' };

function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const token = jwt.sign({ role: 'admin', sub: username }, JWT_SECRET, { expiresIn: '8h' });
    return res.json({ token, role: 'admin', expiresInHours: 8 });
  }
  res.status(401).json({ error: 'Invalid username or password' });
});

app.post('/api/agent/scan', requireAdmin, async (req, res) => {
  const { targetUrl } = req.body || {};
  if (!targetUrl) return res.status(400).json({ error: 'targetUrl is required' });
  if (!GROQ_API_KEY) return res.status(500).json({ error: 'GROQ_API_KEY not set in backend/.env' });

  let pageContent = '';
  try {
    const pageRes = await fetch(targetUrl, { signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'RED-Agent/1.0' } });
    pageContent = (await pageRes.text()).slice(0, 15000);
  } catch (err) {
    return res.status(422).json({ error: `Could not fetch target: ${err.message}` });
  }

  const prompt =
    'You are an offensive security engineer. Analyze the target URL and its page HTML for ' +
    'vulnerabilities: SQL injection, reflected/stored XSS, insecure endpoints, prompt injection, ' +
    'IDOR, open redirects, and exposed secrets.\n\n' +
    'Respond with ONLY a JSON object (no markdown, no code fences) in exactly this shape:\n' +
    '{\n' +
    '  "summary": "one-paragraph overall assessment",\n' +
    '  "riskScore": <integer 0-100>,\n' +
    '  "verdict": "CLEAN" | "LOW" | "MODERATE" | "HIGH" | "CRITICAL",\n' +
    '  "findings": [\n' +
    '    { "title": "finding name", "severity": "critical|high|medium|low|info", "location": "affected field/endpoint", "detail": "what is wrong", "fix": "recommended fix" }\n' +
    '  ]\n' +
    '}\n' +
    'If no vulnerabilities are found, set findings to an empty array and verdict to "CLEAN".\n\n' +
    'TARGET: ' + targetUrl + '\n\nPAGE HTML (truncated):\n' + pageContent;

  try {
    const gRes = await fetch(`${GROQ_BASE}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${GROQ_API_KEY}` },
      body: JSON.stringify({ model: GROQ_MODEL, messages: [{ role: 'user', content: prompt }], temperature: 0.2, response_format: { type: 'json_object' } }),
      signal: AbortSignal.timeout(60000),
    });
    const gData = await gRes.json();
    if (!gRes.ok) throw new Error(gData.error?.message || `Groq error ${gRes.status}`);

    const raw = gData.choices?.[0]?.message?.content || '';
    // Parse the structured report; fall back gracefully if Groq returns non-JSON.
    let report = null;
    try {
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
      report = JSON.parse(cleaned);
      if (!Array.isArray(report.findings)) report.findings = [];
    } catch {
      report = { summary: raw, riskScore: null, verdict: 'UNKNOWN', findings: [] };
    }

    res.json({ targetUrl, model: GROQ_MODEL, report, analyzedAt: new Date().toISOString() });
  } catch (err) {
    res.status(502).json({ error: `Groq call failed: ${err.message}` });
  }
});

app.post('/api/run-demo', (req, res) => {
  const { targetUrl } = req.body || {};
  if (demoState.isRunning) return res.status(400).json({ error: 'Demo running' });
  demoState = { isRunning: true, currentPhase: 1, vulnerabilities: [], status: 'running', targetUrl: targetUrl || 'http://localhost:3000' };
  io.emit('demo:start', { phase: 1, target: demoState.targetUrl });

  const phases = [
    { phase: 1, msg: '[PHASE 1/5] MAPPING ATTACK SURFACE... 12 endpoints found' },
    { phase: 2, msg: '[PHASE 2/5] SCANNING... 1 CRITICAL, 2 HIGH' },
    { phase: 3, msg: '[PHASE 3/5] BUILDING POC EXPLOIT... executed in sandbox' },
    { phase: 4, msg: '[PHASE 4/5] GENERATING PATCH + PR #42... merged' },
    { phase: 5, msg: '[PHASE 5/5] RE-TESTING... exploit BLOCKED ✓' },
  ];
  let i = 0;
  const timer = setInterval(() => {
    if (i >= phases.length || !demoState.isRunning) {
      clearInterval(timer);
      io.emit('demo:complete');
      return;
    }
    demoState.currentPhase = phases[i].phase;
    io.emit('demo:phase', { phase: phases[i].phase, message: phases[i].msg });
    i++;
  }, 1500);

  setTimeout(() => {
    demoState.isRunning = false;
    demoState.currentPhase = 5;
    demoState.status = 'complete';
    clearInterval(timer);
    io.emit('demo:finish', { status: 'complete' });
  }, 10000);

  res.json({ message: 'Demo started' });
});

app.get('/api/scan-status', (req, res) => res.json(demoState));

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
