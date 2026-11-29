import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  clapboard: { slot: 'wall', graph: 'wood_painted_lap', roughness: 0.93 },
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.94 },
  footing: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.89 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.68 },
  door: { slot: 'trim', graph: 'wood_plain', roughness: 0.89 },
};
const C = {
  ashlar: rgb('c2baa8'),
  clapboard: rgb('d5c39f'),
  plaster: rgb('b9a884'),
  footing: rgb('a49e90'),
  trim: rgb('d5c8b0'),
  wood: rgb('ded5be'),
  copper: rgb('828477'),
  tile: rgb('945e49'),
  glass: rgb('4c5d60'),
  door: rgb('6d503b'),
  pale: rgb('e4dac2'),
  shadow: rgb('918a7d'),
  red: rgb('8d6252'),
  slate: rgb('777b70'),
};
const srcFrame = ({ frame }) => facade(frame.origin, frame.axis);
const xy = (F, u, d) => {
  const [x, , z] = F.P(u, 0, d);
  return [x, z];
};
const ringFaces = (r) => outwardRing(r).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
function simplify(r, t = 0.13) {
  return r.filter(([x, z], i) => {
    const [a, b] = r.at(i - 1),
      [c, d] = r[(i + 1) % r.length];
    return Math.abs((x - a) * (d - b) - (z - b) * (c - a)) > t * Math.hypot(c - a, d - b);
  });
}
const rect = (F, a, b, c, d) => [xy(F, a, c), xy(F, b, c), xy(F, b, d), xy(F, a, d)];
const box = (out, slot, F, a, b, y, z, d, e, color = C[slot]) =>
  fbox(out, slot, F, a, b, y, z, d, e, color);
function trim(out, slot, F, y, z, depth, color = C[slot]) {
  const P = (u, h) => F.P(u, h, depth * 0.45);
  quad4(out, slot, P(0, y), P(F.length, y), P(F.length, z), P(0, z), color);
}
function panel(out, S, u, y, w, h, level, { arch = false, door = false, timber = false } = {}) {
  const slot = door ? 'door' : 'glass',
    edge = timber ? 'wood' : 'trim';
  const P = (a, b, depth = 0.051) => S.P(u + a, y + b, depth),
    r = w * 0.5;
  const archLine = arch
    ? roundArch(r, [3, 5, 6, 8][level])
    : [
        [-r, 0],
        [r, 0],
      ];
  const spring = h - (arch ? r : 0),
    crown = archLine.map(([x, z]) => [x, z + spring]);
  const outline = [
    P(-r, 0),
    P(r, 0),
    ...crown
      .slice()
      .reverse()
      .map(([x, z]) => P(x, z)),
  ];
  fan(out, slot, outline, C[slot]);
  if (level < 2) return;
  const band = (a, b, k, l) =>
    quad4(out, edge, P(a, b, 0.078), P(k, b, 0.078), P(k, l, 0.078), P(a, l, 0.078), C[edge]);
  const border = timber ? 0.079 : 0.1;
  band(-r - border, 0, -r, spring);
  band(r, 0, r + border, spring);
  for (let i = 0; i < crown.length - 1; i++) {
    const [a, b] = crown[i],
      [x, z] = crown[i + 1],
      k = arch ? (r + border) / r : 1;
    const Q = (p, h) => P(p, h, 0.078);
    quad4(
      out,
      edge,
      Q(a, b),
      Q(x, z),
      Q(x * k, spring + (z - spring) * k + (arch ? 0 : border)),
      Q(a * k, spring + (b - spring) * k + (arch ? 0 : border)),
      C[edge],
    );
  }
  if (!door) {
    band(-r - border, -0.095, r + border, 0);
    band(-0.041, 0.019, 0.041, h - 0.11);
    if (level === 3 && timber) band(-r, h * 0.57, r, h * 0.57 + 0.058);
  }
}
function hip(out, F, a, b, c, d, y, top, slot, color = C[slot]) {
  const k = Math.min((d - c) * 0.46, (b - a) * 0.28),
    v = (c + d) * 0.5;
  const A = F.P(a, y, c),
    B = F.P(b, y, c),
    D = F.P(a, y, d),
    E = F.P(b, y, d),
    L = F.P(a + k, top, v),
    R = F.P(b - k, top, v);
  quad4(out, slot, B, A, L, R, color);
  tri(out, slot, E, B, R, color);
  quad4(out, slot, D, E, R, L, color);
  tri(out, slot, A, D, L, color);
}
function stair(out, F, u, y, d, width, height, level) {
  const n = [1, 5, 7, 8][level];
  for (let i = 0; i < n; i++) {
    const h = ((i + 1) * height) / n,
      dep = level === 0 ? 1.39 : (n - i) * 0.31;
    box(
      out,
      'footing',
      F,
      u - width * 0.5,
      u + width * 0.5,
      y - 0.14,
      y + (level === 0 ? h * 0.55 : h),
      d - 0.14,
      d + dep,
      C.footing,
    );
  }
  if (level >= 1)
    for (const dir of [-1, 1]) {
      const a = u + dir * (width * 0.5 + 0.08);
      box(out, 'trim', F, a - 0.125, a + 0.125, y - 0.08, y + 0.67, d - 0.045, d + n * 0.31 + 0.05);
    }
}

