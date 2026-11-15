// Photos, proof and choose-what-to-fund gifts.
// - gallery(): a swipeable photo slideshow with dots, like a social media post.
// - proofSection(): every receipt and record photo for a care request or animal, in one place.
// - giftChooser(): donors pick a cost item, get a reference for their transfer note.
import { esc, money, date, link, arrow } from "../ui.js";
import { MIN_GIFT, MAX_PHOTOS, costItems } from "../config.js";

export const photoSrc = (p) => (p?.startsWith("/media/") ? p : "/" + (p || "biscuit") + ".svg");
export const photosOf = (a) => (a?.photos?.length ? a.photos : [a?.image || "biscuit"]);
const isPhoto = (p) => p?.startsWith("/media/");

/* ---------- Pet photo slideshow ---------- */

export function gallery(a, { big = false, href = "", extra = "" } = {}) {
  const photos = photosOf(a);
  const n = photos.length;
  const imgs = photos
    .map(
      (p, i) =>
        `<img src="${esc(photoSrc(p))}" alt="${isPhoto(p) ? "Photo" : "Illustration"} ${i + 1} of ${n}: ${esc(a.name || a.title)}" loading="${i ? "lazy" : "eager"}" draggable="false">`,
    )
    .join("");
  const controls =
    n > 1
      ? `<button type="button" class="gallery-btn prev" aria-label="Previous photo" hidden>‹</button><button type="button" class="gallery-btn next" aria-label="Next photo">›</button><div class="gallery-dots" aria-hidden="true">${photos.map((_, i) => `<span${i ? "" : ' class="on"'}></span>`).join("")}</div>${big ? `<span class="gallery-count" aria-live="polite">1 / ${n}</span>` : ""}`
      : "";
  return `<div class="gallery${big ? " big" : ""}"${href ? ` data-href="${esc(href)}"` : ""}><div class="gallery-track" tabindex="0" aria-label="${n} ${n === 1 ? "photo" : "photos"} of ${esc(a.name || a.title)}${n > 1 ? ". Swipe or use the arrow keys." : ""}">${imgs}</div>${controls}${extra}</div>`;
}

function bindGalleries() {
  document.querySelectorAll(".gallery").forEach((g) => {
    const track = g.querySelector(".gallery-track");
    const dots = [...g.querySelectorAll(".gallery-dots span")];
    const prev = g.querySelector(".prev");
    const next = g.querySelector(".next");
    const count = g.querySelector(".gallery-count");
    const n = track.children.length;
    const index = () => Math.round(track.scrollLeft / track.clientWidth);
    const go = (i) =>
      track.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * track.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    const sync = () => {
      const i = index();
      dots.forEach((d, j) => d.classList.toggle("on", j === i));
      if (prev) prev.hidden = i === 0;
      if (next) next.hidden = i === n - 1;
      if (count) count.textContent = `${i + 1} / ${n}`;
    };
    track.addEventListener("scroll", () => requestAnimationFrame(sync), { passive: true });
    prev?.addEventListener("click", (e) => (e.preventDefault(), go(index() - 1)));
    next?.addEventListener("click", (e) => (e.preventDefault(), go(index() + 1)));
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") (e.preventDefault(), go(index() + 1));
      if (e.key === "ArrowLeft") (e.preventDefault(), go(index() - 1));
      if (e.key === "Enter" && g.dataset.href) location.hash = g.dataset.href;
    });
    // On cards, tapping the picture opens the profile (swiping just scrolls).
    if (g.dataset.href) track.addEventListener("click", () => (location.hash = g.dataset.href));
  });
}

/* ---------- Receipts & records ---------- */

