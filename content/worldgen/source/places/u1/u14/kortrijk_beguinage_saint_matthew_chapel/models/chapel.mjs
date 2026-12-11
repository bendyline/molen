import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  facade,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  spire,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  oak: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
};
const color = {
  white: rgb('e7e5df'),
  light: rgb('eae7dc'),
  shade: rgb('d6d3cb'),
  stone: rgb('848581'),
  plinth: rgb('43464b'),
  slate: rgb('56595b'),
  lead: rgb('62656c'),
  glass: rgb('3f4242'),
  grille: rgb('73746f'),
  oak: rgb('443b32'),
  iron: rgb('302f2b'),
  brick: rgb('935337'),
  rose: rgb('b69478'),
  ivory: rgb('d8c7ad'),
  recess: rgb('4f413b'),
};
const plinthTop = 0.31,
  eave = 6.72,
  ridge = 11.94,
  west = -14.7;
const bottom = Math.min(...site.terrain.outer) - site.datum - 0.38;
const westNorth = [-13.98, -6.4],
  westSouth = [-15.5, 3.035];
const hingeNorth = [4.86, -4.25],
  hingeSouth = [4.74, 4.07],
  apseNorth = [6.46, -1.83],
  apseSouth = [6.65, 1.38];
const naveOutline = [
  westSouth,
  westNorth,
  [-5.25, -4.85],
  [-4.4, -4.254],
  hingeNorth,
  apseNorth,
  apseSouth,
  hingeSouth,
  [-7.77, 4.04],
];
const apseAnnex = [
  [1.54, 3.87],
  [6.65, 1.36],
  [7.54, 1.75],
  [7.7, 5.79],
  [7.03, 6.21],
  [4.29, 6.31],
];
const south = facade([0, 4.075], [1, 0]),
  north = facade([0, -4.251], [-1, 0]);
const southOpenings = [
  { u: -6.31, base: 0.04, width: 1.23, height: 2.98, rise: 0.19, door: true },
  { u: -3.12, base: 2.17, width: 1.53, height: 3.96, rise: 0.29 },
  { u: 0.02, base: 2.12, width: 1.58, height: 4.04, rise: 0.3 },
  { u: 3.16, base: 2.19, width: 1.53, height: 3.94, rise: 0.29 },
];
const northOpenings = [-3.21, 0.02, 3.13].map((u) => ({
  u,
  base: 2.15,
  width: 1.45,
  height: 3.96,
  rise: 0.29,
}));
const panel = (out, slot, F, u0, u1, y0, y1, d, tint) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), tint);

function enclosedAnnex(out, slot, outline, y0, y1, tint, coverTint) {
  const ring = outwardRing(outline);
  for (let i = 0; i < ring.length; i++) {
    const side = wallFace(ring[i], ring[(i + 1) % ring.length]);
    panel(out, slot, side, 0, side.length, y0, y1, 0, tint);
  }
  fan(
    out,
    'slate',
    ring.map(([x, z]) => [x, y1, z]),
    coverTint,
  );
}

function foundation(out) {
  for (const i of [0, 1, 2, 4, 5, 6, 8]) {
    const side = wallFace(naveOutline[(i + 1) % naveOutline.length], naveOutline[i]);
    panel(out, 'trim', side, 0, side.length, bottom, plinthTop, 0.012, color.plinth);
  }
  const [door] = southOpenings;
  for (const [left, right] of [
    [-7.77, door.u - door.width / 2],
    [door.u + door.width / 2, 4.74],
  ]) {
    panel(out, 'trim', south, left, right, bottom, plinthTop, 0.012, color.plinth);
  }
  panel(out, 'trim', north, -4.86, 4.4, bottom, plinthTop, 0.012, color.plinth);
  const annex = outwardRing(apseAnnex);
  for (let i = 0; i < annex.length; i++) {
    const side = wallFace(annex[i], annex[(i + 1) % annex.length]);
    panel(out, 'trim', side, 0, side.length, bottom, plinthTop, 0.009, color.plinth);
  }
}

