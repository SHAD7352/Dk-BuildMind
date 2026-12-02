# AGENTS.md – DK BuildMind

Instructions for AI coding agents (Google Antigravity, Claude Code, Xcode agents, and others). Humans should read `Documents/` instead. Keep this file short and current. If a rule here conflicts with a direct instruction from the developer in the current task, follow the developer and mention the conflict.

## 1. What this project is

**DK BuildMind** is an AI-driven construction management platform for contractors and builders across the GCC and India.

- **Primary focus:** project and schedule planning (WBS, dependencies, critical path, baselines, resources) with AI assistance.
- **Secondary focus (strong):** cost tracking, planned vs actual (budget, commitments, actuals, earned value).
- **Architecture:** feature-based **modular monolith**. Backend .NET 10 LTS with EF Core 10 and PostgreSQL. Frontend Next.js 16 (App Router). Multi-tenant.
- **Markets:** the six GCC countries (UAE, Saudi Arabia, Qatar, Kuwait, Oman, Bahrain) **and** India. Never assume India only.
- Users see amounts in the project's currency (AED, SAR, QAR, KWD, OMR, BHD, INR), English or Arabic (right to left), and dates like `11 Nov 2026`.

## 2. Read before changing structure

| File | Read when |
|---|---|
| `Documents/architecture.md` | Adding a module, changing data flow, auth, deployment |
| `Documents/backend-architecture.md` | Any backend work |
| `Documents/frontend-architecture.md` | Any frontend work |
| `Documents/regional-architecture.md` | Anything touching money, tax, calendars, language, terminology, country rules or data residency |
| `Documents/adr/` | Before reversing an earlier decision |

Do not re-read all docs for small edits. Open the one you need.

## 3. Versions (do not change without asking)

| Tool | Version |
|---|---|
| .NET SDK | 10.0.x (pinned in `backend/global.json`). Do **not** target .NET 9, it is out of support. |
| C# | 14 |
| EF Core | 10.x with Npgsql provider |
| PostgreSQL | 17 or newer |
| Node.js | 24 LTS (see `.nvmrc`) |
| Next.js | 16.x, React 19, TypeScript strict |
| Tailwind CSS | v4 |
| Package manager | pnpm (never npm or yarn) |

## 4. Repository map

```
backend/   .NET solution (DK.BuildMind.slnx)
  src/Host/DK.BuildMind.Api            composition root only
  src/BuildingBlocks/                  SharedKernel, Infrastructure, Regional (country packs)
  src/Modules/<Module>/                <Module> (internal) + <Module>.Contracts (public)
  tests/                               ArchitectureTests, IntegrationTests, per-module UnitTests
frontend/  Next.js app
  src/app/                             routing only
  src/features/<feature>/              business code (import via index.ts only)
  src/components/ui                    shadcn/ui primitives
  src/lib/api/schema.d.ts              GENERATED, never edit by hand
deploy/    docker-compose and Nginx
Documents/ architecture docs, ADRs, exported OpenAPI
```

Modules: Identity, Projects, Scheduling, Progress, Costing, Procurement, Documents, Ai, Reporting, Notifications.

## 5. Commands

Run from the repository root unless stated.

```bash
# Infrastructure (PostgreSQL, Redis, MinIO, Mailpit)
docker compose -f deploy/docker-compose.dev.yml up -d

# Backend (from backend/)
dotnet build
dotnet test                                    # unit + integration + architecture tests
dotnet run --project src/Host/DK.BuildMind.Api
dotnet format --verify-no-changes

# New migration (from backend/), replace <Module> and <Name>
dotnet ef migrations add <Name> \
  --project src/Modules/<Module>/DK.BuildMind.<Module> \
  --startup-project src/Host/DK.BuildMind.Api \
  --context <Module>DbContext \
  --output-dir Infrastructure/Migrations

# Frontend (from frontend/)
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test                 # Vitest
pnpm e2e                  # Playwright
pnpm build
pnpm api:generate         # regenerate src/lib/api/schema.d.ts from Documents/api/openapi.json
```

Before saying a task is done, run the commands that apply to the files you changed and report the result.

## 6. Backend rules (.NET)

