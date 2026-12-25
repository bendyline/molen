/** Cozia's trilobed church, contiguous convent ranges and Olt retaining walls. */
import { readFileSync } from 'node:fs';
import {
  beamPath,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  transform,
  triangle,
} from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const read = (name) => JSON.parse(readFileSync(new URL('../' + name, import.meta.url)));
const plan = read('plan-controls.json');
const frame = read('map-frame.json');
const [churchTrace, rangeTrace] = frame.features.map((feature) => feature.points);
const { rangeRoofs } = plan;
const river = plan.riverFront;
// The mapped outline takes in a low corner south of the river pavilion; the round tower stands there free.
const rangeOutline = rangeTrace.flatMap((point, i) =>
  river.towerCorner.replaces.includes(i)
    ? i === river.towerCorner.replaces[0]
      ? [river.towerCorner.point]
      : []
    : [point],
);
// Open terrain drops to 17 m below the court under its north and river sides; every outer wall goes below that.
const footing = -17.9;
const surfaces = {
  masonry: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.94, metallic: 0 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.92, metallic: 0 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.79, metallic: 0 },
  recess: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.93, metallic: 0 },
};
const tones = Object.fromEntries(
  Object.entries({
    pier: '8d8574',
    revetment: '756f5d',
    foundation: '918c77',
    grass: '7f8461',
    banded: 'd8c3b0',
    paving: 'b1a591',
    stone: 'd5c6ab',
    molding: 'e0cdb2',
    brick: 'a87862',
    plaster: 'ebe7de',
    ivory: 'f0ece1',
    icon: 'b08a66',
    roof: '637570',
    roofLight: '728079',
    seam: '4c5d56',
    dark: '514737',
    wood: '70604c',
  }).map(([key, color]) => [key, rgb(color)]),
);

const ringAt = (footprint, y, push = 0, center = [0, 0]) =>
  footprint.map(([x, z]) => {
    const length = Math.hypot(x - center[0], z - center[1]) || 1;
    return [x + (push * (x - center[0])) / length, y, z + (push * (z - center[1])) / length];
  });

function orientedRing(trace) {
  const area = trace.reduce((sum, [x, z], i) => {
    const [nextX, nextZ] = trace[(i + 1) % trace.length];
    return sum + x * nextZ - nextX * z;
  }, 0);
  return area > 0 ? [...trace].reverse() : trace;
}

function wallBand(out, slot, trace, low, high, color, push = 0) {
  loft(out, slot, [ringAt(trace, low, push), ringAt(trace, high, push)], color, { cap: false });
}

function hipRoof(out, { x, z, angle = 0, width, depth, eave, rise, shortHip = false }, lod) {
  const roof = transform(out, angle, [x, eave, z]);
  const half = width / 2;
  const side = depth / 2;
  const length = Math.max(0.3, half - side * (shortHip ? 0.65 : 1.07));
  const a = [-half, 0, -side],
    b = [-half, 0, side];
  const c = [half, 0, side],
    d = [half, 0, -side];
  const west = [-length, rise, 0],
    east = [length, rise, 0];
  face(roof, 'roof', [b, c, east, west], tones.roof);
  face(roof, 'roof', [d, a, west, east], tones.roofLight);
  triangle(roof, 'roof', [a, b, west], tones.roofLight);
  triangle(roof, 'roof', [c, d, east], tones.roof);
  face(roof, 'roof', [d, c, b, a], tones.seam);
  if (lod < 2) return;
  beamPath(roof, 'roof', [west, east], 0.13, 0.1, tones.seam);
  const count = Math.ceil(length / (lod === 3 ? 0.75 : 1.6));
  for (let i = -count; i <= count; i++) {
    const px = (i * length) / (count + 1);
    const ridge = [px, rise + 0.028, 0];
    for (const eaveZ of [-side, side])
      beamPath(roof, 'roof', [[px, 0.028, eaveZ], ridge], 0.026, 0.032, tones.seam);
  }
}

