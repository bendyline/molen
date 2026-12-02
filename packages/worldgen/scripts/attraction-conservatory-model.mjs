/**
 * 'attraction_conservatory': a Victorian winter garden with an iron-ribbed palm dome,
 * two barrel houses and a sunburst fanlight over the garden entrance. The brick footing
 * carries a paved promenade around a still pool, with palms displayed against the glazing.
 */
import './install-deterministic-math.mjs';
import {
  box,
  lathe,
  linear,
  plate,
  prism,
  sweep,
  triangle,
  verticalFrame,
} from './attraction-structure-kit.mjs';
import { beam, beamPath, loft } from './authored-structure-mesh.mjs';

const palette = {
  iron: '#f2f0ea',
  shadow: '#8baba0',
  bronze: '#b89555',
  glass: '#cfe8d8',
  brick: '#9a4f3b',
  paving: '#d8d0c2',
  curb: '#c2b59e',
  inlay: '#818e80',
  palm: '#3f7a3a',
  leaf: '#5c9a4a',
  newLeaf: '#94b86a',
  trunk: '#6f5a42',
  soil: '#4a3828',
  water: '#73b4ac',
  lamp: '#ffe8b8',
};
const c = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));
const tau = 2 * Math.PI;
const samples = (intervals, fn) =>
  Array.from({ length: intervals + 1 }, (_, i) => fn(i / intervals, i));

function bar(out, a, b, width, tint = c.iron, depth = width) {
  beam(out, 'matte', a, b, width, depth, tint);
}

function base(out) {
  const footprint = [
    [-17, -5],
    [-6, -5],
    [-6, -6],
    [6, -6],
    [6, -5],
    [17, -5],
    [17, 5],
    [6, 5],
    [6, 6],
    [-6, 6],
    [-6, 5],
    [-17, 5],
  ];
  prism(
    out,
    'matte',
    footprint.map(([x, z]) => [x, z, 'brick', c.brick]),
    -0.55,
    0.6,
    c.paving,
  );
  // The rear end is buried in the threshold. The toe is flush with the lawn.
  sweep(
    out,
    'matte',
    [
      [5.97, -0.17],
      [8, -0.17],
      [8, 0.015],
      [5.97, 0.606],
    ],
    -1.56,
    1.56,
    c.paving,
  );
  for (const sign of [-1, 1]) {
    const x = sign * 1.68;
    sweep(
      out,
      'brick',
      [
        [5.98, -0.2],
        [7.99, -0.2],
        [7.99, 0.17],
        [5.98, 0.77],
      ],
      x - 0.1,
      x + 0.1,
      c.brick,
    );
    bar(out, [x, 0.76, 6], [x, 0.16, 8], 0.25, c.curb, 0.08);
  }
}

// A wall run has one continuous sheet of glass. Stiles and transoms cross it at
// different depths so their painted faces remain distinct at the joints.
function sash(out, a, b, bays, heights) {
  const [x, z] = a;
  const [dx, dz] = [b[0] - x, b[1] - z];
  const length = Math.hypot(dx, dz);
  const at = (t, y) => [x + dx * t, y, z + dz * t];
  const low = heights[0],
    high = heights.at(-1);
  beam(out, 'glass', at(0, (low + high) / 2), at(1, (low + high) / 2), 0.021, high - low, c.glass);
  for (let i = 1; i < bays; i++) {
    const major = i % 3 === 0;
    bar(out, at(i / bays, low), at(i / bays, high), major ? 0.108 : 0.052);
  }
  for (const y of heights) {
    const edge = y === low || y === high;
    const inset = 0.014 / length;
    bar(
      out,
      at(inset, y),
      at(1 - inset, y),
      edge ? 0.151 : 0.075,
      edge ? c.shadow : c.iron,
      edge ? 0.12 : 0.049,
    );
  }
}

