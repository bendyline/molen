/**
 * Freight cars: 50 ft high-cube boxcar, three-bay covered hopper, DOT-117 tank car, 53 ft
 * double-stack well car, enclosed bi-level autorack, 52 ft mill gondola and centerbeam flatcar.
 * All share freightBase (three-piece trucks, couplers) and the parts in rail-geometry.mjs.
 * Front +Z, +X the car's left, y = 0 top of rail, z = 0 midway between the truck centres.
 */
import '../../worldgen/scripts/install-deterministic-math.mjs';
import * as T from 'three';
import {
  brakeGear,
  brakeWheel,
  corrugations,
  coupler,
  freightTruck,
  grab,
  group,
  ladder,
  letter,
  Mesher,
  railMaterials,
  reflectors,
  seeded,
  sideText,
  sillStep,
  stencilBlock,
} from './rail-geometry.mjs';

// --- Shared freight car frame --------------------------------------------------------------------

/**
 * Root, trucks (axle-1..4 front to rear) and both couplers for a two-truck freight car. Returns
 * the root, the body Mesher (emitted by `finishFreight`) and the striker half-length.
 */
export function freightBase(recipe, M, name) {
  const root = group(name);
  const body = group('body');
  root.add(body);
  const r = recipe.wheelRadius,
    tc = recipe.truckCenters / 2,
    wb = recipe.truckWheelbase ?? 1.778;
  root.add(
    freightTruck(
      M,
      'truck-front',
      tc,
      [
        ['axle-1', wb / 2],
        ['axle-2', -wb / 2],
      ],
      { r, wheelbase: wb },
    ),
  );
  root.add(
    freightTruck(
      M,
      'truck-rear',
      -tc,
      [
        ['axle-3', wb / 2],
        ['axle-4', -wb / 2],
      ],
      { r, wheelbase: wb },
    ),
  );
  const m = new Mesher();
  const face = recipe.couplerLength / 2;
  const striker = recipe.length / 2;
  for (const dir of [1, -1])
    coupler(m, M, dir, face, striker, {
      halfWidth: recipe.width / 2 - 0.1,
      sillY: recipe.sillY ?? 1.0,
    });
  return { root, body, m, r, tc, striker };
}

/** Underframe common to box-type cars: centre sill, body bolsters, cross bearers, end sills. */
export function underframe(
  m,
  M,
  { striker, tc, halfWidth, floorY, sillBottom, center = true, bearers = [] },
) {
  if (center)
    m.span(M.frame, [-0.21, 0.68, -striker + 0.02], [0.21, floorY - 0.04, striker - 0.02]);
  for (const s of [1, -1]) {
    // Body bolsters over the trucks and the end sills at the strikers.
    m.span(
      M.frame,
      [-halfWidth + 0.05, 0.69, s * tc - 0.2],
      [halfWidth - 0.05, floorY - 0.05, s * tc + 0.2],
    );
    m.span(
      M.frame,
      [-halfWidth + 0.04, sillBottom - 0.1, s * striker - 0.14],
      [halfWidth - 0.04, floorY, s * striker],
    );
  }
  for (const z of bearers)
    m.span(
      M.frame,
      [-halfWidth + 0.08, floorY - 0.3, z - 0.08],
      [halfWidth - 0.08, floorY - 0.05, z + 0.08],
    );
}

export function finishFreight(root, body, m, extraNodes = []) {
  m.emit(body);
  for (const node of extraNodes) root.add(node);
  return root;
}

/** Reporting marks and data stencils at the left end of each side, plus FRA reflectors. */
export function carMarkings(
  m,
  M,
  { halfWidth, number, markY, z, dataY, reflectY, reflectZ, height = 0.27, ink = M.lettering },
) {
  for (const side of [1, -1]) {
    const x = side * (halfWidth + 0.004);
    const zz = side * z;
    sideText(m, ink, 'MLNX', side, x, markY, zz, height);
    sideText(m, ink, number, side, x, markY - height * 1.45, zz, height * 0.8);
    if (dataY !== undefined) {
      stencilBlock(m, ink, side, x, dataY, zz + side * 0.2, 1.1, 4);
      stencilBlock(m, ink, side, x, dataY, -zz - side * 0.1, 0.8, 3);
    }
    if (reflectZ) reflectors(m, M, side, side * halfWidth, reflectY, reflectZ);
  }
}

// --- 50 ft high-cube boxcar ---------------------------------------------------------------------

/** Pressed hat-section post on a side sheet: broad at the sheet (x), narrower at its crest. */
function hatPost(m, material, s, x, y0, y1, z, { base = 0.2, crest = 0.11, depth = 0.075 } = {}) {
  m.slab(
    material,
    [
      [s * x, -z - base / 2],
      [s * (x + depth), -z - crest / 2],
      [s * (x + depth), -z + crest / 2],
      [s * x, -z + base / 2],
    ],
    y1 - y0,
    'xz',
    [0, y0, 0],
  );
}

