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
  shape: { church, porch, annex },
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
const white = rgb('e2ded1');
const pale = rgb('cfc9b6');
const limestone = rgb('a29980');
const gray = rgb('938470');
const tile = rgb('aa644b');
const darkTile = rgb('79513f');
const wood = rgb('51463b');
const dark = rgb('332e29');
const glass = rgb('454442');
const tint = (c, d) => c.map((x) => Math.max(0, Math.min(1, x + d)));
const { outline } = church;
const nave = [outline[12], ...outline.slice(3, 13)].slice(0, -1);
const westAnnex = [outline[0], outline[1], outline[2], outline[13]];
const southWest = outline[3],
  southEast = outline[4];
const southU = (v) =>
  southWest[0] +
  ((southEast[0] - southWest[0]) * (v - southWest[1])) / (southEast[1] - southWest[1]);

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

function defensiveWalls(out, tier) {
  const eave = church.eave;
  prism(out, 'stone', nave, church.base, church.plinth, gray, { top: false });
  for (let i = 0; i < nave.length; i++) {
    const a = nave[i],
      b = nave[(i + 1) % nave.length],
      f = F(a, b);
    if (i === 0) {
      fbox(out, 'lime', f, 0, f.length, church.plinth, eave, -0.038, 0, white);
      continue;
    }
    if (f.length < 0.74) {
      fbox(out, 'lime', f, 0, f.length, church.plinth, eave, -0.006, 0, pale);
      continue;
    }
    const long = f.length > 13;
    const count = long ? 8 : f.length > 6 ? 4 : 1;
    const pitch = f.length / (count + (long ? 0.065 : 0.21));
    const depth = tier > 0 ? 0.357 : 0.243;
    const centers = Array.from(
      { length: count },
      (_, k) => f.length * 0.5 + pitch * (k - (count - 1) * 0.5),
    );
    const alongNave = i === 1 || i === nave.length - 1;
    const arches = centers.map((x, j) => {
      const span = Math.min(pitch * 0.714, 1.595);
      const window = (j + i) % 3 === 1 || (!long && (i + j) % 2 === 0 && f.length > 2.3);
      return {
        x,
        width: span,
        start: 0.575,
        spring: 8.291 + (i % 3) * 0.108,
        rise: span * 0.482,
        depth,
        panel: 'niche',
        ...(window && tier > 0
          ? {
              window: {
                width: span * 0.53,
                y: 2.415 + (j % 2) * 0.087,
                height: 3.424 - (j % 2) * 0.24,
              },
            }
          : {}),
      };
    });
    archWall(out, f, arches, church.plinth, church.arcadeTop, white, tier);
    const loops = centers.map((x) => ({
      x,
      width: 0.194,
      start: 10.93,
      spring: 11.181,
      rise: 0.394,
      depth: 0.143,
      panel: 'loop',
    }));
    if (tier > 0) archWall(out, f, loops, church.arcadeTop, eave, pale, tier);
    else fbox(out, 'lime', f, 0, f.length, church.arcadeTop - 0.009, eave, -0.021, 0, pale);
    if (tier > 0) {
      fbox(out, 'trim', f, 0, f.length, eave - 0.118, eave + 0.021, -0.026, 0.104, white);
      for (let j = 1; j < centers.length; j++) {
        const x = (centers[j] + centers[j - 1]) * 0.5,
          v = a[1] + ((b[1] - a[1]) * x) / f.length;
        if (i === 1 && Math.abs(v - porch.center) < porch.width * 0.51) continue;
        if (tier === 1 && j % 2 === 0 && !alongNave) continue;
        buttress(out, f, x, alongNave, j, tier);
      }
      if (!long && f.length > 2.46 && i > 2 && i < 8)
        buttress(out, f, f.length * 0.091, false, i, tier);
    }
  }
}

