/** The strip of cabin between the seat, glazing and console. Dimensions below come from
 * sections of the individual models at the eye, elbow and forward end of the sill. In metres,
 * +X left, +Z forward. These are trim fittings, not extra simulated controls.
 */
import { cabinMounts } from './cabin-mounts.mjs';
import { beveledBox, detailKit, mat, T } from './mesh-kit.mjs';

// Each profile: [half-width at the eye station, drop below the eye to the upper edge, change in
// half-width per metre forward, change per metre down, forward end, aft end].
// Short runs keep the lower glass of the helicopter doors and the wing sightlines clear.
const doors = {
  // Door type, its profile, and the side whose door opens where not both do (0: neither).
  aw139: ['heli', [1.062, 0.61, -0.066, 0, 0.48, -0.13]],
  'bell-412ep': ['heli', [1.18, 0.755, -0.025, 0, 0.44, -0.15]],
  'uh-60m': ['heli', [1.116, 0.615, -0.055, 0, 0.51, 0.09]],
  // Deep glazing extends below the elbow. Use the narrow structural rail, not a door card.
  'ch-47f': ['rail', [1.13, 0.318, -0.13, 0.12, 0.48, 0.09]],
  'uh-1h': ['heli', [1.18, 0.966, 0, 0, 0.66, -0.06]],
  'mv-22b': ['rail', [1.2, 0.508, -0.16, 0.2, 0.44, -0.12]],
  'citation-cj4': ['leather', [0.73, 0.44, -0.14, 0.04, 0.42, -0.14], 0],
};
// Outboard table: half-width to the inboard lip, drop to work surface, centre of
// the chart recess (x,z from eye station), width and length. Leave tillers, armrests,
// side sticks, and the Gulfstream cursor controls their own space.
const desks = {
  'a220-300': [0.78, 0.6, 1.1, 0, 0.2, 0.45],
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

function door(d, frame, p, kind, latch) {
  const { at, slab, disc, front, mid, span, back } = frame;
  const trim = kind === 'leather';
  const thin = kind === 'rail';
  const height = thin ? 0.06 : trim ? 0.145 : 0.123;
  // Stepped reveal and seal, with a rounded lower return on upholstered cards.
  slab(0.012, height / 2, mid, 0.021, height, span, p.paint, 0.005);
  slab(0.017, 0.002, mid, 0.028, 0.018, span, p.edge, 0.004);
  slab(0.011, -0.008, mid, 0.012, 0.008, span, p.rubber);
  if (trim) {
    slab(0.026, height - 0.012, mid, 0.017, 0.024, span - 0.014, p.edge, 0.005);
    slab(0.026, 0.024, mid, 0.004, 0.005, span - 0.026, p.alloy);
    // Padded insert and welt.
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
  // A pull and a jettison tab on the helicopters' hinged doors,
  // and a short catch along the sill on sliding windows.
  const pos = front - 0.122;
  const v = thin ? 0.032 : 0.068;
  slab(0.029, v, pos, 0.014, thin ? 0.037 : 0.078, 0.18, p.rubber, 0.003);
  if (kind === 'heli') {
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
  'c-17a': [1.5, 0.7, 0.058],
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
export function cabinSides(model, spec, slug) {
  // Most builders draw their own sills and walls under this name; only the rest get these.
  if (model.getObjectByName('cockpit-side-trim')) return [];
  const cabin = model.getObjectByName(spec.visual.interior.nodes[0]);
  const d = detailKit(model, 'cockpit-side-trim');
  const doorSpec = doors[slug];
  const light = doorSpec?.[0] === 'leather';
  const p = {
    paint: mat(
      'sill-finish',
      // A builder's own cabin colours (`userData.cabinLining`) may name one for the sill too.
      model.userData.cabinLining?.sill ?? (light ? '#b7ad9b' : '#77828a'),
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
    if (doorSpec) {
      const [kind, profile, opening] = doorSpec;
      const frame = wallKit(d, side, eye, profile);
      door(d, frame, p, kind, opening === undefined || opening === side);
      frame.fit();
    } else if (desks[slug]) desk(d, side, eye, desks[slug], p);
    else if (bins[slug]) bin(d, side, eye, bins[slug], p);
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
