import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  palette,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import fit from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.91 },
  dress: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  foot: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  deck: { slot: 'foundation', graph: 'stone_basalt', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.64 },
};
const col = palette({
  sillar: 'a9adad',
  lighter: 'bfc2b8',
  shadow: '999a91',
  mortar: 'b2b2a4',
  toe: '8b8a78',
  wet: '827963',
  moss: '777760',
  trim: 'bfc4c1',
  deck: '66696a',
  crown: '777877',
  curb: 'aaa9a1',
  walk: '8e9291',
  rail: '465550',
  railDark: '343d39',
  railLight: '5f6c63',
});
const {
  axes: { along, cross },
  deck,
  arches,
  cutwaters,
  terrainDatum,
} = fit;
const map = ([x, y, z]) => [x * along[0] + z * cross[0], y, x * along[1] + z * cross[1]];
const orient = (out) =>
  Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((k) => [
      k,
      (slot, ref, ps, n, uv, c) => out[k](slot, ref, ps.map(map), map(n), uv, c),
    ]),
  );
const up = [0, 1, 0],
  minY = fit.waterAssumption.foundationDepth - terrainDatum - 0.75;
const water = fit.waterAssumption.underdeckStage - terrainDatum;
const [a, b] = deck;
const level = (x) => mix(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
const edgePoints = [
  [a[0], -4.28, 4.14],
  [-20.06, -4.24, 4.19],
  [-13.92, -4.17, 3.98],
  [1.59, -4.15, 4.004],
  [16.21, -4.07, 4.032],
  [b[0], -3.94, 4.07],
];
function sideAt(x, side) {
  const i = edgePoints.findIndex((p) => x < p[0]);
  if (i <= 0) return edgePoints[i === 0 ? 0 : edgePoints.length - 1][side > 0 ? 2 : 1];
  const [a, b] = edgePoints.slice(i - 1, i + 1),
    k = side > 0 ? 2 : 1;
  return mix(a[k], b[k], (x - a[0]) / (b[0] - a[0]));
}
const sidePoint = (x, y, s, d = 0) => [x, y, sideAt(x, s) + s * d];
const sideTint = (s) => (s < 0 ? col.sillar : col.shadow);
const north = (s) => [0, 0, s];

function stoneCourse(
  out,
  s,
  x0,
  x1,
  y0,
  y1,
  t0,
  t1,
  slot = 'wall',
  tint = sideTint(s),
  outset = 0,
) {
  face(
    out,
    slot,
    [
      sidePoint(x0, y0, s, outset),
      sidePoint(x1, y1, s, outset),
      sidePoint(x1, t1, s, outset),
      sidePoint(x0, t0, s, outset),
    ],
    north(s),
    tint,
  );
}
function thickBridgePiers(out, intervals) {
  for (const [x0, x1] of intervals) {
    for (const s of [-1, 1]) {
      stoneCourse(out, s, x0, x1, minY, minY, level(x0) - 0.43, level(x1) - 0.43);
      stoneCourse(out, s, x0, x1, minY, minY, water + 0.47, water + 0.47, 'foot', col.wet, 0.013);
    }
    face(
      out,
      'foot',
      [
        sidePoint(x0, minY, -1),
        sidePoint(x1, minY, -1),
        sidePoint(x1, minY, 1),
        sidePoint(x0, minY, 1),
      ],
      [0, -1, 0],
      col.toe,
    );
  }
  for (const [i, x] of [a[0], b[0]].entries()) {
    face(
      out,
      'wall',
      [
        sidePoint(x, minY, -1),
        sidePoint(x, minY, 1),
        sidePoint(x, level(x) - 0.43, 1),
        sidePoint(x, level(x) - 0.43, -1),
      ],
      [i === 0 ? -1 : 1, 0, 0],
      col.shadow,
    );
  }
}
function ringAt(arch, n) {
  const mid = (arch.start + arch.end) * 0.5,
    run = (arch.end - arch.start) * 0.5;
  const crown = level(mid) - 1.08;
  return Array.from({ length: n + 1 }, (_, i) => {
    const p = (i * Math.PI) / n,
      x = mid - run * Math.cos(p);
    const shape = Math.sin(p);
    return [x, crown - arch.rise * (1 - shape) + (level(x) - level(mid)), shape];
  });
}
function bay(out, lod, arch) {
  const n = [7, 12, 18, 27][lod];
  const ring = ringAt(arch, n);
  const a = ring[0],
    b = ring.at(-1);
  for (const [i, [x, y, curve]] of ring.slice(0, -1).entries()) {
    const [nx, ny, nextCurve] = ring[i + 1];
    for (const s of [-1, 1]) {
      stoneCourse(out, s, x, nx, y, ny, level(x) - 0.43, level(nx) - 0.43);
      const phase = i / n,
        next = (i + 1) / n;
      const outer = (px, py, t, c) =>
        sidePoint(px - 0.423 * Math.cos(t * Math.PI), py + 0.417 * c, s, 0.038);
      if (lod < 2) {
        face(
          out,
          'dress',
          [
            sidePoint(x, y, s, 0.042),
            sidePoint(nx, ny, s, 0.042),
            outer(nx, ny, next, nextCurve),
            outer(x, y, phase, curve),
          ],
          north(s),
          col.lighter,
        );
      } else {
        // Each dressed stone rotates with the surviving arch and keeps a shallow joint.
        const f = 0.025;
        const px = mix(x, nx, f),
          py = mix(y, ny, f);
        const qx = mix(nx, x, f),
          qy = mix(ny, y, f);
        const m = mix(phase, next, f),
          k = mix(next, phase, f);
        face(
          out,
          'dress',
          [
            sidePoint(px, py, s, 0.048),
            sidePoint(qx, qy, s, 0.048),
            outer(qx, qy, k, mix(curve, nextCurve, 1 - f)),
            outer(px, py, m, mix(curve, nextCurve, f)),
          ],
          north(s),
          [col.lighter, col.trim, col.mortar][i % 3],
        );
      }
    }
    const inside = [
      sidePoint(x, y, -1),
      sidePoint(nx, ny, -1),
      sidePoint(nx, ny, 1),
      sidePoint(x, y, 1),
    ];
    face(out, 'wall', inside, [Math.cos(((i + 0.5) * Math.PI) / n), -1, 0], col.shadow);
  }
  for (const [i, [x, spring]] of [a, b].entries()) {
    const normal = [i === 0 ? 1 : -1, 0, 0];
    face(
      out,
      'wall',
      [
        sidePoint(x, minY, -1),
        sidePoint(x, minY, 1),
        sidePoint(x, spring, 1),
        sidePoint(x, spring, -1),
      ],
      normal,
      col.shadow,
    );
    for (const s of [-1, 1]) {
      const inset = x - normal[0] * 0.423;
      face(
        out,
        'dress',
        [
          sidePoint(x, minY, s, 0.028),
          sidePoint(inset, minY, s, 0.028),
          sidePoint(inset, spring, s, 0.038),
          sidePoint(x, spring, s, 0.042),
        ],
        north(s),
        col.trim,
      );
    }
  }
}
function pointedPier(out, lod, points) {
  const pts = points.filter((_, i) => lod > 0 || i % 2 === 0 || i === points.length - 1);
  const y0 = water - 0.27,
    y1 = water + 0.48;
  const rings = pts.map(([x, z]) => [
    [x, minY, z + 0.035],
    [x, y0, z - 0.074],
    [x, y1, z],
    [x, level(x) - 0.28, z],
  ]);
  for (const [i, p] of rings.slice(0, -1).entries()) {
    const q = rings[i + 1];
    const n = [q[2][2] - p[2][2], 0, p[2][0] - q[2][0]];
    if (n[2] > 0) for (let j = 0; j < n.length; j++) n[j] *= -1;
    face(out, 'foot', [p[0], q[0], q[1], p[1]], n, col.toe);
    face(out, 'foot', [p[1], q[1], q[2], p[2]], n, col.moss);
    face(out, 'wall', [p[2], q[2], q[3], p[3]], n, col.lighter);
    face(
      out,
      'dress',
      [p[3], q[3], [q[3][0], q[3][1] + 0.19, q[3][2]], [p[3][0], p[3][1] + 0.19, p[3][2]]],
      n,
      col.trim,
    );
  }
  const start = rings[0][3],
    end = rings.at(-1)[3];
  for (const [i, p] of rings.slice(1, -1).entries()) {
    const q = rings[i + 2][3];
    const upper = [start, p[3], q].map(([x, y, z]) => [x, y + 0.445, z]);
    face(out, 'deck', upper, up, col.walk);
  }
  for (const p of [start, end]) {
    const inside = sidePoint(p[0], p[1] + 0.165, -1, -0.03);
    face(
      out,
      'deck',
      [
        [p[0], p[1] + 0.445, p[2]],
        inside,
        sidePoint(p[0] + (p === start ? -0.25 : 0.25), inside[1], -1, -0.03),
      ],
      up,
      col.walk,
    );
  }
}
function carriageway(out, lod) {
  const road = (x, z) => [x, level(x) - Math.abs(z) * 0.008, z];
  const paving = (points, u, v, tint) =>
    out.addQuad(
      'deck',
      'metric:uv',
      points,
      up,
      points.map(([x, , z]) => [z * u, x * v]),
      tint,
    );
  const curb = 2.87;
  for (const [[x0], [x1]] of edgePoints.slice(1).map((p, i) => [edgePoints[i], p])) {
    for (const s of [-1, 1]) {
      const z = s * curb,
        u = sideAt(x0, s),
        v = sideAt(x1, s);
      paving([road(x0, 0), road(x1, 0), road(x1, z), road(x0, z)], 1.7, 1.45, col.deck);
      const walk0 = level(x0) + 0.155,
        walk1 = level(x1) + 0.155;
      paving(
        [
          [x0, walk0, z],
          [x1, walk1, z],
          [x1, walk1, v],
          [x0, walk0, u],
        ],
        1.04,
        0.65,
        col.walk,
      );
      face(
        out,
        'dress',
        [road(x0, z), road(x1, z), [x1, walk1, z], [x0, walk0, z]],
        north(-s),
        col.curb,
      );
      stoneCourse(
        out,
        s,
        x0,
        x1,
        level(x0) - 0.43,
        level(x1) - 0.43,
        walk0,
        walk1,
        'dress',
        col.trim,
      );
      if (lod > 1) {
        face(
          out,
          'dress',
          [
            [x0, walk0 + 0.002, u],
            [x1, walk1 + 0.002, v],
            [x1, walk1 + 0.002, v - s * 0.21],
            [x0, walk0 + 0.002, u - s * 0.21],
          ],
          up,
          col.trim,
        );
      }
    }
  }
  if (lod > 0)
    face(
      out,
      'deck',
      [
        [a[0], level(a[0]) + 0.012, -0.034],
        [b[0], level(b[0]) + 0.012, -0.034],
        [b[0], level(b[0]) + 0.012, 0.034],
        [a[0], level(a[0]) + 0.012, 0.034],
      ],
      up,
      col.crown,
    );
}
function railCurve(s) {
  if (s > 0) return edgePoints.map(([x, , z]) => [x, z - 0.08]);
  const points = edgePoints
    .map(([x, z]) => [x, z + 0.08])
    .filter(([x]) =>
      cutwaters.every(
        (row) => x <= Math.min(row[0][0], row.at(-1)[0]) || x >= Math.max(row[0][0], row.at(-1)[0]),
      ),
    );
  return [...points, ...cutwaters.flatMap((row) => row.map(([x, z]) => [x, z + 0.09]))]
    .sort((a, b) => a[0] - b[0])
    .filter(([x], i, row) => i === 0 || x - row[i - 1][0] > 0.18);
}
function railing(out, lod) {
  for (const s of [-1, 1]) {
    const curve = railCurve(s);
    const foot = ([x, z], dy) => [x, level(x) + 0.15 + dy, z];
    for (const [i, p] of curve.entries()) {
      const q = curve[i + 1];
      if (!q) break;
      const deckEdge = Math.max(Math.hypot(q[0] - p[0], q[1] - p[1]), 0.01);
      const width = [0.099, 0.077, 0.057, 0.051][lod];
      if (lod === 0) {
        face(
          out,
          'metal',
          [foot(p, 1.03), foot(q, 1.03), foot(q, 1.11), foot(p, 1.11)],
          north(s),
          col.railDark,
        );
        face(
          out,
          'metal',
          [foot(p, 1.03), foot(q, 1.03), foot(q, 1.11), foot(p, 1.11)],
          north(-s),
          col.railDark,
        );
        if (deckEdge > 3) {
          const middle = p.map((v, k) => mix(v, q[k], 0.5)),
            [x, z] = middle;
          beam(out, 'metal', foot([x, z], 0.013), foot([x, z], 1.08), 0.088, 0.07, col.rail);
        }
        continue;
      }
      beam(out, 'metal', foot(p, 1.07), foot(q, 1.07), width, 0.071, col.railDark);
      if (lod > 0) beam(out, 'metal', foot(p, 0.19), foot(q, 0.19), 0.048, 0.046, col.rail);
      const div = Math.max(1, Math.round(deckEdge / [6.5, 2.15, 1.08, 0.88][lod]));
      for (let j = 0; j < div; j++) {
        const f = (j + 0.25) / div;
        const m = p.map((v, k) => mix(v, q[k], f));
        beam(out, 'metal', foot(m, 0.013), foot(m, 1.08), 0.064, 0.064, col.railDark);
      }
      if (lod > 1) {
        // Middle rail and upright bars.
        beam(out, 'metal', foot(p, 0.7), foot(q, 0.7), 0.036, 0.032, col.railLight);
        const bars = Math.max(1, Math.round(deckEdge / (lod === 3 ? 0.17 : 0.26)));
        for (let j = 0; j < bars; j++) {
          const f = (j + 0.5) / bars,
            m = p.map((v, k) => mix(v, q[k], f));
          bar(out, foot(m, 0.2), foot(m, 1.04));
        }
      }
    }
  }
}
/** Thin upright with three faces. */
function bar(out, [x, y0, z], [, y1]) {
  const r = 0.024,
    at = [
      [r, 0],
      [-r * 0.5, r * 0.87],
      [-r * 0.5, -r * 0.87],
    ];
  for (const [i, [u, w]] of at.entries()) {
    const [s, t] = at[(i + 1) % 3];
    const points = [
      [x + u, y0, z + w],
      [x + s, y0, z + t],
      [x + s, y1, z + t],
      [x + u, y1, z + w],
    ];
    face(out, 'metal', points, [u + s, 0, w + t], col.rail);
  }
}
/** Stone apron at the foot of a rounded cutwater. */
function apron(out, points) {
  const cx = (points[0][0] + points.at(-1)[0]) / 2,
    cz = -4.1,
    y = water + 0.12;
  const wide = points.map(([x, z]) => {
    const l = Math.hypot(x - cx, z - cz) || 1;
    return [x + ((x - cx) / l) * 0.45, z + ((z - cz) / l) * 0.45];
  });
  for (const [i, p] of points.slice(0, -1).entries()) {
    const q = points[i + 1],
      a = wide[i],
      b = wide[i + 1];
    const n = [(a[0] + b[0]) / 2 - cx, 0, (a[1] + b[1]) / 2 - cz];
    const up4 = [
      [p[0], y + 0.06, p[1]],
      [q[0], y + 0.06, q[1]],
      [b[0], y, b[1]],
      [a[0], y, a[1]],
    ];
    face(out, 'foot', up4, up, col.shadow);
    const side = [
      [a[0], minY, a[1]],
      [b[0], minY, b[1]],
      [b[0], y, b[1]],
      [a[0], y, a[1]],
    ];
    face(out, 'foot', side, n, col.toe);
  }
}
/** Low half cone of stone in front of the pier between the two river arches. */
function cone(out, lod) {
  const x = (arches[3].end + arches[4].start) / 2,
    z = sideAt(x, -1),
    n = lod > 1 ? 8 : 4;
  const at = (i, r, y) => [
    x + r * Math.cos((i * Math.PI) / n),
    y,
    z - r * Math.sin((i * Math.PI) / n),
  ];
  const rows = [
    [1.75, minY],
    [1.6, water + 0.35],
    [0.1, water + 2.3],
  ];
  for (let i = 0; i < n; i++)
    for (const [j, [r, y]] of rows.slice(0, -1).entries()) {
      const [r1, y1] = rows[j + 1],
        a = ((i + 0.5) * Math.PI) / n;
      const points = [at(i, r, y), at(i + 1, r, y), at(i + 1, r1, y1), at(i, r1, y1)];
      face(out, 'foot', points, [Math.cos(a), 0.4, -Math.sin(a)], j ? col.shadow : col.toe);
    }
}
function build(out, lod) {
  const o = orient(out);
  const gaps = [
    [a[0], arches[0].start],
    ...arches.slice(1).map((g, i) => [arches[i].end, g.start]),
    [arches.at(-1).end, b[0]],
  ];
  thickBridgePiers(o, gaps);
  for (const arch of arches) bay(o, lod, arch);
  carriageway(o, lod);
  for (const points of cutwaters) pointedPier(o, lod, points);
  if (lod > 0) cone(o, lod);
  if (lod > 1) for (const points of cutwaters) apron(o, points);
  railing(o, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -5 });
export const buildStreet = outward((out) => build(out, 2), { grade: -5 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -5 });
export const buildMaster = buildCloseup;
