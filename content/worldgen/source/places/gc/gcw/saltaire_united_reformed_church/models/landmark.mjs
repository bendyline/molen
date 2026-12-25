import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  sandstone: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.98 },
  carved: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.96 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.93 },
  lead: { slot: 'roof', graph: 'metal_painted', roughness: 0.86 },
  inset: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  doors: { slot: 'door', graph: 'metal_painted', roughness: 0.86 },
};

const { axis, front, porch, mausoleum, gradeGrid } = site;
const buff = rgb('c4af90'),
  pale = rgb('d0bda2'),
  rough = rgb('a99a80'),
  shade = rgb('998b75'),
  slate = rgb('69717a');
const lead = rgb('7e858b'),
  clock = rgb('313e45'),
  hands = rgb('c3b59a'),
  iron = rgb('4b4b42'),
  green = rgb('24443f'),
  shutter = rgb('4c8a74'),
  gold = rgb('d9ae4a'),
  darkGlass = rgb('44525b');
// Heights and radii follow a camera solved on the open front photograph of 2020. Its scale is the
// mapped roof edge: a half circle of 8.5 m radius around the hub.
const hub = { u: 12.96, v: porch.v, r: 8.5 };
const wall = { rear: -20, front: 12.7, half: 7.5 };
const order = { foot: 2.95, top: 12.7, bed: 14.4, corona: 14.6, roof: 15, ridge: 19.1 };
const tau = Math.PI * 2;
const tint = (a, s) => a.map((v) => v * s),
  mix = (a, b, t) => a + (b - a) * t;
const noise = (i, j) =>
  0.58 * Math.sin(i * 7.259 + j * 3.647) + 0.42 * Math.cos(i * 10.303 - j * 8.378);
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const XZ = ([u, v]) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
const box = (out, slot, u0, u1, v0, v1, y0, y1, color) =>
  extrude(
    out,
    slot,
    [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ].map(XZ),
    y0,
    y1,
    color,
    { bottom: false },
  );
const slab = (out, slot, u0, u1, half, y0, y1, color) =>
  extrude(
    out,
    slot,
    [
      [u0, hub.v - half],
      [u1, hub.v - half],
      [u1, hub.v + half],
      [u0, hub.v + half],
    ].map(XZ),
    y0,
    y1,
    color,
    { bottom: true },
  );
function grade(u, v) {
  const { center, values } = gradeGrid,
    x = u + center,
    z = v + center;
  const i = Math.floor(x),
    j = Math.floor(z);
  return mix(
    mix(values[j][i], values[j][i + 1], x - i),
    mix(values[j + 1][i], values[j + 1][i + 1], x - i),
    z - j,
  );
}

function rings(
  out,
  slot,
  cx,
  cz,
  rows,
  n,
  color,
  { half = false, phase = 0, fluted = false, square = false } = {},
) {
  const loops = rows.map(([y, rx, rz], j) =>
    Array.from({ length: half ? n + 1 : n }, (_, i) => {
      const a = (half ? (Math.PI * i) / n - Math.PI / 2 : (tau * i) / n - Math.PI / 2) + phase;
      const rib = fluted && j > 1 && j < rows.length - 2 ? 1 - 0.06 * (i % 2) : 1;
      const x = Math.cos(a),
        z = Math.sin(a);
      const rounded = square ? Math.pow(Math.pow(x, 6) + Math.pow(z, 6), -1 / 6) : 1;
      return W(cx + rx * x * rib * rounded, y, cz + rz * z * rib * rounded);
    }).reverse(),
  );
  for (let k = 1; k < loops.length; k++) {
    const lower = loops[k - 1],
      upper = loops[k];
    for (let i = 0; i < lower.length; i++) {
      const j = (i + 1) % lower.length;
      quad4(
        out,
        slot,
        lower[i],
        lower[j],
        upper[j],
        upper[i],
        tint(color, 0.98 + 0.055 * noise(i, k)),
      );
    }
  }
  fan(out, slot, loops.at(-1), tint(color, 1.035));
  fan(out, slot, loops[0].toReversed(), tint(color, 0.945));
}