const wingArc = samples(10, (t) => [-5 * Math.cos(t * Math.PI), 4.5 + 2.5 * Math.sin(t * Math.PI)]);

function vaultSection(thickness) {
  return [
    ...wingArc,
    ...wingArc
      .toReversed()
      .map(([z, y]) => [z * (1 - thickness / 5), 4.5 + (y - 4.5) * (1 - thickness / 2.5)]),
  ];
}

function wing(out, sign) {
  const inner = 6 * sign,
    outer = 16.93 * sign;
  const left = Math.min(inner, outer),
    right = Math.max(inner, outer);
  sweep(out, 'glass', vaultSection(0.024), left, right, c.glass);
  for (let i = 0; i <= 9; i++) {
    const x = inner + ((outer - inner) * i) / 9;
    const w = i % 3 === 0 ? 0.135 : 0.062;
    // A triangular glazing bead has a proud ridge outside and two shoulders inside.
    loft(
      out,
      'matte',
      wingArc.map(([z, y]) => [
        [x - w / 2, 4.5 + (y - 4.5) * 0.986, z * 0.993],
        [x + w / 2, 4.5 + (y - 4.5) * 0.986, z * 0.993],
        [x, 4.5 + (y - 4.5) * 1.022, z * 1.011],
      ]),
      c.iron,
    );
  }
  for (const [z, y] of wingArc.slice(1, -1))
    bar(out, [left, y + 0.022, z], [right, y + 0.022, z], 0.055);
  for (const z of [-5, 5]) sash(out, [inner, z], [outer, z], 9, [0.64, 1.75, 3.13, 4.5]);
  sash(out, [outer, -5], [outer, 5], 8, [0.64, 1.75, 3.13, 4.5]);
  for (const z of [-5, 5]) bar(out, [outer, 0.58, z], [outer, 4.52, z], 0.145);

  // A single glazed lunette closes the end, with radial bars meeting at an iron boss.
  sweep(out, 'glass', wingArc, outer - 0.013, outer + 0.013, c.glass);
  for (const i of [2, 4, 5, 6, 8])
    bar(out, [outer, 4.52, 0], [outer, wingArc[i][1], wingArc[i][0]], 0.067);
  const crown = [outer, 4.5, 0];
  bar(out, [crown[0] - 0.08, crown[1], 0], [crown[0] + 0.08, crown[1], 0], 0.25, c.bronze);

  // The central pavilion's side wall continues above the barrel and beside its springers.
  const frame = verticalFrame([inner, 0, 0], [sign, 0, 0]);
  plate(
    out,
    'glass',
    frame,
    [[-6, 0.62], [-5, 0.62], ...wingArc, [5, 0.62], [6, 0.62], [6, 7.12], [-6, 7.12]],
    [],
    0.022,
    c.glass,
  );
  for (const z of [-5, 5]) {
    bar(out, [inner, 0.58, z], [inner, 7.12, z], 0.124);
    for (const y of [1.82, 3.02, 4.22, 5.42, 6.62])
      bar(out, [inner, y, z], [inner, y, Math.sign(z) * 6], 0.075, c.iron, 0.049);
  }
  for (const [z, y] of wingArc.slice(1, -1)) bar(out, [inner, y, z], [inner, 7.12, z], 0.054);
}

const domeSides = 16;
const around = (radius, y) =>
  Array.from({ length: domeSides }, (_, i) => {
    const angle = (tau * i) / domeSides;
    return [radius * Math.cos(angle), y, -radius * Math.sin(angle)];
  });

