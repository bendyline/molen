import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  plinth: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.91 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'metal_painted', roughness: 0.77 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
  dark: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
};

const masonry = rgb('cbbda8');
const warmMasonry = rgb('c6aa91');
const socle = rgb('b6ad99');
const carved = rgb('cbb695');
const pale = rgb('d7c8ad');
const redTile = rgb('bb8c74');
const grayTile = rgb('ad9482');
const lead = rgb('83878a');
const iron = rgb('414342');
const interior = rgb('605648');
const doorColor = rgb('5e4d3e');
const gardenWallTop = 10.6;
const plazaWallTop = 12.15;
const plazaTileEave = { u0: -56.14, v: -26.39, u1: -23.31, height: 12.16 };
const { east, south } = site.frame;
const { center, spacing, values } = site.gradeGrid;
const P = (u, y, v) => [u * east[0] + v * south[0], y, u * east[1] + v * south[1]];
const XZ = (u, v) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const UV = ([x, z]) => [x * east[0] + z * east[1], x * south[0] + z * south[1]];
const rectangle = (u0, v0, u1, v1) => [XZ(u0, v0), XZ(u1, v0), XZ(u1, v1), XZ(u0, v1)];
const stoneBox = (out, u0, v0, u1, v1, y0, y1, color = carved) =>
  extrude(out, 'trim', rectangle(u0, v0, u1, v1), y0, y1, color);
const tint = (c, amount) => c.map((v) => v * amount);

function grade([u, v]) {
  const x = u / spacing + center,
    z = v / spacing + center;
  const i = Math.floor(x),
    j = Math.floor(z),
    a = x - i,
    b = z - j;
  return (
    (values[j][i] * (1 - a) + values[j][i + 1] * a) * (1 - b) +
    (values[j + 1][i] * (1 - a) + values[j + 1][i + 1] * a) * b
  );
}

function faceStrip(out, slot, F, a, b, low, high, d, color) {
  quad4(out, slot, F.P(a, low, d), F.P(b, low, d), F.P(b, high, d), F.P(a, high, d), color);
}

function foundation(out, F, level) {
  const n = Math.max(1, Math.ceil(F.length / (level === 0 ? 16 : 4)));
  for (let k = 0; k < n; k++) {
    const a = (k * F.length) / n,
      b = ((k + 1) * F.length) / n;
    const at = (s) => {
      const [x, , z] = F.P(s, 0);
      return grade(UV([x, z]));
    };
    const lowA = at(a),
      lowB = at(b);
    // A 0.48 m underground toe and a taller overlapping wall keep visual contact with the source grade.
    quad4(
      out,
      'plinth',
      F.P(a, lowA - 0.48, 0.018),
      F.P(b, lowB - 0.48, 0.018),
      F.P(b, lowB + 0.6, 0.018),
      F.P(a, lowA + 0.6, 0.018),
      socle,
    );
    quad4(
      out,
      'wall',
      F.P(a, lowA + 0.59),
      F.P(b, lowB + 0.59),
      F.P(b, 6.25),
      F.P(a, 6.25),
      masonry,
    );
  }
}

function windows(out, F, y, width, height, level, spacing = 5.25, skip = () => false) {
  const count = Math.max(1, Math.round(F.length / spacing));
  for (let i = 0; i < count; i++) {
    const x = (F.length * (i + 0.5)) / count;
    if (skip(x) || x < width || F.length - x < width) continue;
    const sill = F.P(x, y);
    if (y < grade(UV([sill[0], sill[2]])) + 0.18) continue;
    faceStrip(out, 'dark', F, x - width / 2, x + width / 2, y, y + height, 0.042, interior);
    if (level < 2) continue;
    const edge = width / 2;
    fbox(out, 'trim', F, x - edge - 0.1, x + edge + 0.1, y - 0.095, y + 0.033, 0.015, 0.165, pale);
    if (level < 3) continue;
    fbox(out, 'trim', F, x - edge - 0.077, x - edge + 0.014, y, y + height, 0.011, 0.093, carved);
    fbox(out, 'trim', F, x + edge - 0.014, x + edge + 0.077, y, y + height, 0.011, 0.093, carved);
    fbox(
      out,
      'trim',
      F,
      x - edge - 0.07,
      x + edge + 0.07,
      y + height,
      y + height + 0.081,
      0.01,
      0.1,
      carved,
    );
    if (level > 2 && width > 0.65) {
      faceStrip(
        out,
        'wood',
        F,
        x - 0.025,
        x + 0.025,
        y + 0.06,
        y + height - 0.035,
        0.06,
        doorColor,
      );
      faceStrip(
        out,
        'wood',
        F,
        x - edge + 0.04,
        x + edge - 0.04,
        y + height * 0.6,
        y + height * 0.6 + 0.035,
        0.06,
        doorColor,
      );
    }
  }
}

