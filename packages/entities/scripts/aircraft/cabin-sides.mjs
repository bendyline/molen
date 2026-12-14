/** The strip of cabin between the seat, glazing and console. Dimensions below come from
 * sections of the individual models at the eye, elbow and forward end of the sill. In metres,
 * +X left, +Z forward. These are trim fittings, not extra simulated controls.
 */
import { cabinMounts } from './cabin-mounts.mjs';
import { beveledBox, detailKit, mat, T } from './mesh-kit.mjs';

// [half-width at the eye station, drop below the eye to the upper edge, change in
// half-width per metre forward, change per metre down, forward end, aft end].
// Short runs keep the lower glass of the helicopter doors and the wing sightlines clear.
const sills = {
  'av-8b': [0.42, 0.42, 0, 0, 0.5, -0.13],
  'f-14d': [0.5, 0.4, -0.045, 0.25, 0.54, -0.14],
  'f-15c': [0.495, 0.47, -0.04, 0, 0.56, -0.14],
  'f-16b': [0.52, 0.45, -0.02, 0.21, 0.56, -0.14],
  'f-22a': [0.498, 0.5, -0.015, 0.09, 0.45, -0.16],
  'f-35a': [0.46, 0.51, -0.045, 0.36, 0.47, -0.14],
  'fa-18c': [0.433, 0.35, -0.012, 0.04, 0.56, -0.13],
  'gripen-c': [0.432, 0.43, -0.015, 0.15, 0.53, -0.13],
  'mig-29a': [0.42, 0.34, -0.015, 0.04, 0.5, -0.14],
  'ov-10': [0.55, 0.48, -0.04, -0.04, 0.46, -0.16],
  'rafale-c': [0.485, 0.52, -0.07, 0.4, 0.48, -0.14],
  typhoon: [0.48, 0.4, -0.03, 0.02, 0.49, -0.13],
};
const doors = {
  // Door type and the side of the entrance where only one opens.
  'baron-g58': ['leather', [0.605, 0.32, -0.02, 0.04, 0.49, -0.18], -1],
  'bonanza-g36': ['leather', [0.605, 0.32, -0.02, 0.04, 0.49, -0.18], -1],
  'cessna-172s': ['moulded', [0.527, 0.41, -0.04, 0.06, 0.54, -0.19]],
  'cessna-182t': ['moulded', [0.575, 0.453, -0.04, 0.06, 0.53, -0.2], undefined, 0.09],
  'cessna-208b': ['utility', [0.762, 0.56, -0.04, 0, 0.32, -0.13]],
  'cirrus-sr22t': ['leather', [0.646, 0.38, -0.04, 0.1, 0.36, -0.17]],
  'pa-28-180': ['leather', [0.522, 0.34, -0.05, 0.035, 0.48, -0.19], -1],
  'diamond-da42': ['canopy', [0.54, 0.55, -0.04, -0.14, 0.39, -0.12]],
  'beech-18': ['vintage', [0.684, 0.435, 0, 0, 0.5, -0.13]],
  'dc-3': ['vintage', [1.13, 0.76, -0.19, 0, 0.45, -0.1]],
  'dhc-2': ['utility', [0.727, 0.59, -0.04, -0.07, 0.42, -0.14]],
  'dhc-6': ['utility', [0.866, 0.35, -0.04, 0.02, 0.31, -0.23]],
  'pc-6': ['utility', [0.62, 0.73, 0, 0, 0.39, 0.02]],
  'airbus-h125': ['heli', [0.89, 0.49, -0.025, 0, 0.31, -0.18]],
  'airbus-h145': ['heli', [0.84, 0.62, -0.04, 0, 0.35, -0.19]],
  aw139: ['heli', [1.062, 0.61, -0.066, 0, 0.48, -0.13]],
  'bell-206b': ['heli', [0.65, 0.58, 0, 0, 0.42, -0.15]],
  'bell-407': ['heli', [0.727, 0.65, -0.03, 0, 0.45, -0.1]],
  'bell-412ep': ['heli', [1.18, 0.755, -0.025, 0, 0.44, -0.15]],
  'oh-6': ['heli', [0.675, 0.7, -0.03, -0.05, 0.29, -0.09], 0],
  'robinson-r44': ['heli', [0.624, 0.54, -0.015, 0, 0.43, -0.13]],
  'uh-60m': ['heli', [1.116, 0.615, -0.055, 0, 0.51, 0.09]],
  // Deep glazing extends below the elbow. Use the narrow structural rail, not a door card.
  'ch-47f': ['rail', [1.13, 0.318, -0.13, 0.12, 0.48, 0.09]],
  'uh-1h': ['heli', [1.18, 0.966, 0, 0, 0.66, -0.06]],
  'mv-22b': ['rail', [1.2, 0.508, -0.16, 0.2, 0.44, -0.12]],
  'king-air-350i': ['rail', [0.732, 0.416, -0.05, 0, 0.41, -0.14]],
  'pilatus-pc12': ['rail', [0.79, 0.595, -0.06, 0.32, 0.4, -0.12]],
  'citation-cj4': ['leather', [0.73, 0.44, -0.14, 0.04, 0.42, -0.14], 0],
};
// Outboard table: half-width to the inboard lip, drop to work surface, centre of
// the chart recess (x,z from eye station), width and length. Leave tillers, armrests,
// side sticks, and the Gulfstream cursor controls their own space.
const desks = {
  'a220-300': [0.78, 0.6, 1.1, 0, 0.2, 0.45],
  'airbus-a320neo': [0.8, 0.62, 1.099, -0.035, 0.175, 0.42],
  'boeing-737-800': [0.81, 0.6, 0.918, 0.045, 0.139, 0.3],
  'embraer-e175': [0.82, 0.58, 1.02, -0.01, 0.139, 0.34],
  'dash-8-q400': [0.74, 0.66, 0.983, -0.035, 0.16, 0.42],
  'gulfstream-g650er': [0.71, 0.66, 0.924, -0.064, 0.131, 0.32],
  'atr-72-600': [0.95, 0.665, 1.061, -0.16, 0.162, 0.32],
};

