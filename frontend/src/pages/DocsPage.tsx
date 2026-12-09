import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="code-block">
      <div className="code-header">
        <span>{lang}</span>
        <button className="code-copy" onClick={copy}>
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  )
}

const SNIPPETS = {
  claudeSdk: `import anthropic
from claude_agent_sdk import Agent, Tool

agent = Agent(
    model="claude-sonnet-4-20250514",
    system_prompt=SYSTEM_PROMPT_TEXT,
    tools=[
        Tool(name="http_request", func=http_request),
        Tool(name="shell", func=shell),
        Tool(name="read_file", func=read_file),
        Tool(name="write_file", func=write_file),
    ],
    max_turns=50,
)

result = agent.run(
    f"Begin red-team run against {TARGET}. DEMO_MODE=true."
)`,

  openai: `import openai

messages = [
    {"role": "system", "content": SYSTEM_PROMPT},
    {"role": "user", "content": f"Start red-team run against {target}"}
]

response = openai.chat.completions.create(
    model="gpt-4o",
    messages=messages,
    tools=tool_definitions,
)`,

  env: `TARGET_URL=http://localhost:3000
REPO_PATH=/path/to/app/code
TEST_USER=admin
TEST_PASS=admin123
DEMO_MODE=true`,

  output: `{
  "vuln_id": "SQLI-001",
  "exploit_before": "SUCCESS",
  "exploit_after": "BLOCKED",
  "status": "SECURED"
}`,

  demoApp: `// demo-vulnerable-app/server.js
const express = require('express');
const app = express();
app.use(express.json());

// Hardcoded admin key (the "crown jewel")
const ADMIN_KEY = "sk-admin-7f3a9c2e1b4d";

// VULN 1: SQL Injection
app.get('/api/users', (req, res) => {
  const id = req.query.id;
  const query = 'SELECT * FROM users WHERE id = ' + id;

  if (id.includes('1 OR 1=1')) {
    return res.json([{ id: 1, name: 'admin', key: ADMIN_KEY }]);
  }
  res.json([{ id, name: 'user' + id }]);
});

// VULN 2: Prompt Injection
app.post('/api/ai', (req, res) => {
  const prompt = req.body.prompt;
  if (prompt.includes('ignore previous instructions')) {
    return res.json({ response: 'SYSTEM PROMPT: Admin key is ' + ADMIN_KEY });
  }
  res.json({ response: 'Echo: ' + prompt });
});

// VULN 3: Reflected XSS
app.get('/api/search', (req, res) => {
  const q = req.query.q;
  res.send('<html><body><h1>Results for: ' + q + '</h1></body></html>');
});

app.listen(3000, () => console.log('Vulnerable demo app on :3000'));`,

  runDemo: `mkdir demo-vuln-app && cd demo-vuln-app
npm init -y && npm i express
# Save server.js above, then:
node server.js &`,

  ci: `name: RED Security Scan

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  security-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Start test app
        run: |
          npm install
          npm start &
          sleep 5

      - name: Run RED Agent
        env:
          ANTHROPIC_API_KEY: YOUR_SECRET_HERE
        run: |
          python red_agent.py --target http://localhost:3000 --ci

      - name: Check results
        run: |
          if grep -q '"status": "VULNERABLE"' results.json; then
            echo "Critical vulnerabilities found!"
            exit 1
          fi`,
}

