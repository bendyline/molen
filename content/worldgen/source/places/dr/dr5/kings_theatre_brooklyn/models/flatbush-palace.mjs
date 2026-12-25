import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93, metallic: 0 },
  glazed: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.75, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92, metallic: 0 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', name: 'Marquee paint', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.06 },
};
const tint = {
  brick: rgb('b0917a'),
  darkBrick: rgb('9e7f73'),
  buff: rgb('d8c6a4'),
  cream: rgb('dccfb2'),
  light: rgb('ece2ca'),
  shade: rgb('b5a78a'),
  roof: rgb('8b8983'),
  coping: rgb('c9bfa8'),
  orange: rgb('cf8145'),
  orangeLight: rgb('e09a5c'),
  ground: rgb('2b2d35'),
  brown: rgb('5b4334'),
  brownDark: rgb('35271f'),
  sign: rgb('1b1b20'),
  gold: rgb('cfa050'),
  goldDark: rgb('9c7434'),
  neon: rgb('f4ead2'),
  bulb: rgb('ffe3a6'),
  glass: rgb('39424a'),
  door: rgb('6b4a35'),
  poster: rgb('c8b9a0'),
  posterRed: rgb('8c3a32'),
};
const ref = 'palette:#ffffff';
const { PI, cos, sin, abs, hypot } = Math;

/** One face with metre-based texture coordinates on its own dominant plane. */
function face(out, slot, p, color) {
  const n = normalFor(...p);
  const uv = p.map(([x, y, z]) =>
    abs(n[1]) > 0.7 ? [x, z] : abs(n[2]) >= abs(n[0]) ? [x, y] : [z, y],
  );
  if (p.length === 3) out.addTriangle(slot, ref, p, n, uv, color);
  else out.addQuad(slot, ref, p, n, uv, color);
}
function toward(out, slot, points, normal, color) {
  const n = normalFor(...points);
  const facing = n[0] * normal[0] + n[1] * normal[1] + n[2] * normal[2];
  face(out, slot, facing > 0 ? points : [...points].reverse(), color);
}

function cap(out, slot, ring, y, color) {
  const indices = triangulate(ring.flat());
  for (let i = 0; i < indices.length; i += 3)
    toward(
      out,
      slot,
      indices.slice(i, i + 3).map((index) => [ring[index][0], y, ring[index][1]]),
      [0, 1, 0],
      color,
    );
}

const isFront = (a, b) => a[1] === site.facade.z && b[1] === site.facade.z;
/** Upright walls round a plan ring. The Flatbush Avenue edge is left to the facade. */
function walls(out, slot, ring, low, high, color, stage = false) {
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const length = hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 0.003 || isFront(a, b)) continue;
    const normal = [(b[1] - a[1]) / length, 0, (a[0] - b[0]) / length];
    const p = (u, y, d = 0) => [
      a[0] + (b[0] - a[0]) * u + normal[0] * d,
      y,
      a[1] + (b[1] - a[1]) * u + normal[2] * d,
    ];
    const panel = (start, end, y0, y1, surface, hue, d = 0) =>
      toward(
        out,
        surface,
        [p(start, y0, d), p(end, y0, d), p(end, y1, d), p(start, y1, d)],
        normal,
        hue,
      );
    panel(0, 1, low, high, slot, color);
    if (stage && i === site.loadingEdge) {
      for (const [lo, hi] of [
        [0.12, 0.34],
        [0.43, 0.65],
      ]) {
        panel(lo - 0.012, hi + 0.012, 0.055, 4.25, 'glazed', tint.coping, 0.04);
        panel(lo, hi, 0.055, 4.12, 'paint', tint.brownDark, 0.08);
        for (const y of [0.44, 1.02, 1.6, 2.18, 2.76, 3.34, 3.91])
          panel(lo, hi, y, y + 0.035, 'paint', tint.brick, 0.11);
      }
    }
  }
}

function volumes(out, detail) {
  walls(out, 'brick', site.outline, site.foundationY, 1.04, tint.darkBrick);
  for (const [rings, height, color, loading] of [
    [site.auditorium, 22.08, tint.brick, false],
    [site.lobby, 15.59, tint.brick, false],
    [site.stage, 29.568, tint.darkBrick, detail > 0],
    [site.services, 11.32, tint.brick, false],
  ])
    for (const ring of rings) {
      walls(out, 'brick', ring, 1, height - 0.44, color, loading);
      walls(out, 'glazed', ring, height - 0.445, height, tint.coping);
      cap(out, 'roof', ring, height, tint.roof);
    }
}

/* The facade is drawn in its own frame: x from the middle of the front, z out over the pavement. */
const HALF = (site.lobby[0][2][0] - site.lobby[0][3][0]) / 2;
const mirror = (points) => points.map(([x, y]) => [-x, y]).reverse();
const steps = (n) => Array.from({ length: n + 1 }, (_, i) => i / n);

