# Project foundation

**Recorded on:** 2026-11-07, Asia/Manila<br>
**Baseline:** V1.2.0 (`d92b041`)<br>
**Sources:** this conversation, Git history, current source and existing project documents. Exact discussion timestamps are unavailable unless stated in the chronology.

## 1. Origin and intended impact

The user introduced PAWFUND Me as their girlfriend’s idea: a GoFundMe-like service for people who want to help animals. Transparency was the first central feature. The concern was whether a shelter actually uses donated support for the stated purpose.

The user later clarified the primary audience: shelters that are small, struggling, or overlooked. This changed the focus from a broad pet crowdfunding marketplace toward shelter-led care requests and community support. The intention is to make the app useful to shelters without charging them to participate.

The girlfriend subsequently proposed adoption listings and screening. Her concern included the possibility of animals being adopted for harmful purposes, with feeding to snakes mentioned as an example. This is a concern that motivated safeguards, not verified evidence of how often such incidents occur. The product must not present that claim as a measured market fact or promise to eliminate abuse.

The accepted organizing idea is the animal’s continuing journey:

**Rescue → care → preparation for adoption → application review → suitable home → follow-up.**

Care fundraising and adoption are connected through an animal’s story. Shelter-wide needs such as food remain separate when they cannot honestly be attributed to a single animal.

## 2. Who the product serves

| Group                                           | Need                                                                             | Current product response                                                                | What remains unvalidated                                                      |
| ----------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Small Philippine shelters and rescue volunteers | Raise support, explain needs, publish animals, spend less time repeating updates | Shelter profile, care requests, animal listings, dated updates, private workspace       | Whether the workflow fits volunteers’ actual time and documentation capacity  |
| Donors and supporters                           | Understand the need and follow what happened                                     | Specific expenses, reported totals, care stages, evidence labels, shareable pages       | Whether these records increase understanding, trust or repeat support         |
| Potential adopters                              | Find an animal and a suitable home match                                         | Animal details, private application, status reference, shelter review and guide         | Whether screening questions and communication steps are sufficient and usable |
| Platform operator                               | Keep information honest and handle exceptions                                    | Shelter approval, payment-destination review, provider-confirmation permission, reports | Staffing, review turnaround, escalation, costs and sustainable operations     |

**Launch geography:** Philippines, explicitly selected by the user. A single-city or regional pilot was recommended to reduce operational complexity; no city, partner or launch date was committed. Quezon City, Antipolo and Cebu City appear in fictional demo data and do not establish real partnerships.

**Current campaign publishers:** shelter accounts approved by an administrator. A general marketplace for any individual pet owner is outside the implemented scope.

## 3. Non-negotiable constraints from the discussion

- Keep participation free for shelters, especially small or struggling rescues.
- Minimize developer spending. The user asked about spending nothing or paying a gateway only once. No lifetime-free operating guarantee was made.
- Start simply. Avoid a wallet, blockchain, token, custom escrow, or integrated payment system in the first version.
- Use Facebook and existing communities for organic distribution. The user said they do not have time to conduct formal interviews themselves.
- Treat transparency as an accountable workflow, not merely a badge or an attractive campaign page.
- Include adoption with shelter-controlled screening; submitting a form must not guarantee adoption or safety.
- Preserve earlier versions so the user can show portfolio growth, including separate V1 and later-version deployments where desired.
- Maintain the accepted cute visual identity. The latest explicit correction is a **chocolate-brown Aspin**, rather than orange/tan, beside a **calico cat**.

The user’s version-control concern arose partly from another project being changed in a separate chat. That other project’s V1 was not inspected or recovered here. The authorization in this repository is to preserve PAWFUND Me’s history, not to assert recovery of unrelated work.

## 4. Product promise and differentiation

Working promise: **“See what your donation paid for—and what happened next.”** With the current direct-payment model, the precise promise is narrower: **find specific shelter needs, support the shelter directly, and follow its care and spending updates.**

