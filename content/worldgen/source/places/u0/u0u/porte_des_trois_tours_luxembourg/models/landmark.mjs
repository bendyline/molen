import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  at,
  block,
  edge,
  face,
  mix,
  palette,
  panel,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import fit from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone', roughness: 0.92 },
  dress: { slot: 'trim', graph: 'stone_limestone', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.84 },
  sash: { slot: 'door', graph: 'wood_plain', roughness: 0.8 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
  cobbles: { slot: 'foundation', graph: 'stone_checker_fine', roughness: 0.91 },
};

const color = palette({
  rubble: 'c7b79b',
  warmed: 'cebea3',
  shaded: 'c0af96',
  foot: 'a8987e',
  dress: 'd8ccb1',
  lintel: 'b5a589',
  mortar: 'ae9c80',
  vault: 'a99b80',
  slate: '525e66',
  slateSun: '606d76',
  eave: '454b48',
  iron: '373e3e',
  plaque: '79858b',
  sash: 'e8e3d1',
  dayGlass: '506f83',
  darkGlass: '292f2e',
  pavement: '98988b',
});
const {
  plan,
  base,
  axes: { right, along },
  portalGrades,
} = fit;
const convert = ([x, y, z]) => [x * right[0] + z * along[0], y, x * right[1] + z * along[1]];
const orient = (out) =>
  Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((k) => [
      k,
      (slot, ref, pts, n, uv, c) => out[k](slot, ref, pts.map(convert), convert(n), uv, c),
    ]),
  );
const up = [0, 1, 0];
const trace = (out, slot, w, polygon, depth, tint) => {
  const ids = earcut(polygon.flat());
  for (let i = 0; i < ids.length; i += 3)
    face(
      out,
      slot,
      ids.slice(i, i + 3).map((k) => w.p(...polygon[k], depth)),
      w.normal,
      tint,
    );
};

function rubble(out, w, a, b, baseA, baseB, topA, topB, depth, tint) {
  const grain = 2.12;
  out.addQuad(
    'wall',
    'metric:uv',
    [w.p(a, baseA, depth), w.p(b, baseB, depth), w.p(b, topB, depth), w.p(a, topA, depth)],
    w.normal,
    [
      [a, baseA],
      [b, baseB],
      [b, topB],
      [a, topA],
    ].map(([x, y]) => [x * grain, y * grain]),
    tint,
  );
}

function roundArch(x, width, bottom, spring, top, n) {
  return [
    [x - width / 2, bottom],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI * (1 - i / n);
      return [x + width * 0.5 * Math.cos(a), spring + (top - spring) * Math.sin(a)];
    }),
    [x + width / 2, bottom],
  ];
}

function sash(out, w, x, width, bottom, top, lod) {
  const n = [5, 8, 10, 12][lod];
  const outer = roundArch(x, width + 0.29, bottom - 0.15, top - 0.47, top + 0.21, n);
  const pane = roundArch(x, width, bottom, top - 0.51, top, n);
  trace(out, 'dress', w, outer, 0.043, color.dress);
  trace(out, 'sash', w, pane, 0.062, color.dayGlass);
  const span = width * 0.5,
    spring = top - 0.51;
  for (const dx of [-span + 0.055, span - 0.055])
    panel(out, 'sash', w, x + dx - 0.041, x + dx + 0.041, bottom, spring, 0.091, color.sash);
  panel(out, 'sash', w, x - 0.034, x + 0.034, bottom, top - 0.03, 0.093, color.sash);
  for (const y of lod < 2
    ? [bottom + 0.043, spring]
    : [bottom + 0.043, bottom + (spring - bottom) * 0.44, spring]) {
    panel(out, 'sash', w, x - span, x + span, y - 0.025, y + 0.025, 0.094, color.sash);
  }
  if (lod > 0) {
    for (let i = 1; i < n + 1; i++)
      beam(
        out,
        'sash',
        w.p(...pane[i], 0.086),
        w.p(...pane[i + 1], 0.086),
        0.061,
        0.052,
        color.sash,
      );
    panel(
      out,
      'dress',
      w,
      x - width * 0.61,
      x + width * 0.61,
      bottom - 0.135,
      bottom - 0.038,
      0.121,
      color.dress,
    );
  }
  if (lod > 1) {
    for (const b of [pane[3], pane.at(-4)])
      beam(out, 'sash', w.p(x, spring, 0.094), w.p(...b, 0.095), 0.038, 0.044, color.sash);
  }
}

