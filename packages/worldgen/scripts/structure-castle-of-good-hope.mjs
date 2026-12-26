/** Five-bastion Cape Town fort, its open native yards and the Kat courtyard pediment. */
import './install-deterministic-math.mjs';
import fs from 'node:fs';
import earcut from 'earcut';
import { beam, normalFor, sphere } from './authored-structure-mesh.mjs';
import { rgb } from './landmark-model-helpers.mjs';
import { quad } from './structure-mesh.mjs';

const plan = JSON.parse(
  fs.readFileSync(
    new URL(
      '../../../content/worldgen/source/places/k3/k3v/castle_of_good_hope/plan-controls.json',
      import.meta.url,
    ),
  ),
);
const ref = 'palette:#ffffff';
const colors = {
  stone: rgb('a89d85'),
  roof: rgb('a49e89'),
  plaster: rgb('cfb269'),
  trim: rgb('ded9bc'),
  dark: rgb('35483b'),
  metal: rgb('47483e'),
  brick: rgb('b39a6b'),
  slate: rgb('78868f'),
};
const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.98, metallic: 0 },
  roof: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.98, metallic: 0 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96, metallic: 0 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.95, metallic: 0 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.92, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.87, metallic: 0.15 },
  brick: { slot: 'wall', graph: 'stone_limestone', roughness: 0.97, metallic: 0 },
  slate: { slot: 'trim', graph: 'stone_limestone', roughness: 0.94, metallic: 0 },
};
const signedArea = (r) =>
  r.reduce((s, p, i) => {
    const q = r[(i + 1) % r.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0) / 2;
function ring(r, outer = true) {
  const q = r.filter(
    (p, i) =>
      Math.hypot(
        p[0] - r[(i + r.length - 1) % r.length][0],
        p[1] - r[(i + r.length - 1) % r.length][1],
      ) > 0.01,
  );
  return signedArea(q) < 0 === outer ? q : [...q].reverse();
}
function tri(out, slot, ps, target = null) {
  if (target && normalFor(...ps).reduce((s, v, i) => s + v * target[i], 0) < 0)
    ps = [ps[0], ps[2], ps[1]];
  out.addTriangle(
    slot,
    ref,
    ps,
    normalFor(...ps),
    ps.map((p) => [p[0], p[2]]),
    colors[slot],
  );
}
function cap(out, rings, y, slot, up = true) {
  const pts = rings.flat(),
    starts = rings.slice(1).map((_, i) => rings.slice(0, i + 1).reduce((s, r) => s + r.length, 0));
  const ix = earcut(pts.flat(), starts);
  for (let i = 0; i < ix.length; i += 3)
    tri(
      out,
      slot,
      ix.slice(i, i + 3).map((j) => [pts[j][0], y, pts[j][1]]),
      [0, up ? 1 : -1, 0],
    );
}
function inset(r, distance) {
  return r.map((p, i) => {
    const a = r[(i + r.length - 1) % r.length],
      b = r[(i + 1) % r.length];
    const la = Math.hypot(p[0] - a[0], p[1] - a[1]),
      lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const n = [-(p[1] - a[1]) / la - (b[1] - p[1]) / lb, (p[0] - a[0]) / la + (b[0] - p[0]) / lb];
    const len = Math.hypot(...n) || 1;
    return [p[0] - (distance * n[0]) / len, p[1] - (distance * n[1]) / len];
  });
}
function frameAt(center, u) {
  const n = [-u[1], u[0]];
  return (x, y, z = 0) => [center[0] + u[0] * x + n[0] * z, y, center[1] + u[1] * x + n[1] * z];
}
function facade(out, a, b, h, d) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len],
    n = [-u[1], 0, u[0]],
    p = frameAt(a, u);
  const boundary = [
      [0, -0.4],
      [len, -0.4],
      [len, h],
      [0, h],
    ],
    holes = [];
  if (d > 0 && len > 5) {
    const count = Math.max(1, Math.floor(len / (d === 1 ? 13 : 5.1))),
      levels = d === 1 ? [4.9] : [1.15, 4.85];
    for (const y of levels)
      for (let i = 0; i < count; i++) {
        const x = (len * (i + 0.5)) / count,
          w = 0.95;
        holes.push([
          [x - w / 2, y],
          [x + w / 2, y],
          [x + w / 2, y + 1.55],
          [x - w / 2, y + 1.55],
        ]);
      }
  }
  const rings = [boundary, ...holes],
    pts = rings.flat(),
    starts = holes.map((_, i) => 4 + i * 4),
    ix = earcut(pts.flat(), starts);
  for (let i = 0; i < ix.length; i += 3)
    tri(
      out,
      'plaster',
      ix.slice(i, i + 3).map((j) => p(...pts[j])),
      n,
    );
  for (const r of holes) {
    capPanel(
      out,
      r.map((q) => p(q[0], q[1], -0.22)),
      'dark',
      n,
    );
    for (let i = 0; i < 4; i++) {
      const a = r[i],
        b = r[(i + 1) % 4],
        ps = [p(...a), p(...b), p(b[0], b[1], -0.22), p(a[0], a[1], -0.22)];
      quad(out, 'trim', ps, normalFor(...ps), colors.trim);
      if (d === 3 || (d === 2 && (i === 0 || i === 2)))
        beam(out, 'trim', p(a[0], a[1], 0.025), p(b[0], b[1], 0.025), 0.13, 0.12, colors.trim);
    }
    if (d === 3) {
      const x = (r[0][0] + r[1][0]) / 2,
        y = r[0][1];
      beam(out, 'trim', p(x, y, -0.14), p(x, y + 1.55, -0.14), 0.045, 0.06, colors.trim);
      beam(
        out,
        'trim',
        p(x - 0.47, y + 0.79, -0.14),
        p(x + 0.47, y + 0.79, -0.14),
        0.045,
        0.06,
        colors.trim,
      );
      for (const side of [-1, 1]) {
        const c = x + side * 0.76;
        capPanel(
          out,
          [
            [c - 0.23, y],
            [c + 0.23, y],
            [c + 0.23, y + 1.55],
            [c - 0.23, y + 1.55],
          ].map((q) => p(...q, 0.055)),
          'dark',
          n,
        );
        for (let k = 1; k < 4; k++)
          beam(
            out,
            'dark',
            p(c - 0.22, y + k * 0.36, 0.075),
            p(c + 0.22, y + k * 0.36, 0.075),
            0.045,
            0.035,
            colors.dark,
          );
      }
    }
  }
  if (d > 0 && (d > 1 || len > 3))
    beam(out, 'trim', p(0, h - 0.1, 0.08), p(len, h - 0.1, 0.08), 0.34, 0.28, colors.trim);
  if (d > 1 && len > 5)
    beam(out, 'trim', p(0, 0.3, 0.07), p(len, 0.3, 0.07), 0.22, 0.2, colors.trim);
}
function capPanel(out, ps, slot, target) {
  const n = normalFor(...ps),
    axis = Math.abs(n[1]) > 0.8 ? 1 : Math.abs(n[0]) > 0.8 ? 0 : 2;
  const flat = ps.flatMap((p) =>
      axis === 1 ? [p[0], p[2]] : axis === 0 ? [p[2], p[1]] : [p[0], p[1]],
    ),
    ix = earcut(flat);
  for (let i = 0; i < ix.length; i += 3)
    tri(
      out,
      slot,
      ix.slice(i, i + 3).map((j) => ps[j]),
      target,
    );
}
function arch(w, spring, bottom, d) {
  const r = [
      [-w / 2, bottom],
      [w / 2, bottom],
      [w / 2, spring],
    ],
    n = [5, 7, 12, 18][d];
  for (let i = 1; i <= n; i++) {
    const a = (i / n) * Math.PI;
    r.push([(Math.cos(a) * w) / 2, spring + (Math.sin(a) * w) / 2]);
  }
  return r;
}
/**
 * The entrance after an open photograph of 2016: a portal of blue stone with a gable before the
 * curtain wall, and behind it the eight-sided brick bell tower in two stages under a low dome.
 */