function grandMabeyn(out, level) {
  const p = site.mabeyn,
    F = srcFrame(p),
    g = p.grade;
  const outline = level === 0 ? simplify(p.outline) : p.outline;
  if (level !== 0)
    extrude(out, 'footing', outline, p.foundation, g + 2.7, C.footing, { top: false });
  extrude(out, 'ashlar', outline, level === 0 ? p.foundation : g + 2.7, g + 13.21, C.ashlar, {
    topSlot: 'copper',
    topColor: C.copper,
  });
  hip(out, F, 0.22, 38.05, 0.18, 22.39, g + 13.17, g + 15.27, 'copper');
  const entry = facade(xy(F, 0, 22.606), F.along);
  for (const S of ringFaces(outline)) {
    if (S.length < 4.15) continue;
    if (level >= 1) {
      trim(out, 'trim', S, g + 2.5, g + 2.76, 0.147);
      trim(out, 'trim', S, g + 7.56, g + 7.82, 0.174);
      trim(out, 'trim', S, g + 12.72, g + 13.02, 0.211, C.pale);
      trim(out, 'trim', S, g + 13.02, g + 13.41, 0.315, C.pale);
    }
    const n = Math.max(1, Math.round(S.length / (level === 0 ? 4.75 : 3.72)));
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * S.length) / n;
      if (level >= 1) panel(out, S, u, g + 3.38, 1.44, 3.11, Math.min(level, 2), { arch: true });
      panel(out, S, u, g + 8.77, 1.52, 3.02, level, { arch: true });
      if (level >= 1) panel(out, S, u, g + 0.5, 1.03, 1.43, Math.min(level, 1));
      if (level >= 2) {
        const a = (j * S.length) / n + 0.08;
        box(out, 'trim', S, a - 0.185, a + 0.185, g + 2.76, g + 12.61, -0.048, 0.124);
        for (const h of [3.14, 7.81, 8.18, 12.38])
          box(out, 'trim', S, a - 0.285, a + 0.285, g + h, g + h + 0.19, -0.038, 0.195);
      }
    }
  }
  // Double approach stair in front of the central garden entrance.
  box(out, 'trim', entry, 17.02, 22.2, g - 0.37, g + 3.37, -0.06, 1.78);
  panel(out, entry, 19.62, g + 3.35, 2.37, 3.73, level, { arch: true, door: true });
  const portal = facade(xy(F, 0, 24.389), F.along);
  panel(out, portal, 19.62, g + 0.06, 1.35, 2.43, level, { arch: true, door: true });
  for (const z of [16.96, 22.3]) {
    stair(out, entry, z, g - 0.04, 1.71, 1.85, 3.4, level);
    if (level >= 2) box(out, 'trim', entry, z - 0.89, z + 0.9, g + 3.43, g + 3.66, 1.3, 1.94);
  }
  if (level >= 1)
    for (const [u, d] of [
      [4.25, 3.34],
      [34.4, 3.34],
      [7.65, 18.4],
      [31.4, 18.4],
    ])
      box(out, 'trim', F, u - 0.43, u + 0.43, g + 14.12, g + 15.55, d - 0.424, d + 0.424);
}

