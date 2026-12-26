/**
 * Intuit Dome: a flattened oval shell in a net of big triangles, open on the northwest where the
 * red steel stands bare over the main entrance; on top a roof with dark solar panels in a pinwheel
 * and a blue disc with the arena's name. Local +Z points west, +X south.
 * Measures: reference-rights/open-review.md.
 */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.82 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.54, metallic: 0.3 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark glazing, blue disc and letters',
    roughness: 0.4,
    metallic: 0.1,
  },
  solar: { slot: 'roof', localRef: 'palette:#ffffff', name: 'Solar cells', roughness: 0.5 },
  film: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Translucent shell panels',
    roughness: 0.55,
    metallic: 0.05,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.78],
    doubleSided: true,
  },
};
const panel = ['c3c5c3', 'cbccc9', 'bdc0bf', 'c8c8c3', 'b8bcbc', 'cfd0cc'].map(rgb);
const clear = ['939ca3', '8a949c'].map(rgb);
const silver = rgb('dfe1df');
const seam = rgb('a9aeae');
const red = rgb('b8322f');
const innerRed = rgb('a03330');
const deck = rgb('d2cfc6');
const white = rgb('efefea');
const gray = rgb('b3b4b0');
const dark = rgb('333b41');
const shade = rgb('4b5054');
const disc = rgb('2f7fc9');
const letterBlue = rgb('68aee6');
const led = rgb('2c62c4');
const cells = rgb('24292f');
const mullion = rgb('7d868a');

const tau = Math.PI * 2;
const mix = (a, b, f) => a + (b - a) * f;
const minus = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a) => {
  const l = Math.sqrt(dot(a, a));
  return a.map((v) => v / l);
};

// The shell: foot, widest ring (mapped outline) and the edge of the roof, which lies further south
// and east than the middle of the outline and is turned a little. Above the widest ring every
// section is a quarter of an ellipse.
const foot = { y: 4, share: 0.91 };
const wide = { y: 16, z: -3, halfX: 67.5, halfZ: 114 };
const top = { y: 44.6, x: 14, z: -12.6, halfX: 53.7, halfZ: 64.6, turn: (-9 * Math.PI) / 180 };
function shellPoint(theta, p) {
  const s = Math.sin(theta);
  const c = Math.cos(theta);
  if (p < 0.25) {
    const f = 1 - p / 0.25;
    const share = 1 - (1 - foot.share) * f * f;
    return [wide.halfX * share * s, mix(wide.y, foot.y, f), wide.z + wide.halfZ * share * c];
  }
  const a = ((p - 0.25) / 0.75) * (Math.PI / 2);
  const k = 1 - Math.cos(a);
  const x = mix(wide.halfX, top.halfX, k) * s;
  const z = mix(wide.halfZ, top.halfZ, k) * c;
  const turn = top.turn * k;
  return [
    top.x * k + z * Math.sin(turn) + x * Math.cos(turn),
    mix(wide.y, top.y, Math.sin(a)),
    mix(wide.z, top.z, k) + z * Math.cos(turn) - x * Math.sin(turn),
  ];
}

