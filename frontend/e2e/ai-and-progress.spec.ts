import { expect, test } from "@playwright/test";

test.describe("AI Experience & Mobile Site Progress / Reports (Phases 13-14)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Work email").fill("admin@gmail.com");
    await page.getByLabel("Password", { exact: true }).fill("admin123");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("Phase 13 AI Plan Generator Wizard steps 1->2->3 keep reconciliation actions visible and open Copilot drawer", async ({
    page,
  }) => {
    await page.goto("/projects/proj-bom-04/ai");
    await expect(page.getByText("AI Suggestion · Requires Human Approval")).toBeVisible();

    await page.getByRole("button", { name: /Synthesize Schedule/i }).click();
    await expect(page.getByRole("button", { name: "Apply Accepted Changes" })).toBeVisible({
      timeout: 5000,
    });

    const acceptBtn = page.getByRole("button", { name: "Accept 2.3.04" });
    await expect(acceptBtn).toBeVisible();
    await acceptBtn.click();
    await page.getByRole("button", { name: "Apply Accepted Changes" }).click();
    await expect(page.getByText("Human Approval Recorded")).toBeVisible();

    await page.getByRole("button", { name: "Open AI Copilot Drawer" }).click();
    await expect(page.getByText("BuildMind Copilots")).toBeVisible();
  });

  test("Phase 14 Mobile DPR offline queue survives reload and syncs cleanly + Look-Ahead & Reports", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/projects/proj-dxb-01/progress");

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2,
    );
    expect(hasHorizontalOverflow).toBe(false);

    await page.getByRole("button", { name: "Simulate Offline" }).click();
    await page.getByLabel(/Work Accomplished Summary/i).fill("Completed Level 33 core rebar cage offline");
    await page.getByRole("button", { name: /Queue DPR Locally/i }).click();

    await page.reload();
    await expect(page.getByText("Pending Offline Sync")).toBeVisible();
    await page.getByRole("button", { name: /Sync Now/i }).click();
    await expect(page.getByText("Completed Level 33 core rebar cage offline")).toBeVisible();

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/projects/proj-dxb-01/look-ahead");
    await expect(page.getByText(/Rolling Look-Ahead/i)).toBeVisible();

    await page.goto("/projects/proj-dxb-01/reports");
    await page.getByRole("button", { name: "Preview HTML" }).first().click();
    await expect(page.getByRole("button", { name: "Print" })).toBeVisible();
  });
});