export function boxcar(recipe) {
  const M = railMaterials({ body: recipe.color });
  const { root, body, m, tc, striker } = freightBase(recipe, M, 'boxcar-50ft');
  const H = 1.51, // side sheet half-width
    E = striker - 0.15, // end sheet
    sill = 1.0,
    floor = 1.17,
    eave = 4.92,
    ridge = 5.1;
  underframe(m, M, {
    striker,
    tc,
    halfWidth: H,
    floorY: floor,
    sillBottom: sill,
    bearers: [-3.2, 3.2],
  });
  // Side sheets (outer face at ±H), side sills that deepen under the door, top chords and the
  // hat-section posts between the door posts and the corners.
  const door = 1.55;
  const doorTop = eave - 0.34;
  for (const s of [1, -1]) {
    m.slab(
      M.body,
      [
        [-E, sill],
        [E, sill],
        [E, eave],
        [-E, eave],
      ],
      0.03,
      'zy',
      [s > 0 ? H : -H + 0.03, 0, 0],
    );
    m.slab(
      M.body,
      [
        [-E, sill - 0.08],
        [-4.5, sill - 0.08],
        [-3.4, sill - 0.28],
        [3.4, sill - 0.28],
        [4.5, sill - 0.08],
        [E, sill - 0.08],
        [E, sill + 0.14],
        [-E, sill + 0.14],
      ],
      0.12,
      'zy',
      [s > 0 ? H + 0.09 : -H + 0.03, 0, 0],
    );
    m.span(M.body, [s * H - 0.03, eave - 0.14, -E - 0.02], [s * (H + 0.09), eave, E + 0.02]);
    for (let i = 0; i < 6; i++)
      for (const d of [1, -1])
        hatPost(m, M.body, s, H, sill + 0.12, eave - 0.12, d * (door + 0.42 + i * 1.08));
    // Plug door: a framed leaf with pressed ribs, its posts and header, the tracks it slides
    // along, four lock rods with their cams, and the operating wheel that turns them.
    m.span(M.body, [s * H, floor + 0.02, -door + 0.06], [s * (H + 0.05), doorTop, door - 0.06]);
    for (const d of [1, -1]) {
      m.span(
        M.body,
        [s * H, floor + 0.02, d * (door - 0.18)],
        [s * (H + 0.095), doorTop, d * (door - 0.06)],
      );
      m.box(M.body, [0.12, eave - sill - 0.1, 0.1], [s * (H + 0.05), (sill + eave) / 2, d * door]);
    }
    for (let i = 0; i < 7; i++) {
      const y = floor + 0.3 + i * 0.455;
      m.slab(
        M.body,
        [
          [s * (H + 0.04), y - 0.14],
          [s * (H + 0.09), y - 0.07],
          [s * (H + 0.09), y + 0.07],
          [s * (H + 0.04), y + 0.14],
        ],
        2 * (door - 0.18),
        'xy',
        [0, 0, -(door - 0.18)],
      );
    }
    const track = [2 * door + 3.3, s * -1.6];
    m.box(M.frame, [0.07, 0.1, track[0]], [s * (H + 0.12), floor - 0.02, track[1]]);
    m.box(M.frame, [0.07, 0.12, track[0]], [s * (H + 0.12), doorTop + 0.08, track[1]]);
    m.box(M.frame, [0.1, 0.24, 0.1], [s * (H + 0.12), floor + 0.1, s * -(2 * door + 1.72)]);
    for (const z of [-1.12, -0.42, 0.42, 1.12]) {
      m.cyl(
        M.steel,
        0.024,
        0.024,
        doorTop - floor,
        [s * (H + 0.125), (doorTop + floor) / 2, z],
        'y',
        6,
        true,
      );
      for (const y of [floor + 0.16, doorTop - 0.16])
        m.box(M.frame, [0.08, 0.13, 0.14], [s * (H + 0.115), y, z]);
    }
    m.box(M.frame, [0.07, 0.07, 2.34], [s * (H + 0.115), floor + 1.21, 0]);
    m.box(M.frame, [0.09, 0.26, 0.26], [s * (H + 0.13), floor + 1.21, 0]);
    m.lathe(
      M.steel,
      [
        [0.23, 0.015],
        [0.23, -0.015],
        [0.195, -0.015],
        [0.195, 0.015],
        [0.23, 0.015],
      ],
      16,
      'x',
      [s * (H + 0.2), floor + 1.21, 0],
    );
    for (const a of [0, Math.PI / 2])
      m.box(M.steel, [0.02, 0.42, 0.03], [s * (H + 0.2), floor + 1.21, 0], [a, 0, 0]);
  }
  // Ends: deep horizontal corrugations between corner posts under the gable, and a crossover
  // platform on the end sill.
  for (const dir of [1, -1]) {
    m.slab(
      M.body,
      [
        [-H, sill],
        [H, sill],
        [H, eave],
        [0, ridge - 0.03],
        [-H, eave],
      ],
      0.03,
      'xy',
      [0, 0, dir > 0 ? E - 0.03 : -E],
    );
    const wave = corrugations(sill + 0.2, eave - 0.1, 0.4, 0.085, 0.34);
    m.slab(
      M.body,
      [
        [dir * (E - 0.01), eave - 0.1],
        [dir * (E - 0.01), sill + 0.2],
        ...wave.map(([y, d]) => [dir * (E + d), y]),
      ],
      2 * H - 0.36,
      'zy',
      [H - 0.18, 0, 0],
    );
    for (const s of [1, -1])
      m.span(
        M.body,
        [s * (H - 0.16), sill, dir * (E - 0.1)],
        [s * (H + 0.03), eave, dir * (E + 0.07)],
      );
    m.span(M.steel, [-H + 0.1, floor - 0.02, dir * E], [H - 0.1, floor + 0.02, dir * striker]);
  }
  // Galvanised roof: peaked sheet with an eave overhang and raised panel seams.
  m.slab(
    M.steel,
    [
      [-H - 0.1, eave - 0.02],
      [-H - 0.1, eave + 0.03],
      [0, ridge + 0.05],
      [H + 0.1, eave + 0.03],
      [H + 0.1, eave - 0.02],
      [0, ridge],
    ],
    2 * E + 0.18,
    'xy',
    [0, 0, -E - 0.09],
  );
  for (let i = 0; i <= 12; i++) {
    const z = -E + 0.3 + (i * (2 * E - 0.6)) / 12;
    for (const s of [1, -1]) {
      const a = Math.atan2(ridge - eave, H);
      m.box(
        M.steel,
        [Math.hypot(H, ridge - eave), 0.04, 0.1],
        [s * H * 0.5, (eave + ridge) / 2 + 0.05, z],
        [0, 0, -s * a],
      );
    }
  }
  // Safety appliances: low side ladders and sill steps at the corners, a ladder and a grab on
  // each end.
  for (const s of [1, -1])
    for (const dir of [1, -1]) {
      ladder(m, M.body, {
        x: s * (H + 0.03),
        z: dir * (E - 0.31),
        y0: sill,
        y1: 2.55,
        width: 0.42,
        along: 'z',
        out: 0.08,
        rungs: 4,
      });
      sillStep(m, M.body, s * (H + 0.06), dir * (E - 0.2), sill - 0.02);
    }
  for (const dir of [1, -1]) {
    ladder(m, M.body, {
      x: -dir * 1.02,
      z: dir * (E + 0.08),
      y0: floor + 0.1,
      y1: 2.75,
      width: 0.42,
      along: 'x',
      out: 0.09,
      rungs: 4,
    });
    grab(
      m,
      M.body,
      [dir * 0.3, floor + 0.5, dir * (E + 0.08)],
      [dir * 0.85, floor + 0.5, dir * (E + 0.08)],
      [0, 0, dir],
    );
  }
  // B end (rear): the brake wheel within reach of its step.
  brakeWheel(m, M, -1, 0.7, 2.75, -(E + 0.08));
  m.span(M.steel, [0.3, 1.72, -(E + 0.42)], [1.15, 1.76, -(E + 0.06)]);
  for (const x of [0.33, 1.12]) m.rod(M.frame, [x, 1.72, -(E + 0.4)], [x, 1.4, -(E + 0.07)], 0.02);
  brakeGear(m, M, -0.6, 0.86);
  // Markings lie on the sheet between the posts, reflectors along the sill.
  carMarkings(m, M, {
    halfWidth: H,
    number: recipe.number ?? '501234',
    markY: 4.2,
    z: 4.67,
    height: 0.21,
  });
  for (const s of [1, -1]) {
    stencilBlock(m, M.lettering, s, s * (H + 0.004), 2.2, s * 4.67, 0.8, 4);
    stencilBlock(m, M.lettering, s, s * (H + 0.004), 2.2, -s * 4.67, 0.8, 3);
    reflectors(m, M, s, s * (H + 0.09), sill + 0.04, [-7.0, -5.75, -4.67, 4.67, 5.75, 7.0]);
  }
  return { model: finishFreight(root, body, m) };
}

const sheetMat = (name, color, metalness = 0.25, roughness = 0.62) =>
  new T.MeshStandardMaterial({ name, color, metalness, roughness, flatShading: true });

// --- Three-bay covered hopper (5,161 cu ft class) ----------------------------------------------

