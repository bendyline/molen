/**
 * Zhengzhou East Railway Station: a banded, inverted-pyramid roof on a hall that bridges the
 * tracks, four lower wings of the same shape at its corners, and folded platform canopies.
 *
 * Plan sizes follow the mapped outline. Heights and the front's parts were measured in an open
 * aerial and an open frontal photograph, with the published 52.3 m as the roof edge.
 * Local +Z faces the West Square, +X runs south, y 0 is the level of the square. Both fronts
 * are alike, so each part is drawn once and turned by half a circle.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.86 },
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.8 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28 },
};
const gold = ['c3a679', 'c9ad80', 'bfa275', 'c6aa7d'].map(rgb),
  crown = rgb('c8ac7f'),
  lattice = rgb('b89b6d'),
  groove = rgb('4a4236'),
  pier = rgb('d3bc92'),
  podium = rgb('cdb58a'),
  soffit = rgb('77705f'),
  concrete = rgb('a9a498'),
  paving = rgb('9a958a'),
  silver = ['d6d8d6', 'cfd2d1'].map(rgb),
  gutter = rgb('5d6467'),
  skylight = rgb('e2e8e8'),
  slate = ['5b6673', '647080'].map(rgb),
  pale = ['c3c9cc', 'ccd1d3'].map(rgb),
  edge = rgb('d2d3cd'),
  green = rgb('2f4a44'),
  mesh = rgb('6d8a80'),
  panes = ['33454b', '3b4f55', '2d3e44'].map(rgb),
  mullion = rgb('8d8a7e'),
  red = rgb('b8321f'),
  brown = rgb('8c3a24');

/** Levels of the dark joints, shared by the high roof and the wings, up to the roof edge. */
const LEVELS = [27, 30.8, 34.3, 37.8, 41.2, 44.8, 52.3],
  UNDER = 27,
  TOP = 52.3,
  WING = 44.8,
  FOOT = -5,
  TERRACE = 12.8;
/** Half extents of the leaning walls at a level. */
const lean = (y) => ((TOP - y) / (TOP - UNDER)) * 10.4,
  highX = (y) => 93.5 - lean(y),
  highZ = (y) => 255.5 - lean(y),
  wingLean = (y) => ((WING - y) / (WING - UNDER)) * 9.4,
  wingX = (y) => 137 - wingLean(y),
  wingZ = (y) => 221 - wingLean(y),
  wingBack = (y) => 93 + wingLean(y),
  /** Half width of the green glass between the bands. */
  gateX = (y) => 25.3 + ((WING - y) / (WING - UNDER)) * 7.4;

/** Joined bands of one leaning wall; `at(u, y, d)` puts a point on it, d metres out. */
function bands(out, rank, at, from, to, levels, colors = gold) {
  if (rank === 0) {
    const y = levels[0],
      t = levels[levels.length - 1];
    quad4(out, 'panel', at(from(y), y, 0), at(to(y), y, 0), at(to(t), t, 0), at(from(t), t, 0), colors[0]);
    return;
  }
  for (let i = 0; i + 1 < levels.length; i++) {
    const last = i + 2 === levels.length,
      a = levels[i],
      b = last ? levels[i + 1] : levels[i + 1] - 0.55,
      c = levels[i + 1];
    quad4(out, 'panel', at(from(a), a, 0), at(to(a), a, 0), at(to(b), b, 0), at(from(b), b, 0), colors[i % colors.length]);
    if (last) continue;
    // Joint: the wall steps back and the next band overhangs it.
    quad4(out, 'panel', at(from(b), b, 0), at(to(b), b, 0), at(to(b), b, -0.9), at(from(b), b, -0.9), colors[1]);
    quad4(out, 'trim', at(from(b), b, -0.9), at(to(b), b, -0.9), at(to(c), c, -0.9), at(from(c), c, -0.9), groove);
    quad4(out, 'trim', at(from(c), c, -0.9), at(to(c), c, -0.9), at(to(c), c, 0), at(from(c), c, 0), groove);
  }
}
/** Two families of slanting bars on a leaning wall between the limits -half(y) and half(y). */
function diagonals(out, slot, at, half, y0, y1, pitch, width, color) {
  const slope = 0.58,
    reach = half(y0) + slope * (y1 - y0) + pitch;
  for (const s of [-1, 1])
    for (let u = -Math.ceil(reach / pitch) * pitch; u <= reach; u += pitch) {
      const line = (y) => u + s * slope * (y - y0),
        inside = (y) => Math.abs(line(y)) <= half(y) - width;
      let a = null,
        b = null;
      for (let k = 0; k <= 24; k++) {
        const y = y0 + ((y1 - y0) * k) / 24;
        if (!inside(y)) continue;
        a ??= y;
        b = y;
      }
      if (a === null || b - a < 0.6) continue;
      const w = width / 2;
      quad4(out, slot, at(line(a) - w, a, 0.06), at(line(a) + w, a, 0.06), at(line(b) + w, b, 0.06), at(line(b) - w, b, 0.06), color);
    }
}