function vaultedRoof(out, trace, center, y, rise, lod) {
  const low = ringAt(trace, y, 0.31, center);
  const shrunk = (scale, height) =>
    low.map(([x, , z]) => [
      center[0] + (x - center[0]) * scale,
      height,
      center[1] + (z - center[1]) * scale,
    ]);
  const profile =
    lod > 0
      ? [low, shrunk(0.8, y + rise * 0.55), shrunk(0.48, y + rise * 0.9), shrunk(0.16, y + rise)]
      : [low, shrunk(0.34, y + rise)];
  loft(out, 'roof', profile, tones.roof, { cap: false });
  const lip = profile.at(-1);
  out.addConvexPolygon('roof', 'palette:#ffffff', lip, [0, 1, 0], (p) => [p[0], p[2]], tones.roof);
}

function archedFrame(out, x, y, z, width, height, lod, slot = 'stone') {
  const half = width / 2;
  const spring = height - half;
  const n = lod === 3 ? 10 : 6;
  const arch = Array.from({ length: n + 1 }, (_, i) => {
    const theta = (Math.PI * i) / n;
    return [x + Math.cos(theta) * half, y + spring + Math.sin(theta) * half, z];
  });
  const shape = [[x + half, y, z], ...arch, [x - half, y, z]];
  out.addConvexPolygon(
    'recess',
    'palette:#ffffff',
    [...shape].reverse(),
    [0, 0, 1],
    (p) => [p[0], p[1]],
    tones.dark,
  );
  if (lod < 2) return;
  beamPath(
    out,
    slot,
    shape.map(([xx, yy, zz]) => [xx, yy, zz + 0.045]),
    lod === 3 ? 0.16 : 0.13,
    0.15,
    tones.molding,
  );
}

/**
 * One arm of the church roof: a round vault between two sloping shoulders, with a round stone gable
 * in a brick arch at both ends.
 */
function vault(out, { axis, from, to, center, half, wall, y, rise }, lod) {
  const n = lod === 0 ? 4 : lod === 1 ? 6 : 14;
  const at = (along, across, height) =>
    axis === 'x' ? [along, height, center + across] : [center + across, height, along];
  const foot = 0.75;
  const arc = (scale) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const theta = (Math.PI * i) / n;
      return [-Math.cos(theta) * half * scale, y + foot + Math.sin(theta) * (rise - foot) * scale];
    });
  const top = arc(1.04);
  for (let i = 0; i < n; i++)
    face(
      out,
      'roof',
      [at(from, ...top[i]), at(to, ...top[i]), at(to, ...top[i + 1]), at(from, ...top[i + 1])],
      i % 2 ? tones.roof : tones.roofLight,
    );
  for (const s of [-1, 1])
    face(
      out,
      'roof',
      [at(from, s * half, y + foot + 0.02), at(to, s * half, y + foot + 0.02), at(to, s * wall, y), at(from, s * wall, y)],
      tones.roof,
    );
  for (const [end, sign] of [
    [from, -1],
    [to, 1],
  ]) {
    const set = end + sign * -0.12;
    const field = [[-half, y - 0.05], ...arc(0.98), [half, y - 0.05]];
    const normal = axis === 'x' ? [sign, 0, 0] : [0, 0, sign];
    const shape = field.map((p) => at(set, ...p));
    const turned = axis === 'x' ? sign < 0 : sign > 0;
    out.addConvexPolygon(
      'stone',
      'palette:#ffffff',
      turned ? [...shape].reverse() : shape,
      normal,
      (p) => (axis === 'x' ? [p[2], p[1]] : [p[0], p[1]]),
      tones.stone,
    );
    for (const s of [-1, 1])
      triangle(
        out,
        'stone',
        [at(set, s * half, y - 0.05), at(set, s * half * 0.98, y + foot), at(set, s * wall, y - 0.05)],
        tones.stone,
      );
    if (lod > 0)
      beamPath(
        out,
        'brick',
        arc(0.97).map((p) => at(end - sign * 0.06, ...p)),
        0.24,
        0.2,
        tones.brick,
      );
  }
}