function buttress(out, f, x, long, variant, tier) {
  const lowerWidth = long ? 0.399 : 0.325,
    reach = long ? 0.735 : 0.571;
  const top = long ? 3.543 + (variant % 3) * 0.32 : 3.09 + (variant % 3) * 0.237;
  const upper = long ? 6.26 + (variant % 3) * 0.33 : 5.34 + (variant % 3) * 0.403;
  const Up = (u, y, d) => f.P(x + u, y, d);
  fbox(out, 'lime', f, x - lowerWidth, x + lowerWidth, church.base, top, -0.105, reach, white);
  fbox(
    out,
    'lime',
    f,
    x - lowerWidth * 0.742,
    x + lowerWidth * 0.742,
    top - 0.035,
    upper,
    -0.094,
    reach * 0.557,
    pale,
  );
  fbox(
    out,
    'trim',
    f,
    x - lowerWidth - 0.048,
    x + lowerWidth + 0.041,
    0.109,
    0.378,
    -0.032,
    reach + 0.027,
    stoneTone(variant),
  );
  if (tier > 1) {
    fbox(
      out,
      'lime',
      f,
      x - lowerWidth * 0.497,
      x + lowerWidth * 0.497,
      upper - 0.038,
      8.724,
      -0.072,
      0.192,
      white,
    );
  }
  for (const [w, d, y] of [
    [lowerWidth, reach, top],
    [lowerWidth * 0.742, reach * 0.557, upper],
  ]) {
    const a = Up(-w - 0.057, y + 0.034, d + 0.087),
      b = Up(w + 0.057, y + 0.034, d + 0.087);
    const c = Up(w + 0.052, y + 0.422, -0.087),
      z = Up(-w - 0.052, y + 0.422, -0.087);
    quad4(out, 'tile', a, b, c, z, tint(tile, -0.021));
  }
}
const stoneTone = (i) => tint(limestone, ((i % 4) - 1) * 0.026);

function tallRoof(out, tier) {
  const y = church.eave - 0.091;
  const left = [nave[1][0] - 0.193, y, nave[1][1] + 0.18];
  const right = [nave[0][0] + 0.183, y, nave[0][1] + 0.18];
  const centerFront = [0.115, church.ridge, (left[2] + right[2]) * 0.5];
  const centerEast = [-0.314, church.ridge, -11.84];
  const leftEast = [outline[6][0] - 0.165, y, outline[6][1] - 0.107];
  const rightEast = [outline[9][0] + 0.176, y, outline[9][1] - 0.1];
  const southSwitch = [outline[4][0] - 0.164, y, outline[4][1] - 0.088];
  const northSwitch = [outline[11][0] + 0.185, y, outline[11][1] - 0.088];
  const centerSwitch = [-0.17, church.ridge, -5.499];
  roofPanel(out, [left, southSwitch, centerSwitch, centerFront], tile);
  roofPanel(out, [southSwitch, leftEast, centerEast, centerSwitch], tint(tile, -0.016));
  roofPanel(out, [northSwitch, right, centerFront, centerSwitch], tint(tile, -0.058));
  roofPanel(out, [rightEast, northSwitch, centerSwitch, centerEast], tint(tile, -0.041));
  const end = [
    leftEast,
    [outline[7][0] - 0.111, y, outline[7][1] - 0.144],
    [outline[8][0] + 0.092, y, outline[8][1] - 0.144],
    rightEast,
  ];
  for (let i = 1; i < end.length; i++)
    roofPanel(out, [end[i - 1], end[i], centerEast], tint(tile, (i - 2) * 0.024));
  const gable = F(nave[0], nave[1]);
  const A = F(nave[0], nave[1]).P(0.001, y, -0.003),
    B = gable.P(gable.length - 0.001, y, -0.003);
  tri(out, 'lime', A, B, P(...centerFront), pale);
  if (tier > 0) {
    beam(out, 'tile', P(...centerFront), P(...centerEast), 0.141, 0.131, darkTile);
    for (const p of [left, right])
      beam(out, 'wood', P(...p), P(...centerFront), 0.087, 0.101, tint(wood, 0.061));
    for (const p of [centerFront, centerEast])
      beam(out, 'wood', P(...p), P(p[0], p[1] + 0.346, p[2]), 0.038, 0.037, wood);
  }
}

function westBuilding(out, tier) {
  const [a, b, c, d] = westAnnex;
  prism(out, 'stone', westAnnex, church.base, 0.341, gray);
  prism(out, 'lime', westAnnex, 0.315, annex.height, white, { top: false });
  const y = annex.height;
  const cA = [(a[0] + b[0]) * 0.5, annex.ridge, annex.outer + 0.103];
  const cB = [(c[0] + d[0]) * 0.5, annex.ridge, (c[1] + d[1]) * 0.5];
  roofPanel(
    out,
    [[b[0] - 0.127, y, b[1] + 0.102], [c[0] - 0.111, y, c[1] - 0.027], cB, cA],
    tint(tile, -0.033),
  );
  roofPanel(out, [[d[0] + 0.139, y, d[1] - 0.027], [a[0] + 0.146, y, a[1] + 0.102], cA, cB], tile);
  tri(out, 'lime', P(a[0], y, a[1]), P(b[0], y, b[1]), P(...cA), pale);
  const f = F(a, b);
  if (tier > 0)
    opening(out, f, f.length * 0.493, 0.536, 1.34, 2.364, {
      head: 'round',
      d: 0.019,
      frameSlot: 'trim',
      frame: limestone,
      frameWidth: 0.094,
      glassSlot: 'wood',
      glass: dark,
      sill: false,
    });
}