function column(out, u, v, base, top, r, level) {
  const h = top - base,
    n = [5, 8, 14, 28][level];
  const profile =
    level === 0
      ? [
          [0, 1.17],
          [0.88, 0.76],
          [1, 1.19],
        ]
      : level === 1
        ? [
            [0, 1.38],
            [0.036, 1.15],
            [0.081, 1.0],
            [0.8, 0.82],
            [0.905, 0.92],
            [0.96, 1.21],
            [1, 1.34],
          ]
        : [
            [0, 1.38],
            [0.024, 1.38],
            [0.031, 1.15],
            [0.068, 1.11],
            [0.081, 1.0],
            [0.2, 0.97],
            [0.8, 0.82],
            [0.87, 0.814],
            [0.905, 0.92],
            [0.957, 1.21],
            [1, 1.34],
          ];
  rings(
    out,
    'carved',
    u,
    v,
    profile.map(([t, q]) => [base + h * t, r * q, r * q]),
    n,
    tint(buff, 1.024),
    { fluted: level > 1 },
  );
  if (level < 2) return;
  const nLeaves = level === 2 ? 6 : 12;
  for (let i = 0; i < nLeaves; i++) {
    const a = (i * tau) / nLeaves,
      b = a + 0.19;
    const P = (angle, radius, y) =>
      W(u + radius * Math.cos(angle), y, v + radius * Math.sin(angle));
    tri(
      out,
      'carved',
      P(a - 0.16, r * 0.94, base + h * 0.905),
      P(b, r * 0.95, base + h * 0.909),
      P(a, r * 1.25, base + h * 0.961),
      tint(pale, 0.947 + 0.078 * noise(i, u)),
    );
    if (level === 3)
      tri(
        out,
        'carved',
        P(a, r * 1.25, base + h * 0.961),
        P(a + 0.17, r, base + h * 0.938),
        P(a + 0.11, r * 1.27, base + h * 0.975),
        pale,
      );
  }
}

function pilaster(out, f, m, half, level) {
  fbox(out, 'carved', f, m - half, m + half, order.foot, 11.6, -0.02, 0.24, pale);
  if (level < 2) return;
  fbox(out, 'carved', f, m - half - 0.09, m + half + 0.09, order.foot, 3.33, 0.05, 0.36, pale);
  fbox(out, 'carved', f, m - half - 0.05, m + half + 0.05, 11.5, 12.2, 0.05, 0.31, buff);
  fbox(out, 'carved', f, m - half - 0.17, m + half + 0.17, 12.13, 12.72, 0.05, 0.42, buff);
}

/** Tall sash window with a stone surround and a small cornice on two brackets. */
function tallWindow(out, f, m, y, width, height, level, glassSlot, glass) {
  opening(out, f, m, y, width, height, {
    head: 'flat',
    d: 0.028,
    glassSlot,
    glass,
    frameSlot: 'carved',
    frame: pale,
    frameWidth: level < 2 ? 0 : 0.19,
    frameDepth: 0.19,
    sill: level > 1,
    mullions: level > 1 && glassSlot === 'inset' ? 1 : 0,
    transoms: level > 1 && glassSlot === 'inset' ? 2 : 0,
  });
  if (level < 2) return;
  const half = width / 2,
    top = y + height;
  fbox(
    out,
    'carved',
    f,
    m - half - 0.44,
    m + half + 0.44,
    top + 0.42,
    top + 0.64,
    0.02,
    0.44,
    pale,
    {
      bottom: true,
    },
  );
  for (const s of [-1, 1]) {
    const c = m + s * (half + 0.24);
    fbox(out, 'carved', f, c - 0.12, c + 0.12, top + 0.02, top + 0.44, 0.02, 0.3, pale);
  }
}

