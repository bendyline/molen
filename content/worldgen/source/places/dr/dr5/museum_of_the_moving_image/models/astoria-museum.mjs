/** The white studio loft on 35th Avenue and the pale-blue addition behind it on 37th Street. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { graph: 'concrete_plain', slot: 'wall', roughness: 0.89, metallic: 0 },
  aluminum: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.55, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.1 },
};

const tint = {
  white: rgb('ffffff'),
  shade: rgb('ededee'),
  sash: rgb('eef0ee'),
  pane: rgb('7fa79a'),
  paneLow: rgb('58736d'),
  louver: rgb('b9babd'),
  door: rgb('85878c'),
  roof: rgb('8f9294'),
  lavender: rgb('9d97a8'),
  green: rgb('1f4a40'),
  coping: rgb('b4b2ba'),
  flue: rgb('3a3a3d'),
  steel: rgb('b7bcc0'),
  panel: rgb('a9c4da'),
  panelLight: rgb('c0d6e6'),
  joint: rgb('56687a'),
  jointLight: rgb('8aa3b8'),
  plinth: rgb('8b8d8f'),
  gable: rgb('75797d'),
  mirror: rgb('2c3236'),
  mirrorFar: rgb('6a3049'),
  letter: rgb('8d8790'),
  magenta: rgb('c02a63'),
  red: rgb('c4362f'),
};
const ref = 'palette:#ffffff';
const { abs, cos, hypot, max, min, PI, sin, sqrt } = Math;

function toward(out, slot, points, n, color) {
  const own = normalFor(...points);
  if (points.length === 4) {
    // a twisted quad is drawn as two flat triangles
    const [a, b, c, d] = points;
    const off = own.reduce((sum, v, k) => sum + v * (d[k] - a[k]), 0);
    if (abs(off) > 1e-4) {
      toward(out, slot, [a, b, c], n, color);
      toward(out, slot, [a, c, d], n, color);
      return;
    }
  }
  const p = own[0] * n[0] + own[1] * n[1] + own[2] * n[2] > 0 ? points : [...points].reverse();
  const m = p === points ? own : own.map((v) => -v);
  const uv = p.map(([x, y, z]) =>
    abs(m[1]) > 0.7 ? [x, z] : abs(m[2]) >= abs(m[0]) ? [x, y] : [z, y],
  );
  if (p.length === 3) out.addTriangle(slot, ref, p, m, uv, color);
  else out.addQuad(slot, ref, p, m, uv, color);
}

function cap(out, slot, ring, y, color) {
  const index = triangulate(ring.flat());
  for (let i = 0; i < index.length; i += 3)
    toward(
      out,
      slot,
      index.slice(i, i + 3).map((j) => [ring[j][0], y, ring[j][1]]),
      [0, 1, 0],
      color,
    );
}

/** A street wall: s runs along it from its first corner, y up and d out of the wall. */
function wallFrame(from, to) {
  const length = hypot(to[0] - from[0], to[1] - from[1]);
  const [u, v] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  // the addition and the loft lie left of every wall as it is walked here
  const n = [v, 0, -u];
  const at = (s, y, d = 0) => [from[0] + u * s + n[0] * d, y, from[1] + v * s + n[2] * d];
  return { length, n, at, along: [u, 0, v] };
}

const sheet = (out, slot, w, s0, s1, y0, y1, d, color) =>
  toward(
    out,
    slot,
    [w.at(s0, y0, d), w.at(s1, y0, d), w.at(s1, y1, d), w.at(s0, y1, d)],
    w.n,
    color,
  );

/** A block on a wall from depth a out to depth b. `sides` names the faces besides the front. */
function block(out, slot, w, s0, s1, y0, y1, a, b, color, sides = 'tbse') {
  sheet(out, slot, w, s0, s1, y0, y1, b, color);
  const edge = (p, n) => toward(out, slot, p, n, color);
  const back = w.along.map((v) => -v);
  if (sides.includes('t'))
    edge([w.at(s0, y1, a), w.at(s1, y1, a), w.at(s1, y1, b), w.at(s0, y1, b)], [0, 1, 0]);
  if (sides.includes('b'))
    edge([w.at(s0, y0, a), w.at(s1, y0, a), w.at(s1, y0, b), w.at(s0, y0, b)], [0, -1, 0]);
  if (sides.includes('s'))
    edge([w.at(s0, y0, a), w.at(s0, y1, a), w.at(s0, y1, b), w.at(s0, y0, b)], back);
  if (sides.includes('e'))
    edge([w.at(s1, y0, a), w.at(s1, y1, a), w.at(s1, y1, b), w.at(s1, y0, b)], w.along);
}

