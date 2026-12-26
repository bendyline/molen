/**
 * Dadong Arts Center exterior: eleven deep membrane funnels hang between concrete pavilions with a
 * two-storey diamond lattice, beside a library wing with strip windows and a grey stage tower.
 * Plans follow the mapped outlines (OpenStreetMap). Heights, ring size, lattice pitch and the stage
 * tower come from a camera solved on an open photograph (see reference-rights/open-review.md).
 * y = 0 is the level plaza.
 */
import {
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, torus } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { buildings, canopy, cups as mapped } from './site-outline.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.89 },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  sheet: { slot: 'wall', graph: 'metal_painted', metallic: 0.1, roughness: 0.7 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.15, roughness: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.15, roughness: 0.35 },
  fabric: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.9 },
};

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const light = rgb('b3ad9f');
const concrete = rgb('a7a193');
const groove = rgb('6f6b62');
const roofGrey = rgb('9b9a93');
const glass = rgb('43545b');
const glassDeep = rgb('364449');
const frame = rgb('5b6266');
const steel = rgb('8d959b');
const strut = rgb('6b7174');
const tower = rgb('85888f');
const ivory = rgb('efebdd');
const underside = rgb('e2dcca');
const seam = rgb('b9b5a6');
const granite = rgb('4a4c4d');
const paving = rgb('a19d95');

/** Rim beam and ring heights, ring radius and lattice, all read from the solved photograph. */
const RIM = 12.4;
const RING = 7.35;
const PITCH = 5.87;
const LATTICE = 12.4;
const DEPTH = -6;
const GLASS_IN = -0.32;
/** Ring radius per funnel: 3.65 m on the 20 m street cells, up to 4.6 m over the court. */
const RADII = [3.65, 4.2, 4.2, 4.6, 4.6, 4.6, 4.2, 3.65, 3.65, 3.65, 3.65];

/**
 * Two cell corners lie on a pavilion wall behind the corner of that pavilion as seen from the
 * ring, which folded the cloth over itself; the cells meet at the pavilion corners instead.
 */
const near = (p, x, z) => Math.hypot(p[0] - x, p[1] - z) < 0.6;
const cups = mapped.map((cup, i) => ({
  ...cup,
  // The narrow cell beside the library keeps its ring clear of the wall, at the cell's middle.
  center: i === 2 ? [-33.4, -19.4] : cup.center,
  outlines: cup.outlines.map(({ points }) => ({
    points: points.flatMap((p) => {
      if (i === 4 && near(p, 6.8, 22.1)) return [];
      if (i === 5 && near(p, 6.8, 22.1)) return [[9.098, 15.684]];
      if (i === 5 && near(p, 33.2, 36.6)) return [[33.24, 42.856]];
      if (i === 7 && near(p, 33.2, 36.6)) return [];
      return [p];
    }),
  })),
}));

const at = ([x, z], y) => [x, y, z];
const sub = ([x, z], [X, Z]) => [x - X, z - Z];

/** Level face over any outline, notches included. */
function level(out, slot, ring, y, color) {
  const index = earcut(ring.flat());
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => ring[index[i + k]]);
    const up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0;
    tri(out, slot, at(a, y), at(up ? b : c, y), at(up ? c : b, y), color);
  }
}

/** Plain walls round an outward outline. */
function walls(out, slot, ring, y0, y1, color) {
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    if (Math.hypot(...sub(a, b)) < 1e-4) continue;
    quad4(out, slot, at(a, y0), at(b, y0), at(b, y1), at(a, y1), color);
  }
}

/** A straight lattice member on a facade, w wide, between depths d0 and d1; its back is hidden. */
function member(out, F, [u0, y0], [u1, y1], w, d0, d1, color, sides = true) {
  const flip = u1 < u0;
  const [a, b] = flip
    ? [
        [u1, y1],
        [u0, y0],
      ]
    : [
        [u0, y0],
        [u1, y1],
      ];
  const half = (w / 2) * (Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.abs(b[1] - a[1]));
  const P = (u, y, d) => F.P(u, y, d);
  const [lo, hi] = a[1] < b[1] ? [a, b] : [b, a];
  const c = [
    [lo[0] - half, lo[1]],
    [lo[0] + half, lo[1]],
    [hi[0] + half, hi[1]],
    [hi[0] - half, hi[1]],
  ];
  quad4(out, 'concrete', ...c.map(([u, y]) => P(u, y, d1)), color);
  if (!sides) return;
  quad4(out, 'concrete', P(...c[1], d1), P(...c[1], d0), P(...c[2], d0), P(...c[2], d1), color);
  quad4(out, 'concrete', P(...c[0], d0), P(...c[0], d1), P(...c[3], d1), P(...c[3], d0), color);
}