export function proofSection(data, updates, { subject = "this care request" } = {}) {
  const campaigns = new Map(data.campaigns.map((c) => [c.id, c]));
  const items = updates
    .filter((u) => u.photos?.length)
    .sort((a, b) => b.created.localeCompare(a.created))
    .flatMap((u) => {
      const c = campaigns.get(u.campaign);
      const itemLabel = c && u.item ? costItems(c.costs).find((i) => i.id === u.item)?.label : "";
      return u.photos.map((p) => ({ p, u, c, itemLabel }));
    });
  const updateCount = new Set(items.map((x) => x.u.id)).size;
  return `<section class="proof-section" id="proof"><span class="eyebrow">EVERY RECEIPT IN ONE PLACE</span><h2>Receipts & <em>records.</em></h2><p>${
    items.length
      ? `${items.length} ${items.length === 1 ? "photo" : "photos"} from ${updateCount} care ${updateCount === 1 ? "update" : "updates"} for ${esc(subject)}. Shelters cover names, addresses and account numbers before posting.`
      : `No receipts or records have been posted for ${esc(subject)} yet. They’ll appear here as the shelter posts them.`
  }${data.demo && items.length ? " These demo images are marked as samples." : ""}</p>${
    items.length
      ? `<ul class="proof-grid">${items
          .map(
            ({ p, u, c, itemLabel }, i) =>
              `<li><button type="button" class="proof-thumb" data-proof="${i}" data-src="${esc(photoSrc(p))}" data-caption="${esc(`${date(u.created)} · ${u.label}${itemLabel ? " · " + itemLabel : ""}`)}" data-text="${esc(u.text)}" data-link="${c ? esc("/campaign/" + c.id) : ""}" aria-label="Open ${esc(u.label)} photo from ${date(u.created)}${itemLabel ? " for " + esc(itemLabel) : ""}"><img src="${esc(photoSrc(p))}" alt="" loading="lazy"></button><div class="proof-meta"><span class="tag">${esc(u.label)}</span><time datetime="${esc(u.created)}">${date(u.created)}</time>${itemLabel ? `<b>${esc(itemLabel)}</b>` : ""}</div></li>`,
          )
          .join("")}</ul><dialog class="lightbox" aria-label="Receipt or record photo"><button type="button" class="lightbox-close" aria-label="Close">×</button><img alt=""><div class="lightbox-caption"><b></b><p></p></div><button type="button" class="lightbox-nav prev" aria-label="Previous photo">‹</button><button type="button" class="lightbox-nav next" aria-label="Next photo">›</button></dialog>`
      : ""
  }</section>`;
}

function bindProof() {
  const box = document.querySelector(".lightbox");
  if (!box) return;
  const thumbs = [...document.querySelectorAll(".proof-thumb")];
  let i = 0;
  const show = (j) => {
    i = (j + thumbs.length) % thumbs.length;
    const t = thumbs[i].dataset;
    box.querySelector("img").src = t.src;
    box.querySelector("img").alt = t.caption;
    box.querySelector("b").textContent = t.caption;
    box.querySelector("p").textContent = t.text;
    box.querySelectorAll(".lightbox-nav").forEach((b) => (b.hidden = thumbs.length < 2));
  };
  thumbs.forEach((t, j) => (t.onclick = () => (show(j), box.showModal())));
  box.querySelector(".lightbox-close").onclick = () => box.close();
  box.querySelector(".prev").onclick = () => show(i - 1);
  box.querySelector(".next").onclick = () => show(i + 1);
  box.onclick = (e) => e.target === box && box.close();
  box.onkeydown = (e) => {
    if (e.key === "ArrowRight") show(i + 1);
    if (e.key === "ArrowLeft") show(i - 1);
  };
  box.onclose = () => thumbs[i]?.focus();
}

/* ---------- Choose what to fund ---------- */

export function itemProgress(data, c) {
  return costItems(c.costs).map((it) => {
    const gifts = (data.gifts || []).filter((g) => g.campaign === c.id && g.item === it.id);
    const proof = data.updates.filter((u) => u.campaign === c.id && u.item === it.id && u.photos?.length);
    return { ...it, given: gifts.reduce((t, g) => t + g.amount, 0), gifts: gifts.length, proof: proof.length };
  });
}

const proofBadge = (it) =>
  it.proof
    ? `<span class="proof-badge done">✓ Receipt posted</span>`
    : it.given
      ? `<span class="proof-badge pending">Receipt pending</span>`
      : "";

