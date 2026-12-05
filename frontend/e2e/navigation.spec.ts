import { expect, test } from "@playwright/test";
import { ROUTES } from "./routes";

test.describe("every screen of the design has a page", () => {
  for (const route of ROUTES) {
    test(`${route.frame} loads at ${route.path}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const response = await page.goto(route.path);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(route.heading);
      expect(errors).toEqual([]);
    });

    test(`${route.frame} never scrolls sideways`, async ({ page }) => {
      await page.goto(route.path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test("the landing page leads into the teacher demo", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Try the demo exam" }).click();
  await expect(page).toHaveURL(/\/teacher\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Shirin");
});

test("the dashboard opens the next script to review", async ({ page }) => {
  await page.goto("/teacher/");
  await page.getByRole("link", { name: "Continue reviewing" }).click();
  await expect(page).toHaveURL(/\/teacher\/review\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nusrat Jahan");
});

test("the teacher can move between workspace sections", async ({ page, isMobile }) => {
  test.skip(isMobile, "the sidebar folds into a menu on phones; covered by the desktop run");
  await page.goto("/teacher/");
  const nav = page.getByRole("navigation", { name: "Teacher workspace" });
  await nav.getByRole("link", { name: "Analytics" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Physics, Class 9 Section B");
  await nav.getByRole("link", { name: "Upload scripts" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Upload answer scripts");
});
