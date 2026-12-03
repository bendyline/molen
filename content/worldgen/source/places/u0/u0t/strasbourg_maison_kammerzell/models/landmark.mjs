import { readFileSync } from 'node:fs';
import {
  areaSign,
  at,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  panel,
  shell,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const { surveyOutline: base, base: foundation } = site;
const c = palette({
  jamb: 'c3a784',
  stone: 'b09b81',
  stoneSill: 'a69279',
  foundation: '6a635c',
  oak: '55473d',
  beam: '685747',
  post: '86715a',
  edge: '9a8268',
  fresco0: '8a6c65',
  fresco1: '9d7b70',
  fresco2: '987d6d',
  fresco3: 'b4a38e',
  relief: 'a99379',
  gable: 'ca935e',
  gableLight: 'dba36a',
  falseWall: '89745c',
  glass: '59656b',
  glassPale: '78888c',
  glassDark: '485353',
  lead: '3d4340',
  door: '493b36',
  roof: '645953',
  roofLight: '716560',
  roofDark: '514946',
  copper: '7d9e8f',
});

export const surfaces = {
  stone: surface('wall', 'stone_sandstone_raw', 0.94),
  timber: surface('trim', 'wood_plain', 0.91),
  infill: surface('wall', 'plaster_lime', 0.93),
  glass: surface('trim', 'metal_painted', 0.56, 0.07),
  slate: surface('roof', 'slate', 0.91),
  copper: surface('trim', 'metal_copper', 0.77, 0.18),
};

// Join projections into the exposed walls and pin both far ends against the neighbors.
const overhang = [
  [-0.01, 0.32],
  [-0.11, 0.14],
  [-0.09, 0.11],
  [0, 0],
  [0, 0],
  [0, 0],
  [0, 0],
];
const storeys = [3.52, 6.42, 9.31, 12.31];
const sign = areaSign(base);
const shape = (reach) =>
  base.map(([x, z], i) => [x + overhang[i][0] * reach, z + overhang[i][1] * reach]);
const frontages = [
  [0, 2, 11],
  [2, 3, 3],
  [6, 0, 7],
];
const midpoint = (a, b) => a.map((v, i) => mix(v, b[i], 0.5));
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const faces = (p) => pairs(closed(p)).map(([a, b]) => edge(a, b, sign));
const quad = (out, slot, w, l, r, b, t, d, color) => panel(out, slot, w, l, r, b, t, d, color);

function stripe(out, slot, wall, a, b, width, d, color) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = ((b[1] - a[1]) * width) / (2 * length);
  const v = ((a[0] - b[0]) * width) / (2 * length);
  face(
    out,
    slot,
    [
      wall.p(a[0] + u, a[1] + v, d),
      wall.p(b[0] + u, b[1] + v, d),
      wall.p(b[0] - u, b[1] - v, d),
      wall.p(a[0] - u, a[1] - v, d),
    ],
    wall.normal,
    color,
  );
}

function reliefLine(out, w, l, r, b, t) {
  const u = r - l,
    v = t - b;
  const pts = [
    [l, b],
    [l + 0.28 * u, b + 0.19 * v],
    [l + 0.5 * u, b + 0.52 * v],
    [l + 0.41 * u, b + 0.74 * v],
    [l + 0.6 * u, b + 0.89 * v],
    [r, t],
  ];
  for (const [a, b] of pairs(pts)) stripe(out, 'timber', w, a, b, 0.052, 0.031, c.post);
}

