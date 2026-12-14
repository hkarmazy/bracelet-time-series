// server.js — Express backend for the workshop.
// Serves participant + gallery pages and holds submissions IN MEMORY,
// which suits a single live session and works on ephemeral hosts (Render free tier).

const express = require("express");
const path = require("path");
const os = require("os");
const QRCode = require("qrcode");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "256kb" }));
app.use(express.static(path.join(__dirname, "public")));

// In-memory store. Resets if the server restarts (fine for one workshop).
let submissions = [];

// Best-guess LAN IPv4 address (the one participants on the same WiFi can reach).
function lanIPs() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === "IPv4" && !net.internal) ips.push(net.address);
    }
  }
  return ips;
}

// Tells the QR page what URL to encode. Prefers a private-range address.
app.get("/host-info", (req, res) => {
  const ips = lanIPs();
  // Prefer common home/office private ranges if more than one interface exists.
  const preferred =
    ips.find((ip) => ip.startsWith("192.168.")) ||
    ips.find((ip) => ip.startsWith("10.")) ||
    ips.find((ip) => /^172\.(1[6-9]|2\d|3[01])\./.test(ip)) ||
    ips[0] || null;
  res.json({ ips, preferred, port: PORT });
});

// Server-rendered QR (works offline — no browser library or CDN needed).
// /qr-svg?url=...  -> SVG image of that URL.
app.get("/qr-svg", (req, res) => {
  const url = req.query.url || "";
  if (!url) return res.status(400).send("missing url");
  QRCode.toString(url, { type: "svg", margin: 1, width: 360, errorCorrectionLevel: "M" }, (err, svg) => {
    if (err) return res.status(500).send("qr error");
    res.type("image/svg+xml").send(svg);
  });
});

// All submissions (for the gallery)
app.get("/all", (req, res) => res.json(submissions));

// New submission
app.post("/submit", (req, res) => {
  const { name, frequencies, transitions } = req.body || {};
  if (!name || typeof name !== "string" || !frequencies || typeof frequencies !== "object") {
    return res.status(400).json({ error: "name and frequencies required" });
  }

  // Unique display name: append (2), (3)… on collision.
  let finalName = name.trim();
  const base = finalName;
  let n = 2;
  while (submissions.some((s) => s.name === finalName)) finalName = `${base} (${n++})`;

  const submission = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: finalName,
    frequencies,
    transitions: transitions || {},
    computedAt: Date.now(),
  };
  submissions.push(submission);
  res.json({ ok: true, name: finalName, id: submission.id });
});

// Clear everything between sessions: POST /reset
app.post("/reset", (req, res) => { submissions = []; res.json({ ok: true }); });

app.listen(PORT, () => {
  const ips = lanIPs();
  console.log("\n  Bracelet Time-Series is running.\n");
  console.log(`  Presenter gallery (your screen):  http://localhost:${PORT}/gallery.html`);
  console.log(`  Connect screen with QR code:      http://localhost:${PORT}/qr.html`);
  console.log("\n  Participants on the same WiFi open:");
  if (ips.length) ips.forEach((ip) => console.log(`     http://${ip}:${PORT}/`));
  else console.log(`     http://<your-computer-ip>:${PORT}/`);
  console.log("\n  Tip: open the QR page on your projector — participants just scan it.");
  console.log("  (Ctrl+C to stop.)\n");
});
