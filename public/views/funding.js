// Funding record: the public, dated history of every change to a shelter-reported total.
// The server stores each change as an append-only "ledger" entry; this file only displays it.
import { esc, money, date, link, arrow, title } from "../ui.js";
import { giftCheck } from "./proof.js";

const signed = (n) => (n < 0 ? "−" + money(-n) : "+" + money(n));
const byNewest = (a, b) => b.created.localeCompare(a.created);

function lookup(data) {
  const shelters = new Map(data.shelters.map((s) => [s.id, s]));
  const campaigns = new Map(data.campaigns.map((c) => [c.id, c]));
  return { shelter: (id) => shelters.get(id), campaign: (id) => campaigns.get(id) };
}

export function entriesFor(data, shelterId) {
  return (data.ledger || [])
    .filter((l) => !shelterId || l.shelter === shelterId)
    .sort(byNewest);
}

/* ---------- Home page ticker ---------- */

let tickerPaused = false;
export const toggleTicker = () => (tickerPaused = !tickerPaused);
export const isTickerPaused = () => tickerPaused;

export function recordTicker(data) {
  const { shelter, campaign } = lookup(data);
  const items = [
    ...(data.ledger || []).map((l) => ({ kind: "ledger", r: l })),
    ...data.updates.map((u) => ({ kind: "update", r: u })),
  ]
    .filter(({ r }) => shelter(r.shelter) && campaign(r.campaign))
    .sort((a, b) => byNewest(a.r, b.r))
    .slice(0, 10);

  // No records yet: keep the original three promises, standing still.
  if (!items.length)
    return `<section class="trust-strip"><span>Kindness, with clarity.</span><div>✓ Direct shelter support</div><div>✓ Visible care updates</div><div>✓ Thoughtful adoption</div></section>`;

  const item = ({ kind, r }, focusable) => {
    const s = shelter(r.shelter).name;
    const c = campaign(r.campaign).title;
    const tab = focusable ? "" : ' tabindex="-1"';
    const text =
      kind === "update"
        ? `${esc(s)} posted a care update on “${esc(c)}”`
        : r.change < 0
          ? `${esc(s)} corrected “${esc(c)}” by ${signed(r.change)}`
          : `${esc(s)} reported ${signed(r.change)} for “${esc(c)}”`;
    const tag = kind === "update" ? r.label : "Shelter-reported";
    return `<li><a href="#/campaign/${esc(r.campaign)}"${tab}><span class="ticker-tag">${esc(tag)}</span>${text}<time datetime="${esc(r.created)}">${date(r.created)}</time></a></li>`;
  };
  const list = (focusable) =>
    `<ul class="ticker-copy"${focusable ? "" : ' aria-hidden="true"'}>${items.map((i) => item(i, focusable)).join("")}</ul>`;

  // Two identical copies slide left by exactly one copy's width, so the loop has no seam.
  return `<section class="trust-strip ticker${tickerPaused ? " paused" : ""}" aria-label="Latest from the funding and care record">
    <span class="ticker-label">Kindness, with clarity.</span>
    <div class="ticker-window"><div class="ticker-move" style="--ticker-duration:${items.length * 7}s">${list(true)}${list(false)}</div></div>
    <button type="button" class="ticker-pause" aria-pressed="${tickerPaused}" aria-label="${tickerPaused ? "Play" : "Pause"} the moving record">${tickerPaused ? "▶" : "❚❚"}</button>
    ${link("/funding-record", "See the funding record " + arrow, "button small ticker-more")}
  </section>`;
}

/* ---------- Shared table ---------- */

export function ledgerTable(data, rows, { showShelter = true } = {}) {
  const { shelter, campaign } = lookup(data);
  if (!rows.length)
    return `<p class="empty">No funding changes reported yet. Each time the shelter updates a total, it will appear here with its date.</p>`;
  return `<div class="ledger-wrap"><table class="ledger-table">
    <thead><tr><th scope="col">Date</th>${showShelter ? '<th scope="col">Shelter</th>' : ""}<th scope="col">Care request</th><th scope="col" class="num">Change</th><th scope="col" class="num">Reported total</th><th scope="col">Shelter’s note</th></tr></thead>
    <tbody>${rows
      .map((l) => {
        const c = campaign(l.campaign);
        const s = shelter(l.shelter);
        const correction = l.change < 0;
        return `<tr${correction ? ' class="correction"' : ""}>
          <td data-label="Date"><time datetime="${esc(l.created)}">${date(l.created)}</time></td>
          ${showShelter ? `<td data-label="Shelter">${s ? link("/shelter/" + s.id, esc(s.name)) : "Removed shelter"}</td>` : ""}
          <td data-label="Care request">${c ? link("/campaign/" + c.id, esc(c.title)) : "Removed request"}</td>
          <td data-label="Change" class="num change">${signed(l.change)}${correction ? '<span class="tiny-tag">Correction</span>' : ""}</td>
          <td data-label="Reported total" class="num">${money(l.reported)}${c ? `<small> of ${money(c.target)}</small>` : ""}</td>
          <td data-label="Shelter’s note" class="note">${l.note ? esc(l.note) : '<span class="muted">No note</span>'}</td>
        </tr>`;
      })
      .join("")}</tbody></table></div>`;
}

