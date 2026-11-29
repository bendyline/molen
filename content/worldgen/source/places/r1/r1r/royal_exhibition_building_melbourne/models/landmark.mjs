import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { loft } from '../../../../../structure-catalog/surveyed-church-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.34, metallic: 0.05 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.67 },
};

const cream = rgb('e7dfcd');
const trim = rgb('e9e3d5');
const shade = rgb('c0bcb0');
const hallRoof = rgb('839198');
const domeRoof = rgb('7e858e');
const glass = rgb('546467');
const door = rgb('456456');
const patina = rgb('859085');
const gold = rgb('b6a16a');

function point(u, v) {
  const { u: a, v: b } = site.frame;
  return [u * a[0] + v * b[0], u * a[1] + v * b[1]];
}

function rect(u0, u1, v0, v1) {
  return outwardRing([point(u0, v0), point(u0, v1), point(u1, v1), point(u1, v0)]);
}

const atHeight = ([x, z], y) => [x, y, z];

function sash(out, face, at, y, w, h, level, options = {}) {
  const tone = options.tone ?? glass;
  if (level < 3) {
    const half = w / 2;
    const arched = options.head === 'round';
    const head = arched
      ? roundArch(half, 5)
      : [
          [-half, 0],
          [half, 0],
        ];
    const spring = h - (arched ? half : 0);
    const shape = [[-half, 0], [half, 0], ...head.toReversed().map(([u, dy]) => [u, spring + dy])];
    fan(
      out,
      'glass',
      shape.map(([u, dy]) => face.P(at + u, y + dy, 0.037)),
      tone,
    );
    if (level === 2)
      fbox(
        out,
        'trim',
        face,
        at - half - 0.07,
        at + half + 0.07,
        y - 0.12,
        y - 0.046,
        0.01,
        0.14,
        trim,
      );
    return;
  }
  opening(out, face, at, y, w, h, {
    head: options.head ?? 'flat',
    glassSlot: 'glass',
    glass: tone,
    frame: trim,
    frameWidth: level >= 2 ? 0.14 : 0.085,
    frameDepth: level >= 2 ? 0.27 : 0.13,
    sill: options.sill ?? level > 1,
    mullions: level >= 2 ? (options.mullions ?? 1) : 0,
    transoms: level >= 2 && w > 2.0 ? 1 : 0,
  });
}

function cornices(out, ring, y, tone = trim) {
  extrude(out, 'trim', ring, y - 0.32, y, tone, { bottom: true });
}

function galleryFront(out, face, level) {
  const n = Math.max(3, Math.round(face.length / 5.4));
  const bay = face.length / n;
  fbox(out, 'trim', face, 0, face.length, 11.31, 11.62, 0, 0.31, trim);
  fbox(out, 'trim', face, 0, face.length, 13.08, 13.42, 0, 0.36, trim);
  if (!level) return;
  for (let i = 0; i < n; i++) {
    const center = (i + 0.5) * bay;
    sash(out, face, center, 0.62, Math.min(2.64, bay * 0.67), 3.1, level, { tone: door });
    sash(out, face, center, 6.18, Math.min(2.95, bay * 0.74), 3.5, level, {
      head: level >= 2 ? 'round' : 'flat',
      mullions: 2,
    });
    if (level >= 2) {
      const l = i * bay + 0.11;
      fbox(out, 'trim', face, l, l + 0.26, 0.3, 12.74, 0.01, 0.27, shade);
      fbox(out, 'trim', face, l - 0.12, l + 0.38, 12.45, 12.74, 0.13, 0.36, trim);
      if (level === 3)
        fbox(out, 'wall', face, center - 1.04, center + 1.04, 4.24, 4.92, 0.021, 0.125, shade);
    }
  }
}

function clerestory(out, face, level) {
  if (!level) return;
  const n = Math.max(5, Math.round(face.length / (level === 1 ? 3.15 : 1.8)));
  const bay = face.length / n;
  for (let i = 0; i < n; i++)
    sash(out, face, (i + 0.5) * bay, 14.52, bay * 0.59, 2.78, level, { mullions: 0 });
  fbox(out, 'trim', face, 0, face.length, 17.55, 17.91, 0, 0.34, trim);
}

function sideRoofs(out) {
  for (const [outer, inner] of [
    [25.32, 10.7],
    [-25.22, -10.7],
  ]) {
    const ring = outwardRing([
      point(-76.9, outer),
      point(76.9, outer),
      point(76.9, inner),
      point(-76.9, inner),
    ]);
    const sloped = ring.map((p) =>
      atHeight(p, Math.abs(p[0] * site.frame.v[0] + p[1] * site.frame.v[1]) > 20 ? 13.42 : 16.04),
    );
    quad4(out, 'roof', sloped[0], sloped[1], sloped[2], sloped[3], hallRoof);
  }
}