// The net: columns stand at even distances round the widest ring, rows follow the slope.
const columns = 64;
const rowLength = 8.8;
const samples = 48;
const ringAngle = (() => {
  const n = 1440;
  const at = (i) => [wide.halfX * Math.sin((i / n) * tau), wide.halfZ * Math.cos((i / n) * tau)];
  const run = [0];
  for (let i = 1; i <= n; i++) {
    const [a, b] = [at(i - 1), at(i)];
    run.push(run[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  return (u) => {
    const turns = Math.floor(u / columns);
    const s = (u / columns - turns) * run[n];
    let lo = 0;
    let hi = n;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (run[m] <= s) lo = m;
      else hi = m;
    }
    return ((lo + (s - run[lo]) / (run[hi] - run[lo])) / n + turns) * tau;
  };
})();
const profiles = new Map();
/** Points up the shell at column `u`, with the length passed so far. */
function profile(u) {
  let found = profiles.get(u);
  if (!found) {
    const theta = ringAngle(u);
    const points = Array.from({ length: samples + 1 }, (_, i) => shellPoint(theta, i / samples));
    const run = [0];
    for (let i = 1; i <= samples; i++) run.push(run[i - 1] + Math.hypot(...minus(points[i], points[i - 1])));
    found = { points, run, rows: run[samples] / rowLength };
    profiles.set(u, found);
  }
  return found;
}
const wrap = (u) => ((u % columns) + columns) % columns;
const rowsAt = (u) => {
  const i = Math.floor(u);
  return mix(profile(wrap(i)).rows, profile(wrap(i + 1)).rows, u - i);
};
/** The point of the shell at column `u` and row `v`. */
function shell(u, v) {
  const { points, run } = profile(wrap(u));
  const s = (v / rowsAt(u)) * run[samples];
  if (s <= 0) return points[0];
  if (s >= run[samples]) return points[samples];
  let i = 0;
  while (run[i + 1] < s) i++;
  const f = (s - run[i]) / (run[i + 1] - run[i]);
  return points[i].map((n, axis) => mix(n, points[i + 1][axis], f));
}
function outside(u, v) {
  const across = minus(shell(u + 0.2, v), shell(u - 0.2, v));
  const n = rowsAt(u);
  const up = minus(shell(u, Math.min(n, v + 0.2)), shell(u, Math.max(0, v - 0.2)));
  const normal = unit(cross(up, across));
  const p = shell(u, v);
  return dot(normal, [p[0] - top.x, 12, p[2] - top.z]) < 0 ? normal.map((c) => -c) : normal;
}
const lift = (u, v, by) => {
  const n = outside(u, v);
  return shell(u, v).map((c, i) => c + n[i] * by);
};

// Slope of the second family of ribs, rows a column, from the west over south, east and north.
const slopes = [-0.1, -0.35, -0.55, -0.8, -0.9, -0.5, 0, 0, -0.1];
const phase = (() => {
  const slope = (u) => {
    const t = (ringAngle(u) / tau) * 8;
    const i = Math.min(7, Math.floor(t));
    return mix(slopes[i], slopes[i + 1], t - i);
  };
  const raw = Array.from({ length: columns }, (_, i) => slope(i + 0.5));
  const sum = raw.reduce((a, b) => a + b, 0);
  const whole = Math.round(sum);
  const run = [0];
  for (const value of raw) run.push(run.at(-1) + (value * whole) / sum);
  const level = run[56];
  return run.map((value) => value - level);
})();
// The opening: strips of the net between ribs that rise to the south, from its foot in the
// northwest up to the roof in the west.
const lower = 57;
const isOpen = (i, j, half) => {
  const strip = j - (i - lower) - (half ? 0 : 1);
  if (i < lower - 3 || i > lower + 6) return false;
  return strip >= 0 && strip < (i < lower + 2 ? 3 : 2);
};

const flatUv = [
  [0, 0],
  [1, 0],
  [1, 1],
];
/** A flat convex polygon, turned so that it looks along `toward`. */
function face(out, slot, points, tint, toward) {
  let area = [0, 0, 0];
  for (let i = 1; i < points.length - 1; i++) {
    const n = cross(minus(points[i], points[0]), minus(points[i + 1], points[0]));
    area = area.map((c, axis) => c + n[axis]);
  }
  const p = dot(area, toward) < 0 ? [...points].reverse() : points;
  for (let i = 1; i < p.length - 1; i++) {
    const t = [p[0], p[i], p[i + 1]];
    const n = cross(minus(t[1], t[0]), minus(t[2], t[0]));
    if (dot(n, n) < 1e-6) continue;
    out.addTriangle(slot, 'palette:#ffffff', t, normalFor(...t), flatUv, tint);
  }
}

/** Keep the part of a polygon in net coordinates where `inside` is positive. */
function clip(polygon, inside) {
  const kept = [];
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const [da, db] = [inside(a), inside(b)];
    if (da >= 0) kept.push(a);
    if (da * db < 0) {
      const f = da / (da - db);
      kept.push([mix(a[0], b[0], f), mix(a[1], b[1], f)]);
    }
  }
  return kept;
}
const onShell = (polygon) => clip(clip(polygon, ([, v]) => v), ([u, v]) => rowsAt(u) - v);
/** The part of a rib between foot and roof, or nothing. */
function onShellLine([a, b], least) {
  let from = 0;
  let to = 1;
  for (const inside of [([, v]) => v, ([u, v]) => rowsAt(u) - v]) {
    const [da, db] = [inside(a), inside(b)];
    if (da < 0 && db < 0) return;
    const f = da / (da - db);
    if (da < 0) from = Math.max(from, f);
    if (db < 0) to = Math.min(to, f);
  }
  if (to - from < least) return;
  const at = (f) => [mix(a[0], b[0], f), mix(a[1], b[1], f)];
  return [at(from), at(to)];
}

/** A rib on the shell: a silver cap, and the red tube behind it. */
function rib(out, tier, line, width, { cap = true, tube = false, bare = false }) {
  const kept = onShellLine(line, tier > 1 ? 0.08 : 0.4);
  if (!kept) return;
  const [a, b] = kept;
  const normals = [outside(...a), outside(...b)];
  const [p, q] = [shell(...a), shell(...b)];
  const along = unit(minus(q, p));
  const side = normals.map((n) => unit(cross(along, n)));
  const at = (end, across, up) =>
    [p, q][end].map((c, i) => c + side[end][i] * across * width + normals[end][i] * up);
  if (cap) {
    const high = tier > 1 ? 0.3 : 0.22;
    face(out, 'steel', [at(0, -0.5, high), at(1, -0.5, high), at(1, 0.5, high), at(0, 0.5, high)], silver, normals[0]);
    if (tier > 1)
      for (const s of [-0.5, 0.5])
        face(
          out,
          'steel',
          [at(0, s, -0.05), at(1, s, -0.05), at(1, s, high), at(0, s, high)],
          silver,
          side[0].map((c) => c * s),
        );
  }
  if (bare) {
    if (tier > 1) beam(out, 'steel', at(0, 0, -0.35), at(1, 0, -0.35), 0.72, 0.72, red);
    else face(out, 'steel', [at(0, -0.8, 0), at(1, -0.8, 0), at(1, 0.8, 0), at(0, 0.8, 0)], red, normals[0]);
  } else if (tube) {
    const low = [at(0, 0, -1), at(1, 0, -1)];
    for (const s of [-0.75, 0.75])
      face(
        out,
        'steel',
        [at(0, s, -0.3), at(1, s, -0.3), low[1], low[0]],
        innerRed,
        side[0].map((c, i) => c * s - normals[0][i] * 0.4),
      );
    face(out, 'steel', [at(0, -0.75, -0.3), at(1, -0.75, -0.3), at(1, 0.75, -0.3), at(0, 0.75, -0.3)], innerRed, normals[0]);
  }
}

function net(out, tier) {
  const slot = tier > 1 ? 'film' : 'membrane';
  const ribs = [0, 0.62, 0.5, 0.46][tier];
  for (let i = 0; i < columns; i++) {
    const [left, right] = [phase[i], phase[i + 1]];
    const most = Math.max(rowsAt(i), rowsAt(i + 1));
    const angle = ((ringAngle(i + 0.5) / tau) * 360) % 360;
    // In the east the upright ribs are the strong ones and the slanting ones fade.
    const upright = angle > 120 && angle < 235;
    for (let j = Math.floor(-Math.max(left, right)) - 1; j + Math.min(left, right) < most; j++) {
      const a = [i, j + left];
      const b = [i + 1, j + right];
      const c = [i + 1, j + 1 + right];
      const d = [i, j + 1 + left];
      const open = [isOpen(i, j, false), isOpen(i, j, true)];
      for (const [half, corners] of [
        [0, [a, b, c]],
        [1, [a, c, d]],
      ]) {
        if (open[half]) continue;
        const polygon = onShell(corners);
        if (polygon.length < 3) continue;
        const u = polygon.reduce((s, p) => s + p[0], 0) / polygon.length;
        const v = polygon.reduce((s, p) => s + p[1], 0) / polygon.length;
        const reach = angle > 345 ? 2.4 : angle < 85 ? 2.4 * (1 - angle / 85) : 0;
        const tint =
          rowsAt(u) - v < reach
            ? clear[(i + half) % 2]
            : panel[(((i * 5 + j * 3 + half * 2) % 6) + 6) % 6];
        face(out, slot, polygon.map((p) => shell(...p)), tint, outside(u, v));
      }
      const below = isOpen(i, j - 1, true);
      const before = i ? isOpen(i - 1, j, false) : false;
      rib(out, tier, [a, c], ribs, {
        cap: !(open[0] && open[1]),
        tube: tier > 2,
        bare: open[0] || open[1],
      });
      if (tier > 1 || !upright || open[0] || below)
        rib(out, tier, [a, b], upright ? ribs * 0.5 : ribs * 0.85, {
          cap: !(open[0] && below),
          tube: tier > 2 && !upright,
          bare: open[0] || below,
        });
      if (tier > 1 || upright || open[1] || before)
        rib(out, tier, [a, d], upright ? ribs : ribs * 0.32, {
          cap: !(open[1] && before),
          tube: tier > 2 && upright,
          bare: open[1] || before,
        });
    }
    // The lower edge and the raking legs under it.
    const edge = i >= lower - 3 && i < lower;
    if (tier > 1 || edge) rib(out, tier, [[i, 0.001], [i + 1, 0.001]], ribs * 1.1, { cap: !edge, tube: tier > 2, bare: edge });
    if (tier > 1) {
      const [x, y, z] = shell(i, 0);
      const theta = ringAngle(i - 0.8);
      const ground = (t) => [wide.halfX * 0.875 * Math.sin(t), -1.4, wide.z + wide.halfZ * 0.875 * Math.cos(t)];
      beam(out, 'steel', ground(theta), [x, y - 0.2, z], 0.5, 0.5, red);
      if (tier > 2) beam(out, 'steel', ground(ringAngle(i)), [x, y - 0.2, z], 0.45, 0.45, red);
    }
  }
}

/** The building behind the shell: wall with dark glazing at the entrance and at the practice court. */
function inside(out, tier) {
  const n = [16, 32, 64, 64][tier];
  const share = 0.845;
  const at = (u, y, s = share) => {
    const t = ringAngle((u * columns) / n);
    return [wide.halfX * s * Math.sin(t), y, wide.z + wide.halfZ * s * Math.cos(t)];
  };
  const away = (u) => {
    const p = at(u, 0);
    return [p[0], 0, p[2]];
  };
  const wall = (i, y0, y1, tint, slot = 'wall', s = share) =>
    face(out, slot, [at(i, y0, s), at(i + 1, y0, s), at(i + 1, y1, s), at(i, y1, s)], tint, away(i + 0.5));
  for (let i = 0; i < n; i++) {
    const column = ((i + 0.5) * columns) / n;
    const lobby = column > lower - 6 && column < lower + 2;
    if (lobby && tier) {
      wall(i, -1.5, 0.2, gray);
      wall(i, 0.2, 8.4, dark, 'glass');
      wall(i, 8.4, 11.4, led, 'glass');
      wall(i, 11.4, 31, gray);
      if (tier > 1)
        for (const k of [0, 0.25, 0.5, 0.75])
          beam(out, 'steel', at(i + k, 0.2, share + 0.002), at(i + k, 8.4, share + 0.002), 0.16, 0.2, mullion);
    } else if (tier > 1) {
      wall(i, -1.5, 14, gray);
      wall(i, 14, 19, shade, 'glass');
      wall(i, 19, 31, gray);
    } else wall(i, -1.5, 31, gray);
  }
  // Above the wall a dark slope closes the space up to the edge of the roof.
  for (let i = 0; i < n; i++) {
    const under = (k) => {
      const u = (k * columns) / n;
      const p = shell(u, rowsAt(u));
      return [mix(top.x, p[0], 0.96), 44.4, mix(top.z, p[2], 0.96)];
    };
    face(out, 'wall', [at(i, 31), at(i + 1, 31), under(i + 1), under(i)], shade, [away(i + 0.5)[0], 30, away(i + 0.5)[2]]);
  }
  if (!tier) return;
  // Practice court: a low glazed hall under the edge of the shell in the west.
  const court = [-2.6, -1.2, 0.2, 1.6, 3, 4.4, 5.8].map((u, i, all) => {
    const t = ringAngle(u);
    const reach = i % (all.length - 1) ? 0.93 : 0.86;
    return [wide.halfX * reach * Math.sin(t), wide.z + wide.halfZ * reach * Math.cos(t)];
  });
  for (let i = 1; i < court.length; i++) {
    const [a, b] = [court[i - 1], court[i]];
    const toward = [b[1] - a[1], 0, a[0] - b[0]].map((c) => -c);
    const quad = (y0, y1) => [
      [a[0], y0, a[1]],
      [b[0], y0, b[1]],
      [b[0], y1, b[1]],
      [a[0], y1, a[1]],
    ];
    face(out, 'wall', quad(-1.5, 0.3), gray, toward);
    face(out, 'glass', quad(0.3, 3.9), dark, toward);
    face(out, 'wall', quad(3.9, 4.3), gray, toward);
    if (tier > 1)
      for (let k = 0; k < 4; k++) {
        const [x, z] = [mix(a[0], b[0], k / 4), mix(a[1], b[1], k / 4)];
        beam(out, 'steel', [x, 0.3, z], [x, 3.9, z], 0.16, 0.24, mullion);
      }
  }
  face(out, 'membrane', court.map(([x, z]) => [x, 4.3, z]), deck, [0, 1, 0]);
}

const badge = { x: 6, z: -16, radius: 22, rim: 24 };
/** Distance from the middle of the disc to the edge of the roof. */
function roofReach(angle) {
  const [dx, dz] = [Math.sin(angle), Math.cos(angle)];
  let lo = 20;
  let hi = 110;
  for (let i = 0; i < 24; i++) {
    const r = (lo + hi) / 2;
    const [x, z] = [badge.x + dx * r - top.x, badge.z + dz * r - top.z];
    const c = Math.cos(top.turn);
    const s = Math.sin(top.turn);
    const across = (x * c - z * s) / top.halfX;
    const length = (z * c + x * s) / top.halfZ;
    if (across * across + length * length < 1) lo = r;
    else hi = r;
  }
  return lo;
}

function roof(out, tier) {
  const up = [0, 1, 0];
  const n = [20, 32, 64, 64][tier];
  const edge = Array.from({ length: n }, (_, i) => {
    const u = (i * columns) / n;
    return shell(u, rowsAt(u));
  });
  face(out, 'membrane', edge, deck, up);
  if (tier) {
    for (let i = 0; i < n; i++) {
      const [a, b] = [edge[i], edge[(i + 1) % n]];
      const shift = ([x, y, z], r, h) => {
        const l = Math.hypot(x - top.x, z - top.z);
        return [x + ((x - top.x) / l) * r, y + h, z + ((z - top.z) / l) * r];
      };
      const toward = [a[0] - top.x, 0, a[2] - top.z];
      face(out, 'steel', [shift(a, 0.3, -0.3), shift(b, 0.3, -0.3), shift(b, 0.3, 0.7), shift(a, 0.3, 0.7)], silver, toward);
      face(out, 'steel', [shift(a, 0.3, 0.7), shift(b, 0.3, 0.7), shift(b, -0.5, 0.7), shift(a, -0.5, 0.7)], silver, up);
      if (tier > 1) face(out, 'steel', [shift(a, -0.5, 0.7), shift(b, -0.5, 0.7), shift(b, -0.5, 0), shift(a, -0.5, 0)], silver, toward.map((c) => -c));
    }
  }
  const round = [16, 24, 48, 64][tier];
  const ring = (r, y) =>
    Array.from({ length: round }, (_, i) => {
      const a = (i / round) * tau;
      return [badge.x + Math.sin(a) * r, y, badge.z + Math.cos(a) * r];
    });
  const band = (a, b, tint, toward) => {
    for (let i = 0; i < round; i++) {
      const k = (i + 1) % round;
      const from = [a[i][0] - badge.x, 0, a[i][2] - badge.z];
      face(out, 'wall', [a[i], a[k], b[k], b[i]], tint, toward ? from.map((c) => c * toward) : up);
    }
  };
  band(ring(badge.rim, top.y), ring(badge.rim, 45.72), white, 1);
  band(ring(badge.rim, 45.72), ring(badge.radius, 45.72), white, 0);
  band(ring(badge.radius, 45.72), ring(badge.radius, 44.9), white, -1);
  face(out, 'glass', ring(badge.radius, 44.9), disc, up);
  // Solar panels in curved arms; a bare strip on the south.
  const arms = 40;
  const steps = [1, 3, 8, 8][tier];
  const sweep = (46 * Math.PI) / 180;
  for (let arm = 0; arm < arms; arm++) {
    const start = (arm / arms) * tau;
    if (arm === 10 || arm === 11) continue;
    const spot = (f) => {
      const angle = start - sweep * f;
      const r = mix(badge.rim + 2.4, roofReach(angle) - 2.2, f);
      return [badge.x + Math.sin(angle) * r, badge.z + Math.cos(angle) * r];
    };
    for (let k = 0; k < steps; k++) {
      const [f0, f1] = [(k + 0.1) / steps, (k + 0.9) / steps];
      const [a, b] = [spot(f0), spot(f1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const wideHere = 3.1 + 0.9 * ((f0 + f1) / 2);
      const [sx, sz] = [(-(b[1] - a[1]) / l) * (wideHere / 2), ((b[0] - a[0]) / l) * (wideHere / 2)];
      const corners = (y) => [
        [a[0] - sx, y, a[1] - sz],
        [b[0] - sx, y, b[1] - sz],
        [b[0] + sx, y, b[1] + sz],
        [a[0] + sx, y, a[1] + sz],
      ];
      const high = corners(45.35);
      face(out, 'solar', high, cells, up);
      if (tier < 3) continue;
      const low = corners(44.55);
      const middle = high.reduce((s, p) => s.map((c, i) => c + p[i] / 4), [0, 0, 0]);
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        const toward = [(high[i][0] + high[j][0]) / 2 - middle[0], 0, (high[i][2] + high[j][2]) / 2 - middle[2]];
        face(out, 'solar', [low[i], low[j], high[j], high[i]], shade, toward);
      }
    }
  }
}

// Block letters, one unit high, as strokes along their middle line. `n` and `e` have the rounded
// form of the arena's own lettering, and the O is split at both sides.
const arc = (cx, cy, rx, ry, from, to, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (mix(from, to, i / n) * Math.PI) / 180;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
const stroke = 0.17;
const h = stroke / 2;
const glyphs = {
  I: { width: 0.17, strokes: [[[h, 0], [h, 1]]] },
  n: { width: 0.78, strokes: [[[h, 0], ...arc(0.39, 0.61, 0.305, 0.305, 180, 0, 6), [0.78 - h, 0]]] },
  T: {
    width: 0.78,
    strokes: [
      [[0, 1 - h], [0.78, 1 - h]],
      [[0.39, 0], [0.39, 1 - stroke]],
    ],
  },
  U: { width: 0.78, strokes: [[[h, 1], ...arc(0.39, 0.39, 0.305, 0.305, 180, 360, 6), [0.78 - h, 1]]] },
  D: { width: 0.86, strokes: [[[h, 0], [h, 1]], [[stroke, h], ...arc(0.36, 0.5, 0.415, 0.415, -90, 90, 7), [stroke, 1 - h]]] },
  O: {
    width: 1,
    strokes: [arc(0.5, 0.5, 0.415, 0.415, 14, 166, 8), arc(0.5, 0.5, 0.415, 0.415, 194, 346, 8)],
  },
  M: {
    width: 1.02,
    strokes: [
      [[h, 0], [h, 1]],
      [[stroke * 1.05, 0.9], [0.51, 0.2], [1.02 - stroke * 1.05, 0.9]],
      [[1.02 - h, 0], [1.02 - h, 1]],
    ],
  },
  e: {
    width: 0.96,
    strokes: [
      [[0.17, 0.5], [0.79, 0.5]],
      arc(0.48, 0.5, 0.395, 0.415, 0, 322, 13),
    ],
  },
};
/** Quads of a stroke with mitered joints: [left of start, left of end, right of end, right of start]. */
function strokeQuads(points) {
  const sides = points.map((p, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const before = i ? [p[0] - a[0], p[1] - a[1]] : [b[0] - p[0], b[1] - p[1]];
    const after = i < points.length - 1 ? [b[0] - p[0], b[1] - p[1]] : before;
    const n = [before, after].map(([x, y]) => {
      const l = Math.hypot(x, y);
      return [-y / l, x / l];
    });
    const sum = [n[0][0] + n[1][0], n[0][1] + n[1][1]];
    const scale = (2 / (sum[0] ** 2 + sum[1] ** 2)) * h;
    return [
      [p[0] + sum[0] * scale, p[1] + sum[1] * scale],
      [p[0] - sum[0] * scale, p[1] - sum[1] * scale],
    ];
  });
  return sides.slice(1).map((b, i) => [sides[i][0], b[0], b[1], sides[i][1]]);
}
/** Draw a word; `frame(x)` gives origin, right, up and outward of the letter whose middle is at x. */
function word(out, tier, text, size, gap, frame, tint, depth) {
  let x = 0;
  for (const name of text) {
    if (name === ' ') {
      x += 0.42 * size;
      continue;
    }
    const { width, strokes } = glyphs[name];
    const middle = x + (width * size) / 2;
    const { origin, right, up, outward } = frame(middle);
    const at = ([a, b], d) =>
      origin.map((c, i) => c + right[i] * (a - width / 2) * size + up[i] * b * size + outward[i] * d);
    for (const points of strokes)
      for (const quad of strokeQuads(points)) {
        face(out, 'glass', quad.map((p) => at(p, depth)), tint, outward);
        if (tier < 3) continue;
        for (const [a, b, sign] of [
          [quad[0], quad[1], 1],
          [quad[3], quad[2], -1],
        ]) {
          const across = [-(b[1] - a[1]) * sign, (b[0] - a[0]) * sign];
          const toward = right.map((c, i) => c * across[0] + up[i] * across[1]);
          face(out, 'glass', [at(a, 0), at(b, 0), at(b, depth), at(a, depth)], tint.map((c) => c * 0.8), toward);
        }
      }
    x += (width + gap) * size;
  }
}
const wordLength = (text, gap) =>
  [...text].reduce((s, name) => s + (name === ' ' ? 0.42 : glyphs[name].width + gap), -gap);

function signs(out, tier) {
  const text = 'InTUIT DOMe';
  const size = 3.7;
  const spacing = (tau * Math.sqrt((wide.halfX ** 2 + wide.halfZ ** 2) / 2)) / columns;
  const start = lower - 2.45 - (wordLength(text, 0.17) * size) / spacing;
  word(
    out,
    tier,
    text,
    size,
    0.17,
    (x) => {
      const u = start + x / spacing;
      const outward = outside(u, 1.5);
      const right = unit(minus(shell(u + 0.3, 1.5), shell(u - 0.3, 1.5)));
      return { origin: lift(u, 1.27, 0.75), right, up: unit(cross(outward, right)).map((c) => (cross(outward, right)[1] < 0 ? -c : c)), outward };
    },
    letterBlue,
    0.45,
  );
  // On the disc the name reads from the north, turned a little to the south of west.
  const turn = (7 * Math.PI) / 180;
  const right = [Math.sin(turn), 0, Math.cos(turn)];
  const up = [Math.cos(turn), 0, -Math.sin(turn)];
  for (const [line, offset] of [
    ['InTUIT', 0.7],
    ['DOMe', -7.9],
  ]) {
    const gap = line === 'DOMe' ? 0.2 : 0.24;
    const high = 7;
    const stretch = 34.5 / (wordLength(line, gap) * high);
    const half = (wordLength(line, gap) * high) / 2;
    const middle = [badge.x + 0.6, 44.9, badge.z];
    word(
      out,
      tier,
      line,
      high,
      gap,
      (x) => ({
        origin: middle.map((c, i) => c + right[i] * (x - half) * stretch + up[i] * offset),
        right: right.map((c) => c * stretch),
        up,
        outward: [0, 1, 0],
      }),
      white,
      0.55,
    );
  }
}

/** From afar: a smooth shell with a few ribs, the opening as a dark red strip, roof and disc. */
function far(out) {
  const n = 20;
  const levels = [0, 0.16, 0.42, 0.72, 1];
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i * columns) / n, ((i + 1) * columns) / n];
    for (let k = 1; k < levels.length; k++) {
      const at = (u, f) => shell(u, rowsAt(u) * f);
      const [lo, hi] = [levels[k - 1], levels[k]];
      const middle = (a + b) / 2;
      const toward = outside(middle, (rowsAt(middle) * (lo + hi)) / 2);
      face(out, 'membrane', [at(a, lo), at(b, lo), at(b, hi)], panel[(i + k) % 6], toward);
      face(out, 'membrane', [at(a, lo), at(b, hi), at(a, hi)], panel[(i + k + 2) % 6], toward);
    }
  }
  for (let i = 0; i < 16; i++) {
    const u = i * 4 + 1;
    for (let k = 0; k < 4; k++) {
      const at = (f, side) => {
        const w = u + f * 6 + side;
        return lift(w, rowsAt(w) * f, 0.9);
      };
      const [f0, f1] = [k / 4 + 0.01, (k + 1) / 4 - 0.01];
      face(out, 'steel', [at(f0, 0), at(f0, 0.14), at(f1, 0.14), at(f1, 0)], silver, outside(u + 3, 3));
    }
  }
  const strip = [
    [lower - 3, 0],
    [lower, 0],
    [lower + 3, 3],
    [lower + 0.4, 3.4],
    [lower + 6, 6],
    [lower + 3.6, 5.8],
  ].map(([u, v]) => lift(u, v, 1.3));
  const tint = rgb('6d302e');
  face(out, 'steel', [strip[0], strip[1], strip[2], strip[3]], tint, outside(lower, 1.5));
  face(out, 'steel', [strip[3], strip[2], strip[4], strip[5]], tint, outside(lower + 3, 4.5));
}

function build(out, tier) {
  if (tier) net(out, tier);
  else far(out);
  inside(out, tier);
  roof(out, tier);
  if (tier > 1) signs(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