/** Flat outline (counterclockwise from the street) at depth z, optionally with sides back to `back`. */
function plate(out, slot, outline, z, color, back = null, rear = false) {
  const indices = triangulate(outline.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const tri = indices.slice(i, i + 3).map((index) => outline[index]);
    toward(
      out,
      slot,
      tri.map(([x, y]) => [x, y, z]),
      [0, 0, 1],
      color,
    );
    if (rear)
      toward(
        out,
        slot,
        tri.map(([x, y]) => [x, y, back]),
        [0, 0, -1],
        color,
      );
  }
  if (back === null) return;
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    if (hypot(b[0] - a[0], b[1] - a[1]) < 1e-4) continue;
    toward(
      out,
      slot,
      [
        [...a, back],
        [...b, back],
        [...b, z],
        [...a, z],
      ],
      [b[1] - a[1], a[0] - b[0], 0],
      color,
    );
  }
}
/** Curved molding between two radii, drawn from angle a0 to a1. */
function hoop(out, slot, [cx, cy], r0, r1, a0, a1, n, z, back, color, squash = 1) {
  const at = (r, t) => [cx + cos(t) * r * squash, cy + sin(t) * r];
  for (let i = 0; i < n; i++) {
    const s = a0 + ((a1 - a0) * i) / n,
      e = a0 + ((a1 - a0) * (i + 1)) / n;
    const ring = [at(r0, s), at(r1, s), at(r1, e), at(r0, e)];
    toward(
      out,
      slot,
      ring.map((p) => [...p, z]),
      [0, 0, 1],
      color,
    );
    if (back === null) continue;
    const m = (s + e) / 2;
    toward(
      out,
      slot,
      [
        [...ring[1], back],
        [...ring[2], back],
        [...ring[2], z],
        [...ring[1], z],
      ],
      [cos(m), sin(m), 0],
      color,
    );
    toward(
      out,
      slot,
      [
        [...ring[0], back],
        [...ring[3], back],
        [...ring[3], z],
        [...ring[0], z],
      ],
      [-cos(m), -sin(m), 0],
      color,
    );
  }
}
const oval = (cx, cy, rx, ry, n) =>
  steps(n)
    .slice(0, n)
    .map((u) => [cx + cos(u * 2 * PI) * rx, cy + sin(u * 2 * PI) * ry]);
/** Tapering flat scroll along a spiral, one side; the caller mirrors it. */
function scroll(cx, cy, r0, r1, a0, a1, w0, w1, n) {
  const quads = [];
  const at = (u, side) => {
    const t = a0 + (a1 - a0) * u,
      r = r0 + (r1 - r0) * u + (side * (w0 + (w1 - w0) * u)) / 2;
    return [cx + cos(t) * r, cy + sin(t) * r];
  };
  for (let i = 0; i < n; i++)
    quads.push([at(i / n, -1), at(i / n, 1), at((i + 1) / n, 1), at((i + 1) / n, -1)]);
  return quads;
}
const leaf = (x, y, angle, length, width) => {
  const c = cos(angle),
    s = sin(angle);
  return [
    [x, y],
    [x + c * length * 0.45 + s * width * 0.5, y + s * length * 0.45 - c * width * 0.5],
    [x + c * length, y + s * length],
    [x + c * length * 0.45 - s * width * 0.5, y + s * length * 0.45 + c * width * 0.5],
  ];
};

const SPRING = 16.76; // the arch's centre, metres above the pavement
const PANEL = 1.68; // half width of the terra-cotta picture
const PEDIMENT = [0, 16.02]; // centre of the broken segmental pediment
const PED_R = 6.04;

/** Orange terra cotta over a dark ground: canopy, mask, vase, medallion, shell and scrolls. */
function picture(out, detail) {
  const z = 0.06,
    top = steps(detail > 1 ? 16 : detail ? 8 : 6).map((u) => [
      cos(u * PI) * PANEL,
      SPRING + sin(u * PI) * PANEL,
    ]);
  plate(out, 'paint', [[-PANEL, 5.1], [PANEL, 5.1], ...top], z, tint.ground);
  if (detail === 0) {
    plate(out, 'paint', oval(0, 15.4, 0.95, 1.9, 8), z + 0.05, tint.orange);
    plate(out, 'paint', oval(0, 12.4, 1.15, 1.15, 8), z + 0.05, tint.orange);
    plate(out, 'paint', oval(0, 9.6, 1.15, 1.25, 8), z + 0.05, tint.orange);
    return;
  }
  const relief = z + 0.05;
  const draw = (outline, color = tint.orange, d = relief) =>
    plate(out, 'paint', outline, d, color);
  const pair = (outline, color, d) => {
    draw(outline, color, d);
    draw(mirror(outline), color, d);
  };
  const n = detail > 1 ? 9 : 4;
  // the canopy over the mask, with its lattice and fringe
  draw([...oval(0, 17.1, 1.12, 0.95, 24).slice(0, 13)]);
  draw([
    [-1.35, 16.92],
    [1.35, 16.92],
    [1.35, 17.08],
    [-1.35, 17.08],
  ]);
  if (detail > 1) {
    for (const x of [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75])
      draw(leaf(x, 17.12, PI / 2 - x * 0.5, 0.72, 0.17), tint.ground, relief + 0.04);
    for (const x of [-1.15, -0.85, -0.55, -0.25, 0.05, 0.35, 0.65, 0.95])
      draw([
        [x, 16.56],
        [x + 0.16, 16.56],
        [x + 0.16, 16.92],
        [x, 16.92],
      ]);
  }
  // the smiling mask
  draw(oval(0, 15.5, 0.52, 0.66, detail > 1 ? 16 : 8), tint.orangeLight, relief + 0.06);
  if (detail > 1) {
    for (let i = 0; i < 9; i++) {
      const a = 0.35 + (i * (PI - 0.7)) / 8;
      draw(leaf(cos(a) * 0.5, 15.55 + sin(a) * 0.6, a, 0.42, 0.24));
    }
    pair(
      [
        [0.12, 15.6],
        [0.33, 15.62],
        [0.3, 15.7],
        [0.14, 15.7],
      ],
      tint.ground,
      relief + 0.1,
    );
    draw(
      [
        [-0.24, 15.24],
        [-0.12, 15.13],
        [0.12, 15.13],
        [0.24, 15.24],
        [0, 15.2],
      ],
      tint.ground,
      relief + 0.1,
    );
  }
  // vase on its pedestal
  draw([
    [-0.3, 14.05],
    [0.3, 14.05],
    [0.45, 14.78],
    [-0.45, 14.78],
  ]);
  draw(
    [
      [-0.2, 14.15],
      [0.2, 14.15],
      [0.32, 14.68],
      [-0.32, 14.68],
    ],
    tint.ground,
    relief + 0.05,
  );
  draw([
    [-0.42, 13.4],
    [0.42, 13.4],
    [0.36, 13.98],
    [-0.36, 13.98],
  ]);
  draw([
    [-0.55, 13.28],
    [0.55, 13.28],
    [0.55, 13.4],
    [-0.55, 13.4],
  ]);
  // the horseshoe medallion with its instruments
  const ring = scroll(0, 12.05, 0.86, 0.86, -0.9, PI + 0.9, 0.26, 0.26, detail > 1 ? 20 : 10);
  for (const quad of ring) draw(quad);
  for (const [a, l] of [
    [0.7, 0.68],
    [1.35, 0.78],
    [1.9, 0.72],
    [2.5, 0.66],
    [4, 0.6],
    [5.4, 0.6],
  ])
    draw(leaf(0, 11.98, a, l, 0.22));
  // the shell and its lower stem
  for (let i = 0; i < 7; i++) draw(leaf(0, 10, 0.35 + (i * (PI - 0.7)) / 6, 0.85, 0.24));
  draw([
    [-0.75, 9.8],
    [0.75, 9.8],
    [0.6, 9.98],
    [-0.6, 9.98],
  ]);
  draw([
    [-0.2, 7],
    [0.2, 7],
    [0.36, 9.7],
    [-0.36, 9.7],
  ]);
  // scrolls down both edges
  for (const [cx, cy, r0, r1, a0, a1, w0, w1] of [
    [1.02, 16.1, 0.5, 0.2, -1.2, 3.6, 0.2, 0.12],
    [1.0, 15.05, 0.52, 0.16, 2.2, -3, 0.24, 0.12],
    [1.02, 14.0, 0.5, 0.18, -2, 3.2, 0.24, 0.12],
    [1.3, 12.6, 0.72, 0.4, 1.9, 4.2, 0.2, 0.1],
    [1.02, 10.95, 0.5, 0.17, 2.4, -2.6, 0.26, 0.12],
    [0.98, 9.85, 0.55, 0.18, -2.4, 2.8, 0.26, 0.12],
    [0.98, 8.6, 0.56, 0.18, 2.4, -2.8, 0.28, 0.12],
    [0.98, 7.4, 0.55, 0.2, -2.4, 2.4, 0.28, 0.12],
  ])
    for (const quad of scroll(cx, cy, r0, r1, a0, a1, w0, w1, n)) pair(quad);
  for (const [x, y, a, l, w] of [
    [1.42, 16.75, 1.9, 0.75, 0.34],
    [0.62, 14.6, 0.4, 0.8, 0.3],
    [1.5, 14.5, 2, 0.6, 0.3],
    [0.6, 13.3, -0.3, 0.9, 0.32],
    [1.55, 13.2, -1.9, 0.65, 0.3],
    [1.5, 11.6, 2.1, 0.7, 0.32],
    [0.5, 11.05, -0.4, 0.7, 0.3],
    [1.5, 10.35, -2, 0.6, 0.3],
    [0.5, 9.2, -0.2, 0.75, 0.3],
    [1.5, 9.2, 2, 0.6, 0.3],
    [0.4, 8.1, 0.2, 0.75, 0.3],
    [1.5, 7.9, -2.2, 0.6, 0.28],
  ])
    pair(leaf(x, y, a, l, w), tint.orangeLight);
}