function chalet(out, level) {
  const p = site.chalet,
    F = srcFrame(p),
    g = p.grade;
  for (const { polygons, grade, foot, eave } of p.blocks)
    for (const [original, ...holes] of polygons) {
      const outline = level === 0 ? simplify(original) : original;
      const basetop = grade + 2.08;
      if (level !== 0)
        extrude(out, 'footing', outline, foot, basetop, C.footing, { holes, top: false });
      extrude(out, 'clapboard', outline, level === 0 ? foot : basetop, grade + eave, C.clapboard, {
        holes,
        topSlot: 'tile',
        topColor: C.tile,
      });
      for (const S of ringFaces(outline)) {
        if (S.length < (level === 0 ? 6.1 : 4.12)) continue;
        const n = Math.max(1, Math.round(S.length / (level === 0 ? 6.1 : 3.65)));
        if (level >= 1) {
          trim(out, 'wood', S, grade + 2.06, grade + 2.39, 0.186);
          trim(out, 'wood', S, grade + 6.44, grade + 6.72, 0.197);
          trim(out, 'wood', S, grade + eave - 0.16, grade + eave + 0.21, 0.281, C.pale);
        }
        for (let j = 0; j < n; j++) {
          const u = ((j + 0.5) * S.length) / n;
          if (level >= 1)
            panel(out, S, u, grade + 3.14, 1.42, 2.76, Math.min(level, 2), { timber: true });
          panel(out, S, u, grade + 7.4, 1.63, 3.17, level, { arch: true, timber: true });
          if (level >= 2 && j % 2 === 0) {
            const a = (j * S.length) / n + 0.12;
            box(
              out,
              'wood',
              S,
              a - 0.115,
              a + 0.115,
              grade + 2.43,
              grade + eave - 0.16,
              -0.056,
              0.153,
            );
            if (level >= 3) {
              box(out, 'wood', S, u - 1.015, u + 1.015, grade + 6.98, grade + 7.17, -0.016, 0.242);
              box(
                out,
                'wood',
                S,
                u - 0.95,
                u + 0.95,
                grade + 5.97,
                grade + 6.09,
                0.01,
                0.122,
                C.pale,
              );
            }
          }
        }
      }
    }
  const tops = p.blocks.map((b) => b.grade + b.eave);
  for (const [a, b, c, d, height, k] of [
    [0.12, 26.47, 0.11, 14.19, tops[0], 3.48],
    [26.39, 78.2, 0.16, 14.19, tops[1], 3.02],
    [78.33, 141.15, -4.21, 18.18, tops[2], 3.28],
    [7.17, 19.75, -16.58, 1.16, tops[0], 3.04],
    [141.06, 147.02, 3.12, 22.17, tops[2], 2.24],
  ])
    hip(out, F, a, b, c, d, height, height + k, 'tile');
  for (const [u, near, far, w, h] of [
    [19.45, 17.37, 5.52, 14.22, tops[0]],
    [46.47, 16.1, 5.81, 20.98, tops[1]],
    [97.27, 21.39, 10.8, 11.99, tops[2]],
    [128.88, 21.58, 13.07, 26.29, tops[2]],
  ]) {
    gableRoof(out, 'tile', xy(F, u, near), xy(F, u, far), w, h, h + 2.84, C.tile, {
      overhang: 0.47,
      endSlot: 'wood',
      endColor: C.pale,
    });
    const edge = facade(xy(F, 0, near), F.along);
    box(out, 'wood', edge, u - w * 0.5 - 0.35, u + w * 0.5 + 0.35, h - 0.22, h + 0.07, -0.21, 0.29);
    if (level >= 1) {
      const r = w * 0.5;
      for (const [d, low, high] of [
        [0, 0.1, 1.97],
        [-0.33 * r, 0.04, 1.47],
        [0.33 * r, 0.04, 1.47],
      ])
        box(
          out,
          'wood',
          edge,
          u + d - 0.054,
          u + d + 0.054,
          h + low,
          h + high,
          0.004,
          0.084,
          C.shadow,
        );
    }
  }
  for (const [u, d, k] of [
    [19.44, 17.4, 0],
    [46.31, 16.1, 1],
    [97.27, 21.44, 2],
  ]) {
    if (level === 0 && k !== 1) continue;
    const gg = p.blocks[k].grade,
      S = facade(xy(F, 0, d), F.along);
    stair(out, S, u, gg + 0.06, 0.01, 3.25, 2.32, level);
    panel(out, S, u, gg + 2.36, 1.31, 3.74, level, { door: true, timber: true });
  }
  if (level >= 2) {
    const p0 = facade(xy(F, 0, 20.5), F.along);
    for (const u of [91.45, 96.7, 101.17])
      box(out, 'wood', p0, u - 0.082, u + 0.082, g + 8.11, g + 12.29, -0.01, 0.18, C.pale);
  }
}

