/** R44 Raven II. Robinson POH 1-3 (2024), 7-21 (2015), Dtom cockpit photograph.
 * Meter landmarks are tied to the dimension sheet. Panel pitch is an explicit estimate.
 */

import { aircraftPanelTools as panelTools } from '../vehicle-interiors.mjs';
import {
  bar,
  contour,
  engineMasterGeometry,
  lathe,
  loftUp,
  partPalette,
  pedalGeometry,
  place,
  pushPullGeometry,
  roundedBox,
  tube,
} from './cockpit-parts.mjs';
import {
  beveledBox,
  cleanGeometry,
  detailKit,
  fittedFloor,
  group,
  loft,
  mat,
  outline,
  quad,
  sheet,
  T,
  wing,
} from './mesh-kit.mjs';

// ---------------------------------------------------------------------------------------------
// Cockpit helpers shared by this family's builders (R44, H125, H145, AW139).

/** A view of kit `d` whose additions land in a posed sub-group of its root, so a library part
 * drawn in its own frame (pivot at the origin, +Y up) can stand at any pose inside one batched
 * kit. Only `add` is posed; the kit's other helpers still draw in the kit's own frame. */
export function posedKit(d, at = [0, 0, 0], rotation = [0, 0, 0]) {
  const holder = new T.Group();
  holder.position.fromArray(at);
  holder.rotation.set(...rotation);
  d.root.add(holder);
  return { ...d, add: (geometry, material, p = [0, 0, 0]) => d.add(geometry, material, p, holder) };
}
/** An authored cockpit control: a fixed mount posed in `parent`'s frame and a moving pivot inside
 * it (rest pose zero, so its motion turns about the mount's own axes). Returns the pivot's kit. */
export function authoredControl(parent, name, at, rotation, control) {
  const mount = group(parent, `${name}-mount`, at);
  mount.rotation.set(...rotation);
  const pivot = group(mount, name);
  pivot.userData.aircraftControl = control;
  return { mount, pivot, d: detailKit(pivot, `${name}-part`) };
}
/** Merge [material, geometry] pairs per material into kit `d` (at its origin). */
export function addParts(d, parts) {
  const byMaterial = new Map();
  for (const [material, geometry] of parts) {
    if (!byMaterial.has(material)) byMaterial.set(material, []);
    byMaterial.get(material).push(geometry.index ? geometry.toNonIndexed() : geometry);
  }
  for (const [material, list] of byMaterial)
    for (const geometry of list) {
      geometry.deleteAttribute('uv');
      if (!geometry.getAttribute('normal')) geometry.computeVertexNormals();
      d.add(geometry, material);
    }
}
/** Rounded grip body lofted up +Y through [y, z-centre, half-width, half-depth, squareness]. */
export const gripBody = (rows, count = 16) =>
  loftUp(
    rows.map(([y, cz, rx, rz, power = 2.4]) => ({
      y,
      points: contour(0, cz, rx, rz, count, power),
    })),
  );
/**
 * A turbine helicopter's collective lever, drawn along +Y from its pivot (pose it so +Y runs up
 * the lever): pivot clevis and friction knob, round tube, rubber hand grip, and a switch head
 * whose face (-Z) looks up at the pilot. `head` picks the type: 'h125' (compact box, landing
 * light and starter guard), 'h145' (wide Helionix head with beeper and thumb wheel), 'aw139'
 * (canted pistol head crowded with switches, red guarded release). `side` (+1 left) turns the
 * friction knob outboard.
 */
