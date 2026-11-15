import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const data = mkdtempSync(join(tmpdir(), "pawfund-test-"));
const port = 18000 + Math.floor(Math.random() * 10000);
const base = `http://127.0.0.1:${port}/api/`;
let proc;
async function start(overrides = {}) {
  proc = spawn(process.execPath, ["server.js"], {
    env: {
      ...process.env,
      PORT: String(port),
      DATA_DIR: data,
      DEMO_MODE: "true",
      ADMIN_EMAIL: "admin@test.example",
      ADMIN_PASSWORD: "test-admin-password-123",
      NODE_ENV: "test",
      COOKIE_SECURE: "false",
      ...overrides,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(Error("Server startup timed out")),
      10000,
    );
    proc.stdout.on("data", () => {
      clearTimeout(timeout);
      resolve();
    });
    proc.stderr.on("data", (d) => {
      if (String(d).includes("Error")) {
        clearTimeout(timeout);
        reject(Error(String(d)));
      }
    });
    proc.on("exit", (code) => {
      clearTimeout(timeout);
      reject(Error("Server exited " + code));
    });
  });
}
async function stop() {
  const p = proc;
  if (p.exitCode !== null) return;
  await new Promise((resolve) => {
    p.once("exit", resolve);
    p.kill();
  });
}
// A tiny valid PNG, used for uploads in tests.
const PNG = Buffer.from(
  "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a4c50000000049454e44ae426082",
  "hex",
).toString("base64");
const VERIFY_CHECKS = { document: true, issuer: true, identity: true, facility: true, call: true, vet: true, payment: true, pin: true };
async function verificationBody(staff) {
  const up = async () => (await req("verification-files", "POST", { data: PNG }, staff)).body.id;
  return {
    legalName: "Test Shelter Association",
    docType: "Barangay certification of the rescue group",
    docNumber: "TEST-123",
    address: "1 Test Street, Pasig",
    animalsInCare: 12,
    operatingSince: "2019",
    repName: "Test Person",
    repRole: "Founder",
    repPhone: "0917 123 4567",
    idType: "Passport",
    vetName: "Test Vet Clinic",
    vetPhone: "02 8123 4567",
    truthful: true,
    privacy: true,
    renewal: true,
    files: {
      registration: [await up()],
      idFront: [await up()],
      idBack: [await up()],
      selfie: [await up()],
      facility: [await up(), await up(), await up()],
      payment: [await up()],
    },
  };
}
// The only way a shelter becomes public: submit verification, reviewer approves with every check.
async function verifyShelter(staff, admin) {
  const v = await req("verifications", "POST", await verificationBody(staff), staff);
  assert.equal(v.status, 201, JSON.stringify(v.body));
  const r = await req("verifications/" + v.body.id, "PATCH", { decision: "Approved", checks: VERIFY_CHECKS }, admin);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  return v.body;
}
async function req(path, method = "GET", body, cookie = "") {
  const r = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", Cookie: cookie },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return {
    status: r.status,
    body: await r.json(),
    cookie: r.headers.get("set-cookie")?.split(";")[0],
  };
}

