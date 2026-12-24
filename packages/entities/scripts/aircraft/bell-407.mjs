/** Bell 407GX, standard low gear: Bell 2013 specifications pp8/10 and EASA OEB
 * 2012 pp10–12, with Waerfelu's CC BY 3.0 GX cockpit photo. Meter landmarks.
 * This is its own seven-seat shell, glazing, rotor head, stabilizer and glass panel.
 */

import { avionicsUnit } from './avionics-units.mjs';
import {
  BELL_WALLS,
  bellBelly,
  bellCollective,
  bellCyclic,
  bellInside,
  bellNose,
  bellPosts,
  bellSections,
  chain,
  faired,
  smoothSkin,
  through,
  wallAt,
} from './bell-206.mjs';
import { partPalette, place, roundedBox } from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { g1000Screens } from './g1000-panel.mjs';
import { consoleBlock, smoothstep, ventOutlet, whiskyCompass } from './ga-interior.mjs';
import { switchPanel } from './heli-cockpit.mjs';
import { skinBacking } from './huey.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
import {
  crewControl,
  doorCard,
  doorFittings,
  doorLining,
  footPedals,
  heliDials,
  heliSignals,
  instrumentCase,
  overheadPanel,
  placard,
  treadPlate,
} from './light-heli-cabin.mjs';
import {
  cleanGeometry,
  detailKit,
  group,
  loft,
  mat,
  outline,
  quad,
  sheet,
  T,
  wing,
} from './mesh-kit.mjs';
export const bell407Frame = () => ({
  heli: true,
  fighter: false,
  large: false,
  radius: 0.75,
  cy: 1.1,
  ry: 0.7,
  cabinZ: 1.3,
  cabinWidth: 1.42,
  eye: [-0.36, 1.56, 1.3],
  panelZ: 2.05,
  floor: 0.48,
  mainRotorPosition: [0, 2.9, 0],
});
export function buildBell407(s) {
  const root = new T.Group();
  root.name = s.slug;
  const red = mat('407-wine-red', '#8b2937', { side: T.DoubleSide }),
    white = mat('407-ivory', '#e6dfcd', { side: T.DoubleSide }),
    trim = mat('407-trim', '#232a2d'),
    metal = mat('407-machined', '#8a9599', { metalness: 0.7 }),
    glass = mat('407-glass', '#a9c2c4', {
      transparent: true,
      opacity: 0.19,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.18,
    }),
    gold = mat('407-stripe', '#b5a16b');
  // Dark enough to pass for trim, but it is paint: the cabin frame lining covers it inside.
  red.userData.paint = true;
  const d = detailKit(root, '407-airframe');
  // Forward of the door post the fuselage is bellNose below; the first section is its belly only.
  // The bay behind the last door is faired through its three measured frames.
  const measured = [
    [2.06, 0.69, 0.47, 1.8],
    [1.65, 0.735, 0.4, 1.76],
    [0.55, 0.75, 0.41, 1.78],
    [-0.7, 0.75, 0.41, 1.73],
    [-1.9, 0.6, 0.58, 1.78],
    [-2.9, 0.22, 1.37, 1.86],
  ];
  const sections = bellSections(
    [
      ...measured.slice(0, 4),
      ...faired(measured, [-0.95, -1.2, -1.45, -1.67, -1.9, -2.15, -2.4, -2.65, -2.9]),
    ],
    { roof: 0.78, belly: 0.73, lip: 0.12, tuck: 0.16 },
  );
  // Aft end of the wine red walls and of the cream band along them.
  const bay = sections.findIndex((q) => q.z === -1.9);
  const p = (i, j) => [...sections[i].points[j], sections[i].z],
    hull = smoothSkin(d);
  loft(hull, sections, white, {
    caps: false,
    smooth: false,
    skip: (i, j) => (i === 0 && !bellBelly(j)) || (i < bay && BELL_WALLS.includes(j)),
  });
  loft(hull, sections, red, {
    caps: false,
    smooth: false,
    skip: (i, j) => i < 3 || i >= bay || !BELL_WALLS.includes(j),
  });
  // Windscreen, nose and chin stations from the Bell sheet's side, top and front views. The sheet's
  // 3.28 m nose station is the pitot tip: the nose itself is blunt and ends 0.18 m behind it.
  const nose = {
    nose: [
      [0, 0.8, 3.1],
      [0, 0.92, 3.04],
      [0, 1.03, 2.9],
      [0, 1.13, 2.67],
    ],
    center: [
      [0, 1.13, 2.67],
      [0, 1.32, 2.5],
      [0, 1.49, 2.3],
      [0, 1.69, 2.05],
      [0, 1.755, 1.86],
      [0, 1.76, 1.65],
    ],
    lower: [
      [0, 1.13, 2.67],
      [0.25, 1.09, 2.63],
      [0.5, 1.03, 2.5],
      [0.62, 0.99, 2.33],
      [0.7, 0.95, 1.97],
    ],
    roof: chain(
      [
        [0, 1.76, 1.65],
        [0.3, 1.755, 1.65],
      ],
      [[0.3, 1.755, 1.65], sections[1].crown[0]],
      sections[1].crown,
    ),
    post: [
      [0.7, 0.95, 1.97],
      [0.712, 1.18, 1.863],
      [0.723, 1.41, 1.757],
      [0.735, 1.64, 1.65],
    ],
    belt: [
      [0, 0.8, 3.1],
      [0.18, 0.8, 3.07],
      [0.35, 0.81, 2.98],
      [0.49, 0.815, 2.8],
      [0.6, 0.82, 2.6],
      [0.67, 0.82, 2.35],
      [0.695, 0.82, 2.1],
      [0.696, 0.82, 2],
    ],
    keel: [
      [0, 0.8, 3.1],
      [0, 0.64, 3],
      [0, 0.55, 2.7],
      [0, 0.487, 2.25],
      [0, 0.47, 2.06],
    ],
    rear: chain([[0.696, 0.82, 2], sections[0].sill[0]], sections[0].sill, [
      sections[0].sill.at(-1),
      [0, 0.47, 2.06],
    ]),
    chin: [2, 9, 2, 10],
    bulge: 0.025,
  };
  bellNose(d, nose, { glass, upper: red, lower: white, frame: trim });
  // Cabin windows and the doors round them, [z, y], front to rear.
  const windows = [
    [
      [1.6, 1.6],
      [1.2, 1.6],
      [1.33, 0.93],
      [1.86, 0.97],
    ],
    [
      [1.0, 1.6],
      [0.59, 1.6],
      [0.69, 0.91],
      [1.11, 0.93],
    ],
    [
      [0.33, 1.6],
      [-0.48, 1.59],
      [-0.35, 0.91],
      [0.44, 0.92],
    ],
  ];
  const doors = [
    [
      [1.66, 1.63],
      [1.1, 1.63],
      [1.26, 0.58],
      [2.06, 0.63],
    ],
    [
      [1.05, 1.63],
      [0.4, 1.63],
      [0.59, 0.56],
      [1.21, 0.58],
    ],
    [
      [0.39, 1.63],
      [-0.52, 1.6],
      [-0.37, 0.54],
      [0.57, 0.56],
    ],
  ];
  d.rod([0, 0.8, 3.09], [0, 0.8, 3.28], 0.008, metal);
  for (const side of [-1, 1]) {
    const sx = (z) => side * wallAt(sections, z);
    const q = (z, y) => [sx(z), y, z],
      j = side > 0 ? 6 : 17,
      k = side > 0 ? 7 : 16;
    const holes = windows.map((a) => a.map(([z, y]) => q(z, y)));
    // The glazed wall ends at the frame behind the last window and the tapering bay aft of it
    // is the red loft above. As one sheet, triangles ran from the window corners to the aft
    // frame and cut up to 3 cm inside the taper, so the baggage hatch handle stood clear of it.
    // It also ends at the beltline (0.82 m), with the strip the cream band covers as panels of
    // their own: triangles running from the sill up to the window frames sat mostly behind the
    // band, were taken as covered by it and left unlined, and showed wine red inside the cabin
    // between the band and each window.
    const sill = (i) => [p(i, k)[0], 0.82, p(i, k)[2]],
      doorPost = [nose.belt.at(-1), ...nose.post.slice(0, -1)].map(([x, y, z]) => [x * side, y, z]);
    sheet(
      hull,
      [p(1, j), p(2, j), p(3, j), sill(3), sill(2), sill(1), ...doorPost],
      red,
      [side, 0, 0],
      holes,
    );
    quad(hull, sill(1), p(1, k), p(0, k), doorPost[0], red, [side, 0, 0]);
    for (const i of [1, 2])
      quad(hull, sill(i), sill(i + 1), p(i + 1, k), p(i, k), red, [side, 0, 0]);
    for (const hole of holes) {
      sheet(d, hole, glass, [side, 0, 0]);
      outline(d, hole, 0.015, trim);
    }
    for (const door of doors)
      outline(
        d,
        door.map(([z, y]) => q(z, y)),
        0.0045,
        trim,
      );
    // Handles and hinges stand on the skin: centred 1 % out, their inner halves stood through the
    // cabin lining.
    for (const z of [1.47, 0.77, -0.13])
      d.rod(
        [sx(z) + side * 0.013, 0.87, z - 0.05],
        [sx(z) + side * 0.013, 0.87, z + 0.05],
        0.012,
        metal,
      );
    for (const [z, y] of [
      [2.02, 0.76],
      [1.76, 1.4],
      [1.17, 0.76],
      [1.06, 1.4],
      [0.53, 0.76],
      [0.41, 1.4],
    ])
      d.box([0.026, 0.045, 0.055], [sx(z) + side * 0.014, y, z], metal);
    // The lower cream band and gold beltline follow the side stations.
    const band = smoothSkin(d);
    for (let i = 0; i < bay; i++) {
      const a = p(i, k),
        b = p(i + 1, k),
        wa = a[0] * 1.004,
        wb = b[0] * 1.004,
        top = i === 0 ? nose.belt.at(-1)[2] : a[2];
      quad(band, [wa, a[1], a[2]], [wb, b[1], b[2]], [wb, 0.82, b[2]], [wa, 0.82, top], white, [
        side,
        0,
        0,
      ]);
      d.rod([wa, 0.827, top], [wb, 0.827, b[2]], 0.006, gold);
    }
    band.finish();
    const belt = through(nose.belt);
    outline(
      d,
      Array.from({ length: 25 }, (_, i) => {
        const [x, y, z] = belt(i / 24);
        return [x * side * 1.004, y + 0.006, z];
      }),
      0.006,
      gold,
      false,
    );
    const hatch = (y0, y1) =>
      [-0.91, -0.95, -1.2, -1.45, -1.67, -1.74].map((z) => [
        sx(z),
        y0 + ((y1 - y0) * (-0.91 - z)) / 0.83,
        z,
      ]);
    outline(d, [...hatch(0.7, 0.8), ...hatch(1.22, 1.3).reverse()], 0.005, trim);
    // The hatch handle lies along the tapering wall, standing on it as the door handles do.
    d.rod(
      [sx(-1.0) + side * 0.013, 0.92, -1.0],
      [sx(-1.1) + side * 0.013, 0.92, -1.1],
      0.013,
      metal,
    );
    // Titles and registrations are livery lettering (liveries/aircraft/bell-407.mjs).
  }
  hull.finish();
  // The doghouse crown is a rounded hump (407GX front photos), not a chamfered box.
  const engine = ([z, w, b, t]) => {
    const shoulder = Math.max(b + (t - b) * 0.3, t - 0.2),
      crown = Array.from({ length: 9 }, (_, k) => {
        const a = (k * Math.PI) / 16;
        return [
          w * Math.pow(Math.sin(a), 2 / 2.6),
          shoulder + (t - shoulder) * Math.pow(Math.cos(a), 2 / 2.6),
        ];
      });
    return {
      z,
      points: [
        ...crown,
        [w, b],
        [-w, b],
        ...crown
          .slice(1)
          .reverse()
          .map(([x, y]) => [-x, y]),
      ],
    };
  };
  loft(
    d,
    [
      // Mast fairing, then the lower engine cowl behind the step at its back.
      ...faired(
        [
          [1.45, 0.18, 1.77, 1.78],
          [1.17, 0.27, 1.775, 2.07],
          [0.9, 0.33, 1.78, 2.23],
          [0.57, 0.37, 1.785, 2.35],
          [-0.66, 0.41, 1.74, 2.35],
        ],
        [1.45, 1.31, 1.17, 1.03, 0.9, 0.74, 0.57, 0.1, -0.4, -0.66],
      ),
      ...faired(
        [
          [-0.72, 0.41, 1.74, 2.28],
          [-1.7, 0.37, 1.775, 2.17],
          [-2.57, 0.29, 1.78, 2.07],
          [-2.8, 0.24, 1.82, 1.92],
          [-2.9, 0.22, 1.86, 1.88],
        ],
        [-0.72, -1.2, -1.7, -2.15, -2.42, -2.57, -2.69, -2.8, -2.9],
      ),
    ].map(engine),
    red,
  );
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++)
      d.box([0.014, 0.15, 0.08], [side * 0.414, 2.08, -0.55 - i * 0.14], trim);
    d.rod([side * 0.25, 2.19, -0.82], [side * 0.25, 2.4, -0.92], 0.07, metal);
    // The dark mouth lies in the stack's own raked end. Level, and 4 cm up, it hovered over it.
    const rake = new T.Vector3(0, 0.21, -0.1).normalize();
    d.add(new T.CircleGeometry(0.056, 16), trim, [
      side * 0.25,
      2.4 + rake.y * 0.003,
      -0.92 + rake.z * 0.003,
    ]).quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), rake);
    for (let i = 0; i < 29; i++)
      d.add(new T.SphereGeometry(0.0035, 5, 3), metal, [side * 0.754, 0.89, 1.6 - i * 0.078]);
  }
  const boom = (z, w, y, h) => ({
    z,
    points: Array.from({ length: 20 }, (_, i) => {
      const a = (i * Math.PI) / 10;
      return [Math.sin(a) * w, y + Math.cos(a) * h];
    }),
  });
  // Boom depth at each station from the Bell side view: 0.49 m at the root, 0.41 m at the
  // stabilizer, 0.26 m ahead of the tail rotor.
  const boomStations = [
    [-2.9, 0.22, 1.615, 0.245],
    [-4.6, 0.15, 1.745, 0.205],
    [-6.26, 0.095, 1.85, 0.13],
    [-6.65, 0.08, 1.87, 0.1],
    [-7.11, 0.025, 1.84, 0.025],
  ];
  loft(
    d,
    boomStations.map((s) => boom(...s)),
    red,
  );
  // Close the aft fuselage round the boom root. Its last frame is open (no loft cap) and the
  // boom's own cap covers only the boom section, so from astern the cabin showed through the
  // corners between the two.
  const boomRoot = boom(...boomStations[0]).points;
  sheet(
    d,
    sections.at(-1).points.map(([x, y]) => [x, y, -2.9]),
    red,
    [0, 0, -1],
    [boomRoot.map(([x, y]) => [x * 0.98, 1.615 + (y - 1.615) * 0.98, -2.9])],
  );
  for (const z of [-3.1, -4, -5, -6]) {
    const i = boomStations.findIndex((s) => s[0] < z),
      a = boomStations[i - 1],
      b = boomStations[i],
      u = (z - a[0]) / (b[0] - a[0]),
      q = boom(z, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u);
    outline(
      d,
      q.points.map((p) => [...p, z]),
      0.003,
      trim,
    );
  }
  const fin = [
    [-0.038, 1.88, -6.4],
    [-0.038, 3.1, -6.89],
    [-0.038, 3.07, -7.1],
    [-0.038, 1.86, -6.82],
    [-0.038, 1.08, -7.08],
    [-0.038, 1.03, -6.73],
    [-0.038, 1.8, -6.4],
  ];
  sheet(d, fin, red, [-1, 0, 0]);
  sheet(
    d,
    fin.map((p) => [-p[0], p[1], p[2]]),
    red,
    [1, 0, 0],
  );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(d, a, b, [-b[0], b[1], b[2]], [-a[0], a[1], a[2]], red, [0, 1, 0]);
  }
  // Tail skid tube, rooted 10 cm up inside the lower fin tip; it used to start 3 cm below it.
  d.rod([0, 1.08, -6.975], [0, 0.96, -7.29], 0.015, metal);
  d.box([0.045, 0.06, 0.055], [0, 3.13, -6.93], d.red);
  for (const side of [-1, 1]) {
    wing(
      d,
      [
        [side * 0.13, 1.82, -4.49, -5.11],
        [side * 1.11, 1.82, -4.51, -5.13],
      ],
      red,
      0.045,
    );
    // Endplates rake back from the stabilizer, short above it and long below (GX side photos).
    const ep = [
      [side * 1.11, 2.12, -4.64],
      [side * 1.11, 2.12, -4.92],
      [side * 1.11, 1.8, -4.77],
      [side * 1.11, 1.27, -5.03],
      [side * 1.11, 1.27, -4.72],
      [side * 1.11, 1.78, -4.44],
    ];
    sheet(d, ep, red, [side, 0, 0]);
    outline(d, ep, 0.012, red);
    d.box([0.026, 0.025, 0.06], [side * 1.12, 1.84, -4.53], side < 0 ? d.green : d.red);
    outline(
      d,
      [
        [side * 1.185, 0.17, 2.03],
        [side * 1.185, 0.055, 1.8],
        [side * 1.185, 0.05, -0.98],
      ],
      0.05,
      metal,
      false,
    );
    for (const z of [1.23, -0.7])
      outline(
        d,
        [
          [0, 0.47, z],
          [side * 0.65, 0.46, z],
          [side * 1.03, 0.26, z],
          [side * 1.185, 0.07, z - 0.06],
        ],
        0.035,
        metal,
        false,
      );
  }
  const mast = group(root, '407-mast', [0, 2.9, 0]);
  mast.rotation.x = (5 * Math.PI) / 180;
  const md = detailKit(mast, '407-mast');
  md.rod([0, -0.7, 0], [0, -0.02, 0], 0.042, metal);
  md.ring(0.19, 0.026, [0, -0.42, 0], metal, 'y');
  // The swashplate is a plate on the mast with that ring as its rim; the bare ring hung round
  // the mast without touching it.
  md.add(new T.CylinderGeometry(0.178, 0.178, 0.03, 16), metal, [0, -0.42, 0]);
  md.finish();
  const rotor = group(mast, 'main-rotor'),
    rd = detailKit(rotor, '407-head');
  rd.add(new T.SphereGeometry(1, 16, 8).scale(0.32, 0.075, 0.32), red, [0, 0.06, 0]);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2,
      c = Math.cos(a),
      sn = Math.sin(a);
    rd.rod([c * 0.12, 0, sn * 0.12], [c * 0.46, 0, sn * 0.46], 0.037, metal);
    rd.rod([c * 0.16, -0.4, sn * 0.16], [c * 0.35, -0.02, sn * 0.35], 0.013, metal);
    const blade = group(rotor, `407-blade-${i}`),
      bd = detailKit(blade, 'blade');
    blade.rotation.y = -a;
    wing(
      bd,
      [
        [0.38, 0, 0.14, -0.16],
        [0.7, 0.015, 0.14, -0.16],
        [5.335, 0.11, 0.12, -0.15],
      ],
      trim,
      0.025,
    );
    bd.box([0.16, 0.009, 0.27], [5.22, 0.116, -0.015], white);
    bd.finish();
  }
  rd.finish();
  const tail = group(root, 'tail-rotor', [0.17, 1.88, -6.65]),
    td = detailKit(tail, '407-tail');
  td.rod([-0.13, 0, 0], [0.1, 0, 0], 0.037, metal);
  // The yoke across the hub that both blade roots bolt to: the blades used to start 2 cm clear
  // of the shaft with nothing between.
  td.box([0.034, 0.16, 0.055], [0.02, 0, 0], metal);
  for (const side of [-1, 1]) {
    td.box([0.025, 0.76, 0.12], [0.02, side * 0.44, 0], trim);
    td.box([0.028, 0.08, 0.12], [0.02, side * 0.78, 0], white);
  }
  td.finish();
  d.finish();
  const { stations: controlStations, ...interior } = add407Cockpit(root, {
    red,
    white,
    trim,
    metal,
    sections,
    nose,
    windows,
    doors,
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...bell407Frame(), controlStations },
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

function add407Cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    bindings = [],
    parts = partPalette(),
    { sections, nose } = m;
  // Ivory door trim and posts round a black nose, tan leather with a dark welt, aluminum tread
  // plates on the carpet (the 407GX panel photograph and the 407 show-cabin photograph).
  const wall = mat('407-cabin-wall', '#aba798', { roughness: 0.9 }),
    ceiling = mat('407-headliner', '#bdb8a8', { roughness: 0.95 }),
    footwell = mat('407-footwell', '#2b3033', { roughness: 0.92 }),
    carpet = mat('407-carpet', '#5d5243', { roughness: 0.98 }),
    panel = mat('407-panel', '#a8a598'),
    leather = mat('407-upholstery', '#a48c69', { roughness: 0.85 }),
    welt = mat('407-upholstery-welt', '#2c394a', { roughness: 0.85 }),
    shell = mat('407-seat-shell', '#7a705f', { roughness: 0.75 }),
    belt = mat('407-belts', '#3c4346', { roughness: 0.95 }),
    tread = mat('407-tread', '#7e8584', { metalness: 0.35, roughness: 0.55 }),
    rib = mat('407-tread-rib', '#5f6665', { metalness: 0.35, roughness: 0.55 });
  root.userData.cabinLining = {
    frame: '#aba798',
    ceiling: '#bdb8a8',
    wall: '#aba798',
    floor: '#5d5243',
  };
  const middle = [0, 1.35, 1.3],
    AFT = -1.59,
    inside = bellInside(sections),
    // Two flat panels a side, meeting behind the front door: the front one follows the walls in
    // toward the nose, the rear one the parallel cabin.
    front = (z) => 0.746 - (z - 1.13) * 0.0565,
    rear = () => 0.746;

  let d = detailKit(cabin, '407-lining');
  skinBacking(d, root, {
    materials: [m.red, m.white],
    inside: ([x, y, z]) =>
      z > -1.62 && z < 3.15 && (y < 0.6 || (z > 1.96 && y < (Math.abs(x) > 0.03 ? 1.2 : 1.09))),
    lining: () => footwell,
    toward: ([, , z]) => (z > 1.95 ? [0, 0.86, 1.75] : [0, 1.1, z]),
  });
  for (const side of [-1, 1]) {
    const lining = { side, skin: inside.half, inset: 0.03, material: wall, gap: m.trim };
    doorLining(d, {
      ...lining,
      wall: front,
      edge: [
        [1.13, 1.655],
        [1.65, 1.645],
        [1.76, 1.41],
        [1.866, 1.18],
        [1.97, 0.95],
        [2.02, 0.82],
        [2.05, 0.63],
        [1.7, 0.56],
        [1.13, 0.5],
      ],
      holes: m.windows.slice(0, 1),
      // Its front edge a little aft of the skin's, clear of the post's cover.
      seams: m.doors
        .slice(0, 1)
        .map((door) => door.map(([z, y]) => [z > 1.5 ? z - 0.035 : Math.max(1.14, z), y])),
    });
    doorLining(d, {
      ...lining,
      wall: rear,
      edge: [
        [-0.72, 1.61],
        [0.55, 1.662],
        [1.13, 1.655],
        [1.13, 0.5],
        [-0.72, 0.5],
      ],
      holes: m.windows.slice(1),
      seams: m.doors.slice(1).map((door) => door.map(([z, y]) => [Math.min(1.12, z), y])),
    });
    // The quarters taper aft of the last door to the bulkhead.
    quad(
      d,
      [side * 0.716, 1.61, -0.72],
      [side * (inside.half(AFT) - 0.03), 1.648, AFT],
      [side * (inside.half(AFT) - 0.03), 0.62, AFT],
      [side * 0.716, 0.5, -0.72],
      wall,
      [-side, 0, 0],
    );
  }
  inside.ceiling(
    d,
    [1.635, 1.3, 0.9, 0.55, 0.1, -0.35, -0.7, -0.95, -1.2, -1.45, AFT],
    ceiling,
    0.018,
  );
  bellPosts(d, nose, middle, {
    wall,
    dark: footwell,
    foot: [
      [0.69, 0.63, 2.065],
      [0.696, 0.82, 2.0],
    ],
  });
  inside.bulkhead(d, AFT, 0.55, wall);
  d.finish();

  d = detailKit(cabin, '407-floor');
  const deck = 0.5175,
    toe = (z) => deck + Math.max(0, z - 1.85) * 0.11,
    step = 0.6575;
  sheet(
    d,
    [
      [0.7, deck, -0.55],
      [0.705, deck, 1.5],
      [0.655, deck, 1.85],
      [-0.655, deck, 1.85],
      [-0.705, deck, 1.5],
      [-0.7, deck, -0.55],
    ],
    carpet,
    [0, 1, 0],
  );
  quad(
    d,
    [0.655, deck, 1.85],
    [-0.655, deck, 1.85],
    [-0.56, toe(2.3), 2.3],
    [0.56, toe(2.3), 2.3],
    carpet,
    [0, 1, 0],
  );
  // The raised aft deck under the rear seats.
  sheet(
    d,
    [
      [0.7, step, -0.55],
      [0.7, step, -0.72],
      [0.6, step, AFT],
      [-0.6, step, AFT],
      [-0.7, step, -0.72],
      [-0.7, step, -0.55],
    ],
    carpet,
    [0, 1, 0],
  );
  quad(
    d,
    [0.7, deck, -0.55],
    [-0.7, deck, -0.55],
    [-0.7, step, -0.55],
    [0.7, step, -0.55],
    wall,
    [0, 0, 1],
  );
  // The structure the crew seats stand on, the bulkhead behind them and the control column in
  // its middle that takes the push-pull rods up to the rotor.
  consoleBlock(d, {
    profile: [
      [1.0, deck - 0.01],
      [1.52, deck - 0.01],
      [1.49, 0.645],
      [1.0, 0.65],
    ],
    width: 1.41,
    bevel: 0.012,
    material: wall,
  });
  consoleBlock(d, {
    profile: [
      [0.955, deck - 0.01],
      [1.005, deck - 0.01],
      [0.985, 1.12],
      [0.955, 1.12],
    ],
    width: 1.41,
    bevel: 0.012,
    material: wall,
  });
  consoleBlock(d, {
    profile: [
      [0.84, deck - 0.01],
      [1.01, deck - 0.01],
      [0.98, 1.14],
      [0.98, 1.755],
      [0.84, 1.755],
    ],
    width: 0.2,
    bevel: 0.014,
    material: wall,
  });
  const hide = { cushion: leather, trim: welt, shell, strap: belt };
  for (const side of [-1, 1]) {
    crewSeat(d, 'bench', {
      at: [side * 0.36, 0.775, 1.2],
      places: 1,
      width: 0.45,
      floor: 0.13,
      back: 0.6,
      headrest: false,
      palette: hide,
    });
    // The aft-facing pair behind the crew and the row that faces them.
    crewSeat(d, 'bench', {
      at: [side * 0.375, 0.8, 0.83],
      rotation: [0, Math.PI, 0],
      places: 1,
      width: 0.45,
      floor: 0.28,
      headrest: false,
      harness: false,
      palette: hide,
    });
    for (const x of [0.205, 0.515])
      treadPlate(
        d,
        [
          [side * x - 0.05, 1.56],
          [side * x + 0.05, 1.56],
          [side * x + 0.05, 2.1],
          [side * x - 0.05, 2.1],
        ],
        toe,
        tread,
        rib,
      );
  }
  crewSeat(d, 'bench', {
    at: [0, 0.95, -1.36],
    places: 3,
    width: 0.385,
    floor: 0.29,
    back: 0.56,
    headrest: false,
    palette: hide,
  });
  d.finish();

  // The GX panel from its photograph, in metres from the point between the two displays: a raised
  // middle with the standby airspeed indicator and altimeter over the displays, the row of test
  // buttons along the foot, cut away over the pilot's knees.
  d = detailKit(cabin, '407-instrument-panel');
  const z = 2.05,
    at = (x, y, dz = 0) => [x, 1.1 + y, z + dz],
    board = [
      [0.26, -0.165],
      [0.3, -0.16],
      [0.314, -0.14],
      [0.314, 0.115],
      [0.306, 0.135],
      [0.285, 0.15],
      [0.235, 0.194],
      [0.205, 0.208],
      [0.17, 0.212],
      [-0.02, 0.212],
      [-0.052, 0.207],
      [-0.078, 0.19],
      [-0.112, 0.151],
      [-0.132, 0.139],
      [-0.16, 0.135],
      [-0.285, 0.135],
      [-0.306, 0.127],
      [-0.314, 0.108],
      [-0.314, -0.085],
      [-0.306, -0.102],
      [-0.285, -0.108],
      [-0.165, -0.108],
      [-0.14, -0.115],
      [-0.09, -0.155],
      [-0.06, -0.165],
    ].map(([x, y]) => [x, 1.1 + y]);
  instrumentCase(d, {
    outline: board,
    z,
    deep: 0.17,
    thickness: 0.02,
    face: panel,
    hood: m.trim,
    middle: [0, 1.08],
    over: (x, y) =>
      y < 1
        ? 0.004
        : // Shallow over the raised middle, so the pilot sees all of the standby dials under it.
          (x > 0 ? 0.02 : 0.004) +
          0.072 * smoothstep(1.02, 1.12, y) -
          0.034 * smoothstep(1.24, 1.3, y),
  });
  g1000Screens(cabin, '407', {
    mfd: at(0.153, 0),
    pfd: at(-0.153, 0),
    z: z - 0.004,
    engine: 'turboshaft',
  });
  const ins = instrumentGeometry(cabin, '407'),
    signals = heliSignals('407', ins.derived),
    dials = heliDials(ins, signals);
  dials.airspeed('airspeed', at(0.076, 0.146, -0.004), 0.0385, { max: 160, vne: 140 });
  ins.altimeter('altimeter', at(-0.009, 0.146, -0.004), 0.0385, signals.feet);
  switchPanel(cabin, '407-elt', {
    at: at(0.262, 0.119, -0.003),
    size: [0.046, 0.032],
    rows: [['A *ELT ARM'], ['P EMERGENCY USE ONLY']],
    weights: [1.4, 0.6],
    colour: '#1b2022',
    screws: false,
    depth: 0.003,
    detail: 0.5,
  });
  switchPanel(cabin, '407-master-caution', {
    at: at(-0.092, 0.117, -0.003),
    size: [0.056, 0.022],
    rows: [['A MASTER', 'A !W/C']],
    colour: '#1b2022',
    screws: false,
    depth: 0.004,
    detail: 0.5,
  });
  placard(cabin, '407-radio-call', at(-0.15, 0.117, -0.0015), 0.04, 0.016, {
    lines: [['RADIO CALL', 4, 0]],
  });
  placard(cabin, '407-limits', at(-0.231, 0.117, -0.0015), 0.094, 0.018, {
    face: '#1a1e20',
    ink: '#dfe0d6',
    lines: [
      ['THIS HELICOPTER MUST BE OPERATED IN', 2.6, -4.5],
      ['COMPLIANCE WITH THE LIMITATIONS IN THE', 2.6, 0],
      ['APPROVED FLIGHT MANUAL', 2.6, 4.5],
    ],
  });
  switchPanel(cabin, '407-test-switches', {
    at: at(0.012, -0.133, -0.003),
    size: [0.252, 0.038],
    rows: [
      [
        'k FLOAT',
        'k FIRE',
        'k PEDAL STOP',
        'k FADEC OVSPD',
        'k FWD TANK',
        'B BACKUP',
        'A *AUTO',
        '-',
      ],
    ],
    colour: '#1b2022',
    depth: 0.004,
    detail: 0.7,
  });
  placard(cabin, '407-no-smoking', at(0.27, -0.13, -0.0015), 0.04, 0.04, {
    face: '#dad7cb',
    ink: '#a8a598',
    art: '<circle r="13" fill="none" stroke="#b3342a" stroke-width="3.4"/><path d="M-9 1H9" stroke="#22282a" stroke-width="3.4"/><path d="M-9 -9L9 9" stroke="#b3342a" stroke-width="3.2"/>',
  });
  d.finish();

  // The riveted console from the foot of the panel to the floor between the pilots' knees: one
  // audio panel at its head and otherwise blank covers.
  d = detailKit(cabin, '407-console');
  const top = [2.02, 0.93],
    foot = [1.6, 0.6],
    slope = Math.hypot(top[0] - foot[0], top[1] - foot[1]);
  consoleBlock(d, {
    profile: [foot, top, [2.2, 0.935], [2.27, 0.7], [2.27, 0.5], [1.585, 0.5]],
    x: 0.028,
    width: 0.2,
    bevel: 0.009,
    material: m.trim,
  });
  // Cabin air: an outlet and its control either side of the console's head.
  for (const [i, x] of [0.17, -0.112].entries()) {
    d.add(place(roundedBox([0.07, 0.06, 0.1], 0.012, 1, 2), [x, 0.905, 2.08]), m.trim);
    ventOutlet(d, { at: [x, 0.905, 2.03], radius: 0.021, ring: parts.tread, ball: m.trim });
    if (!i)
      d.add(
        place(
          new T.CylinderGeometry(0.011, 0.012, 0.014, 14),
          [x - 0.045, 0.93, 2.035],
          [-Math.PI / 2, 0, 0],
        ),
        m.metal,
      );
  }
  const stack = group(cabin, '407-radio-console', [0.028, top[1], top[0]]);
  stack.rotation.x = Math.atan2(top[0] - foot[0], top[1] - foot[1]);
  avionicsUnit(stack, '407-audio', 'audio', {
    at: [0, -0.052, -0.003],
    colour: '#101314',
  });
  const rivets = [];
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) rivets.push([s * 88, -216 + i * 72]);
  for (const x of [-44, 0, 44]) rivets.push([x, 216], [x, -216]);
  placard(stack, '407-console-cover', [0, -0.3, -0.0012], 0.186, 0.44, {
    face: '#282e31',
    ink: '#1a1f21',
    detail: 0.3,
    art: rivets.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#687074"/>`).join(''),
  });
  switchPanel(stack, '407-console-switches', {
    at: [0, -slope + 0.085, -0.005],
    size: [0.15, 0.07],
    rows: [['T PITOT HT', 'T DEFOG', 'T HTR', 'k LTS']],
    detail: 0.4,
  });
  d.finish();

  for (const side of [-1, 1]) {
    const x = side * 0.36;
    // Bent cyclic tube from a floor gaiter, the 407's Bell grip with its float-arm button on top.
    crewControl(cabin, bindings, 'cyclic', `407-cyclic-${side}`, [x, 0.49, 1.8], (kit) =>
      bellCyclic(kit, {
        path: [
          [0, 0, 0],
          [0, 0.18, 0.004],
          [0, 0.3, -0.06],
          [0, 0.41, -0.16],
          [0, 0.49, -0.182],
        ],
        floor: 0.0275,
        tubeMaterial: m.trim,
        palette: parts,
        grip: '407',
      }),
    );
    // Twist-grip throttle and the FADEC switch box with its starter button on the tip.
    crewControl(
      cabin,
      bindings,
      'collective',
      `407-collective-${side}`,
      [x + 0.245, 0.675, 1.12],
      (kit) =>
        bellCollective(kit, {
          end: [0, 0.12, 0.42],
          tubeMaterial: m.trim,
          palette: parts,
          head: '407',
        }),
    );
    footPedals(cabin, bindings, (k) => `407-pedal-${side}-${k}`, [x, 0.73, 2.16], 0.1, {
      tubular: { drop: 0.155, steel: m.trim, rubber: parts.tread },
    });
  }
  // The pedals' bearing blocks, bolted to the toe boards.
  d = detailKit(cabin, '407-pedal-housings');
  for (const side of [-1, 1])
    d.add(
      place(roundedBox([0.1, 0.05, 0.16], 0.01, 1, 2), [side * 0.36, toe(2.19) + 0.022, 2.19]),
      m.trim,
    );
  d.finish();

  d = detailKit(cabin, 'cockpit-side-trim');
  for (const side of [-1, 1]) {
    doorCard(d, {
      side,
      wall: front,
      inset: 0.03,
      corners: [
        [1.9, 0.64],
        [1.82, 0.84],
        [1.3, 0.83],
        [1.3, 0.62],
      ],
      material: ceiling,
    });
    doorFittings(d, {
      side,
      wall: front,
      inset: 0.03,
      pull: [
        [1.62, 0.885],
        [1.42, 0.885],
      ],
      latch: [1.78, 0.9, -0.1],
      pocket: [1.78, 1.42, 0.65, 0.81],
      metal: m.metal,
      dark: m.trim,
      material: leather,
    });
  }
  d.finish();

  d = detailKit(cabin, '407-overhead');
  overheadPanel(cabin, d, '407-overhead-panel', {
    at: [0, 1.698, 1.215],
    size: [0.21, 0.46],
    drop: 0.05,
    box: m.trim,
    title: 'ELECTRICAL',
    rows: [
      ['C START', 'C IGN', 'C FADEC', 'C GEN', 'C XMSN', 'C HYD'],
      ['C ADC', 'C AHRS', 'C MFD', 'C PFD', 'C ICS', 'C XPDR'],
      ['C TEMP', 'C HYD', 'C CAUT', 'C DEFOG', 'C AUX', 'C HOIST'],
      ['T BATT', 'T GEN', 'T AVION', 'T FADEC'],
      ['T FUEL L', 'T FUEL R', 'T PEDAL', 'T HYD'],
      ['T POS LT', 'T A-COLL', 'k INSTR', 'T LDG LT'],
    ],
    weights: [1, 1, 1, 1.25, 1.25, 1.25],
    detail: 0.34,
  });
  d.finish();
  whiskyCompass(cabin, '407', ins, {
    at: [-0.03, 1.55, 2.13],
    size: 0.027,
    mount: [0, 1.625, 2.12],
    source: signals.trueHeading,
  });
  // The fuel valve switch, ON / OFF under its red guard, at the right end of the switch row along
  // the panel's foot, under the pilot's display (407GX and 407 trade-show panel photographs).
  const stations = [
    {
      action: 'engine',
      style: 'guarded',
      at: at(-0.097, -0.127, -0.008),
      label: 'FUEL VALVE',
      labelAt: [0, -0.016, -0.001],
      labelHeight: 0.0045,
    },
  ];
  return {
    nodes: ['cockpit'],
    bindings: [...ins.bindings, ...bindings],
    derived: ins.derived,
    stations,
  };
}