/** The high roof: bands on four sides, the glass gate in each front, a sunk deck with skylights. */
function highRoof(out, rank) {
  for (const s of [1, -1]) {
    const front = (u, y, d) => [s * u, y, s * (highZ(y) + d)],
      side = (u, y, d) => [s * (highX(y) + d), y, -s * u];
    bands(out, rank, side, (y) => -highZ(y), highZ, LEVELS);
    const low = LEVELS.slice(0, -1);
    bands(out, rank, front, (y) => -highX(y), (y) => -gateX(y), low);
    bands(out, rank, front, gateX, highX, low);
    quad4(out, 'panel', front(-highX(WING), WING, 0), front(highX(WING), WING, 0), front(highX(TOP), TOP, 0), front(-highX(TOP), TOP, 0), crown);
    // Green glass set back between the bands, with reveals.
    const back = rank === 0 ? 0 : -1.1,
      half = (y) => gateX(y);
    quad4(out, 'glass', front(-half(UNDER), UNDER, back), front(half(UNDER), UNDER, back), front(half(WING), WING, back), front(-half(WING), WING, back), green);
    if (rank === 0) continue;
    for (const t of [-1, 1])
      quad4(out, 'panel', front(t * half(UNDER), UNDER, back), front(t * half(UNDER), UNDER, 0), front(t * half(WING), WING, 0), front(t * half(WING), WING, back), gold[1]);
    quad4(out, 'panel', front(-half(WING), WING, back), front(half(WING), WING, back), front(half(WING), WING, 0), front(-half(WING), WING, 0), soffit);
    if (rank < 2) continue;
    const glass = (u, y, d) => front(u, y, back + d);
    diagonals(out, 'trim', glass, half, UNDER, WING, 3.6, 0.2, mesh);
    for (let y = UNDER + 3.1; y < WING - 1; y += 3.1)
      quad4(out, 'trim', glass(-half(y), y, 0.12), glass(half(y), y, 0.12), glass(half(y), y + 0.18, 0.12), glass(-half(y), y + 0.18, 0.12), mesh);
    diagonals(out, 'panel', front, (y) => highX(y) - 0.4, WING + 0.5, TOP - 0.3, 5.2, 0.16, lattice);
    letters(out, s);
  }
  const x = highX(UNDER),
    z = highZ(UNDER);
  quad4(out, 'trim', [-x, UNDER, -z], [x, UNDER, -z], [x, UNDER, z], [-x, UNDER, z], soffit);
  deck(out, rank, [-93.5, 93.5], [-255.5, 255.5], TOP, 2.6, silver[0]);
  // Raised middle strip with its long skylight, and the gutters beside it.
  abox(out, 'roof', [-29.5, TOP - 2.7, -186], [29.5, TOP - 0.7, 186], silver[1], { bottom: false });
  abox(out, 'glass', [-20, TOP - 0.75, -150], [20, TOP - 0.2, 150], skylight, { bottom: false });
  if (rank === 0) return;
  for (const s of [1, -1]) {
    const y = TOP - 2.54;
    quad4(out, 'trim', [s * 30, y, -253], [s * 31.6, y, -253], [s * 31.6, y, 253], [s * 30, y, 253], gutter);
    quad4(out, 'trim', [s * 84.4, y, -253], [s * 85.6, y, -253], [s * 85.6, y, 253], [s * 84.4, y, 253], gutter);
  }
  quad4(out, 'trim', [-0.5, TOP - 0.12, -150], [0.5, TOP - 0.12, -150], [0.5, TOP - 0.12, 150], [-0.5, TOP - 0.12, 150], gutter);
}
/** A flat roof sunk behind a parapet. */
function deck(out, rank, [a, b], [c, e], top, drop, color) {
  if (rank === 0) {
    quad4(out, 'roof', [a, top, c], [a, top, e], [b, top, e], [b, top, c], color);
    return;
  }
  const w = 1.6,
    ring = (d, y) => [
      [a + d, y, c + d],
      [a + d, y, e - d],
      [b - d, y, e - d],
      [b - d, y, c + d],
    ],
    o = ring(0, top),
    i = ring(w, top),
    f = ring(w, top - drop);
  for (let k = 0; k < 4; k++) {
    const n = (k + 1) % 4;
    quad4(out, 'panel', o[k], o[n], i[n], i[k], crown);
    quad4(out, 'panel', i[k], i[n], f[n], f[k], crown);
  }
  quad4(out, 'roof', ...f, color);
}

