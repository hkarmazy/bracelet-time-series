# Putting the app online (free, no credit card) — step by step

Goal: a web link participants open on any phone, tap **Submit**, and their bracelet
appears on your gallery screen automatically. No same-WiFi requirement, no codes.

We'll use **Render**, which has a free tier that does not ask for a credit card.
Two stages: (1) put the code on GitHub, (2) point Render at it. ~10–15 minutes the first time.

> You will need to create two free accounts (GitHub and Render). I can't make these for
> you, but every step below is just clicking and pasting.

---

## Stage 1 — Put the code on GitHub

GitHub is where Render reads your code from.

1. Make a free account at https://github.com (skip if you have one).
2. Click the **+** (top right) → **New repository**.
3. Name it something like `bracelet-app`. Leave everything else default. Click
   **Create repository**.
4. On the next page, find the link **"uploading an existing file"** (under
   "…or push an existing repository", there's an *"upload"* option). Click it.
5. **Unzip `bracelet-app.zip` on your computer first.** Then drag *the contents* of the
   `bracelet-app` folder into the upload box — that means `server.js`, `package.json`,
   `render.yaml`, the `public` folder, etc. (Do not drag `node_modules` if you see it.)
6. Scroll down, click **Commit changes**.

Your code is now on GitHub. 

---

## Stage 2 — Deploy on Render

1. Make a free account at https://render.com — choose **"Sign up with GitHub"** so the
   two connect automatically. No credit card.
2. In the Render dashboard, click **New +** → **Web Service**.
3. Connect your GitHub and pick the `bracelet-app` repository you just made.
4. Render auto-detects the settings (it reads `render.yaml`). Confirm these if asked:
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type / Plan:** **Free**
5. Click **Create Web Service**. Render builds and starts it — watch the log; when you
   see it listening, it's live.
6. At the top of the service page you get a public URL like:
   ```
   https://bracelet-app-xxxx.onrender.com
   ```

That URL **is** the app. Two pages on it:
- **Participants open:**  `https://bracelet-app-xxxx.onrender.com/`
- **You (presenter) open:** `https://bracelet-app-xxxx.onrender.com/gallery.html`

Share the participant link however you like — a QR code of it on your projector is the
easiest (any free QR-code site turns the link into a QR image).

---

## Two things to know about the free tier

1. **It "sleeps" when idle.** After a stretch of no traffic, the first visit takes about
   a minute to wake up. **Fix:** open your gallery URL a couple of minutes *before* the
   workshop. Once people are submitting, it stays awake the whole time.

2. **Data is held in memory and resets if the service restarts.** For a single live
   session this is exactly what you want — but don't expect submissions to still be there
   days later. To deliberately clear the gallery between two sessions on the same day,
   you can restart the service from the Render dashboard (**Manual Deploy → Restart**),
   or visit the reset endpoint once.

---

## Making changes later
If you edit a file (say, the bead colors in `public/palette.js`), just upload the new
version to the same GitHub repo (**Add file → Upload files** again). Render notices and
re-deploys automatically within a minute or two.

---

## If you'd rather not deal with accounts at all
You can still run it locally on your laptop over WiFi — see `README.md`, Option A. And
`bracelet-standalone.html` always works with zero setup as the no-network fallback. The
online deploy is purely about giving participants a tap-to-submit link that works from
any phone, anywhere.