export function coveredHopper(recipe) {
  const M = railMaterials({ body: recipe.color });
  const { root, body, m, tc, striker } = freightBase(recipe, M, 'covered-hopper');
  const H = 1.54,
    top = 4.36,
    crown = 4.46,
    knee = 3.95, // where the sloped end sheet meets the vertical end
    E = striker - 0.4,
    bottom = 1.24, // side sheet lower edge, on the side sill
    bay = 5.55; // the end slope meets the side sill here
  const slope = (E - bay) / (knee - bottom); // dz per metre of height
  const slopeY = (z) => bottom + (Math.abs(z) - bay) / slope;
  const zAt = (y) => (y >= knee ? E : bay + (y - bottom) * slope);
  // The sides bow outward: half-width at each height, straight between them.
  const bow = [
    [bottom, H - 0.06],
    [2.15, H],
    [3.5, H],
    [knee, H - 0.03],
    [top - 0.08, H - 0.06],
  ];
  const xAt = (y) => {
    const i = Math.max(
      1,
      Math.min(
        bow.length - 1,
        bow.findIndex(([v]) => v >= y),
      ),
    );
    const [y0, x0] = bow[i - 1],
      [y1, x1] = bow[i];
    return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
  };
  // Shell: smooth side sheets with their lower corners cut away along the sloped end sheets.
  for (let i = 0; i + 1 < bow.length; i++) {
    const [y0, x0] = bow[i],
      [y1, x1] = bow[i + 1];
    const z0 = zAt(y0),
      z1 = zAt(y1);
    for (const s of [1, -1]) {
      m.face(
        M.body,
        [
          [s * x0, y0, -z0],
          [s * x0, y0, z0],
          [s * x1, y1, z1],
          [s * x1, y1, -z1],
        ],
        [s, 0, 0],
      );
      m.face(
        M.body,
        [
          [-x0, y0, s * z0],
          [x0, y0, s * z0],
          [x1, y1, s * z1],
          [-x1, y1, s * z1],
        ],
        [0, -0.5, s],
      );
    }
  }
  for (const s of [1, -1]) {
    // Side sill from end to end, top chord, weld seams and the edge along each sloped end.
    m.span(M.body, [s * (H - 0.14), 1.0, -striker + 0.02], [s * (H + 0.03), 1.27, striker - 0.02]);
    m.span(M.body, [s * (H - 0.1), top - 0.12, -E - 0.03], [s * (H + 0.03), top, E + 0.03]);
    for (const z of [-7.4, -5.55, -3.7, -1.85, 0, 1.85, 3.7, 5.55, 7.4]) {
      const y0 = Math.max(bottom, slopeY(z));
      const ys = [y0, ...bow.map(([y]) => y).filter((y) => y > y0 + 0.05)];
      m.path(
        M.body,
        ys.map((y) => [s * xAt(y), y, z]),
        0.022,
        4,
      );
    }
    for (const d of [1, -1])
      m.path(
        M.body,
        bow.slice(0, 4).map(([y, x]) => [s * x, y, d * zAt(y)]),
        0.045,
        4,
      );
  }
  // End frames: corner posts from the side sill to the top chord, a post over each bolster, cross
  // rails, and webs that carry the slope sheet on the stub sill.
  for (const d of [1, -1]) {
    for (const s of [1, -1]) {
      m.box(M.body, [0.12, knee - 1.2, 0.12], [s * (H - 0.09), (knee + 1.2) / 2, d * (E - 0.05)]);
      m.box(M.body, [0.1, slopeY(tc) - 1.2, 0.3], [s * (H - 0.1), (slopeY(tc) + 1.2) / 2, d * tc]);
      m.box(
        M.body,
        [0.07, 0.09, E - zAt(2.55) + 0.05],
        [s * (H - 0.09), 2.55, (d * (E + zAt(2.55))) / 2],
      );
      m.slab(
        M.body,
        [
          [d * (bay + 0.1), 1.05],
          [d * (E - 0.5), 1.05],
          [d * (E - 0.5), slopeY(E - 0.5)],
          [d * (bay + 0.1), slopeY(bay + 0.1)],
        ],
        0.03,
        'zy',
        [s * 0.2 + 0.015, 0, 0],
      );
    }
    for (const y of [1.85, 2.55]) m.box(M.body, [2 * H - 0.2, 0.1, 0.05], [0, y, d * (E - 0.03)]);
    for (const x of [-0.75, 0, 0.75])
      m.rod(
        M.body,
        [x, knee, d * (E + 0.01)],
        [x, bottom + 0.4, d * (bay + 0.4 * slope + 0.02)],
        0.035,
        4,
      );
  }
  // Three hopper bays: chutes converging on an outlet gate with its capstans.
  for (const c of [-3.7, 0, 3.7]) {
    const a = [c - 1.8, c + 1.8],
      gate = 0.42,
      low = 0.52;
    const T0 = [
      [-H + 0.08, bottom, a[0]],
      [H - 0.08, bottom, a[0]],
      [H - 0.08, bottom, a[1]],
      [-H + 0.08, bottom, a[1]],
    ];
    const B0 = [
      [-gate, low, c - gate],
      [gate, low, c - gate],
      [gate, low, c + gate],
      [-gate, low, c + gate],
    ];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const mid = [(T0[i][0] + T0[j][0]) / 2, 0, (T0[i][2] + T0[j][2]) / 2 - c];
      m.face(M.body, [T0[i], T0[j], B0[j], B0[i]], [mid[0], -0.5, mid[2]]);
    }
    m.span(M.frame, [-0.5, low - 0.04, c - 0.5], [0.5, low, c + 0.5]);
    m.span(M.frame, [-0.45, low - 0.2, c - 0.45], [0.45, low - 0.04, c + 0.45]);
    m.cyl(M.frame, 0.03, 0.03, 1.6, [0, low - 0.12, c + 0.3], 'x', 6);
    for (const s of [1, -1])
      m.cyl(M.steel, 0.07, 0.07, 0.1, [s * 0.82, low - 0.12, c + 0.3], 'x', 6);
  }
  m.span(M.body, [-0.16, 0.95, -bay], [0.16, 1.22, bay]);
  // Roof with a continuous trough hatch (coaming, eight covers, latches) between two running
  // boards on brackets.
  m.slab(
    M.body,
    [
      [-H - 0.04, top - 0.02],
      [0, crown - 0.04],
      [H + 0.04, top - 0.02],
      [H + 0.04, top + 0.02],
      [0.9, crown - 0.005],
      [0, crown],
      [-0.9, crown - 0.005],
      [-H - 0.04, top + 0.02],
    ],
    2 * E + 0.06,
    'xy',
    [0, 0, -E - 0.03],
  );
  m.span(M.body, [-0.36, crown - 0.03, -E + 0.4], [0.36, crown + 0.08, E - 0.4]);
  for (let i = 0; i < 8; i++) {
    const z0 = -E + 0.45 + (i * (2 * E - 0.9)) / 8,
      z1 = z0 + (2 * E - 0.9) / 8 - 0.04;
    m.span(M.body, [-0.4, crown + 0.08, z0], [0.4, crown + 0.12, z1]);
    for (const s of [1, -1])
      m.box(M.frame, [0.05, 0.08, 0.1], [s * 0.42, crown + 0.06, (z0 + z1) / 2]);
  }
  for (const s of [1, -1]) {
    m.span(M.steel, [s * 0.66, crown + 0.07, -E - 0.12], [s * 1.04, crown + 0.1, E + 0.12]);
    for (let i = 0; i <= 6; i++)
      m.box(
        M.body,
        [0.4, 0.09, 0.05],
        [s * 0.86, crown + 0.03, -E + 0.1 + (i * (2 * E - 0.2)) / 6],
      );
  }
  for (const d of [1, -1])
    m.span(M.steel, [-0.66, crown + 0.07, d * (E - 0.24)], [0.66, crown + 0.1, d * (E + 0.12)]);
  // Stub sills and bolsters, end sills and platforms, ladders, grabs, hand brake.
  for (const d of [1, -1]) {
    m.span(M.frame, [-0.21, 0.68, d * 5.9], [0.21, 1.1, d * striker]);
    m.span(M.frame, [-1.4, 0.69, d * tc - 0.2], [1.4, 1.02, d * tc + 0.2]);
    m.span(M.frame, [-H + 0.1, 0.82, d * (striker - 0.14)], [H - 0.1, 1.1, d * striker]);
    m.span(M.steel, [-H + 0.12, 1.1, d * (E - 0.6)], [H - 0.12, 1.14, d * (striker - 0.04)]);
    ladder(m, M.body, {
      x: -d * 1.1,
      z: d * E,
      y0: 1.14,
      y1: top - 0.05,
      width: 0.42,
      along: 'x',
      out: 0.1,
      rungs: 8,
    });
    ladder(m, M.body, {
      x: -d * (H - 0.03),
      z: d * (E - 0.3),
      y0: 1.2,
      y1: top - 0.05,
      width: 0.42,
      along: 'z',
      out: 0.09,
      rungs: 8,
    });
    for (const y of [1.6, 2.05, 2.5, 3.4])
      grab(m, M.body, [d * (H - 0.03), y, d * (E - 0.45)], [d * (H - 0.03), y, d * E], [d, 0, 0]);
    for (const s of [1, -1]) sillStep(m, M.body, s * (H - 0.02), d * (striker - 0.3), 1.05);
  }
  brakeWheel(m, M, -1, 0.6, 2.4, -E);
  brakeGear(m, M, -7.3, 1.55, 0.6, false);
  carMarkings(m, M, {
    halfWidth: H,
    number: recipe.number ?? '402215',
    markY: 3.2,
    z: 4.62,
    height: 0.3,
    dataY: 2.42,
    ink: M.ink,
  });
  for (const s of [1, -1])
    reflectors(m, M, s, s * (H + 0.03), 1.14, [-7.2, -5.0, -2.6, 0, 2.6, 5.0, 7.2]);
  return { model: finishFreight(root, body, m) };
}

// --- DOT-117 jacketed tank car -----------------------------------------------------------------