function porch(out, lod) {
  const x0 = -13.7;
  const x1 = -7.2;
  const width = 9.82;
  const front = transform(out, -Math.PI / 2, [x0, 0, 0]);
  const levels = [0.14, 4.55, plan.church.porchEave];
  box(out, 'stone', [x0 - 0.29, -0.03, -5.02], [x1, 0.2, 5.02], tones.stone);
  box(out, 'stone', [x0, levels[1], -4.91], [x1, levels[2], 4.91], tones.molding);
  for (const z of [-4.5, -1.55, 1.55, 4.5]) {
    box(out, 'stone', [x0, levels[0], z - 0.31], [x0 + 0.53, 4.54, z + 0.31], tones.stone);
    if (lod > 0)
      box(out, 'stone', [x0 - 0.05, 3.3, z - 0.38], [x0 + 0.57, 3.5, z + 0.38], tones.molding);
  }
  for (const z of [-4.91, 4.91]) {
    const side = z > 0 ? 1 : -1;
    box(out, 'stone', [x0 + 2.8, levels[0], z - 0.23], [x0 + 3.42, 4.55, z + 0.23], tones.stone);
    box(out, 'stone', [x1 - 0.43, levels[0], z - 0.21], [x1, 4.55, z + 0.21], tones.stone);
    if (lod > 0) {
      const sideOut = transform(out, side === 1 ? 0 : Math.PI);
      for (const center of [-12.25, -9]) porchArch(sideOut, center * side, 4.93, 1.14, lod);
    }
  }
  if (lod > 0) for (const center of [-3, 0, 3]) porchArch(front, center, 0, 1.19, lod);
  hipRoof(
    out,
    { x: (x0 + x1) / 2, z: 0, width: 7.1, depth: width + 0.65, eave: plan.church.porchEave - 0.03, rise: 1.45 },
    lod,
  );
  // Low walls between the outer columns, and the painted fields over the arches.
  for (const [a, b] of [
    [-4.5, -1.55],
    [1.55, 4.5],
  ])
    box(out, 'stone', [x0 + 0.05, levels[0], a], [x0 + 0.45, 1.2, b], tones.molding);
  if (lod > 0) {
    archedWindow(transform(out, -Math.PI / 2, [x0 - 0.035, 0, 0]), 0, 4.72, 1.5, 1.72, lod, tones.icon);
    for (const z of [-3, 3]) {
      const n = lod === 1 ? 6 : 12;
      const disc = Array.from({ length: n }, (_, i) => {
        const theta = (-2 * Math.PI * i) / n;
        return [x0 - 0.035, 5.72 + Math.sin(theta) * 0.5, z + Math.cos(theta) * 0.5];
      });
      out.addConvexPolygon('recess', 'palette:#ffffff', disc, [-1, 0, 0], (p) => [p[2], p[1]], tones.icon);
    }
  }
  box(out, 'stone', [x0 - 1.05, -0.14, -2.93], [x0 - 0.29, 0.04, 2.93], tones.paving);
}

function porchArch(out, center, z, half, lod) {
  const y = 3.36;
  const n = lod === 3 ? 12 : 7;
  const spring = Array.from({ length: n + 1 }, (_, i) => {
    const theta = (Math.PI * i) / n;
    return [center + Math.cos(theta) * half, y + Math.sin(theta) * half, z];
  });
  beamPath(out, 'stone', spring, 0.23, 0.34, tones.molding);
  for (let i = 0; i < n; i++) {
    const a = spring[i],
      b = spring[i + 1];
    face(out, 'stone', [b, a, [a[0], 4.57, z], [b[0], 4.57, z]], tones.stone);
  }
}

