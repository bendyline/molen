import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.96 },
  dressed: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  tile: { slot: 'roof', graph: 'clay_fired', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.8 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#b8c6c5', roughness: 0.76 },
};
const C = {
  wall: rgb('baa789'),
  cool: rgb('a09b8b'),
  pale: rgb('cdc4ae'),
  light: rgb('ded0b7'),
  coat: rgb('d9cbb6'),
  clay: rgb('a5765b'),
  amber: rgb('a58065'),
  hearth: rgb('766b5b'),
  wood: rgb('554636'),
  gray: rgb('555d62'),
  lead: rgb('898e8b'),
  bronze: rgb('554c3a'),
};
const {
  plan,
  holePlans,
  points: P,
  axes: { u, v },
} = site;
const base = -4.22;
const south = P[3][1];
const face = facade([0, south], [1, 0]);
const mainEntryX = 0.2;
const entranceY = -1.08;
const westBelfry = -26.15;
const varies = (c, k, m = 0.065) => {
  const weight = 1 + m * ((Math.imul(k + 137, 0x346ab789) >>> 16) / 32768 - 1);
  return c.map((x) => x * weight);
};
const ramp = (x, lo, hi) => Math.max(0, Math.min(1, (x - lo) / (hi - lo)));
function wallTop([x, z]) {
  return (
    8.18 +
    1.34 * ramp(z, 15, 29) -
    1.58 * ramp(-z, 25, 44) -
    1.69 * ramp(-x, 31, 51) -
    Math.max(0, Math.min(1.69, (-x - 20.54) * 0.41, (z - 13.2) * 0.32))
  );
}
const cloisterEdges = outwardRing(holePlans[2]).map((a, i, r) => {
  const b = r[(i + 1) % r.length];
  const { normal } = wallFace(a, b);
  return (p) => (p[0] - a[0]) * normal[0] + (p[1] - a[1]) * normal[1];
});
const roofWidth = 15.55;
const halfWidth = roofWidth * 0.5;
const stemPlanes = [
  ([x]) => x + 24.35,
  ([x]) => -10.22 - x,
  ([, z]) => z + 52.12,
  ([, z]) => -25.15 - z,
];
const eaveBreaks = [
  ([x]) => x + 20.54,
  ([x]) => x + 24.662,
  ([, z]) => z - 13.2,
  ([, z]) => z - 18.48125,
  ([x, z]) => (-x - 20.54) * 0.41 - (z - 13.2) * 0.32,
  ([x]) => x + 51,
  ([x]) => x + 31,
  ([, z]) => z + 44,
  ([, z]) => z + 25,
  ([, z]) => z - 15,
  ([, z]) => z - 29,
];
const clipPlanes = [...cloisterEdges].flatMap((d, i) => [
  (p) => d(p) - halfWidth,
  (p) => d(p) - roofWidth,
  ...cloisterEdges.slice(i + 1).map((e) => (p) => d(p) - e(p)),
]);
const wingDelta = (p) => {
  const d = Math.max(...cloisterEdges.map((fn) => fn(p)));
  const stem = Math.min(...stemPlanes.map((fn) => fn(p)));
  return 0.49 * Math.max(0, Math.min(d, roofWidth - d), stem);
};
const roofHeight = (p) => wallTop(p) + wingDelta(p);
const roofLines = [
  ...eaveBreaks,
  ...clipPlanes,
  ...stemPlanes,
  ...stemPlanes.flatMap((d, i) => stemPlanes.slice(i + 1).map((e) => (p) => d(p) - e(p))),
  ...cloisterEdges.flatMap((d) =>
    stemPlanes.flatMap((e) => [(p) => d(p) - e(p), (p) => roofWidth - d(p) - e(p)]),
  ),
];
function keep(poly, f) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length];
    const sa = f(a),
      sb = f(b);
    if (sa >= 0) out.push(a);
    if (sa * sb < 0) {
      const t = sa / (sa - sb);
      out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
    }
  }
  return out;
}
function roof(out, tier) {
  // Each strip is divided only where the linear valleys and ridge slopes actually meet.
  const points = [...plan, ...holePlans.flat()];
  const starts = [
    plan.length,
    plan.length + holePlans[0].length,
    plan.length + holePlans[0].length + holePlans[1].length,
  ];
  const ids = earcut(points.flat(), starts, 2);
  const cap = (poly) => {
    const [a] = poly;
    const P = (p) => [p[0], roofHeight(p), p[1]];
    for (let i = 2; i < poly.length; i++) {
      const b = poly[i - 1],
        c = poly[i];
      const sign = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(sign) < 0.00005) continue;
      tri(out, 'tile', P(a), P(sign < 0 ? b : c), P(sign < 0 ? c : b), C.clay);
    }
  };
  for (let j = 0; j < ids.length; j += 3) {
    const t = ids.slice(j, j + 3).map((i) => points[i]);
    for (const d of cloisterEdges) {
      let section = t;
      for (const e of cloisterEdges) if (e !== d) section = keep(section, (p) => d(p) - e(p));
      if (section.length < 3) continue;
      for (const [lo, hi] of [
        [-0.005, halfWidth],
        [halfWidth, roofWidth],
        [roofWidth, 120],
      ]) {
        const piece = keep(
          keep(section, (p) => d(p) - lo),
          (p) => hi - d(p),
        );
        if (piece.length < 3) continue;
        const regions = [piece];
        for (const slice of tier > 0 ? eaveBreaks : []) {
          for (let i = regions.length - 1; i >= 0; i--) {
            const sub = regions[i];
            if (!sub.some((p) => slice(p) > 0.001) || !sub.some((p) => slice(p) < -0.001)) continue;
            regions.splice(
              i,
              1,
              keep(sub, slice),
              keep(sub, (p) => -slice(p)),
            );
          }
        }
        for (const part of regions) {
          if (tier > 0 && part.some((p) => p[1] < -29 && p[0] < -10 && p[0] > -25)) {
            const sub = [part];
            const lines = [
              ...stemPlanes,
              ...stemPlanes.flatMap((e, i) =>
                stemPlanes.slice(i + 1).map((f) => (p) => e(p) - f(p)),
              ),
            ];
            const ridge =
              lo === halfWidth ? (p) => roofWidth - d(p) : lo === roofWidth ? () => 0 : d;
            for (const s of [...lines, ...stemPlanes.map((e) => (p) => e(p) - ridge(p))]) {
              for (let i = sub.length - 1; i >= 0; i--) {
                const poly = sub[i];
                if (!poly.some((p) => s(p) > 0.001) || !poly.some((p) => s(p) < -0.001)) continue;
                sub.splice(
                  i,
                  1,
                  keep(poly, s),
                  keep(poly, (p) => -s(p)),
                );
              }
            }
            for (const polygon of sub) cap(polygon);
          } else cap(part);
        }
      }
    }
  }
  if (tier < 2) return;
  // A continuous leaded clay ridge quietly defines the two longer public roof lines.
  for (const [start, end] of [
    [
      [-13.05, 25.89],
      [26.12, 27.58],
    ],
    [
      [-12.04, -25.89],
      [23.34, -24.64],
    ],
  ]) {
    const p = (a) => [a[0], roofHeight(a) + 0.036, a[1]];
    beam(out, 'tile', p(start), p(end), 0.12, 0.179, C.amber);
  }
}
function upperRim(out, F, a, b, lower) {
  const cuts = [0, 1];
  for (const f of roofLines) {
    const lo = f(a),
      hi = f(b);
    if (lo * hi < 0) cuts.push(lo / (lo - hi));
  }
  cuts.sort((a, b) => a - b);
  const q = (s) => a.map((v, i) => v + s * (b[i] - v));
  for (let i = 1; i < cuts.length; i++) {
    const [p0, p1] = [cuts[i - 1], cuts[i]],
      x = p0 * F.length,
      z = p1 * F.length;
    if (z - x < 0.012) continue;
    const [a, b] = [q(p0), q(p1)],
      lc = lower(a),
      rc = lower(b),
      lt = roofHeight(a),
      rt = roofHeight(b);
    if (Math.max(lt - lc, rt - rc) < 0.012) continue;
    const color = C.wall;
    const pts = [F.P(x, lc), F.P(z, rc), F.P(z, rt), F.P(x, lt)];
    if (lt - lc < 0.008) tri(out, 'stone', pts[0], pts[1], pts[2], color);
    else if (rt - rc < 0.008) tri(out, 'stone', pts[0], pts[1], pts[3], color);
    else quad4(out, 'stone', ...pts, color);
  }
}
function sheet(out, slot, F, u0, u1, y0, y1, d, color) {
  if (u1 - u0 < 0.01 || y1 - y0 < 0.01) return;
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}
function box(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  fbox(out, slot, F, u0, u1, y0, y1, d0, d1, color, { bottom: true });
}
function archedHead(out, F, x, half, spring, y1, d, depth, tier, slot, color, border) {
  const count = [4, 6, 10, 16][tier];
  const ring = roundArch(half, count).map(([a, h]) => [x + a, spring + h]);
  for (let i = 1; i < ring.length; i++) {
    const a = ring[i - 1],
      b = ring[i];
    const w = ([p, y]) => [
      x + (p - x) * (1 + border / half),
      spring + (y - spring) * (1 + border / half),
    ];
    quad4(out, slot, F.P(...a, d), F.P(...b, d), F.P(b[0], y1, d), F.P(a[0], y1, d), color);
    quad4(
      out,
      'dressed',
      F.P(...a, d - depth),
      F.P(...b, d - depth),
      F.P(...b, d),
      F.P(...a, d),
      C.hearth,
    );
    if (border > 0)
      quad4(
        out,
        'dressed',
        F.P(...a, d + 0.019),
        F.P(...b, d + 0.019),
        F.P(...w(b), d + 0.019),
        F.P(...w(a), d + 0.019),
        varies(C.pale, i, 0.04),
      );
  }
  return ring;
}
function window(out, F, x, y, width, height, tier) {
  const a = width / 2;
  box(
    out,
    'dressed',
    F,
    x - a - 0.14,
    x + a + 0.14,
    y - 0.145,
    y + height + 0.13,
    -0.036,
    0.065,
    C.pale,
  );
  sheet(out, 'glass', F, x - a, x + a, y, y + height, 0.071, C.gray);
  if (tier > 1) {
    for (const s of [-0.23, 0.23]) {
      const k = x + s * width;
      box(out, 'metal', F, k - 0.018, k + 0.018, y, y + height, 0.072, 0.1, C.hearth);
    }
    box(out, 'dressed', F, x - a - 0.22, x + a + 0.22, y - 0.12, y - 0.027, -0.028, 0.104, C.cool);
  }
}
function wall(out, F, a, b, color) {
  quad4(
    out,
    'stone',
    F.P(0, base),
    F.P(F.length, base),
    F.P(F.length, wallTop(b)),
    F.P(0, wallTop(a)),
    color,
  );
}
function frontBays(out, tier) {
  const left = P[3][0],
    right = P[2][0],
    h = 9.52;
  upperRim(out, wallFace(P[3], P[2]), P[3], P[2], () => h);
  const x = mainEntryX,
    w = 1.45,
    spring = entranceY + 2.58,
    top = 4.82;
  sheet(out, 'stone', face, left, x - w, base, h, 0, C.wall);
  sheet(out, 'stone', face, x + w, right, base, h, 0, C.wall);
  sheet(out, 'stone', face, x - w, x + w, top, h, 0, C.wall);
  const reveal = 0.255;
  const ring = archedHead(
    out,
    face,
    x,
    w,
    spring,
    top,
    0,
    reveal,
    tier,
    'dressed',
    C.pale,
    tier > 0 ? 0.22 : 0,
  );
  for (const s of [-1, 1]) {
    const p = x + s * w;
    const corners = [
      face.P(p, entranceY, 0),
      face.P(p, spring, 0),
      face.P(p, spring, -reveal),
      face.P(p, entranceY, -reveal),
    ];
    if (s < 0) corners.reverse();
    quad4(out, 'dressed', ...corners, C.cool);
  }
  fan(
    out,
    'timber',
    [[x - w, entranceY], [x + w, entranceY], ...ring.toReversed()].map((q) =>
      face.P(...q, -reveal),
    ),
    C.wood,
  );
  box(out, 'dressed', face, x - w - 0.1, x + w + 0.1, -1.49, entranceY, -0.4, 0.182, C.cool);
  if (tier < 1) return;
  const spacing = 2.8;
  for (let i = 0; i < 13; i++) {
    const q = x + (i - 6) * spacing;
    if (q < left + 1.2 || q > right - 1.2 || Math.abs(q - x) < 4) continue;
    window(out, face, q, i % 3 === 0 ? 4.01 : 4.7, 0.77, 1.12, tier);
  }
  const width = 2.86;
  for (const s of [-1, 1]) {
    const pil = x + s * width;
    box(
      out,
      'dressed',
      face,
      pil - 0.087,
      pil + 0.087,
      entranceY + 0.015,
      top + 0.11,
      -0.06,
      0.19,
      C.pale,
    );
    box(out, 'dressed', face, pil - 0.18, pil + 0.18, 3.2, 3.36, -0.12, 0.28, C.light);
  }
  box(
    out,
    'dressed',
    face,
    x - width - 0.1,
    x + width + 0.1,
    top,
    top + 0.19,
    -0.09,
    0.37,
    C.light,
  );
  box(out, 'dressed', face, x - 0.82, x + 0.82, top + 0.17, 7.15, -0.09, 0.19, C.pale);
  box(out, 'dressed', face, x - 0.47, x + 0.47, 5.06, 5.75, 0.185, 0.247, C.light);
  box(out, 'dressed', face, x - 0.53, x + 0.53, 6.14, 6.91, 0.181, 0.244, C.cool);
  for (const [a, b] of [
    [
      [x - 0.84, 6.98, 0.18],
      [x, 7.56, 0.18],
    ],
    [
      [x, 7.56, 0.18],
      [x + 0.84, 6.98, 0.18],
    ],
  ]) {
    beam(out, 'tile', face.P(...a), face.P(...b), 0.2, 0.29, C.hearth);
  }
  for (const p of [-18.8, -12.4, -6.12]) {
    const width = tier > 1 ? 0.68 : 0.65;
    const height = 7.65 + (p + 18.8) * 0.045;
    const d = 1.08;
    const topp = 0.22;
    for (const s of [-1, 1]) {
      const x = p + s * width;
      const points = [
        face.P(x, base, 0),
        face.P(x, base, d),
        face.P(x, height, d * 0.92),
        face.P(x, height + 0.66, topp),
      ];
      quad4(out, 'dressed', ...(s > 0 ? points.reverse() : points), C.cool);
    }
    quad4(
      out,
      'dressed',
      face.P(p - width, base, d),
      face.P(p + width, base, d),
      face.P(p + width, height, d * 0.92),
      face.P(p - width, height, d * 0.92),
      C.pale,
    );
    quad4(
      out,
      'dressed',
      face.P(p - width, height, d * 0.92),
      face.P(p + width, height, d * 0.92),
      face.P(p + width, height + 0.66, topp),
      face.P(p - width, height + 0.66, topp),
      C.pale,
    );
  }
  if (tier < 2) return;
  for (let i = 1; i < 12; i++) {
    const t = -1 + (2 * i) / 12,
      a = Math.acos(-t);
    const ax = x + w * Math.cos(a),
      ay = spring + w * Math.sin(a);
    const dx = Math.cos(a),
      dy = Math.sin(a);
    const length = Math.min(
      Math.abs(dx) < 0.03 ? Infinity : width / Math.abs(dx),
      (top - spring) / Math.max(0.001, dy),
    );
    if (length < w + 0.17) continue;
    beam(
      out,
      'dressed',
      face.P(ax, ay, 0.026),
      face.P(x + dx * length, spring + dy * length, 0.025),
      0.018,
      0.018,
      C.cool,
    );
  }
}
function body(out, tier) {
  const ring = outwardRing(plan);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    if (Math.abs(a[1] - south) < 0.006 && Math.abs(b[1] - south) < 0.006) continue;
    wall(out, F, a, b, varies(a[0] < -31 ? C.cool : C.wall, i));
    upperRim(out, F, a, b, wallTop);
    if (tier > 0)
      beam(
        out,
        'tile',
        [a[0], wallTop(a) + 0.04, a[1]],
        [b[0], wallTop(b) + 0.04, b[1]],
        0.13,
        0.18,
        varies(C.clay, i),
      );
    if (tier < 1 || F.length < 5.4) continue;
    const n = Math.max(1, Math.floor(F.length / (tier > 1 ? 5.4 : 9.9)));
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) * F.length) / n;
      window(out, F, x, Math.min(wallTop(a), wallTop(b)) - 2.52, 0.73, 1.09, tier);
      if (tier === 3 && F.length > 13 && a[0] + b[0] > -62)
        window(out, F, x, 2.12, 0.72, 1.09, tier);
    }
  }
  frontBays(out, tier);
  for (const [index, h] of holePlans.entries()) {
    const r = outwardRing(h).reverse();
    for (const [i, a] of r.entries()) {
      const b = r[(i + 1) % r.length],
        F = wallFace(a, b);
      if (index !== 2 || tier === 0) {
        upperRim(out, F, a, b, wallTop);
        wall(out, F, a, b, C.wall);
        continue;
      }
      if (tier === 1) {
        wall(out, F, a, b, C.wall);
        for (const y of [0.51, 4.62]) {
          const count = Math.floor(F.length / 5.05);
          for (let k = 0; k < count; k++) {
            const x = ((k + 0.5) / count) * F.length;
            const half = 0.78;
            const arch = roundArch(half, 5).toReversed();
            fan(
              out,
              'glass',
              [
                F.P(x - half, y, 0.023),
                F.P(x + half, y, 0.023),
                ...arch.map(([a, dy]) => F.P(x + a, y + 1.33 + dy, 0.023)),
              ],
              C.gray,
            );
          }
        }
        continue;
      }
      const W = F.length;
      const n = Math.floor(W / 3.7);
      const step = W / n;
      const low = Math.min(wallTop(a), wallTop(b));
      const y0 = 0.28 + (i === 0 ? -0.19 : 0.09);
      const ySplit = low - 4.22;
      sheet(out, 'stone', F, 0, W, base, y0, 0, C.wall);
      sheet(out, 'stone', F, 0, W, y0, ySplit, 0, C.wall);
      sheet(out, 'render', F, 0, W, ySplit, low, 0, C.coat);
      box(out, 'dressed', F, 0, W, ySplit - 0.065, ySplit + 0.133, -0.058, 0.078, C.pale);
      for (const [story, y] of [y0, ySplit].entries())
        for (let k = 0; k < n; k++) {
          const x = (k + 0.5) * step;
          const sill = y + (story === 0 ? 0.65 : 0.48);
          const spring = sill + (story === 0 ? 1.43 : 1.38);
          const half = step * 0.295;
          const rise = half * 0.341;
          const rim = roundArch(half, tier === 2 ? 6 : 10).map(([a, b]) => [
            x + a,
            spring + b * 0.341,
          ]);
          const margin = half + 0.109;
          box(
            out,
            'dressed',
            F,
            x - margin,
            x - half,
            sill - 0.04,
            spring + 0.055,
            0,
            0.152,
            C.light,
          );
          box(
            out,
            'dressed',
            F,
            x + half,
            x + margin,
            sill - 0.04,
            spring + 0.055,
            0,
            0.152,
            C.light,
          );
          box(
            out,
            'dressed',
            F,
            x - margin,
            x + margin,
            sill - 0.07,
            sill + 0.074,
            0.01,
            0.155,
            C.light,
          );
          for (let j = 1; j < rim.length; j++) {
            const outer = ([a, b]) => [x + (a - x) * (1 + 0.1 / half), b + 0.09];
            const a = rim[j - 1],
              b = rim[j];
            quad4(
              out,
              'dressed',
              F.P(...a, 0.133),
              F.P(...b, 0.133),
              F.P(...outer(b), 0.139),
              F.P(...outer(a), 0.139),
              C.pale,
            );
          }
          const outline = [[x - half, sill], [x + half, sill], ...rim.toReversed()];
          fan(
            out,
            'glass',
            outline.map((p) => F.P(...p, 0.075)),
            varies(C.gray, k + 31 * story, 0.17),
          );
          box(
            out,
            'timber',
            F,
            x - 0.043,
            x + 0.043,
            sill,
            spring + rise - 0.023,
            0.077,
            0.144,
            C.wood,
          );
          box(
            out,
            'timber',
            F,
            x - half,
            x + half,
            sill + (spring - sill) * 0.64,
            sill + (spring - sill) * 0.64 + 0.043,
            0.078,
            0.139,
            C.wood,
          );
        }
      upperRim(out, F, a, b, () => low);
      beam(out, 'tile', [a[0], wallTop(a), a[1]], [b[0], wallTop(b), b[1]], 0.131, 0.19, C.clay);
    }
  }
  roof(out, tier);
}
function hipped(out, plan, y, ridge, color, endInset = 1) {
  const [x0, x1, z0, z1] = plan;
  const wider = x1 - x0 >= z1 - z0;
  const mx = (x0 + x1) * 0.5,
    mz = (z0 + z1) * 0.5;
  const [m, n] = wider
    ? [
        [x0 + endInset, ridge, mz],
        [x1 - endInset, ridge, mz],
      ]
    : [
        [mx, ridge, z0 + endInset],
        [mx, ridge, z1 - endInset],
      ];
  const a = [x0, y, z0],
    b = [x0, y, z1],
    c = [x1, y, z1],
    d = [x1, y, z0];
  if (wider) {
    tri(out, 'tile', a, b, m, color);
    quad4(out, 'tile', b, c, n, m, color);
    tri(out, 'tile', c, d, n, color);
    quad4(out, 'tile', d, a, m, n, color);
  } else {
    quad4(out, 'tile', a, b, n, m, color);
    tri(out, 'tile', b, c, n, color);
    quad4(out, 'tile', c, d, m, n, color);
    tri(out, 'tile', d, a, m, color);
  }
}
function easternRoofs(out, tier) {
  const forms = [
    { p: [21.43, 36.77, 10.18, 25.19], bottom: 6.0, eave: 13.25, ridge: 15.55 },
    { p: [22.79, 37.07, -7.85, 7.93], bottom: 7.19, eave: 13.91, ridge: 16.08 },
    { p: [24.08, 35.41, -5.97, 5.25], bottom: 13.89, eave: 16.97, ridge: 19.07 },
    { p: [36.6, 45.6, 23.89, 32.9], bottom: 5.69, eave: 9.97, ridge: 12.09 },
  ];
  for (const [i, { p, bottom, eave, ridge }] of forms.entries()) {
    const [x0, x1, z0, z1] = p;
    const color = i > 1 ? C.clay : C.amber;
    abox(out, 'stone', [x0, bottom, z0], [x1, eave, z1], varies(C.wall, i, 0.04));
    hipped(
      out,
      [x0 - 0.16, x1 + 0.16, z0 - 0.16, z1 + 0.16],
      eave,
      ridge,
      color,
      i === 2 ? 5.2 : 3.48,
    );
    if (tier > 0) {
      const F = facade([x0, z1], [1, 0]);
      window(out, F, (x1 - x0) * 0.5, eave - 2.75, 0.82, 1.45, tier);
    }
  }
  const x = 28.76,
    z = 18.03,
    y = 15.08;
  const lantern = facade([x, z + 1.49], [1, 0]);
  abox(out, 'dressed', [x - 1.53, y, z - 1.52], [x + 1.53, 17.51, z + 1.51], C.cool);
  for (const [j, F] of [
    [0, lantern],
    [1, facade([x + 1.53, z], [0, -1])],
    [2, facade([x, z - 1.52], [-1, 0])],
    [3, facade([x - 1.53, z], [0, 1])],
  ]) {
    if (tier > 0) window(out, F, 0, 15.76, 0.42, 1.02, tier);
    if (tier > 1)
      box(out, 'dressed', F, -1.58, 1.58, 17.28, 17.54, -0.02, 0.11, varies(C.light, j));
  }
  const angles = [
    [-1.67, -1.67],
    [-1.67, 1.67],
    [1.67, 1.67],
    [1.67, -1.67],
  ];
  for (const [i, [a, b]] of angles.entries()) {
    const [c, d] = angles[(i + 1) % 4];
    tri(out, 'metal', [x + a, 17.49, z + b], [x + c, 17.49, z + d], [x, 19.26, z], C.lead);
  }
  abox(out, 'metal', [x - 0.092, 19.22, z - 0.085], [x + 0.092, 20.07, z + 0.085], C.lead);
  abox(out, 'metal', [x - 0.29, 19.84, z - 0.061], [x + 0.29, 19.96, z + 0.061], C.lead);
}
function bell(out, x, y, z, r, tier) {
  if (tier === 0) return;
  lathe(
    out,
    'bronze',
    [x, z],
    [
      [y, r, r],
      [y + r * 0.34, r * 0.87, r * 0.87],
      [y + r * 0.86, r * 0.61, r * 0.61],
      [y + r * 1.48, r * 0.52, r * 0.52],
      [y + r * 1.68, r * 0.29, r * 0.29],
    ],
    tier > 1 ? 12 : 6,
    C.bronze,
  );
  abox(
    out,
    'timber',
    [x - r * 0.98, y + r * 1.66, z - r * 0.17],
    [x + r * 0.98, y + r * 1.82, z + r * 0.17],
    C.wood,
  );
}
function belfry(out, tier) {
  const x = westBelfry,
    z = P[6][1] + 0.09,
    F = facade([x, z], [1, 0]);
  const width = 3.12,
    lo = 6.12,
    baseStage = 9.23,
    top = 14.75;
  // The pale brick screen stands above and between the low south buttresses.
  box(out, 'dressed', F, -width, width, lo, baseStage, -0.83, 0.069, C.pale);
  for (const s of [-1, 1]) {
    const bx = s * 1.04,
      w = 0.528;
    const a = s < 0 ? -width : 0,
      b = s < 0 ? 0 : width;
    box(out, 'render', F, a, bx - w, baseStage, top, -0.79, 0.069, C.coat);
    box(out, 'render', F, bx + w, b, baseStage, top, -0.79, 0.069, C.coat);
    archedHead(out, F, bx, w, 13.22, top, 0.07, 0.86, tier, 'render', C.coat, 0.101);
    box(out, 'render', F, bx - w, bx + w, baseStage, 10.16, -0.79, 0.07, C.coat);
    bell(out, x + bx, 11.01, z - 0.37, 0.418, tier);
    const k = s * 2.63;
    box(out, 'dressed', F, k - 0.225, k + 0.225, baseStage, top, -0.11, 0.145, C.light);
  }
  const carved = [
    [0, 14.75],
    [-3.28, 14.75],
    [-2.29, 15.22],
    [-1.57, 15.98],
    [-1.22, 17.66],
    [-0.82, 18.06],
    [0, 19.22],
    [0.82, 18.06],
    [1.22, 17.66],
    [1.57, 15.98],
    [2.29, 15.22],
    [3.28, 14.75],
  ];
  const chamber = facade([x, z + 0.07], [1, 0]);
  for (let i = 2; i < carved.length; i++) {
    const a = carved[i - 1],
      b = carved[i];
    quad4(
      out,
      'dressed',
      chamber.P(...a, 0),
      chamber.P(...a, -0.81),
      chamber.P(...b, -0.81),
      chamber.P(...b, 0),
      C.light,
    );
  }
  const wallPieces = [
    [
      [-3.28, 14.75],
      [-0.34, 14.75],
      [-0.34, 17.5],
      [-1.24, 17.5],
      [-1.57, 15.98],
      [-2.29, 15.22],
    ],
    [
      [0.34, 14.75],
      [3.28, 14.75],
      [2.29, 15.22],
      [1.57, 15.98],
      [1.24, 17.5],
      [0.34, 17.5],
    ],
    [
      [-1.24, 17.5],
      [1.24, 17.5],
      [1.22, 17.66],
      [0.82, 18.06],
      [0, 19.22],
      [-0.82, 18.06],
      [-1.22, 17.66],
    ],
  ];
  for (const ring of wallPieces) {
    const ix = earcut(ring.flat(), null, 2);
    for (let i = 0; i < ix.length; i += 3) {
      const f = ix.slice(i, i + 3).map((k) => ring[k]);
      const sign =
        (f[1][0] - f[0][0]) * (f[2][1] - f[0][1]) - (f[1][1] - f[0][1]) * (f[2][0] - f[0][0]);
      if (sign < 0) f.reverse();
      tri(out, 'render', ...f.map((p) => chamber.P(...p, 0)), C.coat);
      tri(out, 'render', ...f.toReversed().map((p) => chamber.P(...p, -0.81)), C.coat);
    }
  }
  archedHead(
    out,
    chamber,
    0,
    0.34,
    16.82,
    17.505,
    0,
    0.81,
    tier,
    'render',
    C.coat,
    tier > 0 ? 0.071 : 0,
  );
  box(out, 'render', chamber, -0.34, 0.34, 14.75, 15.81, -0.81, 0, C.coat);
  bell(out, x, 16.06, z - 0.37, 0.218, tier);
  if (tier > 0) {
    beamPath(
      out,
      'dressed',
      carved.slice(1).map(([a, b]) => chamber.P(a, b, 0)),
      0.105,
      0.161,
      C.light,
    );
    for (const [y, w] of [
      [9.29, 3.2],
      [14.61, 3.29],
      [17.48, 1.29],
    ])
      box(out, 'dressed', F, -w, w, y, y + 0.18, -0.87, 0.17, C.light);
    for (const a of [-2.95, -1.19, 0, 1.19, 2.95]) {
      const h = Math.abs(a) > 2 ? 14.92 : Math.abs(a) > 0.7 ? 17.66 : 19.18;
      lathe(
        out,
        'dressed',
        [x + a, z],
        [
          [h, 0.09, 0.09],
          [h + 0.13, 0.154, 0.154],
          [h + 0.34, 0.067, 0.067],
          [h + 0.42, 0, 0],
        ],
        tier > 1 ? 8 : 5,
        C.light,
      );
    }
    const badge = [
      [-0.34, 13.21],
      [-0.292, 12.45],
      [0, 12.26],
      [0.289, 12.45],
      [0.33, 13.21],
      [0, 13.36],
    ];
    fan(
      out,
      'dressed',
      badge.map((p) => F.P(...p, 0.096)),
      C.pale,
    );
  }
}
function courtFountain(out, tier) {
  const center = [2.2982238522646785, 0.3431525276516041];
  const y = 0.125;
  const k = tier > 1 ? 24 : 10;
  const a = (h, r) => [y + h, r, r];
  const rim = [
    a(-0.08, 1.11),
    a(0.04, 1.17),
    a(0.43, 1.16),
    a(0.49, 1.21),
    a(0.55, 1.2),
    a(0.55, 1.04),
    a(0.49, 1.0),
    a(0.16, 0.91),
    a(0.14, 0),
  ];
  lathe(out, 'dressed', center, rim, k, C.cool, { capTop: false });
  const pedestal = [
    a(0.15, 0.32),
    a(0.29, 0.31),
    a(0.39, 0.22),
    a(0.73, 0.145),
    a(0.82, 0.197),
    a(0.875, 0.26),
    a(0.936, 0.25),
    a(0.973, 0.16),
    a(1.014, 0.109),
    a(1.061, 0),
  ];
  lathe(out, 'dressed', center, pedestal, k, C.pale, { capTop: false });
}
function build(out, tier) {
  const rotated = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
  const m = {
    addTriangle: (s, r, p, n, uv, c) => out.addTriangle(s, r, p.map(rotated), rotated(n), uv, c),
    addQuad: (s, r, p, n, uv, c) => out.addQuad(s, r, p.map(rotated), rotated(n), uv, c),
    addConvexPolygon: (s, r, p, n, uv, c) =>
      out.addConvexPolygon(s, r, p.map(rotated), rotated(n), uv, c),
  };
  body(m, tier);
  easternRoofs(m, tier);
  belfry(m, tier);
  if (tier > 0) courtFountain(m, tier);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export function buildMaster(out) {
  buildCloseup(out);
}
