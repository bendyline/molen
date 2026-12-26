/**
 * Tower Bridge: two Gothic towers on river piers, the bascules and the high walkways between them,
 * and a suspension span to a smaller gate tower on either bank. The recipe is written in the
 * bridge's own frame: x is the station in metres along the road from the south end, y the height
 * above the sea-level datum of the placement, z the offset to the right (downstream).
 */
import {
  beam,
  cross,
  loft,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { surfaces as shared } from '../../../../../structure-catalog/surveyed-bridge-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ...shared,
  concrete: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.88 },
};

const { axis, middle, deck, bascule, towers, walkways, chains, gates, passages, cabins } =
  site.structure;
const wall = rgb('a8a195'),
  dressed = rgb('c6bfb0'),
  granite = rgb('aca393'),
  tide = rgb('6f6b58'),
  slate = rgb('9ba29a'),
  spireInk = rgb('9b9587'),
  gold = rgb('c9a64a'),
  glassInk = rgb('3d454d'),
  chainBlue = rgb('5a9fbe'),
  paleBlue = rgb('a3c0cc'),
  webWhite = rgb('e2e6e4'),
  deckBlue = rgb('416a9c'),
  panelWhite = rgb('d6dde0'),
  soffit = rgb('4b5560'),
  asphalt = rgb('67635f'),
  footway = rgb('9b968d'),
  laneInk = rgb('dedacf'),
  red = rgb('b8372f');

/** Linear between listed points. */
const along = (rows) => (s) => {
  const i = rows.findIndex(([v]) => v >= s);
  if (i < 1) return rows[i < 0 ? rows.length - 1 : 0][1];
  const [[a, b], [c, d]] = [rows[i - 1], rows[i]];
  return b + ((d - b) * (s - a)) / (c - a);
};
const road = along(deck.profile),
  mid = along(middle);
const [A, B] = [axis.from, axis.to],
  span = Math.hypot(B[0] - A[0], B[1] - A[1]),
  ux = (B[0] - A[0]) / span,
  uz = (B[1] - A[1]) / span;
const place = ([s, y, o]) => {
  const d = o + mid(s);
  return [A[0] + ux * s - uz * d, y, A[1] + uz * s + ux * d];
};
const turn = ([x, y, z]) => [x * ux - z * uz, y, x * uz + z * ux];
/** A builder that takes the bridge's own frame. */
const framed = (out) => ({
  addQuad: (slot, ref, p, n, uv, c) => out.addQuad(slot, ref, p.map(place), turn(n), uv, c),
  addTriangle: (slot, ref, p, n, uv, c) => out.addTriangle(slot, ref, p.map(place), turn(n), uv, c),
  addConvexPolygon: (slot, ref, p, n, uv, c) =>
    out.addConvexPolygon(slot, ref, p.map(place), turn(n), uv, c),
});

const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
/** Bar without end caps, for members whose ends lie inside others. */
function bar(out, a, b, width, depth, color) {
  const u0 = normalize(b.map((v, i) => v - a[i]));
  const u = normalize(cross(u0, Math.abs(u0[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0])),
    v = cross(u0, u);
  const ring = (c) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => c.map((n, k) => n + (u[k] * i * width) / 2 + (v[k] * j * depth) / 2));
  loft(out, 'steel', [ring(a), ring(b)], color, { cap: false });
}
/** Flat strip in the plane of the road and the vertical, seen from both sides. */
function strip(out, a, b, depth, color) {
  const [c, d] = [a, b].map(([x, y, z]) => [x, y + depth, z]);
  quad4(out, 'steel', a, b, d, c, color);
  quad4(out, 'steel', b, a, c, d, color);
}
/** Elliptical arch as [across, height] from one springing to the other. */
const archLine = (half, spring, rise, n) =>
  steps(0, n, n).map((i) => {
    const q = Math.PI - (i * Math.PI) / n;
    return [half * Math.cos(q), spring + rise * Math.sin(q)];
  });

/** A solid across the bridge with an arched passage along the road. */
function archedBlock(out, slot, s0, s1, half, y0, y1, opening, n, color, inner = color) {
  const { width, spring, crown } = opening;
  const line = archLine(width, spring, crown - spring, n);
  for (const [s, side] of [
    [s0, -1],
    [s1, 1],
  ]) {
    // u runs to the right of someone who looks at this face from outside.
    const F = facade([s, 0], [0, -side]);
    const put = (a, b, c, d) =>
      quad4(out, slot, F.P(a[0], a[1]), F.P(b[0], b[1]), F.P(c[0], c[1]), F.P(d[0], d[1]), color);
    put([-half, y0], [-width, y0], [-width, y1], [-half, y1]);
    put([width, y0], [half, y0], [half, y1], [width, y1]);
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]];
      put(a, b, [b[0], y1], [a[0], y1]);
    }
  }
  for (const side of [-1, 1]) {
    const F = facade([side > 0 ? s0 : s1, side * half], [side, 0]);
    quad4(out, slot, F.P(0, y0), F.P(s1 - s0, y0), F.P(s1 - s0, y1), F.P(0, y1), color);
  }
  quad4(out, slot, [s0, y1, half], [s1, y1, half], [s1, y1, -half], [s0, y1, -half], color);
  const lining = [[-width, y0], ...line, [width, y0]];
  for (let i = 1; i < lining.length; i++) {
    const [[a, h], [b, k]] = [lining[i - 1], lining[i]];
    if (Math.hypot(b - a, k - h) < 1e-6) continue;
    quad4(out, slot, [s0, h, a], [s1, h, a], [s1, k, b], [s0, k, b], inner);
  }
}