function church(out, lod) {
  const outline = orientedRing(churchTrace.map(([x, z]) => [Math.max(x, -7.22), z]));
  const mainEave = plan.church.eave;
  const simple = lod === 0 ? outline.filter((_, i) => i % 2 === 0) : outline;
  wallBand(out, 'masonry', simple, -2.9, 0.46, tones.foundation, 0.17);
  wallBand(out, 'stone', simple, 0.46, mainEave, tones.stone);
  for (const y of lod === 0 ? [7.48] : [1.24, 2.85, 3.89, 5.65, 6.95, 7.48])
    wallBand(out, 'brick', simple, y, y + (y === 7.48 ? 0.22 : 0.13), tones.brick, 0.068);
  wallBand(out, 'stone', simple, mainEave - 0.12, mainEave + 0.14, tones.molding, 0.16);
  vault(out, { axis: 'x', from: -7.35, to: 4.2, center: 0, half: 3.65, wall: 5.2, y: mainEave, rise: 3.35 }, lod);
  vault(out, { axis: 'z', from: -4.75, to: 4.75, center: 6.7, half: 2.75, wall: 3.6, y: mainEave, rise: 2.7 }, lod);
  for (const [offset, range, center] of [
    [-1, [3, 17], [6.8, -4.6]],
    [0, [15, 29], [10.9, 0]],
    [1, [27, 40], [6.7, 4.6]],
  ]) {
    const points = churchTrace.slice(...range);
    const outline = orientedRing(lod === 0 ? points.filter((_, i) => i % 2 === 0) : points);
    vaultedRoof(out, outline, center, mainEave + 0.025, offset === 0 ? 1.16 : 1.34, lod);
  }
  if (lod > 0) {
    for (const angle of [0, Math.PI]) {
      const side = transform(out, angle);
      archedFrame(side, -4.4 * Math.cos(angle), 3.02, 4.968, 0.97, 2.15, lod);
      const bezels = [
        [4.8, 2.86, 8.04],
        [7.4, 2.86, 8.69],
        [9.1, 2.86, 7.6],
      ];
      for (const [x, y, z] of bezels) archedFrame(side, x * Math.cos(angle), y, z, 0.62, 1.75, lod);
      if (lod > 1) {
        for (const x of [-5.87, -2.83, 1.13]) {
          loft(
            side,
            'brick',
            [radialRing(0.43, 0.17, 0.2, 7, [x, 4.95]), radialRing(6.76, 0.17, 0.2, 7, [x, 4.95])],
            tones.brick,
          );
        }
      }
    }
    archedFrame(transform(out, Math.PI / 2, [16.12, 0, 0]), 0, 2.84, 0, 0.77, 2, lod);
  }
  const [drumX, drumZ] = plan.church.drumCenter;
  // The square base under the drum, as it is mapped, with its own narrow eave.
  const base = plan.church.drumBaseHalf;
  const square = (y, half) => [
    [drumX - half, y, drumZ - half],
    [drumX - half, y, drumZ + half],
    [drumX + half, y, drumZ + half],
    [drumX + half, y, drumZ - half],
  ];
  loft(out, 'stone', [square(mainEave, base), square(plan.church.drumBase - 0.5, base)], tones.stone);
  if (lod > 0)
    for (const y of [9.35, 10.1, 10.85])
      loft(out, 'brick', [square(y, base + 0.03), square(y + 0.13, base + 0.03)], tones.brick, { cap: false });
  loft(
    out,
    'roof',
    [square(plan.church.drumBase - 0.52, base + 0.4), square(plan.church.drumBase - 0.42, base + 0.4), square(plan.church.drumBase + 0.05, 2.45)],
    tones.roof,
  );
  const center = [drumX, drumZ];
  const start = plan.church.drumBase;
  const radial = (y, size, sides = 8) =>
    radialRing(start + y, size, size, sides, center, Math.PI / 8);
  loft(out, 'stone', [radial(-0.2, 2.42), radial(4.47, 2.42)], tones.stone);
  for (const y of lod === 0 ? [4.45] : [0.81, 2.7, 4.23, 4.45])
    loft(out, 'brick', [radial(y, 2.48), radial(y + 0.12, 2.48)], tones.brick, { cap: false });
  if (lod > 0) {
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      const facade = transform(out, angle, [drumX, start, drumZ]);
      archedFrame(facade, 0, 1.27, 2.242, 0.79, 2.15, lod);
    }
  }
  const cap = lod === 0 ? 8 : 16;
  loft(
    out,
    'roof',
    [
      radial(4.52, 2.73, cap),
      radial(4.84, 2.6, cap),
      radial(5.49, 2.49, cap),
      radial(6.18, 1.82, cap),
      radial(6.66, 0.73, cap),
      radial(6.86, 0.12, cap),
    ],
    tones.roof,
  );
  cross(out, drumX, start + 6.86, drumZ, 1.05, lod);
  porch(out, lod);
}

