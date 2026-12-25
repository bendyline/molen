/**
 * Berlin Nord-Süd S-Bahn tunnel: the whole buried network with its four open mouths.
 *
 * Plan: the official tunnel outlines and the mapped tunnel tracks. Heights: fitted to the ground,
 * the cuttings and the water beds the world map draws; see native-map/drawn-tunnel-plan.json and
 * reference-rights/open-review.md. Model y = 0 stands 40 m above sea level.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

const read = (name) => JSON.parse(fs.readFileSync(new URL(`../${name}.json`, import.meta.url)));
const P = read('plan-controls');
const D = read('native-map/drawn-tunnel-plan');
const y = (height) => height - D.datumElevationMeters;

const surfaces = {
  lining: { slot: 'wall', graph: 'concrete_plain', roughness: 0.96, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_boardformed', roughness: 0.94, metallic: 0 },
  bed: { slot: 'foundation', graph: 'gravel', roughness: 0.99, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.66, metallic: 0.3 },
  sleeper: { slot: 'door', graph: 'stone_ashlar', roughness: 0.94, metallic: 0 },
};
const C = {
  shell: rgb('b5b4aa'),
  roof: rgb('a6aaa2'),
  lining: rgb('77766f'),
  head: rgb('b3b1a6'),
  bed: rgb('6f6c63'),
  metal: rgb('59636a'),
  sleeper: rgb('8d877b'),
  dark: rgb('23252a'),
};
/** Per level: tolerances of the outline and of the long profile, smallest inner ring. */
const LEVELS = [
  { plan: 10, profile: 3, ring: 1e9, stations: [0, 4, 6, 99] },
  { plan: 1.2, profile: 0.6, ring: 400, stations: [0, 3, 5, 6, 8, 99] },
  { plan: 0.4, profile: 0.35, ring: 30 },
  { plan: 0, profile: 0, ring: 0 },
];
const GAUGE = 0.7175; // half the distance between the rail centres
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const signedArea = (r) =>
  r.reduce((s, p, i) => {
    const q = r[(i + 1) % r.length];
    return s + p[0] * q[1] - p[1] * q[0];
  }, 0) / 2;
function interpolate(table, x, column) {
  if (x <= table[0][0]) return table[0][column];
  for (let i = 1; i < table.length; i++)
    if (x <= table[i][0]) {
      const [a, b] = [table[i - 1], table[i]];
      return mix(a[column], b[column], (x - a[0]) / (b[0] - a[0]));
    }
  return table.at(-1)[column];
}

/** Planar convex face turned towards want. */
function face(out, slot, points, want, color) {
  const q = points.map((p) => p.map(Math.fround));
  for (let i = 1; i < q.length - 1; i++) {
    let t = [q[0], q[i], q[i + 1]];
    const n = cross(sub(t[1], t[0]), sub(t[2], t[0]));
    if (Math.hypot(...n) < 1e-7) continue;
    if (dot(n, want) < 0) t = [t[0], t[2], t[1]];
    out.addTriangle(
      slot,
      'palette:#ffffff',
      t,
      normalFor(...t),
      t.map((p) => [p[0] + p[2], p[1]]),
      color,
    );
  }
}

/** Frame of a mouth: t runs into the tunnel, u to the right of it. */
const mouths = D.mouths.map((m) => {
  const v = m.inward,
    n = [-v[1], v[0]];
  const local = (p) => {
    const d = sub(p, m.origin);
    return [dot(d, v), dot(d, n)];
  };
  const at = (t, u) => m.origin.map((o, k) => o + v[k] * t + n[k] * u);
  const onMouth = (p) => {
    const [t, u] = local(p);
    return Math.abs(t - m.mouth) < 0.03 && Math.abs(u) < 9;
  };
  const edge = D.rings
    .flat()
    .filter(onMouth)
    .map((p) => local(p)[1]);
  return { ...m, v, n, at, local, onMouth, edge: [Math.min(...edge), Math.max(...edge)] };
});
const mouthOf = (p) => mouths.findIndex((m) => m.onMouth(p));