export function turbineCollective(d, { head = 'h125', length = 0.44, side = 1, palette } = {}) {
  const P = partPalette(palette);
  const grip = head === 'aw139' ? 0.11 : 0.1,
    shaft = length - grip - (head === 'h125' ? 0.04 : 0.05);
  const parts = [
    [P.steel, place(roundedBox([0.046, 0.05, 0.058], 0.01), [0, 0.006, 0])],
    [
      P.black,
      place(
        lathe(
          [
            [0, 0],
            [0.013, 0],
            [0.014, 0.012],
            [0.011, 0.016],
            [0, 0.017],
          ],
          16,
        ),
        [side * 0.023, 0.006, 0],
        [0, 0, (-side * Math.PI) / 2],
      ),
    ],
    [P.alloy, bar([0, 0.02, 0], [0, shaft + 0.01, 0], 0.0145, 16)],
    [
      P.alloy,
      lathe(
        [
          [0.0145, 0],
          [0.019, 0.004],
          [0.019, 0.012],
          [0.016, 0.016],
        ],
        16,
      ).translate(0, shaft - 0.012, 0),
    ],
    [
      P.grip,
      gripBody([
        [shaft, 0, 0.017, 0.018, 2],
        [shaft + 0.02, 0, 0.0195, 0.02, 2],
        [shaft + grip - 0.02, 0, 0.0195, 0.02, 2],
        [shaft + grip, 0, 0.018, 0.019, 2],
      ]),
    ],
  ];
  // Finger ridges round the grip.
  for (let i = 1; i < 4; i++)
    parts.push([
      P.black,
      place(
        new T.TorusGeometry(0.0196, 0.0012, 3, 16),
        [0, shaft + (grip * i) / 4, 0],
        [Math.PI / 2, 0, 0],
      ),
    ]);
  const top = shaft + grip;
  if (head === 'h125') {
    parts.push(
      [
        P.grip,
        place(roundedBox([0.044, 0.04, 0.05], 0.009), [0, top + 0.02, -0.004], [-0.25, 0, 0]),
      ],
      [
        P.black,
        place(roundedBox([0.008, 0.012, 0.006], 0.002), [0.01, top + 0.026, -0.033], [-0.25, 0, 0]),
      ],
      [
        P.black,
        place(
          roundedBox([0.008, 0.012, 0.006], 0.002),
          [-0.01, top + 0.026, -0.033],
          [-0.25, 0, 0],
        ),
      ],
      [P.red, place(new T.CylinderGeometry(0.005, 0.005, 0.006, 14), [0, top + 0.041, -0.012])],
      [
        P.white,
        place(roundedBox([0.016, 0.003, 0.002], 0.001), [0, top + 0.012, -0.031], [-0.25, 0, 0]),
      ],
    );
  } else if (head === 'h145') {
    parts.push(
      [
        P.grip,
        place(roundedBox([0.06, 0.05, 0.058], 0.012), [0, top + 0.026, -0.006], [-0.3, 0, 0]),
      ],
      [
        P.black,
        place(
          new T.CylinderGeometry(0.0065, 0.0065, 0.008, 16),
          [0, top + 0.035, -0.038],
          [Math.PI / 2 - 0.3, 0, 0],
        ),
      ],
      [
        P.black,
        place(
          new T.SphereGeometry(0.0045, 10, 6),
          [0, top + 0.037, -0.043],
          [0, 0, 0],
          [1, 1, 0.55],
        ),
      ],
      [
        P.black,
        place(
          new T.CylinderGeometry(0.009, 0.009, 0.006, 18),
          [-side * 0.031, top + 0.02, -0.008],
          [0, 0, Math.PI / 2],
        ),
      ],
      [
        P.yellow,
        place(
          roundedBox([0.012, 0.008, 0.006], 0.002),
          [side * 0.016, top + 0.022, -0.036],
          [-0.3, 0, 0],
        ),
      ],
      [
        P.red,
        place(
          new T.CylinderGeometry(0.005, 0.005, 0.006, 14),
          [-side * 0.016, top + 0.024, -0.036],
          [Math.PI / 2 - 0.3, 0, 0],
        ),
      ],
    );
  } else if (head === 'aw139') {
    parts.push(
      [
        P.grip,
        gripBody([
          [top - 0.004, 0, 0.02, 0.021, 2.2],
          [top + 0.02, -0.006, 0.027, 0.03, 2.6],
          [top + 0.05, -0.012, 0.03, 0.036, 2.8],
          [top + 0.066, -0.014, 0.024, 0.03, 2.6],
          [top + 0.072, -0.014, 0.012, 0.016, 2.2],
        ]),
      ],
      [
        P.red,
        place(roundedBox([0.02, 0.004, 0.028], 0.0015), [0.004, top + 0.074, -0.02], [0.2, 0, 0]),
      ],
      [P.black, place(roundedBox([0.01, 0.012, 0.01], 0.002), [-0.012, top + 0.07, -0.004])],
      [
        P.black,
        place(new T.CylinderGeometry(0.0055, 0.0055, 0.008, 14), [0.014, top + 0.072, 0.004]),
      ],
      [
        P.black,
        place(
          new T.CylinderGeometry(0.0055, 0.0055, 0.008, 14),
          [0, top + 0.044, -0.05],
          [Math.PI / 2, 0, 0],
        ),
      ],
      [
        P.black,
        place(
          new T.CylinderGeometry(0.0055, 0.0055, 0.008, 14),
          [0, top + 0.024, -0.042],
          [Math.PI / 2, 0, 0],
        ),
      ],
      [P.white, place(roundedBox([0.014, 0.003, 0.002], 0.001), [0, top + 0.034, -0.048])],
    );
  } else throw Error(`Unknown collective head: ${head}`);
  addParts(d, parts);
}
export const r44Frame = () => ({
  heli: true,
  fighter: false,
  large: false,
  radius: 0.64,
  cy: 1.1,
  ry: 0.7,
  cabinZ: 0.88,
  cabinWidth: 1.2,
  // Over the cushion rather than ahead of its front edge, 0.77 m above it and 0.27 m under the roof.
  eye: [-0.3, 1.5, 0.88],
  panelZ: 1.67,
  floor: 0.47,
  mainRotorPosition: [0, 3.19, 0],
});
export function buildR44(s) {
  const root = new T.Group();
  root.name = s.slug;
  const white = mat('R44-ivory', '#e9e6d9', { side: T.DoubleSide }),
    blue = mat('R44-deep-blue', '#234f74', { side: T.DoubleSide }),
    trim = mat('R44-trim', '#22282c'),
    metal = mat('R44-metal', '#939da0', { metalness: 0.7 }),
    glass = mat('R44-glass', '#b9ced1', {
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.16,
    });
  const d = detailKit(root, 'R44-shell');
  // Side profile and plan keep the fitted stations (bubble half-width 0.38 m 0.14 m behind the
  // tip, 0.52 m at 0.31 m). Head-on the R44 is a rounded box (R44 Raven I front photo): sides
  // widest just below the door windows, roof shoulders about 0.3 m across and 0.4 m tall, so the
  // door glazing curves in toward the roof and the bubble is glass down to the landing lights.
  const shell = cabinShell(
    [
      // z, half width, keel, crown, widest at, superellipse exponent above / below it
      [2.22, 0.38, 0.6, 1.12, 0.88, 2.6, 2.6],
      [2.05, 0.52, 0.5, 1.31, 0.9, 3, 3],
      [1.9, 0.575, 0.44, 1.47, 0.92, 3.4, 3.6],
      [1.2, 0.635, 0.39, 1.78, 0.93, 4.6, 4.5],
      [0.35, 0.64, 0.42, 1.83, 0.93, 5, 4.5],
      [-0.6, 0.57, 0.45, 1.72, 0.98, 4.5, 4],
      [-1.4, 0.4, 0.59, 1.53, 1.05, 3, 3],
      [-1.8, 0.22, 0.7, 1.4, 1.05, 2.6, 2.6],
    ],
    [2.36, 0.9, 0.15],
    // The engine bay rounds off under the boom root instead of ending in a flat bulkhead.
    [-1.9, 1.06, 0.1],
  );
  const zs = shell.samples(0.25);
  // Bubble glazing: down to the lights in front, back to the door posts and the roof at z 1.2.
  const bubbleSide = (side) =>
    [
      [2.36, side * 0.262],
      [1.9, 0.86, side],
      [1.55, 1.0, side],
      [1.2, 1.64, side],
    ].map((c) => (c.length === 3 ? [c[0], shell.vAt(c[0], c[1], c[2])] : c));
  const bubble = [...bubbleSide(-1), ...bubbleSide(1).reverse()];
  const doors = [
    [
      [1.21, 1.69],
      [0.61, 1.7],
      [0.78, 0.72],
      [1.64, 0.69],
    ],
    [
      [0.57, 1.7],
      [0.035, 1.65],
      [0.06, 0.79],
      [0.79, 0.69],
    ],
  ];
  const windows = [-1, 1].flatMap((side) =>
    [
      [
        [1.15, 1.62],
        [0.66, 1.64],
        [0.9, 1.06],
        [1.51, 1.02],
      ],
      [
        [0.57, 1.64],
        [0.09, 1.6],
        [0.13, 1.12],
        [0.78, 1.09],
      ],
    ].map((a) => shell.region(a.map(([z, y]) => [z, y, side]))),
  );
  // Cheat line just below the glazing, one strip per skin bay so each piece stays convex.
  const stripeZ = zs.filter((z) => z >= -1.8 && z <= 2.05),
    band = (z, side) => {
      const [, b, t] = shell.size(z),
        y = b + (t - b) * 0.36;
      return [
        [z, y, side],
        [z, y + 0.045, side],
      ];
    };
  const stripe = [-1, 1].flatMap((side) =>
    stripeZ.slice(1).map((z, i) => shell.region([...band(stripeZ[i], side), ...band(z, side)])),
  );
  shell.build(
    d,
    white,
    [
      { poly: shell.region(bubble), material: glass },
      ...windows.map((poly) => ({ poly, material: glass })),
      ...stripe.map((poly) => ({ poly, material: blue })),
    ],
    zs,
    24,
  );
  outline(d, shell.trace(bubble, false), 0.01, trim, false);
  outline(
    d,
    shell.trace(
      [
        [1.2, 0],
        [2.36, 0],
      ],
      false,
      0.012,
    ),
    0.018,
    white,
    false,
  );
  for (const poly of windows) shell.strip(d, poly, 0.026, trim);
  // Painted V between the bubble halves, above the landing lights.
  const vee = [
    [-0.15, 0.885],
    [0.15, 0.885],
    [0, 0.99],
  ];
  for (let i = 0; i < 3; i++)
    for (let j = 0; i + j < 3; j++)
      for (const tri of [
        [
          [i, j],
          [i + 1, j],
          [i, j + 1],
        ],
        ...(i + j < 2
          ? [
              [
                [i + 1, j],
                [i + 1, j + 1],
                [i, j + 1],
              ],
            ]
          : []),
      ])
        sheet(
          d,
          tri.map(([a, b]) =>
            shell.headOn(
              vee[0][0] + ((vee[1][0] - vee[0][0]) * a + (vee[2][0] - vee[0][0]) * b) / 3,
              vee[0][1] + ((vee[1][1] - vee[0][1]) * a + (vee[2][1] - vee[0][1]) * b) / 3,
              0.003,
            ),
          ),
          white,
          [0, 0, 1],
        );
  for (const side of [-1, 1]) {
    const q = (z, y, lift = 0) => shell.point(z, y, side, lift);
    for (const door of doors)
      shell.strip(d, shell.region(door.map(([z, y]) => [z, y, side])), 0.008, trim, false);
    for (const z of [0.32, 1.17]) {
      d.rod(q(z, 0.9, 0.006), q(z + 0.075, 0.9, 0.006), 0.008, metal);
      // The upper hinge sits on the door frame, not on bare windscreen above it.
      for (const y of [1.0, 0.87]) d.box([0.022, 0.05, 0.035], q(z + 0.3, y), metal);
    }
    for (let i = 0; i < 7; i++)
      d.rod(q(-1.42, 0.94 + i * 0.045, 0.004), q(-1.2, 1.0 + i * 0.045, 0.004), 0.012, trim);
    // Twin landing lights under the painted V between the bubble halves.
    d.add(new T.SphereGeometry(0.038, 8, 6), d.ivory, shell.headOn(side * 0.052, 0.76, -0.012));
    outline(
      d,
      [
        [side * 1.04, 0.18, 1.65],
        [side * 1.04, 0.075, 1.46],
        [side * 1.04, 0.05, 1.32],
        [side * 1.04, 0.05, -0.93],
      ],
      0.05,
      trim,
      false,
    );
    for (const z of [0.7, -0.67]) {
      d.rod([side * 0.4, 0.47, z], [side * 1.04, 0.08, z], 0.038, white);
      d.rod([side * 0.4, 0.47, z + 0.04], [side * 1.04, 0.08, z + 0.04], 0.018, metal);
    }
    // The cowling's "R44 Raven II" title is livery lettering (liveries/aircraft/robinson-r44.mjs),
    // painted only on the schemes photographed with it.
  }
  // Tall, tapered transmission fairing and slender rising tail boom.
  // Rounded pylon in plan (front and rear edges as in side view), tapering to the mast top.
  const pylon = [
    [1.76, 0.15, 0.3, -0.45],
    [2.35, 0.11, 0.2, -0.35],
    [2.94, 0.07, 0.1, -0.27],
  ].map(([y, w, front, back]) =>
    Array.from({ length: 16 }, (_, i) => {
      const a = (i * Math.PI) / 8,
        s = Math.sin(a),
        c = Math.cos(a);
      return [
        w * Math.sign(s) * Math.pow(Math.abs(s), 2 / 3),
        y,
        (front + back) / 2 + ((front - back) / 2) * Math.sign(c) * Math.pow(Math.abs(c), 0.8),
      ];
    }),
  );
  for (let k = 0; k < pylon.length - 1; k++)
    for (let i = 0; i < 16; i++) {
      const a = pylon[k][i],
        b = pylon[k][(i + 1) % 16],
        n = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2 + 0.07];
      quad(d, a, b, pylon[k + 1][(i + 1) % 16], pylon[k + 1][i], white, n);
    }
  sheet(d, pylon[2], white, [0, 1, 0]);
  const boom = (z, w, y, h) => ({
    z,
    points: Array.from({ length: 12 }, (_, i) => [
      Math.sin((i * Math.PI) / 6) * w,
      y + Math.cos((i * Math.PI) / 6) * h,
    ]),
  });
  // The boom root begins behind the cabin's rear bulkhead (the same line as before, cut at z
  // -0.625): from -0.53 its front cap hung from the cabin ceiling above the rear seats.
  loft(
    d,
    [
      boom(-0.625, 0.2648, 1.6215, 0.193),
      boom(-1.8, 0.2, 1.64, 0.23),
      boom(-4.0, 0.1, 1.9, 0.14),
      boom(-5.85, 0.062, 2.03, 0.072),
      boom(-6.12, 0.04, 2.02, 0.045),
    ],
    blue,
  );
  for (const z of [-1.9, -3, -4.1, -5.2]) {
    const u = (-z - 1.8) / 4.05;
    outline(
      d,
      boom(z, 0.2 - u * 0.138, 1.64 + u * 0.39, 0.23 - u * 0.158).points.map((p) => [...p, z]),
      0.0025,
      metal,
    );
  }
  d.rod([0, 1.68, -1.3], [0, 2.23, -1.65], 0.008, trim);
  const fin = [
    [-0.025, 2.03, -5.62],
    [-0.025, 3.02, -6.04],
    [-0.025, 3.01, -6.26],
    [-0.025, 2.01, -6.08],
    [-0.025, 1.29, -6.35],
    [-0.025, 1.3, -5.97],
  ];
  sheet(d, fin, white, [-1, 0, 0]);
  sheet(
    d,
    fin.map((p) => [-p[0], p[1], p[2]]),
    white,
    [1, 0, 0],
  );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(d, a, b, [-b[0], b[1], b[2]], [-a[0], a[1], a[2]], white, [0, 1, 0]);
  }
  outline(
    d,
    [
      [0, 1.8, -4.59],
      [0, 1.48, -4.82],
      [0, 1.31, -5.12],
      [0, 1.29, -5.75],
      [0, 1.34, -6.63],
    ],
    0.014,
    metal,
    false,
  );
  // The R44's only horizontal stabilizer stands out to the right at the fin root (rear photos).
  wing(
    d,
    [
      [-0.03, 2.0, -5.68, -6.1],
      [-0.95, 2.0, -5.79, -6.07],
    ],
    white,
    0.04,
  );
  d.box([0.025, 0.03, 0.05], [-0.95, 2.02, -5.81], d.green);
  d.box([0.025, 0.03, 0.05], [0.045, 1.93, -6.0], d.red);
  d.box([0.038, 0.065, 0.045], [0, 2.08, -4.43], d.red);
  const mast = group(root, 'R44-mast', [0, 3.19, 0]);
  mast.rotation.x = 0.055;
  const md = detailKit(mast, 'R44-mast');
  md.rod([0, -0.35, 0], [0, 0.035, 0], 0.038, metal);
  md.ring(0.115, 0.02, [0, -0.2, 0], metal, 'y');
  // The swashplate is a plate on the mast with that ring as its rim; the bare ring hung round
  // the mast without touching it.
  md.add(new T.CylinderGeometry(0.105, 0.105, 0.025, 16), metal, [0, -0.2, 0]);
  md.finish();
  const rotor = group(mast, 'main-rotor'),
    rd = detailKit(rotor, 'R44-head');
  rd.box([0.37, 0.07, 0.11], [0, 0, 0], metal);
  for (const side of [-1, 1]) {
    rd.rod([side * 0.09, -0.19, 0], [side * 0.25, 0, 0], 0.012, metal);
    wing(
      rd,
      [
        [side * 0.25, 0, 0.12, -0.12],
        [side * 0.5, 0.01, 0.13, -0.13],
        [side * 5.03, 0.035, 0.127, -0.127],
      ],
      trim,
      0.025,
    );
    rd.box([0.12, 0.006, 0.25], [side * 4.96, 0.041, 0], white);
  }
  rd.finish();
  const tr = group(root, 'tail-rotor', [0.12, 2.04, -5.85]),
    td = detailKit(tr, 'R44-tail-rotor');
  td.rod([-0.1, 0, 0], [0.07, 0, 0], 0.026, metal);
  // The hub plates that clamp both blade roots: the blades used to start 4 cm clear of the
  // shaft with nothing between.
  td.box([0.026, 0.16, 0.05], [0.03, 0, 0], metal);
  for (const side of [-1, 1]) {
    td.box([0.018, 0.67, 0.13], [0.03, side * 0.4, 0], trim);
    for (const y of [0.3, 0.5, 0.7]) td.box([0.022, 0.06, 0.13], [0.03, side * y, 0], white);
  }
  td.finish();
  d.finish();
  const interior = cockpit(root, { white, blue, trim, metal }, shell, [
    shell.region(bubble),
    ...windows,
  ]);
  cleanGeometry(root);
  return {
    root,
    frame: r44Frame(),
    enginePoints: [],
    visual: {
      rotors: [
        { node: 'main-rotor', axis: 'y', multiplier: 1 },
        { node: 'tail-rotor', axis: 'x', multiplier: 5 },
      ],
      gearNodes: [],
      flaps: [],
      ailerons: [],
      animation: { bindings: [] },
      interior,
    },
  };
}
function cockpit(root, m, shell, apertures) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'R44-cabin'),
    bindings = [],
    z = 1.67,
    // Neutral light-gray leather and gray carpet, as in the cockpit photograph.
    seat = mat('R44-gray-leather', '#979b9e'),
    carpet = mat('R44-carpet', '#7f8487', { roughness: 0.97 }),
    belt = mat('R44-belts', '#4c5358'),
    face = mat('R44-panel', '#333b3f'),
    tools = panelTools(d);
  // Cabin deck trimmed to the rounded lower corners of the shell, from the rear bulkhead to
  // under the pedals (it stopped short of both, leaving the pedals over bare belly skin).
  fittedFloor(
    d,
    [-0.62, -0.4, 0, 0.4, 0.8, 1.2, 1.5, 1.7, 1.9].map((z) => ({
      z,
      points: Array.from({ length: 40 }, (_, j) => shell.at(z, -0.5 + j / 40).slice(0, 2)),
    })),
    carpet,
    { y: 0.483, front: 1.86, back: -0.6, width: 1.12, thickness: 0.026 },
  );
  // Dark trim 12 mm inside the skin, open at the bubble and every door window: from the seats the
  // door frames, posts, roof and lower nose read as the black interior of the cockpit photograph
  // instead of the white exterior paint seen from behind.
  shell.build(
    d,
    face,
    apertures.map((poly) => ({ poly, material: null })),
    shell.samples(0.25).filter((q) => q > -0.63),
    24,
    0.012,
  );
  for (const poly of apertures) shell.reveal(d, poly, 0.013, face);
  // The bubble's centre seam seen from the seats: a dark bonded strip inside the glass, under the
  // painted strip outside.
  shell.strip(
    d,
    [
      [1.2, 0],
      [2.36, 0],
    ],
    0.042,
    face,
    true,
    false,
    0.004,
    -0.01,
  );
  const panel = [
    [-0.245, 1.28, z],
    [-0.22, 1.335, z],
    [0.22, 1.335, z],
    [0.245, 1.28, z],
    [0.23, 0.99, z],
    [0.18, 0.955, z],
    [-0.18, 0.955, z],
    [-0.23, 0.99, z],
  ];
  sheet(d, panel, face, [0, 0, -1]);
  sheet(
    d,
    panel.map((p) => [p[0], p[1], z + 0.1]),
    m.trim,
    [0, 0, 1],
  );
  for (let i = 0; i < panel.length; i++) {
    const a = panel[i],
      b = panel[(i + 1) % panel.length];
    quad(d, a, b, [b[0], b[1], z + 0.1], [a[0], a[1], z + 0.1], m.trim, [0, 1, 0]);
  }
  outline(d, panel, 0.008, m.trim);
  // The pod's rounded top hood overhangs the instrument face and runs down its upper sides
  // (cockpit photograph). Both faces, so it reads from the seats and through the bubble.
  {
    const rim = [
        [-0.238, 1.19, 0],
        [-0.245, 1.28, 0.04],
        [-0.22, 1.335, 0.06],
        [0, 1.335, 0.065],
        [0.22, 1.335, 0.06],
        [0.245, 1.28, 0.04],
        [0.238, 1.19, 0],
      ],
      lip = rim.map(([x, y, deep]) => [x * (1 + deep * 0.3), y + deep * 0.12, z - deep]);
    for (let i = 0; i < rim.length - 1; i++) {
      const a = [rim[i][0], rim[i][1], z],
        b = [rim[i + 1][0], rim[i + 1][1], z],
        n = new T.Vector3(...b)
          .sub(new T.Vector3(...a))
          .cross(new T.Vector3(...lip[i + 1]).sub(new T.Vector3(...a)));
      quad(d, a, b, lip[i + 1], lip[i], face, n.toArray());
      quad(d, a, b, lip[i + 1], lip[i], face, n.negate().toArray());
    }
    outline(d, lip, 0.007, m.trim, false);
  }
  const gauges = [
    ['VSI', 0.1575, 1.22, 'verticalSpeed'],
    ['ATT', 0.0525, 1.22, 'roll'],
    ['KTS', -0.0525, 1.22, 'airspeed'],
    ['RPM', -0.1575, 1.22, 'rpm'],
    ['VOR', 0.1575, 1.115, 'heading'],
    ['HDG', 0.0525, 1.115, 'heading'],
    ['ALT', -0.0525, 1.115, 'altitude'],
    ['MAP', -0.1575, 1.115, 'power'],
  ];
  for (const [name, x, y, source] of gauges) {
    tools.gauge(x, y, z - 0.006, 0.04, undefined, false);
    d.text(name, [x, y - 0.018, z - 0.018], 0.006, Math.PI, d.ivory);
    if (source === 'roll') {
      d.add(
        new T.CircleGeometry(0.031, 20, 0, Math.PI).rotateY(Math.PI),
        mat('R44-horizon-sky', '#406b8d'),
        [x, y, z - 0.015],
      );
      d.add(
        new T.CircleGeometry(0.031, 20, Math.PI, Math.PI).rotateY(Math.PI),
        mat('R44-horizon-earth', '#785238'),
        [x, y, z - 0.015],
      );
    }
    const g = group(cabin, `R44-${name}-needle`, [x, y, z - 0.025]),
      gd = detailKit(g, 'needle');
    if (source === 'roll') gd.box([0.048, 0.002, 0.001], [0, 0, 0], gd.amber);
    else gd.rod([0, -0.006, 0], [0, 0.028, 0], 0.0013, gd.ivory);
    gd.finish();
    bindings.push({
      node: g.name,
      source,
      property: 'rotation',
      axis: 'z',
      // +Z rotation is clockwise on these -Z faces: the horizon bar turns against the bank.
      scale:
        source === 'roll'
          ? -1
          : source === 'heading'
            ? -1
            : source === 'altitude'
              ? 0.0206
              : source === 'airspeed'
                ? 0.045
                : 3.6,
      offset: ['roll', 'heading'].includes(source) ? 0 : -1.8,
    });
  }
  tools.gauge(0.1575, 1.014, z - 0.006, 0.027);
  for (let i = 0; i < 16; i++) {
    d.add(new T.CircleGeometry(0.005, 8).rotateY(Math.PI), i < 8 ? d.amber : d.red, [
      0.1875 - i * 0.025,
      1.303,
      z - 0.012,
    ]);
    d.text(
      [
        'CLT',
        'TMP',
        'MCH',
        'CO',
        'STR',
        'TCH',
        'FUL',
        'RPM',
        'FLT',
        'PMP',
        'ALT',
        'FIR',
        'OIL',
        'GOV',
        'THR',
        'BRK',
      ][i],
      [0.1875 - i * 0.025, 1.32, z - 0.014],
      0.004,
      Math.PI,
      d.ivory,
    );
  }
  for (const x of [-0.14, -0.19]) tools.knob(x, 1.015, z - 0.025, 0.012);
  // The compact center pedestal runs from under the pod down to the floor, as in the cockpit photo.
  const pedestal = group(cabin, 'R44-pedestal', [0, 0.708, 1.464]);
  pedestal.rotation.x = 0.64;
  for (const x of [-0.14, 0.14])
    sheet(
      d,
      [
        [x, 0.965, 1.655],
        [x, 0.48, 1.655],
        [x, 0.48, 1.27],
      ],
      face,
      [Math.sign(x), 0, 0],
    );
  sheet(
    d,
    [
      [-0.14, 0.965, 1.655],
      [0.14, 0.965, 1.655],
      [0.14, 0.48, 1.655],
      [-0.14, 0.48, 1.655],
    ],
    face,
    [0, 0, 1],
  );
  const pd = detailKit(pedestal, 'R44-pedestal'),
    pt = panelTools(pd);
  // Ends on the floor: a full 0.64 m housing put its lower front corner through the belly.
  pd.box([0.28, 0.57, 0.12], [0, 0.035, 0.025], face);
  for (let i = 0; i < 4; i++) {
    const y = 0.24 - i * 0.145;
    pd.box([0.25, 0.12, 0.012], [0, y, -0.042], m.trim);
    if (i < 2) {
      for (let c = 0; c < 2; c++) {
        const x = (c - 0.5) * 0.13;
        pt.gauge(x, y, -0.054, 0.023, undefined, false);
        pd.text(
          i === 0 ? (c ? 'FUEL' : 'OIL') : c ? 'CHT' : 'MAP',
          [x, y - 0.035, -0.065],
          0.007,
          Math.PI,
          pd.ivory,
        );
        pd.rod([x, y, -0.069], [x + 0.014, y + 0.009, -0.069], 0.0012, pd.ivory);
      }
    } else {
      pd.box([0.16, 0.045, 0.005], [0, y + 0.02, -0.052], pd.dark);
      pd.text(i === 2 ? 'COM' : 'XPDR', [0, y + 0.02, -0.057], 0.013, Math.PI, pd.ivory);
      pt.buttons(0, y - 0.027, -0.055, 6, 0.028);
      for (const x of [-0.103, 0.103]) pt.knob(x, y + 0.018, -0.06, 0.012);
    }
  }
  // The red mixture knob and the ignition key sit on the console face, as in the aircraft. As
  // authored controls they also replace the generic bolt-on engine/mixture box that hung beside
  // the console (cockpit-controls.mjs adds one only for controls a model lacks).
  // The mixture is a red push-pull knob under its guard; the ignition is a key switch (MAGS /
  // START), both on the console face, as in the cockpit photograph.
  const mixture = group(pedestal, 'R44-mixture', [-0.085, 0.02, -0.035]);
  mixture.userData.aircraftControl = {
    action: 'mixture',
    // Full rich is the rest pose; leaning pulls the knob out toward the pilot.
    motion: { property: 'position', axis: 'z', scale: 0.035, offset: -0.035 },
  };
  const xd = detailKit(mixture, 'R44-mixture-knob');
  pushPullGeometry(xd, { kind: 'mixture', reach: 0.022, scale: 0.85 });
  xd.finish();
  const key = group(pedestal, 'R44-ignition', [0.085, 0.02, -0.036]);
  key.userData.aircraftControl = {
    action: 'engine',
    motion: { property: 'rotation', axis: 'z', scale: -0.9 },
  };
  const kd = detailKit(key, 'R44-ignition-key');
  engineMasterGeometry(kd, { style: 'key', scale: 0.9 });
  kd.finish();
  pd.finish();
  // The T-bar cyclic: a black post from the floor between the seats, a teeter hinge on top and a
  // bent arm out to each grip, which hangs down and back toward the pilot's lap.
  const cyclic = group(cabin, 'R44-T-bar-cyclic', [0, 0.48, 0.88]),
    cd = detailKit(cyclic, 'R44-T-bar');
  r44Cyclic(cd, m);
  cd.finish();
  bindings.push(
    { node: cyclic.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.14 },
    { node: cyclic.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.14 },
  );
  for (const row of [0, 1])
    for (const side of [-1, 1]) {
      const x = side * 0.3,
        sz = row ? -0.3 : 0.8;
      beveledBox(d, [0.45, 0.1, 0.47], [x, 0.68, sz], seat);
      // Seat base (the under-seat compartment) down to the deck, so the cushion does not float;
      // the rear pair is narrower, clear of the belly where the cabin tapers.
      if (row) d.box([0.34, 0.13, 0.44], [side * 0.26, 0.565, sz], face);
      else d.box([0.43, 0.15, 0.44], [x, 0.555, sz], face);
      const back = beveledBox(d, [0.45, 0.54, 0.08], [x, 0.96, sz - 0.23], seat);
      back.rotation.x = -0.12;
      for (const e of [-1, 1]) {
        sheet(
          d,
          [
            [x + e * 0.16, 1.19, sz - 0.24],
            [x + e * 0.12, 1.19, sz - 0.24],
            [x - e * 0.025, 0.75, sz + 0.14],
            [x + e * 0.025, 0.75, sz + 0.14],
          ],
          belt,
          [0, 0, 1],
        );
        d.rod([x + e * 0.14, 0.8, sz - 0.19], [x + e * 0.14, 1.17, sz - 0.2], 0.002, face);
      }
      d.box([0.055, 0.035, 0.022], [x, 0.76, sz + 0.14], m.metal);
      if (row) continue;
      const cg = group(cabin, `R44-collective-${side}`, [x + 0.235, 0.55, sz - 0.15]),
        ld = detailKit(cg, 'collective');
      r44Collective(posedKit(ld, [0, 0, 0], [Math.atan2(0.35, 0.12), 0, 0]), m, side);
      ld.finish();
      bindings.push({
        node: cg.name,
        source: 'power',
        property: 'rotation',
        axis: 'x',
        scale: -0.35,
      });
      for (const k of [-1, 1]) {
        // Small paddle pedals on posts that rise from the floor (the left set is removable).
        const pg = group(cabin, `R44-pedal-${side}-${k}`, [x + k * 0.1, 0.6, 1.7]),
          dd = detailKit(pg, 'pedal');
        pedalGeometry(dd, { style: 'heli', side: k, scale: 0.85, drop: 0.07, lean: 0.4 });
        dd.finish();
        bindings.push({
          node: pg.name,
          source: 'yawInput',
          property: 'position',
          axis: 'z',
          scale: -k * 0.035,
        });
      }
    }
  // Upholstered rear bulkhead behind the back seats: without it the cabin looked straight into
  // the engine bay, the boom root and the louvres from the front seats.
  sheet(
    d,
    Array.from({ length: 32 }, (_, j) => {
      const [x, y] = shell.at(-0.62, -0.5 + j / 32);
      return [x * 0.985, 1.1 + (y - 1.1) * 0.985, -0.606];
    }),
    seat,
    [0, 0, 1],
  );
  d.box([0.095, 0.07, 0.06], [0, 1.56, 1.46], m.trim);
  tools.gauge(0, 1.56, 1.425, 0.026);
  d.rod([0, 1.6, 1.46], [0, 1.72, 1.4], 0.009, m.trim);
  for (const side of [-1, 1]) {
    d.rod([side * 0.52, 1.12, 0.1], [side * 0.52, 1.12, 0.22], 0.009, m.metal);
    d.box([0.025, 0.1, 0.08], [side * 0.53, 0.68, 0.55], m.trim);
  }
  d.finish();
  return { nodes: ['cockpit'], bindings };
}