function nave(out, level) {
  const { rear, front: end, half } = wall;
  const { v } = hub,
    eave = hub.r;
  const { foot, top, bed, corona, roof, ridge } = order;
  slab(out, 'sandstone', rear - 0.12, end, half + 0.12, -1.48, foot, rough);
  slab(out, 'ashlar', rear, end, half, foot - 0.02, top + 0.02, buff);
  slab(
    out,
    'carved',
    rear - 0.1,
    hub.u + 0.04,
    half + 0.1,
    top,
    level ? bed + 0.02 : corona + 0.02,
    pale,
  );
  if (level > 0)
    slab(out, 'carved', rear - 0.42, hub.u + 0.04, half + 0.42, bed, corona + 0.02, pale);
  slab(out, 'carved', rear - 0.92, hub.u + 0.04, eave, corona, roof, pale);

  // Roof with a full pediment at the west end; the tower and the porch roof hide its east end.
  const west = rear - 0.92,
    east = hub.u + 0.04;
  const a = W(west, roof, v - eave),
    b = W(east, roof, v - eave),
    c = W(east, roof, v + eave),
    d = W(west, roof, v + eave),
    e = W(west, ridge, v),
    f = W(east, ridge, v);
  quad4(out, 'slate', a, e, f, b, slate);
  quad4(out, 'slate', c, f, e, d, tint(slate, 0.93));
  tri(out, 'slate', b, f, c, tint(slate, 1.025));
  const rake = 0.52,
    inner = eave * (1 - rake / (ridge - roof));
  const tympanum = rear - 0.1;
  tri(
    out,
    'ashlar',
    W(tympanum, roof - 0.02, v - inner - 0.2),
    W(tympanum, roof - 0.02, v + inner + 0.2),
    W(tympanum, ridge - rake + 0.09, v),
    buff,
  );
  for (const s of [-1, 1]) {
    const cheek = [
      W(west, roof, v + s * eave),
      W(west, ridge, v),
      W(west, ridge - rake, v),
      W(west, roof, v + s * inner),
    ];
    const under = [
      W(west, roof, v + s * inner),
      W(west, ridge - rake, v),
      W(tympanum, ridge - rake, v),
      W(tympanum, roof, v + s * inner),
    ];
    if (s > 0) {
      cheek.reverse();
      under.reverse();
    }
    quad4(out, 'carved', ...cheek.toReversed(), pale);
    quad4(out, 'carved', ...under.toReversed(), tint(pale, 0.93));
  }
  if (level > 1) {
    const n = level === 2 ? 22 : 40;
    for (let i = 1; i < n; i++) {
      const x = mix(west + 0.4, hub.u - 5.4, i / n);
      for (const side of [-1, 1]) {
        const points = [
          W(x - 0.022, roof + 0.06, v + side * eave),
          W(x + 0.022, roof + 0.06, v + side * eave),
          W(x + 0.021, ridge + 0.04, v),
          W(x - 0.021, ridge + 0.04, v),
        ];
        if (side < 0) points.reverse();
        quad4(out, 'slate', ...points, tint(slate, 0.84 + 0.096 * noise(i, 17)));
      }
    }
  }

  // Seven bays on each side: the south view shows the pilasters about five metres apart.
  const n = 7;
  for (const side of [-1, 1]) {
    const z = v + side * half;
    const face =
      side < 0 ? wallFace(XZ([end, z]), XZ([rear, z])) : wallFace(XZ([rear, z]), XZ([end, z]));
    const bay = (face.length - 0.5) / n,
      from = side < 0 ? 0 : 0.5;
    for (let i = 0; i < n; i++)
      tallWindow(
        out,
        face,
        from + (i + 0.5) * bay,
        5.16,
        1.66,
        4.7,
        level,
        'inset',
        tint(darkGlass, 0.97 + 0.08 * noise(i, z)),
      );
    if (level === 0) continue;
    for (let i = 0; i <= n; i++) pilaster(out, face, from + i * bay, 0.42, level);
    if (level < 2) continue;
    fbox(out, 'carved', face, 0, face.length, 4.86, 5.02, 0.02, 0.1, pale);
    const count = level === 2 ? 17 : 34;
    for (let i = 0; i < count; i++) {
      const x = ((i + 0.5) * face.length) / count;
      fbox(out, 'carved', face, x - 0.14, x + 0.14, bed + 0.02, corona + 0.01, 0.38, 0.9, buff, {
        bottom: true,
      });
    }
  }
  westEnd(out, level);
}