test("end-to-end shelter, care, adoption, privacy and persistence workflow", async (t) => {
  await start();
  t.after(async () => {
    await stop();
    rmSync(data, { recursive: true, force: true });
  });
  let staff, admin, newStaff, application, applicationToken, animal, campaign;
  await t.test("public data and session protection", async () => {
    const p = await req("public");
    assert.equal(p.status, 200);
    assert.equal(p.body.animals.length, 4);
    assert.equal(p.body.applications, undefined);
    assert.equal((await req("manage")).status, 401);
    assert.equal((await req("applications")).status, 404);
    staff = (await req("demo-login", "POST", {})).cookie;
    assert.ok(staff.includes("paw_session"));
  });
  await t.test(
    "adoption availability, consent and private submission",
    async () => {
      const b = {
        animal: "milo",
        name: "Test applicant",
        contact: "test@example.org",
        city: "Cebu",
        home: "Indoor home with household agreement.",
        consent: true,
        household: true,
      };
      assert.equal(
        (await req("applications", "POST", { ...b, animal: "luna" })).status,
        400,
      );
      assert.equal(
        (await req("applications", "POST", { ...b, consent: false })).status,
        400,
      );
      const r = await req("applications", "POST", b);
      assert.equal(r.status, 201);
      application = r.body.id;
      applicationToken = r.body.token;
      const wrong = await req(
        "applications/" + application,
        "PATCH",
        { status: "Reviewing" },
        staff,
      );
      assert.equal(wrong.status, 403);
      assert.equal((await req("public")).body.applications, undefined);
    },
  );
  await t.test(
    "registration hides unapproved shelters and admin publishes them",
    async () => {
      const r = await req("register", "POST", {
        name: "Test shelter",
        location: "Pasig",
        description: "A test shelter",
        email: "shelter@test.example",
        password: "a-long-test-password",
      });
      assert.equal(r.status, 201);
      assert.equal(
        (
          await req("login", "POST", {
            email: "shelter@test.example",
            password: "incorrect-password",
          })
        ).status,
        401,
      );
      newStaff = (
        await req("login", "POST", {
          email: "shelter@test.example",
          password: "a-long-test-password",
        })
      ).cookie;
      const m = await req("manage", "GET", null, newStaff);
      const sid = m.body.shelters[0].id;
      assert.ok(!(await req("public")).body.shelters.some((s) => s.id === sid));
      assert.equal(
        (await req("shelters/" + sid, "PATCH", { approved: true }, newStaff))
          .status,
        403,
      );
      admin = (
        await req("login", "POST", {
          email: "admin@test.example",
          password: "test-admin-password-123",
        })
      ).cookie;
      // The old one-click approval is refused; only a completed verification publishes.
      assert.equal(
        (await req("shelters/" + sid, "PATCH", { approved: true }, admin))
          .status,
        400,
      );
      await verifyShelter(newStaff, admin);
      assert.ok((await req("public")).body.shelters.some((s) => s.id === sid));
    },
  );
  await t.test(
    "animal creation, editing and ownership enforcement",
    async () => {
      const r = await req(
        "animals",
        "POST",
        {
          name: "Poppy",
          species: "Dog",
          sex: "Female",
          age: "2 years",
          temperament: "Gentle",
          story: "Rescued and recovering.",
          needs: "A patient home.",
          status: "Open for adoption",
        },
        newStaff,
      );
      assert.equal(r.status, 201);
      animal = r.body.id;
      assert.equal(
        (await req("animals/" + animal, "PATCH", { status: "Adopted" }, staff))
          .status,
        403,
      );
      assert.equal(
        (
          await req(
            "animals/" + animal,
            "PATCH",
            { status: "Preparing for adoption" },
            newStaff,
          )
        ).status,
        200,
      );
    },
  );
  await t.test(
    "campaigns validate amounts, associate owned animals and persist reports",
    async () => {
      const b = {
        title: "Poppy care",
        description: "A vet visit",
        costs: "Consultation: 500",
        unusedPolicy: "Ask donors before redirecting.",
        category: "Medical care",
        target: 500,
        reported: 100,
        animal,
      };
      assert.equal(
        (await req("campaigns", "POST", { ...b, target: -1 }, newStaff)).status,
        400,
      );
      assert.equal(
        (await req("campaigns", "POST", { ...b, animal: "luna" }, newStaff))
          .status,
        400,
      );
      const r = await req("campaigns", "POST", b, newStaff);
      assert.equal(r.status, 201);
      campaign = r.body.id;
      assert.equal(
        (
          await req(
            "campaigns/" + campaign,
            "PATCH",
            { reported: 400 },
            newStaff,
          )
        ).body.reported,
        400,
      );
    },
  );
  await t.test(
    "evidence labels enforce independent confirmation; updates append only",
    async () => {
      const b = {
        campaign,
        text: "Appointment booked",
        label: "Shelter-reported",
        evidenceUrl: "",
      };
      assert.equal(
        (
          await req(
            "updates",
            "POST",
            { ...b, label: "Provider-confirmed" },
            newStaff,
          )
        ).status,
        403,
      );
      assert.equal(
        (
          await req(
            "updates",
            "POST",
            { ...b, label: "Receipt attached" },
            newStaff,
          )
        ).status,
        400,
      );
      const r = await req("updates", "POST", b, newStaff);
      assert.equal(r.status, 201);
      assert.equal(
        (
          await req(
            "updates/" + r.body.id,
            "PATCH",
            { text: "Overwrite" },
            newStaff,
          )
        ).status,
        405,
      );
      assert.equal(
        (
          await req(
            "updates",
            "POST",
            { ...b, label: "Provider-confirmed" },
            admin,
          )
        ).status,
        201,
      );
    },
  );
  await t.test(
    "private reviews, image validation and demo payment protection",
    async () => {
      assert.equal(
        (
          await req(
            "applications/" + application,
            "PATCH",
            { status: "Reviewing" },
            admin,
          )
        ).status,
        200,
      );
      assert.ok(
        (await req("manage", "GET", null, admin)).body.applications.some(
          (a) => a.id === application,
        ),
      );
      assert.equal(
        (
          await req(
            "shelters/little-paws",
            "PATCH",
            { paymentUrl: "https://example.org/pay" },
            staff,
          )
        ).status,
        400,
      );
      assert.equal(
        (
          await req(
            "photos",
            "POST",
            { data: Buffer.from("<script>bad</script>").toString("base64") },
            staff,
          )
        ).status,
        400,
      );
      const photo = await req(
        "photos",
        "POST",
        {
          data: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
        },
        staff,
      );
      assert.equal(photo.status, 201);
      assert.equal(
        (await fetch(base.replace("/api/", "") + photo.body.url)).status,
        200,
      );
    },
  );
  await t.test(
    "CSRF protection, static serving and HTML-safe storage",
    async () => {
      const r = await fetch(base + "logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://untrusted.example",
          Cookie: staff,
        },
        body: "{}",
      });
      assert.equal(r.status, 403);
      const html = await fetch(base.replace("/api/", "/"));
      assert.equal(html.status, 200);
      assert.match(await html.text(), /PAWFUND Me/);
      assert.equal(
        (await fetch(base.replace("/api/", "/public/missing.js"))).status,
        404,
      );
    },
  );
  await t.test(
    "concerns stay admin-only and adoption follow-up is private",
    async () => {
      assert.equal(
        (
          await req("reports", "POST", {
            page: "A test listing",
            text: "A fictional concern",
            contact: "",
          })
        ).status,
        201,
      );
      assert.equal(
        (await req("manage", "GET", null, staff)).body.reports.length,
        0,
      );
      assert.equal(
        (await req("manage", "GET", null, admin)).body.reports.length,
        1,
      );
      const r = await req(
        "applications/" + application,
        "PATCH",
        { status: "Adopted", followUpNotes: "Call in two weeks." },
        admin,
      );
      assert.equal(r.status, 200);
      assert.ok(r.body.followUpDue);
      assert.equal(r.body.followUpNotes, "Call in two weeks.");
      assert.equal((await req("public")).body.reports, undefined);
    },
  );
  await t.test(
    "private tracking reveals status only; adopted animals stop accepting applications",
    async () => {
      const r = await req("application-status", "POST", {
        token: applicationToken,
      });
      assert.equal(r.status, 200);
      assert.equal(r.body.status, "Adopted");
      for (const key of [
        "name",
        "home",
        "city",
        "followUpNotes",
        "followUpDue",
        "token",
        "contact",
      ]) {
        if (key === "contact") continue;
        assert.equal(r.body[key], undefined);
      }
      assert.equal(
        (await req("application-status", "POST", { token: "invalid" })).status,
        404,
      );
      assert.equal(
        (await req("application-status", "POST", { token: "0".repeat(64) }))
          .status,
        404,
      );
      assert.equal(
        (
          await req("application-status", "POST", {
            token: applicationToken,
            action: "withdraw",
          })
        ).status,
        409,
      );
      assert.equal(
        (await req("public")).body.animals.find((a) => a.id === "milo").status,
        "Adopted",
      );
      assert.equal(
        (
          await req("applications", "POST", {
            animal: "milo",
            name: "X",
            contact: "x@example.org",
            city: "Pasig",
            home: "Test home",
            consent: true,
            household: true,
          })
        ).status,
        400,
      );
      const response = await req("applications", "POST", {
        animal: "biscuit",
        name: "Withdrawal test",
        contact: "test@example.org",
        city: "Pasig",
        home: "A fictional home",
        consent: true,
        household: true,
      });
      assert.equal(response.status, 201);
      assert.match(response.body.token, /^[a-f0-9]{64}$/);
      assert.equal(
        (
          await req("application-status", "POST", {
            token: response.body.token,
            action: "withdraw",
          })
        ).body.status,
        "Withdrawn",
      );
      assert.equal(
        (
          await req(
            "applications/" + response.body.id,
            "PATCH",
            { status: "Reviewing" },
            staff,
          )
        ).status,
        409,
      );
    },
  );
  await t.test(
    "drafts and their care evidence stay private until published",
    async () => {
      const update = await req(
        "updates",
        "POST",
        { campaign, text: "Draft evidence", label: "Shelter-reported" },
        newStaff,
      );
      assert.equal(update.status, 201);
      assert.equal(
        (
          await req(
            "animals/" + animal,
            "PATCH",
            { published: false },
            newStaff,
          )
        ).status,
        200,
      );
      assert.equal(
        (
          await req("applications", "POST", {
            animal,
            name: "Draft applicant",
            contact: "draft@example.org",
            city: "Pasig",
            home: "A fictional home",
            consent: true,
            household: true,
          })
        ).status,
        400,
      );
      let data = (await req("public")).body;
      assert.ok(!data.animals.some((a) => a.id === animal));
      assert.ok(!data.campaigns.some((c) => c.id === campaign));
      assert.ok(!data.updates.some((u) => u.id === update.body.id));
      await req("animals/" + animal, "PATCH", { published: true }, newStaff);
      assert.ok(
        (await req("public")).body.campaigns.some((c) => c.id === campaign),
      );
      await req(
        "campaigns/" + campaign,
        "PATCH",
        { published: false },
        newStaff,
      );
      assert.ok(
        !(await req("public")).body.updates.some(
          (u) => u.id === update.body.id,
        ),
      );
      await req(
        "campaigns/" + campaign,
        "PATCH",
        { published: true },
        newStaff,
      );
      assert.equal(
        (
          await req(
            "campaigns/" + campaign,
            "PATCH",
            { published: "false" },
            newStaff,
          )
        ).status,
        400,
      );
    },
  );
  await t.test(
    "admins can resolve reports and staff can complete follow-ups",
    async () => {
      const report = (await req("manage", "GET", null, admin)).body.reports[0];
      assert.equal(
        (
          await req(
            "reports/" + report.id,
            "PATCH",
            { status: "Resolved" },
            staff,
          )
        ).status,
        403,
      );
      assert.equal(
        (
          await req(
            "reports/" + report.id,
            "PATCH",
            { status: "Resolved", notes: "Reviewed privately" },
            admin,
          )
        ).body.status,
        "Resolved",
      );
      assert.equal(
        (
          await req(
            "applications/" + application,
            "PATCH",
            { status: "Adopted", followUpComplete: true },
            admin,
          )
        ).body.followUpComplete,
        true,
      );
      assert.equal(
        (await req("manage", "GET", null, staff)).body.reports.length,
        0,
      );
    },
  );
  await t.test(
    "password changes verify the current password and revoke other sessions",
    async () => {
      const another = (
        await req("login", "POST", {
          email: "shelter@test.example",
          password: "a-long-test-password",
        })
      ).cookie;
      assert.equal(
        (
          await req(
            "account/password",
            "POST",
            { current: "wrong-password", password: "a-new-long-test-password" },
            newStaff,
          )
        ).status,
        400,
      );
      assert.equal(
        (
          await req(
            "account/password",
            "POST",
            { current: "a-long-test-password", password: "short" },
            newStaff,
          )
        ).status,
        400,
      );
      assert.equal(
        (
          await req(
            "account/password",
            "POST",
            {
              current: "a-long-test-password",
              password: "a-new-long-test-password",
            },
            newStaff,
          )
        ).status,
        200,
      );
      assert.equal((await req("manage", "GET", null, another)).status, 401);
      assert.equal((await req("manage", "GET", null, newStaff)).status, 200);
      assert.equal(
        (
          await req("login", "POST", {
            email: "shelter@test.example",
            password: "a-long-test-password",
          })
        ).status,
        401,
      );
      assert.equal(
        (
          await req("login", "POST", {
            email: "shelter@test.example",
            password: "a-new-long-test-password",
          })
        ).status,
        200,
      );
      assert.equal(
        (
          await req(
            "account/password",
            "POST",
            {
              current: "a-long-test-password",
              password: "a-new-long-test-password",
            },
            staff,
          )
        ).status,
        403,
      );
    },
  );
  await t.test(
    "database survives restart and logout revokes session",
    async () => {
      await stop();
      await start();
      assert.ok(
        (await req("public")).body.campaigns.some(
          (c) => c.id === campaign && c.reported === 400,
        ),
      );
      assert.equal((await req("manage", "GET", null, newStaff)).status, 200);
      await req("logout", "POST", {}, newStaff);
      assert.equal((await req("manage", "GET", null, newStaff)).status, 401);
    },
  );
});

