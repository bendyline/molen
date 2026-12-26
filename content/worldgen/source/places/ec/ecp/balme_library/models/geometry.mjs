/** The Balme Library: white two-storey ranges under gabled tile roofs around four courts, and the stepped clock tower. */
import {
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.75 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.85 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.8 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Set-back shaded openings',
    roughness: 0.65,
  },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.85 },
};
const white = [0.86, 0.85, 0.81],
  tile = [0.44, 0.165, 0.095],
  brown = [0.17, 0.085, 0.055],
  shutter = [0.25, 0.11, 0.07],
  dark = [0.12, 0.145, 0.15],
  dial = [0.72, 0.74, 0.72],
  paving = [0.6, 0.55, 0.47],
  plinth = [0.42, 0.3, 0.2];
const base = -5.8;
const overhang = 1;
const thick = 0.24;

// A flat face that looks the way `to` points, whatever the order of its corners.
function face(out, slot, points, to, color) {
  const [a, b, c] = points,
    u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * to[0] + n[1] * to[1] + n[2] * to[2] < 0 ? points.toReversed() : points;
  if (p.length === 4) quad4(out, slot, ...p, color);
  else tri(out, slot, ...p, color);
}

// One range: a white block under a gabled roof. `axis` is the way its ridge runs; x0..z1 is the mapped roof edge.
function range(out, { axis, x0, x1, z0, z1, eave, rise, ends }) {
  const along = axis === 'x',
    [s0, s1, t0, t1] = along ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  const P = (s, y, t) => (along ? [s, y, t] : [t, y, s]);
  const mid = (t0 + t1) / 2,
    half = (t1 - t0) / 2,
    ridge = eave + rise,
    pitch = rise / half;
  const wall = half - overhang,
    top = eave + overhang * pitch - thick,
    peak = ridge - thick;
  const [e0, e1] = [s0 + (ends[0] ? overhang : 0), s1 - (ends[1] ? overhang : 0)];
  for (const side of [-1, 1]) {
    const w = mid + side * wall,
      t = mid + side * half;
    const strip = (slot, lo, hi, tint) =>
      face(out, slot, [P(e0, lo, w), P(e1, lo, w), P(e1, hi, w), P(e0, hi, w)], P(0, 0, side), tint);
    strip('stone', base, 0, plinth);
    strip('wall', 0, top, white);
    face(
      out,
      'roof',
      [P(s0, eave, t), P(s1, eave, t), P(s1, ridge, mid), P(s0, ridge, mid)],
      [0, 1, 0],
      tile,
    );
    face(
      out,
      'wood',
      [P(s0, eave - thick, t), P(s1, eave - thick, t), P(s1, peak, mid), P(s0, peak, mid)],
      [0, -1, 0],
      brown,
    );
    face(
      out,
      'wood',
      [P(s0, eave - thick, t), P(s1, eave - thick, t), P(s1, eave, t), P(s0, eave, t)],
      P(0, 0, side),
      brown,
    );
  }
  [
    [s0, e0, -1],
    [s1, e1, 1],
  ].forEach(([s, e, to], i) => {
    if (!ends[i]) return;
    const n = P(to, 0, 0);
    for (const side of [-1, 1]) {
      const t = mid + side * half;
      face(
        out,
        'wood',
        [P(s, eave - thick, t), P(s, eave, t), P(s, ridge, mid), P(s, peak, mid)],
        n,
        brown,
      );
    }
    const [a, b] = [mid - wall, mid + wall];
    face(out, 'stone', [P(e, base, a), P(e, base, b), P(e, 0, b), P(e, 0, a)], n, plinth);
    face(out, 'wall', [P(e, 0, a), P(e, 0, b), P(e, top, b), P(e, top, a)], n, white);
    face(out, 'wood', [P(e, top, a), P(e, top, b), P(e, peak, mid)], n, brown);
  });
}