/** West end: a shallow bowed apse with one tall shuttered window between four pilasters. */
function westEnd(out, level) {
  const { rear, half } = wall,
    { v } = hub;
  const { foot, top, bed, corona, roof } = order;
  const n = [6, 8, 14, 20][level];
  const bow = (slot, rows, color) =>
    rings(
      out,
      slot,
      rear + 0.02,
      v,
      rows.map(([y, d]) => [y, 1.8 + d, 3.4 + d]),
      n,
      color,
      { half: true, phase: Math.PI },
    );
  bow(
    'sandstone',
    [
      [-1.48, 0.12],
      [foot, 0.12],
    ],
    rough,
  );
  bow(
    'ashlar',
    [
      [foot - 0.02, 0],
      [top + 0.02, 0],
    ],
    buff,
  );
  bow(
    'carved',
    level === 0
      ? [
          [top, 0.1],
          [corona, 0.1],
        ]
      : [
          [top, 0.1],
          [bed, 0.1],
          [bed + 0.03, 0.42],
          [corona, 0.44],
        ],
    pale,
  );
  bow(
    'carved',
    [
      [corona - 0.02, 0.86],
      [roof, 0.92],
    ],
    pale,
  );
  bow(
    'lead',
    [
      [roof - 0.02, 0.88],
      [roof + 0.34, -0.7],
    ],
    lead,
  );
  const f = facade(XZ([rear, v]), XZ([0, 1]));
  const apse = facade(XZ([rear - 1.81, v]), XZ([0, 1]));
  tallWindow(out, apse, 0, 5.2, 1.7, 4.25, level, 'doors', shutter);
  if (level === 0) return;
  for (const s of [-1, 1]) {
    pilaster(out, f, s * (half - 0.44), 0.42, level);
    pilaster(out, f, s * 3.95, 0.36, level);
  }
  if (level < 2) return;
  for (const s of [-1, 1]) {
    fbox(out, 'carved', f, s * 5.6 - 1.4, s * 5.6 + 1.4, 4.86, 5.02, 0.02, 0.1, pale);
    for (const m of [4.6, 5.55, 6.5, 7.45])
      fbox(
        out,
        'carved',
        f,
        s * m - 0.14,
        s * m + 0.14,
        bed + 0.02,
        corona + 0.01,
        0.38,
        0.9,
        buff,
        {
          bottom: true,
        },
      );
  }
  const cellar = facade(XZ([rear - 1.94, v]), XZ([0, 1])),
    base = facade(XZ([rear - 0.13, v]), XZ([0, 1]));
  for (const [face, m, width] of [
    [cellar, 0, 1.35],
    [base, -5.3, 0.75],
    [base, 5.3, 0.75],
  ])
    opening(out, face, m, 0.82, width, 1.5, {
      head: 'flat',
      d: 0.03,
      glassSlot: 'doors',
      glass: green,
      frameSlot: 'sandstone',
      frame: shade,
      frameWidth: 0.16,
      frameDepth: 0.12,
      sill: false,
    });
}

/** Point and facade on the bowed wall behind the columns; its door faces along the church axis. */
function bowFace(angle, radius) {
  return radialFace(wall.front + 0.2, hub.v, angle, radius);
}