function dome(out) {
  // The square-to-round skirt has glass hips at the four corners. Its inner skin
  // follows the outer one all the way up to the curb of the roof lantern.
  const eave = around(6, 7.12).map(([x, y, z]) => {
    const scale = 6 / Math.max(Math.abs(x), Math.abs(z));
    return [x * scale, y, z * scale];
  });
  const rings = [
    eave,
    ...samples(6, (t) => {
      const a = t * 1.425;
      return around(5.88 * Math.cos(a), 7.44 + 5.62 * Math.sin(a));
    }),
  ];
  // The apron changes from a square to a circle. Split its twisted panels on
  // the diagonal, using each triangle's own normal.
  const inner = rings.map((r) => r.map(([x, y, z]) => [x * 0.997, y - 0.022, z * 0.997]));
  const shell = [...rings, ...inner.toReversed(), rings[0]];
  for (let j = 1; j < shell.length; j++) {
    const lo = shell[j - 1],
      hi = shell[j];
    for (let i = 0; i < domeSides; i++) {
      const k = (i + 1) % domeSides;
      triangle(out, 'glass', [lo[i], lo[k], hi[k]], c.glass);
      triangle(out, 'glass', [lo[i], hi[k], hi[i]], c.glass);
    }
  }
  for (let i = 0; i < domeSides; i++) {
    const w = i % 2 === 0 ? 0.135 : 0.078;
    beamPath(
      out,
      'matte',
      rings.map((r) => r[i]),
      w,
      w,
      c.iron,
    );
    // A lighter intermediate bar divides the wide lower lights. It dies into
    // the fourth hoop, where the converging main ribs can carry a single pane.
    const next = (i + 1) % domeSides;
    const halfBay = rings.slice(0, 6).map((ring) => {
      const a = ring[i],
        b = ring[next];
      const dx = b[0] - a[0],
        dz = b[2] - a[2];
      const span = Math.hypot(dx, dz);
      const x = (a[0] + b[0]) / 2,
        z = (a[2] + b[2]) / 2;
      const across = 0.026 / span;
      return [
        [x + across * dx, a[1] - 0.02, z + across * dz],
        [x - across * dx, a[1] - 0.02, z - across * dz],
        [x - (0.032 * dz) / span, a[1] + 0.035, z + (0.032 * dx) / span],
      ];
    });
    loft(out, 'matte', halfBay, c.iron);
  }
  for (let j = 1; j < rings.length; j++) {
    const r = rings[j][0][0],
      y = rings[j][0][1];
    const w = j === 1 ? 0.095 : 0.044;
    lathe(
      out,
      'matte',
      [
        [r + w, y - w],
        [r + w, y + w],
        [r - w, y],
        [r + w, y - w],
      ],
      domeSides,
      c.iron,
      { offset: 0 },
    );
  }
  for (const z of [-6, 6]) bar(out, [-6, 7.105, z], [6, 7.105, z], 0.2, c.shadow, 0.16);
  for (const x of [-6, 6]) bar(out, [x, 7.105, -5.98], [x, 7.105, 5.98], 0.21, c.shadow, 0.17);

  // An octagonal glazed vent, a flared metal cap and a turned brass finial.
  lathe(
    out,
    'matte',
    [
      [0.87, 12.94],
      [0.89, 13.03],
      [0.74, 13.04],
      [0.74, 12.94],
      [0.87, 12.94],
    ],
    16,
    c.shadow,
    { offset: 0 },
  );
  const profile = [
    [0.83, 12.97],
    [0.83, 13.69],
    [0.803, 13.69],
    [0.803, 12.97],
    [0.83, 12.97],
  ];
  lathe(out, 'glass', profile, 8, c.glass, { offset: 0 });
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8,
      x = 0.83 * Math.cos(a),
      z = 0.83 * Math.sin(a);
    bar(out, [x, 12.94, z], [x, 13.71, z], 0.085);
  }
  lathe(
    out,
    'matte',
    [
      [0, 13.67],
      [1, 13.67],
      [1, 13.77],
      [0.73, 13.85],
      [0.38, 14.04],
      [0.12, 14.26],
      [0, 14.26],
    ],
    16,
    c.shadow,
  );
  lathe(
    out,
    'matte',
    [
      [0, 14.24],
      [0.12, 14.24],
      [0.095, 14.34],
      [0.145, 14.42],
      [0.11, 14.54],
      [0.046, 14.58],
      [0, 14.96],
    ],
    8,
    c.bronze,
  );
}