function gate(out, d) {
  const n = [plan.approach[0] - plan.mainEntrance[0], plan.approach[1] - plan.mainEntrance[1]],
    l = Math.hypot(...n),
    // Along the wall, right-handed with the outward direction.
    u = [n[1] / l, -n[0] / l],
    middle = [plan.approach[0] + u[0] * 0.06, plan.approach[1] + u[1] * 0.06],
    p = frameAt(middle, u),
    dir = (x, y, z) => [u[0] * x - u[1] * z, y, u[1] * x + u[0] * z],
    face = (slot, points, target) =>
      capPanel(
        out,
        points.map((q) => p(...q)),
        slot,
        dir(...target),
      ),
    box = (slot, x0, x1, y0, y1, z0, z1) => {
      face(
        slot,
        [
          [x0, y0, z1],
          [x1, y0, z1],
          [x1, y1, z1],
          [x0, y1, z1],
        ],
        [0, 0, 1],
      );
      face(
        slot,
        [
          [x0, y0, z0],
          [x1, y0, z0],
          [x1, y1, z0],
          [x0, y1, z0],
        ],
        [0, 0, -1],
      );
      for (const [x, k] of [
        [x0, -1],
        [x1, 1],
      ])
        face(
          slot,
          [
            [x, y0, z0],
            [x, y0, z1],
            [x, y1, z1],
            [x, y1, z0],
          ],
          [k, 0, 0],
        );
      for (const [y, k] of [
        [y0, -1],
        [y1, 1],
      ])
        face(
          slot,
          [
            [x0, y, z0],
            [x1, y, z0],
            [x1, y, z1],
            [x0, y, z1],
          ],
          [0, k, 0],
        );
    };
  const W = 2.62,
    back = -2,
    wallFront = -0.1,
    hole = arch(3.0, 2.45, 0.12, d);
  // Brick field with the archway; the passage behind the leaves stays closed.
  const outline = [
      [-W, -0.35],
      [W, -0.35],
      [W, 4.95],
      [-W, 4.95],
    ],
    pts = [...outline, ...hole],
    ix = earcut(pts.flat(), [4]),
    normal = dir(0, 0, 1);
  for (let i = 0; i < ix.length; i += 3)
    tri(
      out,
      'brick',
      ix.slice(i, i + 3).map((j) => p(...pts[j], wallFront)),
      normal,
    );
  for (const k of [-1, 1])
    face(
      'brick',
      [
        [k * W, -0.35, back],
        [k * W, -0.35, wallFront],
        [k * W, 4.95, wallFront],
        [k * W, 4.95, back],
      ],
      [k, 0, 0],
    );
  const deep = d > 0 ? -0.85 : wallFront + 0.03;
  capPanel(
    out,
    hole.map((q) => p(...q, deep)),
    'dark',
    normal,
  );
  if (d > 0) {
    for (let i = 0; i < hole.length; i++) {
      const a = hole[i],
        b = hole[(i + 1) % hole.length],
        c = [0, 2.2];
      face(
        'brick',
        [
          [...a, wallFront],
          [...b, wallFront],
          [...b, deep],
          [...a, deep],
        ],
        [c[0] - (a[0] + b[0]) / 2, c[1] - (a[1] + b[1]) / 2, 0],
      );
    }
    if (d > 1) {
      const bars = d === 2 ? 5 : 13;
      for (let i = 0; i < bars; i++) {
        const x = -1.4 + (2.8 * i) / (bars - 1);
        beam(
          out,
          'metal',
          p(x, 0.15, deep + 0.1),
          p(x, 2.75, deep + 0.1),
          0.05,
          0.05,
          colors.metal,
        );
      }
      for (const y of [0.45, 1.35, 2.4])
        beam(
          out,
          'metal',
          p(-1.48, y, deep + 0.1),
          p(1.48, y, deep + 0.1),
          0.08,
          0.08,
          colors.metal,
        );
    }
  }
  // Pilasters, frieze, cornice and gable of blue stone.
  for (const k of [-1, 1]) {
    const x = k * 2.16;
    box('slate', x - 0.37, x + 0.37, -0.35, 4.1, wallFront - 0.05, 0.12);
    if (d > 0) {
      box('slate', x - 0.43, x + 0.43, 4.1, 4.4, wallFront - 0.05, 0.2);
      box('slate', x - 0.52, x + 0.52, 4.4, 4.95, wallFront - 0.05, 0.3);
      if (d > 1) box('slate', x - 0.44, x + 0.44, -0.35, 0.3, wallFront - 0.05, 0.2);
    }
  }
  box('slate', -W, W, 4.95, 5.45, back, 0.12);
  box('slate', -W - 0.12, W + 0.12, 5.45, 5.9, back, 0.36);
  const g = [
    [-W - 0.12, 5.9],
    [W + 0.12, 5.9],
    [0, 7.75],
  ];
  face(
    'slate',
    g.map((q) => [...q, 0.12]),
    [0, 0, 1],
  );
  face(
    'slate',
    g.map((q) => [...q, back]),
    [0, 0, -1],
  );
  face(
    'slate',
    [
      [...g[1], 0.12],
      [...g[1], back],
      [...g[2], back],
      [...g[2], 0.12],
    ],
    [1, 1.4, 0],
  );
  face(
    'slate',
    [
      [...g[0], 0.12],
      [...g[0], back],
      [...g[2], back],
      [...g[2], 0.12],
    ],
    [-1, 1.4, 0],
  );
  if (d > 0) {
    beam(out, 'slate', p(-W - 0.05, 5.98, 0.16), p(0, 7.72, 0.16), 0.22, 0.3, colors.slate);
    beam(out, 'slate', p(W + 0.05, 5.98, 0.16), p(0, 7.72, 0.16), 0.22, 0.3, colors.slate);
  }
  if (d > 1) {
    // Shield, crown and scrolls of the gable in simple relief.
    sphere(out, 'slate', p(0, 6.48, 0.14), [0.52, 0.5, 0.16], colors.slate, 4 * d, 2 * d);
    box('slate', -0.32, 0.32, 7.06, 7.42, 0.1, 0.3);
    for (const k of [-1, 1])
      sphere(out, 'slate', p(k * 1.12, 6.2, 0.13), [0.34, 0.2, 0.12], colors.slate, 3 * d, 2 * d);
    for (const x of d === 2 ? [] : [-1.02, -0.51, 0, 0.51, 1.02])
      box('slate', x - 0.17, x + 0.17, 5.0, 5.36, 0.1, 0.18);
  }
  // Bell tower: flats toward the four sides, wall thickness 0.3 m in the open stage.
  const cz = -3.2,
    ring8 = (flat, y) =>
      Array.from({ length: 8 }, (_, i) => {
        const a = ((i + 0.5) / 8) * Math.PI * 2,
          q = flat / 2 / Math.cos(Math.PI / 8);
        return [q * Math.cos(a), y, cz + q * Math.sin(a)];
      }),
    skin = (slot, profile, inward = false) => {
      for (let j = 1; j < profile.length; j++) {
        const a = ring8(...profile[j - 1]),
          b = ring8(...profile[j]);
        for (let i = 0; i < 8; i++) {
          const k = (i + 1) % 8,
            m = [a[i][0] + a[k][0], profile[j - 1][0] - profile[j][0], a[i][2] + a[k][2] - 2 * cz];
          face(slot, [a[i], a[k], b[k], b[i]], inward ? m.map((v) => -v) : m);
        }
      }
    },
    lid = (slot, flat, y, up) => face(slot, ring8(flat, y), [0, up, 0]);
  skin('brick', [
    [3.75, 6.8],
    [3.75, 9.5],
    [3.98, 9.72],
    [3.98, 10.05],
  ]);
  lid('brick', 3.75, 6.8, -1);
  lid('brick', 3.98, 10.05, 1);
  const B = 2.75,
    y0 = 10.05,
    y1 = 12.7;
  if (d === 0) {
    skin('brick', [
      [B, y0],
      [B, y1],
    ]);
    for (const [x, z] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]) {
      const c = [x * (B / 2 + 0.03), cz + z * (B / 2 + 0.03)],
        t = [z * 0.28, x * 0.28];
      face(
        'dark',
        [
          [c[0] - t[0], 10.2, c[1] - t[1]],
          [c[0] + t[0], 10.2, c[1] + t[1]],
          [c[0] + t[0], 12.35, c[1] + t[1]],
          [c[0] - t[0], 12.35, c[1] - t[1]],
        ],
        [x, 0, z],
      );
    }
  } else {
    const outside = ring8(B, y0),
      inside = ring8(B - 0.6, y0);
    for (let i = 0; i < 8; i++) {
      const k = (i + 1) % 8,
        side = (a, b) => {
          const w = Math.hypot(b[0] - a[0], b[2] - a[2]),
            m = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2],
            t = [(b[0] - a[0]) / w, (b[2] - a[2]) / w];
          return { w, at: (x, y) => [m[0] + t[0] * x, y, m[1] + t[1] * x] };
        },
        A = side(outside[i], outside[k]),
        I = side(inside[i], inside[k]),
        away = [outside[i][0] + outside[k][0], 0, outside[i][2] + outside[k][2] - 2 * cz],
        opening = arch(0.56, 12.08, 10.15, d === 3 ? 1 : 0),
        panel = (e, target) => {
          const q = [[-e.w / 2, y0], [e.w / 2, y0], [e.w / 2, y1], [-e.w / 2, y1], ...opening],
            t = earcut(q.flat(), [4]);
          for (let j = 0; j < t.length; j += 3)
            tri(
              out,
              'brick',
              t.slice(j, j + 3).map((v) => p(...e.at(...q[v]))),
              dir(...target),
            );
        };
      panel(A, away);
      panel(
        I,
        away.map((v) => -v),
      );
      for (let j = 0; j < opening.length; j++) {
        const a = opening[j],
          b = opening[(j + 1) % opening.length],
          mid = A.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2),
          c = A.at(0, 11.2);
        face(
          'brick',
          [A.at(...a), A.at(...b), I.at(...b), I.at(...a)],
          c.map((v, h) => v - mid[h]),
        );
      }
    }
    lid('brick', B - 0.6, y0 + 0.01, 1);
    lid('brick', B - 0.6, y1 - 0.01, -1);
    // The bell on its beam.
    beam(out, 'metal', p(-1, 12.2, cz), p(1, 12.2, cz), 0.16, 0.18, colors.metal);
    const bell = [
      [0.2, 12.15],
      [0.42, 11.95],
      [0.5, 11.5],
      [0.72, 11.2],
    ];
    skin('metal', bell);
    lid('metal', 0.72, 11.2, -1);
    lid('metal', 0.2, 12.15, 1);
  }
  skin('brick', [
    [B, y1],
    [B + 0.08, y1 + 0.05],
    [B + 0.08, 13.1],
    [3.08, 13.3],
    [3.08, 13.5],
  ]);
  if (d === 0) lid('brick', B, y1, -1);
  lid('brick', 3.08, 13.5, 1);
  const steps = [2, 3, 5, 7][d],
    dome = Array.from({ length: steps + 1 }, (_, i) => {
      const a = ((i / steps) * Math.PI) / 2;
      return [Math.max(0.1, 2.45 * Math.cos(a)), 13.48 + 1.12 * Math.sin(a)];
    });
  skin('brick', dome);
  lid('brick', 0.1, dome.at(-1)[1], 1);
  // Weather vane.
  beam(out, 'metal', p(0, 14.5, cz), p(0, 17.1, cz), 0.07, 0.07, colors.metal);
  if (d > 0) {
    sphere(out, 'metal', p(0, 15.55, cz), [0.13, 0.2, 0.13], colors.metal, 6 + d, 4 + d);
    box('metal', -0.5, -0.06, 16.55, 16.85, cz - 0.02, cz + 0.02);
    box('metal', 0.06, 0.4, 16.66, 16.72, cz - 0.02, cz + 0.02);
  }
}
function kat(out, d) {
  const u = [-0.846, 0.533],
    p = frameAt([-12.6, -5.5], u),
    normal = [-u[1], 0, u[0]];
  // The curved crown rises above the native central cross-wing, facing the first courtyard.
  const profile = [
    [-5.3, 8.15],
    [-5.3, 8.65],
    [-3.4, 8.65],
  ];
  const steps = [4, 6, 12, 20][d];
  for (let i = 0; i <= steps; i++) {
    const x = -3.4 + (6.8 * i) / steps;
    profile.push([x, 9.0 + 2.15 * Math.cos(((x / 3.4) * Math.PI) / 2)]);
  }
  profile.push([3.4, 8.65], [5.3, 8.65], [5.3, 8.15]);
  capPanel(
    out,
    profile.map((q) => p(...q, 0.2)),
    'plaster',
    normal,
  );
  capPanel(
    out,
    profile.map((q) => p(...q, -0.24)),
    'plaster',
    normal.map((v) => -v),
  );
  for (let i = 0; i < profile.length; i++) {
    const a = profile[i],
      b = profile[(i + 1) % profile.length],
      ps = [p(...a, 0.2), p(...b, 0.2), p(...b, -0.24), p(...a, -0.24)];
    quad(out, 'plaster', ps, normalFor(...ps), colors.plaster);
    if (d > 0) beam(out, 'trim', p(...a, 0.25), p(...b, 0.25), 0.13, 0.15, colors.trim);
  }
  if (d === 0) return;
  beam(out, 'trim', p(-5.7, 8.14, 0.25), p(5.7, 8.14, 0.25), 0.32, 0.65, colors.trim);
  // White shield, flags, drums and seated allegorical reliefs; no invented lettering.
  const shield = [
    [-0.65, 8.65],
    [0.65, 8.65],
    [0.6, 9.65],
    [0, 10.05],
    [-0.6, 9.65],
  ];
  capPanel(
    out,
    shield.map((q) => p(...q, 0.4)),
    'trim',
    normal,
  );
  if (d > 1) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = side * (1.0 + i * 0.65),
          y = 9.4 + i * 0.13;
        beam(out, 'trim', p(side * 0.3, 8.6, 0.36), p(x, y + 0.75, 0.36), 0.075, 0.09, colors.trim);
        capPanel(
          out,
          [
            [x, y + 0.62],
            [x + side * 0.52, y + 0.26],
            [x + side * 0.13, y - 0.2],
          ].map((q) => p(...q, 0.4)),
          'trim',
          normal,
        );
      }
      sphere(out, 'trim', p(side * 1.1, 8.5, 0.52), [0.8, 0.28, 0.28], colors.trim, 10, 5);
      const x = side * 4.3;
      sphere(out, 'trim', p(x, 9.25, 0.38), [0.38, 0.63, 0.28], colors.trim, 10, 6);
      sphere(out, 'trim', p(x, 10.12, 0.4), [0.25, 0.32, 0.24], colors.trim, 10, 6);
      beam(out, 'trim', p(x, 8.8, 0.4), p(x + side * 0.45, 8.48, 0.66), 0.28, 0.25, colors.trim);
      beam(
        out,
        'trim',
        p(x + side * 0.45, 8.48, 0.66),
        p(x + side * 0.75, 8.18, 0.82),
        0.21,
        0.2,
        colors.trim,
      );
      beam(out, 'trim', p(x, 9.45, 0.4), p(x + side * 0.85, 9.18, 0.54), 0.17, 0.16, colors.trim);
      beam(
        out,
        'trim',
        p(x + side * 0.85, 9.18, 0.54),
        p(x + side * 1.1, 9.45, 0.54),
        0.13,
        0.13,
        colors.trim,
      );
      if (d === 3) {
        const staff = x + side * 1.1;
        beam(out, 'trim', p(staff, 8.4, 0.55), p(staff, 10.25, 0.55), 0.055, 0.055, colors.trim);
        for (const off of [-0.18, 0.18])
          beam(
            out,
            'trim',
            p(staff, 9.98, 0.55),
            p(staff + off, 10.3, 0.55),
            0.045,
            0.045,
            colors.trim,
          );
      }
    }
    // Balcony slab and short physical balustrade on the mapped curved courtyard projection.
    beam(out, 'trim', p(-3.6, 4.25, 1.65), p(3.6, 4.25, 1.65), 0.4, 1.6, colors.trim);
    beam(out, 'trim', p(-3.6, 5.25, 2.2), p(3.6, 5.25, 2.2), 0.14, 0.18, colors.trim);
    const count = d === 2 ? 8 : 16;
    for (let i = 0; i <= count; i++)
      beam(
        out,
        'trim',
        p(-3.6 + (7.2 * i) / count, 4.4, 2.2),
        p(-3.6 + (7.2 * i) / count, 5.18, 2.2),
        0.09,
        0.09,
        colors.trim,
      );
  }
}
function build(out, _frame, d = 3) {
  // The mapped projection before the entrance is the portal; the curtain runs straight behind it.
  const outer = ring(
      plan.components[0].outline.filter((_, i) => !plan.portalOutlineIndices.includes(i)),
    ),
    top = inset(outer, 0.55),
    holes = plan.components.filter((v) => v.role === 'inner').map((v) => ring(v.outline, false));
  cap(out, [top, ...holes], 8, 'roof');
  cap(out, [outer, ...holes], -0.4, 'stone', false);
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length,
      ps = [
        [outer[i][0], -0.4, outer[i][1]],
        [outer[j][0], -0.4, outer[j][1]],
        [top[j][0], 8, top[j][1]],
        [top[i][0], 8, top[i][1]],
      ];
    quad(out, 'stone', ps, normalFor(...ps), colors.stone);
    if (d > 0)
      beam(
        out,
        'stone',
        [top[i][0], 8.1, top[i][1]],
        [top[j][0], 8.1, top[j][1]],
        0.45,
        0.38,
        colors.stone,
      );
  }
  for (const r of holes)
    for (let i = 0; i < r.length; i++) facade(out, r[i], r[(i + 1) % r.length], 8, d);
  const island = ring(plan.components.find((v) => v.id === 'way/424911893').outline);
  cap(out, [island], 6.8, 'roof');
  cap(out, [island], -0.4, 'stone', false);
  for (let i = 0; i < island.length; i++)
    facade(out, island[i], island[(i + 1) % island.length], 6.8, d);
  gate(out, d);
  kat(out, d);
}
export const castleGoodHopeSkyline = (o, f) => build(o, f, 0);
export const castleGoodHopeDistrict = (o, f) => build(o, f, 1);
export const castleGoodHopeStreet = (o, f) => build(o, f, 2);
export const castleGoodHopeModel = {
  id: 'castle_of_good_hope',
  key: 'castle_of_good_hope',
  recipe: 'structure-castle-of-good-hope.mjs',
  cell: 'k3/k3v',
  title: 'Castle of Good Hope',
  category: 'palace-castle-fort',
  progressLedger: 'qualla-002.PROGRESS.md',
  build,
  surfaces,
  brief:
    'Complete surviving five-point star fort on its original native plan: battered plain stone curtains, five angular bastions and low coping, both large open courtyards and small cross-wing void, the independent island wing, recessed ochre courtyard windows/green shutters, the northwest portal of blue stone with its gable, the eight-sided brick bell tower in two stages under a low dome, and the curved yellow-and-white Kat courtyard pediment with simplified physical heraldic relief.',
  camera: [-240, 220, -245],
  lookAt: [-5, 3, -3],
  portableGroundY: -0.18,
  mediumFiContext: { scale: 1.35 },
  qaCameras: [
    { name: 'native-star-and-open-courtyards', position: [-140, 240, -160], lookAt: [-6, 0, -2] },
    { name: 'main-entrance-and-bell', position: [-94, 18, -82], lookAt: [-55, 6, -45] },
    { name: 'kat-balcony-and-curved-pediment', position: [-31, 14, -35], lookAt: [-12.6, 8, -5.5] },
  ],
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'preview-proposal',
  groundContactBasis:
    'Original named castle relation57263 retains its signed whole fort and courtyard geometry. The original approach gate outside the main entrance defines a fixed approximate dry approach datum before terrain sampling.',
  runtimeLodOverlay: {
    module: 'packages/worldgen/scripts/structure-castle-of-good-hope.mjs',
    level: 'skyline',
    export: 'castleGoodHopeSkyline',
    errorMeters: 1.2,
    surfaces,
    authoredLevels: {
      district: { export: 'castleGoodHopeDistrict', errorMeters: 0.5, surfaces },
      street: { export: 'castleGoodHopeStreet', errorMeters: 0.18, surfaces },
    },
  },
  limitations: [
    'Original OSM relation57263 and all five named bastion plans control the complete signed star footprint, open courtyard rings, dividing cross-wing and separate island wing. Native bastion8mheight controls the principal wall level; the mapped height of 13.5 m is the top of the brickwork of the bell tower. Local wing heights, wall batter, roof/coping thickness and openings are medium-fi estimates, not a measured survey.',
    'The exact published Qualla2006AndrewMassyn public-domain Kat pediment photograph controls its curved yellow crown, white heraldic shield/flags/drums and flanking seated allegorical figures. Its placement is on the central courtyard wing, not the outer entrance. Sculptural anatomy, inscriptions and hidden carving are simplified; no portrait or textual accuracy is claimed.',
    'The exact published Qualla circa1880public-domain original controls plain battered stone curtain typology only. Railway, signals, train, people and the rest of the town are excluded. The portal and the bell tower follow the photograph Castle of Good Hope Entrance (1682) by Martinvl, 2016, CC BY-SA 4.0; their heights are scaled from the 8 m wall beside them and may be off by about 5 percent, and the relief of the gable is only hinted at. Courtyard window/shutter rhythm, local roofs and balcony dimensions are bounded architectural estimates. No disputed atlas image, stylized1689round-fort engraving or non-public-domain photograph is used.',
    'Exterior assembly only; dark recessed portals are closed visual openings, not a traversable interior. Native yards remain genuinely unmeshed voids. Detached city buildings, moat/landscape reconstruction and interiors are excluded. Footings extend.4m below the fixed approach datum; host terrain and yard contact are approximate, with no whole-site platform or source-height fitting.',
  ],
};
