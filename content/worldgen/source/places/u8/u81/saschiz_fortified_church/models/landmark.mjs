import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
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
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.72 },
};

const {
  axis,
  front,
  shape: { church, west, south, sacristy },
} = site;
const P = (u, y, v) => [axis[0] * u + front[0] * v, y, axis[1] * u + front[1] * v];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const bounds = (l, r, b, f) => [
  [l, b],
  [r, b],
  [r, f],
  [l, f],
];
const quad = (out, slot, corners, color) => quad4(out, slot, ...corners.map((p) => P(...p)), color);
const prism = (out, slot, ring, bottom, top, color, options) =>
  extrude(out, slot, outwardRing(ring.map(X)), bottom, top, color, options);
const box = (out, slot, l, r, b, f, bottom, top, color, options) =>
  prism(out, slot, bounds(l, r, b, f), bottom, top, color, options);
const white = rgb('dfd0b4');
const pale = rgb('d1c2a7');
const limestone = rgb('a29980');
const gray = rgb('938470');
const tile = rgb('a25d49');
const darkTile = rgb('79513f');
const wood = rgb('51463b');
const dark = rgb('332e29');
const glass = rgb('454442');
const tint = (c, d) => c.map((x) => Math.max(0, Math.min(1, x + d)));
const o = church.outline;
const nave = [o[0], o[1], o[2], o[3], o[4], o[5], o[8]];
const chapel = [o[5], o[6], o[7], o[8]];
const southU = (v) => o[1][0] + ((o[2][0] - o[1][0]) * (v - o[1][1])) / (o[2][1] - o[1][1]);

function roofPanel(out, points, color) {
  const p = points.map((q) => P(...q));
  const signedArea = p.reduce((a, v, i) => {
    const w = p[(i + 1) % p.length];
    return a + v[0] * w[2] - v[2] * w[0];
  }, 0);
  if (signedArea > 0) p.reverse();
  if (p.length === 3) tri(out, 'tile', ...p, color);
  else quad4(out, 'tile', ...p, color);
}

const faceAt = (out, slot, face, vertices, color) =>
  quad4(out, slot, ...vertices.map((point) => face.P(...point)), color);

