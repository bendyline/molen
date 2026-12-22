/** H125: Airbus external dimensions (2020), current TXi cockpit photo and Garmin
 * screen dimensions. Individually authored airframe; no reference-image textures.
 */

import { avionicsUnit } from './avionics-units.mjs';
import {
  bar,
  engineMasterGeometry,
  lathe,
  partPalette,
  place,
  roundedBox,
  stickGeometry,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { consoleBlock, smoothstep, whiskyCompass } from './ga-interior.mjs';
import { glassScreen } from './glass-screens.mjs';
import { breakers, switchPanel } from './heli-cockpit.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
import {
  collectiveMount,
  crewControl,
  doorFittings,
  footPedals,
  heliDials,
  heliSignals,
  instrumentCase,
  overheadPanel,
  placard,
  postTrim,
  shellTrim,
  treadPlate,
} from './light-heli-cabin.mjs';
import {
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
import {
  addParts,
  authoredControl,
  cabinShell,
  posedKit,
  turbineCollective,
} from './robinson-r44.mjs';
export const h125Frame = () => ({
  heli: true,
  fighter: false,
  large: false,
  radius: 0.935,
  cy: 1.4,
  ry: 0.8,
  cabinZ: 1.38,
  cabinWidth: 1.7,
  // 0.8 m over the cushion and 0.3 m under the roof, where side photographs put the pilot's head.
  eye: [-0.42, 1.87, 1.38],
  panelZ: 2.06,
  floor: 0.7,
  mainRotorPosition: [0, 3.16, 0],
});
export function buildH125(s) {
  const root = new T.Group();
  root.name = s.slug;
  const white = mat('H125-white', '#e5e4d9', { side: T.DoubleSide }),
    blue = mat('H125-blue', '#296990', { side: T.DoubleSide }),
    trim = mat('H125-trim', '#252c31'),
    metal = mat('H125-metal', '#969f9f', { metalness: 0.7 }),
    glass = mat('H125-glass', '#a7c9d1', {
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.18,
    });
  const d = detailKit(root, 'H125-airframe');
  // Side stations follow the CC0 AS355 profile silhouette (same cabin/boom as the AS350/H125):
  // a full, high glazed nose (1.69 m at 0.5 m behind the tip), a belly that rises from the
  // rear doors, and a thick boom whose top stays level at about 2.04 m. Head-on (H125 front
  // photo) the cabin is a rounded box: roof shoulders about 0.35 m across and 0.45 m tall, sides
  // widest at the door sills, so the windscreen and door glazing curve with the skin.
  const shell = cabinShell(
    [
      // z, half width, keel, crown, widest at, superellipse exponent above / below it
      [3.16, 0.55, 0.92, 1.38, 1.22, 2.6, 2.2],
      [3.0, 0.77, 0.84, 1.52, 1.3, 3, 2.3],
      [2.78, 0.87, 0.77, 1.7, 1.33, 3.4, 2.8],
      [1.75, 0.92, 0.635, 2.3, 1.35, 4, 4.2],
      [0.65, 0.935, 0.63, 2.32, 1.35, 4.2, 4.5],
      [-0.7, 0.9, 0.7, 2.26, 1.4, 4, 4],
      [-1.65, 0.62, 1.08, 2.06, 1.55, 3, 3],
      [-2, 0.44, 1.15, 1.99, 1.57, 2.6, 2.6],
    ],
    [3.285, 1.14],
  );
  const zs = shell.samples(0.25);
  // Window and door corners from the AS355 profile (checked on the AS350 B3 left-side photo).
  const screenSide = (side) =>
    [
      [3.02, 1.47, side],
      [2.7, 1.42, side],
      [2.28, 1.37, side],
      [2.0, 2.11, side],
    ].map(([z, y]) => [z, shell.vAt(z, y, side)]);
  const screen = [...screenSide(-1), ...screenSide(1).reverse()];
  const panes = [
    // Front door upper and lower windows, rear door window, chin window. The door windows run
    // up to 2.09 m, above the pilot eye (2.03 m), so the side view at eye level is glass. The
    // upper window's front edge follows the windscreen's 5 cm behind it: 15 cm back, the post
    // between them read as a broad black bar from the seats.
    [
      [1.94, 2.09],
      [1.57, 2.09],
      [1.63, 1.39],
      [2.225, 1.39],
    ],
    [
      [2.24, 1.31],
      [1.7, 1.31],
      [1.69, 1.0],
      [2.35, 0.99],
    ],
    [
      [1.32, 2.09],
      [0.635, 2.09],
      [0.67, 1.45],
      [1.45, 1.43],
    ],
    [
      [2.41, 1.235],
      [2.95, 1.22],
      [3.04, 1.0],
      [2.85, 0.8],
      [2.59, 0.8],
    ],
  ];
  const doors = [
    [
      [2.0, 2.13],
      [1.5, 2.14],
      [1.5, 0.82],
      [2.62, 0.84],
    ],
    [
      [1.47, 2.14],
      [0.52, 2.12],
      [0.52, 0.8],
      [1.47, 0.8],
    ],
  ];
  const windows = [-1, 1].flatMap((side) => [
    ...panes.map((a) => shell.region(a.map(([z, y]) => [z, y, side]))),
    // Roof eyebrow window over each front seat.
    shell.region(
      [
        [1.6, 0.15],
        [1.95, 0.15],
        [1.95, 0.6],
        [1.6, 0.62],
      ].map(([z, x]) => [z, side * shell.vAtX(z, x)]),
    ),
  ]);
  // Blue band along the lower side, one strip per skin bay so each piece stays convex.
  const bandZ = zs.filter((z) => z >= -1.65 && z <= 2.78),
    band = (z, side) => {
      const [, b] = shell.size(z);
      return [
        [z, b + 0.13, side],
        [z, b + 0.22, side],
      ];
    };
  const bands = [-1, 1].flatMap((side) =>
    bandZ.slice(1).map((z, i) => shell.region([...band(bandZ[i], side), ...band(z, side)])),
  );
  shell.build(
    d,
    white,
    [
      { poly: shell.region(screen), material: glass },
      ...windows.map((poly) => ({ poly, material: glass })),
      ...bands.map((poly) => ({ poly, material: blue })),
    ],
    zs,
    24,
  );
  sheet(
    d,
    Array.from({ length: 32 }, (_, j) => shell.at(-2, -0.5 + j / 32)),
    white,
    [0, 0, -1],
  );
  shell.strip(d, screen, 0.03, trim, false);
  outline(
    d,
    shell.trace(
      [
        [2.0, 0],
        [3.02, 0],
      ],
      false,
      0.014,
    ),
    0.022,
    white,
    false,
  );
  for (const poly of windows) shell.strip(d, poly, 0.03, trim, false);
  for (const side of [-1, 1]) {
    const q = (z, y, lift = 0) => shell.point(z, y, side, lift);
    for (const door of doors)
      shell.strip(d, shell.region(door.map(([z, y]) => [z, y, side])), 0.008, trim, false);
    // Handles at the doors' rear edges, hinges along their front edges.
    for (const z of [1.56, 0.58]) d.rod(q(z, 1.36, 0.008), q(z + 0.1, 1.36, 0.008), 0.009, metal);
    for (const y of [1.03, 1.83]) {
      d.box([0.016, 0.035, 0.034], q(2.0 + ((2.13 - y) / 1.29) * 0.62 - 0.036, y), metal);
      d.box([0.025, 0.035, 0.06], q(1.42, y), metal);
    }
    shell.strip(
      d,
      shell.region(
        [
          [-0.62, 0.89],
          [-1.49, 0.98],
          [-1.49, 1.58],
          [-0.62, 1.65],
        ].map(([z, y]) => [z, y, side]),
      ),
      0.008,
      trim,
      false,
    );
    d.rod(q(-1.1, 1.18, 0.008), q(-1.22, 1.18, 0.008), 0.01, metal);
    d.rod([side * 0.95, 0.48, 1.9], [side * 0.95, 0.48, -0.83], 0.035, white);
    for (const z of [0.7, -0.69]) {
      d.rod([side * 0.72, 0.69, z], [side * 0.95, 0.48, z], 0.026, metal);
      d.rod([side * 0.63, 0.68, z], [side * 1.09, 0.1, z], 0.04, white);
    }
    outline(
      d,
      [
        [side * 1.09, 0.23, 2.22],
        [side * 1.09, 0.08, 1.89],
        [side * 1.09, 0.05, 1.68],
        [side * 1.09, 0.05, -0.91],
      ],
      0.05,
      white,
      false,
    );
    for (let i = 0; i < 17; i++)
      d.add(new T.SphereGeometry(0.0035, 5, 3), metal, q(1.0 - i * 0.11, 0.94, 0.002));
    // Titles and registrations are livery lettering (liveries/aircraft/airbus-h125.mjs).
  }
  // Rounded Arriel cowling (superelliptic crown over upright sides), forward intake and rear
  // exhaust distinct from the cabin.
  // The side walls stop just under the roof skin, inside the cabin trim's 3 cm gap: down at `b`
  // they and the cowl's flat underside hung 8-11 cm into the cabin as a blue ceiling.
  const roofAt = (z, x) => shell.at(z, shell.vAtX(z, x))[1] - 0.012;
  const cowl = (z, w, b, t) => {
    const y = t - (t - b) * 0.6,
      base = Math.min(y, Math.max(b, roofAt(z, w)));
    return {
      z,
      points: [
        [-w, base],
        ...Array.from({ length: 11 }, (_, k) => {
          const a = ((k - 5) * Math.PI) / 10,
            s = Math.sin(a);
          return [
            w * Math.sign(s) * Math.pow(Math.abs(s), 2 / 3),
            y + (t - y) * Math.pow(Math.cos(a), 2 / 3),
          ];
        }),
        [w, base],
      ],
    };
  };
  // The fairing rises smoothly from the cabin roof (2.5 m at z 1.2) to a 2.77 m crest.
  loft(
    d,
    [
      cowl(1.55, 0.26, 2.24, 2.36),
      cowl(1.15, 0.41, 2.24, 2.54),
      cowl(0.6, 0.45, 2.2, 2.74),
      cowl(-0.6, 0.45, 2.1, 2.775),
      cowl(-1.15, 0.42, 2.0, 2.66),
      cowl(-1.55, 0.34, 1.93, 2.5),
      cowl(-1.95, 0.28, 1.85, 2.3),
    ],
    blue,
    // No underside: it lies inside the fuselage, under the roof.
    { skip: (_, j) => j === 12 },
  );
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      d.box([0.014, 0.11, 0.06], [side * 0.455, 2.5, -0.2 - i * 0.14], trim);
    d.rod([side * 0.29, 2.745, -0.1], [side * 0.29, 2.715, -0.9], 0.0025, metal);
  }
  d.box([0.28, 0.035, 0.2], [0, 2.655, 0.88], trim).rotation.x = 0.33;
  d.rod([0, 2.23, -1.49], [0, 2.28, -2.05], 0.14, metal);
  d.add(new T.CircleGeometry(0.115, 16).rotateY(Math.PI), trim, [0, 2.28, -2.06]);
  const boom = (z, w, y, h) => ({
    z,
    points: Array.from({ length: 12 }, (_, i) => [
      Math.sin((i * Math.PI) / 6) * w,
      y + Math.cos((i * Math.PI) / 6) * h,
    ]),
  });
  // Boom stations: level top near 2.04 m, keel rising from 1.13 m to 1.56 m at z -5.3.
  const boomStations = [
    [-1.8, 0.42, 1.58, 0.45],
    [-3.7, 0.31, 1.7, 0.34],
    [-5.3, 0.21, 1.79, 0.23],
    [-7.28, 0.05, 1.86, 0.06],
  ];
  loft(
    d,
    boomStations.map((q) => boom(...q)),
    blue,
  );
  for (const z of [-2.1, -3.1, -4.1, -5.1, -6.1]) {
    const k = boomStations.findIndex((q, i) => z <= q[0] && z >= boomStations[i + 1][0]),
      a = boomStations[k],
      b = boomStations[k + 1],
      u = (a[0] - z) / (a[0] - b[0]);
    outline(
      d,
      boom(z, ...[1, 2, 3].map((n) => a[n] * (1 - u) + b[n] * u)).points.map((p) => [...p, z]),
      0.0025,
      metal,
    );
  }
  const fin = [
    [-0.03, 1.85, -6.3],
    [-0.03, 3.24, -7.32],
    [-0.03, 3.24, -7.6],
    [-0.03, 1.82, -6.99],
    [-0.03, 1.05, -7.12],
    [-0.03, 1.08, -6.75],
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
      [0, 1.11, -6.83],
      [0, 0.8, -7.3],
      [0, 0.75, -7.65],
    ],
    0.015,
    metal,
    false,
  );
  for (const side of [-1, 1]) {
    wing(
      d,
      [
        [side * 0.12, 1.74, -4.73, -5.22],
        [side * 1.265, 1.74, -4.73, -5.22],
      ],
      white,
      0.04,
    );
    d.box([0.03, 0.025, 0.05], [side * 1.265, 1.76, -4.75], side < 0 ? d.green : d.red);
  }
  d.rod([0, 2.312, 1.55], [0, 2.82, 1.2], 0.009, trim);
  d.rod([0, 1.55, -3.2], [0, 1.15, -3.55], 0.007, trim);
  d.box([0.04, 0.05, 0.05], [0, 3.27, -7.33], d.red);
  const mast = group(root, 'H125-mast', [0, 3.16, 0]);
  mast.rotation.x = (2 * Math.PI) / 180;
  const md = detailKit(mast, 'H125-mast');
  md.rod([0, -0.48, 0], [0, 0.02, 0], 0.055, metal);
  md.ring(0.16, 0.025, [0, -0.26, 0], metal, 'y');
  // The swashplate is a plate on the mast with that ring as its rim; the bare ring hung round
  // the mast without touching it.
  md.add(new T.CylinderGeometry(0.148, 0.148, 0.03, 16), metal, [0, -0.26, 0]);
  md.finish();
  const rotor = group(mast, 'main-rotor'),
    rd = detailKit(rotor, 'H125-starflex');
  rd.add(new T.SphereGeometry(1, 18, 8).scale(0.29, 0.1, 0.29), white, [0, 0.07, 0]);
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + (i * Math.PI * 2) / 3,
      c = Math.cos(a),
      sn = Math.sin(a);
    rd.rod([c * 0.1, -0.02, sn * 0.1], [c * 0.55, -0.02, sn * 0.55], 0.045, metal);
    rd.rod([c * 0.16, -0.28, sn * 0.16], [c * 0.43, 0, sn * 0.43], 0.015, metal);
    const g = group(rotor, `H125-blade-${i}`),
      dd = detailKit(g, 'blade');
    g.rotation.y = -a;
    wing(
      dd,
      [
        [0.45, 0, 0.15, -0.16],
        [0.8, 0, 0.17, -0.17],
        [5.345, 0.03, 0.17, -0.17],
      ],
      trim,
      0.025,
    );
    dd.box([0.13, 0.008, 0.34], [5.26, 0.04, 0], white);
    dd.finish();
  }
  rd.finish();
  const tr = group(root, 'tail-rotor', [-0.17, 1.93, -6.27]),
    td = detailKit(tr, 'H125-tail');
  td.rod([0.15, 0, 0], [-0.07, 0, 0], 0.034, metal);
  // The blade pair's spar crosses the hub and carries both blade roots, which used to start
  // 5 cm clear of the shaft with nothing between.
  td.box([0.032, 0.21, 0.07], [-0.03, 0, 0], metal);
  for (const side of [-1, 1]) {
    td.box([0.022, 0.85, 0.16], [-0.03, side * 0.505, 0], trim);
    td.box([0.025, 0.12, 0.16], [-0.03, side * 0.87, 0], white);
  }
  td.finish();
  d.finish();
  const interior = cockpit(root, { trim, metal }, shell, screen, windows);
  cleanGeometry(root);
  return {
    root,
    frame: h125Frame(),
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
function cockpit(root, m, shell, screen, windows) {
  const cabin = group(root, 'cockpit'),
    bindings = [],
    parts = partPalette(),
    face = mat('H125-panel', '#3b4145'),
    seat = mat('H125-seats', '#454c50', { roughness: 0.9 }),
    welt = mat('H125-seat-edge', '#343a3d', { roughness: 0.9 }),
    bucket = mat('H125-seat-shell', '#6a7073', { roughness: 0.7 }),
    belt = mat('H125-belts', '#8a8f8f', { roughness: 0.95 }),
    lining = mat('H125-cabin-lining', '#989b97', { roughness: 0.9 }),
    ceiling = mat('H125-headliner', '#aeaea7', { roughness: 0.95 }),
    footwell = mat('H125-footwell', '#2e3437', { roughness: 0.92 }),
    carpet = mat('H125-floor', '#353b3e', { roughness: 0.97 }),
    // The board's face, looking aft, and the crew's point of view the trim faces.
    z = 2.06,
    middle = [0, 1.75, 1.3];
  root.userData.cabinLining = {
    frame: '#989b97',
    ceiling: '#aeaea7',
    wall: '#989b97',
    floor: '#353b3e',
  };
  const wall = (zz, y) => Math.abs(shell.at(zz, shell.vAt(zz, y, 1))[0]);

  // Cabin trim 3 cm inside the skin, open at every window: light gray walls, posts and roof (the
  // AS350 360-degree cabin and F-HGRU photographs); the nose under the windscreen is dark.
  let d = detailKit(cabin, 'H125-lining');
  shell.build(
    d,
    lining,
    [
      ...[shell.region(screen), ...windows].map((poly) => ({ poly, material: null })),
      ...[-1, 1].map((side) => ({
        poly: shell.region([
          [2.06, 1.42, side],
          [3.5, 1.42, side],
          [2.06, 0.5 * side],
          [3.5, 0.5 * side],
        ]),
        material: footwell,
      })),
      {
        poly: [
          [2.3, -0.12],
          [3.5, -0.12],
          [3.5, 0.12],
          [2.3, 0.12],
        ],
        material: footwell,
      },
      {
        poly: [
          [-1.2, -0.155],
          [2.02, -0.155],
          [2.02, 0.155],
          [-1.2, 0.155],
        ],
        material: ceiling,
      },
    ],
    shell.samples(0.35).filter((zz) => zz > -1.05),
    16,
    0.03,
  );
  // Moulded frames round every opening; the windscreen's run is gray at its posts and header and
  // dark along its sill.
  for (const [i, poly] of windows.entries())
    shellTrim(d, shell, poly, i % 5 === 3 ? footwell : lining, {
      eye: middle,
      width: 0.022,
      raise: 0.018,
    });
  {
    const [a, b, c, e, f, g, h, i] = screen,
      centre = [0, 1.75, 2.45];
    shellTrim(d, shell, [c, e, f, g], lining, { open: true, eye: middle, centre, width: 0.02 });
    shellTrim(d, shell, [g, h, i, a, b, c], footwell, {
      open: true,
      eye: middle,
      centre,
      width: 0.05,
    });
  }
  postTrim(
    d,
    Array.from({ length: 11 }, (_, i) => shell.at(1.99 + (1.05 * i) / 10, 0)),
    middle,
    face,
    { width: 0.056, depth: 0.03 },
  );
  // A cover over the foot of each front post, where the frames of three windows meet.
  for (const side of [-1, 1])
    shell.strip(
      d,
      [
        [2.25, 1.44],
        [2.2, 1.395],
        [2.25, 1.335],
      ].map(([zz, y]) => [zz, shell.vAt(zz, y, side)]),
      0.05,
      footwell,
      true,
      false,
      0.004,
      -0.036,
    );
  // Rear cabin bulkhead behind the bench: the cabin used to open straight into the baggage
  // bay, the boom root and the cowling.
  sheet(
    d,
    Array.from({ length: 32 }, (_, j) => {
      const p = shell.at(-0.99, -0.5 + j / 32),
        n = shell.normal(-0.99, -0.5 + j / 32);
      return [p[0] - n[0] * 0.03, p[1] - n[1] * 0.03, -0.99];
    }),
    lining,
    [0, 0, 1],
  );
  d.finish();

  // Cabin deck trimmed to the rounded lower corners of the shell, forward to the chin windows.
  d = detailKit(cabin, 'H125-floor');
  const deck = 0.7175;
  fittedFloor(
    d,
    [-0.5, 0, 0.5, 1, 1.5, 2, 2.2, 2.4].map((zz) => ({
      z: zz,
      points: Array.from({ length: 32 }, (_, j) => shell.at(zz, -0.5 + j / 32).slice(0, 2)),
    })),
    carpet,
    { y: deck, front: 2.36, back: -0.45, width: 1.66, thickness: 0.035 },
  );
  fittedFloor(
    d,
    [-1.3, -1.1, -0.9, -0.7, -0.5, -0.3, -0.1].map((zz) => ({
      z: zz,
      points: Array.from({ length: 32 }, (_, j) => shell.at(zz, -0.5 + j / 32).slice(0, 2)),
    })),
    carpet,
    { y: 0.92, front: -0.28, back: -1.0, width: 1.55, thickness: 0.04 },
  );
  quad(
    d,
    [0.76, deck, -0.281],
    [-0.76, deck, -0.281],
    [-0.76, 0.9, -0.281],
    [0.76, 0.9, -0.281],
    lining,
    [0, 0, 1],
  );
  const hide = { cushion: seat, trim: welt, shell: bucket, strap: belt };
  for (const side of [-1, 1]) {
    crewSeat(d, 'bench', {
      places: 1,
      at: [side * 0.42, 1.09, 1.28],
      floor: 1.09 - deck,
      width: 0.46,
      back: 0.6,
      palette: hide,
    });
    // Seat rails.
    for (const x of [0.27, 0.57])
      d.box([0.03, 0.018, 0.72], [side * x, deck + 0.009, 1.42], m.metal);
    for (const x of [0.29, 0.55])
      treadPlate(
        d,
        [
          [side * x - 0.055, 1.82],
          [side * x + 0.055, 1.82],
          [side * x + 0.055, 2.1],
          [side * x - 0.055, 2.1],
        ],
        deck,
        welt,
        m.trim,
      );
  }
  crewSeat(d, 'bench', {
    at: [0, 1.13, -0.78],
    places: 4,
    width: 0.355,
    back: 0.6,
    floor: 0.21,
    headrest: false,
    palette: hide,
  });
  d.finish();

  // The board from the F-HGRU cockpit photograph, `at` in metres from the engine display's
  // centreline and the board's foot.
  d = detailKit(cabin, 'H125-instrument-panel');
  const foot = 1.2,
    X0 = -0.06,
    at = (x, y, dz = 0) => [X0 + x, foot + y, z + dz],
    board = [
      [0.6, 0],
      [0.625, 0.01],
      [0.63, 0.035],
      [0.625, 0.17],
      [0.6, 0.245],
      [0.545, 0.305],
      [0.46, 0.345],
      [0.33, 0.37],
      [0.12, 0.386],
      [-0.12, 0.386],
      [-0.33, 0.374],
      [-0.45, 0.35],
      [-0.52, 0.31],
      [-0.555, 0.245],
      [-0.566, 0.17],
      [-0.566, 0.03],
      [-0.55, 0],
    ].map(([x, y]) => [x, foot + y]);
  // The hood stands furthest out over the middle and reaches down the board's shoulders.
  instrumentCase(d, {
    outline: board,
    z,
    deep: 0.2,
    back: 0.9,
    thickness: 0.018,
    face,
    hood: m.trim,
    over: (_x, y) => 0.006 + 0.1 * smoothstep(foot + 0.14, foot + 0.27, y),
  });
  // Its foot is a rolled edge right across.
  d.add(bar([0.6, foot, z - 0.006], [-0.55, foot, z - 0.006], 0.011, 8), m.trim);
  // The engine display: two pictures one over the other in a tall case with keys down the side.
  d.add(place(roundedBox([0.168, 0.262, 0.024], 0.006, 1, 2), at(0, 0.215, 0.002)), m.trim);
  avionicsUnit(cabin, 'H125-gtn650', 'gtn650', { at: at(0, 0.044, -0.004), depth: 0.022 });
  for (const [i, [y, page, title]] of [
    [0.273, 'engine', 'VEMD'],
    [0.164, 'text', 'VEHICLE'],
  ].entries())
    glassScreen(cabin, `H125-vemd-${i}`, {
      at: at(0.012, y, -0.0115),
      size: [0.106, 0.084],
      page,
      title,
      ...(i ? { lines: ['BATT 28.2 V', 'GENE 86 A', 'OAT 14 C', 'FUEL 62 %', 'ENDUR 1:55'] } : {}),
      style: 'airbus',
      engine: 'turboshaft',
      bezel: {
        around: { left: 0.012, right: 0.034, top: 0.009, bottom: 0.009 },
        depth: 0.007,
        colour: '#202427',
        keyColour: '#4a5154',
        buttons: Array.from({ length: i ? 5 : 4 }, (_, j) => [
          0.07,
          0.03 - j * 0.017,
          0.014,
          0.0095,
        ]),
      },
    });
  const ins = instrumentGeometry(cabin, 'H125', { flange: false }),
    signals = heliSignals('H125', ins.derived),
    dials = heliDials(ins, signals),
    big = 0.041;
  // In front of the pilot: airspeed, standby horizon and altimeter over rotor speed, the
  // horizontal situation and vertical speed.
  dials.airspeed('airspeed', at(-0.165, 0.205, -0.004), big, { max: 160, vne: 155 });
  glassScreen(cabin, 'H125-standby', {
    at: at(-0.262, 0.2, -0.006),
    size: [0.062, 0.06],
    page: 'standby',
    style: 'airbus',
    bezel: { width: 0.011, depth: 0.014, colour: '#17191b', knobs: [[-0.03, -0.036, 0.0055]] },
  });
  ins.altimeter('altimeter', at(-0.36, 0.205, -0.004), big, signals.feet);
  dials.dualTach('rotor-speed', at(-0.165, 0.1, -0.004), big, {
    caption: 'NR / NF %',
    rotor: [80, 107],
  });
  ins.directional('situation', at(-0.262, 0.092, -0.004), big, signals.trueHeading, { cdi: true });
  dials.climb('climb', at(-0.36, 0.1, -0.004), big, { max: 3 });
  dials.torque('torque', at(-0.183, 0.301, -0.004), 0.029, { caption: 'TRQ %' });
  switchPanel(cabin, 'H125-emergency-switch', {
    at: at(-0.119, 0.305, -0.003),
    size: [0.036, 0.062],
    rows: [['G EMER SW']],
    colour: '#3b4145',
    screws: false,
    depth: 0.003,
    detail: 0.5,
  });
  switchPanel(cabin, 'H125-cautions', {
    at: at(-0.297, 0.297, -0.004),
    size: [0.135, 0.058],
    rows: [
      ['!FIRE', '!MGB.P', '!ENG.P', '!GOV', 'BATT', 'GENE', 'PITOT'],
      ['HYD', 'MGB.T', 'MGB.CH', 'TGB.CH', 'ENG.CH', 'FUEL', 'FUEL.P'],
      ['DOORS', 'HORN', 'LIMIT', 'FUEL.F', 'BATT.T', 'SERVO', 'TWT'],
    ].map((row) => row.map((text) => `A ${text}`)),
    colour: '#1b2022',
    detail: 0.65,
    depth: 0.004,
  });
  placard(cabin, 'H125-registration-plate', at(-0.297, 0.341, -0.0015), 0.05, 0.014, {
    face: '#15181a',
    ink: '#dfe0d6',
    lines: [['VFR DAY - NIGHT', 5, 0]],
  });
  switchPanel(cabin, 'H125-panel-lights', {
    at: at(0.0, 0.363, -0.003),
    size: [0.12, 0.026],
    rows: [['k NIGHT', 'k SYST', 'k INST']],
    colour: '#3b4145',
    screws: false,
    depth: 0.002,
    detail: 0.5,
  });
  // The left of the board: locator beacon, clock, VOR indicator, a tactical radio over its
  // control head, and a stowage tray's cover on the passenger's side.
  switchPanel(cabin, 'H125-elt', {
    at: at(0.262, 0.305, -0.003),
    size: [0.036, 0.062],
    rows: [['P ELT'], ['G ARM']],
    weights: [0.4, 1.6],
    colour: '#1b2022',
    screws: false,
    depth: 0.003,
    detail: 0.5,
  });
  ins.clock('clock', at(0.193, 0.3, -0.004), 0.029, 10.4);
  ins.navigation('vor', at(0.19, 0.207, -0.004), big, 'VOR LOC');
  avionicsUnit(cabin, 'H125-fm-radio', 'tuner', {
    at: at(0.19, 0.122, -0.004),
    size: [0.15, 0.05],
    style: 'mono',
    lines: ['FM 158.375 CH 12'],
    depth: 0.03,
  });
  avionicsUnit(cabin, 'H125-tracker', 'navcom', {
    at: at(0.19, 0.05, -0.004),
    lines: ['TX OK  GPS OK  MSG 0'],
  });
  placard(cabin, 'H125-stowage', at(0.455, 0.13, -0.0015), 0.24, 0.16, {
    face: '#33383c',
    ink: '#1b1f21',
    detail: 0.2,
    art: '<rect x="-20" y="-62" width="40" height="9" rx="3" fill="#6d7478"/>',
  });
  for (const [x, y] of [
    [-0.54, 0.02],
    [-0.54, 0.2],
    [-0.1, 0.02],
    [0.1, 0.02],
    [0.3, 0.02],
    [0.3, 0.33],
    [0.6, 0.02],
    [0.6, 0.2],
    [-0.41, 0.33],
  ])
    d.add(new T.CircleGeometry(0.0032, 8).rotateY(Math.PI), m.metal, at(x, y, -0.002));
  // Switch strip outboard of the board beside the pilot (F-HGRU): a pale plate with its toggles
  // and, at the foot, the red flip guard over the engine master switch.
  const strip = [-0.66, 1.325, z - 0.01];
  switchPanel(cabin, 'H125-pilot-switches', {
    at: strip,
    size: [0.044, 0.23],
    rows: [['T PITOT'], ['T HYD TEST'], ['T HORN'], ['P FUEL'], ['-']],
    weights: [1, 1, 1, 0.35, 1],
    colour: '#a9aca8',
    ink: '#14191a',
    depth: 0.02,
    detail: 0.4,
  });
  d.add(bar([-0.6, 1.24, z + 0.012], [-0.67, 1.24, z + 0.012], 0.01, 8), m.trim);
  d.add(bar([-0.6, 1.41, z + 0.012], [-0.67, 1.41, z + 0.012], 0.01, 8), m.trim);
  const { d: fuel } = authoredControl(
    cabin,
    'H125-fuel-shutoff',
    [strip[0], 1.243, strip[2] - 0.001],
    [0, 0, 0],
    {
      // The guard flips up with the switch: on is up, as for every guarded station.
      action: 'engine',
      motion: { property: 'rotation', axis: 'x', scale: 0.5, offset: -0.5 },
    },
  );
  engineMasterGeometry(fuel, { style: 'guarded' });
  fuel.finish();
  d.finish();

  // The console: steep under the board with the audio panel, then a long slope of push-button
  // rows and radios down to the floor between the seats.
  d = detailKit(cabin, 'H125-console');
  const cx = X0 + 0.02,
    knee = [1.95, 1.115],
    end = [1.52, 0.9];
  consoleBlock(d, {
    profile: [
      [1.5, deck - 0.01],
      end,
      knee,
      [2.02, 1.2],
      [2.2, 1.2],
      [2.24, 0.95],
      [2.24, deck - 0.01],
    ],
    x: cx,
    width: 0.25,
    bevel: 0.009,
    material: face,
  });
  const steep = group(cabin, 'H125-console-head', [cx, 1.158, 1.983]);
  steep.rotation.x = Math.atan2(2.02 - knee[0], 1.2 - knee[1]);
  avionicsUnit(steep, 'H125-audio', 'audio', { at: [0.015, -0.004, -0.004], colour: '#14171a' });
  const slope = group(cabin, 'H125-console-slope', [cx, knee[1], knee[0]]);
  slope.rotation.x = Math.atan2(knee[0] - end[0], knee[1] - end[1]);
  const keys = [
    ['BAT', 'GENE', 'FUEL P', 'HORN', 'PITOT', 'AVION'],
    ['POS', 'A/COL', 'INST', 'STROBE', 'CAB', 'LDG LT'],
    ['HYD', 'WIPER', 'DEMIST', 'HEAT', 'HOIST', 'SLING'],
  ];
  switchPanel(slope, 'H125-push-buttons', {
    at: [0, -0.075, -0.004],
    size: [0.225, 0.115],
    rows: keys.map((row) => row.map((text) => `B ${text}`)),
    detail: 0.45,
  });
  avionicsUnit(slope, 'H125-navcom', 'navcom', { at: [0, -0.17, -0.004] });
  avionicsUnit(slope, 'H125-transponder', 'transponder', { at: [0, -0.222, -0.004] });
  switchPanel(slope, 'H125-breakers', {
    at: [0, -0.35, -0.004],
    size: [0.225, 0.19],
    title: 'CIRCUIT BREAKERS',
    rows: breakers(['BUS 1', 'BUS 2', 'BATT', 'AVION'], 7, [
      'VEMD',
      'GOV',
      'TRQ',
      'HYD',
      'FUEL',
      'LTS',
      'COM',
      'NAV',
      'ICS',
    ]),
    detail: 0.3,
  });
  d.finish();

  for (const side of [-1, 1]) {
    const x = side * 0.42;
    // The cyclic rises from its floor boot, cranks back toward the seat and carries the
    // helicopter grip (trim beeper, release and radio switches) at lap height.
    crewControl(cabin, bindings, 'cyclic', `H125-cyclic-${side}`, [x, 0.72, 1.72], (kit) => {
      addParts(kit, [
        [
          kit.dark,
          tube(
            [
              [0, 0.04, 0],
              [0, 0.24, 0],
              [0, 0.3, -0.06],
              [0, 0.37, -0.165],
              [0, 0.42, -0.198],
              [0, 0.5, -0.205],
            ],
            0.0135,
            12,
          ),
        ],
        [
          m.trim,
          lathe(
            [
              [0, 0],
              [0.045, 0],
              [0.043, 0.012],
              [0.032, 0.02],
              [0.03, 0.032],
              [0.021, 0.044],
              [0.018, 0.06],
              [0, 0.06],
            ],
            16,
            28,
          ),
        ],
      ]);
      stickGeometry(posedKit(kit, [0, 0.5, -0.205]), {
        style: 'cyclic',
        height: 0.035,
        boot: false,
        shaft: 0.0135,
      });
    });
    crewControl(
      cabin,
      bindings,
      'collective',
      `H125-collective-${side}`,
      [x + 0.29, 0.86, 1.08],
      (kit) =>
        turbineCollective(posedKit(kit, [0, 0, 0], [Math.atan2(0.42, 0.14), 0, 0]), {
          head: 'h125',
          length: 0.47,
          side: -1,
        }),
    );
    footPedals(cabin, bindings, (k) => `H125-pedal-${side}-${k}`, [x, 0.9, 2.17], 0.11, {
      tubular: { drop: 0.15, steel: m.trim, rubber: parts.tread, bar: 0.125 },
    });
  }
  d = detailKit(cabin, 'H125-pedal-housings');
  for (const side of [-1, 1])
    d.add(
      place(roundedBox([0.13, 0.05, 0.16], 0.01, 1, 2), [side * 0.42, deck + 0.022, 2.21]),
      m.trim,
    );
  // The brackets the collectives hinge in, on the floor either side.
  for (const side of [-1, 1]) collectiveMount(d, [side * 0.42 + 0.29, 0.86, 1.08], deck, m.metal);
  d.finish();

  // Door fittings on the rail between the two front windows and the pocket under them.
  d = detailKit(cabin, 'cockpit-side-trim');
  for (const side of [-1, 1])
    doorFittings(d, {
      side,
      wall,
      inset: 0.034,
      pull: [
        [1.95, 1.35],
        [1.75, 1.35],
      ],
      latch: [1.61, 1.3, -0.07],
      pocket: [2.14, 1.64, 0.79, 0.94],
      metal: m.metal,
      dark: m.trim,
      material: welt,
      handle: d.red,
    });
  d.finish();

  // Roof console: lights and vents, with the rotor brake lever hanging from it.
  d = detailKit(cabin, 'H125-overhead');
  overheadPanel(cabin, d, 'H125-overhead-panel', {
    at: [0, 2.2, 1.1],
    size: [0.2, 0.42],
    drop: 0.075,
    box: m.trim,
    rows: [
      ['k DOME', 'k MAP LT', 'k INST LT'],
      ['T CAB LT', 'T FAN', 'T DEMIST'],
      ['P ROTOR BRAKE'],
    ],
    weights: [1, 1, 0.5],
    detail: 0.34,
  });
  addParts(d, [
    [
      m.metal,
      tube(
        [
          [-0.06, 2.195, 1.0],
          [-0.06, 2.15, 1.05],
          [-0.06, 2.075, 1.13],
        ],
        0.007,
        10,
      ),
    ],
    [d.red, place(roundedBox([0.06, 0.022, 0.026], 0.008), [-0.06, 2.065, 1.14], [0.7, 0, 0])],
  ]);
  d.finish();
  whiskyCompass(cabin, 'H125', ins, {
    at: [-0.02, 1.92, 2.17],
    size: 0.028,
    mount: [0, 2.062, 2.249],
    source: signals.trueHeading,
  });
  return {
    nodes: ['cockpit'],
    bindings: [...ins.bindings, ...bindings],
    derived: ins.derived,
  };
}
