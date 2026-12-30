// Uses the app in a phone-sized browser.
import { expect, test } from "@playwright/test";

const KEY = "agoran-exam-v1";
const progress = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);

test("every tab opens without errors", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto("/");
  for (const tab of ["marathon", "traps", "sim", "ref", "plan"]) {
    await page.locator(`[data-tab=${tab}]`).click();
    await expect(page.locator("#app h1").first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("an answer is saved and survives a reload", async ({ page }) => {
  await page.goto("/");
  await page.locator("[data-tab=marathon]").click();
  await page.locator("[data-act=start]").click();
  await page.locator("[data-act=pick]").first().click();
  await expect(page.locator("#fb")).toBeVisible();
  expect(Object.keys((await progress(page)).seen)).toHaveLength(1);
  await page.reload();
  expect(Object.keys((await progress(page)).seen)).toHaveLength(1);
});

test("works offline after the first visit", async ({ page, context }) => {
  await page.goto("/");
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await page.locator("[data-tab=marathon]").click();
  await page.locator("[data-act=start]").click();
  await expect(page.locator("[data-act=pick]").first()).toBeVisible();
  expect(await page.evaluate(() => document.fonts.load("16px 'Rubik Variable'").then(f => f.length))).toBeGreaterThan(0);
});

test("a failed file shows a retry message", async ({ page }) => {
  await page.route("**/src/features/quiz.js", r => r.abort());
  await page.goto("/");
  await expect(page.getByRole("button", { name: "أعد المحاولة" })).toBeVisible();
});
