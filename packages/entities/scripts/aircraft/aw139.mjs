/** AW139 short nose, dimensioned from operator/EASA drawings, with Primus Epic cockpit.
 * Own shell stations, glazing apertures and panel layout; no generic helicopter body.
 */

import { avionicsUnit } from './avionics-units.mjs';
import {
  bar,
  lathe,
  partPalette,
  pedalGeometry,
  place,
  roundedBox,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { glassScreen } from './glass-screens.mjs';
import { breakers, centreConsole, rowSeat, switchPanel } from './heli-cockpit.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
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
import {
  addParts,
  authoredControl,
  cabinShell,
  gripBody,
  posedKit,
  turbineCollective,
} from './robinson-r44.mjs';
export const aw139Frame = () => ({
  heli: true,
  fighter: false,
  large: false,
  radius: 1.13,
  cy: 1.35,
  ry: 0.95,
  cabinZ: 2.24,
  cabinWidth: 2.1,
  eye: [-0.48, 1.79, 2.24],
  panelZ: 2.92,
  floor: 0.58,
  mainRotorPosition: [0, 3.57, 0],
});
export function buildAW139(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('AW139-white', '#e5e6df', { side: T.DoubleSide }),
    accent = mat('AW139-teal', '#30666b', { side: T.DoubleSide }),
    trim = mat('AW139-trim', '#252e31'),
    metal = mat('AW139-metal', '#a0aaa7', { metalness: 0.65 }),
    rubber = mat('AW139-tire', '#25292a'),
    glass = mat('AW139-glass', '#9cbec6', {
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.18,
    }),
    // Eyebrow, chin and lower door panes are dark tinted in the photos.
    tint = mat('AW139-tinted-glass', '#2f464e', {
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    });
  const d = detailKit(root, 'AW139-shell');
  // Side profile and plan keep the fitted stations (radome bulb 0.36 m half-width 0.16 m behind
  // the tip, roof 2.25 m). Head-on (JCG front photo) the cabin is a rounded box: walls widest at
  // the window sills, roof shoulders rolling over about 0.3 m and the belly corners tucked under,
  // so the windscreen, eyebrow and cabin glazing curve with the skin, which runs on into the boom.
  const shell = cabinShell(
    [
      // z, half width, keel, crown, widest at, superellipse exponent above / below it
      [4.42, 0.36, 0.58, 0.98, 0.76, 3, 2.8],
      [4.2, 0.6, 0.47, 1.14, 0.78, 3.4, 3],
      [3.65, 0.84, 0.365, 1.31, 0.84, 3.8, 3.4],
      [3.2, 0.99, 0.355, 1.45, 0.92, 4.2, 3.8],
      [2.22, 1.09, 0.355, 2.16, 1.15, 4.4, 4.2],
      [1.5, 1.13, 0.345, 2.25, 1.28, 4.6, 4.5],
      [0.1, 1.13, 0.345, 2.25, 1.3, 4.6, 4.5],
      [-1.8, 1.13, 0.405, 2.25, 1.32, 4.6, 4.5],
      [-2.85, 0.93, 0.705, 2.18, 1.42, 4, 3.6],
      [-3.55, 0.63, 1.045, 2.12, 1.6, 3.4, 3],
      [-6.95, 0.23, 1.645, 2.01, 1.86, 2.8, 2.4],
      [-8.3, 0.16, 1.905, 2.17, 2.06, 2.6, 2.4],
      [-8.8, 0.08, 2.005, 2.23, 2.13, 2.4, 2.4],
    ],
    [4.58, 0.78, 0.35],
    [-8.9, 2.13, 0.4],
  );
  // Rings every 0.25 m over the cabin, every 0.5 m along the slender boom.
  const zs = [
      ...shell.samples(0.5).filter((z) => z < -3.55),
      ...shell.samples(0.25).filter((z) => z >= -3.55),
    ],
    v = (z, y, side) => shell.vAt(z, y, side),
    roof = (z, x) => Math.sign(x) * shell.vAtX(z, Math.abs(x)),
    onRoof = (z, x, lift = 0) => {
      const a = roof(z, x),
        n = shell.normal(z, a);
      return shell.at(z, a).map((c, k) => c + n[k] * lift);
    };
  // Two wrap-around windscreen panes either side of a broad painted post, with eyebrow windows
  // on the roof shoulders behind their top edge (JCG front, EBACE and Volandia photos).
  const panes = [-1, 1].map((side) =>
      shell.region([
        // The post edge is sampled along its length so the post keeps one width.
        ...[3.2, 2.95, 2.7, 2.45, 2.22].map((z) => [z, roof(z, side * 0.055)]),
        [2.22, v(2.22, 1.98, side)],
        [3.2, v(3.2, 1.27, side)],
      ]),
    ),
    eyebrows = [-1, 1].map((side) =>
      shell.region([
        [2.15, roof(2.15, side * 0.5)],
        [1.62, roof(1.62, side * 0.6)],
        [1.62, v(1.62, 2.06, side)],
        [2.15, v(2.15, 2.0, side)],
      ]),
    );
  // Cabin windows are tall panes with generous corner radii (JCG left-side photos).
  const rounded = (z, y, w, h) => [
    [z - w / 2, y - h / 2],
    [z + w / 2, y - h / 2],
    [z + w / 2, y + h / 2],
    [z - w / 2, y + h / 2],
  ];
  const windows = [-1, 1].flatMap((side) =>
    [
      [
        [
          [3.55, 0.64],
          [3.12, 0.63],
          [2.96, 0.78],
          [3.08, 1.08],
          [3.55, 0.97],
        ],
        0.05,
      ],
      [
        [
          [3.03, 1.15],
          [2.19, 1.98],
          [1.7, 2.02],
          [1.68, 1.12],
        ],
        0.09,
      ],
      [
        [
          [2.98, 0.64],
          [1.72, 0.64],
          [1.72, 0.91],
          [2.77, 0.96],
        ],
        0.05,
      ],
      [rounded(1.13, 1.6, 0.57, 0.78), 0.15],
      [rounded(0.27, 1.59, 0.63, 0.8), 0.15],
      [rounded(-0.58, 1.59, 0.63, 0.8), 0.15],
    ].map(([a, r]) => shell.region(fillet(a, r).map(([z, y]) => [z, y, side]))),
  );
  // Cheat line from the nose under the doors and up the boom, one strip per skin bay.
  const stripe = [
      [-8.3, 2.04],
      [-6.95, 1.77],
      [-3.55, 1.17],
      [-1.85, 0.53],
      [1.5, 0.48],
      [3.6, 0.64],
      [4.32, 0.76],
    ],
    stripeY = (z) => {
      const i = Math.max(
          1,
          stripe.findIndex(([q]) => q >= z),
        ),
        [za, ya] = stripe[i - 1],
        [zb, yb] = stripe[i];
      return ya + ((yb - ya) * (z - za)) / (zb - za);
    },
    stripeZ = zs.filter((z) => z >= -8.3 && z <= 4.32),
    band = (z, side) => [
      [z, stripeY(z), side],
      [z, stripeY(z) + 0.085, side],
    ];
  const bands = [-1, 1].flatMap((side) =>
    stripeZ.slice(1).map((z, i) => shell.region([...band(stripeZ[i], side), ...band(z, side)])),
  );
  shell.build(
    d,
    paint,
    [
      // Per side, windows 0 and 2 are the chin and lower door panes.
      ...[...panes, ...windows.filter((_, i) => i % 6 !== 0 && i % 6 !== 2)].map((poly) => ({
        poly,
        material: glass,
      })),
      ...[...eyebrows, ...windows.filter((_, i) => i % 6 === 0 || i % 6 === 2)].map((poly) => ({
        poly,
        material: tint,
      })),
      ...bands.map((poly) => ({ poly, material: accent })),
    ],
    zs,
    28,
  );
  for (const poly of panes) shell.strip(d, poly, 0.032, trim);
  for (const poly of [...eyebrows, ...windows]) shell.strip(d, poly, 0.03, trim, false);
  for (const side of [-1, 1]) {
    const q = (z, y, lift = 0) => shell.point(z, y, side, lift);
    for (const a of [
      [
        [3.12, 0.56],
        [3.12, 1.2],
        [2.22, 2.12],
        [1.58, 2.15],
        [1.58, 0.56],
      ],
      [
        [1.47, 0.55],
        [1.47, 2.13],
        [0.77, 2.13],
        [0.77, 0.55],
      ],
      [
        [0.7, 0.53],
        [0.7, 2.16],
        [-1.1, 2.16],
        [-1.1, 0.53],
      ],
    ])
      shell.strip(d, shell.region(a.map(([z, y]) => [z, y, side])), 0.008, trim, false);
    // Sliding-door rails follow the roof shoulder and the rolled-under belly.
    for (const [y, r] of [
      [2.2, 0.018],
      [0.52, 0.017],
    ])
      d.rod(q(0.75, y, 0.03), q(-1.72, y, 0.03), r, metal);
    for (const z of [1.55, 0.73, -1.1])
      for (let i = 0; i < 14; i++)
        d.add(new T.SphereGeometry(0.0033, 5, 3), metal, q(z, 0.62 + i * 0.1, 0.001));
    for (const z of [1.75, 1.22, -0.9])
      d.rod(q(z, 0.99, 0.012), q(z + 0.15, 0.99, 0.012), 0.013, metal);
    // Titles and registrations are livery lettering (liveries/aircraft/aw139.mjs).
    // Stub sponsons enclose the main-gear wells and carry the boarding step.
    const sg = group(root, `AW139-sponson-${side}`, [side * 1.3, 0.67, -1.1]),
      sd = detailKit(sg, 'sponson');
    loft(
      sd,
      [
        [0.87, 0.15],
        [0.55, 0.43],
        [-0.53, 0.45],
        [-0.8, 0.14],
      ].map(([z, w]) => ({
        z,
        // Rounded fairing outboard; the inner edge reaches in under the rolled belly corner.
        points: [
          [-side * 0.36, -0.1],
          ...Array.from({ length: 11 }, (_, k) => {
            const a = ((k - 5) * Math.PI) / 10,
              s = Math.sin(a);
            // 2.5 cm deeper underneath than above: room for the stowed main wheel.
            return [
              side * w * Math.pow(Math.cos(a), 2 / 2.6),
              0.015 + (s < 0 ? 0.2 : 0.175) * Math.sign(s) * Math.pow(Math.abs(s), 2 / 2.6),
            ];
          }),
          [-side * 0.36, 0.12],
        ],
      })),
      paint,
    );
    sd.box([0.23, 0.015, 0.56], [side * 0.12, -0.19, -0.07], trim);
    sd.finish();
    // The step's two arms rise to the rolled belly corner and end 3 cm inside the skin. They
    // used to run level to where a flat cabin wall would be and stop in the air under the belly.
    d.rod(q(0.4, 0.45, -0.03), [side * 1.44, 0.35, 0.4], 0.02, metal);
    d.rod([side * 1.44, 0.35, 0.4], [side * 1.44, 0.35, -0.9], 0.024, metal);
    d.rod([side * 1.44, 0.35, -0.9], q(-0.9, 0.45, -0.03), 0.02, metal);
    // Lifted clear of the skin: at 0.02 their inner faces showed inside the cabin roof.
    d.box([0.055, 0.055, 0.07], q(1.37, 2.05, 0.045), side < 0 ? d.green : d.red);
  }
  // Frame joints around the skin.
  for (const z of [1.55, 0.73, -1.1, -1.9, -2.85, -4.6, -6.3])
    shell.strip(
      d,
      Array.from({ length: 16 }, (_, k) => [z, -0.5 + k / 16]),
      0.006,
      metal,
      false,
    );
  // Broad integrated transmission fairing (JCG front photo): flanks leaning in slightly under a
  // rounded crown, its foot following the curved roof so no gap opens at the shoulders.
  const cowl = (z, w, b, t) => {
    // The foot flares out into the roof before the flank rises (JCG front photo).
    const foot = Math.min(b, shell.at(z, roof(z, w * 1.12))[1] - 0.03),
      y = t - (t - foot) * 0.62;
    return {
      z,
      w,
      foot,
      arc: Array.from({ length: 13 }, (_, k) => {
        const a = ((k - 6) * Math.PI) / 12,
          s = Math.sin(a),
          h = y + (t - y) * Math.pow(Math.cos(a), 2 / 2.6);
        return [
          w *
            (1 - (0.08 * (h - foot)) / (t - foot)) *
            Math.sign(s) *
            Math.pow(Math.abs(s), 2 / 2.6),
          h,
        ];
      }),
    };
  };
  // The flank shape keeps its old feet (3 cm under the roof), but the flare tips now sit
  // on the skin and the underside rides 15 mm over it, re-fitted every 0.2 m between
  // the stations (each in-between arc on the old straight loft). The old straight underside
  // dipped under the curved roof and hung in bands below the cabin ceiling.
  const section = ({ z, w, foot, arc }) => {
    const roofY = (x) => shell.at(z, roof(z, x))[1],
      base = roofY(w * 1.12) + 0.001;
    return {
      z,
      points: [
        [-w * 1.12, base],
        [-w, foot + 0.07],
        ...arc,
        [w, foot + 0.07],
        [w * 1.12, base],
        ...[1, 0.85, 0.7, 0.55, 0.4, 0.2, 0, -0.2, -0.4, -0.55, -0.7, -0.85, -1].map((k) => [
          k * w,
          roofY(k * w) + 0.015,
        ]),
      ],
    };
  };
  const stations = [
    cowl(2.0, 0.46, 2.12, 2.28),
    cowl(0.65, 0.71, 2.25, 2.89),
    cowl(0.26, 0.66, 2.25, 3.13),
    cowl(-0.55, 0.81, 2.25, 3.13),
    cowl(-1.55, 0.78, 2.23, 2.96),
    cowl(-2.78, 0.62, 2.18, 2.57),
    cowl(-3.2, 0.44, 2.13, 2.28),
  ];
  const cowls = stations.flatMap((a, i) => {
    const b = stations[i + 1];
    if (!b) return [section(a)];
    const n = Math.ceil((a.z - b.z) / 0.2);
    return Array.from({ length: n }, (_, k) => {
      const u = k / n,
        mix = (p, q) => p + (q - p) * u;
      return section({
        z: mix(a.z, b.z),
        w: mix(a.w, b.w),
        foot: mix(a.foot, b.foot),
        arc: a.arc.map((p, j) => p.map((c, m) => mix(c, b.arc[j][m]))),
      });
    });
  });
  loft(d, cowls, paint);
  /** Half width of the fairing at station z and height y (its +X flank). */
  const cowlX = (z, y) => {
    const i = Math.max(
        1,
        cowls.findIndex((c) => c.z <= z),
      ),
      a = cowls[i - 1],
      b = cowls[i],
      u = (z - a.z) / (b.z - a.z),
      flank = a.points
        .slice(8, 17)
        .map((p, k) => p.map((c, j) => c + (b.points[k + 8][j] - c) * u));
    for (let k = 0; k < flank.length - 1; k++) {
      const [x0, y0] = flank[k],
        [x1, y1] = flank[k + 1];
      if ((y - y0) * (y - y1) <= 0) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0 || 1);
    }
    return flank.at(-1)[0];
  };
  for (const side of [-1, 1]) {
    // Engine intake grille on the flank, following its lean into the crown.
    for (let i = 0; i < 9; i++) {
      const y = 2.51 + i * 0.035;
      d.rod(
        [side * (cowlX(-0.98, y) + 0.008), y, -0.98],
        [side * (cowlX(-1.42, y) + 0.008), y, -1.42],
        0.005,
        metal,
      );
      if (i < 8)
        quad(
          d,
          [side * (cowlX(-0.98, y) + 0.003), y, -0.98],
          [side * (cowlX(-1.42, y) + 0.003), y, -1.42],
          [side * (cowlX(-1.42, y + 0.035) + 0.003), y + 0.035, -1.42],
          [side * (cowlX(-0.98, y + 0.035) + 0.003), y + 0.035, -0.98],
          trim,
          [side, 0, 0],
        );
    }
    // Photos: the outlets sit on the cowling flanks and splay aft-outboard (not rear "eyes").
    const eg = group(root, `AW139-exhaust-${side}`, [side * 0.53, 2.56, -2.5]),
      ed = detailKit(eg, 'exhaust');
    eg.rotation.order = 'YXZ';
    eg.rotation.y = -side * 0.5;
    eg.rotation.x = 0.1;
    // A tall oval outlet faired into the flank (photos), not a round can standing off it.
    ed.add(
      new T.CylinderGeometry(0.19, 0.2, 0.5, 20, 1, true).rotateX(Math.PI / 2).scale(0.62, 1.12, 1),
      metal,
      [0, 0, 0],
    );
    ed.add(
      new T.CircleGeometry(0.17, 20).rotateY(Math.PI).scale(0.62, 1.12, 1),
      trim,
      [0, 0, -0.255],
    );
    ed.ring(0.19, 0.02, [0, 0, -0.255], metal).scale.set(0.62, 1.12, 1);
    ed.finish();
  }
  // Swept vertical fin, stabilizer and starboard four-blade tail rotor.
  const yz = [
    [1.88, -7.13],
    [2.2, -7.53],
    [3.66, -8.1],
    [3.77, -8.59],
    [3.53, -9.03],
    [2.18, -8.62],
    [1.98, -7.84],
  ];
  for (const side of [-1, 1])
    sheet(
      d,
      yz.map(([y, z]) => [side * 0.12, y, z]),
      accent,
      [side, 0, 0],
    );
  for (let i = 0; i < yz.length; i++) {
    const a = yz[i],
      b = yz[(i + 1) % yz.length];
    quad(d, [-0.12, ...a], [-0.12, ...b], [0.12, ...b], [0.12, ...a], accent, [0, 1, 0]);
  }
  for (const side of [-1, 1]) {
    wing(
      d,
      [
        [side * 0.12, 1.99, -7.22, -8.35],
        [side * 2.11, 2.02, -7.62, -8.23],
      ],
      accent,
      0.045,
    );
    sheet(
      d,
      [
        [side * 1.97, 1.99, -7.63],
        [side * 2.11, 2.36, -7.96],
        [side * 2.11, 2.38, -8.24],
        [side * 1.97, 1.99, -8.24],
      ],
      paint,
      [side, 0, 0],
    );
  }
  // The tail rotor runs on the starboard (-X) side of the fin: from the left the fin tip covers
  // its hub (VH-TJO), from the right the hub stands in front of the fin (PK-TVB, MH-139).
  d.rod([0, 3.63, -8.4], [-0.35, 3.63, -8.4], 0.075, metal);
  const tr = group(root, 'tail-rotor', [-0.36, 3.63, -8.4]),
    td = detailKit(tr, 'tail-hub');
  td.add(new T.SphereGeometry(0.12, 12, 8), metal, [0, 0, 0]);
  for (let i = 0; i < 4; i++) {
    const g = group(tr, `AW139-tail-blade-${i}`),
      dd = detailKit(g, 'tail-blade');
    g.rotation.x = ((i * 90 + 24) * Math.PI) / 180;
    dd.rod([0, 0, 0], [0, 0.3, 0], 0.032, metal);
    dd.box([0.025, 1.06, 0.2], [0, 0.82, 0], paint);
    for (const y of [0.96, 1.16]) dd.box([0.027, 0.075, 0.202], [0, y, 0], accent);
    dd.box([0.028, 0.09, 0.203], [0, 1.305, 0], dd.amber);
    dd.finish();
  }
  td.finish();
  const mast = group(root, 'AW139-mast', [0, 3.57, 0]);
  mast.rotation.x = (4 * Math.PI) / 180;
  const md = detailKit(mast, 'mast');
  // The mast runs 6 cm down into the fairing crown (its foot used to rest 2 cm over it), and
  // the swashplate is a plate on the mast: its rim alone hung round the mast as a loose ring.
  md.rod([0, -0.5, 0], [0, 0.01, 0], 0.085, metal);
  md.ring(0.27, 0.03, [0, -0.22, 0], metal, 'y');
  md.add(new T.CylinderGeometry(0.255, 0.255, 0.035, 20), metal, [0, -0.22, 0]);
  md.finish();
  const rotor = group(mast, 'main-rotor'),
    rd = detailKit(rotor, 'hub');
  rd.add(new T.SphereGeometry(1, 16, 8).scale(0.28, 0.14, 0.28), paint, [0, 0, 0]);
  for (let i = 0; i < 5; i++) {
    const g = group(rotor, `AW139-blade-${i}`),
      dd = detailKit(g, 'blade');
    g.rotation.y = (-(i * 72 + 16) * Math.PI) / 180;
    dd.rod([0.1, 0, 0], [0.86, 0, 0], 0.054, metal);
    dd.rod([0.2, -0.23, 0.1], [0.72, -0.02, 0.1], 0.019, metal);
    // Pitch horn from the blade grip to the head of the pitch link, which stopped 3 cm short.
    dd.rod([0.72, 0, 0], [0.72, -0.02, 0.1], 0.017, metal);
    dd.rod([0.25, 0.04, -0.13], [0.7, 0.02, -0.17], 0.028, trim);
    // Lug pinning the lead-lag damper's outer end to the blade grip: the damper ran out from
    // the hub and stopped in the air 8 cm short of the blade root.
    dd.rod([0.7, 0, 0], [0.7, 0.02, -0.17], 0.02, metal);
    wing(
      dd,
      [
        [0.78, 0, 0.24, -0.24],
        [5.95, -0.06, 0.24, -0.24],
        [6.6, -0.09, 0.18, -0.24],
        [6.9, -0.14, -0.06, -0.23],
      ],
      trim,
      0.045,
    );
    dd.box([0.06, 0.012, 0.28], [6.65, -0.06, -0.06], accent);
    dd.finish();
  }
  rd.finish();
  // Own retraction rig (the generic one folded the wheels out under the sponsons and the
  // nose, in plain view with the gear up). The twin nose wheels fold forward into a well
  // under the cockpit floor (closed over by a housing between the pedals); each main leg
  // swings inboard about the sponson's outer lower edge and lays its wheel flat inside the
  // sponson. Ground contact and wheel stations are unchanged.
  const gearNodes = [],
    gearBindings = [],
    fold = (node, axis, angle) =>
      gearBindings.push({
        node,
        source: 'gear',
        property: 'rotation',
        axis,
        keys: [
          [0, angle],
          [0.15, angle],
          [0.85, 0],
          [1, 0],
        ],
        ease: 'smooth',
      });
  {
    const g = group(root, 'AW139-gear-nose', [0, 0.595, 3.095]),
      gd = detailKit(g, 'gear'),
      axle = [0, -0.405, -0.015];
    gd.rod([0, -0.02, 0], [0, axle[1] + 0.03, axle[2]], 0.036, metal);
    gd.rod([0, -0.05, 0.2], [0, -0.24, -0.008], 0.022, paint);
    gd.rod([-0.16, axle[1], axle[2]], [0.16, axle[1], axle[2]], 0.022, metal);
    for (const off of [-0.1, 0.1])
      wheel(gd, [off, axle[1], axle[2]], 0.19, 0.12, rubber, metal, paint);
    gd.finish();
    gearNodes.push(g.name);
    fold(g.name, 'x', -Math.PI / 2);
  }
  for (const [name, side] of [
    ['left', 1],
    ['right', -1],
  ]) {
    const g = group(root, `AW139-gear-${name}`, [side * 1.64, 0.56, -1.26]),
      gd = detailKit(g, 'gear'),
      hub = [-side * 0.12, -0.325, 0];
    gd.rod([-side * 0.01, -0.04, 0], [-side * 0.03, hub[1], 0], 0.03, metal);
    gd.rod([-side * 0.03, hub[1], 0], hub, 0.024, metal);
    gd.rod([0, -0.06, 0.24], [-side * 0.012, -0.2, 0], 0.02, paint);
    wheel(gd, hub, 0.235, 0.17, rubber, metal, paint);
    gd.finish();
    gearNodes.push(g.name);
    fold(g.name, 'z', (-side * Math.PI) / 2);
  }
  for (const side of [-1, 1]) {
    // Wiper parked up its pane's inner edge beside the centre post: an arm from the foot of the
    // post with the blade alongside, following the glass.
    const wiper = (x, stations, lift) =>
      outline(
        d,
        stations.map((zz) => onRoof(zz, side * x, lift)),
        0.005,
        trim,
        false,
      );
    wiper(0.1, [3.17, 3.0, 2.82], 0.02);
    wiper(0.125, [3.04, 2.86, 2.68, 2.5], 0.013);
    // Nose lamps sit flush on the radome, facing along its skin normal.
    const lamp = shell.headOn(side * 0.46, 0.71, 0.004),
      facing = new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 0, 1),
        new T.Vector3(...shell.headOn(side * 0.46, 0.71, 0.104))
          .sub(new T.Vector3(...lamp))
          .normalize(),
      );
    d.ring(0.055, 0.012, lamp, paint).quaternion.copy(facing);
    d.add(new T.CircleGeometry(0.044, 12), metal, lamp).quaternion.copy(facing);
  }
  d.rod([0, 2.28, 1.38], [0, 2.66, 1.64], 0.013, paint);
  d.rod([0, 1.98, -5.47], [0, 2.2, -5.65], 0.012, paint);
  d.box([0.055, 0.06, 0.055], [0, 2.23, -3.03], d.red);
  d.finish();
  const interior = cockpit(root, { paint, accent, trim, metal }, shell, [
    ...panes,
    ...eyebrows,
    ...windows,
  ]);
  cleanGeometry(root);
  return {
    root,
    frame: aw139Frame(),
    enginePoints: [],
    visual: {
      rotors: [
        { node: 'main-rotor', axis: 'y', multiplier: 1 },
        { node: 'tail-rotor', axis: 'x', multiplier: 5 },
      ],
      gearNodes,
      flaps: [],
      ailerons: [],
      animation: { bindings: gearBindings },
      interior,
    },
  };
}
function wheel(d, p, r, w, rubber, metal, paint) {
  d.add(new T.CylinderGeometry(r * 0.84, r * 0.84, w, 20).rotateZ(Math.PI / 2), rubber, p);
  for (const s of [-1, 1]) {
    d.ring(r * 0.82, r * 0.18, [p[0] + s * w * 0.29, p[1], p[2]], rubber, 'x');
    d.add(new T.CylinderGeometry(r * 0.48, r * 0.48, 0.02, 16).rotateZ(Math.PI / 2), paint, [
      p[0] + s * w * 0.52,
      p[1],
      p[2],
    ]);
    d.ring(r * 0.4, 0.009, [p[0] + s * w * 0.57, p[1], p[2]], metal, 'x');
  }
}
function cockpit(root, m, shell, apertures) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'AW139-cockpit'),
    bindings = [],
    face = mat('AW139-panel', '#30363a'),
    body = mat('AW139-console', '#3a4144', { roughness: 0.85 }),
    // Walls, roof and nose in the flat gray of the panel photograph's surrounds.
    wall = mat('AW139-lining', '#656c6f', { roughness: 0.93 }),
    deck = mat('AW139-floor', '#4b5154', { roughness: 0.95 }),
    seat = mat('AW139-seats', '#363b3e', { roughness: 0.94 }),
    belt = mat('AW139-harness', '#5a5f5e'),
    z = 2.92,
    k = 0.2032 / 100,
    px = (u) => (674 - u) * k,
    py = (v) => 1.5 - (v - 1370) * k,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz];
  root.userData.cabinLining = {
    frame: '#656c6f',
    ceiling: '#656c6f',
    wall: '#656c6f',
    floor: '#555c5f',
    sill: '#585f62',
  };
  const contour = [
    [309, 1400],
    [326, 1368],
    [520, 1359],
    [579, 1337],
    [713, 1337],
    [770, 1358],
    [1034, 1373],
    [1051, 1402],
    [1039, 1527],
    [998, 1541],
    [357, 1541],
    [314, 1527],
  ].map(([u, v]) => at(u, v));
  sheet(d, contour, face, [0, 0, -1]);
  // The hood stays behind the glass: its forward end drops with the windscreen's rake.
  const forward = (p) => [p[0], p[1] - 0.1, z + 0.15];
  sheet(d, contour.map(forward), m.trim, [0, 0, 1]);
  for (let i = 0; i < contour.length; i++) {
    const a = contour[i],
      b = contour[(i + 1) % contour.length];
    quad(d, a, b, forward(b), forward(a), m.trim, [0, 1, 0]);
  }
  outline(d, contour, 0.021, m.trim);
  const brow = contour.slice(0, 8).map((p) => [p[0] * 1.025, p[1] + 0.025, p[2] - 0.01]);
  for (let i = 0; i < brow.length - 1; i++) {
    const a = brow[i],
      b = brow[i + 1];
    quad(d, a, b, [b[0], b[1] - 0.14, z + 0.19], [a[0], a[1] - 0.14, z + 0.19], m.trim, [0, 1, 0]);
  }
  outline(d, brow, 0.025, m.trim, false);
  // Four 8 by 10 in displays filling the panel's height in thin bezels: flight pages outboard,
  // map with engine strip inboard of the pilot's, the engine page before the copilot.
  for (const [name, u, page, title] of [
    ['AW139-pilot-mfd', 857, 'mfd'],
    ['AW139-pilot-pfd', 969, 'pfd'],
    ['AW139-copilot-engine', 484, 'engine', 'PWR PLANT'],
    ['AW139-copilot-pfd', 380, 'pfd'],
  ])
    glassScreen(cabin, name, {
      at: at(u, 1465, -0.012),
      size: [0.178, 0.232],
      page,
      title,
      style: 'epic',
      engine: 'turboshaft',
      engines: 2,
      bezel: {
        width: [0.0125, 0.0115],
        depth: 0.016,
        colour: '#363c40',
        buttons: [-0.066, -0.022, 0.022, 0.066].map((x) => [x, -0.1218, 0.02, 0.0045]),
      },
    });
  // Between them the chart screen, the standby instrument, clock and radio panels.
  glassScreen(cabin, 'AW139-chart-screen', {
    at: at(648, 1424, -0.012),
    size: [0.19, 0.13],
    page: 'nd',
    style: 'epic',
    bezel: {
      width: [0.013, 0.011],
      depth: 0.016,
      colour: '#22272a',
      keys: { bottom: 7 },
      knobs: [[0.0995, -0.066, 0.005]],
    },
  });
  glassScreen(cabin, 'AW139-standby', {
    at: at(744, 1381, -0.012),
    size: [0.05, 0.053],
    page: 'standby',
    style: 'epic',
    bezel: { width: 0.009, depth: 0.018, knobs: [[0.027, -0.03, 0.0042]] },
  });
  const ins = instrumentGeometry(cabin, 'AW139', { style: 'modern', flange: true });
  ins.clock('clock', at(566, 1387, -0.004), 0.024, 9.4);
  for (const [i, u] of [586, 662].entries())
    avionicsUnit(cabin, `AW139-radio-${i + 1}`, 'tuner', {
      at: at(u, 1506, -0.004),
      style: 'epic',
      lines: [i ? 'NAV 110.50  113.90' : 'COM 126.20  121.50'],
      colour: '#24292c',
    });
  switchPanel(cabin, 'AW139-fire-panel', {
    at: at(563, 1443, -0.003),
    size: [0.082, 0.128],
    title: 'FLOAT / ELT',
    rows: [
      ['A FLOAT', 'A !ELT'],
      ['G ARM', 'T ELT'],
      ['B TEST', 'k DIM'],
    ],
    detail: 0.45,
  });
  switchPanel(cabin, 'AW139-caution-panel', {
    at: at(746, 1506, -0.003),
    size: [0.152, 0.076],
    rows: [
      ['A !ENG 1 OUT', 'A !ENG 2 OUT', 'A !ROTOR LOW'],
      ['A !MSTR WARN', 'A MSTR CAUT', 'A *AP ON'],
    ],
    detail: 0.5,
  });
  switchPanel(cabin, 'AW139-steering-panel', {
    at: at(784, 1430, -0.003),
    size: [0.052, 0.1],
    rows: [['A *NOSE LOCK'], ['T STEER'], ['T PARK']],
    detail: 0.5,
    screws: false,
  });
  // Landing-gear panel under the standby instrument, right of the chart display (Ahunt CC0 panel
  // photo): the wheel-knob lever in its slot, three down-and-locked lamps above it.
  switchPanel(cabin, 'AW139-gear-panel', {
    at: at(747, 1430, -0.003),
    size: [0.066, 0.1],
    rows: [['A *N'], ['A *L', 'A *R'], ['P LDG GEAR'], ['-']],
    weights: [0.6, 0.6, 0.45, 1.6],
    detail: 0.5,
    screws: false,
  });
  d.box([0.012, 0.045, 0.002], at(747, 1442, -0.0045), d.dark);
  const { d: gear } = authoredControl(cabin, 'AW139-gear-lever', at(747, 1441, -0.005), [0, 0, 0], {
    action: 'gear',
    motion: { property: 'rotation', axis: 'x', scale: -0.7, offset: 0.35 },
  });
  // The lever out of its slot to a wheel-shaped knob with the red in-transit lamp in its hub.
  addParts(gear, [
    [m.metal, bar([0, 0, 0], [0, 0, -0.062], 0.005, 12)],
    [m.metal, place(roundedBox([0.012, 0.014, 0.016], 0.003), [0, 0, -0.005])],
    [gear.ivory, place(new T.TorusGeometry(0.019, 0.007, 6, 18), [0, 0, -0.07])],
    [
      gear.ivory,
      place(new T.CylinderGeometry(0.014, 0.014, 0.011, 16), [0, 0, -0.07], [Math.PI / 2, 0, 0]),
    ],
    [
      gear.red,
      place(new T.CylinderGeometry(0.008, 0.008, 0.012, 12), [0, 0, -0.07], [Math.PI / 2, 0, 0]),
    ],
  ]);
  gear.finish();
  // Center console: the keypad units and the engine control levers between them on the slope
  // under the panel, radio, autopilot and trim panels on the run between the seats.
  const [[canted, cantedLong], [console, consoleLong]] = centreConsole(
      d,
      cabin,
      'AW139-pedestal',
      [
        [1.165, 2.935],
        [0.99, 2.68],
        [0.87, 1.9],
      ],
      { half: 0.205, floor: 0.6025, front: [1.06, 3.06], material: body },
    ),
    head = consoleLong / 2,
    cdu = cantedLong / 2 - 0.145;
  for (const s of [-1, 1]) {
    avionicsUnit(canted, `AW139-cdu-${s}`, 'cdu', {
      at: [s * 0.128, cdu, -0.006],
      style: 'epic',
      lines: [
        'ACT FLT PLAN 1/3',
        'WPT  BRG  DIST',
        '03  047   8.4',
        '04  051  12.6',
        'GS   ETE',
        '142  05:19',
      ],
      colour: '#2c3235',
      keyColour: '#565e62',
    });
    switchPanel(console, `AW139-audio-${s}`, {
      at: [s * 0.128, head - 0.075, -0.004],
      size: [0.146, 0.13],
      title: 'AUDIO',
      rows: [
        ['B COM1', 'B COM2', 'B NAV1', 'B NAV2', 'B ADF'],
        ['K VOL', 'T ICS', 'K VOX'],
      ],
      colour: '#4a5256',
      detail: 0.42,
    });
    switchPanel(console, `AW139-display-control-${s}`, {
      at: [s * 0.128, head - 0.212, -0.004],
      size: [0.146, 0.13],
      title: 'DISPLAY CONTROL',
      rows: [
        ['B HSI', 'B ET', 'B NAV', 'B PREV'],
        ['K BRG', 'B GS/TTG', 'K RAD ALT'],
      ],
      colour: '#4a5256',
      detail: 0.42,
    });
    switchPanel(console, `AW139-reversion-${s}`, {
      at: [s * 0.128, head - 0.346, -0.004],
      size: [0.146, 0.125],
      title: s > 0 ? 'CPLT REVERSION' : 'PLT REVERSION',
      rows: [
        ['K DISPLAY', 'K ADS', 'K AHRS'],
        ['T EMER LT', 'T PARK LT'],
      ],
      colour: '#4a5256',
      detail: 0.42,
    });
  }
  switchPanel(console, 'AW139-autopilot', {
    at: [0, head - 0.085, -0.004],
    size: [0.1, 0.15],
    title: 'AUTOPILOT',
    rows: [
      ['A *AP1', 'A *AP2'],
      ['B SAS', 'B ATT'],
      ['B TEST', 'B AUTOTRIM'],
    ],
    colour: '#4a5256',
    detail: 0.42,
  });
  switchPanel(console, 'AW139-trim-panel', {
    at: [0, head - 0.285, -0.004],
    size: [0.1, 0.24],
    title: 'MISC',
    rows: [['K TRIM'], ['T FORCE', 'T CLUTCH'], ['T CARGO', 'G FLOAT'], ['H'], ['P PARK BRAKE']],
    weights: [1, 1, 1, 0.8, 0.35],
    colour: '#4a5256',
    detail: 0.42,
  });
  // The two engine control levers in their gate at the head of the console (OFF / FLIGHT),
  // red-knobbed as in the panel photograph; together they are the engine master.
  switchPanel(canted, 'AW139-engine-gate', {
    at: [0, cdu, -0.006],
    size: [0.1, 0.22],
    rows: [['P ENG 1', 'P ENG 2'], ['P FLT'], ['-'], ['P OFF']],
    weights: [0.5, 0.5, 2, 0.5],
    colour: '#4a5256',
    detail: 0.42,
  });
  for (const [n, x] of [
    [1, 0.025],
    [2, -0.025],
  ]) {
    const { d: lever } = authoredControl(
      canted,
      `AW139-ecl-${n}`,
      [x, cdu - 0.005, -0.008],
      [-Math.PI / 2, 0, 0],
      {
        action: 'engine',
        motion: { property: 'rotation', axis: 'x', scale: 0.6, offset: -0.3 },
      },
    );
    lever.box([0.007, 0.002, 0.12], [0, 0, 0], lever.dark);
    addParts(lever, [
      [m.metal, place(roundedBox([0.008, 0.06, 0.014], 0.002), [0, 0.03, 0])],
      [
        lever.red,
        lathe(
          [
            [0.006, 0],
            [0.013, 0.004],
            [0.0145, 0.012],
            [0.013, 0.026],
            [0.009, 0.031],
            [0, 0.032],
          ],
          18,
        ).translate(0, 0.058, 0),
      ],
      [
        lever.ivory,
        place(new T.TorusGeometry(0.0143, 0.0011, 4, 18), [0, 0.068, 0], [Math.PI / 2, 0, 0]),
      ],
    ]);
    lever.finish();
  }
  // Cabin deck trimmed to the rolled-under belly corners of the shell. It runs on under the
  // pedals to the nose bay: ending at 2.75 it left the nose gear in view from the seats.
  fittedFloor(
    d,
    [-2.3, -1.8, -1, 0, 1, 1.5, 2.22, 2.6, 3, 3.4, 3.8].map((q) => ({
      z: q,
      points: Array.from({ length: 48 }, (_, j) => shell.at(q, -0.5 + j / 48).slice(0, 2)),
    })),
    deck,
    { y: 0.6025, front: 3.74, back: -2.11, width: 2.02, thickness: 0.045 },
  );
  // Gray trim 3.6 cm inside the skin, open at every window, with reveals round each opening: from
  // the crew seats the windscreen post, roof, door skins and nose read as the gray interior of
  // the panel photograph instead of the white exterior paint seen from behind.
  shell.build(
    d,
    wall,
    apertures.map((poly) => ({ poly, material: null })),
    // The skin's own steps: on coarser ones its facets stood through the trim beside the eyebrows.
    shell.samples(0.25).filter((q) => q > -1.55),
    28,
    0.036,
  );
  for (const poly of apertures) shell.reveal(d, poly, 0.037, wall);
  // Nose-wheel well housing between the pedal sets: the twin wheels fold forward into it.
  beveledBox(d, [0.44, 0.22, 0.66], [0, 0.71, 3.42], wall, 0.03);
  // Bulkhead behind the last seat row: the cabin used to open straight down the tail boom to
  // the fin.
  sheet(
    d,
    Array.from({ length: 40 }, (_, j) => {
      const [x, y] = shell.at(-1.52, -0.5 + j / 40);
      return [x * 0.985, 1.3 + (y - 1.3) * 0.985, -1.52];
    }),
    wall,
    [0, 0, 1],
  );
  for (const side of [-1, 1]) {
    const x = side * 0.48;
    // Crew seats with the eye 0.78 m above their reference points.
    crewSeat(d, 'airline', {
      at: [x, 1.01, 2.14],
      floor: 0.4075,
      width: 0.44,
      depth: 0.43,
      back: 0.6,
      armrests: 'none',
      palette: { cushion: seat, trim: seat, shell: body, metal: m.metal, strap: belt },
    });
    // Cranked cyclic under the AW139 grip: a tall body with the SAS and trim release buttons
    // down its front, a forward-canted head with two beepers and the red guarded release.
    const cg = group(cabin, `AW139-cyclic-${side}`, [x, 0.59, 2.4]),
      cd = detailKit(cg, 'cyclic');
    addParts(cd, [
      [
        m.trim,
        lathe(
          [
            [0, 0],
            [0.055, 0],
            [0.052, 0.016],
            [0.038, 0.027],
            [0.036, 0.04],
            [0.025, 0.055],
            [0.021, 0.07],
            [0, 0.07],
          ],
          18,
          28,
        ),
      ],
      [
        cd.dark,
        tube(
          [
            [0, 0.05, 0],
            [0, 0.31, 0],
            [0, 0.37, -0.035],
            [0, 0.45, -0.075],
            [0, 0.5, -0.08],
            [0, 0.55, -0.08],
          ],
          0.015,
          14,
        ),
      ],
    ]);
    aw139Grip(posedKit(cd, [0, 0.545, -0.08]));
    cd.finish();
    bindings.push(
      { node: cg.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.15 },
      { node: cg.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.15 },
    );
    // The lever's pivot housing on the deck beside the seat.
    d.box([0.07, 0.2, 0.12], [x + 0.26, 0.7025, 1.82], body);
    const lg = group(cabin, `AW139-collective-${side}`, [x + 0.26, 0.8, 1.83]),
      ld = detailKit(lg, 'collective');
    turbineCollective(posedKit(ld, [0, 0, 0], [Math.atan2(0.37, 0.24), 0, 0]), {
      head: 'aw139',
      length: 0.5,
      side: -1,
    });
    ld.finish();
    bindings.push({ node: lg.name, source: 'power', property: 'rotation', axis: 'x', scale: -0.4 });
    for (const j of [-1, 1]) {
      // Broad pedals with toe brakes for the wheels, hung from the pedal box under the panel.
      const g = group(cabin, `AW139-pedal-${side}-${j}`, [x + j * 0.13, 0.69, 3.06]),
        dd = detailKit(g, 'pedal');
      pedalGeometry(dd, { style: 'airliner', side: j, scale: 0.78, lean: 0.3 });
      dd.finish();
      bindings.push({
        node: g.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        scale: -j * 0.04,
      });
    }
  }
  for (const zz of [0.62, -0.3, -1.22])
    for (const x of [-0.76, -0.25, 0.25, 0.76])
      rowSeat(d, {
        at: [x, 1.0, zz],
        floor: 0.3975,
        fabric: seat,
        metal: m.metal,
        belt,
      });
  // Overhead console tucked under the roof, behind the windscreen header; its pages read with the
  // head tipped back, their tops aft.
  const og = group(cabin, 'AW139-overhead', [0, 2.105, 1.85]),
    od = detailKit(og, 'overhead');
  od.add(roundedBox([0.42, 0.05, 0.7], 0.016, 1), body);
  const up = group(og, 'AW139-overhead-panels', [0, -0.0255, 0]);
  up.rotation.x = -Math.PI / 2;
  for (const [title, col, row, rows] of [
    ['CIRCUIT BREAKERS', 1, 0, breakers(['ESS', 'MAIN', 'EMER', 'NON ESS'], 5)],
    ['CIRCUIT BREAKERS 2', -1, 0, breakers(['ESS', 'MAIN', 'EMER', 'NON ESS'], 5)],
    [
      'ELECTRICAL',
      1,
      1,
      [
        ['T GEN 1', 'T EXT PWR', 'T GEN 2'],
        ['T BATT MAIN', 'T MASTER', 'T BATT AUX'],
      ],
    ],
    [
      'FUEL',
      -1,
      1,
      [
        ['T PUMP 1', 'K XFEED', 'T PUMP 2'],
        ['T SOV 1', 'T HYD', 'T SOV 2'],
      ],
    ],
    [
      'LIGHTS',
      1,
      2,
      [
        ['K INSTR', 'K CONSOLE', 'k STORM'],
        ['T POSN', 'T ANTI COLL', 'T LDG'],
      ],
    ],
    [
      'ICE / WIPERS',
      -1,
      2,
      [
        ['T PITOT 1', 'T PITOT 2', 'K WIPER'],
        ['T W/S HTR', 'K VENT', 'K HEATER'],
      ],
    ],
  ])
    switchPanel(up, `AW139-overhead-${title.toLowerCase().replaceAll(/[ /]+/g, '-')}`, {
      at: [col * 0.1, 0.225 - row * 0.225, 0],
      size: [0.19, 0.215],
      title: title.replace(' 2', ''),
      rows,
      colour: '#30363a',
      detail: 0.38,
    });
  od.finish();
  d.finish();
  return {
    nodes: ['cockpit'],
    bindings: [...bindings, ...ins.bindings],
    derived: ins.derived,
  };
}