/** Clip a diagonal that starts at (u, 0) and rises RIM over `run` metres to the wall 0..L. */
function diagonal(u, run, L) {
  let t0 = 0;
  let t1 = 1;
  const edge = (limit) => (limit - u) / run;
  if (run > 0) {
    t0 = Math.max(t0, edge(0.58));
    t1 = Math.min(t1, edge(L - 0.58));
  } else {
    t0 = Math.max(t0, edge(L - 0.58));
    t1 = Math.min(t1, edge(0.58));
  }
  if (t1 - t0 < 0.08) return undefined;
  return [
    [u + run * t0, LATTICE * t0],
    [u + run * t1, LATTICE * t1],
  ];
}

const poly = (out, slot, F, points, d, color) => {
  for (let i = 1; i + 1 < points.length; i++)
    tri(
      out,
      slot,
      F.P(points[0][0], points[0][1], d),
      F.P(points[i][0], points[i][1], d),
      F.P(points[i + 1][0], points[i + 1][1], d),
      color,
    );
};

/**
 * One lattice facade. Nodes stand on the ground at `node` + k * PITCH and the members cross at half
 * height. `solid` is a part [from, to] (at ground) closed with concrete whose ends lean with the
 * lattice; `infill` closes the triangles at the top, as on the exhibition hall.
 */
