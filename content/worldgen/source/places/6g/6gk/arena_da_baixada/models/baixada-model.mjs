import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  footballFrame,
  markedFootballPitch,
  mix,
  roundedStand,
  spectatorTier,
  stadiumBand,
} from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
  louvers: { slot: 'wall', graph: 'metal_perforated_square', roughness: 0.83 },
  window: { slot: 'window', localRef: 'palette:#e6efed', roughness: 0.39 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  mark: { slot: 'trim', localRef: 'palette:#fffef5', roughness: 0.94 },
};

const concrete = rgb('96968f');
const frameGray = rgb('647076');
const railGray = rgb('535c61');
const light = rgb('d8dedb');
const steel = rgb('abb5b6');
const roofing = ['c1c8c5', 'd2d8d4', 'c2cbc9', 'b9c3c3'].map(rgb);
const blueGlass = rgb('60777a');
const glass = rgb('485c61');
const rearShade = rgb('4d5454');
const red = rgb('a2373e');
const seats = ['853a42', 'b53d46', 'ae4549', '73343d', 'b4444c'].map(rgb);
const frame = footballFrame(site);
const { p, xy, rect } = frame;
const { roofHeight: top, roofOpening, fieldY } = site;
const base = site.externalGrade - fieldY;
const roofLeft = -99.48,
  roofRight = 98.24;
const opening = {
  west: roofOpening[0][0],
  east: roofOpening[1][0],
  near: roofOpening[0][1],
  far: roofOpening[2][1],
};
const edge = (u, side) =>
  side *
  mix(side < 0 ? 80.1 : 84.3, side < 0 ? 81.6 : 81.4, (u - roofLeft) / (roofRight - roofLeft));

function outerWalls(out, level) {
  const { apron, exteriorGrades } = site;
  stadiumBand(out, 'wall', frame, apron, base - 6.4, apron, base + 4.83, concrete);
  stadiumBand(out, 'window', frame, apron, base + 4.83, apron, base + 14.15, glass);
  stadiumBand(out, 'louvers', frame, apron, base + 14.15, apron, top - 2.3, steel);
  const backing = apron.map(([u, v]) => [u * 0.997, v * 0.997]);
  stadiumBand(out, 'wall', frame, backing, base + 14.15, backing, top - 6.75, steel);
  stadiumBand(out, 'wall', frame, backing, top - 6.75, backing, base + 14.15, frameGray);
  stadiumBand(out, 'frame', frame, apron, top - 2.5, apron, top - 1.72, frameGray);
  if (level === 0) return;
  const height = (h) => h + fieldY;
  for (const [i, a] of apron.entries()) {
    const end = (i + 1) % apron.length,
      b = apron[end];
    const face = wallFace(xy(...a), xy(...b));
    const span = face.length;
    const panes = Math.max(1, Math.round(span / (level === 3 ? 3.72 : level === 2 ? 6.15 : 10.3)));
    const alongGround = (t) => mix(exteriorGrades[i], exteriorGrades[end], t);
    for (let j = 0; j < panes; j++) {
      const left = (j * span) / panes,
        right = ((j + 1) * span) / panes;
      const localY = alongGround((j + 0.5) / panes);
      if (right - left < 0.8) continue;
      fbox(
        out,
        'frame',
        face,
        left + 0.04,
        left + 0.25,
        height(base + 4.6),
        height(top - 2.3),
        -0.14,
        0.18,
        frameGray,
      );
      if (level < 2) continue;
      fbox(
        out,
        'window',
        face,
        left + 0.4,
        right - 0.37,
        height(base + 6.32),
        height(base + 13.82),
        -0.13,
        0.075,
        j % 3 === 0 ? blueGlass : glass,
      );
      const entrance = localY + 2.57;
      fbox(
        out,
        'window',
        face,
        left + 0.61,
        right - 0.62,
        localY - 0.3,
        entrance,
        0.019,
        0.115,
        glass,
      );
      fbox(
        out,
        'wall',
        face,
        left + 0.45,
        right - 0.45,
        entrance,
        entrance + 0.26,
        0.015,
        0.23,
        steel,
      );
      if (level === 3 && j % 3 === 1 && span > 12) {
        fbox(
          out,
          'frame',
          face,
          left + 0.09,
          left + 0.49,
          localY - 0.36,
          height(base + 5.1),
          -0.12,
          0.79,
          railGray,
        );
        fbox(
          out,
          'frame',
          face,
          left + 0.35,
          right - 0.21,
          height(base + 4.18),
          height(base + 4.48),
          0.06,
          1.34,
          frameGray,
          { bottom: true },
        );
      }
    }
    for (const h of [base + 4.83, base + 9.28, base + 14.25, top - 4.04]) {
      fbox(out, 'frame', face, 0, span, height(h - 0.13), height(h + 0.13), -0.04, 0.19, frameGray);
    }
    if (i === 7 || i === 0) {
      const [lo, hi] = [span * 0.07, span * 0.94];
      fbox(out, 'frame', face, lo, hi, height(base + 11.55), height(base + 12.63), 0.08, 0.34, red);
    }
  }
}