function distance(p, a, b) {
  const v = sub(b, a),
    l = dot(v, v),
    t = l ? clamp(dot(sub(p, a), v) / l) : 0;
  return Math.hypot(...p.map((q, i) => q - a[i] - t * v[i]));
}
/** Corner between a and b that lies farthest from the straight line, with its distance. */
function farthest(points, a, b) {
  let far = 0,
    best = 0;
  for (let i = a + 1; i < b; i++) {
    const d = distance(points[i], points[a], points[b]);
    if (d > best) [best, far] = [d, i];
  }
  return [best, far];
}
function thin(points, tolerance, stay = [0, points.length - 1]) {
  const kept = new Set(stay);
  const split = (a, b) => {
    const [d, i] = farthest(points, a, b);
    if (d <= tolerance) return;
    kept.add(i);
    split(a, i);
    split(i, b);
  };
  stay.slice(1).forEach((end, i) => {
    split(stay[i], end);
  });
  return [...kept].sort((a, b) => a - b);
}
function crosses(a, b, c, d) {
  const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}
/** Outline with fewer corners. The corners at the mouths stay, and it never crosses itself. */
function thinRing(ring, tolerance) {
  if (!tolerance) return ring;
  const from = Math.max(
    0,
    ring.findIndex((p) => mouthOf(p) >= 0),
  );
  const r = [...ring.slice(from), ...ring.slice(0, from), ring[from]];
  const last = r.length - 1;
  const half = r.reduce(
    (far, p, i) => (Math.hypot(...sub(p, r[0])) > Math.hypot(...sub(r[far], r[0])) ? i : far),
    1,
  );
  let kept = thin(
    r,
    tolerance,
    r.flatMap((p, i) => (i === 0 || i === half || i === last || mouthOf(p) >= 0 ? [i] : [])),
  );
  for (;;) {
    const more = new Set();
    for (let i = 1; i < kept.length; i++)
      for (let j = i + 1; j < kept.length; j++)
        if (crosses(r[kept[i - 1]], r[kept[i]], r[kept[j - 1]], r[kept[j]]))
          for (const k of [i, j]) {
            const [, far] = farthest(r, kept[k - 1], kept[k]);
            if (far) more.add(far);
          }
    if (!more.size) break;
    kept = [...kept, ...more].sort((a, b) => a - b);
  }
  return kept.slice(0, -1).map((i) => r[i]);
}
/** Long profile with fewer knots; the roof goes down and the bed too, so nothing rises. */
function thinProfile(tolerance) {
  if (!tolerance) return D.profile;
  const stay = new Set([0, D.profile.length - 1]);
  const split = (a, b) => {
    let far = 0,
      best = tolerance;
    for (let i = a + 1; i < b; i++)
      for (const column of [1, 3]) {
        const line = interpolate([D.profile[a], D.profile[b]], D.profile[i][0], column);
        const d = Math.abs(D.profile[i][column] - line);
        if (d > best) [best, far] = [d, i];
      }
    if (far) {
      stay.add(far);
      split(a, far);
      split(far, b);
    }
  };
  split(0, D.profile.length - 1);
  return [...stay]
    .sort((a, b) => a - b)
    .map((i) => {
      const [z, bed, ceiling, roof] = D.profile[i];
      return [z, bed - tolerance / 2, ceiling - tolerance, roof - tolerance];
    });
}