function archWall(out, face, openings, bottom, peak, color, tier) {
  let last = 0;
  const panel = (lo, hi, y0, y1) => {
    if (hi - lo > 0.003 && y1 - y0 > 0.003)
      faceAt(
        out,
        'lime',
        face,
        [
          [lo, y0, 0],
          [hi, y0, 0],
          [hi, y1, 0],
          [lo, y1, 0],
        ],
        color,
      );
  };
  for (const a of openings) {
    const { x, width, start, spring, rise, depth } = a;
    const r = width / 2,
      lo = x - r,
      hi = x + r;
    panel(last, lo, bottom, peak);
    panel(lo, hi, bottom, start);
    const B = (s, y, d) => face.P(s, y, d);
    for (const [u, reverse] of [
      [lo, true],
      [hi, false],
    ]) {
      const rim = [B(u, start, 0), B(u, spring, 0), B(u, spring, -depth), B(u, start, -depth)];
      if (reverse) rim.reverse();
      quad4(out, 'lime', ...rim, tint(color, -0.032));
    }
    if (start > bottom + 0.035) {
      faceAt(
        out,
        'trim',
        face,
        [
          [lo, start, 0],
          [hi, start, 0],
          [hi, start, -depth],
          [lo, start, -depth],
        ],
        pale,
      );
    }
    const n = [3, 6, 10, 14][tier];
    for (let i = 0; i < n; i++) {
      const alpha = Math.PI * (1 - i / n),
        beta = Math.PI * (1 - (i + 1) / n);
      const u = x + r * Math.cos(alpha),
        v = x + r * Math.cos(beta);
      const ya = spring + rise * Math.sin(alpha),
        yb = spring + rise * Math.sin(beta);
      faceAt(
        out,
        'lime',
        face,
        [
          [u, ya, 0],
          [v, yb, 0],
          [v, peak, 0],
          [u, peak, 0],
        ],
        color,
      );
      faceAt(
        out,
        'lime',
        face,
        [
          [v, yb, 0],
          [u, ya, 0],
          [u, ya, -depth],
          [v, yb, -depth],
        ],
        tint(color, -0.045),
      );
    }
    if (a.panel === 'door')
      opening(out, face, x, start + 0.013, width - 0.032, spring - start + rise - 0.036, {
        head: 'round',
        d: -depth + 0.008,
        glassSlot: 'wood',
        glass: dark,
        frameWidth: 0,
        sill: false,
      });
    if (a.panel === 'loop') {
      faceAt(
        out,
        'glass',
        face,
        [
          [lo, start, -depth],
          [hi, start, -depth],
          [hi, peak, -depth],
          [lo, peak, -depth],
        ],
        glass,
      );
    }
    if (a.panel === 'glass') {
      opening(out, face, x, start + 0.009, width - 0.026, spring - start + rise - 0.025, {
        head: 'round',
        d: -depth + 0.012,
        glassSlot: 'glass',
        glass,
        frameWidth: 0,
        sill: false,
      });
      if (tier > 0) grille(out, face, x, start, spring, width, depth, tier);
    }
    if (a.panel === 'niche') {
      faceAt(
        out,
        'lime',
        face,
        [
          [lo, start, -depth],
          [hi, start, -depth],
          [hi, peak, -depth],
          [lo, peak, -depth],
        ],
        tint(color, -0.097),
      );
      const inner = a.window;
      if (inner) {
        opening(out, face, x, start + inner.y, inner.width, inner.height, {
          head: 'round',
          d: -depth + 0.009,
          glassSlot: 'glass',
          glass,
          frameWidth: 0,
          sill: false,
        });
        if (tier > 0)
          grille(
            out,
            face,
            x,
            start + inner.y,
            start + inner.y + inner.height - 0.42,
            inner.width,
            depth,
            tier,
          );
      }
    }
    last = hi;
  }
  panel(last, face.length, bottom, peak);
}

function grille(out, face, x, y, top, width, depth, tier) {
  const n = tier > 1 ? 4 : 2;
  for (let i = 1; i <= n; i++) {
    const u = x + width * (i / (n + 1) - 0.5);
    fbox(
      out,
      'trim',
      face,
      u - 0.014,
      u + 0.014,
      y + 0.035,
      top + 0.091,
      -depth + 0.009,
      -depth + 0.028,
      pale,
    );
  }
  const rows = tier > 1 ? 9 : 2;
  for (let i = 1; i <= rows; i++) {
    const py = y + ((top - y) * i) / (rows + 1);
    fbox(
      out,
      'trim',
      face,
      x - width * 0.459,
      x + width * 0.459,
      py - 0.014,
      py + 0.013,
      -depth + 0.009,
      -depth + 0.028,
      pale,
    );
  }
}

