import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  headless: true,
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
const marker = Date.now().toString();
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
await page.goto("http://127.0.0.1:3000");
await page
  .getByRole("heading", { name: "A little help. A whole new life." })
  .waitFor();
await page.screenshot({ path: "/tmp/pawfund-desktop.png", fullPage: true });
await page.goto("http://127.0.0.1:3000/#/campaigns");
await page.getByRole("button", { name: "Medical care", exact: true }).click();
assert.equal(await page.locator(".campaign-card").count(), 1);
await page.goto("http://127.0.0.1:3000/#/campaign/lunas-next-step");
await page.getByText("Demo only: no money is collected.").waitFor();
await page.goto("http://127.0.0.1:3000/#/apply/biscuit");
await page.getByLabel("Your name").fill("Browser test applicant " + marker);
await page.getByLabel("Email or phone number").fill("fictional@example.org");
await page.getByLabel("City / municipality").fill("Pasig");
await page
  .getByLabel("Your home, existing pets")
  .fill("A fictional home for browser testing.");
await page.getByLabel("Everyone in my household").check();
await page.getByLabel("I agree that the shelter").check();
await page.getByRole("button", { name: "Send application" }).click();
await page
  .getByRole("heading", { name: "A new chapter starts here." })
  .waitFor();
await page.goto("http://127.0.0.1:3000/#/login");
await page.getByRole("button", { name: "Explore the shelter demo" }).click();
await page.getByRole("button", { name: "Applications", exact: true }).waitFor();
await page.getByRole("button", { name: "Applications", exact: true }).click();
await page
  .getByRole("heading", {
    name: "Browser test applicant " + marker + " → Biscuit",
  })
  .waitFor();
const review = page
  .locator("article.application")
  .filter({ hasText: "Browser test applicant " + marker });
await review.getByLabel("Review status").selectOption("Reviewing");
await review.getByRole("button", { name: "Save review status" }).click();
await page.getByText("Review status saved.", { exact: true }).waitFor();
await page.getByRole("button", { name: "Animals", exact: true }).click();
const form = page.locator("form.editor").first();
await form.getByLabel("Name", { exact: true }).fill("Browser pup " + marker);
await form.getByLabel("Approximate age").fill("1 year");
await form.getByLabel("Personality").fill("Friendly");
await form.getByLabel("Their story").fill("Fictional browser test animal.");
await form.getByLabel("Care needs").fill("A caring home.");
await form.getByRole("button", { name: "Add animal", exact: true }).click();
await page
  .locator("summary")
  .filter({ hasText: "Browser pup " + marker })
  .waitFor();
await page.setViewportSize({ width: 390, height: 844 });
await page.goto("http://127.0.0.1:3000/#/");
await page
  .getByRole("heading", { name: "A little help. A whole new life." })
  .waitFor();
await page.screenshot({ path: "/tmp/pawfund-mobile.png", fullPage: true });
assert.ok(
  await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  ),
  "Mobile page overflows",
);
await page.getByRole("button", { name: "Toggle navigation" }).click();
await page.locator("nav").getByRole("link", { name: "Find a friend" }).click();
await page
  .getByRole("heading", { name: "Find your kind of friend." })
  .waitFor();
assert.ok(
  await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  ),
  "Mobile listing overflows",
);
assert.deepEqual(errors, []);
console.log(
  "Browser checks passed: desktop/mobile layout, filters, campaign, adoption submission, private review, and animal creation. No browser errors.",
);
await browser.close();