function portal(out, center, along, level, compact = false) {
  const face = facade(center, along);
  const span = compact ? 14.78 : 21.86;
  const half = span / 2;
  const gable = compact ? 17.1 : 21.18;
  const shoulder = gable - 4.1;
  const d = compact ? 5.05 : 7.95;
  fbox(out, 'wall', face, -half, half, -0.42, shoulder, -d, 0, cream, { bottom: true });
  const footing = [face.P(-half, shoulder), face.P(half, shoulder), face.P(0, gable)];
  const back = footing.map(([x, y, z]) => [x - face.normal[0] * d, y, z - face.normal[1] * d]);
  out.addConvexPolygon(
    'wall',
    'palette:#ffffff',
    footing,
    [face.normal[0], 0, face.normal[1]],
    () => [0, 0],
    cream,
  );
  quad4(out, 'roof', footing[0], footing[2], back[2], back[0], hallRoof);
  quad4(out, 'roof', footing[2], footing[1], back[1], back[2], hallRoof);
  if (!level) return;
  beamPath(out, 'trim', [footing[0], footing[2], footing[1]], 0.42, 0.52, trim);
  sash(out, face, 0, 4.0, half * 1.48, shoulder - 5.8, level, {
    head: 'round',
    mullions: 3,
    sill: false,
  });
  for (const u of [-half * 0.46, 0, half * 0.46]) {
    sash(out, face, u, 0.35, half * 0.29, 4.1, level, { tone: door, sill: false });
  }
  if (level < 2) return;
  for (const u of [-half * 0.86, half * 0.86]) {
    fbox(out, 'trim', face, u - 0.68, u + 0.68, 0.25, shoulder - 0.51, 0.015, 0.66, trim);
    fbox(
      out,
      'trim',
      face,
      u - 1.01,
      u + 1.01,
      shoulder - 0.63,
      shoulder - 0.23,
      0.41,
      0.96,
      shade,
    );
  }
  fbox(out, 'trim', face, -half, half, shoulder - 0.67, shoulder - 0.32, 0.019, 0.68, trim);
}

function endTower(out, u, v, level, short = false) {
  const halfU = short ? 3.55 : 5.18;
  const halfV = short ? 3.78 : 5.16;
  const ring = rect(u - halfU, u + halfU, v - halfV, v + halfV);
  const top = short ? 21.38 : 22.63;
  extrude(out, 'wall', ring, -0.4, top, cream, { bottom: true });
  for (const y of level ? [2.28, 11.48, 16.73, top] : [top]) {
    cornices(out, rect(u - halfU - 0.28, u + halfU + 0.28, v - halfV - 0.28, v + halfV + 0.28), y);
  }
  loft(
    out,
    'roof',
    ring,
    [
      [top, 0.99],
      [top + 1.8, 0.91],
      [top + 4.18, 0.58],
      [top + 4.65, 0.54],
    ],
    hallRoof,
    true,
  );
  if (!level) return;
  const cap = rect(u - halfU * 0.39, u + halfU * 0.39, v - halfV * 0.39, v + halfV * 0.39);
  loft(
    out,
    'trim',
    cap,
    [
      [top + 4.62, 1],
      [top + 5.24, 0.63],
      [top + 6.24, 0],
    ],
    trim,
  );
  for (const [i, p] of ring.entries()) {
    const face = wallFace(p, ring[(i + 1) % ring.length]);
    for (const f of [0.34, 0.5, 0.66]) {
      sash(out, face, face.length * f, 3.0, 0.82, 3.26, level, {
        head: level >= 2 ? 'round' : 'flat',
        mullions: 0,
      });
      sash(out, face, face.length * f, top - 4.37, 0.72, 1.72, level, {
        head: level >= 2 ? 'round' : 'flat',
        mullions: 0,
      });
    }
  }
}

const domeProfile = [
  [43.55, 9.15],
  [45.4, 9.15],
  [48.9, 8.95],
  [52.15, 8.31],
  [55.24, 7.23],
  [58.04, 5.88],
  [60.65, 4.2],
  [62.39, 2.63],
];

