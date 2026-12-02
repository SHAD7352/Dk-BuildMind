# DK BuildMind – Frontend

AI-driven construction planning, scheduling, and cost control platform for the GCC countries (UAE, Saudi Arabia, Qatar, Kuwait, Oman, Bahrain) and India.

## Tech Stack

- **Next.js 16** (App Router, Turbopack, React Compiler, `proxy.ts`)
- **React 19** & **TypeScript 5** (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Tailwind CSS v4** & **shadcn/ui** (`lucide-react` icons)
- **Data & State:** TanStack Query v5, `nuqs`, Zustand, React Hook Form + Zod
- **i18n / RTL:** `next-intl` (`en`, `ar`)
- **Testing & Quality:** Vitest, Testing Library, Playwright, `@axe-core/playwright`, ESLint 9 flat config, Prettier

## Getting Started

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

## Scripts

- `pnpm dev` — start Next.js 16 dev server (Turbopack)
- `pnpm lint` — run ESLint 9 flat config (`eslint .`)
- `pnpm typecheck` — run `tsc --noEmit`
- `pnpm test` — run Vitest unit/component tests
- `pnpm e2e` — run Playwright end-to-end tests
- `pnpm check:hardcodes` — verify zero hard-coded hex colors, physical RTL utilities, or literal currency symbols
- `pnpm check:bundle` — verify gzipped JS chunk budgets in `.next/static/chunks`
- `pnpm build` — production standalone build
- `pnpm api:generate` — generate `src/lib/api/schema.d.ts` from `../Documents/api/openapi.json`

## Connecting the Backend

See [docs/connect-backend.md](./docs/connect-backend.md) for the step-by-step `.NET 10` OpenAPI client generation, HttpOnly BFF cookie auth, and SignalR integration checklist.

## Data Modes

Controlled by `NEXT_PUBLIC_DATA_MODE`:
- `mock` (default while the .NET backend is not yet built): reads seeded fixtures from `src/mocks/`.
- `api`: routes server calls through `src/lib/api/server-client.ts` and browser calls through `/api/proxy/*`.