/** Panes in one light-stone surround on a wall: lights are [offset, width]. */
function windows(out, F, y0, y1, lights, detail) {
  const u0 = Math.min(...lights.map(([u, w]) => u - w / 2)) - 0.35,
    u1 = Math.max(...lights.map(([u, w]) => u + w / 2)) + 0.35;
  if (detail === 1) {
    quad4(
      out,
      'glass',
      F.P(u0 + 0.35, y0, 0.12),
      F.P(u1 - 0.35, y0, 0.12),
      F.P(u1 - 0.35, y1, 0.12),
      F.P(u0 + 0.35, y1, 0.12),
      glassInk,
    );
    return;
  }
  fbox(out, 'stone', F, u0, u1, y0 - 0.35, y1 + 0.35, -0.1, 0.14, dressed, { bottom: true });
  for (const [u, w] of lights) {
    const [a, b] = [u - w / 2, u + w / 2];
    quad4(
      out,
      'glass',
      F.P(a, y0, 0.19),
      F.P(b, y0, 0.19),
      F.P(b, y1, 0.19),
      F.P(a, y1, 0.19),
      glassInk,
    );
    if (detail < 3) continue;
    fbox(out, 'stone', F, u - 0.07, u + 0.07, y0, y1, 0.14, 0.26, dressed);
    const t = y0 + (y1 - y0) * 0.55;
    fbox(out, 'stone', F, a, b, t - 0.07, t + 0.07, 0.14, 0.25, dressed, { bottom: true });
  }
}

const octagon = { rotation: Math.PI / 8 };
/** Octagonal drum; `across` is the width over its flats. */
const drum = (out, slot, c, layers, color, options = {}) =>
  lathe(
    out,
    slot,
    c,
    layers.map(([y, across]) => [
      y,
      across / 2 / Math.cos(Math.PI / 8),
      across / 2 / Math.cos(Math.PI / 8),
    ]),
    8,
    color,
    { ...octagon, ...options },
  );

/** Merlons on top of a parapet that runs along a facade. */
function merlons(out, F, u0, u1, y, height, color, depth = 0.5) {
  const n = Math.max(1, Math.round((u1 - u0) / 1.5));
  for (let i = 0; i < n; i++) {
    const c = u0 + ((u1 - u0) * (i + 0.5)) / n;
    fbox(out, 'stone', F, c - 0.42, c + 0.42, y - 0.05, y + height, -depth, 0, color);
  }
}