/** One of the four corner wings; sx and sz choose the corner. */
function wing(out, rank, sx, sz) {
  const levels = LEVELS.slice(0, -1),
    inner = (y) => highX(y) - 1.5,
    front = (u, y, d) => [sx * u, y, sz * (wingZ(y) + d)],
    rear = (u, y, d) => [sx * u, y, sz * (wingBack(y) - d)],
    side = (u, y, d) => [sx * (wingX(y) + d), y, sz * u];
  bands(out, rank, front, inner, wingX, levels);
  bands(out, rank, rear, inner, wingX, levels);
  bands(out, rank, side, wingBack, wingZ, levels);
  const x = [inner(UNDER), wingX(UNDER)],
    z = [wingBack(UNDER), wingZ(UNDER)];
  quad4(out, 'trim', [sx * x[0], UNDER, sz * z[0]], [sx * x[1], UNDER, sz * z[0]], [sx * x[1], UNDER, sz * z[1]], [sx * x[0], UNDER, sz * z[1]], soffit);
  const xs = [sx * 89, sx * 137].sort((p, q) => p - q),
    zs = [sz * 93, sz * 221].sort((p, q) => p - q);
  deck(out, rank, xs, zs, WING, 2, silver[1]);
  for (const cz of [101, 214])
    abox(out, 'stone', [sx * 117 - 1.7, FOOT, sz * cz - 1.7], [sx * 117 + 1.7, UNDER, sz * cz + 1.7], pier, { bottom: false });
}