function cross(out, x, y, z, height, lod) {
  const stem = lod > 0 ? 0.064 : 0.086;
  box(out, 'roof', [x - stem, y, z - stem], [x + stem, y + height, z + stem], tones.seam);
  box(
    out,
    'roof',
    [x - height * 0.28, y + height * 0.57, z - stem],
    [x + height * 0.28, y + height * 0.57 + stem, z + stem],
    tones.seam,
  );
}

/** A round-headed opening in the local wall plane, with a dark pane and a light mullion. */
function archedWindow(out, x, sill, width, height, lod, tint = tones.dark) {
  const half = width / 2;
  const n = lod > 1 ? 8 : 3;
  const shape = [[x - half, sill, 0]];
  shape.push([x + half, sill, 0]);
  for (let i = 0; i <= n; i++) {
    const theta = (Math.PI * i) / n;
    shape.push([
      x + Math.cos(theta) * half,
      sill + height - half * 0.62 + Math.sin(theta) * half * 0.62,
      0,
    ]);
  }
  out.addConvexPolygon('recess', 'palette:#ffffff', shape, [0, 0, 1], (p) => [p[0], p[1]], tint);
  if (lod > 1 && width > 1.3 && tint === tones.dark)
    for (const shift of [-half / 3, half / 3])
      box(
        out,
        'recess',
        [x + shift - 0.045, sill, 0.012],
        [x + shift + 0.045, sill + height * 0.86, 0.05],
        tones.wood,
      );
}

function window(out, x, sill, width, height, lod) {
  const left = x - width / 2;
  const right = x + width / 2;
  face(
    out,
    'recess',
    [
      [left, sill, 0],
      [right, sill, 0],
      [right, sill + height, 0],
      [left, sill + height, 0],
    ],
    tones.dark,
  );
  if (lod > 1) {
    box(
      out,
      'plaster',
      [left - 0.12, sill - 0.105, -0.14],
      [right + 0.12, sill, 0.141],
      tones.ivory,
    );
    box(out, 'recess', [x - 0.048, sill, 0.012], [x + 0.048, sill + height, 0.064], tones.wood);
  }
}