function faceAt(a, b) {
  return wallFace(XZ(...a), XZ(...b));
}

function archDecoration(out, F, x, foot, spring, width, frame, depth, count, pointed = false) {
  const half = width / 2;
  const a = pointed ? pointedArch(half, 1.16, count) : roundArch(half, count);
  const b = pointed
    ? pointedArch(half + frame, 1.16 + frame, count)
    : roundArch(half + frame, count);
  for (let i = 0; i < a.length - 1; i++) {
    quad4(
      out,
      'trim',
      F.P(x + a[i][0], spring + a[i][1], depth),
      F.P(x + a[i + 1][0], spring + a[i + 1][1], depth),
      F.P(x + b[i + 1][0], spring + b[i + 1][1], depth),
      F.P(x + b[i][0], spring + b[i][1], depth),
      carved,
    );
  }
  fbox(out, 'trim', F, x - half - frame, x - half, foot, spring + 0.02, 0.012, depth, carved);
  fbox(out, 'trim', F, x + half, x + half + frame, foot, spring + 0.02, 0.012, depth, carved);
}

function roundPanel(out, F, x, y, radius, depth, color, level) {
  const n = level === 0 ? 8 : 18;
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    const p = (r, t, d) => F.P(x + Math.cos(t) * r, y + Math.sin(t) * r, d);
    tri(out, 'dark', F.P(x, y, depth), p(radius, a, depth), p(radius, b, depth), color);
    if (level)
      quad4(
        out,
        'trim',
        p(radius, a, depth + 0.09),
        p(radius + 0.17, a, depth + 0.09),
        p(radius + 0.17, b, depth + 0.09),
        p(radius, b, depth + 0.09),
        carved,
      );
  }
}

function portal(out, F, x, y, level, ceremonial) {
  const width = ceremonial ? 2.78 : 3.17;
  const spring = y + 3.25,
    steps = level > 1 ? 9 : 5;
  const half = width / 2;
  faceStrip(out, 'wood', F, x - half, x + half, y, spring + 0.006, 0.071, doorColor);
  const arc = roundArch(half, steps);
  for (let i = 0; i < arc.length - 1; i++)
    tri(
      out,
      'wood',
      F.P(x, spring, 0.071),
      F.P(x + arc[i][0], spring + arc[i][1], 0.071),
      F.P(x + arc[i + 1][0], spring + arc[i + 1][1], 0.071),
      doorColor,
    );
  archDecoration(out, F, x, y, spring, width, 0.22, 0.29, steps);
  if (!ceremonial) {
    roundPanel(out, F, x, y + 10.58, 1.49, 0.065, interior, level);
    if (level) fbox(out, 'trim', F, x - 2.7, x + 2.7, y + 5.2, y + 5.54, 0.03, 0.55, pale);
    return;
  }
  archDecoration(out, F, x, y, y + 7.72, 8.45, 0.33, 0.3, steps);
  if (!level) return;
  fbox(out, 'trim', F, x - 3.16, x + 3.16, y + 4.19, y + 4.54, 0.09, 0.66, pale);
  fbox(out, 'trim', F, x - 1.56, x + 1.56, y + 4.72, y + 7.38, 0.05, 0.47, carved);
  fbox(out, 'wall', F, x - 1.3, x + 1.3, y + 4.94, y + 7.14, 0.45, 0.51, warmMasonry);
  for (const d of [-2.7, -1.92, 1.92, 2.7]) {
    fbox(out, 'trim', F, x + d - 0.14, x + d + 0.14, y + 0.52, y + 4.15, 0.12, 0.57, carved);
    fbox(out, 'trim', F, x + d - 0.23, x + d + 0.23, y + 0.16, y + 0.58, 0.1, 0.67, pale);
    fbox(out, 'trim', F, x + d - 0.21, x + d + 0.21, y + 3.87, y + 4.2, 0.1, 0.62, pale);
  }
  // The compact bas-relief is represented as tilted sandstone shapes inside its original panel.
  if (level > 1)
    for (const [du, height, w] of [
      [-0.72, 5.38, 0.42],
      [0.21, 5.43, 0.58],
      [0.67, 6.25, 0.32],
      [-0.18, 6.43, 0.39],
    ]) {
      fbox(
        out,
        'trim',
        F,
        x + du - w / 2,
        x + du + w / 2,
        y + height - 0.23,
        y + height + 0.35,
        0.51,
        0.62,
        pale,
      );
    }
}