// heights read from the fitted street photo, in metres above the sidewalk at the corner
const TOP = 15.64;
const LOFT_ROOF = 14.95;
const LOWER = [1.2, 9.2];
const UPPER = [10.58, 13.95];
const DEEP = 0.24;

/** The reveal around an opening, drawn from the wall face back to the window. */
function reveal(out, w, s0, s1, y0, y1) {
  const back = w.along.map((v) => -v);
  const p = (s, y) => [w.at(s, y, 0), w.at(s, y, -DEEP)];
  const side = (a, b, n) => toward(out, 'plaster', [a[0], a[1], b[1], b[0]], n, tint.shade);
  side(p(s0, y0), p(s0, y1), w.along);
  side(p(s1, y0), p(s1, y1), back);
  side(p(s0, y1), p(s1, y1), [0, -1, 0]);
  side(p(s0, y0), p(s1, y0), [0, 1, 0]);
}

/**
 * One steel window: three rows of tall panes, a row of opening sashes and a low row.
 * Tier master draws every bar, district the main ones and skyline the panes alone.
 */
function steelWindow(out, w, s0, s1, y0, y1, tier, option = {}) {
  const base = tier === 'master' ? -DEEP : 0.05;
  const h = y1 - y0;
  const split = y0 + h * 0.42;
  const low = option.low ?? tint.paneLow;
  const louverFrom = option.louver ? y0 + h * 0.62 : y1;
  if (tier === 'skyline') {
    sheet(out, 'glass', w, s0, s1, y0, y1, base, tint.pane);
    return;
  }
  sheet(out, 'glass', w, s0, s1, y0, split, base, low);
  sheet(out, 'glass', w, s0, s1, split, louverFrom, base, tint.pane);
  if (option.louver) sheet(out, 'aluminum', w, s0, s1, louverFrom, y1, base, tint.louver);
  const columns = option.columns ?? 4;
  const bar = (a, b, c, d, depth, sides) => {
    if (tier === 'master')
      block(out, 'aluminum', w, a, b, c, d, base, base + depth, tint.sash, sides);
    else sheet(out, 'aluminum', w, a, b, c, d, base + 0.04, tint.sash);
  };
  const step = (s1 - s0) / columns;
  for (let i = 1; i < columns; i++) {
    if (tier !== 'master' && i % 2) continue;
    const s = s0 + i * step;
    const half = i % 2 ? 0.022 : 0.04;
    bar(s - half, s + half, y0, y1, i % 2 ? 0.045 : 0.06, 'se');
  }
  const rows = tier === 'master' ? [0.24, 0.42, 0.61, 0.78] : [0.42];
  for (const r of rows) {
    const half = r < 0.5 ? 0.05 : 0.022;
    bar(s0, s1, y0 + h * r - half, y0 + h * r + half, r < 0.5 ? 0.075 : 0.05, 'tb');
  }
  if (tier !== 'master') return;
  bar(s0, s1, y0, y0 + 0.07, 0.08, 't');
  bar(s0, s1, y1 - 0.06, y1, 0.08, 'b');
  bar(s0, s0 + 0.05, y0 + 0.07, y1 - 0.06, 0.08, 'e');
  bar(s1 - 0.05, s1, y0 + 0.07, y1 - 0.06, 0.08, 's');
  if (option.louver)
    for (let i = 1; i < 7; i++) {
      const y = louverFrom + ((y1 - louverFrom) * i) / 7;
      sheet(out, 'aluminum', w, s0 + 0.05, s1 - 0.05, y - 0.03, y + 0.03, base + 0.035, tint.door);
    }
}