// Construct in coordinates along the top edge. The inward axis points at the crew.
// A shear fits the sloping liner while keeping the grab rails parallel to the sill.
function wallKit(d, side, [, y, z], [x, drop, taper, rake, front, back]) {
  const start = d.root.children.length;
  const at = (depth, down, along) => [-side * depth, -down, along];
  const slab = (depth, down, along, w, h, length, material, bevel = 0) =>
    bevel
      ? beveledBox(d, [w, h, length], at(depth, down, along), material, bevel)
      : d.box([w, h, length], at(depth, down, along), material);
  const disc = (depth, down, along, radius, height, material, segments = 10) =>
    d.add(
      new T.CylinderGeometry(radius, radius, height, segments).rotateZ(Math.PI / 2),
      material,
      at(depth, down, along),
    );
  const fit = () => {
    const matrix = new T.Matrix4().set(
      1,
      -side * rake,
      side * taper,
      side * x,
      0,
      1,
      0,
      y - drop,
      0,
      0,
      1,
      z,
      0,
      0,
      0,
      1,
    );
    for (const mesh of d.root.children.slice(start)) {
      mesh.updateMatrix();
      mesh.geometry.applyMatrix4(matrix.clone().multiply(mesh.matrix));
      mesh.position.set(0, 0, 0);
      mesh.quaternion.identity();
    }
  };
  return { at, slab, disc, fit, front, back, span: front - back, mid: (front + back) / 2 };
}

// Bottom edge of the wall. Measurements are to the top and outside edge of each
// existing console. The liner narrows again below the canopy on bulbous canopies.
const consoleEdges = {
  'av-8b': [0.74, 0.417],
  'f-14d': [0.95, 0.515],
  'f-15c': [0.89, 0.485],
  'f-16b': [0.966, 0.483],
  'f-22a': [0.84, 0.49],
  'f-35a': [0.89, 0.496],
  'fa-18c': [0.8, 0.43],
  'gripen-c': [0.79, 0.481],
  'mig-29a': [0.8, 0.418],
  'ov-10': [0.68, 0.476],
  'rafale-c': [0.99, 0.51],
  typhoon: [0.81, 0.48],
};