function barred(out, w, x, width, y, height, lod) {
  panel(
    out,
    'dress',
    w,
    x - width * 0.5 - 0.09,
    x + width * 0.5 + 0.09,
    y - 0.077,
    y + height + 0.085,
    0.036,
    color.dress,
  );
  panel(out, 'sash', w, x - width * 0.5, x + width * 0.5, y, y + height, 0.067, color.darkGlass);
  if (lod > 0)
    for (const fraction of [-0.29, 0, 0.29]) {
      const u = x + fraction * width;
      panel(out, 'metal', w, u - 0.017, u + 0.017, y + 0.014, y + height - 0.014, 0.09, color.iron);
    }
  if (lod > 1)
    panel(
      out,
      'metal',
      w,
      x - width * 0.42,
      x + width * 0.42,
      y + height * 0.58,
      y + height * 0.58 + 0.034,
      0.092,
      color.iron,
    );
}

const left = [24, 25, 26, 27, 0, 1, 2, 3, 4, 5, 6, 7, 8];
const rightTower = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
const form = [
  {
    ids: left,
    c: [-5.3, -5.03],
    eave: 19.27,
    apex: 25.02,
    front: 2,
    flank: 27,
    rear: 25,
    windowHeight: 16.25,
    low: [2, 5],
    tint: color.rubble,
  },
  {
    ids: rightTower,
    c: [5.8, -3.88],
    eave: 19.68,
    apex: 25.54,
    front: 12,
    flank: 16,
    rear: 20,
    windowHeight: 16.64,
    low: [13, 16],
    tint: color.warmed,
  },
];
function ledge(out, ring, centroid, height, spread, course, tint) {
  const enlarged = ring.map((p) =>
    p.map((value, j) => centroid[j] + (value - centroid[j]) * spread),
  );
  const s = areaSign(ring);
  for (const [i, a] of enlarged.entries()) {
    const j = (i + 1) % ring.length,
      b = enlarged[j],
      w = edge(a, b, s);
    face(
      out,
      'dress',
      [
        at(ring[i], height - course - 0.048),
        at(ring[j], height - course - 0.048),
        at(b, height - course),
        at(a, height - course),
      ],
      [w.normal[0], -0.62, w.normal[2]],
      color.lintel,
    );
    panel(out, 'dress', w, 0, w.length, height - course, height, 0, tint);
  }
  return enlarged;
}
function capTower(out, lod, { c, eave, apex }, ring) {
  const drip = ledge(out, ring, c, eave, 1.045, 0.19, color.dress);
  const profile =
    lod === 0
      ? [
          [0, 1],
          [0.19, 0.69],
          [0.54, 0.32],
          [0.88, 0.087],
        ]
      : [
          [0, 1],
          [0.07, 0.835],
          [0.25, 0.61],
          [0.49, 0.37],
          [0.74, 0.169],
          [0.92, 0.056],
        ];
  const pts = profile.map(([h, r]) =>
    drip.map((p) =>
      at(
        p.map((q, j) => c[j] + (q - c[j]) * r),
        mix(eave, apex, h),
      ),
    ),
  );
  for (const [i, low] of pts.slice(0, -1).entries()) {
    for (const [j, a] of low.entries()) {
      const k = (j + 1) % low.length;
      face(
        out,
        'roof',
        [a, low[k], pts[i + 1][k], pts[i + 1][j]],
        up,
        (j + 1) % 4 === 0 ? color.slateSun : color.slate,
      );
    }
  }
  const crown = [c[0], apex, c[1]],
    top = pts.at(-1);
  for (const [i, a] of top.entries())
    face(out, 'roof', [a, top[(i + 1) % top.length], crown], up, color.slate);
  if (lod > 0) {
    for (const [i, a] of drip.entries()) {
      const b = drip[(i + 1) % drip.length];
      beam(out, 'metal', at(a, eave + 0.006), at(b, eave + 0.006), 0.064, 0.074, color.eave);
    }
  }
  beam(out, 'metal', crown, [c[0], apex + 0.3, c[1]], 0.072, 0.072, color.iron);
}
function tower(out, lod, f) {
  const ring = f.ids.map((i) => plan[i]);
  const s = areaSign(ring);
  for (const [j, a] of ring.entries()) {
    const k = (j + 1) % ring.length,
      b = ring[k],
      i = f.ids[j],
      w = edge(a, b, s);
    rubble(out, w, 0, w.length, base, base, f.eave, f.eave, 0, i % 6 === 1 ? color.warmed : f.tint);
    // The lowest exposed courses take their top directly from each mapped stone foot.
    if (lod > 0 && j !== ring.length - 1) {
      rubble(
        out,
        w,
        0,
        w.length,
        base,
        base,
        fit.grade[i] + 0.72,
        fit.grade[f.ids[k]] + 0.72,
        0.014,
        color.foot,
      );
    }
    if (i === f.front || i === f.flank || i === f.rear) {
      const lower = f.windowHeight - (i === f.front ? 0 : 0.12);
      sash(out, w, w.length * 0.5, Math.min(w.length - 0.3, 1.15), lower, lower + 2.21, lod);
    }
    if (i === f.low[0]) barred(out, w, w.length * 0.5, 0.5, 7.94, 1.04, lod);
    if (i === f.low[1]) barred(out, w, w.length * 0.5, 0.46, 10.91, 0.9, lod);
    if (i === f.flank + 1 && lod > 0)
      panel(
        out,
        'metal',
        w,
        w.length * 0.5 - 0.045,
        w.length * 0.5 + 0.045,
        12.27,
        13.5,
        0.026,
        color.iron,
      );
  }
  capTower(out, lod, f, ring);
}

