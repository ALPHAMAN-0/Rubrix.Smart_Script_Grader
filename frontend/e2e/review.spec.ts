import { expect, test } from "@playwright/test";

test.describe("script review", () => {
  test("changing a rubric mark updates the question, the script total and the accept button", async ({ page }) => {
    await page.goto("/teacher/review/");
    await expect(page.getByRole("button", { name: "Accept 3.5 marks" })).toBeVisible();
    await expect(page.getByLabel("Script total")).toContainText("22");

    await page.getByRole("button", { name: "Add half a mark to Writes F = ma and the unit of force" }).click();

    await expect(page.getByLabel("Question total")).toContainText("4");
    await expect(page.getByLabel("Script total")).toContainText("22.5");
    await expect(page.getByRole("button", { name: "Accept 4 marks" })).toBeVisible();
  });

  test("the red-pen marks can be switched off to read the bare handwriting", async ({ page }) => {
    await page.goto("/teacher/review/");
    const sheet = page.getByRole("figure", { name: /Nusrat Jahan's answer to question 3/ });
    await expect(sheet.getByText("unit?")).toBeVisible();
    await page.getByRole("switch", { name: "Rubrix marks" }).click();
    await expect(sheet.getByText("unit?")).toHaveCount(0);
  });
});