function portico(out, level) {
  const { u, v, r } = hub;
  const { floor } = porch,
    { top, bed, corona, roof } = order;
  const n = [8, 13, 22, 34][level];
  const ring = (slot, rows, color, back = 0) =>
    rings(
      out,
      slot,
      u - back,
      v,
      rows.map(([y, q]) => [y, q + back, q]),
      n,
      color,
      { half: true },
    );
  const steps = level === 0 ? 2 : 5;
  for (let i = 0; i < steps; i++) {
    // The lowest step reaches the nave's foundation, so sloping ground never opens a gap below it.
    const y = i ? mix(floor - 1.11, floor, i / steps) : -1.48,
      height = mix(floor - 1.11, floor, (i + 1) / steps);
    const q = 9.6 - (1.6 * i) / (steps - 1);
    ring(
      'sandstone',
      [
        [y, q],
        [height, q],
      ],
      tint(rough, 1.04 + 0.05 * noise(i, 5)),
      0.4,
    );
  }
  // Architrave and frieze over the columns, then the wide cornice and the lead roof.
  ring(
    'carved',
    level === 0
      ? [
          [top, 7.6],
          [corona, 7.6],
        ]
      : [
          [top, 7.5],
          [top + 0.4, 7.5],
          [top + 0.45, 7.6],
          [bed, 7.6],
          [bed + 0.04, 7.92],
          [corona, 7.95],
        ],
    pale,
  );
  ring(
    'carved',
    [
      [corona, r - 0.08],
      [roof - 0.12, r],
      [roof, r],
    ],
    pale,
  );
  ring(
    'lead',
    [
      [roof, r - 0.06],
      [roof + 0.09, r - 0.25],
      [16.42, 5.18],
    ],
    lead,
  );
  if (level > 1) {
    const num = level === 2 ? 19 : 30;
    for (let i = 0; i < num; i++) {
      const a = -Math.PI * 0.5 + ((i + 0.5) * Math.PI) / num;
      const f = radialFace(u, v, a, 7.94);
      fbox(out, 'carved', f, -0.14, 0.14, bed + 0.02, corona + 0.01, 0, 0.46, buff, {
        bottom: true,
      });
      // Standing seams of the lead roof.
      const P = (q, y, w) =>
        W(u + q * Math.cos(a) - w * Math.sin(a), y, v + q * Math.sin(a) + w * Math.cos(a));
      quad4(
        out,
        'lead',
        P(r - 0.25, roof + 0.13, 0.04),
        P(r - 0.25, roof + 0.13, -0.04),
        P(5.18, 16.46, -0.04),
        P(5.18, 16.46, 0.04),
        tint(lead, 0.8),
      );
    }
  }
  // Six columns at equal steps of about 28 degrees on a half circle.
  for (const a of [-1.309, -0.738, -0.244, 0.244, 0.738, 1.309])
    column(out, u + 7.18 * Math.cos(a), v + 7.18 * Math.sin(a), floor, top + 0.02, 0.46, level);

  // The bowed wall: a tall double door, a window on either side and one more above the door.
  const wallRing = (slot, rows, color) =>
    rings(
      out,
      slot,
      wall.front + 0.2,
      v,
      rows.map(([y, q]) => [y, q, q]),
      n,
      color,
      { half: true },
    );
  wallRing(
    'ashlar',
    [
      [floor - 0.01, 4],
      [top + 0.02, 4],
    ],
    buff,
  );
  if (level > 1)
    wallRing(
      'ashlar',
      [
        [floor - 0.01, 4.08],
        [4.55, 4.08],
        [4.6, 4.17],
        [4.76, 4.17],
      ],
      buff,
    );
  const framed = {
    head: 'flat',
    frameSlot: 'carved',
    frame: pale,
    sill: false,
    mullionColor: green,
  };
  const middle = bowFace(0, 4);
  opening(out, middle, 0, floor + 0.02, 2.1, 4.2, {
    ...framed,
    d: 0.2,
    glassSlot: 'doors',
    glass: green,
    frameWidth: level < 2 ? 0 : 0.27,
    frameDepth: 0.34,
    mullions: level > 1 ? 1 : 0,
    transoms: level > 1 ? 1 : 0,
  });
  if (level > 0) {
    opening(out, middle, 0, 8.76, 1.78, 2.3, {
      ...framed,
      d: 0.03,
      glassSlot: 'inset',
      glass: darkGlass,
      frameWidth: level > 1 ? 0.16 : 0,
      frameDepth: 0.15,
      mullions: level > 1 ? 1 : 0,
      transoms: level > 1 ? 1 : 0,
    });
    fbox(out, 'carved', middle, -1.75, 1.75, 8.22, 8.62, -0.4, 0.62, pale, { bottom: true });
    for (const s of [-1, 1]) {
      const side = bowFace(s * 0.887, 4);
      opening(out, side, 0, 4.92, 0.92, 2.75, {
        ...framed,
        d: level > 1 ? 0.03 : 0.12,
        glassSlot: 'inset',
        glass: darkGlass,
        frameWidth: level > 1 ? 0.19 : 0,
        frameDepth: 0.16,
        transoms: level > 1 ? 1 : 0,
      });
      if (level > 1)
        fbox(out, 'carved', side, -0.85, 0.85, 8.06, 8.3, -0.1, 0.36, pale, { bottom: true });
    }
  }
  // A door on the flat wall on either side of the bow.
  const flat = radialFace(wall.front, v, 0, 0);
  for (const s of [-1, 1]) {
    const m = s * 5.35;
    opening(out, flat, m, floor + 0.02, 1.7, 3.75, {
      ...framed,
      d: 0.04,
      glassSlot: 'doors',
      glass: tint(green, 0.94),
      frameWidth: level < 2 ? 0 : 0.2,
      frameDepth: 0.16,
      mullions: level > 1 ? 1 : 0,
    });
    if (level < 2) continue;
    for (const t of [-1, 1])
      fbox(
        out,
        'carved',
        flat,
        m + t * 1.32 - 0.2,
        m + t * 1.32 + 0.2,
        floor,
        7.3,
        -0.01,
        0.22,
        pale,
      );
    fbox(out, 'carved', flat, m - 1.62, m + 1.62, 7.28, 7.86, -0.01, 0.26, buff, { bottom: true });
    fbox(out, 'carved', flat, m - 1.78, m + 1.78, 7.84, 8.2, -0.01, 0.5, pale, { bottom: true });
  }
}