function clip(polygon, z, keepAbove) {
  const out = [];
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length];
    const [ina, inb] = [a, b].map((p) => (keepAbove ? p[1] >= z : p[1] <= z));
    if (ina) out.push(a);
    if (ina !== inb) {
      // the same end first from both sides, so that neighbours share the point
      const [p, q] = a[1] < b[1] ? [a, b] : [b, a];
      out.push([mix(p[0], q[0], (z - p[1]) / (q[1] - p[1])), z]);
    }
  });
  return out;
}
/** Whole outline as a surface that follows the long profile. */
function sheet(out, slot, color, rings, knots, height, up, skip = () => false) {
  const corners = rings.flat(),
    starts = rings.slice(1).map((_, i) => rings.slice(0, i + 1).flat().length);
  const triangles = earcut(corners.flat(), starts);
  for (let i = 0; i < triangles.length; i += 3) {
    let pieces = [triangles.slice(i, i + 3).map((k) => corners[k])];
    for (const z of knots)
      pieces = pieces.flatMap((p) => {
        const s = p.map((q) => q[1]);
        if (z <= Math.min(...s) + 1e-4 || z >= Math.max(...s) - 1e-4) return [p];
        return [clip(p, z, true), clip(p, z, false)].filter((q) => q.length > 2);
      });
    for (const p of pieces) {
      if (skip(p.reduce((s, q) => s + q[1], 0) / p.length)) continue;
      face(
        out,
        slot,
        p.map(([x, z]) => [x, height(z), z]),
        [0, up, 0],
        color,
      );
    }
  }
}
/** Side walls: one skin seen from the ground outside, one seen from the tracks. */
function sides(out, ring, outside, knots, h, inner) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      d = sub(b, a),
      l = Math.hypot(...d);
    if (l < 1e-3 || (mouthOf(a) >= 0 && mouthOf(a) === mouthOf(b))) return;
    const n = [(outside * d[1]) / l, 0, (-outside * d[0]) / l];
    const cuts = [
      0,
      ...knots
        .filter((z) => z > Math.min(a[1], b[1]) + 1e-4 && z < Math.max(a[1], b[1]) - 1e-4)
        .map((z) => (z - a[1]) / d[1])
        .sort((p, q) => p - q),
      1,
    ];
    for (let j = 1; j < cuts.length; j++) {
      const [p, q] = [cuts[j - 1], cuts[j]].map((t) => a.map((v, k) => mix(v, b[k], t)));
      const skin = (low, high, normal, color) =>
        face(
          out,
          'lining',
          [
            [p[0], low(p[1]), p[1]],
            [q[0], low(q[1]), q[1]],
            [q[0], high(q[1]), q[1]],
            [p[0], high(p[1]), p[1]],
          ],
          normal,
          color,
        );
      skin(h.base, h.roof, n, C.shell);
      if (inner)
        skin(
          h.bed,
          h.ceiling,
          n.map((v) => -v),
          C.lining,
        );
    }
  });
}