**Structure**
- Group code by **feature**, not by layer: `Features/<Area>/<UseCase>/<UseCase>.cs` holds the endpoint, request, response, validator and handler.
- Business rules go in `Domain/` (pure C#). No EF Core, ASP.NET Core or infrastructure types in `Domain/`.
- Everything in a module is `internal`. Only the `*.Contracts` project is `public`.
- A module may reference **another module's Contracts only**. Never its implementation. Never the `Api` project.
- **No cross-schema foreign keys.** Reference other modules by id and validate through their Contracts interfaces.
- Cross-module reactions use **integration events through the outbox**. Handlers must be idempotent.

**Code**
- Minimal APIs with `MapGroup`. Give every endpoint `.WithName(...)`, `.WithTags(...)`, authorisation policy, and typed results (`Results<..>`).
- **No MediatR, AutoMapper or other commercial or reflection-heavy libraries.** Endpoints call handlers directly. Map by hand or with Mapperly.
- Expected business failures return `Result<T>`. Exceptions are for bugs.
- Inject `TimeProvider`. Never call `DateTime.Now` or `DateTime.UtcNow` in domain or handlers.
- Ids: `Guid.CreateVersion7()`. Money: `Money` value object (amount plus ISO 4217 currency) stored as `numeric(19,4)`. Never `float` or `double` for money. Never assume 2 decimals: KWD, OMR and BHD use 3.
- Use `CancellationToken` on every async method that does I/O.
- Reads: `AsNoTracking()` and `Select` projections. Lists use cursor pagination.
- Every tenant table has `organization_id`, an EF named query filter, and a PostgreSQL RLS policy.
- Posted financial records are immutable. Correct them with a reversing entry.
- The CPM scheduling engine and EVM calculator are **pure functions**. No I/O inside them.

**Never**
- Edit an existing migration after it was merged. Add a new one.
- Log tokens, passwords, personal data or full request bodies.
- Put secrets in the repository.

## 7. Frontend rules (Next.js)

- Pages and layouts are **Server Components** by default. Add `"use client"` only when needed (state, effects, browser APIs, event handlers).
- `params`, `searchParams`, `cookies()`, `headers()` are async in Next.js 16. Always `await` them.
- The auth gate file is `proxy.ts` (not `middleware.ts`).
- The browser must never hold the API token. Server code reads it from HttpOnly cookies. Client code calls `/api/proxy/*`.
- Server-only modules start with `import "server-only"`.
- API types come from `src/lib/api/schema.d.ts` (generated). Never hand-write API types or edit that file.
- Put business code in `src/features/<feature>/`. Other code imports a feature only through its `index.ts`. `src/app` contains routing and composition only.
- Forms: React Hook Form + Zod. Server state in interactive screens: TanStack Query with keys that include the project id. URL state (filters, tabs, "as of" date): `nuqs`.
- Format money with `formatMoney` and dates with `formatDate` from `src/lib/format`. Never inline `toLocaleString` for money and never hard-code a currency symbol.
- Every data view must implement **loading, empty, error and populated** states.
- Use shadcn/ui components and Tailwind theme tokens. No hard-coded hex colours in components. Support light and dark themes.
- Use `pnpm`. Do not add `any` without a comment explaining why. No `console.log` in committed code.
- Do not use `next lint` (removed). Use `pnpm lint`.
- Accessibility: labels on inputs, visible focus, keyboard use in grids, colour never the only signal.

### 7.1 Frontend-first mock mode (until the .NET backend exists)

- **Mock data location:** All static/seeded mock fixtures live in `frontend/src/mocks/` (covering GCC and India sample projects, schedules, costs, procurement, progress, AI drafts, and admin data).
- **`DataSource` switch:** All feature data access goes through the `DataSource` interface in `frontend/src/lib/api/data-source.ts`, controlled by `NEXT_PUBLIC_DATA_MODE=mock|api` (default `mock`). Never bypass `DataSource` by importing `src/mocks/` directly inside feature components.
- **`contracts.ts` is temporary:** `frontend/src/lib/api/contracts.ts` (and any client CPM mock in `frontend/src/features/scheduling/lib/cpm-mock.ts`) is **temporary until the .NET OpenAPI client is generated** via `pnpm api:generate` (`src/lib/api/schema.d.ts`). Once the backend exists, remove `contracts.ts` and `cpm-mock.ts` and switch to `schema.d.ts` + server-computed schedules.

## 7A. Regional rules (GCC and India)

- **No hard-coded country assumptions** in modules or components: currency, VAT or GST rate, weekend days, holidays, time zone, language, text direction, units of text such as "RA Bill" or "IPC".
- Use `ICountryPack`, `ITaxPolicy`, `ICurrencyCatalog`, `IHolidayProvider` from `DK.BuildMind.Regional`. Tax rates and holidays are **effective-dated data** in the `regional` schema, not constants.
- Every posting stores transaction amount, currency, exchange rate and base amount. Reports use the project's reporting currency.
- All date arithmetic goes through `WorkCalendar` (weekend pattern, holidays, tentative Islamic holidays, Ramadan and summer capacity factors).
- UI: use **logical CSS properties** (`ms-`, `me-`, `ps-`, `pe-`, `start`, `end`), set `dir` from the locale, wrap mixed-direction values in `<bdi>`. Every visible string goes through `next-intl` with `en` and `ar` entries, and labels that differ by market come from the terminology layer.
- Master data (cost-code templates, trades, units) is bilingual (`name_en`, `name_ar`).
- Region-pinned hosting: never add code that reads or writes another region's database or storage.
- Do not state tax rates, e-invoicing dates or legal requirements as facts in code comments or UI text. Reference the regional document and the data table.
- When adding a feature that touches money or dates, add tests for at least: a 2-decimal currency, a 3-decimal currency (KWD, OMR or BHD), a Friday–Saturday weekend and a Saturday–Sunday weekend.

## 8. Playbooks

### 8.1 Add a backend feature (slice)
1. Pick the module and area. Create `Features/<Area>/<UseCase>/<UseCase>.cs`.
2. Add `Request`, `Response`, `Validator`, `Map(...)`, and `Handle(...)`.
3. Register the endpoint in the module's `MapEndpoints`.
4. If the domain needs a new rule, add it to `Domain/` with a unit test first.
5. If the schema changes, add a migration and an RLS policy for any new tenant table.
6. Add an integration test (success, validation failure, other-tenant access denied).
7. Run `dotnet test`. If the API contract changed, tell the developer to run `pnpm api:generate`, or run it yourself and commit the result.

### 8.2 Add a frontend feature or screen
1. Create or extend `src/features/<feature>/` (components, hooks, api, schemas).
2. Export only what other code needs from `index.ts`.
3. Add the route in `src/app/(app)/...` as a thin Server Component that composes the feature.
4. Fetch initial data on the server with the server client. Pass it to a client component if the screen is interactive.
5. Build loading, empty and error states. Test keyboard use.
6. Add a Vitest test for logic and a Playwright test for any new user journey.
7. Run `pnpm lint && pnpm typecheck && pnpm test`.

### 8.3 Add a new module
Ask first. A new module needs an ADR. Then: create `<Module>` and `<Module>.Contracts` projects, `<Module>Module : IModule`, `<Module>DbContext` with its own schema, register it in `ModuleRegistry`, add architecture tests, and add a feature folder in the frontend.

### 8.4 Change the schedule or cost calculation
These are the core of the product. Add or update unit tests **first** (all four dependency types, lags, calendars and holidays, constraints, cycles, EVM formulas). Keep the functions pure. Never duplicate the logic in the frontend.

## 9. Architecture decision records

Create `Documents/adr/NNNN-short-title.md` for any decision that is hard to reverse (new module, new dependency of significance, data model strategy, auth change).

```markdown
# NNNN. Title
Date: YYYY-MM-DD
Status: Proposed | Accepted | Superseded by NNNN

## Context
What problem or constraint led to this decision?

## Decision
What did we decide, in one or two sentences?

## Consequences
What becomes easier? What becomes harder? What must we watch?

## Alternatives considered
Short list with the reason each was rejected.
```

## 10. Git and pull requests

- Branch names: `feat/<module>-<short>`, `fix/<module>-<short>`, `chore/<short>`.
- Conventional commits: `feat(scheduling): add SS and FF dependency types`.
- Small, focused changes. One concern per pull request. Include tests and any migration in the same PR.
- PR description: what changed, why, how it was tested, screenshots for UI changes.
- Do not force-push shared branches. Do not rewrite merged history.

## 11. Boundaries

**Always**
- Make the smallest change that solves the task. Match surrounding style.
- Run relevant build, lint and tests before reporting done, and report the real output.
- State assumptions in one or two lines when the task is ambiguous, then proceed.
- Prefer existing helpers and components over new ones.

**Ask first**
- Adding a dependency (backend or frontend), especially anything with a commercial licence
- Adding or removing a module, or changing a module's public Contracts
- Changing authentication, authorisation, tenancy, or RLS behaviour
- Changing database schema in a way that drops or rewrites data
- Changing CI/CD, Docker or deployment files
- Touching more than about 15 files in one change

**Never**
- Commit secrets, tokens, `.env` files, real customer data, or production connection strings
- Disable tests, lint rules, analyzers or RLS to make something pass
- Edit generated files (`schema.d.ts`) or merged migrations by hand
- Call AI providers directly from the frontend, or let AI output write to live data without user approval
- Bypass the Contracts boundary between modules
- Add features that were not requested

## 12. Working style for agents

1. **Plan first** for any change that spans several files: list the files you will touch and the order, then execute.
2. **Work in vertical slices.** Finish one slice (database, API, UI, tests) before starting the next.
3. **Verify, do not assume.** Run the code. If you cannot run something, say so.
4. **Be honest about gaps.** If a test fails or something is unfinished, report it plainly with the exact error.
5. **Explain briefly.** Summarise what changed and why in a few lines. List follow-up work separately.

## 13. Definition of done

- [ ] Builds and passes the relevant tests, lint, type checks and architecture tests
- [ ] Tenant isolation preserved (filter, RLS policy, and a cross-tenant test where data is added)
- [ ] Contracts and OpenAPI updated and the frontend client regenerated if the API changed
- [ ] Loading, empty and error states exist for new UI
- [ ] No hard-coded currency, tax rate, weekend, holiday, language or text-direction assumptions. RTL (Arabic) checked for new UI.
- [ ] No secrets, no stray debug output, no unrelated edits
- [ ] Docs or ADR updated if structure or a decision changed