function parapet(out, f, count, tier, startNormal, endNormal) {
  const start = church.defensiveBand,
    end = church.eave;
  if (tier === 0) {
    fbox(out, 'lime', f, 0, f.length, start - 0.016, end, -0.019, 0.059, pale);
    return;
  }
  const wall = (lo, hi, d) => {
    const pt = (u, y) => {
      const q = f.P(u, y, d);
      const normal = u === 0 ? startNormal : u === f.length ? endNormal : null;
      if (normal) {
        q[0] += normal[0] * d;
        q[2] += normal[1] * d;
      }
      return q;
    };
    quad4(out, 'lime', pt(lo, start), pt(hi, start), pt(hi, end), pt(lo, end), pale);
  };
  const ratio = count > 3 ? 0.71 : 0.63,
    pitch = f.length / count;
  const d = 0.062,
    dep = 0.294,
    darkSlot = 'glass';
  let last = 0;
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * pitch + (((i * 13) % 7) - 3) * 0.031;
    const w = Math.min(pitch * (1 - ratio), 0.582),
      l = x - w * 0.5,
      r = x + w * 0.5;
    const y = blend(start, end, 0.283 + 0.013 * (i % 3)),
      h = 0.492 + 0.035 * (i % 4);
    wall(last, l, d);
    faceAt(
      out,
      'lime',
      f,
      [
        [l, start, d],
        [r, start, d],
        [r, y, d],
        [l, y, d],
      ],
      pale,
    );
    faceAt(
      out,
      'lime',
      f,
      [
        [l, y + h, d],
        [r, y + h, d],
        [r, end, d],
        [l, end, d],
      ],
      pale,
    );
    faceAt(
      out,
      darkSlot,
      f,
      [
        [l, y, -dep],
        [r, y, -dep],
        [r, y + h, -dep],
        [l, y + h, -dep],
      ],
      glass,
    );
    faceAt(
      out,
      'trim',
      f,
      [
        [l, y, d],
        [r, y, d],
        [r, y, -dep],
        [l, y, -dep],
      ],
      limestone,
    );
    faceAt(
      out,
      'trim',
      f,
      [
        [r, y + h, d],
        [l, y + h, d],
        [l, y + h, -dep],
        [r, y + h, -dep],
      ],
      limestone,
    );
    faceAt(
      out,
      'trim',
      f,
      [
        [l, y, -dep],
        [l, y + h, -dep],
        [l, y + h, d],
        [l, y, d],
      ],
      pale,
    );
    faceAt(
      out,
      'trim',
      f,
      [
        [r, y, d],
        [r, y + h, d],
        [r, y + h, -dep],
        [r, y, -dep],
      ],
      pale,
    );
    last = r;
  }
  wall(last, f.length, d);
  fbox(
    out,
    'trim',
    f,
    0.012,
    f.length - 0.046,
    start - 0.126,
    start + 0.034,
    -0.028,
    0.195,
    tint(pale, -0.017),
  );
  if (tier > 1)
    fbox(
      out,
      'trim',
      f,
      -0.06,
      f.length + 0.06,
      end - 0.187,
      end + 0.03,
      -0.079,
      0.166,
      tint(white, 0.017),
    );
}
const blend = (a, b, t) => a + (b - a) * t;

function churchWalls(out, tier) {
  const counts = [3, 8, 1, 1, 1, 1, 7];
  const slitCounts = [5, 11, 2, 2, 2, 3, 9];
  prism(out, 'stone', nave, church.base, church.plinth, gray, { top: false });
  for (let i = 0; i < nave.length; i++) {
    const a = nave[i],
      b = nave[(i + 1) % nave.length],
      f = F(a, b);
    const ct = counts[i],
      pitch = f.length / ct;
    const openings = Array.from({ length: ct }, (_, j) => {
      const x = (j + 0.5) * pitch,
        w = pitch * (i === 0 ? 0.811 : 0.734);
      const row = {
        x,
        width: w,
        start: church.plinth + 0.287,
        spring: 9.53 + (i === 0 ? 0.355 : 0),
        rise: Math.min(2.31, w * 0.516),
        depth: tier > 0 ? 0.534 : 0.281,
        panel: 'niche',
      };
      if (tier > 0 && (((i === 1 || i === 6) && j % 3 === 1) || (i >= 2 && i < 5 && i % 2 === 0))) {
        row.window = { width: Math.min(1.23, w * 0.46), y: 3.08, height: 4.273 };
      }
      return row;
    });
    archWall(out, f, openings, church.plinth, church.defensiveBand, white, tier);
    const previous = nave[(i + nave.length - 1) % nave.length],
      next = nave[(i + 2) % nave.length];
    parapet(out, f, slitCounts[i], tier, F(previous, a).normal, F(b, next).normal);
    if (i === 0 || tier === 0) continue;
    for (let j = 0; j < ct; j++) {
      if (i === 1 && Math.abs(a[1] + ((b[1] - a[1]) * j) / ct - south.center) < south.width * 0.51)
        continue;
      const x = pitch * j + (j === 0 ? 0.131 : 0);
      worldPier(out, f, x, i, j, tier);
    }
  }
}

