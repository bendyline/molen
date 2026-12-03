import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  foundation: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.88, metallic: 0.06 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.76 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
};
const C = {
  wall: rgb('c4b398'),
  foundation: rgb('a99c85'),
  trim: rgb('cdbda5'),
  tile: rgb('b47d5c'),
  copper: rgb('89a49d'),
  glass: rgb('606d6b'),
  door: rgb('615347'),
};
const {
  parts,
  grade,
  foundation,
  frame: { origin, u, v },
} = site;
const Y = (y) => grade + y,
  ground = foundation - grade;
const ring = (p) => p.shapes[0][0];
const center = (r) => r.reduce(([x, z], p) => [x + p[0] / r.length, z + p[1] / r.length], [0, 0]);
const direction = ([x, z]) => [u, v].map(([a, b]) => a * (x - origin[0]) + b * (z - origin[1]));
const P = (x, z) => [origin[0] + u[0] * x + v[0] * z, origin[1] + u[1] * x + v[1] * z];
const face = (r) => outwardRing(r).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
function reduced(r) {
  const spaced = r.filter(
    ([x, z], i) => i === 0 || Math.hypot(x - r[i - 1][0], z - r[i - 1][1]) > 1.25,
  );
  const clean = spaced.filter(([x, z], i) => {
    const [a, b] = spaced[(i + spaced.length - 1) % spaced.length],
      [c, d] = spaced[(i + 1) % spaced.length];
    const length = Math.hypot(c - a, d - b);
    return length < 0.001 || Math.abs((c - a) * (z - b) - (d - b) * (x - a)) / length > 0.28;
  });
  return clean.length >= 4 ? clean : r;
}
const span = (r) =>
  [0, 1].map((i) => {
    const a = r.map((p) => direction(p)[i]);
    return [Math.min(...a), Math.max(...a)];
  });