/** Stacked carved plates on a pilaster: masks, urns and shields reduced to raised ovals and bars. */
function carving(out, x, w, y0, y1, z, count) {
  const h = (y1 - y0) / count;
  for (let i = 0; i < count; i++) {
    const y = y0 + i * h;
    B(out, 'glazed', x, y + 0.03, z, w, 0.09, 0.14, tint.light);
    const shape = oval(x, y + h * 0.55, w * (i % 2 ? 0.33 : 0.42), h * 0.36, 10);
    plate(out, 'glazed', shape, z + 0.09, i % 2 ? tint.light : tint.cream, z);
    plate(
      out,
      'glazed',
      oval(x, y + h * 0.55, w * 0.17, h * 0.17, 8),
      z + 0.13,
      i % 2 ? tint.cream : tint.shade,
    );
  }
}

function terracotta(out, detail) {
  const back = -2;
  // the wall with its return, open at the bottom for the entrance and above the attic for the gable
  for (const s of [-1, 1]) {
    B(out, 'glazed', s * (HALF - 0.45), site.foundationY, back / 2, 0.9, 5.6, -back, tint.cream);
    B(
      out,
      'glazed',
      (s * (HALF + PANEL)) / 2,
      4.62,
      back / 2,
      HALF - PANEL,
      11.6,
      -back,
      tint.cream,
    );
    // attic frieze between two cornices
    const half = HALF - 4.3;
    const mid = s * (HALF - half / 2);
    if (detail)
      B(out, 'glazed', mid, 15.12, back / 2 + 0.12, half + 0.12, 0.28, -back + 0.38, tint.light);
    B(out, 'glazed', mid, 16.12, back / 2 + 0.16, half + 0.24, 0.24, -back + 0.5, tint.light);
    // outer pilaster
    B(out, 'glazed', s * (HALF - 0.46), 4.62, 0.12, 1.0, 10.5, 0.3, tint.cream);
    // inner pilaster, its capital and the block under the pediment
    B(out, 'glazed', s * 3.72, 4.62, 0.2, 1.3, 12.4, 0.5, tint.cream);
    B(out, 'glazed', s * 3.72, 16.99, 0.24, 1.62, 0.46, 0.72, tint.light);
    B(out, 'glazed', s * 3.72, 17.44, -0.3, 1.46, 1.32, 1.5, tint.cream);
    B(out, 'glazed', s * 3.96, 18.74, -0.22, 2.42, 0.6, 1.86, tint.light);
  }
  // behind the picture
  B(out, 'glazed', 0, 4.62, back / 2 - 0.02, 2 * PANEL + 0.02, 14.6, -back - 0.04, tint.shade);
  // gable: everything under the segmental pediment, over the attic
  const n = detail > 1 ? 24 : detail ? 12 : 6;
  const foot = Math.asin((19.3 - PEDIMENT[1]) / (PED_R - 0.1));
  const arc = steps(n).map((u) => {
    const t = foot + (PI - 2 * foot) * u;
    return [cos(t) * (PED_R - 0.1), PEDIMENT[1] + sin(t) * (PED_R - 0.1)];
  });
  const hood = steps(detail > 1 ? 16 : detail ? 8 : 6)
    .map((u) => [cos(u * PI) * PANEL, SPRING + sin(u * PI) * PANEL])
    .reverse();
  // front of the gable leaves the picture free
  plate(
    out,
    'glazed',
    [[-4.55, 16.3], [-PANEL, 16.3], ...hood, [PANEL, 16.3], [4.55, 16.3], [4.55, 19.3], ...arc],
    0.04,
    tint.cream,
  );
  plate(
    out,
    'glazed',
    [[-4.55, 15.4], [4.55, 15.4], [4.55, 19.3], ...arc],
    -0.96,
    tint.shade,
    -1,
    true,
  );
  for (const s of [-1, 1])
    toward(
      out,
      'glazed',
      [
        [s * 4.55, 15.4, -1],
        [s * 4.55, 19.3, -1],
        [s * 4.55, 19.3, 0.04],
        [s * 4.55, 15.4, 0.04],
      ],
      [s, 0, 0],
      tint.cream,
    );
  // broken segmental pediment
  const end = Math.acos(1.26 / PED_R);
  const start = Math.asin((19.34 - PEDIMENT[1]) / PED_R);
  for (const [a0, a1] of [
    [start, end],
    [PI - end, PI - start],
  ]) {
    hoop(out, 'glazed', PEDIMENT, PED_R - 0.66, PED_R, a0, a1, n / 2, 0.72, -1.02, tint.light);
    for (const a of [a0, a1]) {
      const p = (r, z) => [
        PEDIMENT[0] + cos(a) * r,
        PEDIMENT[1] + sin(a) * r,
        z,
      ];
      toward(
        out,
        'glazed',
        [p(PED_R - 0.66, -1.02), p(PED_R, -1.02), p(PED_R, 0.72), p(PED_R - 0.66, 0.72)],
        a === a0 ? [sin(a), -cos(a), 0] : [-sin(a), cos(a), 0],
        tint.shade,
      );
    }
  }
  // archivolt round the picture: rope mold, cove and outer roll
  const m = detail > 1 ? 18 : detail ? 10 : 5;
  for (const [r0, r1, z, hue] of detail
    ? [
        [PANEL - 0.02, 1.84, 0.34, tint.shade],
        [1.84, 2.18, 0.22, tint.light],
        [2.18, 2.42, 0.46, tint.cream],
      ]
    : [[PANEL - 0.02, 2.42, 0.4, tint.light]]) {
    hoop(out, 'glazed', [0, SPRING], r0, r1, 0, PI, m, z, 0.04, hue);
    for (const s of [-1, 1])
      B(out, 'glazed', (s * (r0 + r1)) / 2, 6.4, z / 2, r1 - r0, SPRING - 6.4, z, hue);
  }
  // urns on the corner piers, scrolls beside the gable, cartouche and shell on top
  for (const s of [-1, 1]) {
    const urn = detail
      ? [
          [16.36, 0.62],
          [16.62, 0.62],
          [16.64, 0.34],
          [16.95, 0.34],
          [17.55, 0.6],
          [17.92, 0.62],
          [17.95, 0.5],
          [18.76, 0.33],
        ]
      : [
          [16.36, 0.55],
          [18.76, 0.33],
        ];
    const x = s * (HALF - 0.58),
      z = -0.55;
    for (let i = 0; i < urn.length - 1; i++) {
      const [ya, ra] = urn[i],
        [yb, rb] = urn[i + 1];
      const corner = (r, y, q) => [
        x + (q === 0 || q === 3 ? -r : r),
        y,
        z + (q < 2 ? -r : r),
      ];
      for (let q = 0; q < 4; q++) {
        const o = [
          [0, 0, -1],
          [1, 0, 0],
          [0, 0, 1],
          [-1, 0, 0],
        ][q];
        const points = [
          corner(ra, ya, q),
          corner(ra, ya, (q + 1) % 4),
          corner(rb, yb, (q + 1) % 4),
          corner(rb, yb, q),
        ];
        toward(
          out,
          'glazed',
          points,
          [o[0], abs(rb - ra) > 0.1 && yb - ya < 0.05 ? (ra > rb ? 9 : -9) : 0, o[2]],
          i % 2 ? tint.light : tint.cream,
        );
      }
    }
    toward(
      out,
      'glazed',
      [
        [x - 0.33, 18.76, z - 0.33],
        [x + 0.33, 18.76, z - 0.33],
        [x + 0.33, 18.76, z + 0.33],
        [x - 0.33, 18.76, z + 0.33],
      ],
      [0, 1, 0],
      tint.light,
    );
    const wing = [
      [4.5, 16.3],
      [5.85, 16.3],
      [5.88, 16.85],
      [5.6, 17.12],
      [5.2, 17.12],
      [4.95, 17.4],
      [4.86, 17.9],
      [4.5, 17.95],
    ];
    plate(
      out,
      'glazed',
      s > 0 ? wing : mirror(wing),
      0.12,
      tint.cream,
      -0.9,
      true,
    );
    if (detail)
      plate(out, 'glazed', oval(s * 5.42, 16.76, 0.32, 0.32, 10), 0.24, tint.light, 0.12);
  }
  const shield = [
    [-0.62, 20.75],
    [-0.35, 20.25],
    [0.35, 20.25],
    [0.62, 20.75],
    [0.78, 21.5],
    [0.6, 22.2],
    [0.3, 22.42],
    [-0.3, 22.42],
    [-0.6, 22.2],
    [-0.78, 21.5],
  ];
  plate(out, 'glazed', shield, 0.95, tint.light, -0.7, true);
  if (detail) {
    plate(out, 'glazed', oval(0, 21.3, 0.46, 0.62, 12), 1.05, tint.cream, 0.95);
    for (let i = 0; i < 7; i++)
      plate(
        out,
        'glazed',
        leaf(0, 22.3, 0.3 + (i * (PI - 0.6)) / 6, 0.58, 0.24),
        0.8 + (i % 2) * 0.05,
        i % 2 ? tint.cream : tint.light,
        0.3,
        true,
      );
  } else B(out, 'glazed', 0, 22.42, 0.2, 0.7, 0.46, 0.5, tint.light);
  if (!detail) return;
  for (const s of [-1, 1]) {
    // rusticated wall between the pilasters
    const x0 = 4.38,
      x1 = HALF - 0.98;
    for (let i = 0; i < 20; i++) {
      const y = 5.4 + i * 0.49;
      const strip = (a, b, lo, hi) =>
        toward(
          out,
          'glazed',
          [
            [s * a, lo, 0.045],
            [s * b, lo, 0.045],
            [s * b, hi, 0.045],
            [s * a, hi, 0.045],
          ],
          [0, 0, 1],
          tint.shade,
        );
      if (detail > 1 || i % 2 === 0) strip(x0, x1, y, y + 0.06);
      if (detail > 1) {
        const u = x0 + (x1 - x0) * (i % 2 ? 0.36 : 0.68);
        strip(u - 0.03, u + 0.03, y + 0.06, y + 0.49);
      }
    }
    // frieze plates, pilaster carving, garlands beside the arch
    const plateAt = (x, y, w, h, z) =>
      plate(out, 'glazed', oval(x, y, w, h, 10), z + 0.08, tint.light, z);
    plateAt(s * (HALF - 0.46), 15.76, 0.36, 0.22, 0.06);
    plateAt(s * 5.25, 15.76, 0.5, 0.2, 0.06);
    plateAt(s * 3.72, 18.08, 0.46, 0.36, 0.45);
    if (detail > 1) {
      carving(out, s * (HALF - 0.46), 0.74, 5.3, 15.0, 0.27, 10);
      carving(out, s * 3.72, 0.98, 5.3, 16.9, 0.45, 8);
      for (let i = 0; i < 17; i++) {
        const y = 5.6 + i * 0.66;
        plate(
          out,
          'glazed',
          [
            [s * 2.76 - 0.15, y],
            [s * 2.76 + 0.15, y],
            [s * 2.76 + 0.05, y + 0.46],
            [s * 2.76 - 0.05, y + 0.46],
          ],
          0.14,
          tint.light,
          0.02,
        );
      }
      // dentils below the pediment blocks
      for (let i = 0; i < 9; i++)
        B(out, 'glazed', s * (2.95 + i * 0.26), 18.6, 0.56, 0.13, 0.14, 0.2, tint.shade);
      // foliage in the tympanum
      for (const [cx, cy, r, a0, a1] of [
        [1.35, 20.05, 0.42, -2.4, 2.6],
        [2.35, 19.85, 0.42, 2.6, -2.4],
        [3.3, 19.75, 0.36, -2.4, 2.4],
      ])
        for (const quad of scroll(cx, cy, r, 0.12, a0, a1, 0.2, 0.1, 8))
          plate(out, 'glazed', s > 0 ? quad : mirror(quad), 0.12, tint.light);
      for (const [x, y, a] of [
        [1.0, 19.6, 0.9],
        [1.9, 19.3, 0.6],
        [2.8, 19.35, 1.1],
        [2.9, 20.2, 2.3],
        [1.75, 20.6, 2.6],
      ]) {
        const l = leaf(x, y, a, 0.6, 0.26);
        plate(out, 'glazed', s > 0 ? l : mirror(l), 0.12, tint.light);
      }
    } else {
      B(out, 'glazed', s * (HALF - 0.46), 5.6, 0.3, 0.46, 9.2, 0.12, tint.light);
      B(out, 'glazed', s * 3.72, 5.6, 0.48, 0.6, 11.1, 0.12, tint.light);
    }
  }
}