/** The sill block between the ground floor and the second floor, set back in the tall bay. */
function sill(out, w, s0, s1, y0, tier) {
  if (tier !== 'master') return;
  block(out, 'plaster', w, s0, s1, y0, 5.62, -DEEP, -0.09, tint.white, 'tb');
  block(out, 'plaster', w, s0, s1, 5.62, 5.87, -DEEP, -0.02, tint.white, 'tb');
  sheet(out, 'plaster', w, s0 + 0.12, s1 - 0.12, max(y0, 4.5) + 0.2, 5.5, -0.055, tint.shade);
}

/** Windows, wall and trim of one loft front. Bays are [start, end, kind]. */
function loftFront(out, w, bays, tier) {
  const L = w.length;
  const wall = (s0, s1, y0, y1) => {
    if (s1 - s0 > 0.001) sheet(out, 'plaster', w, s0, s1, y0, y1, 0, tint.white);
  };
  if (tier === 'master') {
    wall(0, L, site.foundationY, 0);
    wall(0, L, LOWER[1], UPPER[0]);
    wall(0, L, UPPER[1], TOP);
    let from = 0;
    for (const [s0, s1, kind] of bays) {
      wall(from, s0, 0, LOWER[1]);
      wall(from, s0, ...UPPER);
      if (kind === 'window') wall(s0, s1, 0, LOWER[0]);
      if (kind === 'side') wall(s0, s1, 0, 0.2);
      reveal(out, w, s0, s1, kind === 'window' ? LOWER[0] : kind === 'side' ? 0.2 : 0, LOWER[1]);
      reveal(out, w, s0, s1, ...UPPER);
      from = s1;
    }
    wall(from, L, 0, LOWER[1]);
    wall(from, L, ...UPPER);
  } else wall(0, L, site.foundationY, TOP);

  const plane = tier === 'master' ? -DEEP : 0.05;
  for (const [s0, s1, kind] of bays) {
    const wide = kind === 'garage';
    const option = wide ? { columns: 6 } : {};
    steelWindow(out, w, s0, s1, ...UPPER, tier, { ...option, louver: wide });
    steelWindow(out, w, s0, s1, 5.87, LOWER[1], tier, option);
    if (kind === 'window') {
      steelWindow(out, w, s0, s1, LOWER[0], 4.5, tier, { low: tint.pane });
      sill(out, w, s0, s1, 4.5, tier);
    } else if (wide) {
      sheet(out, 'aluminum', w, s0, s1, 0, 3.87, plane, tint.door);
      sill(out, w, s0, s1, 3.87, tier);
      if (tier === 'master')
        for (let i = 1; i < 4; i++)
          sheet(out, 'aluminum', w, s0, s1, i - 0.015, i + 0.015, plane + 0.03, tint.plinth);
    } else if (kind === 'side') {
      sheet(out, 'aluminum', w, s0, s1, 0.2, 2.5, plane, tint.door);
      steelWindow(out, w, s0, s1, 2.5, 4.5, tier, { low: tint.pane });
      sill(out, w, s0, s1, 4.5, tier);
    } else {
      const film = tier === 'skyline' ? tint.mirrorFar : tint.mirror;
      sheet(out, 'glass', w, s0, s1, 0, 4.5, plane, film);
      sill(out, w, s0, s1, 4.5, tier);
    }
  }

  if (tier === 'skyline') {
    sheet(out, 'plaster', w, 0, L, 14.28, 14.4, 0.05, tint.shade);
    sheet(out, 'plaster', w, 0, L, 10.28, 10.4, 0.05, tint.shade);
    return;
  }
  // belt course, cornice and parapet coping run round the corners
  const band = (y0, y1, depth) =>
    block(out, 'plaster', w, -depth, L + depth, y0, y1, 0, depth, tint.white);
  band(10.29, 10.46, 0.14);
  band(14.3, 14.42, 0.1);
  band(14.42, 14.68, 0.22);
  band(TOP - 0.22, TOP + 0.02, 0.07);
  let from = -0.08;
  for (const [s0, s1, kind] of [...bays, [L + 0.08, L + 0.08]]) {
    if (kind === 'window') continue;
    if (s0 - from > 0.05)
      block(out, 'plaster', w, from, s0, site.foundationY, 1.04, 0, 0.08, tint.white, 'tse');
    from = s1;
  }
}