function centerDome(out, level) {
  const base = rect(-15.3, 15.3, -13.5, 13.7);
  extrude(out, 'wall', base, 12.6, 30.81, cream);
  cornices(out, rect(-15.68, 15.68, -13.88, 14.08), 30.8);
  if (level) {
    cornices(out, rect(-15.52, 15.52, -13.72, 13.92), 28.96);
    for (const [i, p] of base.entries()) {
      const face = wallFace(p, base[(i + 1) % base.length]);
      for (const fraction of [0.14, 0.86]) {
        sash(out, face, face.length * fraction, 24.51, 1.05, 2.98, level, { mullions: 0 });
      }
    }
  }
  const shift = Math.atan2(site.frame.u[1], site.frame.u[0]) + Math.PI / 8;
  const polar = (r, i) => {
    const a = shift + (Math.PI * i) / 4;
    return [Math.cos(a) * r, Math.sin(a) * r];
  };
  const drum = outwardRing(Array.from({ length: 8 }, (_, i) => polar(9.48, i)));
  extrude(out, 'wall', drum, 30.76, 43.58, cream);
  const molding = outwardRing(Array.from({ length: 8 }, (_, i) => polar(9.85, i)));
  for (const y of level ? [32.03, 33.26, 40.76, 42.91, 43.7] : [32.03, 43.7]) {
    cornices(out, molding, y);
  }
  if (level) {
    for (const [i, p] of drum.entries()) {
      const face = wallFace(p, drum[(i + 1) % drum.length]);
      for (const f of [0.27, 0.5, 0.73])
        sash(out, face, face.length * f, 34.31, 0.99, 5.85, level, {
          head: level > 1 ? 'round' : 'flat',
          mullions: 0,
        });
      if (level >= 2) fbox(out, 'trim', face, 0.09, 0.43, 32.03, 43.14, 0, 0.25, trim);
    }
  }
  const sampled =
    level === 0 ? domeProfile.filter((_, i) => [0, 2, 4, 7].includes(i)) : domeProfile;
  lathe(
    out,
    'roof',
    [0, 0],
    sampled.map(([y, r]) => [y, r, r]),
    [8, 16, 24, 40][level],
    domeRoof,
    { rotation: shift },
  );
  for (let i = 0; level > 0 && i < 8; i++) {
    beamPath(
      out,
      'trim',
      sampled.map(([y, r]) => atHeight(polar(r + 0.047, i), y)),
      0.18,
      0.19,
      trim,
    );
    if (level < 2) continue;
    const loc = polar(8.61, i + 0.5);
    const ang = shift + ((i + 0.5) * Math.PI) / 4;
    const f = facade(loc, [Math.sin(ang), -Math.cos(ang)]);
    fbox(out, 'metal', f, -0.57, 0.57, 50.26, 52.34, -0.37, 0.1, patina);
    sash(out, f, 0, 50.43, 0.61, 1.68, level, {
      head: 'round',
      tone: door,
      sill: false,
      mullions: 0,
    });
  }
  lathe(
    out,
    'trim',
    [0, 0],
    [
      [62.35, 2.74, 2.74],
      [62.67, 2.16, 2.16],
      [64.1, 1.76, 1.76],
    ],
    8,
    trim,
    { rotation: shift },
  );
  lathe(
    out,
    'metal',
    [0, 0],
    [
      [64.05, 1.81, 1.81],
      [64.53, 1.66, 1.66],
      [65.36, 0.9, 0.9],
      [66.21, 0.28, 0.28],
      [68.0, 0.075, 0.075],
    ],
    8,
    gold,
    { rotation: shift },
  );
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  const plinth = level === 0 ? rect(-77.05, 76.75, -25.24, 25.39) : site.outline;
  extrude(out, 'trim', plinth, -5.4, 0.25, shade, { bottom: true });
  const hall = rect(-77.05, 76.75, -25.24, 25.39);
  extrude(out, 'wall', hall, 0.24, 13.41, cream);
  for (const z of [-25.24, 25.39]) {
    for (const [a, b] of [
      [-69.8, -15.55],
      [15.7, 69.1],
    ]) {
      const face = z > 0 ? wallFace(point(a, z), point(b, z)) : wallFace(point(b, z), point(a, z));
      galleryFront(out, face, level);
    }
  }
  sideRoofs(out);
  const nave = rect(-76.95, 76.82, -10.68, 10.68);
  extrude(out, 'wall', nave, 13.4, 18.0, cream);
  gableRoof(out, 'roof', point(-77.06, 0), point(77.01, 0), 21.97, 17.93, 21.9, hallRoof, cream);
  for (const z of [-10.72, 10.72]) {
    for (const [a, b] of [
      [-76.7, -16.0],
      [16.0, 76.7],
    ]) {
      clerestory(
        out,
        z > 0 ? wallFace(point(a, z), point(b, z)) : wallFace(point(b, z), point(a, z)),
        level,
      );
    }
  }
  const north = rect(-15.62, 15.54, -56.47, -10.9);
  extrude(out, 'wall', north, 0.23, 15.2, cream);
  gableRoof(out, 'roof', point(0, -56.59), point(0, -10.93), 31.52, 15.18, 21.73, hallRoof, cream);
  galleryFront(out, wallFace(point(-15.64, -56.3), point(-15.64, -25.21)), level);
  galleryFront(out, wallFace(point(15.56, -25.21), point(15.56, -56.3)), level);
  extrude(out, 'wall', rect(-14.75, 14.72, 25.34, 33.48), 0.21, 15.81, cream);
  portal(
    out,
    point(84.38, 0),
    site.frame.v.map((n) => -n),
    level,
  );
  portal(out, point(-84.49, 0), site.frame.v, level);
  portal(
    out,
    point(0, -61.01),
    site.frame.u.map((n) => -n),
    level,
    true,
  );
  portal(out, point(0, 34.57), site.frame.u, level, true);
  for (const u of [-74.51, 74.38]) for (const v of [-29.35, 29.38]) endTower(out, u, v, level);
  for (const u of [-10.7, 10.7]) endTower(out, u, 30.66, level, true);
  for (const u of [-10.25, 10.24]) endTower(out, u, -56.81, level, true);
  centerDome(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
