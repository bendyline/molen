/** H145 D3, traced in meter space from Airbus Ground Rescue Booklet 3061-S-00
 * rev.1, page 4. Helionix face follows page 16; see reference-review.json.
 */

import { avionicsUnit } from './avionics-units.mjs';
import {
  bar,
  lathe,
  loftUp,
  partPalette,
  place,
  roundedBox,
  contour as superellipse,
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
  heliSignals,
  instrumentCase,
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
  gripBody,
  posedKit,
  turbineCollective,
} from './robinson-r44.mjs';
export const h145Frame = () => ({
  heli: true,
  fighter: false,
  large: false,
  radius: 0.865,
  cy: 1.45,
  ry: 0.95,
  cabinZ: 1.55,
  cabinWidth: 1.65,
  eye: [-0.43, 2.08, 1.55],
  panelZ: 2.24,
  floor: 0.86,
  mainRotorPosition: [0, 3.46, 0],
});
export function buildH145(s) {
  const root = new T.Group();
  root.name = s.slug;
  const white = mat('H145-white', '#e6e4db', { side: T.DoubleSide }),
    paint = mat('H145-blue', '#34667b', { side: T.DoubleSide }),
    trim = mat('H145-trim', '#232c30'),
    metal = mat('H145-metal', '#9ba5a6', { metalness: 0.72 }),
    glass = mat('H145-glass', '#a9c9d1', {
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.16,
    }),
    // The chin windows read dark tinted in the photos.
    tint = mat('H145-tinted-glass', '#2f464e', {
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    });
  const d = detailKit(root, 'H145-airframe');
  // Side profile and plan keep the fitted stations (nose half-width 0.36 m 0.12 m behind the tip
  // and 0.56 m at 0.35 m, roof 2.4 m). Head-on (Juno, Polizei and DRF photos) the cabin is a
  // rounded pod: widest at the window sills, with marked tumblehome to a narrower roof and a
  // flat, rolled-under belly. The wrap-around windscreen runs down to a dark nose cap with chin
  // windows below it, and all glazing curves with the skin.
  const shell = cabinShell(
    [
      // z, half width, keel, crown, widest at, superellipse exponent above / below it
      [3.38, 0.36, 1.1, 1.62, 1.36, 2.6, 2.4],
      [3.15, 0.56, 0.95, 1.845, 1.32, 2.8, 2.8],
      [2.86, 0.7, 0.78, 2.09, 1.26, 3.1, 4],
      [2.25, 0.8, 0.6, 2.36, 1.28, 3.3, 4.6],
      [1.72, 0.86, 0.51, 2.4, 1.3, 3.4, 4.8],
      [0.55, 0.865, 0.45, 2.38, 1.28, 3.4, 5],
      [-0.6, 0.865, 0.45, 2.32, 1.28, 3.4, 5],
      [-1.5, 0.78, 0.54, 2.25, 1.32, 3.2, 4.6],
      [-2.67, 0.36, 1.3, 2.13, 1.72, 2.6, 2.6],
    ],
    [3.51, 1.32, 0.45],
    // The clamshell doors round off under the boom root instead of ending in a flat bulkhead.
    [-2.8, 1.78, 0.5],
  );
  const zs = shell.samples(0.25),
    v = (z, y, side) => shell.vAt(z, y, side),
    roof = (z, x) => Math.sign(x) * shell.vAtX(z, Math.abs(x)),
    onRoof = (z, x, lift = 0) => {
      const a = roof(z, x),
        n = shell.normal(z, a);
      return shell.at(z, a).map((c, k) => c + n[k] * lift);
    };
  // Two windscreen halves either side of a slim post, wrapping round to the door posts. The
  // post edge is sampled along its length so it keeps one width down to the nose cap.
  const panes = [-1, 1].map((side) =>
      shell.region([
        ...[3.34, 3.1, 2.8, 2.45, 2.1, 1.72].map((z) => [z, roof(z, side * 0.035)]),
        [1.72, v(1.72, 2.22, side)],
        [2.25, v(2.25, 2.17, side)],
        [2.86, v(2.86, 1.88, side)],
        [3.12, v(3.12, 1.52, side)],
        [3.34, v(3.34, 1.4, side)],
      ]),
    ),
    chins = [-1, 1].map((side) =>
      shell.region(
        fillet(
          [
            [3.1, 1.42],
            [2.88, 1.8],
            [2.74, 0.9],
            [3.02, 1.02],
          ],
          0.06,
        ).map(([z, y]) => [z, y, side]),
      ),
    ),
    cap = shell.region([
      [3.36, -0.5],
      [3.6, -0.5],
      [3.6, 0.5],
      [3.36, 0.5],
    ]);
  const windows = [-1, 1].flatMap((side) =>
    [
      [
        [2.67, 1.76],
        [2.35, 2.0],
        [1.83, 2.12],
        [1.85, 1.43],
        [2.65, 1.47],
      ],
      [
        [1.64, 2.15],
        [0.68, 2.1],
        [0.69, 1.49],
        [1.64, 1.51],
      ],
      [
        [0.4, 2.03],
        [-0.23, 2.0],
        [-0.26, 1.53],
        [0.4, 1.54],
      ],
      [
        [-0.56, 1.97],
        [-0.94, 1.94],
        [-0.85, 1.54],
        [-0.57, 1.54],
      ],
      // Rounded corners on every pane (EAAA profile photo).
    ].map((a, i) => shell.region(fillet(a, i ? 0.09 : 0.1).map(([z, y]) => [z, y, side]))),
  );
  // Blue band low on the sides, one strip per skin bay so each piece stays convex.
  const bandZ = zs.filter((z) => z >= -2.67 && z <= 2.86),
    band = (z, side) => {
      const [, b] = shell.size(z);
      return [
        [z, b + 0.08, side],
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
      ...[...panes, ...windows].map((poly) => ({ poly, material: glass })),
      ...chins.map((poly) => ({ poly, material: tint })),
      { poly: cap, material: trim },
      ...bands.map((poly) => ({ poly, material: paint })),
    ],
    zs,
    28,
  );
  // The dark nose cap is single-sided trim: from the crew seats it vanished and the ground
  // showed through the nose beside the glareshield. An inward lining closes it.
  shell.build(d, trim, [], [3.345, ...zs.filter((z) => z > 3.345)], 28, 0.004);
  // The windscreen's cut is the hull of its corners, so its foot runs straight from the door post
  // to the nose cap, across the tops of the chin windows; their seals stop at it.
  const foot = [v(1.72, 2.22, 1), v(3.34, 1.4, 1)],
    sill = (z) => foot[0] + ((foot[1] - foot[0]) * (z - 1.72)) / 1.62;
  for (const poly of panes) shell.strip(d, poly, 0.028, trim);
  for (const poly of [
    ...chins.map((chin) =>
      chin.map(([z, a]) => [z, Math.sign(a) * Math.max(Math.abs(a), sill(z) + 0.003)]),
    ),
    ...windows,
  ])
    shell.strip(d, poly, 0.026, trim, false);
  for (const side of [-1, 1]) {
    const q = (z, y, lift = 0) => shell.point(z, y, side, lift);
    for (const a of [
      [
        [2.78, 1.72],
        [2.3, 2.2],
        [1.76, 2.23],
        [1.76, 0.93],
        [2.77, 0.99],
      ],
      [
        [1.7, 2.27],
        [0.57, 2.25],
        [0.57, 0.91],
        [1.7, 0.92],
      ],
      [
        [0.5, 2.2],
        [-1.24, 2.1],
        [-1.34, 0.8],
        [0.5, 0.8],
      ],
    ])
      shell.strip(d, shell.region(a.map(([z, y]) => [z, y, side])), 0.008, trim, false);
    d.rod(q(0.67, 1.33, 0.017), q(0.89, 1.33, 0.017), 0.015, metal);
    d.rod(q(1.9, 1.32, 0.013), q(2.04, 1.32, 0.013), 0.012, metal);
    // Sliding-door rail under the roof shoulder, standing off the skin far enough that the
    // faceted shoulder does not let it show inside the cabin.
    d.rod(q(0.45, 2.19, 0.026), q(-1.4, 2.11, 0.026), 0.014, metal);
    for (const z of [0.55, -0.8])
      for (const y of [0.98, 1.95]) d.box([0.035, 0.03, 0.07], q(z, y, 0.008), metal);
    for (const z of [1.41, -0.48]) {
      // Cross tubes leave the rolled belly corner (not the old flat wall line).
      d.rod([side * 0.55, 0.56, z], [side * 1.15, 0.06, z], 0.045, trim);
      // Brace from the skid up to the step's carrier tube (its top used to end in the air,
      // 10 cm over where the tube now runs).
      d.rod([side * 0.89, 0.35, z + 0.15], [side * 1.15, 0.08, z + 0.15], 0.02, metal);
    }
    outline(
      d,
      [
        [side * 1.15, 0.21, 2.05],
        [side * 1.15, 0.08, 1.84],
        [side * 1.15, 0.05, 1.6],
        [side * 1.15, 0.05, -0.84],
      ],
      0.05,
      trim,
      false,
    );
    d.box([0.26, 0.04, 0.62], [side * 1.02, 0.38, 0.2], trim);
    // The boarding step rides on a carrier tube slung between the two cross tubes (DRF photo),
    // running on to the forward brace: the tread used to hang in the air 0.2 m from the gear.
    d.rod([side * 0.89, 0.35, 1.58], [side * 0.89, 0.35, -0.48], 0.02, trim);
    for (const z of [1.7, 0.55, -1.2])
      for (let n = 0; n < 10; n++)
        d.add(new T.SphereGeometry(0.0035, 5, 3), metal, q(z, 0.99 + n * 0.1, 0.002));
    // Titles and registrations are livery lettering (liveries/aircraft/airbus-h145.mjs).
    // Rear clamshell seam and hinges, following the upward-sloping aft floor.
    const rear = [
      [-1.85, 0.85],
      [-2.6, 1.4],
      [-2.6, 2.06],
      [-1.85, 2.18],
    ];
    shell.strip(d, shell.region(rear.map(([z, y]) => [z, y, side])), 0.012, trim, false);
    for (const y of [1.5, 1.9]) d.box([0.045, 0.07, 0.04], q(-2.6, y, 0.015), metal);
  }
  // Twin engine cowlings stand above the cabin: upright flanks leaning in slightly under a
  // rounded crown, their foot following the roof as it rolls over the shoulders.
  const cr = (z, w, b, t) => {
    const foot = Math.min(b, shell.at(z, roof(z, w))[1] - 0.03),
      y = t - (t - foot) * 0.62;
    return {
      z,
      w,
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
  // The flanks keep their shape (feet 3 cm under the roof), but the side walls stop on
  // the skin and the underside rides 15 mm over it, re-fitted every 0.2 m between the stations
  // (each in-between arc on the old straight loft). The old straight underside ran below the
  // curved roof for 10-15 cm in from each foot: broad blue bands on the cabin ceiling.
  const section = ({ z, w, arc }) => {
    const roofY = (x) => shell.at(z, roof(z, x))[1],
      base = roofY(w) + 0.001;
    return {
      z,
      points: [
        [-w, base],
        ...arc,
        [w, base],
        ...[0.9, 0.75, 0.6, 0.4, 0.2, 0, -0.2, -0.4, -0.6, -0.75, -0.9].map((k) => [
          k * w,
          roofY(k * w) + 0.015,
        ]),
      ],
    };
  };
  const stations = [
    cr(1.48, 0.32, 2.36, 2.62),
    cr(0.68, 0.61, 2.37, 2.99),
    cr(-0.45, 0.65, 2.3, 3.0),
    cr(-1.5, 0.56, 2.23, 2.75),
    cr(-2.6, 0.3, 2.06, 2.35),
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
        arc: a.arc.map((p, j) => p.map((c, m) => mix(c, b.arc[j][m]))),
      });
    });
  });
  loft(d, cowls, paint);
  /** Half width of the cowling at station z and height y (its +X flank). */
  const cowlX = (z, y) => {
    const i = Math.max(
        1,
        cowls.findIndex((c) => c.z <= z),
      ),
      a = cowls[i - 1],
      b = cowls[i],
      u = (z - a.z) / (b.z - a.z),
      flank = a.points
        .slice(7, 15)
        .map((p, k) => p.map((c, j) => c + (b.points[k + 7][j] - c) * u));
    for (let k = 0; k < flank.length - 1; k++) {
      const [x0, y0] = flank[k],
        [x1, y1] = flank[k + 1];
      if ((y - y0) * (y - y1) <= 0) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0 || 1);
    }
    return flank.at(-1)[0];
  };
  for (const side of [-1, 1]) {
    // Flank intake grille and its slats, following the cowling's lean into the crown.
    for (let i = 0; i < 7; i++) {
      const y = 2.49 + i * 0.04;
      if (i < 6) {
        const x0 = cowlX(-0.05, y + 0.02),
          x1 = cowlX(-0.25, y + 0.02);
        quad(
          d,
          [side * (x0 + 0.004), y, -0.05],
          [side * (x1 + 0.004), y, -0.25],
          [side * (x1 + 0.004), y + 0.04, -0.25],
          [side * (x0 + 0.004), y + 0.04, -0.05],
          trim,
          [side, 0, 0],
        );
      }
      d.rod(
        [side * (cowlX(-0.05, y) + 0.01), y, -0.05],
        [side * (cowlX(-0.25, y) + 0.01), y, -0.25],
        0.006,
        metal,
      );
    }
    d.rod([side * 0.47, 2.62, -1.3], [side * 0.49, 2.64, -1.83], 0.115, metal);
    d.add(new T.CircleGeometry(0.096, 16).rotateY(Math.PI), trim, [side * 0.49, 2.64, -1.84]);
    outline(
      d,
      [
        [0.48, 2.83],
        [-0.4, 2.83],
        [-1.6, 2.63],
      ].map(([z, y]) => [side * (cowlX(z, y) + 0.003), y, z]),
      0.003,
      metal,
      false,
    );
  }
  const boom = (z, w, y, h) => ({
    z,
    points: Array.from({ length: 12 }, (_, i) => [
      Math.sin((i * Math.PI) / 6) * w,
      y + Math.cos((i * Math.PI) / 6) * h,
    ]),
  });
  loft(
    d,
    [
      boom(-2.4, 0.31, 2.1, 0.28),
      boom(-4.3, 0.19, 2.1, 0.22),
      boom(-5.8, 0.16, 2.09, 0.19),
      boom(-6.4, 0.14, 2.1, 0.15),
    ],
    paint,
  );
  for (const z of [-2.7, -3.7, -4.7, -5.7]) {
    const u = (-z - 2.4) / 4;
    outline(
      d,
      boom(z, 0.31 - u * 0.17, 2.1, 0.28 - u * 0.13).points.map((p) => [...p, z]),
      0.0025,
      metal,
    );
  }
  // Fenestron has a real through-duct; no opaque disk behind its ten blades. The shroud is
  // 0.4 m thick round the duct and its faces bevel down to a slim rim, so from the rear it
  // reads as a faired duct, not a plate; the fin above it thins toward the tip.
  // The shroud rounds off behind and under the duct (side photographs): the booklet trace's
  // four corners there made a hexagon of it.
  const cy = 2.12,
    cz = -7.02,
    yz = [
      [2.3, -5.91],
      [3.96, -7.06],
      [4, -8.1],
      ...[45, 63, 81, 99, 117, 135, 153, 171, 186, 200].map((deg) => {
        const a = (deg * Math.PI) / 180,
          rr = deg < 120 ? 1.16 : 1.16 + (0.04 * (deg - 120)) / 80;
        return [cy + rr * Math.cos(a), cz - rr * Math.sin(a)];
      }),
      [1.63, -6.28],
    ],
    r = 0.575,
    half = (y) => (y <= 2.75 ? 0.2 : 0.2 - (0.08 * (y - 2.75)) / 1.25),
    rim = (y) => half(y) * 0.4;
  const circle = (x) =>
    Array.from({ length: 40 }, (_, i) => [
      x,
      cy + Math.sin((i * Math.PI) / 20) * r,
      cz + Math.cos((i * Math.PI) / 20) * r,
    ]);
  // Inward (y, z) normal of an outline edge, and the outline mitred 0.1 m inward.
  const turn = Math.sign(
      yz.reduce((sum, p, i) => {
        const q = yz[(i + 1) % yz.length];
        return sum + p[0] * q[1] - q[0] * p[1];
      }, 0),
    ),
    inward = (p, q) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [(-(q[1] - p[1]) / l) * turn, ((q[0] - p[0]) / l) * turn];
    },
    inset = yz.map((p, i) => {
      const a = inward(yz[(i + yz.length - 1) % yz.length], p),
        b = inward(p, yz[(i + 1) % yz.length]),
        m = [a[0] + b[0], a[1] + b[1]],
        l = Math.hypot(...m),
        k = 0.1 / ((m[0] / l) * a[0] + (m[1] / l) * a[1]);
      return [p[0] + (m[0] / l) * k, p[1] + (m[1] / l) * k];
    });
  for (const side of [-1, 1]) {
    sheet(
      d,
      inset.map(([y, z]) => [side * half(y), y, z]),
      paint,
      [side, 0, 0],
      [circle(side * 0.2)],
    );
    outline(d, circle(side * 0.205), 0.03, white);
    for (let i = 0; i < yz.length; i++) {
      const j = (i + 1) % yz.length,
        n = inward(yz[i], yz[j]);
      quad(
        d,
        [side * rim(yz[i][0]), ...yz[i]],
        [side * rim(yz[j][0]), ...yz[j]],
        [side * half(inset[j][0]), ...inset[j]],
        [side * half(inset[i][0]), ...inset[i]],
        paint,
        [side, -n[0], -n[1]],
      );
    }
  }
  for (let i = 0; i < yz.length; i++) {
    const a = yz[i],
      b = yz[(i + 1) % yz.length],
      n = inward(a, b);
    quad(d, [-rim(a[0]), ...a], [-rim(b[0]), ...b], [rim(b[0]), ...b], [rim(a[0]), ...a], paint, [
      0,
      -n[0],
      -n[1],
    ]);
  }
  const l = circle(-0.2),
    rr = circle(0.2);
  for (let i = 0; i < 40; i++)
    quad(d, l[i], l[(i + 1) % 40], rr[(i + 1) % 40], rr[i], trim, [
      0,
      -Math.sin((i * Math.PI) / 20),
      -Math.cos((i * Math.PI) / 20),
    ]);
  for (const side of [-1, 1]) {
    // The stabilizer runs out to its endplate (6 mm short, so its tip rib does not lie in the
    // plate). It used to stop 8.5 cm inboard with only the leading-edge rod between them.
    wing(
      d,
      [
        [side * 0.15, 2.1, -5.18, -5.76],
        [side * 1.349, 2.1, -5.18, -5.76],
      ],
      white,
      0.07,
    );
    sheet(
      d,
      [
        [side * 1.355, 2.06, -5.1],
        [side * 1.355, 2.26, -5.2],
        [side * 1.355, 2.26, -5.83],
        [side * 1.355, 2.06, -5.86],
      ],
      paint,
      [side, 0, 0],
    );
    d.rod([side * 1.27, 2.1, -5.19], [side * 1.355, 2.1, -5.19], 0.014, white);
    d.box([0.035, 0.04, 0.05], [side * 1.355, 2.22, -5.25], side < 0 ? d.green : d.red);
  }
  const tr = group(root, 'tail-rotor', [0, cy, cz]),
    td = detailKit(tr, 'H145-fenestron');
  const fan = mat('H145-fan-blades', '#232c30', { side: T.DoubleSide });
  td.rod([-0.2, 0, 0], [0.23, 0, 0], 0.09, metal);
  for (const deg of [0, 32, 70, 108, 141, 180, 212, 250, 288, 321]) {
    const a = (deg * Math.PI) / 180,
      q = (r, t) => [0, Math.sin(a) * r + Math.cos(a) * t, Math.cos(a) * r - Math.sin(a) * t];
    sheet(td, [q(0.1, -0.035), q(0.55, -0.035), q(0.55, 0.035), q(0.1, 0.06)], fan, [1, 0, 0]);
  }
  td.finish();
  for (const a of [0, 2.1, 4.2])
    d.rod([0.13, cy, cz], [0.13, cy + Math.sin(a) * 0.57, cz + Math.cos(a) * 0.57], 0.025, metal);
  const mast = group(root, 'H145-mast', [0, 3.46, 0]),
    md = detailKit(mast, 'mast');
  md.rod([0, -0.58, 0], [0, 0.03, 0], 0.055, metal);
  md.ring(0.18, 0.025, [0, -0.28, 0], metal, 'y');
  // The swashplate is a plate on the mast with that ring as its rim; the bare ring hung round
  // the mast without touching it.
  md.add(new T.CylinderGeometry(0.168, 0.168, 0.03, 16), metal, [0, -0.28, 0]);
  md.finish();
  const rotor = group(mast, 'main-rotor'),
    rd = detailKit(rotor, 'H145-five-blade-head');
  rd.add(new T.SphereGeometry(1, 20, 8).scale(0.34, 0.12, 0.34), paint, [0, 0.04, 0]);
  for (let i = 0; i < 5; i++) {
    const a = ((i * 72 + 28) * Math.PI) / 180,
      g = group(rotor, `H145-blade-${i}`),
      dd = detailKit(g, 'blade');
    g.rotation.y = -a;
    dd.rod([0.12, -0.03, 0], [0.62, 0, 0], 0.04, metal);
    dd.rod([0.2, -0.27, 0.05], [0.5, 0, 0.09], 0.016, metal);
    wing(
      dd,
      [
        [0.46, 0, 0.15, -0.18],
        [1.6, 0, 0.17, -0.17],
        [5.2, 0.03, 0.15, -0.15],
        [5.4, 0.045, 0.1, -0.13],
      ],
      trim,
      0.035,
    );
    dd.box([0.12, 0.007, 0.27], [5.3, 0.053, -0.01], white);
    dd.finish();
  }
  rd.finish();
  d.rod([0, 2.37, 1.5], [0, 2.73, 1.0], 0.008, trim);
  d.rod([0, 2.3, -3.6], [0, 2.8, -3.8], 0.008, trim);
  // Beacon seated 1 cm into the fin cap (3.96 m here); it used to hover 4 cm over it.
  d.box([0.055, 0.05, 0.055], [0, 3.975, -7.1], d.red);
  for (const side of [-1, 1]) {
    // Park beside the centre post. Follow the curved pane instead of
    // cutting a chord through the pilot's forward sightline.
    const hub = onRoof(3.21, side * 0.109, 0.004);
    const elbow = onRoof(2.86, side * 0.084, 0.024);
    d.rod(hub, elbow, 0.007, trim);
    d.rod(elbow, onRoof(2.86, side * 0.066, 0.007), 0.008, trim);
    const blade = [3.11, 2.99, 2.86, 2.73, 2.6, 2.47].map((z) => onRoof(z, side * 0.066, 0.007));
    for (let i = 1; i < blade.length; i++) d.rod(blade[i - 1], blade[i], 0.005, trim);
  }
  d.finish();
  const interior = cockpit(root, { trim, metal }, shell, { panes, windows, sill });
  cleanGeometry(root);
  return {
    root,
    frame: h145Frame(),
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

function cockpit(root, m, shell, { panes, windows, sill }) {
  const cabin = group(root, 'cockpit'),
    bindings = [],
    // Neutral dark gray panel and black trim (H145 and UH-72B cockpit photographs), not the
    // blue slate it was.
    face = mat('H145-panel', '#363b3f'),
    seat = mat('H145-seats', '#3b4246', { roughness: 0.92 }),
    welt = mat('H145-seat-edge', '#2f3538', { roughness: 0.92 }),
    bucket = mat('H145-seat-shell', '#5f6668', { roughness: 0.7 }),
    belt = mat('H145-harness', '#8f928d', { roughness: 0.95 }),
    // Headliner and door skins are light gray (UH-72A/B and H145M cabin photographs).
    lining = mat('H145-cabin-lining', '#a2a5a1', { roughness: 0.9 }),
    ceiling = mat('H145-headliner', '#b0b1ab', { roughness: 0.95 }),
    footwell = mat('H145-footwell', '#30363a', { roughness: 0.92 }),
    carpet = mat('H145-floor', '#3a4043', { roughness: 0.97 }),
    z = 2.24,
    middle = [0, 1.9, 1.4];
  root.userData.cabinLining = {
    frame: '#a2a5a1',
    ceiling: '#b0b1ab',
    wall: '#a2a5a1',
    floor: '#3a4043',
  };
  const wall = (zz, y) => Math.abs(shell.at(zz, shell.vAt(zz, y, 1))[0]);
  // Dark frames of the chin windows, clear of the windscreen's foot.
  const toes = [-1, 1].map((side) =>
    fillet(
      [
        [3.09, sill(3.09) + 0.015],
        [2.87, sill(2.87) + 0.015],
        [2.74, shell.vAt(2.74, 0.9, 1)],
        [3.02, shell.vAt(3.02, 1.02, 1)],
      ].map(([zz, v]) => [zz, v * 5]),
      0.06,
    ).map(([zz, v]) => [zz, (side * v) / 5]),
  );

  // Cabin trim 3 cm inside the skin, open at every window; the nose below the windscreen, round
  // the pedals and the chin windows, is dark.
  let d = detailKit(cabin, 'H145-lining');
  shell.build(
    d,
    lining,
    [
      ...[...panes, ...windows, ...toes.map(shell.region)].map((poly) => ({
        poly,
        material: null,
      })),
      ...[-1, 1].map((side) => ({
        poly: shell.region([
          [2.42, 1.42, side],
          [3.5, 1.42, side],
          [3.5, 0.5 * side],
          [2.42, 0.5 * side],
        ]),
        material: footwell,
      })),
      {
        poly: [
          [-2.32, -0.16],
          [1.7, -0.16],
          [1.7, 0.16],
          [-2.32, 0.16],
        ],
        material: ceiling,
      },
    ],
    [...shell.samples(0.28).filter((q) => q > -2.32 && q < 3.3), 3.36],
    20,
    0.03,
  );
  // Moulded frames: light round the door windows, black round the windscreen and its chin
  // windows, with one black cover down the post between the halves.
  for (const poly of windows)
    shellTrim(d, shell, poly, lining, {
      eye: middle,
      width: 0.024,
      round: 0,
      raise: 0.008,
    });
  for (const poly of toes)
    shellTrim(d, shell, poly, footwell, { eye: middle, width: 0.02, round: 0 });
  for (const poly of panes)
    shellTrim(d, shell, poly, footwell, { eye: middle, width: 0.03, round: 0.06, raise: 0.02 });
  postTrim(
    d,
    Array.from({ length: 13 }, (_, i) => shell.at(1.7 + (1.66 * i) / 12, 0)),
    middle,
    footwell,
    { width: 0.092, depth: 0.044 },
  );
  // The rear of the pod: a trimmed bulkhead over the clamshell doors. The boom's root showed
  // through the open dome before.
  sheet(
    d,
    Array.from({ length: 32 }, (_, j) => {
      const p = shell.at(-2.3, -0.5 + j / 32),
        n = shell.normal(-2.3, -0.5 + j / 32);
      return [p[0] - n[0] * 0.03, p[1] - n[1] * 0.03, -2.3];
    }),
    lining,
    [0, 0, 1],
  );
  d.finish();

  // The raised deck, trimmed to the shell's belly corners.
  d = detailKit(cabin, 'H145-deck');
  const deck = 0.88;
  fittedFloor(
    d,
    [-2, -1.5, -0.6, 0.55, 1.72, 2.25, 2.6].map((q) => ({
      z: q,
      points: Array.from({ length: 48 }, (_, j) => shell.at(q, -0.5 + j / 48).slice(0, 2)),
    })),
    carpet,
    { y: deck, front: 2.5, back: -1.845, width: 1.6, thickness: 0.04 },
  );
  const hide = { cushion: seat, trim: welt, shell: bucket, strap: belt };
  for (const side of [-1, 1]) {
    crewSeat(d, 'bench', {
      places: 1,
      at: [side * 0.43, 1.3, 1.44],
      floor: 1.3 - deck,
      width: 0.47,
      back: 0.6,
      palette: hide,
    });
    for (const x of [0.29, 0.57])
      d.box([0.03, 0.018, 0.74], [side * x, deck + 0.009, 1.56], m.metal);
    for (const x of [0.31, 0.55])
      treadPlate(
        d,
        [
          [side * x - 0.055, 1.98],
          [side * x + 0.055, 1.98],
          [side * x + 0.055, 2.28],
          [side * x - 0.055, 2.28],
        ],
        deck,
        welt,
        m.trim,
      );
  }
  for (const row of [0.06, -1.08])
    crewSeat(d, 'bench', {
      at: [0, 1.26, row],
      places: 3,
      width: 0.47,
      back: 0.6,
      floor: 1.26 - deck,
      palette: hide,
    });
  d.finish();

  // The Helionix panel, authored on the 1335 px page preview. The screens are 6 by 8 in, which
  // makes the face 0.74 m wide; a front-quarter photograph shows as compact a hood.
  d = detailKit(cabin, 'H145-instrument-panel');
  const k = ((1.16 / 910) * 0.1524) / 0.239,
    px = (u) => (665 - u) * k,
    py = (v) => 1.85 - (v - 640) * k,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz],
    board = [
      [210, 1010],
      [213, 730],
      [222, 660],
      [262, 628],
      [470, 617],
      [825, 617],
      [1060, 628],
      [1100, 660],
      [1112, 735],
      [1110, 1024],
      [1088, 1047],
      [908, 1067],
      [877, 1115],
      [448, 1125],
      [421, 1091],
      [246, 1051],
    ].map(([u, v]) => [px(u), py(v)]);
  // A broad black visor that overhangs the screens by a hand's breadth, its ears dropping to
  // mid-screen (H145 and UH-72B cockpit photographs).
  instrumentCase(d, {
    outline: board.slice(0, 10),
    z,
    deep: 0.24,
    back: 0.84,
    thickness: 0.017,
    face,
    hood: m.trim,
    over: (_x, y) => 0.008 + 0.09 * smoothstep(py(900), py(690), y),
  });
  // The face runs on under the hood's feet to the engine control panel.
  sheet(
    d,
    [board[0], ...board.slice(9)].map(([x, y]) => [x, y, z]),
    face,
    [0, 0, -1],
  );
  d.add(roundedBox([0.35, 0.05, 0.12], 0.01, 1, 2).translate(0, 1.462, z + 0.062), face);
  const screen = [0.1524, 0.2057],
    keys = { colour: '#24292c', keyColour: '#4b5357' };
  for (const [name, u, page] of [
    ['pilot', 974, 'pfd'],
    ['engine', 718, 'engine'],
    ['copilot', 346, 'pfd'],
  ])
    glassScreen(cabin, `H145-mfd-${name}`, {
      at: at(u, 888, -0.012),
      size: screen,
      page,
      style: 'epic',
      engine: 'turboshaft',
      engines: 2,
      bezel: {
        width: [0.02, 0.021],
        depth: 0.013,
        ...keys,
        keys: { left: 8, right: 8, top: 6, bottom: 6 },
        knobs: [[0.083, -0.116, 0.0065]],
      },
    });
  // The standby instrument between the copilot's and the engine display, a clock under it.
  glassScreen(cabin, 'H145-standby', {
    at: at(530, 815, -0.012),
    size: [0.058, 0.058],
    page: 'standby',
    style: 'epic',
    bezel: { width: [0.009, 0.012], depth: 0.014, ...keys, knobs: [[0.028, -0.036, 0.005]] },
  });
  const ins = instrumentGeometry(cabin, 'H145', { flange: false }),
    signals = heliSignals('H145', ins.derived);
  glassScreen(cabin, 'H145-clock', {
    at: at(530, 920, -0.008),
    size: [0.05, 0.022],
    page: 'text',
    style: 'mono',
    lines: ['10:24:36'],
    bezel: { width: [0.008, 0.01], depth: 0.008, ...keys, keys: { bottom: 2 } },
  });
  switchPanel(cabin, 'H145-reversion', {
    at: at(530, 995, -0.003),
    size: [0.07, 0.07],
    rows: [
      ['k BRT 1', 'k BRT 2'],
      ['k STBY', 'k PEDAL'],
    ],
    colour: '#363b3f',
    depth: 0.003,
    screws: false,
    detail: 0.5,
  });
  // Warning unit under the visor: fire buttons under guards at its ends, cautions between.
  switchPanel(cabin, 'H145-warnings', {
    at: at(675, 700, -0.004),
    size: [0.3, 0.036],
    rows: [
      [
        'G FIRE 1',
        '!ENG FAIL',
        '!ROTOR RPM',
        '!BAT OVHT',
        'MASTER',
        'MASTER',
        '!XMSN OIL',
        '!BAT DISC',
        '!ENG FAIL',
        'G FIRE 2',
      ].map((text) => (text.startsWith('G ') ? text : `A ${text}`)),
    ],
    colour: '#1b2022',
    depth: 0.006,
    detail: 0.6,
  });
  // Engine main switches (FLIGHT / IDLE / OFF) at the ends of the engine control panel under
  // the center display (VFS photograph of N515AH, Heli-Expo 2019; ADAC ground rescue booklet):
  // yellow levers, each with its red flip guard outboard. Together they are the engine master.
  switchPanel(cabin, 'H145-engine-control', {
    at: at(710, 1080, -0.003),
    size: [0.3, 0.05],
    rows: [['P FLIGHT IDLE OFF', 'k TRAIN', 'B TEST', 'k VENT', 'P FLIGHT IDLE OFF']],
    weights: [1],
    colour: '#2b3033',
    depth: 0.004,
    detail: 0.5,
  });
  for (const [n, u] of [
    [1, 562],
    [2, 858],
  ]) {
    d.box([0.006, 0.034, 0.02], at(u + (n === 1 ? -16 : 16), 1080, -0.014), d.red);
    d.add(
      new T.CylinderGeometry(0.0075, 0.0075, 0.012, 14).rotateX(Math.PI / 2),
      m.metal,
      at(u, 1080, -0.01),
    );
    const { d: lever } = authoredControl(
      cabin,
      `H145-eng-mode-${n}`,
      at(u, 1080, -0.015),
      [0, Math.PI / 2, 0],
      {
        action: 'engine',
        motion: { property: 'rotation', axis: 'z', scale: 1.05, offset: -1.05 },
      },
    );
    engineMainSwitch(lever);
    lever.finish();
  }
  for (const u of [250, 440, 890, 1075])
    d.add(
      new T.CircleGeometry(0.003, 8).rotateY(Math.PI),
      m.metal,
      at(u, u < 300 || u > 1000 ? 1030 : 1050, -0.002),
    );
  d.finish();

  // The console: a long slope from under the panel to the seats with the two navigators side by
  // side at its head (VFS photograph of N515AH, Heli-Expo 2019; AERO 2016 H145), then the ELT
  // strip, the crew's audio panels, the autopilot and the breakers nobody reaches in flight.
  d = detailKit(cabin, 'H145-console');
  const head = [2.2, 1.452],
    end = [1.6, 1.04];
  consoleBlock(d, {
    profile: [[1.57, deck - 0.01], end, head, [2.36, 1.452], [2.42, 1.2], [2.42, deck - 0.01]],
    x: 0,
    width: 0.37,
    bevel: 0.01,
    material: face,
  });
  const slope = group(cabin, 'H145-pedestal', [0, head[1], head[0]]);
  slope.rotation.x = Math.atan2(head[0] - end[0], head[1] - end[1]);
  for (const side of [-1, 1]) {
    avionicsUnit(slope, `H145-gtn750-${side < 0 ? 'pilot' : 'copilot'}`, 'gtn750', {
      at: [side * 0.082, -0.1, -0.004],
      depth: 0.012,
    });
    avionicsUnit(slope, `H145-audio-${side < 0 ? 'pilot' : 'copilot'}`, 'audio', {
      at: [side * 0.082, -0.255, -0.004],
      depth: 0.012,
      colour: '#1a1e20',
    });
  }
  switchPanel(slope, 'H145-elt', {
    at: [0, -0.205, -0.004],
    size: [0.32, 0.04],
    rows: [['P ELT', 'G ARM ON', 'P PED LT', 'k BRT', 'T EMER FLT', 'T SHED']],
    colour: '#1f2426',
    detail: 0.5,
  });
  switchPanel(slope, 'H145-autopilot', {
    at: [0, -0.34, -0.004],
    size: [0.32, 0.085],
    title: 'AFCS',
    rows: [
      ['B AP1', 'B AP2', 'B BKUP', 'B A.TRIM', 'B TCAS', 'B TAWS'],
      ['T PITOT', 'T HYD', 'T FUEL', 'T XFER F', 'T XFER A', 'T HORN'],
    ],
    colour: '#1f2426',
    detail: 0.5,
  });
  switchPanel(slope, 'H145-breakers', {
    at: [0, -0.55, -0.004],
    size: [0.32, 0.27],
    title: 'MISSION EQUIPMENT',
    rows: breakers(['ESS 1', 'ESS 2', 'SHED 1', 'SHED 2'], 9, [
      'MFD',
      'AMC',
      'AHRS',
      'FADEC',
      'COM',
      'NAV',
      'ICS',
      'XPDR',
      'LTS',
    ]),
    colour: '#1f2426',
    detail: 0.3,
  });
  d.finish();

  for (const side of [-1, 1]) {
    const x = side * 0.43;
    // Cranked cyclic with the Helionix grip: four-way trim beeper on the head, the AP/trim
    // release and the red cargo-hook guard under the thumb, the radio trigger in front.
    crewControl(cabin, bindings, 'cyclic', `H145-cyclic-${side}`, [x, deck, 1.86], (kit) => {
      addParts(kit, [
        [
          m.trim,
          lathe(
            [
              [0, 0],
              [0.05, 0],
              [0.047, 0.014],
              [0.035, 0.024],
              [0.033, 0.036],
              [0.023, 0.05],
              [0.02, 0.065],
              [0, 0.065],
            ],
            18,
            28,
          ),
        ],
        [
          kit.dark,
          tube(
            [
              [0, 0.05, 0],
              [0, 0.29, 0],
              [0, 0.35, -0.07],
              [0, 0.42, -0.18],
              [0, 0.47, -0.207],
              [0, 0.545, -0.21],
            ],
            0.014,
            14,
          ),
        ],
      ]);
      h145Grip(posedKit(kit, [0, 0.54, -0.21]));
    });
    crewControl(
      cabin,
      bindings,
      'collective',
      `H145-collective-${side}`,
      [x + 0.29, 1.05, 1.14],
      (kit) =>
        turbineCollective(posedKit(kit, [0, 0, 0], [Math.atan2(0.45, 0.14), 0, 0]), {
          head: 'h145',
          length: 0.52,
          side: -1,
        }),
    );
    footPedals(cabin, bindings, (j) => `H145-pedal-${side}-${j}`, [x, 1.02, 2.28], 0.12, {
      scale: 1.12,
      lean: 0.25,
      drop: 0.1,
    });
  }

  // The brackets the collectives hinge in, on the floor either side.
  d = detailKit(cabin, 'H145-collective-mounts');
  for (const side of [-1, 1]) collectiveMount(d, [side * 0.43 + 0.29, 1.05, 1.14], 0.88, m.metal);
  d.finish();

  // Door fittings under the front windows, and the pockets below them.
  d = detailKit(cabin, 'cockpit-side-trim');
  for (const side of [-1, 1])
    doorFittings(d, {
      side,
      wall,
      inset: 0.046,
      pull: [
        [2.3, 1.38],
        [2.08, 1.38],
      ],
      latch: [1.94, 1.35, -0.07],
      pocket: [2.24, 1.84, 1.0, 1.15],
      metal: m.metal,
      dark: m.trim,
      material: welt,
      handle: d.red,
    });
  // Rotor brake (ADAC ground rescue booklet): a floor lever outboard of the pilot's (right)
  // seat, pulled back to brake: rubber boot, gray shaft with a yellow band, release knob on top.
  addParts(
    d,
    [
      [
        d.dark,
        lathe(
          [
            [0.03, 0],
            [0.028, 0.012],
            [0.016, 0.04],
            [0.011, 0.06],
            [0, 0.062],
          ],
          14,
        ).translate(0, 0.878, 0),
      ],
      [m.metal, bar([0, 0.88, -0.012], [0, 1.3, 0.11], 0.0095, 12)],
      [d.amber, bar([0, 1.13, 0.051], [0, 1.18, 0.066], 0.0105, 12)],
      [d.dark, place(roundedBox([0.03, 0.05, 0.03], 0.01), [0, 1.31, 0.115], [0.28, 0, 0])],
    ].map(([material, geometry]) => [material, geometry.translate(-0.725, 0, 1.18)]),
  );
  d.finish();

  // Overhead console (UH-72B photographs, SC National Guard 2023; UH-72A, DVIDS 2024; the H145
  // D3 keeps this upper console): one dark moulded console on the centerline, a shield widest
  // over the crew's heads that narrows into a neck running forward along the windscreen post
  // between the upper panes. Circuit breakers in two blocks fill its aft two-thirds; rows of
  // toggles cross its forward end. No engine controls here.
  d = detailKit(cabin, 'H145-overhead');
  d.add(
    place(
      loftUp(
        [
          // [z, half width, underside y, top y]
          [1.06, 0.16, 2.305, 2.372],
          [1.075, 0.212, 2.292, 2.372],
          [1.1, 0.235, 2.288, 2.372],
          [1.3, 0.23, 2.288, 2.372],
          [1.48, 0.2, 2.289, 2.372],
          [1.6, 0.152, 2.295, 2.372],
          [1.7, 0.092, 2.305, 2.372],
          [1.8, 0.06, 2.317, 2.372],
          [1.95, 0.048, 2.333, 2.37],
          [2.08, 0.045, 2.343, 2.359],
        ].map(([zz, w, under, over]) => ({
          y: zz,
          points: superellipse(0, -(under + over) / 2, w, (over - under) / 2, 24, 6),
        })),
      ),
      [0, 0, 0],
      [Math.PI / 2, 0, 0],
    ),
    face,
  );
  const overhead = {
    rotation: [-Math.PI / 2, 0, 0],
    colour: '#1c2123',
    depth: 0.003,
    screws: false,
  };
  for (const side of [-1, 1])
    switchPanel(cabin, `H145-overhead-breakers-${side}`, {
      ...overhead,
      at: [side * 0.105, 2.2875, 1.25],
      size: [0.19, 0.28],
      rows: breakers(['ESS', 'BATT', 'GEN', 'NON ESS'], 7, [
        'PUMP',
        'PROBE',
        'FIRE',
        'START',
        'IGN',
        'LTS',
        'WIPER',
      ]),
      detail: 0.3,
    });
  switchPanel(cabin, 'H145-overhead-switches', {
    ...overhead,
    at: [0, 2.2875, 1.49],
    size: [0.33, 0.13],
    rows: [
      ['G BAT MSTR', 'T GEN 1', 'T GEN 2', 'T AVIO 1', 'T AVIO 2', 'T STBY', 'T EPU', 'G EMER'],
      ['T POS', 'T A/COL', 'T STROBE', 'T INSTR', 'T CABIN', 'T WIPER', 'T VENT', 'T BLEED'],
    ],
    detail: 0.4,
  });
  d.finish();
  whiskyCompass(cabin, 'H145', ins, {
    at: [0, 2.13, 2.36],
    size: 0.026,
    mount: [0, 2.24, 2.42],
    source: signals.trueHeading,
  });
  return {
    nodes: ['cockpit'],
    bindings: [...ins.bindings, ...bindings],
    derived: ins.derived,
  };
}