export function tankCar(recipe) {
  const M = railMaterials({ body: recipe.color });
  const { root, body, m, tc, striker } = freightBase(recipe, M, 'tank-car');
  const top = 4.15,
    R0 = 1.48,
    bulge = 0.06, // sloped bottom: the shell is deepest at the centre outlet
    half = 7.3,
    head = 0.74,
    seg = 32;
  const Rz = (z) => R0 + bulge * (1 - Math.min(1, Math.abs(z) / half));
  const cy = (z) => top - Rz(z);
  const ring = (z, r = Rz(z), y = cy(z)) =>
    Array.from({ length: seg }, (_, i) => {
      const a = (i / seg) * 2 * Math.PI;
      return [Math.sin(a) * r, y + Math.cos(a) * r, z];
    });
  m.loft(
    M.body,
    [-half, -half / 2, 0, half / 2, half].map((z) => ring(z)),
    { smooth: true },
  );
  // 2:1 heads under integral full-height head shields.
  for (const d of [1, -1]) {
    const rings = [0, 0.3, 0.55, 0.75, 0.9, 0.98].map((t) => {
      const a = (t * Math.PI) / 2;
      return ring(d * (half + head * Math.sin(a)), R0 * Math.cos(a), cy(half));
    });
    m.loft(M.body, rings, { smooth: true, caps: true });
  }
  // Jacket girth seams and the head-shield seam.
  for (const z of [-half, -4.6, -1.6, 1.6, 4.6, half])
    m.lathe(
      M.body,
      [
        [Rz(z) + 0.008, 0.03],
        [Rz(z) + 0.008, -0.03],
      ],
      seg,
      'z',
      [0, cy(z), z],
    );
  // Stub sills, bolsters with saddles, end sills.
  for (const d of [1, -1]) {
    m.span(M.frame, [-0.21, 0.7, d * 5.8], [0.21, 1.1, d * striker]);
    m.span(M.frame, [-1.35, 0.7, d * tc - 0.22], [1.35, 1.0, d * tc + 0.22]);
    const bottomAt = cy(tc) - Rz(tc);
    m.span(M.frame, [-0.75, 1.0, d * tc - 0.25], [0.75, bottomAt + 0.03, d * tc + 0.25]);
    m.span(M.frame, [-1.3, 0.82, d * (striker - 0.14)], [1.3, 1.1, d * striker]);
    m.span(M.frame, [-0.3, 1.1, d * (half - 0.2)], [0.3, cy(half) - R0 + 0.04, d * (half + 0.3)]);
    // End platform, low end railing, sill steps.
    m.span(M.steel, [-1.28, 1.1, d * (half + 0.1)], [1.28, 1.14, d * (striker - 0.03)]);
    for (const s of [1, -1]) {
      const x = s * 1.26,
        zo = d * (striker - 0.08),
        zi = d * (half + 0.15);
      m.rod(M.frame, [x, 1.14, zo], [x, 2.05, zo], 0.022);
      m.path(
        M.frame,
        [
          [x, 2.05, zi],
          [x, 2.05, zo],
          [s * 0.35, 2.05, zo],
        ],
        0.02,
        5,
      );
      m.rod(M.frame, [x, 1.6, zi], [x, 1.6, zo], 0.018);
      sillStep(m, M.frame, s * 1.3, d * (striker - 0.2), 1.12);
    }
  }
  brakeWheel(m, M, -1, 0.55, 1.95, -(striker - 0.3));
  m.rod(M.frame, [0.55, 1.14, -(striker - 0.25)], [0.55, 1.5, -(striker - 0.25)], 0.04, 6);
  brakeGear(m, M, -(half + 0.55), 1.25, 0.75, false);
  // Bottom outlet valve with its skid and operating handle.
  const low = cy(0) - Rz(0);
  m.cyl(M.frame, 0.13, 0.13, low - 0.78, [0, (low + 0.78) / 2, 0], 'y', 12);
  m.span(M.frame, [-0.28, 0.72, -0.28], [0.28, 0.84, 0.28]);
  m.rod(M.steel, [0, 0.95, 0.15], [1.3, 0.95, 0.15], 0.02);
  // Top fittings protective housing with its lid, operating platform, low railing.
  m.cyl(M.body, 0.55, 0.55, 0.42, [0, top + 0.13, 0], 'y', 24);
  m.cyl(M.body, 0.57, 0.57, 0.04, [0, top + 0.36, 0], 'y', 24);
  m.box(M.frame, [0.1, 0.08, 0.3], [0.6, top + 0.34, 0]);
  for (const d of [1, -1]) {
    m.span(M.steel, [-0.62, top + 0.04, d * 0.62], [0.62, top + 0.07, d * 1.45]);
    for (const s of [1, -1])
      m.rod(M.frame, [s * 0.58, top + 0.07, d * 1.4], [s * 0.58, top - 0.2, d * 1.4], 0.02);
  }
  for (const s of [1, -1]) {
    m.path(
      M.safety,
      [
        [s * 0.6, top + 0.07, -1.42],
        [s * 0.6, top + 0.42, -1.42],
        [s * 0.6, top + 0.42, 1.42],
        [s * 0.6, top + 0.07, 1.42],
      ],
      0.018,
      5,
    );
    // Side ladder at mid-length: vertical, then curving over the shell to the platform.
    const lx = s * (Rz(0) + 0.06);
    const pts = [
      [lx, 0.95],
      [lx, 3.05],
      [s * (Rz(0) - 0.12), 3.75],
      [s * 0.65, top + 0.07],
    ];
    for (const u of [-0.21, 0.21])
      m.path(
        M.frame,
        pts.map(([x, y]) => [x, y, u]),
        0.016,
        5,
      );
    for (let y = 1.15; y < 3.0; y += 0.38) m.rod(M.frame, [lx, y, -0.21], [lx, y, 0.21], 0.013, 5);
    for (const [x, y] of [
      [s * (Rz(0) - 0.03), 3.4],
      [s * (Rz(0) - 0.25), 3.85],
    ])
      m.rod(M.frame, [x, y, -0.21], [x, y, 0.21], 0.013, 5);
    for (const y of [1.6, 2.6])
      for (const u of [-0.21, 0.21])
        m.rod(M.frame, [lx, y, u], [s * (Rz(0) - 0.01), y, u], 0.012, 4);
    // Placard holder beside the ladder, lettering laid on the curved shell.
    const onShell = (dy, z) => {
      const R = Rz(z);
      const phi = Math.asin(dy / R);
      return {
        at: [s * Math.cos(phi) * (R + 0.006), cy(z) + Math.sin(phi) * (R + 0.006), z],
        up: [-s * Math.sin(phi), Math.cos(phi), 0],
      };
    };
    const plac = onShell(-0.2, -s * 1.15);
    m.box(M.lettering, [0.012, 0.3, 0.3], plac.at, [Math.PI / 4, 0, 0]);
    const zc = s * 4.6;
    const mark = onShell(0.5, zc);
    letter(m, M.lettering, 'MLNX', mark.at, [0, 0, -s], mark.up, 0.26);
    const num = onShell(0.12, zc);
    letter(m, M.lettering, recipe.number ?? '117045', num.at, [0, 0, -s], num.up, 0.22);
    const spec = onShell(-0.35, zc);
    letter(m, M.lettering, 'DOT-117J100W', spec.at, [0, 0, -s], spec.up, 0.09);
    const cap = onShell(0.3, -zc);
    letter(m, M.lettering, '30000 GAL', cap.at, [0, 0, -s], cap.up, 0.09);
  }
  for (const d of [1, -1])
    m.box(
      M.lettering,
      [0.3, 0.3, 0.012],
      [0, cy(half) + 0.25, d * (half + head * 0.86)],
      [0, 0, Math.PI / 4],
    );
  return { model: finishFreight(root, body, m) };
}

// --- 53 ft double-stack well car with two high-cube containers ----------------------------------