function mainTower(out, { center: c }, detail) {
  const { halfLength: l, halfWidth: w, foot, bands, parapet, turret, roof, arch } = towers;
  const top = bands.at(-1);
  archedBlock(
    out,
    'stone',
    c - l,
    c + l,
    w,
    foot,
    top,
    arch,
    [6, 8, 14, 24][detail],
    wall,
    detail > 1 ? granite : wall,
  );
  // Corner turrets with stone spires.
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const p = [c + i * turret.along, j * turret.across],
        a = turret.width;
      if (detail === 0)
        abox(
          out,
          'stone',
          [p[0] - a / 2, foot, p[1] - a / 2],
          [p[0] + a / 2, turret.spireFoot, p[1] + a / 2],
          dressed,
          { bottom: false },
        );
      else
        drum(
          out,
          'stone',
          p,
          [
            [foot, a],
            [turret.spireFoot, a],
          ],
          dressed,
          { capTop: false },
        );
      lathe(
        out,
        'stone',
        p,
        [
          [turret.spireFoot, a * 0.58, a * 0.58],
          [turret.spireTop, 0, 0],
        ],
        detail ? 8 : 4,
        spireInk,
        { rotation: detail ? Math.PI / 8 : Math.PI / 4, capTop: false, capBottom: detail > 0 },
      );
      if (detail < 2) continue;
      for (const y of [...bands, turret.spireFoot - 0.35])
        drum(
          out,
          'stone',
          p,
          [
            [y - 0.3, a + 0.02],
            [y - 0.1, a + 0.5],
            [y + 0.3, a + 0.5],
            [y + 0.45, a + 0.02],
          ],
          dressed,
          { capTop: false },
        );
      // Slits in the belfry, on the five faces that look out.
      for (const [dx, dz] of [
        [i, 0],
        [0, j],
        [i * Math.SQRT1_2, j * Math.SQRT1_2],
      ]) {
        const F = facade([p[0] + (dx * a) / 2, p[1] + (dz * a) / 2], [dz, -dx]);
        quad4(
          out,
          'glass',
          F.P(-0.32, top + 1.1, 0.05),
          F.P(0.32, top + 1.1, 0.05),
          F.P(0.32, turret.spireFoot - 1.1, 0.05),
          F.P(-0.32, turret.spireFoot - 1.1, 0.05),
          glassInk,
        );
      }
      const [x, z] = p,
        y = turret.spireTop;
      abox(out, 'stone', [x - 0.14, y - 0.8, z - 0.14], [x + 0.14, y + 1.5, z + 0.14], dressed);
      if (detail === 3) {
        abox(out, 'stone', [x - 0.13, y + 0.5, z - 0.6], [x + 0.13, y + 0.8, z + 0.6], dressed);
        abox(out, 'stone', [x - 0.6, y + 0.51, z - 0.13], [x + 0.6, y + 0.79, z + 0.13], dressed);
      }
    }
  // Steep slate roof with its cresting.
  const [r0, r1] = roof.eaves,
    [q0, q1] = roof.crest;
  const ring = (y, a, b) => [
    [c - a, y, b],
    [c + a, y, b],
    [c + a, y, -b],
    [c - a, y, -b],
  ];
  loft(out, 'roof', [ring(roof.foot, r0, r1), ring(roof.top, q0, q1)], slate);
  if (detail) {
    loft(
      out,
      'stripe',
      [ring(roof.top + 0.02, q0 * 0.9, q1), ring(roof.top + 2.1, 0.12, 0.35)],
      gold,
    );
    abox(out, 'stripe', [c - 0.12, roof.top + 1.8, -0.12], [c + 0.12, roof.finial, 0.12], gold, {
      bottom: false,
    });
  } else tri2(out, [c, roof.top, -0.5], [c, roof.top, 0.5], [c, roof.finial, 0], gold);
  if (detail === 3) {
    abox(
      out,
      'stripe',
      [c - 0.1, roof.finial - 1.3, -0.65],
      [c + 0.1, roof.finial - 1.05, 0.65],
      gold,
    );
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        abox(
          out,
          'stripe',
          [c + i * q0 - 0.09, roof.top - 0.1, j * q1 - 0.09],
          [c + i * q0 + 0.09, roof.top + 1.5, j * q1 + 0.09],
          gold,
        );
  }
  const slope = (half, crest, y) =>
    half - ((half - crest) * (y - roof.foot)) / (roof.top - roof.foot);
  const faces = [
    [facade([c + l, 0], [0, -1]), w, 'road'],
    [facade([c - l, 0], [0, 1]), w, 'road'],
    [facade([c, w], [1, 0]), l, 'river'],
    [facade([c, -w], [-1, 0]), l, 'river'],
  ];
  for (const [F, half, kind] of faces) {
    const { dormer, storeys } = towers[kind];
    const clear =
      kind === 'road' ? turret.across - turret.width / 2 : turret.along - turret.width / 2;
    const depth = half === w ? l : w; // from this face to the middle of the tower
    // A gabled dormer stands on the parapet and runs back into the roof.
    const inner =
      -depth + (kind === 'road' ? slope(r0, q0, dormer.apex) : slope(r1, q1, dormer.apex)) - 0.4;
    const g = dormer.half,
      front = -0.12;
    const face = [
      [-g, top],
      [g, top],
      [g, dormer.eaves],
      [0, dormer.apex],
      [-g, dormer.eaves],
    ];
    fan(
      out,
      'stone',
      face.map(([u, y]) => F.P(u, y, front)),
      dressed,
    );
    for (const side of [-1, 1]) {
      const [a, b] = side < 0 ? [inner, front] : [front, inner];
      quad4(
        out,
        'stone',
        F.P(side * g, top, a),
        F.P(side * g, top, b),
        F.P(side * g, dormer.eaves, b),
        F.P(side * g, dormer.eaves, a),
        dressed,
      );
      quad4(
        out,
        'roof',
        F.P(side * g, dormer.eaves, a),
        F.P(side * g, dormer.eaves, b),
        F.P(0, dormer.apex, b),
        F.P(0, dormer.apex, a),
        slate,
      );
    }
    if (detail > 1) {
      for (const side of [-1, 1])
        beam(
          out,
          'stone',
          F.P(side * (g + 0.05), dormer.eaves, front),
          F.P(0, dormer.apex + 0.1, front),
          0.5,
          0.5,
          dressed,
        );
      const q = F.P(0, dormer.apex, front);
      abox(
        out,
        'stone',
        [q[0] - 0.13, dormer.apex - 0.2, q[2] - 0.13],
        [q[0] + 0.13, dormer.apex + 1.4, q[2] + 0.13],
        dressed,
      );
      const D = facade([F.P(0, 0, front)[0], F.P(0, 0, front)[2]], F.along);
      windows(out, D, dormer.window[0], dormer.window[1], dormer.lights, detail);
    } else if (detail === 1) {
      const D = facade([F.P(0, 0, front)[0], F.P(0, 0, front)[2]], F.along);
      windows(out, D, dormer.window[0], dormer.window[1], dormer.lights, 1);
    }
    if (!detail) continue;
    // Bands of dressed stone, the parapet, and the windows of each storey.
    const bandsHere = kind === 'road' ? bands : bands;
    for (const y of detail === 1 ? bandsHere.slice(-2) : bandsHere)
      fbox(out, 'stone', F, -clear, clear, y - 0.35, y + 0.3, -0.2, 0.28, dressed, {
        bottom: true,
      });
    for (const side of [-1, 1]) {
      const [a, b] = side < 0 ? [-clear, -g] : [g, clear];
      fbox(out, 'stone', F, a, b, top + 0.2, parapet, -0.5, 0.1, dressed);
      if (detail === 3)
        merlons(
          out,
          facade([F.P(0, 0, 0.08)[0], F.P(0, 0, 0.08)[2]], F.along),
          a,
          b,
          parapet,
          0.6,
          dressed,
          0.55,
        );
    }
    for (const { y, lights, balcony } of storeys) {
      windows(out, F, y[0], y[1], lights, detail);
      if (balcony && detail > 1)
        fbox(
          out,
          'stone',
          F,
          -balcony,
          balcony,
          y[0] - 1.7,
          y[0] - 0.45,
          -0.1,
          detail === 3 ? 0.95 : 0.8,
          dressed,
          { bottom: true },
        );
    }
    // Corbel table below the chain cornice.
    if (detail === 3)
      for (let i = 0; i < Math.round((clear * 2) / 0.95); i++) {
        const u = -clear + 0.95 * (i + 0.5);
        fbox(
          out,
          'stone',
          F,
          u - 0.22,
          u + 0.22,
          bands[2] - 1.25,
          bands[2] - 0.35,
          -0.1,
          0.24,
          dressed,
          { bottom: true },
        );
      }
    // Moulded arch round the road.
    if (kind === 'road' && detail > 1) {
      const n = detail === 3 ? 20 : 12,
        line = (grow) =>
          archLine(arch.width + grow, arch.spring, arch.crown - arch.spring + grow, n);
      const [a, b] = [line(0.02), line(1)];
      for (let i = 1; i <= n; i++) {
        const P = (p, d) => F.P(p[0], p[1], d);
        quad4(
          out,
          'stone',
          P(a[i - 1], 0.22),
          P(a[i], 0.22),
          P(b[i], 0.22),
          P(b[i - 1], 0.22),
          dressed,
        );
        quad4(out, 'stone', P(b[i - 1], 0.22), P(b[i], 0.22), P(b[i], 0), P(b[i - 1], 0), dressed);
        quad4(out, 'stone', P(a[i], 0.22), P(a[i - 1], 0.22), P(a[i - 1], 0), P(a[i], 0), dressed);
      }
    }
  }
}
function tri2(out, a, b, c, color) {
  tri(out, 'stripe', a, b, c, color);
  tri(out, 'stripe', b, a, c, color);
}

