// palette.js — the 18 available pony-bead colors, shared by inputs, bars, and nodes.
// Tweak any hex here after eyeballing your real beads; everything updates automatically.
// Loaded as a plain script (window.PALETTE) AND usable via module pattern.

(function (global) {
  const PALETTE = [
    { id: "coffee",       name: "Coffee",       hex: "#6f4e37" },
    { id: "gray",         name: "Gray",         hex: "#9aa0a6" },
    { id: "orange",       name: "Orange",       hex: "#f08a24" },
    { id: "light_blue",   name: "Light Blue",   hex: "#7ec8e3" },
    { id: "dark_blue",    name: "Dark Blue",    hex: "#1e3a8a" },
    { id: "light_pink",   name: "Light Pink",   hex: "#f7b8d0" },
    { id: "coral_pink",   name: "Coral Pink",   hex: "#ff7f6b" },
    { id: "dark_pink",    name: "Dark Pink",    hex: "#d6336c" },
    { id: "dark_purple",  name: "Dark Purple",  hex: "#5b2a86" },
    { id: "light_purple", name: "Light Purple", hex: "#b39ddb" },
    { id: "dark_green",   name: "Dark Green",   hex: "#1b5e20" },
    { id: "olive_green",  name: "Olive Green",  hex: "#808000" },
    { id: "light_green",  name: "Light Green",  hex: "#9ccc65" },
    { id: "yellow",       name: "Yellow",       hex: "#ffd60a" },
    { id: "mustard",      name: "Mustard",      hex: "#d4a017" },
    { id: "gold",         name: "Gold",         hex: "#c9a227" },
    { id: "light_red",    name: "Light Red",    hex: "#ef5350" },
    { id: "dark_red",     name: "Dark Red",     hex: "#b71c1c" }
  ];

  const BY_ID = Object.fromEntries(PALETTE.map((c) => [c.id, c]));
  const hexOf = (id) => (BY_ID[id] ? BY_ID[id].hex : "#cccccc");
  const nameOf = (id) => (BY_ID[id] ? BY_ID[id].name : id);

  const api = { PALETTE, BY_ID, hexOf, nameOf };
  global.PALETTE = PALETTE;
  global.Palette = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