function outerWalls(out, level) {
  const ring = outwardRing(site.outline);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const F = wallFace(a, b);
    const [u, v] = UV(a).map((c, k) => (c + UV(b)[k]) / 2);
    const northChurch = v < -30 && u > -24;
    const narrowNorthWing = u < -24 && v < -15;
    const southernRange = v > 35;
    const lowSide = Math.abs(u - 37.97) < 0.04 || (Math.abs(u + 23.58) < 0.04 && v > -17);
    const top = northChurch
      ? 13.53
      : narrowNorthWing
        ? plazaWallTop
        : southernRange
          ? gardenWallTop
          : lowSide
            ? 10.75
            : 11.45;
    foundation(out, F, level);
    faceStrip(out, 'wall', F, 0, F.length, 6.249, top, 0, northChurch ? warmMasonry : masonry);
    const outerPortal = Math.abs(v + 26.146) < 0.047 && u < -23.1 && F.length > 10;
    const churchPortal = Math.abs(u + 23.116) < 0.049 && v < -29 && F.length > 20;
    if (
      outerPortal &&
      Math.min(...[UV(a)[0], UV(b)[0]]) < -38 &&
      Math.max(...[UV(a)[0], UV(b)[0]]) > -38
    ) {
      const x = F.length * ((-38.7 - UV(a)[0]) / (UV(b)[0] - UV(a)[0]));
      portal(out, F, x, grade([-38.7, -26.143]) + 0.055, level, true);
    }
    if (churchPortal) portal(out, F, F.length * 0.48, grade([u, v]) + 0.1, level, false);
    const skip = (x) =>
      (outerPortal && Math.abs(UV(a)[0] + ((UV(b)[0] - UV(a)[0]) * x) / F.length + 38.7) < 5.5) ||
      (churchPortal && Math.abs(x - F.length * 0.48) < 3.2);
    if (level && F.length > 3.5) {
      windows(out, F, 4.2, 0.82, 1.35, level, 5, skip);
      windows(out, F, 7.9, 0.99, 1.64, level, 5, skip);
      if (northChurch || narrowNorthWing) windows(out, F, 10.5, 0.73, 1.17, level, 6.7, skip);
      if (level > 1) faceStrip(out, 'trim', F, 0, F.length, top - 0.38, top - 0.13, 0.06, carved);
    }
  }
}

function slope(out, a, b, c, d, color, slot = 'tile') {
  const [ux, , uz] = b.map((x, i) => x - a[i]);
  const [vx, , vz] = c.map((x, i) => x - a[i]);
  if (uz * vx - ux * vz > 0) {
    if (d) quad4(out, slot, a, b, c, d, color);
    else tri(out, slot, a, b, c, color);
  } else if (d) quad4(out, slot, d, c, b, a, color);
  else tri(out, slot, c, b, a, color);
}