/** A river pier on its mapped outline, with cutwaters that slope back to the wall. */
function pier(out, { outline }, detail) {
  const { bed, shoulder, top, parapet, bulge, straight } = towers.pier;
  const n = outline.length;
  const c = [outline.reduce((a, p) => a + p[0], 0) / n, outline.reduce((a, p) => a + p[1], 0) / n];
  // Far away a plain ten-sided outline of the same size stands for the mapped one.
  const far = [
    [0, 28.4],
    [6.5, 24],
    [10.6, 15],
  ];
  const quarter = (i, j) => far.map(([s, o]) => [c[0] + i * s, c[1] + j * o]);
  const keep = detail
    ? outline.filter((_, i) => detail > 1 || i % 3 === 0)
    : [
        ...quarter(-1, -1),
        ...quarter(-1, 1).reverse(),
        ...quarter(1, 1).slice(1),
        ...quarter(1, -1).slice(1).reverse(),
      ];
  const ring = (y, grow) =>
    keep.map(([s, o]) => {
      const over = Math.max(0, Math.abs(o - c[1]) - straight),
        k = (grow * Math.min(1, over / 6)) / (Math.hypot(s - c[0], (o - c[1]) * 0.4) || 1);
      return [s + (s - c[0]) * k, y, o + (o - c[1]) * 0.4 * k];
    });
  const face = (rows, color) => loft(out, 'concrete', rows, color, { cap: false });
  if (detail > 1) {
    face([ring(bed, bulge), ring(shoulder[0] - 1.6, bulge)], tide);
    face(
      [
        ring(shoulder[0] - 1.6, bulge),
        ring(shoulder[0], bulge),
        ring(shoulder[1], 0),
        ring(top, 0),
      ],
      granite,
    );
  } else if (detail)
    face([ring(bed, bulge), ring(shoulder[0], bulge), ring(shoulder[1], 0), ring(top, 0)], granite);
  else face([ring(bed, bulge), ring(top, 0)], granite);
  fan(out, 'paving', ring(top, 0), footway);
  if (!detail) return;
  // A stone parapet round both ends, open where the road runs over the pier.
  const gap = deck.half + 0.35;
  for (const side of [-1, 1]) {
    const at = keep.findIndex((p, i) => {
      const q = keep[(i + 1) % keep.length];
      return (p[1] - mid(p[0])) * side <= gap && (q[1] - mid(q[0])) * side > gap;
    });
    const chain = [];
    const cut = (p, q) => {
      const t = (side * gap + mid(p[0]) - p[1]) / (q[1] - p[1]);
      return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    };
    chain.push(cut(keep[at], keep[(at + 1) % keep.length]));
    let i = (at + 1) % keep.length;
    while ((keep[i][1] - mid(keep[i][0])) * side > gap) {
      chain.push(keep[i]);
      i = (i + 1) % keep.length;
    }
    chain.push(cut(keep[(i + keep.length - 1) % keep.length], keep[i]));
    const m = [c[0], side * 18 + c[1]];
    const inset = chain.map(([s, o]) => {
      const d = Math.hypot(s - m[0], o - m[1]);
      return [s + ((m[0] - s) * 0.55) / d, o + ((m[1] - o) * 0.55) / d];
    });
    const P = ([s, o], y) => [s, y, o];
    for (let k = 1; k < chain.length; k++) {
      const [a, b, p, q] = [chain[k - 1], chain[k], inset[k - 1], inset[k]];
      quad4(out, 'concrete', P(a, top), P(b, top), P(b, parapet), P(a, parapet), granite);
      quad4(out, 'concrete', P(q, top), P(p, top), P(p, parapet), P(q, parapet), granite);
      quad4(out, 'concrete', P(a, parapet), P(b, parapet), P(q, parapet), P(p, parapet), dressed);
    }
    for (const [a, p, flip] of [
      [chain[0], inset[0], false],
      [chain.at(-1), inset.at(-1), true],
    ]) {
      const f = [P(p, top), P(a, top), P(a, parapet), P(p, parapet)];
      quad4(out, 'concrete', ...(flip ? f.reverse() : f), granite);
    }
  }
}

