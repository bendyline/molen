import {
  loft,
  normalize,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const REF = 'palette:#ffffff';
const flat = (p) => [p[0], p[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The unit normal of a polygon (Newell), turned to look the way of `toward`. */
function normalToward(points, toward) {
  const n = [0, 0, 0];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    n[0] += (p[1] - q[1]) * (p[2] + q[2]);
    n[1] += (p[2] - q[2]) * (p[0] + q[0]);
    n[2] += (p[0] - q[0]) * (p[1] + q[1]);
  });
  const unit = normalize(n);
  return dot(unit, toward) < 0 ? unit.map((v) => -v) : unit;
}

/** One convex face that looks the way of `toward`. */
function face(out, slot, points, toward, color) {
  const normal = normalToward(points, toward);
  if (points.length === 4) quad(out, slot, points, normal, color);
  else out.addConvexPolygon(slot, REF, points, normal, flat, color);
}

/** A level or sloping flat over any outline [x, z], concave ones and holes included. */
function cap(out, slot, outline, height, up, color, holes = []) {
  const at = typeof height === 'function' ? height : () => height;
  const corners = [...outline, ...holes.flat()];
  let start = outline.length;
  const starts = holes.map((hole) => {
    start += hole.length;
    return start - hole.length;
  });
  const indices = earcut(corners.flat(), starts);
  for (let i = 0; i < indices.length; i += 3) {
    const three = [0, 1, 2].map((k) => {
      const [x, z] = corners[indices[i + k]];
      return [x, at([x, z]), z];
    });
    out.addTriangle(slot, REF, three, normalToward(three, [0, up, 0]), three.map(flat), color);
  }
}

/** Upright walls round an outline [x, z] between two heights, looking out (or in). */
function walls(out, slot, outline, low, high, color, inward = false) {
  const at = (h, p) => (typeof h === 'function' ? h(p) : h);
  const twice = outline.reduce((sum, p, i) => {
    const q = outline[(i + 1) % outline.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const side = (twice > 0 ? 1 : -1) * (inward ? -1 : 1);
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length];
    const toward = [(q[1] - p[1]) * side, 0, (p[0] - q[0]) * side];
    face(
      out,
      slot,
      [
        [p[0], at(low, p), p[1]],
        [q[0], at(low, q), q[1]],
        [q[0], at(high, q), q[1]],
        [p[0], at(high, p), p[1]],
      ],
      toward,
      color,
    );
  });
}

/** A straight bar of rectangular section between two points. */
function bar(out, slot, a, b, width, depth, color) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const side = Math.abs(axis[1]) > 0.98 ? [1, 0, 0] : normalize([axis[2], 0, -axis[0]]);
  const up = [
    axis[1] * side[2] - axis[2] * side[1],
    axis[2] * side[0] - axis[0] * side[2],
    axis[0] * side[1] - axis[1] * side[0],
  ];
  const corner = (p, u, v) =>
    p.map((c, i) => c + (side[i] * u * width) / 2 + (up[i] * v * depth) / 2);
  const ring = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  ring.forEach(([u, v], i) => {
    const [s, t] = ring[(i + 1) % 4];
    const toward = side.map((c, k) => c * (u + s) + up[k] * (v + t));
    face(
      out,
      slot,
      [corner(a, u, v), corner(a, s, t), corner(b, s, t), corner(b, u, v)],
      toward,
      color,
    );
  });
  for (const [p, sign] of [
    [a, -1],
    [b, 1],
  ])
    face(
      out,
      slot,
      ring.map(([u, v]) => corner(p, u, v)),
      axis.map((c) => c * sign),
      color,
    );
}

export const surfaces = {
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88, metallic: 0 },
  band: { slot: 'roof', graph: 'metal_painted', roughness: 0.8, metallic: 0.05 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark curtain wall glass',
    slot: 'window',
    roughness: 0.34,
    metallic: 0.05,
  },
};

const CREAM = rgb('e9dccd');
const OCHRE = rgb('dba070');
const OLIVE = rgb('a7a668');
const DOME = rgb('8b9455');
const GLASS = rgb('4b5a68');
const FRAME = rgb('a9b0b2');
const PANE = rgb('39434c');
const SHAFT = rgb('5d4138');
const PAVING = rgb('c3aa92');
const FIST = rgb('d3cbbe');
const STAR = rgb('8a6a3c');

const FOOT = -3;
const HALF = 1.8; // half the width of a leg
const RING = 14.5;