/** Concrete frame around a mouth, the open ramp before it, and the tracks down the ramp. */
function mouth(out, m, h, lod) {
  const [edgeLeft, edgeRight] = m.edge;
  const first = m.stations[0],
    front = m.mouth - 0.5;
  const across = [edgeLeft, 0, edgeRight].map((u) => m.at(m.mouth, u)[1]);
  const left = Math.max(first[1] - 0.06, edgeLeft + 0.05),
    right = Math.min(first[2] + 0.06, edgeRight - 0.05),
    sill = Math.max(...across.map(h.bed)) + 0.03,
    lintel = Math.min(...across.map(h.ceiling)) - 0.05,
    outerLeft = Math.min(edgeLeft - 0.3, first[1] - 0.62),
    outerRight = Math.max(edgeRight + 0.3, first[2] + 0.62),
    foot = Math.min(...across.map(h.base), sill - 1.25) - 0.02,
    top = y(Math.max(first[4], first[5]) + 1);
  const q = (t, u, height) => {
    const [x, z] = m.at(t, u);
    return [x, height, z];
  };
  const inward = [m.v[0], 0, m.v[1]],
    outward = inward.map((v) => -v),
    toRight = [m.n[0], 0, m.n[1]],
    toLeft = toRight.map((v) => -v);
  const upright = (t, u0, u1, y0, y1, want, color = C.head) =>
    face(out, 'roof', [q(t, u0, y0), q(t, u1, y0), q(t, u1, y1), q(t, u0, y1)], want, color);
  const flank = (u, t0, t1, y0, y1, want) =>
    face(out, 'roof', [q(t0, u, y0), q(t1, u, y0), q(t1, u, y1), q(t0, u, y1)], want, C.head);
  const level = (yy, u0, u1, t0, t1, want) =>
    face(out, 'roof', [q(t0, u0, yy), q(t0, u1, yy), q(t1, u1, yy), q(t1, u0, yy)], want, C.head);
  for (const [t, want] of [
    [front, outward],
    [m.mouth, inward],
  ]) {
    upright(t, outerLeft, left, foot, top, want);
    upright(t, right, outerRight, foot, top, want);
    upright(t, left, right, lintel, top, want);
    upright(t, left, right, foot, sill, want);
  }
  flank(outerLeft, front, m.mouth, foot, top, toLeft);
  flank(outerRight, front, m.mouth, foot, top, toRight);
  flank(left, front, m.mouth, sill, lintel, toRight);
  flank(right, front, m.mouth, sill, lintel, toLeft);
  level(top, outerLeft, outerRight, front, m.mouth, [0, 1, 0]);
  level(foot, outerLeft, outerRight, front, m.mouth, [0, -1, 0]);
  level(lintel, left, right, front, m.mouth, [0, -1, 0]);
  level(sill, left, right, front, m.mouth, [0, 1, 0]);
  if (lod < 2) upright(m.mouth - 0.1, left, right, sill, lintel, outward, C.dark);

  // ramp: an open concrete trough along the drawn cutting
  const picked = LEVELS[lod].stations?.map((i) => m.stations.at(Math.min(i, m.stations.length - 1)));
  const rows = (picked ?? m.stations).map(([t, l, r, drawn, groundLeft, groundRight], i) => {
    const along = i ? t : front;
    const bed = mix(sill, y(drawn) - 0.25, clamp((m.mouth - along) / 12));
    const rim = (ground) =>
      Math.max(y(ground) + clamp((ground - drawn) / 2, 0.2, 1), y(drawn) + 0.35);
    return {
      t: along,
      bed,
      foot: Math.min(bed, y(groundLeft), y(groundRight)) - 1.2,
      l: l - 0.06,
      r: r + 0.06,
      rimLeft: rim(groundLeft),
      rimRight: rim(groundRight),
    };
  });
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [rows[i - 1], rows[i]];
    const strip = (slot, ends, want, color) =>
      face(
        out,
        slot,
        [
          q(a.t, ends(a)[0], ends(a)[1]),
          q(b.t, ends(b)[0], ends(b)[1]),
          q(b.t, ends(b)[2], ends(b)[3]),
          q(a.t, ends(a)[2], ends(a)[3]),
        ],
        want,
        color,
      );
    strip('roof', (s) => [s.l, s.bed, s.l, s.rimLeft], toRight, C.head);
    strip('roof', (s) => [s.r, s.bed, s.r, s.rimRight], toLeft, C.head);
    strip('roof', (s) => [s.l - 0.45, s.foot, s.l - 0.45, s.rimLeft], toLeft, C.head);
    strip('roof', (s) => [s.r + 0.45, s.foot, s.r + 0.45, s.rimRight], toRight, C.head);
    strip('roof', (s) => [s.l - 0.45, s.rimLeft, s.l, s.rimLeft], [0, 1, 0], C.head);
    strip('roof', (s) => [s.r, s.rimRight, s.r + 0.45, s.rimRight], [0, 1, 0], C.head);
    strip('roof', (s) => [s.l - 0.45, s.foot, s.r + 0.45, s.foot], [0, -1, 0], C.head);
    strip('bed', (s) => [s.l, s.bed, s.r, s.bed], [0, 1, 0], C.bed);
  }
  const end = rows.at(-1);
  upright(end.t, end.l - 0.45, end.l, end.foot, end.rimLeft, outward);
  upright(end.t, end.r, end.r + 0.45, end.foot, end.rimRight, outward);
  upright(end.t, end.l, end.r, end.foot, end.bed, outward);
  if (lod < 2) return;
  const lines =
    first[2] - first[1] > 5 ? [(s) => s.l + 1.88, (s) => s.r - 1.88] : [(s) => (s.l + s.r) / 2];
  for (const line of lines)
    track(
      out,
      rows.map((s) => {
        const [x, z] = m.at(s.t, line(s));
        return [x, s.bed, z];
      }),
      lod,
      () => lod === 3,
    );
}

