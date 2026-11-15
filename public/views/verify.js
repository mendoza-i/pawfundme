// Shelter verification: a strict check before a shelter goes public, repeated every year.
// Shelters submit documents, ID and facility photos; a reviewer ticks every check, calls the
// vet and does a video walk-through before approving. Files are private to reviewers.
import { esc, date, link, arrow, field, area, select } from "../ui.js";
import {
  VERIFICATION_DOCUMENTS,
  VERIFICATION_FILES,
  VERIFICATION_CHECKS,
  RENEWAL_WINDOW_DAYS,
  ID_TYPES,
} from "../config.js";

const DAY = 86400000;
const daysLeft = (iso) => Math.ceil((Date.parse(iso) - Date.now()) / DAY);

// One place decides where a shelter stands, so the banner, tab and badge always agree.
export function verificationState(s, verifications = []) {
  const latest = verifications.find((v) => v.shelter === s?.id);
  if (!s) return { key: "none" };
  if (latest?.status === "Submitted") return { key: "review", latest };
  if (s.verifiedUntil) {
    const left = daysLeft(s.verifiedUntil);
    if (left <= 0) return { key: "expired", latest, left };
    if (left <= RENEWAL_WINDOW_DAYS) return { key: s.legacyGrace ? "grace" : "due", latest, left };
    return { key: "current", latest, left };
  }
  return { key: latest?.status === "Changes requested" ? "changes" : latest?.status === "Declined" ? "declined" : "new", latest };
}
const canApply = (st) => !["review", "current"].includes(st.key);

export function verificationBanner(s, verifications) {
  const st = verificationState(s, verifications);
  const go = `<button class="text-button" data-tab="verification">Open verification ${arrow}</button>`;
  const note = {
    new: "<b>Verify your shelter to go public.</b> We check official papers, the representative’s ID, facility photos, your vet and a live video walk-through. Your listings stay private until then.",
    changes: "<b>The review team asked for changes.</b> Read their note and resubmit.",
    declined: "<b>Your verification was declined.</b> Read the reason before applying again.",
    review: "<b>Verification under review.</b> Expect a call from the review team to schedule a video walk-through of your facility.",
    due: `<b>Yearly renewal due by ${date(s.verifiedUntil)}.</b> Renew now so donations and adoptions don’t pause.`,
    grace: `<b>New: every shelter now verifies once a year.</b> Submit your documents by ${date(s.verifiedUntil)} to stay public.`,
    expired: `<b>Verification ended ${date(s.verifiedUntil)}.</b> Your shelter is hidden and can’t receive gifts or applications until you renew.`,
  }[st.key];
  return note ? `<div class="gentle-note verify-banner ${st.key === "expired" ? "urgent" : ""}">${note} ${st.key === "review" ? "" : go}</div>` : "";
}

/* ---------- Shelter side ---------- */

const statusCard = (s, st) => {
  const v = st.latest;
  const rows = {
    current: ["✓ Verified", `Verified until <b>${date(s.verifiedUntil)}</b>. Renewal opens ${date(new Date(Date.parse(s.verifiedUntil) - RENEWAL_WINDOW_DAYS * DAY).toISOString())}; you’ll see a reminder here.`, "ok"],
    due: ["Renewal due", `Your verification ends <b>${date(s.verifiedUntil)}</b> (${st.left} ${st.left === 1 ? "day" : "days"} left). Submit fresh documents and photos below.`, "warn"],
    grace: ["Verification needed", `Shelters approved before yearly checks have until <b>${date(s.verifiedUntil)}</b> to verify.`, "warn"],
    expired: ["Expired", `Your verification ended <b>${date(s.verifiedUntil)}</b>. Your public listings, gifts and adoption applications are paused until you’re approved again.`, "bad"],
    review: ["Under review", `Submitted ${date(v?.submitted)}. The review team checks your papers with the issuing office, calls your vet and schedules a video call to see your facility. Most reviews take a few days.`, "info"],
    changes: ["Changes requested", `<b>Note from the review team:</b> ${esc(v?.note)}`, "warn"],
    declined: ["Declined", `<b>Reason:</b> ${esc(v?.note)} Uploaded files from that application were deleted.`, "bad"],
    new: ["Not verified yet", "Complete every section below. Your animals and care requests stay private until you’re approved.", "info"],
  }[st.key];
  return `<section class="desk-panel verify-status ${rows[2]}"><span class="verify-pill">${rows[0]}</span><p>${rows[1]}</p></section>`;
};

