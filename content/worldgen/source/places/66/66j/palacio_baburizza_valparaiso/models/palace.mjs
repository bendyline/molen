import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  fan,
  lathe,
  opening,
  quad4,
  rgb,
  tower,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import fit from '../native-map.json' with { type: 'json' };
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.89 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.74, metallic: 0.32 },
  slate: { slot: 'trim', graph: 'slate', roughness: 0.91 },
  oak: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.83 },
  tiles: { slot: 'trim', graph: 'tile_glazed', roughness: 0.83 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.66 },
};

const tone = Object.fromEntries(
  Object.entries({
    stucco: 'f0eee4',
    shade: 'd4d1bf',
    base: '788b9a',
    copper: '75978a',
    seam: '487365',
    ink: '344338',
    windows: '4d6a69',
    sage: '788779',
    red: '936557',
    yellow: 'c1a371',
    wood: '63584a',
    baluster: 'd9d9cd',
    tileWhite: 'e8e5d4',
  }).map(([k, v]) => [k, rgb(v)]),
);

// Street coordinates derive from OSM way 334756681 v8. Along-street s increases from the
// east corner to the south corner of Montealegre. The n axis points inward toward the garden.
const radians = Math.PI / 180;
const metersPerDegree = 6378137 * radians;
const local = ([lon, lat]) => [
  (lon - site.anchor[0]) * metersPerDegree * Math.cos(site.anchor[1] * radians),
  (site.anchor[1] - lat) * metersPerDegree,
];
const eastCorner = local(fit.nativePolygon[2]);
const southCorner = local(fit.nativePolygon[1]);
const southReturn = local(fit.nativePolygon[0]);
const paseoCorner = local(fit.nativePolygon[3]);
const span = southCorner.map((value, axis) => value - eastCorner[axis]);
const streetLength = Math.hypot(...span);
const alongS = span.map((value) => value / streetLength);
const crossStreet = [-alongS[1], alongS[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const neg = (vector) => vector.map((value) => -value);
const paseoRun = paseoCorner.map((value, axis) => value - eastCorner[axis]);
const paseoSkew = dot(paseoRun, alongS) / dot(paseoRun, crossStreet);
const inward = crossStreet.map((value, axis) => value + paseoSkew * alongS[axis]);
export const P = (s, n) => [
  eastCorner[0] + alongS[0] * s + inward[0] * n,
  eastCorner[1] + alongS[1] * s + inward[1] * n,
];
const planOf = ([x, z]) => {
  const delta = [x - eastCorner[0], z - eastCorner[1]];
  const depth = dot(delta, crossStreet);
  return [dot(delta, alongS) - paseoSkew * depth, depth];
};

// VF4Q, RFR2 and VC7W are the independent 2024 Open Buildings roof detections. Retain the
// measured street corners. Round the projected roof breaks to an architectural module and
// allow for roof overhang and visible lean in the raised roof detection. See the evidence note.
const junction = 17.6;
const streetDepth = Math.round(planOf(southReturn)[1] * 2) / 2;
const hallStart = 5;
const salonStart = 12.5;
const hallDepth = 16.5;
const gardenDepth = 19;
const courtWidth = 2.5;
const plan = {
  mansion: [0, junction, 0, streetDepth],
  second: [junction, streetLength, 0, streetDepth],
  hall: [hallStart, salonStart, streetDepth, hallDepth],
  salon: [salonStart, junction, streetDepth, gardenDepth],
  rear: [junction, streetLength - 0.5, streetDepth + courtWidth, gardenDepth],
  bridge: [junction + 2.7, junction + 5.5, streetDepth, streetDepth + courtWidth],
  porch: [0.9, hallStart - 0.25, streetDepth, streetDepth + 1.8],
};
const ring = ([s0, s1, n0, n1]) => [P(s0, n0), P(s1, n0), P(s1, n1), P(s0, n1)];
const len = (a, b) => b - a;

const [, , , porchEnd] = plan.porch;
// Follow the building bases. The open court below the bridge and the gardens remain host terrain.
export const groundOutline = [
  [0, 0], [streetLength, 0], [streetLength, streetDepth], [junction, streetDepth],
  [junction, streetDepth + courtWidth], [streetLength - 0.5, streetDepth + courtWidth],
  [streetLength - 0.5, gardenDepth], [salonStart, gardenDepth],
  [salonStart, hallDepth], [hallStart, hallDepth], [hallStart, streetDepth],
  [plan.porch[1], streetDepth], [plan.porch[1], porchEnd], [plan.porch[0], porchEnd],
  [plan.porch[0], streetDepth], [0, streetDepth],
].map(([s, n]) => P(s, n));
export const groundCap = 0.82;

// Facade frames (u in metres). Montealegre: u from the south corner toward the east corner.
const front = facade(P(streetLength, 0), neg(alongS));
const frontU = (s) => streetLength - s;
// Paseo Yugoslavo end of the mansion: u from the east corner toward the garden.
const paseo = facade(P(0, 0), inward);
// Garden (north-west) faces at plan line n, u from s0; north-east faces at plan line s, u from n0.
const garden = (s0, n) => facade(P(s0, n), alongS);
const northeast = (s, n0) => facade(P(s, n0), inward);
const southwest = (s, n1) => facade(P(s, n1), neg(inward));
const point = (F, u, y, d = 0) => F.P(u, y, d);
const xz = ([x, , z]) => [x, z];

const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const facing = (points, hint) => {
  const n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  return n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] >= 0 ? points : points.toReversed();
};

function rangeBody(out, box, eave, baseTop = 1.24) {
  const shell = withFootprintCaps(out);
  extrude(shell, 'base', ring(box), -9.66, baseTop, tone.base);
  extrude(shell, 'wall', ring(box), baseTop, eave, tone.stucco);
}

function curvedEaves(out, F, u0, u1, depth, yAt, lod) {
  const divisions = [3, 7, 11, 19][lod];
  for (let i = 0; i < divisions; i++) {
    const a = u0 + ((u1 - u0) * i) / divisions,
      b = u0 + ((u1 - u0) * (i + 1)) / divisions;
    const ay = yAt(a),
      by = yAt(b);
    quad4(
      out,
      'copper',
      F.P(a, ay, depth),
      F.P(b, by, depth),
      F.P(b, by + 0.56, 0),
      F.P(a, ay + 0.56, 0),
      tone.copper,
    );
    quad4(
      out,
      'oak',
      F.P(b, by - 0.2, depth),
      F.P(a, ay - 0.2, depth),
      F.P(a, ay - 0.2, 0),
      F.P(b, by - 0.2, 0),
      tone.ink,
    );
    beamPath(out, 'oak', [F.P(a, ay - 0.1, depth), F.P(b, by - 0.1, depth)], 0.16, 0.19, tone.ink);
    if (lod > 1 && i % 2 === 0) {
      beamPath(
        out,
        'oak',
        [F.P(a, ay - 0.225, 0.11), F.P(a, ay - 0.225, depth - 0.14)],
        0.09,
        0.077,
        tone.yellow,
      );
    }
  }
}

// Generic mansard over a range whose ridge runs along s: steep lower slope from the eave to a
// break 1.35 m inside the wall line, then a low upper slope to the estimated 14.03 m ridge.
function mansard(out, [s0, s1, n0, n1], eave, lod) {
  const depth = len(n0, n1);
  const profile = [
    [-0.35, eave - 0.25],
    [1.35, 12.1],
    [depth / 2, 14.03],
    [depth - 1.35, 12.1],
    [depth + 0.35, eave - 0.25],
  ];
  const at = (s, d, y) => {
    const [x, z] = P(s, n0 + d);
    return [x, y, z];
  };
  for (let i = 0; i + 1 < profile.length; i++) {
    const [[d0, y0], [d1, y1]] = profile.slice(i, i + 2);
    const quad = [at(s0, d0, y0), at(s1, d0, y0), at(s1, d1, y1), at(s0, d1, y1)];
    quad4(out, 'copper', ...facing(quad, [0, 1, 0]), tone.copper);
    if (lod > 1) {
      const divisions = Math.round(len(s0, s1) / (lod === 2 ? 1.3 : 0.6));
      for (let j = 1; j < divisions; j++) {
        const s = s0 + ((s1 - s0) * j) / divisions;
        beamPath(
          out,
          'copper',
          [at(s, d0, y0 + 0.017), at(s, d1, y1 + 0.017)],
          0.034,
          0.047,
          tone.seam,
        );
      }
    }
  }
  const end = profile.slice(1, -1);
  for (const [s, hint] of [
    [s0, [-alongS[0], 0, -alongS[1]]],
    [s1, [alongS[0], 0, alongS[1]]],
  ]) {
    const panel = [at(s, 0, eave), ...end.map(([d, y]) => at(s, d, y)), at(s, depth, eave)];
    fan(out, 'wall', facing(panel, hint), tone.stucco);
  }
  if (lod > 0) {
    for (const d of [-0.3, depth + 0.3])
      beamPath(out, 'oak', [at(s0, d, eave - 0.3), at(s1, d, eave - 0.3)], 0.24, 0.34, tone.ink);
    for (const s of [s0, s1])
      beamPath(
        out,
        'oak',
        profile.map(([d, y]) => at(s, d, y - 0.105)),
        0.202,
        0.195,
        tone.ink,
      );
  }
}

function roofRun(out, a, b, width, eave, ridge, lod, across) {
  const run = b.map((value, axis) => value - a[axis]);
  const length = Math.hypot(...run);
  const direction = run.map((value) => value / length);
  const transverse = across ?? [-direction[1], direction[0]];
  const point = (u, y, d) => [
    a[0] + direction[0] * u + transverse[0] * d,
    y,
    a[1] + direction[1] * u + transverse[1] * d,
  ];
  const overhang = 0.39;
  const halfWidth = width / 2;
  const h = halfWidth + overhang;
  const down = ((ridge - eave) * overhang) / halfWidth;
  const left = -overhang, right = length + overhang;
  for (const side of [-1, 1]) {
    const edge = side * h;
    quad4(out, 'copper', ...facing([
      point(left, eave - down, edge), point(right, eave - down, edge),
      point(right, ridge, 0), point(left, ridge, 0),
    ], [0, 1, 0]), tone.copper);
    quad4(out, 'copper', ...facing([
      point(left, eave - down - 0.02, edge), point(right, eave - down - 0.02, edge),
      point(right, eave - 0.02, side * halfWidth), point(left, eave - 0.02, side * halfWidth),
    ], [0, -1, 0]), tone.copper);
  }
  for (const [u, side] of [[0, -1], [length, 1]]) {
    fan(out, 'wall', facing([
      point(u, eave - 0.035, -halfWidth), point(u, ridge, 0), point(u, eave - 0.035, halfWidth),
    ], [direction[0] * side, 0, direction[1] * side]), tone.stucco);
    if (lod === 0) continue;
    for (const edge of [-h, h]) {
      const overhangEnd = u + side * overhang;
      quad4(out, 'copper', ...facing([
        point(u, eave - down - 0.02, edge), point(overhangEnd, eave - down - 0.02, edge),
        point(overhangEnd, ridge - 0.02, 0), point(u, ridge - 0.02, 0),
      ], [0, -1, 0]), tone.copper);
    }
  }
  if (lod === 0) return;
  const start = -0.401,
    end = length + 0.401;
  for (const side of [-1, 1]) {
    const z = h * side;
    const e = eave - down - 0.075;
    beamPath(out, 'oak', [point(start, e, z), point(end, e, z)], 0.168, 0.164, tone.ink);
    for (const u of [start, end])
      beamPath(out, 'oak', [point(u, ridge + 0.04, 0), point(u, e, z)], 0.207, 0.19, tone.wood);
    if (lod > 1) {
      const steps = Math.max(4, Math.round(length / (lod === 2 ? 1.1 : 0.5)));
      for (let i = 1; i < steps; i++) {
        const u = start + ((end - start) * i) / steps;
        beamPath(
          out,
          'copper',
          [point(u, ridge + 0.062, 0), point(u, e + 0.112, z)],
          0.039,
          0.034,
          tone.seam,
        );
      }
    }
  }
}

function windows(out, f, list, lod) {
  for (const { u, y, w, h, round = false } of list) {
    if (lod === 0) {
      const left = u - w / 2,
        right = u + w / 2;
      quad4(
        out,
        'dark',
        f.P(left, y, 0.058),
        f.P(right, y, 0.058),
        f.P(right, y + h, 0.058),
        f.P(left, y + h, 0.058),
        tone.windows,
      );
      continue;
    }
    opening(out, f, u, y, w, h, {
      head: round ? 'round' : 'flat',
      glassSlot: 'dark',
      frameSlot: 'oak',
      glass: tone.windows,
      frame: tone.sage,
      // The 9 cm surrounds and sills are below the district error; street and closer frame them.
      frameWidth: lod > 1 ? 0.091 : 0,
      frameDepth: 0.13,
      d: 0.052,
      mullions: lod > 1 ? Math.max(1, Math.round(w / 0.96) - 1) : 0,
      transoms: lod > 1 ? 1 : 0,
      sill: !round,
    });
  }
}

// Generic bay rule for plain wall runs: one window per ~3.4 m, evenly spaced, round-headed
// ground-floor sash under rectangular upper sash (sizes read from the Commons photographs).
function bays(u0, u1, rows, spacing = 3.4) {
  const count = Math.max(1, Math.round((u1 - u0) / spacing));
  return Array.from({ length: count }, (_, i) => u0 + ((u1 - u0) * (i + 0.5)) / count).flatMap(
    (u) => rows.map((row) => ({ u, ...row })),
  );
}

function checker(out, F, u0, u1, y0, y1, lod) {
  if (lod === 0) {
    fbox(out, 'tiles', F, u0, u1, y0, y1, 0.006, 0.041, tone.red);
    return;
  }
  const size = lod === 1 ? 0.6 : 0.39;
  for (let r = 0; y0 + r * size < y1 - 0.013; r++) {
    for (let i = 0; u0 + i * size < u1 - 0.013; i++) {
      if ((i + r) % 2) continue;
      const u = u0 + i * size,
        y = y0 + r * size;
      quad4(
        out,
        'tiles',
        F.P(u, y, 0.038),
        F.P(Math.min(u + 0.87 * size, u1), y, 0.038),
        F.P(Math.min(u + 0.87 * size, u1), Math.min(y + size * 0.9, y1), 0.038),
        F.P(u, Math.min(y + size * 0.9, y1), 0.038),
        tone.red,
      );
    }
  }
}

function turret(out, center, base, neck, cap, height, lod, main, facingAngle) {
  const shell = withFootprintCaps(out);
  const n = [6, 12, 18, 24][lod],
    r = main ? 1.7 : 1.17;
  if (main) tower(shell, 'base', center, r + 0.06, n, -7.95, base + 0.12, tone.base);
  tower(shell, 'wall', center, r, n, base, neck, tone.stucco);
  (lod === 0 ? [neck - 0.09] : [base + 0.17, neck - 0.59, neck - 0.09]).forEach((h, i) => {
    tower(shell, 'wall', center, r + 0.1 + i * 0.038, n, h - 0.12, h + 0.115, tone.shade);
  });
  if (lod > 0) {
    const angles = (main ? [-0.55, 0, 0.55] : [-0.4, 0.4]).map((a) => facingAngle + a);
    for (const a of angles) {
      const nx = Math.cos(a),
        nz = Math.sin(a);
      const frame = facade(
        center.map((v, i) => v + (i ? nz : nx) * r * 0.982),
        [nz, -nx],
      );
      windows(
        out,
        frame,
        [{ u: 0, y: neck - (main ? 2.6 : 1.8), w: main ? 0.8 : 0.48, h: main ? 1.75 : 1.13 }],
        lod,
      );
    }
  }
  lathe(
    out,
    'copper',
    center,
    [
      [neck, r + 0.2, r + 0.2],
      [neck + 0.16, r + 0.19, r + 0.19],
      [cap, r * 0.72, r * 0.72],
      [cap + height * 0.52, r * 0.45, r * 0.45],
      [cap + height * 0.85, r * 0.18, r * 0.18],
      [cap + height, r * 0.055, r * 0.055],
    ],
    n,
    tone.copper,
  );
  lathe(
    out,
    'slate',
    center,
    [
      [cap + height, r * 0.065, r * 0.065],
      [cap + height + 0.34, r * 0.085, r * 0.085],
      [cap + height + 0.61, r * 0.05, r * 0.05],
      [cap + height + 1.13, 0.018, 0.018],
    ],
    Math.min(n, 10),
    tone.ink,
  );
}

// Montealegre elevation, east to west as the Commons photographs show it: corner oriel, chimney,
// mansard range with a dormer, gabled pavilion with the two balconies, tower; the second house
// continues the same front. Positions along the front follow those photographs' proportions.
const towerU = frontU(junction) + 1.9;
const pavilion = [towerU + 1.85, towerU + 1.85 + 6];
const pavilionU = (pavilion[0] + pavilion[1]) / 2;
const chimneyU = frontU(0) - 2.9;

function mansionStreetRange(out, lod) {
  rangeBody(out, plan.mansion, 8.98);
  mansard(out, plan.mansion, 8.98, lod);
  const f = front;
  // Gabled pavilion projecting 0.5 m from the front, ridge running back into the range.
  const body = [
    xz(point(f, pavilion[0], 0, 0.5)),
    xz(point(f, pavilion[1], 0, 0.5)),
    xz(point(f, pavilion[1], 0, -5.5)),
    xz(point(f, pavilion[0], 0, -5.5)),
  ];
  const shell = withFootprintCaps(out);
  extrude(shell, 'base', body, -9.66, 1.24, tone.base);
  extrude(shell, 'wall', body, 1.24, 10.01, tone.stucco);
  roofRun(
    out,
    xz(point(f, pavilionU, 0, 0.52)),
    xz(point(f, pavilionU, 0, -5.5)),
    6,
    9.98,
    16.04,
    lod,
  );
  const outwardAngle = Math.atan2(f.normal[1], f.normal[0]);
  turret(out, xz(point(f, towerU, 0, -0.7)), -1.05, 13.14, 13.7, 5.91, lod, true, outwardAngle);
  const forePavilion = facade(xz(point(f, pavilionU, 0, 0.5)), f.along);
  const mansardRun = [pavilion[1] + 0.3, chimneyU - 0.6];
  checker(out, f, mansardRun[0], frontU(0) - 2.2, 1.39, 4.28, lod);
  windows(
    out,
    f,
    [
      ...bays(
        mansardRun[0],
        mansardRun[1],
        [
          { y: 1.48, w: 1.3, h: 3.07, round: true },
          { y: 5.51, w: 1.25, h: 2.51 },
        ],
        1.7,
      ),
      { u: chimneyU + 1.6, y: 1.41, w: 1.2, h: 3.0, round: true },
    ],
    lod,
  );
  windows(
    out,
    forePavilion,
    [
      ...[-1.47, 1.47].flatMap((u) => [
        { u, y: 2.37, w: 1.65, h: 2.73 },
        { u, y: 5.9, w: 1.72, h: 2.73 },
      ]),
      { u: -1.53, y: 10.2, w: 0.64, h: 1.67 },
      { u: 0, y: 10.22, w: 0.83, h: 3.31 },
      { u: 1.53, y: 10.2, w: 0.64, h: 1.86 },
    ],
    lod,
  );
  if (lod > 0) {
    for (let i = -4; i <= 4; i++) {
      const u = i * 0.74,
        high = 16.04 - (6.06 * Math.abs(u)) / 3 - 0.45;
      if (Math.abs(u) < 1.6 && Math.abs(u) >= 0.55) continue;
      fbox(out, 'oak', forePavilion, u - 0.067, u + 0.067, 9.99, high, 0.018, 0.1, tone.wood);
    }
    for (const u of [-1.55, 1.54]) {
      fbox(out, 'wall', forePavilion, u - 1.29, u + 1.29, 4.92, 5.61, 0.1, 1.3, tone.stucco);
      checker(out, facade(xz(point(f, pavilionU, 0, 1.8)), f.along), u - 1.2, u + 1.23, 5.04, 5.34, lod);
      for (const side of [-1, 1]) {
        beamPath(
          out,
          'oak',
          [
            forePavilion.P(u + side * 0.96, 4.18, 0.1),
            forePavilion.P(u + side * 0.96, 4.48, 0.66),
            forePavilion.P(u + side * 0.96, 4.98, 1.1),
          ],
          0.12,
          0.14,
          tone.sage,
        );
      }
    }
    fbox(out, 'slate', f, chimneyU - 0.51, chimneyU + 0.51, 1.01, 12.77, 0.028, 0.34, tone.ink);
    // Dormer on the mansard between the pavilion and the chimney.
    const dormerU = (pavilion[1] + chimneyU) / 2;
    const shed = facade(xz(point(f, dormerU, 0, -1.2)), f.along);
    fbox(out, 'wall', shed, -1.68, 1.68, 11.6, 13.15, -2.02, 0.19, tone.stucco);
    fbox(out, 'copper', shed, -1.86, 1.86, 13.12, 13.32, -2.28, 0.42, tone.copper);
    windows(out, facade(xz(point(f, dormerU, 0, -1.0)), f.along), [{ u: 0, y: 11.71, w: 2.36, h: 1.24 }], lod);
  }
  // Paseo Yugoslavo end: tall round-headed window between checker panels, three sash above.
  const endWidth = streetDepth;
  checker(out, paseo, 1.9, endWidth / 2 - 1.85, 1.39, 4.28, lod);
  checker(out, paseo, endWidth / 2 + 1.85, endWidth - 0.4, 1.39, 4.28, lod);
  windows(
    out,
    paseo,
    [
      { u: endWidth / 2, y: 1.41, w: 3.02, h: 3.69, round: true },
      ...[-1.45, 0, 1.45].map((k) => ({ u: endWidth / 2 + k, y: 5.6, w: 1.2, h: 1.9 })),
      ...[-1.1, 0, 1.1].map((k) => ({ u: endWidth / 2 + k, y: 9.6, w: 0.8, h: 0.9 })),
    ],
    lod,
  );
  // Corner oriel on the upper floor at the east corner, facing the paseo, the plaza and Montealegre.
  const corner = P(0.6, 0.6);
  const outward = Math.atan2(-(alongS[1] + inward[1]), -(alongS[0] + inward[0]));
  const bay = Array.from({ length: 6 }, (_, i) => {
    const a = outward + ((i - 2.5) * Math.PI) / 3;
    return [corner[0] + 1.75 * Math.cos(a), corner[1] + 1.75 * Math.sin(a)];
  });
  extrude(withFootprintCaps(out), 'wall', bay, 4.63, 9.02, tone.stucco);
  if (lod > 0) {
    for (let i = 0; i < 6; i++) {
      const a = bay[i],
        b = bay[(i + 1) % 6];
      const [s, n] = planOf([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      if (s > 0.05 && n > 0.05) continue;
      const face = facade(a, b.map((v, j) => v - a[j]));
      const width = Math.hypot(...b.map((v, j) => v - a[j]));
      const mid = [(a[0] + b[0]) / 2 - corner[0], (a[1] + b[1]) / 2 - corner[1]];
      const F =
        face.normal[0] * mid[0] + face.normal[1] * mid[1] > 0
          ? face
          : facade(
              b,
              a.map((v, j) => v - b[j]),
            );
      windows(out, F, [{ u: width / 2, y: 5.79, w: width * 0.73, h: 2.28 }], lod);
      checker(out, F, 0.028, width - 0.028, 4.88, 5.48, lod);
      fbox(out, 'oak', F, -0.039, width + 0.038, 8.77, 8.98, 0.035, 0.129, tone.ink);
    }
  }
}

function secondHouse(out, lod) {
  const [s0, s1, n0, n1] = plan.second;
  rangeBody(out, plan.second, 8.93);
  roofRun(out, P(s0, (n0 + n1) / 2), P(s1, (n0 + n1) / 2), len(n0, n1), 8.93, 12.77, lod, inward);
  const width = frontU(junction);
  // Keep both uphill arch heads above the sampled street grade. The small sill
  // steps reflect the DEM trend while the shared eave stays level.
  const uphillGrade = site.terrainSource.streetUphillGradeRelativeToModel;
  const uphillOpenings = [];
  for (const fraction of [0.27, 0.72]) {
    const u = width * fraction;
    const sill = Math.min(5.65, uphillGrade + (0.5 - fraction) * 1.7 + 0.1);
    checker(out, front, u - 1.6, u + 1.6, sill, sill + 1.1, lod);
    uphillOpenings.push({ u, y: sill, w: 1.57, h: 1.72, round: true });
    uphillOpenings.push({ u, y: 7.4, w: 1.45, h: 1.2 });
  }
  windows(out, front, uphillOpenings, lod);
  const end = southwest(s1, n1);
  windows(out, end, bays(0, len(n0, n1), [{ y: 5.4, w: 1.4, h: 2.2 }], 4), lod);
  turret(
    out,
    xz(point(front, 0.75, 0, -0.75)),
    4.93,
    10.46,
    10.74,
    1.48,
    lod,
    false,
    Math.atan2(front.normal[1], front.normal[0]) + 0.6,
  );
}

function gardenRanges(out, lod) {
  // Tall gabled range: ridge runs toward the garden, gable end over the garden.
  {
    const [s0, s1, n0, n1] = plan.hall;
    rangeBody(out, plan.hall, 11.62, -1.8);
    const mid = (s0 + s1) / 2;
    roofRun(out, P(mid, n0), P(mid, n1), len(s0, s1), 11.62, 15.7, lod, alongS);
    const g = garden(s0, n1),
      width = len(s0, s1);
    windows(
      out,
      g,
      bays(0, width, [
        { y: 8.42, w: 1.35, h: 2.3 },
      ], width / 4).concat([
        { u: width * 0.24, y: 5.18, w: 1.08, h: 2.04 },
        { u: width * 0.76, y: 5.18, w: 1.08, h: 2.04 },
      ]),
      lod,
    );
    windows(
      out,
      northeast(s0, n0),
      [
        { u: 2.4, y: 5.95, w: 2.12, h: 3.65, round: true },
        { u: 4.95, y: 6.13, w: 1.11, h: 2.48 },
      ],
      lod,
    );
    curvedEaves(out, northeast(s0, n0), 0.75, 4.03, 0.66,
      (u) => 9.86 + 0.34 * Math.sin(Math.PI * (u - 0.75) / 3.28), lod);
    if (lod > 0) {
      for (let i = 0; i <= 4; i++) {
        const u = Math.min(Math.max((width * i) / 4, 0.07), width - 0.07);
        fbox(out, 'oak', g, u - 0.068, u + 0.068, 4.63, 11.54, 0.025, 0.12, tone.sage);
      }
      fbox(out, 'base', g, -0.05, width + 0.05, 4.81, 5.05, 0.016, 0.23, tone.tileWhite);
    }
  }
  // Low salon wing with a roof terrace and a long run of gallery sash toward the garden.
  {
    const [s0, s1, n0, n1] = plan.salon;
    rangeBody(out, plan.salon, 7.84, -1.8);
    const ne = northeast(s0, n0),
      nw = garden(s0, n1);
    const runs = [
      [ne, len(n0, hallDepth) + 0.3, len(n0, n1)],
      [nw, 0, len(s0, s1)],
    ];
    for (const [F, u0, u1] of runs) {
      fbox(out, 'wall', F, u0, u1, 7.84, 8.6, -0.22, 0, tone.stucco);
      fbox(out, 'base', F, u0 - 0.03, u1 + 0.03, 8.6, 8.72, -0.26, 0.06, tone.tileWhite);
      windows(
        out,
        F,
        bays(u0, u1, [
          { y: 5.09, w: 1.3, h: 1.68 },
          { y: 1.9, w: 1.5, h: 2.5 },
        ], 2.3),
        lod,
      );
      if (lod > 0) {
        const count = Math.max(1, Math.round((u1 - u0) / 2.3));
        for (let i = 0; i <= count; i++) {
          const u = Math.min(Math.max(u0 + ((u1 - u0) * i) / count, u0 + 0.12), u1 - 0.12);
          fbox(out, 'wall', F, u - 0.112, u + 0.112, 4.55, 7.17, 0.027, 0.17, tone.shade);
        }
      }
    }
  }
  // Garden range of the second house.
  {
    const [s0, s1, n0, n1] = plan.rear;
    rangeBody(out, plan.rear, 8.93, -1.8);
    roofRun(out, P(s0, (n0 + n1) / 2), P(s1, (n0 + n1) / 2), len(n0, n1), 8.93, 12.77, lod, inward);
    windows(
      out,
      garden(s0, n1),
      bays(0, len(s0, s1), [
        { y: 1.6, w: 1.06, h: 2.0, round: true },
        { y: 5.2, w: 1.2, h: 2.2 },
      ]),
      lod,
    );
  }
  // Glazed bridge on the upper floor across the open interior patio.
  const shell = withFootprintCaps(out);
  extrude(shell, 'dark', ring(plan.bridge), 4.9, 8.0, tone.windows);
  const [s0, s1, n0, n1] = plan.bridge;
  extrude(shell, 'copper', ring([s0 - 0.2, s1 + 0.2, n0, n1]), 8.0, 8.18, tone.copper);
}

// Entrance from the garden: steps up to a porch with two columns under the curved canopy.
function entrance(out, lod) {
  const [s0, s1, , depth] = plan.porch;
  const porchFloor = site.terrainSource.porchFloorRelativeToModel;
  const shift = porchFloor - 1.24;
  const lowFacade = (frame) => ({ ...frame, P: (u, y, offset) => frame.P(u, y + shift, offset) });
  const F = lowFacade(garden(s0, depth));
  const width = len(s0, s1);
  extrude(withFootprintCaps(out), 'base', ring(plan.porch), porchFloor - 2.24, porchFloor, tone.base);
  for (const u of [0.55, width - 0.55]) {
    lathe(
      out,
      'wall',
      xz(F.P(u, 0, -0.3)),
      [
        [1.24, 0.3, 0.3],
        [1.5, 0.24, 0.24],
        [3.9, 0.21, 0.21],
        [4.05, 0.3, 0.3],
        [4.25, 0.3, 0.3],
      ].map(([y, rx, rz]) => [y + shift, rx, rz]),
      [6, 10, 14, 16][lod],
      tone.shade,
    );
  }
  const door = lowFacade(garden(s0, streetDepth));
  const bay = lowFacade(garden(s0, depth - 0.22));
  fbox(out, 'wall', bay, 0.22, width - 0.22, 4.6, 7.46, -1.5, 0, tone.stucco);
  fbox(out, 'copper', bay, 0.03, width - 0.03, 7.45, 7.68, -1.6, 0.22, tone.copper);
  windows(out, bay, [{ u: width / 2, y: 5, w: width * 0.66, h: 1.92 }], lod);
  for (const offset of [-0.38, width + 0.38]) {
    checker(out, door, offset - 0.34, offset + 0.34, 1.31, 3.7, lod);
  }
  windows(out, door, [{ u: width / 2, y: 1.24, w: 1.7, h: 2.76, round: true }], lod);
  fbox(out, 'wall', F, 0, width, 4.25, 4.6, -1.7, 0.08, tone.stucco);
  fbox(out, 'copper', F, -0.1, width + 0.1, 4.6, 4.72, -1.9, 0.1, tone.copper);
  curvedEaves(out, F, 0, width, 1.2, (u) => 4.85 + 0.55 * Math.sin((Math.PI * u) / width), lod);
  checker(out, F, 0.95, width - 0.95, 4.28, 4.58, lod);
  if (lod > 0) {
    for (let i = 0; i < 5; i++) {
      const top = 1.24 - i * 0.25;
      fbox(out, 'base', F, 0.6, width - 0.6, top - 0.3, top, 0.02, (i + 1) * 0.34, tone.base);
    }
  }
}

function build(out, lod) {
  mansionStreetRange(out, lod);
  secondHouse(out, lod);
  gardenRanges(out, lod);
  entrance(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