/** Everything under the roof edge at one end: podium, piers, glass bays and the deep doorway. */
function front(out, rank, s) {
  const p = (x, y, z) => [s * x, y, s * z],
    box = (slot, a, b, color, options) => {
      const [x0, x1] = [s * a[0], s * b[0]].sort((q, r) => q - r),
        [z0, z1] = [s * a[2], s * b[2]].sort((q, r) => q - r);
      abox(out, slot, [x0, a[1], z0], [x1, b[1], z1], color, options);
    };
  const face = (slot, a, b, y0, y1, z, color) => quad4(out, slot, p(a, y0, z), p(b, y0, z), p(b, y1, z), p(a, y1, z), color);
  for (const t of [-1, 1]) {
    // Podium with a sloping outer end; its small windows stand in deep reveals.
    const P = (x, y, z) => p(t * x, y, z),
      foot = 128 + 2.7;
    const outer = (y) => 128 - (y / TERRACE) * 7;
    quad4(out, 'stone', P(foot, FOOT, 243), P(foot, FOOT, 214), P(121, TERRACE, 214), P(121, TERRACE, 243), podium);
    quad4(out, 'stone', P(33, FOOT, 214), P(foot, FOOT, 214), P(121, TERRACE, 214), P(33, TERRACE, 214), podium);
    quad4(out, 'stone', P(33, FOOT, 243), P(33, FOOT, 214), P(33, TERRACE, 214), P(33, TERRACE, 243), podium);
    quad4(out, 'stone', P(33, TERRACE, 243), P(121, TERRACE, 243), P(121, TERRACE, 214), P(33, TERRACE, 214), paving);
    if (rank === 0) quad4(out, 'stone', P(33, FOOT, 243), P(foot, FOOT, 243), P(121, TERRACE, 243), P(33, TERRACE, 243), podium);
    else {
      const holes = [46, 60.4, 75, 88.6, 103.2],
        lo = 0.4,
        hi = 7.8;
      quad4(out, 'stone', P(33, FOOT, 243), P(foot, FOOT, 243), P(outer(lo), lo, 243), P(33, lo, 243), podium);
      quad4(out, 'stone', P(33, hi, 243), P(outer(hi), hi, 243), P(121, TERRACE, 243), P(33, TERRACE, 243), podium);
      let from = 33;
      for (const c of [...holes, null]) {
        const l = c === null ? null : c - 3.3;
        if (l === null) quad4(out, 'stone', P(from, lo, 243), P(outer(lo), lo, 243), P(outer(hi), hi, 243), P(from, hi, 243), podium);
        else quad4(out, 'stone', P(from, lo, 243), P(l, lo, 243), P(l, hi, 243), P(from, hi, 243), podium);
        if (c === null) continue;
        const r = c + 3.3,
          d = 240.4;
        quad4(out, 'glass', P(l, lo, d), P(r, lo, d), P(r, 5.6, d), P(l, 5.6, d), panes[2]);
        quad4(out, 'stone', P(l, 5.6, d), P(r, 5.6, d), P(r, hi, d), P(l, hi, d), concrete);
        for (const e of [l, r]) quad4(out, 'stone', P(e, lo, d), P(e, lo, 243), P(e, hi, 243), P(e, hi, d), podium);
        quad4(out, 'stone', P(l, hi, d), P(r, hi, d), P(r, hi, 243), P(l, hi, 243), soffit);
        quad4(out, 'stone', P(l, lo, d), P(r, lo, d), P(r, lo, 243), P(l, lo, 243), paving);
        from = r;
      }
    }
    // Two piers with a glass bay between them, and the side of the end block.
    for (const [a, b] of [
      [33.3, 41],
      [73.5, 82],
    ]) {
      const [lo, hi] = t > 0 ? [a, b] : [-b, -a];
      box('stone', [lo, TERRACE, a > 60 ? 236 : 229], [hi, UNDER, 243], pier, { bottom: false });
    }
    glazing(out, rank, (u, y, d) => P(u, y, 241 + d), 41, 73.5, TERRACE, UNDER, 6, 3);
    const flank = (u, y, d) => P(82 - 1.5 + d, y, u);
    glazing(out, rank, flank, 205, 236, TERRACE, UNDER, 5, 3);
  }
  // Deck over the ground-floor entrance, its named edge and the glass behind the terrace.
  box('stone', [-33, 8.4, 205], [33, TERRACE, 236], podium);
  face('glass', -33, 33, FOOT, 8.4, 222.6, panes[2]);
  glazing(out, rank, (u, y, d) => p(u, y, 229 + d), -33.3, 33.3, TERRACE, UNDER, 12, 4);
  if (rank === 0) return;
  for (const x of [-22, -7.5, 7.5, 22]) box('stone', [x - 0.8, FOOT, 231.5], [x + 0.8, 8.4, 233.1], pier, { bottom: false });
  if (rank === 2) name(out, (u, y, d) => p(u, y, 236 + d));
}
/** A glass field with upright and level bars; the pale ones stand proud. */
function glazing(out, rank, at, a, b, y0, y1, columns, rows) {
  if (rank < 2) {
    quad4(out, 'glass', at(a, y0, 0), at(b, y0, 0), at(b, y1, 0), at(a, y1, 0), panes[0]);
    if (rank === 0) return;
  } else
    for (let i = 0; i < columns; i++) {
      const l = a + ((b - a) * i) / columns,
        r = a + ((b - a) * (i + 1)) / columns;
      quad4(out, 'glass', at(l, y0, 0), at(r, y0, 0), at(r, y1, 0), at(l, y1, 0), panes[(i * 2 + columns) % 3]);
    }
  const n = rank === 2 ? columns : Math.ceil(columns / 3);
  for (let i = 1; i < n; i++) {
    const u = a + ((b - a) * i) / n;
    quad4(out, 'trim', at(u - 0.14, y0, 0.06), at(u + 0.14, y0, 0.06), at(u + 0.14, y1, 0.06), at(u - 0.14, y1, 0.06), mullion);
  }
  if (rank === 2)
    for (let j = 1; j < rows; j++) {
      const y = y0 + ((y1 - y0) * j) / rows;
      quad4(out, 'trim', at(a, y - 0.12, 0.12), at(b, y - 0.12, 0.12), at(b, y + 0.12, 0.12), at(a, y + 0.12, 0.12), mullion);
    }
}

