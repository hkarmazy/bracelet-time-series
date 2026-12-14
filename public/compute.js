// compute.js — pure logic shared by participant view, preview, and gallery.
// No DOM, no network. Mirrors server-side math so a submission is self-describing.

(function (global) {
  // Stable, sorted key for an undirected color pair.
  function pairKey(a, b) {
    return [a, b].sort().join("|");
  }
  function pairParts(key) {
    return key.split("|");
  }

  // All unordered between-color pairs for a set of used color ids.
  function betweenPairs(usedIds) {
    const out = [];
    const ids = [...usedIds].sort();
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        out.push(pairKey(ids[i], ids[j]));
      }
    }
    return out;
  }

  // Colors used = those with frequency > 0.
  function usedColors(frequencies) {
    return Object.keys(frequencies).filter((id) => (frequencies[id] || 0) > 0);
  }

  // Core transform. `transitions` holds BOTH between-pairs ("a|b") and
  // self-transitions ("a|a"); all go into one denominator so probs sum to 1.
  function analyze(frequencies, transitions) {
    const freq = {};
    let totalBeads = 0;
    for (const id of Object.keys(frequencies)) {
      const n = Math.max(0, Math.floor(frequencies[id] || 0));
      if (n > 0) { freq[id] = n; totalBeads += n; }
    }

    const trans = {};
    let totalTransitions = 0;
    for (const k of Object.keys(transitions)) {
      const n = Math.max(0, Math.floor(transitions[k] || 0));
      if (n > 0) { trans[k] = n; totalTransitions += n; }
    }

    // Frequency probabilities, sorted descending (Zipf-friendly).
    const freqProb = Object.keys(freq)
      .map((id) => ({ id, count: freq[id], p: totalBeads ? freq[id] / totalBeads : 0 }))
      .sort((x, y) => y.p - x.p || y.count - x.count);

    // Split transitions into self vs between.
    const selfCount = {};   // id -> count
    const edges = [];       // { a, b, count, p }
    for (const k of Object.keys(trans)) {
      const [a, b] = pairParts(k);
      if (a === b) {
        selfCount[a] = (selfCount[a] || 0) + trans[k];
      } else {
        edges.push({
          a, b, key: k, count: trans[k],
          p: totalTransitions ? trans[k] / totalTransitions : 0
        });
      }
    }
    const selfProb = {};
    for (const id of Object.keys(selfCount)) {
      selfProb[id] = totalTransitions ? selfCount[id] / totalTransitions : 0;
    }

    // Nodes = any color that appears in freq or in any transition.
    const nodeIds = new Set(Object.keys(freq));
    edges.forEach((e) => { nodeIds.add(e.a); nodeIds.add(e.b); });
    Object.keys(selfCount).forEach((id) => nodeIds.add(id));

    const nodes = [...nodeIds].map((id) => ({
      id,
      selfCount: selfCount[id] || 0,
      selfP: selfProb[id] || 0
    }));

    return {
      totalBeads, totalTransitions,
      freqProb, edges, nodes,
      selfCount, selfProb
    };
  }

  // Soft validation: for an open strand, transitions should total beads - 1.
  function validate(frequencies, transitions) {
    let totalBeads = 0;
    for (const id of Object.keys(frequencies)) totalBeads += Math.max(0, Math.floor(frequencies[id] || 0));
    let totalTrans = 0;
    for (const k of Object.keys(transitions)) totalTrans += Math.max(0, Math.floor(transitions[k] || 0));
    const expected = Math.max(0, totalBeads - 1);
    return {
      totalBeads, totalTrans, expected,
      ok: totalTrans === expected,
      message: totalTrans === expected
        ? "Counts line up."
        : `Heads up: your transitions add to ${totalTrans}, but an open bracelet of ${totalBeads} beads has ${expected} transitions. You can still submit.`
    };
  }

  // Node radius from self-transition count: gentle sqrt scale, clamped.
  function nodeRadius(selfCount, opts) {
    const base = (opts && opts.base) || 14;
    const k = (opts && opts.k) || 9;
    const min = (opts && opts.min) || 14;
    const max = (opts && opts.max) || 42;
    const r = base + k * Math.sqrt(Math.max(0, selfCount));
    return Math.max(min, Math.min(max, r));
  }

  const api = { pairKey, pairParts, betweenPairs, usedColors, analyze, validate, nodeRadius };
  global.Compute = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
