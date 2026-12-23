/**
 * Bombardier BiLevel commuter coach and cab car. The section that makes a BiLevel: vertical lower
 * sides carrying the lower-level windows, upper sides sloping inward with the upper-level windows,
 * a roof that falls toward both ends, a low-floor lower level between the trucks with two double
 * doors a side, and intermediate levels over the trucks. Saloon furniture (seats, stairs, racks,
 * lights) is under `close-detail`. Front +Z, +X the left side, y = 0 top of rail, z = 0 midway between the trucks.
 */
import '../../worldgen/scripts/install-deterministic-math.mjs';
import * as T from 'three';
import {
  coupler,
  endText,
  grab,
  group,
  Mesher,
  passengerTruck,
  railMaterials,
  sideText,
} from './rail-geometry.mjs';
import {
  cabInterior,
  headlight,
  numberBoard,
  roofGear,
  roofGrille,
  wipers,
} from './rail-locomotives.mjs';

const mat = (name, color, metalness, roughness, extra = {}) =>
  new T.MeshStandardMaterial({ name, color, metalness, roughness, flatShading: true, ...extra });

const rect = (a0, a1, b0, b1) => [
  [a0, b0],
  [a1, b0],
  [a1, b1],
  [a0, b1],
];

/** Double seat facing `facing` (+1 toward +Z) between x0 and x1 (x1 at the wall). */
function bench(m, mats, x0, x1, floorY, z, facing) {
  const w = Math.abs(x1 - x0),
    xc = (x0 + x1) / 2,
    aisle = Math.abs(x0) < Math.abs(x1) ? x0 : x1;
  m.box(mats.frame, [w - 0.16, 0.36, 0.08], [xc, floorY + 0.2, z]);
  m.box(mats.seat, [w, 0.12, 0.46], [xc, floorY + 0.44, z + facing * 0.02]);
  m.box(mats.seat, [w, 0.66, 0.1], [xc, floorY + 0.8, z - facing * 0.23], [-facing * 0.12, 0, 0]);
  m.box(mats.frame, [0.04, 0.05, 0.38], [aisle, floorY + 0.66, z]);
  m.box(mats.frame, [0.05, 0.1, 0.05], [aisle, floorY + 1.18, z - facing * 0.27]);
}

