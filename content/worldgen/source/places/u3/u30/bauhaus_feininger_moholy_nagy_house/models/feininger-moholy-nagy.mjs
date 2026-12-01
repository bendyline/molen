import {
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.97 },
  base: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.97 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.84 },
  entry: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
};

const palette = Object.fromEntries(
  Object.entries({
    white: 'e5e2d9',
    concrete: 'a9aba6',
    frost: '777f7e',
    frostLow: '8b908d',
    rusted: '8f6359',
    linen: 'e2ded4',
    reveal: 'a9a69d',
    eave: '858b87',
    flatRoof: '515351',
    stone: '74766e',
    edge: '393f40',
    posts: '464b4c',
    pane: '535f65',
    wood: '575243',
    handle: '8e8974',
    ochre: 'ad985d',
  }).map(([k, v]) => [k, rgb(v)]),
);
const uv = [
  [0.35, 0.38],
  [0.66, 0.38],
  [0.66, 0.63],
  [0.35, 0.63],
];
const outline = site.outline;
const faceAt =
  outwardRing(outline)[0] === outline[0]
    ? (i) => wallFace(outline[i], outline[(i + 1) % outline.length])
    : (i) => wallFace(outline[(i + 1) % outline.length], outline[i]);
const plainColor = (i) => (i >= 4 && i <= 9 ? palette.concrete : palette.white);
const wallRole = (i) => (i >= 4 && i <= 9 ? 'concrete' : 'plaster');
const grade = (i) =>
  Math.min(
    site.floorControls.perimeter[i],
    site.floorControls.perimeter[(i + 1) % outline.length],
  ) - site.terrainDatum;
const mainRoof = 6.61,
  towerRoof = 8.79;

function surface(out, F, a, b, y0, y1, d, role, color) {
  if (b - a < 0.006 || y1 - y0 < 0.006) return;
  const p = F.P;
  quad4(out, role, p(a, y0, d), p(b, y0, d), p(b, y1, d), p(a, y1, d), color);
}

function cap(out, ring, y) {
  const hits = earcut(ring.flat());
  for (let i = 0; i < hits.length; i += 3) {
    const [a, b, c] = hits.slice(i, i + 3).map((j) => ring[j]);
    const ccw = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
    const [p, q, r] = (ccw ? [a, b, c] : [a, c, b]).map(([x, z]) => [x, y, z]);
    tri(out, 'roof', p, q, r, palette.flatRoof);
  }
}

function glazed(out, F, g, detail, depth) {
  const { a, b, lo, hi, columns, rows } = g;
  const p = F.P;
  fbox(out, 'frame', F, a, b, lo, hi, depth - 0.045, depth, palette.edge);
  if (g.frost) {
    surface(
      out,
      F,
      a + 0.037,
      b - 0.037,
      lo + 0.043,
      hi - 0.043,
      depth + 0.018,
      'concrete',
      g.darker ? palette.frost : palette.frostLow,
    );
    return;
  }
  const a0 = a + 0.071,
    b0 = b - 0.071,
    l = lo + 0.069,
    h = hi - 0.071;
  out.addQuad(
    'glass',
    'metric:uv',
    [
      p(a0, l, depth + 0.014),
      p(b0, l, depth + 0.014),
      p(b0, h, depth + 0.014),
      p(a0, h, depth + 0.014),
    ],
    [F.normal[0], 0, F.normal[1]],
    uv,
    palette.pane,
  );
  if (detail === 0) return;
  const c = detail === 1 ? Math.min(columns, 4) : columns;
  const r = detail === 1 ? Math.min(rows, 3) : rows;
  for (let k = 1; k < c; k++) {
    const x = a0 + ((b0 - a0) * k) / c;
    fbox(out, 'frame', F, x - 0.021, x + 0.021, l, h, depth + 0.019, depth + 0.054, palette.posts);
  }
  for (let k = 1; k < r; k++) {
    const y = l + ((h - l) * k) / r;
    fbox(out, 'frame', F, a0, b0, y - 0.02, y + 0.02, depth + 0.019, depth + 0.054, palette.posts);
  }
  if (detail > 2)
    fbox(
      out,
      'base',
      F,
      a - 0.038,
      b + 0.038,
      lo - 0.035,
      lo - 0.012,
      depth - 0.017,
      0.028,
      palette.reveal,
    );
}