function latticeWall(out, F, L, top, { node, solid, infill = false, small = [] }, tier) {
  if (tier === 0) {
    const glazed = mix(glass, light, infill ? 0.5 : 0.36);
    const cuts = solid ? [0, solid[0], solid[1], L] : [0, L];
    for (let i = 1; i < cuts.length; i++) {
      if (cuts[i] - cuts[i - 1] < 0.1) continue;
      const closed = solid && i === 2;
      const color = closed ? concrete : glazed;
      const q = [
        F.P(cuts[i - 1], 0, 0),
        F.P(cuts[i], 0, 0),
        F.P(cuts[i], top, 0),
        F.P(cuts[i - 1], top, 0),
      ];
      quad4(out, closed ? 'concrete' : 'glass', ...q, color);
    }
    return;
  }
  // Concrete band over the lattice, with its soffit down to the recessed glass.
  quad4(out, 'concrete', F.P(0, LATTICE, 0), F.P(L, LATTICE, 0), F.P(L, top, 0), F.P(0, top, 0), light);
  quad4(
    out,
    'concrete',
    F.P(0, LATTICE, GLASS_IN),
    F.P(L, LATTICE, GLASS_IN),
    F.P(L, LATTICE, 0),
    F.P(0, LATTICE, 0),
    groove,
  );
  // Glass as one recessed sheet behind the whole wall; it meets the next wall's sheet at the corner.
  quad4(
    out,
    'glass',
    F.P(-GLASS_IN, 0, GLASS_IN),
    F.P(L + GLASS_IN, 0, GLASS_IN),
    F.P(L + GLASS_IN, LATTICE, GLASS_IN),
    F.P(-GLASS_IN, LATTICE, GLASS_IN),
    glass,
  );
  const lean = (u) => Math.min(L, u + (PITCH * 1));
  const inSolid = (u) => solid && u > solid[0] - 0.1 && u < solid[1] + 0.1;
  // Corner posts close the lattice at both ends.
  for (const [a, b] of [
    [0, 0.55],
    [L - 0.55, L],
  ])
    fbox(out, 'concrete', F, a, b, 0, LATTICE, GLASS_IN, 0, concrete);
  if (solid) {
    const [a, b] = solid;
    const end = b >= L - 0.6 ? L : lean(b);
    const start = a <= 0.6 ? 0 : lean(a);
    const c = [
      [Math.max(0, a), 0],
      [Math.min(L, b), 0],
      [end, LATTICE],
      [start, LATTICE],
    ];
    poly(out, 'concrete', F, c, -0.04, concrete);
    if (tier >= 2) {
      // Shallow joints cast in the closed part repeat the lattice at half its scale.
      const half = PITCH / 2;
      const line = (u0, y0, u1, y1) => {
        const s = 0.05 * (Math.hypot(u1 - u0, y1 - y0) / Math.abs(y1 - y0));
        const inside = (u, y) => {
          const f = y / LATTICE;
          return u >= c[0][0] + (c[3][0] - c[0][0]) * f - 0.02 && u <= c[1][0] + (c[2][0] - c[1][0]) * f + 0.02;
        };
        if (!inside(u0, y0) || !inside(u1, y1)) return;
        const q = [
          [u0 - s, y0],
          [u0 + s, y0],
          [u1 + s, y1],
          [u1 - s, y1],
        ];
        quad4(out, 'concrete', ...q.map(([u, y]) => F.P(u, y, 0)), groove);
      };
      for (let u = node - Math.ceil(node / half) * half; u < L + PITCH; u += half)
        for (let j = 0; j < 4; j++) {
          const y0 = (LATTICE * j) / 4;
          const y1 = (LATTICE * (j + 1)) / 4;
          const shift = j % 2 ? half / 2 : 0;
          line(u + shift, y0, u + shift + half / 2, y1);
          line(u + shift, y0, u + shift - half / 2, y1);
        }
      // The few small panes low in the closed wall.
      for (const [u, kind] of small) {
        const shape =
          kind === 'diamond'
            ? [
                [u, 0.75],
                [u + 1, 2.75],
                [u, 4.6],
                [u - 1, 2.75],
              ]
            : [
                [u - 0.85, 0.35],
                [u + 0.85, 0.35],
                [u, 2.4],
              ];
        poly(out, 'glass', F, shape, 0.03, glassDeep);
      }
    }
  }
  const first = node - Math.ceil((node + PITCH) / PITCH) * PITCH;
  for (let u = first; u < L + PITCH; u += PITCH) {
    for (const [run, d] of [
      [PITCH, 0],
      [-PITCH, -0.035],
    ]) {
      const line = diagonal(u, run, L);
      if (!line) continue;
      const mid = u + run / 2;
      const midSolid = solid && mid > solid[0] + PITCH * 0.55 && mid < solid[1] + PITCH * 0.45;
      if (midSolid && inSolid(u)) continue;
      const [p, q] = line;
      member(out, F, p, q, tier === 1 ? 1.1 : 1, GLASS_IN, d, run > 0 ? light : concrete, tier >= 2);
    }
    if (infill && !(solid && u + PITCH / 2 > solid[0] && u + PITCH / 2 < solid[1])) {
      // Closed triangle between two diamonds, point down on the crossing.
      const m = u + PITCH / 2;
      const c = [
        [m, LATTICE / 2],
        [m + PITCH / 2, LATTICE],
        [m - PITCH / 2, LATTICE],
      ];
      if (c[2][0] > 0 && c[1][0] < L) poly(out, 'concrete', F, c, -0.12, concrete);
    }
  }
  if (tier >= 2) {
    // Transoms and centre mullions of the glazing, seen between the members.
    const rows = tier >= 3 ? [2.05, 4.1, 8.25, 10.3] : [3.1, 9.3];
    for (const y of rows)
      quad4(
        out,
        'steel',
        F.P(0.5, y - 0.05, GLASS_IN + 0.05),
        F.P(L - 0.5, y - 0.05, GLASS_IN + 0.05),
        F.P(L - 0.5, y + 0.05, GLASS_IN + 0.05),
        F.P(0.5, y + 0.05, GLASS_IN + 0.05),
        frame,
      );
  }
}

