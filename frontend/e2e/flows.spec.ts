import { expect, test } from "@playwright/test";

// Round 2: every control leads somewhere real. State stays in the browser.

test("a visitor switches the landing page to Bangla and back", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: /menu/i }).click();
  await page.getByRole("link", { name: "বাংলা" }).first().click();
  await expect(page).toHaveURL(/\/bn\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("হাতে লেখা খাতা, নম্বর কারণসহ।");
  if (isMobile) await page.getByRole("button", { name: /মেনু|menu/i }).click();
  await page.getByRole("link", { name: "English" }).first().click();
  await expect(page).toHaveURL(/\/$/);
});

test("sign in offers the two demo roles and leads into each", async ({ page }) => {
  await page.goto("/signin/");
  await expect(page.locator("form, input[type=password]")).toHaveCount(0);
  await page.getByRole("link", { name: /Continue as teacher/ }).click();
  await expect(page).toHaveURL(/\/teacher\/$/);
  await page.goto("/signin/");
  await page.getByRole("link", { name: /Continue as student/ }).click();
  await expect(page).toHaveURL(/\/student\/$/);
});

test("the Students page opens a student's panel from the URL", async ({ page }) => {
  await page.goto("/teacher/students/?roll=17");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Students");
  await expect(page.getByRole("dialog")).toContainText("Nusrat Jahan");
});

test("the palette picked in Settings applies to every screen and survives a reload", async ({ page, isMobile }) => {
  test.skip(isMobile, "the sidebar folds into a menu on phones; covered by the desktop run");
  await page.goto("/teacher/");
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("dialog").getByRole("button", { name: /Classic/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-palette", "classic");
  await page.goto("/teacher/analytics/");
  await expect(page.locator("html")).toHaveAttribute("data-palette", "classic");
});

test("matching the unmatched script updates the batch counts", async ({ page }) => {
  await page.goto("/teacher/upload/?unmatched=1");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("radio").first().check();
  await dialog.getByRole("button", { name: /^Match to / }).click();
  await expect(page.getByText("19 of 40 students uploaded")).toBeVisible();
});

test("the dashboard sends the teacher to the exact question to check", async ({ page }) => {
  await page.goto("/teacher/");
  await page.getByRole("link", { name: "Check Q5" }).click();
  await expect(page).toHaveURL(/\/teacher\/review\/\?q=5$/);
});

test("every question on the result screen opens its own feedback", async ({ page }) => {
  await page.goto("/student/");
  await page.getByRole("link", { name: /ঘর্ষণ ও এর প্রকারভেদ/ }).click();
  await expect(page).toHaveURL(/\/student\/questions\/5\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("প্রশ্ন ৫");
});

test("the student's tab bar reaches practice and the profile", async ({ page }) => {
  await page.goto("/student/");
  await page.getByRole("link", { name: "অনুশীলন" }).last().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("অনুশীলন");
  await page.getByRole("link", { name: "আমি" }).last().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("আমি");
});

test("accepting a question in review opens the next one and is remembered", async ({ page }) => {
  await page.goto("/teacher/review/");
  await page.getByRole("button", { name: "Accept 3.5 marks" }).click();
  await expect(page.getByRole("button", { name: /^Accept .* marks$/ })).not.toHaveText("Accept 3.5 marks");
  await page.reload();
  await expect(page.getByText("3 of 6 answers approved")).toBeVisible();
});

test("the teacher releases results and can undo it", async ({ page }) => {
  await page.goto("/teacher/exams/release/");
  await page.getByRole("button", { name: /^Release results to \d+ students$/ }).click();
  await expect(page.getByRole("button", { name: "Undo release" })).toBeVisible();
  await page.getByRole("button", { name: "Undo release" }).click();
  await expect(page.getByRole("button", { name: /^Release results to/ })).toBeVisible();
});