function archShape(half, rise, steps) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = -1 + (2 * i) / steps;
    return [t * half, rise * Math.sqrt(Math.max(0, 1 - t * t))];
  });
}
function glazing(out, F, sample, detail) {
  const { u, base, width, height, rise, door } = sample;
  const h = width / 2,
    end = base + height - rise,
    d = -0.16;
  const rim = archShape(h, rise, [5, 8, 12, 16][detail]);
  const glassRing = [
    F.P(u - h, base, d),
    F.P(u + h, base, d),
    ...rim
      .slice()
      .reverse()
      .map(([x, y]) => F.P(u + x, end + y, d)),
  ];
  fan(out, door ? 'oak' : 'iron', glassRing, door ? color.oak : color.glass);
  for (const side of [-1, 1]) {
    const x = u + side * h;
    const A = F.P(x, base, 0),
      B = F.P(x, end, 0),
      C = F.P(x, end, d),
      D = F.P(x, base, d);
    quad4(out, 'lime', ...(side < 0 ? [A, D, C, B] : [D, A, B, C]), color.shade);
  }
  const border = door ? 0.168 : 0.052;
  for (let i = 0; i + 1 < rim.length; i++) {
    const [a, b] = rim.slice(i, i + 2).map(([x, y]) => [u + x, end + y]);
    quad4(out, 'lime', F.P(...a, d), F.P(...b, d), F.P(...b, 0), F.P(...a, 0), color.shade);
    if (door || detail > 0)
      beam(out, 'trim', F.P(...a, 0.025), F.P(...b, 0.025), border, border, color.stone);
  }
  for (const side of [-1, 1]) {
    if (door || detail > 0)
      beam(
        out,
        'trim',
        F.P(u + side * (h + border * 0.45), base, 0.02),
        F.P(u + side * (h + border * 0.45), end, 0.02),
        border,
        border,
        color.stone,
      );
  }
  fbox(
    out,
    'trim',
    F,
    u - h - 0.11,
    u + h + 0.11,
    base - 0.09,
    base,
    -0.18,
    door ? 0.38 : 0.09,
    door ? color.stone : color.shade,
  );
  if (door) {
    const step = 0.104;
    fbox(out, 'trim', F, u - h - 0.19, u + h + 0.19, -0.61, base - step, -0.03, 0.36, color.stone);
    fbox(out, 'trim', F, u - h - 0.14, u + h + 0.14, -0.6, base - 0.022, -0.025, 0.19, color.stone);
    if (detail > 0)
      fbox(out, 'lime', F, u - 0.31, u + 0.31, end + 0.44, end + 1.19, 0.012, 0.089, color.ivory);
    if (detail >= 2) {
      fbox(
        out,
        'brick',
        F,
        u - 0.235,
        u + 0.235,
        end + 0.53,
        end + 1.105,
        0.085,
        0.101,
        color.brick,
      );
      const figure = F.P(u, end + 0.82, 0.188);
      loft(
        out,
        'trim',
        [
          [...radialRing(figure[1] - 0.16, 0.102, 0.055, 8, [figure[0], figure[2]])],
          [...radialRing(figure[1] + 0.1, 0.058, 0.049, 8, [figure[0], figure[2]])],
        ],
        color.rose,
      );
      fbox(out, 'trim', F, u - 0.053, u + 0.053, end + 0.935, end + 1.044, 0.088, 0.22, color.rose);
      beam(
        out,
        'iron',
        F.P(u + 0.19, base + 1.1, -0.126),
        F.P(u + 0.3, base + 1.1, -0.126),
        0.039,
        0.052,
        color.ivory,
      );
    }
  } else if (detail > 0) {
    const columns = detail === 1 ? 2 : 3;
    const rows = detail === 1 ? 3 : detail === 2 ? 6 : 8;
    for (let i = 1; i <= columns; i++) {
      const offset = width * (i / (columns + 1) - 0.5);
      const tall = end + rise * Math.sqrt(1 - (offset / h) * (offset / h));
      beam(
        out,
        'iron',
        F.P(u + offset, base, d + 0.021),
        F.P(u + offset, tall - 0.021, d + 0.021),
        0.035,
        0.034,
        color.grille,
      );
    }
    for (let i = 1; i <= rows; i++) {
      const y = base + ((end - base) * i) / (rows + 1);
      beam(
        out,
        'iron',
        F.P(u - h + 0.016, y, d + 0.024),
        F.P(u + h - 0.016, y, d + 0.024),
        0.034,
        0.036,
        color.grille,
      );
    }
    if (detail >= 3)
      for (const t of [-0.44, -0.22, 0.22, 0.44]) {
        const x = u + t * width;
        beam(
          out,
          'iron',
          F.P(x, base + 0.06, d + 0.07),
          F.P(x, end - 0.03, d + 0.07),
          0.018,
          0.022,
          color.iron,
        );
      }
  }
  return rim;
}
function naveWall(out, F, from, to, openings, detail) {
  if (detail === 0) {
    panel(out, 'lime', F, from, to, plinthTop, eave, 0, color.white);
    for (const { u, base, width, height, rise, door } of openings) {
      const half = width / 2;
      fan(
        out,
        door ? 'oak' : 'iron',
        [
          F.P(u - half, base, 0.019),
          F.P(u + half, base, 0.019),
          ...archShape(half, rise, 4)
            .reverse()
            .map(([x, y]) => F.P(u + x, base + height - rise + y, 0.019)),
        ],
        door ? color.oak : color.glass,
      );
    }
    return;
  }
  let start = from;
  for (const window of openings) {
    const { u, base, width, height, rise } = window;
    const left = u - width / 2,
      right = u + width / 2,
      end = base + height - rise;
    panel(out, 'lime', F, start, left, plinthTop, eave, 0, color.white);
    if (base > plinthTop) panel(out, 'lime', F, left, right, plinthTop, base, 0, color.white);
    const rim = glazing(out, F, window, detail);
    for (let i = 0; i + 1 < rim.length; i++) {
      const [a, b] = rim.slice(i, i + 2).map(([x, y]) => [u + x, end + y]);
      quad4(out, 'lime', F.P(...a), F.P(...b), F.P(b[0], eave), F.P(a[0], eave), color.white);
    }
    start = right;
  }
  panel(out, 'lime', F, start, to, plinthTop, eave, 0, color.white);
}
function mainBody(out, detail) {
  foundation(out);
  naveWall(out, south, -7.77, 4.74, southOpenings, detail);
  naveWall(out, north, -4.86, 4.4, northOpenings, detail);
  for (const i of [0, 1, 2, 4, 5, 6, 8]) {
    const a = naveOutline[i],
      b = naveOutline[(i + 1) % naveOutline.length];
    const f = wallFace(b, a);
    panel(out, 'lime', f, 0, f.length, plinthTop, eave, 0, i <= 2 ? color.shade : color.white);
  }
  for (const [F, stations] of [
    [south, [-4.72, -1.57, 1.36, 4.78]],
    [north, [-4.84, -1.66, 1.67, 4.7]],
  ]) {
    for (const x of stations) {
      const at = (y, d) => [
        F.P(x - 0.256, y, d),
        F.P(x + 0.256, y, d),
        F.P(x + 0.256, y, -0.19),
        F.P(x - 0.256, y, -0.19),
      ];
      loft(out, 'trim', [at(bottom, 0.578), at(plinthTop, 0.578)], color.plinth, { cap: false });
      loft(
        out,
        'lime',
        [at(plinthTop, 0.57), at(4.36, 0.57), at(5.14, 0.15), at(eave - 0.22, 0.132)],
        color.white,
      );
      const cap = at(4.4, 0.608),
        top = at(5.14, 0.175);
      quad4(out, 'slate', cap[0], cap[1], top[1], top[0], color.slate);
    }
  }
  const westFace = wallFace(westNorth, westSouth);
  const mid = westFace.length / 2;
  const gable = [westFace.P(0, eave), westFace.P(westFace.length, eave), westFace.P(mid, ridge)];
  tri(out, 'lime', ...gable, color.white);
  for (const side of [-1, 1]) {
    opening(out, westFace, mid + side * 0.49, 4.1, 0.92, 5.8, {
      head: 'pointed',
      rise: 0.85,
      glassSlot: 'iron',
      frameSlot: 'lime',
      glass: color.glass,
      frame: color.white,
      frameDepth: 0.12,
      frameWidth: detail === 0 ? 0 : 0.05,
      mullions: 0,
      transoms: detail >= 2 ? 7 : 0,
      mullionColor: color.grille,
      d: 0.047,
      sill: false,
    });
    if (detail >= 1)
      fbox(
        out,
        'iron',
        westFace,
        mid + side * 1.21 - 0.15,
        mid + side * 1.21 + 0.15,
        9.76,
        10.02,
        0.006,
        0.036,
        color.iron,
      );
  }
}
function roof(out, detail) {
  const a = [(westSouth[0] + westNorth[0]) / 2, ridge, (westSouth[1] + westNorth[1]) / 2],
    b = [4.61, ridge, -0.092];
  const lowerS = [westSouth[0] - 0.06, eave, westSouth[1] + 0.2],
    lowerN = [westNorth[0] - 0.06, eave, westNorth[1] - 0.2];
  const upperS = [hingeSouth[0], eave, hingeSouth[1] + 0.23],
    upperN = [hingeNorth[0], eave, hingeNorth[1] - 0.23];
  quad4(out, 'slate', lowerS, upperS, b, a, color.slate);
  quad4(out, 'slate', upperN, lowerN, a, b, color.slate);
  const end1 = [apseNorth[0] + 0.19, eave, apseNorth[1] - 0.1],
    end2 = [apseSouth[0] + 0.19, eave, apseSouth[1] + 0.11];
  tri(out, 'slate', upperS, end2, b, color.slate);
  tri(out, 'slate', end2, end1, b, color.slate);
  tri(out, 'slate', end1, upperN, b, color.slate);
  for (const [p, q] of [
    [lowerS, upperS],
    [upperS, end2],
    [end2, end1],
    [end1, upperN],
    [upperN, lowerN],
    [lowerN, lowerS],
  ]) {
    if (p === lowerN && q === lowerS) continue;
    beam(
      out,
      'lime',
      [p[0], p[1] - 0.07, p[2]],
      [q[0], q[1] - 0.07, q[2]],
      0.198,
      0.243,
      color.light,
    );
    if (detail >= 2)
      beam(
        out,
        'iron',
        [p[0], p[1] - 0.004, p[2]],
        [q[0], q[1] - 0.004, q[2]],
        0.072,
        0.073,
        color.iron,
      );
  }
  if (detail > 0) for (const p of [end1, end2]) beam(out, 'slate', b, p, 0.083, 0.083, color.lead);
  beam(out, 'slate', a, b, 0.096, 0.099, color.lead);
}
function belfry(out, detail) {
  const center = [-13.38, -1.46],
    y = 10.62;
  const shapes = [
    [y, 0.86],
    [12.07, 0.86],
    [12.12, 0.74],
    [13.49, 0.74],
  ];
  const ring = (h, r) => radialRing(h, r, r, 6, center, Math.PI / 6);
  loft(
    out,
    'lime',
    shapes.map(([h, r]) => ring(h, r)),
    color.light,
  );
  const perimeter = outwardRing(ring(0, 0.746).map(([x, , z]) => [x, z]));
  for (let i = 0; i < perimeter.length; i++) {
    const f = wallFace(perimeter[i], perimeter[(i + 1) % perimeter.length]);
    opening(out, f, f.length * 0.5, 12.22, 0.37, 0.98, {
      head: 'round',
      glassSlot: 'iron',
      frameSlot: 'lime',
      glass: color.iron,
      frame: color.white,
      frameDepth: 0.07,
      frameWidth: detail === 0 ? 0 : 0.059,
      mullions: 0,
      transoms: detail >= 2 ? 3 : 0,
      mullionColor: color.grille,
      d: 0.012,
      sill: false,
    });
  }
  loft(
    out,
    'slate',
    [
      [13.45, 0.93],
      [13.67, 0.75],
      [14.09, 0.43],
      [14.26, 0.14],
    ].map(([h, r]) => ring(h, r)),
    color.slate,
  );
  spire(out, 'slate', center, 0.171, 6, 14.2, 1.55, color.slate, { rotation: Math.PI / 6 });
  const [x, z] = center;
  beam(out, 'iron', [x, 15.67, z], [x, 16.53, z], 0.049, 0.048, color.iron);
  beam(out, 'iron', [x - 0.31, 16.24, z], [x + 0.31, 16.24, z], 0.043, 0.048, color.iron);
  if (detail >= 2)
    for (const [a, b] of [
      [
        [-0.15, 16.24],
        [0, 16.43],
      ],
      [
        [0, 16.43],
        [0.15, 16.24],
      ],
      [
        [0.15, 16.24],
        [0, 16.05],
      ],
      [
        [0, 16.05],
        [-0.15, 16.24],
      ],
    ]) {
      beam(out, 'iron', [x + a[0], a[1], z], [x + b[0], b[1], z], 0.021, 0.022, color.iron);
    }
}
function ecceHomo(out, detail) {
  enclosedAnnex(out, 'lime', apseAnnex, plinthTop, 3.54, color.white, color.lead);
  enclosedAnnex(
    out,
    'slate',
    apseAnnex.map(([x, z]) => [x + (x - 4.64) * 0.04, z + (z - 3.65) * 0.051]),
    3.51,
    3.65,
    color.lead,
    color.lead,
  );
  const side = wallFace(apseAnnex[4], apseAnnex[3]);
  opening(out, side, side.length * 0.46, 1.02, 0.93, 2.16, {
    head: 'tudor',
    rise: 0.19,
    glassSlot: 'iron',
    frameSlot: 'lime',
    glass: color.iron,
    frame: color.shade,
    frameDepth: 0.09,
    frameWidth: detail === 0 ? 0 : 0.055,
    mullions: detail === 0 ? 0 : 3,
    transoms: detail >= 2 ? 4 : 0,
    mullionColor: color.grille,
    d: 0.025,
  });
  const f = facade([0, 5.45], [1, 0]),
    x = 2.73,
    w = 2.27;
  fbox(out, 'brick', f, x - w / 2, x + w / 2, 0.32, 3.08, -0.39, 0.26, color.brick);
  fbox(out, 'slate', f, x - w / 2 - 0.08, x + w / 2 + 0.09, 3.04, 3.2, -0.44, 0.4, color.slate);
  for (const [offset, width, h] of [
    [-0.71, 0.45, 1.83],
    [0, 0.74, 2.16],
    [0.71, 0.45, 1.83],
  ]) {
    opening(out, f, x + offset, 0.48, width, h, {
      head: 'tudor',
      rise: 0.24,
      glassSlot: 'oak',
      frameSlot: 'trim',
      glass: color.recess,
      frame: color.rose,
      frameDepth: 0.13,
      frameWidth: detail === 0 ? 0 : 0.066,
      mullions: detail > 0 ? 2 : 0,
      transoms: detail >= 2 ? 4 : 0,
      mullionColor: color.iron,
      d: 0.298,
      sill: false,
    });
  }
  for (const offset of [-0.99, -0.38, 0.38, 0.99]) {
    const p = f.P(x + offset, 0.5, 0.4);
    const r = detail < 2 ? 0.085 : 0.098;
    tube(out, 'trim', p, [p[0], 2.47, p[2]], r, color.ivory, detail === 0 ? 6 : 10);
    if (detail >= 2) {
      const spiral = Array.from({ length: 36 }, (_, j) => {
        const t = j / 35,
          angle = 8 * Math.PI * t;
        return [p[0] + r * Math.cos(angle), p[1] + 1.95 * t, p[2] + r * Math.sin(angle)];
      });
      for (let j = 1; j < spiral.length; j++)
        tube(out, 'trim', spiral[j - 1], spiral[j], 0.022, color.rose, detail === 3 ? 6 : 4);
    }
  }
  if (detail >= 1) {
    fbox(out, 'trim', f, x - w / 2 - 0.1, x + w / 2 + 0.1, -0.52, -0.018, -0.04, 0.49, color.stone);
    fbox(out, 'trim', f, x - w / 2 - 0.05, x + w / 2 + 0.05, -0.46, 0.15, -0.04, 0.37, color.stone);
  }
}
function build(out, detail) {
  mainBody(out, detail);
  roof(out, detail);
  belfry(out, detail);
  ecceHomo(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
