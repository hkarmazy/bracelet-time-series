// charts.js — renders the frequency bar chart (plain SVG) and the transition
// network (D3 force). Self-transitions drive node size; edge length ~ 1/prob.
// Requires d3 (v7) and Palette/Compute on the page.

(function (global) {
  const NS = "http://www.w3.org/2000/svg";

  // ---- Frequency bar chart -------------------------------------------------
  function barChart(container, freqProb, opts) {
    const o = opts || {};
    const w = o.width || container.clientWidth || 520;
    const h = o.height || 260;
    const padL = 38, padR = 10, padT = 14, padB = 56;
    container.innerHTML = "";
    if (!freqProb.length) { container.innerHTML = '<p class="empty">No beads entered.</p>'; return; }

    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.setAttribute("class", "bar-svg");

    const maxP = Math.max(...freqProb.map((d) => d.p)) || 1;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const n = freqProb.length;
    const gap = Math.min(14, plotW / n * 0.25);
    const bw = (plotW - gap * (n - 1)) / n;

    // y gridlines (0, 25, 50, 75, 100% of max)
    for (let i = 0; i <= 4; i++) {
      const p = (maxP * i) / 4;
      const y = padT + plotH - (p / maxP) * plotH;
      const line = document.createElementNS(NS, "line");
      line.setAttribute("x1", padL); line.setAttribute("x2", w - padR);
      line.setAttribute("y1", y); line.setAttribute("y2", y);
      line.setAttribute("class", "grid");
      svg.appendChild(line);
      const lbl = document.createElementNS(NS, "text");
      lbl.setAttribute("x", padL - 6); lbl.setAttribute("y", y + 3);
      lbl.setAttribute("class", "axis-label"); lbl.setAttribute("text-anchor", "end");
      lbl.textContent = (p * 100).toFixed(0) + "%";
      svg.appendChild(lbl);
    }

    freqProb.forEach((d, i) => {
      const x = padL + i * (bw + gap);
      const bh = (d.p / maxP) * plotH;
      const y = padT + plotH - bh;
      const rect = document.createElementNS(NS, "rect");
      rect.setAttribute("x", x); rect.setAttribute("y", y);
      rect.setAttribute("width", bw); rect.setAttribute("height", Math.max(1, bh));
      rect.setAttribute("rx", 3);
      rect.setAttribute("fill", Palette.hexOf(d.id));
      rect.setAttribute("stroke", "rgba(0,0,0,.25)");
      rect.setAttribute("stroke-width", "0.5");
      const title = document.createElementNS(NS, "title");
      title.textContent = `${Palette.nameOf(d.id)}: ${d.count} beads (${(d.p * 100).toFixed(1)}%)`;
      rect.appendChild(title);
      svg.appendChild(rect);

      // value above bar
      const val = document.createElementNS(NS, "text");
      val.setAttribute("x", x + bw / 2); val.setAttribute("y", y - 4);
      val.setAttribute("class", "bar-val"); val.setAttribute("text-anchor", "middle");
      val.textContent = (d.p * 100).toFixed(0) + "%";
      svg.appendChild(val);

      // rotated color name below
      const nameT = document.createElementNS(NS, "text");
      const cx = x + bw / 2, cy = padT + plotH + 8;
      nameT.setAttribute("x", cx); nameT.setAttribute("y", cy);
      nameT.setAttribute("class", "bar-name");
      nameT.setAttribute("text-anchor", "end");
      nameT.setAttribute("transform", `rotate(-45 ${cx} ${cy})`);
      nameT.textContent = Palette.nameOf(d.id);
      svg.appendChild(nameT);
    });

    container.appendChild(svg);
  }

  // ---- Transition network (dependency-free force layout) ------------------
  function network(container, analysis, opts) {
    const o = opts || {};
    const w = o.width || container.clientWidth || 520;
    const h = o.height || 380;
    container.innerHTML = "";
    if (!analysis.nodes.length) { container.innerHTML = '<p class="empty">No colors used yet.</p>'; return; }

    const count = analysis.nodes.length;
    const nodes = analysis.nodes.map((n, i) => ({
      ...n, r: Compute.nodeRadius(n.selfCount),
      x: w / 2 + Math.cos((i / count) * 6.283) * 80 + (Math.random() - 0.5) * 20,
      y: h / 2 + Math.sin((i / count) * 6.283) * 80 + (Math.random() - 0.5) * 20,
      vx: 0, vy: 0
    }));
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const links = analysis.edges.map((e) => ({ s: byId[e.a], t: byId[e.b], p: e.p }));
    const maxP = Math.max(0.0001, ...links.map((l) => l.p));
    const target = (l) => { const mn = 60, mx = Math.min(w, h) * 0.6; return mx - (l.p / maxP) * (mx - mn); };

    for (let it = 0; it < 300; it++) {
      for (const l of links) {
        const dx = l.t.x - l.s.x, dy = l.t.y - l.s.y, d = Math.sqrt(dx * dx + dy * dy) || 0.01;
        const f = (d - target(l)) / d * 0.08;
        l.s.vx += dx * f; l.s.vy += dy * f; l.t.vx -= dx * f; l.t.vy -= dy * f;
      }
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const A = nodes[i], B = nodes[j];
        let dx = B.x - A.x, dy = B.y - A.y, d2 = dx * dx + dy * dy || 0.01, d = Math.sqrt(d2);
        const rep = 2600 / d2, ux = dx / d, uy = dy / d;
        A.vx -= ux * rep; A.vy -= uy * rep; B.vx += ux * rep; B.vy += uy * rep;
        const minD = A.r + B.r + 8;
        if (d < minD) { const push = (minD - d) * 0.5; A.x -= ux * push; A.y -= uy * push; B.x += ux * push; B.y += uy * push; }
      }
      for (const n of nodes) {
        n.vx += (w / 2 - n.x) * 0.008; n.vy += (h / 2 - n.y) * 0.008;
        n.x += n.vx * 0.5; n.y += n.vy * 0.5; n.vx *= 0.85; n.vy *= 0.85;
        n.x = Math.max(n.r + 2, Math.min(w - n.r - 2, n.x));
        n.y = Math.max(n.r + 2, Math.min(h - n.r - 14, n.y));
      }
    }
    const sw = (l) => 1.5 + (l.p / maxP) * 7;
    let svg = `<svg viewBox="0 0 ${w} ${h}" class="net-svg">`;
    for (const l of links)
      svg += `<line x1="${l.s.x.toFixed(1)}" y1="${l.s.y.toFixed(1)}" x2="${l.t.x.toFixed(1)}" y2="${l.t.y.toFixed(1)}" stroke="rgba(40,40,55,.45)" stroke-width="${sw(l).toFixed(1)}"><title>${Palette.nameOf(l.s.id)}\u2013${Palette.nameOf(l.t.id)}: ${(l.p * 100).toFixed(1)}%</title></line>`;
    for (const n of nodes)
      svg += `<g transform="translate(${n.x.toFixed(1)},${n.y.toFixed(1)})"><circle r="${n.r.toFixed(1)}" fill="${Palette.hexOf(n.id)}" stroke="rgba(0,0,0,.45)" stroke-width="1.5"><title>${Palette.nameOf(n.id)} \u2014 self-transitions: ${n.selfCount} (${(n.selfP * 100).toFixed(1)}%)</title></circle><text text-anchor="middle" dy="${(n.r + 13).toFixed(0)}" class="node-label">${Palette.nameOf(n.id)}</text></g>`;
    svg += "</svg>";
    container.innerHTML = svg;
  }

  global.Charts = { barChart, network };
})(typeof window !== "undefined" ? window : globalThis);