function entrance(out) {
  const heights = [0.64, 1.82, 3.02, 4.22, 5.42, 6.62, 7.12];
  sash(out, [-6, -6], [6, -6], 10, heights);
  for (const side of [-1, 1]) sash(out, [side * 1.72, 6], [side * 6, 6], 4, heights);
  for (const x of [-6, 6]) for (const z of [-6, 6]) bar(out, [x, 0.58, z], [x, 7.16, z], 0.18);

  const spring = 3.12,
    radius = 1.72;
  const arch = samples(12, (t) => [
    -radius * Math.cos(Math.PI * t),
    spring + radius * Math.sin(Math.PI * t),
  ]);
  const frame = verticalFrame([0, 0, 6], [0, 0, 1]);
  plate(
    out,
    'glass',
    frame,
    [
      [-radius, spring],
      [radius, spring],
      [radius, 7.12],
      [-radius, 7.12],
    ],
    [],
    0.024,
    c.glass,
  );
  for (const y of [spring, 5.42, 6.62])
    bar(out, [-radius, y, 6], [radius, y, 6], 0.105, c.iron, 0.062);
  for (const x of [-radius, radius]) {
    bar(out, [x, 0.59, 6.03], [x, 7.1, 6.03], 0.13);
    lathe(
      out,
      'matte',
      [
        [0, 0.59],
        [0.24, 0.59],
        [0.24, 0.87],
        [0.165, 1.02],
        [0.12, 1.12],
        [0.12, 2.85],
        [0.21, 3.01],
        [0.225, 3.14],
        [0, 3.14],
      ],
      8,
      c.iron,
      { center: [x, 6.14] },
    );
  }
  beamPath(
    out,
    'matte',
    arch.map(([x, y]) => [x, y, 6.15]),
    0.14,
    0.14,
    c.iron,
  );
  for (let i = 2; i < 12; i += 2)
    bar(out, [0, spring, 6.05], [arch[i][0], arch[i][1], 6.05], 0.058);
  for (const x of [-0.86, 0, 0.86])
    bar(out, [x, spring + Math.sqrt(radius * radius - x * x), 6], [x, 7.09, 6], 0.06);
  box(out, 'matte', [-0.105, 4.73, 6.08], [0.105, 4.98, 6.26], c.bronze);
}

function lantern(out, x, y, z) {
  lathe(
    out,
    'matte',
    [
      [0, y],
      [0.13, y],
      [0.19, y + 0.09],
      [0.235, y + 0.44, 'lamp', c.lamp],
      [0.27, y + 0.45],
      [0.27, y + 0.48],
      [0, y + 0.65],
    ],
    4,
    c.shadow,
    { center: [x, z] },
  );
}

// A folded ridge catches light along the blade. Short leaves have a single
// broad shoulder, long ones taper through a second section before the tip.
function blade(out, x, y, z, a, length, width, lift, drop, tint, short = false) {
  const at = (t, h, s) => [
    x + length * t * Math.cos(a) - s * Math.sin(a),
    y + h,
    z + length * t * Math.sin(a) + s * Math.cos(a),
  ];
  const section = (t, h, w) => [at(t, h + w * 0.29, 0), at(t, h, w), at(t, h, -w)];
  const start = at(0, 0, 0),
    end = at(1, drop, 0);
  const first = section(0.35, lift, width),
    last = section(0.71, lift * 0.72, width * 0.65);
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    triangle(out, 'matte', [start, first[j], first[i]], tint);
    if (short) {
      triangle(out, 'matte', [first[i], first[j], end], tint);
    } else {
      triangle(out, 'matte', [first[i], first[j], last[j]], tint);
      triangle(out, 'matte', [first[i], last[j], last[i]], tint);
      triangle(out, 'matte', [last[i], last[j], end], tint);
    }
  }
}

