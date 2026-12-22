/** Cessna 182T NAV III / GFC700, 2007 handbook fit. Main axle origin, +Z nose.
 * Independently measured airframe and panel; see the per-model reference review.
 */
import { avionicsUnit } from './avionics-units.mjs';
import { cockpitBulkhead } from './cockpit-fit.mjs';
import {
  bar,
  flapSelectorGeometry,
  lathe,
  leverGate,
  leverGeometry,
  partPalette,
  place,
  pushPullGeometry,
  roundedBox,
  tube,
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

export const cessna182Frame = () => ({
  heli: false,
  fighter: false,
  large: false,
  radius: 0.6,
  cy: 1.18,
  ry: 0.74,
  cabinZ: 0.5,
  cabinWidth: 1.07,
  eye: [0.28, 1.69, 0.5],
  panelZ: 1.5,
  floor: 0.62,
});
export function buildCessna182(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('Skylane-white', '#e6e7df', { side: T.DoubleSide }),
    accent = mat('Skylane-green', '#315653', { side: T.DoubleSide }),
    metal = mat('Skylane-alloy', '#a3aaa6', { metalness: 0.65 }),
    dark = mat('Skylane-trim', '#292f31'),
    rubber = mat('Skylane-tires', '#232929'),
    glass = mat('Skylane-glazing', '#b1c9d0', {
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.16,
    });
  const d = detailKit(root, 'Skylane-shell'),
    bindings = [],
    flaps = [],
    ailerons = [];
  // [z, half width, belly, crown, belt, shoulder, shoulder half width, belly corner radius]:
  // rounded boxes, not chamfered octagons. A flat crown rolls into the side glass, which leans
  // in slightly above the belt (widest); slab lower sides turn under on a radiused belly
  // corner. The cowl is a round-cornered bowl and the tail cone an egg (182T photographs).
  const sections = [
    [2.72, 0.37, 0.92, 1.49, 1.25, 1.38, 0.32, 0.2],
    [2.54, 0.46, 0.71, 1.54, 1.2, 1.38, 0.4, 0.3],
    [1.5, 0.565, 0.55, 1.58, 1.22, 1.44, 0.565, 0.26],
    // Roof tucked into the wing root: 182M principal-dimensions view puts the door glazing at
    // 1.37-1.69 m and the root underside near 1.75 m once scaled by overall length.
    [0.82, 0.58, 0.53, 1.9, 1.28, 1.76, 0.565],
    [0.4, 0.6, 0.51, 1.94, 1.28, 1.8, 0.57],
    [-0.27, 0.6, 0.51, 1.9, 1.27, 1.76, 0.57],
    [-1.13, 0.53, 0.55, 1.72, 1.18, 1.58, 0.505],
    [-1.52, 0.46, 0.59, 1.55, 1.1, 1.41, 0.44],
    [-3.65, 0.21, 0.92, 1.57, 1.2, 1.47, 0.17, 0.14],
    [-4.7, 0.125, 1.14, 1.55, 1.33, 1.47, 0.1, 0.08],
    [-5.1, 0.06, 1.39, 1.51, 1.45, 1.49, 0.045, 0.04],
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
      [(w - rc) * 0.5, b - 0.015],
    ];
    return {
      z,
      points: [[0, t], ...right, [0, b - 0.025], ...right.reverse().map(([x, y]) => [-x, y])],
    };
  });
  const p = (i, j) => [...rings[i].points[j], rings[i].z];
  const roof = [17, 18, 19, 0, 1, 2];
  loft(d, rings, paint, {
    skip: (i, j) =>
      (i === 2 && roof.includes(j)) ||
      ([2, 3, 4, 5].includes(i) && [3, 16].includes(j)) ||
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
  outline(d, windscreen.slice(0, 9), 0.012, paint, false);
  // The foot of the windscreen beds in black sealant; painted, it showed over the hood.
  outline(d, [...windscreen.slice(8), windscreen[0]], 0.012, dark, false);
  d.rod(p(6, 0), p(7, 0), 0.01, paint);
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
  // Window heights keep the measured layout: fractions of the side from 0.14 m below the crown
  // (v = 0) to 0.16 m above the belly (v = 1).
  const glazingY = (i, v) => {
    const [, , b, t] = sections[i];
    return t - 0.14 + (b + 0.3 - t) * v;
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
    // Forward door glazing runs under the windscreen post to the cowl line.
    for (const [start, end] of [
      [2, 3],
      [3, 5],
      [5, 6],
    ]) {
      const [za] = sections[start],
        [zb] = sections[end];
      const q = (u, v) => [za + (zb - za) * u, glazingY(start, v) * (1 - u) + glazingY(end, v) * u];
      const uv =
        start === 2
          ? [
              [0.12, 0.08],
              [0.985, 0.05],
              [0.985, 0.39],
              [0.3, 0.21],
            ]
          : start === 3
            ? [
                [0.09, 0.1],
                [0.15, 0.05],
                [0.88, 0.05],
                [0.93, 0.11],
                [0.93, 0.34],
                [0.86, 0.39],
                [0.12, 0.39],
                [0.07, 0.32],
              ]
            : [
                [0.08, 0.09],
                [0.75, 0.11],
                [0.94, 0.22],
                [0.77, 0.36],
                [0.07, 0.39],
              ];
      const h = fillet(
        uv.map(([u, v]) => q(u, v)),
        0.045,
      ).map(([z, y]) => skin(z, y));
      const edge = [];
      for (let i = start; i <= end; i++) edge.push(p(i, j));
      for (let i = end; i >= start; i--) edge.push(p(i, j + 1));
      sheet(d, edge, paint, [side, 0, 0], [h]);
      sheet(d, h, glass, [side, 0, 0]);
      outline(d, h, 0.007, dark);
      windows.push({ side, loop: h });
    }
    outline(
      d,
      trace([
        [0.8, 1.76],
        [-0.27, 1.75],
        [-0.27, 0.67],
        [0.73, 0.62],
      ]),
      0.003,
      metal,
    );
    d.box([0.02, 0.024, 0.15], skin(-0.08, 1.17, 0.008), metal);
    // Hinges on the door's front edge (they used to hang over the window's top).
    for (const [z, y] of [
      [0.769, 1.25],
      [0.748, 0.9],
    ])
      d.box([0.022, 0.055, 0.03], skin(z, y, 0.006), metal);
    for (let i = 0; i < sections.length - 1; i++) {
      const a = sections[i],
        b = sections[i + 1],
        y = (q) => q[2] + 0.27,
        steps = Math.ceil(Math.abs(b[0] - a[0]) / 0.15),
        at = (k, dy) => {
          const t = k / steps;
          return skin(a[0] + (b[0] - a[0]) * t, y(a) + (y(b) - y(a)) * t + dy, 0.003);
        };
      for (let k = 0; k < steps; k++)
        quad(d, at(k, 0), at(k + 1, 0), at(k + 1, 0.08), at(k, 0.08), accent, [side, 0, 0]);
      for (let t = 0; t < 1; t += 0.13 / Math.abs(b[0] - a[0]))
        d.add(
          new T.SphereGeometry(0.0026, 5, 3),
          metal,
          skin(a[0] + (b[0] - a[0]) * t, y(a) + (y(b) - y(a)) * t - 0.04, 0.004),
        );
    }
    for (const i of [1, 2, 7, 8, 9])
      outline(
        d,
        rings[i].points.map((q) => [...q, rings[i].z]),
        0.0018,
        metal,
      );
    if (side > 0)
      outline(
        d,
        trace([
          [-1.02, 1.35],
          [-1.58, 1.35],
          [-1.58, 0.67],
          [-1.02, 0.62],
        ]),
        0.003,
        metal,
      );
    const y = (x) => 1.86 + Math.max(0, Math.abs(x) - 0.6) * 0.0262,
      le = (x) => 0.72 - Math.max(0, Math.abs(x) - 2.55) * 0.045,
      te = (x) => -0.9 + Math.max(0, Math.abs(x) - 2.55) * 0.13,
      hinge = (x) => te(x) + (x < 2.56 ? 0.36 : 0.27);
    wing(
      d,
      [
        [side * 0.55, y(0.55), le(0.55), hinge(0.55), 0.11],
        [side * 2.55, y(2.55), le(2.55), hinge(2.55), 0.11],
        [side * 2.57, y(2.57), le(2.57), hinge(2.57), 0.11],
        [side * 5.3, y(5.3), le(5.3), hinge(5.3), 0.07],
        [side * 5.4584, y(5.4584), le(5.4584) - 0.035, te(5.4584) + 0.03, 0.05],
      ],
      paint,
    );
    for (const [kind, begin, end] of [
      ['flap', 0.61, 2.55],
      ['aileron', 2.57, 5.3],
    ]) {
      const g = group(root, `Skylane-${kind}-${side}`, [side * begin, y(begin), hinge(begin)]),
        dd = detailKit(g, g.name);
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
      for (let x = begin + 0.07; x < end; x += 0.085)
        dd.rod(
          [side * (x - begin), y(x) - y(begin) + 0.008, hinge(x) - hinge(begin) - 0.025],
          [side * (x - begin), y(x) - y(begin) + 0.008, te(x) - hinge(begin) + 0.018],
          0.002,
          metal,
        );
      dd.finish();
      (kind === 'flap' ? flaps : ailerons).push({
        node: g.name,
        axis: 'x',
        multiplier: kind === 'flap' ? -Math.PI / 6 : -side * 0.28,
      });
    }
    for (let x = 0.8; x < 5.2; x += 0.3)
      for (let u = 0.1; u < 0.91; u += 0.12) {
        const h = 0.11 - Math.max(0, x - 2.55) * 0.014;
        const yy =
          u < 0.25
            ? (h * u) / 0.25
            : u < 0.75
              ? h * (1 - (u - 0.25) * 0.96)
              : (h * 0.52 * (1 - u)) / 0.25;
        d.add(new T.SphereGeometry(0.0025, 5, 3), metal, [
          side * x,
          y(x) + yy + 0.002,
          le(x) - u * (le(x) - hinge(x)),
        ]);
      }
    const a = new T.Vector3(side * 0.57, 0.68, 0.8),
      b = new T.Vector3(side * 2.7, y(2.7) - 0.015, 0.52),
      v = b.clone().sub(a);
    const strut = d.box(
      [0.065, v.length(), 0.19],
      a.clone().addScaledVector(v, 0.5).toArray(),
      paint,
    );
    strut.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    ellipsoid(d, a.toArray(), [0.065, 0.05, 0.17], paint, 12);
    d.add(new T.SphereGeometry(0.028, 10, 6), side > 0 ? d.red : d.green, [
      side * 5.4584,
      y(5.4584),
      0.3,
    ]);
    if (side > 0) {
      d.box([0.19, 0.045, 0.036], [3.62, y(3.62), le(3.62) + 0.012], dark);
      for (const dx of [-0.046, 0.046])
        d.add(new T.CircleGeometry(0.019, 12), d.ivory, [3.62 + dx, y(3.62), le(3.62) + 0.032]);
    }
    d.rod([side * 0.59, 0.56, 0.2], [side * 0.8, 0.35, 0.18], 0.014, metal);
    d.box([0.24, 0.025, 0.15], [side * 0.83, 0.35, 0.18], dark);
    wing(
      d,
      [
        [0, 1.47, -3.69, -4.4, 0.065],
        [side * 1.64, 1.47, -3.86, -4.4, 0.04],
        [side * 1.778, 1.47, -3.93, -4.61, 0.026],
      ],
      paint,
    );
    const eg = group(root, `Skylane-elevator-${side}`, [0, 1.47, -4.41]),
      ed = detailKit(eg, eg.name);
    wing(
      ed,
      [
        [side * 0.13, 0, 0, -0.5, 0.019],
        [side * 1.64, 0, 0, -0.34, 0.016],
      ],
      paint,
    );
    for (let x = 0.2; x < 1.62; x += 0.08)
      ed.rod([side * x, 0.015, -0.02], [side * x, 0.015, -0.49 + x * 0.095], 0.002, metal);
    ed.finish();
    bindings.push({
      node: eg.name,
      source: 'elevator',
      property: 'rotation',
      axis: 'x',
      scale: 0.35,
    });
  }
  const fin = [
    [-2.08, 1.56],
    [-3.82, 1.68],
    [-4.12, 1.82],
    [-5.05, 2.76],
    [-5.22, 2.79],
    [-5.48, 2.73],
    [-4.85, 1.45],
  ];
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map(([z, y]) => [side * 0.034, y, z]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(
      d,
      [-0.034, a[1], a[0]],
      [-0.034, b[1], b[0]],
      [0.034, b[1], b[0]],
      [0.034, a[1], a[0]],
      paint,
      [0, 1, 0],
    );
  }
  const rud = group(root, 'Skylane-rudder', [0, 1.45, -4.85]),
    rd = detailKit(rud, rud.name);
  const rc = [
    [0, 0],
    [-0.63, 1.28],
    [-0.86, 1.25],
    [-0.32, -0.12],
    [-0.08, -0.18],
  ];
  for (const side of [-1, 1]) {
    sheet(
      rd,
      rc.map(([z, y]) => [side * 0.035, y, z]),
      paint,
      [side, 0, 0],
    );
    for (let t = 0.05; t < 1; t += 0.055)
      rd.add(new T.SphereGeometry(0.0027, 5, 3), metal, [
        side * 0.038,
        t * 1.28,
        -0.63 * t - 0.025,
      ]);
  }
  rd.finish();
  bindings.push({
    node: rud.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.35,
  });
  d.add(new T.CylinderGeometry(0.028, 0.028, 0.06, 12), d.red, [0, 2.815, -5.15]);
  for (const side of [-1, 1]) {
    d.rod([side * 0.025, 2.36, -5.04], [side * 0.35, 2.36, -4.78], 0.005, metal);
    d.rod([side * 0.12, 1.92, -0.1], [side * 0.12, 2.2, -0.42], 0.007, paint);
    // Round induction/cooling inlets with rolled lips either side of the spinner.
    d.add(new T.CircleGeometry(0.07, 20).scale(0.9, 1.05, 1), dark, [side * 0.235, 1.3, 2.724]);
    d.add(new T.TorusGeometry(0.073, 0.016, 5, 20).scale(0.9, 1.05, 1), paint, [
      side * 0.235,
      1.3,
      2.727,
    ]);
    d.rod([side * 0.29, 0.7, 1.83], [side * 0.29, 0.56, 1.7], 0.024, metal);
  }
  d.rod([0, 1.57, -1.85], [0, 1.83, -2.02], 0.007, paint);
  ellipsoid(d, [0, 1.01, 2.726], [0.07, 0.034, 0.01], dark, 16);
  const engine = group(root, 'engine-1', [0, 1.279525, 2.735]),
    prop = group(engine, 'Skylane-propeller'),
    pd = detailKit(prop, prop.name);
  pd.add(new T.ConeGeometry(0.15, 0.3942, 24).rotateX(Math.PI / 2), metal, [0, 0, 0.1971]);
  for (let n = 0; n < 3; n++) {
    const bg = group(prop, `Skylane-prop-blade-${n}`);
    bg.rotation.z = (n * Math.PI * 2) / 3 + Math.PI / 2;
    const bd = detailKit(bg, bg.name),
      pts = [
        [0.1, -0.035, 0],
        [0.35, -0.07, 0.01],
        [0.86, -0.05, 0],
        [1.0033, -0.018, -0.012],
        [1.0033, 0.035, -0.012],
        [0.6, 0.085, 0.01],
        [0.13, 0.04, 0],
      ];
    sheet(bd, pts, dark, [0, 0, 1]);
    sheet(
      bd,
      pts.map((p) => [p[0], p[1], p[2] - 0.014]),
      dark,
      [0, 0, -1],
    );
    bd.box([0.055, 0.06, 0.016], [0.965, 0.01, -0.012], paint);
    bd.finish();
  }
  pd.finish();
  for (const [x, z, r] of [
    [0, 1.6891, 0.18],
    [1.3716, 0, 0.222],
    [-1.3716, 0, 0.222],
  ]) {
    if (x) {
      const a = new T.Vector3(Math.sign(x) * 0.54, 0.55, -0.07),
        b = new T.Vector3(x, r + 0.05, 0),
        v = b.clone().sub(a);
      const leg = d.box(
        [0.065, v.length(), 0.17],
        a.clone().addScaledVector(v, 0.5).toArray(),
        paint,
      );
      leg.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    } else {
      d.rod([0, 0.72, 1.62], [0, 0.33, z], 0.028, metal);
      for (const side of [-1, 1])
        d.rod([side * 0.07, 0.38, z - 0.03], [side * 0.07, r, z], 0.018, paint);
    }
    const tire = x ? 0.152 : 0.127;
    d.add(new T.CylinderGeometry(r, r, tire, 28).rotateZ(Math.PI / 2), rubber, [x, r, z]);
    for (const side of [-1, 1])
      d.add(new T.CircleGeometry(r * 0.5, 20).rotateY((side * Math.PI) / 2), metal, [
        x + side * (tire / 2 + 0.002),
        r,
        z,
      ]);
    // The pant is sized from its wheel, so the tire top always clears the inside of the shell.
    const fit = r / 0.222;
    const pant = [
      [0.4, 0.035, 0.3, 0.37],
      [0.28, 0.145, 0.24, 0.45],
      [0.02, 0.17, 0.21, 0.485],
      [-0.38, 0.13, 0.24, 0.39],
      [-0.52, 0.025, 0.28, 0.32],
    ].map(([zz, w, b, t]) => ({
      z: z + zz * fit,
      points: [
        [x, t * fit],
        [x + w * 0.7 * fit, (t - 0.02) * fit],
        [x + w * fit, (t - 0.06) * fit],
        [x + w * 0.8 * fit, b * fit],
        [x, b * fit],
        [x - w * 0.8 * fit, b * fit],
        [x - w * fit, (t - 0.06) * fit],
        [x - w * 0.7 * fit, (t - 0.02) * fit],
      ],
    }));
    loft(d, pant, paint);
  }
  d.finish();
  const { stations: controlStations, ...interior } = cockpit(root, {
    paint,
    accent,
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
    frame: { ...cessna182Frame(), controlStations },
    enginePoints: [{ id: 'engine-1', position: [0, 1.279525, 2.735] }],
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
    d = detailKit(cabin, 'Skylane-cabin'),
    instruments = instrumentGeometry(cabin, 'Skylane');
  const { bindings, derived, ink, black, red } = instruments;
  // Cessna's photograph of the T182T's G1000 cockpit (Commons, CC BY-SA 3.0): a blue-grey panel
  // under a black hood that droops down its right side, a black switch panel, moulded beige side
  // panels with leather map pockets.
  const face = mat('Skylane-panel', '#6a737d'),
    lower = mat('Skylane-panel-lower', '#35393b'),
    leather = mat('Skylane-seats', '#a59b8a'),
    seatTrim = mat('Skylane-seat-piping', '#6e6659', { metalness: 0, roughness: 0.9 }),
    plastic = mat('Skylane-sidewall', '#c3b9a6'),
    pocket = mat('Skylane-side-leather', '#aca08c'),
    ceiling = mat('Skylane-headliner', '#d3ccbd'),
    carpet = mat('Skylane-carpet', '#5b554b', { roughness: 1 }),
    belt = mat('Skylane-belts', '#57544c');
  root.userData.cabinLining = {
    frame: '#c3b9a6',
    ceiling: '#d3ccbd',
    wall: '#c3b9a6',
    floor: '#5b554b',
  };
  const k = 0.29972 / 232,
    px = (u) => (607 - u) * k,
    py = (v) => 1.4 - (v - 550) * k,
    z = 1.5,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz];
  // Panel, coaming and deck stop short of the curved side skin (they used to cut through it).
  const fit = ([x, y, zz], margin = 0.014) => {
    const limit = m.halfWidth(zz, y) - margin;
    return [Math.abs(x) > limit ? Math.sign(x) * limit : x, y, zz];
  };
  const split = 1.183,
    bottom = 1.054,
    arch = archOutline({ half: 0.549, base: split, top: 1.529, corner: 0.095, arch: 0.014 }),
    hood = archOutline({ half: 0.526, base: 1.35, top: 1.53, corner: 0.09, arch: 0.014 });
  sheet(
    d,
    arch.map(([x, y]) => fit([x, y, z])),
    face,
    [0, 0, -1],
  );
  // The hood ends at the pilot's upper corner and droops to the middle of the panel's right side.
  coaming(d, {
    outline: [...hood.slice(2, -1), [-0.526, 1.395], [-0.525, 1.352]],
    z,
    overhang: (x, y) =>
      x > 0 ? 0.02 + 0.055 * smoothstep(1.43, 1.51, y) : 0.03 + 0.045 * smoothstep(1.35, 1.4, y),
    thickness: 0.021,
    fit,
    material: m.dark,
    middle: [0, 1.38],
    // The deck runs on to the foot of the windscreen; its ends meet the posts.
    sill: (x, y) => fit([x, Math.max(y - 0.01, m.roofAt(1.512, x) - 0.005), 1.512], 0.003),
  });
  // The switch panel: a plate 14 mm proud of the upper one, with a rolled lower edge.
  const proud = 0.014;
  surface(
    d,
    [
      [split + 0.002, 0],
      [split - 0.001, -proud + 0.001],
      [split - 0.004, -proud],
      [bottom + 0.012, -proud],
      [bottom + 0.004, -proud + 0.004],
      [bottom, 0.006],
      [bottom + 0.004, 0.12],
    ].map(([y, dz]) => [-0.56, 0.56].map((x) => fit([x, y, z + dz], 0.01))),
    lower,
    { toward: () => [0, 0.05, -1], crease: 30 },
  );
  const low = z - proud;
  g1000Screens(cabin, 'Skylane', {
    pfd: [px(411), py(550)],
    mfd: [px(681), py(550)],
    z: z - 0.004,
  });
  const sources = g1000Sources(derived, 2400);
  audioPanel(d, { at: at(542, 550, -0.002), colour: black, key: m.dark, ink, warn: red });
  instruments.dial(
    'standby-speed',
    at(532, 672, -0.006),
    0.038,
    'knots',
    [
      [0, 0.25],
      [20, 0.3],
      [40, 0.7],
      [60, 1.25],
      [80, 1.9],
      [100, 2.65],
      [120, 3.5],
      [140, 4.12],
      [160, 4.65],
      [180, 5.1],
      [200, 5.55],
    ],
    [40, 60, 80, 100, 120, 140, 160, 180, 200],
    'TAS',
    {
      responseSeconds: 0.2,
      minorStep: 10,
      // Published T182T speeds: flaps 41-100, normal 51-140, caution to 175 knots.
      bands: [
        [41, 100, '#e9e9dc', 0.93],
        [51, 140, '#3d9552', 0.85],
        [140, 175, '#d8bb37', 0.85],
        [175, 176, '#d74437', 0.93],
      ],
    },
  );
  instruments.horizon('standby-attitude', at(607, 672, 0.008), 0.06, 0.06, { round: true });
  d.ring(0.034, 0.004, at(607, 672, -0.005), black);
  instruments.altimeter('standby-altimeter', at(680, 672, -0.006), 0.038, 'feet');
  // KAP 140 autopilot head at the top of the switch panel, over the propeller and mixture knobs.
  avionicsUnit(cabin, 'Skylane-KAP140', 'autopilot', {
    at: [px(632), 1.153, low - 0.002],
    lines: ['4500FT'],
  });
  whiskyCompass(cabin, 'Skylane', instruments, {
    at: [0, 1.752, 1.0],
    mount: [0, m.roofAt(0.98, 0) - 0.012, 1.03],
  });

  // Left of the display: fresh-air outlet, master rockers over the lighting dimmers.
  for (const side of [-1, 1])
    ventOutlet(d, {
      at: [side * 0.505, side > 0 ? 1.425 : 1.262, z - 0.006],
      radius: 0.034,
      ring: m.metal,
      ball: black,
      vane: m.dark,
    });
  d.add(place(roundedBox([0.13, 0.078, 0.006], 0.002, 1, 1), [0.477, 1.339, z - 0.002]), lower);
  const sub = z - 0.005;
  toggles(d, [[0.522, 1.331]], sub, { metal: m.metal });
  rocker(d, { at: [0.482, 1.331, sub], size: [0.02, 0.037], colour: red, frame: black });
  rocker(d, { at: [0.438, 1.331, sub], size: [0.02, 0.037], colour: ink, frame: black });
  for (const [text, x, y] of [
    ['STBY BATT', 0.52, 1.362],
    ['MASTER', 0.482, 1.362],
    ['AVIONICS', 0.438, 1.362],
  ])
    d.text(text, [x, y, sub - 0.0012], 0.0042, Math.PI, ink);
  rotaryKnobs(
    d,
    [
      [0.522, 1.266],
      [0.522, 1.222],
    ],
    z,
    { knob: m.dark, ink, radius: 0.0115 },
  );
  // Two rows of toggles under the display: pumps and heat, then the exterior lights.
  const upperRow = ['PITOT', 'PUMP', 'PROP HT', 'O2', 'CABIN'],
    lowerRow = ['LAND', 'TAXI', 'NAV', 'STROBE', 'BCN'],
    switchX = (i) => 0.489 - i * 0.0235;
  for (const [labels, y] of [
    [upperRow, 1.268],
    [lowerRow, 1.222],
  ]) {
    toggles(
      d,
      labels.map((_, i) => [switchX(i), y]),
      z,
      { metal: m.metal },
    );
    labels.forEach((text, i) => {
      d.text(text, [switchX(i), y + 0.02, z - 0.001], 0.0036, Math.PI, ink);
    });
  }
  // Emergency locator switch and hour meter at the top right; the rest of that side is bare.
  rocker(d, { at: [-0.275, 1.462, z], size: [0.013, 0.024], colour: red, frame: black });
  d.add(place(roundedBox([0.04, 0.026, 0.006], 0.003, 1, 1), [-0.32, 1.462, z - 0.002]), ink);
  d.add(place(roundedBox([0.03, 0.013, 0.004], 0.001, 1, 1), [-0.32, 1.462, z - 0.004]), black);
  d.text('00862', [-0.32, 1.462, z - 0.0068], 0.007, Math.PI, ink);
  for (const [text, x, y, h] of [
    ['MANEUVERING SPEED: 125 KIAS', 0.25, 1.507, 0.0036],
    ['ELT', -0.275, 1.483, 0.0042],
    ['SMOKING PROHIBITED', -0.32, 1.432, 0.005],
    ['TURBO SKYLANE T182T', -0.4, 1.2, 0.0055],
  ])
    d.text(text, [x, y, z - 0.001], h, Math.PI, ink);
  panelScrews(
    d,
    [
      ...[0.4, 0.27, 0.14, 0, -0.13, -0.26, -0.4].map((x) => [x, 1.512]),
      [0.355, 1.288],
      [0.17, 1.288],
      [0.17, 1.2],
      [0.05, 1.288],
      [-0.05, 1.195],
      [-0.15, 1.288],
      [-0.3, 1.288],
      [-0.22, 1.2],
      [-0.52, 1.36],
      [-0.52, 1.44],
      [-0.44, 1.215],
    ],
    z,
    m.metal,
  );

  // Switch panel: magneto key (a control station), breaker rows on their bus lines, the engine
  // controls through friction collars, the flap lever in its gate and the cabin heat knobs.
  for (const [n, y] of [
    [13, 1.144],
    [13, 1.115],
    [9, 1.086],
  ]) {
    breakers(
      d,
      Array.from({ length: n }, (_, i) => [0.425 - i * 0.0228, y]),
      low,
      { collar: m.metal, button: black, ink },
    );
    d.add(new T.PlaneGeometry(n * 0.0228, 0.0011).rotateY(Math.PI), ink, [
      0.4364 - n * 0.0114,
      y + 0.0105,
      low - 0.0006,
    ]);
  }
  for (const [text, x] of [
    ['ELECTRICAL BUS 1', 0.36],
    ['ELECTRICAL BUS 2', 0.2],
  ])
    d.text(text, [x, 1.163, low - 0.001], 0.0038, Math.PI, ink);
  // Alternate static air, left of the throttle.
  d.add(new T.CylinderGeometry(0.0085, 0.0095, 0.014, 14).rotateX(-Math.PI / 2), red, [
    0.098,
    1.139,
    low - 0.007,
  ]);
  d.text('ALT STATIC AIR', [0.098, 1.156, low - 0.001], 0.0034, Math.PI, ink);
  // Push-pull engine controls through knurled friction collars: a chrome-faced throttle, the
  // blue serrated propeller knob and the red scalloped mixture.
  for (const [u, label, legend] of [
    [576, 'throttle', 'THROTTLE'],
    [630, 'prop', 'PROP'],
    [677, 'mixture', 'MIXTURE'],
  ]) {
    const x = px(u),
      y = 1.0975;
    const g = group(cabin, `Skylane-${label}`, [x, y, z - 0.065]),
      dd = detailKit(g, g.name);
    leverGeometry(pushPullKit(dd, [0, 0, 0.07]), { style: label, height: 0.128, shaft: 'round' });
    if (label === 'throttle') {
      dd.add(
        place(
          new T.CylinderGeometry(0.0125, 0.0125, 0.002, 18),
          [0, 0, -0.0825],
          [Math.PI / 2, 0, 0],
        ),
        m.metal,
      );
      bindings.push({
        node: g.name,
        source: 'power',
        property: 'position',
        axis: 'z',
        scale: 0.055,
      });
    }
    dd.finish();
    d.add(
      place(
        lathe(
          [
            [0.005, 0],
            [0.0195, 0],
            [0.0185, 0.006],
            [0.0145, 0.008],
            [0.013, 0.016],
            [0.0095, 0.018],
            [0.005, 0.018],
          ],
          20,
        ),
        [x, y, low],
        [-Math.PI / 2, 0, 0],
      ),
      m.metal,
    );
    d.text(legend, [x, y + 0.026, low - 0.001], 0.0038, Math.PI, ink);
  }
  // Wing-flap lever: an airfoil knob riding down a slotted gate (UP, 10, 20, FULL).
  const flapX = px(723),
    flap = group(cabin, 'Skylane-flap', [flapX, py(761), low - 0.001]),
    fd = detailKit(flap, flap.name);
  flapSelectorGeometry(fd, { style: 'airfoil' });
  fd.finish();
  leverGate(placedKit(d, [flapX, py(775), low]), { size: [0.022, 0.06], marks: 4 });
  sources.flapPosition = { component: 'aircraftState', path: ['flapPosition'] };
  bindings.push({
    node: flap.name,
    source: 'flapPosition',
    property: 'position',
    axis: 'y',
    scale: -0.035,
  });
  // Flap position scale beside the gate, blue over white as photographed.
  d.add(new T.PlaneGeometry(0.01, 0.022).rotateY(Math.PI), mat('Skylane-flap-scale', '#3d9fc4'), [
    flapX + 0.021,
    1.124,
    low - 0.0008,
  ]);
  d.add(new T.PlaneGeometry(0.01, 0.028).rotateY(Math.PI), ink, [
    flapX + 0.021,
    1.099,
    low - 0.0008,
  ]);
  d.text('WING FLAPS', [flapX, 1.148, low - 0.001], 0.0038, Math.PI, ink);
  for (const [x, label] of [
    [-0.205, 'CABIN HT'],
    [-0.25, 'CABIN AIR'],
  ]) {
    pushPullGeometry(placedKit(d, [x, 1.1, low]), { kind: 'throttle', reach: 0.028, scale: 0.72 });
    d.text(label, [x, 1.127, low - 0.001], 0.0034, Math.PI, ink);
  }
  // Map box door on the right.
  d.add(place(roundedBox([0.19, 0.092, 0.004], 0.003, 1, 1), [-0.42, 1.118, low - 0.001]), lower);
  d.add(place(roundedBox([0.026, 0.01, 0.008], 0.002, 1, 1), [-0.42, 1.15, low - 0.005]), m.metal);

  // Parking-brake T-handle on a bracket under the panel, outboard of the yoke column.
  d.add(place(roundedBox([0.05, 0.034, 0.03], 0.004, 1, 1), [0.4, 1.04, z + 0.004]), lower);
  const parkingBrake = group(cabin, 'Skylane-parking-brake', [0.4, 1.037, z - 0.012]),
    bd = detailKit(parkingBrake, parkingBrake.name);
  bd.add(bar([0, 0, 0.01], [0, 0, -0.034], 0.0035, 10), m.metal);
  bd.add(place(roundedBox([0.056, 0.015, 0.016], 0.006), [0, 0, -0.036]), black);
  parkingBrake.userData.aircraftControl = {
    action: 'brake',
    motion: { property: 'position', axis: 'z', scale: -0.022 },
  };
  bd.finish();
  // Leather-bound yokes on their column tubes; the hub cover hangs below the arms with the oval
  // Skylane emblem. The hub stands 13.5 cm out of the panel, about the 10 cm of tube the
  // photograph shows ahead of it, and the column runs 13 cm on into the panel so full back stick
  // never draws its end out.
  for (const u of [397, 805]) {
    const g = group(cabin, `Skylane-yoke-${u}`, at(u, 701, -0.05)),
      dd = detailKit(g, g.name);
    cessnaYoke(placedKit(dd, [0, 0, -0.085]), {
      width: 0.25,
      column: 0.265,
      columnRadius: 0.014,
      badge: m.metal,
    });
    dd.text('SKYLANE', [0, -0.034, -0.1155], 0.004, Math.PI, ink);
    dd.finish();
    d.add(
      place(
        lathe(
          [
            [0.0155, 0],
            [0.028, 0],
            [0.026, 0.006],
            [0.0175, 0.012],
            [0.0155, 0.012],
          ],
          16,
        ),
        at(u, 701),
        [-Math.PI / 2, 0, 0],
      ),
      black,
    );
    bindings.push(
      { node: g.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.65 },
      { node: g.name, source: 'pitchInput', property: 'position', axis: 'z', scale: -0.05 },
    );
  }

  // Pedestal: elevator trim wheel in its slot, the rudder trim wheel lying across it, the cowl
  // flap lever and the hand microphone on its coiled cord, then the fuel selector on the floor.
  const floor = 0.6375;
  consoleBlock(d, {
    width: 0.165,
    profile: [
      [1.62, 1.058],
      [1.478, 1.058],
      [1.4, 0.9],
      [1.27, 0.755],
      [1.13, 0.69],
      [0.66, 0.682],
      [0.645, floor - 0.012],
      [1.62, floor - 0.012],
    ],
    material: lower,
  });
  trimWheel(d, {
    at: [0.052, 0.905, 1.452],
    radius: 0.085,
    width: 0.02,
    material: black,
    mark: ink,
  });
  // The slope of the pedestal's face, from the panel down.
  const slope = (y, out = 0) => [0, y, 1.4 + (y - 0.9) * 0.494 - out];
  const rudderTrim = slope(0.955, 0.004);
  d.add(
    place(new T.CylinderGeometry(0.031, 0.031, 0.013, 24), [-0.02, rudderTrim[1], rudderTrim[2]]),
    black,
  );
  for (const [text, x, y] of [
    ['NOSE DN', 0.052, 1.013],
    ['RUDDER TRIM', -0.022, 0.982],
    ['COWL FLAP', -0.02, 0.922],
  ]) {
    const g = slope(y, 0.0012);
    d.text(text, [x, y, g[2]], 0.0048, Math.PI, ink);
  }
  const cowl = slope(0.89, 0);
  d.add(
    bar([-0.02, cowl[1], cowl[2] + 0.01], [-0.02, cowl[1] + 0.006, cowl[2] - 0.03], 0.004, 8),
    m.metal,
  );
  d.add(
    place(roundedBox([0.03, 0.013, 0.018], 0.005, 1, 2), [-0.02, cowl[1] + 0.007, cowl[2] - 0.034]),
    black,
  );
  d.add(
    place(roundedBox([0.036, 0.062, 0.026], 0.008, 1, 2), [-0.056, 0.835, 1.335], [0.72, 0, 0]),
    black,
  );
  d.add(
    tube(
      [
        [-0.056, 0.8, 1.31],
        [-0.075, 0.73, 1.27],
        [-0.092, 0.78, 1.36],
        [-0.088, 1.04, 1.49],
      ],
      0.0052,
      14,
    ),
    black,
  );
  d.add(new T.CylinderGeometry(0.054, 0.056, 0.006, 24), black, [0, 0.687, 0.84]);
  d.add(place(roundedBox([0.018, 0.02, 0.092], 0.006, 1, 2), [0, 0.7, 0.846]), m.dark);
  d.add(new T.CylinderGeometry(0.014, 0.012, 0.022, 14), red, [0, 0.704, 0.98]);
  const shelf = group(cabin, 'Skylane-shelf-legends', [0, 0.6915, 0.84]);
  shelf.rotation.x = Math.PI / 2;
  const sd = detailKit(shelf, shelf.name);
  for (const [text, x, y] of [
    ['BOTH', 0, 0.066],
    ['LEFT', 0.066, 0.03],
    ['RIGHT', -0.066, 0.03],
  ])
    sd.text(text, [x, y, -0.0005], 0.0065, Math.PI, ink);
  sd.finish();

  // Cabin floor trimmed to the rounded belly; a flat box cut through the skin fore and aft.
  fittedFloor(d, m.rings, carpet, { y: floor, front: 1.625, back: -1.51, width: 1.07 });
  // Firewall kick panel ahead of the pedals: the footwell showed the bare inside of the cowl.
  const kick = [floor, 0.75, 0.9, 1.05, 1.19].map((y) => [m.halfWidth(1.63, y) - 0.015, y]);
  sheet(
    d,
    [...kick.map(([x, y]) => [x, y, 1.63]), ...kick.toReversed().map(([x, y]) => [-x, y, 1.63])],
    m.dark,
    [0, 0, -1],
  );
  // Leather seats: two on rails, and the rear bench.
  const hide = { cushion: leather, trim: seatTrim, metal: m.metal, strap: belt, buckle: m.metal };
  for (const x of [-0.28, 0.28])
    crewSeat(d, 'light', {
      at: [x, 0.912, 0.4],
      width: 0.47,
      floor: 0.912 - floor,
      palette: hide,
    });
  crewSeat(d, 'bench', {
    at: [0, 0.93, -0.6],
    places: 2,
    width: 0.48,
    floor: 0.93 - floor,
    palette: hide,
  });

  // Side panels: beige mouldings with an armrest, the inside door lever ahead of it and a
  // stitched leather map pocket forward by the pedals.
  const sillAt = (zz) => (zz > 0.8 ? 1.322 + (zz - 0.8) * 0.03 : 1.322),
    rearSill = (zz) => 1.312 - Math.max(0, -0.4 - zz) * 0.1 - Math.max(0, -0.95 - zz) * 0.2,
    base = floor - 0.004,
    arm = 1.11,
    rows = armrestRows(arm);
  for (const side of [-1, 1]) {
    const front = 1.47,
      back = -0.262,
      card = {
        side,
        wall: m.halfWidth,
        inset: 0.01,
        material: plastic,
        split: [11, pocket],
      };
    wallPanel(d, {
      ...card,
      zs: panelStations(front, back, [0.66, 0.62, 0.58, 0.04, 0, -0.04], 0.16),
      ys: (zz) => rows(base, sillAt(zz)),
      depth: armrestDepth({
        front,
        back,
        bottom: base,
        top: sillAt,
        armrest: { y: arm, from: -0.06, to: 0.68, reach: 0.045 },
      }),
    });
    const rear = { front: -0.272, back: -1.5 };
    wallPanel(d, {
      ...card,
      zs: panelStations(rear.front, rear.back, [-0.34, -0.8, -0.84], 0.16),
      ys: (zz) => rows(base, rearSill(zz)),
      depth: armrestDepth({
        ...rear,
        bottom: base,
        top: rearSill,
        armrest: { y: arm, from: -0.86, to: -0.3, reach: 0.036 },
      }),
    });
    mapPocket(d, {
      side,
      wall: m.halfWidth,
      front: 1.24,
      back: 0.82,
      bottom: 0.74,
      top: 0.99,
      inset: 0.026,
      material: pocket,
      dark: m.dark,
    });
    const x = side * (m.halfWidth(0.72, 1.2) - 0.03);
    d.add(place(roundedBox([0.008, 0.048, 0.14], 0.003, 1, 2), [x, 1.195, 0.76]), m.dark);
    d.add(
      place(roundedBox([0.012, 0.018, 0.105], 0.005, 1, 2), [x - side * 0.012, 1.195, 0.748]),
      m.metal,
    );
    // Toe-brake pedals with black rubber pads, as the T182T's.
    for (const j of [-1, 1]) {
      const g = group(cabin, `Skylane-pedal-${side}-${j}`, [side * 0.28 + j * 0.08, 0.76, 1.54]),
        pd = detailKit(g, g.name);
      gaPedal(pd, { side: j, drop: 0.08, tread: partPalette().tread });
      pd.finish();
      bindings.push({
        node: g.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        scale: -j * 0.035,
      });
    }
    // Moulded covers over the strut-root fittings.
    beveledBox(d, [0.05, 0.1, 0.36], [side * 0.505, 0.72, 0.8], plastic, 0.015);
  }
  // Behind the panels: the footwell sides, and the posts between the windows. Each stops short
  // of the roof, where the headliner takes over.
  cabinLiner(d, root, {
    zFrom: 1.632,
    zTo: 1.44,
    yFrom: 0.58,
    yTo: 1.4,
    material: plastic,
    zSteps: 2,
    rows: 3,
    reach: 0.66,
  });
  // Under the side panels' lower edge, where the floor narrows with the belly.
  cabinLiner(d, root, {
    zFrom: 1.6,
    zTo: 0.7,
    yFrom: 0.56,
    yTo: 0.72,
    material: plastic,
    zSteps: 6,
    rows: 2,
    reach: 0.66,
    inset: 0.013,
  });
  for (const [zFrom, zTo, yTo, zSteps, from] of [
    [1.468, -1.13, 1.8, 11, 0.48],
    [-1.13, -1.5, 1.6, 3, 0.35],
  ])
    cabinLiner(d, root, {
      zFrom,
      zTo,
      yFrom: 1.2,
      yTo,
      from,
      material: plastic,
      zSteps,
      rows: 2,
      depth: 4,
      reach: 0.66,
      inset: 0.014,
    });
  // The baggage bay closes under the rear window.
  cockpitBulkhead(d, root, {
    z: -1.505,
    yFrom: 0.62,
    yTo: 1.53,
    material: pocket,
    steps: 12,
    inset: 0.012,
  });
  // Headliner from the windscreen header to the rear window: flat across the crown, then a
  // moulded cove down to the window tops that carries the fresh-air ducts under the wing roots.
  const eaves = (zz) => (zz > -0.3 ? 1.728 : 1.678 + (zz + 0.34) * 0.2);
  headliner(
    d,
    [0.805, 0.76, 0.68, 0.5, 0.2, -0.1, -0.27, -0.33, -0.42, -0.56, -0.75, -0.95, -1.115].map(
      (zz) => {
        const top = (x) => m.roofAt(zz, x) - 0.022,
          low = eaves(zz),
          wall = (y) => m.halfWidth(zz, y) - 0.024,
          root = 1 - smoothstep(0.42, 0.56, -zz),
          mix = (a, b) => a + (b - a) * root,
          w = wall(low);
        return {
          z: zz,
          half: [
            [0, top(0)],
            [0.18, top(0.18)],
            [0.34, top(0.34)],
            [mix(w * 0.84, 0.44), mix(top(w * 0.84), top(0.44) - 0.006)],
            [mix(w * 0.93, 0.485), mix(top(w * 0.93), top(0.485) - 0.03)],
            [mix(w * 0.98, 0.508), mix(low + 0.06, 1.815)],
            [mix(w, 0.52), mix(low + 0.035, 1.775)],
            [mix(w, 0.535), mix(low + 0.02, 1.752)],
            [w, low],
          ].map(([x, y]) => [Math.min(x, wall(y)), y]),
        };
      },
    ),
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
    toward: [0, 1.32, 0.5],
    inset: 0.03,
    lap: 0.01,
    width: 0.05,
    // The foot of the windscreen is the coaming's.
    skip: (i) => m.windscreen[i][2] > 1.45 && m.windscreen[(i + 1) % m.windscreen.length][2] > 1.45,
  });
  glassSurround(d, m.rearWindow, plastic, {
    toward: [0, 1.2, -0.7],
    inset: 0.02,
    lap: 0.004,
    width: 0.04,
  });
  for (const side of [-1, 1]) {
    ventOutlet(d, {
      at: [side * 0.495, 1.797, 0.68],
      radius: 0.028,
      rotation: [-0.6, side * 0.85, 0],
      ring: plastic,
      ball: m.dark,
    });
    sunVisor(d, {
      at: [side * 0.27, 1.852, 0.785],
      size: [0.36, 0.15],
      rotation: [-0.12, 0, 0],
      material: pocket,
      metal: m.metal,
    });
  }
  // Overhead map light and speaker plate between the visors.
  d.add(place(roundedBox([0.1, 0.012, 0.22], 0.005, 1, 2), [0, 1.912, 0.5]), plastic);
  d.add(new T.CylinderGeometry(0.015, 0.017, 0.008, 16), ink, [0, 1.904, 0.56]);
  d.finish();
  finishCockpit(cabin, (mesh) => {
    // Surface preparation may clone materials; names remain stable through batching.
    const name = mesh.material.name;
    if (name === face.name || name === lower.name) return 'panel';
    if ([leather, seatTrim, ceiling, carpet, pocket].some((each) => each.name === name))
      return 'vinyl';
  });
  // The magneto key (OFF R L BOTH START) sits at the switch panel's left end.
  const stations = [
    {
      action: 'engine',
      style: 'key',
      at: [0.49, 1.115, low - 0.001],
      label: 'MAGNETOS',
      labelAt: [0, 0.03, -0.0005],
      labelHeight: 0.0045,
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}