/** 53 ft high-cube box container: corrugated sides and front, doors at `doorDir`'s end. */
function container(m, material, M, { y0, half = 8.075, doorDir = -1 }) {
  const hw = 1.295,
    h = 2.896,
    y1 = y0 + h;
  const rail = 0.15;
  // Corrugated side walls between the corner posts.
  for (const s of [1, -1]) {
    const pts = corrugations(-half + 0.16, half - 0.16, 0.28, 0.035, 0.45);
    for (let i = 0; i + 1 < pts.length; i++) {
      const [za, da] = pts[i],
        [zb, db] = pts[i + 1];
      const xa = s * (hw - 0.04 + da),
        xb = s * (hw - 0.04 + db);
      m.face(
        material,
        [
          [xa, y0 + rail, za],
          [xb, y0 + rail, zb],
          [xb, y1 - 0.1, zb],
          [xa, y1 - 0.1, za],
        ],
        [s, 0, 0],
      );
    }
    m.span(material, [s * (hw - 0.06), y0, -half], [s * hw, y0 + rail, half]);
    m.span(material, [s * (hw - 0.06), y1 - 0.1, -half], [s * hw, y1, half]);
  }
  // Front end: vertical corrugations; door end: two leaves, locking bars, hinges.
  const front = -doorDir;
  const fp = corrugations(-hw + 0.16, hw - 0.16, 0.3, 0.035, 0.45);
  for (let i = 0; i + 1 < fp.length; i++) {
    const [xa, da] = fp[i],
      [xb, db] = fp[i + 1];
    const za = front * (half - 0.04 + da),
      zb = front * (half - 0.04 + db);
    m.face(
      material,
      [
        [xa, y0 + rail, za],
        [xb, y0 + rail, zb],
        [xb, y1 - 0.1, zb],
        [xa, y1 - 0.1, za],
      ],
      [0, 0, front],
    );
  }
  for (const d of [1, -1]) {
    m.span(material, [-hw, y0, d * (half - 0.06)], [hw, y0 + rail, d * half]);
    m.span(material, [-hw, y1 - 0.12, d * (half - 0.06)], [hw, y1, d * half]);
    for (const s of [1, -1]) {
      m.span(material, [s * (hw - 0.16), y0, d * (half - 0.16)], [s * hw, y1, d * half]);
      for (const y of [y0 + 0.06, y1 - 0.06])
        m.box(M.frame, [0.18, 0.12, 0.18], [s * (hw - 0.085), y, d * (half - 0.085)]);
    }
  }
  const dz = doorDir * (half - 0.01);
  for (const s of [1, -1]) {
    m.box(
      material,
      [hw - 0.17, h - 0.28, 0.03],
      [(s * (hw - 0.17)) / 2, (y0 + y1) / 2, dz - doorDir * 0.02],
    );
    for (const x of [0.33, 0.95]) {
      m.cyl(
        M.steel,
        0.018,
        0.018,
        h - 0.2,
        [s * x, (y0 + y1) / 2, dz + doorDir * 0.02],
        'y',
        6,
        true,
      );
      for (const y of [y0 + 0.18, y1 - 0.16])
        m.box(M.frame, [0.07, 0.07, 0.05], [s * x, y, dz + doorDir * 0.02]);
      m.box(M.frame, [0.05, 0.22, 0.05], [s * (x - 0.06), y0 + 1.2, dz + doorDir * 0.04]);
    }
    for (const y of [y0 + 0.4, y0 + 1.1, y0 + 1.8, y1 - 0.4])
      m.box(M.frame, [0.1, 0.08, 0.05], [s * (hw - 0.2), y, dz + doorDir * 0.02]);
  }
  m.box(M.dark, [0.03, h - 0.28, 0.02], [0, (y0 + y1) / 2, dz + doorDir * 0.005]);
  m.span(material, [-hw + 0.04, y1 - 0.04, -half + 0.05], [hw - 0.04, y1 - 0.01, half - 0.05]);
  m.span(material, [-hw + 0.04, y0 + 0.02, -half + 0.05], [hw - 0.04, y0 + 0.06, half - 0.05]);
}

export function wellCar(recipe) {
  const M = railMaterials({ body: recipe.color });
  const colors = recipe.containerColors ?? ['#8e4b3b', '#4d6b88'];
  const lower = sheetMat('container-lower', colors[0], 0.3, 0.6),
    upper = sheetMat('container-upper', colors[1], 0.3, 0.6);
  const { root, body, m, tc, striker } = freightBase(recipe, M, 'well-car');
  const G = 1.47,
    wellEnd = 8.14,
    floor = 0.24,
    deck = 1.15,
    girderTop = 1.97,
    end = striker - 0.02;
  // Side girders: a deep web beside the well that rises on a diagonal to clear each truck, and
  // steps down to a shallow sill over it. Chords and hat-section stakes stand on the outer face.
  const lowBreak = [7.7, 8.75], // the diagonal along the web's lower edge
    topBreak = [9.05, 9.6], // the step along its top edge
    sillLow = 1.0,
    sillTop = 1.5;
  const outline = [
    [-end, sillLow],
    [-lowBreak[1], sillLow],
    [-lowBreak[0], floor],
    [lowBreak[0], floor],
    [lowBreak[1], sillLow],
    [end, sillLow],
    [end, sillTop],
    [topBreak[1], sillTop],
    [topBreak[0], girderTop],
    [-topBreak[0], girderTop],
    [-topBreak[1], sillTop],
    [-end, sillTop],
  ];
  const chordX = [G - 0.12, G + 0.08];
  for (const s of [1, -1]) {
    m.slab(M.body, outline, 0.03, 'zy', [s > 0 ? G : -G + 0.03, 0, 0]);
    const chord = (z0, y0, z1, y1, thick) => {
      const run = Math.hypot(z1 - z0, y1 - y0);
      m.box(
        M.body,
        [chordX[1] - chordX[0], thick, run],
        [(s * (chordX[0] + chordX[1])) / 2, (y0 + y1) / 2, (z0 + z1) / 2],
        [-Math.atan2(y1 - y0, z1 - z0), 0, 0],
      );
    };
    chord(-topBreak[0], girderTop - 0.08, topBreak[0], girderTop - 0.08, 0.16);
    chord(-lowBreak[0], floor + 0.09, lowBreak[0], floor + 0.09, 0.18);
    for (const d of [1, -1]) {
      chord(d * topBreak[0], girderTop - 0.06, d * topBreak[1], sillTop - 0.05, 0.1);
      chord(d * topBreak[1], sillTop - 0.05, d * end, sillTop - 0.05, 0.1);
      chord(d * lowBreak[0], floor + 0.05, d * lowBreak[1], sillLow + 0.05, 0.1);
      chord(d * lowBreak[1], sillLow + 0.05, d * end, sillLow + 0.05, 0.1);
      hatPost(m, M.body, s, G, sillLow + 0.05, girderTop - 0.1, d * 8.82, { depth: 0.07 });
    }
    for (let i = -4; i <= 4; i++)
      hatPost(m, M.body, s, G, floor + 0.16, girderTop - 0.14, i * 1.72, {
        base: 0.3,
        crest: 0.18,
        depth: 0.07,
      });
    for (const d of [1, -1]) {
      // Corner ladder up to the end platform, its handrail, and the sill step.
      ladder(m, M.body, {
        x: s * (G + 0.06),
        z: d * (striker - 0.42),
        y0: 0.62,
        y1: sillTop + 0.02,
        width: 0.4,
        along: 'z',
        out: 0.05,
        rungs: 3,
      });
      const x = s * 1.42;
      m.path(
        M.body,
        [
          [x, sillTop - 0.02, d * 9.75],
          [x, 2.3, d * 9.75],
          [x, 2.3, d * (end - 0.05)],
          [x, sillTop - 0.02, d * (end - 0.05)],
        ],
        0.02,
        5,
      );
      m.path(
        M.body,
        [
          [x, 2.3, d * (end - 0.05)],
          [s * 0.42, 2.3, d * (end - 0.05)],
          [s * 0.42, deck, d * (end - 0.05)],
        ],
        0.02,
        5,
      );
      m.rod(M.body, [x, 1.75, d * (end - 0.05)], [s * 0.42, 1.75, d * (end - 0.05)], 0.016, 5);
    }
  }
  // Well floor bearers, the bulkhead and platform at each end, and the guide arms that lead a
  // container down into the well.
  for (let i = -5; i <= 5; i++)
    m.span(M.frame, [-G + 0.03, floor, i * 1.5 - 0.07], [G - 0.03, floor + 0.11, i * 1.5 + 0.07]);
  for (const d of [1, -1]) {
    m.span(M.body, [-G + 0.03, 1.0, d * (wellEnd + 0.05)], [G - 0.03, deck, d * end]);
    m.span(M.frame, [-0.21, 0.68, d * (wellEnd + 0.4)], [0.21, 1.0, d * striker]);
    m.span(M.frame, [-1.4, 0.69, d * tc - 0.2], [1.4, 1.0, d * tc + 0.2]);
    m.span(
      M.body,
      [-G + 0.03, floor, d * (wellEnd - 0.05)],
      [G - 0.03, deck, d * (wellEnd + 0.07)],
    );
    m.span(M.steel, [-1.38, deck, d * (striker - 0.95)], [1.38, deck + 0.04, d * (end - 0.01)]);
    for (const s of [1, -1]) {
      m.box(M.body, [0.1, 1.3, 0.2], [s * 1.33, deck + 0.65, d * (wellEnd + 0.06)]);
      m.box(
        M.body,
        [0.1, 0.5, 0.12],
        [s * 1.33, deck + 1.5, d * (wellEnd + 0.18)],
        [d * 0.45, 0, 0],
      );
      m.rod(
        M.body,
        [s * 1.33, deck + 1.2, d * (wellEnd + 0.12)],
        [s * 1.33, deck, d * (wellEnd + 0.95)],
        0.04,
        4,
      );
    }
  }
  brakeWheel(m, M, -1, 0.92, 1.95, -(striker - 0.42), { housing: false });
  m.box(M.frame, [0.3, 0.8, 0.14], [0.92, 1.58, -(striker - 0.49)]);
  brakeGear(m, M, -(wellEnd + 0.75), 1.32, 0.6, false);
  // Reporting marks between the stakes near the left end of each girder.
  for (const s of [1, -1]) {
    const x = s * (G + 0.005),
      z = s * 6.02;
    sideText(m, M.lettering, 'MLNX', s, x, 1.45, z, 0.26);
    sideText(m, M.lettering, recipe.number ?? '720318', s, x, 1.08, z, 0.2);
    stencilBlock(m, M.lettering, s, x, 1.45, -z, 0.9, 4);
    reflectors(m, M, s, s * (G + 0.08), girderTop - 0.08, [-7.7, -4.6, -1.5, 1.5, 4.6, 7.7]);
  }
  m.emit(body);
  // The containers sit in the well, upper locked on the lower with interbox connectors.
  const load = group('load');
  const c = new Mesher();
  container(c, lower, M, { y0: floor + 0.1, doorDir: -1 });
  container(c, upper, M, { y0: floor + 0.1 + 2.9, doorDir: 1 });
  for (const s of [1, -1])
    for (const d of [1, -1]) c.box(M.frame, [0.14, 0.05, 0.14], [s * 1.2, floor + 3.0, d * 7.99]);
  c.emit(load);
  root.add(load);
  return { model: root };
}

