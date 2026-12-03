import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  spire,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  foundation: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.91 },
  lead: { slot: 'roof', graph: 'metal_painted', roughness: 0.72 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.68 },
  pigment: { slot: 'trim', graph: 'plaster_lime', roughness: 0.91 },
};
const {
  axis,
  front,
  shape: { hall, drum, porch, minaret },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = (u, v) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (u, v, x, z) => wallFace(X(u, v), X(x, z));
const white = rgb('e8dfce'),
  pale = rgb('dfd2b9'),
  stone = rgb('c6b69c'),
  foundation = rgb('9e8e74'),
  bark = rgb('604932'),
  lead = rgb('667079'),
  shadowLead = rgb('56626c'),
  iron = rgb('424648'),
  glass = rgb('485158'),
  teal = rgb('36645a'),
  tealLight = rgb('739283'),
  gold = rgb('b1a273');
const archColors = ['bd8d69', 'd1b497', 'c59c7b', 'b88867', 'd9b89a', 'c4a183'].map(rgb);
const spin = Math.atan2(axis[1], axis[0]);
const rect = (out, slot, l, r, b, f, y0, y1, col, o) =>
  extrude(out, slot, outwardRing([X(l, b), X(r, b), X(r, f), X(l, f)]), y0, y1, col, o);
const tower = (out, slot, u, v, p, n, c, opts = {}) =>
  lathe(
    out,
    slot,
    X(u, v),
    p.map(([y, r]) => [y, r, r]),
    n,
    c,
    { rotation: spin, ...opts },
  );

function shells(out, tier) {
  rect(
    out,
    'foundation',
    hall.left - 0.008,
    hall.right + 0.008,
    hall.rear - 0.012,
    porch.front + 0.021,
    hall.base,
    hall.plinth - 0.031,
    foundation,
  );
  rect(
    out,
    'trim',
    hall.left - 0.043,
    hall.right + 0.039,
    hall.rear - 0.031,
    porch.front + 0.047,
    hall.plinth - 0.04,
    hall.plinth,
    stone,
  );
  rect(
    out,
    'plaster',
    hall.left,
    hall.right,
    hall.rear,
    hall.front,
    hall.plinth - 0.012,
    hall.top,
    white,
  );
  for (const [reach, y, h] of [
    [0.094, hall.top - 0.195, 0.097],
    [0.123, hall.top - 0.101, 0.114],
  ]) {
    rect(
      out,
      'trim',
      hall.left - reach,
      hall.right + reach,
      hall.rear - reach,
      hall.front + reach,
      y,
      y + h,
      pale,
    );
  }
  tower(
    out,
    'plaster',
    drum.u,
    drum.v,
    [
      [drum.lower, drum.outerRadius],
      [drum.transition, drum.radius + 0.18],
      [drum.upper, drum.radius],
    ],
    8,
    white,
  );
  tower(
    out,
    'trim',
    drum.u,
    drum.v,
    [
      [drum.transition - 0.067, drum.radius + 0.23],
      [drum.transition + 0.072, drum.radius + 0.23],
      [drum.transition + 0.118, drum.radius + 0.18],
    ],
    8,
    pale,
  );
  tower(
    out,
    'trim',
    drum.u,
    drum.v,
    [
      [drum.upper - 0.105, drum.radius + 0.118],
      [drum.upper + 0.091, drum.radius + 0.118],
    ],
    [8, 14, 22, 32][tier],
    stone,
    { capBottom: true },
  );
  dome(out, drum.u, drum.v, drum.upper + 0.051, drum.radius + 0.085, drum.crown - drum.upper, tier);
  if (tier > 0) {
    tower(
      out,
      'lead',
      drum.u,
      drum.v,
      [
        [drum.crown - 0.015, 0.209],
        [drum.crown + 0.158, 0.155],
        [drum.crown + 0.25, 0.092],
      ],
      8,
      shadowLead,
    );
    tower(
      out,
      'iron',
      drum.u,
      drum.v,
      [
        [drum.crown + 0.23, 0.045],
        [drum.crown + 0.41, 0.083],
        [drum.crown + 0.57, 0.052],
        [drum.crown + 0.735, 0],
      ],
      8,
      gold,
    );
  }
}

function dome(out, u, v, y, r, h, tier) {
  const ns = [8, 14, 22, 32][tier],
    rows = [2, 4, 6, 9][tier],
    layers = [];
  for (let i = 0; i <= rows; i++) {
    const a = (i / rows) * Math.PI * 0.5;
    layers.push([y + h * Math.sin(a), i === rows ? 0 : r * Math.cos(a)]);
  }
  tower(out, 'lead', u, v, layers, ns, lead, { capTop: false });
  if (tier > 1) {
    for (let k = 0; k < ns; k += 2) {
      const a = spin + (k / ns) * Math.PI * 2;
      for (let i = 1; i < layers.length; i++) {
        const [y0, r0] = layers[i - 1],
          [y1, r1] = layers[i];
        const [x, z] = X(u, v);
        beam(
          out,
          'lead',
          [x + r0 * Math.cos(a), y0 + 0.021, z + r0 * Math.sin(a)],
          [x + r1 * Math.cos(a), y1 + 0.021, z + r1 * Math.sin(a)],
          0.029,
          0.031,
          shadowLead,
        );
      }
    }
  }
}

function approach(out, tier) {
  const f = F(porch.right, porch.front, porch.left, porch.front);
  for (const [d, h] of [
    [0.12, 0.571],
    [0.281, 0.397],
    [0.445, 0.217],
  ]) {
    fbox(out, 'trim', f, 0.157, f.length - 0.161, hall.base, h, -0.194, d, stone, {
      bottom: false,
    });
  }
  if (tier > 0) {
    for (const u of [-5.002, -0.012, 4.993]) {
      const q = F(porch.right, porch.front, porch.left, porch.front);
      fbox(
        out,
        'trim',
        q,
        porch.right - u - 0.018,
        porch.right - u + 0.018,
        porch.floor - 0.062,
        porch.floor + 0.005,
        -0.189,
        0.064,
        pale,
      );
    }
  }
}

// The front and short ends of the portico are hollow vaults supported by the stone columns.
function arcade(out, f, u, hw, depth, tier) {
  const n = [4, 8, 15, 19][tier];
  const h = porch.spring,
    top = porch.top,
    dy = porch.crest - porch.spring;
  const outer = hw + 0.247,
    outerDy = dy + 0.23;
  const x = (i, r) => u + r * Math.cos(Math.PI * (1 - i / n));
  const y = (i, r) => h + r * Math.sin(Math.PI * (1 - i / n));
  const pl = (i, d) => f.P(x(i, hw), y(i, dy), d);
  const trim = (i, d) => f.P(x(i, outer), y(i, outerDy), d);
  const t = (i, d) => f.P(x(i, hw), top, d);
  for (let i = 0; i < n; i++) {
    const a = i,
      b = i + 1;
    quad4(out, 'plaster', pl(a, 0), pl(b, 0), t(b, 0), t(a, 0), white);
    quad4(out, 'plaster', pl(b, -depth), pl(a, -depth), t(a, -depth), t(b, -depth), white);
    quad4(
      out,
      'trim',
      pl(b, 0),
      pl(a, 0),
      pl(a, -depth),
      pl(b, -depth),
      archColors[(i + 2) % archColors.length],
    );
    if (tier > 0)
      quad4(
        out,
        'trim',
        pl(a, 0.032),
        pl(b, 0.032),
        trim(b, 0.032),
        trim(a, 0.032),
        archColors[(i * 3 + (i % 2)) % archColors.length],
      );
    if (tier > 1)
      quad4(
        out,
        'trim',
        trim(b, -depth - 0.012),
        trim(a, -depth - 0.012),
        pl(a, -depth - 0.012),
        pl(b, -depth - 0.012),
        archColors[i % archColors.length],
      );
  }
  if (tier > 0)
    fbox(
      out,
      'trim',
      f,
      u - hw - 0.131,
      u + hw + 0.129,
      top - 0.06,
      top + 0.071,
      -depth - 0.035,
      0.066,
      pale,
    );
}

function pillar(out, u, v, tier) {
  const p = porch.floor,
    cap = porch.spring;
  const n = [5, 8, 12, 16][tier];
  const layers =
    tier === 0
      ? [
          [p, 0.36],
          [p + 0.173, 0.233],
          [cap - 0.247, 0.216],
          [cap + 0.041, 0.351],
        ]
      : [
          [p, 0.359],
          [p + 0.117, 0.359],
          [p + 0.135, 0.267],
          [p + 0.173, 0.269],
          [p + 0.203, 0.239],
          [cap - 0.516, 0.202],
          [cap - 0.442, 0.233],
          [cap - 0.367, 0.239],
          [cap - 0.217, 0.338],
          [cap - 0.153, 0.402],
          [cap + 0.043, 0.402],
        ];
  tower(out, 'trim', u, v, layers, n, pale);
  if (tier === 3) {
    for (let k = 0; k < 8; k++) {
      const a = spin + (k * Math.PI) / 4;
      const [x, z] = X(u, v);
      beam(
        out,
        'trim',
        [x + Math.cos(a) * 0.233, cap - 0.48, z + Math.sin(a) * 0.233],
        [x + Math.cos(a) * 0.393, cap - 0.171, z + Math.sin(a) * 0.393],
        0.033,
        0.047,
        stone,
      );
    }
  }
}

function soffit(out, u, v, tier) {
  const r = porch.domeRadius - 0.057;
  const rows = tier < 3 ? 4 : 7,
    ns = tier < 3 ? 14 : 24;
  const y = porch.top - 0.462;
  const rings = [...Array(rows + 1)].map((_, i) => {
    const a = ((rows - i) / rows) * Math.PI * 0.5;
    return [y + 0.615 * Math.sin(a), i === 0 ? 0 : r * Math.cos(a)];
  });
  tower(out, 'plaster', u, v, rings, ns, pale, { capTop: false });
  const band = (r, y, width) =>
    tower(
      out,
      'pigment',
      u,
      v,
      [
        [y + width, r - 0.043],
        [y - width, r + 0.026],
      ],
      ns,
      tealLight,
      { capTop: false },
    );
  band(r * 0.952, y + 0.194, 0.05);
  band(r * 0.911, y + 0.25, 0.026);
  if (tier === 3) {
    for (let i = 0; i < ns; i++) {
      const a = spin + (i / ns) * Math.PI * 2;
      const [x, z] = X(u, v);
      const color = i % 2 ? tealLight : teal;
      beam(
        out,
        'pigment',
        [x + Math.cos(a) * r * 0.903, y + 0.245, z + Math.sin(a) * r * 0.903],
        [x + Math.cos(a + 0.083) * r * 0.843, y + 0.32, z + Math.sin(a + 0.083) * r * 0.843],
        0.047,
        0.034,
        color,
      );
    }
    tower(
      out,
      'pigment',
      u,
      v,
      [
        [y + 0.593, 0.309],
        [y + 0.572, 0.306],
      ],
      12,
      teal,
      { capTop: false, capBottom: true },
    );
  }
}

function vaults(out, tier) {
  for (const u of porch.columnUs) pillar(out, u, porch.columnV, tier);
  const f = F(porch.right, porch.front, porch.left, porch.front);
  for (let i = 1; i < porch.columnUs.length; i++) {
    const a = porch.columnUs[i - 1],
      b = porch.columnUs[i];
    arcade(out, f, porch.right - (a + b) * 0.5, (b - a) * 0.5 - 0.189, 0.431, tier);
  }
  for (const u of porch.columnUs) {
    const x = porch.right - u;
    fbox(
      out,
      'plaster',
      f,
      Math.max(0, x - 0.206),
      Math.min(f.length, x + 0.205),
      porch.spring - 0.071,
      porch.top - 0.036,
      -0.432,
      0.008,
      white,
    );
  }
  for (const frame of [
    F(porch.left, porch.front, porch.left, porch.back),
    F(porch.right, porch.back, porch.right, porch.front),
  ])
    arcade(out, frame, frame.length * 0.495, frame.length * 0.5 - 0.23, 0.416, tier);
  for (const u of porch.domes) {
    const { top, domeV, domeRadius: r, domeRise } = porch;
    const upper = top + 0.068;
    tower(
      out,
      'plaster',
      u,
      domeV,
      [
        [top - 0.487, r + 0.078],
        [upper, r + 0.041],
      ],
      tier === 0 ? 8 : 12,
      white,
    );
    dome(out, u, domeV, upper, r + 0.051, domeRise, tier);
    if (tier > 0)
      tower(
        out,
        'iron',
        u,
        domeV,
        [
          [upper + domeRise - 0.01, 0.044],
          [upper + domeRise + 0.14, 0.064],
          [upper + domeRise + 0.203, 0],
        ],
        7,
        gold,
      );
    if (tier > 1) soffit(out, u, domeV, tier);
  }
  // A thin closed strip contains the vaults behind the squared historic cornice.
  for (const [l, r, b, f] of [
    [porch.left, porch.right, porch.front - 0.308, porch.front + 0.07],
    [porch.left, porch.left + 0.37, porch.back, porch.front],
    [porch.right - 0.37, porch.right, porch.back, porch.front],
  ]) {
    rect(out, 'trim', l, r, b, f, porch.top - 0.087, porch.top + 0.065, pale);
  }
  const holes =
    tier < 2
      ? []
      : porch.domes.map((u) =>
          Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2;
            const r = porch.domeRadius - 0.127;
            return X(u + r * Math.cos(a), porch.domeV + r * Math.sin(a));
          }),
        );
  rect(
    out,
    'plaster',
    porch.left,
    porch.right,
    porch.back,
    porch.front,
    porch.top - 0.115,
    porch.top + 0.016,
    white,
    { holes, bottom: true, topSlot: 'lead', topColor: shadowLead },
  );
  if (tier > 0) {
    for (let i = 1; i < porch.columnUs.length; i++) {
      const a = porch.columnUs[i - 1],
        b = porch.columnUs[i];
      beam(
        out,
        'iron',
        P(a, porch.spring + 0.13, porch.columnV - 0.121),
        P(b, porch.spring + 0.13, porch.columnV - 0.121),
        0.047,
        0.051,
        iron,
      );
    }
    for (const u of porch.columnUs)
      beam(
        out,
        'iron',
        P(u, porch.spring + 0.108, porch.back - 0.017),
        P(u, porch.spring + 0.108, porch.columnV),
        0.037,
        0.045,
        iron,
      );
  }
}