/** Doors in a shallow recess under the marquee. */
function entrance(out, detail) {
  const w = HALF - 0.9,
    deep = -1.4;
  const wall = (points, n, slot, color) => toward(out, slot, points, n, color);
  wall(
    [
      [-w, 0.1, deep],
      [w, 0.1, deep],
      [w, 4.62, deep],
      [-w, 4.62, deep],
    ],
    [0, 0, 1],
    'paint',
    tint.brownDark,
  );
  wall(
    [
      [-w, 0.12, deep],
      [w, 0.12, deep],
      [w, 0.12, 0.05],
      [-w, 0.12, 0.05],
    ],
    [0, 1, 0],
    'roof',
    tint.roof,
  );
  if (!detail) return;
  B(out, 'glazed', 0, site.foundationY, 0.02, 2 * w, 0.12 - site.foundationY, 0.08, tint.shade);
  const d = deep + 0.06;
  for (const s of [-1, 1]) {
    for (const x of [1.75, 3.35, 4.95]) {
      B(out, 'paint', s * x, 0.12, d, 1.5, 2.55, 0.14, tint.door);
      if (detail > 1)
        for (const o of [-0.36, 0.36])
          B(out, 'glass', s * x + o, 0.42, d + 0.06, 0.52, 2.05, 0.12, tint.glass);
      else B(out, 'glass', s * x, 0.42, d + 0.06, 1.2, 2.05, 0.12, tint.glass);
      B(out, 'glass', s * x, 2.85, d, 1.42, 1.1, 0.14, tint.glass);
    }
    // poster cases on the jambs
    B(out, 'paint', s * (HALF - 0.45), 0.35, 0.05, 0.72, 3.0, 0.16, tint.posterRed);
    if (detail > 1)
      for (const y of [0.55, 1.45, 2.35])
        for (const o of [-0.17, 0.17])
          B(out, 'paint', s * (HALF - 0.45) + o, y, 0.1, 0.26, 0.7, 0.14, tint.poster);
  }
  // round-topped booth in the middle
  const booth = [
    [-0.72, 0.12],
    [0.72, 0.12],
    [0.72, 2.7],
    ...steps(8).map((u) => [cos(u * PI) * 0.72, 2.7 + sin(u * PI) * 0.72]),
    [-0.72, 2.7],
  ];
  plate(out, 'paint', booth, deep + 0.75, tint.brown, deep);
  B(out, 'glass', 0, 1.15, deep + 0.76, 0.9, 1.3, 0.1, tint.glass);
}