function arch(out, w, u, v, low, spring, depth, lod) {
  const mid = (u + v) / 2;
  const r = (v - u) * 0.5;
  const N = lod < 2 ? 6 : 12;
  quad(out, 'timber', w, u, v, low, spring, depth, c.door);
  const pt = (step, radius, d) => {
    const angle = (Math.PI * step) / N;
    return w.p(mid + Math.cos(angle) * radius, spring + Math.sin(angle) * radius, d);
  };
  for (let i = 0; i < N; i++) {
    face(
      out,
      'glass',
      [w.p(mid, spring, depth), pt(i, r, depth), pt(i + 1, r, depth)],
      w.normal,
      c.glassDark,
    );
    if (lod > 0)
      face(
        out,
        'stone',
        [
          pt(i, r, depth + 0.027),
          pt(i + 1, r, depth + 0.027),
          pt(i + 1, r + 0.17, depth + 0.027),
          pt(i, r + 0.17, depth + 0.027),
        ],
        w.normal,
        i === N / 2 ? c.stoneSill : c.jamb,
      );
  }
  if (lod === 0) return;
  for (const [a, b] of [
    [u - 0.17, u],
    [v, v + 0.17],
  ])
    quad(out, 'stone', w, a, b, low, spring, depth + 0.027, c.jamb);
  if (lod < 2) return;
  quad(out, 'timber', w, mid - 0.038, mid + 0.038, low, spring + r * 0.92, depth + 0.011, c.oak);
  for (const y of [low + 0.65, spring, spring + 0.28])
    quad(out, 'timber', w, u + 0.035, v - 0.035, y, y + 0.065, depth + 0.012, c.oak);
}

function baseMasonry(out, lod) {
  shell(out, base, () => foundation, storeys[0], { wall: 'stone', color: c.stone });
  for (const [i, w] of faces(base).entries()) {
    quad(out, 'stone', w, 0, w.length, foundation, 0.19, 0.008, c.foundation);
    if (i === 3 || i === 4 || i === 5) continue;
    if (lod > 0) quad(out, 'stone', w, 0.025, w.length - 0.025, 0.24, 0.31, 0.016, c.stoneSill);
  }
  for (const [a, b, n] of [
    [0, 2, 4],
    [2, 3, 1],
    [6, 0, 2],
  ]) {
    const w = edge(base[a], base[b], sign);
    for (let i = 0; i < n; i++) {
      const pitch = w.length / n;
      const center = pitch * (i + 0.5);
      const width = pitch * (b === 0 && i === 0 ? 0.56 : 0.62);
      const door = (b === 0 && i === 0) || (a === 0 && i === 1);
      arch(
        out,
        w,
        center - width * 0.5,
        center + width * 0.5,
        door ? 0.07 : 0.76,
        door ? 1.75 : 1.82,
        0.058,
        lod,
      );
    }
  }
}

function leadedPanes(out, w, u, r, b, t, d, lod, phase) {
  quad(
    out,
    'glass',
    w,
    u,
    r,
    b,
    t,
    d,
    phase % 5 === 0 ? c.glassPale : phase % 7 === 0 ? c.glassDark : c.glass,
  );
  if (lod === 0) return;
  const m = (r + u) * 0.5;
  quad(out, 'timber', w, m - 0.017, m + 0.017, b, t, d + 0.012, c.beam);
  const rows = lod < 2 ? 2 : 3;
  for (let i = 1; i <= rows; i++) {
    const y = mix(b, t, i / (rows + 1));
    quad(out, 'timber', w, u, r, y - 0.015, y + 0.015, d + 0.012, c.beam);
  }
  if (lod < 3) return;
  // Alternating lead diamonds suggest the roundel pattern at close range.
  for (let i = 0; i < 6; i++) {
    const y = mix(b, t, (i + 0.5) / 6);
    const a = i % 2 === 0 ? (u + m) * 0.5 : (m + r) * 0.5;
    const radius = Math.min(0.065, (r - u) * 0.15);
    const detail = [
      [a - radius, y],
      [a, y + radius],
      [a + radius, y],
      [a, y - radius],
    ];
    for (const [p, q] of pairs(closed(detail)))
      stripe(out, 'glass', w, p, q, 0.011, d + 0.019, c.lead);
  }
}

function soffit(out, outline, elevation) {
  const indices = earcut(outline.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const triangle = indices.slice(i, i + 3).map((index) => at(outline[index], elevation));
    face(out, 'timber', triangle, [0, -1, 0], c.oak);
  }
}

