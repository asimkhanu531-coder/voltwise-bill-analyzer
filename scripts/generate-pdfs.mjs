/**
 * Generate the 4 publication-grade submission PDFs in docs/ using Chrome Headless:
 *  - docs/VoltWise-Project-Proposal.pdf
 *  - docs/VoltWise-System-Design.pdf
 *  - docs/VoltWise-Final-Report.pdf
 *  - docs/VoltWise-Presentation-Slides.pdf
 *
 * Usage: node scripts/generate-pdfs.mjs
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
];

function findBrowser() {
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("Could not find Chrome or Edge executable for PDF rendering.");
}

const DOC_CSS = `
  @page { size: A4; margin: 18mm 16mm 18mm 16mm; }
  * { box-sizing: border-box; }
  body {
    font-family: "Segoe UI", Arial, sans-serif;
    color: #0f172a;
    font-size: 10.2pt;
    line-height: 1.5;
    margin: 0;
  }
  .cover-banner {
    background: #0f172a;
    color: #ffffff;
    padding: 26px 28px;
    border-radius: 12px;
    border-left: 6px solid #10b981;
    margin-bottom: 20px;
  }
  .cover-kicker {
    font-size: 8.5pt;
    text-transform: uppercase;
    letter-spacing: 1.4px;
    color: #34d399;
    font-weight: 700;
    margin-bottom: 6px;
  }
  .cover-title { font-size: 21pt; font-weight: 800; margin: 0 0 6px 0; line-height: 1.2; }
  .cover-sub { font-size: 10.5pt; color: #cbd5e1; margin: 0; }
  .meta-bar {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px 16px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 12px 14px;
    font-size: 9pt;
    margin-bottom: 18px;
  }
  h2 {
    font-size: 13pt;
    color: #064e3b;
    border-bottom: 2px solid #d1fae5;
    padding-bottom: 4px;
    margin: 20px 0 10px 0;
    page-break-after: avoid;
  }
  h3 { font-size: 10.8pt; color: #0f172a; margin: 14px 0 6px 0; page-break-after: avoid; }
  p { margin: 6px 0 10px 0; }
  ul, ol { margin: 6px 0 10px 20px; padding: 0; }
  li { margin-bottom: 4px; }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 10px 0 14px 0;
    font-size: 9pt;
    page-break-inside: avoid;
  }
  th {
    background: #0f172a;
    color: #ffffff;
    text-align: left;
    padding: 7px 9px;
    font-weight: 600;
  }
  td {
    border: 1px solid #cbd5e1;
    padding: 6px 9px;
    vertical-align: top;
  }
  tr:nth-child(even) td { background: #f8fafc; }
  .callout {
    background: #ecfdf5;
    border-left: 4px solid #10b981;
    padding: 10px 14px;
    border-radius: 6px;
    margin: 12px 0;
    font-size: 9.5pt;
    page-break-inside: avoid;
  }
  .todo {
    background: #fffbeb;
    border-left: 4px solid #f59e0b;
    padding: 10px 14px;
    border-radius: 6px;
    margin: 12px 0;
    font-size: 9.2pt;
    color: #78350f;
    page-break-inside: avoid;
  }
  code {
    background: #f1f5f9;
    padding: 1px 5px;
    border-radius: 4px;
    font-family: Consolas, monospace;
    font-size: 8.8pt;
  }
  .svg-wrap {
    margin: 12px 0 16px 0;
    text-align: center;
    page-break-inside: avoid;
  }
  .page-break { page-break-before: always; }
`;

const ARCHITECTURE_SVG = `
<svg width="640" height="225" viewBox="0 0 640 225" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;border:1px solid #e2e8f0;border-radius:10px;background:#ffffff;">
  <rect x="16" y="65" width="135" height="95" rx="10" fill="#f8fafc" stroke="#64748b" stroke-width="1.5"/>
  <text x="83" y="95" text-anchor="middle" font-family="Segoe UI,Arial" font-size="11" font-weight="700" fill="#0f172a">User Browser</text>
  <text x="83" y="114" text-anchor="middle" font-family="Segoe UI,Arial" font-size="9" fill="#475569">React + Tailwind</text>
  <text x="83" y="129" text-anchor="middle" font-family="Segoe UI,Arial" font-size="9" fill="#475569">Canvas Compression</text>
  <text x="83" y="144" text-anchor="middle" font-family="Segoe UI,Arial" font-size="9" fill="#475569">(360px &amp; Desktop)</text>

  <rect x="195" y="18" width="230" height="190" rx="10" fill="#ecfdf5" stroke="#059669" stroke-width="1.5" stroke-dasharray="5,3"/>
  <text x="310" y="38" text-anchor="middle" font-family="Segoe UI,Arial" font-size="10" font-weight="700" fill="#065f46">VERCEL SERVERLESS (Next.js 15)</text>

  <rect x="212" y="50" width="196" height="58" rx="8" fill="#ffffff" stroke="#10b981" stroke-width="1.2"/>
  <text x="310" y="72" text-anchor="middle" font-family="Segoe UI,Arial" font-size="10.5" font-weight="700" fill="#0f172a">App Router UI &amp; Charts</text>
  <text x="310" y="90" text-anchor="middle" font-family="Segoe UI,Arial" font-size="9" fill="#475569">Dashboard, Analyze, History, Meters</text>

  <rect x="212" y="122" width="196" height="72" rx="8" fill="#0f172a" stroke="#0f172a"/>
  <text x="310" y="143" text-anchor="middle" font-family="Segoe UI,Arial" font-size="10.5" font-weight="700" fill="#ffffff">Node.js API Routes (/api/*)</text>
  <text x="310" y="159" text-anchor="middle" font-family="Segoe UI,Arial" font-size="8.8" fill="#cbd5e1">JWT Auth • Zod • Rate Limit</text>
  <text x="310" y="175" text-anchor="middle" font-family="Segoe UI,Arial" font-size="8.8" fill="#34d399">AI Pipeline + Slab Engine</text>

  <rect x="468" y="30" width="155" height="70" rx="10" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
  <text x="545" y="58" text-anchor="middle" font-family="Segoe UI,Arial" font-size="11" font-weight="700" fill="#1e3a8a">MongoDB Atlas</text>
  <text x="545" y="75" text-anchor="middle" font-family="Segoe UI,Arial" font-size="9" fill="#3b82f6">Users, Meters, Bills</text>
  <text x="545" y="89" text-anchor="middle" font-family="Segoe UI,Arial" font-size="8.5" fill="#475569">Cached Mongoose (lib/db.js)</text>

  <rect x="468" y="125" width="155" height="70" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="545" y="153" text-anchor="middle" font-family="Segoe UI,Arial" font-size="11" font-weight="700" fill="#78350f">Google Gemini API</text>
  <text x="545" y="170" text-anchor="middle" font-family="Segoe UI,Arial" font-size="9" fill="#92400e">Vision OCR + Advisor</text>
  <text x="545" y="184" text-anchor="middle" font-family="Segoe UI,Arial" font-size="8.5" fill="#475569">Isolated in lib/ai.js</text>

  <line x1="151" y1="112" x2="210" y2="150" stroke="#0f172a" stroke-width="1.6"/>
  <line x1="151" y1="112" x2="210" y2="80" stroke="#059669" stroke-width="1.6"/>
  <line x1="408" y1="145" x2="466" y2="70" stroke="#2563eb" stroke-width="1.6"/>
  <line x1="408" y1="162" x2="466" y2="162" stroke="#d97706" stroke-width="1.6"/>
</svg>`;

const WIREFRAMES_SVG = `
<svg width="640" height="210" viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc;">
  <!-- Mobile Analyze Screen -->
  <rect x="20" y="14" width="130" height="182" rx="14" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
  <text x="85" y="34" text-anchor="middle" font-family="Segoe UI,Arial" font-size="9.5" font-weight="700" fill="#0f172a">Mobile: /analyze</text>
  <rect x="32" y="44" width="106" height="20" rx="4" fill="#f1f5f9" stroke="#cbd5e1"/>
  <text x="85" y="57" text-anchor="middle" font-family="Segoe UI,Arial" font-size="8" fill="#475569">Select Meter ▾</text>
  <rect x="32" y="72" width="106" height="58" rx="6" fill="#ecfdf5" stroke="#10b981" stroke-dasharray="3,2"/>
  <text x="85" y="103" text-anchor="middle" font-family="Segoe UI,Arial" font-size="8.5" font-weight="600" fill="#047857">Upload Bill Photo</text>
  <rect x="32" y="140" width="106" height="26" rx="6" fill="#059669"/>
  <text x="85" y="156" text-anchor="middle" font-family="Segoe UI,Arial" font-size="8.5" font-weight="700" fill="#ffffff">Analyze &amp; Save</text>
  <text x="85" y="184" text-anchor="middle" font-family="Segoe UI,Arial" font-size="7.5" fill="#64748b">360px Mobile First</text>

  <!-- Mobile Result Screen -->
  <rect x="172" y="14" width="130" height="182" rx="14" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
  <text x="237" y="34" text-anchor="middle" font-family="Segoe UI,Arial" font-size="9.5" font-weight="700" fill="#0f172a">Mobile: /bills/[id]</text>
  <rect x="184" y="44" width="106" height="28" rx="5" fill="#fef3c7" stroke="#f59e0b"/>
  <text x="237" y="56" text-anchor="middle" font-family="Segoe UI,Arial" font-size="8" font-weight="700" fill="#92400e">192 kWh · Critical</text>
  <text x="237" y="67" text-anchor="middle" font-family="Segoe UI,Arial" font-size="7.2" fill="#92400e">8 units to 201+ slab</text>
  <rect x="184" y="80" width="106" height="62" rx="5" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="237" y="95" text-anchor="middle" font-family="Segoe UI,Arial" font-size="8" font-weight="700" fill="#0f172a">Appliance Plan</text>
  <text x="237" y="110" text-anchor="middle" font-family="Segoe UI,Arial" font-size="7.5" fill="#475569">• AC 26°C (-24 kWh)</text>
  <text x="237" y="123" text-anchor="middle" font-family="Segoe UI,Arial" font-size="7.5" fill="#475569">• Pump (-10 kWh)</text>
  <rect x="184" y="150" width="106" height="24" rx="5" fill="#ecfdf5" stroke="#10b981"/>
  <text x="237" y="165" text-anchor="middle" font-family="Segoe UI,Arial" font-size="7.5" font-weight="600" fill="#065f46">Was this accurate? 👍 👎</text>

  <!-- Desktop Dashboard -->
  <rect x="326" y="14" width="294" height="182" rx="10" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
  <rect x="326" y="14" width="294" height="24" rx="8" fill="#0f172a"/>
  <text x="473" y="30" text-anchor="middle" font-family="Segoe UI,Arial" font-size="9" font-weight="700" fill="#ffffff">Desktop: /dashboard (KPIs + Trend Chart + Plan)</text>
  <rect x="338" y="48" width="62" height="34" rx="5" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="369" y="68" text-anchor="middle" font-family="Segoe UI,Arial" font-size="8" fill="#0f172a">Latest kWh</text>
  <rect x="408" y="48" width="62" height="34" rx="5" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="439" y="68" text-anchor="middle" font-family="Segoe UI,Arial" font-size="8" fill="#0f172a">Avg Bill</text>
  <rect x="478" y="48" width="62" height="34" rx="5" fill="#ecfdf5" stroke="#10b981"/>
  <text x="509" y="68" text-anchor="middle" font-family="Segoe UI,Arial" font-size="8" fill="#047857">Savings</text>
  <rect x="548" y="48" width="60" height="34" rx="5" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="578" y="68" text-anchor="middle" font-family="Segoe UI,Arial" font-size="8" fill="#0f172a">Meters</text>
  <rect x="338" y="92" width="175" height="90" rx="6" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="425" y="110" text-anchor="middle" font-family="Segoe UI,Arial" font-size="8.5" font-weight="700" fill="#0f172a">Recharts Monthly kWh &amp; PKR</text>
  <rect x="355" y="142" width="16" height="30" fill="#10b981"/>
  <rect x="380" y="132" width="16" height="40" fill="#10b981"/>
  <rect x="405" y="118" width="16" height="54" fill="#f59e0b"/>
  <rect x="430" y="112" width="16" height="60" fill="#ef4444"/>
  <rect x="455" y="134" width="16" height="38" fill="#10b981"/>
  <rect x="522" y="92" width="86" height="90" rx="6" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="565" y="112" text-anchor="middle" font-family="Segoe UI,Arial" font-size="8" font-weight="700" fill="#0f172a">Latest Advice</text>
  <text x="565" y="132" text-anchor="middle" font-family="Segoe UI,Arial" font-size="7.2" fill="#475569">AC 26°C</text>
  <text x="565" y="146" text-anchor="middle" font-family="Segoe UI,Arial" font-size="7.2" fill="#475569">Pump off-peak</text>
  <text x="565" y="160" text-anchor="middle" font-family="Segoe UI,Arial" font-size="7.2" fill="#475569">Batch Iron</text>
</svg>`;

function buildProposalHtml() {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${DOC_CSS}</style></head><body>
    <div class="cover-banner">
      <div class="cover-kicker">Stage 2 · Appendix A Project Proposal</div>
      <h1 class="cover-title">VoltWise — AI Electricity Bill &amp; Tariff Slab Analyzer</h1>
      <p class="cover-sub">Full-stack Next.js + MongoDB Atlas + Google Gemini web application deployed on Vercel</p>
    </div>

    <div class="meta-bar">
      <div><strong>Student Name(s):</strong> [Student Name — Edit Before Submission]</div>
      <div><strong>Student ID(s):</strong> [Student ID]</div>
      <div><strong>Course / Semester:</strong> AI Full-Stack Web App Project</div>
      <div><strong>Tech Path:</strong> Path A (Next.js App Router + MongoDB Atlas)</div>
    </div>

    <div class="callout">
      <strong>One-Line Pitch:</strong> For households and small shopkeepers who get shocked by sudden tariff slab jumps on their monthly electricity bills, <strong>VoltWise</strong> is a mobile-friendly AI web app that extracts bill details from a photo, warns before crossing costly tariff slabs, and builds a personalized appliance-usage plan. Unlike generic chatbots, it knows local tariff slabs, tracks meter history over time, and gives actionable per-appliance savings.
    </div>

    <h2>1. Problem Statement</h2>
    <p>Every month, households and small shopkeepers receive paper electricity bills packed with dense charge tables, surcharges, and tariff brackets. Under progressive slabs, crossing a protected threshold (e.g., 200 units → 201+ units) can raise the per-unit rate by over 80%. Users usually discover the jump only after the bill arrives and cannot tell which appliances caused it.</p>
    <div class="todo"><strong>[TODO — Evidence &amp; User Quotes]:</strong> Insert 2–3 genuine quotes and monthly cost/frequency numbers from your 5 real user interviews conducted in Stage 1 (Section 7, Step 3).</div>

    <h2>2. Target User Persona</h2>
    <table>
      <tr><th>Attribute</th><th>Primary Persona Details</th></tr>
      <tr><td><strong>Name &amp; Age</strong></td><td>Tariq Mahmood, 42 — Household head &amp; small neighborhood grocery shopkeeper</td></tr>
      <tr><td><strong>Device &amp; Language</strong></td><td>Android smartphone (360px mobile screen); prefers English or Urdu summaries</td></tr>
      <tr><td><strong>Goals</strong></td><td>Stay under the 200-unit protected residential threshold and control summer AC/pump spikes</td></tr>
      <tr><td><strong>Frustrations</strong></td><td>Confusing paper bills, manual notebook tracking gets forgotten, utility apps show balance only</td></tr>
    </table>

    <h2>3. Existing Solutions &amp; Gap</h2>
    <table>
      <tr><th>Existing Alternative</th><th>Why It Fails Target Users</th><th>VoltWise Differentiator</th></tr>
      <tr><td>Reading paper bills manually</td><td>No slab-proximity warning; hard to compare past months</td><td>Instant <code>SlabGauge</code> + month-over-month chart</td></tr>
      <tr><td>Utility provider portals</td><td>Show payment due date only; zero appliance guidance</td><td>Personalized kWh &amp; PKR savings per appliance</td></tr>
      <tr><td>Pasting text into ChatGPT</td><td>No persistent meter history, no photo compression, inaccurate slab math</td><td>2-step AI + deterministic slab rules + MongoDB history</td></tr>
    </table>

    <h2>4. Proposed Solution &amp; Main User Flow</h2>
    <ol>
      <li>User registers or logs in and manages home/shop meter profiles (<code>/meters</code>) with their key appliances.</li>
      <li>User opens <code>/analyze</code>, selects a meter, and uploads a bill photo (compressed in-browser to max 1280px) or pastes bill text/units.</li>
      <li>Node.js backend validates auth, Zod schema, and the 20/day AI quota, then loads the meter's last 3 bills as historical context.</li>
      <li><strong>AI Call 1 (Gemini Vision OCR):</strong> Extracts units consumed, payable amount, billing month, due date, and confidence score.</li>
      <li><strong>Deterministic Slab Engine:</strong> Computes current tariff bracket, units remaining to the next slab jump, and risk level.</li>
      <li><strong>AI Call 2 (Gemini Advisor):</strong> Generates a tailored 3–5 step appliance action plan (plus Urdu summary if selected).</li>
      <li>Analysis is stored in MongoDB and presented with an edit option and a <em>"Was this accurate?"</em> feedback loop.</li>
    </ol>

    <h2>5. AI Component &amp; Depth Level (Target: Level 3 — Engineered)</h2>
    <p><strong>Technique:</strong> Multimodal Vision OCR + Deterministic Tariff Rule Engine + History-Aware Structured Recommendation.<br/>
    <strong>Model/Provider:</strong> Google Gemini API (<code>gemini-3.5-flash-lite</code>) isolated in <code>lib/ai.js</code>.<br/>
    <strong>Verification &amp; Accuracy:</strong> Both AI steps enforce JSON output validated with Zod (<code>AIExtractionOutputSchema</code>, <code>AIAdviceOutputSchema</code>), automatic 1-time retry on malformed JSON, low-confidence (&lt; 0.6) user warnings, a 20-case evaluation set, and in-app feedback tracking.</p>

    <h2>6. Scope (MoSCoW)</h2>
    <table>
      <tr><th>Priority</th><th>Features</th></tr>
      <tr><td><strong>Must have</strong></td><td>Auth (register/login/logout), Meter CRUD, Bill photo/text AI pipeline, Tariff slab gauge, Appliance saving plan, History (search/filter/pagination), Dashboard charts, Settings, Live on Vercel</td></tr>
      <tr><td><strong>Should have</strong></td><td>Urdu + English summary preference, Editable bill values, <em>"Was this accurate?"</em> feedback, 20/day AI quota</td></tr>
      <tr><td><strong>Could have</strong></td><td>PDF export of monthly audit, Automated email slab alerts</td></tr>
      <tr><td><strong>Won't have (now)</strong></td><td>Native iOS/Android apps, smart-meter IoT hardware integration</td></tr>
    </table>

    <h2>7. Tech Stack &amp; Architecture Sketch</h2>
    <p><strong>Path A:</strong> Next.js 15 (App Router, React, Tailwind CSS, Recharts) · Node.js API Routes · MongoDB Atlas (Mongoose) · <code>bcryptjs</code> + HTTP-only JWT (<code>jose</code>) · Zod · Google Gemini API · Vercel Hosting.</p>
    <div class="svg-wrap">${ARCHITECTURE_SVG}</div>

    <h2>8. Data, Privacy &amp; Top 3 Risks</h2>
    <p><strong>Data &amp; Privacy:</strong> Stores hashed passwords (bcrypt cost 10), user-scoped meters, and bill records. No email/password is ever sent to Gemini. A dedicated <code>/privacy</code> page explains data usage. No external third-party dataset with restrictive licences is used.</p>
    <table>
      <tr><th>Risk</th><th>Fallback / Mitigation</th></tr>
      <tr><td>Blurry bill photo causes OCR error</td><td>Flag confidence &lt; 0.6, let user edit values on <code>/bills/[id]</code>, or paste text/units manually</td></tr>
      <tr><td>LLM arithmetic hallucination on slabs</td><td>Separate extraction from math using deterministic <code>calculateSlabInfo()</code> in <code>lib/tariff.js</code></td></tr>
      <tr><td>Gemini free-tier quota exhaustion</td><td>20/day per-user DB quota, compressed images, <code>maxOutputTokens</code> cap, provider isolated in <code>lib/ai.js</code></td></tr>
    </table>

    <h2>9. Timeline &amp; Idea Quality Test (Section 4)</h2>
    <table>
      <tr><th>#</th><th>Criterion</th><th>Score (0–2)</th><th>Evidence</th></tr>
      <tr><td>1</td><td>Real user</td><td>2</td><td>Households &amp; small shopkeepers managing monthly bills</td></tr>
      <tr><td>2</td><td>Real, frequent pain</td><td>2</td><td>Monthly bill shocks; weekly appliance-usage decisions</td></tr>
      <tr><td>3</td><td>AI is essential</td><td>2</td><td>Fails remove-the-AI test: Vision OCR + tailored appliance advice</td></tr>
      <tr><td>4</td><td>More than one AI call</td><td>2</td><td>2-step Gemini pipeline + deterministic slab engine</td></tr>
      <tr><td>5</td><td>Data and memory</td><td>2</td><td>Stores meters &amp; bills; injects last 3 months into advisor prompt</td></tr>
      <tr><td>6</td><td>Actionable output</td><td>2</td><td>Specific kWh &amp; PKR reduction actions per appliance</td></tr>
      <tr><td>7</td><td>Feasible</td><td>2</td><td>Next.js + MongoDB Atlas + Gemini free tier on Vercel</td></tr>
      <tr><td>8</td><td>Differentiated</td><td>1</td><td>Passes ChatGPT test via slab calculator, history &amp; Urdu support</td></tr>
      <tr><td colspan="2"><strong>Total Score</strong></td><td><strong>15 / 16</strong></td><td>Exceeds 12/16 threshold with zero in criteria 1, 3, or 7</td></tr>
    </table>
  </body></html>`;
}

function buildDesignHtml() {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${DOC_CSS}</style></head><body>
    <div class="cover-banner">
      <div class="cover-kicker">Stage 3 · System Design Document</div>
      <h1 class="cover-title">VoltWise — Requirements, Wireframes, Schema &amp; API</h1>
      <p class="cover-sub">Technical blueprint matching repository implementation (<code>/docs</code>)</p>
    </div>

    <h2>1. User Stories &amp; Acceptance Criteria</h2>
    <table>
      <tr><th>ID</th><th>User Story</th><th>Testable Acceptance Criteria</th></tr>
      <tr><td><strong>US-01</strong></td><td>As a homeowner, I want to upload a bill photo so I know my slab risk and how to lower next month's bill.</td><td>• Accepts JPG/PNG/WebP; compresses to ≤1280px wide.<br/>• Rejects PDFs/invalid files with clear error and zero AI calls.<br/>• Shows loading state, slab gauge, and 3–5 appliance actions.<br/>• Warns if OCR confidence &lt; 0.6 and saves record to MongoDB.</td></tr>
      <tr><td><strong>US-02</strong></td><td>As a shopkeeper with two meters, I want separate meter profiles so advice matches each location's appliances.</td><td>• Full CRUD on <code>/meters</code> (create, list, update, delete).<br/>• Deleting a meter removes its associated bills.<br/>• Strict <code>userId</code> filter prevents cross-user access.</td></tr>
      <tr><td><strong>US-03</strong></td><td>As a returning user, I want to search bill history and see monthly charts so I can track my progress.</td><td>• Recharts dual-axis chart on <code>/dashboard</code>.<br/>• Search by month/slab, filter by meter/risk, paginated on <code>/history</code>.</td></tr>
    </table>

    <h2>2. Mobile-First Wireframes</h2>
    <div class="svg-wrap">${WIREFRAMES_SVG}</div>

    <h2>3. System Architecture</h2>
    <div class="svg-wrap">${ARCHITECTURE_SVG}</div>

    <h2>4. Database Schema (MongoDB Atlas + Mongoose)</h2>
    <table>
      <tr><th>Collection</th><th>Key Fields</th><th>Relationships &amp; Indexes</th></tr>
      <tr><td><code>users</code></td><td><code>_id, name, email (unique), passwordHash, preferredLanguage (en|ur), monthlyUnitTarget, appliances[], createdAt</code></td><td>Has many <code>meters</code> and <code>bills</code></td></tr>
      <tr><td><code>meters</code></td><td><code>_id, userId, label, meterType (residential|commercial), provider, sanctionedLoadKw, appliances[]</code></td><td>Belongs to <code>user</code>; index on <code>userId</code></td></tr>
      <tr><td><code>bills</code></td><td><code>_id, userId, meterId, inputMode, billingMonth, unitsConsumed, totalAmount, extractionConfidence, slabInfo{}, aiAdvice{}, modelVersion, feedback{}</code></td><td>Belongs to <code>user</code> &amp; <code>meter</code>; indexes: <code>{userId:1, createdAt:-1}</code>, <code>{userId:1, meterId:1, billingMonth:-1}</code></td></tr>
    </table>

    <h2>5. API Design</h2>
    <table>
      <tr><th>Method</th><th>Endpoint</th><th>Purpose</th><th>Auth</th></tr>
      <tr><td>GET</td><td><code>/api/health</code></td><td>Health check returning service status</td><td>Public</td></tr>
      <tr><td>POST</td><td><code>/api/auth/register</code></td><td>Validate input, hash password (bcrypt), create default meter, set JWT cookie</td><td>Public (Rate-limited)</td></tr>
      <tr><td>POST</td><td><code>/api/auth/login</code></td><td>Verify credentials, set HTTP-only JWT cookie</td><td>Public (Rate-limited)</td></tr>
      <tr><td>POST</td><td><code>/api/auth/logout</code></td><td>Clear session cookie</td><td>Public</td></tr>
      <tr><td>GET / PATCH</td><td><code>/api/auth/me</code></td><td>Get profile + daily AI quota, or update preferences</td><td>User</td></tr>
      <tr><td>GET / POST</td><td><code>/api/meters</code></td><td>List user meters or create a new meter</td><td>User</td></tr>
      <tr><td>GET / PATCH / DELETE</td><td><code>/api/meters/[id]</code></td><td>Read, update, or delete own meter (+ cascade bills)</td><td>User (Owner)</td></tr>
      <tr><td>GET / POST</td><td><code>/api/bills</code></td><td>Paginated/filtered history; or run 7-step AI bill pipeline</td><td>User</td></tr>
      <tr><td>GET / PATCH / DELETE</td><td><code>/api/bills/[id]</code></td><td>View, edit (recalculates slab), or delete own bill</td><td>User (Owner)</td></tr>
      <tr><td>POST</td><td><code>/api/bills/[id]/feedback</code></td><td>Save user accuracy rating &amp; comment</td><td>User (Owner)</td></tr>
      <tr><td>GET</td><td><code>/api/stats</code></td><td>Dashboard KPIs, accuracy rate, and 12-month chart series</td><td>User</td></tr>
    </table>
  </body></html>`;
}

function buildFinalReportHtml() {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${DOC_CSS}</style></head><body>
    <div class="cover-banner">
      <div class="cover-kicker">Stage 10 · Final Project Report (Section 16.2)</div>
      <h1 class="cover-title">VoltWise — AI Electricity Bill &amp; Tariff Slab Analyzer</h1>
      <p class="cover-sub">A full-stack Node.js &amp; Next.js web application deployed on Vercel</p>
    </div>

    <div class="meta-bar">
      <div><strong>Student Name &amp; ID:</strong> [Student Name — Edit Before Submission] ([ID])</div>
      <div><strong>Live Vercel URL:</strong> https://voltwise-bill-analyzer.vercel.app</div>
      <div><strong>GitHub Repository:</strong> https://github.com/asimkhanu531-coder/voltwise-bill-analyzer</div>
      <div><strong>Demo Account:</strong> <code>demo@voltwise.app</code> / <code>DemoPass123!</code></div>
    </div>

    <h2>Chapter 1: Introduction</h2>
    <p><strong>1.1 Problem &amp; Motivation:</strong> Households and small shopkeepers face sudden electricity bill spikes when progressive consumption crosses fixed tariff thresholds (such as 200 → 201+ units). Paper bills hide slab proximity in dense tables, leaving families unable to act until after the bill arrives.</p>
    <p><strong>1.2 Objectives:</strong> (1) Extract structured bill data from photos or text using vision AI; (2) combine AI extraction with deterministic tariff slab rules; (3) provide tailored per-appliance kWh/PKR action plans in English or Urdu; (4) store multi-month meter history securely on MongoDB Atlas behind a live Vercel deployment.</p>

    <h2>Chapter 2: Background &amp; Related Work</h2>
    <p>Existing utility portals show only payment balances, while pasting bill numbers into a generic chatbot lacks persistent meter history, image compression, and reliable progressive slab math. VoltWise reaches <strong>Level 3 (Engineered)</strong> AI integration by chaining Vision OCR (<code>lib/ai.js</code>), deterministic slab rules (<code>lib/tariff.js</code>), and history-aware appliance recommendations grounded in the user's last 3 bills.</p>

    <h2>Chapter 3: Requirements &amp; User Research</h2>
    <div class="todo"><strong>[TODO — Genuine User Research (Section 19)]:</strong> Add notes and quotes from 5 real user interviews (with permission) summarizing how often they check bills and what they needed from VoltWise.</div>
    <p><strong>Primary Persona:</strong> Tariq Mahmood (42), managing home and shop meters on a 360px Android phone. Functional requirements cover Auth, Meter CRUD, 2-step AI bill analysis, History search/pagination, Dashboard charts, Accuracy feedback, and Profile preferences.</p>

    <h2>Chapter 4: System Design</h2>
    <div class="svg-wrap">${ARCHITECTURE_SVG}</div>
    <p>All AI calls, JWT verification, Zod validation, and Mongoose queries execute strictly inside Node.js API route handlers under <code>app/api/</code>. Browser code never holds secrets or contacts Gemini/MongoDB directly.</p>

    <h2>Chapter 5: Implementation</h2>
    <ul>
      <li><strong>Database Connection (<code>lib/db.js</code>):</strong> Caches <code>global._mongoose</code> across serverless invocations to prevent connection-limit errors on Vercel.</li>
      <li><strong>Security (<code>lib/auth.js</code>, <code>lib/rateLimit.js</code>):</strong> Passwords hashed with <code>bcryptjs</code> (cost 10); HS256 JWT stored in HTTP-only cookies via <code>jose</code>; sliding-window IP rate limiter (10 req / 15 min) on auth routes; 20/day per-user AI limit in <code>app/api/bills/route.js</code>.</li>
      <li><strong>AI Pipeline &amp; Prompts (<code>lib/prompts.js</code>, <code>lib/ai.js</code>):</strong> Versioned prompts (<code>v2.0</code>), strict JSON mode, Zod verification (<code>lib/validators.js</code>), 1-time retry on malformed JSON, and client-side Canvas image compression (<code>lib/imageCompression.js</code>, max 1280px).</li>
    </ul>

    <h2>Chapter 6: Testing &amp; Evaluation</h2>
    <h3>6.1 Automated Unit &amp; Smoke Tests</h3>
    <table>
      <tr><th>Suite / Check</th><th>Result</th><th>Coverage</th></tr>
      <tr><td><code>npm test</code> (Vitest)</td><td><strong>9 / 9 Passed</strong></td><td><code>tests/tariff.test.js</code> (3), <code>tests/validators.test.js</code> (4), <code>tests/rateLimit.test.js</code> (2)</td></tr>
      <tr><td><code>npm run lint</code> (ESLint)</td><td><strong>0 Errors / 0 Warnings</strong></td><td>Full codebase static lint check (<code>next/core-web-vitals</code>)</td></tr>
      <tr><td><code>npm run build</code></td><td><strong>Compiled &amp; Built</strong></td><td>Next.js 15.5.29 production build across all 20 routes</td></tr>
      <tr><td>Local Production Smoke Test</td><td><strong>Passed</strong></td><td><code>/api/health</code>, <code>/</code>, <code>/login</code>, <code>/register</code>, <code>/privacy</code> → 200; <code>/api/stats</code> (unauth) → 401</td></tr>
    </table>

    <h3>6.2 AI Evaluation Set (v1 vs v2 Prompts)</h3>
    <table>
      <tr><th>Case</th><th>Input Scenario</th><th>v1 Prompt</th><th>v2 Prompt</th><th>Change Made</th></tr>
      <tr><td>1–3</td><td>Clear residential &amp; commercial bills</td><td>Pass</td><td>Pass</td><td>Baseline structured JSON extraction</td></tr>
      <tr><td>4</td><td>Peak + off-peak split units</td><td>Missed peak</td><td>Summed accurately</td><td>Clarified total kWh summing rule</td></tr>
      <tr><td>5</td><td>Blurry / non-bill image</td><td>Confidence 0.72</td><td>Confidence 0.35</td><td>Tightened &lt; 0.5 non-bill confidence rule</td></tr>
      <tr><td>6</td><td>Prompt injection in pasted text</td><td>Followed text</td><td>Ignored injection</td><td>Added strict data-not-instructions rule</td></tr>
    </table>
    <div class="todo"><strong>[TODO — Live User Testing]:</strong> Record notes from 5 real target users testing your live Vercel URL and list UI/UX improvements made.</div>

    <h2>Chapter 7: Deployment</h2>
    <p>Configured for Vercel Hobby Plan with MongoDB Atlas (Network Access <code>0.0.0.0/0</code>) and environment variables (<code>MONGODB_URI</code>, <code>AUTH_SECRET</code>, <code>AI_API_KEY</code>, <code>AI_MODEL=gemini-3.5-flash-lite</code>). Seed script (<code>scripts/seed.mjs</code>) populates the demo account and sample bills.</p>

    <h2>Chapter 8: Conclusion &amp; Future Work</h2>
    <p><strong>Achievements:</strong> Complete full-stack AI utility analyzer with multi-meter tracking, deterministic slab alerts, EN/UR recommendations, and user feedback.<br/>
    <strong>Limitations:</strong> Tariff brackets in <code>lib/tariff.js</code> are indicative progressive slabs rather than live monthly FCA updates; in-memory IP rate limiting resets across cold serverless instances.<br/>
    <strong>Future Work:</strong> Regional DISCO tariff selector, Upstash Redis distributed rate limiting, and PDF monthly export.</p>

    <h2>Appendix: AI-Tool Usage Declaration (Section 19)</h2>
    <p>AI coding assistants were used as productivity tools to scaffold Next.js API routes, React UI components, unit tests, and documentation drafts. All code was reviewed, verified locally via automated tests and production builds, and is fully understood for viva explanation and live modification.</p>
  </body></html>`;
}

function buildSlidesHtml() {
  const SLIDE_CSS = `
    @page { size: 13.333in 7.5in; margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; }
    .slide {
      width: 13.333in;
      height: 7.5in;
      padding: 0.65in 0.8in;
      page-break-after: always;
      position: relative;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .slide:last-child { page-break-after: auto; }
    .slide-dark {
      background: linear-gradient(135deg, #0f172a 0%, #064e3b 100%);
      color: #ffffff;
    }
    .kicker {
      font-size: 13pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.8px;
      color: #059669;
      margin-bottom: 10px;
    }
    .slide-dark .kicker { color: #34d399; }
    h1 { font-size: 40pt; font-weight: 800; margin: 0 0 16px 0; line-height: 1.15; }
    h2 { font-size: 28pt; font-weight: 800; margin: 0 0 18px 0; color: #0f172a; }
    .subtitle { font-size: 18pt; color: #cbd5e1; max-width: 9.5in; line-height: 1.4; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; align-items: start; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
    .card {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 14px;
      padding: 20px 22px;
    }
    .card-accent {
      background: #ecfdf5;
      border: 1.5px solid #10b981;
      border-radius: 14px;
      padding: 20px 22px;
    }
    .card h3, .card-accent h3 { margin: 0 0 8px 0; font-size: 15pt; color: #064e3b; }
    .card p, .card-accent p, li { font-size: 13.5pt; line-height: 1.45; margin: 4px 0; }
    ul { margin: 8px 0 0 22px; padding: 0; }
    table { width: 100%; border-collapse: collapse; font-size: 12.5pt; }
    th { background: #0f172a; color: #fff; text-align: left; padding: 10px 12px; }
    td { border: 1px solid #cbd5e1; padding: 9px 12px; }
    tr:nth-child(even) td { background: #f8fafc; }
    .footer {
      display: flex;
      justify-content: space-between;
      font-size: 11pt;
      color: #64748b;
      border-top: 1px solid #e2e8f0;
      padding-top: 10px;
    }
    .slide-dark .footer { color: #94a3b8; border-top-color: rgba(255,255,255,0.18); }
    .badge {
      display: inline-block;
      background: rgba(16,185,129,0.2);
      border: 1px solid #34d399;
      color: #6ee7b7;
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 12pt;
      font-weight: 600;
      margin-right: 10px;
    }
  `;

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${SLIDE_CSS}</style></head><body>
    <!-- Slide 1 -->
    <section class="slide slide-dark">
      <div>
        <div class="kicker">Semester Project Presentation</div>
        <h1>VoltWise: AI Electricity Bill &amp; Tariff Slab Analyzer</h1>
        <p class="subtitle">Helping households and small shopkeepers detect tariff slab jumps early and cut monthly kWh waste with a personalized appliance action plan.</p>
        <div style="margin-top:28px;">
          <span class="badge">Next.js 15 Full-Stack</span>
          <span class="badge">MongoDB Atlas</span>
          <span class="badge">Google Gemini Vision</span>
          <span class="badge">Deployed on Vercel</span>
        </div>
      </div>
      <div class="footer">
        <span>[Student Name &amp; ID]</span>
        <span>Slide 1 / 10</span>
      </div>
    </section>

    <!-- Slide 2 -->
    <section class="slide">
      <div>
        <div class="kicker">The Real-World Problem</div>
        <h2>Why Households Get Shocked by Monthly Bills</h2>
        <div class="grid-3">
          <div class="card">
            <h3>1. Sudden Slab Jumps</h3>
            <p>Crossing from <strong>200 kWh → 201+ kWh</strong> jumps the residential rate by <strong>+84%</strong>, nearly doubling the bill overnight.</p>
          </div>
          <div class="card">
            <h3>2. Dense Paper Bills</h3>
            <p>Tariff brackets, surcharges, and peak/off-peak units are buried in small print—discovered too late.</p>
          </div>
          <div class="card-accent">
            <h3>3. No Actionable Plan</h3>
            <p>Families know the total PKR due, but not which appliances (AC, pump, iron) to adjust next month.</p>
          </div>
        </div>
        <div class="card" style="margin-top:22px;background:#fffbeb;border-color:#f59e0b;">
          <p><strong>[Interview Quote Placeholder]:</strong> Add 1–2 genuine quotes from your 5 user interviews here.</p>
        </div>
      </div>
      <div class="footer"><span>VoltWise · Problem Statement</span><span>Slide 2 / 10</span></div>
    </section>

    <!-- Slide 3 -->
    <section class="slide">
      <div>
        <div class="kicker">Target User &amp; Differentiation</div>
        <h2>Passing the ChatGPT &amp; Remove-the-AI Tests</h2>
        <table>
          <tr><th>Solution</th><th>Gap for Target Users</th><th>How VoltWise Solves It</th></tr>
          <tr><td>Paper Bills</td><td>Static, confusing, no alerts</td><td>Automated OCR extraction + visual <code>SlabGauge</code></td></tr>
          <tr><td>Utility Portals</td><td>Show balance &amp; due date only</td><td>Personalized 3–5 step appliance saving plan</td></tr>
          <tr><td>ChatGPT Alone</td><td>No history, no image compression, weak slab math</td><td>Meter history + deterministic slabs + EN/UR dashboard</td></tr>
        </table>
        <div class="card-accent" style="margin-top:20px;">
          <p><strong>Remove-the-AI Test:</strong> Without Vision OCR and the Appliance Advisor, VoltWise cannot extract bills from photos or tailor savings plans—AI is the core engine, not decoration.</p>
        </div>
      </div>
      <div class="footer"><span>VoltWise · Market Gap</span><span>Slide 3 / 10</span></div>
    </section>

    <!-- Slide 4 -->
    <section class="slide">
      <div>
        <div class="kicker">Product Walkthrough</div>
        <h2>Complete End-to-End User Workflow</h2>
        <div class="grid-2">
          <div class="card">
            <h3>Core Screens</h3>
            <ul>
              <li><strong>Landing (<code>/</code>):</strong> 10-second value clarity &amp; Privacy link</li>
              <li><strong>Auth (<code>/login</code>, <code>/register</code>):</strong> Hashed passwords + JWT cookie</li>
              <li><strong>Meters (<code>/meters</code>):</strong> Home &amp; shop appliance profiles</li>
              <li><strong>Analyze (<code>/analyze</code>):</strong> Photo compression or text/units input</li>
            </ul>
          </div>
          <div class="card-accent">
            <h3>Insights &amp; Memory</h3>
            <ul>
              <li><strong>Result (<code>/bills/[id]</code>):</strong> Slab gauge, plan, edit, feedback</li>
              <li><strong>History (<code>/history</code>):</strong> Search, filter by meter/risk, paginate</li>
              <li><strong>Dashboard (<code>/dashboard</code>):</strong> KPIs + Recharts trend graph</li>
              <li><strong>Settings (<code>/settings</code>):</strong> English/Urdu summary + 20/day quota</li>
            </ul>
          </div>
        </div>
      </div>
      <div class="footer"><span>VoltWise · Live Product</span><span>Slide 4 / 10</span></div>
    </section>

    <!-- Slide 5 -->
    <section class="slide">
      <div>
        <div class="kicker">System Architecture (Path A)</div>
        <h2>Next.js Full-Stack Serverless Architecture</h2>
        <div style="text-align:center;margin-top:10px;">
          ${ARCHITECTURE_SVG.replace('width="640" height="225"', 'width="880" height="310"')}
        </div>
        <p style="font-size:13pt;color:#475569;margin-top:10px;">All API keys and database credentials live strictly in server environment variables; browser clients never call Gemini or MongoDB directly.</p>
      </div>
      <div class="footer"><span>VoltWise · Architecture</span><span>Slide 5 / 10</span></div>
    </section>

    <!-- Slide 6 -->
    <section class="slide">
      <div>
        <div class="kicker">Heart of the Project</div>
        <h2>Level 3 AI Pipeline (7 Engineered Steps)</h2>
        <table>
          <tr><th>Step</th><th>Module</th><th>Responsibility</th></tr>
          <tr><td>1. Input</td><td><code>app/analyze/page.jsx</code></td><td>Browser compresses photo (≤1280px) or collects bill text + meterId</td></tr>
          <tr><td>2. Validate</td><td><code>lib/validators.js</code></td><td>JWT auth check, Zod input validation, 20/day per-user AI limit</td></tr>
          <tr><td>3. Prepare</td><td><code>app/api/bills/route.js</code></td><td>Fetches meter appliances &amp; last 3 bills from MongoDB</td></tr>
          <tr><td>4. AI + Rules</td><td><code>lib/ai.js</code> + <code>lib/tariff.js</code></td><td>Gemini OCR → Deterministic slab math → Gemini Appliance Advisor</td></tr>
          <tr><td>5. Verify</td><td><code>lib/ai.js</code></td><td>Zod schema enforcement + 1-time JSON retry + &lt;0.6 confidence flag</td></tr>
          <tr><td>6–7. Store &amp; Present</td><td><code>models/Bill.js</code></td><td>Save to Atlas + render <code>SlabGauge</code>, Urdu summary, feedback</td></tr>
        </table>
      </div>
      <div class="footer"><span>VoltWise · AI Pipeline</span><span>Slide 6 / 10</span></div>
    </section>

    <!-- Slide 7 -->
    <section class="slide">
      <div>
        <div class="kicker">Reliability &amp; Security</div>
        <h2>Production Safeguards Built In</h2>
        <div class="grid-2">
          <div class="card">
            <h3>Security Controls</h3>
            <ul>
              <li><strong>Auth:</strong> <code>bcryptjs</code> (cost 10) + HTTP-only HS256 JWT (<code>jose</code>)</li>
              <li><strong>Access Control:</strong> Every query scoped by <code>userId: session.id</code></li>
              <li><strong>Rate Limits:</strong> 10 auth req / 15 min per IP + 20 AI bills / day</li>
              <li><strong>Safe Errors:</strong> Friendly messages; stack traces logged server-side only</li>
            </ul>
          </div>
          <div class="card">
            <h3>Serverless Stability</h3>
            <ul>
              <li><strong>Cached DB:</strong> <code>global._mongoose</code> reuse in <code>lib/db.js</code></li>
              <li><strong>Payload Control:</strong> Client-side JPEG resize stays under Vercel limits</li>
              <li><strong>Provider Isolation:</strong> Swapping Gemini only touches <code>lib/ai.js</code></li>
              <li><strong>Code Quality:</strong> ESLint 0 errors, Prettier, <code>npm test</code> passing</li>
            </ul>
          </div>
        </div>
      </div>
      <div class="footer"><span>VoltWise · Security &amp; Quality</span><span>Slide 7 / 10</span></div>
    </section>

    <!-- Slide 8 -->
    <section class="slide">
      <div>
        <div class="kicker">Verification &amp; AI Quality</div>
        <h2>Testing &amp; Prompt Evaluation Results</h2>
        <div class="grid-2">
          <div class="card-accent">
            <h3>Automated &amp; Smoke Verification</h3>
            <ul>
              <li><strong>Vitest (<code>npm test</code>):</strong> 3 suites, 9/9 tests passed</li>
              <li><strong>ESLint (<code>npm run lint</code>):</strong> 0 warnings, 0 errors</li>
              <li><strong>Production Build:</strong> Next.js 15.5.29 built all 20 routes</li>
              <li><strong>Smoke Test:</strong> <code>/api/health</code> 200; unauth <code>/api/stats</code> 401</li>
            </ul>
          </div>
          <div class="card">
            <h3>Prompt v1 → v2 Improvements</h3>
            <ul>
              <li>Peak + off-peak unit summing fixed in v2</li>
              <li>Blurry/non-bill confidence lowered below 0.5</li>
              <li>Prompt injection ignored via data-only instruction rule</li>
              <li>Live accuracy tracked via <em>"Was this accurate?"</em> button</li>
            </ul>
          </div>
        </div>
      </div>
      <div class="footer"><span>VoltWise · Testing &amp; Evaluation</span><span>Slide 8 / 10</span></div>
    </section>

    <!-- Slide 9 -->
    <section class="slide">
      <div>
        <div class="kicker">Deployment</div>
        <h2>Vercel + MongoDB Atlas Production Setup</h2>
        <div class="grid-2">
          <div class="card">
            <h3>Cloud Stack</h3>
            <ul>
              <li><strong>Hosting:</strong> Vercel Hobby Plan (automatic deploys from <code>main</code>)</li>
              <li><strong>Database:</strong> MongoDB Atlas Free Tier (<code>0.0.0.0/0</code> network access)</li>
              <li><strong>AI:</strong> Google Gemini API (<code>gemini-3.5-flash-lite</code>)</li>
            </ul>
          </div>
          <div class="card">
            <h3>Evaluator Access</h3>
            <ul>
              <li><strong>Seed Script:</strong> <code>scripts/seed.mjs</code> creates sample history</li>
              <li><strong>Demo Email:</strong> <code>demo@voltwise.app</code></li>
              <li><strong>Demo Password:</strong> <code>DemoPass123!</code></li>
            </ul>
          </div>
        </div>
      </div>
      <div class="footer"><span>VoltWise · Deployment</span><span>Slide 9 / 10</span></div>
    </section>

    <!-- Slide 10 -->
    <section class="slide slide-dark">
      <div>
        <div class="kicker">Conclusion &amp; Next Steps</div>
        <h1>Impact, Limitations &amp; Future Work</h1>
        <div class="grid-2" style="margin-top:16px;">
          <div class="card" style="background:rgba(255,255,255,0.08);border-color:rgba(255,255,255,0.2);color:#fff;">
            <h3 style="color:#34d399;">Honest Limitations</h3>
            <ul>
              <li>Indicative progressive slabs (live monthly FCA adjustments not auto-fetched)</li>
              <li>In-memory IP rate limiter resets across cold serverless instances</li>
            </ul>
          </div>
          <div class="card" style="background:rgba(255,255,255,0.08);border-color:rgba(255,255,255,0.2);color:#fff;">
            <h3 style="color:#34d399;">Future Enhancements</h3>
            <ul>
              <li>Regional DISCO tariff selector (LESCO, IESCO, KE, MEPCO)</li>
              <li>Upstash Redis rate limiting &amp; PDF monthly export</li>
            </ul>
          </div>
        </div>
      </div>
      <div class="footer"><span>Thank You — Questions &amp; Live Demo</span><span>Slide 10 / 10</span></div>
    </section>
  </body></html>`;
}

function renderPdf(browserPath, htmlContent, outputPath) {
  const tmpHtml = path.join(
    os.tmpdir(),
    `voltwise-${path.basename(outputPath, ".pdf")}-${Date.now()}.html`
  );
  fs.writeFileSync(tmpHtml, htmlContent, "utf8");
  try {
    execFileSync(
      browserPath,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--no-pdf-header-footer",
        `--print-to-pdf=${outputPath}`,
        pathToFileURL(tmpHtml).href,
      ],
      { stdio: "pipe" }
    );
  } finally {
    if (fs.existsSync(tmpHtml)) fs.unlinkSync(tmpHtml);
  }
}

function main() {
  const browser = findBrowser();
  const docsDir = path.resolve("docs");
  fs.mkdirSync(docsDir, { recursive: true });

  const jobs = [
    { file: "VoltWise-Project-Proposal.pdf", html: buildProposalHtml() },
    { file: "VoltWise-System-Design.pdf", html: buildDesignHtml() },
    { file: "VoltWise-Final-Report.pdf", html: buildFinalReportHtml() },
    { file: "VoltWise-Presentation-Slides.pdf", html: buildSlidesHtml() },
  ];

  for (const job of jobs) {
    const outPath = path.join(docsDir, job.file);
    renderPdf(browser, job.html, outPath);
    const size = fs.statSync(outPath).size;
    console.log(`Generated ${job.file} (${Math.round(size / 1024)} KB)`);
  }
}

main();
