// Where every person and branch goes on the family tree. Numbers only, no drawing,
// so the screen and the saved file share it and it can be tested.
(function (g) {
  'use strict';
  const VV = (g.VV = g.VV || {});
  const JOIN = 4; // husband and wife sit this close together

  // dir 'down' grows from top to bottom, 'across' from left to right (for phones).
  function layout(c, o) {
    const root = VV.get(c, c.owner), nodes = [], lines = [], seen = new Set();
    if (!root) return { w: 0, h: 0, nodes, lines, dir: o.dir };
    const { dir, cw, ch, gap, level } = o, down = dir === 'down';

    const build = (p, depth) => {
      seen.add(p.id);
      const sp = VV.spouses(c, p.id).filter((s) => !seen.has(s.id));
      sp.forEach((s) => seen.add(s.id));
      const all = VV.kids(c, p.id), kids = all.filter((k) => !seen.has(k.id)).map((k) => build(k, depth + 1));
      const known = VV.counted(c, p.id).length, missing = c.claims[p.id] ? c.claims[p.id].n - known : 0;
      for (let i = 0; i < Math.min(missing, 3); i++) kids.push({ gapOf: p.id, nth: known + i + 1, more: i === 2 ? missing - 3 : 0, depth: depth + 1, kids: [], chips: [] });
      return { p, depth, kids, chips: [p, ...sp] };
    };
    const tree = build(root, 0);

    const n = (u) => Math.max(1, u.chips.length), tall = (u) => n(u) * (ch + JOIN) - JOIN, own = (u) => (down ? cw : tall(u));
    const span = (u) => (u.span = Math.max(own(u), u.kids.reduce((s, k) => s + span(k), 0) + gap * Math.max(0, u.kids.length - 1)));
    span(tree);
    const rows = []; // how deep each generation reaches
    (function walk(u) { rows[u.depth] = Math.max(rows[u.depth] || 0, down ? tall(u) : cw); u.kids.forEach(walk); })(tree);
    const at = rows.map((_, i) => rows.slice(0, i).reduce((s, r) => s + r + level, 0));

    (function place(u, from) {
      const inner = u.kids.reduce((s, k) => s + k.span, 0) + gap * Math.max(0, u.kids.length - 1);
      let x = from + (u.span - inner) / 2;
      for (const k of u.kids) { place(k, x); x += k.span + gap; }
      const mid = u.kids.length ? (u.kids[0].mid + u.kids[u.kids.length - 1].mid) / 2 : from + u.span / 2;
      u.mid = Math.min(Math.max(mid, from + own(u) / 2), from + u.span - own(u) / 2);
      const X = down ? u.mid - cw / 2 : at[u.depth], Y = down ? at[u.depth] : u.mid - tall(u) / 2;
      if (u.gapOf) nodes.push({ key: `gap:${u.gapOf}:${u.nth}`, gapOf: u.gapOf, nth: u.nth, more: u.more, x: X, y: Y, w: cw, h: ch, depth: u.depth });
      u.chips.forEach((p, i) => nodes.push({ key: p.id, id: p.id, spouse: i > 0, x: X, y: Y + i * (ch + JOIN), w: cw, h: ch, depth: u.depth }));
      for (const k of u.kids) {
        const [x1, y1, x2, y2] = down ? [u.mid, Y + tall(u), k.mid, at[k.depth]] : [X + cw, u.mid, at[k.depth], k.mid - tall(k) / 2 + ch / 2], b = level * 0.62;
        lines.push({ key: k.gapOf ? `gap:${k.gapOf}:${k.nth}` : k.p.id, depth: u.depth, gap: !!k.gapOf, d: down ? `M${r(x1)} ${r(y1)}C${r(x1)} ${r(y1 + b)} ${r(x2)} ${r(y2 - b)} ${r(x2)} ${r(y2)}` : `M${r(x1)} ${r(y1)}C${r(x1 + b)} ${r(y1)} ${r(x2 - b)} ${r(y2)} ${r(x2)} ${r(y2)}` });
      }
    })(tree, 0);
    nodes.sort((a, b) => a.depth - b.depth || (down ? a.x - b.x || a.y - b.y : a.y - b.y)); // reading order, parents first
    const last = at.length - 1;
    return { dir, nodes, lines, w: Math.ceil(down ? tree.span : at[last] + rows[last]), h: Math.ceil(down ? at[last] + rows[last] : tree.span) };
  }
  const r = (x) => Math.round(x * 10) / 10;

  // Picks the roomiest arrangement that fits the width. On a phone the tree grows sideways.
  function fit(c, width) {
    for (const cw of [136, 124, 114, 106, 100]) { const t = layout(c, { dir: 'down', cw, ch: cw > 114 ? 66 : 74, gap: 12, level: 44 }); if (t.w <= width) return t; }
    let best = null;
    for (const cw of [150, 132, 116, 104, 96, 90]) { best = layout(c, { dir: 'across', cw, ch: cw > 120 ? 58 : 74, gap: 10, level: cw > 120 ? 34 : cw > 90 ? 18 : 15 }); if (best.w <= width) return best; }
    return best;
  }

  Object.assign(VV, { layout, fit });
})(typeof globalThis !== 'undefined' ? globalThis : this);