export function giftChooser(data, c, s) {
  const items = itemProgress(data, c);
  const general = (data.gifts || []).filter((g) => g.campaign === c.id && !g.item);
  const option = (value, label, sub, badge, checked) =>
    `<label class="gift-option"><input type="radio" name="item" value="${esc(value)}"${checked ? " checked" : ""}><span><b>${esc(label)}</b><small>${sub}</small>${badge}</span></label>`;
  return `<form id="gift-form" class="gift-form" data-campaign="${esc(c.id)}" novalidate><h3>Choose what your gift buys</h3><p class="fine">Pick one thing from the care plan. When the shelter confirms your gift, it posts a receipt for that item.</p><fieldset><legend class="sr-only">Item</legend>${items
    .map((it, i) =>
      option(it.id, it.label, `${money(it.amount)} needed${it.given ? ` · ${money(it.given)} given by ${it.gifts} ${it.gifts === 1 ? "donor" : "donors"}` : ""}`, proofBadge(it), i === 0),
    )
    .join("")}${option("", "Wherever it’s needed most", general.length ? `${money(general.reduce((t, g) => t + g.amount, 0))} given` : "The shelter decides", "", !items.length)}</fieldset><div class="gift-amount"><label for="gift-amount">Your gift in pesos</label><div class="chips">${[50, 100, 250, 500].map((v) => `<button type="button" class="chip" data-amount="${v}">₱${v}</button>`).join("")}</div><input id="gift-amount" name="amount" type="number" inputmode="numeric" min="${MIN_GIFT}" step="1" placeholder="Minimum ₱${MIN_GIFT}" required></div><p class="form-error" role="alert"></p><button type="submit" class="button full">Get my gift reference ${arrow}</button></form><div class="gift-result" hidden></div>`;
}

function giftResult(data, c, s, r) {
  return `<span class="eyebrow">YOUR GIFT REFERENCE</span><p class="gift-ref" aria-live="polite">${esc(r.ref)}</p><button type="button" class="button cream full gift-copy" data-ref="${esc(r.ref)}">Copy reference</button><ol class="gift-steps"><li>Write <b>${esc(r.ref)}</b> in your transfer note so ${esc(s.name)} can match <b>${money(r.amount)}</b> to <b>${esc(r.itemLabel)}</b>.</li><li>Send it to the shelter’s own account. PAWFUND Me never holds the money.</li><li>Once the shelter confirms it arrived, your gift appears in the ${link("/funding-record/" + s.id, "funding record")} and a receipt follows for ${esc(r.itemLabel)}.</li></ol>${
    s.paymentUrl
      ? `<p>${esc(s.paymentNote)}</p><label class="check"><input class="gift-consent" type="checkbox"> I understand the shelter receives this donation and I have read the change-of-use policy.</label><a class="button full disabled gift-pay" aria-disabled="true" href="${esc(s.paymentUrl)}" target="_blank" rel="noopener noreferrer">Continue to shelter payment ↗</a>`
      : `<div class="gentle-note">${c.demo ? "Demo only: no money is sent. On the live site you would now continue to the shelter’s payment page." : "This shelter has not added a donation destination yet."}</div>`
  }<p class="fine">Check your gift anytime on the ${link("/funding-record", "funding record")} page.</p><button type="button" class="text-button gift-again">Choose something else</button>`;
}

function bindGiftForm(state, api, toast) {
  const form = document.querySelector("#gift-form");
  if (!form) return;
  const c = state.data.campaigns.find((x) => x.id === form.dataset.campaign);
  const s = state.data.shelters.find((x) => x.id === c.shelter);
  const result = form.nextElementSibling;
  const input = form.querySelector("[name=amount]");
  form.querySelectorAll("[data-amount]").forEach(
    (b) =>
      (b.onclick = () => {
        input.value = b.dataset.amount;
        form.querySelectorAll("[data-amount]").forEach((x) => x.classList.toggle("selected", x === b));
      }),
  );
  input.oninput = () => form.querySelectorAll("[data-amount]").forEach((x) => x.classList.toggle("selected", x.dataset.amount === input.value));
  form.onsubmit = async (e) => {
    e.preventDefault();
    const error = form.querySelector(".form-error");
    const button = form.querySelector("[type=submit]");
    error.textContent = "";
    const amount = Number(input.value);
    if (!amount || amount < MIN_GIFT) {
      error.textContent = `The smallest gift is ₱${MIN_GIFT}.`;
      input.focus();
      return;
    }
    button.disabled = true;
    try {
      const r = await api("gifts", "POST", { campaign: c.id, item: form.item.value, amount });
      result.innerHTML = giftResult(state.data, c, s, r);
      form.hidden = true;
      result.hidden = false;
      result.querySelector(".gift-ref").focus?.();
      result.querySelector(".gift-copy").onclick = async (ev) => {
        try {
          await navigator.clipboard.writeText(ev.currentTarget.dataset.ref);
          toast("Reference copied.");
        } catch {
          toast("Copy the reference manually: " + ev.currentTarget.dataset.ref);
        }
      };
      const consent = result.querySelector(".gift-consent");
      const pay = result.querySelector(".gift-pay");
      if (consent && pay) {
        consent.onchange = () => {
          pay.classList.toggle("disabled", !consent.checked);
          pay.setAttribute("aria-disabled", String(!consent.checked));
        };
        pay.onclick = (ev) => !consent.checked && ev.preventDefault();
      }
      result.querySelector(".gift-again").onclick = () => {
        result.hidden = true;
        form.hidden = false;
      };
    } catch (err) {
      error.textContent = err.message;
    } finally {
      button.disabled = false;
    }
  };
}