function roofSection(out, u0, u1, limits, height, level, sliding = false) {
  const span = u1 - u0;
  const bays = level === 0 ? 1 : Math.max(1, Math.round(span / (level === 1 ? 15.5 : 7.75)));
  const wedges = [1, 2, 3, 4][level];
  for (let i = 0; i < bays; i++) {
    const left = u0 + (span * i) / bays,
      right = u0 + (span * (i + 1)) / bays;
    const baseHeight = (t) => height + Math.sin(t * Math.PI) * (sliding ? 0.42 : 0.69);
    for (let j = 0; j < wedges; j++) {
      const t = j / wedges,
        s = (j + 1) / wedges,
        ua = mix(left, right, t),
        ub = mix(left, right, s);
      const [a0, a1] = limits(ua),
        [b0, b1] = limits(ub);
      quad4(
        out,
        'roof',
        p(ua, baseHeight(t), a1),
        p(ub, baseHeight(s), b1),
        p(ub, baseHeight(s), b0),
        p(ua, baseHeight(t), a0),
        roofing[(i + j) % roofing.length],
      );
    }
    if (level < 2) continue;
    const [v0, v1] = limits(left);
    beam(
      out,
      'frame',
      p(left, height + 0.014, v0),
      p(left, height + 0.014, v1),
      0.076,
      0.063,
      light,
    );
  }
}

function retractableRoof(out, level) {
  const { west, east, near, far } = opening;
  const crown = top - 0.99;
  const deckRoof = (u) => [edge(u, -1), edge(u, 1)];
  roofSection(out, roofLeft, west, deckRoof, crown, level);
  roofSection(out, east, roofRight, deckRoof, crown, level);
  roofSection(out, west, east, (u) => [edge(u, -1), near], crown, level);
  roofSection(out, west, east, (u) => [far, edge(u, 1)], crown, level);
  const open = [roofOpening[3], roofOpening[2], roofOpening[1], roofOpening[0]];
  stadiumBand(out, 'frame', frame, open, crown, open, crown - 2.43, railGray);
  for (const side of [-1, 1]) {
    const panelFrom = side < 0 ? near - 0.88 : far + 0.88;
    const panelTo = side < 0 ? -75.08 : 76.03;
    const [a, b] = [Math.min(panelFrom, panelTo), Math.max(panelFrom, panelTo)];
    roofSection(out, west + 0.42, east - 0.42, () => [a, b], top - 0.42, level, true);
    const panel = [
      [west + 0.42, b],
      [east - 0.42, b],
      [east - 0.42, a],
      [west + 0.42, a],
    ];
    stadiumBand(out, 'frame', frame, panel, top - 1.3, panel, top - 0.42, steel);
    if (level === 0) continue;
    for (const u of [west - 0.42, east + 0.42]) {
      beam(out, 'frame', p(u, top - 0.44, a - 0.4), p(u, top - 0.44, b + 0.4), 0.2, 0.29, railGray);
      beam(
        out,
        'frame',
        p(u, top - 2.15, a - 0.4),
        p(u, top - 2.15, b + 0.4),
        0.27,
        0.27,
        railGray,
      );
    }
  }
  if (level === 0) return;
  const sections = [top - 1.17, top - 3.24];
  const truss = (ax, v0, v1) => {
    for (const h of sections)
      beam(out, 'frame', p(ax, h, v0), p(ax, h, v1), 0.242, 0.241, railGray);
    if (level < 2) return;
    const divisions = Math.max(3, Math.floor((v1 - v0) / (level === 2 ? 10.5 : 7.8)));
    for (let i = 0; i < divisions; i++) {
      const a = mix(v0, v1, i / divisions),
        b = mix(v0, v1, (i + 1) / divisions);
      beam(out, 'frame', p(ax, sections[1], a), p(ax, sections[0], b), 0.101, 0.102, frameGray);
      if (level === 3)
        beam(out, 'frame', p(ax, sections[0], b), p(ax, sections[1], b), 0.094, 0.094, frameGray);
    }
  };
  const rails = level === 1 ? 10 : level === 2 ? 15 : 23;
  for (let j = 0; j < rails; j++) {
    const u = mix(roofLeft + 2, roofRight - 2, j / (rails - 1));
    if (u < west - 1 || u > east + 1) truss(u, edge(u, -1) + 1, edge(u, 1) - 1);
    else {
      truss(u, edge(u, -1) + 1, near - 0.08);
      truss(u, far + 0.08, edge(u, 1) - 1);
    }
  }
  for (const v of [near - 0.23, far + 0.23]) {
    for (const h of sections)
      beam(out, 'frame', p(west - 0.2, h, v), p(east + 0.2, h, v), 0.29, 0.24, railGray);
  }
}

function stands(out, level) {
  for (const tier of [
    { front: [57.5, 40.2, 3.9], back: [72.3, 56.44, 9], height: [1.09, 12.3], rows: 24 },
    { front: [74.24, 57.68, 9.4], back: [90.0, 73.22, 13.3], height: [15.93, 27.25], rows: 23 },
  ])
    spectatorTier(out, frame, tier, seats, level);
  if (level === 0) return;
  const belt = roundedStand([73.8, 57.52, 9.2], 3, 2);
  stadiumBand(out, 'window', frame, belt, 12.65, belt, 15.56, rearShade);
  stadiumBand(out, 'frame', frame, belt, 13.41, belt, 13.89, red);
  for (const u of [-75, 75]) {
    const f = wallFace(xy(u, u < 0 ? 9 : -9), xy(u, u < 0 ? -9 : 9));
    fbox(out, 'window', f, 0.4, 17.6, fieldY + 24.4, fieldY + 29.98, -0.26, 0.12, rearShade);
  }
  if (level < 2) return;
  for (const u of [-55.9, 55.9]) rect(out, 'frame', u - 0.13, u + 0.13, -19, 19, 0.046, red);
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  markedFootballPitch(out, mesh, frame, site, level);
  stands(out, level);
  outerWalls(out, level);
  retractableRoof(out, level);
}

export const buildSkyline = layered(outward((out) => build(out, 0)));
export const buildDistrict = layered(outward((out) => build(out, 1)));
export const buildStreet = layered(outward((out) => build(out, 2), { maxTriangles: 16000 }));
export const buildCloseup = layered(outward((out) => build(out, 3)));
export const buildMaster = buildCloseup;
