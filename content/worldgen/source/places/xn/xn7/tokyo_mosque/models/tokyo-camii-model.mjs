import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83, metallic: 0.12 },
  grille: { slot: 'trim', graph: 'metal_perforated_square', roughness: 0.87 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.67, metallic: 0.24 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.75 },
};
const color = {
  stone: rgb('c9c6b9'),
  marble: rgb('e1ddd2'),
  stripe: rgb('656762'),
  door: rgb('4c453a'),
  windows: rgb('575952'),
  roof: rgb('91999d'),
  seam: rgb('858d91'),
  gold: rgb('bba66d'),
  dark: rgb('464443'),
};
const y = (height) => site.grade + height;
const profile = (points) => points.map(([h, r]) => [y(h), r, r]);
const point = ([x, , z]) => [x, z];
const por = facade(site.porch.origin, site.porch.axis);

function leadDome(out, center, lower, radius, rise, level, main) {
  const radial = main ? [12, 16, 36, 48][level] : [6, 10, 24, 36][level];
  const rings = main ? [4, 5, 9, 13][level] : [2, 3, 6, 9][level];
  const shell = Array.from({ length: rings + 1 }, (_, i) => {
    const a = (Math.PI * i) / (rings * 2);
    return [lower + rise * Math.sin(a), i === rings ? 0 : radius * Math.cos(a)];
  });
  lathe(out, 'roof', center, profile(shell), radial, color.roof);
  if (level >= 2 && main) {
    const n = level === 2 ? 18 : 24;
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n;
      const seam = shell.map(([h, r]) => [
        center[0] + (r + 0.018) * Math.cos(a),
        y(h),
        center[1] + (r + 0.018) * Math.sin(a),
      ]);
      beamPath(out, 'roof', seam, 0.028, 0.032, color.seam);
    }
  }
}

function roofs(out, level) {
  const { center, height } = site.dome;
  const radial = [12, 20, 36, 48][level];
  const drumSide = 6.15;
  lathe(
    out,
    'stone',
    center,
    profile([
      [13.2, 6.02],
      [15.91, 6.06],
      [18.2, drumSide],
    ]),
    radial,
    color.stone,
  );
  if (level) {
    lathe(
      out,
      'marble',
      center,
      profile([
        [15.72, 6.08],
        [15.96, 6.2],
        [16.12, 6.2],
        [16.23, 6.1],
      ]),
      radial,
      color.marble,
    );
    lathe(
      out,
      'marble',
      center,
      profile([
        [18.08, 6.17],
        [18.26, 6.29],
        [18.42, 6.24],
      ]),
      radial,
      color.marble,
    );
    for (let i = 0; level >= 2 && i < 12; i++) {
      const a = ((i + 0.5) * 2 * Math.PI) / 12;
      const n = [Math.cos(a), Math.sin(a)];
      const F = facade(
        center.map((x, i) => x + n[i] * 6.105),
        [n[1], -n[0]],
      );
      opening(out, F, 0, y(16.4), 0.69, 1.32, {
        head: 'round',
        glassSlot: level >= 2 ? 'grille' : 'shadow',
        frameSlot: 'marble',
        glass: color.windows,
        frame: color.marble,
        frameWidth: 0.08,
        frameDepth: 0.035,
        steps: 6,
      });
    }
  }
  leadDome(out, center, 18.22, 6.12, height - 18.22, level, true);
  lathe(
    out,
    'gold',
    center,
    profile([
      [height - 0.1, 0.12],
      [height + 0.28, 0.095],
      [height + 0.56, 0.041],
      [height + 0.67, 0],
    ]),
    level >= 2 ? 10 : 6,
    color.gold,
  );
  for (let i = 0; i < 6; i++) {
    const a = 0.27 + (Math.PI * i) / 3;
    const radius = i % 3 === 0 ? 3.51 : 3.0;
    const P = [center[0] + 5.59 * Math.cos(a), center[1] + 5.59 * Math.sin(a)];
    const ym = i % 3 === 0 ? 12.75 : 12.43;
    if (level)
      lathe(
        out,
        'marble',
        P,
        profile([
          [ym - 0.26, radius],
          [ym, radius + 0.075],
        ]),
        level >= 2 ? 24 : 12,
        color.marble,
      );
    leadDome(out, P, ym, radius, 3.38, level, false);
  }
}

