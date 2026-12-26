/** The whole crossing: suspension span, both approaches and the ramps on the northern hill. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const P = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url)));
const B = P.bridge,
  ref = 'palette:#ffffff';
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  pier: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.95, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.35 },
  road: { slot: 'roof', localRef: 'palette:#535658', roughness: 0.97, metallic: 0 },
  paint: { slot: 'trim', localRef: 'palette:#d6d5c8', roughness: 0.9, metallic: 0 },
};
const C = {
  concrete: rgb('c3bfb2'),
  pier: rgb('c1baa9'),
  metal: rgb('c3c8ca'),
  road: rgb('535658'),
  paint: rgb('d6d5c8'),
};
const red = rgb('c8323f'),
  yellow = rgb('d8b13a'),
  hanger = rgb('c9cdcf'),
  lettering = rgb('3a3c40');
export const deckEvidence = [],
  towerEvidence = [],
  cableEvidence = [],
  supportEvidence = [];

const norm = (v) => {
    const L = Math.hypot(...v);
    return v.map((n) => n / L);
  },
  cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ],
  sub = (a, b) => a.map((v, i) => v - b[i]),
  mix = (a, b, t) => a + (b - a) * t;
function face(o, k, p, n, color = C[k]) {
  // Corners that fall together (a haunch that runs out) leave a triangle or nothing.
  p = p.filter((v, i) => Math.hypot(...sub(v, p[(i + 1) % p.length])) > 1e-4);
  if (p.length < 3) return;
  let q = normalFor(...p);
  if (n && q.reduce((s, v, i) => s + v * n[i], 0) < 0) {
    p = [...p].reverse();
    q = normalFor(...p);
  }
  o.addConvexPolygon(k, ref, p, q, (x) => [x[0], x[1]], color);
}

const lanes = P.lanes.map((lane) => ({
  ...lane,
  frames: lane.rows.map(([station, x, z, ux, uz, y, low, high]) => ({
    station,
    point: [x, z],
    along: [ux, uz],
    across: [-uz, ux],
    y,
    low,
    high,
  })),
}));
const main = lanes[0];
/** A place on a lane between its rows. */
function pose(s, lane = main) {
  const F = lane.frames;
  let i = F.findIndex((f) => f.station >= s);
  if (i < 0) i = F.length - 1;
  if (i < 1) i = 1;
  const a = F[i - 1],
    b = F[i],
    t = Math.max(0, Math.min(1, (s - a.station) / (b.station - a.station))),
    U = norm(a.along.map((v, k) => mix(v, b.along[k], t)));
  return {
    station: s,
    point: a.point.map((v, k) => mix(v, b.point[k], t)),
    along: U,
    across: [-U[1], U[0]],
    y: mix(a.y, b.y, t),
    low: Math.min(a.low, b.low),
    high: Math.max(a.high, b.high),
  };
}
export const roadY = (s) => pose(s).y;
/** Meters across the road (to the right of the way south), height, meters along it. */
const world = (A, x, y, z = 0) => [
  A.point[0] + A.across[0] * x + A.along[0] * z,
  y,
  A.point[1] + A.across[1] * x + A.along[1] * z,
];
/** A solid through level rectangles [y, x0, x1, z0, z1], listed upward. */
function stack(o, k, A, levels, { cap = true, base = false } = {}, color = C[k]) {
  const rings = levels.map(([y, x0, x1, z0, z1]) =>
    [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ].map(([x, z]) => world(A, x, y, z)),
  );
  const out3 = [
    [-A.along[0], 0, -A.along[1]],
    [A.across[0], 0, A.across[1]],
    [A.along[0], 0, A.along[1]],
    [-A.across[0], 0, -A.across[1]],
  ];
  for (let r = 1; r < rings.length; r++)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      face(o, k, [rings[r - 1][i], rings[r - 1][j], rings[r][j], rings[r][i]], out3[i], color);
    }
  if (cap) face(o, k, rings.at(-1), [0, 1, 0], color);
  if (base) face(o, k, rings[0], [0, -1, 0], color);
}
/** A wall across the road, z0 to z1 thick, between an upper and a lower line of points [x, top, bottom]. */
function web(o, k, A, line, z0, z1, color = C[k]) {
  for (let i = 1; i < line.length; i++) {
    const [xa, ta, ba] = line[i - 1],
      [xb, tb, bb] = line[i];
    for (const [z, s] of [
      [z0, -1],
      [z1, 1],
    ])
      face(
        o,
        k,
        [world(A, xa, ba, z), world(A, xb, bb, z), world(A, xb, tb, z), world(A, xa, ta, z)],
        [s * A.along[0], 0, s * A.along[1]],
        color,
      );
    const top = [world(A, xa, ta, z0), world(A, xb, tb, z0), world(A, xb, tb, z1), world(A, xa, ta, z1)];
    const low = [world(A, xa, ba, z0), world(A, xb, bb, z0), world(A, xb, bb, z1), world(A, xa, ba, z1)];
    face(o, k, top, [0, 1, 0], color);
    face(o, k, low, [0, -1, 0], color);
  }
  for (const [[x, t, b], s] of [
    [line[0], -1],
    [line.at(-1), 1],
  ])
    face(
      o,
      k,
      [world(A, x, b, z0), world(A, x, b, z1), world(A, x, t, z1), world(A, x, t, z0)],
      [s * A.across[0], 0, s * A.across[1]],
      color,
    );
}
function tube(o, points, radius, sides, color, k = 'metal') {
  const rings = points.map((p, i) => {
    const d = norm(sub(points[Math.min(points.length - 1, i + 1)], points[Math.max(0, i - 1)])),
      u = norm(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
      v = cross(d, u);
    return Array.from({ length: sides }, (_, j) => {
      const a = (j * Math.PI * 2) / sides;
      return p.map((q, c) => q + radius * (Math.cos(a) * u[c] + Math.sin(a) * v[c]));
    });
  });
  for (let i = 0; i < rings.length - 1; i++)
    for (let j = 0; j < sides; j++) {
      const h = (j + 1) % sides,
        p = [rings[i][j], rings[i][h], rings[i + 1][h], rings[i + 1][j]],
        center = points[i].map((v, c) => (v + points[i + 1][c]) / 2),
        middle = p[0].map((v, c) => (v + p[1][c] + p[2][c] + p[3][c]) / 4);
      face(o, k, p, sub(middle, center), color);
    }
}
/** A low wall along the road: both sides and the top; nobody sees its underside. */
function curb(o, k, a, b, x, w, up, down, color, sides = [-1, 1]) {
  const h = w / 2;
  for (const s of sides)
    face(
      o,
      k,
      [
        world(a, x + s * h, a.y + down),
        world(b, x + s * h, b.y + down),
        world(b, x + s * h, b.y + up),
        world(a, x + s * h, a.y + up),
      ],
      [s * a.across[0], 0, s * a.across[1]],
      color,
    );
  face(
    o,
    k,
    [world(a, x - h, a.y + up), world(a, x + h, a.y + up), world(b, x + h, b.y + up), world(b, x - h, b.y + up)],
    [0, 1, 0],
    color,
  );
}
/** The two ends of such a wall. */
function curbEnd(o, k, f, s, x, w, up, down, color) {
  const h = w / 2;
  face(
    o,
    k,
    [world(f, x - h, f.y + down), world(f, x + h, f.y + down), world(f, x + h, f.y + up), world(f, x - h, f.y + up)],
    [s * f.along[0], 0, s * f.along[1]],
    color,
  );
}
/** Drops rows the eye would not miss at a level: Douglas and Peucker over plan and height. */
function thin(frames, epsilon) {
  if (frames.length <= 2 || !epsilon) return frames;
  const at3 = (f) => [f.point[0], f.y * 2, f.point[1]],
    a = at3(frames[0]),
    v = sub(at3(frames.at(-1)), a),
    L = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
  let best = 0,
    index = 0;
  for (let i = 1; i < frames.length - 1; i++) {
    const p = sub(at3(frames[i]), a),
      t = Math.max(0, Math.min(1, (p[0] * v[0] + p[1] * v[1] + p[2] * v[2]) / L)),
      d = Math.hypot(...p.map((n, c) => n - t * v[c]));
    if (d > best) {
      best = d;
      index = i;
    }
  }
  return best > epsilon
    ? [...thin(frames.slice(0, index + 1), epsilon).slice(0, -1), ...thin(frames.slice(index), epsilon)]
    : [frames[0], frames.at(-1)];
}
const TOLERANCE = [6, 1.8, 0.3, 0.06];

/** Outline under the road, left edge to right edge, as [across, down]. */
function outline(kind, lane, f, lod) {
  const h = lane.width / 2;
  if (kind === 'wall') return [[-h, f.y - f.low + 1.2]];
  if (kind === 'steel')
    return lod
      ? [
          [-h, 1],
          [-h * 0.67, B.deckDepth],
        ]
      : [[-h * 0.85, B.deckDepth]];
  if (kind === 'frame') {
    // Haunched box girder: deep at the piers and at the tower, slender between them.
    const stops = [
        ...lane.piers.filter((p) => p.kind === 'frame').map((p) => p.station),
        B.mainSpanStart,
      ],
      d = Math.min(...stops.map((s) => Math.abs(s - f.station))),
      u = Math.max(0, 1 - d / 58),
      depth = B.frameDepthAtMidspan + (B.frameDepthAtPier - B.frameDepthAtMidspan) * u * u;
    if (lod === 1)
      return [
        [-h, 1],
        [-5.4, depth],
      ];
    return lod
      ? [
          [-h, 0.7],
          [-6.2, 1.3],
          [-5.4, depth],
        ]
      : [[-h * 0.7, depth]];
  }
  if (lod === 1)
    return kind === 'beam'
      ? [
          [-h, 0.65],
          [-h + 1.6, B.approachDepth],
        ]
      : [
          [-h, 0.45],
          [-h * 0.5, lane.depth],
        ];
  if (kind === 'beam')
    return lod
      ? [
          [-h, 0.6],
          [-h + 1.6, 0.7],
          [-h + 1.6, B.approachDepth],
        ]
      : [[-h, B.approachDepth]];
  return lod
    ? [
        [-h, 0.45],
        [-h * 0.6, 0.55],
        [-h * 0.5, lane.depth],
      ]
    : [[-h, lane.depth]];
}
const kindOf = (lane, a, b) => {
  const s = (a.station + b.station) / 2;
  if (lane === main) {
    if (s < B.abutmentStation || s > P.mainLength - 100) return 'wall';
    if (s < B.frameStart) return 'beam';
    if (s < B.mainSpanStart) return 'frame';
    return s < B.mainSpanEnd ? 'steel' : 'beam';
  }
  return Math.max(a.y - a.low, b.y - b.low) < 3.6 ? 'wall' : 'ramp';
};
function deck(o, lane, lod) {
  const F = lane.frames,
    h = lane.width / 2;
  // Runs of one kind of structure, each closed at both ends.
  const runs = [];
  for (let i = 1; i < F.length; i++) {
    const kind = kindOf(lane, F[i - 1], F[i]);
    if (runs.at(-1)?.kind === kind) runs.at(-1).frames.push(F[i]);
    else runs.push({ kind, frames: [F[i - 1], F[i]] });
  }
  for (const { kind, frames } of runs) {
    let rows = thin(frames, TOLERANCE[lod]);
    if (kind === 'frame' && lod) {
      // The curve of the haunches needs its own rows.
      const step = [0, 30, 15, 0][lod],
        extra = step
          ? frames.filter((f) => lane.piers.some((p) => Math.abs((p.station - f.station) % step) < 6))
          : frames;
      rows = [...new Set([...rows, ...extra])].sort((a, b) => a.station - b.station);
    }
    const k = kind === 'steel' ? 'metal' : 'concrete';
    const ring = (f) => {
      const half = outline(kind, lane, f, lod),
        pts = [[-h, 0], ...half, ...half.map(([x, d]) => [-x, d]).reverse(), [h, 0]];
      return pts.map(([x, d]) => world(f, x, f.y - d));
    };
    const rings = rows.map(ring);
    for (let i = 1; i < rows.length; i++) {
      const a = rings[i - 1],
        b = rings[i],
        n = a.length,
        A = rows[i - 1];
      face(o, 'road', [a[0], a[n - 1], b[n - 1], b[0]], [0, 1, 0]);
      for (let j = 1; j < n; j++) {
        const middle = (n - 1) / 2,
          bottom = j === middle + 0.5;
        if (bottom && kind === 'wall') continue;
        const out3 = bottom
          ? [0, -1, 0]
          : [(j < middle ? -1 : 1) * A.across[0], -0.4, (j < middle ? -1 : 1) * A.across[1]];
        // The four corners of a haunched web leave one plane: two triangles.
        face(o, k, [a[j - 1], a[j], b[j]], out3);
        face(o, k, [a[j - 1], b[j], b[j - 1]], out3);
      }
    }
    for (const [r, s] of [
      [0, -1],
      [rows.length - 1, 1],
    ]) {
      const f = rows[r],
        p = rings[r],
        n = p.length,
        outward3 = [s * f.along[0], 0, s * f.along[1]];
      for (let j = 0; j < n / 2 - 1; j++)
        face(o, k, [p[j], p[j + 1], p[n - 2 - j], p[n - 1 - j]], outward3);
    }
  }
  deckEvidence.push({ id: lane.id, frames: F.length, width: lane.width, wholeNativePath: true });
  if (lod === 0) return;
  // Parapets, open where another deck joins.
  for (const [side, sign] of [
    ['left', -1],
    ['right', 1],
  ]) {
    const open = new Set(lane.openParapets[side]);
    let run = [];
    const flush = () => {
      if (run.length > 1) parapet(o, lane, thin(run, TOLERANCE[lod]), sign, lod);
      run = [];
    };
    for (let i = 1; i < F.length; i++) {
      if (open.has(i - 1)) flush();
      else {
        if (!run.length) run.push(F[i - 1]);
        run.push(F[i]);
        if (
          lane === main &&
          (F[i].station === B.mainSpanStart || F[i].station === B.mainSpanEnd)
        )
          flush();
      }
    }
    flush();
  }
  if (lane === main) {
    const rows = thin(F, TOLERANCE[lod]);
    for (let i = 1; i < rows.length; i++)
      curb(o, 'concrete', rows[i - 1], rows[i], 0, 0.62, 0.87, 0, C.concrete);
    curbEnd(o, 'concrete', rows[0], -1, 0, 0.62, 0.87, 0, C.concrete);
    curbEnd(o, 'concrete', rows.at(-1), 1, 0, 0.62, 0.87, 0, C.concrete);
  }
  if (lod >= 2) markings(o, lane, lod);
  if (lod >= 2) lamps(o, lane, lod);
}
function parapet(o, lane, rows, sign, lod) {
  const h = lane.width / 2,
    steel =
      lane === main &&
      rows[0].station >= B.mainSpanStart &&
      rows.at(-1).station <= B.mainSpanEnd;
  // Yellow steel rail over the span, concrete with a hand rail on the approaches.
  const x = sign * (h - 0.22),
    look = steel ? ['metal', 0.24, 1.1, 0, yellow] : ['concrete', 0.4, 0.87, 0, C.concrete],
    [k, w, up, down, color] = look;
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [rows[i - 1], rows[i]];
    curb(o, k, a, b, x, w, up, down, color, lod === 1 ? [sign] : undefined);
    if (lod === 3 && !steel)
      beam(o, 'metal', world(a, x, a.y + 1.14), world(b, x, b.y + 1.14), 0.09, 0.09, C.metal);
  }
  curbEnd(o, k, rows[0], -1, x, w, up, down, color);
  curbEnd(o, k, rows.at(-1), 1, x, w, up, down, color);
}
function markings(o, lane, lod) {
  const strip = (s0, s1, x) => {
    const cut = [s0, ...lane.frames.map((f) => f.station).filter((s) => s > s0 && s < s1), s1],
      rows = thin(
        cut.map((s) => pose(s, lane)),
        TOLERANCE[lod],
      );
    for (let i = 1; i < rows.length; i++) {
      const [a, b] = [rows[i - 1], rows[i]];
      face(
        o,
        'paint',
        [
          world(a, x - 0.08, a.y + 0.03),
          world(a, x + 0.08, a.y + 0.03),
          world(b, x + 0.08, b.y + 0.03),
          world(b, x - 0.08, b.y + 0.03),
        ],
        [0, 1, 0],
      );
    }
  };
  const L = lane.frames.at(-1).station,
    // Before the ramps part, the markings stay off the shared pavement.
    start = lane === main ? 0 : lane.width < 12 ? 95 : 0,
    solid = lane === main ? [-9.6, -1.1, 1.1, 9.6] : lane.width < 12 ? [-3.9, 3.9] : [-5.3, 3.4],
    dashed = lane === main ? [-5.35, 5.35] : lane.width < 12 ? [0] : [-0.95];
  for (const x of solid) strip(start, L, x);
  for (const x of dashed) for (let s = start + 3; s + 4 < L; s += 12) strip(s, s + 4, x);
}
function lamps(o, lane, lod) {
  const step = 36,
    h = lane.width / 2,
    L = lane.frames.at(-1).station;
  for (let s = 18; s < L; s += step) {
    if (lane === main && P.towers.some((T) => Math.abs(T.station - s) < 7)) continue;
    const i = lane.frames.findIndex((f) => f.station >= s) - 1,
      A = pose(s, lane);
    for (const [side, sign] of [
      ['left', -1],
      ['right', 1],
    ]) {
      if (lane !== main && sign > 0) continue;
      if (lane.openParapets[side].includes(i)) continue;
      const x = sign * (h - 0.22);
      if (lod === 2) {
        const foot = world(A, x, A.y + 0.8),
          head = world(A, x, A.y + 10.4);
        tube(o, [foot, head], 0.13, 3, C.metal);
        tube(o, [head, world(A, x - sign * 3, A.y + 11)], 0.12, 3, C.metal);
        continue;
      }
      beam(o, 'metal', world(A, x, A.y + 0.8), world(A, x, A.y + 10.4), 0.19, 0.19, C.metal);
      beam(o, 'metal', world(A, x, A.y + 10.3), world(A, x - sign * 2.4, A.y + 10.9), 0.12, 0.12, C.metal);
      beam(o, 'metal', world(A, x - sign * 2.2, A.y + 10.86), world(A, x - sign * 3.1, A.y + 11), 0.34, 0.14, C.metal);
    }
  }
}
function pier(o, lane, q, lod) {
  const A = { ...pose(q.station, lane), point: q.point, along: q.along, across: [-q.along[1], q.along[0]] },
    foot = q.ground - 1.5;
  if (q.kind === 'frame') {
    // Two slender walls under each haunch.
    const top = A.y - B.frameDepthAtPier + 0.15;
    for (const z of [-3.2, 3.2])
      stack(
        o,
        'pier',
        A,
        [
          [foot, -5, 5, z - 1.05, z + 1.05],
          [top - 9, -5, 5, z - 1.05, z + 1.05],
          [top, -5.6, 5.6, z - 1.05, z + 1.05],
        ].filter((_, i) => lod > 0 || i !== 1),
        { cap: false },
      );
    if (lod >= 2) stack(o, 'concrete', A, [[foot, -7.5, 7.5, -6.5, 6.5], [q.ground + 0.5, -7.5, 7.5, -6.5, 6.5]]);
  } else {
    const wide = q.kind === 'beam',
      top = A.y - (wide ? B.approachDepth : lane.depth) + 0.05,
      [w, t, reach, drop] = wide ? [4.1, 1.35, 10.4, 2.9] : [1.25, 0.8, 2.7, 1.5];
    if (lod === 0) {
      stack(o, 'pier', A, [[foot, -w, w, -t, t], [top, -w, w, -t, t]], { cap: false });
      return supportEvidence.push(q);
    }
    if (lod === 1)
      return stack(
        o,
        'pier',
        A,
        [
          [foot, -w, w, -t, t],
          [Math.max(foot + 0.5, top - drop), -w, w, -t, t],
          [top, -reach, reach, -t, t],
        ],
        { cap: false },
      );
    if (top - drop > foot + 1)
      stack(o, 'pier', A, [[foot, -w, w, -t, t], [top - drop, -w, w, -t, t]], { cap: false });
    // The hammerhead that carries the beams.
    web(
      o,
      'pier',
      A,
      [
        [-reach, top, top - drop * 0.42],
        [-w, top, top - drop],
        [w, top, top - drop],
        [reach, top, top - drop * 0.42],
      ],
      -t - 0.12,
      t + 0.12,
    );
    if (lod === 3 && wide)
      stack(o, 'concrete', A, [[foot, -w - 1.3, w + 1.3, -t - 1.6, t + 1.6], [q.ground + 0.3, -w - 1.3, w + 1.3, -t - 1.6, t + 1.6]]);
  }
  supportEvidence.push(q);
}