function hip(out, u0, v0, u1, v1, eave, rise, color, slot = 'tile') {
  const a = P(u0, eave, v0),
    b = P(u1, eave, v0),
    c = P(u1, eave, v1),
    d = P(u0, eave, v1);
  const centerU = (u0 + u1) / 2,
    centerV = (v0 + v1) / 2;
  if (u1 - u0 >= v1 - v0) {
    const width = (v1 - v0) * 0.45,
      p = P(u0 + width, eave + rise, centerV),
      q = P(u1 - width, eave + rise, centerV);
    slope(out, a, b, q, p, color, slot);
    slope(out, d, c, q, p, tint(color, 0.94), slot);
    slope(out, a, d, p, null, tint(color, 0.97), slot);
    slope(out, b, c, q, null, tint(color, 1.02), slot);
  } else {
    const width = (u1 - u0) * 0.45,
      p = P(centerU, eave + rise, v0 + width),
      q = P(centerU, eave + rise, v1 - width);
    slope(out, a, d, q, p, color, slot);
    slope(out, b, c, q, p, tint(color, 0.94), slot);
    slope(out, a, b, p, null, tint(color, 0.97), slot);
    slope(out, d, c, q, null, tint(color, 1.02), slot);
  }
}

function eaveWall(out, u0, v0, u1, v1, floor, eave, color) {
  const ring = outwardRing(rectangle(u0, v0, u1, v1));
  for (const [i, a] of ring.entries()) {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    faceStrip(out, 'wall', F, 0, F.length, floor, eave, 0, color);
  }
}

function gardenEaveJoin(out, wallA, wallB, edgeA, edgeB, eave) {
  const top = Math.max(gardenWallTop, eave - 0.04);
  const foot = ([u, v]) => P(u, gardenWallTop, v);
  const wall = ([u, v]) => P(u, top, v);
  const roof = ([u, v]) => P(u, eave, v);
  if (top > gardenWallTop)
    quad4(out, 'wall', foot(wallA), foot(wallB), wall(wallB), wall(wallA), masonry);
  quad4(out, 'trim', wall(wallA), wall(wallB), roof(edgeB), roof(edgeA), carved);
}

function gardenEaves(out) {
  const [lowerWest, returnStart, westCorner, eastCorner] = site.outline.slice(5, 9).map(UV);
  const wingTip = [-23.52, 35.94];
  const wingEave = 11.47;
  const westEave = 10.83;
  const westEdge = -23.82;
  // Follow the exact garden-facing masonry and the existing tile edges around the southwest corner.
  gardenEaveJoin(out, lowerWest, returnStart, [lowerWest[0], wingTip[1]], wingTip, wingEave);
  gardenEaveJoin(
    out,
    returnStart,
    westCorner,
    [westEdge, returnStart[1]],
    [westEdge, 59.43],
    westEave,
  );
  // Close the short step between the overhanging west-wing end and the lower return.
  quad4(
    out,
    'trim',
    P(westEdge, westEave, wingTip[1]),
    P(wingTip[0], westEave, wingTip[1]),
    P(wingTip[0], wingEave, wingTip[1]),
    P(westEdge, wingEave, wingTip[1]),
    carved,
  );
  const gardenFront = (u) => [
    u,
    westCorner[1] +
      ((u - westCorner[0]) / (eastCorner[0] - westCorner[0])) * (eastCorner[1] - westCorner[1]),
  ];
  const westBreak = gardenFront(-5.68);
  const eastBreak = gardenFront(19.34);
  gardenEaveJoin(out, westCorner, westBreak, [westEdge, 59.43], [-5.68, 59.43], westEave);
  gardenEaveJoin(out, westBreak, eastBreak, [-5.68, 59.42], [19.34, 59.42], 10.6);
  gardenEaveJoin(out, eastBreak, eastCorner, [19.34, 59.43], [38.21, 59.43], 10.73);
}