/** Middle lines of mapped platforms, so that no column stands on a track; the last two are the outer edges. */
const ROWS = [-185.8, -138.8, -96, -51.3, -8.2, 34, 90.9, 132.3, 185.8];
/** Hall over the tracks and the backs of the two end blocks; ground and tracks between are the map's. */
function hall(out, rank) {
  abox(out, 'stone', [-80, 16.5, -207], [80, UNDER + 0.2, 207], concrete);
  for (const s of [1, -1]) {
    const [a, b] = [s * 205, s * 222].sort((q, r) => q - r);
    abox(out, 'stone', [-79, FOOT, a], [79, TERRACE - 0.1, b], concrete, { bottom: false });
  }
  if (rank === 0) return;
  for (const x of rank === 2 ? [-60, -20, 20, 60] : [-60, 60])
    ROWS.forEach((z, i) => {
      if (rank === 2 || i % 2 === 0) abox(out, 'stone', [x - 0.9, FOOT, z - 0.9], [x + 0.9, 16.6, z + 0.9], concrete, { bottom: false });
    });
}

/** Folded canopies over the platforms: dark to the south, pale to the north, on slim columns. */
function canopies(out, rank) {
  const count = 8,
    Z = 187,
    LOW = 23.8,
    HIGH = 26.6,
    step = (2 * Z) / count;
  for (const s of [1, -1]) {
    const tones = s > 0 ? slate : pale,
      a = s * 82,
      b = s * 225.4;
    const folds = [];
    if (rank === 0) folds.push([-Z, 25.2], [Z, 25.2]);
    else
      for (let i = 0; i < count; i++) {
        if (i === 0) folds.push([-Z, LOW]);
        folds.push([-Z + (i + 0.5) * step, HIGH], [-Z + (i + 1) * step, LOW]);
      }
    for (let i = 0; i + 1 < folds.length; i++) {
      const [z0, y0] = folds[i],
        [z1, y1] = folds[i + 1],
        d = 0.9;
      quad4(out, 'roof', [a, y0, z0], [b, y0, z0], [b, y1, z1], [a, y1, z1], tones[i % 2]);
      quad4(out, 'trim', [a, y0 - d, z0], [b, y0 - d, z0], [b, y1 - d, z1], [a, y1 - d, z1], concrete);
      quad4(out, 'trim', [b, y0 - d, z0], [b, y1 - d, z1], [b, y1, z1], [b, y0, z0], edge);
      if (rank === 2 && y0 > y1) quad4(out, 'trim', [a, y0 + 0.05, z0], [b, y0 + 0.05, z0], [b, y0 - 0.12, z0 + 1.4], [a, y0 - 0.12, z0 + 1.4], edge);
    }
    // Deep fascia at the two ends of the row, above the approach roads.
    for (const e of [-Z, Z]) {
      const y = rank === 0 ? 25.2 : LOW,
        [z0, z1] = [e, e + Math.sign(e) * 0.7].sort((q, r) => q - r),
        [x0, x1] = [a, b].sort((q, r) => q - r);
      abox(out, 'trim', [x0, y - 2.3, z0], [x1, y + 0.1, z1], edge);
    }
    if (rank === 0) continue;
    const xs = rank === 2 ? [112, 141, 170, 199, 222] : [141, 222];
    for (const x of xs)
      ROWS.forEach((z, i) => {
        if (rank === 1 && i % 2) return;
        const part = Math.abs((((z + Z) / step) % 1) - 0.5) * 2,
          top = HIGH + (LOW - HIGH) * part - 0.7;
        abox(out, 'stone', [s * x - 0.6, FOOT, z - 0.6], [s * x + 0.6, top, z + 0.6], concrete, { bottom: false });
      });
  }
}

