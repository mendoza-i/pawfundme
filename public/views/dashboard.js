import {
  esc,
  money,
  date,
  mascotMark,
  arrow,
  link,
  field,
  area,
  select,
  formEnd,
} from "../ui.js";
import {
  ANIMAL_STATUSES,
  APPLICATION_STATUSES,
  CARE_STAGES,
  CATEGORIES,
  costItems,
  SHELTER_PHOTOS,
  MAP_PRECISION,
} from "../config.js";
import { photoPicker, photosOf, giftsTab } from "./proof.js";
import { verificationTab, verificationBanner, verificationState, adminVerifications } from "./verify.js";

const tabs = [
  ["overview", "Your overview", "home"],
  ["animals", "Animals", "paw"],
  ["campaigns", "Care requests", "heart"],
  ["updates", "Care updates", "note"],
  ["gifts", "Gifts", "gift"],
  ["applications", "Applications", "mail"],
  ["settings", "Shelter settings", "settings"],
];
const icon = (paths) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const icons = {
  home: icon('<path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8"/>'),
  paw: icon(
    '<path d="M8 15c-4 6 1 7 4 5 3 2 8 1 4-5-2-4-6-4-8 0Z"/><ellipse cx="8" cy="7" rx="2" ry="3"/><ellipse cx="16" cy="7" rx="2" ry="3"/><ellipse cx="3" cy="12" rx="1.5" ry="2"/><ellipse cx="21" cy="12" rx="1.5" ry="2"/>',
  ),
  heart: icon(
    '<path d="M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-5 5 3 11 8 15 5-4 13-10 8-15Z"/>',
  ),
  note: icon(
    '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  ),
  mail: icon(
    '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
  ),
  settings: icon(
    '<path d="M5 6h14M5 12h14M5 18h14"/><circle cx="9" cy="6" r="2" fill="var(--cream)"/><circle cx="15" cy="12" r="2" fill="var(--cream)"/><circle cx="10" cy="18" r="2" fill="var(--cream)"/>',
  ),
  gift: icon(
    '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1s6 1 6 1Zm0 0c2-4 6-4 6-1s-6 1-6 1Z"/>',
  ),
  shield: icon('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6Z"/><path d="m9 12 2 2 4-4"/>'),
  review: icon(
    '<path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6Z"/><path d="m8 12 3 3 5-6"/>',
  ),
};
export function dashboard(state) {
  const all = state.manage;
  if (!all) return '<div class="loading">Loading your shelter…</div>';
  const admin = state.user.role === "admin";
  const s =
    all.shelters.find((s) => s.id === state.activeShelter) || all.shelters[0];
  const m = admin
    ? {
        ...all,
        animals: all.animals.filter((a) => a.shelter === s?.id),
        campaigns: all.campaigns.filter((a) => a.shelter === s?.id),
        updates: all.updates.filter((a) => a.shelter === s?.id),
        applications: all.applications.filter((a) => a.shelter === s?.id),
        gifts: (all.gifts || []).filter((a) => a.shelter === s?.id),
      }
    : all;
  const nav = [
    ...tabs,
    ...(admin ? [["review", "Platform review", "review"]] : [["verification", "Verification", "shield"]]),
  ];
  if (!nav.some((t) => t[0] === state.tab)) state.tab = "overview";
  return `<div class="workspace"><aside class="workspace-nav"><div class="workspace-brand">${mascotMark}<div><b>${admin ? "The kindness desk" : "Your shelter desk"}</b><span>${esc(s?.name || "PAWFUND Me")}</span></div></div><nav aria-label="Shelter workspace">${nav.map(([key, label, icon]) => `<button class="workspace-link ${state.tab === key ? "selected" : ""}" data-tab="${key}" ${state.tab === key ? 'aria-current="page"' : ""}><span class="nav-symbol" aria-hidden="true">${icons[icon]}</span>${label}${key === "applications" && m.applications.some((a) => a.status === "Submitted") ? `<span class="nav-count">${m.applications.filter((a) => a.status === "Submitted").length}</span>` : ""}${key === "verification" && !["current", "review"].includes(verificationState(s, m.verifications).key) ? '<span class="nav-count" aria-label="needs attention">!</span>' : ""}${key === "review" && (all.verifications || []).some((v) => v.status === "Submitted") ? `<span class="nav-count">${all.verifications.filter((v) => v.status === "Submitted").length}</span>` : ""}${key === "gifts" && (m.gifts || []).some((g) => g.status === "Pledged") ? `<span class="nav-count">${m.gifts.filter((g) => g.status === "Pledged").length}</span>` : ""}</button>`).join("")}</nav><div class="workspace-bottom">${s?.approved ? link("/shelter/" + s.id, "View public shelter " + arrow, "text-link") : "<p>Your profile will be public after approval.</p>"}<button id="logout" class="text-button">Sign out</button></div></aside><section class="workspace-main"><div class="workspace-heading"><div><span class="eyebrow">${admin ? "PLATFORM & SHELTER MANAGEMENT" : "A LITTLE CARE BEHIND THE SCENES"}</span><h1>${state.tab === "overview" ? "Good things <em>happen here.</em>" : esc(nav.find((t) => t[0] === state.tab)?.[1])}</h1><p>${state.tab === "overview" ? "A small team. A whole lot of heart. Here’s what needs your care." : "Every little detail helps someone take the next step."}</p></div><span class="workspace-badge">${admin ? "Admin" : "Shelter"} workspace</span></div>${
    admin
      ? select(
          "Manage shelter",
          "adminShelter",
          all.shelters.map((x) => [x.id, x.name]),
          s?.id,
        )
      : ""
  }${s && !admin && state.tab !== "verification" ? verificationBanner(s, m.verifications) : ""}${body(state, m, s, all)}</section></div>`;
}
function body(state, m, s, all) {
  const admin = state.user.role === "admin";
  if (state.tab === "overview") {
    const pending = m.applications.filter((a) => a.status === "Submitted");
    const follows = m.applications.filter(
      (a) => a.followUpDue && !a.followUpComplete,
    );
    return `<div class="stats-grid">${[
      [
        m.animals.filter((a) => a.status !== "Adopted").length,
        "little lives in your care",
      ],
      [
        m.campaigns.filter((c) => !c.closed && c.published !== false).length,
        "open care requests",
      ],
      [pending.length, "applications to review"],
    ]
      .map(
        ([n, l]) =>
          `<div class="stat"><strong>${n}</strong><span>${l}</span></div>`,
      )
      .join(
        "",
      )}</div><div class="workspace-welcome"><div><span class="eyebrow">ONE GOOD THING AT A TIME</span><h2>A little update.<br>A lot of reassurance.</h2><p>Share a care update, welcome a new applicant, or introduce an animal waiting for a home.</p><button class="button" data-tab="updates">Share an update ${arrow}</button></div><img src="/mascot.png?v=1.1.3" alt="" width="180" height="180"></div><div class="workspace-two"><section class="desk-panel"><div class="row"><h2>Next little steps</h2><span class="tag">Your checklist</span></div><div class="task-row"><span class="task-icon">♡</span><div><b>${pending.length ? "Say hello to an applicant" : "Ready for a new hello"}</b><p>${pending.length ? `${pending.length} application${pending.length === 1 ? "" : "s"} waiting for a first review.` : "New adoption applications will appear here."}</p></div><button class="text-button" data-tab="applications">Open ${arrow}</button></div><div class="task-row"><span class="task-icon lavender">✓</span><div><b>${follows.length} adoption follow-up${follows.length === 1 ? "" : "s"}</b><p>${follows.length ? "A new home deserves a friendly check-in." : "Your completed follow-ups will stay recorded privately."}</p></div><button class="text-button" data-tab="applications">Review ${arrow}</button></div><div class="task-row"><span class="task-icon peach">≡</span><div><b>Keep your care record growing</b><p>${m.updates.length} dated update${m.updates.length === 1 ? "" : "s"} shared by your shelter.</p></div><button class="text-button" data-tab="updates">Update ${arrow}</button></div></section><section class="desk-panel"><h2>In your care</h2>${
      m.animals
        .slice(0, 3)
        .map(
          (a) =>
            `<div class="mini-animal"><img src="${a.image?.startsWith("/media/") ? esc(a.image) : "/" + esc(a.image || "biscuit") + ".svg"}" alt=""><div><b>${esc(a.name)}</b><span>${esc(a.status)} ${a.published === false ? "· Draft" : ""}</span></div><span class="tag">${esc(a.species)}</span></div>`,
        )
        .join("") ||
      '<div class="empty">Introduce your first animal to get started.</div>'
    }<button class="text-link text-button" data-tab="animals">Manage your animals ${arrow}</button></section></div>`;
  }
  if (state.tab === "animals")
    return `<div class="section-label"><p>Add a little personality, a care story, and the kind of home that fits.</p><span class="tag">${m.animals.length} animals</span></div><div class="editor-grid">${animalForm()}<div class="existing-list"><h2>Your animal profiles</h2>${m.animals.map((a) => `<details><summary><span>${esc(a.name)}</span><small>${esc(a.status)} · ${a.published === false ? "Draft" : "Published"}</small></summary>${animalForm(a)}</details>`).join("") || '<div class="empty">Your first profile starts on the left.</div>'}</div></div>`;
  if (state.tab === "campaigns")
    return `<div class="section-label"><p>Make each need specific. Explain the cost and what happens if plans change.</p><span class="tag">${m.campaigns.length} requests</span></div><div class="editor-grid">${campaignForm({}, m)}<div class="existing-list"><h2>Your care requests</h2>${m.campaigns.map((c) => `<details><summary><span>${esc(c.title)}</span><small>${money(c.reported)} reported · ${c.published === false ? "Draft" : c.closed ? "Closed" : "Open"}</small></summary>${campaignForm(c, m)}</details>`).join("") || '<div class="empty">No care requests yet.</div>'}</div></div>`;
  if (state.tab === "updates")
    return `<div class="editor-grid">${
      m.campaigns.length
        ? `<form class="editor" data-kind="updates"><h2>A little update</h2><p>Care updates stay in the record. Add a new dated correction if something changes.</p>${select(
            "Care request",
            "campaign",
            m.campaigns.map((c) => [c.id, c.title]),
          )}${select("Evidence label", "label", ["Shelter-reported", "Receipt attached", ...(admin ? ["Provider-confirmed"] : [])])}<label>What this update is for (optional)<select name="item" aria-label="What this update is for"><option value="">The whole care request</option>${m.campaigns
            .map(
              (c) =>
                `<optgroup label="${esc(c.title)}" data-campaign="${esc(c.id)}">${costItems(c.costs)
                  .map((i) => `<option value="${esc(i.id)}">${esc(i.label)}</option>`)
                  .join("")}</optgroup>`,
            )
            .join("")}</select></label><p class="fine">Choose the item from the cost breakdown, like Dry food, so gifts for it show “Receipt posted”.</p>${area("Update", "text", "", 'required maxlength="4000"')}${photoPicker("photos", [], { label: "Receipts, vet records or photos (optional)", hint: "Photos appear in Receipts & records at the end of the care request and animal pages." })}<label class="check"><input type="checkbox" name="redacted"> I covered names, home addresses, phone numbers and account numbers in these photos.</label>${field("Public HTTPS link to redacted evidence (optional)", "evidenceUrl", "url", "", 'maxlength="1000"')}<p class="fine">Provider confirmations require an independent check by a platform admin.</p>${formEnd("Post dated update")}</form>`
        : '<div class="empty">Create a care request before posting its first update.<button class="button" data-tab="campaigns">Create a request</button></div>'
    }<div class="existing-list"><h2>Your update history</h2>${
      m.updates
        .slice()
        .sort((a, b) => b.created.localeCompare(a.created))
        .map(
          (u) =>
            `<article class="application"><div class="row"><span class="tag">${esc(u.label)}</span><time>${date(u.created)}</time></div><h3>${esc(m.campaigns.find((c) => c.id === u.campaign)?.title)}</h3><p class="preline">${esc(u.text)}</p>${u.evidenceUrl ? `<a href="${esc(u.evidenceUrl)}" target="_blank" rel="noopener noreferrer" class="text-link">View evidence ${arrow}</a>` : ""}</article>`,
        )
        .join("") ||
      '<p class="empty">Your first care update will appear here.</p>'
    }</div></div>`;
  if (state.tab === "gifts") return giftsTab(m);
  if (state.tab === "verification" && !admin) return verificationTab(m, s);
  if (state.tab === "applications") {
    const filter = state.applicationFilter || "All";
    const list = m.applications
      .filter((a) => filter === "All" || a.status === filter)
      .sort((a, b) => b.created.localeCompare(a.created));
    return `<div class="gentle-note">Private to your shelter. Assess the home, arrange a conversation, and follow up. Donations never buy adoption priority.</div><div class="workspace-filter">${select("Application status", "applicationFilter", ["All", ...APPLICATION_STATUSES], filter)}<span>${list.length} application${list.length === 1 ? "" : "s"}</span></div>${list.map((a) => `<article class="application"><div class="row"><div><span class="eyebrow">${date(a.created)}</span><h3>${esc(a.name)} → ${esc(m.animals.find((x) => x.id === a.animal)?.name || "Animal")}</h3></div><span class="tag">${esc(a.status)}</span></div><p>${esc(a.city)} · ${esc(a.contact)}</p><p class="preline">${esc(a.home)}</p><small>Household agreement and privacy consent recorded ${date(a.consentAt)}</small><form class="application-status" data-id="${a.id}">${select("Review status", "status", a.status === "Withdrawn" ? ["Withdrawn"] : APPLICATION_STATUSES, a.status)}${area("Private follow-up notes", "followUpNotes", a.followUpNotes || "", 'maxlength="2000"')}${a.followUpDue ? `<div class="gentle-note">Follow up by ${date(a.followUpDue)}. Contact the adopter privately.<label class="check"><input type="checkbox" name="followUpComplete" ${a.followUpComplete ? "checked" : ""}> Follow-up completed</label></div>` : ""}${formEnd("Save review status")}</form></article>`).join("") || '<div class="empty"><span class="empty-heart">♡</span><h2>No applications here yet.</h2><p>Make sure your animal profiles are published and share their pages.</p></div>'}`;
  }
  if (state.tab === "settings")
    return `${s ? `<form class="editor" data-kind="shelters" data-id="${s.id}"><span class="eyebrow">YOUR PUBLIC PROFILE</span><h2>Make your shelter feel like you.</h2>${field("Shelter name", "name", "text", s.name, 'required maxlength="120"')}${field("City", "location", "text", s.location, 'required maxlength="120"')}${area("About your shelter", "description", s.description, 'required maxlength="2000"')}${field("Public shelter contact (email, phone, or Facebook page)", "contact", "text", s.contact, 'maxlength="500"')}<div class="form-grid">${field("Facebook page (optional)", "facebook", "url", s.facebook || "", 'maxlength="1000" placeholder="https://www.facebook.com/yourshelter"')}${field("Year you started rescuing", "founded", "number", s.founded || "", 'min="1900" max="2100"')}</div>${field("Visiting information (optional)", "visiting", "text", s.visiting || "", 'maxlength="300" placeholder="Visits by appointment, Saturdays 9 am to 12 noon"')}<hr><h3>Photos on your profile</h3>${photoPicker("logo", s.logo ? [s.logo] : [], { label: "Profile picture or logo", hint: "Shown in a circle next to your name.", max: 1 })}${photoPicker("photos", s.photos || [], { label: "Shelter photos (the first one is your cover photo)", hint: "Show the building or house, the animal areas, and your team at work. Never post IDs or documents here: these photos are public.", max: SHELTER_PHOTOS })}<hr><h3>Location</h3><p class="fine">In Google Maps, long-press your shelter’s spot, then copy the numbers that appear (like 14.6516, 121.0493) or the full link from your browser’s address bar. Short share links (maps.app.goo.gl) can’t be read.</p>${field("Coordinates or Google Maps link", "mapInput", "text", s.lat != null ? `${s.lat}, ${s.lng}` : "", 'maxlength="2000" placeholder="14.6516, 121.0493"')}<fieldset class="map-precision"><legend>What visitors see</legend>${MAP_PRECISION.map(([k, l]) => `<label class="check"><input type="radio" name="mapPrecision" value="${k}" ${(s.mapPrecision || "area") === k ? "checked" : ""}> ${esc(l)}</label>`).join("")}</fieldset><hr><h3>Direct shelter support</h3><p>New payment destinations are reviewed by a platform admin before appearing publicly.</p>${field("Direct donation link (HTTPS)", "paymentUrl", "url", s.paymentPending?.url ?? s.paymentUrl, 'maxlength="1000" ' + (s.demo ? "disabled" : ""))}${area("Account name and payment instructions", "paymentNote", s.paymentPending?.note ?? s.paymentNote, 'maxlength="500"')}${s.paymentPending ? '<div class="gentle-note">Payment change awaiting review. Your existing approved destination stays active until the new one is approved.</div>' : ""}${s.paymentReviewNote ? `<div class="gentle-note">Admin review: ${esc(s.paymentReviewNote)}</div>` : ""}<p class="fine">${s.demo ? "Fictional demo shelters cannot receive real donations." : "Use an account authorized by your payment provider. Review your account details carefully before submitting."}</p>${formEnd("Save shelter profile")}</form>` : ""}<form id="password-form" class="editor account-editor"><span class="eyebrow">YOUR ACCOUNT</span><h2>Keep your account yours.</h2><p>Signed in as ${esc(state.user.email)}. Changing your password signs out your other sessions.</p>${field("Current password", "current", "password", "", 'required autocomplete="current-password" maxlength="256"')}${field("New password (at least 12 characters)", "password", "password", "", 'required minlength="12" maxlength="256" autocomplete="new-password"')}${formEnd("Update password")}</form>`;
  if (state.tab === "review" && admin) return review(all);
  return "";
}
function animalForm(a = {}) {
  return `<form class="editor" data-kind="animals" data-id="${a.id || ""}"><span class="eyebrow">A LITTLE INTRODUCTION</span><h2>${a.id ? "Edit " + esc(a.name) : "Meet someone new."}</h2>${field("Name", "name", "text", a.name, 'required maxlength="180"')}<div class="form-grid">${select("Species", "species", ["Dog", "Cat"], a.species)}${select("Sex", "sex", ["Female", "Male", "Unknown"], a.sex)}${field("Approximate age", "age", "text", a.age, 'required maxlength="180"')}${select("Status", "status", ANIMAL_STATUSES, a.status)}</div>${photoPicker("photos", a.id ? photosOf(a).filter((p) => p.startsWith("/media/") || a.demo) : [], { label: "Photos (the first one is the cover)", hint: "Use photos you have permission to publish, and remove location data first. Donors swipe through them like a slideshow. We use an illustration if you add none." })}${field("Personality", "temperament", "text", a.temperament, 'required maxlength="180"')}${area("Their story", "story", a.story, 'required maxlength="3000"')}${area("Care needs / suitable home", "needs", a.needs, 'required maxlength="3000"')}<label class="check"><input type="checkbox" name="published" ${a.published !== false ? "checked" : ""}> Publish this profile when my shelter is approved</label>${formEnd(a.id ? "Save changes" : "Add animal")}</form>`;
}
function campaignForm(c = {}, m) {
  return `<form class="editor" data-kind="campaigns" data-id="${c.id || ""}"><span class="eyebrow">A CLEAR REQUEST FOR CARE</span><h2>${c.id ? "Edit care request" : "A little help starts here."}</h2>${field("Title", "title", "text", c.title, 'required maxlength="3000"')}${area("Description", "description", c.description, 'required maxlength="3000"')}<div class="form-grid">${select("Category", "category", CATEGORIES, c.category)}${select("Animal (optional)", "animal", [["", "Shelter-wide need"], ...m.animals.map((a) => [a.id, a.name])], c.animal)}${field("Target (PHP)", "target", "number", c.target ?? "", 'required min="1" max="100000000" step="0.01"')}${field("Shelter-reported total (PHP)", "reported", "number", c.reported || 0, 'required min="0" max="100000000" step="0.01"')}</div>${field("What changed in the reported total? (optional, shown publicly in the funding record)", "reportNote", "text", "", 'maxlength="200" placeholder="For example, GCash transfers received this week"')}${area("Cost breakdown", "costs", c.costs, 'required maxlength="3000"')}${area("What happens to unused funds or if plans change?", "unusedPolicy", c.unusedPolicy, 'required maxlength="3000"')}${select("Shelter-reported stage", "stage", CARE_STAGES, c.stage)}<label class="check"><input type="checkbox" name="published" ${c.published !== false ? "checked" : ""}> Publish this request when my shelter is approved</label><label class="check"><input type="checkbox" name="closed" ${c.closed ? "checked" : ""}> Close this funding request</label>${formEnd(c.id ? "Save request" : "Publish request")}</form>`;
}
function review(all) {
  return `${adminVerifications(all)}<section class="desk-panel spaced"><h2>Payment destinations</h2><p>Confirm the account belongs to the shelter before making a new destination public.</p>${
    all.shelters
      .filter((s) => s.paymentPending)
      .map(
        (s) =>
          `<form class="payment-review application" data-id="${s.id}"><h3>${esc(s.name)}</h3><p class="preline">${esc(s.paymentPending.note)}</p><a href="${esc(s.paymentPending.url)}" target="_blank" rel="noopener noreferrer" class="text-link">Inspect requested payment destination ${arrow}</a>${select(
            "Decision",
            "decision",
            [
              ["approve", "Approve after checking ownership"],
              ["reject", "Reject change"],
            ],
            "reject",
          )}${area("Review explanation", "note", "", 'maxlength="1000"')}${formEnd("Save payment decision")}</form>`,
      )
      .join("") ||
    '<div class="empty">No payment destinations awaiting review.</div>'
  }</section><section class="desk-panel spaced"><h2>Reported concerns</h2>${
    all.reports
      .slice()
      .sort((a, b) => b.created.localeCompare(a.created))
      .map(
        (r) =>
          `<form class="report-review application" data-id="${r.id}"><div class="row"><h3>${esc(r.page)}</h3><span class="tag">${esc(r.status)}</span></div><p class="preline">${esc(r.text)}</p><p>${esc(r.contact || "No follow-up contact provided")}</p><small>${date(r.created)}</small>${select("Report status", "status", ["Open", "Reviewing", "Resolved"], r.status)}${area("Private review notes", "notes", r.notes || "", 'maxlength="2000"')}${formEnd("Save report review")}</form>`,
      )
      .join("") || '<div class="empty">No concerns reported.</div>'
  }</section>`;
}
