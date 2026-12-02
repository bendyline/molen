import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import mapped from '../native-map.json' with { type: 'json' };

export const surfaces = {
  earth: { slot: 'wall', graph: 'earth_rammed', roughness: 0.96 },
  sandstone: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.91 },
  ornament: { slot: 'wall', graph: 'tile_mosaic', roughness: 0.88 },
  glaze: { slot: 'trim', graph: 'tile_glazed', roughness: 0.87 },
  marble: { slot: 'foundation', graph: 'stone_marble', roughness: 0.88 },
  doors: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.87 },
};

const [sand, masonry, rim, grass, green, cream, nut, wood, marble, glazeField] = [
  'd0af87',
  'bc9575',
  'ddbb90',
  '8e936e',
  '60816b',
  'e3ce9b',
  '785d4e',
  '845a39',
  'e0d8c4',
  'a7a17a',
].map((hex) => rgb(hex));
const outline = outwardRing(mapped.entries[0].ring);
const points = mapped.entries[0].ring;
const front = wallFace(points[14], points[13]);
const span = front.length;
const at = (F, u, d) => F.P(u, 0, d).filter((_, i) => i !== 1);
const behind = (point) =>
  point.reduce((sum, value, i) => sum + (value - front.origin[i]) * front.normal[i], 0);

function rearRange(out) {
  const line = -3.56;
  const interior = [];
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    const d = behind(a),
      end = behind(b);
    if (d <= line) interior.push(a);
    if (d < line !== end < line)
      interior.push(a.map((x, j) => x + ((b[j] - x) * (line - d)) / (end - d)));
  }
  extrude(withFootprintCaps(out), 'earth', interior, -4, 11.95, masonry, {
    topSlot: 'sandstone',
    topColor: sand,
  });
  return interior;
}

function archProfile(center, half, spring, crest, lod) {
  return pointedArch(half, crest - spring, lod < 2 ? 4 : 8).map(([u, y]) => [
    center + u,
    spring + y,
  ]);
}

function archWall(
  out,
  F,
  { lo, hi, low = -1.6, top, center, half, spring, crest, back, face },
  lod,
) {
  const pts = archProfile(center, half, spring, crest, lod);
  fbox(out, 'sandstone', F, lo, center - half, low, top, back, face, sand);
  fbox(out, 'sandstone', F, center + half, hi, low, top, back, face, sand);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, ay] = pts[i],
      [b, by] = pts[i + 1];
    quad4(
      out,
      'sandstone',
      F.P(a, ay, face),
      F.P(b, by, face),
      F.P(b, top, face),
      F.P(a, top, face),
      sand,
    );
    quad4(
      out,
      'sandstone',
      F.P(b, by, back),
      F.P(a, ay, back),
      F.P(a, top, back),
      F.P(b, top, back),
      sand,
    );
    quad4(
      out,
      'sandstone',
      F.P(a, ay, back),
      F.P(b, by, back),
      F.P(b, by, face),
      F.P(a, ay, face),
      rim,
    );
  }
  quad4(
    out,
    'sandstone',
    F.P(center - half, top, face),
    F.P(center + half, top, face),
    F.P(center + half, top, back),
    F.P(center - half, top, back),
    sand,
  );
}

function archivolt(out, F, u, spring, half, crest, depth, lod, thickness) {
  const inner = archProfile(u, half, spring, crest, lod);
  const outer = archProfile(u, half + thickness, spring, crest + thickness, lod);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, b] = [inner[i], inner[i + 1]],
      [c, d] = [outer[i + 1], outer[i]];
    const tint = lod > 1 && i % 2 === 0 ? cream : rim;
    quad4(out, 'sandstone', ...[a, b, c, d].map(([x, y]) => F.P(x, y, depth)), tint);
    if (lod > 1) {
      const a2 = a.map((v, j) => v * 0.28 + d[j] * 0.72),
        b2 = b.map((v, j) => v * 0.28 + c[j] * 0.72);
      quad4(
        out,
        'glaze',
        ...[a2, b2, c, d].map(([x, y]) => F.P(x, y, depth + 0.019)),
        i % 2 === 0 ? green : cream,
      );
    }
  }
  for (const side of [-1, 1]) {
    const x = u + side * (half + thickness * 0.5);
    fbox(
      out,
      'sandstone',
      F,
      x - thickness * 0.5,
      x + thickness * 0.5,
      0,
      spring,
      depth - 0.12,
      depth,
      rim,
    );
  }
}