function consoleLiner(d, side, point, slug, p, h, profile) {
  const [x, drop, taper, rake, front, back] = profile;
  const [deck, outer] = consoleEdges[slug];
  const begin = drop + h - 0.01;
  const height = deck - begin;
  if (height < 0.03) return;
  const upper = x + h * rake - 0.005;
  // The lower liner stops short of the working levers on the port deck.
  const clear = side > 0 ? { 'av-8b': 0.175, 'mig-29a': 0.22, 'f-15c': 0.36 }[slug] : undefined;
  const frame = wallKit(d, side, point, [
    upper,
    begin,
    taper,
    (outer - upper) / height,
    clear ?? front,
    back,
  ]);
  const { slab, disc, mid, span } = frame;
  slab(0.012, height / 2, mid, 0.019, height + 0.006, span, p.edge);
  slab(0.027, height - 0.014, mid, 0.042, 0.024, span, p.rubber, 0.005);
  for (const v of [back + 0.022, mid - 0.055, frame.front - 0.022]) {
    slab(0.026, height / 2, v, 0.018, height, 0.032, p.paint, 0.004);
    disc(0.037, height - 0.042, v, 0.005, 0.004, p.alloy, 6);
  }
  if (height > 0.11) {
    const c = mid + span * 0.185;
    // On the deep tubs the forward bay has a removable cover with
    // stamped ribs. Leave space above the arm support and throttle.
    slab(0.024, height * 0.43, c, 0.009, height * 0.65, span * 0.39, p.paint, 0.003);
    for (const k of [-1, 0, 1])
      slab(0.031, height * 0.43, c + span * 0.084 * k, 0.009, height * 0.49, 0.018, p.edge, 0.004);
    if (side < 0) {
      // A document sleeve and retaining band in the aft bay.
      const v = back + span * 0.22;
      slab(0.028, height * 0.57, v, 0.02, height * 0.55, span * 0.29, p.rubber, 0.007);
      slab(0.03, height * 0.27, v, 0.006, height * 0.08, span * 0.235, d.ivory);
      slab(0.04, height * 0.53, v, 0.006, 0.017, span * 0.3, p.paint);
    }
  }
  frame.fit();
}

function sill(d, frame, p, side, h, roundOutlet) {
  const { at, slab, disc, back, front, span, mid } = frame;
  // Stepped sill, a dark window seal, the inner rail and the webs joining it to the tub.
  slab(0.015, h / 2, mid, 0.024, h, span, p.paint, 0.005);
  slab(0.03, 0.014, mid, 0.043, 0.027, span, p.edge, 0.006);
  slab(0.018, -0.003, mid, 0.014, 0.012, span, p.rubber, 0.003);
  slab(0.041, 0.03, mid, 0.018, 0.006, span - 0.012, p.alloy);
  // Continuous narrow seal extending behind the seat and a keeper at the
  // forward end. The two short returns tie the sill into the sloping lining.
  slab(0.016, 0.012, mid - 0.047, 0.018, 0.021, span + 0.19, p.edge, 0.004);
  for (const pos of [back + 0.04, front - 0.045]) {
    slab(0.038, 0.006, pos, 0.031, 0.019, 0.068, p.alloy, 0.003);
    slab(0.039, -0.004, pos, 0.013, 0.003, 0.049, p.rubber);
  }
  for (const pos of [back + 0.022, mid - 0.055, front - 0.022]) {
    slab(0.035, h / 2 + 0.009, pos, 0.022, h - 0.035, 0.033, p.edge, 0.004);
    for (const down of [0.05, h - 0.03]) disc(0.047, down, pos, 0.0045, 0.004, p.alloy, 6);
  }
  // Clamped loom follows the lower flange and turns into the forward equipment enclosure.
  for (const offset of [0, 0.012]) {
    const down = h - 0.027 - offset;
    d.path(
      [
        at(0.036, h, back),
        at(0.038, down, back + 0.072),
        at(0.038, down, front - 0.19),
        at(0.038, down - 0.041, front - 0.146),
      ],
      0.005,
      p.rubber,
    );
  }
  for (const pos of [back + 0.105, mid + 0.01])
    slab(0.039, h - 0.033, pos, 0.013, 0.03, 0.01, p.alloy);
  const port = front - 0.13;
  slab(0.039, 0.102, port, 0.034, 0.113, 0.16, p.edge, 0.008);
  slab(0.057, 0.1, port, 0.005, 0.093, 0.143, p.rubber);
  if (!roundOutlet) {
    // Louvered duct and a narrow inspection plate with captive screws.
    for (let i = -2; i <= 2; i++)
      slab(0.063, 0.1 + i * 0.014, port, 0.012, 0.005, 0.106, p.paint).rotation.z = side * 0.35;
    slab(0.031, 0.089, back + 0.134, 0.009, 0.065, 0.138, p.edge, 0.002);
    for (const dz of [-0.054, 0.054])
      disc(0.036, 0.089, back + 0.134 + dz, 0.004, 0.003, p.alloy, 6);
  } else {
    // Recessed swivel outlet, with a contrasting rim and split vane.
    disc(0.062, 0.1, port, 0.043, 0.009, p.alloy, 16);
    disc(0.069, 0.1, port, 0.036, 0.012, p.paint, 16);
    disc(0.076, 0.1, port, 0.028, 0.004, p.rubber, 16);
    slab(0.079, 0.1, port, 0.005, 0.005, 0.056, p.edge).rotation.x = -0.42;
    if (span > 0.46)
      d.path(
        [
          at(0.026, 0.109, back + 0.062),
          at(0.058, 0.075, back + 0.084),
          at(0.058, 0.075, back + 0.174),
          at(0.026, 0.109, back + 0.196),
        ],
        0.009,
        p.rubber,
      );
  }
}

