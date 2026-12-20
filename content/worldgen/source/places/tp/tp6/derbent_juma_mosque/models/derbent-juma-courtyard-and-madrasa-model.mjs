import {
  courtyardWalls,
  openArcade,
} from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  pavement: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  earth: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
};
const C = {
  stone: rgb('baa184'),
  warm: rgb('c6af90'),
  wash: rgb('d0bca1'),
  metal: rgb('748e89'),
  paving: rgb('a8a29a'),
  fill: rgb('947e66'),
  shadow: rgb('675440'),
  wood: rgb('9a7354'),
};
const at = ([x, z], h) => [x, h, z];
const flat = ([x, , z]) => [x, z];
const uOf = (p) => p.reduce((sum, value, i) => sum + (value - site.origin[i]) * site.axis[i], 0);
const floor = (p) => site.court.grade + site.court.slope * uOf(p);
const yf = (h) => site.grade + h;
const portalWidth = 4.4;

function courtyard(out, mesh, detail) {
  mesh.addCap('pavement', 'palette:#ffffff', site.yard, [], floor, [0, 1, 0], (p) => p, C.paving);
  for (const W of courtyardWalls(site.yard)) {
    const a = W.origin,
      b = flat(W.P(W.length, 0));
    quad4(
      out,
      'pavement',
      at(a, site.foundation),
      at(b, site.foundation),
      at(b, floor(b)),
      at(a, floor(a)),
      C.fill,
    );
  }
  if (!detail) return;
  for (const { center, grade, size } of site.trees) {
    const n = detail > 1 ? 10 : 6;
    const rim = Array.from({ length: n }, (_, i) => {
      const angle = (i * 2 * Math.PI) / n;
      return [center[0] + size * Math.cos(angle), center[1] + size * 0.82 * Math.sin(angle)];
    });
    const bed = rim.map((p) => p.map((u, i) => center[i] + 0.84 * (u - center[i])));
    extrude(mesh, 'trim', rim, grade - 0.46, grade + 0.63, C.wash, { holes: [bed] });
    extrude(mesh, 'earth', bed, grade - 0.42, grade + 0.53, C.fill);
  }
}

function pane(out, W, u, h, w, high, detail, d = 0.057) {
  opening(out, W, u, h, w, high, {
    head: 'pointed',
    rise: 0.27 * high,
    glassSlot: 'timber',
    frameSlot: 'trim',
    glass: C.shadow,
    frame: C.wood,
    frameWidth: detail > 1 ? 0.088 : 0.068,
    frameDepth: 0.106,
    d,
    sill: detail > 2,
    mullions: detail > 1 ? 1 : 0,
    transoms: detail > 2 ? 1 : 0,
  });
}