function worldPier(out, f, x, i, j, tier) {
  const wide = i === 1 || i === 6;
  const w = wide ? 0.525 : 0.458,
    d = wide ? 1.088 : 0.87;
  const shoulder = 5.18 + (j % 3) * 0.378;
  const crown = 8.33 + (j % 2) * 0.326;
  fbox(out, 'lime', f, x - w, x + w, church.base, shoulder, -0.174, d, white);
  fbox(
    out,
    'lime',
    f,
    x - w * 0.792,
    x + w * 0.792,
    shoulder - 0.037,
    crown,
    -0.119,
    d * 0.639,
    pale,
  );
  fbox(
    out,
    'lime',
    f,
    x - w * 0.608,
    x + w * 0.608,
    crown - 0.046,
    10.289,
    -0.119,
    d * 0.357,
    white,
  );
  for (const [y, w1, k] of [
    [shoulder, w, d],
    [crown, w * 0.792, d * 0.639],
  ]) {
    faceAt(
      out,
      'tile',
      f,
      [
        [x - w1 - 0.043, y + 0.03, k + 0.062],
        [x + w1 + 0.043, y + 0.03, k + 0.062],
        [x + w1 + 0.043, y + 0.316, k * 0.58],
        [x - w1 - 0.043, y + 0.316, k * 0.58],
      ],
      tint(tile, -0.031),
    );
  }
  if (tier > 1)
    fbox(
      out,
      'stone',
      f,
      x - w - 0.091,
      x + w + 0.071,
      church.plinth - 0.048,
      church.plinth + 0.229,
      -0.016,
      d + 0.071,
      gray,
    );
}

function longRoof(out, tier) {
  const y = church.eave - 0.083,
    uo = 0.551,
    hi = church.ridge;
  const q = (p, i) => [p[0] + (p[0] < 0 ? -0.235 : 0.238), y, p[1] + (i < 2 ? -0.141 : 0.167)];
  const [A, B, , D, E] = nave.map(q);
  const Z = [o[5][0] - 0.194, y, o[5][1] + 0.187],
    Y = [o[2][0] + 0.205, y, o[2][1] + 0.155];
  const L = [uo, hi, -14.229],
    R = [0.361, hi, 13.17];
  roofPanel(out, [A, B, L], tint(tile, -0.042));
  roofPanel(out, [B, Y, R, L], tile);
  roofPanel(out, [Z, A, L, R], tint(tile, -0.058));
  for (const [i, [a, b]] of [
    [Y, D],
    [D, E],
    [E, Z],
  ].entries())
    roofPanel(out, [a, b, R], tint(tile, (i - 1) * 0.021));
  if (tier > 0) {
    beam(out, 'tile', P(...L), P(...R), 0.142, 0.144, darkTile);
    for (const p of [A, B]) beam(out, 'tile', P(...L), P(...p), 0.127, 0.126, darkTile);
    for (const p of [Y, D, E, Z]) beam(out, 'tile', P(...R), P(...p), 0.108, 0.107, darkTile);
    for (const p of [L, R])
      beam(out, 'wood', P(...p), P(p[0], p[1] + 0.381, p[2]), 0.035, 0.038, wood);
  }
}

