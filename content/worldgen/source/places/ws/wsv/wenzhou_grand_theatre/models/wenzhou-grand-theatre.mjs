/**
 * Wenzhou Grand Theatre: ten bronze portal shells, one behind the other, that swell from the west
 * front to the middle and close in a pointed stern, like the scales of a fish.
 *
 * The mapped roof outline gives every shell its two notches a side. Each shell opens to the west
 * with a bronze frame; the step up from the shell in front of it is glass. Local +Z is the west
 * front on the plaza, +X runs south, y 0 is the plaza.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  cladding: { slot: 'wall', graph: 'metal_painted', roughness: 0.62 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  landing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};
const bronze = ['a8804a', 'a27a46', 'ad854f', 'a57d49'].map(rgb),
  frame = ['b98f50', 'b38a4d', 'bd9455'].map(rgb),
  seam = ['b3a27e', 'ada07f', 'b7a784'].map(rgb),
  glass = ['3f5f5b', '456762', '3a5855', '4b6d66'].map(rgb),
  lip = rgb('e6dcc0'),
  bar = rgb('c3a883'),
  stone = rgb('a19c93'),
  stoneLight = rgb('b9b4a9'),
  water = rgb('77756e');

const BASE = 0.7,
  FOOT = -4.2,
  /** The middle of every upper edge stands this much higher, and further west, than its ends. */
  CROWN = 1.4,
  BOW = 2.4;
/**
 * Shells from west to east: the leading corners of the mapped roof (north x, south x, z), the
 * corners it narrows to behind them, the height of the leading corners, and the feet of the frame.
 */