function reveal(out, F, g, d) {
  const { a, b, lo, hi } = g,
    p = F.P;
  quad4(out, 'plaster', p(a, lo, 0), p(a, lo, d), p(a, hi, d), p(a, hi, 0), palette.reveal);
  quad4(out, 'plaster', p(b, lo, d), p(b, lo, 0), p(b, hi, 0), p(b, hi, d), palette.reveal);
  quad4(out, 'plaster', p(a, hi, d), p(b, hi, d), p(b, hi, 0), p(a, hi, 0), palette.reveal);
  quad4(out, 'plaster', p(a, lo, 0), p(b, lo, 0), p(b, lo, d), p(a, lo, d), palette.reveal);
}

function door(out, F, g, detail, d) {
  fbox(out, 'entry', F, g.a, g.b, g.lo, g.hi, d - 0.035, d, palette.wood);
  if (detail === 0) return;
  const center = (g.a + g.b) / 2;
  fbox(
    out,
    'frame',
    F,
    center + 0.13,
    center + 0.169,
    0.93,
    1.13,
    d + 0.011,
    d + 0.082,
    palette.handle,
  );
  const light = {
    a: g.a + 0.14,
    b: g.b - 0.14,
    lo: g.lo + 0.87,
    hi: g.hi - 0.13,
    columns: 2,
    rows: 2,
  };
  glazed(out, F, light, detail, d + 0.024);
}

function facePanel(out, F, left, right, base, top, openings, detail, color, role = 'plaster') {
  if (detail < 1) {
    surface(out, F, left, right, base, top, 0, role, color);
  } else {
    const edges = [left, ...openings.flatMap((w) => [w.a, w.b]), right].sort((a, b) => a - b);
    for (let i = 1; i < edges.length; i++) {
      const a = edges[i - 1],
        b = edges[i],
        mid = (a + b) / 2;
      const column = openings.filter((w) => w.a < mid && w.b > mid).toSorted((a, b) => a.lo - b.lo);
      let y = base;
      for (const g of column) {
        surface(out, F, a, b, y, g.lo, 0, role, color);
        y = g.hi;
      }
      surface(out, F, a, b, y, top, 0, role, color);
    }
  }
  for (const g of openings) {
    const d = detail > 0 ? -0.147 : 0.018;
    if (detail > 0) reveal(out, F, g, d);
    if (g.entry) door(out, F, g, detail, d);
    else glazed(out, F, g, detail, d);
  }
}

const window = (a, b, lo, hi, columns = 2, rows = 2) => ({ a, b, lo, hi, columns, rows });
const regular = (F, p, y, w = 1.13, h = 1.34) =>
  window(F.length * p - w / 2, F.length * p + w / 2, y, y + h);
function openings(i, F) {
  let pieces = [];
  if (i === 9)
    pieces = [
      window(1.52, 8.02, 3.12, 6.06, 8, 5),
      { ...window(8.81, 10.04, 0.23, 2.58), entry: true },
    ];
  if (i === 11)
    pieces = [
      regular(F, 0.31, 3.35, 1.47, 2.07),
      regular(F, 0.6, 3.53, 1.62, 1.76),
      { ...regular(F, 0.62, 0.22, 1.19, 2.23), entry: true },
    ];
  if (i === 0) pieces = [regular(F, 0.17, 1.01, 1.13, 1.49), regular(F, 0.82, 0.99, 1.19, 1.52)];
  if (i === 5) pieces = [regular(F, 0.77, 0.81), regular(F, 0.78, 3.59)];
  if (i === 8) pieces = [regular(F, 0.49, 1.03), regular(F, 0.49, 3.84)];
  if (i === 1 || i === 10) pieces = [regular(F, 0.5, 1.08), regular(F, 0.5, 3.89)];
  return i < 4 || i > 9 ? pieces : pieces.map((g) => ({ ...g, frost: true, entry: false }));
}

