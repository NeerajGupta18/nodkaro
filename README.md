<p align="center"><img src="src/app/icon.svg" width="96" alt="NodKaro logo" /></p>

<h1 align="center">🏗️ NodKaro — Change Order Approvals</h1>

<p align="center"><em>Extra work, approved before it starts.</em></p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/tRPC_11-2596BE?style=for-the-badge&logo=trpc&logoColor=white" alt="tRPC 11" />
  <img src="https://img.shields.io/badge/PostgreSQL-Drizzle-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL + Drizzle" />
  <img src="https://img.shields.io/badge/Three.js-R3F-000000?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js + React Three Fiber" />
</p>
<p align="center">
  <img src="https://img.shields.io/badge/AI-Groq-F55036?style=for-the-badge" alt="AI: Groq" />
  <img src="https://img.shields.io/badge/MCP-read--only_server-6B4FBB?style=for-the-badge" alt="MCP read-only server" />
  <img src="https://img.shields.io/badge/Tests-Vitest_+_Playwright-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest + Playwright" />
  <img src="https://img.shields.io/badge/Deploy-Vercel_+_Docker-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Deploy: Vercel + Docker" />
  <img src="https://img.shields.io/badge/Apps-Web_|_Android-3DDC84?style=for-the-badge&logo=android&logoColor=white" alt="Apps: Web and Android" />
</p>

<p align="center">
  🌐 <a href="https://nodkaro.vercel.app">nodkaro.vercel.app</a> &nbsp;·&nbsp;
  📱 <a href="https://github.com/NeerajGupta18/nodkaro/releases/latest/download/nodkaro.apk">Download the Android APK</a>
</p>

---

## 📌 Overview

**NodKaro** handles change order approvals for construction and interior projects.

A client asks for extra work on site or over WhatsApp. The contractor prices it from their own rate list, sends a private link, and the client approves or rejects it on their phone with no account. Both sides keep a time-stamped record, so there is no argument at billing time about what was agreed.

<p align="center"><img src="docs/landing.png" width="800" alt="Landing page with the interactive 3D site" /></p>

---

## ✅ What's built

| # | Module | What it does |
|---|---|---|
| 1 | 🔐 **Backend and auth** | Better Auth sign-in, tRPC API, per-business data isolation, activity log |
| 2 | 📊 **Dashboard and projects** | Contract amount, approved extra work and revised total for each project |
| 3 | 📋 **Rate list and change editor** | Itemised change orders priced from the contractor's own rates |
| 4 | 🤖 **AI drafting** | Turns an English or Hinglish message into a draft change with Groq. Prices always come from the rate list, never from the model, and phone numbers and emails are removed before text is sent out |
| 5 | ✅ **Client approval page** | Private link, shareable on WhatsApp, no client account needed, answered once |
| 6 | 🧩 **MCP server** | Read-only tools (`list_projects`, `project_summary`, `pending_approvals`) so an AI assistant can ask what is pending |
| 7 | 🛡️ **Privacy and data** | Sample data for new accounts, data export, account deletion, privacy page, error states |
| 8 | 🎮 **Interactive 3D landing** | WebGL construction site (Three.js + React Three Fiber): tap a pin, approve a change and watch the total update. Plus a rotatable CSS 3D phone with a working mini approval screen |
| 9 | 📱 **Android app** | Capacitor shell around the web app, built as an APK by GitHub Actions and published as the latest release, with a QR download section on the site |
| 10 | 🚀 **Delivery** | Dockerfile and Compose, CI, Vercel build with migrations, web app manifest |

---

## 📸 Screens

<p align="center">
  <img src="docs/project.png" width="720" alt="A project with approved extra work" />
</p>
<p align="center">
  <img src="docs/approval-mobile.png" width="280" alt="Client approval on a phone" />
</p>

More in [`docs/`](docs): home, login, dashboard and change editor.

---

## 🔁 How a change order flows

```
Client asks for extra work (site visit / WhatsApp)
        │
        ▼
Contractor pastes the message ──► AI draft (items matched to the rate list)
        │
        ▼
Contractor reviews and sends ──► private approval link (expires in 7 days)
        │
        ▼
Client approves or rejects once on their phone
        │
        ▼
Project total updates · activity log records who did what and when
```

