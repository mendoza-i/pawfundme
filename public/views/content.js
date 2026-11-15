import { title, field, area, formEnd, link, arrow } from "../ui.js";
export function infoPage(kind, demo = true) {
  const content = {
    "how-it-works": [
      "A LITTLE KINDNESS, MADE SIMPLE",
      "From a first hello to a <em>fresh start.</em>",
      `<div class="grid three"><article class="intro-panel"><span class="step-number">01</span><h2>Find a little life</h2><p>Explore animals and specific shelter needs. Read the story, care plan, and cost breakdown.</p></article><article class="intro-panel"><span class="step-number">02</span><h2>Choose your kindness</h2><p>Support a shelter through its own payment link, apply to adopt when applications are open, or share a page with friends.</p></article><article class="intro-panel"><span class="step-number">03</span><h2>Follow the next chapter</h2><p>Read dated updates and evidence. Shelters review adoption applications and arrange conversations, meetings, and agreements.</p></article></div><h2>For small shelters</h2><p>Joining is free. Create an account, prepare your profile, and wait for platform approval. Then publish animals, care requests, and updates. PAWFUND Me does not hold donations or guarantee adoption outcomes.</p>`,
    ],
    about: [
      "FOR THE ONES WHO SHOW UP",
      "Small shelters. <em>Big-hearted people.</em>",
      `<div class="mission-panel"><img src="/mascot.png?v=1.1.3" alt="A brown Aspin and calico cat sharing a heart"><div><h2>Every little life deserves a next chapter.</h2><p>PAWFUND Me brings care requests, updates, and adoption stories together in one simple place for small Philippine animal shelters.</p><p>Our Aspin and calico mascots celebrate the everyday animals who deserve the same care and a place to belong.</p></div></div><div class="grid three"><article class="intro-panel"><span class="step-number">01</span><h3>Make care specific</h3><p>Know which shelter needs help, what it is asking for, and what the cost covers.</p></article><article class="intro-panel"><span class="step-number">02</span><h3>Keep the story going</h3><p>Dated evidence and updates help people understand what happened after they helped.</p></article><article class="intro-panel"><span class="step-number">03</span><h3>Find a fitting home</h3><p>Adoption applications support conversations and thoughtful decisions by the people caring for each animal.</p></article></div><div class="adoption-promo"><div><h2>Your little act <em>belongs here.</em></h2><p>Support a need, share a story, or welcome a friend.</p></div>${link("/campaigns", "Find a cause " + arrow, "button")}</div>`,
    ],
    faq: [
      "A FEW LITTLE ANSWERS",
      "Wondering <em>how it works?</em>",
      `<div class="faq-list">${[
        [
          "Is it free for shelters?",
          "Joining and using PAWFUND Me is free. Hosting limits and payment-provider charges may still apply to the operator or receiving account.",
        ],
        [
          "Who receives my donation?",
          "The named shelter receives it through its own approved payment destination. PAWFUND Me does not hold or process the money. Check the receiving account before sending.",
        ],
        [
          "Are the amounts independently verified?",
          "No. The funding figures are dated shelter reports. Each care update is labeled Shelter-reported, Receipt attached, or Provider-confirmed so you can distinguish evidence from a claim.",
        ],
        [
          "Can I get a refund?",
          "Donations are generally final, subject to applicable rights, the receiving shelter’s policy, and payment-provider rules. Read the campaign’s change-of-use policy and contact the shelter or provider about a dispute.",
        ],
        [
          "Does donating help my adoption application?",
          "No. Donations never buy adoption priority. The shelter considers the animal’s needs and the home you can offer.",
        ],
        [
          "What happens after I apply?",
          "Save your private tracking reference. The shelter reviews your application and contacts you to discuss a possible meeting. Approval and handover are separate steps.",
        ],
        [
          "Can I withdraw an application?",
          "Yes. Open your private tracking link and use the withdrawal form before the application is closed. Contact the shelter about a completed adoption.",
        ],
        [
          "What if care plans change or an animal dies?",
          "The shelter should post an honest update and follow the campaign’s stated policy. Unused restricted donations should not be redirected without donor permission.",
        ],
        [
          "How do I join as a shelter?",
          "Create an account and prepare your profile. A platform administrator must approve the shelter before its listings appear publicly. Payment destinations receive a separate review.",
        ],
        [
          "Is adoption guaranteed to be safe?",
          "No screening process guarantees safety. The shelter should assess fit, hold conversations and meetings, agree on a care and return plan, and follow up.",
        ],
      ]
        .map(
          ([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`,
        )
        .join("")}</div>`,
    ],
    "adoption-guide": [
      "A LITTLE PREPARATION. A LIFETIME OF LOVE.",
      "Ready for <em>your new friend?</em>",
      `<div class="guide-intro"><img src="/mascot.png?v=1.1.3" alt=""><p class="lead">A good match starts with honest questions. Take your time and let the shelter help you find a friend whose needs fit your home.</p></div><div class="guide-steps">${[
        [
          "Before you apply",
          "Talk with everyone in your household. Consider time, recurring food and veterinary costs, housing rules, secure spaces, and care when you travel.",
        ],
        [
          "Tell the shelter about your home",
          "Share your experience, other animals, daily routine, and the support you can offer. Use the application form for approximate location and contact details; keep ID documents and exact addresses out of public pages.",
        ],
        [
          "Meet, ask, and listen",
          "Ask about known health needs, temperament, vaccinations, introductions, and what the shelter has and has not observed. Discuss a meeting and any home assessment directly with the shelter.",
        ],
        [
          "Agree on the next chapter",
          "Review the shelter’s agreement, any clearly disclosed adoption fee, care expectations, and the process if you can no longer care for the animal. A donation is separate from adoption.",
        ],
        [
          "Settle in, then check in",
          "Prepare a quiet safe space, make introductions gradually, and arrange veterinary advice as needed. Share a follow-up with the shelter and ask for help early if something is difficult.",
        ],
      ]
        .map(
          ([h, p], i) =>
            `<article><span class="step-number">0${i + 1}</span><div><h2>${h}</h2><p>${p}</p></div></article>`,
        )
        .join(
          "",
        )}</div><div class="adoption-promo"><h2>A little heart <em>is waiting.</em></h2>${link("/adopt", "Find a friend " + arrow, "button")}</div>`,
    ],
    transparency: [
      "KINDNESS DESERVES CLARITY",
      "Our transparency <em>promise.</em>",
      `<h2>Every label has a meaning</h2><p><b>Shelter-reported:</b> information supplied by the shelter. It has not been independently confirmed.</p><p><b>Receipt attached:</b> the shelter supplied a link to a redacted supporting document. The label does not establish that the document is genuine.</p><p><b>Provider-confirmed:</b> a platform administrator has independently contacted the named provider and confirmed the specific claim. This requires manual work; the app does not perform it automatically.</p><h2>Follow the record</h2><p>Care updates are append-only. Corrections appear as new dated updates. Staff changes to listings and review statuses are recorded in an internal audit log. Administrators of the underlying database can still alter it; this is not an immutable blockchain.</p><h2>Money goes directly to shelters</h2><p>Every change to a reported total is saved as a dated entry in the <a href="#/funding-record">funding record</a>. Entries are never edited; mistakes get a new correction entry, so you can see the whole history. Totals are dated shelter reports, not reconciled transaction records. We do not show invented transaction confirmations. Donation providers may charge fees; this version cannot calculate their net settlement amounts.</p><h2>When plans change</h2><p>Each care request must state how unused funds and changes will be handled. Donors should explicitly agree before restricted donations are redirected. Donations are generally final, subject to applicable rights, provider rules, and the receiving shelter’s policy.</p><h2>No guaranteed outcomes</h2><p>Honest care can still have a sad outcome. Evidence documents what happened; it does not promise recovery or certify an adopter’s safety.</p>`,
    ],
    privacy: [
      "A LITTLE CARE FOR YOUR INFORMATION",
      "Privacy & <em>thoughtful adoption.</em>",
      `<h2>Applications stay private</h2><p>Your name, contact details, approximate city, and home information are stored for shelter review. Only the receiving shelter’s authorized account and platform administrators can access applications through the app. Donor information is not collected by this platform; a payment provider may collect its own information.</p><h2>Shelter verification</h2><p>Every shelter is verified before it appears here, and again every year. A shelter’s representative uploads an official document, a government ID, a selfie with that ID, facility photos and a donation account screenshot. These files are stored privately, apart from public photos. Only the platform’s review team and the shelter’s own account can open them, and every time a reviewer opens one it is logged. They are used only to confirm the shelter is real. When a newer verification is approved, the older files are deleted; when an application is declined, its files are deleted right away. Government ID numbers are sensitive personal information under the Data Privacy Act of 2012. Before running this with real shelters, the operator should complete a privacy impact assessment and appoint a data protection officer.</p><h2>Collect less</h2><p>Adopters and donors: do not submit identity documents, exact home addresses, or sensitive financial details. Shelters should request only what is necessary through an appropriate private process. Do not upload unredacted receipts.</p><h2>Your choices</h2><p>Use your private tracking link to withdraw an open application. For correction or deletion, contact the shelter through its published contact details or submit a private concern through the report page. Keep the private tracking reference safe; anyone with it can view the limited status record and withdraw the application. Demo users must use fictional details.</p><h2>Cookies & storage</h2><p>A necessary session cookie keeps shelter staff signed in for up to one day. No advertising or analytics cookies are installed. Application records remain until removed by the operator. A private reference is saved only if you choose to copy it; the app does not email it or save it in browser storage.</p><h2>Adoption decisions</h2><p>The shelter assesses the fit, arranges meetings, and handles agreements and follow-up. A donation never purchases adoption priority. Screening reduces some risks but cannot guarantee safety.</p>`,
    ],
    report: [
      "LOOKING OUT FOR LITTLE LIVES",
      "Something feels <em>wrong?</em>",
      `<h2>Report a listing or payment concern</h2><p>Do not send money if the receiving account does not match the shelter. Contact the shelter through its published contact information and use the payment provider’s dispute process where appropriate.</p><h2>What happens next</h2><p>${demo ? "The demo uses fictional stories and amounts. Use made-up details here. " : ""}Your concern goes privately to platform administrators for review. This is not an emergency response service.</p><form id="report-form">${field("Page URL or shelter name", "page", "text", "", 'required maxlength="500"')}${area("Describe your concern (avoid personal or financial details)", "text", "", 'required maxlength="3000"')}${field("Contact for follow-up (optional)", "contact", "text", "", 'maxlength="180"')}${formEnd("Send concern privately")}</form><h2>Urgent welfare concerns</h2><p>Contact appropriate local animal welfare or law enforcement authorities. Avoid posting applicant information or unverified accusations publicly.</p>`,
    ],
  };
  const c = content[kind];
  return `${title(c[0], c[1], "Built for small shelters. With care for everyone involved.")}<div class="content-wrap prose">${c[2]}</div>`;
}