// --- 89 ft enclosed bi-level autorack ------------------------------------------------------------

export function autorack(recipe) {
  const M = railMaterials({ body: recipe.color });
  const panel = sheetMat('rail-perforated-panel', recipe.panelColor ?? '#8a9093', 0.45, 0.7);
  const { root, body, m, tc, striker } = freightBase(recipe, M, 'autorack');
  const H = 1.52, // outer face of the side panels; posts stand proud of it
    deck = 1.25,
    eave = 5.2,
    crown = 5.92,
    E = striker - 0.18;
  // 89 ft flatcar: side sills, deck, fishbelly centre sill, bolsters, end sills.
  for (const s of [1, -1]) m.span(M.body, [s * 1.48, 0.93, -striker], [s * 1.58, deck, striker]);
  m.span(M.frame, [-1.5, deck - 0.06, -striker], [1.5, deck, striker]);
  m.slab(
    M.frame,
    [
      [-striker, 0.76],
      [-(tc + 0.3), 0.72],
      [-(tc - 1.6), 0.5],
      [tc - 1.6, 0.5],
      [tc + 0.3, 0.72],
      [striker, 0.76],
      [striker, deck - 0.06],
      [-striker, deck - 0.06],
    ],
    0.5,
    'zy',
    [0.25, 0, 0],
  );
  for (const d of [1, -1]) {
    m.span(M.frame, [-1.45, 0.7, d * tc - 0.22], [1.45, deck - 0.06, d * tc + 0.22]);
    m.span(M.body, [-1.5, 0.82, d * (striker - 0.14)], [1.5, deck, d * striker]);
  }
  // Rack sides: galvanised panels ribbed along the car between painted posts with flared feet, a
  // kick rail and a top rail, solid painted panels over the trucks and at the corners.
  const bays = 12,
    corner = 0.62;
  const postAt = (i) => -(E - corner) + (i * 2 * (E - corner)) / bays;
  const ribs = corrugations(deck + 0.2, eave - 0.12, 0.42, 0.035, 0.6);
  for (const s of [1, -1]) {
    m.slab(
      panel,
      [
        [s * (H - 0.06), eave - 0.12],
        [s * (H - 0.06), deck + 0.2],
        ...ribs.map(([y, d]) => [s * (H - 0.035 + d), y]),
      ],
      2 * E - 0.1,
      'xy',
      [0, 0, -E + 0.05],
    );
    m.span(M.body, [s * (H - 0.08), deck, -E], [s * (H + 0.05), deck + 0.22, E]);
    m.span(M.body, [s * (H - 0.08), eave - 0.16, -E], [s * (H + 0.06), eave, E]);
    for (let i = 0; i <= bays; i++) {
      hatPost(m, M.body, s, H - 0.03, deck + 0.2, eave - 0.14, postAt(i), {
        base: 0.24,
        crest: 0.13,
        depth: 0.08,
      });
      m.slab(
        M.body,
        [
          [postAt(i) - 0.3, deck + 0.2],
          [postAt(i) + 0.3, deck + 0.2],
          [postAt(i) + 0.08, deck + 0.7],
          [postAt(i) - 0.08, deck + 0.7],
        ],
        0.03,
        'zy',
        [s > 0 ? H + 0.03 : -H, 0, 0],
      );
    }
    for (const i of [1, bays - 2])
      m.span(
        M.body,
        [s * (H - 0.03), deck + 0.2, postAt(i)],
        [s * (H + 0.015), eave - 0.14, postAt(i + 1)],
      );
    for (const d of [1, -1]) {
      m.span(
        M.body,
        [s * (H - 0.1), deck + 0.2, d * (E - corner)],
        [s * (H + 0.02), eave - 0.14, d * E],
      );
      // Full-height ladder at the right-hand corner of each side, a short one at the left.
      ladder(m, M.body, {
        x: s * (H + 0.06),
        z: d * (striker - 0.5),
        y0: 0.6,
        y1: s * d < 0 ? eave - 0.05 : 2.3,
        width: 0.42,
        along: 'z',
        out: 0.06,
        rungs: s * d < 0 ? 10 : 4,
      });
      sillStep(m, M.body, s * 1.58, d * (striker - 0.15), 0.97);
    }
  }
  // Galvanised roof: a bevelled arch carried down to the top rails, stiffened by pressed ribs.
  const arch = [
    [H + 0.06, eave],
    [H - 0.06, eave + 0.36],
    [H - 0.5, crown - 0.1],
    [0, crown - 0.03],
  ];
  const across = (out) => {
    const half = arch.map(([x, y]) => [x + out * 0.8, y + out]);
    return [
      ...half,
      ...half
        .slice(0, -1)
        .reverse()
        .map(([x, y]) => [-x, y]),
    ];
  };
  const shell = (out, inner) => [...across(out), ...across(inner).reverse()];
  m.slab(panel, shell(0, -0.04), 2 * E, 'xy', [0, 0, -E]);
  for (let k = 0; k <= 26; k++)
    m.slab(panel, shell(0.03, 0), 0.16, 'xy', [0, 0, -E + 0.03 + (k * (2 * E - 0.22)) / 26]);
  // End doors: two solid leaves closing the whole end up to the roof, with a hinge post on each
  // side, pressed stiffeners, a galvanised cap band and the lock bar over the joint.
  for (const d of [1, -1]) {
    const z = d * E;
    m.slab(
      M.body,
      [
        [-H, deck],
        [H, deck],
        [H, eave],
        [-H, eave],
      ],
      0.06,
      'xy',
      [0, 0, d > 0 ? z - 0.02 : z - 0.04],
    );
    m.slab(panel, across(-0.02), 0.06, 'xy', [0, 0, d > 0 ? z - 0.02 : z - 0.04]);
    for (const s of [1, -1]) {
      m.span(M.body, [s * (H - 0.14), deck, z - 0.08], [s * (H + 0.02), eave, z + d * 0.1]);
      for (const y of [deck + 0.3, deck + 1.25, deck + 2.2, deck + 3.15, eave - 0.16])
        m.span(M.body, [s * 0.14, y - 0.06, z], [s * (H - 0.16), y + 0.06, z + d * 0.075]);
      m.span(M.body, [s * 0.07, deck + 0.1, z], [s * 0.18, eave, z + d * 0.08]);
      grab(
        m,
        M.body,
        [s * 0.95, deck + 0.75, z + d * 0.06],
        [s * 0.45, deck + 0.75, z + d * 0.06],
        [0, 0, d],
      );
    }
    m.span(M.frame, [-0.05, deck + 0.05, z], [0.05, crown - 0.16, z + d * 0.07]);
    m.cyl(M.steel, 0.026, 0.026, 3.6, [0, deck + 1.95, z + d * 0.1], 'y', 6, true);
    for (const y of [deck + 0.35, deck + 1.1, deck + 3.4])
      m.box(M.frame, [0.2, 0.16, 0.1], [0, y, z + d * 0.09]);
  }
  brakeWheel(m, M, -1, -0.95, 2.2, -(E + 0.07));
  brakeGear(m, M, -3.0, 0.85, 0.75);
  // Reporting marks on the painted panel nearest the left end of each side.
  const markZ = (postAt(bays - 2) + postAt(bays - 1)) / 2;
  for (const s of [1, -1]) {
    const x = s * (H + 0.02);
    sideText(m, M.ink, 'MLNX', s, x, 3.75, s * markZ, 0.36);
    sideText(m, M.ink, recipe.number ?? '801276', s, x, 3.2, s * markZ, 0.3);
    stencilBlock(m, M.ink, s, x, 2.55, s * markZ, 1.1, 4);
    stencilBlock(m, M.ink, s, x, 3.2, -s * markZ, 1.1, 3);
    reflectors(m, M, s, s * 1.58, 1.08, [-12, -8, -4, 0, 4, 8, 12]);
  }
  return { model: finishFreight(root, body, m) };
}