/** The R44 T-bar cyclic in its pivot frame (floor between the seats). */
function r44Cyclic(d, m) {
  const P = partPalette();
  const parts = [
    // Rubber boot over the floor opening, then the black post up to the teeter hinge.
    [
      P.tread,
      lathe(
        [
          [0, 0],
          [0.05, 0],
          [0.047, 0.012],
          [0.034, 0.022],
          [0.033, 0.034],
          [0.024, 0.046],
          [0.02, 0.06],
          [0, 0.06],
        ],
        18,
        28,
      ),
    ],
    [P.black, bar([0, 0.04, 0], [0, 0.5, 0], 0.016, 16, 0.0145)],
    [
      P.black,
      place(
        new T.CylinderGeometry(0.021, 0.021, 0.072, 16),
        [0, 0.522, -0.004],
        [Math.PI / 2, 0, 0],
      ),
    ],
    [P.black, place(roundedBox([0.034, 0.03, 0.03], 0.006), [0, 0.506, -0.004])],
  ];
  for (const z of [-0.042, 0.034])
    parts.push([
      m.metal,
      place(new T.CylinderGeometry(0.009, 0.009, 0.006, 6), [0, 0.522, z], [Math.PI / 2, 0, 0]),
    ]);
  for (const s of [-1, 1]) {
    // Arm out of the hinge, rising a little, then bending down into the grip.
    parts.push([
      P.black,
      tube(
        [
          [0, 0.528, -0.004],
          [s * 0.1, 0.545, -0.01],
          [s * 0.2, 0.552, -0.024],
          [s * 0.255, 0.54, -0.042],
          [s * 0.275, 0.51, -0.058],
        ],
        0.0125,
        14,
      ),
    ]);
    // The grip: a rubber sleeve hanging down and back toward the pilot's lap, a switch housing
    // with the radio trigger at the bend.
    parts.push(
      [
        P.grip,
        tube(
          [
            [s * 0.275, 0.51, -0.058],
            [s * 0.284, 0.44, -0.082],
            [s * 0.29, 0.385, -0.098],
          ],
          0.0165,
          16,
        ),
      ],
      [P.grip, place(new T.SphereGeometry(0.0165, 14, 8), [s * 0.29, 0.385, -0.098])],
      [
        P.black,
        place(roundedBox([0.03, 0.036, 0.034], 0.008), [s * 0.273, 0.522, -0.056], [0.35, 0, 0]),
      ],
      [
        P.red,
        place(roundedBox([0.012, 0.01, 0.008], 0.002), [s * 0.273, 0.512, -0.029], [0.35, 0, 0]),
      ],
      [P.black, place(new T.CylinderGeometry(0.005, 0.005, 0.006, 14), [s * 0.268, 0.542, -0.06])],
    );
  }
  addParts(d, parts);
}
/** An R44 collective along +Y from its hinge beside the seat: a black tube with the twist-grip
 * throttle and the governor switch and starter button at its end. `side` +1 is the left seat. */