// Block letters, five rows from the top, as they are cut into the film on the entrance glass
const glyphs = {
  M: '1000111011101011000110001',
  U: '101101101101111',
  S: '111100111001111',
  E: '111100111100111',
  O: '111101101101111',
  F: '111100111100100',
  T: '111010010010010',
  H: '101101111101101',
  V: '101101101111010',
  I: '111010010010111',
  N: '111101101101101',
  G: '111100101101111',
  A: '111101111101101',
};

/** A block letter in the box s0..s1, y0..y1, its cells filled and its outline drawn. */
function letter(out, w, name, s0, s1, y0, y1, d, fill, line, weight) {
  const cells = glyphs[name];
  const columns = cells.length / 5;
  const [a, b] = [(s1 - s0) / columns, (y1 - y0) / 5];
  const on = (col, row) => col >= 0 && col < columns && row >= 0 && row < 5 && cells[row * columns + col] === '1';
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < columns; col++) {
      if (!on(col, row)) continue;
      const [l, r] = [s0 + col * a, s0 + (col + 1) * a];
      const [t, u] = [y1 - row * b, y1 - (row + 1) * b];
      if (!on(col - 1, row)) {
        let end = col;
        while (on(end + 1, row)) end++;
        sheet(out, 'aluminum', w, l, s0 + (end + 1) * a, u, t, d, fill);
      }
      if (!line) continue;
      const strip = (p, q, y, z) => sheet(out, 'aluminum', w, p, q, y, z, d + 0.03, line);
      if (!on(col - 1, row)) strip(l, l + weight, u, t);
      if (!on(col + 1, row)) strip(r - weight, r, u, t);
      if (!on(col, row - 1)) strip(l, r, t - weight, t);
      if (!on(col, row + 1)) strip(l, r, u, u + weight);
    }
}

/** Six columns of letters on the three mirrored bays, and the steel canopy of the middle one. */
function entrance(out, w, bays, tier) {
  const lines = ['MUSEUM', 'OF THE', 'MOVING', 'IMAGE '];
  const inWall = tier === 'master' ? -DEEP + 0.03 : 0.09;
  if (tier !== 'skyline')
    for (const [row, line] of lines.entries())
      for (const [i, name] of [...line].entries()) {
        if (name === ' ') continue;
        const [s0, s1] = bays[(i / 2) | 0];
        const pitch = (s1 - s0) / 2;
        const a = s0 + (i % 2) * pitch + 0.12;
        const top = 4.36 - row * 1.09;
        if (tier === 'master')
          letter(out, w, name, a, a + pitch - 0.24, top - 0.88, top, inWall, tint.letter, tint.magenta, 0.045);
        else sheet(out, 'aluminum', w, a, a + pitch - 0.24, top - 0.88, top, inWall, tint.magenta);
      }
  const [s0, s1] = bays[1];
  // the plate widens toward the curb, its lettered end faces the walk from 36th Street
  const plan = [
    [s0, -0.1],
    [s0 + 0.1, 1.25],
    [s1 + 1.3, 1.4],
    [s1, -0.1],
  ];
  const [y0, y1] = [2.42, 2.62];
  const ring = plan.map(([s, d]) => [w.at(s, 0, d)[0], w.at(s, 0, d)[2]]);
  for (const [y, n] of [
    [y0, [0, -1, 0]],
    [y1, [0, 1, 0]],
  ])
    toward(out, 'aluminum', ring.map(([x, z]) => [x, y, z]), n, tint.steel);
  const mid = [0, 1].map((k) => ring.reduce((sum, p) => sum + p[k], 0) / 4);
  for (const i of [0, 1, 2]) {
    const [a, b] = [ring[i], ring[i + 1]];
    const n = [(a[0] + b[0]) / 2 - mid[0], 0, (a[1] + b[1]) / 2 - mid[1]];
    toward(
      out,
      'aluminum',
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      n,
      tint.steel,
    );
  }
  if (tier !== 'master') return;
  const text = 'MUSEUM OF THE MOVING IMAGE';
  const end = wallFrame(ring[0], ring[1]);
  const step = 1.12 / text.length;
  for (const [i, name] of [...text].entries())
    if (name !== ' ')
      letter(out, end, name, 0.18 + i * step, 0.18 + (i + 0.82) * step, y0 + 0.05, y1 - 0.05, 0.03, tint.red);
}