function minaretShaft(out, tier) {
  const { u, v, body, balcony, cap, top } = minaret;
  const n = [8, 8, 14, 20][tier];
  rect(out, 'trim', u - 1.137, u + 1.137, v - 1.114, v + 1.114, hall.base, body - 0.367, pale);
  tower(
    out,
    'trim',
    u,
    v,
    [
      [body - 0.845, 1.099],
      [body - 0.13, 1.068],
      [body + 0.544, 0.881],
      [body + 1.04, 0.787],
      [balcony - 1.08, 0.691],
    ],
    n,
    pale,
  );
  tower(
    out,
    'trim',
    u,
    v,
    [
      [balcony - 1.23, 0.673],
      [balcony - 0.72, 0.879],
      [balcony - 0.288, 1.153],
      [balcony + 0.034, 1.159],
    ],
    n,
    stone,
  );
  tower(
    out,
    'plaster',
    u,
    v,
    [
      [balcony - 0.013, 1.159],
      [balcony + 0.063, 1.176],
      [balcony + 0.739, 1.176],
      [balcony + 0.804, 1.207],
    ],
    n,
    pale,
    { capTop: false },
  );
  tower(
    out,
    'plaster',
    u,
    v,
    [
      [balcony + 0.804, 1.197],
      [balcony + 0.758, 1.114],
      [balcony + 0.055, 1.099],
    ],
    n,
    pale,
    { capTop: false },
  );
  tower(
    out,
    'trim',
    u,
    v,
    [
      [balcony - 0.071, 0.692],
      [balcony + 0.478, 0.682],
      [cap - 0.198, 0.591],
      [cap, 0.695],
    ],
    n,
    pale,
  );
  spire(out, 'lead', X(u, v), 0.7, n, cap, top - cap - 0.347, shadowLead, { rotation: spin });
  tower(
    out,
    'iron',
    u,
    v,
    [
      [top - 0.435, 0.033],
      [top - 0.263, 0.051],
      [top - 0.138, 0.094],
      [top, 0.045],
    ],
    6,
    gold,
  );
  if (tier > 0) {
    tower(
      out,
      'trim',
      u,
      v,
      [
        [body + 0.919, 0.842],
        [body + 1.133, 0.827],
        [body + 1.185, 0.79],
      ],
      n,
      white,
    );
    tower(
      out,
      'trim',
      u,
      v,
      [
        [balcony - 0.399, 1.11],
        [balcony - 0.29, 1.185],
        [balcony - 0.218, 1.187],
      ],
      n,
      pale,
    );
    tower(
      out,
      'trim',
      u,
      v,
      [
        [cap - 0.092, 0.686],
        [cap - 0.009, 0.726],
      ],
      n,
      white,
    );
  }
  if (tier > 1) {
    const [x, z] = X(u, v);
    for (let i = 0; i < n; i++) {
      const a = spin + (i * Math.PI * 2) / n;
      beam(
        out,
        'trim',
        [x + Math.cos(a) * 0.744, balcony - 0.931, z + Math.sin(a) * 0.744],
        [x + Math.cos(a) * 1.139, balcony - 0.249, z + Math.sin(a) * 1.139],
        0.055,
        0.069,
        pale,
      );
    }
    const f = F(u + 0.06, v + 0.653, u - 0.062, v + 0.653);
    opening(out, f, f.length * 0.5, balcony + 0.07, 0.25, 1.04, {
      head: 'round',
      frameSlot: 'trim',
      glassSlot: 'wood',
      glass: bark,
      frame: pale,
      frameDepth: 0.04,
      frameWidth: 0.054,
      sill: false,
    });
  }
}