const strokes = {
  M: ['0,0 0,1 0.5,0.35 1,1 1,0'],
  A: ['0,0 0.5,1 1,0', '0.19,0.37 0.81,0.37'],
  P: ['0,0 0,1 0.78,1 1,0.86 1,0.6 0.78,0.46 0,0.46'],
  U: ['0,1 0,0.22 0.24,0 0.76,0 1,0.22 1,1'],
  T: ['0,1 1,1', '0.5,1 0.5,0'],
  O: ['0.26,0 0,0.26 0,0.74 0.26,1 0.74,1 1,0.74 1,0.26 0.74,0 0.26,0'],
  K: ['0,0 0,1', '1,1 0,0.42', '0.34,0.62 1,0'],
  E: ['1,1 0,1 0,0 1,0', '0,0.52 0.82,0.52'],
  B: ['0,0 0,1 0.74,1 0.94,0.87 0.94,0.65 0.74,0.53 0,0.53', '0.74,0.53 1,0.4 1,0.14 0.76,0 0,0'],
};
function tower(o, T, lod) {
  const A = pose(T.station),
    foot = T.ground,
    top = foot + T.height,
    // The legs lean together: measured from the road photograph at the deck and at the top.
    lean = (y) => 13.5 + (top - y) * 0.0535,
    wide = (y) => 3 + ((top - y) / T.height) * 1.05,
    deep = (y) => 3.3 + ((top - y) / T.height) * 1.0;
  const level = (y, side) => [
    y,
    side * lean(y) - wide(y),
    side * lean(y) + wide(y),
    -deep(y),
    deep(y),
  ];
  for (const side of [-1, 1]) {
    stack(o, 'pier', A, [level(foot - 2, side), level(top, side)]);
    if (lod < 1) continue;
    const c = side * lean(foot);
    stack(o, 'concrete', A, [[foot - 2.5, c - 8.5, c + 8.5, -8.5, 8.5], [foot + 1.4, c - 8.5, c + 8.5, -8.5, 8.5]]);
    if (lod < 2) continue;
    // Platform and rail on the head of the leg.
    const x = side * lean(top);
    stack(o, 'concrete', A, [[top - 0.02, x - 3.4, x + 3.4, -3.8, 3.8], [top + 0.45, x - 3.4, x + 3.4, -3.8, 3.8]], {
      cap: true,
      base: true,
    });
    if (lod < 3) continue;
    const corners = [
      [x - 3.3, -3.7],
      [x + 3.3, -3.7],
      [x + 3.3, 3.7],
      [x - 3.3, 3.7],
    ];
    corners.forEach(([px, pz], i) => {
      const [qx, qz] = corners[(i + 1) % 4];
      beam(o, 'metal', world(A, px, top + 0.4, pz), world(A, px, top + 1.7, pz), 0.12, 0.12, C.metal);
      for (const h of [1.05, 1.65])
        beam(o, 'metal', world(A, px, top + h, pz), world(A, qx, top + h, qz), 0.08, 0.08, C.metal);
    });
  }
  const n = [2, 4, 8, 14][lod],
    arc = (reach, high, low) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const u = (i / n) * 2 - 1;
        return [u * reach, high(u), low(u)];
      });
  // Upper beam: hollowed from above, arched from below, with the name of the shore.
  web(
    o,
    'concrete',
    A,
    arc(
      11.4,
      (u) => top - 4.9 + 2.4 * u * u,
      (u) => top - 14.5 - 1.1 * u * u,
    ),
    -2.5,
    2.5,
  );
  // Lower beam under the deck.
  const seat = A.y - B.deckDepth - 0.35,
    inner = lean(seat) - wide(seat) + 0.4;
  web(
    o,
    'concrete',
    A,
    arc(
      inner,
      () => seat,
      (u) => seat - 5.6 - 1.1 * u * u,
    ),
    -3,
    3,
  );
  if (lod >= 2) {
    const high = 2.5,
      pitch = 15 / T.name.length;
    for (const side of [-1, 1])
      [...T.name].forEach((letter, k) => {
        for (const line of strokes[letter]) {
          const p = line.split(' ').map((q) => {
            const [u, v] = q.split(',').map(Number),
              t = -7.5 + (k + 0.15 + u * 0.7) * pitch;
            return world(A, -side * t, top - 10.9 + v * high, side * 2.56);
          });
          for (let i = 1; i < p.length; i++) beam(o, 'metal', p[i - 1], p[i], 0.32, 0.16, lettering);
        }
      });
  }
  towerEvidence.push({ ref: T.ref, point: A.point, top, ground: foot, publishedHeight: T.height });
}
function anchorage(o, a, lod) {
  const A = pose(a.station),
    g = a.ground;
  if (a.form === 'drum') {
    const n = [8, 14, 24, 40][lod],
      ring = (y) =>
        Array.from({ length: n }, (_, i) => {
          const t = (i / n) * Math.PI * 2;
          return world(A, a.radius * Math.cos(t), y, a.radius * Math.sin(t));
        });
    const low = ring(g - 1.5),
      high = ring(g + a.height),
      center = world(A, 0, 0);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      face(o, 'concrete', [low[i], low[j], high[j], high[i]], sub(low[i].map((v, c) => (v + low[j][c]) / 2), center));
      face(o, 'concrete', [world(A, 0, g + a.height), high[i], high[j]], [0, 1, 0]);
    }
    // One splay block for each cable, on the side of the tower.
    for (const side of [-1, 1])
      stack(o, 'concrete', A, [
        [g + a.height - 0.5, side * 13.3 - 2.6, side * 13.3 + 2.6, -4, 7],
        [g + a.height + 4, side * 13.3 - 2.6, side * 13.3 + 2.6, 2, 7],
      ]);
  } else {
    const w = a.width / 2,
      l = a.length / 2,
      line = [
        [-l, a.height],
        [-l + 6, a.height],
        [l, 2.2],
      ];
    for (let i = 1; i < line.length; i++) {
      const [[za, ya], [zb, yb]] = [line[i - 1], line[i]];
      face(o, 'concrete', [world(A, -w, g + ya, za), world(A, w, g + ya, za), world(A, w, g + yb, zb), world(A, -w, g + yb, zb)], [0, 1, 0]);
      for (const s of [-1, 1])
        face(o, 'concrete', [world(A, s * w, g - 1.5, za), world(A, s * w, g - 1.5, zb), world(A, s * w, g + yb, zb), world(A, s * w, g + ya, za)], [s * A.across[0], 0, s * A.across[1]]);
    }
    for (const [z, y, s] of [
      [-l, a.height, -1],
      [l, 2.2, 1],
    ])
      face(o, 'concrete', [world(A, -w, g - 1.5, z), world(A, w, g - 1.5, z), world(A, w, g + y, z), world(A, -w, g + y, z)], [s * A.along[0], 0, s * A.along[1]]);
  }
}
function cables(o, lod) {
  const x = B.cableOffset,
    [tn, ts] = P.towers,
    yn = tn.ground + tn.height - 2.4,
    ys = ts.ground + ts.height - 2.4,
    mid = pose((B.mainSpanStart + B.mainSpanEnd) / 2).y + B.mainCableAboveDeck,
    cableY = (t) => (1 - t) * yn + t * ys - 4 * t * (1 - t) * ((yn + ys) / 2 - mid),
    count = [8, 20, 40, 84][lod],
    sides = [3, 3, 6, 8][lod],
    N = B.hangerPanels;
  for (const side of [-1, 1]) {
    const main3 = Array.from({ length: count + 1 }, (_, i) => {
      const t = i / count;
      return world(pose(B.mainSpanStart + t * B.mainSpan), side * x, cableY(t));
    });
    tube(o, main3, B.mainCableRadius * (lod ? 1 : 1.6), sides, red);
    cableEvidence.push({ side, part: 'whole-main-span', stations: [B.mainSpanStart, B.mainSpanEnd] });
    for (let i = lod === 1 ? 2 : 1; lod > 0 && i < N; i += lod === 1 ? 5 : 1) {
      const A = pose(B.mainSpanStart + (i / N) * B.mainSpan),
        w = [0, 0.3, 0.15, 0.11][lod],
        y = cableY(i / N);
      if (y - A.y < 0.5) continue;
      beam(o, 'metal', world(A, side * x, A.y - 0.75), world(A, side * x, y), w, w, hanger);
      // Bracket from the edge of the steel box out to the hanger.
      if (lod === 3)
        beam(o, 'metal', world(A, side * 12.6, A.y - 0.7), world(A, side * 13.55, A.y - 0.7), 0.5, 0.45, C.metal);
    }
    for (const a of P.anchorBlocks) {
      const south = a.ref === 'south',
        s0 = south ? B.mainSpanEnd : B.mainSpanStart,
        s1 = a.station + (south ? -a.length / 2 + 4 : 5),
        y0 = south ? ys : yn,
        y1 = a.ground + a.height + (south ? -1.2 : 2.4),
        n = [2, 5, 9, 18][lod],
        points = Array.from({ length: n + 1 }, (_, i) => {
          const t = i / n;
          return world(pose(mix(s0, s1, t)), side * x, mix(y0, y1, t) - 3 * Math.sin(t * Math.PI));
        });
      tube(o, points, B.mainCableRadius * (lod ? 1 : 1.6), sides, red);
      cableEvidence.push({ side, part: `${a.ref}-anchor-cable` });
    }
  }
}
export function buildHouse(o, _f, lod = 3) {
  for (const list of [deckEvidence, towerEvidence, cableEvidence, supportEvidence]) list.length = 0;
  for (const lane of lanes) deck(o, lane, lod);
  for (const T of P.towers) tower(o, T, lod);
  for (const lane of lanes)
    lane.piers.forEach((q, i) => {
      // Far away every third beam pier and no ramp pier; the wide frames always stand.
      if (lod === 0 && (q.kind === 'ramp' || (q.kind === 'beam' && i % 3 !== 0))) return;
      if (lod === 1 && q.kind === 'ramp' && i % 2 !== 0) return;
      pier(o, lane, q, lod);
    });
  for (const a of P.anchorBlocks) anchorage(o, a, lod);
  cables(o, lod);
}
export const houseSkyline = layered((o, f) => buildHouse(o, f, 0)),
  houseDistrict = layered((o, f) => buildHouse(o, f, 1)),
  houseStreet = layered((o, f) => buildHouse(o, f, 2)),
  houseCloseup = layered((o, f) => buildHouse(o, f, 3));