function plazaEave(out) {
  const [eastCorner, midpoint, westCorner] = site.outline.slice(15, 18).map(UV);
  const { u0, v, u1, height } = plazaTileEave;
  const wall = ([u, wallV]) => P(u, plazaWallTop, wallV);
  const eastEdge = P(u1, height, v);
  const middleEdge = P(midpoint[0], height, v);
  const westEdge = P(u0, height, v);
  // Close the underside along the plaza ashlar and preserve the tile edge and Baroque crest.
  quad4(out, 'trim', wall(eastCorner), wall(midpoint), middleEdge, eastEdge, carved);
  quad4(out, 'trim', wall(midpoint), wall(westCorner), westEdge, middleEdge, carved);
}

function roofRanges(out, level) {
  // One hipped ridge run per rectangular wing of the OSM outline; the native court edges remain
  // open under each ring. Generic church rule on the OSM church range (u -23.12 to 51.39,
  // v -55.08 to -26.14): the raised nave is its middle half, centred on its axis, and runs from
  // the west front to the centre line of the east block, which takes the eastern third.
  const insetWall = { u: -22.9, v0: -47.85, v1: -33.38, y: 17.11 };
  const insetEave = { u: -23.31, v0: -48.25, v1: -32.98, y: 17.1 };
  eaveWall(out, -23.12, -55.07, 51.37, -26.08, 11.33, 13.55, warmMasonry);
  eaveWall(out, insetWall.u, insetWall.v0, 38.44, insetWall.v1, 14.21, insetWall.y, warmMasonry);
  eaveWall(out, 26.77, -54.32, 50.73, -16.24, 12.98, 15.67, warmMasonry);
  hip(out, -23.35, -55.3, 51.62, -26.05, 13.53, 6.02, grayTile);
  hip(out, insetEave.u, insetEave.v0, 38.74, insetEave.v1, insetEave.y, 3.72, redTile);
  // Close the plaza-facing underside of the high church inset at its existing wall and tile edges.
  quad4(
    out,
    'trim',
    P(insetWall.u, insetWall.y, insetWall.v0),
    P(insetWall.u, insetWall.y, insetWall.v1),
    P(insetEave.u, insetEave.y, insetEave.v1),
    P(insetEave.u, insetEave.y, insetEave.v0),
    carved,
  );
  hip(out, 26.55, -54.65, 50.92, -16.0, 15.64, 5.72, redTile);
  hip(out, -23.72, -26.26, 37.9, -13.75, 11.45, 3.8, redTile);
  hip(out, 19.34, -16.0, 38.21, 59.43, 10.73, 5.1, redTile);
  hip(out, -23.82, -13.98, -5.68, 59.43, 10.83, 4.9, redTile);
  hip(out, -6.06, 11.05, 20.1, 29.48, 10.81, 4.2, grayTile);
  hip(out, -6.15, 47.3, 20.73, 59.42, 10.6, 3.75, grayTile);
  hip(out, -24.02, 35.48, -6.1, 59.45, 10.6, 4.65, redTile);
  hip(
    out,
    plazaTileEave.u0,
    plazaTileEave.v,
    plazaTileEave.u1,
    -15.06,
    plazaTileEave.height,
    2.96,
    redTile,
  );
  hip(out, -67.91, -46.01, -55.62, -15.0, 12.16, 3.19, grayTile);
  hip(out, -68.45, 16.79, -23.52, 35.94, 11.47, 4.24, redTile);
  // The shallow transition behind the north cloister bridges the two principal roof eaves.
  hip(out, -23.35, -27.04, 37.86, -25.68, 12.93, 0.35, redTile);
  gardenEaves(out);
  plazaEave(out);
  if (!level) return;
  for (const [u, v, height] of [
    [-15, 23, 14.84],
    [28, 40, 14.6],
    [2, -20, 14.9],
    [15, 19.3, 14.79],
    [-54.0, 26.3, 14.65],
  ])
    stoneBox(out, u - 0.38, v - 0.44, u + 0.38, v + 0.44, height - 0.46, height + 1.05, masonry);
}