/** The road over one straight piece, with its edge girders and parapets. */
function roadway(out, s0, s1, half, depth, detail, { parapets = true, girders = true } = {}) {
  const cuts = [
    s0,
    ...deck.profile.map(([s]) => s).filter((s) => s > s0 + 0.1 && s < s1 - 0.1),
    s1,
  ];
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [cuts[i - 1], cuts[i]];
    const Y = (s, d) => road(s) + d;
    const top = (o0, o1, d, slot, color) =>
      quad4(
        out,
        slot,
        [a, Y(a, d), o1],
        [b, Y(b, d), o1],
        [b, Y(b, d), o0],
        [a, Y(a, d), o0],
        color,
      );
    if (detail > 1) {
      const k = deck.kerb;
      top(-k, k, 0, 'paving', asphalt);
      for (const side of [-1, 1]) {
        top(...(side < 0 ? [-half, -k] : [k, half]), 0.15, 'paving', footway);
        const e = [
          [a, Y(a, 0), side * k],
          [b, Y(b, 0), side * k],
          [b, Y(b, 0.15), side * k],
          [a, Y(a, 0.15), side * k],
        ];
        quad4(out, 'paving', ...(side < 0 ? e : e.reverse()), footway);
      }
    } else top(-half, half, 0, 'paving', asphalt);
    if (girders) {
      quad4(
        out,
        'steel',
        [a, Y(a, -depth), -half],
        [b, Y(b, -depth), -half],
        [b, Y(b, -depth), half],
        [a, Y(a, -depth), half],
        soffit,
      );
    }
    for (const side of [-1, 1]) {
      const h = parapets && detail ? deck.parapet : detail ? 0.15 : 0;
      const F = facade([side > 0 ? a : b, side * half], [side, 0]);
      const [p, q] = side > 0 ? [a, b] : [b, a];
      const low = girders ? -depth : -0.05;
      const height = parapets && !detail ? deck.parapet : h;
      const color = girders ? deckBlue : granite;
      quad4(
        out,
        girders ? 'steel' : 'concrete',
        F.P(0, Y(p, low)),
        F.P(b - a, Y(q, low)),
        F.P(b - a, Y(q, height)),
        F.P(0, Y(p, height)),
        color,
      );
      if (!parapets) continue;
      const t = -0.3;
      quad4(
        out,
        'steel',
        F.P(b - a, Y(q, 0), t),
        F.P(0, Y(p, 0), t),
        F.P(0, Y(p, deck.parapet), t),
        F.P(b - a, Y(q, deck.parapet), t),
        deckBlue,
      );
      quad4(
        out,
        'steel',
        F.P(0, Y(p, deck.parapet), 0),
        F.P(b - a, Y(q, deck.parapet), 0),
        F.P(b - a, Y(q, deck.parapet), t),
        F.P(0, Y(p, deck.parapet), t),
        deckBlue,
      );
      if (detail < 2) continue;
      // White cast panels between blue posts, on both faces.
      const count = Math.round((b - a) / 2.3);
      for (let j = 0; j < count; j++) {
        const u = ((b - a) * (j + 0.5)) / count,
          v0 = u - 0.85,
          v1 = u + 0.85;
        const S = (v) => (side > 0 ? a + v : b - v);
        for (const [d, back] of [
          [0.04, false],
          [t - 0.04, true],
        ]) {
          const f = [
            F.P(v0, Y(S(v0), 0.38), d),
            F.P(v1, Y(S(v1), 0.38), d),
            F.P(v1, Y(S(v1), deck.parapet - 0.24), d),
            F.P(v0, Y(S(v0), deck.parapet - 0.24), d),
          ];
          quad4(out, 'steel', ...(back ? f.reverse() : f), panelWhite);
        }
      }
      if (girders && detail === 3)
        beam(
          out,
          'steel',
          [a + 0.05, Y(a, -0.35), side * (half + 0.12)],
          [b - 0.05, Y(b, -0.35), side * (half + 0.12)],
          0.3,
          0.28,
          deckBlue,
        );
    }
    if (girders && detail === 3) {
      const count = Math.round((b - a) / 5.75);
      for (let j = 1; j < count; j++) {
        const s = a + ((b - a) * j) / count;
        abox(
          out,
          'steel',
          [s - 0.2, Y(s, -depth - 0.55), -half + 0.4],
          [s + 0.2, Y(s, -depth + 0.05), half - 0.4],
          soffit,
        );
      }
    }
  }
}

function roads(out, detail) {
  const { half, depth, thin } = deck;
  const [south, north] = towers.places;
  const p0 = south.span[0],
    p1 = south.span[1],
    p2 = north.span[0],
    p3 = north.span[1];
  const g0 = gates[0].block[1],
    g1 = gates[1].block[0];
  roadway(out, 0, g0, half, thin, detail, { girders: false });
  roadway(out, g0, p0, half, depth, detail);
  roadway(out, p0, p1, half, thin, detail, { girders: false, parapets: false });
  roadway(out, p2, p3, half, thin, detail, { girders: false, parapets: false });
  roadway(out, p3, g1, half, depth, detail);
  roadway(out, g1, span, half, thin, detail, { girders: false });
  if (detail > 1)
    for (let i = 0; i < 52; i++) {
      const a = 2 + i * 6.1,
        b = a + 2.6;
      if (a < 160 && b > 155) continue;
      quad4(
        out,
        'stripe',
        [a, road(a) + 0.04, 0.08],
        [b, road(b) + 0.04, 0.08],
        [b, road(b) + 0.04, -0.08],
        [a, road(a) + 0.04, -0.08],
        laneInk,
      );
    }
  // The two leaves, each on arched girders, meet over the middle of the river.
  const joint = (p1 + p2) / 2,
    { half: w, root, tip, panels } = bascule;
  for (const [a, b] of [
    [p1, joint],
    [p2, joint],
  ]) {
    const s = (t) => a + (b - a) * t,
      low = (t) => tip - (tip - root) * (1 - t) * (1 - t);
    const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
    roadway(out, lo, b > a ? hi - 0.06 : hi, w, 0.75, detail);
    const n = [2, 4, panels, panels][detail];
    for (const o of detail === 3 ? [-w + 0.25, -w / 3, w / 3, w - 0.25] : [-w + 0.25, w - 0.25]) {
      const outer = Math.abs(o) > w / 2;
      for (let i = 0; i < n; i++) {
        const [t0, t1] = [i / n, (i + 1) / n];
        const P = (t, y) => [s(t), y, o];
        if (detail === 0) {
          strip(out, P(t0, low(t0) - 0.3), P(t1, low(t1) - 0.3), 0.8, chainBlue);
          continue;
        }
        bar(out, P(t0, low(t0)), P(t1, low(t1)), 0.55, 0.6, outer ? chainBlue : soffit);
        if (9.2 - low(t0) < 0.7) continue;
        const [w0, d0] = detail === 1 ? [0.45, 0.45] : [0.32, 0.36];
        bar(out, P(t0, low(t0)), P(t1, 9.3), w0, d0, outer ? chainBlue : soffit);
        if (detail > 1) bar(out, P(t1, low(t1)), P(t1, 9.3), 0.3, 0.32, outer ? chainBlue : soffit);
      }
    }
    if (detail)
      abox(
        out,
        'steel',
        [Math.min(a, s(0.02)), root - 0.4, -w + 0.3],
        [Math.max(a, s(0.02)), 9.3, w - 0.3],
        soffit,
      );
  }
}