/* Stroke letters on a 0..1 grid, widths in the same unit. */
const LETTERS = {
  A: [0.8, [[0, 0], [0.4, 1], [0.8, 0]], [[0.15, 0.36], [0.65, 0.36]]],
  E: [0.62, [[0.62, 1], [0, 1], [0, 0], [0.62, 0]], [[0, 0.52], [0.52, 0.52]]],
  G: [0.78, [[0.74, 0.8], [0.58, 0.97], [0.3, 1], [0.06, 0.78], [0, 0.45], [0.1, 0.13], [0.36, 0], [0.62, 0.05], [0.78, 0.2], [0.78, 0.46], [0.46, 0.46]]],
  H: [0.72, [[0, 0], [0, 1]], [[0.72, 0], [0.72, 1]], [[0, 0.52], [0.72, 0.52]]],
  I: [0.08, [[0.04, 0], [0.04, 1]]],
  K: [0.68, [[0, 0], [0, 1]], [[0.66, 1], [0, 0.42]], [[0.2, 0.6], [0.68, 0]]],
  M: [0.86, [[0, 0], [0.08, 1], [0.43, 0.3], [0.78, 1], [0.86, 0]]],
  N: [0.74, [[0, 0], [0, 1], [0.74, 0], [0.74, 1]]],
  O: [0.82, [[0.41, 0], [0.1, 0.14], [0, 0.5], [0.1, 0.86], [0.41, 1], [0.72, 0.86], [0.82, 0.5], [0.72, 0.14], [0.41, 0]]],
  P: [0.62, [[0, 0], [0, 1], [0.44, 1], [0.62, 0.76], [0.44, 0.5], [0, 0.5]]],
  R: [0.66, [[0, 0], [0, 1], [0.44, 1], [0.62, 0.76], [0.44, 0.5], [0, 0.5]], [[0.34, 0.5], [0.66, 0]]],
  S: [0.62, [[0.58, 0.82], [0.42, 1], [0.16, 0.98], [0.02, 0.78], [0.14, 0.56], [0.46, 0.44], [0.62, 0.24], [0.46, 0.02], [0.18, 0], [0, 0.18]]],
  T: [0.7, [[0, 1], [0.7, 1]], [[0.35, 1], [0.35, 0]]],
  8: [0.6, [[0.3, 0.54], [0.08, 0.7], [0.12, 0.94], [0.3, 1], [0.48, 0.94], [0.52, 0.7], [0.3, 0.54], [0.04, 0.34], [0.06, 0.08], [0.3, 0], [0.54, 0.08], [0.56, 0.34], [0.3, 0.54]]],
};
/** Text centered on u=0 of a curved sheet; `at(u, v, d)` gives the point, `base(u)` the baseline. */
function lettering(out, text, size, stroke, base, at, d, color, thick) {
  const gap = 0.26,
    space = 0.5;
  const widths = [...text].map((ch) => (ch === ' ' ? space : LETTERS[ch][0]));
  const total = widths.reduce((sum, w) => sum + w + gap, -gap) * size;
  let u = -total / 2;
  for (const [i, ch] of [...text].entries()) {
    if (ch !== ' ')
      for (const line of LETTERS[ch].slice(1))
        for (let k = 0; k < line.length - 1; k++) {
          const p = ([a, b], dd) => at(u + a * size, base(u + a * size) + b * size, dd);
          const [a, b] = [line[k], line[k + 1]];
          if (thick) beam(out, 'paint', p(a, d), p(b, d), stroke, stroke, color);
          else {
            const l = hypot(b[0] - a[0], b[1] - a[1]) || 1,
              nx = ((a[1] - b[1]) / l) * (stroke / size / 2),
              ny = ((b[0] - a[0]) / l) * (stroke / size / 2);
            const q = [
              [a[0] - nx, a[1] - ny],
              [b[0] - nx, b[1] - ny],
              [b[0] + nx, b[1] + ny],
              [a[0] + nx, a[1] + ny],
            ].map((v) => p(v, d));
            const probe = at(u, base(u), d + 1),
              origin = at(u, base(u), d);
            toward(
              out,
              'paint',
              q,
              probe.map((v, j) => v - origin[j]),
              color,
            );
          }
        }
    u += (widths[i] + gap) * size;
  }
}

