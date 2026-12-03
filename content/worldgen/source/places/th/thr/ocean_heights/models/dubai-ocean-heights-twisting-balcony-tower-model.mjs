import { normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.4, metallic: 0.18 },
  slab: { slot: 'trim', graph: 'concrete_panel', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.71, metallic: 0.07 },
  deck: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.85 },
};

const C = {
  glass: rgb('617981'),
  spine: rgb('4e6a78'),
  wing: rgb('52636b'),
  plinth: rgb('c2b5a0'),
  slab: rgb('c6bcab'),
  edge: rgb('d3c9b7'),
  dark: rgb('5c696b'),
  deck: rgb('727879'),
};
const s = site.shaft;
const F = facade(site.origin, site.axis);
const g = site.grade;
const y = (h) => g + h;
const w = s.width * 0.5,
  d = s.depth * 0.5;
const pitch = 3.45;
const bottom = s.low;
const extent = [
  [-w, d],
  [-0.24 * w, d],
  [0.41 * w, d],
  [w, d],
  [w, 0.06 * d],
  [w, -d],
  [-w, -d],
  [-w, -0.04 * d],
];

/** Rotate the ocean-facing bays around the fixed rear spine. */
function pose(u, v, h) {
  const t = Math.min(1, Math.max(0, (h - bottom) / (s.roof - bottom)));
  const blend = Math.min(1, Math.max(0, (v + d) / (d * 2)));
  const theta = ((s.twistDegrees * Math.PI) / 180) * t * t * (3 - 2 * t) * blend;
  const x = u * Math.cos(theta) - v * Math.sin(theta);
  const z = u * Math.sin(theta) + v * Math.cos(theta);
  return F.P(x * (1 - 0.048 * t), y(h), z * (1 - 0.036 * t));
}

function glass(out, W, lo, hi, columns, color, offset = 0) {
  out.addQuad(
    'glass',
    'metric:uv',
    [
      W.P(0, y(lo), offset),
      W.P(W.length, y(lo), offset),
      W.P(W.length, y(hi), offset),
      W.P(0, y(hi), offset),
    ],
    [W.normal[0], 0, W.normal[1]],
    [
      [0, lo / pitch],
      [columns, lo / pitch],
      [columns, hi / pitch],
      [0, hi / pitch],
    ],
    color,
  );
}

function podium(out, mesh, detail) {
  const ring = site.outline;
  const top = site.podium.top;
  extrude(mesh, 'wall', ring, site.foundation, y(0.31), C.plinth);
  for (const W of courtyardWalls(ring)) {
    const L = W.length;
    glass(out, W, 0.31, top - 0.25, Math.round(L / 3.82), C.wing, -0.021);
    for (const [a, b] of [
      [0.33, 1.24],
      [5.46, 6.05],
      [10.22, 10.8],
      [14.98, 15.52],
      [19.71, 20.28],
      [top - 0.64, top],
    ]) {
      fbox(out, 'wall', W, 0, L, y(a), y(b), -0.102, 0.152, C.plinth);
    }
    if (detail) {
      const n = Math.max(1, Math.round(L / (detail === 1 ? 6.9 : 3.98)));
      for (let i = 0; i < n; i++) {
        const u = (L * (i + 0.5)) / n;
        fbox(out, 'slab', W, u - 0.122, u + 0.122, y(0.35), y(top - 0.69), -0.05, 0.125, C.slab);
      }
      const front = W.normal[0] * site.cross[0] + W.normal[1] * site.cross[1] > 0.92;
      if (front)
        fbox(out, 'slab', W, L * 0.352, L * 0.66, y(5.34), y(5.54), -0.042, 1.42, C.edge, {
          bottom: true,
        });
    }
  }
  mesh.addCap(
    'deck',
    'palette:#ffffff',
    ring,
    [],
    () => y(top),
    [0, 1, 0],
    (p) => p,
    C.deck,
  );
}

function facadeShell(out, mesh, detail) {
  const n = [10, 18, 29, 48][detail];
  const vertical = Array.from({ length: n + 1 }, (_, i) => bottom + ((s.roof - bottom) * i) / n);
  for (let j = 1; j < vertical.length; j++) {
    const lo = vertical[j - 1],
      hi = vertical[j];
    for (let i = 0; i < extent.length; i++) {
      const a = extent[i],
        b = extent[(i + 1) % extent.length];
      const points = [pose(...a, lo), pose(...b, lo), pose(...b, hi), pose(...a, hi)];
      const [u, v, w] = points[1].map((x, k) => x - points[0][k]);
      const [p, q, r] = points[2].map((x, k) => x - points[0][k]);
      const normal = normalize([v * r - w * q, w * p - u * r, u * q - v * p]);
      const span = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 3.62));
      out.addQuad(
        'glass',
        'metric:uv',
        points,
        normal,
        [
          [0, lo / pitch],
          [span, lo / pitch],
          [span, hi / pitch],
          [0, hi / pitch],
        ],
        i === 0 || i === 7 ? C.spine : i === 1 || i === 2 ? C.wing : C.glass,
      );
    }
  }
  const roof = extent.map((p) => pose(...p, s.roof).filter((_, i) => i !== 1));
  mesh.addCap(
    'deck',
    'palette:#ffffff',
    roof,
    [],
    () => y(s.roof),
    [0, 1, 0],
    (p) => p,
    C.deck,
  );
}

