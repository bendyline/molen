import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  opening,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.93 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.95 },
  inset: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.87 },
};

const { axis, front, outline, dim, portal, roof } = site;
const { w, e, n, s, wingX, wingZ } = dim;
const upper = portal.soffit;
const eave = 9.66;
const plaster = rgb('ded7c6');
const gray = rgb('a3a6a4');
const slate = rgb('858e95');
const pale = rgb('e5decb');
const capiz = rgb('aa9879');
const timber = rgb('625040');
const brown = rgb('82715c');
const deep = rgb('373b39');
const brick = rgb('885147');
const grayStone = rgb('8e8172');
const W = (u, v, y) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const XZ = ([u, v]) => {
  const [x, , z] = W(u, v, 0);
  return [x, z];
};
const tint = (color, t) => color.map((c) => c * t);
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const box = (out, slot, x0, x1, z0, z1, y0, y1, c) =>
  extrude(out, slot, rect(x0, x1, z0, z1).map(XZ), y0, y1, c);
const F = (a, b) => wallFace(XZ(a), XZ(b));
const facade = F([w, s], [e, s]);
const court = F([e, wingZ], [wingX, wingZ]);
const gateA = portal.center - portal.width * 0.5;
const gateB = portal.center + portal.width * 0.5;
const relief = (out, slot, f, x, y, width, height, depth, c) =>
  fbox(out, slot, f, x - width * 0.5, x + width * 0.5, y, y + height, 0.01, depth, c);

function archProfile(level) {
  const r = portal.width * 0.5;
  return roundArch(r, [3, 6, 12, 21][level]).map(([x, y]) => [
    x,
    (y / r) * (portal.crown - portal.spring),
  ]);
}

const letters = {
  A: ['010', '101', '111', '101', '101'],
  B: ['110', '101', '110', '101', '110'],
  D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'],
  G: ['111', '100', '101', '101', '111'],
  I: ['111', '010', '010', '010', '111'],
  N: ['101', '111', '111', '111', '101'],
  O: ['111', '101', '101', '101', '111'],
  P: ['110', '101', '110', '100', '100'],
  R: ['110', '101', '110', '101', '101'],
  S: ['111', '100', '111', '001', '111'],
  U: ['101', '101', '101', '101', '111'],
  V: ['101', '101', '101', '101', '010'],
  Z: ['111', '001', '010', '100', '111'],
  ' ': ['000', '000', '000', '000', '000'],
};

function inscription(out, f, center, text) {
  const scale = 0.043;
  const start = center - (text.length * 4 - 1) * scale * 0.5;
  const y0 = portal.crown + 0.315;
  for (let i = 0; i < text.length; i++) {
    const rows = letters[text[i]];
    for (let y = 0; y < rows.length; y++) {
      for (let x = 0; x < 3; x++) {
        if (rows[y][x] !== '1') continue;
        const u = start + (i * 4 + x) * scale;
        const y1 = y0 + (4 - y) * scale;
        quad4(
          out,
          'inset',
          f.P(u, y1, 0.238),
          f.P(u + scale, y1, 0.238),
          f.P(u + scale, y1 + scale, 0.238),
          f.P(u, y1 + scale, 0.238),
          deep,
        );
      }
    }
  }
}

