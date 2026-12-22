import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  chapel: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.73 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  dark: { slot: 'window', graph: 'window_punched', roughness: 0.8 },
};
const C = {
  wall: rgb('988370'),
  cap: rgb('aa957e'),
  chapel: rgb('be9b73'),
  trim: rgb('cdad83'),
  silver: rgb('b6bbba'),
  tile: rgb('9e674e'),
  dark: rgb('42403a'),
};

function crown(out, W, l, height, width) {
  for (let u = 0.55; u + 0.44 < l; u += 2.18)
    fbox(out, 'wall', W, u - 0.38, u + 0.38, height, height + 0.55, width - 0.32, width, C.cap);
}

function curtain(out, detail) {
  const { points, grades, width, height } = site.circuit;
  const ring = outwardRing(points);
  const levels = ring.map((p) => grades[points.indexOf(p)]);
  const sides = ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
  const n = ring.length;
  const offsets = sides.map(({ normal: b }, i) => {
    const a = sides[(i + n - 1) % n].normal;
    const d = Math.max(0.62, 1 + a[0] * b[0] + a[1] * b[1]);
    return a.map((v, j) => (v + b[j]) / d);
  });
  const edge = (i, base, d) => [
    ring[i][0] + offsets[i][0] * d,
    levels[i] + base,
    ring[i][1] + offsets[i][1] * d,
  ];
  const panel = (a, b, c, d, color) => {
    tri(out, 'wall', a, b, c, color);
    tri(out, 'wall', a, c, d, color);
  };
  for (const [i, W] of sides.entries()) {
    const j = (i + 1) % n;
    const mix = (a, b, t) => a.map((x, k) => x + (b[k] - x) * t);
    const at = (u, y, d) => mix(edge(i, y, d), edge(j, y, d), u / W.length);
    const gatePoint = site.towers.find((t) => t.kind === 'pyramid').center;
    const gapAt = (k) => Math.hypot(ring[k][0] - gatePoint[0], ring[k][1] - gatePoint[1]) < 0.35;
    const a = gapAt(i) ? 1.42 : 0;
    const b = gapAt(j) ? W.length - 1.42 : W.length;
    panel(at(a, -1.18, 0.21), at(b, -1.18, 0.21), at(b, height, 0), at(a, height, 0), C.wall);
    panel(at(a, height, 0), at(b, height, 0), at(b, height, -width), at(a, height, -width), C.cap);
    panel(
      at(b, -0.8, -width),
      at(a, -0.8, -width),
      at(a, height, -width),
      at(b, height, -width),
      C.wall,
    );
    if (detail) {
      for (let u = a + 0.76; u < b - 0.35; u += 2.45) {
        const top = levels[i] + ((levels[j] - levels[i]) * u) / W.length + height;
        fbox(out, 'wall', W, u - 0.36, u + 0.36, top - 0.06, top + 0.63, -0.45, -0.035, C.cap);
      }
    }
  }
}

function roundTower(out, t, n, detail) {
  const y = t.grade,
    r = t.radius,
    h = t.height;
  const profile = [
    [-1.35, r * 1.12],
    [0.6, r * 1.1],
    [h - 0.8, r],
    [h, r * 1.06],
  ];
  lathe(
    out,
    'wall',
    t.center,
    profile.map(([dy, R]) => [y + dy, R, R]),
    n,
    C.wall,
  );
  const ring = Array.from({ length: n }, (_, i) => {
    const a = (-Math.PI * 2 * i) / n;
    return [t.center[0] + 1.06 * r * Math.cos(a), t.center[1] + 1.06 * r * Math.sin(a)];
  });
  if (detail)
    for (const [i, p] of ring.entries()) {
      const W = wallFace(p, ring[(i + 1) % n]);
      if (W.length > 0.99) crown(out, W, W.length, y + h, -0.03);
    }
}

const square = (center, a) =>
  [
    [-a, -a],
    [-a, a],
    [a, a],
    [a, -a],
  ].map((p) => p.map((v, i) => v + center[i]));

function tower(out, t, detail) {
  const n = detail === 0 ? 7 : detail === 1 ? 10 : 16;
  const { center, grade: y, radius: r, height: h } = t;
  if (t.kind === 'round') {
    roundTower(out, t, n, detail);
    return;
  }
  const roof = (base, peak, rad, slot) =>
    lathe(
      out,
      slot,
      center,
      [
        [y + base, rad, rad],
        [y + peak, 0.01, 0.01],
      ],
      t.kind === 'pyramid' ? 4 : n,
      slot === 'tile' ? C.tile : C.silver,
      t.kind === 'pyramid' ? { rotation: Math.PI / 4 } : {},
    );
  if (t.kind === 'belfry') {
    extrude(out, 'wall', square(center, r), y - 1.35, y + 2.45, C.wall);
    for (const [x, z] of square(center, r * 0.75))
      extrude(out, 'chapel', square([x, z], 0.19), y + 2.4, y + 5.18, C.trim);
    extrude(out, 'chapel', square(center, r * 0.95), y + 5.05, y + 5.33, C.trim);
    roof(5.3, h, r, 'tile');
    return;
  }
  if (t.kind === 'pyramid') {
    const F = facade(center, [1, 0]);
    for (const [a, b] of [
      [-r, -1.28],
      [1.28, r],
    ])
      fbox(out, 'wall', F, a, b, y - 1.27, y + 6.36, -r, r, C.wall);
    extrude(out, 'wall', square(center, r), y + 3.09, y + 7.12, C.wall);
    roof(7.09, h, r * 1.39, 'tile');
    return;
  }
  const ring = outwardRing(square(center, r));
  extrude(out, 'wall', ring, y - 1.37, y + h, C.wall);
  if (detail)
    for (const [i, p] of ring.entries()) {
      const W = wallFace(p, ring[(i + 1) % ring.length]);
      crown(out, W, W.length, y + h, -0.04);
      opening(out, W, W.length / 2, y + h * 0.65, 0.39, 1.06, {
        d: 0.037,
        glassSlot: 'dark',
        glass: C.dark,
        frameSlot: 'chapel',
        frame: C.cap,
        frameWidth: 0.075,
        frameDepth: 0.068,
      });
    }
}