// The fins of a leg in the leg's own upright plane: [distance from the axis, height]. The outer
// curve is read from the square front view, at 11.1 pixels a meter by the mapped ring.
const OUTER = [
  [36, 0],
  [33, 2.9],
  [30.9, 5],
  [25.2, 9.5],
  [20.2, 13],
  [15.6, 17],
  [12.2, 20.8],
  [9.5, 25],
  [8, 32],
  [6.9, 38],
  [6.8, 40.2],
];
const ARCH = [
  [12.5, 0],
  [12.2, 4],
  [11.2, 8],
  [9.4, 11.8],
  [6.9, 15],
  [3.4, 17.2],
];
const GLAZING = [
  [21.3, 5],
  [18.4, 9.5],
  [15.2, 13],
  [12, 16.9],
  [8.6, 16.9],
  [11.4, 12.8],
  [13.3, 8.6],
  [14.5, 5],
];

/** A round body from [radius, height] stations. */
function turned(out, slot, stations, sides, color, caps = [false, true]) {
  for (let j = 1; j < stations.length; j++) {
    const [r0, y0] = stations[j - 1];
    const [r1, y1] = stations[j];
    for (let i = 0; i < sides; i++) {
      const [a, b] = [i, i + 1].map((k) => (k / sides) * Math.PI * 2);
      const at = (r, y, t) => [r * Math.sin(t), y, r * Math.cos(t)];
      const m = (a + b) / 2;
      const rise = y1 - y0;
      const toward = [Math.sin(m) * rise, r0 - r1, Math.cos(m) * rise];
      const ring = [at(r0, y0, a), at(r0, y0, b), at(r1, y1, b), at(r1, y1, a)];
      if (r1 < 0.02) face(out, slot, ring.slice(0, 3), toward, color);
      else if (r0 < 0.02) face(out, slot, [ring[0], ring[2], ring[3]], toward, color);
      else face(out, slot, ring, toward, color);
    }
  }
  const disc = ([r, y]) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (i / sides) * Math.PI * 2;
      return [r * Math.sin(t), y, r * Math.cos(t)];
    });
  if (caps[0]) face(out, slot, disc(stations[0]), [0, -1, 0], color);
  if (caps[1]) face(out, slot, disc(stations.at(-1)), [0, 1, 0], color);
}

/** One leg on a diagonal: two fins side by side with an olive band between their outer edges. */
function leg(out, angle, detail) {
  const [s, c] = [Math.sin(angle), Math.cos(angle)];
  const at = ([r, y], t) => [r * s + t * c, y, r * c - t * s];
  const pick = (list) => (detail ? list : list.filter((_, i) => i % 2 === 0));
  const outer = [[36, FOOT], ...pick(OUTER)];
  const arch = [[12.5, FOOT], ...(detail ? ARCH : [ARCH[0], ARCH[2], ARCH[3], ARCH[5]])];
  const triangles = (outline, t, side, slot, color) => {
    const ix = earcut(outline.flat(), []);
    for (let i = 0; i < ix.length; i += 3)
      face(
        out,
        slot,
        [0, 1, 2].map((k) => at(outline[ix[i + k]], t)),
        [c * side, 0, -s * side],
        color,
      );
  };
  const strip = (line, t0, t1, slot, color, toward) => {
    for (let i = 1; i < line.length; i++) {
      const [p, q] = [line[i - 1], line[i]];
      const [dr, dy] = [q[0] - p[0], q[1] - p[1]];
      const n = [dy * toward, -dr * toward];
      face(
        out,
        slot,
        [at(p, t0), at(q, t0), at(q, t1), at(p, t1)],
        [n[0] * s, n[1], n[0] * c],
        color,
      );
    }
  };
  // Below and above the ring the fin is one sheet; the ring hides where they meet.
  const low = [...outer.filter(([, y]) => y < 21), [2.6, 20.8], ...[...arch].reverse()];
  const high = [
    ...outer.filter(([, y]) => y > 20),
    [11, 45],
    [6, 44.6],
    [4.8, 42.6],
    [2.6, 40],
    [2.6, 20.8],
  ];
  const tip = high.slice(-5);
  for (const side of [-1, 1]) {
    triangles(low, side * HALF, side, 'render', CREAM);
    triangles(high, side * HALF, side, 'render', CREAM);
    if (detail) {
      // The spikes stand free above the band, so their inner faces show.
      triangles(
        [
          [6.8, 40.2],
          [11, 45],
          [6, 44.6],
          [4.8, 42.6],
          [4, 41.6],
        ],
        side * (HALF - 0.45),
        -side,
        'render',
        CREAM,
      );
      strip([[6.8, 40.2], tip[0], tip[1]], side * HALF, side * (HALF - 0.45), 'render', CREAM, 1);
      strip(outer, side * HALF, side * (HALF - 0.45), 'render', CREAM, 1);
      // The inner side of the fin's edge, down to the band.
      for (let i = 1; i < outer.length; i++) {
        const [p, q] = [outer[i - 1], outer[i]];
        face(
          out,
          'render',
          [p, q, [q[0] - 0.45, q[1]], [p[0] - 0.45, p[1]]].map((v) => at(v, side * (HALF - 0.45))),
          [-c * side, 0, s * side],
          CREAM,
        );
      }
    }
    triangles(GLAZING, side * (HALF + 0.05), side, 'glass', GLASS);
    if (detail > 1) glazingBars(out, at, side);
  }
  const w = detail ? HALF - 0.45 : HALF;
  // The band lies a little below the edges of the fins.
  strip(
    outer.map(([r, y]) => [r - (detail ? 0.45 : 0), y]),
    -w,
    w,
    'band',
    OLIVE,
    1,
  );
  if (detail)
    strip(
      [
        [6.35, 40.2],
        [6.3, 44],
      ],
      -w,
      w,
      'band',
      OLIVE,
      1,
    );
  if (!detail) strip([[6.8, 40.2], tip[0], tip[1]], -HALF, HALF, 'render', CREAM, 1);
  strip(arch, -HALF, HALF, 'render', OCHRE, -1);
  strip(
    [
      [2.6, 17.2],
      [2.6, 41],
    ],
    -HALF,
    HALF,
    'render',
    SHAFT,
    -1,
  );
  if (detail > 1) {
    for (const side of [-1, 1]) {
      // Wedge windows at the foot of the tower and small ones in the solid toe of the leg.
      triangles(
        [
          [3.4, 25.1],
          [5.6, 25.1],
          [3.5, 27.6],
        ],
        side * (HALF + 0.05),
        side,
        'glass',
        PANE,
      );
      for (const r of [16.2, 20.4, 24.6]) {
        const box4 = [
          [r, 1.7],
          [r + 0.9, 1.7],
          [r + 0.9, 2.7],
          [r, 2.7],
        ];
        triangles(box4, side * (HALF + 0.05), side, 'glass', PANE);
      }
    }
    // The small window at the head of the band.
    strip(
      [
        [6.42, 42.3],
        [6.4, 43.5],
      ],
      -0.95,
      0.95,
      'glass',
      PANE,
      1,
    );
  }
}

