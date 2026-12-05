import { expect, test } from "@playwright/test";

test.describe("student results", () => {
  test("a student opens question 3 to see where marks were lost", async ({ page }) => {
    await page.goto("/student/");
    await expect(page.getByText("২২")).toBeVisible();
    await page.getByRole("link", { name: /নিউটনের গতির দ্বিতীয় সূত্র/ }).click();
    await expect(page).toHaveURL(/\/student\/questions\/3\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("প্রশ্ন ৩");
    await expect(page.getByText("কোথায় নম্বর পেয়েছ, কোথায় কাটা গেছে")).toBeVisible();
  });

  test("the back button returns to the result", async ({ page }) => {
    await page.goto("/student/questions/3/");
    await page.getByRole("link", { name: "ফলাফলে ফিরে যাও" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("বার্ষিক পরীক্ষার ফল");
  });
});