export function bilevel(recipe) {
  const cab = recipe.cab === true;
  const M = railMaterials({ body: recipe.color, stripe: recipe.stripe });
  const mats = {
    seat: mat('rail-seat', '#3f5874', 0.05, 0.82),
    frame: mat('rail-seat-frame', '#8d9194', 0.5, 0.45),
  };
  const floorMat = mat('rail-floor', '#6e6b66', 0.05, 0.85);
  const lining = mat('rail-interior-lining', '#dcd9cf', 0.05, 0.7);
  const light = mat('rail-cabin-light', '#f5f0e0', 0, 0.4, {
    emissive: '#f2ebd3',
    emissiveIntensity: 0.55,
  });
  const root = group(cab ? 'bilevel-cab-car' : 'bilevel-coach');
  const body = group('body');
  root.add(body);
  const m = new Mesher();
  const hw = 1.485,
    end = recipe.length / 2,
    face = recipe.couplerLength / 2,
    belt = 2.62, // slope start: the upper-level floor line
    slopeTop = 4.56,
    roofHw = 1.06,
    crown = recipe.height,
    lowFloor = 0.62,
    midFloor = 1.3,
    upFloor = 2.62,
    belly = 0.4,
    endBottom = 1.12,
    bellyEnd = 7.0,
    upEnd = 6.9, // the upper floor stops here, over the door vestibules
    fall = 7.3, // the roof falls from here to the ends
    endDrop = 0.42,
    door = [4.9, 6.1],
    doorHeight = 2.46,
    cabWall = 10.95;
  const theta = Math.atan2(hw - roofHw, slopeTop - belt),
    slopeLen = Math.hypot(hw - roofHw, slopeTop - belt);
  const slopeX = (y) => hw - ((y - belt) / (slopeTop - belt)) * (hw - roofHw);
  const slopeAt = (y) => (y - belt) / Math.cos(theta);
  // The slope and the roof at the ends.
  const endSlope = slopeTop - endDrop,
    endHw = slopeX(endSlope);
  const tc = recipe.truckCenters / 2,
    r = recipe.wheelRadius;
  root.add(
    passengerTruck(
      M,
      'truck-front',
      tc,
      [
        ['axle-1', 1.295],
        ['axle-2', -1.295],
      ],
      { r },
    ),
  );
  root.add(
    passengerTruck(
      M,
      'truck-rear',
      -tc,
      [
        ['axle-3', 1.295],
        ['axle-4', -1.295],
      ],
      { r },
    ),
  );

  // Window layout: a row between the doors on the lower level, a longer row over it on the upper
  // level, three windows over each truck on the intermediate level.
  const row = (count, y0, y1) =>
    Array.from({ length: count }, (_, i) => {
      const z = (i - (count - 1) / 2) * 1.6;
      return [z - 0.65, z + 0.65, y0, y1];
    });
  const lower = row(6, 1.06, 1.96);
  const upper = row(8, 0.36, 1.32);
  const midSpans = [
    [7.35, 8.25],
    [8.65, 10.25],
    [11.2, 12.1],
  ];
  const mid = midSpans.flatMap(([a, b]) => [
    [a, b, 1.78, 2.48],
    [-b, -a, 1.78, 2.48],
  ]);
  const doorways = [door, [-door[1], -door[0]]];
  for (const s of [1, -1]) {
    const off = [s > 0 ? hw : -hw + 0.05, 0, 0];
    // Lower sides: the deep belly between the trucks, opened for the side doors.
    m.slab(
      M.body,
      [
        [-end, endBottom],
        [-(bellyEnd + 0.2), endBottom],
        [-bellyEnd, belly],
        [bellyEnd, belly],
        [bellyEnd + 0.2, endBottom],
        [end, endBottom],
        [end, belt],
        [-end, belt],
      ],
      0.05,
      'zy',
      off,
      [
        ...[...lower, ...mid].map((w) => rect(...w)),
        ...doorways.map(([a, b]) => rect(a, b, lowFloor - 0.02, doorHeight)),
      ],
    );
    // Sloped upper sides, in the plane through (hw, belt) leaning in by theta; their top edge
    // falls with the roof toward the ends.
    const tilt = new T.Matrix4()
      .makeTranslation(s * hw, belt, 0)
      .multiply(new T.Matrix4().makeRotationZ(s * theta));
    m.slab(
      M.body,
      [
        [-end, 0],
        [end, 0],
        [end, slopeAt(endSlope)],
        [fall, slopeLen],
        [-fall, slopeLen],
        [-end, slopeAt(endSlope)],
      ],
      0.05,
      'zy',
      [s > 0 ? 0 : 0.05, 0, 0],
      upper.map((w) => rect(...w)),
      tilt,
    );
    // Glazing (tinted) and dark gaskets.
    const x = s * (hw - 0.025);
    for (const [z0, z1, y0, y1] of [...lower, ...mid]) {
      m.box(M.tint, [0.012, y1 - y0, z1 - z0], [x, (y0 + y1) / 2, (z0 + z1) / 2]);
      m.box(M.dark, [0.02, 0.03, z1 - z0 + 0.03], [s * (hw + 0.004), y0, (z0 + z1) / 2]);
      m.box(M.dark, [0.02, 0.03, z1 - z0 + 0.03], [s * (hw + 0.004), y1, (z0 + z1) / 2]);
    }
    for (const [z0, z1, v0, v1] of upper) {
      m.geo(
        new T.BoxGeometry(0.012, v1 - v0, z1 - z0).translate(
          -s * 0.025,
          (v0 + v1) / 2,
          (z0 + z1) / 2,
        ),
        M.tint,
        tilt,
      );
      for (const v of [v0, v1])
        m.geo(
          new T.BoxGeometry(0.02, 0.03, z1 - z0 + 0.03).translate(s * 0.004, v, (z0 + z1) / 2),
          M.dark,
          tilt,
        );
    }
    // Livery: a band along the belt and a skirt along the belly, parted at the doors.
    m.span(M.stripe, [s * hw - s * 0.003, belt - 0.1, -end], [s * (hw + 0.004), belt, end]);
    for (const [z0, z1] of [
      [-door[0] + 0.05, door[0] - 0.05],
      [door[1] + 0.05, bellyEnd],
      [-bellyEnd, -door[1] - 0.05],
    ])
      m.span(M.stripe, [s * hw - s * 0.003, 0.45, z0], [s * (hw + 0.004), 0.94, z1]);
    // Side doors: two leaves set back in the side with tall windows, a frame, a sill plate and
    // grab irons; a ventilation louvre high on the slope over each truck.
    for (const [z0, z1] of doorways) {
      const zc = (z0 + z1) / 2;
      const y0 = lowFloor - 0.02;
      for (const dz of [-0.3, 0.3]) {
        m.slab(
          M.body,
          rect(zc + dz - 0.29, zc + dz + 0.29, y0, doorHeight),
          0.03,
          'zy',
          [s > 0 ? hw - 0.025 : -hw + 0.055, 0, 0],
          [rect(zc + dz - 0.18, zc + dz + 0.18, 1.18, 2.24)],
        );
        m.box(M.tint, [0.012, 1.06, 0.36], [s * (hw - 0.04), 1.71, zc + dz]);
      }
      m.box(M.dark, [0.03, doorHeight - y0, 0.024], [s * (hw - 0.03), (doorHeight + y0) / 2, zc]);
      for (const z of [z0, z1])
        m.box(
          M.dark,
          [0.06, doorHeight - y0 + 0.04, 0.04],
          [s * (hw - 0.02), (doorHeight + y0) / 2, z],
        );
      m.box(M.dark, [0.06, 0.05, z1 - z0 + 0.04], [s * (hw - 0.02), doorHeight, zc]);
      m.box(M.steel, [0.12, 0.04, z1 - z0], [s * (hw - 0.02), y0, zc]);
      for (const z of [z0 - 0.11, z1 + 0.11])
        grab(m, M.steel, [s * hw, 1.1, z], [s * hw, 1.9, z], [s, 0, 0], 0.05, 0.014);
    }
    for (const d of [1, -1]) {
      m.geo(new T.BoxGeometry(0.02, 0.36, 0.8).translate(s * 0.004, 1.0, d * 9.0), M.dark, tilt);
      sideText(m, M.ink, recipe.number ?? '2470', s, s * (hw + 0.005), 1.42, d * 11.65, 0.22);
    }
  }
  // Roof (level over the upper saloon, falling to the ends), floors and closing plates.
  const arch = [
    [-roofHw - 0.02, slopeTop - 0.02],
    [-0.75, crown - 0.08],
    [0, crown],
    [0.75, crown - 0.08],
    [roofHw + 0.02, slopeTop - 0.02],
  ];
  const endArch = [
    [-endHw - 0.02, endSlope - 0.02],
    [-0.8, crown - endDrop - 0.08],
    [0, crown - endDrop],
    [0.8, crown - endDrop - 0.08],
    [endHw + 0.02, endSlope - 0.02],
  ];
  const under = (points) =>
    points
      .slice()
      .reverse()
      .map(([x, y]) => [x * 0.96, y - 0.07]);
  const at = (points, z) => [...points, ...under(points)].map(([x, y]) => [x, y, z]);
  m.slab(M.body, [...arch, ...under(arch)], 2 * fall, 'xy', [0, 0, -fall]);
  for (const d of [1, -1])
    m.loft(
      M.body,
      d > 0 ? [at(arch, fall), at(endArch, end)] : [at(endArch, -end), at(arch, -fall)],
      {
        caps: true,
      },
    );
  for (const z of [-5.9, 5.9])
    roofGrille(m, M, { x0: -0.55, x1: 0.55, y: crown - 0.01, z0: z - 0.9, z1: z + 0.9 });
  m.span(M.frame, [-hw, belly, -bellyEnd], [hw, belly + 0.04, bellyEnd]);
  m.span(floorMat, [-hw + 0.05, lowFloor - 0.04, -bellyEnd], [hw - 0.05, lowFloor, bellyEnd]);
  for (const d of [1, -1]) {
    m.span(M.frame, [-hw, belly, d * bellyEnd - 0.1 * d], [hw, endBottom, d * (bellyEnd + 0.2)]);
    m.span(M.frame, [-hw, endBottom - 0.02, d * (bellyEnd + 0.2)], [hw, endBottom + 0.02, d * end]);
    m.span(
      floorMat,
      [-hw + 0.05, midFloor - 0.04, d * bellyEnd],
      [hw - 0.05, midFloor, d * (end - 0.04)],
    );
    // Underfloor equipment outboard of the trucks.
    m.span(M.frame, [-0.9, 0.62, d * (tc + 1.95)], [0.9, endBottom, d * (end - 0.3)]);
  }
  // Upper floor over the whole lower level, its lining seen from below, and the ceiling of each
  // intermediate level.
  m.span(floorMat, [-hw + 0.06, upFloor - 0.08, -upEnd], [hw - 0.06, upFloor, upEnd]);
  m.span(lining, [-hw + 0.06, upFloor - 0.12, -upEnd], [hw - 0.06, upFloor - 0.08, upEnd]);
  const ceiling = 3.62,
    ceilHw = slopeX(ceiling) - 0.055;
  for (const d of [1, -1])
    m.span(
      lining,
      [-ceilHw, ceiling, d * 8.75],
      [ceilHw, ceiling + 0.03, d * (cab && d > 0 ? cabWall : end - 0.07)],
    );

  // Ends: end wall of the car section, end door with diaphragm (coach ends), couplers, grabs,
  // marker lights; the cab car's front end carries the operating cab instead.
  const section = [
    [-hw, endBottom],
    [hw, endBottom],
    [hw, belt],
    ...endArch
      .slice()
      .reverse()
      .map(([x, y]) => [x - Math.sign(x) * 0.02, y]),
    [-hw, belt],
  ];
  const doorWindow = [-0.2, 0.2, 2.36, 3.06];
  const screens = [
    [0.53, 1.24, 2.44, 3.2],
    [-1.24, -0.53, 2.44, 3.2],
  ];
  const lampZ = end + 0.05;
  for (const d of [1, -1]) {
    const cabEnd = cab && d > 0;
    const zw = d > 0 ? end - 0.06 : -end;
    const z = d * end;
    m.slab(
      M.body,
      section,
      0.06,
      'xy',
      [0, 0, zw],
      cabEnd ? [...screens, doorWindow].map((w) => rect(...w)) : [rect(-0.42, 0.42, midFloor, 3.3)],
    );
    m.span(M.frame, [-hw + 0.05, 0.92, z - d * 0.12], [hw - 0.05, endBottom, z]);
    coupler(m, M, d, face, end, { halfWidth: hw - 0.05, sillY: 1.0 });
    for (const s of [1, -1]) {
      m.cyl(
        M.marker,
        0.05,
        0.05,
        0.04,
        cabEnd ? [s * 1.12, 2.16, z + d * 0.02] : [s * 1.06, 3.9, z + d * 0.02],
        'z',
        10,
      );
      grab(m, M.steel, [s * 1.36, 1.25, z], [s * 1.36, 2.3, z], [0, 0, d], 0.08, 0.016);
      m.box(M.dark, [0.16, 0.12, 0.08], [s * 0.75, 1.2, z + d * 0.04]);
      m.path(
        M.dark,
        [
          [s * 0.75, 1.14, z + d * 0.06],
          [s * 0.7, 0.95, z + d * 0.2],
          [s * 0.55, 0.92, z + d * 0.28],
        ],
        0.02,
        5,
      );
    }
    if (cabEnd) {
      // The operating end: a windscreen either side of the end door, a painted forehead with the
      // headlights and number boards, ditch lights below.
      for (const [x0, x1, y0, y1] of [...screens, doorWindow])
        m.box(M.glass, [x1 - x0, y1 - y0, 0.012], [(x0 + x1) / 2, (y0 + y1) / 2, end - 0.03]);
      for (const [x0, x1, y0, y1] of screens)
        m.slab(
          M.dark,
          rect(x0 - 0.06, x1 + 0.06, y0 - 0.06, y1 + 0.06),
          0.025,
          'xy',
          [0, 0, end - 0.005],
          [rect(x0, x1, y0, y1)],
        );
      m.slab(
        M.body,
        rect(-0.4, 0.4, midFloor, 3.36),
        0.05,
        'xy',
        [0, 0, end - 0.005],
        [rect(...doorWindow)],
      );
      for (const s of [1, -1])
        m.span(M.dark, [s * 0.4, midFloor, end - 0.01], [s * 0.46, 3.42, end + 0.06]);
      m.span(M.dark, [-0.46, 3.36, end - 0.01], [0.46, 3.42, end + 0.06]);
      m.span(M.steel, [-0.42, midFloor - 0.06, end], [0.42, midFloor - 0.02, end + 0.16]);
      m.box(M.steel, [0.04, 0.12, 0.05], [-0.3, 2.2, end + 0.06]);
      const brow = 3.5;
      m.slab(
        M.stripe,
        [[-slopeX(brow) + 0.01, brow], [slopeX(brow) - 0.01, brow], ...section.slice(3, -1)],
        0.02,
        'xy',
        [0, 0, end - 0.002],
      );
      wipers(m, M, screens, end + 0.02);
      m.box(M.dark, [0.6, 0.3, 0.06], [0, 3.88, end + 0.03]);
      for (const x of [-0.14, 0.14]) headlight(m, M, { x, y: 3.88, z: lampZ, dir: 1, r: 0.09 });
      for (const x of [-1.12, 1.12]) headlight(m, M, { x, y: 1.52, z: end, dir: 1, r: 0.1 });
      for (const x of [-0.74, 0.74])
        numberBoard(m, M, { text: recipe.number ?? '254', x, y: 3.82, z: end, dir: 1, h: 0.2 });
      roofGear(m, M, { x: 0, y: crown - endDrop + 0.02, z: end - 1.0 });
    } else {
      m.box(M.body, [0.82, 1.98, 0.03], [0, (midFloor + 3.28) / 2, z - d * 0.03]);
      m.box(M.tint, [0.4, 0.55, 0.036], [0, 2.75, z - d * 0.03]);
      // Diaphragm: a rubber frame round the end door, standing proud of the end.
      for (const s of [1, -1]) m.box(M.dark, [0.12, 2.3, 0.22], [s * 0.6, 2.3, z + d * 0.11]);
      m.box(M.dark, [1.32, 0.12, 0.22], [0, 3.45, z + d * 0.11]);
      m.box(M.dark, [1.32, 0.1, 0.22], [0, 1.2, z + d * 0.11]);
    }
    if (!cabEnd) endText(m, M.ink, recipe.number ?? '2470', d, 0, 3.72, z + d * 0.004, 0.16);
  }
  m.emit(body);

  // Saloon furniture under close-detail: seats on both levels and the vestibules, stairs, racks,
  // ceiling lights, grab poles.
  const detail = group('close-detail');
  root.add(detail);
  const f = new Mesher();
  const rows = [];
  for (let k = 0; k < 13; k++) rows.push({ z: (k - 6) * 0.85, facing: k % 2 === 0 ? 1 : -1 });
  for (const { z, facing } of rows)
    for (const s of [1, -1]) {
      if (Math.abs(z) <= 4.5) bench(f, mats, s * 0.33, s * 1.38, lowFloor, z, facing);
      bench(f, mats, s * 0.3, s * 1.17, upFloor, z, facing);
    }
  // Intermediate levels: facing pairs along the windows, clear of the stair on the left half; the
  // cab car's front level stops at its cab.
  for (const d of [1, -1])
    for (const s of [1, -1])
      for (const [k, z] of [7.75, 8.6, 9.45, 10.3, 11.15, 12.0].entries()) {
        if (s * d > 0 && k < 2) continue;
        if (cab && d > 0 && z > cabWall - 0.5) continue;
        bench(f, mats, s * 0.33, s * 1.38, midFloor, d * z, k % 2 ? -d : d);
      }
  // Stairs: four steps from each door vestibule to the intermediate level, and a flight from there
  // up to the end of the upper saloon.
  for (const d of [1, -1]) {
    for (let i = 0; i < 4; i++) {
      const y = midFloor - i * ((midFloor - lowFloor) / 4);
      const z = d * (bellyEnd - (i + 0.5) * 0.2);
      f.span(mats.frame, [-0.6, lowFloor, z - 0.1], [0.6, y, z + 0.1]);
    }
    const [xa, xb] = [d * 0.08, d * 0.88];
    for (let i = 0; i < 7; i++) {
      const y = midFloor + (i + 1) * ((upFloor - midFloor) / 7);
      const z = d * (8.65 - (i + 0.5) * 0.25);
      f.span(mats.frame, [Math.min(xa, xb), y - 0.18, z - 0.13], [Math.max(xa, xb), y, z + 0.13]);
    }
    f.path(
      mats.frame,
      [
        [d * 0.05, midFloor + 0.95, d * 8.65],
        [d * 0.05, upFloor + 0.95, d * upEnd],
      ],
      0.02,
      6,
    );
    // Walls either side of the steps, a parapet at the end of the upper floor, door grab poles.
    for (const s of [1, -1]) {
      f.span(
        lining,
        [s * 0.62, lowFloor, d * (bellyEnd - 0.05)],
        [s * (hw - 0.06), upFloor - 0.1, d * bellyEnd],
      );
      f.rod(
        mats.frame,
        [s * 0.62, lowFloor, d * 6.3],
        [s * 0.62, upFloor - 0.12, d * 6.3],
        0.02,
        6,
      );
      f.rod(
        mats.frame,
        [s * 0.75, lowFloor, d * 4.8],
        [s * 0.75, upFloor - 0.12, d * 4.8],
        0.02,
        6,
      );
    }
    f.span(lining, [d * 0.02, upFloor, d * (upEnd - 0.04)], [-d * 1.3, upFloor + 0.95, d * upEnd]);
    f.span(lining, [d * 0.92, upFloor, d * (upEnd - 0.04)], [d * 1.3, upFloor + 0.95, d * upEnd]);
  }
  // Racks and ceiling lights on both levels.
  for (const s of [1, -1]) {
    f.span(mats.frame, [s * 1.08, 2.2, -4.6], [s * 1.42, 2.23, 4.6]);
    f.span(mats.frame, [s * 0.86, 4.08, -5.9], [s * (slopeX(4.08) - 0.06), 4.11, 5.9]);
    for (const z of [-4.4, -2.2, 0, 2.2, 4.4]) {
      f.box(mats.frame, [0.03, 0.18, 0.03], [s * 1.36, 2.3, z]);
      f.box(mats.frame, [0.03, 0.16, 0.03], [s * (slopeX(4.18) - 0.07), 4.18, z]);
    }
    f.span(light, [s * 0.44, upFloor - 0.15, -5.4], [s * 0.58, upFloor - 0.12, 5.4]);
    f.span(light, [s * 0.36, 4.66, -5.8], [s * 0.5, 4.69, 5.8]);
    for (const d of [1, -1])
      f.span(light, [s * 0.44, ceiling - 0.03, d * 9.0], [s * 0.58, ceiling, d * 10.8]);
  }
  f.emit(detail);

  const info = { model: root };
  const seat = (id, s, level, z, facing) => ({
    id,
    role: 'passenger',
    position: [
      s * (level === 'upper' ? 0.96 : 1.12),
      (level === 'upper' ? upFloor : lowFloor) + 1.2,
      Math.round((z - facing * 0.08) * 1000) / 1000,
    ],
  });
  const front = rows[9],
    back = rows[2];
  const seats = [
    seat('upper-left-1', 1, 'upper', front.z, front.facing),
    seat('upper-right-1', -1, 'upper', front.z, front.facing),
    seat('lower-left-1', 1, 'lower', front.z, front.facing),
    seat('lower-right-1', -1, 'lower', front.z, front.facing),
    seat('upper-left-2', 1, 'upper', back.z, back.facing),
    seat('upper-right-2', -1, 'upper', back.z, back.facing),
    seat('lower-left-2', 1, 'lower', back.z, back.facing),
    seat('lower-right-2', -1, 'lower', back.z, back.facing),
    {
      id: 'vestibule',
      role: 'passenger',
      position: [0, lowFloor + 1.6, -((door[0] + door[1]) / 2)],
    },
  ];
  const doorZ = (door[0] + door[1]) / 2;
  const entries = [];
  const exits = [];
  for (const d of [1, -1])
    for (const s of [1, -1]) {
      entries.push([s * (hw + 0.3), 0.55, d * doorZ]);
      exits.push([s * (hw + 0.9), 0, d * doorZ]);
    }
  if (cab) {
    const eye = recipe.driverEye;
    // The cab stands on the front intermediate level: its floor, a rear wall with the door from the
    // saloon, a ceiling, and a lining round the windscreens, the end door and the side windows.
    const floor = midFloor + 0.03;
    const inside = new Mesher();
    const c = new Mesher();
    c.span(floorMat, [-hw + 0.06, midFloor, cabWall], [hw - 0.06, floor, end - 0.06]);
    c.emit(body, 'body-cab');
    const paint = mat('rail-cab-lining', '#c3c6bd', 0, 0.75);
    const wall = [
      [-hw + 0.055, floor - 0.02],
      [hw - 0.055, floor - 0.02],
      [hw - 0.055, belt],
      [ceilHw, ceiling + 0.02],
      [-ceilHw, ceiling + 0.02],
      [-hw + 0.055, belt],
    ];
    inside.slab(paint, wall, 0.03, 'xy', [0, 0, cabWall]);
    inside.slab(
      paint,
      wall,
      0.012,
      'xy',
      [0, 0, end - 0.075],
      [...screens.map((w) => rect(...w)), rect(...doorWindow)],
    );
    inside.span(paint, [-ceilHw, ceiling, cabWall], [ceilHw, ceiling + 0.02, end - 0.065]);
    const [sideFrom, sideTo] = midSpans[2];
    for (const s of [1, -1]) {
      inside.slab(
        paint,
        rect(cabWall, end - 0.065, floor, belt),
        0.012,
        'zy',
        [s > 0 ? hw - 0.056 : -hw + 0.068, 0, 0],
        [rect(sideFrom, sideTo, 1.78, 2.48)],
      );
      inside.face(
        paint,
        [
          [s * (hw - 0.06), belt, cabWall],
          [s * (hw - 0.06), belt, end - 0.065],
          [s * ceilHw, ceiling, end - 0.065],
          [s * ceilHw, ceiling, cabWall],
        ],
        [-s, -0.2, 0],
      );
    }
    info.interior = cabInterior(root, {
      style: 'compact',
      zFront: end - 0.075,
      cabRear: cabWall,
      floor,
      hw: 1.42,
      eye,
      label: 'MLN',
      lining: '#c3c6bd',
      seatColor: '#5b4a3d',
      parent: detail,
      name: 'cab-detail',
      linedBy: inside,
      crew: false,
    });
    info.headlamps = [0.14, -0.14].map((x) => [x, 3.88, lampZ + 0.1]);
    info.driverEye = eye;
    seats.unshift({ id: 'driver', role: 'driver', position: eye });
  } else {
    info.interior = { nodes: ['close-detail'], bindings: [] };
  }
  info.mount = { seats, entries, exits };
  return info;
}