/* ---------- Full page ---------- */

export function fundingRecordPage(data, shelterId) {
  if (shelterId && !data.shelters.some((s) => s.id === shelterId)) shelterId = "";
  const rows = entriesFor(data, shelterId);
  const shown = shelterId ? data.shelters.filter((s) => s.id === shelterId) : data.shelters;
  const summary = shown
    .map((s) => {
      const requests = data.campaigns.filter((c) => c.shelter === s.id);
      const entries = entriesFor(data, s.id);
      const total = requests.reduce((t, c) => t + Number(c.reported || 0), 0);
      return `<li><div><b>${link("/shelter/" + s.id, esc(s.name))}</b><span>${esc(s.location)}</span></div><div><b>${money(total)}</b><span>reported across ${requests.length} care ${requests.length === 1 ? "request" : "requests"}</span></div><div><b>${entries.length}</b><span>${entries.length === 1 ? "entry" : "entries"}${entries[0] ? ", latest " + date(entries[0].created) : ""}</span></div></li>`;
    })
    .join("");
  const chips = [["", "All shelters"], ...data.shelters.map((s) => [s.id, s.name])]
    .map(
      ([id, name]) =>
        `<a class="chip${id === (shelterId || "") ? " selected" : ""}" href="#/funding-record${id ? "/" + id : ""}"${id === (shelterId || "") ? ' aria-current="page"' : ""}>${esc(name)}</a>`,
    )
    .join("");
  return `${title("FOLLOW THE MONEY", "The funding <em>record.</em>", "Every change to what a shelter reports receiving, with its date. Nothing here can be edited or deleted.")}
  <div class="funding-page">
    <div class="gentle-note"><b>How to read this.</b> Donations go straight to each shelter’s own account, so PAWFUND Me never sees the money. These figures are the shelter’s own dated reports. Each time a total changes, the change is saved as a new entry. Mistakes are fixed with a new correction entry, so earlier entries stay visible.${data.demo ? " This demo uses fictional amounts." : ""}</div>
    ${giftCheck()}<div class="chips funding-filters" role="group" aria-label="Filter by shelter">${chips}</div>
    <h2 class="viz-heading">Impact at a glance</h2>${impactStats(data, shelterId)}<div class="viz-grid">${growthChart(data, shelterId)}${goalBars(data, shelterId)}</div><h2 class="viz-heading">By shelter</h2><ul class="ledger-summary">${summary}</ul>
    <div class="row funding-head"><h2>${shelterId ? "Entries" : "All entries"} <span class="muted">(${rows.length})</span></h2>${rows.length ? `<button type="button" class="button small outline" id="ledger-csv" data-shelter="${esc(shelterId || "")}">Download as CSV</button>` : ""}</div>
    ${ledgerTable(data, rows, { showShelter: !shelterId })}
    <p class="fine">Want proof behind a number? Open the care request to see its updates and their evidence labels: Shelter-reported, Receipt attached, or Provider-confirmed. ${link("/transparency", "What the labels mean", "text-link")}</p>
  </div>`;
}

/* ---------- Small sections for other pages ---------- */

export function shelterFunding(data, s) {
  const rows = entriesFor(data, s.id);
  return `<section class="profile-section"><div class="section-top"><div><span class="eyebrow">FOLLOW THE MONEY</span><h2>Our funding <em>record.</em></h2><p>Every change ${esc(s.name)} has reported, with its date.</p></div>${rows.length > 5 ? link("/funding-record/" + s.id, `See all ${rows.length} entries ${arrow}`, "text-link") : link("/funding-record/" + s.id, "Open the full record " + arrow, "text-link")}</div>${goalBars(data, s.id)}${ledgerTable(data, rows.slice(0, 5), { showShelter: false })}</section>`;
}

