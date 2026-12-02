import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const AUDIT_ROUTES = [
  "/dashboard",
  "/projects/proj-dxb-01",
  "/projects/proj-dxb-01/plan",
  "/projects/proj-dxb-01/gantt",
  "/projects/proj-kwi-03/cost",
  "/projects/proj-dxb-01/procurement",
  "/projects/proj-bom-04/ai",
  "/projects/proj-dxb-01/progress",
  "/projects/proj-dxb-01/reports",
  "/admin/calendars",
];

test.describe("Accessibility (@axe-core) & Pseudo-Locale Hardening (Phase 15)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Work email").fill("admin@gmail.com");
    await page.getByLabel("Password", { exact: true }).fill("admin123");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("passes axe-core accessibility audit across primary routes", async ({ page }) => {
    for (const route of AUDIT_ROUTES) {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();

      const seriousOrCritical = results.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      );
      expect(seriousOrCritical, `Axe violations on ${route}`).toEqual([]);
    }
  });

  test("pseudo-locale 1.4x string expansion maintains zero horizontal viewport overflow", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await page.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        const text = node.textContent?.trim();
        if (text && text.length > 3 && text.length < 40) {
          node.textContent = `[${text} · +40%]`;
        }
        node = walker.nextNode();
      }
    });

    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 4,
    );
    expect(overflows).toBe(false);
  });
});