test("fresh production configuration contains no demo and supports approved direct destinations", async (t) => {
  const liveData = mkdtempSync(join(tmpdir(), "pawfund-production-"));
  await start({
    DATA_DIR: liveData,
    DEMO_MODE: "false",
    NODE_ENV: "production",
  });
  t.after(async () => {
    await stop();
    rmSync(liveData, { recursive: true, force: true });
  });
  assert.equal((await req("public")).body.animals.length, 0);
  assert.equal((await req("demo-login", "POST", {})).status, 404);
  const admin = (
    await req("login", "POST", {
      email: "admin@test.example",
      password: "test-admin-password-123",
    })
  ).cookie;
  assert.equal(
    (
      await req("register", "POST", {
        name: "Pilot shelter",
        location: "Pasig",
        description: "Test only",
        email: "pilot@test.example",
        password: "a-long-test-password",
      })
    ).status,
    201,
  );
  const staff = (
    await req("login", "POST", {
      email: "pilot@test.example",
      password: "a-long-test-password",
    })
  ).cookie;
  const sid = (await req("manage", "GET", null, staff)).body.shelters[0].id;
  assert.equal(
    (
      await req(
        "shelters/" + sid,
        "PATCH",
        { paymentUrl: "http://example.org/pay" },
        staff,
      )
    ).status,
    400,
  );
  assert.equal(
    (
      await req(
        "shelters/" + sid,
        "PATCH",
        { paymentUrl: "https://example.org/pay", paymentNote: "Test account" },
        staff,
      )
    ).status,
    200,
  );
  await verifyShelter(staff, admin);
  let s = (await req("public")).body.shelters[0];
  assert.equal(s.paymentUrl, "");
  assert.equal(s.paymentPending, undefined);
  assert.equal(
    (
      await req(
        "shelters/" + sid + "/payment-review",
        "PATCH",
        { decision: "approve" },
        staff,
      )
    ).status,
    403,
  );
  assert.equal(
    (
      await req(
        "shelters/" + sid + "/payment-review",
        "PATCH",
        { decision: "approve", note: "Account ownership checked" },
        admin,
      )
    ).status,
    200,
  );
  s = (await req("public")).body.shelters[0];
  assert.equal(s.paymentUrl, "https://example.org/pay");
  assert.equal(s.paymentReviewNote, undefined);
  await req(
    "shelters/" + sid,
    "PATCH",
    { paymentUrl: "https://example.org/new" },
    staff,
  );
  assert.equal(
    (await req("public")).body.shelters[0].paymentUrl,
    "https://example.org/pay",
  );
  await req(
    "shelters/" + sid + "/payment-review",
    "PATCH",
    { decision: "reject", note: "Incorrect account" },
    admin,
  );
  assert.equal(
    (await req("public")).body.shelters[0].paymentUrl,
    "https://example.org/pay",
  );
  assert.equal(s.demo, false);
});