function archedPassage(out, f, m, level) {
  const r = portal.width * 0.5;
  const arc = archProfile(level);
  for (let i = 1; i < arc.length; i++) {
    const [ax, ay] = arc[i - 1],
      [bx, by] = arc[i];
    const A = f.P(m + ax, portal.spring + ay, 0),
      B = f.P(m + bx, portal.spring + by, 0);
    const topA = f.P(m + ax, upper + 0.02, 0),
      topB = f.P(m + bx, upper + 0.02, 0);
    quad4(out, 'lime', A, B, topB, topA, plaster);
    const a = f.P(m + ax, portal.spring + ay, 0.19),
      b = f.P(m + bx, portal.spring + by, 0.19);
    const c = f.P(m + bx * 1.11, portal.spring + by * 1.11, 0.19),
      d = f.P(m + ax * 1.11, portal.spring + ay * 1.11, 0.19);
    quad4(out, 'stone', a, b, c, d, tint(pale, 0.962 + 0.06 * Math.cos(i * 0.8)));
    if (level > 0) quad4(out, 'stone', B, A, a, b, tint(gray, 0.83));
  }
  for (const x of [m - r - 0.175, m + r + 0.175]) {
    relief(out, 'lime', f, x, 0.155, 0.35, portal.spring - 0.135, 0.19, pale);
    if (level === 0) continue;
    relief(out, 'stone', f, x, 0.16, 0.48, 0.23, 0.26, gray);
    relief(out, 'stone', f, x, portal.spring - 0.18, 0.52, 0.185, 0.26, pale);
    relief(out, 'lime', f, x, 0.45, 0.128, portal.spring - 0.84, 0.222, slate);
  }
  if (level < 2) return;
  relief(out, 'lime', f, m, portal.crown + 0.29, portal.width + 1.18, 0.27, 0.229, pale);
  if (f === facade) {
    inscription(out, f, m - 1.11, 'ARZOBISPADO');
    inscription(out, f, m + 1.11, 'NUEVA SEGOVIA');
  }
  relief(out, 'stone', f, m, portal.crown + 0.54, portal.width + 1.32, 0.093, 0.172, pale);
  for (const x of [m - r - 0.27, m + r + 0.27]) {
    const y = portal.crown + 0.25;
    tri(
      out,
      'lime',
      f.P(x - 0.27, y, 0.174),
      f.P(x, y - 0.41, 0.174),
      f.P(x + 0.27, y, 0.174),
      slate,
    );
  }
}

function baseWalls(out, level) {
  box(out, 'lime', w, wingX, n, s, -1.66, upper + 0.009, plaster);
  box(out, 'lime', wingX - 0.015, gateA, wingZ, s, -1.66, upper + 0.009, plaster);
  box(out, 'lime', gateB, e, wingZ, s, -1.66, upper + 0.009, plaster);
  box(out, 'stone', gateA, gateB, wingZ - 0.11, s + 0.18, -1.25, portal.floor, grayStone);
  archedPassage(out, facade, portal.center - w, level);
  archedPassage(out, court, e - portal.center, level);
  const arc = archProfile(level);
  for (let i = 1; i < arc.length; i++) {
    const [x, y] = arc[i - 1],
      [u, v] = arc[i],
      a = portal.center + x,
      b = portal.center + u;
    const h = portal.spring + y,
      k = portal.spring + v;
    quad4(
      out,
      'lime',
      W(b, s - 0.025, k),
      W(a, s - 0.025, h),
      W(a, wingZ + 0.025, h),
      W(b, wingZ + 0.025, k),
      tint(plaster, 0.85),
    );
  }
  if (level < 1) return;
  for (const x of [gateA + 0.011, gateB - 0.011]) {
    const f = x < portal.center ? F([x, s], [x, wingZ]) : F([x, wingZ], [x, s]);
    fbox(out, 'stone', f, 0, f.length, 0.17, 0.42, 0, 0.034, grayStone);
    for (let k = 1; k <= 3; k++)
      relief(
        out,
        'lime',
        f,
        (f.length * k) / 4,
        0.17,
        0.23,
        portal.spring - 0.17,
        0.075,
        tint(plaster, 0.86),
      );
  }
}

function windowLower(out, f, m, width, level) {
  const y = 0.57,
    height = 2.45;
  opening(out, f, m, y, width, height, {
    head: 'round',
    d: 0.022,
    glassSlot: 'inset',
    glass: deep,
    frameSlot: 'lime',
    frame: pale,
    frameWidth: level < 1 ? 0 : 0.185,
    frameDepth: 0.115,
    sill: level > 1,
  });
  if (level < 2) return;
  for (let i = -2; i <= 2; i++) {
    const x = m + i * width * 0.147;
    relief(out, 'wood', f, x, y - 0.04, 0.035, height - width * 0.48, 0.064, tint(timber, 0.77));
  }
  for (const a of [0.28, 0.62])
    relief(out, 'wood', f, m, y + height * a, width - 0.08, 0.037, 0.064, timber);
}