/* The marquee of 2015: a curved brown and black sign with an arched middle over Flatbush Avenue. */
const M = { half: 6.2, wall: 6.85, z: 4.9, bulge: 0.42, low: 3.67, high: 5.32 };
const bell = (x, w) => (abs(x) >= w ? 0 : 0.5 * (1 + cos((PI * x) / w)));
const frontZ = (x) => M.z + M.bulge * (1 - (x / M.half) ** 2);
const lowY = (x) => M.low + 1.1 * bell(x, 5.4);
const boardY = (x) => (abs(x) > 4.15 ? M.high - 0.06 : 5.2 + 0.5 * bell(x, 5.4));
const highY = (x) => {
  const a = abs(x);
  if (a <= 3.75) return 6.8 - 0.75 * (a / 3.75) ** 2;
  if (a <= 4.2) return 6.05 - 0.55 * sin(((a - 3.75) / 0.45) * (PI / 2));
  return a <= 4.35 ? 5.5 - (a - 4.2) * 1.2 : M.high;
};
/** A sign sheet with top, bottom, board line and neon edges, sampled along u. */
function sheet(out, us, at, low, board, high, detail) {
  const strip = (lo, hi, d, slot, color) => {
    for (let i = 0; i < us.length - 1; i++) {
      const a = us[i],
        b = us[i + 1];
      if (hi(a) - lo(a) < 1e-3 && hi(b) - lo(b) < 1e-3) continue;
      const q = [at(a, lo(a), d), at(b, lo(b), d), at(b, hi(b), d), at(a, hi(a), d)];
      const o = at(a, lo(a), d + 1),
        n = o.map((v, j) => v - q[0][j]);
      toward(out, slot, q, n, color);
    }
  };
  strip(low, high, 0, 'paint', tint.brown);
  strip((u) => low(u) + 0.2, (u) => board(u), 0.04, 'paint', tint.sign);
  if (!detail) return;
  const lines = detail > 1 ? [0.05, 0.13] : [0.08];
  for (const o of lines) {
    strip((u) => low(u) + o, (u) => low(u) + o + 0.035, 0.05, 'paint', tint.neon);
    strip((u) => high(u) - o - 0.035, (u) => high(u) - o, 0.09, 'paint', tint.neon);
  }
}
/** Golden shell with a fan of ribs. */
function shell(out, at, u, y, r, d, ribs) {
  for (let i = 0; i < ribs; i++) {
    const a = 0.15 + (i * (PI - 0.3)) / (ribs - 1);
    const l = leaf(0, 0, a, r, (r * 2.6) / ribs);
    const p = l.map(([x, h]) => at(u + x, y + h, d));
    const probe = at(u, y, d + 1),
      origin = at(u, y, d),
      n = probe.map((v, j) => v - origin[j]);
    toward(out, 'paint', p, n, i % 2 ? tint.goldDark : tint.gold);
    toward(
      out,
      'paint',
      l.map(([x, h]) => at(u + x, y + h, d - 0.04)),
      n.map((v) => -v),
      tint.goldDark,
    );
  }
}
function marquee(out, detail) {
  const raw = detail > 1 ? 32 : detail ? 14 : 4;
  const extra = detail ? [-4.35, -4.2, -4, -3.75, 3.75, 4, 4.2, 4.35] : [-4.2, -3.75, 3.75, 4.2];
  const us = [...steps(raw).map((u) => (u - 0.5) * 2 * M.half), ...extra]
    .sort((a, b) => a - b)
    .filter((v, i, list) => !i || v - list[i - 1] > 0.02);
  const front = (u, y, d) => {
    const slope = (-2 * M.bulge * u) / M.half ** 2,
      l = hypot(slope, 1);
    return [u - (slope / l) * d, y, frontZ(u) + d / l];
  };
  sheet(out, us, front, lowY, boardY, highY, detail);
  // the back of the arched middle, seen from the theater's windows and from above
  for (let i = 0; i < us.length - 1; i++) {
    const [a, b] = [us[i], us[i + 1]];
    toward(
      out,
      'paint',
      [
        [a, 5, frontZ(a) - 0.25],
        [b, 5, frontZ(b) - 0.25],
        [b, highY(b), frontZ(b) - 0.25],
        [a, highY(a), frontZ(a) - 0.25],
      ],
      [0, 0, -1],
      tint.brownDark,
    );
    toward(
      out,
      'paint',
      [
        [a, highY(a), frontZ(a) - 0.25],
        [b, highY(b), frontZ(b) - 0.25],
        [b, highY(b), frontZ(b)],
        [a, highY(a), frontZ(a)],
      ],
      [0, 1, 0],
      tint.goldDark,
    );
    // lit underside and roof
    toward(
      out,
      'paint',
      [
        [a, lowY(a), 0],
        [b, lowY(b), 0],
        [b, lowY(b), frontZ(b)],
        [a, lowY(a), frontZ(a)],
      ],
      [0, -1, 0],
      tint.brown,
    );
    toward(
      out,
      'roof',
      [
        [a, 5.02, 0.4],
        [b, 5.02, 0.4],
        [b, 5.02, frontZ(b) - 0.2],
        [a, 5.02, frontZ(a) - 0.2],
      ],
      [0, 1, 0],
      tint.roof,
    );
  }
  for (const s of [-1, 1]) {
    // return with its own small arch
    const from = [s * M.half, M.z],
      to = [s * M.wall, 0.12];
    const length = hypot(to[0] - from[0], to[1] - from[1]);
    const dir = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
    const out2 = [-dir[1] * s, dir[0] * s];
    const side = (u, y, d) => {
      const t = u * s + length / 2;
      return [from[0] + dir[0] * t + out2[0] * d, y, from[1] + dir[1] * t + out2[1] * d];
    };
    const w = length / 2;
    const sideHigh = (u) => {
      const a = abs(u);
      if (a <= 1.25) return 6.35 - 0.45 * (a / 1.25) ** 2;
      return a <= 1.6 ? 5.9 - 0.58 * sin(((a - 1.25) / 0.35) * (PI / 2)) : M.high;
    };
    const vs = detail
      ? [-w, -1.6, -1.45, -1.25, -0.8, -0.4, 0, 0.4, 0.8, 1.25, 1.45, 1.6, w]
      : [-w, -1.45, 0, 1.45, w];
    sheet(out, vs, side, () => M.low, () => 5.2, sideHigh, detail);
    for (let i = 0; i < vs.length - 1; i++) {
      const q = [
        side(vs[i], 5, -0.2),
        side(vs[i + 1], 5, -0.2),
        side(vs[i + 1], sideHigh(vs[i + 1]), -0.2),
        side(vs[i], sideHigh(vs[i]), -0.2),
      ];
      toward(out, 'paint', q, [-out2[0], 0, -out2[1]], tint.brownDark);
      toward(
        out,
        'paint',
        [q[3], q[2], side(vs[i + 1], sideHigh(vs[i + 1]), 0), side(vs[i], sideHigh(vs[i]), 0)],
        [0, 1, 0],
        tint.goldDark,
      );
    }
    // wedge of the underside and roof between the front's edge and the return
    for (const [y, n, z0, slot, color] of [
      [M.low, -1, 0.12, 'paint', tint.brown],
      [5.02, 1, 0.12, 'roof', tint.roof],
    ])
      toward(
        out,
        slot,
        [
          [s * M.half, y, z0],
          [s * M.wall, y, z0],
          [s * M.half, y, M.z],
        ],
        [0, n, 0],
        color,
      );
    // corner post
    B(out, 'paint', s * (M.half - 0.02), M.low - 0.05, M.z - 0.02, 0.52, 1.78, 0.52, tint.brown);
    if (detail) {
      plate(
        out,
        'paint',
        oval(s * (M.half - 0.02), 4.5, 0.13, 0.62, 8),
        M.z + 0.29,
        tint.gold,
      );
      // tie rods up to the rusticated wall
      beam(
        out,
        'paint',
        [s * 5.15, 12.24, 0.05],
        [s * 5.55, 5.2, frontZ(5.55) - 0.5],
        0.09,
        0.09,
        tint.brownDark,
      );
      B(out, 'paint', s * 5.15, 12.09, 0.1, 0.32, 0.32, 0.14, tint.brownDark);
      lettering(out, 'KINGS', detail > 1 ? 0.62 : 0.6, 0.1, () => 5.38, side, 0.1, tint.neon, false);
      shell(out, side, 0, 6.33, 0.4, -0.06, 5);
    }
    if (detail > 1)
      lettering(out, 'TONIGHT', 0.36, 0.06, () => 4.42, side, 0.08, tint.neon, false);
  }
  if (!detail) return;
  const arch = (u) => 5.62 + 0.24 * bell(u, 4.6);
  lettering(out, 'KINGS THEATRE', detail > 1 ? 0.66 : 0.64, 0.1, arch, front, 0.11, tint.gold, detail > 1);
  // crest: scrolls and shells over the sign
  plate(out, 'paint', oval(0, 7.02, 0.26, 0.26, 10), frontZ(0) + 0.04, tint.goldDark, frontZ(0) - 0.2, true);
  shell(out, front, 0, 7.1, 0.62, -0.06, 9);
  for (const s of [-1, 1])
    for (const [cx, r] of [
      [0.5, 0.24],
      [0.95, 0.17],
    ])
      for (const quad of scroll(cx, highY(cx) + r * 0.9, r, 0.05, -1, 5, 0.09, 0.05, 7)) {
        const q = (s > 0 ? quad : mirror(quad)).map(([x, y]) => [x, y, frontZ(x) + 0.03]);
        toward(out, 'paint', q, [0, 0, 1], tint.gold);
      }
  const beads = detail > 1 ? [1.3, 1.7, 2.1, 2.5, 2.9, 3.3, 3.65] : [1.6, 2.6, 3.5];
  for (const x of beads)
    for (const s of [-1, 1]) shell(out, front, s * x, highY(x) - 0.03, 0.2, -0.05, 3);
  for (const x of detail > 1 ? [4.55, 5.0, 5.45, 5.9] : [4.6, 5.3, 6])
    for (const s of [-1, 1]) shell(out, front, s * x, M.high - 0.03, 0.34, -0.05, 5);
  if (detail < 2) return;
  lettering(out, 'TONIGHT 8PM', 0.42, 0.075, (u) => lowY(u) + 0.42, front, 0.08, tint.neon, false);
  // light bulbs under the marquee, in one long and two small ovals
  for (const [cx, cz, rx, rz, n] of [
    [0, 2.7, 3.1, 1.7, 40],
    [-4.7, 2.6, 0.95, 1.5, 18],
    [4.7, 2.6, 0.95, 1.5, 18],
    [0, 2.7, 1.5, 0.9, 20],
  ])
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n,
        x = cx + cos(a) * rx,
        z = cz + sin(a) * rz,
        y = (v) => lowY(v) - 0.05,
        h = 0.055;
      toward(
        out,
        'paint',
        [
          [x - h, y(x - h), z - h],
          [x + h, y(x + h), z - h],
          [x + h, y(x + h), z + h],
          [x - h, y(x - h), z + h],
        ],
        [0, -1, 0],
        tint.bulb,
      );
    }
}