function field(out, F, x0, x1, y0, y1, depth, lod) {
  if (x1 - x0 < 0.3 || y1 - y0 < 0.3) return;
  fbox(out, 'ornament', F, x0, x1, y0, y1, depth - 0.02, depth, lod === 0 ? grass : glazeField);
  if (lod === 0) return;
  const step = lod === 1 ? 1.13 : lod === 2 ? 0.79 : 0.52;
  for (let row = 0, y = y0 + step * 0.6; y < y1 - step * 0.5; y += step, row++) {
    for (let x = x0 + step * (row % 2 === 0 ? 0.55 : 1.05); x < x1 - step * 0.43; x += step) {
      const w = step * 0.42,
        h = step * 0.54;
      quad4(
        out,
        'glaze',
        F.P(x - w, y, depth + 0.012),
        F.P(x, y - h, depth + 0.012),
        F.P(x + w, y, depth + 0.012),
        F.P(x, y + h, depth + 0.012),
        cream,
      );
      if (lod > 1)
        quad4(
          out,
          'glaze',
          F.P(x - w * 0.77, y, depth + 0.018),
          F.P(x, y - h * 0.74, depth + 0.018),
          F.P(x + w * 0.77, y, depth + 0.018),
          F.P(x, y + h * 0.74, depth + 0.018),
          green,
        );
    }
  }
}

function cornice(out, F, lo, hi, y, d, lod) {
  fbox(out, 'sandstone', F, lo - 0.07, hi + 0.07, y - 0.23, y + 0.08, d - 0.17, d + 0.17, rim);
  fbox(out, 'sandstone', F, lo - 0.19, hi + 0.19, y + 0.08, y + 0.3, d - 0.39, d + 0.31, sand);
  const n = Math.max(2, Math.ceil((hi - lo) / (lod === 0 ? 1.37 : 0.65)));
  const pitch = (hi - lo) / n;
  for (let i = 0; i < n; i++) {
    const x = lo + i * pitch;
    fbox(
      out,
      'glaze',
      F,
      x,
      x + pitch * 0.57,
      y + 0.29,
      y + 0.76,
      d - 0.27,
      d + 0.165,
      i % 3 === 0 ? green : grass,
    );
  }
  if (lod > 0) fbox(out, 'ornament', F, lo, hi, y - 0.88, y - 0.38, d - 0.024, d + 0.022, nut);
}

function column(out, F, u, d, h, lod) {
  const center = at(F, u, d);
  const sides = lod < 2 ? 8 : lod === 2 ? 12 : 16;
  lathe(
    out,
    'marble',
    center,
    [
      [0.06, 0.52, 0.52],
      [0.21, 0.52, 0.52],
      [0.34, 0.4, 0.4],
      [h - 0.58, 0.36, 0.36],
      [h - 0.38, 0.43, 0.43],
      [h - 0.28, 0.57, 0.57],
      [h, 0.6, 0.6],
    ],
    sides,
    marble,
  );
  fbox(out, 'sandstone', F, u - 0.51, u + 0.51, h - 0.012, h + 0.35, d - 0.54, d + 0.57, rim);
}

function portal(out, lod) {
  const middle = span * 0.5,
    half = 2.96,
    spring = 4.77,
    crest = 7.94,
    top = 13.8;
  archWall(
    out,
    front,
    { lo: 0, hi: span, top, center: middle, half, spring, crest, back: -3.6, face: 0 },
    lod,
  );
  const rearProfile = archProfile(middle, half, spring, crest, lod);
  const ring = [[middle - half, 0], [middle + half, 0], ...rearProfile.slice().reverse()];
  fan(
    out,
    'doors',
    ring.map(([u, y]) => front.P(u, y, -0.62)),
    wood,
  );
  if (lod > 0) {
    for (const dy of [1.12, 2.74, 4.42])
      fbox(
        out,
        'doors',
        front,
        middle - half + 0.05,
        middle + half - 0.05,
        dy,
        dy + 0.07,
        -0.64,
        -0.55,
        nut,
      );
    fbox(out, 'doors', front, middle - 0.046, middle + 0.046, 0, crest - 0.06, -0.62, -0.53, nut);
    for (const u of [middle - 0.26, middle + 0.26])
      fbox(out, 'glaze', front, u - 0.055, u + 0.055, 1.35, 1.64, -0.59, -0.47, nut);
  }
  archivolt(out, front, middle, spring, half, crest, 0.068, lod, 0.62);
  field(out, front, 0.35, middle - half - 1.5, 1.14, 11.8, 0.03, lod);
  field(out, front, middle + half + 1.5, span - 0.35, 1.14, 11.8, 0.03, lod);
  field(out, front, middle - half - 1.49, middle + half + 1.49, crest + 0.87, 11.81, 0.03, lod);
  const frameWidth = half + 1.14;
  if (lod > 0) {
    for (const u of [middle - frameWidth, middle + frameWidth])
      fbox(out, 'sandstone', front, u - 0.09, u + 0.09, 0.85, crest + 1.29, -0.02, 0.125, rim);
    fbox(
      out,
      'sandstone',
      front,
      middle - frameWidth,
      middle + frameWidth,
      crest + 1.21,
      crest + 1.37,
      -0.08,
      0.125,
      rim,
    );
  }
  cornice(out, front, 0, span, top, 0, lod);
}