function r44Collective(d, m, side) {
  const P = partPalette();
  const parts = [
    [P.steel, place(roundedBox([0.04, 0.045, 0.05], 0.008), [0, 0.008, 0])],
    [
      m.metal,
      place(new T.CylinderGeometry(0.008, 0.008, 0.056, 12), [0, 0.008, 0], [0, 0, Math.PI / 2]),
    ],
    [P.black, bar([0, 0.02, 0], [0, 0.275, 0], 0.0125, 16)],
    // Friction knob on the inboard side near the hinge.
    [
      P.black,
      place(
        lathe(
          [
            [0, 0],
            [0.012, 0],
            [0.013, 0.01],
            [0.01, 0.014],
            [0, 0.015],
          ],
          16,
        ),
        [-side * 0.012, 0.07, 0],
        [0, 0, (side * Math.PI) / 2],
      ),
    ],
    // Twist-grip throttle.
    [
      P.grip,
      gripBody([
        [0.272, 0, 0.0165, 0.0165, 2],
        [0.285, 0, 0.019, 0.019, 2],
        [0.385, 0, 0.019, 0.019, 2],
        [0.395, 0, 0.0175, 0.0175, 2],
      ]),
    ],
    // Governor switch housing on the end, its face (-Z) up toward the pilot.
    [P.black, place(roundedBox([0.03, 0.034, 0.032], 0.007), [0, 0.41, 0.002])],
    [
      m.metal,
      place(
        new T.CylinderGeometry(0.0025, 0.0025, 0.014, 10),
        [0.006, 0.412, -0.018],
        [Math.PI / 2 - 0.4, 0, 0],
      ),
    ],
    [
      P.red,
      place(
        new T.CylinderGeometry(0.0055, 0.0055, 0.006, 14),
        [-0.008, 0.418, -0.016],
        [Math.PI / 2, 0, 0],
      ),
    ],
  ];
  for (let i = 0; i < 6; i++)
    parts.push([
      P.black,
      place(
        new T.TorusGeometry(0.0192, 0.0011, 4, 16),
        [0, 0.297 + i * 0.017, 0],
        [Math.PI / 2, 0, 0],
      ),
    ]);
  addParts(d, parts);
}

