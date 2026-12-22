import { infoPage } from "./views/content.js";
import { applicationPage, applicationReceipt } from "./views/application.js";
import {
  esc,
  money,
  date,
  mascotMark,
  arrow,
  heart,
  link,
  field,
  area,
  select,
  formEnd,
  title,
} from "./ui.js";
import { VERSION, CARE_STAGES } from "./config.js";
import { dashboard } from "./views/dashboard.js";
import {
  fundingRecordPage,
  recordTicker,
  shelterFunding,
  campaignHistory,
  ledgerCsv,
  toggleTicker,
  impactBand,
  drawCharts,
} from "./views/funding.js";
import { gallery, proofSection, giftChooser, giftCheck, photoSrc, bindAll } from "./views/proof.js";
import { bindVerify } from "./views/verify.js";
import { heroHearts, animatePage } from "./motion.js";
import { avatar, coverOf, photoGrid, mapCard, verifiedCard, bindShelter } from "./views/shelter.js";
const $ = (s) => document.querySelector(s);
let state = {
  data: null,
  user: null,
  manage: null,
  filter: "All",
  query: "",
  tab: "overview",
  applicationFilter: "All",
  city: "All",
  sort: "recommended",
  listingStatus: "All",
  activeShelter: "",
};
async function api(path, method = "GET", data) {
  const res = await fetch("/api/" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    ...(data ? { body: JSON.stringify(data) } : {}),
  });
  const result = await res.json();
  if (!res.ok) throw Error(result.error || "Request failed.");
  return result;
}
let toastTimer;
function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 5000);
}
const shelter = (id) => state.data.shelters.find((s) => s.id === id);
const img = (a, cls = "") =>
  `<img class="${cls}" src="${a.image?.startsWith("/media/") ? esc(a.image) : "/" + esc(a.image || "biscuit") + ".svg"}" alt="${a.image?.startsWith("/media/") ? "Photo" : "Illustration"} of ${esc(a.name || a.title)}" loading="lazy">`;