function block(mesh, p, b, h, topSlot = 'tile') {
  for (const [r, ...holes] of p.shapes)
    extrude(mesh, 'wall', r, Y(b), Y(h), C.wall, { holes, topSlot, topColor: C[topSlot] });
}
function hip(out, r, y, h, color = 'tile') {
  const c = center(r),
    q = outwardRing(r);
  const a = q.map(([x, z]) => [x, Y(y), z]);
  const b = q.map(([x, z]) => [c[0] + (x - c[0]) * 0.21, Y(h), c[1] + (z - c[1]) * 0.21]);
  for (let i = 0; i < a.length; i++) {
    const k = (i + 1) % a.length;
    quad4(out, color, a[i], a[k], b[k], b[i], C[color]);
  }
  fan(out, color, b, C[color]);
}
function gable(out, r, eave, ridge, across, level) {
  const [x, z] = span(r),
    a = across ? z : x,
    b = across ? x : z,
    m = (b[0] + b[1]) * 0.5,
    p = across ? (t) => P(m, t) : (t) => P(t, m);
  gableRoof(out, 'tile', p(a[0]), p(a[1]), b[1] - b[0], Y(eave), Y(ridge), C.tile, {
    overhang: level === 0 ? 0.1 : 0.2,
    endSlot: 'wall',
    endColor: C.wall,
  });
}
function band(out, F, y, d, h = 0.21) {
  fbox(out, 'trim', F, -0.076, F.length + 0.076, Y(y), Y(y + h), -0.08, d, C.trim);
}
function lancet(out, F, u, lo, w, h, level, { round = false, door = false } = {}) {
  const slot = door ? 'door' : 'glass',
    x = w * 0.5,
    r = Math.min(h * 0.69, x * (round ? 1 : 1.66)),
    s = lo + h - r;
  if (level <= 2) {
    const d = 0.049;
    const p = (x, y) => F.P(u + x, Y(y), d);
    fan(
      out,
      slot,
      [
        p(-x, lo),
        p(x, lo),
        p(x, s),
        p(x * 0.66, s + r * 0.63),
        p(0, s + r),
        p(-x * 0.66, s + r * 0.63),
        p(-x, s),
      ],
      C[slot],
    );
    if (level === 2 && !door) {
      quad4(
        out,
        'trim',
        F.P(u - 0.037, Y(lo), 0.064),
        F.P(u + 0.037, Y(lo), 0.064),
        F.P(u + 0.037, Y(s + r * 0.69), 0.064),
        F.P(u - 0.037, Y(s + r * 0.69), 0.064),
        C.trim,
      );
    }
  } else {
    opening(out, F, u, Y(lo), w, h, {
      head: round ? 'round' : 'pointed',
      rise: r,
      d: 0.054,
      glassSlot: slot,
      glass: C[slot],
      frameSlot: 'trim',
      frame: C.trim,
      frameWidth: 0.13,
      frameDepth: 0.13,
      mullions: door ? 0 : w > 2.5 ? 2 : 1,
      sill: !door,
    });
  }
}
function skylineWindows(out, r, b, h, level) {
  if (level !== 0) return;
  for (const F of face(r).filter((f) => f.length >= 6 && f.normal[1] > 0.65))
    lancet(out, F, F.length * 0.5, b, 1.2, h, 0);
}
function towers(out, mesh, level) {
  for (const p of parts.westTowers) {
    const r = ring(p),
      c = center(r);
    block(mesh, p, ground, 49, 'copper');
    const s = level === 0 ? 6 : 8;
    lathe(
      out,
      'copper',
      c,
      [
        [Y(48.75), 4.12, 4.12],
        [Y(51.33), 3.7, 3.7],
        [Y(63.0), 1.43, 1.43],
        [Y(70), 0.055, 0.055],
      ],
      s,
      C.copper,
      { rotation: Math.PI / 8 },
    );
    skylineWindows(out, r, 35.8, 7.42, level);
    if (level >= 1)
      for (const F of face(r)) {
        const tiers =
          level === 1
            ? [
                [27.18, 5.92],
                [37.44, 8.0],
              ]
            : [
                [17.6, 5.05],
                [27.18, 5.92],
                [37.44, 8.0],
              ];
        for (const [b, h] of tiers) {
          band(out, F, b - 0.52, 0.21, 0.2);
          for (const t of level === 1 ? [0.3, 0.7] : [0.255, 0.5, 0.745])
            lancet(out, F, F.length * t, b, F.length * 0.159, h, level);
        }
        if (level >= 2) band(out, F, 46.65, 0.28, 0.24);
        band(out, F, 48.29, 0.28, 0.47);
        for (const t of level === 1 ? [0.15] : [0.1, 0.88]) {
          const [x, , z] = F.P(F.length * t, 0, 0.065);
          lathe(
            out,
            'trim',
            [x, z],
            [
              [Y(46.7), 0.39, 0.39],
              [Y(50.77), 0.37, 0.37],
            ],
            5,
            C.trim,
          );
          lathe(
            out,
            'copper',
            [x, z],
            [
              [Y(50.74), 0.47, 0.47],
              [Y(54.7 + t * 0.38), 0.035, 0.035],
            ],
            5,
            C.copper,
          );
        }
      }
  }
  for (const p of parts.eastTowers) {
    const r = ring(p),
      c = center(r);
    block(mesh, p, ground, 46.8, 'copper');
    lathe(
      out,
      'copper',
      c,
      [
        [Y(46.65), 3.88, 3.88],
        [Y(47.65), 3.79, 3.79],
        [Y(49.28), 3.17, 3.17],
        [Y(51.9), 2.51, 2.51],
        [Y(53.13), 1.65, 1.65],
      ],
      level === 0 ? 6 : 10,
      C.copper,
      { rotation: Math.PI / 8 },
    );
    lathe(
      out,
      'trim',
      c,
      [
        [Y(53.05), 1.37, 1.37],
        [Y(55.83), 1.2, 1.2],
      ],
      6,
      C.trim,
    );
    lathe(
      out,
      'copper',
      c,
      [
        [Y(55.75), 1.39, 1.39],
        [Y(56.98), 0.95, 0.95],
        [Y(58.09), 0.44, 0.44],
        [Y(60.0), 0.044, 0.044],
      ],
      6,
      C.copper,
    );
    if (level >= 1)
      for (const F of face(r)) {
        for (const [b, h] of level === 1
          ? [
              [33.16, 5.07],
              [40.75, 4.44],
            ]
          : [
              [20.1, 4.35],
              [33.16, 5.07],
              [40.75, 4.44],
            ])
          lancet(out, F, F.length * 0.5, b, Math.min(1.59, F.length * 0.57), h, level, {
            round: true,
          });
        if (F.length > 1.4) band(out, F, 45.98, 0.18, 0.28);
      }
  }
}