function courtFacade(out, hole, small, level) {
  const ring = outwardRing(hole).reverse();
  const floor = small ? -1.85 : 0.03;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    const roofline = !small && (UV(a)[1] + UV(b)[1]) / 2 < -12 ? 11.43 : 10.68;
    const bays = small ? 5 : 6;
    const pitch = F.length / bays;
    const sill = floor + 0.39,
      spring = floor + 2.42;
    const upper = small ? floor + 5.15 : floor + 5.77;
    const width = pitch * (small ? 0.61 : 0.71);
    faceStrip(out, 'wall', F, 0, F.length, floor - 0.7, sill, 0, socle);
    faceStrip(out, 'wall', F, 0, F.length, upper, roofline, 0, masonry);
    const recess = -Math.min(3.3, pitch * 0.75);
    faceStrip(out, 'wall', F, 0, F.length, sill, upper, recess, rgb('9d8b77'));
    for (let b = 0; b < bays; b++) {
      const left = b * pitch,
        right = left + pitch,
        x = (left + right) / 2;
      faceStrip(out, 'wall', F, left, x - width / 2, sill, upper, 0, masonry);
      faceStrip(out, 'wall', F, x + width / 2, right, sill, upper, 0, masonry);
      const arc = small
        ? roundArch(width / 2, level > 1 ? 8 : 4)
        : pointedArch(width / 2, 1.74, level > 1 ? 5 : 2);
      for (let k = 0; k < arc.length - 1; k++) {
        const [u0, h0] = arc[k],
          [u1, h1] = arc[k + 1];
        quad4(
          out,
          'wall',
          F.P(x + u0, spring + h0),
          F.P(x + u1, spring + h1),
          F.P(x + u1, upper),
          F.P(x + u0, upper),
          masonry,
        );
        quad4(
          out,
          'trim',
          F.P(x + u1, spring + h1),
          F.P(x + u0, spring + h0),
          F.P(x + u0, spring + h0, -0.52),
          F.P(x + u1, spring + h1, -0.52),
          carved,
        );
      }
      quad4(
        out,
        'wall',
        F.P(x - width / 2, sill),
        F.P(x - width / 2, spring),
        F.P(x - width / 2, spring, -0.55),
        F.P(x - width / 2, sill, -0.55),
        carved,
      );
      quad4(
        out,
        'wall',
        F.P(x + width / 2, spring),
        F.P(x + width / 2, sill),
        F.P(x + width / 2, sill, -0.55),
        F.P(x + width / 2, spring, -0.55),
        carved,
      );
      if (level > 1) {
        if (small) archDecoration(out, F, x, sill, spring, width, 0.095, 0.083, 5);
        if (!small) {
          const fanWidth = pitch * 0.7;
          const fan = roundArch(fanWidth / 2, level === 3 ? 10 : 6);
          const fanY = upper + 2.94;
          for (const [i, a] of fan.slice(0, -1).entries()) {
            const b = fan[i + 1];
            tri(
              out,
              'dark',
              F.P(x, fanY, 0.062),
              F.P(x + b[0], fanY + b[1], 0.062),
              F.P(x + a[0], fanY + a[1], 0.062),
              rgb('879398'),
            );
          }
          archDecoration(out, F, x, fanY - 0.055, fanY, fanWidth, 0.105, 0.125, 7);
          faceStrip(
            out,
            'trim',
            F,
            x - fanWidth / 2,
            x + fanWidth / 2,
            fanY - 0.075,
            fanY + 0.003,
            0.104,
            pale,
          );
          if (level === 3)
            for (const angle of [Math.PI / 4, Math.PI / 2, (Math.PI * 3) / 4]) {
              const c = Math.cos(angle),
                s = Math.sin(angle),
                rad = fanWidth / 2;
              quad4(
                out,
                'trim',
                F.P(x - 0.017, fanY, 0.075),
                F.P(x + 0.017, fanY, 0.075),
                F.P(x + c * rad + 0.017, fanY + s * rad, 0.075),
                F.P(x + c * rad - 0.017, fanY + s * rad, 0.075),
                pale,
              );
            }
        }
        fbox(out, 'trim', F, left + 0.025, left + 0.24, sill, upper, 0.008, 0.23, carved);
      }
    }
    if (level) {
      windows(out, F, upper + 0.94, 0.78, 1.61, level, pitch);
      faceStrip(out, 'trim', F, 0, F.length, upper + 0.018, upper + 0.14, 0.087, carved);
    }
  }
}

