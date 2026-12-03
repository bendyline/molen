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
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.96 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.76 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.95 },
};
const C = {
  plaster: rgb('e4dacc'),
  base: rgb('a49d8f'),
  trim: rgb('cfc4ae'),
  tile: rgb('9b5d49'),
  metal: rgb('4d4e49'),
  glass: rgb('4e4d44'),
  wood: rgb('6c5745'),
};
const church = site.bands[0];
const front = wallFace(...site.frontage);
const grade = church.grade;
const xz = ([x, , z]) => [x, z];

function apertures(out, band, F, level, isChurch) {
  const count = Math.round(F.length / (isChurch ? 5.3 : 3.35));
  const plaster = rgb(band.color);
  for (let i = 0; i < count; i++) {
    const u = ((i + 0.5) / count) * F.length;
    if (isChurch) {
      if (F.length < 11 || level === 0) continue;
      opening(out, F, u, band.grade + 3.04, 1.46, 3.21, {
        head: 'round',
        glass: C.glass,
        frame: C.trim,
        frameWidth: level === 1 ? 0.05 : 0.12,
        frameDepth: 0.135,
        mullions: Number(level >= 2),
        transoms: Number(level === 3),
      });
      continue;
    }
    for (const y of [1.29, 4.78]) {
      const width = 0.9;
      opening(out, F, u, band.grade + y, width, 1.39, {
        glass: C.glass,
        frame: C.trim,
        frameWidth: level > 1 ? 0.105 : 0,
        frameDepth: 0.096,
        sill: false,
        mullions: Number(level === 3),
      });
      if (level > 1)
        fbox(
          out,
          'wall',
          F,
          u - 0.55,
          u + 0.55,
          band.grade + y - 0.085,
          band.grade + y - 0.004,
          -0.007,
          0.14,
          plaster,
        );
    }
  }
}

function roofAndWalls(out, b, level, isChurch) {
  const color = rgb(b.color);
  const eave = b.grade + b.eave - 0.19;
  const walls = outwardRing(b.outline);
  extrude(out, 'base', walls, b.foundation, b.grade + 0.44, C.base, {
    holes: b.holes,
    top: false,
    bottom: true,
  });
  extrude(out, 'wall', walls, b.grade + 0.44, eave, color, { holes: b.holes, top: false });
  for (const [i, edge] of b.roof.skirts.entries()) {
    const inner = i >= b.outline.length;
    const loop = inner ? b.holes[0] : b.outline;
    const outsideOrder = outwardRing(loop)[0] === loop[0];
    const backwards = inner === outsideOrder;
    for (let j = 0; j + 1 < edge.length; j++) {
      const [a, z] = backwards ? [edge[j + 1], edge[j]] : [edge[j], edge[j + 1]];
      if (Math.hypot(a[0] - z[0], a[2] - z[2]) < 1e-4) continue;
      quad4(
        out,
        'wall',
        [a[0], eave, a[2]],
        [z[0], eave, z[2]],
        [z[0], b.grade + z[1], z[2]],
        [a[0], b.grade + a[1], a[2]],
        color,
      );
    }
  }
  for (const face of b.roof.faces) {
    const { outer, holes } = Array.isArray(face) ? { outer: face, holes: [] } : face;
    const points = [...outer, ...holes.flat()];
    const height = ([x, z]) => b.grade + points.find((p) => p[0] === x && p[2] === z)[1];
    if (
      !out.addCap(
        'tile',
        surfaces.tile.graph,
        outer.map(xz),
        holes.map((ring) => ring.map(xz)),
        height,
        [0, 1, 0],
        (p) => p,
        C.tile,
      )
    )
      throw new Error('Failed to triangulate a monastery roof section');
  }
  for (const [i, p] of walls.entries()) {
    const F = wallFace(p, walls[(i + 1) % walls.length]);
    if (level > 0 && F.length > 1.4)
      fbox(out, 'trim', F, 0, F.length, eave - 0.09, eave + 0.17, -0.05, 0.17, C.trim);
    if (level > 0 && F.length > 6.9) apertures(out, b, F, level, isChurch);
  }
}