function rangeWalls(out, lod) {
  const outline = orientedRing(rangeOutline);
  const near = ([x, z], [a, b]) => Math.hypot(x - a, z - b) < 0.4;
  const corner = Object.fromEntries(
    Object.entries(river.corners).map(([name, i]) => [name, rangeTrace[i]]),
  );
  const between = (a, b, p, q) => (near(a, p) && near(b, q)) || (near(a, q) && near(b, p));
  /** The outside face of one wall as local x along it, y up and z out, and its length. */
  const plane = (a, b) => {
    const angle = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    return {
      length: Math.hypot(b[0] - a[0], b[1] - a[1]),
      local: transform(out, angle, [a[0] + Math.sin(angle) * 0.035, 0, a[1] + Math.cos(angle) * 0.035]),
    };
  };
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    const riverWall = between(a, b, corner.north, corner.south);
    const front = between(a, b, corner.pavilionNorth, corner.pavilionSouth);
    const pavilionNorth = between(a, b, corner.south, corner.pavilionNorth);
    const pavilionSouth = between(a, b, corner.pavilionSouth, river.towerCorner.point);
    const highBase = [a, b].every((p) => river.highBase.some((k) => near(p, rangeTrace[k])));
    // Where the white plaster ends and the stone foot begins.
    const foot = riverWall
      ? river.wallFoot
      : front || pavilionNorth || pavilionSouth
        ? river.pavilionStone
        : highBase
          ? river.highBaseTop
          : 0.5;
    const quad = (slot, low, high, color, push = 0) => {
      const [c, d] = ringAt([a, b], 0, push);
      face(out, slot, [[c[0], low, c[2]], [d[0], low, d[2]], [d[0], high, d[2]], [c[0], high, c[2]]], color);
    };
    quad('plaster', foot - 0.25, 7.19, tones.plaster);
    quad('masonry', footing, foot, tones.foundation, 0.055);
    if (lod === 0) continue;
    quad('plaster', 7.01, 7.28, tones.ivory, 0.12);
    const { length, local } = plane(a, b);
    if (length < 2.7) continue;
    if (riverWall) {
      // Distances are kept from the north corner, as they were read from the photograph.
      const along = (d) => (near(a, corner.north) ? d : length - d);
      for (const d of river.upperWindows) window(local, along(d), 5.22, 0.84, 1.34, lod);
      for (const d of river.lowerWindows) window(local, along(d), 2.5, 0.88, 1.3, lod);
      continue;
    }
    if (front || pavilionNorth || pavilionSouth) {
      // Meters from the outer corner that the wall shares with the front.
      const outer = front || pavilionSouth ? corner.pavilionSouth : corner.pavilionNorth;
      const from = (d) => (near(a, outer) ? d : length - d);
      const large = front ? [2.63, 4.87, 7.14] : [1.45, 3.75];
      const blind = front ? [2.37, 4.15, 5.93, 7.74] : [1.3, 3.6];
      for (const d of large) archedWindow(local, from(d), 4.92, 1.6, 1.78, lod);
      for (const d of front ? [3.56, 6.1] : [2.6]) window(local, from(d), 1.92, 0.8, 1.2, lod);
      if (lod > 1)
        for (const d of blind) archedWindow(local, from(d), river.pavilionStone, 1.05, 1.15, lod, tones.foundation);
      continue;
    }
    const bays = Math.max(1, Math.round(length / 3.24));
    for (let bay = 0; bay < bays; bay++) {
      const px = (length * (bay + 0.5)) / bays;
      window(local, px, 4.65, 0.94, 1.34, lod);
      if (length > 4.9 && (bay % 3 !== 2 || length > 12)) window(local, px, 1.96, 0.78, 1.15, lod);
    }
  }
  // A flat roof just under the eaves closes the corners the hipped roofs leave between them.
  const deck = earcut(outline.flat());
  for (let i = 0; i < deck.length; i += 3) {
    const [a, b, c] = [deck[i], deck[i + 1], deck[i + 2]].map((k) => [outline[k][0], 7.1, outline[k][1]]);
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    triangle(out, 'roof', up ? [a, b, c] : [a, c, b], tones.roofLight);
  }
  for (const span of lod === 0 ? rangeRoofs.slice(0, 4) : rangeRoofs)
    hipRoof(out, span, lod);
}

/** The strip of ground at the foot of the river front, and the stone bank below it. */
function riverBank(out, lod) {
  const { stripY, slopeFoot } = river.quay;
  const [edge, slope, inner] = ['edge', 'slope', 'inner'].map((name) =>
    river.quay[name].filter((_, i) => lod > 0 || ![1, 3, 7].includes(i)),
  );
  for (let i = 0; i < edge.length - 1; i++) {
    const [a, b] = [edge[i], edge[i + 1]];
    const [c, d] = [inner[i], inner[i + 1]];
    const at = ([x, z], y) => [x, y, z];
    const out2 = (k) => [edge[k][0] + slope[k][0], edge[k][1] + slope[k][1]];
    face(out, 'masonry', [at(c, stripY), at(d, stripY), at(b, stripY), at(a, stripY)], tones.grass);
    const [e, f] = [out2(i), out2(i + 1)];
    face(out, 'masonry', [at(b, stripY), at(a, stripY), at(e, slopeFoot), at(f, slopeFoot)], tones.revetment);
    face(out, 'masonry', [at(f, slopeFoot), at(e, slopeFoot), at(e, footing), at(f, footing)], tones.pier);
  }
  // Both ends of the bank run back into the walls.
  for (const k of [0, edge.length - 1]) {
    const foot = [edge[k][0] + slope[k][0], edge[k][1] + slope[k][1]];
    const [c, a] = [inner[k], edge[k]];
    face(
      out,
      'masonry',
      [[c[0], stripY, c[1]], [a[0], stripY, a[1]], [foot[0], slopeFoot, foot[1]], [foot[0], footing, foot[1]]],
      tones.revetment,
    );
    triangle(
      out,
      'masonry',
      [[c[0], stripY, c[1]], [foot[0], footing, foot[1]], [c[0], footing, c[1]]],
      tones.revetment,
    );
  }
}