function pavilion(out, left, lod) {
  const lo = left ? -7.89 : span + 0.34,
    hi = left ? -0.02 : 22.71;
  const proj = left ? 4.68 : 4.65;
  const mid = (lo + hi) * 0.5,
    top = 15.54;
  const towerFront = facade(at(front, lo, proj), front.along);
  const side = facade(
    at(front, left ? hi : lo, left ? proj : 0),
    left ? front.normal.map((x) => -x) : front.normal,
  );
  const width = hi - lo;
  fbox(out, 'sandstone', front, lo, hi, 7.09, top, -3.6, proj, sand);
  archWall(
    out,
    front,
    {
      lo,
      hi,
      top: 7.09,
      center: mid,
      half: 1.38,
      spring: 3.5,
      crest: 5.88,
      back: 2.98,
      face: proj,
    },
    lod,
  );
  archivolt(out, front, mid, 3.5, 1.38, 5.88, proj + 0.048, lod, 0.24);
  archWall(
    out,
    side,
    {
      lo: 0,
      hi: proj,
      top: 7.09,
      center: proj * 0.5,
      half: 1.29,
      spring: 3.49,
      crest: 5.61,
      back: -1.05,
      face: 0.022,
    },
    lod,
  );
  archivolt(out, side, proj * 0.5, 3.49, 1.29, 5.61, 0.07, lod, 0.19);
  fbox(out, 'earth', front, lo, hi, -1.4, 7.1, -3.6, -1.62, masonry);
  const corner = left ? lo + 0.27 : hi - 0.28;
  column(out, front, corner, proj + 0.3, 5.76, lod);
  fbox(
    out,
    'sandstone',
    front,
    corner - 0.31,
    corner + 0.31,
    5.78,
    top,
    proj - 0.01,
    proj + 0.53,
    rim,
  );
  field(out, towerFront, 0.52, width - 0.54, 7.54, top - 1.04, 0.038, lod);
  field(out, side, 0.43, proj - 0.49, 7.4, top - 1.04, 0.035, lod);
  if (lod > 1)
    for (const [F, a, b, d] of [
      [towerFront, 0.46, width - 0.48, 0.054],
      [side, 0.37, proj - 0.43, 0.051],
    ]) {
      for (const u of [a, b])
        fbox(out, 'sandstone', F, u - 0.043, u + 0.043, 7.47, top - 1.01, d - 0.06, d + 0.05, rim);
      for (const y of [7.47, top - 1.03])
        fbox(out, 'sandstone', F, a, b, y - 0.041, y + 0.041, d - 0.057, d + 0.048, rim);
    }
  cornice(out, front, lo, hi, top, proj, lod);
  cornice(out, side, 0, proj, top, 0.013, lod);
}

function build(out, lod) {
  const rear = rearRange(out);
  for (let i = 0; i < rear.length; i++) {
    const F = wallFace(rear[i], rear[(i + 1) % rear.length]);
    if (
      Math.abs(behind(F.origin) + 3.56) < 0.01 &&
      Math.abs(behind(rear[(i + 1) % rear.length]) + 3.56) < 0.01
    )
      continue;
    cornice(out, F, 0, F.length, 11.95, 0, lod);
    if (lod > 0 && F.length > 5.7) {
      const center = F.length * 0.51;
      opening(out, F, center, 3.2, 0.92, 2.01, {
        head: 'tudor',
        glassSlot: 'doors',
        frameSlot: 'sandstone',
        glass: nut,
        frame: sand,
        frameWidth: 0.13,
        d: 0.036,
      });
    }
  }
  portal(out, lod);
  pavilion(out, true, lod);
  pavilion(out, false, lod);
}

export function buildSkyline(out) {
  extrude(withFootprintCaps(out), 'earth', outline, -4, 11.95, masonry);
  for (const [lo, hi, top, d] of [
    [-7.89, -0.02, 15.54, 4.68],
    [0, span, 13.8, 0],
    [span + 0.34, 22.71, 15.54, 4.65],
  ]) {
    fbox(out, 'sandstone', front, lo, hi, 11.92, top, -3.52, d, sand);
    field(out, front, lo + 0.42, hi - 0.42, 7.92, top - 0.97, d + 0.023, 0);
    opening(out, front, (lo + hi) * 0.5, 0.05, d === 0 ? 5.92 : 2.76, d === 0 ? 7.9 : 5.85, {
      d: d + 0.04,
      head: 'pointed',
      glassSlot: 'doors',
      frameSlot: 'sandstone',
      glass: wood,
      frameWidth: 0,
      sill: false,
    });
    cornice(out, front, lo, hi, top, d, 0);
  }
}
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