function crown(out, u, v, r0, r1, y0, y1, h0, h1, slot, color, sides = 8) {
  for (let k = 0; k < sides; k++) {
    const a = ((k + 0.5) * 2 * Math.PI) / sides,
      b = ((k + 1.5) * 2 * Math.PI) / sides;
    const point = (rx, rz, y, t) => P(u + rx * Math.cos(t), y, v + rz * Math.sin(t));
    quad4(
      out,
      slot,
      point(h0, h1, y0, b),
      point(h0, h1, y0, a),
      point(r0, r1, y1, a),
      point(r0, r1, y1, b),
      color,
    );
  }
}

function bellTower(out, level) {
  const u = 39.6,
    v = -37.4,
    half = 5.26;
  const base = rectangle(u - half, v - half, u + half, v + half);
  extrude(out, 'wall', base, 3.5, 23.95, warmMasonry);
  stoneBox(
    out,
    u - half - 0.36,
    v - half - 0.36,
    u + half + 0.36,
    v + half + 0.36,
    23.94,
    24.56,
    pale,
  );
  const ring = outwardRing(base);
  for (const [i, a] of ring.entries()) {
    const F = wallFace(a, ring[(i + 1) % 4]);
    const spring = 29.37,
      foot = 24.53,
      top = 32.38,
      width = 1.61;
    faceStrip(out, 'wall', F, 0, F.length * 0.054, foot, top, 0, warmMasonry);
    faceStrip(out, 'wall', F, F.length * 0.946, F.length, foot, top, 0, warmMasonry);
    for (const x of [F.length * 0.2, F.length * 0.5, F.length * 0.8]) {
      const arc = roundArch(width / 2, level ? 6 : 4);
      faceStrip(out, 'wall', F, x - 1.58, x - width / 2, foot, top, 0, warmMasonry);
      faceStrip(out, 'wall', F, x + width / 2, x + 1.58, foot, top, 0, warmMasonry);
      for (let i = 0; i < arc.length - 1; i++) {
        const [a, ay] = arc[i],
          [b, by] = arc[i + 1];
        quad4(
          out,
          'wall',
          F.P(x + a, spring + ay),
          F.P(x + b, spring + by),
          F.P(x + b, top),
          F.P(x + a, top),
          warmMasonry,
        );
        if (level)
          quad4(
            out,
            'trim',
            F.P(x + b, spring + by),
            F.P(x + a, spring + ay),
            F.P(x + a, spring + ay, -0.58),
            F.P(x + b, spring + by, -0.58),
            carved,
          );
      }
      if (level) {
        archDecoration(out, F, x, foot, spring, width, 0.105, 0.09, 5);
        faceStrip(out, 'dark', F, x - 0.45, x + 0.45, 25.37, 27.16, -1.25, iron);
      }
    }
  }
  stoneBox(
    out,
    u - half - 0.31,
    v - half - 0.31,
    u + half + 0.31,
    v + half + 0.31,
    32.34,
    33.04,
    pale,
  );
  crown(out, u, v, 3.28, 3.28, 33.03, 35.45, 6.08, 6.08, 'slate', lead, 8);
  crown(out, u, v, 1.72, 1.72, 35.45, 38.49, 3.28, 3.28, 'slate', tint(lead, 0.94), 8);
  for (const [a, b] of [
    [-1.16, -1.16],
    [1.16, -1.16],
    [1.16, 1.16],
    [-1.16, 1.16],
  ]) {
    stoneBox(out, u + a - 0.19, v + b - 0.19, u + a + 0.19, v + b + 0.19, 38.37, 41.38, carved);
    if (level)
      stoneBox(out, u + a - 0.31, v + b - 0.31, u + a + 0.31, v + b + 0.31, 38.45, 38.7, pale);
  }
  crown(out, u, v, 1.05, 1.05, 41.3, 42.7, 2.0, 2.0, 'slate', lead, 8);
  crown(out, u, v, 0.1, 0.1, 42.7, 45.3, 1.05, 1.05, 'slate', lead, 8);
  stoneBox(out, u - 0.06, v - 0.06, u + 0.06, v + 0.06, 45.29, 46.62, rgb('827b69'));
}