function timberStoreys(out, lod) {
  const panels = [c.fresco0, c.fresco1, c.fresco2, c.fresco3, c.fresco2, c.fresco0, c.fresco1];
  for (let level = 0; level < 3; level++) {
    const p = shape(1 + 0.12 * level);
    const low = storeys[level];
    const high = storeys[level + 1];
    shell(out, p, () => low, high, { wall: 'infill', color: c.falseWall });
    soffit(out, p, low);
    for (const [a, b, n] of frontages) {
      const w = edge(p[a], p[b], sign);
      const bands = [
        [low, low + 0.18],
        [low + 0.79, low + 0.89],
        [high - 0.29, high],
      ];
      for (const [y, top] of bands) quad(out, 'timber', w, 0, w.length, y, top, 0.025, c.oak);
      for (let i = 0; i < n; i++) {
        const pitch = w.length / n;
        const u = i * pitch;
        const v = (i + 1) * pitch;
        const bevel = lod === 0 ? pitch * 0.07 : pitch * 0.1;
        const phase = 100 * a + 3 * i + 11 * level;
        const fill = panels[(i + a + level * 2) % panels.length];
        quad(out, 'infill', w, u + 0.03, v - 0.03, low + 0.18, low + 0.81, 0.014, fill);
        leadedPanes(out, w, u + bevel, v - bevel, low + 0.89, high - 0.31, 0.022, lod, phase);
        quad(out, 'timber', w, u, u + bevel, low + 0.82, high - 0.19, 0.035, c.post);
        if (i === n - 1)
          quad(out, 'timber', w, v - bevel, v, low + 0.82, high - 0.19, 0.035, c.beam);
        const from = i % 2 === 0 ? u + 0.09 : v - 0.09;
        const to = i % 2 === 0 ? v - 0.07 : u + 0.07;
        if (lod > 1) {
          reliefLine(out, w, from, to, low + 0.24, low + 0.72);
          quad(out, 'timber', w, u + 0.032, u + 0.061, low + 0.95, high - 0.36, 0.042, c.edge);
        } else {
          stripe(out, 'timber', w, [from, low + 0.21], [to, low + 0.77], 0.059, 0.028, c.beam);
        }
        if (lod === 3) {
          const mid = (u + v) * 0.5;
          const y = low + 0.51;
          face(
            out,
            'timber',
            [
              w.p(mid, y - 0.115, 0.039),
              w.p(mid + 0.13, y, 0.038),
              w.p(mid, y + 0.13, 0.039),
              w.p(mid - 0.13, y, 0.038),
            ],
            w.normal,
            c.relief,
          );
          for (const y of [low + 1.0, high - 0.48])
            quad(out, 'timber', w, u + 0.01, u + 0.115, y, y + 0.13, 0.048, c.edge);
        }
      }
      if (lod > 1) {
        quad(out, 'timber', w, 0.016, w.length - 0.016, low + 0.19, low + 0.245, 0.044, c.beam);
        quad(out, 'timber', w, 0.016, w.length - 0.016, high - 0.15, high - 0.094, 0.048, c.beam);
      }
    }
  }
}

const upper = shape(1.26);
const wChain = [upper[0], upper[2], upper[3]];
const eChain = [upper[6], upper[5], upper[4]];
const lengths = (poly) => pairs(poly).map(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]));
const wLens = lengths(wChain),
  eLens = lengths(eChain);