function church(out, part, detail) {
  const { ring, center, base, grade, wallHeight, peak, roof, drum } = part;
  const top = grade + wallHeight;
  extrude(out, 'chapel', ring, base, top, C.chapel);
  const lift = (p) => {
    const cross = roof.axis ? part.cross : part.axis;
    const d = Math.abs((p[0] - center[0]) * cross[0] + (p[1] - center[1]) * cross[1] - roof.mid);
    return top + peak * Math.max(0, 1 - d / ((roof.hi - roof.lo) * 0.5));
  };
  const slot = part.tone === 'terracotta' ? 'tile' : 'roof',
    color = slot === 'tile' ? C.tile : C.silver;
  for (const [outline, ...holes] of roof.cuts)
    if (!out.addCap(slot, 'metric:uv', outline, holes, lift, [0, 1, 0], (p) => p, color))
      throw new Error('Ananuri church roof cap is empty');
  // The end walls rise to the roof: the part of each wall between its top and the two slopes.
  const walls = outwardRing(ring);
  for (const [i, p] of walls.entries()) {
    const q = walls[(i + 1) % walls.length];
    const cross = roof.axis ? part.cross : part.axis;
    const [a, b] = [p, q].map(
      (v) => (v[0] - center[0]) * cross[0] + (v[1] - center[1]) * cross[1] - roof.mid,
    );
    const stops = a * b < 0 ? [0, a / (a - b), 1] : [0, 1];
    const at = (t, low) => {
      const v = p.map((x, k) => x + (q[k] - x) * t);
      return [v[0], low ? top : Math.max(top, lift(v)), v[1]];
    };
    for (let j = 1; j < stops.length; j++) {
      const [t, u] = [stops[j - 1], stops[j]];
      if (at(u)[1] - top > 0.01) tri(out, 'chapel', at(t, true), at(u, true), at(u), C.chapel);
      if (at(t)[1] - top > 0.01) tri(out, 'chapel', at(t, true), at(u), at(t), C.chapel);
    }
  }
  if (part.tone === 'silver') {
    const front = ring[2].map((v, i) => (v + ring[3][i]) * 0.5);
    gableRoof(out, slot, center, front, 8.7, top + 0.45, top + 4.36, color, {
      overhang: 0.23,
      endSlot: 'chapel',
      endColor: C.chapel,
      ends: [false, true],
    });
  }
  const P = outwardRing(ring);
  const [r, domeH, spire] = drum,
    start = top + peak * 0.53,
    cornice = start + domeH;
  const facets = detail < 1 ? 8 : detail === 1 ? 12 : 20;
  lathe(
    out,
    'chapel',
    center,
    [
      [start, r * 1.05, r * 1.05],
      [cornice, r, r],
    ],
    facets,
    C.trim,
  );
  lathe(
    out,
    slot,
    center,
    [
      [cornice - 0.03, r * 1.14, r * 1.14],
      [cornice + spire, 0.015, 0.015],
    ],
    facets,
    color,
    { capBottom: true },
  );
  if (detail > 1) {
    const lowerRadius = r * 1.033;
    const drumRing = outwardRing(
      Array.from({ length: facets }, (_, i) => {
        const angle = (i / facets) * Math.PI * 2;
        return [
          center[0] + lowerRadius * Math.cos(angle),
          center[1] + lowerRadius * Math.sin(angle),
        ];
      }),
    );
    for (let i = 0; i < facets; i += 4) {
      const W = wallFace(drumRing[i], drumRing[(i + 1) % facets]);
      opening(out, W, W.length * 0.5, start + 0.84, r * 0.125, domeH * 0.49, {
        d: 0.018,
        glassSlot: 'dark',
        glass: C.dark,
        frameSlot: 'chapel',
        frame: C.trim,
        frameWidth: 0.092,
        frameDepth: 0.068,
      });
    }
  }
  if (detail)
    for (const [i, p] of P.entries()) {
      const W = wallFace(p, P[(i + 1) % P.length]);
      if (W.length < 7) continue;
      const mid = W.length * 0.5;
      opening(out, W, mid, grade + 1.03, 1.55, 2.82, {
        d: 0.046,
        glassSlot: 'dark',
        glass: C.dark,
        frameSlot: 'chapel',
        frame: C.trim,
        frameWidth: 0.19,
        frameDepth: 0.12,
        sill: true,
      });
      if (detail > 1 && W.normal[1] > 0.53 && drum[0] > 2) {
        fbox(
          out,
          'chapel',
          W,
          mid - 0.22,
          mid + 0.22,
          grade + 4.1,
          top - 0.49,
          0.026,
          0.14,
          C.trim,
        );
        fbox(
          out,
          'chapel',
          W,
          mid - 1.19,
          mid + 1.19,
          grade + 5.64,
          grade + 6.05,
          0.03,
          0.16,
          C.trim,
        );
      }
    }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  curtain(out, detail);
  for (const t of site.towers) tower(out, t, detail);
  for (const p of site.churches) church(out, p, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -11 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -11 });
export const buildStreet = outward((out) => build(out, 2), { grade: -11 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -11 });
export const buildMaster = buildCloseup;