/** The grid of the glazed spandrel, cut to its outline. */
function glazingBars(out, at, side) {
  const cut = (axis, value) => {
    const hits = [];
    GLAZING.forEach((p, i) => {
      const q = GLAZING[(i + 1) % GLAZING.length];
      if (p[axis] > value !== q[axis] > value) {
        const f = (value - p[axis]) / (q[axis] - p[axis]);
        hits.push(p[1 - axis] + f * (q[1 - axis] - p[1 - axis]));
      }
    });
    return hits.sort((a, b) => a - b);
  };
  for (const [axis, from, to, step] of [
    [1, 5.05, 16.9, 1.18],
    [0, 9.2, 21, 1.18],
  ])
    for (let v = from; v < to; v += step) {
      const hits = cut(axis, v);
      for (let i = 0; i + 1 < hits.length; i += 2) {
        const p = axis ? [hits[i], v] : [v, hits[i]];
        const q = axis ? [hits[i + 1], v] : [v, hits[i + 1]];
        bar(
          out,
          'band',
          at(p, side * (HALF + 0.08)),
          at(q, side * (HALF + 0.08)),
          0.09,
          0.09,
          FRAME,
        );
      }
    }
}

/** A round belt of windows between posts. */
function belt(out, radius, y0, y1, posts, sides, glass, post) {
  turned(
    out,
    'glass',
    [
      [radius, y0],
      [radius, y1],
    ],
    sides,
    glass,
    [false, false],
  );
  for (let i = 0; i < posts; i++) {
    const t = ((i + 0.5) / posts) * Math.PI * 2;
    const [s, c] = [Math.sin(t), Math.cos(t)];
    const at = (u, y, d) => [(radius + d) * s + u * c, y, (radius + d) * c - u * s];
    const w = post;
    face(
      out,
      'render',
      [at(-w, y0, 0.16), at(w, y0, 0.16), at(w, y1, 0.16), at(-w, y1, 0.16)],
      [s, 0, c],
      OCHRE,
    );
    for (const side of [-1, 1])
      face(
        out,
        'render',
        [
          at(side * w, y0, 0.16),
          at(side * w, y0, -0.1),
          at(side * w, y1, -0.1),
          at(side * w, y1, 0.16),
        ],
        [c * side, 0, -s * side],
        OCHRE,
      );
  }
}

