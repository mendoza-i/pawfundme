// Public shelter profile: cover photo, profile picture, photo gallery, location map and
// what the review team checked. The map loads only when a visitor asks for it.
import { esc, date } from "../ui.js";
import { photoSrc } from "./proof.js";

export const coverOf = (s) => s.photos?.[0] || "";

export function avatar(s, size = "large") {
  if (s.logo) return `<span class="sp-avatar ${size}"><img src="${esc(photoSrc(s.logo))}" alt=""></span>`;
  const initials = s.name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
  return `<span class="sp-avatar ${size} initials" aria-hidden="true">${esc(initials)}</span>`;
}

// Gallery grid; reuses the receipts lightbox (proof-thumb buttons + one dialog).
export function photoGrid(s, { limit = 0 } = {}) {
  const photos = s.photos || [];
  if (!photos.length) return `<p class="empty">${esc(s.name)} hasn’t added photos of the shelter yet.</p>`;
  const shown = limit ? photos.slice(0, limit) : photos;
  return `<ul class="sp-photos">${shown
    .map(
      (p, i) =>
        `<li><button type="button" class="proof-thumb sp-photo" data-src="${esc(photoSrc(p))}" data-caption="${esc(`${s.name} · photo ${i + 1} of ${photos.length}`)}" data-text="${p.startsWith("/media/") ? "" : "Illustration for the fictional demo."}" aria-label="Open photo ${i + 1} of ${esc(s.name)}"><img src="${esc(photoSrc(p))}" alt="" loading="lazy"></button></li>`,
    )
    .join("")}</ul>${lightbox()}`;
}
export const lightbox = () =>
  `<dialog class="lightbox" aria-label="Photo"><button type="button" class="lightbox-close" aria-label="Close">×</button><img alt=""><div class="lightbox-caption"><b></b><p></p></div><button type="button" class="lightbox-nav prev" aria-label="Previous photo">‹</button><button type="button" class="lightbox-nav next" aria-label="Next photo">›</button></dialog>`;

export function mapCard(s) {
  const m = s.map;
  if (!m)
    return `<section class="sp-card" id="sp-location"><h3>Location</h3><p class="muted">${esc(s.location)}. The shelter hasn’t pinned its location yet.</p></section>`;
  const q = `${m.lat},${m.lng}`;
  return `<section class="sp-card" id="sp-location"><h3>Location</h3><p>${esc(s.location)}</p><p class="fine">${
    m.exact
      ? "Exact location shared by the shelter."
      : "Approximate area, within about 1 km. The exact address is shared with adopters and visitors when a visit is arranged."
  }</p><div class="map-box" data-lat="${m.lat}" data-lng="${m.lng}" data-exact="${m.exact}"><button type="button" class="button small map-load">Show map</button><p class="fine">The map loads from OpenStreetMap when you ask for it.</p></div><div class="map-links"><a class="text-link" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(q)}" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>${
    m.exact
      ? `<a class="text-link" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(q)}" target="_blank" rel="noopener noreferrer">Get directions ↗</a>`
      : ""
  }</div></section>`;
}

export function verifiedCard(s) {
  const current = s.verifiedUntil && Date.parse(s.verifiedUntil) > Date.now();
  return `<section class="sp-card sp-verified"><h3><span aria-hidden="true">✓</span> Verified shelter</h3>${
    current
      ? `<p>Checked by the PAWFUND Me review team${s.verifiedAt ? ` on ${date(s.verifiedAt)}` : ""}, valid until <b>${date(s.verifiedUntil)}</b>. Shelters verify again every year.</p>`
      : "<p>This shelter’s yearly verification is being renewed.</p>"
  }<ul class="sp-checks"><li>Official registration or permit</li><li>Representative’s government ID</li><li>Facility seen on a live video call</li><li>Partner veterinarian confirmed</li><li>Donation account name matches</li></ul><p class="fine">Verification confirms the shelter is real. It isn’t a guarantee of every claim, so read each request and update.</p></section>`;
}

export function bindShelter() {
  document.querySelectorAll(".map-load").forEach(
    (b) =>
      (b.onclick = () => {
        const box = b.closest(".map-box");
        const lat = Number(box.dataset.lat);
        const lng = Number(box.dataset.lng);
        const exact = box.dataset.exact === "true";
        const d = exact ? 0.006 : 0.03;
        const src = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d},${lat - d},${lng + d},${lat + d}&layer=mapnik${exact ? `&marker=${lat},${lng}` : ""}`;
        box.innerHTML = `<iframe title="Map of the shelter’s ${exact ? "location" : "approximate area"}" src="${src}" loading="lazy" referrerpolicy="no-referrer"></iframe>${exact ? "" : '<span class="map-area" aria-hidden="true"></span>'}`;
        box.classList.add("loaded");
      }),
  );
  // In-page section links (the site uses #/ routes, so these scroll instead of changing the hash).
  document.querySelectorAll("[data-scroll]").forEach(
    (b) =>
      (b.onclick = () => {
        const target = document.querySelector(b.dataset.scroll);
        target?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
        target?.querySelector("h2, h3")?.setAttribute("tabindex", "-1");
        target?.querySelector("h2, h3")?.focus({ preventScroll: true });
      }),
  );
}
