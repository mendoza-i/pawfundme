// Shared by browser views and the server: keep workflow vocabulary in one place.
export const VERSION = "1.3.0";
export const ANIMAL_STATUSES = [
  "Receiving care",
  "Preparing for adoption",
  "Open for adoption",
  "Adopted",
];
export const APPLICATION_STATUSES = [
  "Submitted",
  "Reviewing",
  "Meeting arranged",
  "Approved",
  "Declined",
  "Adopted",
  "Withdrawn",
];
export const CARE_STAGES = [
  "Requested",
  "Evidence checked",
  "Funded",
  "Provider paid",
  "Evidence received",
  "Outcome reported",
];
export const CATEGORIES = [
  "Medical care",
  "Food & supplies",
  "Preventive care",
  "Shelter needs",
];

// Choose-what-to-fund gifts.
export const MIN_GIFT = 50; // pesos
export const MAX_PHOTOS = 8; // per animal, and per care update
export const GIFT_STATUSES = ["Pledged", "Received", "Not received"];

// A care request's cost breakdown doubles as the list donors can choose from.
// Each line written like "Dry food — ₱6,000" (or "Dry food - 6000") becomes an item.
export function costItems(costs = "") {
  const seen = new Set();
  return String(costs)
    .split("\n")
    .map((line) => line.trim().match(/^(.+?)\s*[—–-]+\s*(?:₱|PHP|P)?\s*([\d,]+(?:\.\d{1,2})?)\s*$/i))
    .filter(Boolean)
    .map(([, label, amount]) => {
      let id = label.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
      while (seen.has(id)) id += "-2";
      seen.add(id);
      return { id, label: label.trim(), amount: Number(amount.replace(/,/g, "")) };
    })
    .filter((i) => i.amount > 0);
}

// Shelter verification. Every shelter is checked before it goes public, and again every year.
export const VERIFICATION_VALID_DAYS = 365;
export const RENEWAL_WINDOW_DAYS = 60; // renewal opens this many days before expiry
// At least one official document proving the shelter or rescue group exists.
export const VERIFICATION_DOCUMENTS = [
  "BAI Animal Welfare Certificate of Registration",
  "SEC certificate of registration (non-stock, non-profit)",
  "Mayor’s or business permit",
  "Barangay certification of the rescue group",
  "Endorsement from the city or municipal veterinary office",
];
export const ID_TYPES = [
  "PhilSys National ID",
  "Passport",
  "Driver’s license",
  "UMID",
  "PRC ID",
  "Postal ID",
];
// [key, label, minimum files, maximum files]
export const VERIFICATION_FILES = [
  ["registration", "Official document (photo or PDF, all pages)", 1, 4],
  ["idFront", "Representative’s government ID, front", 1, 1],
  ["idBack", "Representative’s government ID, back", 1, 1],
  ["selfie", "Selfie of the representative holding the same ID", 1, 1],
  ["facility", "Facility photos: entrance or sign, animal housing, animals in care", 3, 8],
  ["payment", "Screenshot of the donation account showing the account holder’s name", 1, 1],
];
// Every box must be ticked by a reviewer before a shelter is approved.
export const VERIFICATION_CHECKS = [
  ["document", "Official document is clear, unedited and names this shelter"],
  ["issuer", "Document number confirmed with the issuing office (BAI, SEC, LGU or barangay)"],
  ["identity", "ID is valid, not expired, and matches the representative’s name and selfie"],
  ["facility", "Facility photos are original (reverse image search) and match the address"],
  ["call", "Live video call walk-through of the facility completed"],
  ["vet", "Partner veterinarian or clinic confirmed by phone"],
  ["payment", "Donation account holder matches the shelter or its representative"],
  ["pin", "Public map pin is in the same barangay or town as the verified address"],
];

// Public shelter profile
export const SHELTER_PHOTOS = 12; // public gallery, first photo is the cover
export const MAP_PRECISION = [
  ["area", "Approximate area only (about 1 km). Recommended if the shelter is also a home."],
  ["exact", "Exact pin, with directions. Choose this only for a public facility."],
];