const filePicker = ([key, label, min, max], files = []) =>
  `<div class="vfile-picker" data-key="${key}" data-min="${min}" data-max="${max}"><span class="picker-label">${label} <small>${min === max ? `${min} required` : `${min} to ${max}`}</small></span><div class="photo-thumbs">${files.map(vthumb).join("")}</div><label class="button outline small photo-add">Add ${max === 1 ? "file" : "files"}<input class="vfile-upload sr-only" type="file" accept="image/png,image/jpeg,image/webp,application/pdf"${max > 1 ? " multiple" : ""}></label><input type="hidden" name="file-${key}" value="${esc(JSON.stringify(files.map((f) => f.id)))}"><p class="fine vfile-status"></p></div>`;
const vthumb = (f, i) =>
  `<span class="photo-thumb">${f.type === "pdf" ? '<span class="pdf-thumb">PDF</span>' : `<img src="${esc(f.url)}" alt="">`}<button type="button" class="photo-remove" data-i="${i}" aria-label="Remove file ${i + 1}">×</button></span>`;

export function verificationTab(m, s) {
  const st = verificationState(s, m.verifications);
  const prev = st.latest || {};
  const form = canApply(st)
    ? `<form id="verify-form" class="editor verify-form"><span class="eyebrow">${s.verifiedUntil ? "YEARLY RENEWAL" : "SHELTER VERIFICATION"}</span><h2>Show us your shelter is real.</h2><p>We only list real shelters and rescue groups. Every section is required unless marked optional. Fake or edited documents mean a permanent ban.</p>
      <fieldset><legend>1. Official papers</legend><p class="fine">At least one current document showing your shelter or rescue group exists.</p>${field("Registered or official name", "legalName", "text", prev.legalName || s.name, 'required maxlength="200"')}${select("Document type", "docType", VERIFICATION_DOCUMENTS, prev.docType)}<div class="form-grid">${field("Document or certificate number", "docNumber", "text", "", 'required maxlength="80"')}${field("Valid until (if shown)", "docExpiry", "date")}</div>${filePicker(VERIFICATION_FILES[0])}</fieldset>
      <fieldset><legend>2. Your facility</legend>${area("Full address of the facility", "address", prev.address || "", 'required maxlength="400" rows="2"')}<div class="form-grid">${field("Animals in your care now", "animalsInCare", "number", "", 'required min="1" max="5000"')}${field("Year you started rescuing", "operatingSince", "number", prev.operatingSince || "", 'required min="1900" max="2100"')}</div>${filePicker(VERIFICATION_FILES[4])}<p class="fine">Take new photos for this application. The review team runs a reverse image search, and will ask to see the same places on a video call.</p>${field("Facebook page or website (optional)", "social", "url", prev.social || "", 'maxlength="1000" placeholder="https://"')}</fieldset>
      <fieldset><legend>3. Representative</legend><p class="fine">The person responsible for the shelter. Their ID is seen only by the review team and deleted once a newer verification is approved.</p><div class="form-grid">${field("Full name, as on the ID", "repName", "text", prev.repName || "", 'required maxlength="120" autocomplete="name"')}${field("Role", "repRole", "text", prev.repRole || "", 'required maxlength="80" placeholder="Founder, president, lead volunteer"')}${field("Mobile number", "repPhone", "tel", "", 'required maxlength="20" placeholder="0917 123 4567"')}${select("Government ID", "idType", ID_TYPES, prev.idType)}${field("ID valid until (if shown)", "idExpiry", "date")}</div>${filePicker(VERIFICATION_FILES[1])}${filePicker(VERIFICATION_FILES[2])}${filePicker(VERIFICATION_FILES[3])}</fieldset>
      <fieldset><legend>4. Partner veterinarian</legend><p class="fine">A vet or clinic that treats your animals. We call them to confirm.</p><div class="form-grid">${field("Veterinarian or clinic name", "vetName", "text", prev.vetName || "", 'required maxlength="160"')}${field("Clinic phone number", "vetPhone", "tel", "", 'required maxlength="20"')}${field("Veterinarian’s PRC license number (optional)", "vetLicense", "text", "", 'maxlength="20"')}</div></fieldset>
      <fieldset><legend>5. Donation account</legend>${filePicker(VERIFICATION_FILES[5])}<p class="fine">Show the account holder’s name. Cover the full account number except the last four digits.</p></fieldset>
      <fieldset><legend>6. Declarations</legend><label class="check"><input type="checkbox" name="truthful" required> Everything here is true, and the documents are unedited. I understand fake documents lead to a permanent ban and may be reported to the authorities.</label><label class="check"><input type="checkbox" name="privacy" required> I agree that PAWFUND Me may process this information, including the ID, only to verify the shelter, as described in the ${link("/privacy", "privacy notice")}.</label><label class="check"><input type="checkbox" name="renewal" required> I understand verification lasts one year and must be renewed with fresh documents and photos, or the shelter will be hidden.</label></fieldset>
      <p class="form-error" role="alert"></p><button type="submit" class="button">Submit for review ${arrow}</button></form>`
    : "";
  return `${statusCard(s, st)}${form}${historyList(m, s)}`;
}