const center = [8, 9, 21, 22, 23, 24].map((i) => plan[i]);
const sign = areaSign(center);
const centreRoof = 18.56;
const half = 1.53;
function portal(w, grade, n) {
  const xOffset = w.p(0, 0)[0];
  const xSlope = (w.p(w.length, 0)[0] - xOffset) / w.length;
  const fromX = (x) => (x - xOffset) / xSlope;
  const profile = [];
  const count = n * 2;
  for (let i = 0; i <= count; i++) {
    const x = mix(-half, half, i / count);
    // Two centered quarter arcs meet in the keystone, with tall stone jambs.
    const q = Math.abs(x) / half;
    const y = grade + 2.57 + 1.71 * Math.sqrt(Math.max(0, (2.25 - (q + 0.5) * (q + 0.5)) * 0.5));
    profile.push([x, y, fromX(x)]);
  }
  profile.unshift([-half, base, fromX(-half)]);
  profile.push([half, base, fromX(half)]);
  const p = ([, y, u], d = 0) => w.p(u, y, d);
  return { profile, p, fromX };
}
function gate(out, lod) {
  const openings = [];
  for (const [i, a] of center.entries()) {
    const b = center[(i + 1) % center.length],
      w = edge(a, b, sign);
    if (i === 0 || i === 3) {
      const front = i === 0,
        grade = portalGrades[front ? 0 : 1][1];
      const ap = portal(w, grade, [4, 7, 9, 13][lod]);
      openings.push(ap);
      const inner = ap.profile.slice(1, -1).map(([, y, u]) => [u, y]);
      if (inner[0][0] > inner.at(-1)[0]) inner.reverse();
      const [l, r] = [inner[0][0], inner.at(-1)[0]];
      const upper = 6.31;
      rubble(out, w, 0, w.length, upper, upper, centreRoof, centreRoof, 0, color.shaded);
      rubble(out, w, 0, l, base, base, upper, upper, 0, color.rubble);
      rubble(out, w, r, w.length, base, base, upper, upper, 0, color.rubble);
      for (const [[a, ya], [b, yb]] of inner.slice(1).map((p, j) => [inner[j], p])) {
        rubble(out, w, a, b, ya, yb, upper, upper, 0, color.rubble);
      }
      const outline = ap.profile.map(([x, y, u], j) => {
        if (j === 0 || j === ap.profile.length - 1)
          return [x + (x < 0 ? -0.22 : 0.22), y, ap.fromX(x + (x < 0 ? -0.22 : 0.22))];
        const q = x / half;
        return [x + 0.22 * q, y + 0.22 * (1 - Math.abs(q)), ap.fromX(x + 0.22 * q)];
      });
      for (let j = 0; j < outline.length - 1; j++) {
        face(
          out,
          'dress',
          [
            ap.p(ap.profile[j], 0.034),
            ap.p(ap.profile[j + 1], 0.034),
            ap.p(outline[j + 1], 0.064),
            ap.p(outline[j], 0.064),
          ],
          w.normal,
          color.mortar,
        );
      }
      const leftU = Math.min(ap.fromX(-1.93), ap.fromX(1.93)),
        rightU = Math.max(ap.fromX(-1.93), ap.fromX(1.93));
      if (front || lod > 0)
        panel(out, 'dress', w, leftU, rightU, grade + 4.65, grade + 4.91, 0.096, color.lintel);
      if (front) {
        panel(
          out,
          'metal',
          w,
          ap.fromX(-0.3),
          ap.fromX(0.3),
          grade + 5.03,
          grade + 5.5,
          0.083,
          color.plaque,
        );
        panel(out, 'metal', w, 0, w.length, 13.31, 13.39, 0.052, color.iron);
      }
      const middle = ap.fromX(0);
      sash(out, w, middle, 1.18, front ? 14.88 : 14.78, front ? 17.14 : 17.19, lod);
      if (!front) {
        barred(out, w, middle, 0.68, 6.36, 1.22, lod);
        barred(out, w, middle, 0.68, 9.8, 1.22, lod);
      }
    } else rubble(out, w, 0, w.length, base, base, centreRoof, centreRoof, 0, color.shaded);
  }
  const [a, b] = openings;
  for (let i = 0; i < a.profile.length - 1; i++) {
    const p = [a.p(a.profile[i]), a.p(a.profile[i + 1]), b.p(b.profile[i + 1]), b.p(b.profile[i])];
    const mid = (a.profile[i][0] + a.profile[i + 1][0]) * 0.5;
    face(out, 'dress', p, [-mid * 0.8, -1, 0], color.vault);
  }
  const e = ledge(out, center, [0, -0.06], centreRoof, 1.033, 0.17, color.dress);
  const aR = [0.22, 24.66, -0.63],
    bR = [0.22, 24.66, 0.57];
  const r = [aR, aR, bR, bR, bR, aR];
  for (const [i, a] of e.entries()) {
    const j = (i + 1) % e.length,
      b = e[j];
    face(
      out,
      'roof',
      r[i] === r[j]
        ? [at(a, centreRoof), at(b, centreRoof), r[i]]
        : [at(a, centreRoof), at(b, centreRoof), r[j], r[i]],
      up,
      i < 3 ? color.slate : color.slateSun,
    );
  }
  beam(out, 'metal', aR, bR, 0.082, 0.081, color.eave);
  beam(out, 'metal', bR, [bR[0], bR[1] + 0.22, bR[2]], 0.071, 0.071, color.iron);
  if (lod > 1) {
    const w = edge(center[3], center[4], sign);
    for (const u of [0.19, w.length - 0.21])
      beam(out, 'metal', w.p(u, 18.53, 0.117), w.p(u, 4.86, 0.122), 0.063, 0.066, color.eave);
  }
  if (lod > 1) {
    block(out, 'dress', -1.44, 21.48, 0.42, 0.52, 1.66, 0.42, color.lintel);
    block(out, 'metal', -1.49, 23.14, 0.37, 0.62, 0.12, 0.52, color.eave);
  }
}

function passageSurface(out, lod) {
  const stride = lod === 0 ? 4 : lod === 1 ? 2 : 1;
  const rows = fit.paving
    .filter((_, i) => i % stride === 0)
    .map((row) => row.filter((_, i) => lod > 0 || i % 2 === 0));
  const lift = ([x, y, z]) => [x, y + 0.046, z];
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [rows[i - 1], rows[i]];
    for (let j = 1; j < a.length; j++) {
      face(out, 'cobbles', [a[j - 1], b[j - 1], b[j], a[j]].map(lift), up, color.pavement);
    }
  }
}

function build(out, lod) {
  const o = orient(out);
  for (const f of form) tower(o, lod, f);
  gate(o, lod);
  passageSurface(o, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