function lanternAndCrest(out, level) {
  const u = 22,
    v = -40.6;
  const ring = Array.from({ length: 8 }, (_, i) =>
    XZ(u + 1.46 * Math.cos((i * Math.PI) / 4), v + 1.46 * Math.sin((i * Math.PI) / 4)),
  );
  extrude(out, 'trim', ring, 20.03, 23.08, pale);
  crown(out, u, v, 0.13, 0.13, 23.07, 24.24, 1.62, 1.62, 'tile', redTile);
  if (!level) return;
  const facade = faceAt([-23.14, -26.19], [-56.0, -26.19]);
  const x = 15.56;
  faceStrip(out, 'trim', facade, x - 6.25, x + 6.25, 12.13, 12.63, 0.26, carved);
  tri(
    out,
    'wall',
    facade.P(x - 6.4, 12.6, 0.24),
    facade.P(x + 6.4, 12.6, 0.24),
    facade.P(x, 16.21, 0.24),
    masonry,
  );
  roundPanel(out, facade, x, 14.65, 0.58, 0.29, interior, level);
  for (const [dx, y] of [
    [-5.9, 12.61],
    [-3.7, 13.75],
    [0, 16.02],
    [3.7, 13.75],
    [5.9, 12.61],
  ]) {
    fbox(out, 'trim', facade, x + dx - 0.2, x + dx + 0.2, y - 0.13, y + 0.54, 0.052, 0.52, carved);
    tri(
      out,
      'trim',
      facade.P(x + dx - 0.24, y + 0.5, 0.525),
      facade.P(x + dx + 0.24, y + 0.5, 0.525),
      facade.P(x + dx, y + 1.08, 0.525),
      carved,
    );
  }
}

function courtyardWell(out, level) {
  if (level < 2) return;
  const u = 6.85,
    v = -1.38,
    y = grade([u, v]);
  const points = (r) =>
    Array.from({ length: 12 }, (_, i) =>
      XZ(u + r * Math.cos((i * Math.PI) / 6), v + r * Math.sin((i * Math.PI) / 6)),
    );
  stoneBox(out, u - 1.69, v - 1.69, u + 1.69, v + 1.69, y - 0.17, y + 0.08, rgb('a59f8f'));
  extrude(out, 'trim', points(0.9), y + 0.072, y + 0.87, carved, {
    holes: [points(0.72)],
    bottom: false,
  });
}

function build(target, level) {
  const out = withFootprintCaps(target);
  outerWalls(out, level);
  roofRanges(out, level);
  for (const [index, hole] of site.holes.entries()) {
    if (level === 0) {
      const r = outwardRing(hole).reverse();
      for (const [i, a] of r.entries())
        faceStrip(
          out,
          'wall',
          wallFace(a, r[(i + 1) % r.length]),
          0,
          Math.hypot(a[0] - r[(i + 1) % r.length][0], a[1] - r[(i + 1) % r.length][1]),
          index === 0 ? -0.8 : -3.0,
          index === 0 ? 11.43 : 10.68,
          0,
          masonry,
        );
    } else {
      courtFacade(out, hole, index === 1, level);
    }
  }
  bellTower(out, level);
  lanternAndCrest(out, level);
  courtyardWell(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