const corner = (lens) => lens[0] / (lens[0] + lens[1]);
const along = (poly, lens, t) => {
  const pivot = corner(lens);
  return t <= pivot
    ? blend(poly[0], poly[1], t / pivot)
    : blend(poly[1], poly[2], (t - pivot) / (1 - pivot));
};
const eave = storeys[3];
const peak = 22.22;
const gableTop = 20.88;
const eaves = (t) => [along(wChain, wLens, t), along(eChain, eLens, t)];
const ridge = (t) => {
  const height =
    t <= 0.13
      ? mix(gableTop, peak, t / 0.13)
      : t > 0.86
        ? mix(peak, 20.38, (t - 0.86) / 0.14)
        : peak;
  return at(midpoint(...eaves(t)), height);
};
function roofPoint(side, t, q) {
  const high = ridge(t);
  const outside = at(eaves(t)[side], eave);
  const y =
    q <= 0.71 ? mix(high[1], eave + 1.56, q / 0.71) : mix(eave + 1.56, eave, (q - 0.71) / 0.29);
  const [x, , z] = blend(high, outside, q);
  return [x, y, z];
}

function gable(out, lod, rear) {
  const t = rear ? 1 : 0;
  const [a, b] = eaves(t);
  const w = edge(rear ? a : b, rear ? b : a, sign);
  const l = w.length;
  const y = ridge(t)[1];
  const outline = [
    [0, eave],
    [l, eave],
    [0.855 * l, eave + 1.56],
    [l * 0.5, y],
    [0.145 * l, eave + 1.56],
  ];
  face(
    out,
    'infill',
    outline.map(([x, y]) => w.p(x, y)),
    w.normal,
    rear ? c.falseWall : c.gable,
  );
  const beams = [
    [[0.5 * l, eave], [0.5 * l, y], 0.132],
    [[0.22 * l, eave], [0.5 * l, y], 0.107],
    [[0.78 * l, eave], [0.5 * l, y], 0.107],
    [[0.04 * l, eave], [0.5 * l, y - 0.55], 0.14],
    [[0.96 * l, eave], [0.5 * l, y - 0.55], 0.14],
  ];
  for (const [a, b, width] of beams) stripe(out, 'timber', w, a, b, width, 0.022, c.oak);
  if (rear) return;
  const braces = [
    [
      [0.12 * l, eave + 0.17],
      [0.3 * l, eave + 2.56],
    ],
    [
      [0.88 * l, eave + 0.17],
      [0.7 * l, eave + 2.56],
    ],
    [
      [0.29 * l, eave + 2.54],
      [0.41 * l, eave + 4.97],
    ],
    [
      [0.71 * l, eave + 2.54],
      [0.59 * l, eave + 4.97],
    ],
  ];
  for (const [a, b] of braces) stripe(out, 'timber', w, a, b, 0.12, 0.025, c.beam);
  for (const [height, width] of [
    [0.45, 0.79],
    [2.64, 0.61],
    [5.06, 0.36],
    [7.16, 0.13],
  ]) {
    const y0 = eave + height;
    const u = l * (0.5 - width * 0.5),
      v = l * (0.5 + width * 0.5);
    quad(out, 'timber', w, u, v, y0, y0 + 0.13, 0.027, c.beam);
    if (width === 0.79 || width === 0.13) continue;
    const span = l * width * 0.34;
    for (const dir of [-1, 1]) {
      const x = l * 0.5 + dir * span * 0.63;
      const depth = 0.055;
      const top = y0 + 0.94;
      quad(out, 'timber', w, x - span * 0.54, x + span * 0.54, y0 + 0.12, top + 0.1, depth, c.oak);
      leadedPanes(
        out,
        w,
        x - span * 0.41,
        x + span * 0.41,
        y0 + 0.18,
        top,
        depth + 0.012,
        lod,
        width === 0.61 ? 2 : 7,
      );
    }
  }
}