function minaret(out, level) {
  const { center, ring, height } = site.minaret;
  const radial = [8, 12, 20, 32][level];
  extrude(out, 'stone', ring, site.foundation, y(10.27), color.stone);
  const shaft = [
    [10.21, 1.43],
    [10.7, 1.21],
    [11.35, 0.84],
    [12.0, 0.74],
    [27.18, 0.685],
    [27.36, 0.85],
    [27.64, 1.01],
    [27.92, 1.21],
    [28.29, 1.43],
    [28.46, 1.61],
    [28.58, 1.63],
    [29.26, 1.57],
    [29.39, 1.51],
    [29.42, 0.63],
    [36.36, 0.57],
    [36.98, 0.63],
  ];
  const far = [shaft[0], shaft[3], shaft[4], shaft[8], shaft[11], shaft[13], shaft.at(-1)];
  lathe(out, 'marble', center, profile(level ? shaft : far), radial, color.marble);
  lathe(
    out,
    'roof',
    center,
    profile([
      [36.9, 0.65],
      [37.61, 0.58],
      [39.51, 0.305],
      [height - 0.12, 0.037],
      [height, 0],
    ]),
    radial,
    color.roof,
  );
  if (level >= 2) {
    const n = level === 2 ? 16 : 28;
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n;
      const local = facade(
        [center[0] + 1.57 * Math.cos(a), center[1] + 1.57 * Math.sin(a)],
        [Math.sin(a), -Math.cos(a)],
      );
      fbox(out, 'marble', local, -0.075, 0.075, y(28.57), y(29.3), 0, 0.095, color.marble);
      fbox(out, 'gold', local, -0.038, 0.038, y(28.8), y(28.92), 0.084, 0.112, color.gold);
    }
  }
}

function ribbedArch(out, F, center, width, floor, level, depth) {
  const n = [3, 6, 12, 18][level];
  const spring = floor + 2.31;
  const points = Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / n);
    return [Math.cos(a), Math.sin(a) * (1 - 0.19 * Math.abs(Math.cos(a)))];
  });
  function at([u, v], outer, z) {
    return F.P(center + u * (width + outer), spring + v * (1.49 + outer), z);
  }
  for (let i = 0; i < n; i++) {
    const a = points[i],
      b = points[i + 1];
    const shade = i % 2 === 0 ? color.marble : color.stripe;
    quad4(
      out,
      'marble',
      at(a, 0, 0.11),
      at(b, 0, 0.11),
      at(b, 0.21, 0.11),
      at(a, 0.21, 0.11),
      shade,
    );
    quad4(
      out,
      'marble',
      at(b, 0, -0.36),
      at(a, 0, -0.36),
      at(a, 0.21, -0.36),
      at(b, 0.21, -0.36),
      shade,
    );
    quad4(out, 'marble', at(a, 0, -0.36), at(b, 0, -0.36), at(b, 0, 0.11), at(a, 0, 0.11), shade);
    const top = (v) => F.P(center + v[0] * (width + 0.21), floor + 4.39, 0.09);
    quad4(out, 'stone', at(a, 0.21, 0.09), at(b, 0.21, 0.09), top(b), top(a), color.stone);
  }
  const gap = site.porchWidth / 6 - width;
  const foot = (u) => point(F.P(u, 0, -0.11));
  lathe(
    out,
    'marble',
    foot(center - width - gap),
    [
      [floor, 0.29],
      [floor + 0.15, 0.25],
      [floor + 0.2, 0.16],
      [spring - 0.26, 0.15],
      [spring - 0.17, 0.23],
      [spring, 0.22],
    ]
      .filter((_, i) => level || i === 0 || i === 2 || i === 5)
      .map(([h, r]) => [h, r, r]),
    level >= 2 ? 12 : 6,
    color.marble,
  );
  if (depth) {
    fbox(
      out,
      'stone',
      F,
      center + width + 0.13,
      center + width + 0.39,
      floor,
      floor + 4.34,
      -depth,
      -0.3,
      color.stone,
    );
  }
}