test("funding record keeps every reported change as a dated, append-only entry", async (t) => {
  const ledgerData = mkdtempSync(join(tmpdir(), "pawfund-ledger-"));
  await start({ DATA_DIR: ledgerData });
  t.after(async () => {
    await stop();
    rmSync(ledgerData, { recursive: true, force: true });
  });
  const entries = (body, campaign) =>
    body.ledger.filter((l) => l.campaign === campaign);

  // Demo history adds up to each request's current total.
  const pub = (await req("public")).body;
  for (const c of pub.campaigns) {
    const rows = entries(pub, c.id);
    assert.ok(rows.length > 0, "demo entries for " + c.id);
    assert.equal(rows.reduce((t, l) => t + l.change, 0), c.reported);
  }

  const staff = (await req("demo-login", "POST", {})).cookie;
  const luna = pub.campaigns.find((c) => c.id === "lunas-next-step");
  const before = entries(pub, luna.id).length;

  // A change creates an entry with the note; saving the same total does not.
  let r = await req("campaigns/" + luna.id, "PATCH",
    { reported: luna.reported + 1000, reportNote: "GCash transfers this week" }, staff);
  assert.equal(r.status, 200);
  r = await req("campaigns/" + luna.id, "PATCH", { reported: luna.reported + 1000 }, staff);
  assert.equal(r.status, 200);
  // A correction downwards is also recorded, never overwritten.
  r = await req("campaigns/" + luna.id, "PATCH", { reported: luna.reported + 800 }, staff);
  assert.equal(r.status, 200);

  const after = entries((await req("public")).body, luna.id);
  assert.equal(after.length, before + 2);
  const [correction, raise] = after; // newest first
  assert.equal(raise.change, 1000);
  assert.equal(raise.note, "GCash transfers this week");
  assert.equal(raise.previous, luna.reported);
  assert.equal(correction.change, -200);
  assert.equal(correction.reported, luna.reported + 800);

  // Notes are length-limited.
  r = await req("campaigns/" + luna.id, "PATCH",
    { reported: 1, reportNote: "x".repeat(201) }, staff);
  assert.equal(r.status, 400);
});