function highWalks(out, detail) {
  const { from, to, inner, outer, bottom, top, posts, shield } = walkways;
  for (const side of [-1, 1]) {
    const [z0, z1] = side < 0 ? [-outer, -inner] : [inner, outer];
    if (detail === 0) {
      abox(out, 'steel', [from, bottom, z0], [to, top, z1], paleBlue);
      continue;
    }
    abox(
      out,
      'steel',
      [from, bottom + 0.9, z0 + 0.2],
      [to, top - 0.35, z1 - 0.2],
      detail === 1 ? paleBlue : rgb('6d8b9b'),
    );
    abox(out, 'steel', [from, bottom, z0], [to, bottom + 0.95, z1], chainBlue);
    for (const z of [z0, z1 - 0.4])
      abox(out, 'steel', [from, top - 0.5, z], [to, top, z + 0.4], chainBlue);
    if (detail === 1) continue;
    const n = detail === 3 ? 30 : 15;
    for (const z of [z0 + 0.08, z1 - 0.08])
      for (let i = 0; i < n; i++) {
        const [a, b] = [from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n];
        for (const [p, q] of [
          [bottom + 0.9, top - 0.45],
          [top - 0.45, bottom + 0.9],
        ])
          bar(out, [a, p, z], [b, q, z], 0.16, detail === 3 ? 0.26 : 0.4, webWhite);
      }
    for (const s of posts)
      abox(
        out,
        'steel',
        [s - 1.25, bottom - 0.05, z0 - 0.12],
        [s + 1.25, top + 0.35, z1 + 0.12],
        paleBlue,
      );
    const c = (from + to) / 2;
    abox(
      out,
      'steel',
      [c - shield, bottom - 0.06, z0 - 0.2],
      [c + shield, top + 0.7, z1 + 0.2],
      paleBlue,
    );
    const F = facade([c, side * (outer + 0.2)], [side, 0]);
    fan(
      out,
      'stripe',
      [
        [-1.35, bottom + 1.1],
        [0, bottom + 0.5],
        [1.35, bottom + 1.1],
        [1.35, top + 0.1],
        [-1.35, top + 0.1],
      ].map(([u, y]) => F.P(u, y, 0.05)),
      gold,
    );
    fan(
      out,
      'stripe',
      [
        [-1, bottom + 1.3],
        [0, bottom + 0.85],
        [1, bottom + 1.3],
        [1, top - 0.2],
        [-1, top - 0.2],
      ].map(([u, y]) => F.P(u, y, 0.09)),
      red,
    );
    abox(
      out,
      'steel',
      [c - 0.7, top + 0.65, side * outer - 0.25],
      [c + 0.7, top + 2, side * outer + 0.25],
      paleBlue,
    );
  }
}

/** Two curved chords that meet at both ends: height at t for a given sag. */
const sagging = (a, b, sag) => (t) => a + (b - a) * t - 4 * sag * t * (1 - t);

function suspension(out, detail) {
  const { across, hanger, pinAbove, disc, ends } = chains;
  for (const { pin, tower, gate, stay } of ends)
    for (const side of [-1, 1]) {
      const z = side * across,
        yPin = road(pin) + pinAbove;
      for (const [end, height, sags, bays] of [
        [tower, chains.towerHeight, chains.longSag, chains.longBays],
        [gate, chains.gateHeight, chains.shortSag, chains.shortBays],
      ]) {
        const dir = Math.sign(end - pin);
        // Panel points stand over the hangers.
        const points = [pin];
        const every = [3, 2, 1, 1][detail];
        for (let k = every; k <= bays; k += every) points.push(pin + dir * hanger * k);
        if (Math.abs(end - points.at(-1)) < 1.5) points.pop();
        points.push(end);
        const [up, down] = sags.map((sag) => sagging(yPin, height, sag));
        const T = (s) => (s - pin) / (end - pin);
        for (let i = 1; i < points.length; i++) {
          const [a, b] = [points[i - 1], points[i]],
            [ta, tb] = [T(a), T(b)];
          for (const h of [up, down]) {
            const [p, q] = [
              [a, h(ta), z],
              [b, h(tb), z],
            ];
            if (detail === 0) strip(out, [a, p[1] - 0.5, z], [b, q[1] - 0.5, z], 1, chainBlue);
            else bar(out, p, q, 0.85, detail === 1 ? 0.9 : 0.7, chainBlue);
          }
          if (!detail) continue;
          const rod = detail === 1 ? 0.3 : 0.2;
          const last = i === points.length - 1;
          if (up(tb) - down(tb) > 0.6 && !last)
            bar(out, [b, down(tb), z], [b, up(tb), z], rod * 1.5, rod * 1.5, webWhite);
          if (up((ta + tb) / 2) - down((ta + tb) / 2) > 0.8) {
            bar(out, [a, down(ta), z], [b, up(tb), z], rod * 1.3, rod * 1.5, webWhite);
            if (detail === 3)
              bar(out, [a, up(ta), z + 0.02], [b, down(tb), z + 0.02], 0.24, 0.28, webWhite);
          }
          if (!last && down(tb) > road(b) + 0.8)
            bar(out, [b, road(b) - 0.3, z], [b, down(tb), z], rod, rod, webWhite);
        }
      }
      // The land tie behind the gate goes down to the anchorage.
      const [s0, y0, s1, above] = stay;
      const foot = [s1, road(s1) + above, z];
      if (detail) beam(out, 'steel', [s0, y0, z], foot, 0.85, 0.9, chainBlue);
      else strip(out, [s0, y0 - 0.5, z], [foot[0], foot[1] - 0.5, z], 1, chainBlue);
      if (detail < 2) continue;
      // The roundel on the pin, and the pedestal below it.
      for (const [r, color, d] of [
        [disc, webWhite, 0.62],
        [disc * 0.62, red, 0.68],
      ])
        for (const face of [-1, 1]) {
          const F = facade([pin, z + face * d], [face, 0]);
          const m = detail === 3 ? 20 : 12;
          const rim = Array.from({ length: m }, (_, i) => {
            const q = (2 * Math.PI * i) / m;
            return [r * Math.cos(q), yPin + r * Math.sin(q)];
          });
          fan(
            out,
            'stripe',
            rim.map(([u, y]) => F.P(u, y)),
            color,
          );
          if (r === disc)
            for (let i = 0; i < m; i++) {
              const [a, b] = [rim[i], rim[(i + 1) % m]];
              quad4(
                out,
                'stripe',
                F.P(b[0], b[1]),
                F.P(a[0], a[1]),
                F.P(a[0], a[1], -0.4),
                F.P(b[0], b[1], -0.4),
                color,
              );
            }
        }
      abox(
        out,
        'steel',
        [pin - 0.95, road(pin) - deck.depth - 0.1, side * deck.half - 0.45],
        [pin + 0.95, road(pin) + 1.45, side * deck.half + 0.45],
        panelWhite,
      );
    }
}

