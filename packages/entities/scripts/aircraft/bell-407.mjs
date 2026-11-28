/** Bell 407GX, standard low gear: Bell 2013 specifications pp8/10 and EASA OEB
 * 2012 pp10–12, with Waerfelu's CC BY 3.0 GX cockpit photo. Meter landmarks.
 * This is its own seven-seat shell, glazing, rotor head, stabilizer and glass panel.
 */

import { aircraftPanelTools as panelTools } from '../vehicle-interiors.mjs';
import { bellCollective, bellCyclic, bellNose, through } from './bell-206.mjs';
import { partPalette, pedalGeometry, switchGeometry } from './cockpit-parts.mjs';
import { glassDisplay } from './glass-display.mjs';
import { skinBacking } from './huey.mjs';
import {
  beveledBox,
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
  const measured = [
    [2.06, 0.69, 0.47, 1.8],
    [1.65, 0.735, 0.4, 1.76],
    [0.55, 0.75, 0.41, 1.78],
    [-0.7, 0.75, 0.41, 1.73],
    [-1.9, 0.6, 0.58, 1.78],
    [-2.9, 0.22, 1.37, 1.86],
  ];
  const sections = measured.map(([z, w, b, t]) => {
    const upper = t - Math.min(0.12, (t - b) * 0.22),
      lower = b + Math.min(0.16, (t - b) * 0.22);
    return {
      z,
      points: [
        [0, t],
        [w * 0.78, t - 0.015],
        [w, upper],
        [w, lower],
        [w * 0.73, b],
        [-w * 0.73, b],
        [-w, lower],
        [-w, upper],
        [-w * 0.78, t - 0.015],
      ],
    };
  });
  const p = (i, j) => [...sections[i].points[j], sections[i].z];
  loft(d, sections, white, {
    caps: false,
    skip: (i, j) => (i === 0 && ![3, 4, 5].includes(j)) || (i < 4 && [2, 6].includes(j)),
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
    roof: [
      [0, 1.76, 1.65],
      [0.3, 1.755, 1.65],
      [0.573, 1.745, 1.65],
      [0.735, 1.64, 1.65],
    ],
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
    rear: [
      [0.696, 0.82, 2],
      [0.69, 0.63, 2.06],
      [0.504, 0.47, 2.06],
      [0, 0.47, 2.06],
    ],
    chin: [2, 9, 1, 5],
    bulge: 0.025,
  };
  bellNose(d, nose, { glass, upper: red, lower: white, frame: trim });
  d.rod([0, 0.8, 3.09], [0, 0.8, 3.28], 0.008, metal);
  for (const side of [-1, 1]) {
    const sx = (z) => {
      const i = measured.findIndex(
        (q, i) => i < measured.length - 1 && z <= q[0] && z >= measured[i + 1][0],
      );
      if (i < 0) return side * 0.75;
      const a = measured[i],
        b = measured[i + 1],
        u = (a[0] - z) / (a[0] - b[0]);
      return side * (a[1] * (1 - u) + b[1] * u);
    };
    const q = (z, y) => [sx(z), y, z],
      j = side > 0 ? 2 : 7,
      k = side > 0 ? 3 : 6;
    const contours = [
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
    const holes = contours.map((a) => a.map(([z, y]) => q(z, y)));
    // The glazed wall ends at the frame behind the last window and the tapering bay aft of it
    // is its own flat panel. As one sheet, triangles ran from the window corners to the aft
    // frame and cut up to 3 cm inside the taper, so the baggage hatch handle stood clear of it.
    // It also ends at the beltline (0.82 m), with the strip the cream band covers as panels of
    // their own: triangles running from the sill up to the window frames sat mostly behind the
    // band, were taken as covered by it and left unlined, and showed wine red inside the cabin
    // between the band and each window.
    const sill = (i) => [p(i, k)[0], 0.82, p(i, k)[2]],
      doorPost = [nose.rear[0], ...nose.post.slice(0, -1)].map(([x, y, z]) => [x * side, y, z]);
    sheet(
      d,
      [p(1, j), p(2, j), p(3, j), sill(3), sill(2), sill(1), ...doorPost],
      red,
      [side, 0, 0],
      holes,
    );
    quad(d, sill(1), p(1, k), p(0, k), doorPost[0], red, [side, 0, 0]);
    for (const i of [1, 2]) quad(d, sill(i), sill(i + 1), p(i + 1, k), p(i, k), red, [side, 0, 0]);
    quad(d, p(3, j), p(4, j), p(4, k), p(3, k), red, [side, 0, 0]);
    for (const hole of holes) {
      sheet(d, hole, glass, [side, 0, 0]);
      outline(d, hole, 0.015, trim);
    }
    for (const door of [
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
    ])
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
    for (let i = 0; i < 4; i++) {
      const a = p(i, k),
        b = p(i + 1, k),
        wa = a[0] * 1.004,
        wb = b[0] * 1.004,
        top = i === 0 ? nose.rear[0][2] : a[2];
      quad(d, [wa, a[1], a[2]], [wb, b[1], b[2]], [wb, 0.82, b[2]], [wa, 0.82, top], white, [
        side,
        0,
        0,
      ]);
      d.rod([wa, 0.827, top], [wb, 0.827, b[2]], 0.006, gold);
    }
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
    const hatch = [
      [side * 0.72, 0.7, -0.91],
      [side * 0.62, 0.8, -1.74],
      [side * 0.62, 1.3, -1.74],
      [side * 0.72, 1.22, -0.91],
    ];
    outline(d, hatch, 0.005, trim);
    // The hatch handle lies along the tapering wall, standing on it as the door handles do.
    d.rod(
      [sx(-1.0) + side * 0.013, 0.92, -1.0],
      [sx(-1.1) + side * 0.013, 0.92, -1.1],
      0.013,
      metal,
    );
    // Titles and registrations are livery lettering (liveries/aircraft/bell-407.mjs).
  }
  // The doghouse crown is a rounded hump (407GX front photos), not a chamfered box.
  const engine = (z, w, b, t) => {
    const shoulder = Math.max(b + (t - b) * 0.3, t - 0.2),
      crown = Array.from({ length: 5 }, (_, k) => {
        const a = (k * Math.PI) / 8;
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
      engine(1.45, 0.18, 1.77, 1.78),
      engine(1.17, 0.27, 1.775, 2.07),
      engine(0.9, 0.33, 1.78, 2.23),
      engine(0.57, 0.37, 1.785, 2.35),
      engine(-0.66, 0.41, 1.74, 2.35),
      engine(-0.72, 0.41, 1.74, 2.28),
      engine(-1.7, 0.37, 1.775, 2.17),
      engine(-2.57, 0.29, 1.78, 2.07),
      engine(-2.8, 0.24, 1.82, 1.92),
      engine(-2.9, 0.22, 1.86, 1.88),
    ],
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
    points: Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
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
    panel = mat('407-panel', '#c0bdb0'),
    seat = mat('407-upholstery', '#b3a58b', { roughness: 0.92 }),
    belt = mat('407-belts', '#5b6263'),
    bindings = [],
    parts = partPalette();
  // Line the painted skin inside the cabin: the nose round the footwells and chin windows and the
  // walls round the doors in dark gray trim, the roof in a warm headliner. Without it the
  // double-sided wine and cream paint showed round the panel, in the footwells and on the doors.
  {
    const lining = mat('407-cabin-trim', '#3c4143', { roughness: 0.9 }),
      headliner = mat('407-headliner', '#aaa595', { roughness: 0.95 }),
      ld = detailKit(cabin, '407-lining');
    skinBacking(ld, root, {
      materials: [m.red, m.white],
      inside: ([x, y, z]) =>
        Math.abs(x) < 0.78 &&
        z > -1.62 &&
        y < 1.82 &&
        (y < 1.02 || (z > 1.9 && y < 1.2 && Math.abs(x) > 0.03)
          ? z < 3.15
          : Math.abs(x) > 0.55
            ? z < 2.06
            : z < 1.6 && y > 1.66),
      lining: ([x, y]) => (y > 1.66 && Math.abs(x) < 0.6 ? headliner : lining),
      toward: ([, y, z]) => (z > 1.95 ? [0, 0.86, 1.75] : [0, y > 1.5 ? 1.15 : 1.1, z]),
    });
    ld.finish();
  }
  // The face is authored at 1.6 times life size. At 0.62 each display case is 0.295 m wide against
  // the real GDU's 0.30 m, and the standby dials are 3.125 in, for a panel 0.74 m wide and 0.45 m
  // tall, its top 0.23 m below the eye. The 407 cabin sits 0.3 m further forward of the mast than
  // the 206's, so the seats, controls and panel stand that much forward of the 206's stations.
  const faceGroup = group(cabin, '407-instrument-panel', [0, 0.3194, 0.9464]);
  faceGroup.scale.setScalar(0.62);
  const d = detailKit(cabin, '407-cockpit'),
    fk = detailKit(faceGroup, '407-panel'),
    tools = panelTools(fk),
    z = 1.78;
  d.box([1.22, 0.035, 2.2], [0, 0.5, 0.55], m.trim);
  d.box([0.84, 0.03, 0.5], [0, 0.56, 1.9], m.trim);
  d.box([1.1, 0.035, 1.02], [0, 0.64, -1.06], m.trim);
  const face = [
    [-0.59, 1.5, z],
    [-0.24, 1.5, z],
    [-0.13, 1.63, z],
    [0.34, 1.63, z],
    [0.54, 1.53, z],
    [0.61, 1.42, z],
    [0.61, 0.9, z],
    [-0.22, 0.9, z],
    [-0.33, 1.0, z],
    [-0.59, 1.0, z],
  ];
  sheet(fk, face, panel, [0, 0, -1]);
  sheet(
    fk,
    face.map(([x, y]) => [x, y, z + 0.16]),
    m.trim,
    [0, 0, 1],
  );
  for (let i = 0; i < face.length; i++) {
    const a = face[i],
      b = face[(i + 1) % face.length];
    quad(fk, a, b, [b[0], b[1], z + 0.16], [a[0], a[1], z + 0.16], m.trim, [0, 1, 0]);
  }
  outline(fk, face.slice(0, 6), 0.024, m.trim, false);
  // Two GX displays: navigation on the left, pilot flight display on the right.
  for (const x of [-0.29, 0.29]) {
    glassDisplay(fk, x, 1.23, z - 0.012, 0.43, 0.29, x < 0 ? 'attitude' : 'map');
    for (const edge of [-1, 1]) {
      for (let i = 0; i < 5; i++)
        fk.box([0.013, 0.012, 0.01], [x + edge * 0.245, 1.31 - i * 0.047, z - 0.025], m.trim);
      for (const y of [1.36, 1.08]) {
        fk.add(new T.CylinderGeometry(0.018, 0.018, 0.025, 10).rotateX(Math.PI / 2), m.trim, [
          x + edge * 0.245,
          y,
          z - 0.036,
        ]);
      }
    }
    for (let i = 0; i < 9; i++)
      fk.box([0.028, 0.009, 0.012], [x + (i - 4) * 0.045, 1.025, z - 0.028], m.trim);
  }
  const h = group(faceGroup, '407-flight-horizon', [-0.29, 1.21, z - 0.028]),
    hd = detailKit(h, '407-flight-horizon');
  hd.box([0.19, 0.003, 0.002], [0, 0, 0], hd.amber);
  hd.box([0.003, 0.05, 0.002], [0, -0.015, 0], hd.amber);
  hd.finish();
  bindings.push(
    { node: h.name, source: 'roll', property: 'rotation', axis: 'z', scale: -1 },
    {
      node: h.name,
      source: 'pitch',
      property: 'position',
      axis: 'y',
      scale: -0.09,
      min: -0.065,
      max: 0.065,
    },
  );
  for (const [x, source] of [
    [0.13, 'airspeed'],
    [-0.046, 'altitude'],
  ]) {
    tools.gauge(x, 1.52, z - 0.012, 0.066);
    const n = group(faceGroup, `407-standby-${source}`, [x, 1.52, z - 0.028]),
      nd = detailKit(n, '407-standby');
    nd.rod([0, -0.012, 0], [0, 0.05, 0], 0.002, nd.ivory);
    nd.finish();
    bindings.push({
      node: n.name,
      source,
      property: 'rotation',
      axis: 'z',
      scale: source === 'airspeed' ? 0.045 : 0.0206,
      offset: -1.7,
    });
  }
  // The switch row along the panel's foot (407GX panel photo): float, fire test, pedal stop,
  // overspeed and fuel-quantity tests and the red FADEC backup button, then the lit FADEC MODE
  // pushbutton and, under the pilot's display, the guarded FUEL VALVE switch (a control station).
  fk.box([0.5, 0.075, 0.012], [0.045, 0.96, z - 0.014], m.trim);
  for (let i = 0; i < 6; i++)
    fk.add(
      new T.CylinderGeometry(0.014, 0.014, 0.016, 10).rotateX(Math.PI / 2),
      i === 5 ? fk.red : m.metal,
      [0.25 - i * 0.057, 0.96, z - 0.032],
    );
  // The face is drawn at 1.6 times life size, so the life-size part is scaled to match.
  {
    const sw = group(faceGroup, '407-fadec-mode-switch', [-0.1, 0.958, z - 0.02]);
    sw.scale.setScalar(1 / 0.62);
    const swd = detailKit(sw, sw.name);
    switchGeometry(swd, { style: 'korry', lit: fk.green, palette: parts });
    swd.finish();
    fk.text('FADEC MODE', [-0.1, 0.988, z - 0.021], 0.009, Math.PI, fk.ivory);
  }
  fk.box([0.045, 0.02, 0.01], [-0.21, 1.415, z - 0.025], fk.red);
  fk.finish();
  // Runs from the panel's foot down between the seats, 0.26 m wide as in the GX photograph.
  const pedestal = group(cabin, '407-pedestal', [0, 0.76, 1.56]);
  pedestal.rotation.x = Math.PI / 2 - 0.22;
  pedestal.scale.x = 0.75;
  const pd = detailKit(pedestal, '407-pedestal');
  pd.box([0.35, 0.96, 0.12], [0, 0, 0.05], m.trim);
  pd.box([0.28, 0.13, 0.012], [0, 0.33, -0.019], panel);
  for (let i = 0; i < 8; i++)
    pd.box(
      [0.022, 0.017, 0.01],
      [((i % 4) - 1.5) * 0.047, 0.35 - Math.floor(i / 4) * 0.04, -0.035],
      pd.dark,
    );
  for (const x of [-0.13, 0.13])
    pd.add(new T.CylinderGeometry(0.023, 0.023, 0.025, 10).rotateX(Math.PI / 2), pd.dark, [
      x,
      0.32,
      -0.04,
    ]);
  pd.box([0.29, 0.43, 0.015], [0, -0.03, -0.019], panel);
  pd.box([0.24, 0.15, 0.035], [0, -0.35, -0.04], m.trim);
  for (const x of [-0.08, 0, 0.08]) pd.rod([x, -0.35, -0.06], [x, -0.33, -0.095], 0.005, m.metal);
  pd.finish();
  const addSeat = (x, y, z, facing = 1) => {
    const frame = group(cabin, `407-seat-${x}-${z}`, [x, y, z]);
    if (facing < 0) frame.rotation.y = Math.PI;
    const sd = detailKit(frame, '407-seat');
    beveledBox(sd, [0.43, 0.1, 0.47], [0, 0, 0], seat);
    const b = beveledBox(sd, [0.43, 0.59, 0.085], [0, 0.29, -0.23], seat);
    b.rotation.x = -0.12;
    for (const side of [-1, 1]) {
      // Legs inboard enough to stand on the aft deck; at 0.18 the rear outer ones met the skin.
      sd.rod([side * 0.12, -0.23, -0.16], [side * 0.12, -0.045, -0.16], 0.018, m.metal);
      sheet(
        sd,
        [
          [side * 0.14, 0.53, -0.17],
          [side * 0.1, 0.53, -0.17],
          [side * 0.005, 0.07, 0.14],
          [side * 0.045, 0.07, 0.14],
        ],
        belt,
        [0, 0, 1],
      );
      sd.rod([side * 0.12, 0.1, -0.15], [side * 0.12, 0.47, -0.19], 0.0025, belt);
    }
    sd.box([0.06, 0.04, 0.025], [0, 0.08, 0.15], m.metal);
    sd.finish();
  };
  for (const side of [-1, 1]) {
    const x = side * 0.36;
    addSeat(x, 0.73, 1.29);
    addSeat(x, 0.73, 0.72, -1);
    // Bent cyclic tube from a floor gaiter, the 407's Bell grip with its float-arm button on top.
    const stick = group(cabin, `407-cyclic-${side}`, [x, 0.49, 1.8]),
      sd = detailKit(stick, 'cyclic');
    bellCyclic(sd, {
      path: [
        [0, 0, 0],
        [0, 0.18, 0.004],
        [0, 0.3, -0.06],
        [0, 0.41, -0.16],
        [0, 0.49, -0.182],
      ],
      floor: 0.085,
      tubeMaterial: m.trim,
      palette: parts,
      grip: '407',
    });
    sd.finish();
    bindings.push(
      { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.15 },
      { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.15 },
    );
    const lever = group(cabin, `407-collective-${side}`, [x + 0.24, 0.6, 1.23]),
      ld = detailKit(lever, 'collective');
    // Twist-grip throttle and the FADEC switch box with its starter button on the tip.
    bellCollective(ld, { end: [0, 0.11, 0.38], tubeMaterial: m.trim, palette: parts, head: '407' });
    ld.finish();
    bindings.push({
      node: lever.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: -0.4,
    });
    for (const k of [-1, 1]) {
      const g = group(cabin, `407-pedal-${side}-${k}`, [x + k * 0.11, 0.72, 2.16]),
        gd = detailKit(g, 'pedal');
      pedalGeometry(gd, { style: 'heli', side: k, drop: 0.085, palette: parts });
      gd.finish();
      bindings.push({
        node: g.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        scale: -k * 0.04,
      });
    }
  }
  for (const x of [-0.43, 0, 0.43]) addSeat(x, 0.9, -1.18);
  // Aft cabin bulkhead behind the rear seats, on the fuselage section at that station: without
  // it the cabin looked straight back through the baggage bay into the tail boom.
  {
    const [w, b, t] = [0.6375, 0.5375, 1.7675],
      upper = t - Math.min(0.12, (t - b) * 0.22),
      lower = b + Math.min(0.16, (t - b) * 0.22);
    sheet(
      d,
      [
        [0, t],
        [w * 0.78, t - 0.015],
        [w, upper],
        [w, lower],
        [w * 0.73, b],
        [-w * 0.73, b],
        [-w, lower],
        [-w, upper],
        [-w * 0.78, t - 0.015],
      ].map(([x, y]) => [x * 0.985, 1.1 + (y - 1.1) * 0.985, -1.6]),
      seat,
      [0, 0, 1],
    );
  }
  // Overhead console under the roof: circuit-breaker rows aft, battery, generator and lighting
  // switches forward of them.
  d.box([0.21, 0.035, 0.55], [0, 1.73, 1.0], m.trim);
  for (let i = 0; i < 8; i++)
    for (const xx of [-0.05, 0.05])
      d.add(new T.CylinderGeometry(0.0055, 0.0055, 0.008, 10), m.metal, [
        xx,
        1.709,
        0.75 + i * 0.033,
      ]);
  d.finish();
  const over = detailKit(cabin, '407-overhead-switches'),
    down = [Math.PI / 2, Math.PI, 0];
  for (const [xx, zz] of [
    [-0.06, 1.1],
    [-0.06, 1.16],
    [0.06, 1.1],
  ]) {
    const sw = group(cabin, `407-overhead-switch-${xx}-${zz}`, [xx, 1.7125, zz]);
    sw.rotation.set(...down);
    const swd = detailKit(sw, sw.name);
    switchGeometry(swd, { style: 'toggle', palette: parts });
    swd.finish();
  }
  for (const [xx, zz, label] of [
    [-0.06, 1.13, 'BATT  GEN'],
    [0.06, 1.13, 'LTS'],
  ])
    over.text(label, [xx, 1.711, zz], 0.008, 0, over.ivory).rotation.set(Math.PI / 2, 0, 0);
  over.finish();
  // The fuel valve switch, ON / OFF under its red guard, at the right end of the switch row along
  // the panel's foot, under the pilot's display (407GX and 407 trade-show panel photographs). The
  // face group's 0.62 scale puts the row's front at face z - 0.02 at 0.9464 + (z - 0.02) * 0.62.
  const stations = [
    {
      action: 'engine',
      style: 'guarded',
      at: [-0.165 * 0.62, 0.3194 + 0.958 * 0.62, 0.9464 + (z - 0.02) * 0.62],
      label: 'FUEL VALVE',
      labelAt: [0, -0.016, -0.001],
      labelHeight: 0.0055,
    },
  ];
  return { nodes: ['cockpit'], bindings, stations };
}
