# NodKaro

**Extra work, approved before it starts.**

Change order approvals for construction and interior projects. Work in progress.

## Status
- [x] Phase 1: backend (PostgreSQL, Drizzle, tRPC, login, approval links, activity log)
- [ ] Phase 2: frontend
- [ ] Phase 3: AI drafting and MCP
- [ ] Phase 4: UI/UX and privacy controls
- [ ] Phase 5: Docker, CI, deployment

## Run locally
    npm install
    cp .env.example .env      # fill in the values
    npm run db:migrate
    npm run dev

Tests need a **throwaway** database, because they erase its data:

    DATABASE_URL=postgres://... npm test

## Security
- Each business can read and change only its own records
- Passwords are hashed; sessions use HTTP-only cookies
- Approval links are random, expire in 7 days and can be answered once; only a hash is stored
- A sent change cannot be edited unless it is withdrawn first