function sacristyBuilding(out, tier) {
  prism(out, 'stone', chapel, church.base, -0.238, gray);
  prism(out, 'lime', chapel, -0.238, sacristy.eave, white, { top: false });
  const [a, b, c, d] = chapel;
  const east = F(a, b);
  tri(
    out,
    'lime',
    east.P(0, sacristy.eave, 0),
    east.P(east.length, sacristy.eave, 0),
    east.P(0, sacristy.join, 0),
    pale,
  );
  const roofSide = F(b, c),
    upperWall = F(c, d);
  const [om1, om2, join1, join2] = [
    [b[0] - 0.181, sacristy.eave, b[1] + 0.172],
    [c[0] - 0.179, sacristy.eave, c[1] - 0.173],
    [a[0] + 0.157, sacristy.join, a[1] + 0.173],
    [d[0] + 0.113, sacristy.join, d[1] - 0.173],
  ];
  roofPanel(out, [om1, om2, join2, join1], tint(tile, -0.025));
  tri(
    out,
    'lime',
    P(c[0], sacristy.eave, c[1]),
    P(d[0], sacristy.eave, d[1]),
    P(d[0], sacristy.join, d[1]),
    pale,
  );
  for (const f of [roofSide, upperWall]) {
    if (tier > 0) {
      const l = f.length * 0.48;
      opening(out, f, l, 2.16, 0.791, 2.674, {
        head: 'round',
        d: 0.021,
        glassSlot: 'glass',
        glass,
        frameSlot: 'trim',
        frame: limestone,
        frameWidth: 0.137,
        sill: true,
      });
      for (const x of [f.length * 0.217, f.length * 0.518, f.length * 0.794])
        fbox(out, 'glass', f, x - 0.204, x + 0.204, 7.519, 8.028, 0.015, 0.027, glass);
    }
  }
}

function westPortico(out, tier) {
  const { center, outer, width, base, arch, cornice, pediment } = west;
  const l = center - width * 0.5,
    r = center + width * 0.5,
    inner = o[0][1] + 0.143;
  const f = F([l, outer], [r, outer]);
  const d = f.length * 0.5,
    openingWidth = 2.521;
  const outerArch = {
    x: d,
    width: openingWidth,
    start: base,
    spring: arch,
    rise: 1.182,
    depth: 0.83,
    panel: null,
  };
  archWall(out, f, [outerArch], base, cornice, pale, tier);
  box(out, 'stone', l, r, outer, inner, church.base, base, gray);
  for (const c of [l, r])
    box(out, 'lime', c - 0.091, c + 0.097, outer, inner, base, cornice + 0.078, pale);
  for (let i = 0; i < 2; i++) {
    const reach = outer - 0.33 - 0.367 * i;
    box(
      out,
      'trim',
      center - 1.405,
      center + 1.408,
      reach,
      outer + 0.017,
      church.base,
      base - 0.105 * i,
      limestone,
    );
  }
  const lower = f.length * 0.5 - 1.24,
    upper = f.length * 0.5 + 1.24;
  if (tier > 0) {
    const x = f.length * 0.5;
    for (const u of [lower - 0.251, upper + 0.251]) {
      fbox(out, 'trim', f, u - 0.263, u + 0.263, base + 0.133, cornice - 0.463, 0.074, 0.365, pale);
      fbox(
        out,
        'trim',
        f,
        u - 0.346,
        u + 0.345,
        base + 0.078,
        base + 0.429,
        0.056,
        0.451,
        limestone,
      );
      fbox(
        out,
        'trim',
        f,
        u - 0.374,
        u + 0.355,
        cornice - 0.648,
        cornice - 0.404,
        0.039,
        0.423,
        white,
      );
    }
    fbox(
      out,
      'trim',
      f,
      -0.106,
      f.length + 0.098,
      cornice - 0.238,
      cornice + 0.086,
      -0.098,
      0.338,
      white,
    );
    const medallion = (r, y, d, color) =>
      fan(
        out,
        'trim',
        Array.from({ length: tier > 1 ? 24 : 12 }, (_, j) => {
          const n = tier > 1 ? 24 : 12,
            a = (Math.PI * 2 * j) / n;
          return f.P(x + r * Math.cos(a), y + r * Math.sin(a), d);
        }),
        color,
      );
    medallion(0.431, cornice + 1.341, 0.093, limestone);
    medallion(0.297, cornice + 1.341, 0.114, tint(glass, -0.046));
    opening(out, f, d, 3.586, 1.229, 1.027, {
      head: 'round',
      d: 0.026,
      glassSlot: 'glass',
      glass,
      frameSlot: 'trim',
      frame: limestone,
      frameWidth: 0.123,
      sill: true,
    });
  }
  tri(
    out,
    'lime',
    f.P(-0.031, cornice, 0),
    f.P(f.length + 0.029, cornice, 0),
    f.P(d, pediment, 0),
    pale,
  );
  const ends = [
    [l - 0.169, cornice + 0.078, outer - 0.163],
    [r + 0.162, cornice + 0.078, outer - 0.163],
  ];
  const ridge = [center, pediment, outer - 0.139],
    join = [center, pediment - 0.11, inner];
  roofPanel(out, [ends[0], [l - 0.132, cornice + 0.065, inner], join, ridge], tint(tile, -0.055));
  roofPanel(out, [[r + 0.131, cornice + 0.067, inner], ends[1], ridge, join], tint(tile, -0.028));
  const rear = F([l, inner - 0.199], [r, inner - 0.199]);
  opening(out, rear, d, base + 0.02, openingWidth * 0.844, 3.514, {
    head: 'round',
    d: 0.014,
    glassSlot: 'wood',
    glass: dark,
    frameSlot: 'wood',
    frame: wood,
    frameWidth: tier > 0 ? 0.128 : 0,
    sill: false,
  });
}