/** Monotone cubic through (xs ascending, ys): smooth between stations without overshoot. */
function smoothTable(xs, ys) {
  const n = xs.length,
    h = xs.slice(1).map((x, i) => x - xs[i]),
    s = h.map((dx, i) => (ys[i + 1] - ys[i]) / dx),
    m = xs.map((_, i) =>
      i === 0 ? s[0] : i === n - 1 ? s[n - 2] : s[i - 1] * s[i] <= 0 ? 0 : (s[i - 1] + s[i]) / 2,
    );
  for (let i = 0; i < n - 1; i++) {
    if (s[i] === 0) {
      m[i] = m[i + 1] = 0;
      continue;
    }
    const a = m[i] / s[i],
      b = m[i + 1] / s[i],
      q = a * a + b * b;
    if (q > 9) {
      m[i] = (3 / Math.sqrt(q)) * a * s[i];
      m[i + 1] = (3 / Math.sqrt(q)) * b * s[i];
    }
  }
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const t = (x - xs[i]) / h[i],
      t2 = t * t,
      t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h[i] * m[i] +
      (3 * t2 - 2 * t3) * ys[i + 1] +
      (t3 - t2) * h[i] * m[i + 1]
    );
  };
}

/** Keep the part of a convex (z, v) polygon left of a -> b (or right of it when `keepLeft` is false). */
function clipHalf(poly, a, b, keepLeft = true) {
  const side = (p) =>
    ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) * (keepLeft ? 1 : -1);
  const result = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i],
      q = poly[(i + 1) % poly.length],
      sp = side(p),
      sq = side(q);
    if (sp >= 0) result.push(p);
    if (sp >= 0 !== sq >= 0) {
      const t = sp / (sp - sq);
      result.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  }
  return result;
}
const area2 = (poly) =>
  poly.reduce((sum, p, i) => {
    const q = poly[(i + 1) % poly.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0) / 2;
/** Counter-clockwise convex hull of (z, v) points. */
function hull(points) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]),
    turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
    chain = (list) => {
      const out = [];
      for (const p of list) {
        while (out.length > 1 && turn(out.at(-2), out.at(-1), p) <= 0) out.pop();
        out.push(p);
      }
      return out.slice(0, -1);
    };
  return [...chain(sorted), ...chain([...sorted].reverse())];
}

