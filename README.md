<p align="center">
  <img src="public/mascot.png" alt="PAWFUND Me mascot: a brown Aspin and a calico cat sharing a heart" width="140">
</p>

<h1 align="center">PAWFUND Me</h1>

<p align="center">
  <b>Little paws. Lots of love.</b><br>
  A demo website for supporting small animal shelters in the Philippines and adopting rescued pets.
</p>

![PAWFUND Me home page](screenshots/home.png)

> **This is a demo, not the full project.** Every shelter, animal and amount is made up, and no real donations are accepted.

## What you can try

- **Find a cause:** see what a shelter needs and what each gift would pay for
- **Find a friend:** meet the animals and send a practice adoption application
- **Funding record:** follow every reported peso, with dates and charts
- **For shelters:** open the shelter desk or the admin review with one click, no account needed

![Animals ready for adoption](screenshots/adopt.png)

## Put it on Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Click **Deploy**. There are no settings to fill in.

**Demo data resets.** Vercel only gives the app temporary storage, so new accounts, photos and applications disappear from time to time, and you may be signed out. The sample data always comes back. Please don't enter real personal information.

## Run it on your computer

You need [Node.js](https://nodejs.org/) 24. There is nothing else to install.

```sh
npm start
```

Then open <http://localhost:3000>.

## How it's built

| File or folder | What it does |
| --- | --- |
| `server.js` | The backend: pages, API, SQLite database and sample data |
| `public/app.js` | Page routing and the public pages |
| `public/views/` | Shelter desk, funding record, receipts and verification |
| `public/style.css`, `public/site.css` | Colors, components and layouts |
| `public/motion.css`, `public/motion.js` | All the animations |

Plain HTML, CSS and JavaScript, with no outside packages. Animations switch off for visitors whose device asks for reduced motion.

## License

No license has been chosen, so all rights are reserved by the author.

## What was removed from the full project

This version keeps every feature of the website. These files were removed because the site doesn't need them to run:

| Removed | What it was |
| --- | --- |
| `docs/` | Project records, decision notes, journal, deployment and developer guides, old screenshots |
| `test/` | Automated tests and browser tests |
| `AGENTS.md` | Instructions for AI coding assistants |
| `shots/`, `public/shots/` | Preview sheets of the illustrations, not used on the site |
| `test` and `check` commands in `package.json` | Shortcuts for the removed tests and code checks |
| Real-launch settings in `.env.example` | Admin account and live-site options |

Changed so it runs on Vercel:

- Uses temporary storage when the project folder is read-only
- Loads the sample data by default (set `DEMO_MODE=false` to turn it off)
- Accepts sign-ins and forms over HTTPS without extra settings
- Counts sign-in attempts per visitor
- Uses Node.js 24