export function campaignHistory(data, c) {
  const rows = (data.ledger || []).filter((l) => l.campaign === c.id).sort(byNewest);
  if (!rows.length) return "";
  return `<div class="mini-ledger"><b>How this total changed</b><ol>${rows
    .slice(0, 4)
    .map(
      (l) =>
        `<li class="${l.change < 0 ? "correction" : ""}"><time datetime="${esc(l.created)}">${date(l.created)}</time><span>${signed(l.change)}${l.change < 0 ? " correction" : ""}</span></li>`,
    )
    .join("")}</ol>${link("/funding-record/" + c.shelter, (rows.length > 4 ? `All ${rows.length} entries` : "Full funding record") + " " + arrow, "text-link")}</div>`;
}

/* ---------- CSV download ---------- */

export function ledgerCsv(data, shelterId) {
  const { shelter, campaign } = lookup(data);
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const head = ["Date", "Shelter", "Care request", "Change (PHP)", "Previous total (PHP)", "Reported total (PHP)", "Shelter note"];
  const lines = entriesFor(data, shelterId).map((l) =>
    [l.created, shelter(l.shelter)?.name, campaign(l.campaign)?.title, l.change, l.previous, l.reported, l.note]
      .map(cell)
      .join(","),
  );
  return [head.map(cell).join(","), ...lines].join("\r\n");
}

/* ---------- Impact: stat tiles and charts ----------
   Every number here comes from shelter-reported totals and labeled updates.
   Charts are hand-drawn SVG so the site needs no chart library. */

// Fixed colors per shelter, in shelter order, so a shelter keeps its color when you filter.
// Checked for colorblind separation; each line is also labeled with its name.
const SERIES = ["#ad375f", "#2a78d6", "#b5790c"];
const colorFor = (data, shelterId) =>
  SERIES[data.shelters.findIndex((s) => s.id === shelterId) % SERIES.length];
const compact = (n) =>
  n >= 1e6 ? "₱" + +(n / 1e6).toFixed(1) + "M" : n >= 1e4 ? "₱" + +(n / 1e3).toFixed(1) + "K" : money(n);

function scope(data, shelterId) {
  const inScope = (r) => !shelterId || r.shelter === shelterId;
  return {
    campaigns: data.campaigns.filter(inScope),
    animals: data.animals.filter(inScope),
    updates: data.updates.filter(inScope),
    shelters: data.shelters.filter((s) => !shelterId || s.id === shelterId),
  };
}

export function impactStats(data, shelterId) {
  const s = scope(data, shelterId);
  const reported = s.campaigns.reduce((t, c) => t + Number(c.reported || 0), 0);
  const target = s.campaigns.reduce((t, c) => t + Number(c.target || 0), 0);
  const proof = s.updates.filter((u) => u.label !== "Shelter-reported").length;
  const tile = (label, value, sub) =>
    `<div class="stat-tile"><span class="stat-label">${label}</span><b class="stat-value">${value}</b><span class="stat-sub">${sub}</span></div>`;
  return `<div class="stat-row">${[
    tile("Reported received", money(reported), `across ${s.campaigns.length} care ${s.campaigns.length === 1 ? "request" : "requests"}`),
    tile("Of care goals", target ? Math.round((reported / target) * 100) + "%" : "–", `of ${money(target)} needed`),
    tile("Animals in care", s.animals.length, `with ${s.shelters.length} ${s.shelters.length === 1 ? "shelter" : "shelters"}`),
    tile("Updates with proof", `${proof} of ${s.updates.length}`, "receipt or provider-confirmed"),
  ].join("")}</div>`;
}

// Bars: how far each care request is toward its goal. Values are written out, so no hover is needed.
export function goalBars(data, shelterId) {
  const rows = scope(data, shelterId).campaigns
    .slice()
    .sort((a, b) => b.reported / b.target - a.reported / a.target);
  if (!rows.length) return "";
  return `<figure class="viz-card"><figcaption><b>Progress toward each care goal</b><span>Shelter-reported total against the amount the care plan needs.</span></figcaption><ul class="goal-bars">${rows
    .map((c) => {
      const pct = Math.min(100, (c.reported / c.target) * 100);
      return `<li><div class="goal-head">${link("/campaign/" + c.id, esc(c.title))}<span><b>${money(c.reported)}</b> of ${money(c.target)}, ${Math.round(pct)}%</span></div><div class="goal-track" role="img" aria-label="${esc(c.title)}: ${money(c.reported)} of ${money(c.target)} reported, ${Math.round(pct)} percent"><span style="width:${pct}%;background:${colorFor(data, c.shelter)}"></span></div></li>`;
    })
    .join("")}</ul></figure>`;
}