function diamond(out, f, x, y, level) {
  relief(out, 'lime', f, x, y, 0.69, 0.69, 0.147, slate);
  fan(
    out,
    'lime',
    [
      f.P(x, y + 0.66, 0.165),
      f.P(x - 0.27, y + 0.348, 0.165),
      f.P(x, y + 0.043, 0.165),
      f.P(x + 0.27, y + 0.348, 0.165),
    ],
    pale,
  );
  if (level > 1) relief(out, 'stone', f, x, y + 0.227, 0.2, 0.21, 0.187, gray);
}

function capizBay(out, f, m, wid, level) {
  const low = upper + 0.92,
    high = eave - 0.66;
  if (level === 0) {
    relief(out, 'wood', f, m, low, wid, high - low, 0.087, capiz);
    return;
  }
  relief(out, 'wood', f, m, low - 0.028, wid, high - low + 0.06, 0.074, timber);
  const pan = (wid - 0.12) / 3;
  for (let p = -1; p <= 1; p++) {
    const x = m + p * pan;
    const y = low + 0.135,
      h = high - low - 0.43;
    const pigment = tint(capiz, 0.838 + 0.138 * Math.cos(p * 2.34 + m * 0.334));
    relief(out, 'wood', f, x, y, pan - 0.069, h, 0.095, pigment);
    const cols = [0, 2, 5, 8][level],
      rows = [0, 3, 8, 12][level];
    for (let j = 1; j <= cols; j++) {
      const u = x - pan * 0.5 + (pan * j) / (cols + 1);
      quad4(
        out,
        'wood',
        f.P(u - 0.01, y, 0.111),
        f.P(u + 0.01, y, 0.111),
        f.P(u + 0.01, y + h, 0.111),
        f.P(u - 0.01, y + h, 0.111),
        timber,
      );
    }
    for (let j = 1; j <= rows; j++) {
      const t = y + (h * j) / (rows + 1);
      quad4(
        out,
        'wood',
        f.P(x - pan * 0.5 + 0.037, t, 0.123),
        f.P(x + pan * 0.5 - 0.037, t, 0.123),
        f.P(x + pan * 0.5 - 0.037, t + 0.017, 0.123),
        f.P(x - pan * 0.5 + 0.037, t + 0.017, 0.123),
        timber,
      );
    }
  }
  relief(out, 'wood', f, m, upper + 0.49, wid + 0.037, 0.127, 0.132, brown);
  relief(out, 'wood', f, m, low + 0.056, wid, 0.106, 0.141, timber);
  relief(out, 'wood', f, m, high - 0.042, wid, 0.105, 0.141, timber);
  if (level > 1) {
    const k = Math.round(wid / 0.233);
    for (let i = 0; i < k; i++)
      relief(
        out,
        'wood',
        f,
        m - wid * 0.5 + ((i + 0.56) * wid) / k,
        upper + 0.57,
        0.047,
        0.43,
        0.15,
        brown,
      );
  }
}

function frontage(out, level) {
  const count = 11,
    f = facade,
    mGate = portal.center - w;
  for (let i = 0; i < count; i++) {
    const spacing = f.length / count,
      m = (i + 0.5) * spacing,
      p = (i + 1) * spacing - 0.09;
    if (Math.abs(m - mGate) > 3.06 && (level > 0 || i % 2 === 0))
      windowLower(out, f, m, 1.56, level);
    capizBay(out, f, m, spacing - 0.42, level);
    if (level === 0 || i === count - 1) continue;
    if (Math.abs(p - mGate) > 2.17) {
      relief(out, 'lime', f, p, 0.81, 0.37, 3.21, 0.19, slate);
      relief(out, 'stone', f, p, 0.155, 0.51, 0.4, 0.185, gray);
      relief(out, 'lime', f, p, 3.57, 0.54, 0.32, 0.239, pale);
    }
    relief(out, 'lime', f, p, upper + 0.5, 0.25, eave - upper - 0.91, 0.14, slate);
    diamond(out, f, p, upper + 0.43, level);
    diamond(out, f, p, eave - 1.24, level);
  }
  if (level === 0) return;
  relief(out, 'stone', f, mGate, eave - 0.37, 1.49, 0.86, 0.312, pale);
  fan(
    out,
    'inset',
    [
      f.P(mGate - 0.27, eave - 0.08, 0.329),
      f.P(mGate, eave - 0.23, 0.329),
      f.P(mGate + 0.27, eave - 0.08, 0.329),
      f.P(mGate + 0.27, eave + 0.25, 0.329),
      f.P(mGate - 0.27, eave + 0.25, 0.329),
    ],
    rgb('70473e'),
  );
}