function prayerHall(out, mesh, detail) {
  const ring = site.outline;
  const walls = courtyardWalls(ring),
    front =
      walls.find(
        (W) =>
          site.front.some((p) => Math.hypot(p[0] - W.origin[0], p[1] - W.origin[1]) < 0.01) &&
          W.length > 60,
      ) ?? wallFace(...site.front);
  const eave = 9.23;
  extrude(mesh, 'roof', ring, yf(eave - 0.41), yf(eave), C.metal);
  for (const W of walls) {
    if (W === front) continue;
    fbox(out, 'stone', W, 0, W.length, site.foundation, yf(eave - 0.3), -0.62, 0, C.stone);
    if (detail > 1 && W.length > 9) {
      for (let i = 0; i < Math.round(W.length / 5.39); i++) {
        const n = Math.round(W.length / 5.39),
          u = ((i + 0.5) * W.length) / n;
        pane(out, W, u, yf(5.62), 0.81, 1.49, detail);
      }
    }
  }
  const W = front,
    L = W.length,
    c = L * 0.497,
    a = c - portalWidth * 0.5,
    b = c + portalWidth * 0.5;
  const height = yf(eave - 0.3);
  fbox(out, 'stone', W, 0, a, site.foundation, height, -0.65, 0, C.stone);
  fbox(out, 'stone', W, b, L, site.foundation, height, -0.65, 0, C.stone);
  const inset = W.P(0, 0, 0.45),
    P = wallFace(flat(inset), flat(W.P(L, 0, 0.45)));
  openArcade(out, P, {
    count: 1,
    start: a - 0.73,
    end: b + 0.73,
    bottom: yf(-0.24),
    top: yf(eave + 0.67),
    spring: yf(2.94),
    depth: 1.28,
    openRatio: 0.367,
    steps: detail > 1 ? 9 : 5,
    slot: 'trim',
    color: C.wash,
  });
  fbox(out, 'timber', W, c - 2.12, c + 2.12, yf(-0.13), yf(5.83), -1.18, -1.01, C.shadow);
  fbox(out, 'trim', W, a - 0.61, b + 0.61, yf(6.29), yf(6.57), 0.34, 0.61, C.warm);
  fbox(out, 'trim', W, c - 2.1, c + 2.1, yf(-0.2), yf(0.11), -0.51, 0.93, C.wash);
  if (detail) {
    for (const side of [-1, 1]) {
      for (let i = 1; i <= 6; i++) {
        const u = c + side * (4.74 + (i - 1) * 4.36);
        pane(out, W, u, yf(6.12), 0.78, 1.57, detail);
        if (detail > 1 && i % 2) pane(out, W, u, yf(1.14), 1.05, 2.12, detail);
      }
    }
    fbox(out, 'trim', W, 0.08, L - 0.08, yf(8.81), yf(9.21), -0.064, 0.144, C.warm);
    for (const sign of [-1, 1]) {
      const u = c + sign * (portalWidth * 0.5 + 0.53);
      fbox(out, 'trim', W, u - 0.16, u + 0.16, yf(0.1), yf(8.49), 0.44, 0.623, C.warm);
    }
  }
  const { center, radius, height: peak } = site.dome;
  lathe(
    out,
    'stone',
    center,
    [
      [yf(eave - 0.112), radius, radius],
      [yf(10.79), radius * 0.94, radius * 0.94],
    ],
    detail > 1 ? 18 : 10,
    C.warm,
  );
  lathe(
    out,
    'roof',
    center,
    [
      [10.72, radius * 0.98],
      [12.27, radius * 0.89],
      [14.01, radius * 0.67],
      [15.63, radius * 0.34],
      [16.42, radius * 0.119],
      [peak, 0],
    ].map(([h, r]) => [yf(h), r, r]),
    [10, 12, 20, 28][detail],
    C.metal,
  );
}

function madrasa(out, mesh, detail) {
  const ring = site.school,
    h = site.schoolGrade;
  const roof = h + 8.39;
  extrude(mesh, 'roof', ring, roof - 0.34, roof, C.metal);
  for (const W of courtyardWalls(ring)) {
    const L = W.length;
    const inward = W.normal[0] * site.cross[0] + W.normal[1] * site.cross[1] < -0.63;
    if (!inward || L < 5.3) {
      fbox(out, 'stone', W, 0, L, site.foundation, roof - 0.25, -0.53, 0.012, C.stone);
      continue;
    }
    const count = Math.max(1, Math.round(L / (detail > 1 ? 3.64 : 7.12)));
    const back = detail ? 1.02 : 0.28;
    const lo = Math.min(floor(W.origin), floor(flat(W.P(L, 0))));
    if (!detail) {
      fbox(out, 'stone', W, 0, L, site.foundation, roof - 0.25, -0.53, 0.012, C.stone);
      continue;
    }
    fbox(out, 'stone', W, 0, L, site.foundation, roof - 0.25, -back - 0.13, -back, C.stone);
    fbox(out, 'stone', W, 0, L, h + 3.79, roof - 0.25, -back - 0.07, 0.014, C.warm);
    openArcade(out, W, {
      count,
      start: 0.04,
      end: L - 0.04,
      bottom: lo - 0.17,
      top: h + 3.81,
      spring: Math.min(h + 1.27, h + 3.62 - ((L - 0.08) / count) * 0.355),
      depth: back,
      slot: 'stone',
      color: C.stone,
      steps: detail > 2 ? 6 : 4,
      openRatio: 0.355,
    });
    fbox(out, 'trim', W, 0.04, L - 0.04, h + 3.78, h + 4.02, -0.11, 0.136, C.wash);
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) * L) / count;
      pane(out, W, u, h + 5.29, 1.22, 1.78, detail);
      if (detail > 1) pane(out, W, u, h + 0.16, 0.81, 1.84, detail, -back + 0.078);
    }
  }
}

function build(out, detail) {
  const mesh = withFootprintCaps(out);
  courtyard(out, mesh, detail);
  prayerHall(out, mesh, detail);
  madrasa(out, mesh, detail);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
