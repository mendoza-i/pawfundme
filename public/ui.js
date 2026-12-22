export const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const money = (n) =>
  "₱" + Number(n).toLocaleString("en-PH", { maximumFractionDigits: 2 });
export const date = (d) =>
  new Date(d).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Manila",
  });
export const mascotMark =
  '<img class="brand-mascot" src="/mascot.png?v=1.1.3" alt="" width="64" height="64">';
export const arrow =
  '<svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg>';
export const heart =
  '<svg class="heart-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21S2 15 2 8a5 5 0 0 1 10-1A5 5 0 0 1 22 8c0 7-10 13-10 13Z"/></svg>';
export const link = (path, label, cls = "") =>
  `<a href="#${path}" class="${cls}" ${cls === "round-link" ? 'aria-label="Meet the featured animal or shelter"' : ""}>${label}</a>`;
export const field = (label, name, type = "text", value = "", extra = "") =>
  `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
export const area = (label, name, value = "", extra = "") =>
  `<label>${label}<textarea name="${name}" rows="4" ${extra}>${esc(value)}</textarea></label>`;
export const select = (label, name, options, value = "") =>
  `<label>${label}<select name="${name}" aria-label="${esc(label)}">${options
    .map((o) => {
      const [v, l] = Array.isArray(o) ? o : [o, o];
      return `<option value="${esc(v)}" ${v === value ? "selected" : ""}>${esc(l)}</option>`;
    })
    .join("")}</select></label>`;
export const formEnd = (label) =>
  `<p class="form-error" role="alert"></p><button type="submit" class="button">${label}</button>`;

// Paw prints that walk across page headings. Movement is in motion.css.
const paw =
  '<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="4.6" cy="11" rx="2.2" ry="3"/><ellipse cx="9" cy="5.6" rx="2.3" ry="3.2"/><ellipse cx="15" cy="5.6" rx="2.3" ry="3.2"/><ellipse cx="19.4" cy="11" rx="2.2" ry="3"/><path d="M12 11c-3.4 0-6.4 3.9-6.4 6.9 0 2.2 1.7 3.1 3.3 3.1 1.2 0 2-.5 3.1-.5s1.9.5 3.1.5c1.6 0 3.3-.9 3.3-3.1C18.4 14.9 15.4 11 12 11Z"/></svg>';
export const pawTrail = `<span class="paw-trail" aria-hidden="true">${[0, 1, 2, 3, 4, 5]
  .map((i) => paw.replace("<svg", `<svg style="--i:${i};--side:${i % 2}"`))
  .join("")}</span>`;

export function title(eyebrow, heading, description) {
  return `<section class="page-heading"><span class="eyebrow">${eyebrow}</span><h1>${heading}</h1><p>${description}</p>${pawTrail}</section>`;
}