function elevations(out, level) {
  extrude(out, 'lime', outline, upper, eave - 0.09, plaster, { bottom: false });
  for (const [i, f] of [
    facade,
    F([e, s], [e, wingZ]),
    court,
    F([wingX, wingZ], [wingX, n]),
    F([wingX, n], [w, n]),
    F([w, n], [w, s]),
  ].entries()) {
    fbox(out, 'lime', f, -0.08, f.length + 0.08, upper + 0.14, upper + 0.42, 0, 0.177, pale);
    fbox(out, 'wood', f, -0.08, f.length + 0.08, eave - 0.28, eave - 0.08, 0.014, 0.351, brown);
    if (i === 0) {
      if (level > 1)
        for (let k = 0; k < Math.floor(f.length / 0.65); k++)
          relief(out, 'wood', f, 0.33 + k * 0.65, eave - 0.39, 0.112, 0.255, 0.29, brown);
      continue;
    }
    const n = Math.max(2, Math.round(f.length / 4.47));
    for (let j = 0; j < n; j++) {
      const mid = ((j + 0.5) * f.length) / n;
      const gate = i === 2 && Math.abs(e - mid - portal.center) < 2.9;
      if (!gate && level > 0) windowLower(out, f, mid, 1.32, level === 1 ? 0 : level);
      if (level > 1) {
        capizBay(out, f, mid, f.length / n - 0.59, level === 2 ? 1 : 2);
      } else if (level > 0 || j % 2 === 0) {
        relief(out, 'wood', f, mid, upper + 1.1, f.length / n - 0.81, 2.32, 0.059, brown);
      }
    }
  }
}

function roofFaces(out, level) {
  const m = 0.41;
  const A = W(w - m, n - m, eave),
    B = W(wingX + m, n - m, eave),
    C = W(wingX + m, wingZ - m, eave);
  const D = W(e + m, wingZ - m, eave),
    E = W(e + m, s + m, eave),
    H = W(w - m, s + m, eave);
  const crest = eave + 4.24;
  const fork = W(roof.fork[0], roof.fork[1], crest);
  const ridgeNorth = W(roof.fork[0], roof.ridgeA[1], crest);
  const ridgeEast = W(roof.ridgeB[0], roof.fork[1], crest);
  const facets = [
    [A, ridgeNorth, B],
    [A, H, fork, ridgeNorth],
    [H, E, ridgeEast, fork],
    [E, D, ridgeEast],
    [D, C, fork, ridgeEast],
    [C, B, ridgeNorth, fork],
  ];
  for (const [i, face] of facets.entries())
    fan(out, 'roof', face, tint(brick, 0.921 + 0.102 * Math.cos(i * 1.77)));
  if (level < 2) return;
  for (const [a, b] of [
    [ridgeNorth, fork],
    [fork, ridgeEast],
  ]) {
    const d = [-(b[2] - a[2]), b[0] - a[0]],
      m = Math.hypot(...d);
    const ridge = (p, s) => [
      p[0] + (s * d[0] * 0.106) / m,
      p[1] + 0.044,
      p[2] + (s * d[1] * 0.106) / m,
    ];
    const n = level === 2 ? 16 : 31;
    for (let i = 0; i < n; i++) {
      const x = lerp(a, b, i / n),
        y = lerp(a, b, (i + 1) / n);
      quad4(
        out,
        'roof',
        ridge(x, 1),
        ridge(y, 1),
        ridge(y, -1),
        ridge(x, -1),
        tint(brick, 1.08 + 0.06 * Math.cos(i * 2.32)),
      );
    }
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  baseWalls(out, level);
  elevations(out, level);
  frontage(out, level);
  roofFaces(out, level);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
