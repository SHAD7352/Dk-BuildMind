# Connecting the .NET 10 Backend

This guide documents how to transition DK BuildMind from `NEXT_PUBLIC_DATA_MODE=mock` to the live ASP.NET Core 10 Modular Monolith (`backend/src/Host/DK.BuildMind.Api`).

---

## 1. Export & Generate the TypeScript OpenAPI Schema

1. Start the backend API locally (or point `OPENAPI_URL` at staging):
   ```bash
   cd backend
   dotnet run --project src/Host/DK.BuildMind.Api
   ```
2. Export the live OpenAPI JSON and regenerate strict TypeScript types into `src/lib/api/schema.d.ts` (never edit `schema.d.ts` by hand):
   ```bash
   cd frontend
   pnpm api:export
   pnpm api:generate
   ```

---

## 2. Remove Frontend-First Temporary Mocks

Once `src/lib/api/schema.d.ts` contains the full .NET contracts:

1. Delete temporary DTO stubs in [`src/lib/api/contracts.ts`](../src/lib/api/contracts.ts) and replace imports with `paths` / `components["schemas"]` from [`src/lib/api/schema.d.ts`](../src/lib/api/schema.d.ts).
2. Remove the temporary client-side CPM calculator in [`src/features/scheduling/lib/cpm-mock.ts`](../src/features/scheduling/lib/cpm-mock.ts) and route schedule calculation requests to `POST /api/proxy/projects/{projectId}/schedule/recalculate`.

---

## 3. Implement `ApiDataSource` & Enable `NEXT_PUBLIC_DATA_MODE=api`

1. Create `src/lib/api/api-data-source.ts` implementing the [`DataSource`](../src/lib/api/data-source.ts) interface:
   - Use `serverClient` (Server Components / RSC fetches attaching HttpOnly cookies and `Authorization: Bearer ...` on the Next.js server).
   - Use `browserClient` (client mutations and TanStack Query hooks calling `/api/proxy/*`, keeping JWT tokens out of browser JavaScript).
2. Flip [`src/lib/api/index.ts`](../src/lib/api/index.ts) to return `apiDataSource` when `env.NEXT_PUBLIC_DATA_MODE === "api"`.
3. Set `.env.local`:
   ```env
   NEXT_PUBLIC_DATA_MODE=api
   API_BASE_URL=https://localhost:5001
   ```

---

## 4. Wire Production Authentication & Proxy Routes

Replace the mock login cookie generator with pass-through calls to ASP.NET Core Identity / JWT endpoints:

- **`POST /api/auth/login`:** Forward credentials to `${API_BASE_URL}/api/v1/auth/login`, store access + refresh tokens in **HttpOnly, Secure, SameSite=Lax** cookies, and return sanitized user claims + organization context.
- **`POST /api/auth/refresh`:** Rotate expired access tokens seamlessly from the server using the HttpOnly refresh cookie.
- **`POST /api/auth/logout`:** Revoke refresh token on `.NET` and clear cookies.
- **`/api/proxy/[...path]`:** Attach the server cookie access token on every upstream request, validate CSRF/origin headers, and stream JSON/file responses safely.

---

## 5. Real-Time Collaboration via SignalR (`/hubs/project`)

Connect the real-time project event bus in a client provider once `@microsoft/signalr` is approved for installation:

- **Hub URL:** `/api/proxy/hubs/project?projectId={projectId}` (or negotiated WebSocket endpoint).
- **Subscribed Events & TanStack Query Invalidations:**
  - `ScheduleRecalculated` → invalidate `["scheduling", projectId]`
  - `TaskUpdated` → update/invalidate `["scheduling", "tasks", projectId]`
  - `CostPosted` → invalidate `["costing", projectId]`
  - `AiJobProgress` → stream wizard synthesis progress percentages to `PlanGeneratorWizard`
  - `AlertRaised` → trigger toast + refresh portfolio "Needs Attention" queue

---

## 6. Regional & Compliance Verification Before Release

Run the full check suite after wiring the backend:

```bash
cd frontend
pnpm lint
pnpm typecheck
pnpm test
node scripts/check-hardcodes.mjs
pnpm e2e
pnpm build
```