function palm(out, x, z, height, reach, phase) {
  const crown = 0.99 + height,
    bend = reach * 0.18;
  const ring = (t, r) =>
    Array.from({ length: 6 }, (_, i) => [
      x + bend * t * t + r * Math.cos((tau * i) / 6),
      0.99 + height * t,
      z - r * Math.sin((tau * i) / 6),
    ]);
  loft(
    out,
    'matte',
    [ring(0, 0.21), ring(0.11, 0.143), ring(0.72, 0.112), ring(1, 0.165)],
    c.trunk,
  );
  for (let i = 0; i < 7; i++) {
    const length = reach * (0.84 + 0.08 * (i % 3));
    blade(
      out,
      x + bend,
      crown - 0.04,
      z,
      phase + (tau * i) / 7,
      length,
      length * 0.185,
      length * (0.32 + 0.13 * (i % 2)),
      -length * (0.14 + 0.14 * (i % 3)),
      i % 2 ? c.palm : c.leaf,
    );
  }
}

function broadLeaves(out, x, z, phase) {
  for (let i = 0; i < 6; i++)
    blade(
      out,
      x,
      1.01,
      z,
      phase + (tau * i) / 6,
      0.61 + 0.08 * (i % 3),
      0.215,
      0.78 + 0.16 * (i % 3),
      0.28 + 0.1 * (i % 2),
      i % 3 ? c.leaf : c.newLeaf,
      true,
    );
}

function bed(out, x, z, hx, hz) {
  const outline = (inset) => {
    const w = hx - inset,
      d = hz - inset,
      cut = 0.24;
    return [
      [-w + cut, -d],
      [w - cut, -d],
      [w, -d + cut],
      [w, d - cut],
      [w - cut, d],
      [-w + cut, d],
      [-w, d - cut],
      [-w, -d + cut],
    ].map(([u, v]) => [x + u, z + v]);
  };
  const outer = outline(0),
    inner = outline(0.12);
  prism(out, 'brick', outer, 0.59, 0.987, c.brick, { top: false });
  const lip = outer.map(([u, v]) => [u, 0.987, v]);
  const earth = inner.map(([u, v]) => [u, 1.023, v]);
  loft(out, 'matte', [lip.toReversed(), earth.toReversed()], c.curb, { cap: false });
  out.addConvexPolygon(
    'matte',
    'palette:#ffffff',
    earth.toReversed(),
    [0, 1, 0],
    () => [0, 0],
    c.soil,
  );
}

