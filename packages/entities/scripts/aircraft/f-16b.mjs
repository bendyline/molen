/** F-16B Block 15, original analog front/rear panels, clean configuration.
 * Main axle datum; +Z forward and +X pilot left. General-arrangement dimensions,
 * separate tandem-canopy photograph, and distinct front/rear panel references.
 */

import { cockpitBulkhead } from './cockpit-fit.mjs';
import {
  bar,
  lathe,
  leverGeometry,
  partPalette,
  place,
  roundedBox,
  stickGeometry,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { artText, consolePanels, controlPanel, hood } from './console-panels.mjs';
import { glassScreen } from './glass-screens.mjs';
import { hudSpec } from './hud-combiner.mjs';
import { fuelSignals, instrumentGeometry, POUNDS } from './instrument-geometry.mjs';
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
import { petalNozzle } from './petal-nozzle.mjs';
import {
  CONSOLE,
  fighterCell,
  GULL,
  sillLug,
  tapeIndicator,
  tapeScale,
  throttleSlots,
  wallPanel,
  warningScope,
} from './us-fighter-kit.mjs';

/** Falcon rudder pedal, drawn at its pad center: a narrow plate with three tread ribs, a
 * heel cup and an outboard guard, on a short arm into the floor. Force-sensing, it barely
 * moves, but reads as a pedal. The top leans forward. */
function falconPedal(kit, side) {
  const P = partPalette(),
    out = side >= 0 ? 1 : -1,
    lean = 0.34;
  const parts = [
    [P.steel, roundedBox([0.078, 0.145, 0.011], 0.008, 1)],
    [P.steel, place(roundedBox([0.082, 0.026, 0.03], 0.004, 1), [0, -0.064, -0.014])],
    [P.steel, place(new T.BoxGeometry(0.005, 0.08, 0.026), [out * 0.04, 0.01, -0.011])],
    [
      P.alloy,
      tube(
        [
          [0, -0.03, 0.008],
          [0, -0.075, 0.025],
          [0, -0.1, 0.05],
        ],
        0.007,
        8,
      ),
    ],
  ];
  for (const y of [-0.025, 0.012, 0.049])
    parts.push([P.tread, place(new T.BoxGeometry(0.062, 0.016, 0.004), [0, y, -0.0065])]);
  for (const [material, geometry] of parts)
    kit.add(place(geometry, [0, 0, 0], [lean, 0, 0]), material);
}
export const f16Frame = () => ({
  heli: false,
  fighter: true,
  large: false,
  radius: 0.65,
  cy: 1.98,
  ry: 0.62,
  cabinZ: 4.75,
  cabinWidth: 0.84,
  eye: [0, 2.82, 4.75],
  rearEye: [0, 2.94, 3.1],
  panelZ: 5.54,
  floor: 1.43,
});
export function buildF16B(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('F16-light-gray', '#8e979e', { side: T.DoubleSide }),
    upper = mat('F16-upper-gray', '#616e78', { side: T.DoubleSide }),
    radome = mat('F16-radome', '#6b7378'),
    dark = mat('F16-seals', '#22282c'),
    metal = mat('F16-alloy', '#adb4b8', { metalness: 0.7 }),
    // Ducts and petals are seen from inside: single-sided walls would cull to sky or paint.
    nozzle = mat('F16-exhaust', '#716d66', { metalness: 0.7, side: T.DoubleSide }),
    duct = mat('F16-duct', '#262b2f', { roughness: 0.8, side: T.DoubleSide }),
    // Gold-tinted canopy, so the long bubble reads from outside as it does in photographs.
    glass = mat('F16-canopy', '#a49c74', {
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.18,
    }),
    rubber = mat('F16-tire', '#222528');
  const d = detailKit(root, 'F16-airframe'),
    bindings = [],
    nozzleBindings = [],
    flaps = [],
    ailerons = [];
  // Per-station fuselage sections: the intake is a separate hollow duct below it. Radome rows are
  // from the SAC plan (54.7 px/m) and inboard profile (93.5 px/m): the nose is a full ogive, not a
  // needle, 0.53 m deep and 0.54 m wide two metres back from the pitot base.
  const stations = [
    [8.8, 0.015, 1.6, 1.65],
    [8.25, 0.27, 1.47, 1.9],
    [7.6, 0.42, 1.43, 2.09],
    [7.03, 0.5, 1.44, 2.235],
    [6.45, 0.57, 1.44, 2.35],
    [5.65, 0.59, 1.43, 2.43],
    [4.75, 0.61, 1.43, 2.46],
    [3.5, 0.63, 1.41, 2.46],
    [2.5, 0.66, 1.34, 2.45],
    [1.4, 0.7, 1.04, 2.43],
    [0, 0.76, 0.72, 2.4],
    [-1.6, 0.78, 0.85, 2.42],
    [-2.9, 0.73, 1.05, 2.49],
    [-4.3, 0.63, 1.2, 2.42],
    [-5.25, 0.51, 1.37, 2.3],
  ];
  // Below the sill the forward fuselage is a full, flat-bottomed body over the intake, not a round
  // tube: the lower half is a superellipse from the radome seam aft, easing back to round over
  // the engine bay. A round belly left a waist above the duct with the cockpit tub showing in it.
  const belly = (z) =>
    z >= 7.6
      ? 1
      : z >= 6.45
        ? 1 - (0.45 * (7.6 - z)) / 1.15
        : z >= 2.5
          ? 0.55
          : z >= 0
            ? 0.55 + (0.45 * (2.5 - z)) / 2.5
            : 1;
  const section = (j, w, b, t, e) => {
    const a = (j * Math.PI) / 12,
      s = Math.sin(a),
      c = Math.cos(a);
    if (c >= 0) return [s * w, (t + b) / 2 + (c * (t - b)) / 2];
    return [
      Math.sign(s) * Math.pow(Math.abs(s), e) * w,
      (t + b) / 2 - (Math.pow(-c, e) * (t - b)) / 2,
    ];
  };
  const rings = stations.map(([z, w, b, t]) => ({
    z,
    points: Array.from({ length: 24 }, (_, j) => section(j, w, b, t, belly(z))),
  }));
  // Half-width of the skin at a station and height, for markings laid on the side.
  const skinX = (z, y) => {
    const n = Math.max(0, stations.findIndex((st) => st[0] < z) - 1),
      a = stations[n],
      b = stations[Math.min(n + 1, stations.length - 1)],
      f = a[0] === b[0] ? 0 : Math.min(1, Math.max(0, (a[0] - z) / (a[0] - b[0]))),
      [w, lo, hi] = [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * f),
      u = Math.min(1, Math.abs((2 * y - lo - hi) / (hi - lo)));
    return y >= (lo + hi) / 2
      ? w * Math.sqrt(1 - u * u)
      : w * Math.pow(Math.sqrt(1 - Math.pow(u, 2 / belly(z))), belly(z));
  };
  loft(d, rings, paint, {
    skip: (i, j) => i < 3 || (i >= 4 && i <= 7 && (j < 5 || j >= 19)),
    caps: true,
  });
  // Distinct radome seam and probe, without an opaque cockpit roof beneath the glass.
  loft(d, rings.slice(0, 4), radome);
  d.rod([0, 1.62, 8.8], [0, 1.62, 9.391], 0.012, metal);
  const p = (i, j) => [...rings[i].points[j], rings[i].z];
  for (const i of [3, 9, 11, 12, 13])
    outline(
      d,
      rings[i].points.map((q) => [...q, rings[i].z]),
      0.0035,
      dark,
    );
  for (const i of [5, 6, 7, 8])
    for (const side of [-1, 1]) {
      const edge = side === 1 ? 5 : 19;
      d.rod(p(i, edge), p(i + 1, edge), 0.012, dark);
    }
  // One long two-seat canopy with its central transverse arch; no invented center mullion.
  // F-16B/D photographs: the transparency runs level from the bow over the rear seat (a low
  // aft dome put the rear seat's head box through the glass), then an opaque painted fairing
  // slopes onto the spine. The whole hood lifts about its aft end: no fixed windscreen.
  const skinTop = (z, x) => {
    const n = Math.max(0, stations.findIndex((st) => st[0] < z) - 1),
      a = stations[n],
      b = stations[Math.min(n + 1, stations.length - 1)],
      f = a[0] === b[0] ? 0 : Math.min(1, Math.max(0, (a[0] - z) / (a[0] - b[0]))),
      [w, lo, hi] = [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * f);
    return (lo + hi) / 2 + ((hi - lo) / 2) * Math.sqrt(Math.max(0, 1 - (x / w) * (x / w)));
  };
  // Height of the belly skin at a station and half-width (the lower half is a superellipse).
  const skinBottom = (z, x) => {
    const n = Math.max(0, stations.findIndex((st) => st[0] < z) - 1),
      a = stations[n],
      b = stations[Math.min(n + 1, stations.length - 1)],
      f = a[0] === b[0] ? 0 : Math.min(1, Math.max(0, (a[0] - z) / (a[0] - b[0]))),
      [w, lo, hi] = [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * f),
      e = belly(z),
      u = Math.min(1, Math.pow(Math.abs(x) / w, 2 / e));
    return (lo + hi) / 2 - ((hi - lo) / 2) * Math.pow(Math.sqrt(1 - u), e);
  };
  const canopy = [
    [6.45, 0.15, 2.35, 2.37],
    [6.05, 0.39, 2.4, 2.7],
    [5.55, 0.49, 2.43, 2.96],
    [4.95, 0.52, 2.45, 3.08],
    [4.2, 0.52, 2.45, 3.1],
    [3.55, 0.5, 2.45, 3.08],
    [2.95, 0.47, 2.45, 3.03],
    [2.65, 0.44, 2.45, 2.97],
  ];
  // Aft of the cockpit opening (z 2.5) the fairing's lower edge sits just under the spine skin.
  const fairing = [
    [2.65, 0.44, 2.45, 2.97],
    [2.5, 0.41, skinTop(2.5, 0.41) - 0.012, 2.91],
    [2.15, 0.34, skinTop(2.15, 0.34) - 0.012, 2.77],
    [1.8, 0.25, skinTop(1.8, 0.25) - 0.012, 2.61],
    [1.4, 0.1, skinTop(1.4, 0.1) - 0.012, 2.47],
  ];
  const hinge = [0, fairing.at(-1)[2], fairing.at(-1)[0]];
  const hood = group(root, 'canopy-opening', hinge),
    cd = detailKit(hood, 'F16-canopy');
  const arch = (rows) =>
    rows.map(([z, w, b, t]) => ({
      z: z - hinge[2],
      points: Array.from({ length: 17 }, (_, i) => {
        const a = (i * Math.PI) / 16;
        return [Math.cos(a) * w, b + Math.sin(a) * (t - b) - hinge[1]];
      }),
    }));
  const cr = arch(canopy),
    fr = arch(fairing);
  loft(cd, cr, glass, { caps: false, skip: (_i, j) => j === 16 });
  // Glaze the 2 cm nose arch too: left open, head-on it showed the panel top beneath the hood.
  sheet(
    cd,
    cr[0].points.map((q) => [...q, cr[0].z]),
    glass,
    [0, 0, 1],
  );
  loft(cd, fr, paint, { caps: false, skip: (_i, j) => j === 16 });
  sheet(
    cd,
    fr.at(-1).points.map((q) => [...q, fr.at(-1).z]),
    paint,
    [0, 0, -1],
  );
  for (const [rows, i, radius] of [
    [cr, 0, 0.013],
    [cr, 4, 0.019],
    [cr, cr.length - 1, 0.016],
  ])
    outline(
      cd,
      rows[i].points.map((q) => [...q, rows[i].z]),
      radius,
      dark,
      false,
    );
  for (const side of [0, 16])
    outline(
      cd,
      [...cr, ...fr.slice(1)].map((r) => [...r.points[side], r.z]),
      0.016,
      paint,
      false,
    );
  cd.finish();
  // The hood's painted skin wears the airframe livery, as panels extracted from it do. Match by
  // name: prepareSurface swaps in a smooth-shaded copy of `paint`, so identity never matched and
  // the fairing kept the bare base gray under every livery.
  for (const mesh of cd.root.children)
    if (mesh.material.name === paint.name)
      mesh.userData.liverySourceNodes = ['F16-airframe-F16-light-gray', 'F16-airframe'];
  // The canopy nose and its shoulder quads leave a crescent under the skin's forward opening
  // edge; this coaming closes it (head-on the panel top showed through), below the line of sight.
  sheet(
    d,
    [5, 4, 3, 2, 1, 0, 23, 22, 21, 20, 19].map((j) => {
      const [x, y] = rings[4].points[j];
      // Up to the hood's 2.35 m nose chord, which stands just above the skin arc off centre.
      return [x, Math.abs(x) < 0.16 ? Math.max(y, canopy[0][2] + 0.005) : y, rings[4].z - 0.01];
    }),
    paint,
    [0, 0, 1],
  );
  // Close the lower canopy shoulder to the open fuselage ring, retaining a hollow cabin.
  const sill = [...canopy, fairing[1]];
  for (let i = 0; i < sill.length - 1; i++)
    for (const sign of [-1, 1]) {
      const a = sill[i],
        b = sill[i + 1];
      const shoulder = (z) => {
        const j = stations.findIndex(
          (st, n) => n < stations.length - 1 && z <= st[0] && z >= stations[n + 1][0],
        );
        const n = Math.max(0, j),
          t = (stations[n][0] - z) / (stations[n][0] - stations[n + 1][0]);
        const q = [1, 2, 3].map((k) => stations[n][k] * (1 - t) + stations[n + 1][k] * t);
        return [
          sign * q[0] * Math.sin((5 * Math.PI) / 12),
          (q[1] + q[2]) / 2 + (Math.cos((5 * Math.PI) / 12) * (q[2] - q[1])) / 2,
          z,
        ];
      };
      quad(
        d,
        [sign * a[1], a[2], a[0]],
        [sign * b[1], b[2], b[0]],
        shoulder(b[0]),
        shoulder(a[0]),
        paint,
        [sign, 0, 0],
      );
    }
  // Intake upper lip is flattened, lower lip a deep ellipse; recessed interior blocks sky-through.
  // The lower half is a superellipse: head-on the mouth is a wide flat-bottomed smile.
  const intakeSection = (z, w, b, t) => ({
    z,
    points: Array.from({ length: 28 }, (_, j) => {
      const a = (j * Math.PI) / 14,
        s = Math.sin(a),
        c = Math.cos(a),
        e = c < 0 ? 0.7 : 1;
      return [
        Math.sign(s) * Math.pow(Math.abs(s), e) * w,
        (t + b) / 2 + (Math.sign(c) * Math.pow(Math.abs(c), e) * (t - b)) / 2,
      ];
    }),
  });
  const intake = [
    intakeSection(4.8, 0.7, 0.83, 1.58),
    intakeSection(4.68, 0.74, 0.77, 1.63),
    intakeSection(4.1, 0.7, 0.71, 1.62),
    intakeSection(2.8, 0.68, 0.64, 1.68),
    intakeSection(1.2, 0.7, 0.65, 1.75),
    intakeSection(0.2, 0.72, 0.72, 1.82),
  ];
  loft(d, intake, paint, { caps: false });
  // The duct floor climbs toward the engine face (an S-duct), leaving the nose-gear bay beneath
  // it: the retracted leg and wheel lie inside the intake shell, not in the open duct.
  const inner = [
    intakeSection(4.8, 0.65, 0.88, 1.54),
    intakeSection(4.45, 0.62, 1.0, 1.555),
    intakeSection(3.85, 0.57, 1.22, 1.6),
    intakeSection(3.1, 0.51, 1.26, 1.7),
  ];
  loft(d, inner, duct, { caps: false });
  sheet(
    d,
    inner.at(-1).points.map((q) => [...q, 3.1]),
    duct,
    [0, 0, 1],
  );
  for (let j = 0; j < 28; j++)
    quad(
      d,
      [...intake[0].points[j], 4.8],
      [...intake[0].points[(j + 1) % 28], 4.8],
      [...inner[0].points[(j + 1) % 28], 4.8],
      [...inner[0].points[j], 4.8],
      metal,
      [0, 0, 1],
    );
  // Rounded lip roll along the mouth, so the lower lip reads as a thick curved edge.
  outline(
    d,
    intake[0].points.map((q, j) => [
      (q[0] + inner[0].points[j][0]) / 2,
      (q[1] + inner[0].points[j][1]) / 2,
      4.795,
    ]),
    0.03,
    paint,
  );
  d.box([1.0, 0.055, 0.35], [0, 1.66, 4.72], paint);
  d.box([0.035, 0.1, 0.8], [0, 1.69, 4.35], paint);
  // Blended wing-root extensions and the 40-degree swept, thin wings.
  for (const side of [-1, 1]) {
    const x = (v) => v * side;
    wing(
      d,
      [
        [x(0.55), 1.81, 6.6, 1.9, 0.05],
        [x(0.86), 1.91, 4.5, -1.62, 0.06],
        [x(1.37), 1.94, 2.15, -1.62, 0.055],
      ],
      upper,
    );
    const panel = [
      [1.37, 1.94, 2.15, -0.86, 0.06],
      [3, 1.94, 0.78, -1.01, 0.04],
      [4.572, 1.91, -0.54, -1.24, 0.024],
    ];
    wing(
      d,
      panel.map(([xx, ...rest]) => [x(xx), ...rest]),
      upper,
    );
    // The outer panel's own upper skin at a plan position (the section mesh-kit's wing builds:
    // crest at the quarter chord, 0.52 of it at three quarters), so skin lines can lie on it.
    const panelAt = (xx) => {
        const k = xx < panel[1][0] ? 0 : 1,
          f = (xx - panel[k][0]) / (panel[k + 1][0] - panel[k][0]);
        return panel[k].map((v, n) => v + (panel[k + 1][n] - v) * f);
      },
      wingTop = (xx, z) => {
        const [, y, le, te, h] = panelAt(xx),
          s = Math.min(1, Math.max(0, (le - z) / (le - te))),
          crest = s < 0.25 ? s / 0.25 : s < 0.75 ? 1 - 0.96 * (s - 0.25) : (0.52 * (1 - s)) / 0.25;
        return y + h * crest;
      },
      onWing = (xx, z) => [x(xx), wingTop(xx, z) + 0.002, z];
    const fg = group(root, `F16-flaperon-${side}`, [0, 1.94, -0.86]),
      fd = detailKit(fg, fg.name);
    wing(
      fd,
      [
        [x(1.37), 0, 0, -0.76, 0.022],
        [x(3), 0, -0.15, -0.76, 0.02],
        [x(4.572), -0.03, -0.38, -0.76, 0.012],
      ],
      paint,
    );
    fd.finish();
    const signal = `flaperon${side === 1 ? 'Left' : 'Right'}`;
    bindings.push({
      node: fg.name,
      source: signal,
      property: 'rotation',
      axis: 'x',
      scale: 1,
    });
    // Empty slender wingtip fittings are airframe geometry; no stores or pylons.
    d.box([0.11, 0.11, 1.55], [x(4.64), 1.92, -1.05], paint);
    // Panel seams and their fastener rows lie on the wing's upper skin, bending where its
    // section does. They were straight rods at fixed heights, up to 6 cm above the thin outer
    // panel with daylight and their own shadows under them.
    for (const f of [0, 0.42, 0.8]) {
      const za = 2.14 - (2.14 + 0.84) * f,
        zb = -0.54 - 0.7 * f,
        seam = (xx) => onWing(xx, za + ((zb - za) * (xx - 1.38)) / (4.55 - 1.38));
      outline(d, [seam(1.38), seam(panel[1][0]), seam(4.55)], 0.0035, dark, false);
      for (let n = 0; n < 36; n++)
        d.add(new T.SphereGeometry(0.0037, 5, 3), metal, seam(1.38 + ((4.55 - 1.38) * n) / 35));
    }
    for (const xx of [1.8, 2.8, 3.8]) {
      const [, , le, te] = panelAt(xx),
        quarter = (le - te) / 4;
      outline(
        d,
        [le, le - quarter, te + quarter, -0.9].map((z) => onWing(xx, z)),
        0.003,
        dark,
        false,
      );
    }
    // All-moving, anhedral Block 15 stabilators. Common pitch plus differential roll.
    const tg = group(root, `F16-stabilator-${side}`, [x(1.04), 1.85, -4.3]),
      td = detailKit(tg, tg.name);
    // The root rib is carried 2.5 cm inboard on the panel's own lines, to within 1.5 cm of the
    // shelf and the speed-brake housing, and a pivot shaft on the hinge axis runs from the root
    // into the shelf. The rib used to stand 4 cm off the housing, held by nothing.
    const tail = [
        [0, 0, 1.55, -0.92, 0.055],
        [1.62, -0.285, 0.1, -0.88, 0.025],
        [1.76, -0.31, -0.12, -0.66, 0.012],
      ],
      rib = tail[0].map((v, n) => v + ((v - tail[1][n]) * 0.025) / tail[1][0]);
    wing(
      td,
      [rib, ...tail.slice(1)].map(([xx, ...rest]) => [x(xx), ...rest]),
      upper,
    );
    td.rod([x(-0.12), 0, 0], [x(0.05), 0, 0], 0.022, dark);
    // Static discharge wicks trail from the stabilator's own trailing edge and move with it.
    // As airframe parts at a fixed height they hung up to 9 cm under the anhedral panel.
    for (const xx of [1.06, 1.56]) {
      const y = (tail[1][1] * xx) / tail[1][0],
        te = tail[0][3] + ((tail[1][3] - tail[0][3]) * xx) / tail[1][0];
      td.rod([x(xx), y, te + 0.03], [x(xx), y, te - 0.17], 0.004, dark);
    }
    td.finish();
    bindings.push({
      node: tg.name,
      source: `stabilator${side === 1 ? 'Left' : 'Right'}`,
      property: 'rotation',
      axis: 'x',
      scale: 1,
    });
    // Canted ventral fins, speed-brake petals and static discharge wicks. Each fin's root is
    // carried up its own edges until it is 3 cm inside the belly: it used to stop 0.1 m short of
    // the skin, so the fins hung under the engine bay.
    const finRoot = (tip, root) => {
      for (let n = 0; n < 40; n++) {
        const p = tip.map((v, k) => v + (root[k] - v) * (1 + n * 0.02));
        if (p[1] >= skinBottom(p[2], p[0]) + 0.03) return p;
      }
      return root;
    };
    sheet(
      d,
      [
        finRoot([x(0.81), 0.46, -1.55], [x(0.67), 1.02, -1.28]),
        [x(0.81), 0.46, -1.55],
        [x(0.92), 0.68, -2.65],
        finRoot([x(0.92), 0.68, -2.65], [x(0.68), 1.18, -2.55]),
      ],
      upper,
      [side, 0, 0],
    );
    // Aft-body shelf: the fairing beside the engine bay that carries the stabilator pivot and
    // runs from the wing root's trailing edge back into the speed-brake housing. Without it the
    // stabilator's root rib stood 0.3 m off the round engine bay with open air inboard of it.
    loft(
      d,
      [
        [-1.6, 1.922, 1.906],
        [-2.2, 1.92, 1.81],
        [-4.56, 1.92, 1.81],
      ].map(([z, top, bottom]) => ({
        z,
        points: [
          [x(0.5), top],
          [x(1), top],
          [x(1), bottom],
          [x(0.5), bottom],
        ],
      })),
      paint,
    );
    // The wing root's trailing edge runs diagonally into the body and leaves a sliver open
    // beside the fuselage ahead of the shelf; this web in the trailing edge's plane closes it.
    sheet(
      d,
      [
        [x(0.86), 1.91, -1.62],
        [x(0.55), 1.81, 1.9],
        [x(0.55), 1.91, -1.62],
      ],
      upper,
      [0, 1, 0],
    );
    // Speed-brake housings: closed fairings from the fuselage side to the petal hinge at z -4.95,
    // inboard of the stabilator root. The split petals (articulation) continue them aft to the
    // nozzle exit; a single sheet running to z -5.3 left the closed petals floating beside it.
    const housingTop = [
        [x(0.52), 2.08, -4.3],
        [x(1.0), 1.93, -4.55],
        [x(1.0), 1.8975, -4.95],
        [x(0.54), 1.8975, -4.95],
      ],
      housingBottom = [
        [x(0.52), 1.75, -4.3],
        [x(1.0), 1.8, -4.55],
        [x(1.0), 1.8225, -4.95],
        [x(0.54), 1.8225, -4.95],
      ];
    sheet(d, housingTop, paint, [0, 1, 0]);
    sheet(d, housingBottom, paint, [0, -1, 0]);
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4,
        mid = housingTop[k].map((v, q) => (v + housingTop[n][q]) / 2);
      quad(d, housingTop[k], housingTop[n], housingBottom[n], housingBottom[k], paint, [
        mid[0] - x(0.77),
        0,
        mid[2] + 4.62,
      ]);
    }
    d.rod([x(4.62), 1.92, -1.78], [x(4.62), 1.92, -2.03], 0.006, dark);
  }
  // Narrow dorsal fin root, swept leading edge and separate rudder.
  const fin = [
    [0, 2.43, -0.6],
    [0, 2.72, -1.52],
    [0, 3.03, -2.38],
    [0, 5.094, -4.5],
    [0, 5.094, -5.696],
    [0, 4.88, -5.16],
    // The foot runs down into the spine and on aft under the rudder. The fin's lower edge used
    // to stand 1 to 5 cm above the spine, and the rudder's 12 to 16 cm above the falling
    // tail, with sky under both from the side.
    [0, 2.47, -4.6485],
    [0, 2.47, -4.97],
    [0, 2.25, -4.97],
    [0, 2.3, -0.6],
  ];
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map(([x, y, z]) => [x + side * 0.065, y, z]),
      upper,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++)
    quad(
      d,
      [0.065, fin[i][1], fin[i][2]],
      [0.065, fin[(i + 1) % fin.length][1], fin[(i + 1) % fin.length][2]],
      [-0.065, fin[(i + 1) % fin.length][1], fin[(i + 1) % fin.length][2]],
      [-0.065, fin[i][1], fin[i][2]],
      upper,
      [0, 1, 0],
    );
  const rg = group(root, 'F16-rudder', [0, 2.5, -4.64]),
    rd = detailKit(rg, rg.name);
  // A tapered wedge closing to a thin trailing edge; two parallel sheets left an open slot aft.
  const rudder = (side) => [
    [side * 0.07, 0, 0],
    [side * 0.055, 2.34, -0.52],
    [side * 0.008, 2.34, -1.02],
    [side * 0.008, 0, -0.33],
  ];
  for (const side of [-1, 1]) sheet(rd, rudder(side), paint, [side, 0, 0]);
  for (const [k, n, normal] of [
    [0, 3, [0, -1, 0]],
    [1, 2, [0, 1, 0]],
    [2, 3, [0, 0.42, -1]],
  ])
    quad(rd, rudder(1)[k], rudder(1)[n], rudder(-1)[n], rudder(-1)[k], paint, normal);
  rd.finish();
  bindings.push({
    node: rg.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.4,
  });
  // Petal nozzle, internal tunnel and recessed turbine disk; the afterburner flame is drawn by
  // the client at the exit (visual.exhausts). The collar is fixed; twenty petals hinged behind it
  // close toward military power and open at idle and in reheat (petal-nozzle.mjs).
  for (let j = 0; j < 20; j++) {
    const a = (j * Math.PI) / 10,
      b = ((j + 1) * Math.PI) / 10,
      p = (r, ang, z) => [Math.sin(ang) * r, 1.86 + Math.cos(ang) * r, z];
    quad(d, p(0.51, a, -5.23), p(0.51, b, -5.23), p(0.505, b, -5.36), p(0.505, a, -5.36), nozzle, [
      Math.sin(a),
      Math.cos(a),
      0,
    ]);
  }
  const ring = petalNozzle(root, {
    name: 'F16-nozzle-1',
    engine: 'engine-1',
    hinge: [0, 1.86, -5.36],
    exit: [0, 1.86, -5.66],
    hingeRadius: 0.499,
    openRadius: 0.48,
    closedRadius: 0.4,
    petals: 20,
    phase: Math.PI / 20,
    material: nozzle,
    overlap: 1.03,
    rods: [{ from: 0.02, to: 0.98, lift: 0.001, radius: 0.006 }],
  });
  // Exterior only: the renderer computes the nozzle signal, which model.signals cannot read.
  nozzleBindings.push(...ring.bindings);
  d.add(
    new T.CylinderGeometry(0.415, 0.36, 0.55, 32, true).rotateX(Math.PI / 2),
    duct,
    [0, 1.86, -5.3],
  );
  d.add(new T.CircleGeometry(0.36, 32).rotateY(Math.PI), dark, [0, 1.86, -5.02]);
  // Three independently pivoted landing-gear assemblies, bracing and wheel hubs.
  for (const [i, x, z, r] of [
    [0, 0, 4.013, 0.2286],
    [1, -1.1811, 0, 0.32385],
    [2, 1.1811, 0, 0.32385],
  ]) {
    // The nose trunnion sits under the duct floor; the leg swings aft until it lies level in
    // the bay below the climbing duct, so nothing shows in the inlet mouth with the gear up.
    const pivot = [i ? x * 0.48 : 0, i ? 1.12 : 0.95, i ? 0.57 : 4.3];
    // The splayed main legs must swing aft/up about mirrored canted trunnions.
    // Rotating them about airframe Z brings the wheels together BELOW the belly.
    // These hinge angles fit this medium-fi shell; they are not maintenance dimensions.
    const frame = group(root, `F16-gear-${i}-hinge`, pivot);
    let swing = new T.Vector3(0, r - pivot[1], z - pivot[2]).angleTo(new T.Vector3(0, 0, -1));
    if (i) {
      const down = new T.Vector3(x, r, z).sub(new T.Vector3(...pivot));
      const up = new T.Vector3(Math.sign(x) * 0.32, 1.6, -0.46)
        .sub(new T.Vector3(...pivot))
        .normalize()
        .multiplyScalar(down.length());
      const axis = new T.Vector3().crossVectors(down, up).normalize();
      frame.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), axis);
      swing = down.angleTo(up);
    }
    const g = group(frame, `F16-gear-${i}`, [0, 0, 0]),
      parts = group(g, `F16-gear-${i}-parts`, [0, 0, 0]),
      dd = detailKit(parts, g.name),
      at = (a) => a.map((v, k) => v - pivot[k]);
    parts.quaternion.copy(frame.quaternion).invert();
    dd.rod(at(pivot), at([x, r + 0.17, z + 0.08]), 0.045, metal);
    dd.rod(at([x, r + 0.17, z + 0.08]), at([x, r, z]), 0.03, metal);
    // Main side braces; the nose has a torque link down the front of its strut instead, as any
    // brace ahead of or behind the trunnion would sweep up into the duct on retraction.
    dd.rod(
      at(i ? [x * 0.2, 1.14, z + 0.72] : [0.05, 0.55, 4.16]),
      at([x + (i ? 0 : 0.05), r + 0.2, z + 0.06]),
      0.018,
      metal,
    );
    dd.add(
      new T.CylinderGeometry(r, r, i ? 0.19 : 0.14, 28).rotateZ(Math.PI / 2),
      rubber,
      at([x, r, z]),
    );
    for (const side of [-1, 1]) {
      dd.add(
        new T.CylinderGeometry(r * 0.52, r * 0.52, 0.017, 20).rotateZ(Math.PI / 2),
        metal,
        at([x + side * (i ? 0.102 : 0.077), r, z]),
      );
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        dd.add(
          new T.SphereGeometry(0.015, 6, 4),
          dark,
          at([
            x + side * (i ? 0.115 : 0.09),
            r + Math.cos(a) * r * 0.34,
            z + Math.sin(a) * r * 0.34,
          ]),
        );
      }
    }
    if (i) dd.box([0.04, 0.43, 0.78], at([x * 0.8, 0.69, 0.05]), paint);
    else dd.box([0.03, 0.4, 0.12], at([0.1, 0.6, 4.2]), paint);
    dd.finish();
    bindings.push({
      node: g.name,
      source: 'gear',
      property: 'rotation',
      axis: 'x',
      offset: swing,
      scale: -swing,
    });
  }
  // Close-view access panels, panel fasteners, rescue markings and embedded port muzzle opening.
  for (const side of [-1, 1]) {
    for (const z of [6.7, 5.8, 4.9, 3.7, 2.7, 0.4, -1.1, -2.6]) {
      // Laid on the skin; fixed offsets left the aft rows floating up to 0.15 m off the side.
      const on = (zz, y) => [side * (skinX(zz, y) + 0.003), y, zz],
        edge = (zz, y0, y1) => [0, 1, 2, 3].map((k) => on(zz, y0 + ((y1 - y0) * k) / 3)),
        points = [...edge(z - 0.26, 1.83, 2.11), ...edge(z + 0.26, 2.11, 1.83)];
      outline(d, points, 0.003, dark);
      for (const p of [points[0], points[3], points[4], points[7]])
        d.add(new T.SphereGeometry(0.006, 5, 3), metal, p);
    }
    const yaw = (side * Math.PI) / 2;
    d.text('RESCUE', [side * 0.61, 2.12, 5.08], 0.055, yaw, d.ivory);
    const arrow = [
      [side * 0.615, 2.03, 5.3],
      [side * 0.615, 2.03, 4.91],
      [side * 0.615, 2.07, 4.97],
      [side * 0.615, 2.03, 4.91],
      [side * 0.615, 1.99, 4.97],
    ];
    // The shaft branches into the arrowhead; do not trace an arm out and back as one rail.
    d.rod(arrow[0], arrow[1], 0.006, d.ivory);
    outline(d, [arrow[2], arrow[1], arrow[4]], 0.006, d.ivory, false);
    d.text('DANGER INTAKE', [side * 0.72, 1.28, 4.48], 0.035, yaw, d.ivory);
    // Operator identifiers belong to the selected livery, not the shared airframe.
    d.box([0.12, 0.035, 0.22], [side * 0.68, 1.8, 4.5], side === 1 ? d.red : d.green);
  }
  // The gun port is half sunk in the shoulder skin; at a fixed 0.68 m it stood 4 cm off it.
  const muzzle = group(root, 'F16-integral-port-opening', [skinX(3.2, 2.04) + 0.004, 2.04, 3.2]),
    md = detailKit(muzzle, muzzle.name);
  md.add(new T.SphereGeometry(1, 12, 8).scale(0.015, 0.065, 0.23), dark);
  md.finish();
  d.finish();
  const {
    stations: controlStations,
    hud,
    ...interior
  } = f16Cockpits(root, {
    paint,
    upper,
    dark,
    metal,
    glass,
    canopy,
  });
  cleanGeometry(root);
  const derived = {
    ...interior.derived,
    flapDeflection: { op: 'multiply', args: ['flapPosition', -0.35] },
    rollDeflection: { op: 'multiply', args: ['rollInput', 0.3] },
    pitchDeflection: { op: 'multiply', args: ['pitchInput', 0.32] },
    tailRollDeflection: { op: 'multiply', args: ['rollInput', 0.12] },
    flaperonLeft: {
      op: 'subtract',
      args: ['flapDeflection', 'rollDeflection'],
    },
    flaperonRight: { op: 'add', args: ['flapDeflection', 'rollDeflection'] },
    stabilatorLeft: {
      op: 'subtract',
      args: ['pitchDeflection', 'tailRollDeflection'],
    },
    stabilatorRight: {
      op: 'add',
      args: ['pitchDeflection', 'tailRollDeflection'],
    },
  };
  interior.derived = derived;
  return {
    root,
    frame: { ...f16Frame(), controlStations },
    enginePoints: [{ id: 'engine-1', position: [0, 1.86, -4.6] }],
    visual: {
      rotors: [],
      exhausts: [ring.exhaust(root)],
      gearNodes: [],
      flaps,
      ailerons,
      animation: { bindings: [...bindings, ...nozzleBindings] },
      interior,
      hud,
    },
    modelSignals: {
      sources: interior.sources,
      derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

function f16Cockpits(root, m) {
  let hudOutline;
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'F16-cabin'),
    ins = instrumentGeometry(cabin, 'F16', { style: 'military', flange: true });
  // Dark gull grey plates and walls round black instruments, consoles and coamings (the NMUSAF
  // F-16A panel photograph in the reference sheet).
  const { bindings, derived, ink } = ins,
    panel = mat('F16-panel', '#5b6469', { side: T.DoubleSide }),
    wall = mat('F16-wall', '#565d61', { roughness: 0.85, side: T.DoubleSide }),
    deckBlack = mat('F16-console', '#1f2325', { roughness: 0.85, side: T.DoubleSide }),
    floorGrey = mat('F16-floor', '#383e42', { roughness: 0.9, side: T.DoubleSide }),
    sill = mat('F16-sill', '#3a4043', { roughness: 0.8, side: T.DoubleSide }),
    cowl = mat('F16-cowl', '#25282a', { roughness: 0.95, side: T.DoubleSide }),
    black = mat('F16-case', '#1b1f21', { roughness: 0.7 }),
    P = partPalette();
  root.userData.cabinLining = {
    frame: '#2a2e31',
    ceiling: '#3a4043',
    wall: '#565d61',
    floor: '#383e42',
  };
  const sources = {
    trueAirspeed: { component: 'aircraftState', path: ['airspeed'] },
    altitude: { component: 'transform', path: ['pos', 1] },
    pitch: { component: 'aircraftState', path: ['pitch'] },
    roll: { component: 'aircraftState', path: ['roll'] },
    yaw: { component: 'aircraftState', path: ['yaw'] },
    verticalSpeed: { component: 'aircraftState', path: ['verticalSpeed'] },
    angleOfAttack: { component: 'aircraftState', path: ['angleOfAttack'] },
    loadFactor: { component: 'aircraftState', path: ['loadFactor'] },
    engine1: { component: 'aircraftState', path: ['engines', 'engine-1', 'rpm'] },
    pitchInput: { component: 'aircraftInput', path: ['pitch'] },
    rollInput: { component: 'aircraftInput', path: ['roll'] },
    yawInput: { component: 'aircraftInput', path: ['yaw'] },
    power: { component: 'aircraftInput', path: ['power'] },
    gear: { component: 'aircraftState', path: ['gearPosition'] },
    flapPosition: { component: 'aircraftState', path: ['flapPosition'] },
    ...fuelSignals('F16', derived, { fuelThousands: POUNDS / 1000 }),
  };
  Object.assign(derived, {
    knots: { op: 'multiply', args: ['trueAirspeed', 1.9438444924406] },
    feet: { op: 'multiply', args: ['altitude', 3.2808398950131] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 196.85039370079] },
    headingRaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['headingRaw', Math.PI * 2] },
    aoaDegrees: { op: 'multiply', args: ['angleOfAttack', 180 / Math.PI] },
    gearDown: { op: 'greater', args: ['gear', 0.999] },
    altitudeHundreds: { op: 'modulo', args: ['feet', 1000] },
  });
  // The tub: grey walls under a narrow sill, black consoles, one floor a step above the other.
  const rails = m.canopy
      .filter(([z]) => z >= 2.6 && z <= 6.1)
      .map(([z, w, y]) => [z, w - 0.014, y])
      .reverse(),
    paint = { wall, sill, deck: deckBlack, floor: floorGrey, bulkhead: wall },
    floors = [1.5, 1.6],
    decks = [1.856, 1.976],
    ledge = { wide: 0.045, drop: 0.028, lip: 0.03 };
  const front = fighterCell(cabin, d, {
    rails,
    floor: floors[0],
    deck: decks[0],
    outer: 0.5,
    foot: 0.3,
    inner: 0.287,
    z: { aft: 3.99, seat: 4.24, console: 5.22, front: 5.92 },
    ends: [true, false],
    ledge,
    paint,
  });
  const back = fighterCell(cabin, d, {
    rails,
    floor: floors[1],
    deck: decks[1],
    outer: 0.5,
    foot: 0.36,
    inner: 0.287,
    z: { aft: 2.52, seat: 2.62, console: 3.47, front: 3.985 },
    trim: front.trim,
    ledge,
    paint,
  });
  for (const side of [-1, 1])
    for (const zz of [2.95, 3.45, 4.1, 4.65, 5.2])
      sillLug(front.trim, (zz < 3.99 ? back : front).ledgeAt(side, zz, 0.024), m.metal, black, 0.7);
  front.trim.finish();
  // A/B-front and B-rear arrangements are deliberately different, including the display positions.
  for (const rear of [false, true]) {
    const prefix = rear ? 'rear' : 'front',
      cell = rear ? back : front,
      k = rear ? 0.00083 : 0.0008,
      cx = rear ? 634 : 769,
      y0 = rear ? 2.45 : 2.34,
      z = rear ? 3.78 : 5.54,
      deck = decks[rear ? 1 : 0],
      floor = floors[rear ? 1 : 0];
    const at = (u, v, dz = 0) => [(cx - u) * k, y0 - (v - 600) * k, z + dz];
    /** A unit bolted to the panel's face, given like everything here in foldout pixels. */
    const unit = (name, u, v, w, h, options, dz = -0.001) =>
      controlPanel(cabin, `F16-${prefix}-${name}`, {
        at: at(u, v, dz),
        rotation: [0, 0, 0],
        size: [w * k, h * k],
        look: CONSOLE,
        ...options,
      });
    const outlinePixels = rear
      ? [
          [185, 550],
          [390, 334],
          [860, 334],
          [1085, 550],
          [1110, 710],
          [1040, 710],
          [1000, 700],
          [775, 700],
          [775, 810],
          [775, 932],
          [500, 932],
          [500, 810],
          [500, 700],
          [320, 700],
          [280, 710],
          [165, 710],
        ]
      : [
          [325, 576],
          [462, 408],
          [1050, 408],
          [1194, 576],
          [1220, 795],
          [1155, 820],
          [1125, 780],
          [950, 780],
          [908, 838],
          [908, 1210],
          [620, 1210],
          [620, 838],
          [585, 780],
          [420, 780],
          [402, 846],
          [304, 846],
        ];
    sheet(
      d,
      outlinePixels.map((p) => at(...p)),
      panel,
      [0, 0, -1],
    );
    // Returns from the panel's edge to the walls, and the pedestal's sides.
    for (const side of [-1, 1]) {
      const low = rear ? 2.2 : 2.12,
        reach = (y) => Math.abs(cell.wallAt(side, z, y).at[0]) - 0.001;
      sheet(
        d,
        [
          [side * 0.26, low, z + 0.004],
          [side * reach(low), low, z + 0.004],
          [side * reach(2.38), 2.38, z + 0.004],
          [side * 0.465, 2.426, z + 0.004],
          [side * 0.29, 2.426, z + 0.004],
        ],
        panel,
        [0, 0, -1],
      );
      const half = (rear ? [134, 141] : [149, 139])[side > 0 ? 0 : 1] * k,
        [top, foot] = rear ? [2.36, 2.174] : [2.15, 1.852];
      quad(
        d,
        [side * half, top, z],
        [side * half, foot, z],
        [side * half, foot, z + 0.13],
        [side * half, top, z + 0.13],
        panel,
        [side, 0, 0],
      );
    }
    // The padded glareshield: black, falling away each side of the head-up display.
    const rim = (
      rear
        ? [
            [168, 668],
            [180, 550],
            [386, 330],
            [864, 330],
            [1090, 550],
            [1104, 668],
          ]
        : [
            [306, 720],
            [320, 576],
            [458, 404],
            [1054, 404],
            [1198, 576],
            [1214, 720],
          ]
    ).map((p) => at(...p).slice(0, 2));
    const ahead = rim.map(([x, y]) =>
      rear
        ? [x * 0.98, Math.min(y, 2.62), 3.985]
        : [Math.max(-0.34, Math.min(0.34, x * 0.92)), Math.min(y, 2.43), 6.08],
    );
    hood(d, { edge: rim, z, over: 0.06, thick: 0.024, front: ahead, material: cowl });
    // Behind the front seat the rear panel is boxed in.
    if (rear) sheet(d, [...ahead, [-0.44, 2.39, 3.985], [0.44, 2.39, 3.985]], cowl, [0, 0, 1]);

    const [ball, standby, speed, alt, hsi, vsi, aoa] = rear
      ? [
          [697, 612],
          [910, 484],
          [574, 610],
          [575, 735],
          [698, 735],
          [806, 607],
          [884, 589],
        ]
      : [
          [837, 756],
          [951, 481],
          [700, 755],
          [697, 927],
          [833, 927],
          [952, 580],
          [935, 700],
        ];
    ins.attitude(`${prefix}-attitude`, at(...ball, -0.004), 47 * k);
    ins.attitude(`${prefix}-standby`, at(...standby, -0.004), 33 * k);
    // Airspeed dial follows the nonlinear analog layout; the live value is true airspeed.
    ins.dial(
      `${prefix}-speed`,
      at(...speed, -0.004),
      50 * k,
      'knots',
      [
        [0, 0],
        [60, 0.47],
        [100, 0.9],
        [200, 2.1],
        [300, 3.08],
        [400, 3.75],
        [500, 4.35],
        [600, 4.9],
        [800, 5.7],
      ],
      [0, 100, 200, 300, 400, 500, 600, 800],
      'TAS',
      {
        minorStep: 20,
        tickLabels: Object.fromEntries(
          [0, 100, 200, 300, 400, 500, 600, 800].map((v) => [v, v / 100]),
        ),
      },
    );
    // The front altimeter has its counter; the instructor's is the older three-pointer kind.
    if (rear) ins.altimeter('rear-altimeter', at(...alt, -0.004), 50 * k, 'feet');
    else {
      ins.dial(
        'front-altimeter',
        at(...alt, -0.004),
        50 * k,
        'altitudeHundreds',
        [
          [0, 0],
          [1000, Math.PI * 2],
        ],
        [0, 100, 200, 300, 400, 500, 600, 700, 800, 900],
        'FEET',
        {
          period: Math.PI * 2,
          minorStep: 20,
          captionAt: -0.42,
          tickLabels: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i * 100, i])),
        },
      );
      ins.readout(
        'front-altitude-counter',
        at(alt[0], alt[1] + 13, -0.0065),
        'feet',
        5,
        0.0075,
        ink,
        true,
        true,
      );
    }
    ins.directional(`${prefix}-HSI`, at(...hsi, -0.004), 50 * k, 'trueHeading', { cdi: true });
    ins.dial(
      `${prefix}-VSI`,
      at(...vsi, -0.004),
      (rear ? 36 : 40) * k,
      'verticalFpm',
      [
        [-6000, -4.2],
        [-2000, -2.5],
        [0, -Math.PI / 2],
        [2000, -0.64],
        [6000, 1.1],
      ],
      [-6000, -2000, 0, 2000, 6000],
      'CLIMB',
      { tickLabels: { '-6000': 6, '-2000': 2, 0: 0, 2000: 2, 6000: 6 } },
    );
    tapeIndicator(ins, cabin, `F16-${prefix}-AOA-scale`, {
      at: at(...aoa, -0.006),
      size: [0.03, 0.094],
      face:
        artText('AOA', 0, -40, 4.6) + tapeScale(-6, -38, 32, [-10, 0, 10, 20, 30], { size: 5.4 }),
      tapes: [
        {
          name: `F16-${prefix}-AOA`,
          x: -0.009,
          from: -0.038,
          to: 0.032,
          source: 'aoaDegrees',
          width: 0.008,
          keys: [
            [-10, 0],
            [30, 1],
          ],
        },
      ],
    });
    // Engine and fuel gauges at the right: round, set into the plate without mounting flanges.
    const small = (label, u, v, r, top, ticks, caption, reads, { source, ...options } = {}) =>
      ins.dial(
        `${prefix}-${label}`,
        at(u, v, -0.004),
        r * k,
        source ?? 'engine1',
        [
          [0, -2.4],
          [top, 2.4],
        ],
        ticks,
        caption,
        { reads, square: false, numeralHeight: 0.24, ...options },
      );
    const places = rear
      ? {
          FLOW: [983, 533, 33],
          RPM: [950, 612, 32],
          NOZ: [1030, 602, 23],
          FTIT: [1016, 666, 33],
          OIL: [1048, 553, 21],
        }
      : {
          FLOW: [1044, 494, 37],
          RPM: [1077, 648, 37],
          NOZ: [1153, 684, 25],
          FTIT: [1078, 733, 37],
          OIL: [1150, 626, 23],
          FUEL: [1152, 752, 33],
        };
    small('fuel-flow', ...places.FLOW, 80, [0, 20, 40, 60, 80], 'PPH', [
      [0, 0],
      [0.65, 9],
      [1, 62],
    ]);
    small('RPM', ...places.RPM, 110, [0, 20, 40, 60, 80, 100], 'RPM', [
      [0, 0],
      [1, 100],
    ]);
    small('nozzle', ...places.NOZ, 100, [0, 50, 100], 'NOZ', [
      [0, 100],
      [0.65, 85],
      [0.9, 12],
      [1, 70],
    ]);
    small('FTIT', ...places.FTIT, 12, [0, 2, 4, 6, 8, 10, 12], 'FTIT', [
      [0, 0.4],
      [0.65, 5],
      [1, 9.4],
    ]);
    small('oil', ...places.OIL, 100, [0, 50, 100], 'OIL', [
      [0, 0],
      [0.65, 34],
      [1, 56],
    ]);
    if (!rear)
      small('fuel', ...places.FUEL, 7, [0, 1, 2, 3, 4, 5, 6, 7], 'FUEL', undefined, {
        source: 'F16.fuelThousands',
        tickLabels: { 0: 0, 1: '', 2: 2, 3: '', 4: 4, 5: '', 6: 6, 7: '' },
      });
    else
      ins.dial(
        'rear-G',
        at(462, 612, -0.004),
        33 * k,
        'loadFactor',
        [
          [-5, -2],
          [0, 0],
          [10, 4],
        ],
        [-5, 0, 5, 10],
        'G',
        { square: false },
      );
    // The threat-warning scope with its row of indicator lights.
    const scope = rear ? [362, 501, 46] : [566, 496, 58];
    warningScope(cabin, `F16-${prefix}-RWR`, at(scope[0], scope[1], -0.01), scope[2] * k);
    if (rear) unit('threat', 262, 574, 84, 62, { rows: ['b b', 'b b'], screws: false }, -0.002);
    else unit('threat', 456, 514, 78, 88, { rows: ['b b', 'b b', 'b b'], screws: false }, -0.002);
    unit(
      'radio',
      ...(rear ? [362, 588, 104, 34] : [1062, 574, 112, 32]),
      { rows: ['w:251.600'], screws: false },
      -0.004,
    );
    // The stores control panel's screen and the radar display, cathode-ray green. The front one
    // stands between the knees.
    const displays = rear
      ? [
          ['radar', 752, 438, 160, 144, 'radar'],
          ['stores', 522, 438, 176, 144, 'text'],
        ]
      : [
          ['radar', 764, 1092, 171, 158, 'radar'],
          ['stores', 505, 672, 176, 146, 'text'],
        ];
    for (const [name, u, v, w, h, page] of displays) {
      const round = 0.019;
      d.box([w * k + round * 2, h * k + round * 2, 0.05], at(u, v, 0.005), black);
      glassScreen(cabin, `F16-${prefix}-${name}`, {
        at: at(u, v, -0.026),
        size: [w * k, h * k],
        page,
        style: 'mono',
        engine: 'fighter',
        // Two missiles on the wingtip rails and the gun: a clean training jet's stores page.
        lines: ['A-A   SAFE', '', '1 AIM-9L    9 AIM-9L', '', 'GUN 510    SCP NORM'],
        bezel: {
          width: round,
          depth: 0.012,
          colour: '#24292b',
          keyColour: '#6d7579',
          keys: page === 'radar' ? { left: 5, right: 5 } : { left: 5, right: 5, bottom: 5 },
        },
      });
    }
    if (!rear) {
      unit('master-arm', 354, 716, 54, 176, {
        legend: 3,
        rows: ['b:RF', 't:LASER', 'b:ALT_REL', 't:MASTER'],
      });
      unit('mode', 1008, 708, 52, 96, { legend: 3, rows: ['K:MODE', 'k:SET'], screws: false });
      // The HUD's control panel stands proud under the combiner, its grab handle below it: a
      // black U ribbed across the middle.
      d.box([0.177, 0.15, 0.028], at(770, 522, -0.015), black);
      unit(
        'HUD-control',
        770,
        522,
        219,
        186,
        {
          rows: [
            'k:HUD k:W_SPAN k:STBY_RET',
            't:ATT t:FPM t:CAS t:DAY',
            'k:BRT t:MODE t:TEST k:DEPR',
          ],
          legend: 3.6,
        },
        -0.03,
      );
      d.add(
        tube(
          [
            at(688, 600, -0.03),
            at(688, 612, -0.066),
            at(700, 622, -0.078),
            at(840, 622, -0.078),
            at(852, 612, -0.066),
            at(852, 600, -0.03),
          ],
          0.006,
          12,
        ),
        black,
      );
      d.add(bar(at(728, 622, -0.078), at(812, 622, -0.078), 0.0085, 12), black);
      // The combiner is wider than it is tall: a rounded pillow of glass in a heavy frame, held by
      // a bracket at each lower corner (Marconi's in-flight photograph from the seat; the A/B HUD's
      // instantaneous field is 13.4° by 9°). Mount the frame at the near edge of the projector,
      // about 23° by 19° from the eye. Leave the gap between the two corner brackets open.
      const glassZ = 0.025;
      const hud = Array.from({ length: 28 }, (_, i) => {
        const t = (i / 28) * 2 * Math.PI,
          c = Math.cos(t),
          s = Math.sin(t);
        return at(
          769 + 210 * Math.sign(c) * Math.pow(Math.abs(c), 0.55),
          71 + 168 * Math.sign(s) * Math.pow(Math.abs(s), 0.55),
          glassZ,
        );
      });
      sheet(d, hud, m.glass, [0, 0, -1]);
      hudOutline = [d.root, hud];
      outline(d, hud, 0.008, black);
      for (const side of [-1, 1])
        d.box([0.016, 0.15, 0.025], at(769 + side * 198, 276, glassZ), black);
      // The projector's body fills the gap in the coaming, its lens on top.
      d.add(place(roundedBox([0.27, 0.075, 0.3], 0.012), at(770.5, 352, 0.09)), black);
      d.add(place(new T.CylinderGeometry(0.058, 0.062, 0.008, 24), at(770.5, 303, 0.1)), m.dark);
    } else {
      // The instructor's hand grip arches over the rear coaming.
      outline(
        d,
        [
          [525, 334],
          [525, 250],
          [545, 210],
          [726, 210],
          [746, 250],
          [746, 334],
        ].map((p) => at(...p, 0.0)),
        0.011,
        black,
        false,
      );
    }
    // Side consoles: rows of black panels lying on the deck, the auxiliary consoles sloping up from
    // their forward ends to the main panel.
    const start = z - 0.32,
      slope = Math.PI / 4,
      onAux = (x, t, lift = 0) => [
        x,
        deck - 0.004 + t * 0.3 + lift * Math.SQRT1_2,
        start + t * 0.3 - lift * Math.SQRT1_2,
      ];
    const bank = (side, list) =>
      consolePanels(
        cabin,
        `F16-${prefix}-console-${side > 0 ? 'left' : 'right'}`,
        { x: side * 0.391, y: deck, front: start, width: 0.2, look: CONSOLE },
        list,
      );
    const quadrant = [
      0.3,
      { rows: [], draw: throttleSlots([11], 215, 4, { words: ['MAX', 'MIL', 'IDLE', 'OFF'] }) },
    ];
    if (rear) {
      bank(1, [
        quadrant,
        [0.13, { title: 'FUEL', rows: ['t:MASTER g:FEED'] }],
        [0.14, { title: 'UHF', rows: ['w:251.600 k:CHAN', 'k:VOL K:MODE'] }],
        [0.13, { title: 'ICS', rows: ['k:VOL K:MODE t:HOT_MIC'] }],
        [0.12, { title: 'SEAT', rows: ['t:ADJ b:G_VALVE'] }],
      ]);
      bank(-1, [
        [0.3, { rows: [] }],
        [0.13, { title: 'INTERIOR LTS', rows: ['k:INSTR k:CONS k:FLOOD'] }],
        [0.14, { title: 'TACAN', rows: ['w:37_X k:CHAN', 'k:VOL K:MODE'] }],
        [0.17, { title: 'OXYGEN', rows: ['d:PSI o:FLOW', 't:SUPPLY t:DILUTE'] }],
      ]);
    } else {
      bank(1, [
        quadrant,
        [0.15, { title: 'ENG & JET START', rows: [] }],
        [0.13, { title: 'FUEL', rows: ['t:MASTER g:AIR_REFL k:FEED'] }],
        [0.13, { title: 'FLT CONTROL', rows: ['t:SERVO t:LE_FLAP t:AOA', 't:BIT b:RESET'] }],
        [0.12, { title: 'MANUAL TRIM', rows: ['k:ROLL k:PITCH k:YAW'] }],
        [0.13, { title: 'EXT LIGHTING', rows: ['t:FLASH K:FORM t:WING', 'k:ANTI-COLL t:FUS'] }],
      ]);
      bank(-1, [
        [0.3, { rows: [] }],
        [0.13, { title: 'SNSR PWR', rows: ['t:FCR t:RDR_ALT t:HUD'] }],
        [0.14, { title: 'INTERIOR LTS', rows: ['k:PRIMARY k:FLOOD', 'k:INSTR k:CONS'] }],
        [0.13, { title: 'INS', rows: ['w:N_37_14 K:MODE'] }],
        [0.12, { title: 'AIR COND', rows: ['k:TEMP K:SOURCE t:DEFOG'] }],
        [0.14, { title: 'OXYGEN', rows: ['d:PSI o:FLOW', 't:SUPPLY t:DILUTE'] }],
      ]);
    }
    const aux = (name, side, options) =>
      controlPanel(cabin, `F16-${prefix}-${name}`, {
        at: onAux(side * 0.381, 0.5),
        rotation: [slope, 0, 0],
        size: [0.184, 0.42],
        look: CONSOLE,
        ...options,
      });
    aux('gear-panel', 1, {
      rows: [
        { row: 't:HOOK h:STORES_JETT/yellow t:LDG_LT', h: 1 },
        { row: 'x', h: 3 },
      ],
    });
    aux('caution-panel', -1, {
      rows: [
        { row: 'd:FUEL d:LOX d:CABIN', h: 1.5 },
        ...[
          'c:FLT_CS/#79602a c:OVERHEAT c:INS',
          'c:ELEC c:HYD_OIL c:EPU',
          'c:ENGINE c:PROBE_HT c:IFF',
          'c:CABIN c:OXY_LOW c:RADAR',
        ].map((row) => ({ row, h: 0.62 })),
      ],
    });
    for (const side of [-1, 1])
      sheet(
        d,
        [
          [side * 0.287, deck, start],
          [side * 0.287, deck + 0.296, start + 0.3],
          [side * 0.287, deck - 0.08, start + 0.3],
          [side * 0.287, deck - 0.08, start],
        ],
        deckBlack,
        [-side, 0, 0],
      );
    for (let j = 0; j < 3; j++) {
      const lamp = group(
          cabin,
          `F16-${prefix}-gear-lamp-${j}`,
          onAux(0.428 + (j - 1) * 0.021, j === 1 ? 0.67 : 0.6, 0.006),
        ),
        ld = detailKit(lamp, lamp.name);
      lamp.rotation.x = slope;
      ld.box([0.014, 0.014, 0.004], [0, 0, 0], d.green);
      ld.finish();
      bindings.push({ node: lamp.name, source: 'gearDown', property: 'visible', scale: 1 });
    }
    // The side-stick's housing at the front of the right console, and the forearm rest behind it.
    d.add(
      place(roundedBox([0.075, 0.034, 0.085], 0.008), [-0.365, deck + 0.017, start - 0.12]),
      black,
    );
    d.add(
      place(
        roundedBox([0.085, 0.03, 0.2], 0.012),
        [-0.37, deck + 0.05, start - 0.31],
        [0.06, 0, 0],
      ),
      black,
    );
    d.add(
      place(roundedBox([0.03, 0.045, 0.05], 0.006), [-0.37, deck + 0.022, start - 0.35]),
      black,
    );
    // ACES II, laid back 30 degrees, on its rails.
    const ref = rear ? [0, 2.12, 3.24] : [0, 2.04, 4.82],
      sg = group(cabin, `F16-${prefix}-seat`, ref),
      sd = detailKit(sg, sg.name);
    crewSeat(sd, 'aces', {
      floor: ref[1] - floor,
      recline: 0.52,
      rake: 0.24,
      palette: {
        cushion: mat('F16-seat', '#4b5047', { roughness: 0.94 }),
        shell: mat('F16-seat-shell', '#34393c', { roughness: 0.75 }),
        strap: mat('F16-harness', '#7b8072', { roughness: 0.95 }),
      },
    });
    sd.finish();
    const top = ref[1] - 0.17;
    d.box([0.38, top - floor, 0.4], [0, (top + floor) / 2, ref[2] + 0.12], black);
    // Force-sensing side-stick: a short raked grip with the palm swell on the right, on a
    // rubber boot over its housing.
    const stick = group(cabin, `F16-${prefix}-sidestick`, [-0.365, deck + 0.034, start - 0.12]),
      dd = detailKit(stick, stick.name);
    dd.add(
      lathe(
        [
          [0, -0.006],
          [0.026, -0.006],
          [0.024, 0.004],
          [0.016, 0.012],
          [0.013, 0.02],
          [0, 0.02],
        ],
        16,
      ),
      P.tread,
    );
    stickGeometry(dd, {
      style: 'f16',
      height: 0.032,
      rake: 0.012,
      shaft: 0.011,
      boot: false,
      scale: 1.05,
    });
    dd.finish();
    // Force stick has only millimetres of visual deflection, not a center-stick arc.
    bindings.push(
      { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.025 },
      { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.025 },
    );
    // The F-16 throttle: one big sculpted grip on a short arm that slides along its track.
    const throttle = group(cabin, `F16-${prefix}-throttle`, [0.38, deck + 0.004, start - 0.22]),
      td = detailKit(throttle, throttle.name);
    leverGeometry(td, { style: 'hotas-f16', height: 0.022, side: 1 });
    td.finish();
    bindings.push({
      node: throttle.name,
      source: 'power',
      property: 'position',
      axis: 'z',
      scale: 0.15,
    });
    for (const side of [-1, 1]) {
      const g = group(cabin, `F16-${prefix}-pedal-${side}`, [side * 0.13, floor + 0.08, z + 0.09]),
        pd = detailKit(g, g.name);
      falconPedal(pd, side);
      pd.finish();
      bindings.push({
        node: g.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        scale: -side * 0.055,
      });
      wallPanel(cabin, `F16-${prefix}-cover-${side}`, side, cell.wallAt(side, z - 0.88, 2.15), {
        size: [0.42, 0.2],
        look: GULL,
        rows: [],
      });
    }
  }
  // The deck behind the rear seat, up to the canopy's fairing.
  quad(
    d,
    [0.42, 2.41, 2.76],
    [-0.42, 2.41, 2.76],
    [-0.42, 2.41, 2.5],
    [0.42, 2.41, 2.5],
    floorGrey,
    [0, 1, 0],
  );
  quad(
    d,
    [0.44, 1.98, 2.76],
    [-0.44, 1.98, 2.76],
    [-0.42, 2.41, 2.76],
    [0.42, 2.41, 2.76],
    wall,
    [0, 0, 1],
  );
  // Close the nose behind the front panel and its footwell, so no painted skin shows around the
  // panel, the glare shield or past the pedals.
  cockpitBulkhead(d, root, { z: 5.78, yFrom: 1.5, yTo: 2.44, material: wall });
  d.finish();
  // Front cockpit controls (F-16A/B -1 cockpit arrangement): the gear handle and the anti-skid /
  // parking brake switch on the left auxiliary console, JFS and ALT FLAPS switches on the left
  // console, speed brake on the throttle grip, canopy control on the right wall.
  const top = [Math.PI / 2, 0, 0],
    slope = [Math.PI / 4, 0, 0],
    canopySpot = front.wallAt(-1, 4.98, 2.22);
  const stations = [
    {
      action: 'gear',
      style: 'jet',
      scale: 0.9,
      at: [0.335, 2.005, 5.372],
      rotation: slope,
      label: 'LDG GEAR',
      labelAt: [0, 0.03, -0.002],
      labelHeight: 0.0065,
    },
    {
      action: 'brake',
      style: 'paddle',
      scale: 1.2,
      at: [0.435, 1.95, 5.317],
      rotation: slope,
      label: 'PARK BRK',
      labelAt: [0, 0.03, -0.002],
      labelHeight: 0.0055,
    },
    {
      action: 'engine',
      style: 'guarded',
      at: [0.43, 1.8605, 4.84],
      rotation: top,
      label: 'JFS',
      labelAt: [0, 0.036, -0.002],
      labelHeight: 0.0065,
    },
    {
      action: 'flaps',
      style: 'toggle',
      scale: 1.2,
      at: [0.352, 1.8605, 4.84],
      rotation: top,
      label: 'ALT FLAPS',
      labelAt: [0, 0.036, -0.002],
      labelHeight: 0.0055,
    },
    {
      action: 'speedBrake',
      style: 'slider',
      parent: 'F16-front-throttle',
      at: [0.387, 1.998, 4.98],
      rotation: [Math.PI / 2 - 0.2, 0, 0],
    },
    {
      action: 'canopy',
      style: 'canopy',
      at: [canopySpot.at[0] + 0.004, canopySpot.at[1], canopySpot.at[2]],
      rotation: [0, -Math.PI / 2, 0],
      label: 'CANOPY',
      labelAt: [0, -0.03, -0.002],
      labelHeight: 0.0065,
    },
  ];
  return {
    nodes: ['cockpit'],
    sources,
    derived,
    bindings,
    stations,
    hud: hudSpec(...hudOutline, { profile: 'us-gen4', field: [20, 20], round: true, center: -6.3 }),
  };
}