/** The curved gable over the garage bays, read from the rectified 37th Street front. */
function gable(out, w, tier) {
  const [middle, foot, shoulder] = [11.3, 5.1, 4.2];
  const half = [
    [foot + 0.35, TOP - 0.24],
    [foot + 0.35, TOP + 0.02],
    [foot, TOP + 0.05],
  ];
  const curve = tier === 'skyline' ? 1 : 5;
  // the concave sweep up to the shoulder, then the shallow arc over the middle
  for (let i = 1; i <= curve; i++) {
    const t = (i / curve) * (PI / 2);
    half.push([foot - (foot - shoulder - 0.25) * sin(t), TOP + 0.05 + 1.22 * (1 - cos(t))]);
  }
  half.push([shoulder, 16.95], [shoulder, 17.32]);
  const arc = tier === 'master' ? 6 : 2;
  for (let i = 1; i <= arc; i++) {
    const t = i / arc;
    half.push([shoulder * (1 - t), 17.32 + 0.31 * (1 - (1 - t) ** 2)]);
  }
  const outline = [
    ...half.map(([a, y]) => [middle - a, y]),
    ...half
      .slice(0, -1)
      .reverse()
      .map(([a, y]) => [middle + a, y]),
  ];
  const index = triangulate(outline.flat());
  const [front, back] = [0.09, -0.35];
  for (let i = 0; i < index.length; i += 3) {
    const p = index.slice(i, i + 3).map((j) => outline[j]);
    toward(out, 'plaster', p.map(([s, y]) => w.at(s, y, front)), w.n, tint.white);
    toward(out, 'plaster', p.map(([s, y]) => w.at(s, y, back)), w.n.map((v) => -v), tint.white);
  }
  for (let i = 0; i + 1 < outline.length; i++) {
    const [[a, p], [b, q]] = [outline[i], outline[i + 1]];
    const n = [w.along[0] * (p - q), b - a, w.along[2] * (p - q)];
    toward(out, 'plaster', [w.at(a, p, back), w.at(b, q, back), w.at(b, q, front), w.at(a, p, front)], n, tint.white);
    if (tier !== 'master' || p < TOP) continue;
    // the rounded rim, laid on the face just inside the outline
    const inside = ([s, y]) => [middle + (s - middle) * 0.965, y - 0.2];
    const [c, d] = [inside(outline[i]), inside(outline[i + 1])];
    if (abs(b - a) < 0.01) continue;
    const pts = [w.at(a, p, front + 0.07), w.at(b, q, front + 0.07), w.at(...d, front + 0.07), w.at(...c, front + 0.07)];
    toward(out, 'plaster', pts.slice(0, 3), w.n, tint.white);
    toward(out, 'plaster', [pts[0], pts[2], pts[3]], w.n, tint.white);
    toward(out, 'plaster', [w.at(...c, front), w.at(...d, front), pts[2], pts[3]], [0, -1, 0], tint.shade);
  }
  if (tier === 'skyline') return;
  sheet(out, 'plaster', w, middle - 3.8, middle + 3.8, 15.6, 17.0, front + 0.03, tint.shade);
}

function solid(out, slot, [x0, x1], [y0, y1], [z0, z1], color, faces = {}) {
  const ring = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  const names = ['south', 'east', 'north', 'west'];
  const normals = [
    [0, 0, 1],
    [1, 0, 0],
    [0, 0, -1],
    [-1, 0, 0],
  ];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % 4]];
    toward(
      out,
      slot,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      normals[i],
      faces[names[i]] ?? color,
    );
  }
  toward(out, slot, ring.map(([x, z]) => [x, y1, z]), [0, 1, 0], faces.top ?? color);
}