const historyList = (m, s) => {
  const list = (m.verifications || []).filter((v) => v.shelter === s.id);
  return list.length
    ? `<section class="desk-panel spaced"><h2>Verification history</h2>${list
        .map((v) => `<article class="gift-row"><div><b>${esc(v.type)}</b><small>Submitted ${date(v.submitted)}${v.reviewed ? ` · decided ${date(v.reviewed)}` : ""}${v.filesDeleted ? " · files deleted" : ""}</small></div><span class="tag">${esc(v.status)}</span></article>`)
        .join("")}</section>`
    : "";
};

/* ---------- Review team ---------- */

const fileLinks = (list = []) =>
  list
    .map((f) =>
      f.missing
        ? '<span class="fine">File deleted</span>'
        : f.type === "pdf"
          ? `<a class="vdoc pdf" href="${esc(f.url)}" target="_blank" rel="noopener">Open PDF ↗</a>`
          : `<a class="vdoc" href="${esc(f.url)}" target="_blank" rel="noopener"><img src="${esc(f.url)}" alt="" loading="lazy"></a>`,
    )
    .join("");

export function adminVerifications(all) {
  const queue = (all.verifications || []).filter((v) => v.status === "Submitted").sort((a, b) => a.submitted.localeCompare(b.submitted));
  const name = (id) => all.shelters.find((x) => x.id === id)?.name || "Unknown shelter";
  const fileTitle = Object.fromEntries(VERIFICATION_FILES.map(([k, l]) => [k, l]));
  const card = (v) => `<article class="verify-review" id="review-${v.id}"><header><div><span class="eyebrow">${esc(v.type)}</span><h3>${esc(name(v.shelter))}</h3><p class="fine">Submitted ${date(v.submitted)} · waiting ${((d) => `${d} ${d === 1 ? "day" : "days"}`)(Math.max(0, Math.floor((Date.now() - Date.parse(v.submitted)) / DAY)))}</p></div></header>
    <dl class="verify-facts">${[
      ["Registered name", v.legalName],
      ["Document", `${v.docType} · No. ${v.docNumber}${v.docExpiry ? ` · valid until ${v.docExpiry}` : ""}`],
      ["Facility address", v.address],
      ["Animals in care", `${v.animalsInCare}, rescuing since ${v.operatingSince}`],
      ["Representative", `${v.repName} (${v.repRole}) · ${v.repPhone}`],
      ["Government ID", `${v.idType}${v.idExpiry ? ` · valid until ${v.idExpiry}` : ""}`],
      ["Partner vet", `${v.vetName} · ${v.vetPhone}${v.vetLicense ? ` · PRC ${v.vetLicense}` : ""}`],
      ["Online", v.social || "None given"],
    ]
      .map(([k, val]) => `<div><dt>${k}</dt><dd>${esc(val)}</dd></div>`)
      .join("")}</dl>
    <div class="verify-files">${Object.entries(v.files)
      .map(([k, list]) => `<div><b>${esc(fileTitle[k] || k)}</b><div class="vdocs">${fileLinks(list)}</div></div>`)
      .join("")}</div>
    <form class="verify-decision" data-id="${v.id}"><fieldset><legend>Checks: all are required to approve</legend>${VERIFICATION_CHECKS.map(([k, l]) => `<label class="check"><input type="checkbox" name="${k}"> ${esc(l)}</label>`).join("")}</fieldset>${area("Note to the shelter (required unless approving)", "note", "", 'maxlength="1500" rows="3"')}<p class="form-error" role="alert"></p><div class="gift-actions"><button type="submit" class="button small" data-decision="Approved" disabled>Approve for one year</button><button type="submit" class="button small outline" data-decision="Changes requested">Request changes</button><button type="submit" class="button small outline danger" data-decision="Declined">Decline</button></div><p class="fine">Opening files is logged. Declining deletes this application’s files.</p></form></article>`;
  const shelters = all.shelters
    .filter((s) => s.approved)
    .map((s) => ({ s, left: s.verifiedUntil ? daysLeft(s.verifiedUntil) : null }))
    .sort((a, b) => (a.left ?? 9999) - (b.left ?? 9999));
  return `<section class="desk-panel"><h2>Shelter verification</h2><p>Approve only after every check is done, including a call to the vet and a live video walk-through. Approval lasts one year.</p>${queue.map(card).join("") || '<div class="empty">No verifications waiting.</div>'}</section>
  <section class="desk-panel spaced"><h2>Verified shelters</h2><p>Shelters whose verification ends are hidden automatically. Suspend one right away if you see fraud.</p>${
    shelters
      .map(({ s, left }) => `<article class="review-row"><div><h3>${esc(s.name)}</h3><p>${esc(s.location)}</p><span class="tag ${left !== null && left <= 0 ? "bad" : left !== null && left <= RENEWAL_WINDOW_DAYS ? "warn" : ""}">${left === null ? "No end date" : left <= 0 ? "Expired " + date(s.verifiedUntil) : `Verified until ${date(s.verifiedUntil)} (${left} days)${s.legacyGrace ? " · grace period" : ""}`}</span></div><button class="button small outline approve" data-id="${s.id}" data-approved="false">Suspend</button></article>`)
      .join("") || '<div class="empty">No verified shelters yet.</div>'
  }${all.shelters
    .filter((s) => !s.approved && s.verifiedUntil && daysLeft(s.verifiedUntil) > 0)
    .map((s) => `<article class="review-row"><div><h3>${esc(s.name)}</h3><span class="tag bad">Suspended</span></div><button class="button small approve" data-id="${s.id}" data-approved="true">Reinstate</button></article>`)
    .join("")}</section>`;
}

