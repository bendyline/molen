/** Cessna 172S NAV III / GFC700, 2007 handbook panel. +Z forward; main axle origin.
 * Independent dimensions govern span, length, wheelbase, propeller and display size.
 * The published three-view is schematic: see reference-review.json for residuals.
 */
import { avionicsUnit } from './avionics-units.mjs';
import { cockpitBulkhead } from './cockpit-fit.mjs';
import {
  bar,
  flapSelectorGeometry,
  lathe,
  leverGate,
  leverGeometry,
  place,
  pushPullGeometry,
  roundedBox,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { finishCockpit } from './cockpit-surfaces.mjs';
import { g1000Screens, g1000Sources } from './g1000-panel.mjs';
import { cabinLiner, gaPedal, placedKit, pushPullKit } from './ga-cabin.mjs';
import {
  archOutline,
  armrestDepth,
  armrestRows,
  audioPanel,
  breakers,
  cessnaYoke,
  coaming,
  consoleBlock,
  glassSurround,
  headliner,
  mapPocket,
  panelScrews,
  panelStations,
  rocker,
  rotaryKnobs,
  smoothstep,
  sunVisor,
  surface,
  toggles,
  trimWheel,
  ventOutlet,
  wallPanel,
  whiskyCompass,
} from './ga-interior.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
import {
  beveledBox,
  cleanGeometry,
  detailKit,
  ellipsoid,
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

export const cessna172Frame = () => ({
  heli: false,
  fighter: false,
  large: false,
  radius: 0.55,
  cy: 1.15,
  ry: 0.72,
  cabinZ: 0.3,
  cabinWidth: 1.02,
  eye: [0.25, 1.62, 0.3],
  panelZ: 1.1,
  floor: 0.61,
});

export function buildCessna172(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('Skyhawk-white', '#e7e8e2', { side: T.DoubleSide }),
    blue = mat('Skyhawk-navy', '#254961', { side: T.DoubleSide });
  const metal = mat('Skyhawk-alloy', '#a4aaa9', { metalness: 0.65 }),
    dark = mat('Skyhawk-trim', '#2b3135'),
    rubber = mat('Skyhawk-tire', '#222729');
  const glass = mat('Skyhawk-glazing', '#b1ccd4', {
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: T.DoubleSide,
    roughness: 0.16,
  });
  const d = detailKit(root, 'Skyhawk-shell'),
    bindings = [],
    flaps = [],
    ailerons = [];
  // [z, half width, belly, crown, belt, shoulder, shoulder half width, belly corner radius]:
  // rounded boxes, not chamfered octagons. A flat crown rolls into the side glass, which leans
  // in slightly above the belt (widest); slab lower sides turn under on a radiused belly
  // corner. The cowl is a round-cornered bowl and the tail cone an egg (172S photographs).
  const sections = [
    // Cowl top falls from the windscreen base to a rounded nose bowl; the spinner sits high
    // on the bowl (VH-FWC side profile), not centred on a tall flat face.
    [2.275, 0.37, 0.88, 1.41, 1.2, 1.33, 0.34, 0.2],
    [2.14, 0.46, 0.71, 1.44, 1.15, 1.35, 0.42, 0.28],
    [1.28, 0.52, 0.55, 1.49, 1.2, 1.36, 0.52, 0.24],
    // Cabin roof sits in the wing root: door glazing 1.25-1.62 m, root underside about 1.7 m
    // (VH-FWC photograph and the 172R profile agree once scaled by overall length).
    [0.63, 0.53, 0.53, 1.82, 1.2, 1.69, 0.51],
    [0.36, 0.55, 0.51, 1.86, 1.19, 1.73, 0.52],
    [-0.33, 0.55, 0.5, 1.81, 1.1, 1.68, 0.52],
    [-0.96, 0.49, 0.51, 1.62, 1, 1.49, 0.465],
    [-1.51, 0.39, 0.52, 1.3, 0.9, 1.17, 0.37],
    [-3.87, 0.15, 0.62, 1.27, 0.95, 1.17, 0.12, 0.1],
    [-4.45, 0.105, 0.66, 1.26, 0.96, 1.17, 0.085, 0.07],
    [-5.1, 0.065, 0.76, 1.08, 0.92, 1.02, 0.05, 0.045],
  ];
  // Points: 0 crown, 1-2 roof roll, 3 shoulder, 4 belt, 5-8 belly corner, 9 belly, 10 keel,
  // then mirrored (16 belt, 17 shoulder on the right side).
  const rings = sections.map(([z, w, b, t, belt, shoulder, ws, rc = 0.13], i) => {
    // Roof roll: round on the nose bowl and tail cone, tighter where the cabin meets the wing.
    const n = z < -3 || i < 2 ? 2.7 : 3.6;
    const right = [
      ...[1, 2].map((k) => [
        ws * Math.pow(Math.sin((k * Math.PI) / 6), 2 / n),
        shoulder + (t - shoulder) * Math.pow(Math.cos((k * Math.PI) / 6), 2 / n),
      ]),
      [ws, shoulder],
      [w, belt],
      ...[0, 35, 65, 90].map((deg) => [
        w - rc + rc * Math.cos((deg * Math.PI) / 180),
        b + rc - rc * Math.sin((deg * Math.PI) / 180),
      ]),
      [(w - rc) * 0.5, b - 0.008],
    ];
    return {
      z,
      points: [[0, t], ...right, [0, b - 0.015], ...right.reverse().map(([x, y]) => [-x, y])],
    };
  });
  const p = (i, j) => [...rings[i].points[j], rings[i].z];
  const roof = [17, 18, 19, 0, 1, 2];
  loft(d, rings, paint, {
    skip: (i, j) =>
      (i === 2 && roof.includes(j)) ||
      ([2, 3, 4, 5, 6].includes(i) && [3, 16].includes(j)) ||
      (i === 6 && roof.includes(j)),
  });
  for (const j of roof) {
    quad(d, p(2, j), p(3, j), p(3, (j + 1) % 20), p(2, (j + 1) % 20), glass, [0, 1, 1]);
    quad(d, p(6, j), p(7, j), p(7, (j + 1) % 20), p(6, (j + 1) % 20), glass, [0, 1, -1]);
  }
  const windscreen = [
      p(2, 17),
      ...[...roof, 3].map((j) => p(3, j)),
      ...[...roof.slice(1), 3].reverse().map((j) => p(2, j)),
    ],
    rearWindow = [
      p(7, 17),
      ...[...roof, 3].map((j) => p(6, j)),
      ...[...roof.slice(1), 3].reverse().map((j) => p(7, j)),
    ],
    windows = [];
  outline(d, windscreen, 0.012, paint);
  // One-piece windscreen, no invented center mullion. Aft Omni-Vision glazing has a center rib.
  d.rod(p(6, 0), p(7, 0), 0.012, paint);
  // Skin half width at a station and height: glazing, doors and trim follow the curved side.
  const ringAt = (z) => {
    let i = rings.findIndex((r, n) => n < rings.length - 1 && z <= r.z && z >= rings[n + 1].z);
    if (i < 0) i = z > rings[0].z ? 0 : rings.length - 2;
    const a = rings[i].points,
      b = rings[i + 1].points,
      u = (z - rings[i].z) / (rings[i + 1].z - rings[i].z);
    return a.map((q, j) => [q[0] + (b[j][0] - q[0]) * u, q[1] + (b[j][1] - q[1]) * u]);
  };
  // Skin height at station z and lateral offset x (top half), for trim sealed to the cowl.
  const roofAt = (z, x) => {
    const q = ringAt(z);
    for (let j = 0; j < 10; j++)
      if (Math.abs(x) <= q[j + 1][0] && Math.abs(x) >= q[j][0])
        return (
          q[j][1] +
          ((q[j + 1][1] - q[j][1]) * (Math.abs(x) - q[j][0])) / (q[j + 1][0] - q[j][0] || 1)
        );
    return q[4][1];
  };
  const halfWidth = (z, y) => {
    const q = ringAt(z);
    for (let j = 0; j < 10; j++)
      if (y <= q[j][1] && y >= q[j + 1][1])
        return q[j][0] + ((q[j + 1][0] - q[j][0]) * (y - q[j][1])) / (q[j + 1][1] - q[j][1] || 1);
    return q[4][0];
  };
  // Window heights keep the measured layout: fractions of the side from 0.13 m below the crown
  // (v = 0) to 0.17 m above the belly (v = 1).
  const glazingY = (i, v) => {
    const [, , b, t] = sections[i];
    return t - 0.13 + (b + 0.3 - t) * v;
  };
  // Round each pane corner with a quadratic fillet of radius r in the side's (z, y) plane.
  const fillet = (points, r) =>
    points.flatMap((c, i) => {
      const toward = (q) => {
        const l = Math.hypot(q[0] - c[0], q[1] - c[1]),
          k = Math.min(r, l * 0.4) / l;
        return [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k];
      };
      const a = toward(points[(i + points.length - 1) % points.length]),
        b = toward(points[(i + 1) % points.length]);
      return [a, [(a[0] + 2 * c[0] + b[0]) / 4, (a[1] + 2 * c[1] + b[1]) / 4], b];
    });
  for (const side of [-1, 1]) {
    const j = side > 0 ? 3 : 16,
      skin = (z, y, out = 0) => [side * (halfWidth(z, y) + out), y, z];
    // Trim polylines given as [z, y], subdivided so they lie on the curved skin.
    const trace = (points) =>
      points.flatMap(([z, y], i) => {
        const [z2, y2] = points[(i + 1) % points.length];
        return [0, 1, 2, 3, 4, 5].map((k) =>
          skin(z + ((z2 - z) * k) / 6, y + ((y2 - y) * k) / 6, 0.003),
        );
      });
    // The door window runs forward under the windscreen post to the cowl line.
    for (const [start, end, upper, lower, shape] of [
      [
        2,
        3,
        0.07,
        0.45,
        [
          [0.12, 0.06],
          [0.985, 0.05],
          [0.985, 0.45],
          [0.3, 0.21],
        ],
      ],
      [3, 5, 0.05, 0.45],
      [5, 6, 0.11, 0.53],
      [6, 7, 0.05, 0.45],
    ]) {
      const [za] = sections[start],
        [zb] = sections[end];
      const q = (u, v) => [za + (zb - za) * u, glazingY(start, v) * (1 - u) + glazingY(end, v) * u];
      const h = fillet(
        (
          shape ?? [
            [start === 3 ? 0.015 : 0.06, upper],
            [0.94, upper],
            [0.88, lower],
            [start === 3 ? 0.015 : 0.06, lower],
          ]
        ).map(([u, v]) => q(u, v)),
        0.05,
      ).map(([z, y]) => skin(z, y));
      const edge = [];
      for (let i = start; i <= end; i++) edge.push(p(i, j));
      for (let i = end; i >= start; i--) edge.push(p(i, j + 1));
      sheet(d, edge, paint, [side, 0, 0], [h]);
      sheet(d, h, glass, [side, 0, 0]);
      outline(d, h, 0.008, dark);
      windows.push({ side, loop: h });
    }
    outline(
      d,
      trace([
        [0.64, 1.68],
        [-0.3, 1.67],
        [-0.3, 0.71],
        [1.05, 0.72],
        [1.13, 1.4],
      ]),
      0.003,
      metal,
    );
    d.box([0.018, 0.027, 0.14], skin(-0.13, 1.23, 0.007), metal);
    // Hinges on the door's front edge (they used to hang over the window's top).
    for (const [z, y] of [
      [1.09, 1.2],
      [1.065, 0.86],
    ])
      d.box([0.022, 0.055, 0.03], skin(z, y, 0.006), metal);
    // Skin seams and rivets follow the cowl joints, cabin belt and tapering rear frames.
    for (let i = 0; i < sections.length - 1; i++) {
      const a = sections[i],
        b = sections[i + 1],
        yy = (q) => q[2] + 0.25,
        steps = Math.ceil(Math.abs(b[0] - a[0]) / 0.15),
        at = (k, dy) => {
          const t = k / steps;
          return skin(a[0] + (b[0] - a[0]) * t, yy(a) + (yy(b) - yy(a)) * t + dy, 0.002);
        };
      for (let k = 0; k < steps; k++)
        quad(d, at(k, 0), at(k + 1, 0), at(k + 1, 0.07), at(k, 0.07), blue, [side, 0, 0]);
      for (let t = 0; t < 1; t += 0.13 / Math.abs(b[0] - a[0]))
        d.add(
          new T.SphereGeometry(0.0027, 5, 3),
          metal,
          skin(a[0] + (b[0] - a[0]) * t, yy(a) + (yy(b) - yy(a)) * t - 0.03, 0.003),
        );
    }
    for (const i of [1, 2, 8, 9])
      outline(
        d,
        rings[i].points.map((v) => [...v, rings[i].z]),
        0.0017,
        metal,
      );
    if (side > 0)
      outline(
        d,
        trace([
          [-1.02, 1.18],
          [-1.48, 1.18],
          [-1.48, 0.61],
          [-1.02, 0.61],
        ]),
        0.003,
        metal,
      );
    const y = (x) => 1.77 + Math.max(0, Math.abs(x) - 0.55) * 0.0262;
    const le = (x) => 0.62 - Math.max(0, Math.abs(x) - 2.55) * 0.045;
    const te = (x) => -1.0 + Math.max(0, Math.abs(x) - 2.55) * 0.13;
    const hinge = (x) => te(x) + (Math.abs(x) < 2.56 ? 0.37 : 0.26);
    wing(
      d,
      [
        [side * 0.48, y(0.48), le(0.48), hinge(0.48), 0.12],
        [side * 2.55, y(2.55), le(2.55), hinge(2.55), 0.11],
        [side * 2.57, y(2.57), le(2.57), hinge(2.57), 0.11],
        [side * 5.3, y(5.3), le(5.3), hinge(5.3), 0.075],
        [side * 5.48, y(5.48), le(5.48) - 0.035, te(5.48) + 0.04, 0.055],
      ],
      paint,
    );
    for (const [kind, begin, end] of [
      ['flap', 0.57, 2.55],
      ['aileron', 2.57, 5.3],
    ]) {
      const g = group(root, `Skyhawk-${kind}-${side}`, [side * begin, y(begin), hinge(begin)]),
        dd = detailKit(g, `${kind}-${side}`);
      wing(
        dd,
        [
          [0, 0, 0, te(begin) - hinge(begin), 0.015],
          [
            side * (end - begin),
            y(end) - y(begin),
            hinge(end) - hinge(begin),
            te(end) - hinge(begin),
            0.013,
          ],
        ],
        paint,
      );
      for (let x = begin + 0.07; x < end; x += 0.085) {
        const a = [side * (x - begin), y(x) - y(begin) + 0.008, hinge(x) - hinge(begin) - 0.025],
          b = [a[0], a[1], te(x) - hinge(begin) + 0.018];
        dd.rod(a, b, 0.0022, metal);
      }
      dd.finish();
      (kind === 'flap' ? flaps : ailerons).push({
        node: g.name,
        axis: 'x',
        multiplier: kind === 'flap' ? -Math.PI / 6 : -side * 0.28,
      });
    }
    for (let x = 0.83; x < 5.15; x += 0.36) {
      const h = x < 2.57 ? 0.12 - (x - 0.48) * 0.0048 : 0.11 - (x - 2.57) * 0.0128;
      const upper = (u) =>
        u < 0.25
          ? (h * u) / 0.25
          : u < 0.75
            ? h * (1 - (u - 0.25) * 0.96)
            : (h * 0.52 * (1 - u)) / 0.25;
      for (let u = 0.12; u < 0.94; u += 0.1)
        d.add(new T.SphereGeometry(0.0023, 5, 3), metal, [
          side * x,
          y(x) + upper(u) + 0.002,
          le(x) - u * (le(x) - hinge(x)),
        ]);
    }
    d.add(new T.CylinderGeometry(0.037, 0.037, 0.008, 16), metal, [
      side * 1.1,
      y(1.1) + 0.117,
      0.27,
    ]);
    // Broad airfoil strut, not a circular pipe; front attachment precedes the doors.
    // Struts lean aft about 20 degrees in side view (fuselage fitting ahead of the spar fitting).
    const a = new T.Vector3(side * 0.5, 0.66, 0.76),
      b = new T.Vector3(side * 3.04, y(3.04) - 0.02, 0.46),
      v = b.clone().sub(a);
    const strut = d.box(
      [0.06, v.length(), 0.17],
      a.clone().addScaledVector(v, 0.5).toArray(),
      paint,
    );
    strut.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    ellipsoid(d, a.toArray(), [0.065, 0.055, 0.18], paint, 12);
    d.add(new T.SphereGeometry(0.028, 10, 6), side > 0 ? d.red : d.green, [
      side * 5.48,
      y(5.48),
      0.25,
    ]);
    d.box([0.19, 0.035, 0.035], [side * 2.77, y(2.77) - 0.015, le(2.77) + 0.007], dark);
    d.box([0.15, 0.026, 0.008], [side * 2.77, y(2.77) - 0.012, le(2.77) + 0.028], d.ivory);
    d.rod([side * 0.65, 0.56, 0.08], [side * 0.76, 0.34, 0.09], 0.014, metal);
    d.box([0.24, 0.024, 0.16], [side * 0.8, 0.34, 0.09], dark);
  }
  // The wing's upper skin runs on across the cabin top between the root ribs, which stood up to
  // 8 cm over the lower cabin roof as bare walls (dark ones: the cabin lining covers them inside).
  // It starts where it rises out of the roof behind the windscreen, so nothing hangs in the cabin.
  {
    const profile = [
        [0.62, 1.77],
        [0.3075, 1.89],
        [-0.3175, 1.8324],
        [-0.63, 1.77],
      ],
      rise = (x) => {
        let [low, high] = [profile[1][0], profile[0][0]];
        for (let i = 0; i < 24; i++) {
          const z = (low + high) / 2,
            y = profile[0][1] + ((0.62 - z) * 0.12) / 0.3125;
          if (y > roofAt(z, x) - 0.004) low = z;
          else high = z;
        }
        return [low, profile[0][1] + ((0.62 - low) * 0.12) / 0.3125];
      },
      across = [-0.48, -0.44, -0.32, -0.16, 0, 0.16, 0.32, 0.44, 0.48];
    for (let i = 0; i < across.length - 1; i++) {
      const [x0, x1] = [across[i], across[i + 1]],
        left = [rise(x0), ...profile.slice(1)],
        right = [rise(x1), ...profile.slice(1)];
      for (let k = 0; k < 3; k++)
        quad(
          d,
          [x0, left[k][1], left[k][0]],
          [x0, left[k + 1][1], left[k + 1][0]],
          [x1, right[k + 1][1], right[k + 1][0]],
          [x1, right[k][1], right[k][0]],
          paint,
          [0, 1, 0],
        );
    }
    // Behind the flap hinge line it falls away to the roof at the head of the rear window.
    const head = -0.955,
      wingEnd = [
        [0, 1.77],
        [0.16, 1.77],
        [0.32, 1.77],
        [0.44, 1.77],
        [0.48, 1.77],
        [0.487, 1.7],
        [0.496, 1.64],
        [0.503, 1.585],
      ],
      windowEnd = [
        ...[0, 0.16, 0.3166, 0.4, 0.4296, 0.445, 0.4575].map((x) => [x, roofAt(head, x) + 0.003]),
        [0.4675, 1.49],
      ],
      fall = [
        [0, 0],
        [0.18, 0.1],
        [0.35, 0.244],
        [0.52, 0.42],
        [0.68, 0.598],
        [0.84, 0.79],
        [1, 1],
      ].map(([u, v]) => {
        const half = wingEnd.map(([x, y], j) => [
          x + (windowEnd[j][0] - x) * u,
          y + (windowEnd[j][1] - y) * v,
        ]);
        return {
          z: -0.63 + (head + 0.63) * u,
          points: [...[...half].reverse(), ...half.slice(1).map(([x, y]) => [-x, y])],
        };
      });
    loft(d, fall, paint, { caps: false, skip: (_, j) => j === fall[0].points.length - 1 });
  }
  // Fixed horizontal stabilizer and separate, corrugated elevators.
  for (const side of [-1, 1]) {
    wing(
      d,
      [
        [0, 0.89, -3.8, -4.45, 0.05],
        [side * 1.63, 0.89, -4.08, -4.45, 0.03],
        [side * 1.7272, 0.89, -4.15, -4.6, 0.025],
      ],
      paint,
    );
    const g = group(root, `Skyhawk-elevator-${side}`, [0, 0.89, -4.46]),
      dd = detailKit(g, g.name);
    wing(
      dd,
      [
        [side * 0.13, 0, 0, -0.4, 0.018],
        [side * 1.63, 0, 0, -0.22, 0.015],
      ],
      paint,
    );
    for (let x = 0.22; x < 1.61; x += 0.08)
      dd.rod([side * x, 0.01, -0.02], [side * x, 0.009, -0.38 + x * 0.11], 0.002, metal);
    dd.rod([side * 0.4, 0.016, -0.3], [side * 1.1, 0.016, -0.22], 0.002, dark);
    dd.finish();
    bindings.push({
      node: g.name,
      source: 'elevator',
      property: 'rotation',
      axis: 'x',
      scale: 0.35,
    });
  }
  const fin = [
    [-3.62, 1.28],
    [-3.91, 1.44],
    [-4.93, 2.35],
    [-5.07, 2.38],
    [-5.36, 2.3],
    [-4.72, 0.91],
    [-4.4, 0.91],
  ];
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map(([z, y]) => [side * 0.033, y, z]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++) {
    const [az, ay] = fin[i],
      [bz, by] = fin[(i + 1) % fin.length];
    quad(d, [-0.033, ay, az], [-0.033, by, bz], [0.033, by, bz], [0.033, ay, az], paint, [0, 1, 0]);
  }
  const rudder = group(root, 'Skyhawk-rudder', [0, 0.91, -4.72]),
    rd = detailKit(rudder, 'rudder');
  const rc = [
    [0, 0],
    [-0.64, 1.39],
    [-0.886, 1.33],
    [-0.45, -0.12],
    [-0.13, -0.17],
  ];
  for (const side of [-1, 1]) {
    sheet(
      rd,
      rc.map(([z, y]) => [side * 0.034, y, z]),
      paint,
      [side, 0, 0],
    );
    for (let t = 0.04; t < 1; t += 0.055)
      rd.add(new T.SphereGeometry(0.003, 5, 3), metal, [side * 0.036, t * 1.39, -0.64 * t - 0.025]);
    sheet(
      d,
      [
        [side * 0.036, 1.07, -4.2],
        [side * 0.036, 1.22, -4.35],
        [side * 0.036, 1.28, -4.83],
        [side * 0.036, 1.16, -4.77],
      ],
      blue,
      [side, 0, 0],
    );
  }
  rd.finish();
  bindings.push({
    node: rudder.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.35,
  });
  d.add(new T.CylinderGeometry(0.028, 0.029, 0.07, 12), d.red, [0, 2.397, -5.02]);
  for (const side of [-1, 1])
    d.rod([side * 0.02, 2.27, -5.14], [side * 0.35, 2.28, -4.83], 0.005, metal);
  d.rod([0, 1.83, -0.3], [0, 2.13, -0.63], 0.007, paint);
  d.rod([0, 1.28, -1.77], [0, 1.54, -1.92], 0.006, paint);
  // Open induction/cooling mouths: upright rounded inlets with rolled lips either side of the
  // spinner, a filter mouth in the chin; full spinner, 76-inch fixed-pitch propeller.
  for (const side of [-1, 1]) {
    d.add(new T.CircleGeometry(0.072, 20).scale(0.8, 1.15, 1), dark, [side * 0.235, 1.235, 2.279]);
    d.add(new T.TorusGeometry(0.075, 0.016, 5, 20).scale(0.8, 1.15, 1), paint, [
      side * 0.235,
      1.235,
      2.282,
    ]);
    d.rod([side * 0.28, 0.74, 1.65], [side * 0.28, 0.61, 1.51], 0.023, metal);
  }
  ellipsoid(d, [0, 0.97, 2.281], [0.065, 0.032, 0.01], dark, 16);
  const engine = group(root, 'engine-1', [0, 1.25095, 2.285]),
    prop = group(engine, 'Skyhawk-propeller'),
    pd = detailKit(prop, 'propeller');
  const spinner = [0, 0, 0.2, 0.4, 0.6, 0.8, 0.92, 1].map(
    (s, i) => new T.Vector2(i ? 0.155 * (1 - Math.pow(s, 1.5)) : 0, 0.3894 * s),
  );
  pd.add(new T.LatheGeometry(spinner, 24).rotateX(Math.PI / 2), paint);
  for (const side of [-1, 1]) {
    const pts = [
      [side * 0.08, -0.024, 0],
      [side * 0.31, -0.071, 0.014],
      [side * 0.82, -0.053, -0.005],
      [side * 0.9652, -0.025, -0.018],
      [side * 0.9652, 0.028, -0.018],
      [side * 0.53, 0.064, 0.012],
      [side * 0.08, 0.03, 0],
    ];
    sheet(pd, pts, dark, [0, 0, 1]);
    sheet(
      pd,
      pts.map(([x, y, z]) => [x, y, z - 0.012]),
      dark,
      [0, 0, -1],
    );
    pd.box([0.055, 0.058, 0.014], [side * 0.92, 0.002, -0.015], paint);
  }
  pd.finish();
  // 65-inch wheelbase. The published front view omits the stated propeller clearance.
  for (const [x, z, r] of [
    [0, 1.651, 0.18],
    [1.275, 0, 0.222],
    [-1.275, 0, 0.222],
  ]) {
    const side = Math.sign(x);
    if (x) {
      const a = new T.Vector3(side * 0.49, 0.55, -0.07),
        b = new T.Vector3(x, r + 0.05, z),
        v = b.clone().sub(a);
      const strut = d.box(
        [0.06, v.length(), 0.15],
        a.clone().addScaledVector(v, 0.5).toArray(),
        paint,
      );
      strut.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    } else {
      d.rod([0, 0.72, 1.58], [0, 0.34, z], 0.027, metal);
      for (const s of [-1, 1]) d.rod([s * 0.07, 0.38, z - 0.03], [s * 0.07, r, z], 0.017, paint);
    }
    const tire = x ? 0.152 : 0.127;
    d.add(new T.CylinderGeometry(r, r, tire, 28).rotateZ(Math.PI / 2), rubber, [x, r, z]);
    for (const side of [-1, 1])
      d.add(new T.CircleGeometry(r * 0.47, 20).rotateY((side * Math.PI) / 2), metal, [
        x + side * (tire / 2 + 0.002),
        r,
        z,
      ]);
    // The pant is sized from its wheel, so the tire top always clears the inside of the shell.
    const fit = r / 0.222;
    const pant = [
      [0.35, 0.04, 0.31, 0.37],
      [0.27, 0.13, 0.25, 0.43],
      [0.03, 0.16, 0.21, 0.485],
      [-0.36, 0.115, 0.24, 0.39],
      [-0.46, 0.025, 0.28, 0.32],
    ].map(([zz, w, b, t]) => ({
      z: z + zz * fit,
      points: [
        [x, t * fit],
        [x + w * 0.7 * fit, (t - 0.015) * fit],
        [x + w * fit, (t - 0.055) * fit],
        [x + w * 0.8 * fit, b * fit],
        [x, b * fit],
        [x - w * 0.8 * fit, b * fit],
        [x - w * fit, (t - 0.055) * fit],
        [x - w * 0.7 * fit, (t - 0.015) * fit],
      ],
    }));
    loft(d, pant, paint);
  }
  d.finish();
  const { stations: controlStations, ...interior } = cockpit(root, {
    paint,
    blue,
    metal,
    dark,
    rings,
    halfWidth,
    roofAt,
    windows,
    windscreen,
    rearWindow,
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...cessna172Frame(), controlStations },
    enginePoints: [{ id: 'engine-1', position: [0, 1.25095, 2.285] }],
    visual: {
      rotors: [{ node: prop.name, axis: 'z', multiplier: 1, engine: 'engine-1' }],
      gearNodes: [],
      flaps,
      ailerons,
      animation: { bindings },
      interior,
    },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

function cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'Skyhawk-cabin'),
    instruments = instrumentGeometry(cabin, 'Skyhawk');
  const { bindings, derived, ink, black, red } = instruments;
  // Marostegui's photograph of a 172S NAV III panel: a warm grey upper plate and side subpanels
  // over a darker switch panel, all under a charcoal padded glareshield.
  const face = mat('Skyhawk-panel', '#75746f'),
    lower = mat('Skyhawk-panel-lower', '#46453f'),
    cloth = mat('Skyhawk-seats', '#8d8b85'),
    plastic = mat('Skyhawk-sidewall', '#bdb7a9'),
    fabric = mat('Skyhawk-side-fabric', '#99948a'),
    ceiling = mat('Skyhawk-headliner', '#d2cdc0'),
    seatTrim = mat('Skyhawk-upholstery-piping', '#6d6b66', { metalness: 0, roughness: 0.9 }),
    carpet = mat('Skyhawk-carpet', '#5d5952', { roughness: 1 }),
    belt = mat('Skyhawk-belts', '#5a5f5e');
  root.userData.cabinLining = {
    frame: '#bdb7a9',
    ceiling: '#d2cdc0',
    wall: '#bdb7a9',
    floor: '#5d5952',
  };
  const k = 0.29972 / 334,
    px = (u) => (700 - u) * k,
    py = (v) => 1.38 - (v - 200) * k,
    z = 1.1,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz];
  // Places read off the photograph, from the audio panel's middle and the screens' centre line:
  // its Garmin unit of 299.72 mm is 324 pixels wide.
  const photo = (u, v, dz = 0) => [
      px(632) - (u - 473) * 0.000925,
      py(215) - (v - 220) * 0.000925,
      z + dz,
    ],
    spot = (u, v) => photo(u, v).slice(0, 2);
  // Panel, coaming and deck stop short of the curved side skin (they used to cut through it).
  const fit = ([x, y, zz], margin = 0.014) => {
    const limit = m.halfWidth(zz, y) - margin;
    return [Math.abs(x) > limit ? Math.sign(x) * limit : x, y, zz];
  };
  const split = 1.155,
    bottom = 1.043,
    arch = archOutline({ half: 0.505, base: split, top: 1.512, corner: 0.11, arch: 0.022 });
  sheet(
    d,
    arch.map(([x, y]) => fit([x, y, z])),
    face,
    [0, 0, -1],
  );
  coaming(d, {
    outline: arch.slice(1, -1),
    z,
    overhang: (_, y) => 0.012 + 0.046 * smoothstep(1.4, 1.49, y),
    thickness: 0.022,
    fit,
    material: m.dark,
    middle: [0, 1.36],
    // The deck runs on to the foot of the windscreen; its ends meet the posts.
    sill: (x, y) => fit([x, Math.min(y + 0.02, m.roofAt(1.3, x) - 0.004), 1.3], 0.02),
  });
  // The switch panel: a plate 14 mm proud of the upper one, with a rolled lower edge.
  const proud = 0.014;
  surface(
    d,
    [
      [split + 0.002, 0],
      [split - 0.001, -proud + 0.001],
      [split - 0.004, -proud],
      [bottom + 0.008, -proud],
      [bottom + 0.002, -proud + 0.004],
      [bottom, 0.004],
      [bottom + 0.004, 0.24],
    ].map(([y, dz]) => [-0.51, 0.51].map((x) => fit([x, y, z + dz], 0.01))),
    lower,
    { toward: () => [0, 0.05, -1], crease: 30 },
  );
  const low = z - proud;
  g1000Screens(cabin, 'Skyhawk', {
    pfd: [px(425), py(215)],
    mfd: [px(839), py(215)],
    z: z - 0.004,
  });
  const sources = g1000Sources(derived, 2700);
  audioPanel(d, { at: at(632, 215, -0.002), colour: black, key: m.dark, ink, warn: red });
  // Face angles measured from Marostegui's CC BY-SA 4.0 cockpit photograph; not a linear dial.
  instruments.dial(
    'standby-speed',
    at(620, 395, -0.006),
    0.038,
    'knots',
    [
      [0, 0.34],
      [20, 0.34],
      [40, 0.67],
      [60, 1.2],
      [80, 1.9],
      [100, 2.65],
      [120, 3.55],
      [140, 4.15],
      [160, 4.7],
      [180, 5.08],
      [200, 5.55],
    ],
    [40, 60, 80, 100, 120, 140, 160, 180, 200],
    'TAS',
    {
      responseSeconds: 0.2,
      minorStep: 10,
      bands: [
        [40, 85, '#e9e9dc', 0.93],
        [48, 129, '#3d9552', 0.85],
        [129, 163, '#d8bb37', 0.85],
        [163, 164, '#d74437', 0.93],
      ],
    },
  );
  instruments.horizon('standby-attitude', at(725, 395, 0.008), 0.06, 0.06, { round: true });
  d.ring(0.034, 0.004, at(725, 395, -0.005), black);
  instruments.altimeter('standby-altimeter', at(832, 395, -0.006), 0.038, 'feet');
  // KAP 140 autopilot head under the standby trio, and the ADF receiver over the map box.
  avionicsUnit(cabin, 'Skyhawk-KAP140', 'autopilot', {
    at: photo(549, 463, -proud - 0.002),
    lines: ['4500FT'],
  });
  avionicsUnit(cabin, 'Skyhawk-KR87', 'adf', { at: photo(917, 303, -0.002) });
  whiskyCompass(cabin, 'Skyhawk', instruments, {
    at: [0, 1.668, 0.83],
    mount: [0, m.roofAt(0.8, 0) - 0.012, 0.86],
  });

  // Left subpanels: standby battery and master rockers over the lighting dimmers.
  for (const [u, v, w, h] of [
    [68, 266, 0.088, 0.112],
    [68, 384, 0.088, 0.078],
  ])
    d.add(place(roundedBox([w, h, 0.006], 0.002, 1, 1), photo(u, v, -0.002)), lower);
  const sub = z - 0.005;
  rocker(d, { at: [...spot(37, 303), sub], size: [0.02, 0.037], colour: red, frame: black });
  rocker(d, { at: [...spot(82, 303), sub], size: [0.02, 0.037], colour: ink, frame: black });
  toggles(d, [spot(47, 248)], sub, { metal: m.metal });
  for (const [text, u, v, h] of [
    ['STBY BATT', 58, 229, 0.0042],
    ['MASTER', 37, 278, 0.0042],
    ['AVIONICS', 82, 278, 0.0042],
    ['DIMMING', 58, 349, 0.0042],
  ])
    d.text(text, photo(u, v, -0.0062), h, Math.PI, ink);
  rotaryKnobs(d, [spot(38, 367), spot(75, 367), spot(38, 408), spot(75, 408)], sub, {
    knob: m.dark,
    ink,
    radius: 0.0115,
  });
  // Exterior light switches, fuel pump and pitot heat.
  const switches = ['PUMP', 'BCN', 'LAND', 'TAXI', 'NAV', 'STROBE'];
  toggles(
    d,
    switches.map((_, i) => spot(133 + i * 23, 367)),
    z,
    { metal: m.metal },
  );
  toggles(d, [spot(133, 408), spot(156, 408)], z, { metal: m.metal });
  switches.forEach((text, i) => {
    d.text(text, photo(133 + i * 23, 350, -0.001), 0.0036, Math.PI, ink);
  });
  d.text('PITOT HEAT', photo(145, 392, -0.001), 0.0036, Math.PI, ink);
  for (const [text, u, v, h] of [
    ['MANEUVERING SPEED: 105 KIAS', 170, 108, 0.0042],
    ['WARNING', 66, 176, 0.0042],
    ['ASSURE SEAT IS LOCKED', 62, 186, 0.0036],
    ['SMOKING PROHIBITED', 880, 197, 0.0048],
    ['KNOWN ICING PROHIBITED', 352, 372, 0.0036],
    ['ELT', 846, 126, 0.0042],
    ['172S  NAV III', 905, 415, 0.0055],
  ])
    d.text(text, photo(u, v, -0.001), h, Math.PI, ink);
  // Emergency locator switch, hour meter and the placard card on the right.
  rocker(d, { at: photo(868, 143, 0), size: [0.013, 0.024], colour: red, frame: black });
  d.add(place(roundedBox([0.04, 0.026, 0.006], 0.003, 1, 1), photo(918, 143, -0.002)), ink);
  d.add(place(roundedBox([0.03, 0.013, 0.004], 0.001, 1, 1), photo(918, 143, -0.004)), black);
  d.text('01247', photo(918, 143, -0.0068), 0.007, Math.PI, ink);
  d.add(new T.PlaneGeometry(0.088, 0.052).rotateY(Math.PI), ink, photo(872, 229, -0.0012));
  d.add(new T.PlaneGeometry(0.05, 0.02).rotateY(Math.PI), m.dark, photo(853, 243, -0.0018));
  panelScrews(
    d,
    [
      [105, 107],
      [207, 98],
      [312, 95],
      [418, 95],
      [523, 95],
      [628, 95],
      [729, 97],
      [832, 98],
      [935, 108],
      [326, 346],
      [420, 343],
      [512, 343],
      [606, 343],
      [326, 440],
      [512, 440],
      [676, 440],
      [14, 150],
      [960, 260],
      [960, 440],
    ].map(([u, v]) => spot(u, v)),
    z,
    m.metal,
  );

  // Switch panel: magneto key (a control station), breaker rows on their bus lines, the engine
  // controls through friction collars, the flap lever in its gate and the cabin heat knobs.
  const column = (u) => 110 + u * 21.3;
  breakers(
    d,
    [
      ...[0, 1, 7, 8, 9, 10].map((c) => spot(column(c), 472)),
      ...Array.from({ length: 11 }, (_, c) => spot(column(c), 501)),
      ...Array.from({ length: 11 }, (_, c) => spot(column(c), 530)),
    ],
    low,
    { collar: m.metal, button: black, ink },
  );
  for (const v of [472, 501, 530])
    d.add(new T.PlaneGeometry(v === 472 ? 0.028 : 0.225, 0.0011).rotateY(Math.PI), ink, [
      ...spot(v === 472 ? 121 : 217, v - 11),
      low - 0.0006,
    ]);
  d.text('CIRCUIT BREAKERS', photo(216, 455, -proud - 0.001), 0.0038, Math.PI, ink);
  d.add(
    new T.CylinderGeometry(0.0105, 0.012, 0.012, 16).rotateX(-Math.PI / 2),
    red,
    photo(422, 483, -proud - 0.008),
  );
  d.add(
    new T.CylinderGeometry(0.0145, 0.0145, 0.003, 18).rotateX(Math.PI / 2),
    ink,
    photo(422, 483, -proud - 0.001),
  );
  const throttleAt = photo(512, 516, 0),
    mixtureAt = photo(574, 516, 0);
  for (const [x, y] of [throttleAt, mixtureAt])
    d.add(
      place(
        lathe(
          [
            [0.005, 0],
            [0.0205, 0],
            [0.0195, 0.006],
            [0.0145, 0.008],
            [0.013, 0.02],
            [0.0095, 0.022],
            [0.005, 0.022],
          ],
          20,
        ),
        [x, y, low],
        [-Math.PI / 2, 0, 0],
      ),
      m.metal,
    );
  d.text('THROTTLE', photo(478, 511, -proud - 0.001), 0.0042, Math.PI, ink);
  d.text('PUSH OPEN', photo(478, 517, -proud - 0.001), 0.0036, Math.PI, ink);
  d.text('MIXTURE', photo(606, 511, -proud - 0.001), 0.0042, Math.PI, ink);
  d.text('PULL LEAN', photo(606, 517, -proud - 0.001), 0.0036, Math.PI, ink);
  // Push-pull throttle (black knob, chrome face) and red mixture with its scalloped rim.
  const throttle = group(cabin, 'Skyhawk-throttle', [throttleAt[0], throttleAt[1], z - 0.065]),
    td = detailKit(throttle, 'throttle');
  leverGeometry(pushPullKit(td, [0, 0, 0.07]), {
    style: 'throttle',
    height: 0.128,
    shaft: 'round',
  });
  td.add(
    place(new T.CylinderGeometry(0.0125, 0.0125, 0.002, 18), [0, 0, -0.0825], [Math.PI / 2, 0, 0]),
    m.metal,
  );
  td.finish();
  bindings.push({
    node: throttle.name,
    source: 'power',
    property: 'position',
    axis: 'z',
    scale: 0.055,
  });
  const mixture = group(cabin, 'Skyhawk-mixture', [mixtureAt[0], mixtureAt[1], z - 0.022]);
  const md = detailKit(mixture, mixture.name);
  leverGeometry(pushPullKit(md), { style: 'mixture', height: 0.07, shaft: 'round' });
  md.finish();
  const flapAt = photo(697, 498, -proud - 0.001);
  const flapSelector = group(cabin, 'Skyhawk-flap-selector', [
    flapAt[0],
    flapAt[1] + 0.012,
    flapAt[2],
  ]);
  const fd = detailKit(flapSelector, flapSelector.name);
  flapSelectorGeometry(fd, { style: 'airfoil' });
  flapSelector.userData.aircraftControl = {
    action: 'flaps',
    motion: { property: 'position', axis: 'y', scale: -0.028 },
  };
  fd.finish();
  leverGate(placedKit(d, flapAt), { size: [0.022, 0.056], marks: 4 });
  d.add(new T.PlaneGeometry(0.013, 0.05).rotateY(Math.PI), ink, photo(677, 498, -proud - 0.0012));
  d.text('WING FLAPS', photo(690, 462, -proud - 0.001), 0.0042, Math.PI, ink);
  for (const [i, label] of ['UP', '10', '20', 'FULL'].entries())
    d.text(label, photo(661, 478 + i * 13, -proud - 0.001), 0.0034, Math.PI, ink);
  for (const [u, label] of [
    [770, 'CABIN HT'],
    [815, 'CABIN AIR'],
  ]) {
    pushPullGeometry(placedKit(d, photo(u, 512, -proud)), {
      kind: 'throttle',
      reach: 0.028,
      scale: 0.72,
    });
    d.text(label, photo(u, 484, -proud - 0.001), 0.0036, Math.PI, ink);
  }
  // Map box door on the right.
  d.add(
    place(roundedBox([0.13, 0.078, 0.004], 0.003, 1, 1), photo(913, 504, -proud - 0.001)),
    lower,
  );
  d.add(
    place(roundedBox([0.022, 0.01, 0.008], 0.002, 1, 1), photo(913, 478, -proud - 0.005)),
    m.metal,
  );

  // Parking-brake T-handle on a bracket under the panel, outboard of the yoke column.
  d.add(place(roundedBox([0.05, 0.034, 0.03], 0.004, 1, 1), [0.37, 1.029, z + 0.004]), lower);
  const parkingBrake = group(cabin, 'Skyhawk-parking-brake', [0.37, 1.026, z - 0.012]),
    bd = detailKit(parkingBrake, parkingBrake.name);
  bd.add(bar([0, 0, 0.01], [0, 0, -0.034], 0.0035, 10), m.metal);
  bd.add(place(roundedBox([0.056, 0.015, 0.016], 0.006), [0, 0, -0.036]), black);
  parkingBrake.userData.aircraftControl = {
    action: 'brake',
    motion: { property: 'position', axis: 'z', scale: -0.022 },
  };
  bd.finish();
  // Ram's-horn yokes on round columns out of the panel. The Skyhawk SP hub wears a padded cover
  // that hangs below the arms, with an oval emblem (Marostegui's 172S photograph). In flight the
  // wheel rides close to the panel, the cover hiding most of the column from the seat (the C172S
  // G1000 in-flight photograph): the hub stands 11 cm out, and the column runs 13 cm on into
  // the panel so full back stick never draws its end out into the cabin.
  for (const u of [405, 995]) {
    const g = group(cabin, `Skyhawk-yoke-${u}`, at(u, 428, -0.05)),
      dd = detailKit(g, g.name);
    cessnaYoke(placedKit(dd, [0, 0, -0.062]), { column: 0.245, badge: m.metal });
    dd.text('SKYHAWK', [0, -0.034, -0.0925], 0.004, Math.PI, ink);
    dd.finish();
    d.add(
      place(
        lathe(
          [
            [0.014, 0],
            [0.026, 0],
            [0.024, 0.006],
            [0.016, 0.012],
            [0.014, 0.012],
          ],
          16,
        ),
        at(u, 428),
        [-Math.PI / 2, 0, 0],
      ),
      black,
    );
    bindings.push(
      { node: g.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.65 },
      { node: g.name, source: 'pitchInput', property: 'position', axis: 'z', scale: -0.05 },
    );
  }

  // Pedestal: elevator trim wheel in its slot, the hand microphone, and the fuel selector and
  // shutoff on the shelf between the seats.
  const middle = 0.02;
  consoleBlock(d, {
    x: middle,
    width: 0.145,
    profile: [
      [1.32, 1.045],
      [1.075, 1.045],
      [1.03, 0.94],
      [0.88, 0.8],
      [0.72, 0.752],
      [0.4, 0.742],
      [0.385, 0.62],
      [1.32, 0.62],
    ],
    material: lower,
  });
  trimWheel(d, {
    at: [middle + 0.044, 0.872, 1.008],
    radius: 0.082,
    width: 0.02,
    material: black,
    mark: ink,
  });
  d.add(
    place(
      roundedBox([0.034, 0.06, 0.024], 0.008, 1, 2),
      [middle - 0.03, 0.905, 0.978],
      [0.75, 0, 0],
    ),
    black,
  );
  d.text('NOSE DN', [middle + 0.012, 1.0, 1.052], 0.0055, Math.PI, ink);
  d.add(new T.CylinderGeometry(0.05, 0.052, 0.006, 24), black, [middle, 0.747, 0.55]);
  d.add(place(roundedBox([0.018, 0.02, 0.088], 0.006, 1, 2), [middle, 0.76, 0.555]), m.dark);
  d.add(new T.CylinderGeometry(0.014, 0.012, 0.022, 14), red, [middle, 0.77, 0.665]);
  // Fuel legends lie on the shelf, read from the pilot's seat.
  const shelf = group(cabin, 'Skyhawk-shelf-legends', [middle, 0.7515, 0.55]);
  shelf.rotation.x = Math.PI / 2;
  const sd = detailKit(shelf, shelf.name);
  for (const [text, x, y] of [
    ['BOTH', 0, 0.062],
    ['LEFT', 0.057, 0.028],
    ['RIGHT', -0.057, 0.028],
  ])
    sd.text(text, [x, y, -0.0005], 0.0065, Math.PI, ink);
  sd.finish();

  // Cabin floor trimmed to the rounded belly; a flat 1 m box cut through the skin fore and aft.
  const floor = 0.6275;
  fittedFloor(d, m.rings, carpet, { y: floor, front: 1.32, back: -1.48, width: 1.0 });
  // Firewall kick panel ahead of the pedals: the footwell showed the bare inside of the cowl.
  const kick = [floor, 0.75, 0.9, 1.05, 1.16].map((y) => [m.halfWidth(1.33, y) - 0.015, y]);
  sheet(
    d,
    [...kick.map(([x, y]) => [x, y, 1.33]), ...kick.toReversed().map(([x, y]) => [-x, y, 1.33])],
    m.dark,
    [0, 0, -1],
  );
  // Grey leather seats: two on rails, and the rear bench.
  const leather = { cushion: cloth, trim: seatTrim, metal: m.metal, strap: belt, buckle: m.metal };
  for (const x of [-0.25, 0.25])
    crewSeat(d, 'light', {
      at: [x, 0.845, 0.2],
      width: 0.44,
      floor: 0.845 - floor,
      palette: leather,
    });
  crewSeat(d, 'bench', {
    at: [0, 0.87, -0.72],
    places: 2,
    width: 0.44,
    floor: 0.87 - floor,
    palette: leather,
  });

  // Side panels: moulded plastic below an upholstered band, with the armrest, the inside door
  // lever ahead of it and a map pocket by the knee.
  const sillAt = (zz) => (zz > 0.64 ? 1.226 + (zz - 0.64) * 0.06 : 1.226 - (0.64 - zz) * 0.02),
    base = floor - 0.004,
    arm = 1.045,
    rows = armrestRows(arm);
  for (const side of [-1, 1]) {
    const front = 1.07,
      back = -0.325,
      ys = (zz) => rows(base, sillAt(zz)),
      card = {
        side,
        wall: m.halfWidth,
        inset: 0.01,
        material: plastic,
        split: [11, fabric],
      };
    wallPanel(d, {
      ...card,
      zs: panelStations(front, back, [0.4, 0.37, 0.34, -0.1, -0.13, -0.16]),
      ys,
      depth: armrestDepth({
        front,
        back,
        bottom: base,
        top: sillAt,
        armrest: { y: arm, from: -0.17, to: 0.42, reach: 0.04 },
      }),
    });
    const rear = { front: -0.335, back: -1.47 };
    wallPanel(d, {
      ...card,
      zs: panelStations(rear.front, rear.back, [-0.4, -0.86, -0.9]),
      ys: (zz) => rows(base, Math.max(0.98, 1.215 - Math.max(0, -0.75 - zz) * 0.34)),
      depth: armrestDepth({
        ...rear,
        bottom: base,
        top: (zz) => Math.max(0.98, 1.215 - Math.max(0, -0.75 - zz) * 0.34),
        armrest: { y: arm, from: -0.92, to: -0.36, reach: 0.034 },
      }),
    });
    mapPocket(d, {
      side,
      wall: m.halfWidth,
      front: 0.86,
      back: 0.5,
      bottom: 0.72,
      top: 0.93,
      inset: 0.026,
      material: fabric,
      dark: m.dark,
    });
    const x = side * (m.halfWidth(0.5, 1.12) - 0.03);
    d.add(place(roundedBox([0.008, 0.045, 0.13], 0.003, 1, 2), [x, 1.125, 0.5]), m.dark);
    d.add(
      place(roundedBox([0.012, 0.018, 0.1], 0.005, 1, 2), [x - side * 0.012, 1.125, 0.488]),
      m.metal,
    );
    // Toe-brake pedals hung from the floor torque tubes (library 'ga' pedal).
    for (const j of [-1, 1]) {
      const g = group(cabin, `Skyhawk-pedal-${side}-${j}`, [side * 0.25 + j * 0.075, 0.74, 1.25]),
        dd = detailKit(g, g.name);
      gaPedal(dd, { side: j, drop: 0.07 });
      dd.finish();
      bindings.push({
        node: g.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        scale: -j * 0.035,
      });
    }
  }
  // Behind the panels: the footwell sides, and the posts between the windows.
  cabinLiner(d, root, {
    zFrom: 1.335,
    zTo: 1.04,
    yFrom: 0.57,
    yTo: 1.33,
    material: plastic,
    zSteps: 3,
    rows: 3,
    reach: 0.62,
  });
  for (const side of [-1, 1])
    beveledBox(d, [0.05, 0.1, 0.34], [side * 0.455, 0.71, 0.76], plastic, 0.015);
  // Each stops short of the roof, where the headliner takes over.
  for (const [zFrom, zTo, yTo, zSteps, from] of [
    [1.3, -0.97, 1.72, 9, 0.43],
    [-0.97, -1.47, 1.5, 3, 0.3],
  ])
    cabinLiner(d, root, {
      zFrom,
      zTo,
      yFrom: 1.0,
      yTo,
      from,
      material: plastic,
      zSteps,
      rows: 2,
      depth: 4,
      reach: 0.62,
      inset: 0.014,
    });
  // The baggage bay closes under the rear window.
  cockpitBulkhead(d, root, {
    z: -1.475,
    yFrom: 0.6,
    yTo: 1.27,
    material: fabric,
    steps: 10,
    inset: 0.012,
  });
  // Headliner from the windscreen header to the rear window: flat across the crown, then a
  // moulded cove down to the window tops that carries the fresh-air ducts under the wing roots.
  const eaves = (zz) =>
    zz > -0.33
      ? 1.652 - Math.max(0, 0.63 - zz) * 0.012
      : 1.59 + (zz + 0.33) * 0.27 + 0.05 * smoothstep(-0.38, -0.33, zz);
  headliner(
    d,
    [0.615, 0.56, 0.46, 0.36, 0.1, -0.2, -0.33, -0.4, -0.48, -0.64, -0.8, -0.945].map((zz) => {
      const top = (x) => m.roofAt(zz, x) - 0.022,
        low = eaves(zz),
        wall = (y) => m.halfWidth(zz, y) - 0.024,
        root = 1 - smoothstep(0.35, 0.47, -zz),
        mix = (a, b) => a + (b - a) * root,
        w = wall(low);
      return {
        z: zz,
        half: [
          [0, top(0)],
          [0.16, top(0.16)],
          [0.3, top(0.3)],
          [mix(w * 0.84, 0.385), mix(top(w * 0.84), top(0.385) - 0.006)],
          [mix(w * 0.93, 0.425), mix(top(w * 0.93), top(0.425) - 0.03)],
          [mix(w * 0.98, 0.45), mix(low + 0.06, 1.745)],
          [mix(w, 0.462), mix(low + 0.035, 1.7)],
          [mix(w, 0.482), mix(low + 0.02, 1.682)],
          [w, low],
        ].map(([x, y]) => [Math.min(x, wall(y)), y]),
      };
    }),
    ceiling,
  );
  // Moulded trim round every pane, over the seals and the liner's cut edges.
  for (const { side, loop } of m.windows)
    glassSurround(d, loop, plastic, {
      normal: [-side, 0, 0],
      inset: 0.02,
      lap: 0.004,
      width: 0.032,
    });
  glassSurround(d, m.windscreen, plastic, {
    toward: [0, 1.25, 0.3],
    inset: 0.03,
    lap: 0.01,
    width: 0.05,
    // The foot of the windscreen is the coaming's.
    skip: (i) => m.windscreen[i][2] > 1.2 && m.windscreen[(i + 1) % m.windscreen.length][2] > 1.2,
  });
  glassSurround(d, m.rearWindow, plastic, {
    toward: [0, 1.1, -0.6],
    inset: 0.02,
    lap: 0.004,
    width: 0.04,
  });
  for (const side of [-1, 1]) {
    ventOutlet(d, {
      at: [side * 0.436, 1.722, 0.5],
      radius: 0.028,
      rotation: [-0.6, side * 0.85, 0],
      ring: plastic,
      ball: m.dark,
    });
    sunVisor(d, {
      at: [side * 0.24, 1.772, 0.6],
      size: [0.33, 0.14],
      rotation: [-0.12, 0, 0],
      material: fabric,
      metal: m.metal,
    });
  }
  // Overhead map light and speaker plate between the visors.
  d.add(place(roundedBox([0.09, 0.012, 0.2], 0.005, 1, 2), [0, 1.832, 0.36]), plastic);
  d.add(new T.CylinderGeometry(0.015, 0.017, 0.008, 16), ink, [0, 1.824, 0.42]);
  d.finish();
  finishCockpit(cabin, (mesh) => {
    // Surface preparation may clone materials; names remain stable through batching.
    const name = mesh.material.name;
    if (name === face.name || name === lower.name) return 'panel';
    if ([cloth, seatTrim, ceiling, carpet, fabric].some((each) => each.name === name))
      return 'vinyl';
  });
  // The magneto key (OFF R L BOTH START) sits at the switch panel's left end.
  const stations = [
    {
      action: 'engine',
      style: 'key',
      at: photo(57, 500, -proud - 0.001),
      label: 'MAGNETOS',
      labelAt: [0, 0.03, -0.0005],
      labelHeight: 0.0045,
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}