// Line chart placeholder; drawChart() fills it after the page is on screen, at its real width.
export function growthChart(data, shelterId, { combined = false, height = 260 } = {}) {
  if (!entriesFor(data, shelterId).length) return "";
  return `<figure class="viz-card"><figcaption><b>${combined ? "Reported support over time" : "How reported totals grew"}</b><span>${combined ? "All shelters together." : "Each step is one dated entry from the record below. Dips are corrections."}</span></figcaption><div class="growth-chart" data-shelter="${esc(shelterId || "")}" data-combined="${combined}" data-height="${height}"></div></figure>`;
}

function growthSeries(data, shelterId, combined) {
  const entries = entriesFor(data, shelterId).slice().reverse(); // oldest first
  const groups = combined
    ? [{ id: "all", name: "All shelters", color: SERIES[0] }]
    : scope(data, shelterId).shelters.map((s) => ({ id: s.id, name: s.name, color: colorFor(data, s.id) }));
  // Running total per shelter = sum of each of its requests' latest reported value.
  const latest = new Map();
  const points = new Map(groups.map((g) => [g.id, [{ t: 0, v: 0 }]]));
  const times = [];
  for (const e of entries) {
    latest.set(e.campaign, { shelter: e.shelter, v: e.reported });
    const t = Date.parse(e.created);
    times.push(t);
    for (const g of groups) {
      let v = 0;
      for (const x of latest.values()) if (combined || x.shelter === g.id) v += x.v;
      points.get(g.id).push({ t, v });
    }
  }
  const start = times[0] - 2 * 86400000;
  const end = Math.max(Date.now(), times.at(-1)) ;
  for (const g of groups) {
    const p = points.get(g.id);
    p[0].t = start;
    p.push({ t: end, v: p.at(-1).v });
  }
  return { groups, points, times, start, end };
}

const NS = "http://www.w3.org/2000/svg";
const el = (name, attrs, parent) => {
  const n = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  parent?.appendChild(n);
  return n;
};
// Axis scale: a round grid step (1, 2 or 5 × 10ⁿ) with at most 5 lines, ending just above the data.
const niceScale = (v) => {
  const raw = Math.max(v, 1) / 5;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((k) => k * pow).find((k) => k >= raw);
  return { step, max: Math.ceil(Math.max(v, 1) / step) * step };
};
const shortDate = (t) => new Date(t).toLocaleDateString("en-PH", { month: "short", day: "numeric" });

