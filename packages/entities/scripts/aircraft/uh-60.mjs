/** UH-60M: Army airframe drawings plus exact M-model exterior and cockpit photos.
 * A/L drawings constrain common dimensions, never M avionics or blade geometry.
 */

import { avionicsUnit } from './avionics-units.mjs';
import { cockpitBulkhead, skinSection } from './cockpit-fit.mjs';
import {
  contour,
  lathe,
  loftUp,
  partPalette,
  pedalGeometry,
  place,
  roundedBox,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat, cushion } from './cockpit-seats.mjs';
import { glassScreen } from './glass-screens.mjs';
import { breakers, cabinFrames, slingSeat, switchPanel } from './heli-cockpit.mjs';
import { partBatch } from './huey.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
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
export const uh60Frame = () => ({
  heli: true,
  fighter: false,
  large: false,
  radius: 1.1811,
  cy: 1.3,
  ry: 0.9,
  cabinZ: 2.68,
  cabinWidth: 2.2,
  eye: [-0.56, 1.91, 2.68],
  panelZ: 3.4,
  floor: 0.56,
  mainRotorPosition: [0, 3.42, 0],
});
export function buildUH60(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('UH60-olive', '#505348', { side: T.DoubleSide }),
    trim = mat('UH60-trim', '#222829'),
    metal = mat('UH60-metal', '#89928b', { metalness: 0.6 }),
    glass = mat('UH60-glass', '#91b7bd', {
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.18,
    }),
    // The roof windows read dark tinted in the photos.
    tint = mat('UH60-tinted-glass', '#2f464e', {
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    }),
    rubber = mat('UH60-tires', '#272c2a');
  const d = detailKit(root, 'UH60-airframe');
  // Nose rings are rounded (Commons UH-60 orthographic plan: 0.60 m half-width 0.21 m behind
  // the tip, a semi-elliptic nose rather than a wedge) and closed by a dome.
  const measured = [
    [4.6, 0.4, 0.67, 1.165],
    [4.45, 0.63, 0.54, 1.32],
    [4.05, 0.9, 0.47, 1.43],
    [3.6, 1.06, 0.44, 1.57],
    [2.9, 1.12, 0.42, 2.13],
    [2.5, 1.1811, 0.42, 2.2],
    [1.0, 1.1811, 0.42, 2.2],
    [-1.6, 1.1811, 0.42, 2.12],
    // Plan view (Commons orthographic and PD 3-view): the cabin keeps its width to z -2.9,
    // then the transition section tapers to a slender, deep tail cone (about 1.5 m wide at
    // z -3.45, 0.95 m at -4.2). It used to step 0.34 m a side in 0.15 m at the aft bulkhead,
    // which read as a flat wall closing off a box.
    [-2.9, 1.06, 0.46, 2.11],
    [-3.45, 0.76, 0.485, 2.09],
    [-4.2, 0.47, 0.515, 2.0],
    [-7.6, 0.25, 0.62, 1.55],
    [-9.5, 0.17, 0.75, 1.25],
    [-10.0, 0.08, 1, 1.2],
  ];
  // Head-on (Army front photo) the nose is a broad rounded bulb and the cockpit and cabin have
  // rounded roof shoulders and a tucked belly over flat, upright window sides: rounded
  // sections with the flat side between fixed indices (see `section`), smooth-shaded.
  // Behind the aft cabin bulkhead (z -3.15) the tail cone is a deep oval (rear and side
  // photos), not the cabin's rounded box: the box sections there read as a square tube.
  const ring = ([z, w, b, t], i) => ({
    z,
    points:
      i < 3
        ? section(w, b, t, (t - b) * 0.56, (t - b) * 0.42, 3, 2.6)
        : i === 3
          ? section(w, b, t, 0.3, 0.3, 3.2, 2.8)
          : z < -3.1
            ? section(w, b, t, (t - b) * 0.44, (t - b) * 0.5, 2.3, 2.2)
            : section(
                w,
                b,
                t,
                Math.min(0.2, (t - b) * 0.24),
                Math.min(0.24, (t - b) * 0.26),
                3.4,
                2.7,
              ),
  });
  const rings = measured.map(ring),
    n = rings[0].points.length,
    p = (i, j) => [...rings[i].points[(j + n) % n], rings[i].z],
    roof = (j) => j < SIDE_TOP || j >= n - SIDE_TOP;
  // The skin's own section at any z (between lofted rings), and its half width at height y on
  // the side, so seams, stencils and access panels lie on the oval tail cone.
  const skinRing = (z) => {
    let i = rings.findIndex((r, k) => k < rings.length - 1 && z <= r.z && z >= rings[k + 1].z);
    if (i < 0) i = z > rings[0].z ? 0 : rings.length - 2;
    const u = (rings[i].z - z) / (rings[i].z - rings[i + 1].z);
    return rings[i].points.map((q, j) => q.map((v, k) => v + (rings[i + 1].points[j][k] - v) * u));
  };
  const skinX = (z, y) => {
    const q = skinRing(z);
    for (let j = 0; j < n / 2; j++) {
      const a = q[j],
        c = q[j + 1];
      if ((y <= a[1] && y >= c[1]) || (y >= a[1] && y <= c[1]))
        return a[0] + ((c[0] - a[0]) * (y - a[1])) / (c[1] - a[1] || 1);
    }
    return q[SIDE_TOP][0];
  };
  noseDome(d, rings[0].points, 4.6, 4.68, 0.91, paint, 0.3);
  const chin = [SIDE_TOP + 1, SIDE_TOP + 2, n - SIDE_TOP - 3, n - SIDE_TOP - 2];
  loft(d, rings, paint, {
    skip: (i, j) =>
      (i === 3 && roof(j)) ||
      ([3, 4, 5, 6].includes(i) && [SIDE_TOP, n - SIDE_TOP - 1].includes(j)) ||
      (i === 4 && [0, n - 1].includes(j)) ||
      (i === 2 && chin.includes(j)),
  });
  // Chin windows below the nose sides, through which the crew sees the ground past the pedals.
  for (const side of [-1, 1]) {
    const j0 = side > 0 ? SIDE_TOP + 1 : n - SIDE_TOP - 3,
      corners = [0, 1, 2];
    for (const c of [0, 1])
      quad(d, p(2, j0 + c), p(3, j0 + c), p(3, j0 + c + 1), p(2, j0 + c + 1), glass, [
        side,
        -0.8,
        0.3,
      ]);
    outline(
      d,
      [...corners.map((c) => p(2, j0 + c)), ...corners.reverse().map((c) => p(3, j0 + c))],
      0.016,
      paint,
    );
  }
  // Three frontal panes wrapping into the roof shoulders, plus roof glazing and pilot doors;
  // all are shell apertures.
  const upper = Array.from({ length: 2 * SIDE_TOP + 1 }, (_, k) => k - SIDE_TOP),
    front = [...upper.map((j) => p(4, j)), ...upper.reverse().map((j) => p(3, j))];
  for (let j = -SIDE_TOP; j < SIDE_TOP; j++)
    quad(d, p(3, j), p(4, j), p(4, j + 1), p(3, j + 1), glass, [0, 1, 1]);
  outline(d, front, 0.018, paint);
  const interpolate = (a, b, u) => a.map((v, i) => v * (1 - u) + b[i] * u);
  for (const side of [-1, 1]) {
    const a = interpolate(p(3, 0), p(3, side), 0.48),
      b = interpolate(p(4, 0), p(4, side), 0.48);
    d.rod(a, b, 0.025, paint);
  }
  for (const j of [0, n - 1]) {
    const a = p(4, j),
      b = p(5, j),
      c = p(5, j + 1),
      e = p(4, j + 1),
      q = (u, v) =>
        a.map((_, k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (e[k] * (1 - u) + c[k] * u) * v),
      h = [
        [0.15, 0.2],
        [0.85, 0.2],
        [0.85, 0.88],
        [0.15, 0.88],
      ].map(([u, v]) => q(u, v));
    sheet(d, [a, b, c, e], paint, [0, 1, 0], [h]);
    sheet(d, h, tint, [0, 1, 0]);
    outline(d, h, 0.012, trim);
  }
  const sx = (z, side) => {
    const i = measured.findIndex(
      (a, i) => i < measured.length - 1 && z <= a[0] && z >= measured[i + 1][0],
    );
    if (i < 0) return side * 1.18;
    const a = measured[i],
      b = measured[i + 1],
      u = (a[0] - z) / (a[0] - b[0]);
    return side * (a[1] * (1 - u) + b[1] * u);
  };
  for (const side of [-1, 1]) {
    const q = (z, y) => [sx(z, side), y, z],
      j = side * SIDE_TOP,
      k = side * (SIDE_TOP + 1);
    // Side glazing per the M-model profile drawing and left-side photo: the cockpit door, two
    // narrow gunner windows and the two square sliding-door windows; solid skin aft of the door.
    // Rounded rectangles (four arc steps a corner); chamfered octagons read as pills.
    const rounded = (z0, z1, y0, y1, r) =>
      [
        [z1 + r, y0 + r, -Math.PI / 2],
        [z1 + r, y1 - r, Math.PI],
        [z0 - r, y1 - r, Math.PI / 2],
        [z0 - r, y0 + r, 0],
      ].flatMap(([cz, cy, a0]) =>
        Array.from({ length: 5 }, (_, k) => {
          const a = a0 - (k * Math.PI) / 8;
          return [cz + Math.cos(a) * r, cy + Math.sin(a) * r];
        }),
      );
    const windows = [
      [
        [3.44, 1.37],
        [2.83, 1.97],
        [2.58, 1.98],
        [2.58, 1.3],
      ],
      rounded(1.93, 1.62, 1.3, 1.92, 0.07),
      rounded(1.56, 1.29, 1.3, 1.92, 0.07),
      // Sliding-door windows are taller than wide (about 0.6 by 0.66 m) with a broad solid
      // panel behind them (M-model side photos); they used to run 0.68 m wide to near the door's
      // trailing edge.
      rounded(0.85, 0.24, 1.27, 1.93, 0.08),
      rounded(0.11, -0.5, 1.27, 1.93, 0.08),
    ].map((a) => a.map(([z, y]) => q(z, y)));
    sheet(
      d,
      [p(3, j), p(4, j), p(5, j), p(6, j), p(7, j), p(7, k), p(6, k), p(5, k), p(4, k), p(3, k)],
      paint,
      [side, 0, 0],
      windows,
    );
    for (const a of windows) {
      sheet(d, a, glass, [side, 0, 0]);
      outline(d, a, 0.015, trim);
    }
    for (const a of [
      [
        [3.59, 1.48],
        [2.88, 2.09],
        [2.46, 2.12],
        [2.46, 0.95],
        [3.58, 0.95],
      ],
      [
        [2.3, 2.08],
        [1.22, 2.07],
        [1.22, 0.58],
        [2.3, 0.58],
      ],
      [
        [0.95, 2.06],
        [-0.85, 2.04],
        [-0.85, 0.57],
        [0.95, 0.57],
      ],
    ])
      outline(
        d,
        // Door seams keep to the flat of the side: it ends at the lines where the doors meet
        // the roof shoulder and the belly corner. Drawn on to their full heights at the side's
        // width, their tops and bottoms stood in the air off the rounded skin (the cockpit
        // door's by 12 cm, beside the windscreen).
        a.map(([z, y]) => {
          const ring = skinRing(z);
          return q(z, Math.min(ring[SIDE_TOP][1], Math.max(ring[SIDE_TOP + 1][1], y)));
        }),
        0.004,
        trim,
      );
    // Sliding-door tracks laid on the skin, bending with it at each frame: the upper one along
    // the roof shoulder's lowest ridge, the lower one on the belly corner. As straight rods at
    // x 1.2 the upper track hung 5 cm clear of the shoulder and the lower one left the tapering
    // cabin behind the door.
    const shoulder = (z) => skinRing(z)[SIDE_TOP - 1];
    outline(
      d,
      [1.53, 1.0, -1.6, -2.1].map((z) => [
        side * (shoulder(z)[0] + 0.013),
        shoulder(z)[1] + 0.012,
        z,
      ]),
      0.018,
      metal,
      false,
    );
    outline(
      d,
      [1.55, 1.0, -1.6, -2.1].map((z) => [side * (skinX(z, 0.61) + 0.018), 0.61, z]),
      0.018,
      metal,
      false,
    );
    for (const z of [2.6, 0.25])
      d.rod([sx(z, side) * 1.012, 1.15, z], [sx(z, side) * 1.012, 1.15, z + 0.17], 0.012, trim);
    for (const z of [2.46, 1.22, -0.85])
      for (let n = 0; n < 13; n++)
        d.add(new T.SphereGeometry(0.0035, 5, 3), metal, [sx(z, side) * 1.003, 0.68 + n * 0.1, z]);
    // Frame seams circle the whole section: draw them once.
    for (const z of side > 0 ? [-2.1, -3.1, -4.4, -5.9, -7.3] : [])
      outline(
        d,
        skinRing(z).map((q) => [q[0] * 1.002, q[1], z]),
        0.0028,
        trim,
      );
    for (const [z, y, w, h] of [
      [-2.15, 1.73, 0.28, 0.13],
      [-2.45, 1.35, 0.37, 0.21],
      [-3.4, 1.16, 0.15, 0.26],
    ]) {
      const a = [
        [z - w / 2, y - h / 2],
        [z + w / 2, y - h / 2],
        [z + w / 2, y + h / 2],
        [z - w / 2, y + h / 2],
      ].map(([z, y]) => [side * (skinX(z, y) + 0.003), y, z]);
      outline(d, a, 0.004, trim);
    }
    // Operator titles (UNITED STATES ARMY and the like) are livery markings, not geometry.
    // The step tube's two ends run 2 cm into the belly corner, under the cabin floor; they used
    // to stop at x 1.2, 4 to 5 cm short of the rounded skin.
    const stepFoot = (z) => [side * (skinX(z, 0.54) - 0.02), 0.54, z];
    d.rod(stepFoot(1.53), [side * 1.43, 0.54, 0.2], 0.026, trim);
    d.rod([side * 1.43, 0.54, 0.2], stepFoot(-0.1), 0.026, trim);
    // Main gear upper fairing and exposed oleo/drag brace, without auxiliary stores.
    beveledBox(d, [0.26, 0.22, 0.61], [side * 1.23, 0.88, 1.67], paint, 0.04);
    d.rod([side * 1.2, 0.9, 1.84], [side * 1.35382, 0.35, 1.14], 0.045, metal);
    d.rod([side * 1.12, 0.61, 2.15], [side * 1.35382, 0.33, 1.14], 0.031, paint);
    wheel(d, [side * 1.35382, 0.32, 1.14], 0.32, 0.254, rubber, metal, paint);
    // Position light perched on the shoulder ridge ahead of the door track, its lower inner edge
    // on the skin (the cabin's own wall, so it is not sunk through); it used to hang 4 cm clear.
    d.box(
      [0.05, 0.05, 0.08],
      [side * (shoulder(1.65)[0] + 0.025), shoulder(1.65)[1] + 0.025, 1.65],
      side < 0 ? d.green : d.red,
    );
  }
  // Transmission fairing and paired T700 nacelles. Rounded crown over short upright flanks
  // (front photo), smooth-shaded; it narrows between the engines, which sit against it.
  const cowl = (z, w, b, t) => ({
    z,
    points: [
      [-w, b],
      ...Array.from({ length: 11 }, (_, k) => {
        const a = ((k - 5) * Math.PI) / 10,
          s = Math.sin(a),
          y = t - Math.min(0.3, (t - b) * 0.8);
        return [
          w * Math.sign(s) * Math.pow(Math.abs(s), 2 / 3.2),
          y + (t - y) * Math.pow(Math.cos(a), 2 / 3.2),
        ];
      }),
      [w, b],
    ],
  });
  loft(
    d,
    [
      cowl(2.48, 0.42, 2.12, 2.28),
      cowl(1.55, 0.5, 2.18, 2.48),
      cowl(0.75, 0.46, 2.2, 2.6),
      cowl(0.4, 0.44, 2.2, 2.62),
      cowl(-1.3, 0.42, 2.1, 2.58),
      cowl(-2.45, 0.4, 2.02, 2.38),
      cowl(-3.7, 0.32, 1.89, 2.04),
    ],
    paint,
  );
  // Each nacelle is a long cowling laid along the cabin roof against the transmission fairing:
  // a round crown over skirts that run down into the roof (S-70/UH-60 close-ups and the
  // head-on photo, outer edges about 0.85 m off the centreline), a round intake with a lip and
  // a dark duct at the front, and the HIRSS suppressor behind. They used to be free round pods
  // perched on the roof edges, overhanging the cabin sides.
  const ENGINE_X = 0.7,
    ENGINE_Y = 2.36,
    SKIRT = -0.25;
  const nacelleSection = (z, r, flare = 0.05) => ({
    z,
    points: [
      ...Array.from({ length: 7 }, (_, k) => [
        r * Math.sin((k * Math.PI) / 12),
        r * Math.cos((k * Math.PI) / 12),
      ]),
      [r + flare * 0.35, SKIRT * 0.5],
      [r + flare, SKIRT],
      [0, SKIRT - 0.01],
      [-r - flare, SKIRT],
      [-r - flare * 0.35, SKIRT * 0.5],
      ...Array.from({ length: 6 }, (_, k) => [
        -r * Math.sin(((6 - k) * Math.PI) / 12),
        r * Math.cos(((6 - k) * Math.PI) / 12),
      ]),
    ],
  });
  const INTAKE = 0.21,
    INTAKE_Y = 0.02;
  for (const side of [-1, 1]) {
    const e = group(root, `UH60-engine-${side}`, [side * ENGINE_X, ENGINE_Y, 0]),
      ed = detailKit(e, 'nacelle');
    const sections = [
      nacelleSection(0.78, 0.26, 0.03),
      nacelleSection(0.68, 0.3, 0.05),
      nacelleSection(0.3, 0.32, 0.06),
      nacelleSection(-0.6, 0.325, 0.06),
      nacelleSection(-1.35, 0.315, 0.06),
      nacelleSection(-1.62, 0.3, 0.05),
    ];
    loft(ed, sections, paint, { caps: false });
    // Front face around the intake, a rolled lip and a short dark duct to the engine face.
    const mouth = Array.from({ length: 24 }, (_, k) => [
      Math.sin((k * Math.PI) / 12) * INTAKE,
      INTAKE_Y + Math.cos((k * Math.PI) / 12) * INTAKE,
      0.78,
    ]);
    sheet(
      ed,
      sections[0].points.map(([x, y]) => [x, y, 0.78]),
      paint,
      [0, 0, 1],
      [mouth],
    );
    ed.ring(INTAKE + 0.012, 0.018, [0, INTAKE_Y, 0.785], paint);
    ed.add(
      new T.CylinderGeometry(INTAKE, INTAKE * 0.92, 0.26, 24, 1, true).rotateX(Math.PI / 2),
      trim,
      [0, INTAKE_Y, 0.65],
    );
    ed.add(new T.CircleGeometry(INTAKE * 0.92, 24), trim, [0, INTAKE_Y, 0.52]);
    ed.add(new T.SphereGeometry(1, 12, 6).scale(0.07, 0.07, 0.05), metal, [0, INTAKE_Y, 0.53]);
    // HIRSS (M photos): the nacelle runs on into a flattened duct that settles onto the roof
    // and turns its dark outlet aft and outboard, not a round tailpipe.
    const exhaust = group(e, 'UH60-exhaust', [0, 0, -1.62]);
    const xd = detailKit(exhaust, 'exhaust'),
      duct = [
        // z, outboard shift, centre height, half width, height above / below the centre
        [0.04, 0, 0, 0.3, 0.3, 0.25],
        [-0.45, 0.03, -0.02, 0.3, 0.26, 0.25],
        [-0.95, 0.08, -0.05, 0.27, 0.19, 0.22],
        [-1.3, 0.12, -0.07, 0.23, 0.14, 0.18],
      ].map(([z, dx, cy, w, up, down]) => ({
        z,
        points: Array.from({ length: 16 }, (_, i) => {
          const s = Math.sin((i * Math.PI) / 8),
            c = Math.cos((i * Math.PI) / 8);
          return [
            side * dx + w * Math.sign(s) * Math.pow(Math.abs(s), 2 / 2.6),
            cy + (c > 0 ? up : down) * Math.sign(c) * Math.pow(Math.abs(c), 2 / 2.6),
          ];
        }),
      }));
    loft(xd, duct, paint, { caps: false });
    sheet(
      xd,
      duct.at(-1).points.map(([x, y]) => [x, y, -1.29]),
      trim,
      [side * 0.3, 0, -1],
    );
    xd.finish();
    // Cowl seams over the crown and the outboard louvre bank on its side.
    for (const z of [0.2, -0.85]) {
      const r = 0.325;
      outline(
        ed,
        Array.from({ length: 13 }, (_, k) => [
          r * 1.01 * Math.sin(((k - 6) * Math.PI) / 12),
          r * 1.01 * Math.cos(((k - 6) * Math.PI) / 12),
          z,
        ]),
        0.003,
        metal,
        false,
      );
    }
    for (let i = 0; i < 8; i++) {
      const y = 0.02 + i * 0.03;
      ed.box(
        [0.012, 0.022, 0.12],
        [side * (Math.sqrt(0.325 * 0.325 - y * y) + 0.004), y, -0.5],
        trim,
      );
    }
    ed.finish();
  }
  // Vertical tail follows the common H-60 sweep; M fitting uses a folding stabilator.
  const yz = [
    [1.44, -7.8],
    [3.43, -9.65],
    [3.62, -10.25],
    [3.3, -10.7705],
    [1.9, -9.92],
    [1.3, -10.0],
    [1.1, -8.9],
  ];
  // Thick driveshaft leading edge thinning to the trailing edge (rear photos), not a slab.
  const fin = [0.13, 0.13, 0.12, 0.05, 0.04, 0.06, 0.12];
  for (const side of [-1, 1])
    sheet(
      d,
      yz.map(([y, z], i) => [side * fin[i], y, z]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < yz.length; i++) {
    const a = yz[i],
      b = yz[(i + 1) % yz.length],
      ta = fin[i],
      tb = fin[(i + 1) % yz.length];
    quad(d, [-ta, ...a], [-tb, ...b], [tb, ...b], [ta, ...a], paint, [0, 1, 0]);
  }
  for (const side of [-1, 1]) {
    wing(
      d,
      [
        [side * 0.1, 1.4, -8.72, -9.86],
        [side * 2.1844, 1.4, -8.92, -9.74],
      ],
      paint,
      0.055,
    );
    outline(
      d,
      [
        [side * 1.35, 1.46, -8.86],
        [side * 1.35, 1.46, -9.8],
      ],
      0.006,
      trim,
      false,
    );
  }
  d.rod([0, 0.89, -6.8], [0, 0.25, -7.6992], 0.048, metal);
  d.rod([0, 0.63, -7.75], [0, 0.25, -7.6992], 0.03, paint);
  wheel(d, [0, 0.23, -7.6992], 0.23, 0.15, rubber, metal, paint);
  const mount = group(root, 'UH60-tail-mount', [-0.2, 3.42, -9.9172]);
  mount.rotation.z = (-20 * Math.PI) / 180;
  const td = detailKit(mount, 'tail-support');
  td.rod([0.3, 0, 0], [-0.22, 0, 0], 0.09, metal);
  td.add(new T.SphereGeometry(1, 16, 8).scale(0.18, 0.24, 0.26), paint, [-0.18, 0, 0]);
  td.finish();
  const tr = group(mount, 'tail-rotor', [-0.24, 0, 0]),
    trd = detailKit(tr, 'UH60-tail-rotor');
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      g = group(tr, `UH60-tail-blade-${i}`),
      dd = detailKit(g, 'tail-blade');
    g.rotation.x = a;
    dd.box([0.03, 1.45, 0.2], [0, 0.95, 0], trim);
    dd.rod([0, 0, 0], [0, 0.4, 0], 0.035, metal);
    dd.box([0.033, 0.12, 0.2], [0, 1.61, 0], paint);
    dd.finish();
  }
  trd.finish();
  const mast = group(root, 'UH60-mast', [0, 3.42, 0]);
  mast.rotation.x = (3 * Math.PI) / 180;
  const md = detailKit(mast, 'mast');
  // The mast runs 6 cm down into the fairing crown: its foot used to stop 4 cm over it, so the
  // whole rotor stood clear of the airframe.
  md.rod([0, -0.87, 0], [0, 0.03, 0], 0.085, metal);
  md.ring(0.24, 0.035, [0, -0.37, 0], metal, 'y');
  // The swashplate is a plate on the mast with that ring as its rim; the bare ring hung round
  // the mast on the pitch links alone.
  md.add(new T.CylinderGeometry(0.225, 0.225, 0.04, 20), metal, [0, -0.37, 0]);
  md.finish();
  const rotor = group(mast, 'main-rotor'),
    rd = detailKit(rotor, 'UH60-main-hub');
  rd.add(new T.SphereGeometry(1, 16, 8).scale(0.25, 0.14, 0.25), metal, [0, 0, 0]);
  for (let i = 0; i < 4; i++) {
    const a = ((i * 90 - 23) * Math.PI) / 180,
      g = group(rotor, `UH60-blade-${i}`),
      dd = detailKit(g, 'wide-chord-blade');
    g.rotation.y = -a;
    dd.rod([0.1, 0, 0], [0.83, 0, 0], 0.06, metal);
    // Pitch link: a short upright rod from the swashplate rim to the blade's pitch horn.
    dd.rod([0.27, -0.36, 0.12], [0.3, -0.06, 0.12], 0.017, metal);
    dd.rod([0.3, -0.06, 0.12], [0.52, -0.02, 0.06], 0.022, metal);
    dd.rod([0.23, 0.06, -0.1], [0.68, 0.07, -0.1], 0.03, trim);
    wing(
      dd,
      [
        [0.72, 0, 0.27, -0.27],
        [7.1, -0.03, 0.31, -0.31],
        [7.72, -0.05, 0.23, -0.4],
        [8.1788, -0.11, -0.05, -0.48],
      ],
      trim,
      0.035,
    );
    dd.box([0.04, 0.012, 0.48], [7.72, -0.03, -0.09], paint);
    dd.finish();
  }
  rd.finish();
  d.rod([0, 2.18, 2.4], [0, 2.61, 1.84], 0.01, paint);
  d.rod([0, 1.62, -5.3], [0, 2.08, -5.65], 0.012, paint);
  d.rod([0, 0.54, -3.4], [0, 0.18, -3.1], 0.012, trim);
  // Beacon seated 1 cm into the fairing crown (2.50 m here); it used to hover 6 cm over it.
  d.box([0.055, 0.06, 0.055], [0, 2.52, -1.75], d.red);
  // Windscreen wipers (front photo): pivoted low on each main pane a third of the way in from
  // its outer edge and parked up toward the centre post, an arm with the blade alongside it,
  // both lying 2-3 cm off the outside of the glass. The old arm ran inside the glazing to eye
  // height and folded back into a Z across the pilot's view.
  const pane = (side, c, v) => {
    const at = (i) => {
      const k = Math.floor(c),
        f = c - k,
        a = p(i, side * k),
        b = p(i, side * (k + 1));
      return a.map((x, m) => x + (b[m] - x) * f);
    };
    const a = at(3),
      b = at(4);
    return a.map((x, m) => x + (b[m] - x) * v);
  };
  const offGlass = (side, c, v, lift) => {
    const q = pane(side, c, v),
      du = pane(side, c + 0.05, v).map((x, m) => x - q[m]),
      dv = pane(side, c, v + 0.05).map((x, m) => x - q[m]),
      nrm = [
        du[1] * dv[2] - du[2] * dv[1],
        du[2] * dv[0] - du[0] * dv[2],
        du[0] * dv[1] - du[1] * dv[0],
      ],
      len = Math.hypot(...nrm) || 1,
      sign = nrm[2] > 0 ? 1 : -1;
    return q.map((x, m) => x + (sign * nrm[m] * lift) / len);
  };
  for (const side of [-1, 1]) {
    d.ring(0.055, 0.015, [side * 0.53, 1.12, 4.45], paint);
    d.add(new T.CircleGeometry(0.043, 12), glass, [side * 0.53, 1.12, 4.465]);
    const pivot = offGlass(side, 2.1, 0.06, 0.02),
      tip = offGlass(side, 0.75, 0.58, 0.02);
    d.rod(pivot, tip, 0.006, trim);
    d.rod(offGlass(side, 1.95, 0.1, 0.034), offGlass(side, 0.68, 0.64, 0.034), 0.0045, trim);
    d.add(new T.SphereGeometry(0.018, 8, 4), trim, pivot);
  }
  d.finish();
  const interior = cockpit(root, { paint, trim, metal });
  cleanGeometry(root);
  return {
    root,
    frame: uh60Frame(),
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
function wheel(d, at, r, w, rubber, metal, paint) {
  d.add(new T.CylinderGeometry(r * 0.85, r * 0.85, w, 24).rotateZ(Math.PI / 2), rubber, at);
  for (const side of [-1, 1]) {
    d.ring(r * 0.82, r * 0.18, [at[0] + side * w * 0.3, at[1], at[2]], rubber, 'x');
    d.add(new T.CylinderGeometry(r * 0.5, r * 0.5, 0.022, 18).rotateZ(Math.PI / 2), paint, [
      at[0] + side * w * 0.51,
      at[1],
      at[2],
    ]);
    d.ring(r * 0.42, 0.009, [at[0] + side * w * 0.56, at[1], at[2]], metal, 'x');
    for (let i = 0; i < 8; i++)
      d.add(new T.SphereGeometry(0.008, 5, 3), metal, [
        at[0] + side * w * 0.57,
        at[1] + Math.sin((i * Math.PI) / 4) * r * 0.3,
        at[2] + Math.cos((i * Math.PI) / 4) * r * 0.3,
      ]);
  }
}
const cylinder = (r, h, at, rotation = [0, 0, 0], sides = 16, r2 = r) =>
  place(new T.CylinderGeometry(r2, r, h, sides), at, rotation);
/**
 * The Black Hawk cyclic grip, base at the origin, up +Y, trigger toward +Z: a thick hand-hold
 * under a broad, flat-topped head. The crown carries the four-way trim hat and the go-around
 * button, the left shoulder the stabilator-release and SAS switches on a raised pad, the right
 * the red cargo-hook release under its cover, and the two-stage radio/ICS trigger sits in front.
 */
function sikorskyGripInto(b, P) {
  const L = (rows) =>
    loftUp(
      rows.map(([y, cz, rx, rz, power = 2.4]) => ({
        y,
        points: contour(0, cz, rx, rz, 16, power),
      })),
    );
  b.add(
    P.alloy,
    lathe(
      [
        [0, -0.024],
        [0.02, -0.024],
        [0.021, 0.004],
        [0.019, 0.012],
        [0, 0.012],
      ],
      14,
    ),
  );
  b.add(
    P.grip,
    L([
      [0.008, 0, 0.02, 0.022, 2.2],
      [0.045, 0.002, 0.0225, 0.024, 2.2],
      [0.085, 0.006, 0.023, 0.026, 2.4],
      [0.112, 0.014, 0.026, 0.032, 2.8],
      [0.135, 0.02, 0.03, 0.036, 3.2],
      [0.152, 0.022, 0.029, 0.035, 3.2],
      [0.158, 0.022, 0.022, 0.028, 3],
    ]),
  );
  // Thumb pad on the left shoulder with two switches; the crown's trim hat and go-around button.
  b.add(
    P.grip,
    place(roundedBox([0.018, 0.03, 0.036], 0.006, 1), [0.03, 0.138, 0.016], [0, 0, -0.25]),
  );
  b.add(P.black, cylinder(0.0045, 0.006, [0.04, 0.142, 0.006], [0, 0, Math.PI / 2 - 0.25], 10));
  b.add(
    P.black,
    place(roundedBox([0.006, 0.01, 0.01], 0.002, 1), [0.04, 0.136, 0.026], [0, 0, -0.25]),
  );
  b.add(P.black, cylinder(0.0065, 0.008, [0.004, 0.161, 0.012], [0, 0, 0], 12));
  b.add(
    P.black,
    place(new T.SphereGeometry(0.005, 10, 6), [0.004, 0.165, 0.012], [0, 0, 0], [1, 0.55, 1]),
  );
  b.add(P.white, cylinder(0.0048, 0.005, [-0.012, 0.16, 0.03], [0, 0, 0], 10));
  b.add(P.red, cylinder(0.005, 0.006, [-0.03, 0.14, 0.02], [0, 0, Math.PI / 2], 10));
  b.add(P.black, place(roundedBox([0.004, 0.016, 0.016], 0.0015, 1), [-0.034, 0.14, 0.02]));
  b.add(
    P.black,
    tube(
      [
        [0, 0.12, 0.05],
        [0, 0.106, 0.064],
        [0, 0.088, 0.06],
      ],
      0.0058,
      8,
    ),
  );
  b.add(
    P.black,
    tube(
      [
        [0, 0.096, 0.03],
        [0, 0.084, 0.044],
        [0, 0.072, 0.04],
      ],
      0.0052,
      8,
    ),
  );
}
/** The Black Hawk cyclic from its floor pivot: a rubber boot, the tube bent aft through `path`
 * and the grip on its end. */
function sikorskyCyclic(d, { path, floor = 0, tubeMaterial, palette }) {
  const P = partPalette(palette),
    b = partBatch();
  const points = [];
  for (let i = 0; i < path.length - 1; i++)
    for (let k = 0; k < (i === path.length - 2 ? 5 : 4); k++) {
      const u = k / 4,
        a = path[i],
        c = path[i + 1];
      points.push(a.map((v, j) => v + (c[j] - v) * u));
    }
  b.add(tubeMaterial ?? P.black, tube(points, 0.0175, 12));
  b.add(
    P.tread,
    lathe(
      [
        [0, floor],
        [0.07, floor],
        [0.068, floor + 0.012],
        [0.05, floor + 0.022],
        [0.048, floor + 0.04],
        [0.034, floor + 0.052],
        [0.032, floor + 0.07],
        [0.024, floor + 0.1],
        [0.022, floor + 0.11],
        [0, floor + 0.11],
      ],
      14,
      28,
    ),
  );
  b.emit(d);
  const top = points.at(-1),
    back = points.at(-2);
  sikorskyGripInto(b, P);
  b.emit(d, top, [Math.atan2(top[2] - back[2], top[1] - back[1]), 0, 0]);
}
/**
 * The Black Hawk collective from its pivot beside the seat to `end` ([0, rise, run]): a plain
 * lever (engine power is on the overhead, so there is no twist grip) ending in a rubber hand
 * grip under the large switch head: the searchlight hat, landing-light and servo switches on its
 * top, the go-around and trim-release buttons at its front and the ICS trigger beneath.
 */
function sikorskyCollective(d, { end, palette, tubeMaterial }) {
  const P = partPalette(palette),
    b = partBatch();
  const length = Math.hypot(end[1], end[2]),
    pitch = Math.atan2(end[1], end[2]),
    along = [Math.PI / 2, 0, 0];
  b.add(
    P.tread,
    lathe(
      [
        [0, -0.04],
        [0.045, -0.04],
        [0.043, -0.022],
        [0.03, -0.008],
        [0.026, 0.02],
        [0, 0.02],
      ],
      12,
    ).rotateX(Math.PI / 2),
  );
  b.add(
    tubeMaterial ?? P.black,
    cylinder(0.019, length - 0.16, [0, 0, (length - 0.16) / 2], along, 14),
  );
  b.add(P.grip, cylinder(0.0235, 0.11, [0, 0, length - 0.105], along, 16, 0.024));
  const head = partBatch(),
    tilt = -0.32;
  head.add(P.grip, place(roundedBox([0.07, 0.066, 0.1], 0.016, 1), [0, 0.012, 0.045]));
  head.add(P.black, place(roundedBox([0.054, 0.006, 0.07], 0.003, 1), [0, 0.046, 0.045]));
  head.add(P.black, cylinder(0.008, 0.01, [0.012, 0.052, 0.06], [0, 0, 0], 12));
  head.add(
    P.black,
    place(new T.SphereGeometry(0.006, 10, 6), [0.012, 0.057, 0.06], [0, 0, 0], [1, 0.55, 1]),
  );
  for (const [x, z] of [
    [-0.014, 0.025],
    [-0.014, 0.055],
    [0.014, 0.028],
  ]) {
    head.add(P.alloy, cylinder(0.0042, 0.004, [x, 0.05, z], [0, 0, 0], 8));
    head.add(
      P.alloy,
      place(new T.CylinderGeometry(0.0014, 0.0022, 0.015, 8), [x, 0.058, z - 0.003], [-0.3, 0, 0]),
    );
  }
  head.add(P.white, cylinder(0.007, 0.008, [0, 0.02, 0.097], along, 12));
  head.add(P.red, cylinder(0.0055, 0.008, [0.037, 0.02, 0.05], [0, 0, Math.PI / 2], 10));
  head.add(
    P.black,
    tube(
      [
        [0, -0.02, 0.03],
        [0, -0.034, 0.042],
        [0, -0.034, 0.062],
      ],
      0.005,
      8,
    ),
  );
  b.emit(d, [0, 0, 0], [-pitch, 0, 0]);
  // The head rides on the lever's tip, cocked up a little more than the lever.
  const tip = [0, Math.sin(pitch) * (length - 0.05), Math.cos(pitch) * (length - 0.05)];
  head.emit(d, tip, [-pitch + tilt, 0, 0]);
}
/** An engine power control lever hanging from the overhead quadrant: a flat bar under a square
 * grip with a finger lift, pivot at the origin, the lever down local +Y. */
function powerControlLever(d, P, length = 0.1) {
  const b = partBatch();
  b.add(P.alloy, place(roundedBox([0.008, length, 0.016], 0.002, 1), [0, length / 2, 0]));
  b.add(P.grip, place(roundedBox([0.03, 0.026, 0.034], 0.007, 1), [0, length + 0.01, 0]));
  b.add(P.white, place(roundedBox([0.031, 0.004, 0.012], 0.0012, 1), [0, length + 0.021, 0.012]));
  b.add(P.black, place(roundedBox([0.02, 0.008, 0.01], 0.002, 1), [0, length - 0.006, -0.018]));
  b.emit(d);
}
function cockpit(root, m) {
  const parts = partPalette();
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'UH60-cockpit'),
    bindings = [],
    face = mat('UH60-instrument-face', '#30373a'),
    shell = mat('UH60-console', '#373e41', { roughness: 0.85 }),
    deck = mat('UH60-cabin-floor', '#565c5e', { roughness: 0.94 }),
    quilt = mat('UH60-soundproofing', '#6b7274', { roughness: 0.96 }),
    seat = mat('UH60-upholstery', '#33383a', { roughness: 0.94 }),
    canvas = mat('UH60-troop-seat', '#54584a', { roughness: 0.96 }),
    // Olive webbing: pale straps read through every cabin window as bright diagonal stripes.
    belt = mat('UH60-harness', '#504f41'),
    z = 3.4,
    // The photograph has no absolute size. Its displays are the UH-60M's 6 by 8 in MFDs, which makes
    // the face 1.25 m wide; the 1.63 m cabin-fit width used before drew them 1.3 times too large.
    k = 1.25 / 1660;
  // One gray for posts, roof and walls: separate shades showed the skin's triangles as rays.
  root.userData.cabinLining = {
    frame: '#666d6f',
    ceiling: '#696f71',
    wall: '#686f71',
    floor: '#5f6668',
    sill: '#5a6265',
  };
  // The scallop's rear lip stands 0.245 m below the eye and clears the windscreen sill forward of it.
  const px = (u) => (912 - u) * k,
    py = (v) => 1.58 - (v - 230) * k,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz];
  const contour = [
    [80, 290],
    [110, 247],
    [400, 231],
    [760, 220],
    [1080, 229],
    [1410, 252],
    [1690, 290],
    [1725, 538],
    [1708, 605],
    [1500, 630],
    [1300, 651],
    [756, 652],
    [419, 629],
    [111, 600],
    [70, 544],
  ].map(([u, v]) => at(u, v));
  sheet(d, contour, face, [0, 0, -1]);
  // The forward end drops so the box stays under the sloping nose skin.
  const forward = (p) => [p[0], p[1] - 0.14, z + 0.26];
  sheet(d, contour.map(forward), m.trim, [0, 0, 1]);
  for (let i = 0; i < contour.length; i++) {
    const a = contour[i],
      b = contour[(i + 1) % contour.length];
    quad(d, a, b, forward(b), forward(a), m.trim, [0, 1, 0]);
  }
  // The deep scalloped coaming is a separate curved cover above the flat face.
  const brow = [
    [0, 305],
    [45, 177],
    [205, 151],
    [355, 70],
    [595, 40],
    [930, 38],
    [1310, 75],
    [1550, 138],
    [1770, 185],
    [1840, 290],
  ].map(([u, v]) => at(u, 230 - (230 - v) * 0.59, -0.015));
  sheet(d, [...brow, ...contour.slice(0, 7).reverse()], m.trim, [0, 0, -1]);
  for (let i = 0; i < brow.length - 1; i++) {
    const a = brow[i],
      b = brow[i + 1];
    quad(d, a, b, [b[0], b[1] - 0.25, z + 0.3], [a[0], a[1] - 0.25, z + 0.3], m.trim, [0, 1, 0]);
  }
  outline(d, brow, 0.024, m.trim, false);
  // Four 6 by 8 in displays: flight pages outboard, the map beside the pilot's and the engine
  // page beside the copilot's.
  for (const [name, u, v, page, title] of [
    ['UH60-pilot-map', 1248, 390, 'nd'],
    ['UH60-pilot-pfd', 1575, 420, 'pfd'],
    ['UH60-copilot-engine', 589, 375, 'engine', 'ENGINE'],
    ['UH60-copilot-pfd', 249, 387, 'pfd'],
  ])
    glassScreen(cabin, name, {
      at: at(u, v, -0.014),
      size: [0.203, 0.152],
      page,
      title,
      style: 'collins',
      engine: 'turboshaft',
      engines: 2,
      bezel: {
        width: [0.019, 0.021],
        depth: 0.022,
        colour: '#202528',
        keyColour: '#454c50',
        keys: { top: 6, bottom: 5, left: 9, right: 9 },
        knobs: [[-0.106, -0.087, 0.0085]],
      },
    });
  glassScreen(cabin, 'UH60-standby', {
    at: at(917, 349, -0.012),
    size: [0.06, 0.058],
    page: 'standby',
    style: 'collins',
    bezel: { width: [0.01, 0.012], depth: 0.018, knobs: [[0.031, -0.035, 0.005]] },
  });
  const ins = instrumentGeometry(cabin, 'UH60', { style: 'military', flange: true });
  ins.clock('clock', at(917, 442, -0.004), 0.025, 9.4);
  for (const [i, u] of [590, 1228].entries())
    switchPanel(cabin, `UH60-display-control-${i}`, {
      at: at(u, 562, -0.013),
      size: [0.27, 0.056],
      rows: [['K BARO', 'B HDG', 'B NAV', 'B ALT', 'B VS', 'B FD', 'k CRS', 'k DSPL']],
      detail: 0.55,
      depth: 0.015,
    });
  for (const [i, u] of [245, 1580].entries())
    switchPanel(cabin, `UH60-tail-wheel-${i}`, {
      at: at(u, 569, -0.01),
      size: [0.15, 0.04],
      rows: [['B TAIL', 'B GO ARND', 'B TRIM', 'B ICS', 'B CARGO']],
      detail: 0.45,
      depth: 0.012,
      screws: false,
    });
  // Master warning panels under the scallops, dark with nothing wrong.
  for (const [i, u] of [225, 1608].entries())
    switchPanel(cabin, `UH60-master-warning-${i}`, {
      at: at(u, 205, -0.05),
      size: [0.15, 0.034],
      rows: [['A !#1 ENG OUT', 'A !FIRE', 'A MSTR CAUTION', 'A !#2 ENG OUT', 'A !LOW ROTOR']],
      detail: 0.5,
      depth: 0.05,
      screws: false,
    });
  switchPanel(cabin, 'UH60-lower-panel', {
    at: at(917, 566, -0.005),
    size: [0.12, 0.066],
    rows: [['K STAB POS', 'T FUEL IND', 'k LIGHTS']],
    detail: 0.5,
  });
  for (const u of [120, 360, 765, 1070, 1430, 1700])
    d.add(new T.CircleGeometry(0.003, 8).rotateY(Math.PI), m.metal, at(u, 612, -0.006));

  // Lower console: one slope from the foot of the panel down between the seats, its face covered
  // with rail-mounted panels. `across` runs to the crew's left, `along` up the slope.
  const top = [1.258, 3.405],
    foot = [0.83, 2.36],
    half = 0.243;
  const slope = Math.hypot(top[0] - foot[0], top[1] - foot[1]);
  for (const s of [-1, 1])
    sheet(
      d,
      [
        [s * half, ...top],
        [s * half, ...foot],
        [s * half, 0.583, foot[1]],
        [s * half, 0.583, 3.17],
        [s * half, 0.66, 3.6],
        [s * half, 1.1, 3.6],
      ],
      shell,
      [s, 0, 0],
    );
  quad(d, [-half, ...top], [half, ...top], [half, ...foot], [-half, ...foot], shell, [0, 1, -0.4]);
  quad(
    d,
    [-half, ...foot],
    [half, ...foot],
    [half, 0.583, foot[1]],
    [-half, 0.583, foot[1]],
    shell,
    [0, 0, -1],
  );
  for (const s of [-1, 1]) d.rod([s * half, ...top], [s * half, ...foot], 0.006, m.trim);
  const pg = group(cabin, 'UH60-center-console', [
    0,
    (top[0] + foot[0]) / 2,
    (top[1] + foot[1]) / 2,
  ]);
  pg.rotation.x = Math.atan2(top[1] - foot[1], top[0] - foot[0]);
  const pd = detailKit(pg, 'console'),
    head = slope / 2;
  for (const s of [-1, 1]) {
    const x = s * 0.162;
    avionicsUnit(pg, `UH60-cdu-${s}`, 'cdu', {
      at: [x, head - 0.145, -0.006],
      style: 'collins',
      lines: [
        '   FPN 01/12',
        'WPT  BRG  DIST',
        '03  047   8.4',
        '04  051  12.6',
        'GS   ETE',
        '118  06:24',
      ],
      colour: '#24292c',
      keyColour: '#4a5155',
    });
    avionicsUnit(pg, `UH60-uhf-${s}`, 'tuner', {
      at: [x, head - 0.303, -0.006],
      style: 'collins',
      lines: ['UHF 251.00 243.00'],
      colour: '#24292c',
    });
    avionicsUnit(pg, `UH60-vhf-${s}`, 'tuner', {
      at: [x, head - 0.383, -0.006],
      style: 'collins',
      lines: ['VHF 126.20 121.50'],
      colour: '#24292c',
    });
    switchPanel(pg, `UH60-ics-${s}`, {
      at: [x, head - 0.488, -0.004],
      size: [0.146, 0.122],
      title: s > 0 ? 'CPLT ICS' : 'PLT ICS',
      rows: [
        ['T 1', 'T 2', 'T 3', 'D 4', 'D 5'],
        ['K VOL', 'T AUX', 'T NAV', 'K MODE'],
      ],
      detail: 0.42,
    });
    // Padded wrist rests at the aft end.
    pd.add(
      place(
        cushion([0.15, 0.045, 0.24], { radius: 0.02, across: 4, along: 5 }),
        [x, -head + 0.21, -0.012],
        [-Math.PI / 2, 0, 0],
      ),
      seat,
    );
  }
  switchPanel(pg, 'UH60-fuel-panel', {
    at: [0, head - 0.105, -0.004],
    size: [0.142, 0.15],
    title: 'FUEL BOOST PUMP',
    rows: [
      ['A *NO 1', 'A *NO 2'],
      ['T ON', 'T ON'],
      ['T MODE', 'G GUST LOCK'],
    ],
    weights: [0.7, 1, 1],
    detail: 0.42,
  });
  switchPanel(pg, 'UH60-flight-control-panel', {
    at: [0, head - 0.285, -0.004],
    size: [0.142, 0.2],
    title: 'AUTO FLIGHT CONTROL',
    rows: [
      ['A *SAS 1', 'A *SAS 2', 'A *TRIM'],
      ['A *FPS', 'A *BOOST', 'A RESET'],
      ['T MAN SLEW', 'B TEST', 'A *STAB AUTO'],
    ],
    weights: [0.75, 0.75, 1],
    detail: 0.42,
  });
  switchPanel(pg, 'UH60-parking-brake', {
    at: [0, head - 0.473, -0.004],
    size: [0.142, 0.152],
    rows: [['P PARKING BRAKE'], ['H'], ['T EMER REL', 'D HOOK ARM', 'k CMWS']],
    weights: [0.35, 0.8, 1],
    detail: 0.42,
  });
  switchPanel(pg, 'UH60-dispenser-panel', {
    at: [0, head - 0.66, -0.004],
    size: [0.142, 0.2],
    title: 'MISC SWITCHES',
    rows: [
      ['T TAIL WHEEL', 'T HEATER'],
      ['T GYRO', 'G TAIL SERVO'],
      ['K FLOOD', 'K VENT'],
    ],
    detail: 0.42,
  });
  pd.finish();

  // Cabin floor, stopping short of the nose where the belly narrows (it showed through at z 3.3).
  d.box([1.94, 0.045, 5.15], [0, 0.56, 0.595], deck);
  for (const side of [-1, 1]) {
    const x = side * 0.56;
    // Armoured crew seats ride high: the eye is 0.78 m above the seat reference point.
    crewSeat(d, 'armoured', {
      at: [x, 1.13, 2.6],
      floor: 0.5475,
      palette: { cushion: seat, trim: seat, shell, strap: belt },
    });
    // Floor-mounted cyclic, jogged aft, with the Black Hawk grip (Army UH-60M cockpit photos).
    const cg = group(cabin, `UH60-cyclic-${side}`, [x, 0.58, 2.96]),
      cd = detailKit(cg, 'cyclic');
    sikorskyCyclic(cd, {
      path: [
        [0, 0, 0],
        [0, 0.38, 0],
        [0, 0.5, -0.12],
        [0, 0.58, -0.2],
        [0, 0.66, -0.21],
      ],
      floor: 0.003,
      tubeMaterial: m.trim,
      palette: parts,
    });
    cd.finish();
    bindings.push(
      { node: cg.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.15 },
      { node: cg.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.15 },
    );
    const lg = group(cabin, `UH60-collective-${side}`, [x + 0.283, 0.87, 2.39]),
      ld = detailKit(lg, 'collective');
    sikorskyCollective(ld, { end: [0, 0.23, 0.43], tubeMaterial: m.trim, palette: parts });
    ld.finish();
    bindings.push({ node: lg.name, source: 'power', property: 'rotation', axis: 'x', scale: -0.4 });
    for (const j of [-1, 1]) {
      const g = group(cabin, `UH60-pedal-${side}-${j}`, [x + j * 0.14, 0.8, 3.52]),
        dd = detailKit(g, 'pedal');
      pedalGeometry(dd, {
        style: 'heli',
        side: j,
        scale: 1.25,
        drop: 0.09,
        lean: 0.45,
        palette: parts,
      });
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
  // Heel plates under the pedals, rising from the cabin floor's front edge into the nose: the
  // pedals stood over the bare belly.
  for (const side of [-1, 1]) {
    const x0 = side * 0.56;
    quad(
      d,
      [x0 - 0.27, 0.583, 3.17],
      [x0 + 0.27, 0.583, 3.17],
      [x0 + 0.24, 0.655, 3.78],
      [x0 - 0.24, 0.655, 3.78],
      deck,
      [0, 1, -0.1],
    );
  }
  // Gunners' seats at their windows, facing out, and the troop seats' rows.
  const sling = { canvas, tube: m.metal, belt };
  for (const side of [-1, 1])
    slingSeat(d, {
      at: [side * 0.62, 1.0, 1.55],
      rotation: [0, (side * Math.PI) / 2, 0],
      floor: 0.4175,
      ...sling,
    });
  for (const [zz, turned] of [
    [0.45, Math.PI],
    [-0.65, 0],
    [-1.95, 0],
  ])
    for (const x of [-0.7, -0.24, 0.24, 0.7])
      slingSeat(d, { at: [x, 1.0, zz], rotation: [0, turned, 0], floor: 0.4175, ...sling });
  // The cabin's aft wall, quilted, and padded frames over the roof and down the side posts.
  cockpitBulkhead(d, root, {
    z: -2.2,
    yFrom: 0.585,
    yTo: 2.05,
    material: quilt,
    normal: [0, 0, 1],
  });
  for (const x of [-0.6, 0, 0.6]) d.box([0.03, 1.4, 0.03], [x, 1.3, -2.185], shell);
  cabinFrames(d, (zz) => skinSection(root, zz), shell, {
    at: [2.38, 1.12, -0.7, -1.7],
    centre: [0, 1.4],
    width: 0.075,
    deep: 0.035,
    down: 2.1,
  });

  // Upper console: switch and breaker panels aft, the engine quadrant at its forward end. It ends
  // at the windscreen header rather than poking through the glazing.
  const og = group(cabin, 'UH60-overhead', [0, 2.1, 2.33]),
    od = detailKit(og, 'overhead');
  od.add(roundedBox([0.55, 0.075, 1.13], 0.02, 1), shell, [0, 0.0, 0]);
  // Down-facing: the page's top is aft, as it reads with the head tipped back.
  const up = group(og, 'UH60-overhead-panels', [0, -0.0385, 0]);
  up.rotation.x = -Math.PI / 2;
  const names = ['AC ESNTL', 'DC BUS', 'STAB', 'CHIP', 'LTS', 'ICS', 'FUEL', 'IFF', 'SAS', 'HYD'];
  for (const s of [-1, 1])
    switchPanel(up, `UH60-breakers-${s}`, {
      at: [s * 0.178, 0.42, 0],
      size: [0.17, 0.26],
      title: s > 0 ? 'NO 1 DC PRI BUS' : 'NO 2 DC PRI BUS',
      rows: breakers(['BUS', 'BUS', 'BUS', 'BUS', 'BUS'], 5, names),
      detail: 0.4,
    });
  const overhead = [
    [
      'EXTERIOR LTS',
      0.178,
      0.19,
      [
        ['K FORM', 'T POSN', 'T ANTI COLL'],
        ['T NAV LTS', 'T CARGO HK', 'k LDG LT'],
      ],
    ],
    [
      'ELECTRICAL',
      0,
      0.42,
      [
        ['T EXT PWR', 'T APU GEN', 'T BATT'],
        ['T NO 1 GEN', 'T NO 2 GEN', 'T BUS TIE'],
        ['T AIR SRCE', 'T HTR', 'K VENT'],
      ],
      0.26,
    ],
    [
      'APU',
      0,
      0.19,
      [
        ['T CONTR', 'G FIRE EXT', 'T FUEL PMP'],
        ['T HYD LK', 'T BACKUP', 'T BLR'],
      ],
    ],
    [
      'ANTI-ICE',
      -0.178,
      0.19,
      [
        ['T PITOT', 'T NO 1 ENG', 'T NO 2 ENG'],
        ['T W/S PLT', 'T W/S CTR', 'T W/S CPLT'],
      ],
    ],
    [
      'CPLT LTS',
      0.178,
      0.0,
      [
        ['K FLT', 'K NON FLT'],
        ['K CONSOLE', 'K UTIL'],
      ],
    ],
    [
      'BLADE DEICE',
      0,
      0.0,
      [
        ['T POWER', 'K MODE', 'T TEST'],
        ['K WIPER', 'T GYRO', 'T CMPTR'],
      ],
    ],
    [
      'PLT LTS',
      -0.178,
      0.0,
      [
        ['K FLT', 'K NON FLT'],
        ['K CONSOLE', 'K UTIL'],
      ],
    ],
  ];
  for (const [title, x, y, rows, h = 0.175] of overhead)
    switchPanel(up, `UH60-overhead-${title.toLowerCase().replaceAll(' ', '-')}`, {
      at: [x, y, 0],
      size: [0.17, h],
      title,
      rows,
      detail: 0.4,
    });
  // The quadrant: fuel selectors, the two power control levers in their slots, and the ENG EMER
  // OFF T-handles at its forward corners.
  switchPanel(up, 'UH60-engine-quadrant', {
    at: [0, -0.27, 0],
    size: [0.44, 0.33],
    title: 'ENG POWER CONT',
    rows: [
      ['L 1 FUEL SYS', 'P OFF', 'L 2 FUEL SYS'],
      ['G 1 OVSP', 'P IDLE', 'G 2 OVSP'],
      ['H 1 ENG EMER OFF', 'P FLY', 'H 2 ENG EMER OFF'],
    ],
    detail: 0.4,
  });
  for (const x of [-0.06, 0.06]) od.box([0.012, 0.004, 0.2], [x, -0.0395, 0.29], od.dark);
  od.finish();
  // ENG 1 and ENG 2 POWER CONT levers (OFF / IDLE / FLY), moving together as the engine master:
  // forward is FLY. The levers hang from the quadrant, so their rest pose turns them upside down.
  for (const [x, label] of [
    [0.06, 'ENG 1'],
    [-0.06, 'ENG 2'],
  ]) {
    const lever = group(og, `UH60-power-lever-${label.at(-1)}`, [x, -0.036, 0.29]);
    lever.rotation.x = Math.PI;
    const lk = detailKit(lever, lever.name);
    powerControlLever(lk, parts, 0.085);
    // On the grip's aft face, upright to the pilot (the lever frame is upside down).
    lk.text(label, [0, 0.093, 0.0175], 0.0055, 0, lk.ivory).rotation.set(0, 0, Math.PI);
    lk.finish();
    lever.userData.aircraftControl = {
      action: 'engine',
      motion: { property: 'rotation', axis: 'x', scale: -0.7, offset: 0.35 },
    };
  }
  d.finish();
  return {
    nodes: ['cockpit'],
    bindings: [...bindings, ...ins.bindings],
    derived: ins.derived,
  };
}

/** Index of the +X side's upper corner in `section` rings (its mirror is ring length - 5). */
const SIDE_TOP = 5;
/** 22-point fuselage section in the template's point order (top, +X side, keel): superelliptic
 * roof shoulders `upper` tall and belly corners `lower` tall (exponents n, m) joined by a flat,
 * upright side from index SIDE_TOP to SIDE_TOP + 1, so window sheets stay planar. */
function section(w, b, t, upper, lower, n = 4, m = 3) {
  const steps = [18, 36, 54, 72, 90].map((a) => (a * Math.PI) / 180),
    top = steps.map((a) => [
      w * Math.pow(Math.sin(a), 2 / n),
      t - upper + upper * Math.pow(Math.cos(a), 2 / n),
    ]),
    bottom = [...steps]
      .reverse()
      .map((a) => [
        w * Math.pow(Math.sin(a), 2 / m),
        b + lower - lower * Math.pow(Math.cos(a), 2 / m),
      ]),
    half = [...top, ...bottom];
  return [[0, t], ...half, [0, b], ...half.reverse().map(([x, y]) => [-x, y])];
}

/** Nose dome from a fuselage ring at z0 to a rounded tip at z1: quarter-ellipse in plan,
 * blended toward a straight taper in profile by `wedge` (0 = elliptical, 1 = conical). */
function noseDome(d, ring, z0, z1, tipY, material, wedge = 0) {
  const points = ring.flatMap((q, i) => {
    const n = ring[(i + 1) % ring.length];
    return [q, [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]];
  });
  loft(
    d,
    [0, 0.35, 0.62, 0.82, 0.94, 0.99].map((u) => {
      const s = Math.sqrt(1 - u * u),
        sy = s * (1 - wedge) + (1 - u) * wedge;
      return {
        z: z0 + (z1 - z0) * u,
        points: points.map(([x, y]) => [x * s, tipY + (y - tipY) * sy]),
      };
    }),
    material,
  );
}