function radialFace(u, v, angle, r) {
  return facade(
    XZ([u + r * Math.cos(angle), v + r * Math.sin(angle)]),
    XZ([Math.sin(angle), -Math.cos(angle)]),
  );
}
function disk(out, slot, f, y, r, d, level, color) {
  const n = [5, 8, 18, 24][level];
  const points = Array.from({ length: n }, (_, i) => {
    const a = (tau * i) / n;
    return f.P(r * Math.cos(a), y + r * Math.sin(a), d);
  });
  fan(out, slot, points, color);
}
function tower(out, level) {
  const { u, v } = hub,
    n = [8, 14, 24, 36][level];
  const round = (slot, rows, color, options) =>
    rings(
      out,
      slot,
      u,
      v,
      rows.map(([y, r]) => [y, r, r]),
      n,
      color,
      options,
    );
  // The drum narrows in three stages up to the clock stage and its cornice.
  round(
    'ashlar',
    level === 0
      ? [
          [16.2, 5.26],
          [17.7, 4.7],
          [20.8, 4.15],
          [22.2, 3.45],
        ]
      : [
          [16.2, 5.26],
          [16.5, 5.26],
          [17.42, 4.95],
          [17.5, 4.9],
          [17.68, 4.86],
          [17.8, 4.6],
          [18.9, 4.53],
          [19.05, 4.58],
          [19.1, 4.3],
          [20.6, 4.12],
          [20.72, 4.24],
          [21.0, 4.24],
          [21.1, 3.78],
          [21.9, 3.66],
          [22.15, 3.62],
          [22.2, 3.42],
        ],
    tint(shade, 1.06),
  );
  rings(
    out,
    'ashlar',
    u,
    v,
    [
      [22.1, level ? 3.37 : 3.55, level ? 3.37 : 3.55],
      [28.55, level ? 3.37 : 3.55, level ? 3.37 : 3.55],
    ],
    8,
    tint(buff, 1.016),
    { phase: Math.PI / 8 },
  );
  round(
    'carved',
    level === 0
      ? [
          [28.45, 3.55],
          [30.2, 3.85],
        ]
      : [
          [28.45, 3.45],
          [29.0, 3.52],
          [29.1, 3.62],
          [29.2, 3.5],
          [29.72, 3.52],
          [29.9, 3.82],
          [30.16, 3.88],
        ],
    shade,
  );
  // Lead dome on a flared skirt.
  const dome =
    level === 0
      ? [
          [30.14, 3.6],
          [31.3, 2.84],
          [32.75, 2.3],
          [34.15, 0.5],
        ]
      : [
          [30.12, 3.76],
          [30.45, 3.26],
          [31.1, 2.96],
          [31.22, 2.98],
          [31.3, 2.82],
          [31.75, 2.77],
          [32.4, 2.54],
          [33.1, 2.0],
          [33.75, 1.24],
          [34.08, 0.62],
          [34.18, 0.4],
        ];
  round('lead', dome, lead);
  round(
    'inset',
    level === 0
      ? [
          [34.1, 0.16],
          [37.35, 0.02],
        ]
      : [
          [34.1, 0.2],
          [34.5, 0.13],
          [34.62, 0.24],
          [34.76, 0.24],
          [34.9, 0.1],
          [35.1, 0.17],
          [37.35, 0.015],
        ],
    gold,
  );
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      f = radialFace(u, v, a, 4.27),
      y = 19.8;
    disk(out, 'carved', f, y, 0.82, 0.07, level, pale);
    disk(out, 'inset', f, y, 0.7, 0.092, level, clock);
    if (level > 1) {
      for (let j = 0; j < 12; j++) {
        const b = (j * tau) / 12,
          x = 0.58 * Math.sin(b),
          h = y + 0.58 * Math.cos(b);
        fbox(out, 'inset', f, x - 0.02, x + 0.02, h - 0.045, h + 0.045, 0.097, 0.125, hands);
      }
      tri(
        out,
        'inset',
        f.P(-0.04, y - 0.01, 0.13),
        f.P(0.04, y - 0.046, 0.13),
        f.P(0.42, y + 0.19, 0.13),
        hands,
      );
      tri(
        out,
        'inset',
        f.P(-0.018, y - 0.042, 0.135),
        f.P(0.046, y + 0.048, 0.135),
        f.P(-0.19, y + 0.3, 0.135),
        hands,
      );
    }
    if (level > 0) {
      const o = radialFace(u, v, a + Math.PI / 4, 4.26);
      disk(out, 'carved', o, 19.8, 0.56, 0.05, level, buff);
      disk(out, 'inset', o, 19.8, 0.44, 0.075, level, tint(iron, 0.88));
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8,
      b = a + Math.PI / 8;
    const corner = radialFace(u, v, b, 0);
    if (level === 0) {
      const f = radialFace(u, v, a, 3.29);
      quad4(
        out,
        'inset',
        f.P(-0.55, 22.4, 0.03),
        f.P(0.55, 22.4, 0.03),
        f.P(0.55, 27, 0.03),
        f.P(-0.55, 27, 0.03),
        tint(iron, 0.83),
      );
      continue;
    }
    column(
      out,
      u + 3.3 * Math.cos(b),
      v + 3.3 * Math.sin(b),
      22.18,
      28.5,
      0.29,
      level === 3 ? 3 : level - 1,
    );
    // Entablature and drum step forward over and under every column.
    fbox(out, 'carved', corner, -0.42, 0.42, 28.48, 29.76, 3.2, 3.78, shade, { bottom: true });
    fbox(out, 'carved', corner, -0.56, 0.56, 29.74, 30.2, 3.2, 4.08, shade, { bottom: true });
    fbox(out, 'ashlar', corner, -0.45, 0.45, 21.05, 22.2, 3.2, 3.74, shade);
    fbox(out, 'ashlar', corner, -0.36, 0.36, 19.0, 20.66, 3.9, 4.46, tint(shade, 1.1));
    fbox(out, 'ashlar', corner, -0.45, 0.45, 17.75, 19.06, 4.3, 4.72, shade);
    const f = radialFace(u, v, a, 3.14);
    opening(out, f, 0, 22.4, 1.05, 4.6, {
      head: 'flat',
      d: 0.04,
      glassSlot: 'inset',
      glass: tint(iron, 0.83),
      frameSlot: 'carved',
      frame: shade,
      frameWidth: level > 1 ? 0.17 : 0,
      frameDepth: 0.17,
      sill: false,
    });
    if (level < 2) continue;
    // Four pale rosettes with gilded centers in every opening.
    for (let k = 0; k < 4; k++) {
      const h = 22.98 + k * 1.15;
      disk(out, 'inset', f, h, 0.36, 0.07, level - 1, tint(hands, 0.8 + 0.06 * noise(i, k)));
      disk(out, 'inset', f, h, 0.2, 0.09, level - 1, tint(iron, 0.9));
      disk(out, 'inset', f, h, 0.1, 0.11, level - 1, gold);
      if (k) fbox(out, 'inset', f, -0.46, 0.46, h - 0.64, h - 0.51, 0.05, 0.1, tint(iron, 1.25));
    }
    // Ribs with sides that reach into the dome, so no sky shows under them.
    const rib = (y, r, w, d = 0.11) =>
      W(
        u + (r + d) * Math.cos(b) - w * Math.sin(b),
        y,
        v + (r + d) * Math.sin(b) + w * Math.cos(b),
      );
    for (let k = 4; k + 1 < dome.length; k++) {
      const [y, r] = dome[k],
        [h, s] = dome[k + 1];
      const p = Math.min(0.15, r * 0.3),
        q = Math.min(0.15, s * 0.3);
      quad4(
        out,
        'lead',
        rib(y, r, p),
        rib(y, r, -p),
        rib(h, s, -q),
        rib(h, s, q),
        tint(lead, 1.24),
      );
      quad4(
        out,
        'lead',
        rib(y, r, -p),
        rib(y, r, -p, -0.1),
        rib(h, s, -q, -0.1),
        rib(h, s, -q),
        tint(lead, 1.1),
      );
      quad4(
        out,
        'lead',
        rib(y, r, p, -0.1),
        rib(y, r, p),
        rib(h, s, q),
        rib(h, s, q, -0.1),
        tint(lead, 1.1),
      );
    }
  }
}