function gateTower(out, gate, detail) {
  const { center: c, block, flanks, turrets, foot } = gate;
  const {
    halfLength: l,
    halfWidth: w,
    wallTop,
    corner,
    cornerTop,
    roof,
    arch,
  } = site.structure.gate;
  const y = road(c);
  const opening = { width: arch.width, spring: y + arch.spring, crown: y + arch.crown };
  const head = Math.min(road(block[0]), road(block[1])) - 0.05;
  // The masonry below the road fills the whole mapped plinth.
  abox(out, 'concrete', [block[0], foot, -w], [block[1], head, w], granite, { bottom: false });
  archedBlock(
    out,
    'stone',
    c - l,
    c + l,
    w,
    head - 0.3,
    detail ? wallTop : cornerTop - 0.6,
    opening,
    [6, 8, 14, 22][detail],
    wall,
    detail > 1 ? granite : wall,
  );
  for (const [s0, s1, o0, o1, top] of detail ? flanks : flanks.slice(0, 2)) {
    abox(out, 'concrete', [s0, foot, o0], [s1, top, o1], granite, { bottom: false });
    if (detail > 1) {
      abox(
        out,
        'stone',
        [s0 - 0.12, top - 0.5, o0 - 0.12],
        [s1 + 0.12, top + 0.1, o1 + 0.12],
        dressed,
      );
      const outside = o0 > 0 ? 1 : -1;
      const F = facade([(s0 + s1) / 2, outside > 0 ? o1 : o0], [outside, 0]);
      if (detail === 3)
        merlons(
          out,
          facade([F.P(0, 0, 0.1)[0], F.P(0, 0, 0.1)[2]], F.along),
          -(s1 - s0) / 2,
          (s1 - s0) / 2,
          top + 0.1,
          0.65,
          dressed,
        );
      windows(out, F, top - 3.4, top - 1.7, [[0, 1.2]], detail);
    }
  }
  for (const i of detail ? [-1, 1] : [])
    for (const j of [-1, 1]) {
      // Square blocks at the corners take the chains.
      const s = c + i * (l - corner / 2 + 0.35),
        o = j * (w - corner / 2 + 0.1);
      abox(
        out,
        'stone',
        [s - corner / 2, head, o - corner / 2],
        [s + corner / 2, cornerTop - 0.5, o + corner / 2],
        wall,
        { bottom: false },
      );
      if (!detail) continue;
      abox(
        out,
        'stone',
        [s - corner / 2 - 0.2, cornerTop - 2.4, o - corner / 2 - 0.2],
        [s + corner / 2 + 0.2, cornerTop, o + corner / 2 + 0.2],
        dressed,
      );
      if (detail === 3)
        for (const a of [-1, 0, 1])
          for (const b of [-1, 0, 1])
            if (a || b) {
              const [p, q] = [s + a * (corner / 2 - 0.2), o + b * (corner / 2 - 0.2)];
              abox(
                out,
                'stone',
                [p - 0.38, cornerTop - 0.05, q - 0.38],
                [p + 0.38, cornerTop + 0.7, q + 0.38],
                dressed,
                { bottom: false },
              );
            }
    }
  for (const { at, width } of detail ? turrets : []) {
    drum(
      out,
      'stone',
      at,
      [
        [foot, width],
        [cornerTop - 1.6, width],
      ],
      wall,
      { capTop: false },
    );
    drum(
      out,
      'stone',
      at,
      [
        [cornerTop - 1.7, width],
        [cornerTop - 1.5, width + 0.4],
        [cornerTop + 0.5, width + 0.4],
      ],
      dressed,
      { capBottom: true },
    );
    if (detail === 3)
      for (let i = 0; i < 8; i++) {
        const q = (i * Math.PI) / 4,
          p = [at[0] + Math.cos(q) * (width / 2 - 0.05), at[1] + Math.sin(q) * (width / 2 - 0.05)];
        abox(
          out,
          'stone',
          [p[0] - 0.33, cornerTop + 0.45, p[1] - 0.33],
          [p[0] + 0.33, cornerTop + 1.1, p[1] + 0.33],
          dressed,
          { bottom: false },
        );
      }
  }
  // Steep hipped roof with two finials.
  const [a, b] = roof.eaves;
  const eaves = [
    [-a, b],
    [a, b],
    [a, -b],
    [-a, -b],
  ].map(([p, q]) => [c + p, roof.foot, q]);
  const r = roof.ridge,
    ridge = [
      [c, roof.top, r],
      [c, roof.top, -r],
    ];
  quad4(out, 'roof', eaves[1], eaves[2], ridge[1], ridge[0], slate);
  quad4(out, 'roof', eaves[3], eaves[0], ridge[0], ridge[1], slate);
  tri(out, 'roof', eaves[0], eaves[1], ridge[0], slate);
  tri(out, 'roof', eaves[2], eaves[3], ridge[1], slate);
  if (detail > 1) {
    beam(out, 'stripe', [c, roof.top + 0.05, r], [c, roof.top + 0.05, -r], 0.3, 0.4, soffit);
    for (const o of [r, -r])
      abox(
        out,
        'stripe',
        [c - 0.08, roof.top - 0.2, o - 0.08],
        [c + 0.08, roof.top + 2.7, o + 0.08],
        soffit,
      );
  }
  if (!detail) return;
  for (const i of [-1, 1]) {
    const F = facade([c + i * l, 0], [0, -i]);
    const clear = w - corner;
    fbox(out, 'stone', F, -clear, clear, wallTop - 1.9, wallTop - 1.5, -0.1, 0.25, dressed, {
      bottom: true,
    });
    fbox(out, 'stone', F, -clear, clear, wallTop - 0.05, wallTop + 0.9, -0.6, 0.12, dressed);
    if (detail === 3)
      for (const side of [-1, 1])
        merlons(
          out,
          facade([F.P(0, 0, 0.1)[0], F.P(0, 0, 0.1)[2]], F.along),
          side < 0 ? -clear : 2.1,
          side < 0 ? -2.1 : clear,
          wallTop + 0.9,
          0.65,
          dressed,
        );
    // Gabled panel with the arms over the road.
    const D = facade([F.P(0, 0, 0.3)[0], F.P(0, 0, 0.3)[2]], F.along);
    const shape = [
      [-1.8, wallTop - 1.4],
      [1.8, wallTop - 1.4],
      [1.8, wallTop + 1.7],
      [0, wallTop + 3.6],
      [-1.8, wallTop + 1.7],
    ];
    fan(
      out,
      'stone',
      shape.map(([u, v]) => D.P(u, v)),
      dressed,
    );
    fan(out, 'stone', shape.map(([u, v]) => D.P(u, v, -0.75)).reverse(), dressed);
    for (let k = 0; k < shape.length; k++) {
      const [p, q] = [shape[k], shape[(k + 1) % shape.length]];
      quad4(
        out,
        'stone',
        D.P(q[0], q[1]),
        D.P(p[0], p[1]),
        D.P(p[0], p[1], -0.75),
        D.P(q[0], q[1], -0.75),
        dressed,
      );
    }
    if (detail > 1) {
      const n = detail === 3 ? 18 : 12,
        line = (grow) =>
          archLine(opening.width + grow, opening.spring, opening.crown - opening.spring + grow, n);
      const [p, q] = [line(0.02), line(0.8)];
      for (let k = 1; k <= n; k++) {
        const P = (v, d) => F.P(v[0], v[1], d);
        quad4(
          out,
          'stone',
          P(p[k - 1], 0.2),
          P(p[k], 0.2),
          P(q[k], 0.2),
          P(q[k - 1], 0.2),
          dressed,
        );
        quad4(out, 'stone', P(q[k - 1], 0.2), P(q[k], 0.2), P(q[k], 0), P(q[k - 1], 0), dressed);
        quad4(out, 'stone', P(p[k], 0.2), P(p[k - 1], 0.2), P(p[k - 1], 0), P(p[k], 0), dressed);
      }
    }
  }
}