// --- 52 ft mill gondola with an optional scrap load ----------------------------------------------

function scrapLoad(hx, hz, floor, peak) {
  const load = group('load');
  const m = new Mesher();
  const rust = sheetMat('load-scrap', '#6f4b36', 0.3, 0.88),
    steel = sheetMat('load-scrap-steel', '#7b7872', 0.5, 0.62);
  const rnd = seeded(52061);
  const nx = 6,
    nz = 18;
  const height = (u, v) =>
    floor + 0.3 + (peak - floor - 0.3) * (1 - Math.pow(Math.abs(u), 3)) * (1 - v * v * 0.6);
  const grid = [];
  for (let j = 0; j <= nz; j++) {
    const row = [];
    for (let i = 0; i <= nx; i++) {
      const u = -1 + (2 * j) / nz,
        v = -1 + (2 * i) / nx;
      const edge = i === 0 || i === nx || j === 0 || j === nz;
      row.push([v * hx, height(u, v) + (edge ? 0 : (rnd() - 0.5) * 0.18), u * hz]);
    }
    grid.push(row);
  }
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++)
      m.face(rust, [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]], [0, 1, 0]);
  const surface = (x, z) => height(z / hz, x / hx);
  // Pieces lie roughly along the car (yaw within ±0.5 rad of the axis) and stay inside the
  // sides: the largest reach across the car is half their length times sin(yaw).
  for (let k = 0; k < 72; k++) {
    const kind = rnd();
    const mat = rnd() < 0.7 ? rust : steel;
    const length = kind < 0.4 ? 0.5 + rnd() * 0.8 : 0.8 + rnd() * 1.1;
    const jitter = (rnd() - 0.5) * 1.0;
    const yaw = Math.PI / 2 + jitter;
    const reach = (length / 2) * Math.abs(Math.sin(jitter)) + 0.15;
    const x = (rnd() * 2 - 1) * Math.max(0.05, hx - reach),
      z = (rnd() * 2 - 1) * (hz - length / 2 - 0.1);
    const rot = [(rnd() - 0.5) * 0.5, yaw, (rnd() - 0.5) * 0.5];
    const y = surface(x, z) + 0.02;
    if (kind < 0.4) m.box(mat, [length, 0.025, 0.3 + rnd() * 0.4], [x, y + 0.04, z], rot);
    else if (kind < 0.75) m.box(mat, [length, 0.12, 0.12], [x, y + 0.04, z], rot);
    else {
      const radius = 0.06 + rnd() * 0.06;
      const g = new T.CylinderGeometry(radius, radius, length, 6, 1, true);
      const mtx = new T.Matrix4().compose(
        new T.Vector3(x, y + 0.08, z),
        new T.Quaternion()
          .setFromEuler(new T.Euler(rot[0], rot[1], rot[2]))
          .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI / 2)),
        new T.Vector3(1, 1, 1),
      );
      m.geo(g, mat, mtx);
    }
  }
  m.emit(load);
  return load;
}

export function gondola(recipe) {
  const M = railMaterials({ body: recipe.color });
  const { root, body, m, tc, striker } = freightBase(recipe, M, 'gondola-52ft');
  const H = 1.52,
    sill = 0.95,
    floor = 1.2,
    top = 2.55,
    E = striker - 0.12;
  underframe(m, M, {
    striker,
    tc,
    halfWidth: H,
    floorY: floor,
    sillBottom: sill,
    bearers: [-3, 0, 3],
  });
  m.span(M.frame, [-H + 0.03, floor - 0.03, -E + 0.03], [H - 0.03, floor, E - 0.03]);
  for (const s of [1, -1]) {
    m.slab(
      M.body,
      [
        [-E, sill],
        [E, sill],
        [E, top],
        [-E, top],
      ],
      0.025,
      'zy',
      [s > 0 ? H : -H + 0.025, 0, 0],
    );
    m.span(M.body, [s * (H - 0.06), top - 0.08, -E - 0.02], [s * (H + 0.08), top + 0.02, E + 0.02]);
    m.span(M.body, [s * H - 0.02, sill - 0.06, -E], [s * (H + 0.05), sill + 0.14, E]);
    for (let i = 0; i <= 12; i++) {
      const z = -E + 0.6 + (i * (2 * E - 1.2)) / 12;
      hatPost(m, M.body, s, H, sill + 0.05, top - 0.04, z, { depth: 0.07 });
    }
    for (const d of [1, -1]) {
      ladder(m, M.body, {
        x: s * (H + 0.02),
        z: d * (E - 0.4),
        y0: sill - 0.05,
        y1: top - 0.1,
        width: 0.4,
        along: 'z',
        out: 0.05,
        rungs: 3,
      });
      sillStep(m, M.body, s * (H + 0.04), d * (E - 0.12), sill + 0.05);
    }
  }
  for (const d of [1, -1]) {
    m.slab(
      M.body,
      [
        [-H, sill],
        [H, sill],
        [H, top],
        [-H, top],
      ],
      0.025,
      'xy',
      [0, 0, d > 0 ? E - 0.025 : -E],
    );
    const wave = corrugations(sill + 0.18, top - 0.08, 0.35, 0.085, 0.34);
    m.slab(
      M.body,
      [
        [d * (E - 0.01), top - 0.08],
        [d * (E - 0.01), sill + 0.18],
        ...wave.map(([y, out]) => [d * (E + out), y]),
      ],
      2 * H - 0.22,
      'zy',
      [H - 0.11, 0, 0],
    );
    for (const s of [1, -1])
      m.box(M.body, [0.12, top - sill, 0.12], [s * (H - 0.04), (top + sill) / 2, d * (E - 0.03)]);
    ladder(m, M.body, {
      x: -d * 1.1,
      z: d * (E + 0.08),
      y0: sill + 0.1,
      y1: top - 0.1,
      width: 0.42,
      along: 'x',
      out: 0.08,
      rungs: 4,
    });
    grab(
      m,
      M.body,
      [d * 0.35, floor + 0.2, d * (E + 0.08)],
      [d * 0.9, floor + 0.2, d * (E + 0.08)],
      [0, 0, d],
    );
  }
  brakeWheel(m, M, -1, 0.85, 2.15, -(E + 0.08), { housing: true });
  m.span(M.steel, [0.45, 1.3, -(E + 0.38)], [1.25, 1.34, -(E + 0.07)]);
  brakeGear(m, M, -0.5, 0.86);
  // Markings lie on the sheet between two posts, reflectors along the sill.
  carMarkings(m, M, {
    halfWidth: H,
    number: recipe.number ?? '355207',
    markY: 2.2,
    z: 5.46,
    height: 0.24,
  });
  for (const s of [1, -1]) {
    stencilBlock(m, M.lettering, s, s * (H + 0.004), 1.55, s * 5.46, 0.85, 4);
    stencilBlock(m, M.lettering, s, s * (H + 0.004), 1.55, -s * 5.46, 0.85, 3);
    reflectors(m, M, s, s * (H + 0.05), sill + 0.04, [-7, -3.5, 0, 3.5, 7]);
  }
  const load = scrapLoad(H - 0.08, E - 0.12, floor, top + 0.18);
  return { model: finishFreight(root, body, m, [load]) };
}

// --- 73 ft centerbeam flatcar with wrapped lumber -----------------------------------------------