function northEntrances(out, F, detail) {
  const seam = 4.6,
    y = 3.03;
  const modern = { ...window(0.99, seam - 0.043, y + 0.11, 6.08, 1, 1), frost: true };
  const old = window(seam + 0.046, 8.27, y + 0.1, 6.08, 4, 3);
  facePanel(out, F, 0, seam, y, mainRoof, [modern], detail, palette.concrete, 'concrete');
  facePanel(out, F, seam, F.length, y, mainRoof, [old], detail, palette.white);
  const setback = facade(xz(F.P(0, 0, -0.64)), F.along);
  const grayDoor = { ...window(0.52, 1.65, 0.19, 2.62), frost: true };
  const darkDoor = { ...window(9.48, 10.6, 0.19, 2.63), entry: true };
  facePanel(out, setback, 0, seam, 0.055, y, [grayDoor], detail, palette.concrete, 'concrete');
  facePanel(out, setback, seam, F.length, 0.055, y, [darkDoor], detail, palette.white);
  fbox(out, 'plaster', F, 0, F.length, y - 0.148, y + 0.021, -0.65, 0.132, palette.white, {
    bottom: true,
  });
  for (const [left, right, role, color] of [
    [0, 0.074, 'concrete', palette.concrete],
    [F.length - 0.072, F.length, 'plaster', palette.white],
  ]) {
    fbox(
      out,
      role,
      F,
      left,
      right,
      Math.min(grade(3) - 0.15, -0.04),
      y - 0.13,
      -0.651,
      0.014,
      color,
    );
  }
  fbox(out, 'base', F, darkDoor.a - 0.16, darkDoor.b + 0.15, 0.03, 0.2, -0.64, 0.42, palette.stone);
  if (detail > 0)
    fbox(out, 'frame', F, seam + 0.028, seam + 0.079, 0.1, mainRoof, -0.071, 0.027, palette.rusted);
}

const xz = (p) => [p[0], p[2]];
function stairAdvance(out, i, detail) {
  const F = faceAt(i),
    l = F.length * 0.32,
    r = F.length * 0.58,
    top = towerRoof;
  const high = {
    ...window(l + 0.22, r - 0.23, 1.03, top - 0.39, 3, 12),
    frost: i === 5,
    darker: i === 5,
  };
  const g = grade(i) - 0.3;
  facePanel(
    out,
    F,
    0,
    l,
    0.36,
    mainRoof,
    openings(i, F).filter((p) => p.b < l),
    detail,
    plainColor(i),
    wallRole(i),
  );
  facePanel(out, F, l, r, 0.36, top, [high], detail, plainColor(i), wallRole(i));
  facePanel(
    out,
    F,
    r,
    F.length,
    0.36,
    mainRoof,
    openings(i, F).filter((p) => p.a > r && p.b < F.length),
    detail,
    plainColor(i),
    wallRole(i),
  );
  const roof = [xz(F.P(l, 0)), xz(F.P(r, 0)), xz(F.P(r, 0, -4.27)), xz(F.P(l, 0, -4.27))];
  const rest = roof.slice(1);
  for (let j = 0; j < rest.length; j++) {
    const t = wallFace(rest[j], j === rest.length - 1 ? roof[0] : rest[j + 1]);
    const normal =
      outwardRing(roof)[0] === roof[0]
        ? t
        : wallFace(j === rest.length - 1 ? roof[0] : rest[j + 1], rest[j]);
    surface(out, normal, 0, normal.length, mainRoof - 0.04, top, 0, wallRole(i), plainColor(i));
  }
  cap(out, roof, top);
  surface(out, F, 0, F.length, g, 0.36, 0, 'base', palette.stone);
  fbox(
    out,
    'frame',
    F,
    l - 0.015,
    r + 0.014,
    top - 0.087,
    top + 0.035,
    -0.036,
    0.055,
    palette.eave,
  );
  for (const [a, b] of [
    [0, l],
    [r, F.length],
  ])
    fbox(out, 'frame', F, a, b, mainRoof - 0.085, mainRoof + 0.025, -0.045, 0.05, palette.eave);
}

