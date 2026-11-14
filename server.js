import http from "node:http";
import { DatabaseSync } from "node:sqlite";
import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { mkdirSync, readFileSync, existsSync, writeFileSync } from "node:fs";
import { resolve, extname } from "node:path";

import {
  ANIMAL_STATUSES,
  APPLICATION_STATUSES,
  CARE_STAGES,
  CATEGORIES,
  MIN_GIFT,
  MAX_PHOTOS,
  costItems,
} from "./public/config.js";

const production = process.env.NODE_ENV === "production";
const demo =
  process.env.DEMO_MODE === "true" ||
  (!production && process.env.DEMO_MODE !== "false");
const dir = resolve(process.env.DATA_DIR || "./data");
mkdirSync(dir, { recursive: true });
mkdirSync(resolve(dir, "photos"), { recursive: true });
const db = new DatabaseSync(resolve(dir, "pawfund.sqlite"));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS records (kind TEXT NOT NULL,id TEXT NOT NULL,data TEXT NOT NULL,PRIMARY KEY(kind,id));
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,password TEXT NOT NULL,role TEXT NOT NULL,shelter TEXT);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY,user_id TEXT NOT NULL,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS application_access (token_hash TEXT PRIMARY KEY, application_id TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY,actor TEXT,event TEXT,subject TEXT,created TEXT);`);
const now = () => new Date().toISOString();
const id = () => randomBytes(12).toString("hex");
const all = (kind) =>
  db
    .prepare("SELECT data FROM records WHERE kind=?")
    .all(kind)
    .map((r) => JSON.parse(r.data));
const get = (kind, key) => {
  const r = db
    .prepare("SELECT data FROM records WHERE kind=? AND id=?")
    .get(kind, key);
  return r ? JSON.parse(r.data) : null;
};
const put = (kind, r) =>
  db
    .prepare(
      "INSERT INTO records VALUES(?,?,?) ON CONFLICT(kind,id) DO UPDATE SET data=excluded.data",
    )
    .run(kind, r.id, JSON.stringify(r));
const audit = (user, event, subject) =>
  db
    .prepare("INSERT INTO audit(actor,event,subject,created) VALUES(?,?,?,?)")
    .run(user.id, event, subject, now());
const hash = (password) => {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + scryptSync(password, salt, 64).toString("hex");
};
const matches = (password, stored) => {
  const [salt, key] = stored.split(":");
  return timingSafeEqual(
    scryptSync(password, salt, 64),
    Buffer.from(key, "hex"),
  );
};
function addUser(email, password, role, shelter = null) {
  db.prepare("INSERT INTO users VALUES(?,?,?,?,?)").run(
    id(),
    email.toLowerCase(),
    hash(password),
    role,
    shelter,
  );
}
if (
  process.env.ADMIN_EMAIL &&
  process.env.ADMIN_PASSWORD &&
  !db
    .prepare("SELECT id FROM users WHERE email=?")
    .get(process.env.ADMIN_EMAIL.toLowerCase())
) {
  if (process.env.ADMIN_PASSWORD.length < 12)
    throw Error("ADMIN_PASSWORD must contain at least 12 characters");
  addUser(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD, "admin");
}
if (demo && !get("shelters", "little-paws")) {
  const shelters = [
    {
      id: "little-paws",
      name: "Little Paws Haven",
      location: "Quezon City",
      description:
        "A small foster-led rescue giving overlooked street animals a soft place to land. Every little act of kindness helps us keep going.",
      approved: true,
      contact: "",
      paymentUrl: "",
      paymentNote: "",
      demo: true,
    },
    {
      id: "second-chance",
      name: "Second Chance Sanctuary",
      location: "Antipolo",
      description:
        "A quiet home for rescues learning to trust again. We help every animal find care, confidence, and a family.",
      approved: true,
      contact: "",
      paymentUrl: "",
      paymentNote: "",
      demo: true,
    },
    {
      id: "island-tails",
      name: "Island Tails Rescue",
      location: "Cebu City",
      description:
        "Neighbours coming together for the street dogs and cats in our community.",
      approved: true,
      contact: "",
      paymentUrl: "",
      paymentNote: "",
      demo: true,
    },
  ];
  shelters.forEach((s) => put("shelters", s));
  const animals = [
    {
      id: "luna",
      name: "Luna",
      species: "Dog",
      age: "2 years",
      sex: "Female",
      shelter: "little-paws",
      status: "Receiving care",
      image: "luna",
      temperament: "Gentle · A little shy · Loves company",
      story:
        "Luna was found sheltering outside a neighbourhood shop with an injured leg. She is safe now, and slowly discovering that a kind hand can mean a belly rub. Her next chapter starts with getting back on her paws.",
      needs:
        "A calm home and time to build confidence. Her treatment is ongoing; applications will open when her shelter says she is ready.",
    },
    {
      id: "milo",
      name: "Milo",
      species: "Cat",
      age: "8 months",
      sex: "Male",
      shelter: "second-chance",
      status: "Open for adoption",
      image: "milo",
      temperament: "Curious · Playful · Window enthusiast",
      story:
        "Milo is a tiny explorer with a very big purr. Rescued with his siblings, he is ready for a sunny windowsill and a family of his own.",
      needs:
        "An indoor home with secure windows, daily play, and a patient introduction to other pets.",
    },
    {
      id: "biscuit",
      name: "Biscuit",
      species: "Dog",
      age: "3 years",
      sex: "Male",
      shelter: "little-paws",
      status: "Open for adoption",
      image: "biscuit",
      temperament: "Easygoing · Affectionate · Walk buddy",
      story:
        "Biscuit greets every volunteer like an old friend. After months of care, he is ready to trade his shelter bed for a spot beside someone who will stay.",
      needs:
        "Daily walks, companionship, and a household ready for a friendly medium-sized dog.",
    },
    {
      id: "peanut",
      name: "Peanut",
      species: "Cat",
      age: "1 year",
      sex: "Female",
      shelter: "island-tails",
      status: "Preparing for adoption",
      image: "peanut",
      temperament: "Sweet · Quiet · Professional napper",
      story:
        "Peanut arrived nervous and underweight. With regular meals and a little patience, her personality is beginning to shine.",
      needs:
        "Completing her care plan before adoption. Updates will be shared by her rescue.",
    },
  ];
  animals.forEach((a) =>
    put("animals", {
      ...a,
      photos: [a.image, a.image + "-2", a.image + "-3"],
      demo: true,
    }),
  );
  [
    {
      id: "lunas-next-step",
      title: "Help Luna get back on her paws",
      shelter: "little-paws",
      animal: "luna",
      category: "Medical care",
      target: 18000,
      reported: 12400,
      costs:
        "Consultation & imaging — ₱3,000\nTreatment — ₱12,000\nMedication & follow-up — ₱3,000",
      description:
        "Support Luna’s treatment and follow her recovery, one small step at a time.",
      unusedPolicy:
        "Any unused support would go to Little Paws Haven’s care fund only with the donor’s permission.",
      stage: "Evidence checked",
      image: "luna",
    },
    {
      id: "full-bowls",
      title: "Full bowls. Happy little hearts.",
      shelter: "second-chance",
      animal: "",
      category: "Food & supplies",
      target: 8500,
      reported: 5100,
      costs: "Dry food — ₱6,000\nWet food — ₱2,000\nDelivery — ₱500",
      description:
        "Help keep the pantry stocked for the cats and dogs waiting for their forever homes.",
      unusedPolicy:
        "The shelter will explain any change of use and request donor permission.",
      stage: "Requested",
      image: "milo",
    },
    {
      id: "healthy-start",
      title: "A healthy start for six rescues",
      shelter: "island-tails",
      animal: "peanut",
      category: "Preventive care",
      target: 6000,
      reported: 2100,
      costs: "Vaccination appointments — ₱4,800\nTransport — ₱1,200",
      description:
        "A little protection today makes a world of difference tomorrow.",
      unusedPolicy:
        "Excess support remains allocated to the stated care need unless donors agree otherwise.",
      stage: "Requested",
      image: "peanut",
    },
  ].forEach((c) =>
    put("campaigns", {
      ...c,
      demo: true,
      reportedAt: now(),
      created: now(),
      closed: false,
    }),
  );
  // Demo funding record: dated, shelter-reported steps that add up to each request's total.
  const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();
  const demoLedger = {
    "lunas-next-step": [
      [26, 3000, "Consultation and imaging covered by early supporters."],
      [17, 5200, "Bank transfers received after Luna’s story was shared."],
      [9, 4200, "GCash transfers received this week."],
      [6, 500, "", { ref: "PF-M3DQ7A", item: "medication-follow-up", label: "Medication & follow-up" }],
      [3, -500, "Correction: a ₱500 transfer was counted twice."],
    ],
    "full-bowls": [
      [21, 2400, "First pantry restock funded."],
      [12, 1500, ""],
      [5, 700, "Weekend donations from the Antipolo community."],
      [4, 500, "", { ref: "PF-F00D5K", item: "dry-food", label: "Dry food" }],
    ],
    "healthy-start": [
      [14, 1300, "Covers the first two vaccination appointments."],
      [6, 800, ""],
    ],
  };
  for (const [campaign, steps] of Object.entries(demoLedger)) {
    const c = get("campaigns", campaign);
    let total = 0;
    for (const [days, change, note, gift] of steps) {
      // Some steps are designated gifts the shelter marked as received.
      const giftId = gift && id();
      if (gift)
        put("gifts", {
          id: giftId,
          ref: gift.ref,
          campaign,
          shelter: c.shelter,
          item: gift.item,
          itemLabel: gift.label,
          amount: change,
          status: "Received",
          created: daysAgo(days + 1),
          decided: daysAgo(days),
          demo: true,
        });
      put("ledger", {
        id: id(),
        campaign,
        shelter: c.shelter,
        previous: total,
        reported: total + change,
        change,
        note: gift ? `Gift ${gift.ref} for ${gift.label}` : note,
        ...(gift ? { gift: giftId, item: gift.item } : {}),
        created: daysAgo(days),
        demo: true,
      });
      total += change;
    }
    put("campaigns", { ...c, reportedAt: daysAgo(steps.at(-1)[0]) });
  }
  // Demo proof: updates with clearly marked sample receipts and records, tied to cost items.
  [
    ["luna-receipt", "lunas-next-step", "little-paws", 24, "consultation-imaging",
      "Luna’s consultation and X-rays are paid. Receipt attached with the clinic’s reference number covered.", ["sample-vet-receipt"]],
    ["luna-record", "lunas-next-step", "little-paws", 8, "treatment",
      "Treatment has started. The vet’s treatment record is attached; Luna’s wound is healing well.", ["sample-treatment-record"]],
    ["bowls-receipt", "full-bowls", "second-chance", 3, "dry-food",
      "We bought 18 kg of dry food with your gifts. Here is the store receipt.", ["sample-food-receipt"]],
    ["vaccine-card", "healthy-start", "island-tails", 5, "vaccination-appointments",
      "All six rescues had their first vaccines. Their shared vaccination card is attached.", ["sample-vaccine-card"]],
  ].forEach(([uid, campaign, shelter, days, item, text, photos]) =>
    put("updates", {
      id: uid,
      campaign,
      shelter,
      text,
      label: "Receipt attached",
      evidenceUrl: "",
      photos,
      item,
      created: daysAgo(days),
    }),
  );
  // Gifts waiting for Little Paws Haven to confirm (the demo shelter account).
  [
    ["PF-7KQ2MD", "treatment", "Treatment", 300, 1],
    ["PF-H3WXAP", "", "Wherever it’s needed most", 150, 0.1],
  ].forEach(([ref, item, itemLabel, amount, days]) =>
    put("gifts", {
      id: id(),
      ref,
      campaign: "lunas-next-step",
      shelter: "little-paws",
      item,
      itemLabel,
      amount,
      status: "Pledged",
      created: daysAgo(days),
      demo: true,
    }),
  );
  put("updates", {
    id: "luna-first-update",
    campaign: "lunas-next-step",
    shelter: "little-paws",
    text: "Luna has settled into her foster home and had her initial consultation. This is a fictional example of a shelter update. No real invoice or payment has been verified.",
    label: "Shelter-reported",
    evidenceUrl: "",
    created: now(),
  });
  addUser(
    "shelter@demo.pawfund.test",
    randomBytes(32).toString("hex"),
    "shelter",
    "little-paws",
  );
}
const failure = (status, message) =>
  Object.assign(new Error(message), { status });
function text(value, name, max = 2000, required = true) {
  if (
    typeof value !== "string" ||
    value.length > max ||
    (required && !value.trim())
  )
    throw failure(400, `Please enter a valid ${name}.`);
  return value.trim();
}
function url(value) {
  if (!value) return "";
  let u;
  try {
    u = new URL(text(value, "HTTPS link", 1000));
  } catch {
    throw failure(400, "Enter a valid HTTPS link.");
  }
  if (u.protocol !== "https:" || u.username || u.password)
    throw failure(400, "Use a public HTTPS link.");
  return u.href;
}
function amount(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 100000000)
    throw failure(400, "Enter a valid peso amount.");
  return Math.round(n * 100) / 100;
}
function choice(v, values) {
  if (!values.includes(v)) throw failure(400, "Choose a valid status.");
  return v;
}
// Photos: uploaded /media/ images, or (for demo records only) a bundled demo illustration.
const demoImage = (n) =>
  /^[a-z]+(-[a-z0-9]+)*$/.test(n) && existsSync(resolve("public", n + ".svg"));
function photoList(value, allowDemo) {
  if (value === undefined) return undefined;
  let list = value;
  if (typeof list === "string") {
    try {
      list = JSON.parse(list || "[]");
    } catch {
      throw failure(400, "Choose valid photos.");
    }
  }
  if (!Array.isArray(list) || list.length > MAX_PHOTOS)
    throw failure(400, `Add up to ${MAX_PHOTOS} photos.`);
  return list.map((p) => {
    if (
      typeof p === "string" &&
      /^\/media\/[a-f0-9]{24}\.(png|jpg|webp)$/.test(p) &&
      existsSync(resolve(dir, "photos", p.slice(7)))
    )
      return p;
    if (allowDemo && typeof p === "string" && demoImage(p)) return p;
    throw failure(400, "Upload valid images.");
  });
}
const REF_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function giftRef() {
  let ref;
  do
    ref =
      "PF-" +
      Array.from(randomBytes(6), (b) => REF_CHARS[b % REF_CHARS.length]).join("");
  while (all("gifts").some((g) => g.ref === ref));
  return ref;
}
const publicGift = (g) => ({
  ref: g.ref,
  campaign: g.campaign,
  item: g.item,
  itemLabel: g.itemLabel,
  amount: g.amount,
  received: g.decided,
});
const tokenHash = (token) => createHash("sha256").update(token).digest("hex");
const publicShelter = ({ paymentPending, paymentReviewNote, ...s }) => s;
const publicUser = (u) =>
  u ? { id: u.id, email: u.email, role: u.role, shelter: u.shelter } : null;
const attempts = new Map();
function limit(req, scope, max = 20) {
  const key = req.socket.remoteAddress + scope;
  const value = attempts.get(key) || { n: 0, start: Date.now() };
  if (Date.now() - value.start > 900000) {
    value.n = 0;
    value.start = Date.now();
  }
  if (++value.n > max)
    throw failure(429, "Too many attempts. Please try again in 15 minutes.");
  attempts.set(key, value);
}
async function body(req) {
  let s = "";
  for await (const part of req) {
    s += part;
    if (s.length > 3000000) throw failure(413, "This submission is too large.");
  }
  try {
    const parsed = JSON.parse(s || "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      throw Error();
    return parsed;
  } catch {
    throw failure(400, "Invalid request.");
  }
}
function requireUser(u) {
  if (!u) throw failure(401, "Please sign in to continue.");
  return u;
}
function own(u, shelter) {
  requireUser(u);
  if (u.role !== "admin" && u.shelter !== shelter)
    throw failure(403, "This belongs to another shelter.");
}
const mime = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
};
const server = http.createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data:; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
  );
  const send = (status, data) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(data));
  };
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    if (path.startsWith("/media/") && req.method === "GET") {
      const name = path.slice(7);
      if (!/^[a-f0-9]{24}\.(png|jpg|webp)$/.test(name))
        throw failure(404, "Image not found.");
      const file = resolve(dir, "photos", name);
      if (!existsSync(file)) throw failure(404, "Image not found.");
      res.writeHead(200, {
        "Content-Type": name.endsWith("jpg")
          ? "image/jpeg"
          : name.endsWith("png")
            ? "image/png"
            : "image/webp",
        "Cache-Control": "public, max-age=86400",
      });
      return res.end(readFileSync(file));
    }
    if (!path.startsWith("/api/")) {
      if (req.method !== "GET" && req.method !== "HEAD")
        throw failure(405, "Method not allowed.");
      const file = path === "/" ? "index.html" : path.slice(1);
      const root = resolve("public");
      const full = resolve(root, file);
      if (!full.startsWith(root + "/") || !existsSync(full)) {
        if (extname(path)) throw failure(404, "Not found.");
        res.writeHead(200, { "Content-Type": "text/html" });
        return res.end(readFileSync(resolve(root, "index.html")));
      }
      res.writeHead(200, {
        "Content-Type": mime[extname(full)] || "application/octet-stream",
      });
      return res.end(readFileSync(full));
    }
    if (!["GET", "POST", "PATCH"].includes(req.method))
      throw failure(405, "Method not allowed.");
    if (req.method !== "GET") {
      if (
        req.headers.origin &&
        req.headers.origin !==
          `${req.socket.encrypted ? "https" : "http"}://${req.headers.host}` &&
        !(
          process.env.APP_ORIGIN &&
          req.headers.origin === process.env.APP_ORIGIN
        )
      )
        throw failure(403, "Request origin not allowed.");
      if (!req.headers["content-type"]?.startsWith("application/json"))
        throw failure(415, "Use JSON requests.");
    }
    const token = (req.headers.cookie || "").match(
      /(?:^|;\s*)paw_session=([a-f0-9]+)/,
    )?.[1];
    const session = token
      ? db
          .prepare("SELECT user_id FROM sessions WHERE token=? AND expires>?")
          .get(token, Date.now())
      : null;
    const user = session
      ? db.prepare("SELECT * FROM users WHERE id=?").get(session.user_id)
      : null;
    if (path === "/api/health") return send(200, { ok: true });
    if (path === "/api/me" && req.method === "GET")
      return send(200, { user: publicUser(user), demo });
    if (path === "/api/public" && req.method === "GET") {
      const shelters = all("shelters")
        .filter((s) => s.approved)
        .map(publicShelter);
      const ids = new Set(shelters.map((s) => s.id));
      const animals = all("animals").filter(
        (a) => ids.has(a.shelter) && a.published !== false,
      );
      const animalIds = new Set(animals.map((a) => a.id));
      const campaigns = all("campaigns").filter(
        (c) =>
          ids.has(c.shelter) &&
          c.published !== false &&
          (!c.animal || animalIds.has(c.animal)),
      );
      const campaignIds = new Set(campaigns.map((c) => c.id));
      return send(200, {
        demo,
        shelters,
        animals,
        campaigns,
        updates: all("updates").filter((u) => campaignIds.has(u.campaign)),
        gifts: all("gifts")
          .filter((g) => g.status === "Received" && campaignIds.has(g.campaign))
          .map(publicGift),
        ledger: all("ledger")
          .filter((l) => campaignIds.has(l.campaign))
          .sort((a, b) => b.created.localeCompare(a.created)),
      });
    }
    if (path === "/api/application-status" && req.method === "POST") {
      limit(req, "application-status", 60);
      const b = await body(req);
      if (typeof b.token !== "string" || !/^[a-f0-9]{64}$/.test(b.token))
        throw failure(
          404,
          "Application link not found. Check your private reference.",
        );
      const access = db
        .prepare(
          "SELECT application_id FROM application_access WHERE token_hash=?",
        )
        .get(tokenHash(b.token));
      const a = access ? get("applications", access.application_id) : null;
      if (!a)
        throw failure(
          404,
          "Application link not found. Check your private reference.",
        );
      if (b.action === "withdraw") {
        if (["Adopted", "Declined"].includes(a.status))
          throw failure(
            409,
            "This application is already closed. Contact the shelter for help.",
          );
        a.status = "Withdrawn";
        a.updated = now();
        put("applications", a);
        audit({ id: "applicant" }, "application.withdrawn", a.id);
      } else if (b.action && b.action !== "view")
        throw failure(400, "Unknown application action.");
      const animal = get("animals", a.animal);
      const shelter = get("shelters", a.shelter);
      return send(200, {
        id: a.id,
        animal: animal?.name || "Animal",
        image: animal?.image || "biscuit",
        shelter: shelter?.name || "Shelter",
        contact: shelter?.contact || "",
        status: a.status,
        created: a.created,
        updated: a.updated || a.created,
      });
    }

    if (
      ["/api/login", "/api/demo-login"].includes(path) &&
      req.method === "POST"
    ) {
      limit(req, "login");
      const b = await body(req);
      let u;
      if (path === "/api/demo-login") {
        if (!demo) throw failure(404, "Demo is disabled.");
        const role = choice(b.role || "shelter", ["shelter", "admin"]);
        const email =
          role === "admin"
            ? "admin@demo.pawfund.test"
            : "shelter@demo.pawfund.test";
        if (
          role === "admin" &&
          !db.prepare("SELECT id FROM users WHERE email=?").get(email)
        )
          addUser(email, randomBytes(32).toString("hex"), "admin");
        u = db.prepare("SELECT * FROM users WHERE email=?").get(email);
      } else {
        u = db
          .prepare("SELECT * FROM users WHERE email=?")
          .get(text(b.email, "email", 254).toLowerCase());
        if (!u || !matches(text(b.password, "password", 256), u.password))
          throw failure(401, "Email or password is incorrect.");
      }
      db.prepare("DELETE FROM sessions WHERE expires<?").run(Date.now());
      const t = randomBytes(32).toString("hex");
      db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
        t,
        u.id,
        Date.now() + 86400000,
      );
      res.setHeader(
        "Set-Cookie",
        `paw_session=${t}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400${production || process.env.COOKIE_SECURE === "true" ? "; Secure" : ""}`,
      );
      return send(200, { user: publicUser(u) });
    }
    if (path === "/api/logout" && req.method === "POST") {
      if (token) db.prepare("DELETE FROM sessions WHERE token=?").run(token);
      res.setHeader(
        "Set-Cookie",
        "paw_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0",
      );
      return send(200, { ok: true });
    }
    if (path === "/api/register" && req.method === "POST") {
      limit(req, "register", 5);
      const b = await body(req);
      const email = text(b.email, "email", 254).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        throw failure(400, "Enter a valid email.");
      const password = text(b.password, "password", 256);
      if (password.length < 12)
        throw failure(400, "Use at least 12 characters for your password.");
      if (db.prepare("SELECT id FROM users WHERE email=?").get(email))
        throw failure(409, "An account with that email already exists.");
      const s = {
        id: id(),
        name: text(b.name, "shelter name", 120),
        location: text(b.location, "city", 120),
        description: text(b.description, "shelter description", 2000),
        contact: "",
        approved: false,
        paymentUrl: "",
        paymentNote: "",
        demo,
      };
      db.exec("BEGIN");
      try {
        put("shelters", s);
        addUser(email, password, "shelter", s.id);
        db.exec("COMMIT");
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
      return send(201, {
        ok: true,
        message:
          "Account created. Sign in to prepare your shelter profile. An admin must approve it before it is public.",
      });
    }
    if (path === "/api/reports" && req.method === "POST") {
      limit(req, "reports", 5);
      const b = await body(req);
      const r = {
        id: id(),
        page: text(b.page, "page or shelter", 500),
        text: text(b.text, "concern", 3000),
        contact: text(b.contact ?? "", "contact", 180, false),
        created: now(),
        status: "Open",
      };
      put("reports", r);
      return send(201, { ok: true });
    }
    if (path === "/api/applications" && req.method === "POST") {
      limit(req, "apply", 10);
      const b = await body(req);
      const a = get("animals", b.animal);
      if (
        !a ||
        !get("shelters", a.shelter)?.approved ||
        a.published === false ||
        a.status !== "Open for adoption"
      )
        throw failure(400, "This animal is not accepting applications.");
      if (b.consent !== true || b.household !== true)
        throw failure(400, "Confirm household agreement and privacy consent.");
      const r = {
        id: id(),
        animal: a.id,
        shelter: a.shelter,
        name: text(b.name, "name", 120),
        contact: text(b.contact, "email or phone", 180),
        city: text(b.city, "city", 120),
        home: text(b.home, "home and pet experience", 3000),
        status: "Submitted",
        consentAt: now(),
        created: now(),
        demo,
      };
      const token = randomBytes(32).toString("hex");
      db.exec("BEGIN");
      try {
        put("applications", r);
        db.prepare("INSERT INTO application_access VALUES(?,?)").run(
          tokenHash(token),
          r.id,
        );
        db.exec("COMMIT");
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
      return send(201, {
        id: r.id,
        token,
        message:
          "Application received. The shelter will contact you; submitting does not guarantee adoption.",
      });
    }
    if (path === "/api/manage" && req.method === "GET") {
      requireUser(user);
      const filter = (r) => user.role === "admin" || r.shelter === user.shelter;
      return send(200, {
        shelters: all("shelters").filter(
          (s) => user.role === "admin" || s.id === user.shelter,
        ),
        animals: all("animals").filter(filter),
        campaigns: all("campaigns").filter(filter),
        updates: all("updates").filter(filter),
        ledger: all("ledger").filter(filter),
        gifts: all("gifts").filter(filter),
        applications: all("applications").filter(filter),
        reports: user.role === "admin" ? all("reports") : [],
      });
    }
    if (path === "/api/photos" && req.method === "POST") {
      requireUser(user);
      limit(req, "photos", 30);
      const b = await body(req);
      const data = Buffer.from(text(b.data, "image", 2900000), "base64");
      if (data.length > 2000000)
        throw failure(413, "Choose an image smaller than 2 MB.");
      let ext;
      if (
        data
          .subarray(0, 8)
          .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      )
        ext = "png";
      else if (data[0] === 255 && data[1] === 216 && data[2] === 255)
        ext = "jpg";
      else if (
        data.toString("ascii", 0, 4) === "RIFF" &&
        data.toString("ascii", 8, 12) === "WEBP"
      )
        ext = "webp";
      else throw failure(400, "Use a PNG, JPEG, or WebP image.");
      const name = id() + "." + ext;
      writeFileSync(resolve(dir, "photos", name), data);
      audit(user, "photo.uploaded", name);
      return send(201, { url: "/media/" + name });
    }
    if (path === "/api/account/password" && req.method === "POST") {
      requireUser(user);
      limit(req, "password", 10);
      const b = await body(req);
      if (user.email === "shelter@demo.pawfund.test")
        throw failure(
          403,
          "The shared demo account cannot change its password.",
        );
      if (!matches(text(b.current, "current password", 256), user.password))
        throw failure(400, "Current password is incorrect.");
      const password = text(b.password, "new password", 256);
      if (password.length < 12)
        throw failure(400, "Use at least 12 characters.");
      db.prepare("UPDATE users SET password=? WHERE id=?").run(
        hash(password),
        user.id,
      );
      db.prepare("DELETE FROM sessions WHERE user_id=? AND token<>?").run(
        user.id,
        token,
      );
      audit(user, "account.password-changed", user.id);
      return send(200, { ok: true });
    }
    if (/^\/api\/reports\/[^/]+$/.test(path) && req.method === "PATCH") {
      requireUser(user);
      if (user.role !== "admin")
        throw failure(403, "Only admins can review concerns.");
      const b = await body(req);
      const r = get("reports", path.split("/")[3]);
      if (!r) throw failure(404, "Report not found.");
      r.status = choice(b.status, ["Open", "Reviewing", "Resolved"]);
      r.notes = text(b.notes ?? r.notes ?? "", "review notes", 2000, false);
      r.updated = now();
      put("reports", r);
      audit(user, "report.reviewed", r.id);
      return send(200, r);
    }
    if (
      /^\/api\/shelters\/[^/]+\/payment-review$/.test(path) &&
      req.method === "PATCH"
    ) {
      requireUser(user);
      if (user.role !== "admin")
        throw failure(403, "Only admins can review payment destinations.");
      const b = await body(req);
      const shelter = get("shelters", path.split("/")[3]);
      if (!shelter?.paymentPending)
        throw failure(404, "No pending payment destination.");
      choice(b.decision, ["approve", "reject"]);
      if (b.decision === "approve") {
        shelter.paymentUrl = shelter.paymentPending.url;
        shelter.paymentNote = shelter.paymentPending.note;
        shelter.paymentReviewedAt = now();
      }
      shelter.paymentReviewNote = text(
        b.note ?? "",
        "review explanation",
        1000,
        false,
      );
      shelter.paymentPending = null;
      put("shelters", shelter);
      audit(user, "payment." + b.decision, shelter.id);
      return send(200, shelter);
    }
    // Choose-what-to-fund: a donor picks an item and gets a reference to put in their transfer note.
    // No donor details are collected; the money still goes straight to the shelter.
    if (path === "/api/gifts" && req.method === "POST") {
      limit(req, "gifts", 30);
      const b = await body(req);
      const c = get("campaigns", String(b.campaign || ""));
      const s = c && get("shelters", c.shelter);
      const animalOk = !c?.animal || get("animals", c.animal)?.published !== false;
      if (!c || !s?.approved || c.published === false || c.closed || !animalOk)
        throw failure(400, "This care request isn’t accepting gifts right now.");
      const item = b.item ? costItems(c.costs).find((i) => i.id === b.item) : null;
      if (b.item && !item) throw failure(400, "Choose one of the listed items.");
      const value = amount(b.amount);
      if (value < MIN_GIFT)
        throw failure(400, `The smallest gift is ₱${MIN_GIFT}.`);
      const g = {
        id: id(),
        ref: giftRef(),
        campaign: c.id,
        shelter: c.shelter,
        item: item?.id || "",
        itemLabel: item?.label || "Wherever it’s needed most",
        amount: value,
        status: "Pledged",
        created: now(),
        demo: Boolean(c.demo),
      };
      put("gifts", g);
      return send(201, { ref: g.ref, amount: g.amount, itemLabel: g.itemLabel, created: g.created });
    }
    if (path === "/api/gift-status" && req.method === "POST") {
      limit(req, "gift-status", 60);
      const b = await body(req);
      const ref = String(b.ref || "").trim().toUpperCase();
      const g = all("gifts").find((x) => x.ref === ref);
      if (!g) throw failure(404, "No gift has that reference. Check the spelling, including the PF- at the start.");
      return send(200, { ...publicGift(g), status: g.status, created: g.created });
    }
    const giftMatch = path.match(/^\/api\/gifts\/([a-f0-9]{24})$/);
    if (giftMatch && req.method === "PATCH") {
      requireUser(user);
      const g = get("gifts", giftMatch[1]);
      if (!g) throw failure(404, "Gift not found.");
      own(user, g.shelter);
      const b = await body(req);
      const status = choice(b.status, ["Received", "Not received"]);
      if (g.status !== "Pledged")
        throw failure(409, "This gift has already been marked.");
      db.exec("BEGIN");
      try {
        g.status = status;
        g.decided = now();
        if (status === "Received") {
          // A received gift raises the reported total and lands in the funding record.
          const c = get("campaigns", g.campaign);
          const previous = c.reported || 0;
          c.reported = Math.round((previous + g.amount) * 100) / 100;
          c.reportedAt = g.decided;
          put("campaigns", c);
          put("ledger", {
            id: id(),
            campaign: c.id,
            shelter: c.shelter,
            previous,
            reported: c.reported,
            change: g.amount,
            note: `Gift ${g.ref} for ${g.itemLabel}`,
            gift: g.id,
            item: g.item,
            created: g.decided,
          });
        }
        put("gifts", g);
        audit(user, "gift." + (status === "Received" ? "received" : "not-received"), g.id);
        db.exec("COMMIT");
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
      return send(200, g);
    }
    if (path.startsWith("/api/") && ["POST", "PATCH"].includes(req.method)) {
      requireUser(user);
      const b = await body(req);
      const [, , kind, key] = path.split("/");
      if (kind === "shelters" && key && req.method === "PATCH") {
        const s = get(kind, key);
        if (!s) throw failure(404, "Shelter not found.");
        own(user, s.id);
        if ("approved" in b) {
          if (user.role !== "admin")
            throw failure(403, "Only an admin can approve shelters.");
          s.approved = Boolean(b.approved);
        }
        for (const k of ["name", "location", "description", "contact"])
          if (k in b)
            s[k] = text(
              b[k],
              k,
              k === "description" ? 2000 : 500,
              k === "name" || k === "location",
            );
        if ("paymentUrl" in b || "paymentNote" in b) {
          const nextUrl = "paymentUrl" in b ? url(b.paymentUrl) : s.paymentUrl;
          const nextNote =
            "paymentNote" in b
              ? text(b.paymentNote, "payment instructions", 500, false)
              : s.paymentNote;
          if (s.demo && nextUrl)
            throw failure(
              400,
              "Real donation links are disabled on fictional demo shelters.",
            );
          if (nextUrl !== s.paymentUrl || nextNote !== s.paymentNote) {
            if (!nextUrl || user.role === "admin") {
              s.paymentUrl = nextUrl;
              s.paymentNote = nextNote;
              s.paymentPending = null;
              s.paymentReviewedAt = now();
            } else
              s.paymentPending = {
                url: nextUrl,
                note: nextNote,
                requestedAt: now(),
              };
          }
        }
        put(kind, s);
        audit(user, "shelter.updated", s.id);
        return send(200, s);
      }
      if (kind === "applications" && key && req.method === "PATCH") {
        const a = get(kind, key);
        if (!a) throw failure(404, "Application not found.");
        own(user, a.shelter);
        if (a.status === "Withdrawn" && b.status !== "Withdrawn")
          throw failure(409, "The applicant withdrew this application.");
        a.status = choice(b.status, APPLICATION_STATUSES);
        if (
          a.status === "Adopted" &&
          all("applications").some(
            (x) =>
              x.animal === a.animal && x.id !== a.id && x.status === "Adopted",
          )
        )
          throw failure(
            409,
            "Another adoption has already been recorded for this animal.",
          );
        a.updated = now();
        if (a.status === "Adopted" && !a.followUpDue)
          a.followUpDue = new Date(Date.now() + 14 * 86400000).toISOString();
        if ("followUpNotes" in b)
          a.followUpNotes = text(
            b.followUpNotes,
            "follow-up notes",
            2000,
            false,
          );
        if ("followUpComplete" in b)
          a.followUpComplete = Boolean(b.followUpComplete);
        db.exec("BEGIN");
        try {
          put(kind, a);
          if (a.status === "Adopted") {
            const animal = get("animals", a.animal);
            animal.status = "Adopted";
            put("animals", animal);
          }
          audit(user, "application.status", a.id);
          db.exec("COMMIT");
        } catch (e) {
          db.exec("ROLLBACK");
          throw e;
        }
        return send(200, a);
      }
      if (["animals", "campaigns", "updates"].includes(kind)) {
        const existing = key ? get(kind, key) : null;
        if (key && !existing) throw failure(404, "Record not found.");
        const shelter =
          existing?.shelter ||
          b.shelter ||
          (kind === "updates" ? get("campaigns", b.campaign)?.shelter : null) ||
          user.shelter;
        own(user, shelter);
        if (!get("shelters", shelter)) throw failure(400, "Shelter not found.");
        let r = {
          ...existing,
          id: existing?.id || id(),
          shelter,
          demo: get("shelters", shelter).demo,
          created: existing?.created || now(),
        };
        let ledgerEntry = null;
        if ("published" in b && typeof b.published !== "boolean")
          throw failure(400, "Choose a valid publication setting.");
        if (kind !== "updates")
          r.published = b.published ?? r.published ?? true;
        if (kind === "animals") {
          for (const k of ["name", "age", "temperament", "story", "needs"])
            r[k] = text(
              b[k] ?? r[k],
              k,
              k === "story" || k === "needs" ? 3000 : 180,
            );
          r.species = choice(b.species ?? r.species, ["Dog", "Cat"]);
          r.sex = choice(b.sex ?? r.sex, ["Female", "Male", "Unknown"]);
          r.status = choice(b.status ?? r.status, ANIMAL_STATUSES);
          r.image = r.image || (r.species === "Cat" ? "milo" : "biscuit");
          if (b.image) {
            if (
              !/^\/media\/[a-f0-9]{24}\.(png|jpg|webp)$/.test(b.image) ||
              !existsSync(resolve(dir, "photos", b.image.slice(7)))
            )
              throw failure(400, "Upload a valid animal image.");
            r.image = b.image;
          }
          const photos = photoList(b.photos, r.demo);
          if (photos) {
            r.photos = photos;
            if (!photos.length) r.image = r.species === "Cat" ? "milo" : "biscuit";
          } else if (b.image)
            r.photos = [b.image, ...(r.photos || []).filter((p) => p !== b.image)].slice(0, MAX_PHOTOS);
          if (r.photos?.length) r.image = r.photos[0];
        }
        if (kind === "campaigns") {
          for (const k of ["title", "description", "costs", "unusedPolicy"])
            r[k] = text(b[k] ?? r[k], k, 3000);
          r.category = choice(b.category ?? r.category, CATEGORIES);
          r.target = amount(b.target ?? r.target);
          if (r.target === 0)
            throw failure(400, "Target must be greater than zero.");
          const previous = existing?.reported ?? 0;
          const reported = amount(b.reported ?? r.reported ?? 0);
          if (!r.reportedAt || reported !== r.reported) r.reportedAt = now();
          r.reported = reported;
          // Funding record: every change to the reported total is kept as a dated,
          // append-only entry. Corrections show up as new entries, never as edits.
          if (reported !== previous)
            ledgerEntry = {
              id: id(),
              campaign: r.id,
              shelter: r.shelter,
              previous,
              reported,
              change: Math.round((reported - previous) * 100) / 100,
              note: text(b.reportNote ?? "", "funding note", 200, false),
              created: r.reportedAt,
            };
          r.stage = choice(b.stage ?? r.stage ?? "Requested", CARE_STAGES);
          r.closed = Boolean(b.closed ?? r.closed ?? false);
          r.animal = b.animal ?? r.animal ?? "";
          if (r.animal && get("animals", r.animal)?.shelter !== shelter)
            throw failure(400, "Choose an animal from this shelter.");
          r.image = get("animals", r.animal)?.image || "biscuit";
        }
        if (kind === "updates") {
          if (existing)
            throw failure(
              405,
              "Updates are append-only. Add a dated correction instead.",
            );
          const c = get("campaigns", b.campaign);
          if (!c || c.shelter !== shelter)
            throw failure(400, "Choose a campaign from this shelter.");
          r.campaign = c.id;
          r.text = text(b.text, "update", 4000);
          r.evidenceUrl = url(b.evidenceUrl);
          r.label = choice(b.label, [
            "Shelter-reported",
            "Receipt attached",
            "Provider-confirmed",
          ]);
          r.photos = photoList(b.photos, false) || [];
          if (r.photos.length && b.redacted !== true && b.redacted !== "on")
            throw failure(400, "Confirm you have covered names, addresses and account numbers in the photos.");
          r.item = b.item
            ? choice(b.item, costItems(c.costs).map((i) => i.id))
            : "";
          if (r.label === "Receipt attached" && !r.evidenceUrl && !r.photos.length)
            throw failure(400, "Add a redacted receipt photo or evidence link.");
          if (r.label === "Provider-confirmed" && user.role !== "admin")
            throw failure(
              403,
              "An admin must independently confirm the provider before assigning this label.",
            );
        }
        db.exec("BEGIN");
        try {
          put(kind, r);
          audit(user, kind + "." + (existing ? "updated" : "created"), r.id);
          if (ledgerEntry) {
            put("ledger", ledgerEntry);
            audit(user, "ledger.created", ledgerEntry.id);
          }
          db.exec("COMMIT");
        } catch (e) {
          db.exec("ROLLBACK");
          throw e;
        }
        return send(existing ? 200 : 201, r);
      }
    }
    throw failure(404, "Not found.");
  } catch (e) {
    if (!e.status) console.error(e);
    send(
      e.status || 500,
      e.status
        ? { error: e.message }
        : { error: "Something went wrong. Please try again." },
    );
  }
});
server.listen(
  Number(process.env.PORT || 3000),
  process.env.HOST || "127.0.0.1",
  () =>
    console.log(
      `PAWFUND Me listening on port ${process.env.PORT || 3000}. Demo: ${demo}. Database: ${dir}`,
    ),
);