/** The library and education wing: concrete bands, two strip-window storeys, a deep ground floor. */
function bandWall(out, F, L, top, tier) {
  const bands = [
    [0.45, 3.7, glassDeep],
    [4.9, 8.0, glass],
    [8.9, 11.5, glass],
  ];
  if (tier === 0) {
    quad4(out, 'concrete', F.P(0, 0, 0), F.P(L, 0, 0), F.P(L, top, 0), F.P(0, top, 0), mix(light, glass, 0.48));
    return;
  }
  const solid = 1.6;
  const [a, b] = [solid, L - solid];
  const levels = [0, ...bands.flatMap(([y0, y1]) => [y0, y1]), top];
  for (let i = 0; i < levels.length; i += 2)
    quad4(
      out,
      'concrete',
      F.P(0, levels[i], 0),
      F.P(L, levels[i], 0),
      F.P(L, levels[i + 1], 0),
      F.P(0, levels[i + 1], 0),
      light,
    );
  const bays = Math.max(1, Math.round((b - a) / 9.6));
  const pitch = (b - a) / bays;
  for (const [j, [y0, y1, tone]] of bands.entries()) {
    const d = j === 0 ? -0.9 : -0.3;
    const q = (u0, u1, v0, v1, e) => [F.P(u0, v0, e), F.P(u1, v0, e), F.P(u1, v1, e), F.P(u0, v1, e)];
    quad4(out, 'concrete', ...q(0, a, y0, y1, 0), light);
    quad4(out, 'concrete', ...q(b, L, y0, y1, 0), light);
    quad4(out, 'glass', ...q(a, b, y0, y1, d), tone);
    // Reveals of the long opening.
    quad4(out, 'concrete', F.P(a, y0, 0), F.P(b, y0, 0), F.P(b, y0, d), F.P(a, y0, d), concrete);
    quad4(out, 'concrete', F.P(a, y1, d), F.P(b, y1, d), F.P(b, y1, 0), F.P(a, y1, 0), groove);
    quad4(out, 'concrete', F.P(a, y0, 0), F.P(a, y0, d), F.P(a, y1, d), F.P(a, y1, 0), concrete);
    quad4(out, 'concrete', F.P(b, y0, d), F.P(b, y0, 0), F.P(b, y1, 0), F.P(b, y1, d), concrete);
    if (tier < 2) continue;
    for (let k = 1; k < bays; k++) {
      const u = a + pitch * k;
      fbox(out, 'concrete', F, u - 0.28, u + 0.28, y0, y1, d, j === 0 ? 0 : -0.05, concrete);
    }
    const step = tier >= 3 ? 1.92 : 3.84;
    const n = Math.round((b - a) / step);
    for (let k = 1; k < n; k++) {
      const u = a + ((b - a) * k) / n;
      quad4(out, 'steel', ...q(u - 0.05, u + 0.05, y0, y1, d + 0.05), steel);
    }
    if (tier >= 3 && j > 0) {
      const y = y0 + (y1 - y0) * 0.45;
      quad4(out, 'steel', ...q(a, b, y - 0.04, y + 0.04, d + 0.08), steel);
    }
  }
  if (tier >= 2) fbox(out, 'steel', F, a, b, 3.95, 4.15, 0, 1.1, strut, { bottom: true });
}

/** Facade settings, keyed by pavilion and by the compass side of the wall in the model frame. */
function settings(key, F, L) {
  const [nx, nz] = F.normal;
  const north = nz > 0.7;
  const south = nz < -0.7;
  if (key === 'theatre') {
    // North front: ground nodes at x = 51.7 + k * 5.87 and the closed wall from x = 75 to 101.6.
    if (north)
      return {
        node: (51.7 - F.origin[0]) % PITCH,
        solid: [75.2 - F.origin[0], 101.57 - F.origin[0]],
        small: [
          [82.8 - F.origin[0], 'triangle'],
          [88.4 - F.origin[0], 'triangle'],
          [92.4 - F.origin[0], 'diamond'],
          [94.1 - F.origin[0], 'triangle'],
        ],
      };
    if (nx < -0.7) return { node: L / 2 - Math.floor(L / 2 / PITCH) * PITCH };
    return {
      node: (L % PITCH) / 2,
      solid: [0, L],
      small: [0.2, 0.36, 0.52, 0.68, 0.84].map((t, i) => [L * t, i % 2 ? 'diamond' : 'triangle']),
    };
  }
  // Exhibition hall: tall panes toward the court corner, closed small lattice beyond them.
  const node = (L - Math.floor(L / PITCH) * PITCH) / 2;
  if (south)
    return {
      node: 0.6,
      infill: true,
      solid: [0.6 + PITCH * 4, L],
      small: [16, 11, 6].map((u, i) => [L - u, i % 2 ? 'triangle' : 'diamond']),
    };
  if (nx > 0.7 || north) return { node, infill: true };
  return { node, solid: [0, L], small: [0.25, 0.5, 0.75].map((t) => [L * t, 'diamond']) };
}