A distinctive combination to test is a Philippines-focused, low-burden workflow connecting:

1. A named shelter and animal or shelter-wide need.
2. An explained cost and stated change-of-use policy.
3. Direct support to a reviewed shelter payment destination.
4. Dated evidence with explicit provenance labels.
5. Care outcomes and, where appropriate, adoption and follow-up.

This is a differentiation hypothesis. Pet crowdfunding, veterinary bill fundraising, rescue wishlists and adoption listings already exist. The combination itself was not established as globally unique, and the user’s request to avoid copying existing products has not been satisfied by a completed live competitor study.

## 5. Market research: what happened and what did not

Live search and competitor-site requests were attempted during the discussion. Access to Google, Waggle, CUDDLY and Pawthereum was denied with proxy `403 Forbidden` responses. No current competitor pages were successfully reviewed in that attempt. The project did not obtain verified current pricing, features, Philippines availability, funding volume or market share.

The following were named from existing general knowledge as **research leads**, not validated findings:

| Lead                                  | Broad approach discussed                                | Why it matters                                           | Evidence status                                      |
| ------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------- |
| [GoFundMe](https://www.gofundme.com/) | General crowdfunding, including animal causes           | “GoFundMe for pets” is not sufficient differentiation    | Current service details not verified here            |
| [Waggle](https://www.waggle.org/)     | Pet medical fundraising and veterinary-provider payment | Direct vet payment is not a novel feature by itself      | Current workflow not verified here                   |
| [CUDDLY](https://cuddly.com/)         | Animal rescue fundraising and supply wishlists          | Shelter campaigns and wishlists already have comparables | Current workflow not verified here                   |
| [Pawthereum](https://pawthereum.com/) | Crypto-associated animal welfare fundraising            | Adding crypto does not create a new category             | Current activity and functionality not verified here |

Future research should record the date accessed, the exact page/source, current country support, payment destinations, evidence workflow, adopter workflow, fees and the specific gap relevant to a small Philippine shelter. Do not silently upgrade these preliminary leads into verified competitor facts.

## 6. Transparency model

A care request describes who needs support, what is being funded, the target amount, an expense breakdown, a shelter-reported funding total and the policy if plans change. Example amounts such as Luna’s illustrative ₱18,000 treatment target are fictional demo values, not real veterinary quotes.

The care-stage vocabulary is:

**Requested → Evidence checked → Funded → Provider paid → Evidence received → Outcome reported.**

These are **shelter-reported stages**, not automated transaction confirmations. Progress stages and evidence labels are separate concepts.

| Evidence label     | Meaning                                                                            | What it does not establish                         |
| ------------------ | ---------------------------------------------------------------------------------- | -------------------------------------------------- |
| Shelter-reported   | Information supplied by the shelter                                                | Independent verification                           |
| Receipt attached   | A redacted public supporting document link has been supplied                       | Authenticity, settlement or delivery by itself     |
| Provider-confirmed | An authorized admin has independently checked the specific claim with the provider | Universal certification of the shelter or all care |

Updates are append-only through the application API. Corrections are new dated updates. Staff changes are recorded in an audit table. Database operators can still alter underlying storage, so this is not an immutable blockchain ledger.

For food or shared supplies, use shelter-level requests when animal-level attribution would be invented. Record honest delays, changed treatment, unsuccessful care or an animal’s death. Accountability means explaining what happened; it does not mean every outcome must be happy.

A public reconciliation view showing gross donations, fees, payouts and remaining balances was discussed as a stronger future model. V1.2 does **not** have the provider data to deliver that. It displays dated reported totals instead.

## 7. Donation handling and refunds

The initial thought included direct payments to vets or vendors and controlling payments against verified bills. Existing platforms already use parts of that model, and it adds operational/payment-provider complexity.

The adopted low-cost version sends donors to the shelter’s own authorized HTTPS payment link. The platform does not collect or hold funds. A QR approach using an existing shelter account was discussed, but the shipped workflow uses links; QR upload/display is not implemented. Integrated GCash/Maya checkout or a named local gateway was not selected or connected.

New or changed destinations submitted by shelter staff require admin review. The previous approved destination remains active until a replacement is approved. This is a permission workflow, not proof that an operator has actually verified ownership. Demo shelters cannot add real donation destinations.

The user initially requested “no refund.” The design refined that to **donations are generally final**, subject to applicable rights, receiving-shelter policies and payment-provider dispute rules. An absolute no-refund guarantee was not implemented. Before leaving for payment, donors acknowledge the direct-to-shelter arrangement and campaign policy.

Each request must explain target shortfalls, treatment changes, death, excess funds and unused support as applicable. Restricted support should not be repurposed without donor permission. The app does not enforce external settlement, issue refunds, or capture each donor’s redirection preference; those remain operational/provider processes.

## 8. Adoption model

An animal’s page includes name, species, approximate age, sex, temperament, story, known care/home needs, status, shelter, illustration or uploaded photo, and related care requests. States are Receiving care, Preparing for adoption, Open for adoption and Adopted.

The public application collects name, contact details, approximate city, a description of the home/experience/existing pets, household agreement and privacy consent. It does not ask for a public exact address or ID document. Answers are private to the receiving shelter and authorized administrators.

Shelters handle conversations, meetings, home assessments where appropriate, agreements, handover, and a return process. No background-check service, instant adoption checkout, automated safe-adopter verdict or public blacklist exists.

Workflow states are Submitted, Reviewing, Meeting arranged, Approved, Declined, Adopted and Withdrawn. These are staff review states, not proof that each real-world step occurred. The code does not enforce a rigid real-world interview sequence. Withdrawn applications cannot be reopened by staff through the workflow. A second completed adoption for the same animal is rejected. Recording adoption updates the animal status and creates a 14-day follow-up reminder; staff contact the adopter manually and can mark it complete.

Applicants receive an unguessable private reference once. A hashed reference is stored server-side. The reference can show limited status and public shelter information, or withdraw an open application. Applicant answers and internal notes are not shown. It is not emailed or saved in browser storage. Anyone holding it has those limited capabilities; lost references require shelter contact. Older applications predating this feature remain in the staff workspace without retroactively generated references.

**Donations never buy adoption priority.** Any real shelter adoption fee must be explained separately from a donation. The app cannot guarantee a safe placement or eliminate abuse.

## 9. Visual decisions

The original paw-print icon and muted green palette were rejected by the user as too generic. A cuter, more memorable identity was explicitly requested. The redesign uses rounded Fredoka headings, Nunito Sans body text, berry actions, plum text, lavender, rose, peach and warm cream surfaces, and a heart-sharing dog/cat mascot.

The mascot evolved in explicit steps: generic apricot dog/lavender cat → husky/calico → tan Aspin/calico → **chocolate-brown Aspin/calico**. Earlier designs remain in Git. The accepted Aspin has a short brown coat, cream muzzle/paws, brown eyes and one perked ear with a folded ear tip. The calico has cream, orange and dark patches. The existing fictional animal illustrations are separate assets, not real shelter evidence.

Cuteness is intended to improve invitation and recall. It has not been user-tested and is not proof of higher donations. Dark text and primary-action contrast remain important. Local fonts avoid a third-party font request or subscription. The mascot was generated with the image-generation tool; no trademark clearance or exclusivity was established.

## 10. Cost model and operating reality

No third-party runtime dependencies, paid API, external database or compile step is required for the local app. It uses Node.js 24+, built-in HTTP/crypto/SQLite, browser modules and local assets. Automated browser tests use optional development tooling.

Free hosting, database and image-storage tiers may support a small pilot only if the provider supports this runtime, persistent storage and the actual usage. No hosting provider’s current free plan was verified. Domain renewal, storage, traffic, payment-provider charges and staff review time may recur. A one-time gateway fee is not a validated lifetime operating model. Organic Facebook distribution can avoid ad spending but not the need to operate and moderate the service.

Possible optional platform support/tips, reporting subscriptions or sponsored campaigns were discussed as future revenue hypotheses. None is implemented or committed. Charging small shelters to access the core service would conflict with the user’s stated goal and requires a new explicit decision.

## 11. Validation and audience acquisition

The initial assistant proposal recommended formal interviews with five shelters, ten donors and three clinics. The user explained they do not have time to conduct interviews themselves. The adopted direction is lightweight Facebook recruitment and observing real behavior when a pilot is possible.

Suggested posts invite a few shelters/rescue volunteers to try free pages, direct donations and updates. Promotion should respect group rules. A proposed interest form could collect a shelter page, city, current need, current donation method and willingness to post updates. No real interest form, Facebook campaign, message to another person, or partner recruitment was executed here.

Pilot sizes discussed at different stages included three shelters/two clinics/ten expense campaigns, and later two or three shelters with five to ten animals. A roughly six-week validation cycle and a goal of nine out of ten campaigns providing timely evidence were suggestions, not a schedule, success metric agreement or actual result.

Behavior worth measuring: shelters finish a real request, share it, donors understand the evidence, applications get reviewed, spending updates arrive without excessive chasing, every recorded amount can be explained, and volunteers can maintain the workflow. Likes alone do not validate it. No demand, conversion, adoption-safety or operating-cost result has been measured.

## 12. Engineering, history and portfolio

V1.2 uses a single Node process with a persistent SQLite database and photo directory. It is not ready for ephemeral serverless storage or independent writable replicas without changes. Shared constants, UI helpers and separate application/dashboard/content view modules make revisions smaller. Source changes are additive for existing records; database/photo backups are separate from Git.

The build is a local, fictional-data demo. Historical V1.2 validation reports 16 automated checks and a browser run across 18 public routes at five widths, plus shelter/admin workflows. That evidence supports local behavior at that baseline, not production readiness or real verification.

Version control preserves the original repository, V1, visual revisions and complete-site milestone. Separate public portfolio deployments require separate source refs and databases; tags alone do not keep two websites running. No reset, force-push or rewriting of the first commit is needed to add today’s record.

Preview delivery in the conversation used local screenshot files and source downloads, not a publicly deployed interactive website. Earlier statements about preview availability reflected the tools available at that point; they are not a permanent product limitation or a tested claim about newly available desktop tools. Any future preview request should check the capabilities then available.

Reusable cloud installation and startup instructions were saved as an environment configuration draft during the build. A saved draft does not execute its scripts, publish a filesystem snapshot, push Git history or deploy the website. User review/publication was requested through environment settings; completed publication was not evidenced in the conversation. Later code revisions should not be assumed to exist in an older environment snapshot merely because they were committed locally.

The assistant/model choice discussed for implementation is not a runtime dependency or project requirement. The durable decisions are small milestones, meaningful checks, saved source and manageable scope.

## 13. Outstanding decisions

Choose a pilot city and participants; establish actual interest through Facebook or another validated channel; finish current competitor research; choose hosting and an authorized payment arrangement; define review capacity, privacy contact, retention, deletion, account recovery and reporting operations; validate real-world adoption procedures; and measure volunteer effort before expanding scope.

Do not silently convert these open items into completed work. See [the requirements](REQUIREMENTS.md), [decision records](../decisions/README.md), [roadmap](../ROADMAP.md) and [deployment guide](../DEPLOYMENT.md).

## 14. November 8 repository and workflow update

The user explicitly named `https://github.com/mendoza-i/pawfundme.git` and required **main only**. The detailed founding record remains intact. The original README commit is still the historical first commit; today's review/publication adds the full application and all records without inventing a new root date. Earlier branch-based recommendations are superseded for future work. Use commits and immutable tags to preserve versions and pin separate deployments. See [ADR-015](../decisions/ADR-015-canonical-repository-main-only.md) and the [repository policy](REPOSITORY_POLICY.md).