export function drawCharts(data) {
  document.querySelectorAll(".growth-chart").forEach((box) => {
    const { groups, points, times, start, end } = growthSeries(data, box.dataset.shelter, box.dataset.combined === "true");
    const W = Math.max(280, box.clientWidth);
    const H = Number(box.dataset.height);
    const labelRoom = groups.length > 1 && W > 560 ? 150 : 16;
    const m = { top: 14, right: labelRoom, bottom: 30, left: 58 };
    const iw = W - m.left - m.right, ih = H - m.top - m.bottom;
    const { step, max } = niceScale(Math.max(...groups.map((g) => Math.max(...points.get(g.id).map((p) => p.v)))));
    const x = (t) => m.left + ((t - start) / (end - start)) * iw;
    const y = (v) => m.top + ih - (v / max) * ih;
    box.textContent = "";
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img",
      "aria-label": `Line chart of reported totals over time for ${groups.map((g) => g.name).join(", ")}. Exact values are in the record table.` }, box);
    // Grid: four solid hairlines, labeled in compact pesos.
    for (let i = 0; i <= max / step; i++) {
      const v = step * i;
      el("line", { x1: m.left, x2: m.left + iw, y1: y(v), y2: y(v), class: i ? "grid" : "axis" }, svg);
      el("text", { x: m.left - 10, y: y(v) + 4, "text-anchor": "end", class: "tick" }, svg).textContent = compact(v);
    }
    const ticks = W < 480 ? 3 : 5;
    for (let i = 0; i < ticks; i++) {
      const t = start + ((end - start) * i) / (ticks - 1);
      el("text", { x: x(t), y: H - 8, "text-anchor": i === 0 ? "start" : i === ticks - 1 ? "end" : "middle", class: "tick" }, svg).textContent = shortDate(t);
    }
    // Step lines: a total stays flat until the shelter reports a change.
    const ends = [];
    for (const g of groups) {
      const p = points.get(g.id);
      let d = `M${x(p[0].t)},${y(p[0].v)}`;
      for (let i = 1; i < p.length; i++) d += `H${x(p[i].t)}V${y(p[i].v)}`;
      el("path", { d, fill: "none", stroke: g.color, "stroke-width": 2, "stroke-linejoin": "round" }, svg);
      ends.push({ g, v: p.at(-1).v });
    }
    // Direct labels at the line ends (wide screens); a legend otherwise.
    if (labelRoom > 16) {
      ends.sort((a, b) => b.v - a.v);
      let lastY = -Infinity;
      for (const { g, v } of ends) {
        const ly = Math.max(y(v) + 4, lastY + 30);
        lastY = ly;
        el("circle", { cx: m.left + iw, cy: y(v), r: 4, fill: g.color, stroke: "#fff", "stroke-width": 2 }, svg);
        el("text", { x: m.left + iw + 10, y: ly - 4, class: "end-name" }, svg).textContent = g.name;
        el("text", { x: m.left + iw + 10, y: ly + 10, class: "end-value" }, svg).textContent = money(v);
      }
    } else if (groups.length > 1) {
      const legend = document.createElement("div");
      legend.className = "viz-legend";
      for (const { g, v } of ends) {
        const item = document.createElement("span");
        const key = document.createElement("i");
        key.style.background = g.color;
        item.append(key, document.createTextNode(`${g.name} ${money(v)}`));
        legend.append(item);
      }
      box.append(legend);
    }
    // Hover: a crosshair snaps to the nearest dated entry and lists every line's value there.
    const hair = el("line", { y1: m.top, y2: m.top + ih, class: "crosshair", visibility: "hidden" }, svg);
    const dots = groups.map((g) => el("circle", { r: 5, fill: g.color, stroke: "#fff", "stroke-width": 2, visibility: "hidden" }, svg));
    const tip = document.createElement("div");
    tip.className = "viz-tip";
    tip.hidden = true;
    box.append(tip);
    const valueAt = (g, t) => {
      let v = 0;
      for (const p of points.get(g.id)) if (p.t <= t) v = p.v;
      return v;
    };
    const show = (t) => {
      const hx = x(t);
      hair.setAttribute("x1", hx); hair.setAttribute("x2", hx); hair.setAttribute("visibility", "visible");
      tip.textContent = "";
      const head = document.createElement("b");
      head.textContent = new Date(t).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
      tip.append(head);
      groups.forEach((g, i) => {
        const v = valueAt(g, t);
        dots[i].setAttribute("cx", hx); dots[i].setAttribute("cy", y(v)); dots[i].setAttribute("visibility", "visible");
        const row = document.createElement("div");
        const key = document.createElement("i");
        key.style.background = g.color;
        const val = document.createElement("strong");
        val.textContent = money(v);
        row.append(key, val, document.createTextNode(" " + g.name));
        tip.append(row);
      });
      tip.hidden = false;
      const left = Math.min(Math.max(hx + 12, 0), W - tip.offsetWidth - 4);
      tip.style.left = (hx + 12 + tip.offsetWidth > W ? hx - tip.offsetWidth - 12 : left) + "px";
      tip.style.top = m.top + "px";
    };
    const hide = () => {
      hair.setAttribute("visibility", "hidden");
      dots.forEach((d) => d.setAttribute("visibility", "hidden"));
      tip.hidden = true;
    };
    const hit = el("rect", { x: m.left, y: m.top, width: iw, height: ih, fill: "transparent", tabindex: 0,
      "aria-label": "Explore values by date. Use the left and right arrow keys." }, svg);
    let idx = times.length - 1;
    hit.addEventListener("pointermove", (ev) => {
      const r = svg.getBoundingClientRect();
      const px = ((ev.clientX - r.left) / r.width) * W;
      let best = 0;
      times.forEach((t, i) => { if (Math.abs(x(t) - px) < Math.abs(x(times[best]) - px)) best = i; });
      idx = best;
      show(times[idx]);
    });
    hit.addEventListener("pointerleave", hide);
    hit.addEventListener("focus", () => show(times[idx]));
    hit.addEventListener("blur", hide);
    hit.addEventListener("keydown", (ev) => {
      if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
      ev.preventDefault();
      idx = Math.min(times.length - 1, Math.max(0, idx + (ev.key === "ArrowRight" ? 1 : -1)));
      show(times[idx]);
    });
  });
}

// Home page: a short "difference so far" band leading to the full record.
export function impactBand(data) {
  if (!(data.ledger || []).length) return "";
  return `<section class="impact-band"><div class="impact-intro"><span class="eyebrow">THE DIFFERENCE SO FAR</span><h2>Kindness you <em>can count.</em></h2><p>Totals are reported by each shelter and kept as a dated record. Nothing is edited after the fact.</p>${link("/funding-record", "Open the funding record " + arrow, "button")}</div><div class="impact-body">${impactStats(data)}${growthChart(data, "", { combined: true, height: 200 })}</div></section>`;
}