function pavilion(out, b, tier) {
  // Mapped corners less than half a metre apart are one corner of the wall.
  const ring = outwardRing(b.points).filter(
    (p, i, all) => Math.hypot(...sub(p, all[(i + 1) % all.length])) > 0.5,
  );
  const top = b.wall;
  walls(out, 'foundation', ring, DEPTH, 0, granite);
  for (const [i, a] of ring.entries()) {
    const q = ring[(i + 1) % ring.length];
    const F = wallFace(a, q);
    const joint = Math.abs(a[0] - 17) < 0.001 && Math.abs(q[0] - 17) < 0.001;
    if (joint) {
      if (b.key === 'library')
        quad4(
          out,
          'concrete',
          F.P(0, 12, 0),
          F.P(F.length, 12, 0),
          F.P(F.length, top, 0),
          F.P(0, top, 0),
          light,
        );
      continue;
    }
    const wing = b.key === 'library' || b.key === 'education';
    if (F.length < 7) {
      quad4(out, 'concrete', F.P(0, 0, 0), F.P(F.length, 0, 0), F.P(F.length, top, 0), F.P(0, top, 0), light);
      continue;
    }
    if (wing) {
      const ends = Math.abs(F.normal[0]) > 0.8;
      if (ends)
        quad4(out, 'concrete', F.P(0, 0, 0), F.P(F.length, 0, 0), F.P(F.length, top, 0), F.P(0, top, 0), concrete);
      else bandWall(out, F, F.length, top, tier);
    } else latticeWall(out, F, F.length, top, settings(b.key, F, F.length), tier);
  }
  // Flat roof, set below a parapet with an inner face.
  if (tier === 0) {
    level(out, 'concrete', ring, top, roofGrey);
    return;
  }
  const inner = inset(ring, 0.4);
  for (const [i, a] of ring.entries()) {
    const k = (i + 1) % ring.length;
    quad4(out, 'concrete', at(a, top), at(ring[k], top), at(inner[k], top), at(inner[i], top), light);
    quad4(out, 'concrete', at(inner[k], top - 0.7), at(inner[i], top - 0.7), at(inner[i], top), at(inner[k], top), concrete);
  }
  level(out, 'concrete', inner, top - 0.7, roofGrey);
}

/** Move every edge of an outward ring inside by d and join the corners. */
function inset(ring, d) {
  const n = ring.length;
  const lines = ring.map((a, i) => {
    const b = ring[(i + 1) % n];
    const F = wallFace(a, b);
    return { p: [a[0] - F.normal[0] * d, a[1] - F.normal[1] * d], v: F.along };
  });
  return ring.map((a, i) => {
    const m = lines[(i + n - 1) % n];
    const o = lines[i];
    const den = m.v[0] * o.v[1] - m.v[1] * o.v[0];
    if (Math.abs(den) < 0.02) return o.p;
    const t = ((o.p[0] - m.p[0]) * o.v[1] - (o.p[1] - m.p[1]) * o.v[0]) / den;
    return [m.p[0] + m.v[0] * t, m.p[1] + m.v[1] * t];
  });
}

/**
 * Raised middle of the library and exhibition roofs. It is hidden from the street; satellite laser
 * heights over both roofs give 14 to 15 m above the plaza, two metres over the wall tops.
 */
const RAISED = 14.4;
const raisedRoofs = [
  [
    [-49.194, 42.836],
    [-34.657, 0.587],
    [9.098, 15.684],
    [-5.71, 57.983],
  ],
  [
    [-55.629, -33.627],
    [-48.945, -53.38],
    [17, -30.76],
    [17, -8.71],
    [7.05, -11.97],
  ],
];
function raisedRoof(out, corners) {
  const ring = inset(outwardRing(corners), 4.5);
  walls(out, 'concrete', ring, 11, RAISED, light);
  level(out, 'concrete', ring, RAISED, roofGrey);
}