export function centerbeam(recipe) {
  const M = railMaterials({ body: recipe.color });
  const wrap = sheetMat('load-lumber-wrap', '#d8d1bc', 0.05, 0.7),
    lumber = sheetMat('load-lumber', '#b88d5e', 0, 0.85);
  const { root, body, m, tc, striker } = freightBase(recipe, M, 'centerbeam-flatcar');
  const H = 1.56,
    deck = 1.22,
    B = striker - 0.25,
    beamTop = 4.55,
    lean = 0.05; // bunks fall toward the beam so the load leans in
  for (const s of [1, -1]) m.span(M.body, [s * 1.48, 0.92, -striker], [s * H, deck, striker]);
  m.slab(
    M.body,
    [
      [-striker, 0.76],
      [-(tc + 0.3), 0.72],
      [-(tc - 1.6), 0.48],
      [tc - 1.6, 0.48],
      [tc + 0.3, 0.72],
      [striker, 0.76],
      [striker, deck],
      [-striker, deck],
    ],
    0.46,
    'zy',
    [0.23, 0, 0],
  );
  for (const d of [1, -1]) {
    m.span(M.frame, [-1.45, 0.7, d * tc - 0.22], [1.45, deck - 0.04, d * tc + 0.22]);
    m.span(M.body, [-1.5, 0.82, d * (striker - 0.14)], [1.5, deck, d * striker]);
  }
  // Cross bunks, sloping down to the centre sill.
  const angle = Math.atan(lean / (H - 0.2));
  for (let i = 0; i <= 22; i++) {
    const z = -B + 0.3 + (i * (2 * B - 0.6)) / 22;
    for (const s of [1, -1])
      m.box(
        M.body,
        [H - 0.2, 0.12, 0.14],
        [s * (H / 2 + 0.1), deck + 0.04 + lean * 0.5, z],
        [0, 0, s * angle],
      );
  }
  // Centre partition: top chord, posts and a Warren lattice down to the centre sill.
  m.span(M.body, [-0.18, beamTop - 0.3, -B], [0.18, beamTop, B]);
  m.span(M.body, [-0.1, deck, -B], [0.1, deck + 0.14, B]);
  const panels = 10;
  for (let i = 0; i <= panels; i++) {
    const z = -B + (i * 2 * B) / panels;
    m.box(M.body, [0.12, beamTop - 0.3 - deck, 0.14], [0, (beamTop - 0.3 + deck) / 2, z]);
    if (i < panels) {
      const z1 = -B + ((i + 1) * 2 * B) / panels;
      const ends =
        i % 2
          ? [
              [0, deck + 0.1, z],
              [0, beamTop - 0.32, z1],
            ]
          : [
              [0, beamTop - 0.32, z],
              [0, deck + 0.1, z1],
            ];
      m.rod(M.body, ends[0], ends[1], 0.055, 4);
    }
  }
  // Bulkheads: posts, rails, lower sheathing and braces.
  for (const d of [1, -1]) {
    const z = d * B;
    for (const x of [-1.48, 0, 1.48])
      m.box(M.body, [0.18, beamTop + 0.05 - deck, 0.24], [x, (beamTop + 0.05 + deck) / 2, z]);
    m.span(M.body, [-1.56, beamTop - 0.12, z - 0.14], [1.56, beamTop + 0.05, z + 0.14]);
    for (const y of [2.3, 3.4])
      m.span(M.body, [-1.5, y - 0.07, z - 0.08], [1.5, y + 0.07, z + 0.08]);
    m.span(M.body, [-1.5, deck, z - 0.03], [1.5, 2.3, z + 0.03]);
    for (const s of [1, -1]) {
      m.rod(
        M.body,
        [s * 1.45, beamTop - 0.1, z + d * 0.14],
        [s * 0.15, 2.35, z + d * 0.14],
        0.05,
        4,
      );
      ladder(m, M.body, {
        x: s * 1.58,
        z: d * (striker - 0.5),
        y0: 0.6,
        y1: 2.4,
        width: 0.4,
        along: 'z',
        out: 0.04,
        rungs: 4,
      });
      sillStep(m, M.body, s * 1.56, d * (striker - 0.15), 0.95);
      grab(m, M.body, [s * 1.3, 1.6, z + d * 0.14], [s * 0.8, 1.6, z + d * 0.14], [0, 0, d]);
    }
  }
  brakeWheel(m, M, -1, 0.75, 2.6, -(B + 0.14), { housing: true });
  brakeGear(m, M, -4.0, 0.85, 0.75);
  for (const s of [1, -1]) {
    const x = s * (H + 0.004);
    sideText(m, M.lettering, `MLNX ${recipe.number ?? '603418'}`, s, x, 1.07, s * 8.27, 0.17);
    stencilBlock(m, M.lettering, s, x, 1.12, -s * 8.27, 0.9, 2);
  }
  m.emit(body);
  // Lumber: bundles stacked four long on each side, leaning on the beam and strapped down. One
  // stack a side stands a tier lower, and some bundles are bare boards.
  const load = group('load');
  const l = new Mesher();
  const bundleLen = (2 * B - 0.5 - 3 * 0.12) / 4;
  for (const s of [1, -1]) {
    const pivot = new T.Vector3(s * 0.2, deck + 0.1, 0);
    const toWorld = new T.Matrix4()
      .makeTranslation(pivot.x, pivot.y, pivot.z)
      .multiply(new T.Matrix4().makeRotationZ(s * angle))
      .multiply(new T.Matrix4().makeTranslation(-pivot.x, -pivot.y, 0));
    const p = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(toWorld).toArray();
    const tiers = s > 0 ? [4, 4, 3, 4] : [4, 3, 4, 4];
    for (let k = 0; k < 4; k++)
      for (let tier = 0; tier < tiers[k]; tier++) {
        const cover = (tier + 2 * k + (s > 0 ? 1 : 0)) % 3 ? wrap : lumber;
        const z0 = -B + 0.25 + k * (bundleLen + 0.12),
          z1 = z0 + bundleLen;
        const y0 = deck + 0.1 + tier * 0.62,
          y1 = y0 + 0.58;
        const xa = s * 0.22,
          xb = s * 1.5;
        l.face(cover, [p(xa, y1, z0), p(xb, y1, z0), p(xb, y1, z1), p(xa, y1, z1)], [0, 1, 0]);
        l.face(cover, [p(xb, y0, z0), p(xb, y1, z0), p(xb, y1, z1), p(xb, y0, z1)], [s, 0, 0]);
        l.face(cover, [p(xa, y0, z0), p(xa, y1, z0), p(xa, y1, z1), p(xa, y0, z1)], [-s, 0, 0]);
        l.face(cover, [p(xa, y0, z0), p(xb, y0, z0), p(xb, y0, z1), p(xa, y0, z1)], [0, -1, 0]);
        l.face(lumber, [p(xa, y0, z1), p(xb, y0, z1), p(xb, y1, z1), p(xa, y1, z1)], [0, 0, 1]);
        l.face(lumber, [p(xa, y0, z0), p(xb, y0, z0), p(xb, y1, z0), p(xa, y1, z0)], [0, 0, -1]);
        // Dunnage strips under the upper bundles, visible at the outer face.
        if (tier > 0)
          for (const f of [0.2, 0.8]) {
            const zz = z0 + (z1 - z0) * f;
            l.face(
              M.frame,
              [
                p(xb, y0 - 0.04, zz - 0.05),
                p(xb, y0, zz - 0.05),
                p(xb, y0, zz + 0.05),
                p(xb, y0 - 0.04, zz + 0.05),
              ],
              [s, 0, 0],
            );
          }
      }
    // Straps from the top chord over the load to winches on the side sill.
    for (let k = 0; k < 8; k++) {
      const z = -B + 1.3 + (k * (2 * B - 2.6)) / 7;
      const stack = tiers[Math.min(3, Math.floor((z + B - 0.19) / (bundleLen + 0.12)))];
      const corner = p(s * 1.5, deck + 0.1 + stack * 0.62 - 0.04, 0);
      l.path(
        M.safety,
        [
          [s * 0.18, beamTop - 0.2, z],
          [s * 0.6, corner[1] + 0.03, z],
          [corner[0] + s * 0.03, corner[1] + 0.03, z],
          [s * 1.6, deck - 0.05, z],
        ],
        0.012,
        4,
      );
      l.cyl(M.frame, 0.06, 0.06, 0.16, [s * 1.6, deck - 0.12, z], 'z', 8);
    }
  }
  l.emit(load);
  root.add(load);
  return { model: root };
}