function dormer(out, t, q, width, height, lod, bay = false) {
  const p = roofPoint(0, t, q);
  const lead = roofPoint(0, t + 0.01, q);
  const e = edge([p[0], p[2]], [lead[0], lead[2]], sign);
  const bottom = p[1] - 0.45;
  const top = p[1] + height;
  const over = bay ? 0.67 : 0.22;
  const ath = (u, y, d) => e.p(u - width * 0.5, y, d);
  const a = ath(0, bottom, over),
    b = ath(width, bottom, over);
  const b1 = ath(width, top, over),
    a1 = ath(0, top, over);
  const back = bay ? -0.8 : -0.62;
  const a2 = ath(0, top, back),
    b2 = ath(width, top, back);
  face(out, 'infill', [a, b, b1, a1], e.normal, c.gable);
  face(
    out,
    'infill',
    [a, a1, a2, ath(0, bottom, back)],
    [p[0] - lead[0], 0, p[2] - lead[2]],
    c.gableLight,
  );
  face(
    out,
    'infill',
    [b, b1, b2, ath(width, bottom, back)],
    [lead[0] - p[0], 0, lead[2] - p[2]],
    c.gable,
  );
  const frame = { normal: e.normal, p: (u, y, d) => ath(u, y, over + d) };
  const y1 = p[1] + height * 0.13;
  for (let j = 0; j < (bay ? 2 : 1); j++) {
    const u = bay ? width * (0.06 + j * 0.47) : width * 0.16;
    const r = bay ? u + width * 0.41 : width * 0.84;
    quad(out, 'timber', frame, u - 0.025, r + 0.025, y1 - 0.05, top - 0.06, 0.019, c.oak);
    leadedPanes(out, frame, u, r, y1, top - 0.17, 0.028, lod, j + 2);
  }
  const eaves = [
    ath(-0.12, top, over + 0.14),
    ath(width + 0.12, top, over + 0.14),
    ath(width + 0.12, top, back - 0.15),
    ath(-0.12, top, back - 0.15),
  ];
  const crown = ath(width * 0.5, top + (bay ? 0.57 : 0.29), (over + back) * 0.5);
  for (const [a, b] of pairs(closed(eaves)))
    face(out, 'slate', [a, b, crown], [0, 1, 0], c.roofDark);
}

function roof(out, lod) {
  const spans = [0, 0.13, 0.86, 1, corner(wLens), corner(eLens)].sort((a, b) => a - b);
  for (const [a, b] of pairs(spans)) {
    for (const side of [0, 1]) {
      for (const [inner, outer] of [
        [0, 0.71],
        [0.71, 1],
      ]) {
        const p = roofPoint(side, a, inner),
          q = roofPoint(side, a, outer);
        const r = roofPoint(side, b, outer),
          s = roofPoint(side, b, inner);
        face(out, 'slate', [p, q, r], [0, 1, 0], side === 0 ? c.roof : c.roofLight);
        face(out, 'slate', [p, r, s], [0, 1, 0], side === 0 ? c.roof : c.roofLight);
      }
    }
    if (lod > 0) {
      const aTop = ridge(a),
        bTop = ridge(b);
      const p = (r, d) => [r[0] + d, r[1] + 0.038, r[2]];
      face(
        out,
        'slate',
        [p(aTop, -0.075), p(bTop, -0.075), p(bTop, 0.075), p(aTop, 0.075)],
        [0, 1, 0],
        c.roofDark,
      );
    }
  }
  gable(out, lod, false);
  gable(out, lod, true);
  dormer(out, 0.72, 0.64, 1.46, 1.34, lod, true);
  for (const [t, q, width] of [
    [0.2, 0.63, 0.77],
    [0.42, 0.64, 0.8],
    [0.22, 0.34, 0.64],
    [0.43, 0.32, 0.62],
  ])
    dormer(out, t, q, width, 0.72, lod);
  const [x, y, z] = ridge(0);
  const ring = [
    [x - 0.08, y, z - 0.08],
    [x + 0.08, y, z - 0.08],
    [x + 0.08, y, z + 0.08],
    [x - 0.08, y, z + 0.08],
  ];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    face(
      out,
      'copper',
      [a, b, [x, y + 0.87, z]],
      [a[0] + b[0] - 2 * x, 0, a[2] + b[2] - 2 * z],
      c.copper,
    );
  }
}

function build(out, lod) {
  baseMasonry(out, lod);
  timberStoreys(out, lod);
  roof(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