/** Four red characters over each roof edge, as strokes on a 10 by 10 grid. */
const STROKES = [
  '0.8 8.7 2 7.1|4.8 8.7 3.9 7.1|0.4 6.9 5.2 6.9|0.6 5 5.3 5|3.1 7.1 3 4.7|3 4.7 1 1.1|3.1 4.7 5.4 1.4|6.1 8.8 9.3 8.8|9.3 8.8 8 6.4|8 6.4 9.4 4.4|9.4 4.4 8 3.7|6.1 8.8 6.1 0.8',
  '1 6.5 0.4 4.1|2.7 8.9 2.5 4.2|2.5 4.2 1.1 0.6|4.2 6.5 4.7 4.6|5.7 8.8 5.7 1.4|7.1 6.5 7.6 4.6|8.8 9 8.8 0.8',
  '0.5 8 9.5 8|4.8 9.2 4.8 0.6|1.6 6.6 8.2 6.6|1.6 3.9 8.2 3.9|1.6 5.3 8.2 5.3|1.6 6.6 1.6 3.9|8.2 6.6 8.2 3.9|4.6 3.8 1 0.9|5 3.8 9 0.9',
  '0.5 7.8 4.2 7.8|2.1 9.5 2.7 8|1.2 6.8 1.8 3.6|3.7 6.9 3.1 3|0.5 2.9 4.2 3.6|6.4 9.6 6.4 5.5|6.4 7.6 9.2 7.6|5.2 5.5 8.8 5.5|5.2 5.5 5.2 1|8.8 5.5 8.8 1|5.2 1.3 8.8 1.3',
].map((glyph) => glyph.split('|').map((stroke) => stroke.split(' ').map(Number)));
function letters(out, s) {
  STROKES.forEach((strokes, i) => {
    const left = -17.6 + i * 10.1,
      point = (x, y) => [s * (left + x * 0.48), TOP + 1 + y * 0.56, s * 250];
    for (const [x, y, u, v] of strokes) beam(out, 'trim', point(x, y), point(u, v), 0.42, 0.3, red);
    for (const x of [2, 8]) beam(out, 'trim', [s * (left + x * 0.48), TOP - 0.1, s * 249.7], [s * (left + x * 0.48), TOP + 5, s * 249.7], 0.16, 0.16, gutter);
  });
}
/** The English name on the deck's edge, in a 3 by 5 cell alphabet. */
const CELLS = {
  A: '75755',
  E: '74747',
  G: '74557',
  H: '55755',
  I: '22222',
  L: '44447',
  N: '57755',
  O: '75557',
  R: '75765',
  S: '74717',
  T: '72222',
  U: '55557',
  W: '55775',
  Y: '55222',
  Z: '71247',
};
function name(out, at) {
  const text = 'ZHENGZHOU EAST RAILWAY STATION',
    cell = 0.38,
    pitch = 1.5,
    x0 = (-text.length * pitch) / 2;
  for (let i = 0; i < text.length; i++) {
    const rows = CELLS[text[i]];
    if (!rows) continue;
    for (let j = 0; j < 5; j++) {
      const bits = Number(rows[j]),
        y = 9.6 + (4 - j) * cell;
      for (let k = 0; k < 3; k++) {
        if (!(bits & (4 >> k))) continue;
        let n = k;
        while (n + 1 < 3 && bits & (4 >> (n + 1))) n++;
        const u = x0 + i * pitch + k * cell,
          w = (n - k + 1) * cell;
        quad4(out, 'trim', at(u, y, 0.05), at(u + w, y, 0.05), at(u + w, y + cell, 0.05), at(u, y + cell, 0.05), brown);
        k = n;
      }
    }
  }
}

function station(out, rank) {
  highRoof(out, rank);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) wing(out, rank, sx, sz);
  for (const s of [1, -1]) front(out, rank, s);
  hall(out, rank);
  canopies(out, rank);
}
export const buildModel = layered(outward((out) => station(out, 2), { maxTriangles: 16000 }));
export const buildDistrict = layered(outward((out) => station(out, 1), { maxTriangles: 4000 }));
export const buildSkyline = layered(outward((out) => station(out, 0), { maxTriangles: 1000 }));