/** The set-back rooms on the loft roof: lavender toward 35th Avenue, green toward 37th Street. */
function rooftop(out, tier) {
  const { left, right, z, split } = site.front;
  cap(
    out,
    'roof',
    [
      [left, z],
      [right, z],
      [right, split],
      [left, split],
    ],
    LOFT_ROOF,
    tint.roof,
  );
  const colors = { east: tint.green, top: tint.roof };
  solid(out, 'aluminum', [8.24, 28.32], [LOFT_ROOF, 19.34], [-18.2, -0.25], tint.lavender, colors);
  solid(out, 'aluminum', [-21.4, -15.6], [LOFT_ROOF, 18.3], [-10, -0.25], tint.lavender, {
    top: tint.roof,
  });
  if (tier === 'skyline') return;
  solid(out, 'aluminum', [8.18, 28.38], [19.34, 19.5], [-18.26, -0.19], tint.coping, {
    top: tint.roof,
  });
  solid(out, 'aluminum', [-19.6, -16.6], [18.3, 18.75], [-3.4, -1.4], tint.gable);
  // the flue beside the front edge, dark above a bright cone
  const sides = tier === 'master' ? 14 : 6;
  const ring = (r, y) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (2 * PI * i) / sides;
      return [26.2 + r * cos(a), y, -0.9 + r * sin(a)];
    });
  const rings = [ring(0.55, 19.5), ring(0.33, 19.9), ring(0.33, 21)];
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      const [a, b] = [rings[k][i], rings[k][j]];
      const n = [a[0] + b[0] - 52.4, 0.2, a[2] + b[2] + 1.8];
      toward(out, 'aluminum', [a, b, rings[k + 1][j], rings[k + 1][i]], n, k ? tint.flue : tint.steel);
    }
  cap(out, 'aluminum', rings[2].map(([x, , zz]) => [x, zz]), 21, tint.flue);
  if (tier !== 'master') return;
  const wall = wallFrame([28.32, -0.25], [8.24, -0.25]);
  for (const [x0, x1] of [
    [24.2, 25.1],
    [18.75, 20.55],
    [14.25, 15.1],
  ]) {
    const [a, b] = [28.32 - x1, 28.32 - x0];
    block(out, 'aluminum', wall, a, b, 16.65, 17.4, 0, 0.08, tint.sash);
    for (let i = 0; i < 5; i++)
      sheet(out, 'aluminum', wall, a + 0.07, b - 0.07, 16.72 + i * 0.135, 16.79 + i * 0.135, 0.11, tint.door);
  }
}

// Panels are equilateral with edges of 5 feet 8 inches, so a row is 1.496 m high.
const EDGE = 1.7272;
const ROW = (EDGE * sqrt(3)) / 2;
const EAVE = 16.03;
const PLINTH = EAVE - 10 * ROW;
const CREST = 17.03;

/** The outline of the addition from the 36th Street party line round the garden to 37th Street. */
function additionChain() {
  const ring = site.addition;
  return [ring[ring.length - 1], ...ring.slice(0, -1)];
}

/** The chain moved inward by d. Both ends slide along the party line. */
function inset(chain, d) {
  const lines = chain.slice(1).map((b, i) => {
    const a = chain[i];
    const l = hypot(b[0] - a[0], b[1] - a[1]);
    const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return { p: [a[0] - v * d, a[1] + u * d], u, v };
  });
  const meet = (m, n) => {
    const det = m.u * n.v - m.v * n.u;
    const t = ((n.p[0] - m.p[0]) * n.v - (n.p[1] - m.p[1]) * n.u) / det;
    return [m.p[0] + m.u * t, m.p[1] + m.v * t];
  };
  const party = { p: chain[0], u: 1, v: 0 };
  return [
    meet(lines[0], party),
    ...lines.slice(1).map((l, i) => meet(lines[i], l)),
    meet(lines[lines.length - 1], party),
  ];
}