// Whether a point stands inside another range or the tower block, up to the height `y`.
function covered(x, z, y, self) {
  const inside = (r, m, top) =>
    top > y && x > r.x0 + m && x < r.x1 - m && z > r.z0 + m && z < r.z1 - m;
  return (
    site.ranges.some((r) => r !== self && inside(r, 0.9, r.eave)) || inside(site.block, 1.3, 14)
  );
}

// An opening on a wall: a dark pane, and near by its sill and posts.
function opening(out, at, u, y0, y1, width, detail, color = dark, slot = 'glass') {
  const F = (v, y, d) => at(u + v, y, d);
  const n = at(0, 0, 1).map((v, i) => v - at(0, 0, 0)[i]);
  const h = width / 2;
  const plate = (s, a, b, lo, hi, d, tint) =>
    face(out, s, [F(a, lo, d), F(b, lo, d), F(b, hi, d), F(a, hi, d)], n, tint);
  plate(slot, -h, h, y0, y1, 0.05, color);
  if (detail < 2) return;
  if (slot === 'glass') {
    plate('trim', -0.06, 0.06, y0, y1, 0.1, white);
    plate('trim', -h, h, y1 - 0.62, y1 - 0.52, 0.1, white);
  } else plate('wood', -0.03, 0.03, y0, y1, 0.09, brown);
  if (detail < 3) return;
  const lo = F(-h - 0.1, y0 - 0.14, 0.02),
    hi = F(h + 0.1, y0, 0.16);
  box(
    out,
    'trim',
    lo.map((v, i) => Math.min(v, hi[i])),
    lo.map((v, i) => Math.max(v, hi[i])),
    white,
  );
}

const floors = [
  [1, 3.3],
  [5.9, 7.45],
];

function sides(out, r, detail) {
  const along = r.axis === 'x',
    [s0, s1, t0, t1] = along ? [r.x0, r.x1, r.z0, r.z1] : [r.z0, r.z1, r.x0, r.x1];
  const levels = r.eave > 6 ? floors : [[2.7, 3.45]];
  for (const side of [-1, 1]) {
    const w = side < 0 ? t0 + overhang : t1 - overhang;
    const at = (u, y, d) => (along ? [u, y, w + side * d] : [w + side * d, y, u]);
    const from = s0 + 1.6,
      count = Math.max(1, Math.round((s1 - s0 - 3.2) / 3)),
      step = (s1 - s0 - 3.2) / count;
    for (const [y0, y1] of levels) {
      let run;
      for (let i = 0; i <= count; i++) {
        const u = from + (i + 0.5) * step,
          [x, , z] = at(u, 0, 0.5);
        const open = i < count && !covered(x, z, y0, r);
        if (detail) {
          if (open) opening(out, at, u, y0, y1, step - 0.75, detail);
        } else if (open) run ??= u - step / 2;
        else if (run !== undefined) {
          const to = u - step / 2;
          opening(out, at, (run + to) / 2, y0, y1, to - run - 0.8, 0);
          run = undefined;
        }
      }
    }
  }
}

// The white gable ends: three brown shutters, and a small tiled canopy over the door below.
function gable(out, r, i, detail) {
  const along = r.axis === 'x',
    to = i ? 1 : -1;
  const mid = along ? (r.z0 + r.z1) / 2 : (r.x0 + r.x1) / 2;
  const e = along ? [r.x0, r.x1][i] - to * overhang : [r.z0, r.z1][i] - to * overhang;
  const at = (u, y, d) => (along ? [e + to * d, y, mid + u] : [mid + u, y, e + to * d]);
  for (const u of [-2.45, 0, 2.45])
    opening(out, at, u, 6.2, 8.25, 1.25, detail, shutter, 'wood');
  if (!detail || along) return;
  opening(out, at, 0, 0.5, 3.3, 3.6, detail);
  awning(out, at, 0, 5.4, 3.85, 4.55, 1.1, to);
}

