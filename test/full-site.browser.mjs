// Optional browser acceptance test. Run against a disposable DEMO_MODE=true server.
import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = process.env.APP_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  headless: true,
  args: ["--no-sandbox"],
});
const marker = Date.now().toString();
const context = await browser.newContext({
  viewport: { width: 1440, height: 1040 },
});
const p = await context.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const route = async (path) => {
  await p.goto(base + "/#" + path);
  await p.locator("main h1").waitFor();
  await p.evaluate(
    () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );
};
const data = async () =>
  await (await p.request.get(base + "/api/public")).json();
const shot = async (name) => {
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "/tmp/pawfund-preview-" + name + ".png" });
};
try {
  await route("/");
  await shot("home");
  assert.ok(await p.evaluate(() => document.fonts.check("500 32px Fredoka")));
  await route("/adopt");
  await shot("adoptions");
  await p.getByLabel("City", { exact: true }).selectOption("Antipolo");
  assert.equal(await p.locator(".animal-card").count(), 1);
  await p.getByRole("button", { name: "Dogs", exact: true }).click();
  await p.getByRole("heading", { name: "No little matches yet." }).waitFor();
  await p.getByRole("button", { name: "Clear filters", exact: true }).click();
  assert.equal(
    await p.locator(".animal-card").count(),
    (await data()).animals.length,
  );
  await route("/campaigns");
  await p.getByRole("button", { name: "Medical care", exact: true }).click();
  assert.equal(await p.locator(".campaign-card").count(), 1);
  await route("/campaign/lunas-next-step");
  // Choose-what-to-fund: pick an item, enforce the minimum, get a reference; the demo sends no money.
  await p.locator(".gift-option", { hasText: "Treatment" }).click();
  await p.locator("#gift-amount").fill("20");
  await p.getByRole("button", { name: /Get my gift reference/ }).click();
  await p.getByText("The smallest gift is ₱50.").waitFor();
  await p.locator("#gift-amount").fill("100");
  await p.getByRole("button", { name: /Get my gift reference/ }).click();
  assert.match(await p.locator(".gift-ref").innerText(), /^PF-[A-Z2-9]{6}$/);
  await p.getByText("Demo only: no money is sent.", { exact: false }).waitFor();
  await p.getByRole("button", { name: "Choose something else" }).click();
  await shot("care");
  await route("/shelter/little-paws");
  await shot("shelter");
  for (const width of [1440, 900, 768, 390, 360]) {
    await p.setViewportSize({ width, height: 1000 });
    for (const path of [
      "/",
      "/campaigns",
      "/adopt",
      "/shelters",
      "/shelter/little-paws",
      "/campaign/lunas-next-step",
      "/animal/biscuit",
      "/apply/biscuit",
      "/login",
      "/register",
      "/how-it-works",
      "/transparency",
      "/adoption-guide",
      "/about",
      "/faq",
      "/privacy",
      "/report",
      "/application",
    ]) {
      await route(path);
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `Overflow at ${width} ${path}`,
      );
    }
  }
  console.log("Public page checks passed at five widths.");
  await p.setViewportSize({ width: 390, height: 1100 });
  await route("/");
  await shot("mobile");
  await p.getByRole("button", { name: "Toggle navigation" }).click();
  await p
    .locator('nav[aria-label="Main navigation"]')
    .getByRole("link", { name: "Find a friend" })
    .click();
  await p.getByRole("heading", { name: "Find your kind of friend." }).waitFor();
  await p.setViewportSize({ width: 1440, height: 1040 });
  await route("/login");
  await p.getByRole("button", { name: "Explore the shelter demo" }).click();
  await p.getByRole("heading", { name: "Good things happen here." }).waitFor();
  await shot("dashboard");
  const workspace = p.getByRole("navigation", { name: "Shelter workspace" });
  await workspace.getByRole("button", { name: "Animals", exact: true }).click();
  const animalForm = p.locator("form.editor").first();
  await animalForm
    .getByLabel("Name", { exact: true })
    .fill("Preview pup " + marker);
  await animalForm.getByLabel("Approximate age").fill("1 year");
  await animalForm
    .getByLabel("Status", { exact: true })
    .selectOption("Open for adoption");
  await animalForm.getByLabel("Personality").fill("Gentle and playful");
  await animalForm
    .getByLabel("Their story")
    .fill("A fictional browser test animal.");
  await animalForm
    .getByLabel("Care needs")
    .fill("A patient home with time for daily walks.");
  await animalForm.getByLabel("Publish this profile").uncheck();
  await animalForm
    .getByRole("button", { name: "Add animal", exact: true })
    .click();
  const details = p.locator("details").filter({
    has: p.locator("summary").filter({ hasText: "Preview pup " + marker }),
  });
  await details.locator("summary").waitFor();
  assert.ok(
    !(await data()).animals.some((a) => a.name === "Preview pup " + marker),
  );
  await details.locator("summary").click();
  await details.getByLabel("Publish this profile").check();
  await details.getByRole("button", { name: "Save changes" }).click();
  await p
    .getByText("Saved. Thank you for showing up.", { exact: true })
    .waitFor();
  const animal = (await data()).animals.find(
    (a) => a.name === "Preview pup " + marker,
  );
  assert.ok(animal);
  await workspace
    .getByRole("button", { name: "Care requests", exact: true })
    .click();
  const campaignForm = p.locator("form.editor").first();
  await campaignForm
    .getByLabel("Title", { exact: true })
    .fill("Preview care " + marker);
  await campaignForm
    .getByLabel("Description", { exact: true })
    .fill("Fictional vet appointment.");
  await campaignForm.getByLabel("Animal (optional)").selectOption(animal.id);
  await campaignForm.getByLabel("Target (PHP)").fill("500");
  await campaignForm.getByLabel("Cost breakdown").fill("Consultation — ₱500");
  await campaignForm
    .getByLabel("What happens to unused funds")
    .fill("Ask the donor before redirecting any unused support.");
  await campaignForm.getByRole("button", { name: "Publish request" }).click();
  await p
    .locator("summary")
    .filter({ hasText: "Preview care " + marker })
    .waitFor();
  const campaign = (await data()).campaigns.find(
    (c) => c.title === "Preview care " + marker,
  );
  assert.ok(campaign);
  await workspace
    .getByRole("button", { name: "Care updates", exact: true })
    .click();
  const updateForm = p.locator("form.editor");
  await updateForm
    .getByLabel("Care request", { exact: true })
    .selectOption(campaign.id);
  await updateForm
    .getByLabel("Update", { exact: true })
    .fill("A fictional care update from the browser test.");
  await updateForm.getByRole("button", { name: "Post dated update" }).click();
  await p
    .getByText("A fictional care update from the browser test.", {
      exact: true,
    })
    .waitFor();
  await p.getByRole("button", { name: "Sign out", exact: true }).click();
  await p.waitForURL(base + "/#/");
  await route("/apply/" + animal.id);
  await p.getByLabel("Your name").fill("Preview applicant " + marker);
  await p.getByLabel("Email or phone").fill("fictional@example.org");
  await p.getByLabel("City / municipality").fill("Pasig");
  await p
    .getByLabel("Your home, existing pets")
    .fill("A fictional home for testing.");
  await p.getByLabel("Everyone in my household").check();
  await p.getByLabel("I agree that the shelter").check();
  await p.getByRole("button", { name: "Send application" }).click();
  await p
    .getByRole("heading", { name: "A new chapter starts here." })
    .waitFor();
  const token = (
    await p.locator(".private-reference code").textContent()
  ).trim();
  assert.match(token, /^[a-f0-9]{64}$/);
  await p.getByRole("link", { name: "View my application" }).click();
  await p
    .getByRole("heading", {
      name: "Your application for Preview pup " + marker + ".",
    })
    .waitFor();
  await p
    .locator(".tracking-card .tag")
    .filter({ hasText: "Submitted" })
    .waitFor();
  await route("/login");
  await p.getByRole("button", { name: "Explore the shelter demo" }).click();
  await p.getByRole("heading", { name: "Good things happen here." }).waitFor();
  await workspace
    // The button gains a count badge ("Applications 1") once an application is waiting.
    .getByRole("button", { name: /^Applications(\s*\d+)?$/ })
    .click();
  const review = p
    .locator("article.application")
    .filter({ hasText: "Preview applicant " + marker });
  await review.getByLabel("Review status").selectOption("Adopted");
  await review.getByRole("button", { name: "Save review status" }).click();
  await review.getByText("Follow up by", { exact: false }).waitFor();
  assert.equal(
    (await data()).animals.find((a) => a.id === animal.id).status,
    "Adopted",
  );
  await review.getByLabel("Follow-up completed").check();
  await review.getByRole("button", { name: "Save review status" }).click();
  await p.getByText("Review status saved.", { exact: true }).waitFor();
  for (const tab of [
    "Your overview",
    "Animals",
    "Care requests",
    "Care updates",
    "Applications",
    "Shelter settings",
  ]) {
    await workspace.getByRole("button", { name: tab, exact: true }).click();
    await p.locator(".workspace-main h1").waitFor();
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await p.setViewportSize({ width: 390, height: 1000 });
  await workspace
    .getByRole("button", { name: "Your overview", exact: true })
    .click();
  await p
    .locator(".workspace-main h1")
    .filter({ hasText: "Good things" })
    .waitFor();
  await shot("dashboard-mobile");
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    "Mobile dashboard overflow",
  );
  await p.getByRole("button", { name: "Sign out", exact: true }).click();
  await p.waitForURL(base + "/#/");
  await p.setViewportSize({ width: 1440, height: 1040 });
  await route("/report");
  await p
    .getByLabel("Page URL or shelter name")
    .fill("Preview concern " + marker);
  await p.getByLabel("Describe your concern").fill("A fictional test report.");
  await p.getByRole("button", { name: "Send concern privately" }).click();
  await p
    .getByText("Concern received privately by platform administrators.")
    .waitFor();
  await route("/login");
  await p.getByRole("button", { name: "Explore admin review" }).click();
  await p
    .getByRole("heading", { name: "Platform review", exact: true })
    .waitFor();
  await shot("admin");
  const report = p
    .locator(".report-review")
    .filter({ hasText: "Preview concern " + marker });
  await report.getByLabel("Report status").selectOption("Resolved");
  await report
    .getByLabel("Private review notes")
    .fill("Reviewed in the browser test.");
  await report.getByRole("button", { name: "Save report review" }).click();
  await report.locator(".tag").filter({ hasText: "Resolved" }).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Passed full-site browser acceptance: public filters, 18 routes at 5 widths, draft publishing, animal/campaign/update creation, private tracking, adoption + follow-up, all shelter tabs, admin report resolution. Captured desktop and mobile previews. Marker: " +
      marker,
  );
} finally {
  await browser.close();
}