/* ---------- Check a gift reference ---------- */

export const giftCheck = () =>
  `<form id="gift-check" class="gift-check"><label for="gift-ref">Gave with a reference? Check it here.</label><div><input id="gift-ref" name="ref" placeholder="PF-XXXXXX" autocapitalize="characters" maxlength="12" required><button type="submit" class="button small">Check gift</button></div><p class="gift-check-result" aria-live="polite"></p></form>`;

function bindGiftCheck(state, api) {
  const form = document.querySelector("#gift-check");
  if (!form) return;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const out = form.querySelector(".gift-check-result");
    out.textContent = "Checking…";
    try {
      const g = await api("gift-status", "POST", { ref: form.ref.value.trim().toUpperCase() });
      const c = state.data.campaigns.find((x) => x.id === g.campaign);
      out.innerHTML = `<b>${esc(g.ref)}</b>: ${money(g.amount)} for ${esc(g.itemLabel)}${c ? ` (${link("/campaign/" + c.id, esc(c.title))})` : ""}. ${
        g.status === "Received"
          ? `<span class="proof-badge done">✓ Received ${date(g.received)}</span>`
          : g.status === "Not received"
            ? `<span class="proof-badge pending">The shelter could not find this transfer. Contact them with your transfer details.</span>`
            : `<span class="proof-badge pending">Waiting for the shelter to confirm</span>`
      }`;
    } catch (err) {
      out.textContent = err.message;
    }
  };
}

/* ---------- Shelter desk: photo pickers ---------- */

export function photoPicker(name, photos = [], { label = "Photos", hint = "", max = MAX_PHOTOS } = {}) {
  return `<div class="photo-picker" data-name="${esc(name)}" data-max="${max}"><span class="picker-label">${label}</span><div class="photo-thumbs">${photos.map((p, i) => thumb(p, i)).join("")}</div><label class="button outline small photo-add">${max === 1 ? "Add photo" : "Add photos"}<input class="photo-upload sr-only" type="file" accept="image/png,image/jpeg,image/webp" multiple></label><input type="hidden" name="${esc(name)}" value="${esc(JSON.stringify(photos))}"><p class="fine photo-status">${hint} ${max === 1 ? "One image" : `Up to ${max} images`}, under 2 MB each.</p></div>`;
}
const thumb = (p, i) =>
  `<span class="photo-thumb"><img src="${esc(photoSrc(p))}" alt="">${i === 0 ? '<i class="cover">Cover</i>' : ""}<button type="button" class="photo-remove" data-i="${i}" aria-label="Remove photo ${i + 1}">×</button></span>`;