/** Stage tower: straight street face, square west end and a rounded east end. */
function stageTower(out, tier) {
  const [x0, x1, z0, z1] = [56.8, 99, 6.6, 34.2];
  const r = 7;
  const steps = [2, 3, 6, 9][tier];
  const ring = [];
  const arc = (cx, cz, from) => {
    for (let i = 0; i <= steps; i++) {
      const a = from + (Math.PI / 2) * (i / steps);
      ring.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]);
    }
  };
  ring.push([x1, z1]);
  arc(x0 + r, z1 - r, Math.PI / 2);
  arc(x0 + r, z0 + r, Math.PI);
  ring.push([x1, z0]);
  const TOP = 23.6;
  walls(out, 'sheet', outwardRing(ring), 15, TOP, tower);
  const outer = outwardRing(ring);
  if (tier === 0) {
    level(out, 'concrete', outer, TOP, roofGrey);
    return;
  }
  const inner = inset(outer, 0.35);
  for (const [i, a] of outer.entries()) {
    const k = (i + 1) % outer.length;
    quad4(out, 'sheet', at(a, TOP), at(outer[k], TOP), at(inner[k], TOP), at(inner[i], TOP), tower);
    quad4(out, 'sheet', at(inner[k], TOP - 0.6), at(inner[i], TOP - 0.6), at(inner[i], TOP), at(inner[k], TOP), tower);
  }
  level(out, 'concrete', inner, TOP - 0.6, roofGrey);
  if (tier < 2) return;
  const F = wallFace([x0 + r, z1], [x1, z1]);
  const q = [F.P(7.2, 19.2, 0.04), F.P(8.8, 19.2, 0.04), F.P(8.8, 20.9, 0.04), F.P(7.2, 20.9, 0.04)];
  quad4(out, 'steel', ...q, frame);
}

/** Height of the cloth from the ring (t = 0, steep) to the rim (t = 1, nearly level). */
const drape = (t) => RING + (RIM - RING) * (1 - Math.pow(1 - t, 1.8));

function funnel(out, cup, r, tier) {
  const [cx, cz] = cup.center;
  const size = [16, 9, 4.2, 2.6][tier];
  const bands = [
    [0, 0.42, 1],
    [0, 0.3, 1],
    [0, 0.16, 0.38, 0.66, 1],
    [0, 0.08, 0.18, 0.32, 0.5, 0.74, 1],
  ][tier];
  const point = (edge, t, drop = 0) => {
    const d = sub(edge, cup.center);
    const l = Math.hypot(...d);
    const s = (r + (l - r) * t) / l;
    return [cx + d[0] * s, drape(t) - drop, cz + d[1] * s];
  };
  for (const panel of cup.outlines) {
    const points = outwardRing(panel.points);
    const outer = [];
    for (const [i, a] of points.entries()) {
      const b = points[(i + 1) % points.length];
      const n = Math.max(1, Math.round(Math.hypot(...sub(a, b)) / size));
      for (let s = 0; s < n; s++)
        outer.push([a[0] + ((b[0] - a[0]) * s) / n, a[1] + ((b[1] - a[1]) * s) / n]);
    }
    for (const [i, a] of outer.entries()) {
      const b = outer[(i + 1) % outer.length];
      for (let j = 1; j < bands.length; j++) {
        const [lo, hi] = [bands[j - 1], bands[j]];
        const [A, B, C, D] = [point(a, lo), point(b, lo), point(b, hi), point(a, hi)];
        // Seen from above into the funnel, and from the street against its outside.
        tri(out, 'fabric', A, C, B, ivory);
        tri(out, 'fabric', A, D, C, ivory);
        const low = (p) => [p[0], p[1] - 0.08, p[2]];
        tri(out, 'fabric', low(A), low(B), low(C), underside);
        tri(out, 'fabric', low(A), low(C), low(D), underside);
      }
    }
    if (tier >= 2)
      for (const a of tier >= 3 ? outer : points) {
        const zip = points.some((p) => Math.hypot(...sub(p, a)) < 1e-6);
        const w = zip ? 0.13 : 0.045;
        const d = sub(a, cup.center);
        const l = Math.hypot(...d);
        const n = [(-d[1] / l) * w, (d[0] / l) * w];
        for (let j = 1; j < bands.length; j++) {
          const [p, q] = [point(a, bands[j - 1], 0.12), point(a, bands[j], 0.12)];
          const e = (v, s) => [v[0] + n[0] * s, v[1], v[2] + n[1] * s];
          quad4(out, zip ? 'steel' : 'fabric', e(p, -1), e(q, -1), e(q, 1), e(p, 1), zip ? strut : seam);
        }
      }
  }
  if (tier === 0) return;
  const segments = [0, 10, 20, 32][tier];
  torus(out, 'steel', [cx, RING, cz], r, 0.24, steel, segments, [0, 4, 5, 8][tier]);
}