function header() {
  const route = location.hash.slice(1) || "/";
  return `<div class="demo-bar">${state.data.demo ? "A little preview of a kinder world. Fictional animals & shelters · No real donations." : "Small shelters. Clear updates. Better beginnings."}</div><header><a class="brand" href="#/">${mascotMark}<span>pawfund<span class="brand-me">me</span><small>LITTLE PAWS. LOTS OF LOVE.</small></span></a><nav aria-label="Main navigation">${link("/campaigns", "Find a cause", route.startsWith("/campaign") ? "active" : "")}${link("/adopt", "Find a friend", route.startsWith("/adopt") ? "active" : "")}${link("/shelters", "Our shelters", route.startsWith("/shelter") ? "active" : "")}${link("/how-it-works", "How it works", route === "/how-it-works" ? "active" : "")}${link("/funding-record", "Funding record", "nav-record" + (route.startsWith("/funding-record") ? " active" : ""))}</nav>${link(state.user ? "/dashboard" : "/login", state.user ? "My shelter " + arrow : "For shelters " + arrow, "button small outline")}<button class="menu-toggle" aria-label="Toggle navigation" aria-expanded="false">☰</button></header>`;
}
function footer() {
  return `<footer><div class="footer-top"><div><a class="brand" href="#/">${mascotMark}<span>pawfund<span class="brand-me">me</span></span></a><p>Little acts of love.<br>Life-changing second chances.</p></div><div><b>Make a difference</b>${link("/campaigns", "Support a cause")}${link("/adopt", "Find a friend")}${link("/shelters", "Meet the shelters")}</div><div><b>Built on kindness</b>${link("/how-it-works", "How it works")}${link("/about", "Our little mission")}${link("/faq", "Questions & answers")}${link("/transparency", "Our transparency promise")}${link("/funding-record", "Funding record")}${link("/application", "Check an application")}${link("/adoption-guide", "Adoption guide")}${link("/privacy", "Privacy & adoption")}${link("/report", "Report a concern")}</div><div class="footer-note">Made for the little ones.<br>And the people who show up for them.<span>With love, from the Philippines ♡</span></div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} PAWFUND Me · ${VERSION}</span><span>${state.data.demo ? "Portfolio demo · All stories are fictional" : "Donations go directly to shelters. Adoption decisions stay with shelters."}</span></div></footer>`;
}
function campaignCard(c) {
  const s = shelter(c.shelter);
  return `<article class="card campaign-card"><a class="card-image" href="#/campaign/${c.id}">${img(c)}<span class="image-label">${c.closed ? "Request closed" : esc(c.category)}</span><span class="image-arrow">${arrow}</span></a><div class="card-body"><span class="location">⌖ ${esc(s?.location)}</span><h3>${link("/campaign/" + c.id, esc(c.title))}</h3><p>${esc(c.description)}</p><div class="progress" role="progressbar" aria-label="Shelter-reported funding" aria-valuenow="${Math.min(100, Math.round((c.reported / c.target) * 100))}" aria-valuemin="0" aria-valuemax="100"><span style="width:${Math.min(100, (c.reported / c.target) * 100)}%"></span></div><div class="funding"><strong>${money(c.reported)} <small>reported</small></strong><span>of ${money(c.target)}</span></div><div class="card-bottom"><span>♡ ${esc(s?.name)}</span><span class="tiny-tag">${c.closed ? "Closed" : "Care in progress"}</span></div></div></article>`;
}
function animalCard(a) {
  const s = shelter(a.shelter);
  return `<article class="card animal-card"><div class="card-image">${gallery(a, { href: "/animal/" + a.id, extra: `<span class="image-label ${a.status === "Open for adoption" ? "green" : ""}">${esc(a.status)}</span><a class="image-arrow" href="#/animal/${a.id}" aria-label="Meet ${esc(a.name)}">♡</a>` })}</div><div class="card-body"><div class="row"><h3>${link("/animal/" + a.id, esc(a.name))}</h3><span class="sex">${a.sex === "Female" ? "♀" : "♂"}</span></div><p>${esc(a.age)} · ${esc(a.sex)} · ${esc(a.species)}</p><span class="location">⌖ ${esc(s?.location)} · ${esc(s?.name)}</span></div></article>`;
}
function home() {
  const d = state.data;
  const heroAnimal = d.animals.find((a) => a.id === "luna") || d.animals[0];
  return `<section class="hero"><div class="hero-copy"><span class="eyebrow"><span class="little-dot"></span> SMALL ACTS. BIG HAPPY ENDINGS.</span><h1>A little help.<br>A <em>whole new</em><br>life.</h1><p>Help a shelter. Heal a little heart. Find your forever friend.<br class="desktop"> Every act of kindness has a story. Follow yours.</p><div class="hero-actions">${link("/campaigns", "Find a cause " + arrow, "button")}${link("/adopt", "Meet your new friend ♡", "button cream")}</div><div class="hero-foot"><span class="mini-mascot">${mascotMark}</span><span>For the ones with paws.<br><b>And the people with big hearts.</b></span></div></div><div class="hero-art"><div class="art-note">a little love<br>goes a long way ${heart}</div>${heroHearts}<img src="/mascot.png?v=1.1.3" alt="A brown Aspin and a calico cat cuddling a heart, the PAWFUND Me mascots" class="hero-mascot" fetchpriority="high" width="512" height="512"><span class="love-sticker">${heart} the cuddle club</span><div class="floating-note"><span class="round-icon">${heroAnimal ? img(heroAnimal) : mascotMark}</span><div><b>${heroAnimal ? "Meet " + esc(heroAnimal.name) : "A kinder next chapter"}</b><span>A small paw. A big new beginning.</span></div>${heroAnimal ? link("/animal/" + heroAnimal.id, arrow, "round-link") : link("/shelters", arrow, "round-link")}</div><span class="hero-spark" aria-hidden="true">${heart}</span><span class="hero-caption">${d.demo ? "FICTIONAL STORY · REAL POSSIBILITIES" : "SMALL SHELTERS · BIG HEARTS"}</span></div></section>${recordTicker(d)}<section class="section"><div class="section-top"><div><span class="eyebrow">A LITTLE GOES A LONG WAY</span><h2>Small needs. <em>Big possibilities.</em></h2><p>Real care starts with a specific need. Here’s how you can help.</p></div>${link("/campaigns", "Explore all causes " + arrow, "text-link")}</div><div class="grid three">${
    d.campaigns
      .filter((c) => !c.closed)
      .slice(0, 3)
      .map(campaignCard)
      .join("") || "<p>New care requests will appear here.</p>"
  }</div><p class="data-note">${d.demo ? "Illustrative amounts only. " : ""}Funding totals are shelter-reported, not payment confirmations.</p></section>${impactBand(d)}<section class="transparency-banner"><div class="ledger-preview"><div class="ledger-title"><span>THE CARE RECORD</span><span>${arrow}</span></div><div><span class="step-dot done">✓</span><span>A need is shared<small>Clear costs. A named shelter.</small></span></div><div><span class="step-dot done">✓</span><span>Kindness finds its way<small>Support goes directly to the shelter.</small></span></div><div><span class="step-dot">♡</span><span>You follow the difference<small>Receipts, updates, and next chapters.</small></span></div></div><div><span class="eyebrow">TRUST IS SOMETHING WE BUILD</span><h2>Less wondering.<br><em>More knowing.</em></h2><p>You deserve to see what happens after you help. Follow a care record from a shelter’s first request to its latest update—with clear labels for what’s been reported and confirmed.</p>${link("/transparency", "Our transparency promise " + arrow, "button cream")}</div></section><section class="section"><div class="section-top"><div><span class="eyebrow">YOUR NEXT CHAPTER HAS PAWS</span><h2>A friend worth <em>finding.</em></h2><p>Some hearts just need a place to call home.</p></div>${link("/adopt", "Meet everyone " + arrow, "text-link")}</div><div class="grid three">${d.animals
    .filter((a) => a.status === "Open for adoption")
    .map(animalCard)
    .join("")}${d.animals
    .filter((a) => a.status === "Preparing for adoption")
    .slice(0, 1)
    .map(animalCard)
    .join(
      "",
    )}</div></section><section class="shelter-cta"><span class="eyebrow">SMALL SHELTER. ENORMOUS HEART.</span><h2>You show up for them.<br>Let’s help people <em>show up for you.</em></h2><p>A simple home for your care requests, updates, and adoptable animals.</p>${link("/register", "Join as a shelter " + arrow, "button")}<span class="cta-foot">Free to join. Built for small Philippine rescues.</span></section>`;
}
function filterControls(type) {
  const cities = [
    "All",
    ...new Set(state.data.shelters.map((s) => s.location)),
  ].sort((a, b) => (a === "All" ? -1 : b === "All" ? 1 : a.localeCompare(b)));
  return `<div class="discovery-controls"><div class="search-field"><span aria-hidden="true">⌕</span><input id="search" type="search" placeholder="Search by name, shelter, or city" aria-label="Search" value="${esc(state.query)}"></div><div class="discovery-selects">${select(
    "City",
    "cityFilter",
    cities.map((c) => [c, c === "All" ? "All cities" : c]),
    state.city,
  )}${select(
    "Sort by",
    "sortFilter",
    type === "shelters"
      ? [
          ["recommended", "Shelter name"],
          ["city", "City"],
        ]
      : [
          [
            "recommended",
            type === "adopt" ? "Ready for a home" : "Open requests first",
          ],
          ["name", "Name A–Z"],
          ["newest", "Newest first"],
        ],
    state.sort,
  )}${type === "campaigns" ? select("Request status", "listingStatus", ["All", "Open", "Closed"], state.listingStatus) : ""}</div></div>`;
}
function listing(type) {
  const animals = type === "adopt";
  let list = animals ? state.data.animals : state.data.campaigns;
  const categories = animals
    ? ["All", "Dogs", "Cats", "Open for adoption"]
    : [
        "All",
        "Medical care",
        "Food & supplies",
        "Preventive care",
        "Shelter needs",
      ];
  list = list.filter(
    (x) =>
      (state.filter === "All" ||
        (state.filter === "Dogs"
          ? x.species === "Dog"
          : state.filter === "Cats"
            ? x.species === "Cat"
            : animals
              ? x.status === state.filter
              : x.category === state.filter)) &&
      (state.city === "All" || shelter(x.shelter)?.location === state.city) &&
      (animals ||
        state.listingStatus === "All" ||
        (state.listingStatus === "Closed" ? x.closed : !x.closed)) &&
      `${x.name || x.title} ${shelter(x.shelter)?.name} ${shelter(x.shelter)?.location}`
        .toLowerCase()
        .includes(state.query.toLowerCase()),
  );
  list = list
    .slice()
    .sort((a, b) =>
      state.sort === "name"
        ? (a.name || a.title).localeCompare(b.name || b.title)
        : state.sort === "newest"
          ? (b.created || "").localeCompare(a.created || "")
          : animals
            ? Number(b.status === "Open for adoption") -
              Number(a.status === "Open for adoption")
            : Number(a.closed) - Number(b.closed),
    );
  return `${title(animals ? "MAKE ROOM FOR A LITTLE LOVE" : "KINDNESS STARTS HERE", animals ? "Find your <em>kind of friend.</em>" : "Find a cause. <em>Make a difference.</em>", animals ? "A sleepy sidekick? A tiny explorer? Your next chapter might have paws." : "A vet visit. A full bowl. A little hope. Help with a specific need and follow the care.")}<section class="listing"><div class="chips discovery-chips" role="group" aria-label="Filter results">${categories.map((c) => `<button class="chip ${state.filter === c ? "selected" : ""}" data-filter="${c}">${c}</button>`).join("")}</div>${filterControls(type)}<div class="result-heading"><p class="result-count" aria-live="polite">${list.length} ${animals ? "little lives" : "care requests"} to discover</p><span>${animals ? "Thoughtful matches. Second chances." : "Specific needs. Clear updates."}</span></div><div class="grid three">${list.map(animals ? animalCard : campaignCard).join("") || '<div class="empty"><span class="empty-heart">♡</span><h2>No little matches yet.</h2><p>Try another city or clear your filters.</p><button class="button outline" id="clear-filters">Clear filters</button></div>'}</div><aside class="gentle-note">${animals ? "A thoughtful match takes time. Applications go privately to the shelter, and donations never buy adoption priority." : "Donations go directly to the shelter’s approved account. Amounts shown are shelter reports, not payment confirmations."}</aside>${animals ? `<div class="adoption-promo"><div><span class="eyebrow">A LITTLE PREPARATION GOES A LONG WAY</span><h2>Ready for <em>forever?</em></h2><p>Know what to ask before welcoming a new friend home.</p></div>${link("/adoption-guide", "Read the adoption guide " + arrow, "button cream")}</div>` : ""}</section>`;
}
function shelterCard(s) {
  const animals = state.data.animals.filter((a) => a.shelter === s.id);
  const requests = state.data.campaigns.filter(
    (c) => c.shelter === s.id && !c.closed,
  );
  return `<article class="card shelter-card"><a class="shelter-card-cover" href="#/shelter/${s.id}" tabindex="-1" aria-hidden="true">${coverOf(s) ? `<img src="${esc(photoSrc(coverOf(s)))}" alt="" loading="lazy">` : ""}</a><div class="row">${avatar(s, "small")}<span class="tag verified-tag">✓ Verified</span>${s.demo ? '<span class="tag">Demo</span>' : ""}</div><span class="location">⌖ ${esc(s.location)}</span><h3>${link("/shelter/" + s.id, esc(s.name))}</h3><p>${esc(s.description)}</p><div class="shelter-counts"><span><b>${animals.length}</b> little lives</span><span><b>${requests.length}</b> open requests</span></div>${link("/shelter/" + s.id, "Meet the shelter " + arrow, "text-link")}</article>`;
}
function shelterDirectory() {
  let shelters = state.data.shelters.filter(
    (s) =>
      (state.city === "All" || s.location === state.city) &&
      `${s.name} ${s.location} ${s.description}`
        .toLowerCase()
        .includes(state.query.toLowerCase()),
  );
  shelters.sort((a, b) =>
    state.sort === "city"
      ? a.location.localeCompare(b.location)
      : a.name.localeCompare(b.name),
  );
  return `${title("SMALL TEAMS. INCREDIBLE HEARTS.", "Meet the <em>people behind the paws.</em>", "They show up every day. Get to know the shelters making room for second chances.")}<section class="listing">${filterControls("shelters")}<p class="result-count" aria-live="polite">${shelters.length} shelters to get to know</p><div class="grid three">${shelters.map(shelterCard).join("") || '<div class="empty">No shelters match your search.<button id="clear-filters" class="button outline">Clear filters</button></div>'}</div><div class="adoption-promo"><div><h2>A small shelter with <em>a big heart?</em></h2><p>There’s room for your story here. Joining is free.</p></div>${link("/register", "Join the community " + arrow, "button")}</div></section>`;
}
function shelterPage(id) {
  const s = shelter(id);
  if (!s) return notFound();
  const animals = state.data.animals.filter((a) => a.shelter === id);
  const campaigns = state.data.campaigns.filter((c) => c.shelter === id);
  const history = state.data.updates
    .filter((u) => u.shelter === id)
    .sort((a, b) => b.created.localeCompare(a.created));
  const reported = campaigns.reduce((t, c) => t + Number(c.reported || 0), 0);
  const cover = coverOf(s);
  const stat = (n, label) => `<div><b>${n}</b><span>${label}</span></div>`;
  const tab = (target, label) => `<button type="button" data-scroll="${target}">${label}</button>`;
  return `<div class="sp-page"><a class="back" href="#/shelters">← Meet our shelters</a>
  <div class="sp-cover">${cover ? `<img src="${esc(photoSrc(cover))}" alt="${esc(s.name)} shelter">` : `<img class="sp-cover-mascot" src="/mascot.png?v=1.1.3" alt="">`}</div>
  <div class="sp-head">${avatar(s)}<div class="sp-title"><h1>${esc(s.name)}</h1><p class="sp-meta">⌖ ${esc(s.location)}${s.founded ? ` · Rescuing since ${esc(s.founded)}` : ""}</p><div class="sp-badges"><span class="tag verified-tag">✓ Verified${s.verifiedUntil ? " until " + date(s.verifiedUntil) : ""}</span>${s.demo ? '<span class="tag">Fictional demo shelter</span>' : ""}</div></div><div class="sp-actions"><button type="button" class="button" data-scroll="#sp-requests">Support a care request ${arrow}</button><button class="button outline share" data-share="${esc(s.name)}">Share</button>${s.facebook ? `<a class="button outline" href="${esc(s.facebook)}" target="_blank" rel="noopener noreferrer">Facebook ↗</a>` : ""}</div></div>
  <div class="sp-stats">${stat(animals.filter((a) => a.status !== "Adopted").length, "animals in care")}${stat(animals.filter((a) => a.status === "Adopted").length, "adopted")}${stat(campaigns.filter((c) => !c.closed).length, "open care requests")}${stat(money(reported), "reported received")}${stat(history.length, "care updates")}</div>
  <div class="sp-tabs" role="navigation" aria-label="On this page">${tab("#sp-about", "About")}${tab("#sp-photos", "Photos")}${tab("#sp-location", "Location")}${tab("#sp-requests", "Care requests")}${tab("#sp-animals", "Animals")}${tab("#sp-funding", "Funding")}${tab("#sp-updates", "Updates")}${tab("#proof", "Receipts")}</div>
  <div class="sp-body"><aside class="sp-side">
    <section class="sp-card" id="sp-about"><h3>About</h3><p class="preline">${esc(s.description)}</p><dl class="sp-facts">${s.visiting ? `<div><dt>Visiting</dt><dd>${esc(s.visiting)}</dd></div>` : ""}<div><dt>Contact</dt><dd>${s.contact ? esc(s.contact) : "No public contact details yet."}</dd></div>${s.facebook ? `<div><dt>Facebook</dt><dd><a href="${esc(s.facebook)}" target="_blank" rel="noopener noreferrer">${esc(s.facebook.replace(/^https:\/\/(www\.)?/, ""))}</a></dd></div>` : ""}</dl></section>
    ${verifiedCard(s)}${mapCard(s)}
    <section class="sp-card" id="sp-photos"><h3>Photos <span class="muted">${(s.photos || []).length || ""}</span></h3>${photoGrid(s)}</section>
  </aside><div class="sp-main">
    <section class="profile-section" id="sp-requests"><span class="eyebrow">A LITTLE HELP GOES A LONG WAY</span><h2>Care we can <em>make possible.</em></h2><div class="grid sp-grid">${campaigns.map(campaignCard).join("") || '<p class="empty">No care requests published yet.</p>'}</div></section>
    <section class="profile-section" id="sp-animals"><span class="eyebrow">GET TO KNOW OUR LITTLE LIVES</span><h2>Paws with <em>possibilities.</em></h2><div class="grid sp-grid">${animals.map(animalCard).join("") || '<p class="empty">Animal profiles are coming soon.</p>'}</div></section>
    <div id="sp-funding">${shelterFunding(state.data, s)}</div>
    <section class="profile-section" id="sp-updates"><span class="eyebrow">THE CARE RECORD</span><h2>Little updates. <em>Lasting care.</em></h2><div class="shelter-updates">${
      history
        .slice(0, 6)
        .map(
          (u) =>
            `<article class="application"><div class="row"><span class="tag">${esc(u.label)}</span><time>${date(u.created)}</time></div><p class="preline">${esc(u.text)}</p>${u.photos?.length ? `<div class="update-photos">${u.photos.map((p) => `<img src="${esc(photoSrc(p))}" alt="" loading="lazy">`).join("")}</div>` : ""}${link("/campaign/" + u.campaign, "Follow this care story " + arrow, "text-link")}</article>`,
        )
        .join("") || '<p class="empty">The shelter has not posted care updates yet.</p>'
    }</div></section>
    ${proofSection(state.data, history, { subject: s.name })}
  </div></div></div>`;
}
function careProgress(stage) {
  const current = CARE_STAGES.indexOf(stage);
  return `<ol class="care-progress" aria-label="Shelter-reported care stages">${CARE_STAGES.map((label, i) => `<li class="${i <= current ? "reported" : ""}" ${i === current ? 'aria-current="step"' : ""}><span>${i < current ? "✓" : i + 1}</span><b>${label}</b></li>`).join("")}</ol><p class="fine">Progress is reported by the shelter. Evidence labels below show what has been supplied or independently confirmed.</p>`;
}
function updates(c) {
  const rows = state.data.updates
    .filter((u) => u.campaign === c.id)
    .sort((a, b) => b.created.localeCompare(a.created));
  return `<div class="timeline">${rows.map((u) => `<article class="update"><span class="timeline-dot"></span><div class="row"><span class="tag">${esc(u.label)}</span><time>${date(u.created)}</time></div><p class="preline">${esc(u.text)}</p>${u.photos?.length ? `<div class="update-photos">${u.photos.map((p) => `<img src="${esc(photoSrc(p))}" alt="" loading="lazy">`).join("")}<span>${u.photos.length} ${u.photos.length === 1 ? "photo" : "photos"} in Receipts & records below</span></div>` : ""}${u.evidenceUrl ? `<a class="text-link" href="${esc(u.evidenceUrl)}" target="_blank" rel="noopener noreferrer">View supporting evidence ↗</a>` : ""}</article>`).join("") || '<p class="empty">The shelter has not posted an update yet.</p>'}</div>`;
}
function campaignPage(id) {
  const c = state.data.campaigns.find((c) => c.id === id);
  if (!c) return notFound();
  const s = shelter(c.shelter);
  return `<div class="detail-wrap"><a class="back" href="#/campaigns">← All causes</a><div class="detail-grid"><div><div class="detail-image">${img(c)}<span class="image-label">${c.closed ? "Request closed" : esc(c.category)}</span></div><span class="eyebrow spaced-label">A SMALL NEED. A NEW BEGINNING.</span><h1 class="detail-title">${esc(c.title)}</h1><p class="lead">${esc(c.description)}</p><p>By ${link("/shelter/" + s.id, esc(s.name), "text-link")} · ${esc(s.location)}</p><h2>The care plan</h2><p class="preline cost-list">${esc(c.costs)}</p><h2>Follow the care</h2>${careProgress(c.stage)}<p>Stage reported by the shelter: <strong>${esc(c.stage)}</strong>. This is separate from the evidence labels below.</p>${updates(c)}<h3>If plans change</h3><p>${esc(c.unusedPolicy)}</p></div><aside><div class="support-panel"><span class="eyebrow">A LITTLE HELP MATTERS</span><h2>${money(c.reported)}</h2><p>shelter-reported toward ${money(c.target)}</p><div class="progress"><span style="width:${Math.min(100, (c.reported / c.target) * 100)}%"></span></div><small>Last reported ${date(c.reportedAt)}. Not independently reconciled.</small>${campaignHistory(state.data, c)}<hr>${c.closed ? '<div class="gentle-note">This request is closed.</div>' : giftChooser(state.data, c, s)}<button class="button outline full share" data-share="${esc(c.title)}">Share this cause ${arrow}</button><p class="fine">Donations are generally final, subject to applicable rights, payment-provider rules, and the shelter’s policy. PAWFUND Me does not process payments.</p></div><div class="small-panel">♡ Can’t donate? Sharing a cause helps it find someone who can.</div></aside></div>${proofSection(state.data, state.data.updates.filter((u) => u.campaign === c.id), { subject: "this care request" })}</div>`;
}
function animalPage(id) {
  const a = state.data.animals.find((a) => a.id === id);
  if (!a) return notFound();
  const s = shelter(a.shelter);
  const causes = state.data.campaigns.filter((c) => c.animal === a.id);
  return `<div class="detail-wrap"><a class="back" href="#/adopt">← All animals</a><div class="detail-grid"><div><div class="detail-image">${gallery(a, { big: true, extra: `<span class="image-label green">${esc(a.status)}</span>` })}</div><span class="eyebrow spaced-label">A LITTLE HEART TO GET TO KNOW</span><h1 class="detail-title">Hello, I’m <em>${esc(a.name)}.</em></h1><p class="lead">${esc(a.temperament)}</p><div class="animal-facts"><span>${esc(a.age)}</span><span>${esc(a.sex)}</span><span>${esc(a.species)}</span><span>⌖ ${esc(s.location)}</span></div><h2>My story</h2><p class="preline">${esc(a.story)}</p><h2>A home that fits</h2><p class="preline">${esc(a.needs)}</p>${causes.length ? `<h2>My care journey</h2>${causes.map((c) => `<div class="intro-panel">${link("/campaign/" + c.id, esc(c.title) + " ↗", "text-link")}${updates(c)}</div>`).join("")}` : ""}</div><aside><div class="support-panel"><span class="eyebrow">THE NEXT CHAPTER</span><h2>A home.<br>A human.<br>A whole lot of love.</h2><p>Cared for by ${link("/shelter/" + s.id, esc(s.name), "text-link")}.</p>${a.status === "Open for adoption" ? `<a class="button full" href="#/apply/${a.id}">Apply to adopt ${esc(a.name)} ♡</a>` : `<div class="gentle-note">${a.status === "Adopted" ? "A new chapter has begun. This animal has been adopted." : "Not accepting applications yet. Follow this page for updates."}</div>`}<button class="button outline full share" data-share="Meet ${esc(a.name)}">Share ${esc(a.name)}’s story ${arrow}</button><hr><h3>A thoughtful match</h3><p class="fine">Applications are reviewed by the shelter. Expect a conversation, a meeting, and an adoption agreement. Submitting an application does not guarantee adoption. Donating does not give priority.</p>${link("/adoption-guide", "Prepare for adoption " + arrow, "text-link")}</div></aside></div>${proofSection(state.data, state.data.updates.filter((u) => causes.some((c) => c.id === u.campaign)), { subject: a.name })}</div>`;
}
function applyPage(id) {
  const a = state.data.animals.find((a) => a.id === id);
  if (!a || a.status !== "Open for adoption") return notFound();
  return `${title("A NEW FRIEND STARTS WITH HELLO", `Apply to adopt <em>${esc(a.name)}.</em>`, "Tell the shelter a little about the home you can offer.")}<div class="form-wrap"><div class="gentle-note">${state.data.demo ? "Demo: use made-up details only. Applications are saved locally for the demo." : "Your application is private to the shelter and authorized platform staff."} Never include ID documents or your exact address here.</div><form id="apply-form" data-animal="${a.id}">${field("Your name", "name", "text", "", 'required maxlength="120" autocomplete="name"')}${field("Email or phone number", "contact", "text", "", 'required maxlength="180"')}${field("City / municipality (no street address)", "city", "text", "", 'required maxlength="120"')}${area("Your home, existing pets, and experience caring for animals", "home", "", 'required maxlength="3000"')}<label class="check"><input type="checkbox" name="household" required> Everyone in my household agrees to this adoption application.</label><label class="check"><input type="checkbox" name="consent" required> I agree that the shelter and authorized platform staff may use these details to assess and follow up on my application. I have read the <a href="#/privacy">privacy information</a>.</label>${formEnd("Send application ♡")}</form></div>`;
}
function authPage(register = false) {
  return `<div class="auth-layout"><aside class="auth-story"><span class="eyebrow">${register ? "SMALL SHELTERS, BIG-HEARTED PEOPLE" : "A HOME FOR YOUR GOOD WORK"}</span><h1>${register ? "You care for them.<br>We’re here <em>for you.</em>" : "Welcome <em>back.</em>"}</h1><p>${register ? "Share your shelter’s needs, introduce little lives, and keep your community close to the care. Free to join." : "Your little corner of kindness is waiting. Keep the care moving, one small update at a time."}</p><img src="/mascot.png?v=1.1.3" alt="A brown Aspin and a calico cat sharing a heart"><div class="auth-values"><span>Specific care needs</span><span>Honest updates</span><span>Thoughtful adoption</span></div></aside><section class="auth-form-panel"><span class="eyebrow">${register ? "LET’S GET TO KNOW YOUR SHELTER" : "THE SHELTER DESK"}</span><h2>${register ? "A new beginning." : "Good to see you."}</h2><p>${register ? "Create an account, then verify your shelter from your shelter desk. We only list real shelters, and every shelter renews its verification once a year." : "Sign in to manage your shelter."}</p>${state.authNotice ? `<div class="gentle-note">${esc(state.authNotice)}</div>` : ""}${state.data.demo ? '<div class="demo-notice">Portfolio demo · use fictional information only.</div>' : ""}${register ? '<div class="verify-needs"><b>To get verified you’ll need:</b><ul><li>An official paper: BAI registration, SEC certificate, mayor’s or business permit, barangay certification, or a city vet office endorsement</li><li>A government ID of the person in charge, plus a selfie holding it</li><li>At least 3 new photos of your facility and animals</li><li>Your partner vet’s contact details, and a short video call with us</li><li>A screenshot of your donation account showing the account name</li></ul></div>' : ""}<form id="${register ? "register-form" : "login-form"}">${register ? field("Shelter name", "name", "text", "", 'required maxlength="120"') + field("City / municipality", "location", "text", "", 'required maxlength="120"') + area("Tell us about your shelter", "description", "", 'required maxlength="2000"') : ""}${field("Email", "email", "email", "", 'required autocomplete="username" maxlength="254"')}${field("Password" + (register ? " (at least 12 characters)" : ""), "password", "password", "", 'required maxlength="256" ' + (register ? 'minlength="12" autocomplete="new-password"' : 'autocomplete="current-password"'))}${formEnd(register ? "Create shelter account " + arrow : "Sign in " + arrow)}</form>${state.data.demo && !register ? `<div class="demo-options"><span>Just having a look?</span><button class="button cream full" id="demo-login">Explore the shelter demo ${arrow}</button><button class="text-button" id="demo-admin">Explore admin review ${arrow}</button></div>` : ""}<p class="auth-switch">${register ? "Already registered? " + link("/login", "Sign in", "text-link") : "New here? " + link("/register", "Create a shelter account", "text-link")}</p>${link("/application", "Looking for your adoption application?", "text-link")}</section></div>`;
}
function notFound() {
  return `${title("A LITTLE DETOUR", "This page wandered off.", "The listing may not be public or the link may have changed.")}<div class="content-wrap">${link("/", "Back to home", "button")}</div>`;
}
let renderSequence = 0;
async function render() {
  const ticket = ++renderSequence;
  const path = (location.hash.slice(1) || "/").split("?")[0];
  let page;
  const [_, route, key] = path.split("/");
  if (route === "dashboard" && state.user) {
    try {
      state.manage = await api("manage");
    } catch (e) {
      toast(e.message);
      state.user = null;
    }
  }
  if (route === "application") {
    let application, error;
    if (key) {
      try {
        application = await api("application-status", "POST", { token: key });
      } catch (e) {
        error = e.message;
      }
    }
    page = applicationPage(key, application, error);
  } else if (!route) page = home();
  else if (route === "campaigns" || route === "adopt") page = listing(route);
  else if (route === "campaign") page = campaignPage(key);
  else if (route === "animal") page = animalPage(key);
  else if (route === "shelters") page = shelterDirectory();
  else if (route === "shelter") page = shelterPage(key);
  else if (route === "funding-record")
    page = fundingRecordPage(state.data, key);
  else if (route === "apply") page = applyPage(key);
  else if (route === "login") page = authPage();
  else if (route === "register") page = authPage(true);
  else if (route === "dashboard")
    page = state.user ? dashboard(state) : authPage();
  else if (
    [
      "how-it-works",
      "transparency",
      "privacy",
      "report",
      "about",
      "faq",
      "adoption-guide",
    ].includes(route)
  )
    page = infoPage(route, state.data.demo);
  else page = notFound();
  if (ticket !== renderSequence) return;
  $("#app").innerHTML =
    `<a class="skip-link" href="#main">Skip to content</a>` +
    header() +
    `<main id="main" tabindex="-1">${page}</main>` +
    footer();
  document.title =
    (document.querySelector("main h1")?.textContent || "PAWFUND Me") +
    " · PAWFUND Me";
  bind();
  animatePage(path, state.data.animals);
}
async function refresh() {
  state.data = await api("public");
  if (state.user) state.manage = await api("manage");
  await render();
}
async function submit(form, fn) {
  const button = form.querySelector("[type=submit]");
  const error = form.querySelector(".form-error");
  button.disabled = true;
  error.textContent = "";
  try {
    await fn(Object.fromEntries(new FormData(form)));
  } catch (e) {
    error.textContent = e.message;
  } finally {
    button.disabled = false;
  }
}
function bind() {
  $("#demo-admin")?.addEventListener("click", async () => {
    try {
      state.user = (await api("demo-login", "POST", { role: "admin" })).user;
      state.tab = "review";
      location.hash = "/dashboard";
    } catch (e) {
      toast(e.message);
    }
  });

  for (const [name, key] of [
    ["cityFilter", "city"],
    ["sortFilter", "sort"],
    ["listingStatus", "listingStatus"],
  ])
    document
      .querySelector("[name=" + name + "]")
      ?.addEventListener("change", (e) => {
        state[key] = e.target.value;
        render();
      });
  $("#clear-filters")?.addEventListener("click", () => {
    state.query = "";
    state.filter = "All";
    state.city = "All";
    state.sort = "recommended";
    state.listingStatus = "All";
    render();
  });

  document.querySelector(".skip-link")?.addEventListener("click", (e) => {
    e.preventDefault();
    document.querySelector("main").focus();
  });
  document.querySelectorAll(".copy-reference").forEach(
    (button) =>
      (button.onclick = async () => {
        try {
          await navigator.clipboard.writeText(button.dataset.copy);
          toast("Private link copied. Keep it safe.");
        } catch {
          toast("Copy the reference or page address manually.");
        }
      }),
  );
  $("#tracking-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    submit(e.target, async (b) => {
      const token = b.reference.trim().split("/").pop();
      if (!/^[a-f0-9]{64}$/.test(token))
        throw Error("Enter your complete private reference or tracking link.");
      location.hash = "/application/" + token;
    });
  });
  $("#withdraw-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    submit(e.target, async () => {
      await api("application-status", "POST", {
        token: e.target.dataset.token,
        action: "withdraw",
      });
      toast("Application withdrawn.");
      await render();
    });
  });
  $("#password-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    submit(e.target, async (b) => {
      await api("account/password", "POST", b);
      e.target.reset();
      toast("Password updated. Other sessions have been signed out.");
    });
  });
  document.querySelectorAll(".payment-review,.report-review").forEach(
    (form) =>
      (form.onsubmit = (e) => {
        e.preventDefault();
        submit(form, async (b) => {
          const path = form.classList.contains("payment-review")
            ? "shelters/" + form.dataset.id + "/payment-review"
            : "reports/" + form.dataset.id;
          await api(path, "PATCH", b);
          toast("Review saved.");
          await refresh();
        });
      }),
  );
  document
    .querySelector("[name=applicationFilter]")
    ?.addEventListener("change", (e) => {
      state.applicationFilter = e.target.value;
      render();
    });

  document
    .querySelector("[name=adminShelter]")
    ?.addEventListener("change", (e) => {
      state.activeShelter = e.target.value;
      render();
    });
  $("#report-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    submit(e.target, async (b) => {
      await api("reports", "POST", b);
      e.target.reset();
      toast("Concern received privately by platform administrators.");
    });
  });

  $(".menu-toggle")?.addEventListener("click", (e) => {
    const open = document.querySelector("header").classList.toggle("nav-open");
    e.currentTarget.setAttribute("aria-expanded", String(open));
  });
  document.querySelectorAll("[data-filter]").forEach(
    (b) =>
      (b.onclick = () => {
        state.filter = b.dataset.filter;
        render();
      }),
  );
  $("#search")?.addEventListener("input", (e) => {
    state.query = e.target.value;
    const pos = e.target.selectionStart;
    render().then(() => {
      $("#search")?.focus();
      try {
        $("#search")?.setSelectionRange(pos, pos);
      } catch {}
    });
  });
  document.querySelectorAll("[data-tab]").forEach(
    (b) =>
      (b.onclick = () => {
        state.tab = b.dataset.tab;
        render();
      }),
  );
  drawCharts(state.data);
  bindAll(state, api, toast, refresh);
  bindVerify(state, api, toast, refresh);
  bindShelter();
  const pause = document.querySelector(".ticker-pause");
  if (pause)
    pause.onclick = () => {
      const paused = toggleTicker();
      pause.closest(".ticker").classList.toggle("paused", paused);
      pause.setAttribute("aria-pressed", String(paused));
      pause.setAttribute(
        "aria-label",
        (paused ? "Play" : "Pause") + " the moving record",
      );
      pause.textContent = paused ? "▶" : "❚❚";
    };
  const csv = $("#ledger-csv");
  if (csv)
    csv.onclick = () => {
      const blob = new Blob(["\ufeff" + ledgerCsv(state.data, csv.dataset.shelter)], {
        type: "text/csv;charset=utf-8",
      });
      const a = Object.assign(document.createElement("a"), {
        href: URL.createObjectURL(blob),
        download: "pawfundme-funding-record.csv",
      });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast("Funding record downloaded.");
    };
  document.querySelectorAll(".share").forEach(
    (b) =>
      (b.onclick = async () => {
        try {
          await navigator.clipboard.writeText(location.href);
          toast("Link copied. A little share can go a long way.");
        } catch {
          toast("Copy the page address from your browser to share.");
        }
      }),
  );
  $("#demo-login")?.addEventListener("click", async () => {
    try {
      state.user = (await api("demo-login", "POST", {})).user;
      state.tab = "overview";
      location.hash = "/dashboard";
    } catch (e) {
      toast(e.message);
    }
  });
  $("#logout")?.addEventListener("click", async () => {
    try {
      await api("logout", "POST", {});
      state.user = null;
      state.manage = null;
      location.hash = "/";
    } catch (e) {
      toast(e.message);
    }
  });
  $("#login-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    submit(e.target, async (b) => {
      state.user = (await api("login", "POST", b)).user;
      state.tab = "overview";
      state.authNotice = "";
      location.hash = "/dashboard";
    });
  });
  $("#register-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    submit(e.target, async (b) => {
      const r = await api("register", "POST", b);
      state.authNotice = r.message;
      toast(r.message);
      location.hash = "/login";
    });
  });
  $("#apply-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    submit(form, async (b) => {
      const result = await api("applications", "POST", {
        ...b,
        animal: form.dataset.animal,
        consent: !!b.consent,
        household: !!b.household,
      });
      form.innerHTML = applicationReceipt(result);
      form
        .querySelector(".copy-reference")
        ?.addEventListener("click", async (e) => {
          try {
            await navigator.clipboard.writeText(e.currentTarget.dataset.copy);
            toast("Private link copied.");
          } catch {
            toast("Copy the reference manually and keep it safe.");
          }
        });
      toast("Application received.");
    });
  });
  document.querySelectorAll(".editor").forEach(
    (form) =>
      (form.onsubmit = (e) => {
        e.preventDefault();
        submit(form, async (b) => {
          if (form.dataset.kind === "campaigns") b.closed = !!b.closed;
          if (["campaigns", "animals"].includes(form.dataset.kind))
            b.published = !!b.published;
          if (
            !form.dataset.id &&
            state.user.role === "admin" &&
            form.dataset.kind !== "updates"
          )
            b.shelter = state.activeShelter || state.manage.shelters[0]?.id;
          await api(
            form.dataset.kind + (form.dataset.id ? "/" + form.dataset.id : ""),
            form.dataset.id ? "PATCH" : "POST",
            b,
          );
          toast("Saved. Thank you for showing up.");
          await refresh();
        });
      }),
  );
  document.querySelectorAll(".application-status").forEach(
    (form) =>
      (form.onsubmit = (e) => {
        e.preventDefault();
        submit(form, async (b) => {
          if (form.querySelector("[name=followUpComplete]"))
            b.followUpComplete = !!b.followUpComplete;
          await api("applications/" + form.dataset.id, "PATCH", b);
          toast("Review status saved.");
          await refresh();
        });
      }),
  );
  document.querySelectorAll(".approve").forEach(
    (b) =>
      (b.onclick = async () => {
        try {
          await api("shelters/" + b.dataset.id, "PATCH", {
            approved: b.dataset.approved === "true",
          });
          toast("Shelter visibility updated.");
          await refresh();
        } catch (e) {
          toast(e.message);
        }
      }),
  );
}
// Charts are drawn at their real width, so redraw them when the window size changes.
let chartResize;
window.addEventListener("resize", () => {
  clearTimeout(chartResize);
  chartResize = setTimeout(() => state.data && drawCharts(state.data), 150);
});
window.addEventListener("hashchange", () => {
  state.filter = "All";
  state.query = "";
  state.city = "All";
  state.sort = "recommended";
  state.listingStatus = "All";
  render();
  window.scrollTo({ top: 0, behavior: "instant" });
});
try {
  const [data, me] = await Promise.all([api("public"), api("me")]);
  state.data = data;
  state.user = me.user;
  await render();
} catch (e) {
  $("#app").innerHTML =
    '<main class="loading"><h1>We couldn’t load this little corner of kindness.</h1><p>Please refresh to try again.</p></main>';
  console.error(e);
}