function garden(out) {
  // A shallow, freestanding pool. The inside of the coping steps down to the water.
  lathe(
    out,
    'matte',
    [
      [0, 0.59],
      [1.53, 0.59],
      [1.53, 0.81],
      [1.62, 0.85],
      [1.62, 0.95],
      [1.43, 0.95],
      [1.4, 0.87],
      [1.4, 0.65],
      [0, 0.65],
    ],
    24,
    c.curb,
  );
  lathe(
    out,
    'water',
    [
      [0, 0.648],
      [1.405, 0.648],
      [1.405, 0.852],
      [0, 0.852],
    ],
    24,
    c.water,
  );
  lathe(
    out,
    'matte',
    [
      [1.98, 0.593],
      [1.98, 0.608],
      [1.87, 0.608],
      [1.87, 0.593],
      [1.98, 0.593],
    ],
    16,
    c.inlay,
  );

  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = 3.97 * sx,
        z = 4.35 * sz;
      bed(out, x, z, 1.43, 1.03);
      palm(
        out,
        x - 0.58 * sx,
        z - 0.42 * sz,
        sz > 0 ? 4.75 : 5.78,
        sz > 0 ? 1.68 : 1.94,
        sx + sz * 0.61,
      );
      broadLeaves(out, x + 0.67 * sx, z - 0.18 * sz, sx * sz);
      // The main dome piers carry bracket lights facing the central aisle.
      const px = 5.22 * sx,
        pz = 5.22 * sz;
      lathe(
        out,
        'matte',
        [
          [0, 0.595],
          [0.23, 0.595],
          [0.23, 1.14],
          [0.14, 1.32],
          [0.118, 6.6],
          [0.22, 6.82],
          [0.31, 6.91],
          [0.31, 7.17],
          [0, 7.17],
        ],
        8,
        c.iron,
        { center: [px, pz] },
      );
      bar(out, [px, 3.7, pz], [px - 0.48 * sx, 3.88, pz - 0.48 * sz], 0.075, c.shadow);
      lantern(out, px - 0.48 * sx, 3.85, pz - 0.48 * sz);
      for (const bx of [8.7, 13.94]) {
        bed(out, bx * sx, 3.48 * sz, 2.16, 0.87);
        palm(
          out,
          (bx - 0.62) * sx,
          3.35 * sz,
          2.56 + 0.28 * (bx > 10) + 0.28 * (sz > 0),
          1.31,
          sx * bx + sz,
        );
        broadLeaves(out, (bx + 0.92) * sx, 3.47 * sz, bx + sz);
        bar(out, [bx * sx, 3.4, 4.99 * sz], [bx * sx, 3.58, 4.53 * sz], 0.073, c.shadow);
        lantern(out, bx * sx, 3.55, 4.53 * sz);
      }
    }
}

function build(out) {
  base(out);
  wing(out, -1);
  wing(out, 1);
  entrance(out);
  dome(out);
  garden(out);
}

export const conservatory = {
  id: 'attraction_conservatory',
  recipe: 'attraction-conservatory-model.mjs',
  title: 'Victorian palm house',
  category: 'conservatory',
  brief:
    'A white iron dome rises over two barrel-vaulted glass galleries on a red-brick plinth. A sunburst fanlight frames the entrance to a paved palm court with a round pool and warm bracket lanterns.',
  origin:
    'Y=0 is lawn level under the dome axis. The footing reaches -0.55 m and the central entrance ramp faces +Z.',
  scaleBasis:
    '34 m wide and 14 m deep including the ramp. The 12 m square pavilion carries a 13 m glass dome and a finial reaching 14.96 m. Each 11 by 10 m wing springs at 4.5 m and crowns at 7 m.',
  palette,
  surfaces: {
    matte: { name: 'conservatory-matte', slot: 'trim', roughness: 0.72, metallic: 0 },
    brick: {
      graph: 'brick',
      slot: 'foundation',
      roughness: 0.91,
      metallic: 0,
      projection: 'courses',
    },
    glass: {
      name: 'glass',
      slot: 'window',
      roughness: 0.38,
      metallic: 0,
      alphaMode: 'BLEND',
      baseColorFactor: [1, 1, 1, 0.28],
      doubleSided: true,
    },
    lamp: {
      name: 'lamp',
      slot: 'trim',
      roughness: 0.53,
      metallic: 0,
      extras: { molenNightLight: { kind: 'lamp', color: '#ffe8b8' } },
    },
    water: {
      name: 'water',
      slot: 'foundation',
      roughness: 0.36,
      metallic: 0,
      extras: { molenWater: true },
    },
  },
  maxRelief: 0.5,
  hostPlacement: {
    overrideSize: [40, 28],
    surface: 'grass',
    notes:
      'Align the formal garden walk with the center of the +Z ramp. The host supplies exterior beds.',
  },
  limits:
    'Static planting and still water. The open doorway provides continuous access to the paved galleries.',
  qaCameras: [
    { name: 'eye-30m', position: [0, 1.7, 30], lookAt: [0, 5.6, 0] },
    { name: 'inside', position: [0.76, 2.3, 5.59], lookAt: [-0.68, 3.45, -2.35] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 3, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
