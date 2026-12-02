import { expect, test } from "@playwright/test";

test.describe("Gantt, Cost EVM, Procurement & Documents (Phases 10-12)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Work email").fill("admin@gmail.com");
    await page.getByLabel("Password", { exact: true }).fill("admin123");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("Phase 10 Gantt loads dynamically with single toolbar, URL zoom, and Inspector", async ({
    page,
  }) => {
    await page.goto("/projects/proj-dxb-01/gantt");
    await expect(page.getByRole("toolbar", { name: "Gantt schedule controls" })).toHaveCount(1);
    await page.getByRole("button", { name: "MONTH" }).click();
    await expect(page).toHaveURL(/zoom=month/);

    await page.getByRole("button", { name: "Inspect" }).click();
    await expect(page.getByText("AI CPM Optimization")).toBeVisible();
  });

  test("Phase 11 Cost EVM formats KWD to 3 decimals, persists asOf in URL, and opens FX drawer", async ({
    page,
  }) => {
    await page.goto("/projects/proj-kwi-03/cost");
    await expect(page.getByText(/KWD\s?18,450,000\.000/)).toBeVisible();

    await page.getByRole("button", { name: /31 Oct 2026/i }).click();
    await expect(page).toHaveURL(/asOf=2026-10-31/);

    await page.getByRole("button", { name: "Inspect cost transactions" }).first().click();
    await expect(page.getByText("Posted Ledger Entries & FX")).toBeVisible();
  });

  test("Phase 12 Procurement enforces budget override and adapts Gulf vs India terminology + Documents upload", async ({
    page,
  }) => {
    await page.goto("/projects/proj-bom-04/procurement");
    await expect(page.getByRole("tab", { name: /RA Bill/i })).toBeVisible();

    await page.getByRole("button", { name: "New Purchase Order" }).click();
    await page.getByLabel("Scope Description").fill("Tower C High-Capacity Rebar Surge");
    await page.getByLabel(/Amount/i).fill("900000000");
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page.getByRole("button", { name: "Create & Approve PO" })).toBeDisabled();

    await page.getByLabel(/Mandatory Override Reason/i).fill("Client approved structural surge CO-003");
    await expect(page.getByRole("button", { name: "Create & Approve PO" })).toBeEnabled();
    await page.getByRole("button", { name: "Create & Approve PO" }).click();

    await page.goto("/projects/proj-dxb-01/procurement");
    await expect(page.getByRole("tab", { name: /IPC/i })).toBeVisible();

    await page.goto("/projects/proj-dxb-01/documents");
    await expect(page.getByText("DWG-STR-L32-R04")).toBeVisible();
  });
});