function facadeDetails(out, tier) {
  if (tier === 0) return;
  const f = F(hall.right, hall.front, hall.left, hall.front);
  opening(out, f, f.length * 0.52, hall.plinth + 0.012, 1.77, 2.971, {
    head: 'round',
    glassSlot: 'wood',
    frameSlot: 'trim',
    glass: bark,
    frame: stone,
    d: 0.07,
    frameWidth: 0.305,
    frameDepth: 0.169,
    sill: false,
    mullions: 2,
    mullionColor: bark,
  });
  for (const q of [
    F(hall.left, hall.front, hall.left, hall.rear),
    F(hall.left, hall.rear, hall.right, hall.rear),
    F(hall.right, hall.rear, hall.right, hall.front),
    f,
  ]) {
    for (const d of [0.173, 0.348, 0.652, 0.827]) {
      const u = q.length * d;
      opening(out, q, u, hall.plinth + 0.572, 0.981, 1.627, {
        head: 'flat',
        frame: pale,
        frameWidth: 0.132,
        frameDepth: 0.074,
        glass,
        mullions: tier > 1 ? 3 : 0,
        transoms: tier > 1 ? 2 : 0,
        mullionColor: iron,
      });
    }
    for (const d of [0.257, 0.496, 0.748]) {
      const u = q.length * d;
      if (q === f && d > 0.47 && d < 0.55) continue;
      opening(out, q, u, 3.789, 0.742, 1.254, {
        head: 'round',
        frame: white,
        frameWidth: tier > 1 ? 0.103 : 0.05,
        frameDepth: 0.07,
        glass,
        mullions: tier > 1 ? 2 : 0,
        transoms: tier > 1 ? 1 : 0,
        mullionColor: iron,
      });
    }
  }
  if (tier > 1) {
    for (const d of [0.192, 0.801]) {
      const u = f.length * d,
        y = 3.587,
        r = 0.483,
        n = tier === 3 ? 16 : 10;
      const pts = Array.from({ length: n }, (_, i) => {
        const t = (Math.PI * 2 * i) / n,
          scale = i % 2 === 0 ? 1 : 0.69;
        return f.P(u + r * scale * Math.cos(t), y + r * 0.769 * scale * Math.sin(t), 0.065);
      });
      fan(out, 'pigment', pts, teal);
      opening(out, f, u, y - 0.143, 0.45, 0.37, {
        head: 'round',
        frame: tealLight,
        frameSlot: 'pigment',
        frameWidth: 0.047,
        frameDepth: 0.082,
        glassSlot: 'pigment',
        glass: pale,
        d: 0.084,
        sill: false,
      });
    }
  }
}

function build(out, tier) {
  const mesh = withFootprintCaps(out);
  shells(mesh, tier);
  approach(mesh, tier);
  vaults(mesh, tier);
  minaretShaft(mesh, tier);
  facadeDetails(mesh, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
