<p align="center">
  <img src="public/mascot.png" alt="PAWFUND Me mascot: a chocolate-brown Aspin and a calico cat sharing a heart" width="160">
</p>

<h1 align="center">PAWFUND Me</h1>

<p align="center">
  <b>Little paws. Lots of love.</b><br>
  A transparent way to support small animal shelters in the Philippines, follow every rescue, and find a forever friend.
</p>

<p align="center">
  <img src="docs/screenshots/home.png" alt="PAWFUND Me home page" width="860">
</p>

---

## Why PAWFUND Me exists

Small shelters and rescue volunteers in the Philippines do a lot with very little. Donors want to help, but they rarely see what their money actually did. That gap makes giving feel risky.

PAWFUND Me closes it. Every animal has a story you can follow from **rescue → care → adoption → follow-up**. Every peso a shelter reports is dated and kept on record. Every receipt and vet record ends up in one place. And every shelter is checked before it appears, then checked again every year.

**The promise:** your help goes straight to a real, verified shelter, and you can see what it became.

## What you can do

### For donors

- **Choose what your gift buys.** Pick one item from a shelter's care plan, such as dry food or a vet visit, give at least ₱50, and get a reference code to put in your transfer note.
- **See the receipt.** Once a shelter confirms your gift, it has to post a receipt photo for that item. Until it does, the item publicly shows "Receipt pending".
- **Follow the money.** The funding record shows every change a shelter reports, with dates, notes and charts. Corrections are added as new entries, never edits.
- **Give directly.** Money goes to the shelter's own reviewed GCash or bank account. PAWFUND Me never holds it.

<p align="center">
  <img src="docs/screenshots/choose-gift.png" alt="Choosing what a gift buys" height="520">
  &nbsp;
  <img src="docs/screenshots/mobile.png" alt="Find a friend on a phone" height="520">
</p>

### For adopters

- **Meet the animals.** Swipe through each animal's photos, read their story, temperament and the kind of home they need.
- **Apply privately.** Your answers go only to that shelter. A private reference lets you check your status or withdraw.
- **Adopt fairly.** Donating never buys adoption priority.

<p align="center">
  <img src="docs/screenshots/animal.png" alt="An animal profile with a photo slideshow" width="860">
</p>

### For shelters

- **One shelter desk** for animals, care requests, care updates with receipt photos, gifts to confirm, and adoption applications with follow-up reminders.
- **Free to join.** No platform fees. Donors pay you directly.
- **Verified once a year.** See [Trust and safety](#trust-and-safety).
- **A public profile page** with a cover photo, gallery, Facebook link, visiting hours, and a map. Shelters choose between an exact pin and an approximate area, which keeps home-based rescues safe.

<p align="center">
  <img src="docs/screenshots/shelter-profile.png" alt="A shelter's public profile page" width="860">
</p>

## Transparency you can see

<p align="center">
  <img src="docs/screenshots/impact.png" alt="Impact stats and reported support over time" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/funding-record.png" alt="Funding record charts" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/receipts.png" alt="Receipts and records gallery at the end of a care request" width="860">
</p>

Every update carries an honest label:

| Label                  | What it means                                                        |
| ---------------------- | -------------------------------------------------------------------- |
| **Shelter-reported**   | The shelter says so. Not independently checked.                      |
| **Receipt attached**   | A redacted receipt or record photo is posted.                        |
| **Provider-confirmed** | A PAWFUND Me reviewer contacted the clinic or store and confirmed it. |

## Trust and safety

Only real shelters are listed. Before going public, and again every year, each shelter submits:

- an official document: BAI registration, SEC certificate, mayor's or business permit, barangay certification, or a city vet office endorsement
- the representative's government ID and a selfie holding it
- at least three new photos of the facility and animals
- a partner veterinarian's contact details
- a screenshot of the donation account showing the account holder's name

A reviewer approves only after ticking every check: the document number confirmed with the issuing office, a reverse image search on the photos, a call to the vet, and a live video walk-through of the facility. When verification lapses, the shelter is hidden and stops receiving gifts automatically.

ID photos are stored privately, seen only by reviewers, and deleted when no longer needed.

<p align="center">
  <img src="docs/screenshots/verification-review.png" alt="Review team checking a shelter's verification" width="640">
</p>

## Try it locally

You need [Node.js](https://nodejs.org/) **24 or newer**. There's nothing else to install.

```sh
npm ci
npm start
```

Open <http://localhost:3000>. The demo is full of fictional shelters, animals and amounts. Choose **For shelters**, then:

- **Explore the shelter demo** to use the shelter desk
- **Explore admin review** to review verifications and reports

Run the checks and tests:

```sh
npm run check
npm test
```

## How it's built

| Part     | Choice                                                         |
| -------- | -------------------------------------------------------------- |
| Server   | Node.js 24, no frameworks                                      |
| Database | SQLite (built into Node), stored in `data/`                    |
| Website  | Plain HTML, CSS and JavaScript modules; charts drawn in SVG    |
| Cost     | No paid services and no third-party runtime packages           |

```
server.js            the whole backend: pages, API, storage, demo data
public/              the website
  app.js             page routing and public pages
  config.js          shared rules (gift minimum, verification checks, …)
  views/             shelter desk, funding record, receipts, verification
docs/                project records, decisions, journal, screenshots
test/                integration tests and browser tests
```

## Project status

PAWFUND Me is a **portfolio project and working demo**. It has not been deployed for real shelters yet. Before going live, it needs hosting with backups, HTTPS, and Data Privacy Act paperwork (a privacy impact assessment and a data protection officer).

## Documentation

- [Developer guide](docs/DEVELOPER-GUIDE.md): setup details, environment variables, admin bootstrap, browser tests
- [Project record](docs/PROJECT.md) and [decision records](docs/decisions/README.md)
- [Architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md) and [versions](docs/VERSIONS.md)
- [Brand guide](docs/BRAND.md)
- [Deployment notes](docs/DEPLOYMENT.md)
- [Development journal](docs/journal/)

## License

No license has been chosen yet, so all rights are reserved by the author.

---

<p align="center">Made with love for the ones with paws, and the people with big hearts. 🐾</p>