function awning(out, at, u, width, y0, y1, reach) {
  const h = width / 2;
  const n = at(0, 0, 1).map((v, i) => v - at(0, 0, 0)[i]);
  const up = [n[0], 1, n[2]];
  const [a, b] = [u - h, u + h];
  face(out, 'roof', [at(a, y0, reach), at(b, y0, reach), at(b, y1, 0), at(a, y1, 0)], up, tile);
  face(
    out,
    'wood',
    [at(a, y0 - 0.15, reach), at(b, y0 - 0.15, reach), at(b, y0, reach), at(a, y0, reach)],
    n,
    brown,
  );
  face(
    out,
    'wood',
    [at(a, y0 - 0.15, reach), at(b, y0 - 0.15, reach), at(b, y0 - 0.15, 0), at(a, y0 - 0.15, 0)],
    [0, -1, 0],
    brown,
  );
  for (const v of [a, b]) {
    const s = at(v, 0, 0).map((c, i) => c - at(u, 0, 0)[i]);
    face(out, 'wood', [at(v, y0, reach), at(v, y1, 0), at(v, y0 - 0.15, 0)], s, brown);
    face(
      out,
      'wood',
      [at(v, y0 - 0.15, reach), at(v, y0, reach), at(v, y0 - 0.15, 0)],
      s,
      brown,
    );
  }
}

// Square rings [half width, height] around the tower axis, from low to high.
function stack(out, slot, rings, color) {
  const { cx, cz } = site.tower;
  for (let i = 1; i < rings.length; i++) {
    const [r0, y0] = rings[i - 1],
      [r1, y1] = rings[i];
    for (const [x, z] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      const P = (r, y, s) => [cx + x * r + z * s * r, y, cz + z * r - x * s * r];
      // Under an eave a ring grows outward: that face looks down.
      const down = r1 > r0 && y1 - y0 < 0.3;
      const flat = down ? [0, -1, 0] : r0 - r1 > y1 - y0 ? [0, 1, 0] : [x, 0.01, z];
      face(out, slot, [P(r0, y0, -1), P(r0, y0, 1), P(r1, y1, 1), P(r1, y1, -1)], flat, color);
    }
  }
}

