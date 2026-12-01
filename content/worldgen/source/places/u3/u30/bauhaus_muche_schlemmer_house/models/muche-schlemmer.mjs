import {
  extrude,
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
  base: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.97 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.84 },
  entry: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
};

const palette = Object.fromEntries(
  Object.entries({
    white: 'e5e5df',
    linen: 'e7e4da',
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
const plainColor = (i) => (i === 3 || i === 9 ? palette.white : palette.linen);
const grade = (i) =>
  Math.min(
    site.floorControls.perimeter[i],
    site.floorControls.perimeter[(i + 1) % outline.length],
  ) - site.terrainDatum;
const mainRoof = 6.62,
  towerRoof = 8.9;

function surface(out, F, a, b, y0, y1, d, role, color) {
  if (b - a < 0.006 || y1 - y0 < 0.006) return;
  const p = F.P;
  quad4(out, role, p(a, y0, d), p(b, y0, d), p(b, y1, d), p(a, y1, d), color);
}

function cap(out, ring, y, role = 'roof', color = palette.flatRoof, upward = true) {
  const hits = earcut(ring.flat());
  for (let i = 0; i < hits.length; i += 3) {
    const [a, b, c] = hits.slice(i, i + 3).map((j) => ring[j]);
    const ccw = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
    const [p, q, r] = (ccw === upward ? [a, b, c] : [a, c, b]).map(([x, z]) => [x, y, z]);
    tri(out, role, p, q, r, color);
  }
}

function glazed(out, F, g, detail, depth) {
  const { a, b, lo, hi, columns, rows } = g;
  const p = F.P;
  fbox(out, 'frame', F, a, b, lo, hi, depth - 0.045, depth, palette.edge);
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

function facePanel(out, F, left, right, base, top, openings, detail, color) {
  if (detail < 1) {
    surface(out, F, left, right, base, top, 0, 'plaster', color);
  } else {
    const edges = [left, ...openings.flatMap((w) => [w.a, w.b]), right].sort((a, b) => a - b);
    for (let i = 1; i < edges.length; i++) {
      const a = edges[i - 1],
        b = edges[i],
        mid = (a + b) / 2;
      const column = openings.filter((w) => w.a < mid && w.b > mid).toSorted((a, b) => a.lo - b.lo);
      let y = base;
      for (const g of column) {
        surface(out, F, a, b, y, g.lo, 0, 'plaster', color);
        y = g.hi;
      }
      surface(out, F, a, b, y, top, 0, 'plaster', color);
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
  if (i === 3)
    return [
      window(1.07, 8.77, 3.02, 6.17, 8, 5),
      { ...window(9.81, 11.11, 0.22, 2.62), entry: true },
    ];
  if (i === 9)
    return [
      window(2.9, 10.41, 3.1, 6.13, 8, 5),
      { ...window(11.81, 13.04, 0.22, 2.65), entry: true },
    ];
  if (i === 11)
    return [
      regular(F, 0.19, 3.4, 1.31, 2.05),
      regular(F, 0.41, 3.45, 1.28, 1.93),
      regular(F, 0.72, 3.4, 1.79, 2.04),
      { ...regular(F, 0.68, 0.24, 1.26, 2.31), entry: true },
    ];
  if (i === 0) return [regular(F, 0.17, 0.99, 1.16, 1.53), regular(F, 0.82, 0.99, 1.16, 1.53)];
  if (i === 5) return [regular(F, 0.75, 0.79), regular(F, 0.74, 3.6)];
  if (i === 8)
    return [
      regular(F, 0.23, 1.15),
      regular(F, 0.23, 4.01),
      regular(F, 0.74, 1.05),
      regular(F, 0.74, 3.89),
    ];
  if (i === 1 || i === 10) return [regular(F, 0.5, 1.08), regular(F, 0.5, 3.95)];
  return [];
}

const xz = (p) => [p[0], p[2]];
function stairAdvance(out, i, detail) {
  const F = faceAt(i),
    l = F.length * 0.28,
    r = F.length * 0.58,
    top = towerRoof;
  const high = window(l + 0.28, r - 0.28, 1.05, top - 0.47, 3, 11);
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
  );
  facePanel(out, F, l, r, 0.36, top, [high], detail, plainColor(i));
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
  );
  const roof = [xz(F.P(l, 0)), xz(F.P(r, 0)), xz(F.P(r, 0, -4.27)), xz(F.P(l, 0, -4.27))];
  const rest = roof.slice(1);
  for (let j = 0; j < rest.length; j++) {
    const t = wallFace(rest[j], j === rest.length - 1 ? roof[0] : rest[j + 1]);
    const normal =
      outwardRing(roof)[0] === roof[0]
        ? t
        : wallFace(j === rest.length - 1 ? roof[0] : rest[j + 1], rest[j]);
    surface(out, normal, 0, normal.length, mainRoof - 0.04, top, 0, 'plaster', palette.white);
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

function offsetCorner(front, side, depth) {
  const a = xz(front.P(front.length, 0, depth)),
    b = xz(side.P(0, 0, depth));
  const [dx, dz] = b.map((v, i) => v - a[i]);
  const [fx, fz] = front.along,
    [sx, sz] = side.along;
  const advance = (dx * sz - dz * sx) / (fx * sz - fz * sx);
  const point = xz(front.P(front.length + advance, 0, depth));
  return {
    point,
    front: front.length + advance,
    side: (point[0] - b[0]) * sx + (point[1] - b[1]) * sz,
  };
}

function terraces(out, detail) {
  for (const i of [3, 9]) {
    const F = faceAt(i),
      g = openings(i, F)[0];
    fbox(out, 'plaster', F, g.a - 0.42, g.b + 0.42, 2.87, 3.035, -0.08, 0.47, palette.white, {
      bottom: true,
    });
  }
  const F = faceAt(11),
    returned = faceAt(10),
    a = 0.38,
    returnEnd = 2.94,
    terrace = 3.21;
  const depth = 1.46;
  const corner = offsetCorner(F, returned, depth);
  const deck = [
    xz(F.P(a, 0, -0.035)),
    xz(F.P(F.length, 0, -0.035)),
    xz(returned.P(returnEnd, 0, -0.035)),
    xz(returned.P(returnEnd, 0, depth)),
    corner.point,
    xz(F.P(a, 0, depth)),
  ];
  extrude(out, 'roof', deck, terrace - 0.22, terrace, palette.edge, { top: false });
  cap(out, deck, terrace, 'roof', palette.edge);
  cap(out, deck, terrace - 0.22, 'plaster', palette.ochre, false);
  const railDepth = depth - 0.06,
    railCorner = offsetCorner(F, returned, railDepth);
  rail(out, F, a + 0.054, railCorner.front, terrace, railDepth, detail);
  rail(out, returned, railCorner.side, returnEnd - 0.064, terrace, railDepth, detail);
  if (detail > 1)
    for (const [face, u] of [
      [F, a + 0.054],
      [returned, returnEnd - 0.064],
    ]) {
      fbox(
        out,
        'frame',
        face,
        u - 0.022,
        u + 0.022,
        terrace + 0.91,
        terrace + 0.938,
        0.025,
        railDepth + 0.018,
        palette.posts,
      );
    }
  const foot = grade(11),
    door = openings(11, F).find((o) => o.entry);
  for (let i = 0; i < 3; i++)
    fbox(
      out,
      'base',
      F,
      door.a - 0.19,
      door.b + 0.2,
      foot - 0.22,
      foot + ((door.lo - foot - 0.027) * (i + 1)) / 3,
      0,
      0.49 * (3 - i),
      palette.stone,
      { bottom: true },
    );
  fbox(
    out,
    'plaster',
    F,
    door.a - 1.1,
    door.a - 0.64,
    foot - 0.05,
    foot + 0.83,
    -0.04,
    1.48,
    palette.white,
  );
  const small = faceAt(1),
    outer = small.length - 0.27;
  fbox(out, 'plaster', small, 0.13, outer, 3.11, 3.29, -0.022, 0.94, palette.white, {
    bottom: true,
  });
  rail(out, small, 0.17, outer - 0.07, 3.29, 0.9, detail);
  const e = faceAt(6);
  const n = faceAt(5);
  const end = n.length * 0.28 - 0.052;
  rail(out, n, 0.1, end, mainRoof, 0.063, detail);
  fbox(
    out,
    'roof',
    n,
    0.09,
    end + 0.06,
    towerRoof - 0.16,
    towerRoof - 0.028,
    -1.59,
    0.21,
    palette.eave,
    { bottom: true },
  );
  fbox(
    out,
    'plaster',
    n,
    0.09,
    end + 0.06,
    towerRoof - 0.177,
    towerRoof - 0.161,
    -1.59,
    0.2,
    palette.ochre,
    { bottom: true },
  );
  fbox(out, 'plaster', n, 0.087, 0.24, mainRoof, towerRoof - 0.18, -1.37, -1.1, palette.white, {
    bottom: true,
  });
  if (detail > 0)
    fbox(
      out,
      'frame',
      n,
      0.22,
      end + 0.06,
      mainRoof + 0.22,
      towerRoof - 0.33,
      -1.59,
      -1.55,
      palette.posts,
    );
  rail(out, e, 0.045, e.length - 0.035, mainRoof, 0.075, detail);
}

function build(out, detail) {
  for (let i = 0; i < outline.length; i++) {
    if (i === 0 || i === 5) {
      stairAdvance(out, i, detail);
      continue;
    }
    const F = faceAt(i);
    const base = grade(i) - 0.31;
    const cut = openings(i, F),
      access = cut.find((part) => part.entry);
    if (access && detail > 0) {
      surface(out, F, 0, access.a, base, 0.36, 0, 'base', palette.stone);
      surface(out, F, access.a, access.b, base, access.lo, 0, 'base', palette.stone);
      surface(out, F, access.b, F.length, base, 0.36, 0, 'base', palette.stone);
    } else surface(out, F, 0, F.length, base, 0.36, 0, 'base', palette.stone);
    facePanel(out, F, 0, F.length, 0.36, mainRoof, cut, detail, plainColor(i));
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
