import { esc, date, link, field, formEnd, title, arrow } from "../ui.js";
export function applicationReceipt(result) {
  const route = "/application/" + result.token;
  return `<div class="success"><span class="empty-heart">♡</span><h2>A new chapter starts here.</h2><p>Your application has reached the shelter. They’ll review it and contact you using the details you provided.</p><div class="private-reference"><span class="eyebrow">YOUR PRIVATE APPLICATION REFERENCE</span><code>${esc(result.token)}</code><p>Keep this reference somewhere safe. Anyone with it can view your status or withdraw the application. We do not email it or save it in this browser.</p><button type="button" class="button outline copy-reference" data-copy="${esc(location.origin + location.pathname + "#" + route)}">Copy private tracking link ${arrow}</button></div>${link(route, "View my application " + arrow, "button")}<p class="fine">Submitting an application does not guarantee adoption. Donations never buy priority.</p></div>`;
}
export function applicationPage(token, data, error) {
  if (!token)
    return `${title("A LITTLE UPDATE ON YOUR NEXT CHAPTER", "Check your <em>application.</em>", "Use the private reference you received after applying.")}<div class="form-wrap"><form id="tracking-form">${field("Private reference or tracking link", "reference", "text", "", 'required autocomplete="off" maxlength="1000"')}<p class="fine">This reference acts like a password. Share it only with people you trust.</p>${formEnd("Check application " + arrow)}</form></div>`;
  if (error)
    return `${title("YOUR PRIVATE APPLICATION", "Let’s find your <em>next chapter.</em>", "")}<div class="form-wrap"><div class="gentle-note">${esc(error)}</div>${link("/application", "Try another reference", "button outline")}</div>`;
  const closed = ["Withdrawn", "Declined", "Adopted"].includes(data.status);
  const steps = [
    "Submitted",
    "Reviewing",
    "Meeting arranged",
    "Approved",
    "Adopted",
  ];
  const current = steps.indexOf(data.status);
  const descriptions = {
    Submitted:
      "The shelter has your application. A volunteer will review it and contact you.",
    Reviewing:
      "The shelter is reviewing your application and may contact you with questions.",
    "Meeting arranged":
      "The shelter has recorded a meeting. Confirm the arrangements directly with them.",
    Approved:
      "Your application has been approved. Agree on the next steps with the shelter before a handover.",
    Adopted:
      "The shelter has recorded the adoption. A little life has a new chapter.",
    Declined:
      "The shelter has closed this application. A different animal or home may be a better fit.",
    Withdrawn:
      "You or the shelter withdrew this application. It will no longer be reviewed.",
  };
  return `${title("JUST FOR YOU", `Your application for <em>${esc(data.animal)}.</em>`, "A thoughtful match takes a little time. Here’s where things stand.")}<div class="tracking-wrap"><div class="tracking-card"><div class="row"><span class="tag">${esc(data.status)}</span><small>Updated ${date(data.updated)}</small></div><h2>${esc(data.animal)} + a new beginning.</h2><p>${esc(descriptions[data.status] || "Contact the shelter for the latest update.")}</p><div class="tracking-steps">${steps.map((s, i) => `<div class="${i <= current ? "complete" : ""}"><span>${i < current ? "✓" : i + 1}</span><b>${s}</b></div>`).join("")}</div><div class="intro-panel"><h3>${esc(data.shelter)}</h3><p>${data.contact ? esc(data.contact) : "The shelter will follow up using the contact details on your application."}</p><p>Submitted ${date(data.created)}. Your personal answers and the shelter’s private review notes are never shown here.</p></div><div class="tracking-actions"><button class="button outline copy-reference" data-copy="${esc(location.href)}">Copy private link ${arrow}</button>${link("/adopt", "Meet more little lives", "text-link")}</div>${closed ? "" : `<details class="withdraw-panel"><summary>Need to withdraw your application?</summary><form id="withdraw-form" data-token="${esc(token)}"><p>If your circumstances have changed, you can let the shelter know by withdrawing.</p><label class="check"><input type="checkbox" required> I want to withdraw this application.</label>${formEnd("Withdraw application")}</form></details>`}</div><aside class="tracking-aside"><img src="/mascot.png?v=1.1.3" alt="" width="180" height="180"><h3>A home is a commitment.</h3><p>Ask about care needs, temperament, introductions, and the shelter’s return process before bringing an animal home.</p>${link("/adoption-guide", "Read the adoption guide " + arrow, "text-link")}</aside></div>`;
}