/** One leaning gray buttress on the river wall: stations along the wall, their top and their reach. */
function buttress(out, stations, lod) {
  const [north, south] = [rangeTrace[river.corners.north], rangeTrace[river.corners.south]];
  const length = Math.hypot(south[0] - north[0], south[1] - north[1]);
  const along = [(south[0] - north[0]) / length, (south[1] - north[1]) / length];
  const outwards = [along[1], -along[0]];
  const point = (d, reach, y) => [
    north[0] + along[0] * d + outwards[0] * reach,
    y,
    north[1] + along[1] * d + outwards[1] * reach,
  ];
  const low = river.quay.stripY - 0.6;
  const used = lod > 0 ? stations : [stations[0], stations.at(-1)];
  for (let i = 0; i < used.length - 1; i++) {
    const [p, q] = [used[i], used[i + 1]];
    face(
      out,
      'masonry',
      [point(p.foot, p.reach, low), point(q.foot, q.reach, low), point(q.at, 0.5, q.top), point(p.at, 0.5, p.top)],
      tones.pier,
    );
    face(
      out,
      'masonry',
      [point(p.at, 0.5, p.top), point(q.at, 0.5, q.top), point(q.at, -0.3, q.top + 0.35), point(p.at, -0.3, p.top + 0.35)],
      tones.pier,
    );
  }
  for (const s of [used[0], used.at(-1)])
    face(
      out,
      'masonry',
      [point(s.foot, -0.3, low), point(s.foot, s.reach, low), point(s.at, 0.5, s.top), point(s.at, -0.3, s.top + 0.35)],
      tones.pier,
    );
}

function retainingWall(out, lod) {
  riverBank(out, lod);
  for (const { stations } of river.buttresses) buttress(out, stations, lod);
  const { courtY, courtWest, courtEdge } = river;
  for (let i = 0; i < courtEdge.length - 1; i++) {
    const [x1, z1] = courtEdge[i];
    const [x2, z2] = courtEdge[i + 1];
    face(
      out,
      'masonry',
      [
        [courtWest, courtY, z1],
        [courtWest, courtY, z2],
        [x2, courtY, z2],
        [x1, courtY, z1],
      ],
      tones.paving,
    );
  }
  const first = courtEdge[0][1];
  const last = courtEdge.at(-1)[1];
  const banks = orientedRing([[courtWest, first], [courtWest, last], ...[...courtEdge].reverse()]);
  wallBand(out, 'masonry', banks, footing, courtY - 0.08, tones.foundation);
}

/** A round tower: plain shaft, low cone, and a slender lantern in one or two steps under a small dome. */
function roundTower(out, { center, foot, bands, cone, steps, dome, crossHeight }, lod) {
  const sides = lod === 0 ? 6 : lod === 1 ? 8 : 16;
  const ring = (y, radius) => radialRing(y, radius, radius, sides, center, Math.PI / sides);
  let low = foot;
  for (const { top, radius, slot, tone } of lod > 0 ? bands : bands.slice(-1)) {
    loft(out, slot, [ring(low, radius), ring(top, radius)], tones[tone], { cap: false });
    if (lod > 1) loft(out, 'brick', [ring(top - 0.16, radius + 0.09), ring(top + 0.02, radius + 0.09)], tones.brick);
    low = top;
  }
  const shaft = bands.at(-1);
  if (lod > 1 && shaft.courses)
    for (let y = bands.at(-2).top + 0.62; y < shaft.top - 0.4; y += 0.62)
      loft(out, 'brick', [ring(y, shaft.radius + 0.03), ring(y + 0.13, shaft.radius + 0.03)], tones.brick, { cap: false });
  // Far away each eave is one sloping ring, without its thin edge.
  const hood = (at, eave, high, neck) =>
    loft(
      out,
      'roof',
      [ring(at, eave), ...(lod > 0 ? [ring(at + 0.13, eave)] : []), ring(high, neck)],
      tones.roof,
      lod > 0 ? {} : { cap: false },
    );
  hood(shaft.top - 0.04, cone.eave, cone.top, cone.neck);
  let y = cone.top - 0.2;
  for (const { top, radius, eave, openings, slot, tone } of steps) {
    loft(out, slot, [ring(y, radius), ring(top, radius)], tones[tone], { cap: false });
    if (lod > 0 && openings)
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        const pane = transform(out, angle, [
          center[0] + Math.sin(angle) * (radius + 0.035),
          0,
          center[1] + Math.cos(angle) * (radius + 0.035),
        ]);
        archedWindow(pane, 0, y + 0.65, radius * 0.36, top - y - 1.05, lod);
      }
    hood(top - 0.04, eave, top + 0.4, radius * 0.94);
    y = top + 0.3;
  }
  const last = steps.at(-1);
  const base = last.top + 0.08;
  const profile = lod < 2 ? [[0, 0.97], [0.6, 0.72], [1, 0.05]] : [[0, 0.97], [0.3, 0.9], [0.6, 0.72], [0.85, 0.42], [1, 0.05]];
  loft(out, 'roof', profile.map(([u, v]) => ring(base + (dome - base) * u, last.eave * v)), tones.roof);
  cross(out, center[0], dome - 0.03, center[1], crossHeight, lod);
}