function balcony(out, mesh, h, plan, detail) {
  const ring = plan.map((p) => pose(...p, h).filter((_, i) => i !== 1));
  extrude(mesh, 'slab', ring, y(h - 0.27), y(h + 0.061), C.edge);
  if (detail < 2) return;
  const signedArea = ring.reduce((sum, [x, z], i) => {
    const [a, b] = ring[(i + 1) % ring.length];
    return sum + x * b - z * a;
  }, 0);
  for (const i of [1, 2]) {
    const j = (i + 1) % ring.length;
    const [a, b] = signedArea > 0 ? [ring[j], ring[i]] : [ring[i], ring[j]];
    const A = [a[0], y(h + 0.46), a[1]],
      B = [b[0], y(h + 0.46), b[1]];
    quad4(out, 'rail', A, B, [B[0], y(h + 0.52), B[2]], [A[0], y(h + 0.52), A[2]], C.dark);
    const n = detail > 2 ? Math.max(2, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 3.16)) : 2;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      const x = a[0] + (b[0] - a[0]) * t,
        z = a[1] + (b[1] - a[1]) * t;
      const dx = (b[0] - a[0]) * 0.0017,
        dz = (b[1] - a[1]) * 0.0017;
      quad4(
        out,
        'rail',
        [x - dx, y(h + 0.05), z - dz],
        [x + dx, y(h + 0.05), z + dz],
        [x + dx, y(h + 0.49), z + dz],
        [x - dx, y(h + 0.49), z - dz],
        C.dark,
      );
    }
  }
}

function balconies(out, mesh, detail) {
  if (!detail) return;
  const step = [0, 4, 2, 1][detail];
  const start = bottom + 3.62;
  const floorCount = Math.ceil((s.balconyTop - start) / pitch);
  for (let i = 0; i < floorCount; i += step) {
    const h = start + i * pitch;
    const jog = i % 6 === 0 ? 0.23 : 0;
    balcony(
      out,
      mesh,
      h,
      [
        [-0.36 * w, d - 0.16],
        [w - 0.025, d - 0.16],
        [w - 0.025, d + 1.48 + jog],
        [-0.36 * w, d + 1.48],
      ],
      detail,
    );
    if (h < s.balconyTop - 9.8) {
      balcony(
        out,
        mesh,
        h,
        [
          [w - 0.12, 0.12 * d],
          [w - 0.12, 0.93 * d],
          [w + 1.29, 0.93 * d],
          [w + 1.29, 0.12 * d],
        ],
        detail,
      );
      balcony(
        out,
        mesh,
        h,
        [
          [-w + 0.12, -0.74 * d],
          [-w + 0.12, 0.04 * d],
          [-w - 1.13, 0.04 * d],
          [-w - 1.13, -0.74 * d],
        ],
        detail,
      );
    }
  }
}

function fin(out, mesh, outline, peak, tint) {
  const floor = s.roof - 0.116;
  const low = outline.map((p) => pose(...p, floor));
  const top = outline.map((p, i) => pose(...p, peak[i]));
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length;
    quad4(out, 'glass', low[i], low[j], top[j], top[i], tint);
  }
  const ring = top.map(([x, , z]) => [x, z]);
  const levels = new Map(ring.map((p, i) => [p.join(','), top[i][1]]));
  mesh.addCap(
    'deck',
    'palette:#ffffff',
    ring,
    [],
    (p) => levels.get(p.join(',')),
    [0, 1, 0],
    (p) => p,
    C.deck,
  );
}

function crown(out, mesh) {
  fin(
    out,
    mesh,
    [
      [-w + 0.17, d - 0.19],
      [-0.22 * w, d - 0.19],
      [-0.22 * w, d - 1.16],
      [-w + 0.17, d - 1.16],
    ],
    [s.top, 301.9, 301.9, s.top],
    C.spine,
  );
  fin(
    out,
    mesh,
    [
      [w - 0.12, 0.68 * d],
      [w - 0.12, -0.05 * d],
      [w - 0.78, -0.05 * d],
      [w - 0.78, 0.68 * d],
    ],
    [304.62, 296.83, 296.83, 304.62],
    C.wing,
  );
  fin(
    out,
    mesh,
    [
      [-w + 0.13, -0.13 * d],
      [-w + 0.73, -0.13 * d],
      [-w + 0.73, -0.83 * d],
      [-w + 0.13, -0.83 * d],
    ],
    [299.8, 299.8, 298.31, 298.31],
    C.glass,
  );
}

function build(out, detail) {
  const mesh = withFootprintCaps(out);
  podium(out, mesh, detail);
  facadeShell(out, mesh, detail);
  balconies(out, mesh, detail);
  crown(out, mesh);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