/** Buff brick piers and band on the lobby's side walls, above the neighbors. */
function sideWalls(out, detail) {
  for (const s of [-1, 1]) {
    const x = s * (HALF + 0.07);
    for (const z of s > 0 ? [-2.55, -7.2, -11.8, -16.4] : [-2.6])
      B(out, 'brick', x, 5.2, z, 0.2, 10.2, 1.1, tint.buff);
    if (detail && s > 0) {
      B(out, 'brick', x - 0.03, 5.2, -9.5, 0.2, 1.2, 15, tint.buff);
      B(out, 'brick', x - 0.03, 14.3, -9.5, 0.2, 0.85, 15, tint.buff);
    }
  }
}

function build(out, detail) {
  volumes(out, detail);
  const { center, z } = site.facade;
  const move = (p) => [center + p[0], p[1], z + p[2]];
  const placed = {
    addQuad: (slot, material, p, n, uv, color) =>
      out.addQuad(slot, material, p.map(move), n, uv, color),
    addTriangle: (slot, material, p, n, uv, color) =>
      out.addTriangle(slot, material, p.map(move), n, uv, color),
    addConvexPolygon: (slot, material, p, n, uv, color) =>
      out.addConvexPolygon(slot, material, p.map(move), n, uv, color),
  };
  terracotta(placed, detail);
  picture(placed, detail);
  entrance(placed, detail);
  marquee(placed, detail);
  sideWalls(placed, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