function build(out, lod) {
  retainingWall(out, lod);
  rangeWalls(out, lod);
  church(out, lod);
  for (const tower of river.towers) roundTower(out, tower, lod);
  if (lod > 1)
    for (const [x, z] of river.chimneys)
      box(out, 'plaster', [x - 0.32, 9.8, z - 0.32], [x + 0.32, 11.05, z + 0.32], tones.ivory);
}

export const coziaSkyline = outward((out) => build(out, 0), { grade: -13, maxTriangles: 1000 });
export const coziaDistrict = outward((out) => build(out, 1), { grade: -13, maxTriangles: 4000 });
export const coziaStreet = outward((out) => build(out, 2), { grade: -13 });
export const coziaCloseup = outward((out) => build(out, 3), { grade: -13 });

const recipe = 'cozia-monastery-model.mjs';
const camera = [94, 41, 58];
const lookAt = [14, 5.8, 0];
export const coziaModel = {
  id: plan.model,
  key: plan.model,
  title: plan.title,
  cell: plan.cell,
  wikidataId: plan.wikidataId,
  recipe,
  recipeDependencies: ['heritage-tower-detail-mesh.mjs'],
  surfaces,
  category: 'landmark',
  build: coziaCloseup,
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-003.PROGRESS.md',
  brief:
    'Cozia Monastery on the Olt: a white two-storey river range that stands straight up from the bank with two gray stone buttresses, a pavilion with three arched windows, two slender round towers with lanterns, gray-green hipped roofs, and the trilobed church with its tall drum in the court, as photographed in 2009.',
  camera,
  lookAt,
  sunDirection: [44, 50, 27],
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: [
    'stone_ashlar',
    'stone_limestone_raw',
    'brick',
    'plaster_lime',
    'metal_standing_seam',
  ],
  qaCameras: [
    { name: 'olt-riverfront-and-buttresses', position: [94, 5.6, 35], lookAt: [27, 4, 0] },
    { name: 'church-porch-and-trilobed-sanctuary', position: [-34, 12, 19], lookAt: [1, 7, 0] },
    { name: 'domed-drum-and-monastery-court', position: [-20, 29, -13], lookAt: [13, 6, 0] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'olt-frontage-' + reviewLod,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `content/worldgen/source/places/${plan.cell}/${plan.model}/models/${recipe}`,
    level: 'skyline',
    export: 'coziaSkyline',
    errorMeters: 0.48,
    surfaces,
    authoredLevels: Object.fromEntries(
      [
        ['district', 'coziaDistrict', 0.25],
        ['street', 'coziaStreet', 0.095],
        ['closeup', 'coziaCloseup', 0.041],
      ].map(([level, name, errorMeters]) => [level, { export: name, errorMeters, surfaces }]),
    ),
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original geometry under repository license. Public-domain photographs and album plates already on Qualla. Native OpenStreetMap data under ODbL 1.0.',
};