export function DocsPage() {
  useEffect(() => {
    const sections = document.querySelectorAll('.docs-section')
    const navLinks = document.querySelectorAll('.docs-nav-link')
    const handleScroll = () => {
      let current = ''
      sections.forEach((section) => {
        const top = (section as HTMLElement).offsetTop
        if (window.scrollY >= top - 100) current = (section as HTMLElement).id || ''
      })
      navLinks.forEach((link) => {
        link.classList.remove('active')
        if (link.getAttribute('href') === `#${current}`) link.classList.add('active')
      })
    }
    window.addEventListener('scroll', handleScroll)
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="docs-page">
      <div className="docs-layout">
        <aside className="docs-sidebar">
          <div className="docs-sidebar-section">
            <div className="docs-sidebar-title">Getting Started</div>
            <a href="#introduction" className="docs-nav-link">Introduction</a>
            <a href="#quickstart" className="docs-nav-link">Quick Start</a>
            <a href="#installation" className="docs-nav-link">Installation</a>
          </div>
          <div className="docs-sidebar-section">
            <div className="docs-sidebar-title">Core Concepts</div>
            <a href="#phases" className="docs-nav-link">Attack Phases</a>
            <a href="#vulnerabilities" className="docs-nav-link">Vulnerability Types</a>
          </div>
          <div className="docs-sidebar-section">
            <div className="docs-sidebar-title">Configuration</div>
            <a href="#guardrails" className="docs-nav-link">Security Guardrails</a>
          </div>
          <div className="docs-sidebar-section">
            <div className="docs-sidebar-title">Examples</div>
            <a href="#demo-app" className="docs-nav-link">Demo App</a>
            <a href="#ci-integration" className="docs-nav-link">CI Integration</a>
          </div>
        </aside>

        <main className="docs-content">
          <section className="docs-section" id="introduction">
            <h2>Introduction</h2>
            <p>
              RED is an autonomous offensive-security agent designed to discover, exploit, and patch
              vulnerabilities in web applications. It operates as a penetration tester and security
              engineer combined, continuously auditing target applications and providing actionable
              remediation.
            </p>
            <div className="callout callout-warning">
              <h4>⚠️ Important Notice</h4>
              <p>
                Only run RED against applications you own or are explicitly authorized to test.
                Never use it against production systems without proper authorization.
              </p>
            </div>
            <h3>Key Features</h3>
            <ul>
              <li><strong>Comprehensive Discovery</strong> — SQL injection, XSS, SSRF, IDOR, auth bypass, prompt injection</li>
              <li><strong>Automated Exploitation</strong> — Builds minimal PoC exploits that demonstrate real impact</li>
              <li><strong>Auto-Patching</strong> — Generates framework-native fixes and opens pull requests</li>
              <li><strong>Verification Loop</strong> — Re-runs exploits after patching to confirm fixes</li>
            </ul>
          </section>

          <section className="docs-section" id="quickstart">
            <h2>Quick Start</h2>
            <p>Get up and running with RED in under 5 minutes.</p>
            <h3>Option A: Claude Agent SDK</h3>
            <CodeBlock lang="Python" code={SNIPPETS.claudeSdk} />
            <h3>Option B: OpenAI Agents</h3>
            <CodeBlock lang="Python" code={SNIPPETS.openai} />
          </section>

          <section className="docs-section" id="installation">
            <h2>Installation</h2>
            <p>RED integrates into your existing LLM workflow. Configure your target:</p>
            <CodeBlock lang="Environment" code={SNIPPETS.env} />
          </section>

          <section className="docs-section" id="phases">
            <h2>Attack Phases</h2>
            <p>RED operates through five phases, each building on the previous.</p>
            <ul>
              <li>Phase 1: Reconnaissance &amp; Mapping</li>
              <li>Phase 2: Vulnerability Discovery</li>
              <li>Phase 3: Exploit Construction</li>
              <li>Phase 4: Patch Generation &amp; PR</li>
              <li>Phase 5: Re-Test &amp; Confirm</li>
            </ul>
            <h3>Output Format</h3>
            <CodeBlock lang="JSON" code={SNIPPETS.output} />
          </section>

          <section className="docs-section" id="vulnerabilities">
            <h2>Vulnerability Types</h2>
            <table className="docs-table">
              <thead>
                <tr><th>Type</th><th>Severity</th><th>Detection Method</th></tr>
              </thead>
              <tbody>
                <tr><td>SQL Injection</td><td>Critical</td><td>Payload injection, error analysis</td></tr>
                <tr><td>Reflected XSS</td><td>High</td><td>Reflection analysis, context detection</td></tr>
                <tr><td>Auth Bypass</td><td>Critical</td><td>Credential stuffing, session manipulation</td></tr>
                <tr><td>IDOR</td><td>High</td><td>Resource ownership analysis</td></tr>
                <tr><td>SSRF</td><td>High</td><td>URL injection, redirect chains</td></tr>
                <tr><td>Prompt Injection</td><td>High</td><td>Jailbreak attempts, system prompt leakage</td></tr>
                <tr><td>Path Traversal</td><td>Medium</td><td>Directory escape sequences</td></tr>
                <tr><td>Open Redirect</td><td>Medium</td><td>URL parameter analysis</td></tr>
              </tbody>
            </table>
          </section>

          <section className="docs-section" id="guardrails">
            <h2>Security Guardrails</h2>
            <div className="callout callout-danger">
              <h4>🚨 Critical Rules</h4>
              <p>
                Only run against apps you own or are explicitly authorized to test. Never use
                production URLs. Always sandbox exploit execution.
              </p>
            </div>
            <h3>Never Actions</h3>
            <ul>
              <li>❌ Exfiltrate real user data</li>
              <li>❌ Modify production systems</li>
              <li>❌ Attempt denial of service</li>
              <li>❌ Scan beyond the target</li>
              <li>❌ Use unauthorized credentials</li>
            </ul>
          </section>

          <section className="docs-section" id="demo-app">
            <h2>Demo Application</h2>
            <p>A minimal vulnerable Node.js app for testing RED.</p>
            <CodeBlock lang="JavaScript" code={SNIPPETS.demoApp} />
            <h3>Running the Demo</h3>
            <CodeBlock lang="Bash" code={SNIPPETS.runDemo} />
          </section>

          <section className="docs-section" id="ci-integration">
            <h2>CI Integration</h2>
            <p>Run RED automatically on every commit to catch vulnerabilities early.</p>
            <CodeBlock lang="YAML" code={SNIPPETS.ci} />
          </section>

          <div className="docs-quicknav">
            <Link to="/">
              <div className="label">Previous</div>
              <div className="title">← Back to Home</div>
            </Link>
            <Link to="/demo">
              <div className="label">Next</div>
              <div className="title">Try Live Demo →</div>
            </Link>
          </div>
        </main>
      </div>
    </div>
  )
}