function tower(out, level) {
  const center = site.towerCenter;
  const c = front.length * 0.51;
  const plan = (u, d) => xz(front.P(c + u, 0, d));
  const part = (half, a, b) => [plan(-half, a), plan(half, a), plan(half, b), plan(-half, b)];
  const levels = [
    { ring: part(2.12, 0.29, -3.91), bottom: 0.48, top: 12.52 },
    { ring: part(1.61, 0.1, -3.32), bottom: 12.44, top: 16.92 },
    { ring: part(1.31, -0.52, -3.13), bottom: 16.84, top: 22.1 },
  ];
  for (const [index, stage] of levels.entries()) {
    const ring = outwardRing(stage.ring);
    const base = grade + stage.bottom;
    const top = grade + stage.top;
    extrude(out, 'wall', ring, base, top, C.plaster, { topSlot: 'trim', topColor: C.trim });
    for (const [i, p] of ring.entries()) {
      const F = wallFace(p, ring[(i + 1) % ring.length]),
        u = F.length / 2;
      const net = index > 0 || level > 0;
      if (net)
        fbox(
          out,
          'trim',
          F,
          -0.1,
          F.length + 0.1,
          top - 0.36,
          top - 0.16,
          -0.043,
          index === 2 ? 0.26 : 0.19,
          C.trim,
        );
      if (index !== 0)
        opening(
          out,
          F,
          u,
          top - (index === 2 ? 3.61 : 2.56),
          index === 2 ? 0.85 : 0.83,
          index === 2 ? 2.62 : 1.34,
          {
            head: 'round',
            frameWidth: level > 0 ? 0.085 : 0,
            glass: C.glass,
            frame: C.trim,
          },
        );
    }
  }
  const F = facade(plan(0, 0.29), front.along);
  opening(out, F, 0, grade + 0.48, 1.71, 2.92, {
    head: 'round',
    glassSlot: 'wood',
    glass: C.wood,
    frame: C.trim,
    frameWidth: level ? 0.17 : 0,
    sill: false,
  });
  opening(out, F, 0, grade + 6.14, 1.1, 2.24, {
    head: 'round',
    glass: C.glass,
    frame: C.trim,
    frameWidth: level ? 0.13 : 0,
  });
  fbox(out, 'trim', F, -1.14, 1.14, grade + 3.48, grade + 3.77, -0.024, 0.41, C.trim);
  const shoulder = [
    [1.39, 13.65],
    [1.95, 12.17],
    [2.38, 11.29],
    [2.69, 10.34],
    [2.85, 9.42],
  ];
  for (const sign of [-1, 1])
    for (let i = 0; i + 1 < shoulder.length; i++) {
      const [x, h] = shoulder[i],
        [u, y] = shoulder[i + 1];
      const P = (a, b, d = 0) => F.P(a * sign, grade + b, d);
      const points = [P(x, 9.39), P(u, 9.39), P(u, y), P(x, h)];
      const cap = [P(x, h), P(u, y), P(u, y, -0.38), P(x, h, -0.38)];
      quad4(out, 'wall', ...(sign === 1 ? points : points.reverse()), C.plaster);
      quad4(out, 'trim', ...(sign === 1 ? cap : cap.reverse()), C.trim);
    }
  const profile = [
    [22.08, 1.94],
    [22.45, 2.04],
    [23.02, 1.72],
    [23.46, 1.01],
    [23.94, 0.57],
    [24.32, 0.43],
    [24.64, 0.59],
    [25.02, 0.64],
    [25.43, 0.37],
    [26.01, 0.14],
  ];
  lathe(
    out,
    'metal',
    center,
    profile
      .filter((_, i) => level > 0 || i % 2 === 0 || i === profile.length - 1)
      .map(([y, r]) => [grade + y, r, r * 0.96]),
    [6, 10, 12, 16][level],
    C.metal,
  );
  const finial = facade(center, front.along);
  fbox(out, 'metal', finial, -0.046, 0.046, grade + 25.95, grade + 27.09, -0.046, 0.046, C.metal);
  fbox(out, 'metal', finial, -0.34, 0.34, grade + 26.56, grade + 26.64, -0.041, 0.041, C.metal);
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  for (const [index, band] of site.bands.entries()) roofAndWalls(out, band, level, index === 0);
  tower(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