/** The raised fists before the south gate, the taller one to the left. */
function fists(out, detail) {
  const arm = (x, z, top, w, turn) => {
    const at = (u, y, v) => [x + u, y, z + v];
    const ring = (y, a, b) => [at(-a, y, -b), at(a, y, -b), at(a, y, b), at(-a, y, b)];
    loft(
      out,
      'render',
      [ring(FOOT, w * 1.05, w * 0.8), ring(top - 2.4, w * 0.92, w * 0.66)].map((r) => r.reverse()),
      FIST,
    );
    loft(
      out,
      'render',
      [
        ring(top - 2.4, w * 0.8, w * 0.62),
        ring(top - 1.9, w * 1.3, w * 0.9),
        ring(top - 0.5, w * 1.35, w * 0.95),
        ring(top, w * 1.1, w * 0.7),
      ].map((r) => r.reverse()),
      FIST,
    );
    if (detail > 1)
      for (let k = 0; k < 4; k++) {
        const u = (k - 1.5) * w * 0.62;
        box(
          out,
          'render',
          [x + u - w * 0.27, top - 0.95, z + w * 0.85],
          [x + u + w * 0.27, top + 0.12, z + w * 1.18],
          FIST,
        );
      }
    if (detail > 1)
      box(
        out,
        'render',
        [x - turn * w * 1.4 - 0.2, top - 1.6, z + w * 0.6],
        [x - turn * w * 0.2 + 0.2, top - 1.05, z + w * 1.2],
        FIST,
      );
  };
  arm(-3.7, 55, 12.9, 1.08, 1);
  arm(-0.9, 55.6, 11.6, 1.05, -1);
  if (detail > 1) {
    const star = Array.from({ length: 10 }, (_, i) => {
      const t = (i * Math.PI) / 5;
      const r = i % 2 ? 0.4 : 0.98;
      return [-2.2 + r * Math.sin(t), 5 + r * Math.cos(t)];
    });
    const ix = earcut(star.flat(), []);
    for (const [z, way] of [
      [56.9, 1],
      [56.6, -1],
    ])
      for (let i = 0; i < ix.length; i += 3)
        face(
          out,
          'band',
          [0, 1, 2].map((k) => [star[ix[i + k]][0], star[ix[i + k]][1], z]),
          [0, 0, way],
          STAR,
        );
    star.forEach((p, i) => {
      const q = star[(i + 1) % 10];
      const m = [(p[0] + q[0]) / 2 + 2.2, (p[1] + q[1]) / 2 - 5, 0];
      face(
        out,
        'band',
        [
          [p[0], p[1], 56.6],
          [q[0], q[1], 56.6],
          [q[0], q[1], 56.9],
          [p[0], p[1], 56.9],
        ],
        m,
        STAR,
      );
    });
    box(out, 'render', [-2.1, 4.75, 56.3], [-1.6, 5.25, 56.7], FIST);
  }
}