function rail(out, F, l, r, y, depth, detail) {
  if (detail === 0) return;
  for (const h of [0.49, 0.94])
    fbox(out, 'frame', F, l, r, y + h, y + h + 0.028, depth - 0.027, depth + 0.027, palette.posts);
  const n = detail > 1 ? Math.ceil((r - l) / 1.2) : Math.ceil((r - l) / 2.5);
  for (let j = 0; j <= n; j++) {
    const x = l + ((r - l) * j) / n;
    fbox(
      out,
      'frame',
      F,
      x - 0.023,
      x + 0.023,
      y,
      y + 0.967,
      depth - 0.024,
      depth + 0.024,
      palette.posts,
    );
  }
}

function terraces(out, detail) {
  const old = faceAt(11),
    base = grade(11),
    door = openings(11, old).find((g) => g.entry);
  fbox(out, 'plaster', old, 1.04, old.length - 0.7, 3.15, 3.34, -0.028, 1.17, palette.white, {
    bottom: true,
  });
  rail(out, old, 1.11, old.length - 0.764, 3.34, 1.128, detail);
  fbox(
    out,
    'base',
    old,
    door.a - 0.145,
    door.b + 0.19,
    base - 0.1,
    door.lo - 0.032,
    0,
    1.31,
    palette.stone,
    { bottom: true },
  );
  const newTerrace = faceAt(6);
  fbox(
    out,
    'concrete',
    newTerrace,
    0.36,
    newTerrace.length - 0.39,
    3.08,
    3.32,
    -0.05,
    1.35,
    palette.concrete,
    { bottom: true },
  );
  fbox(
    out,
    'concrete',
    newTerrace,
    0.53,
    newTerrace.length - 0.66,
    base + 0.03,
    base + 0.91,
    1.045,
    1.28,
    palette.concrete,
  );
  const P = faceAt(9);
  fbox(out, 'concrete', P, 1.34, 8.18, 2.91, 3.03, -0.052, 0.54, palette.concrete, {
    bottom: true,
  });
  for (const [which, pos] of [
    [9, 0.78],
    [10, 0.17],
  ]) {
    const f = faceAt(which),
      u = f.length * pos;
    if (detail > 0)
      fbox(out, 'frame', f, u - 0.037, u + 0.034, 0.31, mainRoof, 0.013, 0.064, palette.rusted);
  }
}

function build(out, detail) {
  for (let i = 0; i < outline.length; i++) {
    if (i === 0 || i === 5) {
      stairAdvance(out, i, detail);
      continue;
    }
    const F = faceAt(i);
    const base = grade(i) - 0.31;
    if (i === 3) {
      northEntrances(out, F, detail);
      continue;
    }
    const cut = openings(i, F),
      access = cut.find((part) => part.entry);
    if (access && detail > 0) {
      surface(out, F, 0, access.a, base, 0.36, 0, 'base', palette.stone);
      surface(out, F, access.a, access.b, base, access.lo, 0, 'base', palette.stone);
      surface(out, F, access.b, F.length, base, 0.36, 0, 'base', palette.stone);
    } else surface(out, F, 0, F.length, base, 0.36, 0, 'base', palette.stone);
    facePanel(out, F, 0, F.length, 0.36, mainRoof, cut, detail, plainColor(i), wallRole(i));
    fbox(
      out,
      'frame',
      F,
      0,
      F.length,
      mainRoof - 0.09,
      mainRoof + 0.024,
      -0.062,
      0.057,
      palette.eave,
    );
  }
  cap(out, outline, mainRoof);
  terraces(out, detail);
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