function door(d, frame, p, kind, latch, pivot = 0.14) {
  const { at, slab, disc, front, mid, span, back } = frame;
  const trim = kind === 'leather' || kind === 'moulded';
  const thin = kind === 'rail' || kind === 'canopy' || kind === 'vintage';
  const height = thin ? 0.06 : trim ? 0.145 : 0.123;
  // Stepped reveal and seal, with a rounded lower return on upholstered cards.
  slab(0.012, height / 2, mid, 0.021, height, span, p.paint, 0.005);
  slab(0.017, 0.002, mid, 0.028, 0.018, span, p.edge, 0.004);
  slab(0.011, -0.008, mid, 0.012, 0.008, span, p.rubber);
  if (trim) {
    slab(0.026, height - 0.012, mid, 0.017, 0.024, span - 0.014, p.edge, 0.005);
    slab(0.026, 0.024, mid, 0.004, 0.005, span - 0.026, p.alloy);
    // The Skyhawk and Skylane already have the lever. Inset a dark finger well behind it.
    if (kind === 'moulded') {
      slab(0.023, 0.087, pivot, 0.007, 0.056, 0.159, p.edge, 0.002);
      slab(0.027, 0.089, pivot, 0.003, 0.036, 0.132, p.rubber);
      return;
    }
    // Padded insert and welt. Keep the forward end off the Cirrus side yoke.
    slab(0.036, 0.092, back + 0.135, 0.032, 0.066, 0.242, p.edge, 0.01);
    slab(0.05, 0.112, back + 0.135, 0.006, 0.003, 0.198, p.paint);
  }
  if (!trim) {
    for (let i = 0; i < 4; i++)
      disc(
        0.024,
        height - 0.013,
        back + 0.017 + ((span - 0.034) * i) / 3,
        0.004,
        0.004,
        p.alloy,
        6,
      );
  }
  if (!latch) return;
  // A cast lever on an escutcheon for the hinged door, web pull on utility types,
  // and a short catch along the sill on sliding windows.
  const pos = front - 0.122;
  const v = thin ? 0.032 : 0.068;
  slab(0.029, v, pos, 0.014, thin ? 0.037 : 0.078, 0.18, p.rubber, 0.003);
  if (kind === 'utility' || kind === 'heli') {
    d.path(
      [
        at(0.034, v, pos - 0.067),
        at(0.074, v, pos - 0.042),
        at(0.074, v, pos + 0.042),
        at(0.034, v, pos + 0.067),
      ],
      0.009,
      p.edge,
    );
    for (const q of [-1, 1]) disc(0.038, v, pos + q * 0.067, 0.011, 0.01, p.alloy);
    const tab = back + 0.076;
    slab(0.026, v, tab, 0.012, 0.06, 0.094, p.edge, 0.003);
    disc(0.039, v, tab - 0.025, 0.015, 0.018, p.alloy);
    slab(0.049, v - 0.009, tab + 0.006, 0.013, 0.013, 0.078, d.red, 0.003).rotation.x = -0.21;
  } else {
    disc(0.04, v, pos + 0.06, 0.013, 0.018, p.alloy);
    slab(0.049, v, pos, 0.016, 0.014, 0.134, p.alloy, 0.003).rotation.y = 0.08;
    slab(0.054, v, pos - 0.055, 0.012, 0.019, 0.036, p.edge, 0.003);
  }
}