---

## 1. Quick start

```bash
npm install
cp .env.example .env      # fill in the values below
npm run db:migrate
npm run dev
```

Or with Docker (set `BETTER_AUTH_SECRET` in `.env` first):

```bash
docker compose up --build
```

### Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | Session secret (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | Public URL of the app |
| `GROQ_API_KEY` | Key for AI drafting |
| `GROQ_MODEL` | Optional, defaults to `openai/gpt-oss-120b` |

---

## 2. Deploy on Vercel

Import the repository and set `DATABASE_URL`, `BETTER_AUTH_SECRET` and `GROQ_API_KEY`. The `vercel-build` script applies database migrations, then builds.

---

## 3. Tests

Use a **throwaway local** database, because the tests erase data.

```bash
npm test                                   # Vitest: backend, data isolation, approval links, AI parsing
npm run build && npm run test:e2e          # Playwright browser flow (needs Chrome)
```

The browser flow signs up, builds a project, sends and approves a change, checks the MCP key, data export and account deletion, and starts a new account from sample data. CI runs the tests, build, type check and browser flow on every push.

---

## 4. Connect an assistant over MCP

Create a key in **Settings**, then point an MCP client at `https://<your-app>/api/mcp` with the header `Authorization: Bearer <key>`. For Claude Code:

```bash
claude mcp add --transport http nodkaro https://<your-app>/api/mcp --header "Authorization: Bearer <key>"
```

---

## 5. Android app

The **Android app** workflow builds the APK with Capacitor and publishes it as the latest GitHub release. `/get-app/android` always redirects to the newest APK, so the QR code on the site never changes. Override it with `APK_URL` or `APP_REPO` if needed.

---

## 🔒 Security

- Each business can read and change only its own records
- Passwords are hashed, sessions use HTTP-only cookies, and sign-in is rate limited in production
- Approval links are random, expire in 7 days and can be answered once; only a hash is stored
- The link token sits after `#`, so it is not sent in page requests
- A sent change cannot be edited unless it is withdrawn first
- API keys are read-only, stored as hashes and revocable

---

## 🛠️ Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn-style components |
| 3D | Three.js, React Three Fiber, CSS 3D |
| API | tRPC 11, Zod |
| Database | PostgreSQL, Drizzle ORM |
| Auth | Better Auth |
| AI | Groq |
| Assistants | Model Context Protocol (read-only server) |
| Mobile | Capacitor (Android APK) |
| Delivery | Docker, GitHub Actions, Vercel |
| Tests | Vitest, Playwright |

---

## 📁 Project structure

```
nodkaro/
├── src/
│   ├── app/                 # pages: dashboard, projects, changes, rates, approve, activity, settings, privacy
│   │   ├── api/             # auth, tRPC and MCP routes
│   │   └── get-app/android/ # redirect to the latest APK
│   ├── components/          # change editor, items table, shell, UI kit
│   │   └── landing/         # 3D site scene, 3D phone, app download
│   ├── lib/                 # tRPC client, auth client, money helpers
│   └── server/              # auth, AI drafting, MCP, tokens, activity
│       ├── db/              # Drizzle schema
│       └── routers/         # project, change, rate, approval, ai, key, account, inputs
├── drizzle/                 # SQL migrations
├── android-app/             # Capacitor shell, icons and splash
├── tests/                   # Vitest suites + Playwright e2e
├── docs/                    # screenshots
├── Dockerfile · docker-compose.yml
└── .github/workflows/       # CI and Android build
```

---

## 🚦 Project status

**Live demo.** Phases 1 to 5 are done, plus the 3D landing page and the Android app.

Known limits:

- No email verification or password reset yet
- Anyone holding an approval link can answer it; the client's identity is not verified
- An approval here is a record of agreement, not a certified electronic signature
- AI drafts can be wrong and must be reviewed

---

<p align="center">Built with ☕ and 🧠 by <a href="https://github.com/NeerajGupta18">Neeraj Sudesh Gupta</a></p>