function clockTower(out, detail) {
  const { cx, cz } = site.tower;
  const fronts = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ].map(([x, z]) => (half) => (u, y, d) => [
    cx + x * (half + d) + z * u,
    y,
    cz + z * (half + d) - x * u,
  ]);
  const eaveRoof = (r, y, curve) => {
    stack(
      out,
      'wood',
      [
        [curve.inner, y - 0.2],
        [r, y - 0.2],
      ],
      brown,
    );
    stack(
      out,
      'wood',
      [
        [r, y - 0.2],
        [r, y + 0.1],
      ],
      brown,
    );
    stack(out, 'roof', [[r, y + 0.1], ...curve.rings], tile);
  };
  // Main block, seven openings under the eaves, a thin moulding below them.
  stack(
    out,
    'wall',
    [
      [9.2, base],
      [9.2, 14.3],
    ],
    white,
  );
  eaveRoof(10.5, 14.4, {
    inner: 9.1,
    rings: detail
      ? [
          [7.9, 15.4],
          [3.3, 18],
        ]
      : [[3.3, 18]],
  });
  stack(
    out,
    'wall',
    [
      [3.5, 17.5],
      [3.5, 19.95],
    ],
    white,
  );
  eaveRoof(4.5, 20.05, {
    inner: 3.4,
    rings: detail
      ? [
          [3.4, 20.65],
          [2.3, 22],
        ]
      : [[2.3, 22]],
  });
  // Balcony.
  stack(
    out,
    'trim',
    [
      [1.7, 21.95],
      [2.55, 21.95],
      [2.55, 22.2],
      [1.7, 22.2],
    ],
    white,
  );
  if (detail) {
    for (const F of fronts) {
      const at = F(2.35);
      for (const [y0, y1] of [
        [22.65, 22.78],
        [23.25, 23.42],
      ]) {
        const p = [at(-2.4, y0, -0.06), at(2.4, y1, 0.06)];
        box(
          out,
          'trim',
          p[0].map((v, i) => Math.min(v, p[1][i])),
          p[0].map((v, i) => Math.max(v, p[1][i])),
          white,
        );
      }
      for (const u of detail > 1 ? [-2.35, -1.2, 0, 1.2] : [-2.35]) {
        const p = [at(u - 0.11, 22.2, -0.1), at(u + 0.11, 23.6, 0.1)];
        box(
          out,
          'trim',
          p[0].map((v, i) => Math.min(v, p[1][i])),
          p[0].map((v, i) => Math.max(v, p[1][i])),
          white,
        );
      }
    }
  }
  // Clock stage, its small roof, the louvred stage, the cap and the mast.
  stack(
    out,
    'wall',
    [
      [1.85, 21.8],
      [1.7, 27.6],
      [1.95, 27.8],
      [1.95, 28.1],
    ],
    white,
  );
  eaveRoof(2.15, 28.3, { inner: 1.8, rings: [[1.3, 29.1]] });
  stack(
    out,
    'wall',
    [
      [1.2, 28.9],
      [1.15, 31.4],
    ],
    white,
  );
  eaveRoof(1.42, 31.6, {
    inner: 1.1,
    rings: detail
      ? [
          [0.75, 32.3],
          [0.42, 32.6],
          [0.55, 33.1],
          [0.16, 34],
        ]
      : [[0.16, 34]],
  });
  stack(
    out,
    'wood',
    [
      [0.09, 33.7],
      [0.02, 36.8],
    ],
    brown,
  );
  for (const [i, F] of fronts.entries()) {
    const block = F(9.2);
    if (detail)
      for (let j = -3; j <= 3; j++)
        opening(out, block, j * 1.57, 12.4, 13.75, 1.12, detail > 2 ? 2 : 1);
    else opening(out, block, 0, 12.4, 13.75, 10.6, 0);
    if (detail) {
      const p = [block(-9.24, 12.05, 0), block(9.24, 12.2, 0.12)];
      box(
        out,
        'trim',
        p[0].map((v, k) => Math.min(v, p[1][k])),
        p[0].map((v, k) => Math.max(v, p[1][k])),
        white,
      );
      for (let j = -1; j <= 1; j++) opening(out, F(3.5), j * 1.05, 18.55, 19.5, 0.85, 1);
      opening(out, F(1.17), 0, 29.7, 31, 1.35, 1, shutter, 'wood');
    }
    if (i === 0 && detail) {
      opening(out, block, 0, 8.2, 8.95, 6.4, 1);
      awning(out, block, 0, 8.4, 9.2, 10.1, 1.1);
    }
    clock(out, F(1.8), detail);
  }
}

function clock(out, at, detail) {
  const cy = 26,
    n = [8, 12, 20, 28][detail];
  const to = at(0, 0, 1).map((v, i) => v - at(0, 0, 0)[i]);
  const plate = (a, b, lo, hi, d, tint) =>
    face(out, 'trim', [at(a, lo, d), at(b, lo, d), at(b, hi, d), at(a, hi, d)], to, tint);
  if (detail) plate(-1.4, 1.4, 24.6, 27.4, 0.06, [0.42, 0.45, 0.45]);
  const ring = (r, d, tint) => {
    for (let i = 0; i < n; i++) {
      const [p, q] = [i, i + 1].map((k) => {
        const a = (2 * Math.PI * k) / n;
        return at(r * Math.sin(a), cy + r * Math.cos(a), d);
      });
      face(out, 'trim', [at(0, cy, d), p, q], to, tint);
    }
  };
  if (detail > 1) ring(1.28, 0.1, dark);
  ring(1.12, 0.14, dial);
  if (!detail) return;
  const hand = (angle, length, width, d) => {
    const [s, c] = [Math.sin(angle), Math.cos(angle)];
    const p = (l, w) => at(l * s + w * c, cy + l * c - w * s, d);
    face(out, 'trim', [p(-0.15, -width), p(-0.15, width), p(length, width), p(length, -width)], to, dark);
  };
  hand(-0.5, 0.62, 0.07, 0.18);
  hand(0.1, 0.95, 0.05, 0.22);
  if (detail > 1)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        [s, c] = [Math.sin(a), Math.cos(a)];
      const p = (l, w) => at(l * s + w * c, cy + l * c - w * s, 0.18);
      face(out, 'trim', [p(0.88, -0.05), p(0.88, 0.05), p(1.05, 0.05), p(1.05, -0.05)], to, dark);
    }
}