/** Rods from the ring, with the round granite bench of the court or the swinging bench outside. */
function bench(out, cup, r, tier) {
  if (tier < 2) return;
  const [cx, cz] = cup.center;
  if (r > 4.5) {
    lathe(
      out,
      'foundation',
      [cx, cz],
      [
        [0, r, r],
        [0.42, r, r],
      ],
      tier === 3 ? 28 : 16,
      granite,
    );
    lathe(
      out,
      'foundation',
      [cx, cz],
      [
        [0.42, r - 0.35, r - 0.35],
        [0.47, r - 0.35, r - 0.35],
      ],
      tier === 3 ? 28 : 16,
      paving,
    );
  } else torus(out, 'steel', [cx, 0.48, cz], r - 0.5, 0.2, granite, tier === 3 ? 24 : 12, 4);
  const reach = r > 4.5 ? r - 0.2 : r - 0.5;
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4;
    const p = [cx + reach * Math.cos(a), cz + reach * Math.sin(a)];
    const q = [cx + r * Math.cos(a), cz + r * Math.sin(a)];
    beam(out, 'steel', at(p, 0.42), at(q, RING), 0.07, 0.07, steel);
  }
}

/** Steel along every cell edge: a round pipe on the open rim, struts between the cells. */
function rimSteel(out, tier) {
  const edges = new Map();
  const id = (p) => p.map((v) => v.toFixed(2)).join(',');
  for (const cup of cups)
    for (const panel of cup.outlines) {
      const points = outwardRing(panel.points);
      for (const [i, a] of points.entries()) {
        const b = points[(i + 1) % points.length];
        const k = [id(a), id(b)].sort().join('|');
        edges.set(k, [a, b, (edges.get(k)?.[2] ?? 0) + 1]);
      }
    }
  for (const [a, b, uses] of edges.values()) {
    if (Math.hypot(...sub(a, b)) < 0.5) continue;
    const open = uses === 1;
    if (tier === 0) {
      // Afar the pipe is one band on the open rim, turned outward (outlines run clockwise).
      if (!open) continue;
      const F = wallFace(a, b);
      const [p, q] = [F.P(0, 0, 0.1), F.P(F.length, 0, 0.1)];
      const y = [RIM - 0.25, RIM + 0.25];
      quad4(out, 'steel', [p[0], y[0], p[2]], [q[0], y[0], q[2]], [q[0], y[1], q[2]], [p[0], y[1], p[2]], steel);
      continue;
    }
    beam(out, 'steel', at(a, RIM + 0.02), at(b, RIM + 0.02), 0.5, open ? 0.5 : 0.36, open ? steel : strut);
  }
}

/** Slim round posts on the street rim, one at every cell edge and one at every half cell. */
function posts(out, tier) {
  if (tier === 0) return;
  const north = [
    -5.4, 9.3, 24.3, 35.5, 46.7, 57, 67.3, 77.5, 87.8, 97.9, 107.8,
  ].map((x) => [x, 57.68]);
  const east = [
    [-68.3, 36.2],
    [-62.9, 20.2],
    [-57.3, 4],
    [-52.8, -9.3],
    [-48.2, -22.4],
  ];
  for (const p of [...north, ...east])
    lathe(
      out,
      'steel',
      p,
      [
        [-1, 0.2, 0.2],
        [RIM - 0.1, 0.2, 0.2],
      ],
      [0, 4, 6, 8][tier],
      steel,
    );
}

/** The level plaza under the membrane, cut to the canopy outline between the pavilions. */
function plaza(out, tier) {
  const ring = outwardRing(court);
  level(out, 'foundation', ring, 0.06, paving);
  if (tier === 0) return;
  walls(out, 'foundation', ring, -1, 0.06, paving);
}

const court = (canopy.points ?? canopy).map((p) => [p[0], p[1]]);

function build(out, tier) {
  for (const b of buildings) pavilion(out, b, tier);
  for (const corners of raisedRoofs) raisedRoof(out, corners);
  stageTower(out, tier);
  for (const [i, cup] of cups.entries()) {
    funnel(out, cup, RADII[i], tier);
    bench(out, cup, RADII[i], tier);
  }
  rimSteel(out, tier);
  posts(out, tier);
  plaza(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