/* ---------- Behaviour ---------- */

export function bindVerify(state, api, toast, refresh) {
  // Private file pickers (shelter form)
  document.querySelectorAll(".vfile-picker").forEach((picker) => {
    const hidden = picker.querySelector("input[type=hidden]");
    const status = picker.querySelector(".vfile-status");
    const max = Number(picker.dataset.max);
    let files = [];
    const draw = () => {
      hidden.value = JSON.stringify(files.map((f) => f.id));
      picker.querySelector(".photo-thumbs").innerHTML = files.map(vthumb).join("");
      picker.querySelectorAll(".photo-remove").forEach((b) => (b.onclick = () => ((files = files.filter((_, j) => j !== Number(b.dataset.i))), draw())));
    };
    picker.querySelector(".vfile-upload").onchange = async (e) => {
      const chosen = [...e.target.files];
      e.target.value = "";
      for (const file of chosen) {
        if (files.length >= max) {
          status.textContent = `This section takes ${max} ${max === 1 ? "file" : "files"}. Remove one first.`;
          break;
        }
        if (file.size > 2000000) {
          status.textContent = `${file.name} is over 2 MB. Take a smaller photo or compress the PDF.`;
          continue;
        }
        status.textContent = `Uploading ${file.name}…`;
        try {
          const bytes = new Uint8Array(await file.arrayBuffer());
          let binary = "";
          for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
          files.push(await api("verification-files", "POST", { data: btoa(binary) }));
          draw();
          status.textContent = "Uploaded privately. Only the review team can see it.";
        } catch (err) {
          status.textContent = err.message;
        }
      }
    };
  });
  const form = document.querySelector("#verify-form");
  if (form)
    form.onsubmit = async (e) => {
      e.preventDefault();
      const error = form.querySelector(".form-error");
      error.textContent = "";
      for (const p of form.querySelectorAll(".vfile-picker")) {
        const n = JSON.parse(p.querySelector("input[type=hidden]").value).length;
        if (n < Number(p.dataset.min)) {
          error.textContent = `${p.querySelector(".picker-label").firstChild.textContent.trim()}: add at least ${p.dataset.min}.`;
          p.scrollIntoView({ block: "center" });
          return;
        }
      }
      if (!form.reportValidity()) return;
      const b = Object.fromEntries(new FormData(form));
      b.files = Object.fromEntries(VERIFICATION_FILES.map(([k]) => [k, JSON.parse(b["file-" + k] || "[]")]));
      VERIFICATION_FILES.forEach(([k]) => delete b["file-" + k]);
      const button = form.querySelector("[type=submit]");
      button.disabled = true;
      try {
        await api("verifications", "POST", b);
        toast("Submitted. The review team will contact you to schedule a video call.");
        await refresh();
      } catch (err) {
        error.textContent = err.message;
      } finally {
        button.disabled = false;
      }
    };
  // Review team decisions
  document.querySelectorAll(".verify-decision").forEach((f) => {
    const approve = f.querySelector('[data-decision="Approved"]');
    const sync = () => (approve.disabled = ![...f.querySelectorAll("fieldset input")].every((i) => i.checked));
    f.querySelectorAll("fieldset input").forEach((i) => (i.onchange = sync));
    let decision = "";
    f.querySelectorAll("[data-decision]").forEach((b) => (b.onclick = () => (decision = b.dataset.decision)));
    f.onsubmit = async (e) => {
      e.preventDefault();
      const error = f.querySelector(".form-error");
      error.textContent = "";
      const note = f.note.value.trim();
      if (decision !== "Approved" && !note) {
        error.textContent = "Write a note so the shelter knows what to fix.";
        f.note.focus();
        return;
      }
      try {
        await api("verifications/" + f.dataset.id, "PATCH", {
          decision,
          note,
          checks: Object.fromEntries(VERIFICATION_CHECKS.map(([k]) => [k, f[k].checked])),
        });
        toast(decision === "Approved" ? "Approved for one year. The shelter is public." : decision === "Declined" ? "Declined. The files were deleted." : "Changes requested.");
        await refresh();
      } catch (err) {
        error.textContent = err.message;
      }
    };
  });
}