const SHELLS = [
  { lead: [-27.5, 26.8, 58.4], trail: [-29.25, 28.65], top: 16.3, feet: [-30.4, 22.4] },
  { lead: [-34.7, 33.4, 46.6], trail: [-34.25, 34], top: 22.2, feet: [-33.2, 27.6] },
  { lead: [-39.65, 38.65, 32.6], trail: [-38, 37.55], top: 27.4, feet: [-33.8, 32] },
  { lead: [-42.5, 41.95, 19.9], trail: [-38.9, 38.85], top: 31.2, feet: [-35.4, 34.8] },
  { lead: [-43.2, 43.65, 5.4], trail: [-39.25, 39.65], top: 32, feet: [-36.2, 36.4] },
  { lead: [-42.75, 42.7, -6.5], trail: [-37.95, 38.35], top: 31, feet: [-36, 36] },
  { lead: [-41.6, 42, -17.7], trail: [-36.65, 36.75], top: 28.8, feet: [-35.2, 35.4] },
  { lead: [-39.2, 39.5, -27], trail: [-33.65, 34.5], top: 26, feet: [-33.6, 33.8] },
  { lead: [-36.25, 36.4, -35.8], trail: [-30.35, 31.6], top: 22.8, feet: [-31.4, 31.6] },
  { lead: [-33.1, 33.8, -43.1], top: 19.4, feet: [-29, 29.4] },
];
/** The stern: the mapped outline from the last frame's north corner round its point. */
const STERN = [
  [-33.1, -43.1],
  [-16.8, -58.1],
  [0.4, -71.5],
  [18.2, -57.7],
  [33.8, -43.1],
];
const TIP = 12.5;
const rake = (i) => 5 - i * 0.3;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** The outer line of a frame: north foot, `n` + 1 points over the top, south foot. */
function outer(i, n) {
  const { lead, top, feet } = SHELLS[i],
    [a, b, z] = lead,
    foot = (x) => [x, BASE, z - rake(i)];
  const over = Array.from({ length: n + 1 }, (_, k) => {
    const t = k / n,
      c = 4 * t * (1 - t);
    return [a + (b - a) * t, top + CROWN * c, z + BOW * c];
  });
  return [foot(feet[0]), ...over, foot(feet[1])];
}
/** The same line set in to where the glass stands. */
function inner(i, n) {
  const line = outer(i, n);
  return line.map(([x, y, z], k) => {
    const side = k <= 1 ? 1 : k >= n + 1 ? -1 : 0;
    return [x + side * 1.1, k === 0 || k === n + 2 ? y : y - 1.55, z - 1.3];
  });
}
/** The back edge of shell i, on the glass of the next one. */
function back(i, n) {
  const { trail, top } = SHELLS[i],
    next = SHELLS[i + 1],
    glassLine = inner(i + 1, n),
    height = Math.min(top - 0.5, next.top - 3.6),
    z = next.lead[2] - 1.3;
  return glassLine.map((p, k) => {
    if (k === 0) return [next.feet[0] + 2.9, BASE, p[2] - 0.02];
    if (k === n + 2) return [next.feet[1] - 2.9, BASE, p[2] - 0.02];
    const t = (k - 1) / n,
      c = 4 * t * (1 - t),
      y = height + CROWN * c;
    // The glass leans, so a lower point on it stands further back.
    const lean = ((next.top + CROWN * c - 1.55 - y) / (next.top - BASE)) * rake(i + 1);
    return [trail[0] + (trail[1] - trail[0]) * t, y, z + BOW * c - lean - 0.02];
  });
}
const apart = (p, q) => p.some((v, i) => Math.abs(v - q[i]) > 1e-3);
/** Quad that may be twisted, or closed to a triangle where two corners meet. */
function patch(out, slot, a, b, c, d, color) {
  if (apart(a, b) && apart(b, c)) tri(out, slot, a, b, c, color);
  if (apart(c, d) && apart(d, a)) tri(out, slot, a, c, d, color);
}
/** A flat bar on a glass face that looks west, `w` high. */
function bars(out, a, b, w, color = bar) {
  const lift = 0.09;
  quad4(
    out,
    'edge',
    [a[0], a[1] - w / 2, a[2] + lift],
    [b[0], b[1] - w / 2, b[2] + lift],
    [b[0], b[1] + w / 2, b[2] + lift],
    [a[0], a[1] + w / 2, a[2] + lift],
    color,
  );
}
function upright(out, a, b, w, color = bar) {
  const lift = 0.06;
  quad4(
    out,
    'edge',
    [a[0] - w / 2, a[1], a[2] + lift],
    [a[0] + w / 2, a[1], a[2] + lift],
    [b[0] + w / 2, b[1], b[2] + lift],
    [b[0] - w / 2, b[1], b[2] + lift],
    color,
  );
}
function shell(out, i, n, rank) {
  const lead = outer(i, n),
    set = inner(i, n),
    last = i === SHELLS.length - 1,
    end = last ? null : back(i, n);
  // Bronze frame, bevelled from its outer edge back to the glass.
  for (let k = 0; k <= n + 1; k++) {
    const rows = rank === 2 && (k === 0 || k === n + 1) ? Math.round(SHELLS[i].top / 2.6) : 1;
    for (let r = 0; r < rows; r++) {
      const s = r / rows,
        t = (r + 1) / rows;
      patch(
        out,
        'cladding',
        mix(lead[k], lead[k + 1], s),
        mix(set[k], set[k + 1], s),
        mix(set[k], set[k + 1], t),
        mix(lead[k], lead[k + 1], t),
        frame[(k + r + i) % 3],
      );
    }
  }
  if (rank === 2)
    for (let k = 1; k <= n; k++) beam(out, 'edge', lead[k], lead[k + 1], 0.22, 0.3, lip);
  if (last) return stern(out, lead, n, rank);
  // Side walls and roof back to the next frame.
  for (const [k, turn] of [
    [0, 1],
    [n + 1, 1],
  ]) {
    const rows = rank === 2 ? 5 : 1;
    for (let r = 0; r < rows; r++) {
      const s = r / rows,
        t = (r + 1) / rows;
      patch(
        out,
        'cladding',
        mix(lead[k], lead[k + turn], s),
        mix(lead[k], lead[k + turn], t),
        mix(end[k], end[k + turn], t),
        mix(end[k], end[k + turn], s),
        bronze[(i + r) % 4],
      );
    }
  }
  for (let k = 1; k <= n; k++)
    patch(out, 'roof', lead[k], lead[k + 1], end[k + 1], end[k], seam[(k + i) % 3]);
}
/** Glass between the roof of one shell and the frame of the next. */
function step(out, i, n, rank) {
  const low = back(i - 1, n),
    high = inner(i, n);
  for (let k = 0; k <= n + 1; k++)
    patch(out, 'window', low[k], low[k + 1], high[k + 1], high[k], glass[(k + i) % 4]);
  if (rank < 1) return;
  // Level bars in the tall slots beside the shell in front.
  const count = rank === 2 ? Math.floor(SHELLS[i].top / 2) : 4;
  for (const [a, b] of [
    [0, 1],
    [n + 2, n + 1],
  ])
    for (let r = 1; r < count; r++) {
      const y = BASE + ((low[b][1] - BASE) * r) / count,
        on = (line) => mix(line[a], line[b], (y - line[a][1]) / (line[b][1] - line[a][1])),
        p = on(low),
        q = on(high);
      bars(out, a === 0 ? q : p, a === 0 ? p : q, rank === 2 ? 0.16 : 0.3);
    }
  if (rank < 2) return;
  for (let k = 1; k <= n; k++) {
    for (const t of [0.36, 0.68]) bars(out, mix(low[k], high[k], t), mix(low[k + 1], high[k + 1], t), 0.13);
    if (k > 1) upright(out, low[k], high[k], 0.1, rgb('5f7a70'));
  }
}
/** The west front: one leaning glass wall from the plinth to the first frame. */
function front(out, n, rank) {
  const top = inner(0, n),
    a = top[0],
    b = top[n + 2],
    rows = rank === 2 ? 9 : rank === 1 ? 3 : 1,
    at = (k, r) => {
      const foot = mix(a, b, k / n),
        head = top[k + 1];
      return mix(foot, head, r / rows);
    };
  for (let k = 0; k < n; k++)
    for (let r = 0; r < rows; r++) {
      patch(out, 'window', at(k, r), at(k + 1, r), at(k + 1, r + 1), at(k, r + 1), glass[(k * 3 + r) % 4]);
      if (rank > 0 && r > 0) bars(out, at(k, r), at(k + 1, r), rank === 2 ? 0.16 : 0.3);
    }
  if (rank === 2) for (let k = 1; k < n; k++) upright(out, at(k, 0), at(k, rows), 0.12, rgb('6d887d'));
}
/** The last shell runs out to a point; its walls lean in like the others. */
function stern(out, lead, n, rank) {
  const { top } = SHELLS[SHELLS.length - 1],
    lengths = STERN.slice(1).map((p, k) => Math.hypot(p[0] - STERN[k][0], p[1] - STERN[k][1])),
    whole = lengths.reduce((s, v) => s + v, 0);
  const rim = Array.from({ length: n + 1 }, (_, k) => {
    let d = (whole * k) / n,
      j = 0;
    while (j < lengths.length - 1 && d > lengths[j] + 1e-6) d -= lengths[j++];
    const [x, z] = mix(STERN[j], STERN[j + 1], d / lengths[j]);
    return [x, TIP + (top - TIP) * Math.abs(1 - (2 * k) / n) ** 0.9, z];
  });
  const foot = rim.map(([x, , z], k) => {
    if (k === 0) return lead[0];
    if (k === n) return lead[n + 2];
    const t = k / n;
    return [lead[0][0] + (lead[n + 2][0] - lead[0][0]) * t + (x - (STERN[0][0] + (STERN[4][0] - STERN[0][0]) * t)) * 0.86, BASE, -46 + (z + 46) * 0.84];
  });
  for (let k = 0; k < n; k++) {
    patch(out, 'roof', lead[k + 1], lead[k + 2], rim[k + 1], rim[k], seam[k % 3]);
    const band = (p, q) => mix(p, q, 0.86);
    patch(out, 'cladding', rim[k], rim[k + 1], band(foot[k + 1], rim[k + 1]), band(foot[k], rim[k]), frame[k % 3]);
    const rows = rank === 2 ? 5 : 1;
    for (let r = 0; r < rows; r++) {
      const s = (0.86 * r) / rows,
        t = (0.86 * (r + 1)) / rows;
      patch(
        out,
        'cladding',
        mix(foot[k], rim[k], t),
        mix(foot[k + 1], rim[k + 1], t),
        mix(foot[k + 1], rim[k + 1], s),
        mix(foot[k], rim[k], s),
        bronze[(k + r) % 4],
      );
    }
  }
  if (rank === 2) for (let k = 0; k < n; k++) beam(out, 'edge', rim[k], rim[k + 1], 0.22, 0.3, lip);
  return foot;
}
/** Plinth under the feet of all shells. */
function plinth(out, n) {
  const north = [],
    south = [];
  for (let i = 0; i < SHELLS.length; i++) {
    const { feet, lead } = SHELLS[i],
      z = lead[2] - rake(i);
    if (i > 0) {
      north.push([feet[0] + 2.4, z - 0.9]);
      south.push([feet[1] - 2.4, z - 0.9]);
    }
    north.push([feet[0] - 0.5, z + (i ? -0.9 : 0.8)]);
    south.push([feet[1] + 0.5, z + (i ? -0.9 : 0.8)]);
  }
  extrude(
    out,
    'landing',
    [...south, [16, -56.6], [0.4, -68.4], [-14.8, -57], ...north.reverse()],
    FOOT,
    BASE,
    stoneLight,
  );
}
/** Flared stair to the raised doors, its parapets, the stepped basin and the bronze porch. */
function entrance(out, rank) {
  const HIGH = 5,
    edge = (t) => ({ z: 62 + 13.4 * t, a: -10.4 - 14.6 * t, b: 8 + 10.4 * t }),
    steps = rank === 2 ? 20 : rank === 1 ? 6 : 1;
  // Landing back to the glass.
  quad4(out, 'landing', [-10.4, HIGH, 62], [8, HIGH, 62], [8, HIGH, 54], [-10.4, HIGH, 54], stone);
  if (rank === 0) {
    const p = edge(1);
    quad4(out, 'landing', [p.a, 0, p.z], [p.b, 0, p.z], [8, HIGH, 62], [-10.4, HIGH, 62], stone);
  } else
    for (let i = 0; i < steps; i++) {
      const p = edge(i / steps),
        q = edge((i + 1) / steps),
        y = HIGH * (1 - i / steps),
        v = HIGH * (1 - (i + 1) / steps);
      quad4(out, 'landing', [p.a, v, p.z], [p.b, v, p.z], [p.b, y, p.z], [p.a, y, p.z], stoneLight);
      quad4(out, 'landing', [q.a, v, q.z], [q.b, v, q.z], [p.b, v, p.z], [p.a, v, p.z], stone);
    }
  const foot = edge(1);
  for (const [x, X] of [
    [-10.4, foot.a],
    [8, foot.b],
  ]) {
    // Sloped parapet with its bank down to the plinth's foot.
    const s = Math.sign(X - x),
      p = [x, HIGH, 62],
      q = [X, 0, foot.z];
    patch(out, 'landing', [x, FOOT, 54], [x, HIGH, 54], p, [x, FOOT, 62], stoneLight);
    patch(out, 'landing', [x, FOOT, 62], p, q, [X, FOOT, foot.z], stoneLight);
    if (rank > 0)
      beam(out, 'landing', [x + s * 0.2, HIGH, 61.5], [X + s * 0.2, 0.05, foot.z - 0.1], 0.6, 1.2, stoneLight);
    if (rank === 2)
      beam(out, 'edge', [x + s * 0.2, HIGH + 1.25, 61.5], [X + s * 0.2, 1.25, foot.z - 0.1], 0.08, 0.08, lip);
  }
  quad4(out, 'landing', [foot.a, FOOT, foot.z], [foot.b, FOOT, foot.z], [foot.b, 0, foot.z], [foot.a, 0, foot.z], stone);
  if (rank === 2)
    for (let i = 0; i < 9; i++) {
      // Stepped basin on the southern half of the stair.
      const t = 0.04 + i * 0.09,
        c = edge(t),
        x = -0.6 + 4.6 * t,
        y = HIGH * (1 - t) + 0.25;
      extrude(
        out,
        'landing',
        [
          [x, c.z],
          [x + 6.8, c.z],
          [x + 7.1, c.z + 1.24],
          [x + 0.3, c.z + 1.24],
        ],
        y - 1.6,
        y - 0.3 * (i % 2 ? 0.2 : 0),
        i === 0 ? stoneLight : water,
      );
    }
  // Porch: a bevelled bronze frame round the doors.
  const O = [
      [-12.4, HIGH, 60.2],
      [-9, 9.4, 62.2],
      [6.8, 9.4, 62.2],
      [6.8, HIGH, 60.2],
    ],
    I = [
      [-8.7, HIGH, 58.6],
      [-8, 8.1, 59.6],
      [5.6, 8.1, 59.6],
      [5.6, HIGH, 58.6],
    ],
    rear = [
      [-12.4, HIGH, 54],
      [-11, 9.4, 54],
      [6.8, 9.4, 54],
      [6.8, HIGH, 54],
    ];
  for (let k = 0; k < 3; k++) {
    patch(out, 'cladding', O[k], I[k], I[k + 1], O[k + 1], frame[k]);
    patch(out, 'cladding', O[k], O[k + 1], rear[k + 1], rear[k], k === 1 ? seam[0] : bronze[k]);
  }
  if (rank > 0) {
    quad4(out, 'window', I[0], I[3], I[2], I[1], glass[2]);
    for (let k = 0; k <= 6; k++) {
      const x = -8.2 + 2.25 * k;
      if (rank === 2) upright(out, [x, HIGH, 58.62 + 0.02], [x, 8.05, 59.6], 0.3, rgb('b98a48'));
    }
  }
}
function theatre(out, rank) {
  const n = rank === 2 ? 14 : rank === 1 ? 6 : 4;
  plinth(out, n);
  front(out, n, rank);
  for (let i = 0; i < SHELLS.length; i++) {
    if (i > 0) step(out, i, n, rank);
    shell(out, i, n, rank);
  }
  entrance(out, rank);
}
export const buildMaster = layered(outward((out) => theatre(out, 2), { maxTriangles: 16000 }));
export const buildDistrict = layered(outward((out) => theatre(out, 1), { maxTriangles: 4000 }));
export const buildSkyline = layered(outward((out) => theatre(out, 0), { maxTriangles: 1000 }));