/** Joint lines of the triangular panels on one flat wall, clipped to it. */
function joints(out, w, node, tier) {
  const L = w.length;
  const line = (a, b, heavy, depth) => {
    const half = heavy ? 0.035 : 0.017;
    const [s0, y0] = a;
    const [s1, y1] = b;
    const l = hypot(s1 - s0, y1 - y0);
    if (l < 0.02) return;
    const [ns, ny] = [(-(y1 - y0) / l) * half, ((s1 - s0) / l) * half];
    toward(
      out,
      'aluminum',
      [
        w.at(s0 + ns, y0 + ny, depth),
        w.at(s0 - ns, y0 - ny, depth),
        w.at(s1 - ns, y1 - ny, depth),
        w.at(s1 + ns, y1 + ny, depth),
      ],
      w.n,
      heavy ? tint.joint : tint.jointLight,
    );
  };
  for (let k = 1; k < 10; k++) {
    const heavy = k % 3 === 0;
    if (heavy || tier === 'master') line([0, PLINTH + k * ROW], [L, PLINTH + k * ROW], heavy, 0.03);
  }
  const slope = sqrt(3);
  const level = PLINTH + 6 * ROW;
  for (const sign of [1, -1]) {
    const first = Math.floor((-node - 12) / EDGE);
    const last = Math.ceil((L - node + 12) / EDGE);
    for (let i = first; i <= last; i++) {
      const heavy = i % 3 === 0;
      if (!heavy && tier !== 'master') continue;
      const s = (y) => node + i * EDGE + (sign * (y - level)) / slope;
      const y = (at) => level + sign * slope * (at - node - i * EDGE);
      const ends = [y(0), y(L)].sort((a, b) => a - b);
      const [y0, y1] = [max(PLINTH, ends[0]), min(EAVE, ends[1])];
      if (y1 - y0 > 0.05) line([s(y0), y0], [s(y1), y1], heavy, sign > 0 ? 0.033 : 0.036);
    }
  }
}

function addition(out, tier) {
  const chain = additionChain();
  const crest = inset(chain, 1);
  const inner = inset(chain, 1.7);
  const FLAT = 16.2;
  // heavy joints meet on the sixth row, 24.80 m from the 35th Avenue corner
  const around = chain.slice(1).map(([x, z], i) => hypot(x - chain[i][0], z - chain[i][1]));
  let node = around.reduce((a, b) => a + b, 0) - (24.8 - (site.front.z - site.front.split));
  for (let i = 0; i + 1 < chain.length; i++) {
    const w = wallFrame(chain[i], chain[i + 1]);
    const L = w.length;
    const rear = L > 30;
    sheet(out, 'aluminum', w, 0, L, PLINTH, EAVE, 0, tint.panel);
    if (tier === 'skyline') sheet(out, 'aluminum', w, 0, L, site.foundationY, PLINTH, 0, tint.plinth);
    else block(out, 'aluminum', w, 0, L, site.foundationY, PLINTH, 0, 0.02, tint.plinth, 't');
    if (tier !== 'skyline') joints(out, w, node, tier);
    if (rear) {
      // the glazed garden rooms under the panels
      const [a, b] = [2 * EDGE, L - 2 * EDGE];
      const top = PLINTH + 2 * ROW;
      block(out, 'glass', w, a, b, 0.12, top, 0, 0.09, tint.mirror);
      const count = tier === 'skyline' ? 0 : Math.round((b - a) / (EDGE * (tier === 'master' ? 1 : 3)));
      for (let k = 0; k <= count && count; k++) {
        const s = a + ((b - a) * k) / count;
        sheet(out, 'aluminum', w, max(a, s - 0.035), min(b, s + 0.035), 0.12, top, 0.13, tint.steel);
      }
    }
    // the panels fold over the eave, rise to a crest and fall back to the flat roof
    const lift = (ring, k, y) => [ring[k][0], y, ring[k][1]];
    toward(
      out,
      'aluminum',
      [lift(chain, i, EAVE), lift(chain, i + 1, EAVE), lift(crest, i + 1, CREST), lift(crest, i, CREST)],
      [0, 1, 0],
      tint.panelLight,
    );
    toward(
      out,
      'aluminum',
      [lift(crest, i, CREST), lift(crest, i + 1, CREST), lift(inner, i + 1, FLAT), lift(inner, i, FLAT)],
      [0, 1, 0],
      tint.gable,
    );
    node -= L;
  }
  cap(out, 'roof', inner, FLAT, tint.roof);
  // the grey end above the loft roof, seen over the parapet
  const n = [0, 0, 1];
  const { split } = site.front;
  const last = chain.length - 1;
  for (const k of [0, last]) {
    const [e, c, f] = [chain[k][0], crest[k][0], inner[k][0]];
    toward(out, 'aluminum', [[e, LOFT_ROOF, split], [c, LOFT_ROOF, split], [c, CREST, split], [e, EAVE, split]], n, tint.gable);
    toward(out, 'aluminum', [[c, LOFT_ROOF, split], [f, LOFT_ROOF, split], [f, FLAT, split], [c, CREST, split]], n, tint.gable);
  }
  const [a, b] = [inner[last][0], inner[0][0]];
  toward(out, 'aluminum', [[a, LOFT_ROOF, split], [b, LOFT_ROOF, split], [b, FLAT, split], [a, FLAT, split]], n, tint.gable);
}