function tomb(out, level) {
  const { u0, u1, v0, v1 } = mausoleum;
  const uc = (u0 + u1) * 0.5,
    vc = (v0 + v1) * 0.5,
    ground = grade(uc, vc),
    h = ground + 5.45;
  box(out, 'sandstone', u0, u1, v0, v1, ground - 0.41, ground + 0.64, rough);
  box(out, 'ashlar', u0 + 0.08, u1 - 0.08, v0 + 0.08, v1 - 0.08, ground + 0.61, h, buff);
  box(out, 'carved', u0 - 0.08, u1 + 0.08, v0 - 0.08, v1 + 0.08, h - 0.27, h + 0.41, pale);
  const a = (u1 - u0) * 0.5,
    b = (v1 - v0) * 0.5,
    n = level === 0 ? 8 : level === 1 ? 8 : 24;
  const cap = [
    [h + 0.37, a + 0.05, b + 0.05],
    [h + 1.42, a * 0.79, b * 0.81],
    [h + 2.31, a * 0.45, b * 0.47],
    [h + 2.55, a * 0.21, b * 0.21],
  ];
  rings(out, 'lead', uc, vc, cap, n, lead, { phase: Math.PI / 4, square: true });
  // A low link joins the tomb to the south wall.
  box(
    out,
    'ashlar',
    u0 + 1,
    u1 - 1,
    hub.v + wall.half - 0.05,
    v0 + 0.2,
    ground - 1.6,
    ground + 3.1,
    buff,
  );
  box(
    out,
    'lead',
    u0 + 0.9,
    u1 - 0.9,
    hub.v + wall.half - 0.05,
    v0 + 0.2,
    ground + 3.08,
    ground + 3.24,
    lead,
  );
  if (level > 1) {
    rings(
      out,
      'inset',
      uc,
      vc,
      [
        [h + 2.5, a * 0.24, b * 0.24],
        [h + 2.78, a * 0.22, b * 0.22],
        [h + 2.95, a * 0.1, b * 0.1],
      ],
      n,
      tint(darkGlass, 1.3),
      { phase: Math.PI / 4, square: true },
    );
    for (const [s, t] of [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ]) {
      // Dark ribs on the corners of the dome and an urn on every corner of the cornice.
      const rib = ([y, p, q], w, d = 0.07) =>
        W(uc + s * (p * 0.892 + d) - t * w, y + d * 0.5, vc + t * (q * 0.892 + d) + s * w);
      for (let k = 0; k + 1 < cap.length; k++) {
        const w = 0.13;
        quad4(
          out,
          'carved',
          rib(cap[k], w),
          rib(cap[k], -w),
          rib(cap[k + 1], -w),
          rib(cap[k + 1], w),
          tint(iron, 1.1),
        );
        for (const e of [-w, w]) {
          const side = [
            rib(cap[k], e),
            rib(cap[k], e, -0.2),
            rib(cap[k + 1], e, -0.2),
            rib(cap[k + 1], e),
          ];
          if (e > 0) side.reverse();
          quad4(out, 'carved', ...side, iron);
        }
      }
      rings(
        out,
        'carved',
        uc + s * (a - 0.12),
        vc + t * (b - 0.12),
        [
          [h + 0.4, 0.17, 0.17],
          [h + 0.52, 0.09, 0.09],
          [h + 0.78, 0.23, 0.23],
          [h + 0.98, 0.25, 0.25],
          [h + 1.12, 0.12, 0.12],
          [h + 1.4, 0.03, 0.03],
        ],
        8,
        tint(shade, 0.8),
      );
    }
  }
  for (const [a, b] of [
    [
      [u0 + 0.05, v1],
      [u1 - 0.05, v1],
    ],
    [
      [u1, v1 - 0.05],
      [u1, v0 + 0.05],
    ],
    [
      [u0, v0 + 0.05],
      [u0, v1 - 0.05],
    ],
  ]) {
    const f = wallFace(XZ(a), XZ(b)),
      x = f.length * 0.5;
    opening(out, f, x, ground + 0.85, Math.min(2.48, f.length * 0.57), 3.52, {
      head: 'round',
      d: 0.1,
      glassSlot: 'carved',
      glass: tint(shade, 1.035),
      frameSlot: 'carved',
      frame: pale,
      frameWidth: level < 2 ? 0 : 0.19,
      frameDepth: 0.18,
      sill: false,
    });
    if (level === 0) continue;
    for (const c of [0.24, f.length - 0.25])
      fbox(out, 'carved', f, c - 0.205, c + 0.205, ground + 0.66, h - 0.27, 0.05, 0.34, pale);
    if (level > 1) {
      const centerY = ground + 3.05;
      for (let i = 1; i <= 13; i++) {
        const a = (i * Math.PI) / 14;
        tri(
          out,
          'carved',
          f.P(x - 0.06, centerY, 0.121),
          f.P(x + 0.07, centerY, 0.121),
          f.P(x + 1.04 * Math.cos(a), centerY + 1.04 * Math.sin(a), 0.144),
          tint(pale, 0.96 + 0.071 * noise(i, 6)),
        );
      }
      const n = Math.floor(f.length / 0.36);
      for (let i = 1; i < n; i++) {
        const x = (i * f.length) / n;
        fbox(
          out,
          'carved',
          f,
          x - 0.078,
          x + 0.078,
          h - 0.22,
          h - 0.118,
          0.104,
          0.26,
          tint(buff, 0.967),
        );
      }
    }
  }
  if (level > 1) {
    rings(
      out,
      'carved',
      uc,
      v1 + 0.26,
      [
        [ground + 0.04, 0.49, 0.49],
        [ground + 0.16, 0.49, 0.49],
        [ground + 0.23, 0.39, 0.39],
        [ground + 1.57, 0.36, 0.36],
        [ground + 1.65, 0.43, 0.43],
      ],
      10,
      tint(rough, 0.88),
    );
    rings(
      out,
      'carved',
      uc,
      v1 + 0.26,
      [
        [ground + 1.6, 0.29, 0.29],
        [ground + 1.75, 0.37, 0.37],
        [ground + 2.13, 0.48, 0.48],
        [ground + 2.31, 0.33, 0.33],
        [ground + 2.42, 0.17, 0.17],
      ],
      10,
      tint(shade, 1.08),
    );
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  nave(out, level);
  portico(out, level);
  tower(out, level);
  tomb(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