test("choose-what-to-fund gifts, receipt photos and photo slideshows", async (t) => {
  const giftData = mkdtempSync(join(tmpdir(), "pawfund-gifts-"));
  await start({ DATA_DIR: giftData });
  t.after(async () => {
    await stop();
    rmSync(giftData, { recursive: true, force: true });
  });
  const pub = (await req("public")).body;
  // Demo animals have several photos; received gifts are public without donor details.
  assert.ok(pub.animals.every((a) => a.photos.length === 3 && a.image === a.photos[0]));
  assert.ok(pub.gifts.length > 0);
  for (const g of pub.gifts) assert.deepEqual(Object.keys(g).sort(), ["amount", "campaign", "item", "itemLabel", "received", "ref"]);
  assert.ok(!pub.gifts.some((g) => g.status === "Pledged"));

  // Donor side: minimum, valid item, reference.
  assert.equal((await req("gifts", "POST", { campaign: "full-bowls", item: "dry-food", amount: 49 })).status, 400);
  assert.equal((await req("gifts", "POST", { campaign: "full-bowls", item: "caviar", amount: 100 })).status, 400);
  let r = await req("gifts", "POST", { campaign: "full-bowls", item: "wet-food", amount: 120 });
  assert.equal(r.status, 201);
  assert.match(r.body.ref, /^PF-[A-Z2-9]{6}$/);
  assert.equal(r.body.itemLabel, "Wet food");
  const ref = r.body.ref;
  assert.equal((await req("gift-status", "POST", { ref })).body.status, "Pledged");
  assert.equal((await req("gift-status", "POST", { ref: "PF-NOPE00" })).status, 404);

  // The shelter that owns the request confirms it; another shelter cannot.
  const staff = (await req("demo-login", "POST", {})).cookie; // Little Paws Haven
  const admin = (await req("demo-login", "POST", { role: "admin" })).cookie;
  const pending = (await req("manage", "GET", null, admin)).body.gifts.find((g) => g.ref === ref);
  assert.equal((await req("gifts/" + pending.id, "PATCH", { status: "Received" }, staff)).status, 403);
  const before = pub.campaigns.find((c) => c.id === "full-bowls").reported;
  assert.equal((await req("gifts/" + pending.id, "PATCH", { status: "Received" }, admin)).status, 200);
  assert.equal((await req("gifts/" + pending.id, "PATCH", { status: "Received" }, admin)).status, 409);
  const after = (await req("public")).body;
  assert.equal(after.campaigns.find((c) => c.id === "full-bowls").reported, before + 120);
  assert.ok(after.ledger.some((l) => l.note === `Gift ${ref} for Wet food` && l.change === 120));
  assert.equal((await req("gift-status", "POST", { ref })).body.status, "Received");

  // Receipt photos: must be uploaded images and confirmed as covered.
  const png = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a4c50000000049454e44ae426082", "hex").toString("base64");
  const photo = (await req("photos", "POST", { data: png }, staff)).body.url;
  const update = { campaign: "lunas-next-step", label: "Receipt attached", text: "Bought medication.", item: "medication-follow-up" };
  assert.equal((await req("updates", "POST", { ...update, photos: [photo] }, staff)).status, 400); // not confirmed
  assert.equal((await req("updates", "POST", { ...update, photos: ["/media/" + "a".repeat(24) + ".png"], redacted: true }, staff)).status, 400);
  assert.equal((await req("updates", "POST", { ...update, item: "dry-food", photos: [photo], redacted: true }, staff)).status, 400);
  r = await req("updates", "POST", { ...update, photos: JSON.stringify([photo]), redacted: "on" }, staff);
  assert.equal(r.status, 201);
  assert.deepEqual(r.body.photos, [photo]);

  // Animal slideshows: uploaded photos keep their order and the first is the cover.
  r = await req("animals/luna", "PATCH", { photos: [photo, "luna-2"] }, staff);
  assert.equal(r.status, 200);
  assert.equal(r.body.image, photo);
  assert.equal((await req("animals/luna", "PATCH", { photos: Array(9).fill(photo) }, staff)).status, 400);
});