/** The backs of the parapets, seen from above. */
function parapetBacks(out) {
  const { left, right, z, split } = site.front;
  const t = 0.35;
  const y = TOP + 0.02;
  const outer = [
    [right, split],
    [right, z],
    [left, z],
    [left, split],
  ];
  const inner = [
    [right - t, split],
    [right - t, z - t],
    [left + t, z - t],
    [left + t, split],
  ];
  const facing = [
    [-1, 0, 0],
    [0, 0, -1],
    [1, 0, 0],
  ];
  for (let i = 0; i < 3; i++) {
    const [a, b, c, d] = [inner[i], inner[i + 1], outer[i + 1], outer[i]];
    toward(out, 'plaster', [a, b, c, d].map(([p, q]) => [p, y, q]), [0, 1, 0], tint.white);
    toward(out, 'plaster', [[a[0], LOFT_ROOF, a[1]], [b[0], LOFT_ROOF, b[1]], [b[0], y, b[1]], [a[0], y, a[1]]], facing[i], tint.white);
  }
}

const model = (out, tier) => {
  const { left, right, z, split } = site.front;
  const front = wallFrame([right, z], [left, z]);
  const east = wallFrame([right, split], [right, z]);
  const west = wallFrame([left, z], [left, split]);
  // 24 equal bays on 35th Avenue, counted from 37th Street; the doors fill the tenth to twelfth
  const bays = Array.from({ length: 24 }, (_, k) => {
    const s = 0.8 + k * 2.465;
    return [s, s + 1.75, k >= 9 && k <= 11 ? 'entrance' : 'window'];
  });
  loftFront(out, front, bays, tier);
  // the frame runs from 37th Street, so the word starts in the last of the three bays
  const flipped = { ...front, along: front.along.map((v) => -v), at: (s, y, d) => front.at(front.length - s, y, d) };
  const doors = bays
    .slice(9, 12)
    .reverse()
    .map(([a, b]) => [front.length - b, front.length - a]);
  entrance(out, flipped, doors, tier);

  const D = z - split;
  const side = [
    [0.72, 2.5, 'window'],
    [3.02, 4.75, 'window'],
    [5.32, 7.03, 'window'],
    [8.1, 11.1, 'garage'],
    [11.8, 14.83, 'garage'],
    [15.92, 17.62, 'side'],
    [18.12, 19.88, 'window'],
    [20.38, 22.17, 'window'],
  ];
  loftFront(out, east, side.map(([a, b, kind]) => [D - b, D - a, kind]).reverse(), tier);
  gable(out, { ...east, along: east.along.map((v) => -v), at: (s, y, d) => east.at(D - s, y, d) }, tier);
  if (tier === 'master')
    for (const s of [0.3, 7.6, 15.35, 22.6])
      for (const [half, y0, y1, d] of [
        [0.17, 9.55, 9.95, 0.1],
        [0.09, 8.95, 9.55, 0.07],
      ])
        block(out, 'plaster', east, D - s - half, D - s + half, y0, y1, 0, d, tint.white);
  // no open photo shows the 36th Street side: the same windows at an even pitch
  const pitch = (D - 0.5) / 9;
  loftFront(
    out,
    west,
    Array.from({ length: 9 }, (_, k) => [0.72 + k * pitch, 0.72 + k * pitch + 1.75, 'window']),
    tier,
  );
  parapetBacks(out);
  rooftop(out, tier);
  addition(out, tier);
};

export const buildMaster = (out) => model(out, 'master');
export const buildDistrict = (out) => model(out, 'district');
export const buildSkyline = (out) => model(out, 'skyline');
