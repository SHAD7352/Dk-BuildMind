import { expect, test } from "@playwright/test";

test.describe("Authentication flow", () => {
  test("redirects unauthenticated dashboard visit to login, rejects bad password, signs in admin, and signs out", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);

    await page.getByLabel("Work email").fill("admin@gmail.com");
    await page.getByLabel("Password", { exact: true }).fill("wrongpass");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page.getByRole("alert")).toContainText("Invalid email or password.");

    await page.getByLabel("Password", { exact: true }).fill("admin123");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole("button", { name: "admin@gmail.com" })).toBeVisible();

    await page.getByRole("button", { name: "admin@gmail.com" }).click();
    await page.getByRole("menuitem", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("supports Arabic RTL and dark mode on login and forgot password pages", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: "عربي" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");

    await page.getByRole("button", { name: /الوضع الداكن|Dark/i }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.getByRole("link", { name: "نسيت كلمة المرور؟" }).click();
    await expect(page).toHaveURL(/\/forgot-password$/);
  });
});