function portico(out, level) {
  const W = site.porchWidth * 0.5,
    D = site.porchDepth,
    floor = y(site.porchFloor);
  fbox(out, 'stone', por, -W - 0.19, W + 0.19, y(3.62), floor, -D - 0.37, 0.47, color.stone);
  fbox(
    out,
    'stone',
    por,
    -W - 0.15,
    W + 0.15,
    floor + 4.38,
    floor + 4.65,
    -D - 0.32,
    0.43,
    color.stone,
  );
  fbox(
    out,
    'roof',
    por,
    -W - 0.2,
    W + 0.2,
    floor + 4.63,
    floor + 4.82,
    -D - 0.37,
    0.49,
    color.roof,
  );
  fbox(out, 'stone', por, -W, W, floor - 0.06, floor + 4.41, -D - 0.53, -D - 0.28, color.stone);
  for (const k of [-1, 0, 1]) {
    const s = (W * k * 2) / 3;
    ribbedArch(out, por, s, W / 3 - 0.215, floor, level, k === 1 ? D : 0);
    if (!level) continue;
    const inner = facade(point(por.P(0, 0, -D - 0.255)), por.along);
    opening(out, inner, s, floor + 0.18, k === 0 ? 1.4 : 0.83, 2.52, {
      head: 'pointed',
      glassSlot: 'shadow',
      frameSlot: 'marble',
      frame: color.marble,
      glass: k === 0 ? color.door : color.windows,
      frameWidth: 0.13,
    });
  }
  if (!level) return;
  const signHeight = y(2.84);
  const entry = wallFace(site.outline[9], site.outline[10]);
  const mid = entry.length / 2;
  opening(out, entry, mid, y(0.24), 1.43, 2.27, {
    head: 'pointed',
    glassSlot: 'shadow',
    frameSlot: 'marble',
    glass: color.door,
    frame: color.stripe,
    frameWidth: 0.195,
    frameDepth: 0.12,
    sill: false,
    steps: level >= 2 ? 12 : 5,
  });
  fbox(
    out,
    'shadow',
    entry,
    0.034,
    entry.length - 0.034,
    signHeight - 0.24,
    signHeight + 0.21,
    0.027,
    0.081,
    color.dark,
  );
  for (const dy of [-0.183, 0.12])
    fbox(
      out,
      'gold',
      entry,
      0.099,
      entry.length - 0.099,
      signHeight + dy,
      signHeight + dy + 0.027,
      0.076,
      0.105,
      color.gold,
    );
  if (level >= 2) {
    for (let i = -5; i <= 5; i++) {
      const x = mid + i * 0.144;
      fbox(
        out,
        'gold',
        entry,
        x - 0.034,
        x + 0.034,
        signHeight - 0.11,
        signHeight + 0.058,
        0.078,
        0.1,
        color.gold,
      );
    }
  }
}

function hallWalls(out, level) {
  extrude(out, 'stone', site.outline, site.foundation, y(4.08), color.stone);
  extrude(out, 'stone', site.upper, y(4.08), y(13.36), color.stone);
  if (!level) return;
  ribbon(out, 'marble', site.upper, y(12.94), y(13.25), color.marble, { offset: 0.18 });
  const ring = outwardRing(site.upper);
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    if (F.length < 5) continue;
    const h = F.length > 9 ? 6.72 : 4.18;
    const w = Math.min(F.length - 1.8, 7.64);
    opening(out, F, F.length / 2, y(4.92), w, h, {
      head: 'pointed',
      glassSlot: 'stone',
      frameSlot: 'marble',
      glass: color.stone,
      frame: color.marble,
      frameWidth: 0.255,
      frameDepth: 0.41,
      sill: false,
      steps: level >= 2 ? 12 : 6,
    });
    for (const u of level >= 2 ? [-0.241, 0, 0.241] : [0]) {
      const W = facade(point(F.P(0, 0, 0.108)), F.along);
      opening(out, W, F.length * 0.5 + w * u, y(6.28), 0.77, u === 0 ? 2.96 : 2.11, {
        head: 'pointed',
        glassSlot: level >= 2 ? 'grille' : 'shadow',
        frameSlot: 'marble',
        glass: color.windows,
        frame: color.marble,
        frameWidth: 0.1,
        frameDepth: 0.085,
        steps: level >= 2 ? 10 : 4,
      });
    }
  }
}

function build(mesh, level) {
  const out = withFootprintCaps(mesh);
  hallWalls(out, level);
  roofs(out, level);
  minaret(out, level);
  portico(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