function courtyardPorch(out, tier) {
  const half = porch.width * 0.5,
    lo = porch.center - half,
    hi = porch.center + half;
  const lower = porch.out,
    a = southU(lo) + 0.091,
    b = southU(hi) + 0.088;
  const ring = [
    [lower, hi],
    [lower, lo],
    [a, lo],
    [b, hi],
  ];
  const entrance = F(ring[0], ring[1]);
  const { base, jambTop, eave, ridge } = porch;
  const outerOpening = entrance.length * 0.5;
  const width = 2.506;
  archWall(
    out,
    entrance,
    [
      {
        x: outerOpening,
        width,
        start: base,
        spring: jambTop,
        rise: porch.crown - jambTop,
        depth: 0.91,
        panel: null,
      },
    ],
    base,
    eave,
    white,
    tier,
  );
  prism(out, 'stone', ring, church.base, base, gray);
  box(
    out,
    'trim',
    lower - 0.672,
    lower + 0.041,
    porch.center - width * 0.5 - 0.135,
    porch.center + width * 0.5 + 0.135,
    church.base,
    base - 0.061,
    limestone,
  );
  box(
    out,
    'trim',
    lower - 0.304,
    lower + 0.038,
    porch.center - width * 0.5 - 0.094,
    porch.center + width * 0.5 + 0.092,
    church.base,
    base,
    limestone,
  );
  quad(
    out,
    'lime',
    [
      [lower, base, lo],
      [a, base, lo],
      [a, eave, lo],
      [lower, eave, lo],
    ],
    white,
  );
  quad(
    out,
    'lime',
    [
      [b, base, hi],
      [lower, base, hi],
      [lower, eave, hi],
      [b, eave, hi],
    ],
    pale,
  );
  const crest = [lower - 0.04, ridge, porch.center];
  const roofCrest = [(a + b) * 0.5, ridge - 0.028, porch.center];
  const A = [lower - 0.164, eave, lo - 0.164],
    B = [lower - 0.164, eave, hi + 0.177];
  roofPanel(out, [A, [a + 0.046, eave, lo - 0.147], roofCrest, crest], tile);
  roofPanel(out, [[b + 0.041, eave, hi + 0.14], B, crest, roofCrest], tint(tile, -0.041));
  tri(out, 'lime', P(lower, eave, hi), P(lower, eave, lo), P(...crest), white);
  const door = F([southU(hi) - 0.049, hi], [southU(lo) - 0.049, lo]);
  opening(out, door, door.length * 0.5, base + 0.014, width * 0.853, 2.617, {
    head: 'round',
    d: 0.016,
    glassSlot: 'wood',
    glass: wood,
    frameSlot: 'trim',
    frame: limestone,
    frameWidth: tier > 0 ? 0.134 : 0,
    sill: false,
  });
  if (tier > 0) {
    const d = door.length * 0.5;
    for (const q of [-0.775, -0.517, -0.257, 0, 0.257, 0.517, 0.775]) {
      fbox(
        out,
        'wood',
        door,
        d + q - 0.028,
        d + q + 0.026,
        base + 0.063,
        base + 2.21 - Math.abs(q) * 0.178,
        0.017,
        0.067,
        tint(wood, -0.157),
      );
    }
    fbox(
      out,
      'trim',
      entrance,
      0,
      entrance.length,
      eave - 0.081,
      eave + 0.031,
      -0.018,
      0.082,
      pale,
    );
    for (const q of [A, B]) beam(out, 'trim', P(...q), P(...crest), 0.097, 0.103, white);
    const n = tier > 1 ? 14 : 8;
    const medallion = Array.from({ length: n }, (_, j) => {
      const a = (j * Math.PI * 2) / n;
      return entrance.P(
        outerOpening + Math.cos(a) * 0.186,
        eave + 0.904 + Math.sin(a) * 0.186,
        0.041,
      );
    });
    fan(out, 'trim', medallion, tint(white, -0.037));
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  defensiveWalls(out, tier);
  tallRoof(out, tier);
  westBuilding(out, tier);
  courtyardPorch(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
