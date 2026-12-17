# NodKaro

**Extra work, approved before it starts.**

Change order approvals for construction and interior projects. A client asks for more work on site or over WhatsApp; the contractor prices it from their own rate list; the client approves or rejects it on a private link; both have a time-stamped record.

![Landing page with the interactive 3D site](docs/landing.png)

![A project with approved extra work](docs/project.png)

<img src="docs/approval-mobile.png" alt="Client approval on a phone" width="300">

## Features
- Projects with contract amount, approved extra work and revised total
- Rate list and itemised change orders
- AI drafting from English or Hinglish messages (Groq). Prices always come from the rate list, never from the model
- Private client approval link, shareable on WhatsApp, no client account needed
- Activity history, data export and account deletion
- Read-only MCP server so an AI assistant can ask what is pending

## Interactive 3D
- **Landing hero:** a WebGL construction site (Three.js with React Three Fiber). Drag to rotate, tap a pin and approve a change as the client; the block turns green and the total updates. It pauses when scrolled out of view and respects reduced-motion settings.
- **Client section:** a rotatable phone built from CSS 3D faces, with a working mini approval screen.

## Stack
TypeScript, Next.js, React, tRPC, PostgreSQL, Drizzle ORM, Better Auth, Tailwind CSS, shadcn-style components, Three.js, React Three Fiber, Model Context Protocol, Docker, GitHub Actions.

## Run locally
    npm install
    cp .env.example .env      # fill in the values
    npm run db:migrate
    npm run dev

Or with Docker (put `BETTER_AUTH_SECRET` in `.env` first): `docker compose up --build`

## Deploy on Vercel
Import the repository and set `DATABASE_URL`, `BETTER_AUTH_SECRET` and `GROQ_API_KEY`. The `vercel-build` script applies database migrations, then builds.

## Tests
Use a **throwaway local** database, because the tests erase data.

    npm test                                   # backend, ownership and AI parsing
    npm run build && npm run test:e2e          # browser flow (needs Playwright and Chrome)

## Connect an assistant over MCP
Create a key in Settings, then point an MCP client at `https://<your-app>/api/mcp` with the header `Authorization: Bearer <key>`. For Claude Code:

    claude mcp add --transport http nodkaro https://<your-app>/api/mcp --header "Authorization: Bearer <key>"

## Security
- Each business can read and change only its own records
- Passwords are hashed; sessions use HTTP-only cookies; sign-in is rate limited in production
- Approval links are random, expire in 7 days and can be answered once; only a hash is stored
- The link token sits after `#`, so it is not sent in page requests
- A sent change cannot be edited unless it is withdrawn first
- API keys are read-only, stored as hashes and revocable

## Limits
- A demo project: no email verification or password reset yet
- Anyone holding an approval link can answer it; the client's identity is not verified
- An approval here is a record of agreement, not a certified electronic signature
- AI drafts can be wrong and must be reviewed