/** Two rails, and sleepers where they can be seen, along a line of points on the bed. */
function track(out, line, lod, sleepers) {
  let next = 0.35,
    run = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (l < 0.05) continue;
    const v = [(b[0] - a[0]) / l, (b[2] - a[2]) / l],
      n = [v[1], -v[0]];
    const at = (s, u, lift) => [
      mix(a[0], b[0], s / l) + n[0] * u,
      mix(a[1], b[1], s / l) + lift,
      mix(a[2], b[2], s / l) + n[1] * u,
    ];
    for (const side of [-GAUGE, GAUGE]) {
      face(
        out,
        'metal',
        [
          at(0, side - 0.035, 0.2),
          at(l, side - 0.035, 0.2),
          at(l, side + 0.035, 0.2),
          at(0, side + 0.035, 0.2),
        ],
        [0, 1, 0],
        C.metal,
      );
      if (lod === 3)
        for (const s of [-1, 1])
          face(
            out,
            'metal',
            [
              at(0, side + s * 0.035, 0),
              at(l, side + s * 0.035, 0),
              at(l, side + s * 0.035, 0.2),
              at(0, side + s * 0.035, 0.2),
            ],
            [n[0] * s, 0, n[1] * s],
            C.metal,
          );
    }
    for (; next < run + l; next += 0.7) {
      const s = next - run;
      if (!sleepers(at(s, 0, 0)) || s < 0.13 || s > l - 0.13) continue;
      face(
        out,
        'sleeper',
        [at(s - 0.12, -1.25, 0.06), at(s + 0.12, -1.25, 0.06), at(s + 0.12, 1.25, 0.06), at(s - 0.12, 1.25, 0.06)],
        [0, 1, 0],
        C.sleeper,
      );
    }
    run += l;
  }
}
/** The two sidings on the upper level at Potsdamer Platz stand on a deck over the lower tracks. */
const upperRise = (z) =>
  interpolate(
    [
      [56, 0],
      [100, 3.2],
      [560, 3.2],
      [600, 0],
    ],
    z,
    1,
  );
function tracks(out, h, knots, lod) {
  const nearMouth = (p) =>
    lod === 3 &&
    mouths.some((m) => {
      const [t, u] = m.local([p[0], p[2]]);
      return t < 45 && Math.abs(u) < 14;
    });
  for (const way of P.nativeRailways) {
    const upper = way.tags.service === 'yard' && way.tags.level === '-1';
    const plan =
      lod === 3 ? way.local : thin(way.local, LEVELS[lod].plan).map((i) => way.local[i]);
    // follow every bend of the bed, and stop at the frame of a mouth
    const line = plan.flatMap((a, i) => {
      const b = plan[i + 1];
      if (!b) return [a];
      const cuts = knots
        .filter((z) => z > Math.min(a[1], b[1]) + 0.05 && z < Math.max(a[1], b[1]) - 0.05)
        .map((z) => (z - a[1]) / (b[1] - a[1]))
        .sort((p, q) => p - q);
      return [a, ...cuts.map((t) => a.map((v, k) => mix(v, b[k], t)))];
    });
    track(
      out,
      line.map(([x, z]) => [x, h.bed(z) + (upper ? upperRise(z) : 0), z]),
      lod,
      nearMouth,
    );
    if (!upper) continue;
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]],
        l = Math.hypot(...sub(b, a));
      if (l < 0.05) continue;
      const n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      const at = (p, u, lift) => [
        p[0] + n[0] * u,
        h.bed(p[1]) + upperRise(p[1]) + lift,
        p[1] + n[1] * u,
      ];
      const plank = (u0, y0, u1, y1, want) =>
        face(out, 'lining', [at(a, u0, y0), at(b, u0, y0), at(b, u1, y1), at(a, u1, y1)], want, C.shell);
      plank(-1.8, -0.02, 1.8, -0.02, [0, 1, 0]);
      plank(-1.8, -0.32, 1.8, -0.32, [0, -1, 0]);
      plank(-1.8, -0.32, -1.8, -0.02, [-n[0], 0, -n[1]]);
      plank(1.8, -0.32, 1.8, -0.02, [n[0], 0, n[1]]);
    }
  }
}