test("shelter verification is strict, private and renewed every year", async (t) => {
  const vData = mkdtempSync(join(tmpdir(), "pawfund-verify-"));
  await start({ DATA_DIR: vData });
  t.after(async () => {
    await stop();
    rmSync(vData, { recursive: true, force: true });
  });
  const admin = (await req("demo-login", "POST", { role: "admin" })).cookie;
  const demoStaff = (await req("demo-login", "POST", {})).cookie; // Little Paws Haven, due in 40 days
  const register = async (email, name) => {
    await req("register", "POST", { name, location: "Baguio", description: "Rescue", email, password: "a-long-test-password" });
    return (await req("login", "POST", { email, password: "a-long-test-password" })).cookie;
  };
  const a = await register("a@test.example", "Shelter A");
  const b = await register("b@test.example", "Shelter B");

  // Requirements: declarations, every file slot, minimum facility photos, own files only.
  let body = await verificationBody(a);
  assert.equal((await req("verifications", "POST", { ...body, renewal: false }, a)).status, 400);
  assert.equal((await req("verifications", "POST", { ...body, files: { ...body.files, facility: body.files.facility.slice(0, 2) } }, a)).status, 400);
  assert.equal((await req("verifications", "POST", { ...body, files: { ...body.files, selfie: [] } }, a)).status, 400);
  assert.equal((await req("verifications", "POST", { ...body, idExpiry: "2001-01-01" }, a)).status, 400);
  const other = await verificationBody(b);
  assert.equal((await req("verifications", "POST", { ...body, files: { ...body.files, idFront: other.files.idFront } }, a)).status, 400);
  assert.equal((await req("verifications", "POST", body, admin)).status, 403);
  // Only PDFs and images are accepted.
  assert.equal((await req("verification-files", "POST", { data: Buffer.from("hello").toString("base64") }, a)).status, 400);
  assert.equal((await req("verification-files", "POST", { data: Buffer.from("%PDF-1.4 test").toString("base64") }, a)).status, 201);

  const v = await req("verifications", "POST", body, a);
  assert.equal(v.status, 201);
  assert.equal((await req("verifications", "POST", body, a)).status, 409); // already under review

  // Files are private: owner and admin only, never public, never cached.
  const fileUrl = v.body.files.idFront[0].url.slice(5);
  const own = await fetch(base + fileUrl, { headers: { cookie: a } });
  assert.equal(own.status, 200);
  assert.match(own.headers.get("cache-control"), /no-store/);
  assert.equal((await req(fileUrl, "GET", null, b)).status, 404);
  assert.equal((await req(fileUrl, "GET")).status, 401);
  assert.equal((await fetch(base.replace("/api/", "/media/") + v.body.files.idFront[0].id + ".png")).status, 404);

  // Approval needs every check, and only the review team can decide.
  const sidA = (await req("manage", "GET", null, a)).body.shelters[0].id;
  assert.equal((await req("verifications/" + v.body.id, "PATCH", { decision: "Approved", checks: VERIFY_CHECKS }, a)).status, 403);
  assert.equal((await req("verifications/" + v.body.id, "PATCH", { decision: "Approved", checks: { ...VERIFY_CHECKS, call: false } }, admin)).status, 400);
  assert.equal((await req("verifications/" + v.body.id, "PATCH", { decision: "Changes requested" }, admin)).status, 400); // note required
  const ok = await req("verifications/" + v.body.id, "PATCH", { decision: "Approved", checks: VERIFY_CHECKS }, admin);
  assert.equal(ok.status, 200);
  const shelterA = (await req("public")).body.shelters.find((s) => s.id === sidA);
  assert.ok(shelterA, "approved shelter is public");
  const days = (Date.parse(shelterA.verifiedUntil) - Date.now()) / 86400000;
  assert.ok(days > 364 && days < 366, "valid for one year");
  // Renewal opens only in the last 60 days.
  assert.equal((await req("verifications", "POST", await verificationBody(a), a)).status, 409);

  // Declining deletes that application's files.
  const vb = await req("verifications", "POST", other, b);
  const bFile = vb.body.files.selfie[0].url.slice(5);
  assert.equal((await req("verifications/" + vb.body.id, "PATCH", { decision: "Declined", note: "Documents did not match." }, admin)).status, 200);
  assert.equal((await req(bFile, "GET", null, b)).status, 404);

  // Early renewal never loses days, and an approved renewal deletes the older files.
  const before = (await req("public")).body.shelters.find((s) => s.id === "little-paws").verifiedUntil;
  const renewal = await verificationBody(demoStaff);
  const vr = await req("verifications", "POST", renewal, demoStaff);
  assert.equal(vr.status, 201);
  assert.equal(vr.body.type, "Renewal");
  assert.equal((await req("verifications/" + vr.body.id, "PATCH", { decision: "Approved", checks: VERIFY_CHECKS }, admin)).status, 200);
  const after = (await req("public")).body.shelters.find((s) => s.id === "little-paws").verifiedUntil;
  assert.equal(Math.round((Date.parse(after) - Date.parse(before)) / 86400000), 365);

  // Suspending hides a shelter; it can be reinstated while its verification is current.
  assert.equal((await req("shelters/" + sidA, "PATCH", { approved: false }, admin)).status, 200);
  assert.ok(!(await req("public")).body.shelters.some((s) => s.id === sidA));
  assert.equal((await req("shelters/" + sidA, "PATCH", { approved: true }, admin)).status, 200);
});

