import { expect, test } from "@playwright/test";

test.describe("Portfolio Dashboard & Project Overview", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Work email").fill("admin@gmail.com");
    await page.getByLabel("Password", { exact: true }).fill("admin123");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("renders dense portfolio matrix, Needs Attention queue, and navigates to KWD project", async ({
    page,
  }) => {
    await expect(page.getByText("Needs Attention")).toBeVisible();
    await expect(page.getByRole("link", { name: "Burj Crown Residences" })).toBeVisible();
    await expect(page.getByText("KWD\u00a018,450,000.000")).toBeVisible();

    await page.getByRole("link", { name: "Kuwait Medical Research Wing" }).click();
    await expect(page).toHaveURL(/\/projects\/proj-kwi-03$/);
    await expect(page.getByText("Tentative Eid Holiday")).toBeVisible();
  });

  test("navigates to WBS Plan and Resource Histogram", async ({ page }) => {
    await page.goto("/projects/proj-dxb-01/plan");
    await expect(page.getByRole("grid")).toBeVisible();
    await page.getByRole("button", { name: "Add Task" }).click();
    await expect(page.getByText("New Work Package")).toBeVisible();

    await page.goto("/projects/proj-dxb-01/resources");
    await expect(page.getByText("Weekly Crew Demand vs Calendar Capacity")).toBeVisible();
  });
});