function hall(out, p, level, grade, eave, outline, wall) {
  const F = srcFrame(p),
    rr = level === 0 ? simplify(outline) : outline;
  extrude(out, wall, rr, p.foundation, grade + eave, C[wall], {
    topSlot: 'tile',
    topColor: C.tile,
  });
  const uv = rr.map(([x, z]) =>
    [F.along, F.normal].map(([a, b]) => (x - p.frame.origin[0]) * a + (z - p.frame.origin[1]) * b),
  );
  const sp = (k) => [Math.min(...uv.map((p) => p[k])), Math.max(...uv.map((p) => p[k]))];
  const [[a, b], [c, d]] = [sp(0), sp(1)],
    l = Math.max(0.2, (d - c) * 0.18);
  hip(
    out,
    F,
    a + 0.13,
    b - 0.13,
    c + l,
    d - l,
    grade + eave,
    grade + eave + Math.min(2.8, (d - c) * 0.21),
    'tile',
  );
  for (const S of ringFaces(rr)) {
    if (S.length < 5) continue;
    if (level >= 1) trim(out, 'trim', S, grade + eave - 0.26, grade + eave + 0.01, 0.159);
    const n = Math.max(1, Math.floor(S.length / (level === 0 ? 8.75 : 4.05)));
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * S.length) / n;
      panel(out, S, u, grade + 1.12, 1.12, Math.min(2.62, eave * 0.38), Math.min(level, 2), {
        arch: level >= 1,
      });
      if (level >= 1 && eave > 6.1) panel(out, S, u, grade + 4.18, 1.18, 2.08, Math.min(level, 2));
    }
  }
}
function build(sink, level) {
  const out = withFootprintCaps(sink);
  grandMabeyn(out, level);
  chalet(out, level);
  const p = site.administration;
  for (const b of p.blocks)
    for (const [r] of b.polygons) hall(out, p, level, b.grade, 6.71, r, 'plaster');
  for (const [i, theatre] of site.theatreParts.entries())
    hall(
      out,
      theatre,
      level,
      theatre.grade,
      [8.83, 7.3, 4.68, 6.08][i],
      theatre.outline,
      'plaster',
    );
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