// Ventilator turrets where the two inner wings cross the middle range.
function turret(out, [x, z], detail) {
  const wall = 1.35,
    eave = 2.05;
  box(out, 'wood', [x - wall, 10.2, z - wall], [x + wall, 12.75, z + wall], brown);
  for (const [dx, dz] of [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ]) {
    const P = (r, y, s) => [x + dx * r + dz * s * r, y, z + dz * r - dx * s * r];
    face(out, 'roof', [P(eave, 12.6, -1), P(eave, 12.6, 1), [x, 14.2, z]], [dx, 1, dz], tile);
    if (detail)
      face(
        out,
        'wood',
        [P(eave, 12.55, -1), P(eave, 12.55, 1), P(wall, 12.55, 1), P(wall, 12.55, -1)],
        [0, -1, 0],
        brown,
      );
  }
}

// The entrance: a round arch in the front range, two narrow shutters and broad steps.
function entrance(out, detail) {
  const z = site.entry.z,
    at = (u, y, d) => [u, y, z + d];
  const half = 1.9,
    spring = 2.35,
    floor = 0.2,
    n = [6, 8, 12, 18][detail];
  const arc = (r, d) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n;
      return at(r * Math.cos(a), spring + r * Math.sin(a), d);
    });
  const inner = arc(half, 0.05);
  face(
    out,
    'glass',
    [at(-half, floor, 0.05), at(half, floor, 0.05), at(half, spring, 0.05), at(-half, spring, 0.05)],
    [0, 0, 1],
    dark,
  );
  for (let i = 0; i < n; i++)
    face(out, 'glass', [at(0, spring, 0.05), inner[i], inner[i + 1]], [0, 0, 1], dark);
  if (detail) {
    const [a, b] = [arc(half, 0.22), arc(half + 0.38, 0.22)];
    for (let i = 0; i < n; i++) {
      face(out, 'trim', [a[i], b[i], b[i + 1], a[i + 1]], [0, 0, 1], white);
      const c = arc(half + 0.38, 0);
      const mid = Math.PI * ((i + 0.5) / n);
      face(out, 'trim', [b[i], b[i + 1], c[i + 1], c[i]], [Math.cos(mid), Math.sin(mid), 0], white);
      const e = arc(half, 0);
      face(out, 'trim', [a[i], a[i + 1], e[i + 1], e[i]], [-Math.cos(mid), -Math.sin(mid), 0], white);
    }
    for (const s of [-1, 1]) {
      const [u, v] = [s * half, s * (half + 0.38)];
      box(out, 'trim', [Math.min(u, v), floor, z - 0.02], [Math.max(u, v), spring, z + 0.22], white);
      opening(out, at, s * 4, 1, 2.9, 0.75, Math.min(detail, 2), shutter, 'wood');
    }
  }
  const steps = detail ? 4 : 2;
  for (let i = 0; i < steps; i++) {
    const y = floor - (0.68 * i) / steps;
    box(
      out,
      'stone',
      [-4.6 - i * 0.35, -3, z - 0.3 + i * 0.01],
      [4.6 + i * 0.35, y, z + 1.3 + i * 0.45],
      paving,
    );
  }
}

function library(out, detail) {
  for (const r of site.ranges) {
    range(out, r);
    if (!r.blind) sides(out, r, detail);
    r.ends.forEach((open, i) => {
      if (open && r.eave > 6) gable(out, r, i, detail);
    });
  }
  clockTower(out, detail);
  for (const at of site.turrets) turret(out, at, detail);
  entrance(out, detail);
}
export const buildSkyline = (out) => library(out, 0);
export const buildDistrict = (out) => library(out, 1);
export const buildStreet = (out) => library(out, 2);
export const buildCloseup = (out) => library(out, 3);