function desk(d, side, [, ey, ez], [lip, drop, x, z, width, length], p) {
  const sy = ey - drop;
  const at = (u, h, v) => [side * (x + u), sy + h, ez + z + v];
  // Radiused knee edge, a shallow tray with a raised perimeter, and a document slot.
  beveledBox(d, [0.024, 0.039, 0.74], [side * lip, sy - 0.016, ez], p.edge, 0.007);
  beveledBox(d, [width, 0.014, length], at(0, 0.006, 0), p.edge, 0.004);
  d.box([width - 0.016, 0.003, length - 0.018], at(0, 0.014, 0), p.rubber);
  for (const sign of [-1, 1]) {
    d.box([0.008, 0.016, length - 0.01], at(sign * (width / 2 - 0.006), 0.019, 0), p.paint);
    d.box([width - 0.018, 0.014, 0.008], at(0, 0.018, sign * (length / 2 - 0.007)), p.paint);
  }
  const aft = -length / 2 + 0.075;
  // Cup ring with rubber bottom. The forward bay holds two overlapping checklist cards
  // held down by a sprung clip. No imitation instrument readouts.
  d.add(new T.CylinderGeometry(0.051, 0.05, 0.018, 20), p.paint, at(0, 0.024, aft));
  d.add(new T.CircleGeometry(0.043, 20).rotateX(-Math.PI / 2), p.rubber, at(0, 0.0335, aft));
  d.add(new T.TorusGeometry(0.046, 0.003, 4, 20).rotateX(Math.PI / 2), p.alloy, at(0, 0.034, aft));
  const len = length - 0.166,
    fwd = 0.068;
  d.box([width - 0.035, 0.006, len], at(0, 0.018, fwd), p.paint);
  if (side > 0) {
    d.box([width - 0.049, 0.003, len - 0.01], at(-0.003, 0.022, fwd - 0.002), d.ivory);
    for (let i = 0; i < 5; i++) {
      const row = fwd + len * (0.22 - i * 0.12);
      d.box([width - 0.082, 0.001, i ? 0.002 : 0.006], at(0, 0.024, row), i ? p.edge : p.paint);
    }
    d.box([0.046, 0.008, 0.013], at(0, 0.025, fwd + len / 2 - 0.01), p.alloy);
  } else {
    for (let i = 0; i < 3; i++)
      d.box([0.011, 0.015, len - 0.024], at((i - 1) * 0.029, 0.026, fwd), p.edge);
  }
}

// Wide cargo cabins have upright side bins, not an open table under the window.
const bins = {
  a400m: [1.39, 0.68, -0.215],
  'c-17a': [1.5, 0.7, 0.058],
  'c-5m': [1.46, 0.435, 0.034],
  'c-130j': [1.215, 0.62, 0],
};
function bin(d, side, [, ey, ez], [x, drop, z], p) {
  const at = (u, h, v) => [side * (x + u), ey - drop + h, ez + z + v];
  beveledBox(d, [0.114, 0.025, 0.458], at(0.057, 0.011, 0), p.edge, 0.006);
  d.box([0.088, 0.004, 0.42], at(0.057, 0.025, 0), p.rubber);
  for (let i = 0; i < 7; i++)
    d.box([0.075, 0.007, 0.009], at(0.057, 0.028, -0.174 + i * 0.021), p.paint);
  beveledBox(d, [0.077, 0.016, 0.202], at(0.057, 0.033, 0.085), p.paint, 0.004);
  d.box([0.033, 0.009, 0.079], at(0.057, 0.045, 0.085), p.alloy);
  beveledBox(d, [0.024, 0.23, 0.412], at(-0.009, -0.13, 0), p.edge, 0.005);
  beveledBox(d, [0.041, 0.146, 0.385], at(-0.033, -0.158, 0), p.paint, 0.009);
  d.box([0.025, 0.017, 0.332], at(-0.034, -0.085, 0), p.rubber);
  for (const k of [-1, 1]) d.box([0.042, 0.055, 0.013], at(-0.038, -0.108, k * 0.173), p.alloy);
}

