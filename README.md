# 🍪 The Cookie Box

A cute, phone-friendly Christmas site for your holiday cookie boxes:

- **Vote** – guests pick their top 3 cookies (🥇 5 pts, 🥈 3 pts, 🥉 1 pt)
- **Results** – live, tappable bar chart of the points (plus #1-vote view and a table)
- **Cookie Game** – "Eat Every Cookie on Earth," an idle game with a live Hall of Hungry
- **Letter to Santa** – guests write a cookie request that folds up and drops into Santa's mailbox

It's plain HTML/CSS/JavaScript, so GitHub Pages hosts it with no build step.
The votes, letters and game scores go into a **Google Sheet** that you own (free).

---

## 1. Change the cookies (every year)

Open `js/config.js` and edit:

- `year` – bump this each season (old years stay viewable on the Results page)
- `cookies` – this year's menu. Give each one a unique `id` and **don't change ids after voting starts**
- `art` – which cookie drawing to use (the list of choices is in `config.js`; leave it out and the site guesses from the name)
- `baker`, `siteTitle` – your name and the site title

## 2. Connect the Google Sheet (about 5 minutes, once)

Until you do this, the site runs in **demo mode** (a yellow banner shows, and everything saves only on that one phone).

1. Go to [sheets.new](https://sheets.new) and name the sheet something like "Cookie Box Data".
2. In the sheet, click **Extensions → Apps Script**.
3. Delete what's there, paste in everything from `backend/Code.gs`, and click 💾 **Save**.
4. Click **Deploy → New deployment**. Click the ⚙️ gear next to "Select type" and pick **Web app**.
   - Description: `Cookie Box`
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy**, then **Authorize access** and allow it (Google will warn that the app is unverified, because you wrote it yourself: click *Advanced → Go to … (unsafe)*).
6. Copy the **Web app URL** (it ends in `/exec`).
7. Paste it into `js/config.js` as `apiUrl: "https://script.google.com/macros/s/…/exec"`.

The sheet will grow three tabs on its own: **Votes**, **Letters** (your Santa requests to read!) and **Players**.

> If you ever edit `Code.gs`, use **Deploy → Manage deployments → ✏️ Edit → Version: New version** so the URL stays the same.

## 3. Publish on GitHub Pages

1. Put these files in a GitHub repository (the `index.html` at the top level).
2. **Settings → Pages → Build and deployment → Source: Deploy from a branch**, pick `main` and `/ (root)`.
3. Your site will be at `https://<your-username>.github.io/<repo-name>/`.

## 4. The QR code for the cookie menu

Point the QR code straight at the voting page by adding `#vote` to the end:

```
https://<your-username>.github.io/<repo-name>/#vote
```

Any free QR generator works (or Chrome: ⋮ menu → Cast, save and share → Create QR code while on that page).

---

## Notes

- **One vote per phone.** Each device gets a random id; voting again from the same phone replaces the earlier ballot (handy for typos). It isn't Fort Knox, but it's plenty for friends and family.
- **Privacy.** The public results only show cookie tallies. Voter names and Santa letters are only visible in your Google Sheet.
- **The game** saves progress on the player's device and sends their score to the Hall of Hungry every ~30 seconds. In-game days are 4 seconds long; clearing Earth takes most people 30–60 minutes… and then something surprising happens.
- **Why not R?** GitHub Pages can only serve static files, and R needs a server (Shiny) to run. JavaScript runs right in the visitor's browser, which is what makes the free hosting work.

## Files

```
index.html          the page (all five sections)
css/style.css       the Christmas look
js/config.js        ← your settings and cookie menu
js/cookie-art.js    the cookie drawings
js/api.js           talks to the Google Sheet (or demo storage)
js/app.js           navigation + snow
js/vote.js          top-3 picker
js/results.js       results chart
js/game.js          the cookie game
js/santa.js         letter + mailbox animation
backend/Code.gs     paste into Google Apps Script
```