/** The AW139 cyclic grip from its base (+Y up, trigger forward +Z, the pilot at -Z). */
function aw139Grip(d) {
  const P = partPalette();
  const parts = [
    [
      P.alloy,
      lathe(
        [
          [0, 0],
          [0.019, 0],
          [0.02, 0.014],
          [0, 0.014],
        ],
        16,
      ),
    ],
    [
      P.grip,
      gripBody([
        [0.012, 0, 0.019, 0.022, 2],
        [0.05, 0.004, 0.021, 0.025, 2],
        [0.1, 0.008, 0.021, 0.026, 2.1],
        [0.13, 0.016, 0.024, 0.03, 2.4],
        [0.152, 0.026, 0.029, 0.036, 2.8],
        [0.17, 0.032, 0.028, 0.034, 2.8],
        [0.178, 0.034, 0.016, 0.02, 2.4],
      ]),
    ],
    // Head: red guarded release, two beepers and the trim release.
    [P.red, place(roundedBox([0.018, 0.004, 0.026], 0.0015), [0.008, 0.18, 0.03], [0.3, 0, 0])],
    [P.black, place(new T.CylinderGeometry(0.0065, 0.0075, 0.006, 16), [-0.01, 0.18, 0.04])],
    [P.black, place(new T.CylinderGeometry(0.0055, 0.0065, 0.006, 16), [-0.008, 0.176, 0.016])],
    [
      P.black,
      place(
        new T.CylinderGeometry(0.0055, 0.0055, 0.008, 14),
        [0.004, 0.164, 0.002],
        [Math.PI / 2, 0, 0],
      ),
    ],
    // Radio trigger.
    [
      P.black,
      tube(
        [
          [0, 0.128, 0.044],
          [0, 0.116, 0.054],
          [0, 0.104, 0.05],
        ],
        0.0055,
        10,
      ),
    ],
  ];
  // SAS and trim release buttons down the front of the body.
  for (const y of [0.085, 0.06])
    parts.push([
      P.red,
      place(new T.CylinderGeometry(0.0055, 0.0055, 0.006, 14), [0, y, 0.031], [Math.PI / 2, 0, 0]),
    ]);
  addParts(d, parts);
}

/** Convex (z, y) outline with every corner rounded off `r` along both of its edges. */
function fillet(points, r) {
  return points.flatMap((p, i) => {
    const toward = (q) => {
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
          k = Math.min(r, l * 0.45) / l;
        return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
      },
      s = toward(points[(i + points.length - 1) % points.length]),
      e = toward(points[(i + 1) % points.length]);
    return [0, 0.25, 0.5, 0.75, 1].map((t) =>
      [0, 1].map((k) => (1 - t) * (1 - t) * s[k] + 2 * t * (1 - t) * p[k] + t * t * e[k]),
    );
  });
}