const root = 'content/worldgen/source/places/ke/ker/maputo_katembe_bridge',
  camera = [2250, 1050, 2100],
  look = [0, 45, -300],
  on = (s, x, up) => world(pose(s), x, pose(s).y + up);
export const houseModel = {
  key: P.model,
  id: P.model,
  title: 'Maputo–Katembe Bridge',
  wikidataId: 'Q19275941',
  cell: 'ke/ker',
  category: 'bridge',
  recipe: 'house-model.mjs',
  surfaces,
  build: layered(buildHouse),
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  progressLedger: 'qualla-002.PROGRESS.md',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  groundContactBasis: P.sectionBasis,
  brief: P.geometryBasis,
  camera,
  lookAt: look,
  portableGroundY: -24.2,
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    far: 14000,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: ['concrete_plain', 'concrete_boardformed', 'metal_painted'],
  qaCameras: [
    { name: 'whole-bridge-and-all-elevated-approaches', position: camera, lookAt: look },
    {
      name: 'main-suspension-span-both-towers-and-cables',
      position: [750, 260, 700],
      lookAt: [0, 45, 0],
    },
    {
      name: 'northern-approach-from-the-north-west',
      position: [-618, 226, -1918],
      lookAt: [150, 20, -900],
    },
    {
      name: 'northern-ramps-and-abutment',
      position: [-330, 190, -1330],
      lookAt: [40, 0, -1520],
    },
    {
      name: 'north-tower-from-the-road',
      position: on(1130, 5.5, 2.4),
      lookAt: on(1315, 1, 32),
    },
    {
      name: 'south-tower-from-the-beach',
      position: [330, -20, 560],
      lookAt: [-20, 40, 160],
    },
    {
      name: 'southern-anchorage-and-piers',
      position: [210, 40, 900],
      lookAt: [-130, 0, 540],
    },
    {
      name: 'southern-approach-down-to-the-road',
      position: [-180, 60, 1720],
      lookAt: [-420, -5, 1250],
    },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: `whole-maputo-crossing-${reviewLod}`,
    position: camera,
    lookAt: look,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `${root}/models/house-model.mjs`,
    level: 'skyline',
    export: 'houseSkyline',
    errorMeters: 30,
    surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 8, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.4, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0, surfaces },
    },
  },
  limitations: P.limitations,
  sourceLicense:
    'Original procedural model under the repository license. Plan: OpenStreetMap contributors, ODbL. Published engineering dimensions are used as facts. Openly licensed photographs on Wikimedia Commons served as reference for shape, color and positions; none is copied into the model or its textures. They are listed in reference-rights/open-review.md.',
};
