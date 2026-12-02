# DK BuildMind

AI-driven construction planning, Critical Path (CPM) scheduling, and Earned Value (EVM) cost control platform engineered for multi-region capital projects across the GCC and India.

## Repository Structure

```text
.
├── AGENTS.md                 # Engineering and regional rules for contributors and agents
└── frontend/                 # Next.js 16 (App Router) web application (mock-first mode)
```

## Quick Start (Frontend)

Requires **Node.js 22+ / 24 LTS** and **pnpm 10+**.

```bash
cd frontend
pnpm install
cp .env.example .env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo Credentials (Mock Auth Mode)

- **Email:** `admin@gmail.com`
- **Password:** `admin123`

## Verification Commands

Run from `frontend/`:

```bash
pnpm lint               # ESLint 9 flat config (includes RTL & feature-boundary rules)
pnpm typecheck          # TypeScript strict (tsc --noEmit)
pnpm test               # Vitest unit & component tests
pnpm check:hardcodes    # Scan for hard-coded hex colors, physical LTR/RTL classes, or literal symbols
pnpm build              # Next.js production standalone build
pnpm check:bundle       # Verify JS chunk gzipped size budgets
```

## Backend Integration

See [frontend/docs/connect-backend.md](./frontend/docs/connect-backend.md) for switching from `NEXT_PUBLIC_DATA_MODE=mock` to the `.NET 10` backend via OpenAPI codegen, BFF HttpOnly cookie auth routes, and SignalR project updates.