/** Solid masonry under both landings, pierced by the mapped street and river walk. */
function landings(out, detail) {
  const { foot, parts } = passages;
  if (!detail) {
    // From far away the openings under the road do not show.
    for (const [a, b] of [
      [0, gates[0].block[0]],
      [gates[1].block[1], span],
    ])
      abox(
        out,
        'concrete',
        [a, foot, -deck.half + 0.02],
        [b, Math.min(road(a), road(b)) - 0.05, deck.half - 0.02],
        granite,
        { bottom: false },
      );
    return;
  }
  for (const [s0, s1, o0, o1] of parts) {
    const h = Math.min(road(s0), road(s1)) - 0.05;
    const a = o0 ?? -deck.half + 0.02,
      b = o1 ?? deck.half - 0.02;
    abox(out, 'concrete', [s0, foot, a], [s1, h, b], granite, { bottom: false });
  }
  // The slab over the openings.
  for (const [s0, s1] of passages.openings) {
    const h = Math.min(road(s0), road(s1)) - 0.06;
    abox(
      out,
      'concrete',
      [s0 - 0.3, h - passages.lintel, -deck.half - 0.04],
      [s1 + 0.3, h, deck.half + 0.04],
      dressed,
    );
  }
}

function pierHouses(out, detail) {
  const y0 = towers.pier.top - 0.02;
  for (const {
    box: [s0, s1, o0, o1],
    height,
  } of cabins) {
    const c = [(s0 + s1) / 2, (o0 + o1) / 2];
    abox(out, 'stone', [s0, y0, o0], [s1, height, o1], wall, { bottom: false });
    abox(
      out,
      'paving',
      [s0 - 0.3, height - 0.02, o0 - 0.3],
      [s1 + 0.3, height + 0.3, o1 + 0.3],
      soffit,
    );
    if (detail < 2) continue;
    for (const [F, w] of [
      [facade([s1, c[1]], [0, -1]), o1 - o0],
      [facade([s0, c[1]], [0, 1]), o1 - o0],
      [facade([c[0], o1], [1, 0]), s1 - s0],
      [facade([c[0], o0], [-1, 0]), s1 - s0],
    ])
      windows(
        out,
        F,
        y0 + 1.1,
        height - 0.6,
        [
          [-w / 4, w * 0.3],
          [w / 4, w * 0.3],
        ],
        2,
      );
  }
}

function build(raw, detail) {
  const out = framed(raw);
  roads(out, detail);
  landings(out, detail);
  for (const t of towers.places) {
    pier(out, t, detail);
    mainTower(out, t, detail);
  }
  for (const g of gates) gateTower(out, g, detail);
  highWalks(out, detail);
  suspension(out, detail);
  if (detail) pierHouses(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