/** An engine main switch from its pivot, in a mount turned so local +X points at the crew and
 * the bound rotation about local Z swings it from FLIGHT (up) through IDLE to OFF (down): an
 * alloy stem and the yellow teardrop paddle, its broad face toward the crew. */
function engineMainSwitch(d) {
  const P = partPalette(),
    up = 0.5,
    tip = [Math.cos(up) * 0.01, Math.sin(up) * 0.01, 0];
  addParts(d, [
    [P.alloy, bar([0, 0, 0], tip, 0.0026, 10)],
    [
      P.yellow,
      place(
        lathe(
          [
            [0, 0],
            [0.0042, 0.002],
            [0.0046, 0.011],
            [0.0072, 0.021],
            [0.0078, 0.027],
            [0.0052, 0.033],
            [0, 0.034],
          ],
          14,
        ),
        tip,
        [0, 0, up - Math.PI / 2],
        [0.55, 1, 1],
      ),
    ],
  ]);
}

/** The Helionix cyclic grip from its base (+Y up, trigger forward +Z, the pilot at -Z). */
function h145Grip(d) {
  const P = partPalette();
  addParts(d, [
    [
      P.alloy,
      lathe(
        [
          [0, 0],
          [0.017, 0],
          [0.018, 0.012],
          [0, 0.012],
        ],
        16,
      ),
    ],
    [
      P.grip,
      gripBody([
        [0.01, 0, 0.017, 0.019, 2],
        [0.045, 0.002, 0.0195, 0.022, 2],
        [0.085, 0.004, 0.0195, 0.022, 2.1],
        [0.11, 0.01, 0.023, 0.026, 2.4],
        [0.13, 0.016, 0.027, 0.03, 2.8],
        [0.147, 0.018, 0.026, 0.029, 2.8],
        [0.155, 0.018, 0.015, 0.018, 2.4],
      ]),
    ],
    // Four-way beeper: a cross hat on a boss, under the thumb on the head.
    [P.black, place(new T.CylinderGeometry(0.008, 0.009, 0.006, 16), [0.004, 0.157, 0.006])],
    [P.black, place(roundedBox([0.016, 0.004, 0.006], 0.0015), [0.004, 0.161, 0.006])],
    [P.black, place(roundedBox([0.006, 0.004, 0.016], 0.0015), [0.004, 0.161, 0.006])],
    // AP/trim release on the back of the head, the red cargo release under its guard.
    [
      P.black,
      place(
        new T.CylinderGeometry(0.0055, 0.0055, 0.008, 14),
        [-0.008, 0.142, -0.012],
        [Math.PI / 2, 0, 0],
      ),
    ],
    [P.red, place(roundedBox([0.01, 0.01, 0.008], 0.002), [0.02, 0.138, -0.006])],
    [P.black, place(roundedBox([0.003, 0.016, 0.016], 0.001), [0.027, 0.14, -0.004])],
    [P.yellow, place(roundedBox([0.01, 0.008, 0.008], 0.002), [-0.022, 0.133, 0.012])],
    // Radio trigger in front.
    [
      P.black,
      tube(
        [
          [0, 0.112, 0.026],
          [0, 0.1, 0.036],
          [0, 0.088, 0.032],
        ],
        0.005,
        10,
      ),
    ],
  ]);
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
