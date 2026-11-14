// Shared by browser views and the server: keep workflow vocabulary in one place.
export const VERSION = "1.2.0";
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