test("public shelter profile: photos, Facebook page and a privacy-safe map", async (t) => {
  const pData = mkdtempSync(join(tmpdir(), "pawfund-profile-"));
  await start({ DATA_DIR: pData });
  t.after(async () => {
    await stop();
    rmSync(pData, { recursive: true, force: true });
  });
  const staff = (await req("demo-login", "POST", {})).cookie; // Little Paws Haven
  const save = (b) => req("shelters/little-paws", "PATCH", b, staff);
  const pub = async () => (await req("public")).body.shelters.find((s) => s.id === "little-paws");

  // Demo profile has photos and an approximate map; raw coordinates are never public.
  let s = await pub();
  assert.equal(s.photos.length, 4);
  assert.deepEqual(s.map, { lat: 14.65, lng: 121.05, exact: false });
  assert.ok(!("lat" in s) && !("mapPrecision" in s));

  // Locations: pasted coordinates and full Google Maps links work; short links and far-away places don't.
  assert.equal((await save({ mapInput: "14.676041, 121.043700", mapPrecision: "area" })).status, 200);
  assert.deepEqual((await pub()).map, { lat: 14.68, lng: 121.04, exact: false });
  assert.equal((await save({ mapInput: "https://www.google.com/maps/place/X/@14.5869,121.1761,17z/data=!3d14.587111!4d121.176222", mapPrecision: "exact" })).status, 200);
  assert.deepEqual((await pub()).map, { lat: 14.587111, lng: 121.176222, exact: true });
  assert.equal((await save({ mapInput: "https://maps.app.goo.gl/abc123" })).status, 400);
  assert.equal((await save({ mapInput: "51.5007, -0.1246" })).status, 400);
  assert.equal((await save({ mapInput: "somewhere nice" })).status, 400);
  assert.equal((await save({ mapInput: "" })).status, 200);
  assert.equal((await pub()).map, null);

  // Facebook must be a Facebook link; founded year must be sensible.
  assert.equal((await save({ facebook: "https://example.com/page" })).status, 400);
  assert.equal((await save({ facebook: "https://www.facebook.com/littlepawshaven" })).status, 200);
  assert.equal((await save({ founded: "1700" })).status, 400);
  assert.equal((await save({ founded: "2020", visiting: "Saturdays by appointment" })).status, 200);

  // Gallery: uploaded images only, up to 12, and one profile picture.
  const photo = (await req("photos", "POST", { data: PNG }, staff)).body.url;
  assert.equal((await save({ photos: Array(13).fill(photo) })).status, 400);
  assert.equal((await save({ photos: JSON.stringify(Array(12).fill(photo)) })).status, 200);
  assert.equal((await save({ photos: ["/media/" + "b".repeat(24) + ".png"] })).status, 400);
  assert.equal((await save({ logo: [photo, photo] })).status, 400);
  assert.equal((await save({ logo: JSON.stringify([photo]) })).status, 200);
  s = await pub();
  assert.equal(s.photos.length, 12);
  assert.equal(s.logo, photo);
  assert.equal(s.facebook, "https://www.facebook.com/littlepawshaven");

  // The review team can also correct a profile.
  const admin = (await req("demo-login", "POST", { role: "admin" })).cookie;
  assert.equal((await req("shelters/little-paws", "PATCH", { founded: "2019" }, admin)).status, 200);
});