function build(out, _frame, lod = 3) {
  const profile = thinProfile(LEVELS[lod].profile),
    column = (i) => (z) => y(interpolate(profile, z, i));
  const h = { bed: column(1), ceiling: column(2), roof: column(3) };
  h.base = (z) => h.bed(z) - 0.6;
  const rings = D.rings
    .filter((r, i) => i === 0 || Math.abs(signedArea(r)) > LEVELS[lod].ring)
    .map((r) => thinRing(r, LEVELS[lod].plan));
  const inner = lod > 1;
  const knots = [
    ...new Set([...profile.map((p) => p[0]), ...(inner ? D.openCeilingLocalZ.flat() : [])]),
  ].sort((a, b) => a - b);
  // where the drawn tracks lie close under the surface, the map's own tunnel brings the ceiling
  const open = (z) => D.openCeilingLocalZ.some(([a, b]) => z > a && z < b);
  sheet(out, 'roof', C.roof, rings, knots, h.roof, 1);
  sheet(out, 'lining', C.shell, rings, knots, h.base, -1);
  if (inner) {
    sheet(out, 'lining', C.lining, rings, knots, h.ceiling, -1, open);
    sheet(out, 'bed', C.bed, rings, knots, h.bed, 1);
  }
  rings.forEach((ring, i) => {
    sides(out, ring, Math.sign(signedArea(ring)) * (i ? -1 : 1), knots, h, inner);
  });
  for (const m of mouths) mouth(out, m, h, lod);
  if (inner) tracks(out, h, knots, lod);
}
export const houseSkyline = (out, frame) => build(out, frame, 0);
export const houseDistrict = (out, frame) => build(out, frame, 1);
export const houseStreet = (out, frame) => build(out, frame, 2);
export const houseCloseup = (out, frame) => build(out, frame, 3);

const root = 'content/worldgen/source/places/u3/u33/berlin_nord_sud_tunnel',
  camera = [4300, 3800, 5200],
  look = [0, -5, 0];
/** View of a mouth: t before the frame, u beside it, height above the bed. */
function view(name, title, t, u, height, lookAhead = 6) {
  const m = mouths.find((each) => each.name === name),
    bed = y(m.stations[0][3]);
  const point = (tt, uu, h) => {
    const [x, z] = m.at(tt, uu);
    return [x, bed + h, z];
  };
  return { name: title, position: point(t, u, height), lookAt: point(lookAhead, 0, 2) };
}
export const houseModel = {
  id: P.model,
  key: P.model,
  cell: 'u3/u33',
  title: 'Berlin Nord–Süd S-Bahn tunnel — complete original network',
  recipe: 'house-model.mjs',
  surfaces,
  build,
  category: 'landmark',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-002.PROGRESS.md',
  brief: P.brief,
  camera,
  lookAt: look,
  portableGroundY: -23.5,
  mediumFiContext: {
    scale: 1,
    groundY: -23.5,
    far: 100000,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: Object.values(surfaces).map((s) => s.graph),
  qaCameras: [
    { name: 'whole-network-with-both-southern-branches', position: camera, lookAt: look },
    view('north-west', 'north-west-mouth-and-ramp', -46, 9, 15),
    view('north-east', 'north-east-mouth-and-ramp', -46, 9, 15),
    view('south-west', 'south-west-double-mouth-and-ramp', -48, 12, 16),
    view('south-east', 'south-east-double-mouth-and-ramp', -48, 12, 16),
    {
      name: 'potsdamer-platz-widening-and-sidings',
      position: [-200, 95, 1100],
      lookAt: [-400, -12, 850],
    },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: `whole-network-${reviewLod}`,
    position: camera,
    lookAt: look,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `${root}/models/house-model.mjs`,
    level: 'skyline',
    export: 'houseSkyline',
    errorMeters: 10,
    surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 1.2, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.4, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0.001, surfaces },
    },
  },
  limitations: P.limitations,
  sourceLicense: P.sourceLicense,
};