function southPorch(out, tier) {
  const { center, outer, width, base, arch, eave, ridge } = south;
  const l = center - width * 0.5,
    r = center + width * 0.5,
    a = southU(l) - 0.079,
    b = southU(r) - 0.079;
  const f = F([outer, l], [outer, r]),
    x = f.length * 0.5,
    w = 2.47;
  const openingShape = {
    x,
    width: w,
    start: base,
    spring: arch,
    rise: 1.049,
    depth: 0.944,
    panel: null,
  };
  archWall(out, f, [openingShape], base, eave, white, tier);
  box(out, 'stone', Math.min(a, b), outer, l, r, church.base, base, gray);
  for (const v of [l, r])
    box(out, 'lime', Math.min(a, b), outer, v - 0.148, v + 0.148, base, eave, pale);
  box(
    out,
    'trim',
    outer - 0.012,
    outer + 0.552,
    center - 1.341,
    center + 1.33,
    church.base,
    base - 0.092,
    limestone,
  );
  box(
    out,
    'trim',
    outer - 0.018,
    outer + 0.262,
    center - 1.337,
    center + 1.337,
    church.base,
    base,
    limestone,
  );
  const crest = [outer + 0.101, ridge, center],
    peak = [(a + b) * 0.5, ridge - 0.03, center];
  const L = [outer + 0.157, eave, l - 0.151],
    R = [outer + 0.159, eave, r + 0.151];
  roofPanel(out, [L, crest, peak, [a - 0.058, eave, l - 0.166]], tint(tile, -0.064));
  roofPanel(out, [crest, R, [b - 0.067, eave, r + 0.167], peak], tile);
  tri(out, 'lime', P(outer, eave, l), P(outer, eave, r), P(...crest), white);
  const inner = F([southU(l) + 0.037, l], [southU(r) + 0.037, r]);
  opening(out, inner, x, base + 0.041, 2.03, 3.105, {
    head: 'round',
    d: 0.013,
    glassSlot: 'wood',
    glass: dark,
    frameSlot: 'trim',
    frame: limestone,
    frameWidth: tier > 0 ? 0.119 : 0,
    sill: false,
  });
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  churchWalls(out, tier);
  longRoof(out, tier);
  sacristyBuilding(out, tier);
  westPortico(out, tier);
  southPorch(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