function monument(out, detail) {
  const n = [12, 32, 56][detail];
  for (let i = 0; i < 4; i++) leg(out, Math.PI / 4 + (i * Math.PI) / 2, detail);

  // The ring gallery: two swelling belts with the windows drawn in between them.
  turned(
    out,
    'render',
    [
      ...(detail ? [[3, 17]] : []),
      [13.4, 17],
      [14.3, 17.5],
      [RING + 0.1, 20.1],
      [RING, 20.6],
      [RING - 0.6, 20.65],
    ],
    n,
    OCHRE,
    [true, false],
  );
  if (detail)
    belt(out, RING - 0.6, 20.65, 22.35, detail > 1 ? 24 : 12, n, PANE, detail > 1 ? 0.3 : 0.5);
  else
    turned(
      out,
      'glass',
      [
        [RING - 0.6, 20.65],
        [RING - 0.6, 22.35],
      ],
      n,
      PANE,
      [false, false],
    );
  turned(
    out,
    'render',
    [
      [RING - 0.6, 22.35],
      [RING + 0.1, 22.4],
      [RING + 0.15, 23],
      [RING - 0.25, 25.1],
      [RING - 0.6, 25.1],
    ],
    n,
    OCHRE,
    [false, false],
  );
  turned(
    out,
    'render',
    [
      [RING - 0.6, 25.1],
      [RING - 0.61, 24.3],
    ],
    n,
    OCHRE,
    [false, false],
  );
  turned(
    out,
    'paving',
    [
      [RING - 0.4, 24.38],
      [RING - 0.45, 24.4],
    ],
    n,
    PAVING,
  );
  if (detail > 1)
    turned(
      out,
      'band',
      [
        [RING - 0.5, 21.45],
        [RING - 0.5, 21.53],
      ],
      n,
      FRAME,
      [false, false],
    );

  // The dark lift shaft in the gaps between the legs and the upper calabash.
  const m = [7, 16, 32][detail];
  turned(
    out,
    'render',
    [
      [2.5, 24],
      [2.5, 40.5],
    ],
    m,
    SHAFT,
    [false, false],
  );
  turned(
    out,
    'render',
    [
      [0.01, 39.2],
      [2.2, 39.9],
      [3.9, 41.1],
      [5.1, 42.6],
      [6, 44.3],
      [6.4, 45.9],
      [6, 46.05],
    ],
    m,
    OCHRE,
  );
  if (detail)
    for (let i = 0; i < 4; i++) {
      // Two windows in each quarter that shows between the fins.
      for (const du of [-1, 1]) {
        const t = (i * Math.PI) / 2 + du * 0.27;
        const at = (dt, r, y) => [r * Math.sin(t + dt), y, r * Math.cos(t + dt)];
        face(
          out,
          'glass',
          [
            at(-0.19, 5.72, 43.2),
            at(0.19, 5.72, 43.2),
            at(0.19, 6.12, 44.2),
            at(-0.19, 6.12, 44.2),
          ],
          [Math.sin(t), -0.3, Math.cos(t)],
          PANE,
        );
      }
    }
  const k = [6, 12, 24][detail];
  turned(
    out,
    'render',
    [
      [3.1, 46],
      [3.1, 46.3],
    ],
    k,
    OCHRE,
    [false, false],
  );
  if (detail) belt(out, 2.55, 46.3, 47.2, detail > 1 ? 12 : 6, k, PANE, 0.16);
  else
    turned(
      out,
      'glass',
      [
        [2.55, 46.3],
        [2.55, 47.2],
      ],
      k,
      PANE,
      [false, false],
    );
  turned(
    out,
    'band',
    [
      [2.5, 47.2],
      [3.05, 47.2],
      [2.9, 47.9],
      [2.3, 48.7],
      [1.3, 49.25],
      [0.4, 49.45],
    ],
    k,
    DOME,
  );
  turned(
    out,
    'render',
    [
      [0.3, 49.4],
      [0.3, 49.7],
      [0.62, 50.05],
      [0.5, 50.4],
      [0.1, 50.55],
    ],
    detail ? k / 2 : 4,
    CREAM,
  );
  tube(out, 'band', [0, 50.4, 0], [0, 55, 0], detail > 1 ? 0.07 : 0.12, FRAME, detail > 1 ? 6 : 3);
  if (detail > 1)
    for (let y = 51.2; y < 53; y += 0.42) {
      bar(out, 'band', [-0.38, y, 0], [0.38, y, 0], 0.05, 0.05, FRAME);
      bar(out, 'band', [0, y + 0.2, -0.38], [0, y + 0.2, 0.38], 0.05, 0.05, FRAME);
    }

  // Under the ring: the lower calabash on its terrace, and the column that rises from it.
  turned(
    out,
    'paving',
    [
      [10.4, FOOT],
      [10.4, 0.9],
    ],
    m,
    PAVING,
  );
  turned(
    out,
    'render',
    [
      [9.6, 0.9],
      [9.6, 2.2],
    ],
    m,
    OCHRE,
  );
  turned(
    out,
    'render',
    [
      [7.4, 2.2],
      [7.4, 3.6],
      [6.9, 5.6],
      [5.6, 7.5],
      [3.6, 8.9],
      [1.6, 9.5],
    ],
    m,
    OCHRE,
  );
  if (detail)
    turned(
      out,
      'glass',
      [
        [7.36, 4.2],
        [7.1, 5.3],
      ],
      m,
      PANE,
      [false, false],
    );
  turned(
    out,
    'render',
    [
      [1.6, 9.2],
      [1.6, 17.05],
    ],
    detail > 1 ? 16 : 8,
    OCHRE,
    [false, false],
  );
  if (detail) {
    // Steps from the south court up to the terrace.
    for (let i = 0; i < 5; i++)
      box(out, 'paving', [-3, FOOT, 9], [3, 2.2 - i * 0.42, 10.9 + i * 0.42], PAVING);
  }
  fists(out, detail);
}

export const buildSkyline = (out) => monument(out, 0);
export const buildDistrict = (out) => monument(out, 1);
export const buildMaster = (out) => monument(out, 2);