/** Build the fittings in static batches by material and assembly. Work in the same frame as pilotEye,
 * then attach once inside the declared interior (some aircraft stand pitched on the ground). */
export function cabinSides(model, spec, slug, crew) {
  // The Mustang's ribbed metal tub is built in its own flight datum.
  if (slug === 'p-51') return [];
  const cabin = model.getObjectByName(spec.visual.interior.nodes[0]);
  const d = detailKit(model, 'cockpit-side-trim');
  const doorSpec = doors[slug];
  const light = ['leather', 'moulded'].includes(doorSpec?.[0]);
  const p = {
    paint: mat(
      'sill-finish',
      light
        ? '#b7ad9b'
        : slug === 'mig-29a'
          ? '#698387'
          : slug === 'ov-10'
            ? '#666958'
            : sills[slug]
              ? '#626d76'
              : '#77828a',
    ),
    edge: mat('sill-edge', light ? '#746d64' : '#394048'),
    rubber: mat('sill-inset', '#191e24', { roughness: 0.88 }),
    alloy: d.metal,
  };
  // Headrest and ceiling brackets sit above the low window trim. Keep those
  // fittings and the pedal mounts independent of the left and right sills.
  const mounts = detailKit(model, 'cockpit-mounts');
  cabinMounts(mounts, slug, p);
  const eye = spec.pilotEye;
  for (const side of [-1, 1]) {
    if (sills[slug]) {
      for (const [i, point] of crew.entries()) {
        // The raised aft station is narrower under the bubble, and widens
        // towards the front. The forward tub tapers the other way.
        const profile =
          slug === 'f-16b' && i > 0 ? [0.456, 0.515, 0.039, 0.2, 0.51, -0.14] : sills[slug];
        // The Harrier's starboard canopy latch occupies the aft bay.
        const fitted = slug === 'av-8b' && side < 0 ? [...profile.slice(0, 5), 0.123] : profile;
        const frame = wallKit(d, side, point, fitted);
        const h = ['fa-18c', 'f-14d', 'mig-29a'].includes(slug) ? 0.244 : 0.193;
        const round =
          side < 0
            ? !['f-35a', 'f-22a', 'typhoon'].includes(slug)
            : ['mig-29a', 'ov-10', 'f-14d'].includes(slug);
        sill(d, frame, p, side, h, round);
        frame.fit();
        consoleLiner(d, side, point, slug, p, h, fitted);
      }
    } else if (doorSpec) {
      const [kind, profile, opening, pivot] = doorSpec;
      const frame = wallKit(d, side, eye, profile);
      door(d, frame, p, kind, opening === undefined || opening === side, pivot);
      frame.fit();
    } else if (desks[slug]) desk(d, side, eye, desks[slug], p);
    else if (bins[slug]) bin(d, side, eye, bins[slug], p);
    else if (slug === 'airliner') {
      // The five blank switch plates on the outboard shelves get inset rockers.
      for (let row = 0; row < 5; row++)
        for (let col = -2; col <= 2; col++) {
          const x = side * (1.34 + col * 0.034),
            z = eye[2] - 0.05 - row * 0.15;
          d.box([0.024, 0.013, 0.036], [x, eye[1] - 0.588, z], p.edge);
          d.box([0.014, 0.001, 0.004], [x, eye[1] - 0.581, z + 0.01], d.ivory);
        }
    } else if (slug === 'an-124') {
      // A raised pilot platform sits inboard of the two flight engineer stations.
      beveledBox(
        d,
        [0.26, 0.65, 0.9],
        [1.492 * side, eye[1] - 1.025, eye[2] - 0.08],
        p.paint,
        0.016,
      );
      bin(d, side, eye, [1.362, 0.7, 0], p);
    }
  }
  const parts = [];
  for (const kit of [d, mounts]) {
    if (!kit.root.children.length) {
      kit.root.removeFromParent();
      continue;
    }
    kit.finish();
    cabin.attach(kit.root);
    parts.push(kit.root);
  }
  return parts;
}
