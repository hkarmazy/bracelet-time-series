# Bracelet Time-Series — Workshop App

**Use it online:** https://hkarmazy.github.io/bracelet-time-series/ (the single-file version, Option B below; runs entirely in the browser).
For the live shared gallery (Option C), deploy this repo on Render; see `DEPLOY-ONLINE.md`.

Participants make a beaded bracelet, treat it as a time series (each bead = a moment,
each color = a choice), then report color **frequencies** and bead-to-bead
**transitions**. The app turns counts into probabilities and shows, for each person:

- a **frequency bar chart** (bars sorted high→low, each filled with the true bead color), and
- a **transition network** (nodes = colors, node fill = bead color, **node size = self-transitions**,
  shorter + thicker edges = higher transition probability).

Everything sums to 1 because self-transitions and between-color transitions share one denominator.

There are **two ways to run it**. Use the one that fits your room.

---

## Option A — Live shared app over WiFi (recommended)

Everyone's results stream to your presenter screen automatically.

### One-time setup
1. Install Node.js (v18+) from https://nodejs.org
2. Open a terminal in this folder and run:
   ```
   npm install
   ```

### On workshop day
1. Make sure your laptop and all participant phones are on the **same WiFi**.
2. Start the server:
   ```
   npm start
   ```
3. The terminal prints addresses, e.g.:
   ```
   Presenter gallery (your screen):  http://localhost:3000/gallery.html
   Participants on the same WiFi open:
      http://192.168.1.23:3000/
   ```
4. **You:** open the gallery URL on the screen you'll project.
5. **Participants:** the fastest way to get everyone connected is the **QR page** —
   open `http://<your-ip>:3000/qr.html` on your projector and have people point their
   phone cameras at it. (Or they can type the `http://192.168.x.x:3000/` address by hand.)
   The QR is generated fresh each time you start the app, so it always matches your
   current WiFi — never print it in advance.
6. As each person submits, their bracelet appears in your gallery within ~3 seconds.
   Click any card to enlarge it for discussion. Sort by colors/beads/name using the dropdown.

### Notes
- Submissions are held **in memory** and reset when the server restarts — ideal for a
  single live session. To clear the gallery between sessions, restart the server (or POST to `/reset`).
- No internet is required for the app itself; fonts load from the web if available
  but fall back gracefully offline. The charts use **no external libraries**.
- If a phone "can't reach the server": confirm it's on the same WiFi, and that your
  firewall isn't blocking port 3000. Some guest/public WiFi networks isolate devices
  ("client isolation") — if so, use a phone hotspot or Option B.

---

## Option B — Single file, no server (the fussy-WiFi fallback)

`bracelet-standalone.html` is the **entire app in one file**, no install, no network,
no dependencies. Sharing works through short **share codes** instead of live sync.

### How it works
1. **Participants:** open `bracelet-standalone.html` (email it to them, put it on a USB
   stick, or host it — see below). They make their bracelet on the
   **"① Make & encode"** tab, press **Generate code**, and get a short code like:
   ```
   Ana~f:4.8,1.5,13.3,6.2~t:1_1.3,4_4.4,...
   ```
2. They send you that code however is easiest: read it aloud, AirDrop, text, or paste
   into a shared chat.
3. **You:** open the same file, switch to the **"② Presenter gallery"** tab, paste each
   code, press **Add**. Each bracelet appears as a card with both charts.

### Getting the single file onto phones without a server
Any of these work:
- **Email / messaging:** send the `.html` file; phones can open it in a browser.
- **GitHub Pages (free hosting, just needs a browser):**
  1. Create a free account at https://github.com
  2. New repository → upload `bracelet-standalone.html` (rename it `index.html`).
  3. Repo **Settings → Pages →** deploy from `main` branch, root.
  4. After a minute you get a public URL like `https://yourname.github.io/yourrepo/`.
     Share that link (or a QR of it). No backend needed — it's just the one file.

The standalone version is fully self-contained and is the safest bet if you're unsure
about the venue's network.

---

## Option C — Host it online (one-tap submit from any phone, no same-WiFi needed)

This is the smoothest experience for participants: they open a web link, tap **Submit**,
and their bracelet appears on your gallery automatically — from any phone on any internet.
Free, no credit card. **Full click-by-click instructions are in `DEPLOY-ONLINE.md`.**

In short: upload this folder to a free GitHub repo, then point Render
(https://render.com) at it. Render gives you a public URL; participants open `/` and you
open `/gallery.html`. Heads-up: the free tier sleeps when idle, so open your gallery a
couple of minutes before you start to wake it.

---

## Files
```
server.js                  Node/Express backend (Option A)
package.json               dependencies (express)
data.json                  saved submissions (created/!reset between sessions)
public/
  index.html               participant flow: start → frequencies → transitions → submit
  gallery.html             presenter live gallery
  palette.js               the 18 bead colors + hex values  ← edit to match your beads
  compute.js               frequency/transition/probability math
  charts.js                bar chart + network (no external libraries)
  styles.css               styling
bracelet-standalone.html   the whole app in one file (Option B)
```

## Tuning to your real beads
Open `public/palette.js` (and the inlined palette near the top of
`bracelet-standalone.html`) and adjust the `hex` values so the on-screen squares match
your physical pony beads. Names and ordering are yours to change too. Everything —
input squares, bar fills, node fills — updates from that one list.

## A note for the discussion
With ~30–60 beads per bracelet these are small samples, so "Zipfian" and "small-world"
are best framed as **intuition-building illustrations** rather than statistically robust
claims. Sorting the gallery by "most colors" or "most beads" gives you natural talking
points about how shape changes with vocabulary size and length.