function bindPhotoPickers(api) {
  document.querySelectorAll(".photo-picker").forEach((picker) => {
    const hidden = picker.querySelector("input[type=hidden]");
    const status = picker.querySelector(".photo-status");
    const read = () => JSON.parse(hidden.value || "[]");
    const draw = (list) => {
      hidden.value = JSON.stringify(list);
      picker.querySelector(".photo-thumbs").innerHTML = list.map(thumb).join("");
      picker.querySelectorAll(".photo-remove").forEach(
        (b) => (b.onclick = () => draw(read().filter((_, j) => j !== Number(b.dataset.i)))),
      );
    };
    draw(read());
    picker.querySelector(".photo-upload").onchange = async (e) => {
      const files = [...e.target.files];
      e.target.value = "";
      const button = picker.closest("form").querySelector("[type=submit]");
      button.disabled = true;
      try {
        for (const file of files) {
          const max = Number(picker.dataset.max) || MAX_PHOTOS;
          if (read().length >= max) {
            status.textContent = max === 1 ? "Remove the current image first." : `You can add up to ${max} images.`;
            break;
          }
          if (file.size > 2000000) {
            status.textContent = `${file.name} is over 2 MB. Choose a smaller image.`;
            continue;
          }
          status.textContent = `Uploading ${file.name}…`;
          const bytes = new Uint8Array(await file.arrayBuffer());
          let binary = "";
          for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
          const r = await api("photos", "POST", { data: btoa(binary) });
          draw([...read(), r.url]);
          status.textContent = "Uploaded. Save to publish.";
        }
      } catch (err) {
        status.textContent = err.message;
      } finally {
        button.disabled = false;
      }
    };
  });
  // Care update form: only show cost items that belong to the chosen care request.
  document.querySelectorAll("form[data-kind=updates]").forEach((form) => {
    const campaign = form.querySelector("[name=campaign]");
    const item = form.querySelector("[name=item]");
    if (!campaign || !item) return;
    const sync = () => {
      item.querySelectorAll("optgroup").forEach((g) => (g.hidden = g.dataset.campaign !== campaign.value));
      if (item.selectedOptions[0]?.parentElement?.hidden) item.value = "";
    };
    campaign.addEventListener("change", sync);
    sync();
  });
}

/* ---------- Shelter desk: gifts tab ---------- */

export function giftsTab(m) {
  const gifts = (m.gifts || []).slice().sort((a, b) => b.created.localeCompare(a.created));
  const pending = gifts.filter((g) => g.status === "Pledged");
  const done = gifts.filter((g) => g.status !== "Pledged");
  const title = (id) => m.campaigns.find((c) => c.id === id)?.title || "Removed request";
  const needsReceipt = done.filter(
    (g) => g.status === "Received" && g.item && !m.updates.some((u) => u.campaign === g.campaign && u.item === g.item && u.photos?.length),
  );
  const row = (g, actions) =>
    `<article class="gift-row"><div><b class="gift-code">${esc(g.ref)}</b><span>${money(g.amount)} for <b>${esc(g.itemLabel)}</b></span><small>${esc(title(g.campaign))} · ${date(g.created)}</small></div>${actions}</article>`;
  return `<div class="section-label"><p>Donors put these references in their transfer notes. Check your GCash or bank history, then confirm each one.</p><span class="tag">${pending.length} waiting</span></div>${
    needsReceipt.length
      ? `<div class="gentle-note"><b>Receipts due.</b> You confirmed gifts for ${[...new Set(needsReceipt.map((g) => g.itemLabel))].map(esc).join(", ")}. Post a care update with the receipt photo for each item so donors can see what their gift bought. <button class="text-button" data-tab="updates">Post a receipt ${arrow}</button></div>`
      : ""
  }<section class="desk-panel"><h2>Waiting for you to confirm</h2>${
    pending.map((g) => row(g, `<div class="gift-actions"><button class="button small gift-mark" data-id="${g.id}" data-status="Received">Mark received</button><button class="button small outline gift-mark" data-id="${g.id}" data-status="Not received">Not in my account</button></div>`)).join("") ||
    '<div class="empty">No gifts waiting. New references show up here when donors choose something to fund.</div>'
  }</section><section class="desk-panel spaced"><h2>Confirmed</h2>${
    done.map((g) => row(g, `<span class="tag">${esc(g.status)}${g.decided ? " · " + date(g.decided) : ""}</span>`)).join("") ||
    '<div class="empty">Confirmed gifts appear here.</div>'
  }</section>`;
}

function bindGiftMarks(api, toast, refresh) {
  document.querySelectorAll(".gift-mark").forEach(
    (b) =>
      (b.onclick = async () => {
        b.disabled = true;
        try {
          await api("gifts/" + b.dataset.id, "PATCH", { status: b.dataset.status });
          toast(b.dataset.status === "Received" ? "Marked received. It’s now in the funding record." : "Marked not received.");
          await refresh();
        } catch (e) {
          toast(e.message);
          b.disabled = false;
        }
      }),
  );
}

export function bindAll(state, api, toast, refresh) {
  bindGalleries();
  bindProof();
  bindGiftForm(state, api, toast);
  bindGiftCheck(state, api);
  bindPhotoPickers(api);
  bindGiftMarks(api, toast, refresh);
}