function cathedral(out, mesh, level) {
  const core = [
    [parts.nave, 14.7, 18.09, false],
    [parts.ridge, 19.17, 24.05, false],
    [parts.transept, 17.63, 24.05, true],
    [parts.westChoir, 17.8, 20.01, true],
    [parts.eastChoir, 12.5, 16.18, true],
  ];
  for (const [p, b, h, cross] of core) {
    block(mesh, p, ground, b);
    gable(out, ring(p), b, h, cross, level);
    if (level === 0 || (level === 1 && p === parts.ridge)) continue;
    for (const F of face(ring(p)).filter((f) => f.length >= 8.0)) {
      const n = Math.ceil(F.length / (p === parts.ridge ? 8.2 : 5.0));
      for (let j = 0; j < n; j++) {
        const u = (F.length * (j + 0.51)) / n;
        lancet(out, F, u, b - 6.77, p === parts.ridge ? 1.34 : 1.61, 4.22, level);
      }
      band(out, F, b - 0.22, 0.1);
    }
  }
  for (const p of parts.apses) {
    const r = ring(p);
    block(mesh, p, ground, 17.92);
    hip(out, r, 17.9, 24.02);
    if (level >= 1)
      for (const F of face(r)) {
        if (F.length < 2.5 || F.length > 15.5) continue;
        lancet(out, F, F.length * 0.52, 6.92, Math.min(F.length * 0.64, 2.52), 8.4, level);
        band(out, F, 17.31, 0.13);
      }
  }
  if (level >= 1) {
    for (const [i, p] of parts.buttresses.entries())
      if (level >= 2 || i % 2 === 0) block(mesh, p, ground, level === 1 ? 14.42 : 15.38);
  }
}

function close(out, mesh, level) {
  for (const p of [site.cloister, site.annex]) {
    const shapes = level === 0 ? p.shapes.map((poly) => poly.map(reduced)) : p.shapes;
    block(mesh, { shapes }, ground, 5.62);
  }
  const dominant = new Set([688942406, 688942407, 688942408, 688942405, 688942409]);
  for (const p of parts.ancillary) {
    if (level === 0 && !dominant.has(p.id)) continue;
    const r = level === 0 ? reduced(ring(p)) : ring(p),
      [x, z] = span(r),
      w = x[1] - x[0],
      d = z[1] - z[0];
    const h = p.height,
      b = h - (h >= 14 ? 4.5 : 2.2);
    block(mesh, level === 0 ? { shapes: [[r]] } : p, ground, b);
    if (level >= 1 && r.length >= 7 && r.length <= 12) hip(out, r, b, h);
    else gable(out, r, b, h, d > w, level);
    if (level >= 2 || (level === 1 && dominant.has(p.id)))
      for (const F of face(r).filter((f) => f.length > (level === 1 ? 9.9 : 4.9))) {
        const n = Math.max(1, Math.round(F.length / 4.15));
        for (let j = 0; j < n; j++) {
          const u = (F.length * (j + 0.58)) / n;
          lancet(out, F, u, b > 7 ? b - 4.28 : 1.05, 1.16, b > 7 ? 2.4 : 3.26, level, {
            round: h < 10,
          });
        }
      }
  }
  if (level >= 1) {
    const wings = [
      [
        [-35.7, 18.1],
        [-32.3, 53.33],
      ],
      [
        [-30.82, 43.75],
        [2.65, 49.16],
      ],
      [
        [-18.88, 16.28],
        [11.7, 18.75],
      ],
    ];
    for (const [a, b] of wings) {
      const F = wallFace(a, b),
        n = Math.floor(F.length / 2.59);
      for (let j = 0; j < n; j++) {
        const u = (F.length * (j + 0.48)) / n;
        lancet(out, F, u, 0.7, 1.54, 3.63, level, { round: true });
      }
    }
  }
}
function draw(out, level) {
  const mesh = withFootprintCaps(out);
  if (level >= 1)
    extrude(
      mesh,
      'foundation',
      level === 1 ? reduced(site.outline) : site.outline,
      foundation,
      Y(1.14),
      C.foundation,
    );
  cathedral(out, mesh, level);
  towers(out, mesh, level);
  close(out, mesh, level);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