/**
 * Rounded cabin shell lofted through measured stations, nose first: [z, half width, keel, crown,
 * widest-point height, superellipse exponent above and below it]. Domes close the ends from the
 * first and last stations to `nose` and `tail` [z, y, wedge] (`wedge` blends a dome's profile
 * toward a cone). The ring parameter v runs from the crown (0) over the +X side (0.25) to the keel
 * (±0.5), so glazing and paint are cut as exact regions of the curved skin rather than holes in
 * flat side sheets. Shared with the H125 builder.
 */
export function cabinShell(stations, nose, tail) {
  const rows = [...stations].sort((a, b) => a[0] - b[0]),
    table = [1, 2, 3, 4, 5, 6].map((k) =>
      smoothTable(
        rows.map((r) => r[0]),
        rows.map((r) => r[k]),
      ),
    ),
    front = rows.at(-1)[0],
    back = rows[0][0];
  const ring = (z, v) => {
    const [w, b, t, c, nt, nb] = table.map((f) => f(z)),
      a = 2 * Math.PI * v,
      s = Math.sin(a),
      q = Math.cos(a),
      n = q >= 0 ? nt : nb;
    return [
      w * Math.sign(s) * Math.pow(Math.abs(s), 2 / n),
      c + (q >= 0 ? t - c : c - b) * Math.sign(q) * Math.pow(Math.abs(q), 2 / n),
    ];
  };
  const dome = (z, end, [zEnd, yEnd, wedge = 0], v) => {
    const u = Math.min(1, (z - end) / (zEnd - end)),
      s = Math.sqrt(1 - u * u),
      sy = s * (1 - wedge) + (1 - u) * wedge,
      [x, y] = ring(end, v);
    return [x * s, yEnd + (y - yEnd) * sy, z];
  };
  const at = (z, v) =>
    z > front
      ? dome(z, front, nose, v)
      : tail && z < back
        ? dome(z, back, tail, v)
        : [...ring(z, v), z];
  const normal = (z, v) => {
    const e = 1e-4,
      a = at(z, v - e),
      b = at(z, v + e),
      c = at(Math.min(z + e, nose[0]), v),
      d = at(Math.max(z - e, tail?.[0] ?? back), v);
    const n = new T.Vector3(c[0] - d[0], c[1] - d[1], c[2] - d[2]).cross(
      new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    );
    if (n.lengthSq() < 1e-18) return [0, 0, z > (front + back) / 2 ? 1 : -1];
    return n.normalize().toArray();
  };
  /** Ring parameter of height y at station z on one side (y falls from crown to keel). */
  const vAt = (z, y, side) => {
    let lo = 0,
      hi = 0.5;
    for (let i = 0; i < 40; i++) {
      const m = (lo + hi) / 2;
      if (at(z, m)[1] > y) lo = m;
      else hi = m;
    }
    return (side * (lo + hi)) / 2;
  };
  /** Ring parameter of half width x on the upper +X quarter at station z (roof regions). */
  const vAtX = (z, x) => {
    let lo = 0,
      hi = 0.25;
    for (let i = 0; i < 40; i++) {
      const m = (lo + hi) / 2;
      if (at(z, m)[0] < x) lo = m;
      else hi = m;
    }
    return (lo + hi) / 2;
  };
  const lifted = (z, v, lift) => {
    const p = at(z, v),
      n = normal(z, v);
    return p.map((c, k) => c + n[k] * lift);
  };
  return {
    at,
    normal,
    vAt,
    vAtX,
    /** Ascending z samples: stations split to at most `step`, then rounded steps over each dome. */
    samples(step) {
      const ends = [0.35, 0.62, 0.8, 0.92, 0.98, 1];
      return [
        ...(tail ? ends.map((u) => back + (tail[0] - back) * u).reverse() : []),
        ...rows.flatMap(([z], i) => {
          if (i === rows.length - 1) return [z];
          const n = Math.ceil((rows[i + 1][0] - z) / step);
          return Array.from({ length: n }, (_, k) => z + ((rows[i + 1][0] - z) * k) / n);
        }),
        ...ends.map((u) => front + (nose[0] - front) * u),
      ];
    },
    /** Station values at z: half width, keel, crown, widest-point height, exponents. */
    size: (z) => table.map((f) => f(z)),
    /** Surface point at station z and height y on one side, lifted along the skin normal. */
    point: (z, y, side, lift = 0) => lifted(z, vAt(z, y, side), lift),
    /** Point on the nose seen head-on at (x, y): where the skin ahead of the cabin passes it. */
    headOn(x, y, lift = 0) {
      const crown = y > nose[1] ? 0 : 0.5;
      let lo = front - 0.5,
        hi = nose[0];
      for (let i = 0; i < 40; i++) {
        const m = (lo + hi) / 2,
          reach =
            Math.abs(x) < 1e-6
              ? (at(m, crown)[1] - y) * (crown ? -1 : 1)
              : Math.abs(at(m, vAt(m, y, 1))[0]) - Math.abs(x);
        if (reach > 0) lo = m;
        else hi = m;
      }
      const z = (lo + hi) / 2;
      return lifted(z, Math.abs(x) < 1e-6 ? crown : vAt(z, y, Math.sign(x)), lift);
    },
    /** Convex (z, v) region from side-view corners [z, y, side] or explicit [z, v]. */
    region: (corners) =>
      hull(corners.map((c) => (c.length === 3 ? [c[0], vAt(c[0], c[1], c[2])] : c))),
    /** Polyline on the skin through (z, v) points, split where the skin bends from the chord. */
    trace(points, closed = true, lift = 0.004, tolerance = 0.006, params = false) {
      const result = [],
        last = closed ? points.length : points.length - 1;
      const split = (a, b, depth) => {
        const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
          pa = lifted(...a, lift),
          pb = lifted(...b, lift),
          pm = lifted(...m, lift),
          gap = Math.hypot(...pm.map((c, k) => c - (pa[k] + pb[k]) / 2));
        if (depth < 5 && gap > tolerance) {
          split(a, m, depth + 1);
          split(m, b, depth + 1);
        } else result.push(params ? a : pa);
      };
      for (let k = 0; k < last; k++) split(points[k], points[(k + 1) % points.length], 0);
      if (!closed) result.push(params ? points.at(-1) : lifted(...points.at(-1), lift));
      return result;
    },
    /** Flush seal or seam on the skin along (z, v) points: a strip, not a tube (`inside` also
     * faces the cabin; a negative `lift` lays it on the inside of the skin or glass). */
    strip(
      d,
      points,
      width,
      material,
      inside = true,
      closed = true,
      tolerance = 0.004,
      lift = 0.003,
    ) {
      const path = this.trace(points, closed, 0, tolerance, true),
        n = path.length,
        position = [],
        normals = [];
      const rails = path.map((q, k) => {
        const p = at(...q),
          up = normal(...q),
          a = at(...path[closed ? (k + n - 1) % n : Math.max(k - 1, 0)]),
          b = at(...path[closed ? (k + 1) % n : Math.min(k + 1, n - 1)]),
          across = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
            .cross(new T.Vector3(...up))
            .normalize()
            .multiplyScalar(width / 2);
        return [-1, 1].map((e) => p.map((c, i) => c + up[i] * lift + across.getComponent(i) * e));
      });
      for (let k = 0; k < (closed ? n : n - 1); k++) {
        const [a, b] = rails[k],
          [c, e] = rails[(k + 1) % n],
          up = normal(...path[k]),
          face = new T.Vector3(...c)
            .sub(new T.Vector3(...a))
            .cross(new T.Vector3(...b).sub(new T.Vector3(...a))),
          out = face.dot(new T.Vector3(...up)) > 0;
        for (const flip of inside ? [false, true] : [false]) {
          const tris = out !== flip ? [a, c, b, b, c, e] : [a, b, c, b, e, c];
          position.push(...tris.flat());
          for (let i = 0; i < 6; i++) normals.push(...up.map((v) => (flip ? -v : v)));
        }
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(position, 3));
      geometry.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
      d.add(geometry, material);
    },
    /** The reveal round a lining aperture: a band from the skin down to the lining `inset`
     * inside it, so the painted skin's inside never shows in the gap at a window. */
    reveal(d, points, inset, material) {
      const path = this.trace(points, true, 0, 0.012, true),
        position = [];
      const rim = path.map((q) => {
        const p = at(...q),
          n = normal(...q);
        // Its outer edge starts just under the skin: on the true surface it stood proud of the
        // faceted skin between its vertices and showed from outside.
        return [p.map((c, k) => c - n[k] * 0.006), p.map((c, k) => c - n[k] * inset)];
      });
      // One face only, turned toward the middle of the opening: that is the side seen through it.
      const mid = rim.reduce((sum, [p]) => sum.map((c, k) => c + p[k] / rim.length), [0, 0, 0]);
      for (let k = 0; k < rim.length; k++) {
        const [a, b] = rim[k],
          [c, e] = rim[(k + 1) % rim.length],
          facing = new T.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2])
            .cross(new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]))
            .dot(new T.Vector3(mid[0] - a[0], mid[1] - a[1], mid[2] - a[2]));
        if (facing > 0) position.push(...a, ...c, ...b, ...b, ...c, ...e);
        else position.push(...a, ...b, ...c, ...b, ...e, ...c);
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(position, 3));
      geometry.computeVertexNormals();
      d.add(geometry, material);
    },
    /** Skin cells between the z samples (ascending) and `count` ring steps; each cell is split
     * exactly along the convex `regions` ({ poly, material }, first match wins), the rest is `body`.
     * With `inset` the cells form an inward-facing lining that far inside the skin, and regions
     * with a null material stay open (window apertures). */
    build(d, body, regions, zs, count, inset = 0) {
      const out = new Map(),
        sign = inset ? -1 : 1,
        place = (q) => {
          const p = at(...q),
            n = normal(...q);
          return p.map((c, k) => c - n[k] * inset);
        };
      const emit = (poly, material) => {
        if (!material || Math.abs(area2(poly)) < 1e-10) return;
        const data = out.get(material) ?? { position: [], normal: [] };
        out.set(material, data);
        for (let k = 1; k < poly.length - 1; k++) {
          let tri = [poly[0], poly[k], poly[k + 1]];
          const p = tri.map(place),
            face = new T.Vector3(...p[1])
              .sub(new T.Vector3(...p[0]))
              .cross(new T.Vector3(...p[2]).sub(new T.Vector3(...p[0]))),
            n = normal(
              (tri[0][0] + tri[1][0] + tri[2][0]) / 3,
              (tri[0][1] + tri[1][1] + tri[2][1]) / 3,
            );
          if (face.dot(new T.Vector3(...n)) * sign < 0) tri = [tri[0], tri[2], tri[1]];
          for (const q of tri) {
            data.position.push(...place(q));
            data.normal.push(...normal(...q).map((c) => c * sign));
          }
        }
      };
      // Split every cell along the regions first, then emit. A clip vertex on one piece's edge
      // must also be a vertex of the piece across that edge (same cell or a neighbour, wrapping
      // at the keel), or the curved skin between the two chords opens a hairline crack.
      const cells = new Map(),
        key = (i, j) => i * count + j;
      for (let i = 0; i < zs.length - 1; i++)
        for (let j = 0; j < count; j++) {
          const va = -0.5 + j / count,
            vb = -0.5 + (j + 1) / count,
            cell = [];
          let pieces = [
            [
              [zs[i], va],
              [zs[i + 1], va],
              [zs[i + 1], vb],
              [zs[i], vb],
            ],
          ];
          for (const { poly, material } of regions) {
            const next = [];
            for (const piece of pieces) {
              const zMin = Math.min(...piece.map((p) => p[0])),
                zMax = Math.max(...piece.map((p) => p[0])),
                vMin = Math.min(...piece.map((p) => p[1])),
                vMax = Math.max(...piece.map((p) => p[1]));
              if (
                zMax <= Math.min(...poly.map((p) => p[0])) ||
                zMin >= Math.max(...poly.map((p) => p[0])) ||
                vMax <= Math.min(...poly.map((p) => p[1])) ||
                vMin >= Math.max(...poly.map((p) => p[1]))
              ) {
                next.push(piece);
                continue;
              }
              let inside = piece,
                rest = piece;
              for (let k = 0; k < poly.length && inside.length; k++)
                inside = clipHalf(inside, poly[k], poly[(k + 1) % poly.length]);
              if (inside.length > 2) cell.push({ poly: inside, material });
              for (let k = 0; k < poly.length && rest.length > 2; k++) {
                const outside = clipHalf(rest, poly[k], poly[(k + 1) % poly.length], false);
                if (outside.length > 2 && Math.abs(area2(outside)) > 1e-10) next.push(outside);
                rest = clipHalf(rest, poly[k], poly[(k + 1) % poly.length]);
              }
            }
            pieces = next;
          }
          for (const piece of pieces) cell.push({ poly: piece, material: body });
          cells.set(key(i, j), cell);
        }
      const near = (i, j) => {
        const found = [];
        for (let ii = Math.max(0, i - 1); ii <= Math.min(zs.length - 2, i + 1); ii++)
          for (let jj = j - 1; jj <= j + 1; jj++) {
            const wrap = jj < 0 ? -1 : jj >= count ? 1 : 0;
            for (const { poly } of cells.get(key(ii, jj - wrap * count)))
              for (const p of poly) found.push([p[0], p[1] + wrap]);
          }
        return found;
      };
      /** Vertices strictly inside segment a -> b, in order (T-junctions to close). */
      const between = (a, b, points) => {
        const dz = b[0] - a[0],
          dv = b[1] - a[1],
          l = Math.hypot(dz, dv);
        if (l < 1e-12) return [];
        return points
          .map((p) => [p, ((p[0] - a[0]) * dz + (p[1] - a[1]) * dv) / (l * l)])
          .filter(
            ([p, t]) =>
              t * l > 1e-9 &&
              (1 - t) * l > 1e-9 &&
              Math.abs((p[0] - a[0]) * dv - (p[1] - a[1]) * dz) / l < 1e-9,
          )
          .sort((x, y) => x[1] - y[1])
          .map(([p]) => p)
          .filter(
            (p, k, list) => !k || Math.hypot(p[0] - list[k - 1][0], p[1] - list[k - 1][1]) > 1e-9,
          );
      };
      for (let i = 0; i < zs.length - 1; i++)
        for (let j = 0; j < count; j++) {
          const points = near(i, j);
          for (const { poly, material } of cells.get(key(i, j)))
            emit(
              poly.flatMap((a, k) => [a, ...between(a, poly[(k + 1) % poly.length], points)]),
              material,
            );
        }
      for (const [material, data] of out) {
        const geometry = new T.BufferGeometry();
        geometry.setAttribute('position', new T.Float32BufferAttribute(data.position, 3));
        geometry.setAttribute('normal', new T.Float32BufferAttribute(data.normal, 3));
        d.add(geometry, material);
      }
    },
  };
}
