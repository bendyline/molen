/** F-22A clean airframe. USAF three-view, Lockheed dimensions, NMUSAF EMD cockpit.
 * +Z forward, +X pilot left; ground datum. References and limits are in reference-review.json.
 */

import { windscreenHood } from './cockpit-fit.mjs';
import { cockpitText } from './cockpit-lettering.mjs';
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
import { crewSeat } from './cockpit-seats.mjs';
import {
  artBox,
  artDisc,
  artLine,
  artText,
  consolePanels,
  controlPanel,
} from './console-panels.mjs';
import { hudSpec } from './hud-combiner.mjs';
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
import { ruledSkin } from './ruled-skin.mjs';
import {
  breakers,
  CONSOLE,
  fighterCell,
  keyArt,
  keyedScreen,
  sillLug,
  throttleSlots,
  wallPanel,
} from './us-fighter-kit.mjs';

export const f22Frame = () => ({
  heli: false,
  fighter: true,
  large: false,
  radius: 0.64,
  cy: 2.04,
  ry: 0.68,
  cabinZ: 7.3,
  cabinWidth: 0.92,
  eye: [0, 3.04, 7.3],
  panelZ: 7.94,
  floor: 1.88,
});

// The glazing, painted shoulders and cabin lining share these actual section planes.
const canopySections = [
  [9.45, 0, 2.425, 2.425],
  [9.05, 0.32, 2.52, 2.81],
  [8.55, 0.47, 2.57, 3.09],
  [7.9, 0.55, 2.63, 3.22],
  [7.2, 0.56, 2.69, 3.24],
  [6.55, 0.47, 2.74, 3.13],
  [5.95, 0, 2.781, 2.781],
];
function sectionAt(sections, z) {
  for (let i = 0; i < sections.length - 1; i++) {
    const a = sections[i],
      b = sections[i + 1];
    if (z <= a[0] && z >= b[0]) {
      const t = (z - a[0]) / (b[0] - a[0]);
      return a.map((v, j) => v + (b[j] - v) * t);
    }
  }
  throw Error(`F-22 section out of range: ${z}`);
}
/** Points a third and two thirds of the way along a cubic from p to q, leaving p along m and
 * reaching q along n. */
const between = (p, q, m, n) =>
  [1 / 3, 2 / 3].map((u) =>
    [0, 1].map(
      (k) =>
        p[k] * (1 - u) * (1 - u) * (1 + 2 * u) +
        q[k] * u * u * (3 - 2 * u) +
        m[k] * u * (1 - u) * (1 - u) -
        n[k] * u * u * (1 - u),
    ),
  );
const FORE_SILL = 3,
  FORE_CHINE = 7;
/** Forebody section at a [z, half-breadth, keel, crown, chine height] row, clockwise from the
 * crown: a crown and flank rounded into each other down to the chine, then a full lower lobe up
 * from the keel to meet it (photographs show one hard line along the nose, the chine). Points
 * FORE_SILL and FORE_CHINE carry the canopy sill and the chine; the points between them follow
 * the curve, where three flat facets a side used to make the nose a cut stone. */
function forebodyRing([z, w, b, t, c]) {
  // Offsets shrink with the section so the radome closes to a point instead of ending in a
  // 0.26 m vertical blade.
  const k = Math.min(1, w / 0.6),
    // The crown flattens to a straight deck where the canopy glass starts.
    round = Math.max(0, Math.min(1, (z - 9.45) / 0.85)),
    crown = [0, t],
    sill = [w * 0.7, t - 0.08 * k],
    flank = [w * 0.96, c + 0.19 * k],
    chine = [w, c],
    lobe = [w * 0.7, b + 0.08 * k],
    keel = [0, b],
    along = (from, to, scale) => [(to[0] - from[0]) * scale, (to[1] - from[1]) * scale],
    half = [
      crown,
      ...between(crown, sill, [sill[0], 0], along(crown, flank, 0.4)).map(([x, y], i) => {
        const flat = crown[1] + ((sill[1] - crown[1]) * (i + 1)) / 3;
        return [x, flat + (y - flat) * round];
      }),
      sill,
      // Leaves the sill steeply, so the whole flank stays past 45 degrees along the nose. A livery's
      // camouflage is laid on from above or from the side by each triangle's facing, and a strip
      // that wavered about 45 degrees tore the pattern into a sawtooth.
      ...between(sill, flank, along(crown, flank, 0.4), along(sill, chine, 0.7)),
      flank,
      chine,
      ...between(chine, lobe, along(chine, lobe, 1), along(chine, keel, 0.6)),
      lobe,
      ...between(lobe, keel, along(chine, keel, 0.4), [-lobe[0], 0]),
      keel,
    ];
  return [
    ...half,
    ...half
      .slice(1, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
}
/** Symmetric thin-airfoil slab in a fin's local frame: stations [y, leadingZ, trailingZ, half]. */
function finSlab(kit, stations, material, blunt = false) {
  const sections = stations.map(([y, le, te, h]) => {
    const at = (f) => le + (te - le) * f;
    return blunt
      ? [
          [h, y, le],
          [h * 0.55, y, at(0.5)],
          [0, y, te],
          [-h * 0.55, y, at(0.5)],
          [-h, y, le],
        ]
      : [
          [0, y, le],
          [h, y, at(0.3)],
          [h * 0.45, y, at(0.75)],
          [0, y, te],
          [-h * 0.45, y, at(0.75)],
          [-h, y, at(0.3)],
        ];
  });
  const n = sections[0].length;
  for (let i = 0; i < sections.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const face = [
        sections[i][j],
        sections[i + 1][j],
        sections[i + 1][(j + 1) % n],
        sections[i][(j + 1) % n],
      ];
      const x = face.reduce((sum, p) => sum + p[0], 0);
      quad(kit, ...face, material, Math.abs(x) > 1e-6 ? [Math.sign(x), 0, 0] : [0, 0, 1]);
    }
  sheet(kit, sections[0], material, [0, -1, 0]);
  sheet(kit, sections.at(-1), material, [0, 1, 0]);
}

export function buildF22A(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('F22-light-gray', '#9da6a9', { side: T.DoubleSide }),
    upper = mat('F22-gray', '#78848b', { side: T.DoubleSide }),
    dark = mat('F22-seals', '#303638'),
    metal = mat('F22-alloy', '#a2a9a9', { metalness: 0.7 }),
    nozzle = mat('F22-nozzle', '#8c897f', { metalness: 0.35, side: T.DoubleSide }),
    lining = mat('F22-duct', '#202528', { side: T.DoubleSide }),
    // Gold-tinted bubble: dense enough that it reads as glass from outside, not as a hole.
    glass = mat('F22-canopy', '#a8975a', {
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    });
  const d = detailKit(root, 'F22-airframe'),
    bindings = [];
  // Keep the animated child's rest axes clean; orient a parent to the measured hinge.
  const mountHinge = (node, axis, direction) => {
    const parent = node.parent,
      mount = group(parent, `${node.name}-mount`, node.position.toArray());
    mount.quaternion.setFromUnitVectors(
      new T.Vector3(...axis),
      new T.Vector3(...direction).normalize(),
    );
    const inverse = mount.quaternion.clone().invert();
    node.traverse((n) => {
      if (n.isMesh) n.geometry.applyQuaternion(inverse);
    });
    mount.add(node);
    node.position.set(0, 0, 0);
  };
  // Chine-edged forebody rather than a round tube.
  const fore = [
    [11.85, 0.007, 1.65, 1.67, 1.66],
    [11.55, 0.15, 1.545, 1.795, 1.655],
    [11.2, 0.28, 1.45, 1.91, 1.65],
    [10.75, 0.396, 1.367, 2.044, 1.672],
    [10.3, 0.49, 1.3, 2.17, 1.7],
    [9.85, 0.565, 1.236, 2.304, 1.71],
    [9.4, 0.63, 1.18, 2.44, 1.72],
    [9.0, 0.68, 1.16, 2.53, 1.73],
    [8.1, 0.72, 1.14, 2.6, 1.75],
    [7.2, 0.75, 1.11, 2.68, 1.78],
    [6.0, 0.78, 1.08, 2.78, 1.84],
    [5.5, 0.85, 1.08, 2.79, 1.9],
  ];
  const stations = [...new Set([...fore, ...canopySections].map(([z]) => z))].sort((a, b) => b - a);
  const rings = stations.map((z) => ({ z, points: forebodyRing(sectionAt(fore, z)) })),
    around = rings[0].points.length,
    skinRings = rings.map(({ z, points }) => points.map((p) => [...p, z])),
    opening = (i) => rings[i].z <= 9.45 && rings[i + 1].z >= 5.95,
    fromCrown = (j) => Math.min(j, around - 1 - j);
  // The skins above and below the chine are smoothed apart, which keeps the chine crisp; neither
  // has a hard edge of its own.
  for (const upperSide of [true, false])
    ruledSkin(
      d,
      skinRings,
      (i, j) =>
        fromCrown(j) < FORE_CHINE === upperSide && !(opening(i) && fromCrown(j) < FORE_SILL)
          ? paint
          : null,
      { crease: 90 },
    );
  sheet(d, skinRings[0], paint, [0, 0, 1]);
  sheet(d, skinRings.at(-1), paint, [0, 0, -1]);
  const canopy = canopySections;
  // Slightly superelliptic section: the bubble keeps full shoulders, as seen head-on.
  const cr = canopy.map(([z, w, b, t]) => ({
    z,
    points: Array.from({ length: 21 }, (_, j) => {
      const c = Math.cos((j * Math.PI) / 20),
        s = Math.sin((j * Math.PI) / 20);
      return [
        Math.sign(c) * Math.pow(Math.abs(c), 0.85) * w,
        b + Math.pow(Math.max(s, 0), 0.85) * (t - b),
      ];
    }),
  }));
  loft(d, cr, glass, { caps: false, skip: (_, j) => j === 20 });
  for (const j of [0, 20]) {
    outline(
      d,
      cr.map((r) => [...r.points[j], r.z]),
      0.022,
      paint,
      false,
    );
    // The frame's inboard face is the dark canopy seal, so from the seat the sill rail reads
    // black (NMUSAF cockpit photograph), not as the painted rail it is outside.
    outline(
      d,
      cr
        .slice(1, -1)
        .map((r) => [
          r.points[j][0] - Math.sign(r.points[j][0]) * 0.012,
          r.points[j][1] + 0.006,
          r.z,
        ]),
      0.017,
      dark,
      false,
    );
  }
  // No transverse windscreen bow: the F-22 has a continuous bubble canopy.
  for (const side of [-1, 1]) {
    for (let i = 0; i < rings.length - 1; i++) {
      if (!opening(i)) continue;
      const a = rings[i],
        b = rings[i + 1],
        q = side === 1 ? FORE_SILL : around - FORE_SILL;
      const start = sectionAt(canopy, a.z),
        end = sectionAt(canopy, b.z);
      quad(
        d,
        [...a.points[q], a.z],
        [...b.points[q], b.z],
        [side * end[1], end[2], b.z],
        [side * start[1], start[2], a.z],
        paint,
        [side, 1, 0],
      );
    }
    for (let i = 0; i < canopy.length - 1; i++)
      for (let j = 0; j < 6; j++) {
        const a = canopy[i],
          b = canopy[i + 1],
          t = j / 6;
        d.add(new T.SphereGeometry(0.003, 5, 3), metal, [
          side * (a[1] + (b[1] - a[1]) * t),
          a[2] + (b[2] - a[2]) * t + 0.017,
          a[0] + (b[0] - a[0]) * t,
        ]);
      }
  }
  // Broad blended body carries two engine humps. Maximum thickness remains inboard.
  // Below the wing chine the side walls cant inward (USAF front view: about 30 degrees,
  // parallel to the fins) down to a narrow flat keel; the tail narrows onto the booms.
  const aft = [
    [6.12, 1.91, 1.08, 2.65, 1.8, 1.3],
    [5.45, 1.98, 1.04, 2.73, 1.8, 1.3],
    [3.3, 2.18, 1.03, 2.65, 1.8, 1.3],
    [2.5, 2.4, 1.03, 2.62, 1.8, 1.3],
    [0, 2.48, 1.07, 2.58, 1.8, 1.3],
    [-2.4, 2.33, 1.16, 2.53, 1.75, 1.3],
    [-4.45, 1.72, 1.45, 2.48, 1.64, 1.26],
  ].map(([z, w, b, t, wu, wl], i) => {
    // The first section stands at the intake lips and takes in their outer corners, above and
    // below, so the skin runs aft from the lip itself. The corners stood up to 0.15 m proud of
    // the shoulder and the duct behind them broke through it.
    const lip = i === 0,
      half = [
        [0, t - 0.09],
        [0.7, t - 0.01],
        [1.17, t],
        [1.58, t - 0.12],
        lip ? [1.92, 2.29] : [1.58 + (w - 1.58) * 0.57, t - 0.12 + (2.23 - t) * 0.57],
        [w, 2.11],
        [wu, 2.0],
        [wl, b + (lip ? 0.02 : 0.1)],
        [1.12, b],
        [0, b],
      ];
    return {
      z,
      points: [
        ...half,
        ...half
          .slice(1, -1)
          .reverse()
          .map(([x, y]) => [-x, y]),
      ],
    };
  });
  loft(d, aft, paint, { caps: false });
  // Painted aft face around the two close-set 2-D nozzle boxes (USAF top view: nozzle pair
  // spans about +/-1.2 m, centre divider only); the booms continue aft under the fins.
  const nozzleCenter = 0.64,
    nozzleHalf = [0.56, 0.38];
  sheet(
    d,
    aft.at(-1).points.map((p) => [...p, -4.45]),
    paint,
    [0, 0, -1],
    [-1, 1].map((side) =>
      [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ].map(([u, v]) => [side * nozzleCenter + u * nozzleHalf[0], 2.0 + v * nozzleHalf[1], -4.45]),
    ),
  );
  for (const side of [-1, 1]) {
    // Tail booms carry the stabilator pivots and the fin roots past the nozzle exits.
    const boom = [
      [-4.4, 0.22, 1.72, 2.4],
      [-5.2, 0.17, 1.86, 2.33],
      [-5.95, 0.03, 2.02, 2.17],
    ].map(([z, w, b, t]) => ({
      z,
      points: [
        [side * 1.45, t],
        [side * (1.45 + w), (t * 2 + b) / 3],
        [side * (1.45 + w * 0.8), b + 0.04],
        [side * 1.45, b],
        [side * (1.45 - w * 0.8), b + 0.04],
        [side * (1.45 - w), (t * 2 + b) / 3],
      ],
    }));
    loft(d, boom, paint);
  }
  // Centre stinger between the nozzles.
  loft(
    d,
    [
      [-4.4, 0.07, 1.82, 2.2],
      [-5.85, 0.025, 1.98, 2.06],
    ].map(([z, w, b, t]) => ({
      z,
      points: [
        [0, t],
        [w, (t + b) / 2],
        [0, b],
        [-w, (t + b) / 2],
      ],
    })),
    paint,
  );
  for (const side of [-1, 1]) {
    // Inlet lips are a raked caret aperture: the outer wall cants inward with the body
    // side and the lower lip runs in beside the forebody keel (USAF front view, NMUSAF photo).
    const mouth = [
      [side * 0.86, 2.25, 6.78],
      [side * 1.92, 2.29, 6.12],
      [side * 1.3, 1.1, 6.16],
      [side * 0.6, 1.1, 6.72],
    ];
    // The duct turns outboard away from the forebody so no painted skin shows inside it, and its
    // outer wall turns in under the shoulder and the lower corner of the body, inside the skin.
    const rear = mouth.map(([x, y, z], j) => [
      [x + side * 0.25, x - side * 0.22, x - side * 0.15, x + side * 0.25][j],
      y + [0.04, -0.24, 0.1, 0.04][j],
      z - 1.2,
    ]);
    for (let j = 0; j < 4; j++)
      quad(d, mouth[j], rear[j], rear[(j + 1) % 4], mouth[(j + 1) % 4], lining, [0, 0, 1]);
    sheet(d, rear, lining, [0, 0, 1]);
    outline(d, mouth, 0.035, paint);
    // Join the inlet shoulder to both the forebody and the actual engine-hump
    // contour. The old four-corner plate floated above both of those surfaces.
    const shoulder = (z) => {
      const [, w, , top] = sectionAt(fore, z);
      return [side * w * 0.7, top - 0.08, z];
    };
    const back = [
      shoulder(6.12),
      [side * 0.7, 2.64, 6.12],
      [side * 1.17, 2.65, 6.12],
      [side * 1.58, 2.53, 6.12],
      [side * 1.92, 2.29, 6.12],
    ];
    const front = shoulder(9),
      middle = shoulder(7.05),
      outer = [side * 0.85, 2.48, 7.05];
    const row = back.map((point) => {
      const t = (point[0] - back[0][0]) / (back.at(-1)[0] - back[0][0]);
      return middle.map((v, j) => v + (outer[j] - v) * t);
    });
    for (let j = 0; j < back.length - 1; j++) {
      sheet(d, [front, row[j], row[j + 1]], paint, [0, 1, 0]);
      quad(d, row[j], back[j], back[j + 1], row[j + 1], paint, [0, 1, 0]);
    }
    const [, width, , , chine] = sectionAt(fore, 7.05);
    sheet(d, [front, outer, mouth[1], mouth[0], [side * width * 0.96, chine + 0.19, 7.05]], paint, [
      side,
      0,
      0,
    ]);
    // Close the lip to the canted body side and under the duct floor.
    sheet(
      d,
      [
        mouth[1],
        [side * 1.91, 2.11, 6.12],
        [side * 1.8, 2.0, 6.12],
        [side * 1.3, 1.1, 6.12],
        mouth[2],
      ],
      paint,
      [0, 0, 1],
    );
    sheet(
      d,
      [
        [side * 0.45, 1.06, 6.72],
        [side * 0.6, 1.06, 6.72],
        [side * 1.3, 1.06, 6.16],
        [side * 1.12, 1.06, 6.12],
        [side * 0.45, 1.06, 6.12],
      ],
      paint,
      [0, -1, 0],
    );
    // Aligned wing planform, separate leading flap and two trailing controls.
    const stations = [
      [2.18, 2.11, 3.3, -3.83, 0.105],
      [2.65, 2.12, 2.54, -3.74, 0.09],
      [6.7818, 1.82, -0.9, -2.05, 0.018],
    ];
    const reflect = (st) => st.map((q) => [q[0] * side, ...q.slice(1)]);
    const main = stations.map(([x, y, a, b, h]) => [
      x,
      y,
      a - (a - b) * 0.11,
      b + (a - b) * 0.22,
      h,
    ]);
    wing(d, reflect(main), upper);
    const leadPivot = [side * 2.18, 2.11, 3.3 - (3.3 + 3.83) * 0.11];
    const lead = group(root, `F22-leading-${side}`, leadPivot),
      ld = detailKit(lead, lead.name);
    wing(
      ld,
      stations.map(([x, y, a, b, h]) => [
        side * x - leadPivot[0],
        y - leadPivot[1],
        a - leadPivot[2],
        a - (a - b) * 0.11 - leadPivot[2],
        h * 0.3,
      ]),
      paint,
    );
    ld.finish();
    const last = stations.at(-1);
    mountHinge(
      lead,
      [1, 0, 0],
      [
        last[0] - 2.18,
        side * (last[1] - 2.11),
        side * (last[2] - (last[2] - last[3]) * 0.11 - leadPivot[2]),
      ],
    );
    bindings.push({
      node: lead.name,
      source: 'flapPosition',
      property: 'rotation',
      axis: 'x',
      scale: 0.12,
    });
    for (const [name, x0, x1, input, gain] of [
      ['flap', 2.18, 4.35, 'flapPosition', -0.42],
      ['aileron', 4.35, 6.7818, 'rollInput', -0.3 * side],
    ]) {
      const interp = (x) => {
        const a = x < 2.65 ? stations[0] : stations[1],
          b = x < 2.65 ? stations[1] : stations[2],
          t = (x - a[0]) / (b[0] - a[0]);
        return a.map((v, i) => (i === 0 ? x : v + (b[i] - v) * t));
      };
      const a = interp(x0),
        b = interp(x1),
        pivot = [side * x0, a[1], a[3] + (a[2] - a[3]) * 0.22],
        g = group(root, `F22-${name}-${side}`, pivot),
        gd = detailKit(g, g.name);
      wing(
        gd,
        [a, b].map(([x, y, le, te, h]) => [
          side * x - pivot[0],
          y - pivot[1],
          te + (le - te) * 0.22 - pivot[2],
          te - pivot[2],
          h * 0.3,
        ]),
        paint,
      );
      gd.finish();
      mountHinge(
        g,
        [1, 0, 0],
        [x1 - x0, side * (b[1] - a[1]), side * (b[3] + (b[2] - b[3]) * 0.22 - pivot[2])],
      );
      bindings.push({ node: g.name, source: input, property: 'rotation', axis: 'x', scale: gain });
    }
    // Panel border strips follow the actual wing edges, not a rectangular decal.
    outline(
      d,
      stations.map(([x, y, a, b, h]) => [side * x, y + h + 0.004, a - (a - b) * 0.12]),
      0.005,
      paint,
      false,
    );
    // The body's chine is carried out to the inboard end of the flaperon, back to the tail's
    // leading edge. The body narrows onto the boom from z -2.9 while the wing root runs straight,
    // which left a wedge of sky up to 0.28 m wide between the body and the flaperon's end.
    loft(
      d,
      [-2.3, -3.9].map((z) => ({
        z,
        points: [
          [side * 1.6, 2.135],
          [side * 2.165, 2.135],
          [side * 2.165, 2.085],
          [side * 1.6, 2.085],
        ],
      })),
      paint,
    );
    // Diamond all-moving horizontal tail. Manufacturer independent span 29ft.
    const pivot = [side * 1.6, 2.12, -4.6],
      tg = group(root, `F22-stabilator-${side}`, pivot),
      td = detailKit(tg, tg.name);
    const tail = [
      [1.6, 2.12, -3.93, -5.65, 0.05],
      [3.05, 2.12, -3.93, -7.073, 0.035],
      [4.4196, 2.12, -5.4, -6.62, 0.012],
    ];
    wing(
      td,
      tail.map(([x, y, a, b, h]) => [
        side * x - pivot[0],
        y - pivot[1],
        a - pivot[2],
        b - pivot[2],
        h,
      ]),
      paint,
    );
    // Darker panel on the upper skin, laid on the tail's own section and bending at its two
    // ridges. As one flat sheet 4.5 cm above the mid-plane it hung 2 to 4 cm over the thin
    // outer panel, a slit of sky under it seen edge-on.
    const tailAt = (x) => {
        const k = x < tail[1][0] ? 0 : 1,
          f = (x - tail[k][0]) / (tail[k + 1][0] - tail[k][0]);
        return tail[k].map((v, n) => v + (tail[k + 1][n] - v) * f);
      },
      panelRow = ([x, front, rear]) => {
        const [, , le, te, h] = tailAt(x),
          quarter = (le - te) / 4;
        return [front, le - quarter, te + quarter, rear].map((edge) => {
          const z = Math.min(front, Math.max(rear, edge)),
            s = (le - z) / (le - te),
            crest =
              s < 0.25 ? s / 0.25 : s < 0.75 ? 1 - 0.96 * (s - 0.25) : (0.52 * (1 - s)) / 0.25;
          return [side * x - pivot[0], h * crest + 0.003, z - pivot[2]];
        });
      },
      panelRows = [
        [1.85, -4.2, -5.5],
        [2.98, -4.2, -6.705],
        [3.05, -4.281, -6.78],
        [4.1, -5.5, -6.45],
      ].map(panelRow);
    for (let i = 0; i < panelRows.length - 1; i++)
      for (let k = 0; k < 3; k++)
        quad(
          td,
          panelRows[i][k],
          panelRows[i + 1][k],
          panelRows[i + 1][k + 1],
          panelRows[i][k + 1],
          upper,
          [0, 1, 0],
        );
    td.finish();
    bindings.push({
      node: tg.name,
      source: side === 1 ? 'tailLeft' : 'tailRight',
      property: 'rotation',
      axis: 'x',
      scale: 1,
    });
    // Canted trapezoidal fins, cut at their rudder hinges.
    const height = (5.08 - 2.4) / Math.cos((27 * Math.PI) / 180),
      fg = group(root, `F22-fin-${side}`, [side * 1.55, 2.4, -1.25]);
    fg.rotation.z = (-side * 27 * Math.PI) / 180;
    const fd = detailKit(fg, fg.name);
    // Airfoil-section fin (about 4 % thick at the root) so it still reads edge-on from
    // ahead and behind; the hinge line is the fixed fin's trailing edge.
    // The root runs 10 cm on down into the body: toward its trailing edge the fin's foot stood
    // up to 4 cm above the falling deck.
    finSlab(
      fd,
      [
        [-0.1, 0.05, -3.84, 0.086],
        [0, 0, -3.84, 0.085],
        [0.14, -0.07, -3.84, 0.082],
        [height, -1.35, -2.13, 0.022],
      ],
      paint,
    );
    // The fin's fixed foot runs on aft under the rudder, down into the boom. The rudder's lower
    // edge used to stand 12 to 25 cm above the boom with sky under it from the side.
    finSlab(
      fd,
      [
        [-0.2, -3.8, -4.34, 0.03],
        [0.125, -3.8, -4.34, 0.03],
      ],
      paint,
      true,
    );
    const rg = group(fg, `F22-rudder-${side}`, [0, 0.14, -3.84]),
      rd = detailKit(rg, rg.name);
    finSlab(
      rd,
      [
        [0, 0, -0.5, 0.03],
        [height - 0.14, 1.71, 1.22, 0.012],
      ],
      upper,
      true,
    );
    rd.finish();
    mountHinge(rg, [0, 1, 0], [0, height - 0.14, 1.71]);
    bindings.push({
      node: rg.name,
      source: 'yawInput',
      property: 'rotation',
      axis: 'y',
      scale: 0.35,
    });
    // Exterior operator identifiers are supplied by the selected livery.
    // Exterior operator identifiers are supplied by the selected livery.
    fd.finish();
    // Rectangular, open exhausts with upper/lower 2D petals. Static neutral nozzle angle:
    // the kernel has no F119 pitch-vector control law, so do not invent pitch-input coupling.
    const ex = group(root, `F22-exhaust-${side}`, [side * nozzleCenter, 2.0, -4.45]),
      ed = detailKit(ex, ex.name);
    // Dark duct liner from the aft face to the flap hinges; its end plate sits aft of the
    // engine face, which the converged real nozzle hides as well.
    const [hw, hh] = nozzleHalf;
    loft(
      ed,
      [0.3, 0].map((z) => ({
        z,
        points: [
          [-hw * 0.95, hh * 0.92],
          [hw * 0.95, hh * 0.92],
          [hw * 0.95, -hh * 0.92],
          [-hw * 0.95, -hh * 0.92],
        ],
      })),
      lining,
      { caps: false },
    );
    sheet(
      ed,
      [
        [-hw, hh, 0.12],
        [hw, hh, 0.12],
        [hw, -hh, 0.12],
        [-hw, -hh, 0.12],
      ],
      lining,
      [0, 0, -1],
    );
    // Upper and lower wedge flaps (USAF plan: chevron trailing edge, tip on the nozzle axis at
    // the exit station) converge to a shallow slot. Closed 4 cm slabs, sooty on the inside.
    const fw = 0.55,
      fx = [-fw, -fw / 2, 0, fw / 2, fw],
      flapEnd = (x) => -0.68 + (0.36 * Math.abs(x)) / fw;
    for (const [v, rootY] of [
      [1, 0.42],
      [-1, 0.4],
    ]) {
      const slope = (rootY - 0.17) / 0.68,
        at = (x, z, inset = 0) => [x, v * (rootY + slope * z - inset), z],
        rootOut = fx.map((x) => at(x, 0)),
        rootIn = fx.map((x) => at(x, 0, 0.04)),
        tipOut = fx.map((x) => at(x, flapEnd(x))),
        tipIn = fx.map((x) => at(x, flapEnd(x), 0.04));
      for (let i = 0; i < fx.length - 1; i++) {
        quad(ed, rootOut[i], rootOut[i + 1], tipOut[i + 1], tipOut[i], nozzle, [0, v, -0.4]);
        quad(ed, rootIn[i], rootIn[i + 1], tipIn[i + 1], tipIn[i], lining, [0, -v, 0.4]);
        quad(ed, tipOut[i], tipOut[i + 1], tipIn[i + 1], tipIn[i], nozzle, [0, 0, -1]);
      }
      for (const i of [0, fx.length - 1])
        quad(ed, rootOut[i], tipOut[i], tipIn[i], rootIn[i], nozzle, [Math.sign(fx[i]), 0, 0]);
      for (const x of [-0.4, -0.14, 0.14, 0.4]) {
        const a = at(x, -0.01),
          b = at(x, flapEnd(x) + 0.02);
        ed.rod([a[0], a[1] + v * 0.006, a[2]], [b[0], b[1] + v * 0.006, b[2]], 0.006, metal);
      }
    }
    // Chevron side plates bound the flaps, pointing aft like the sawtooth side walls.
    const plate = [
      [0.42, 0],
      [0.31, -0.3],
      [0, -0.47],
      [-0.31, -0.3],
      [-0.4, 0],
    ];
    for (const x of [-1, 1]) {
      const inner = plate.map(([y, z]) => [x * (fw + 0.01), y, z]),
        outer = plate.map(([y, z]) => [x * (fw + 0.04), y, z]);
      sheet(ed, inner, nozzle, [-x, 0, 0]);
      sheet(ed, outer, nozzle, [x, 0, 0]);
      for (let i = 0; i < plate.length - 1; i++)
        quad(ed, inner[i], inner[i + 1], outer[i + 1], outer[i], dark, [0, 0, -1]);
    }
    ed.finish();
  }
  // Main wheels and nose wheel match the three-view track/wheelbase proportions.
  for (const [name, x, z, radius, width, top] of [
    ['left', 1.58, 0, 0.43, 0.28, 1.3],
    ['right', -1.58, 0, 0.43, 0.28, 1.3],
    ['nose', 0, 6.14, 0.3, 0.19, 1.3],
  ]) {
    const g = group(root, `F22-gear-${name}`, [x, top, z]),
      gd = detailKit(g, g.name);
    // Main legs splay outboard from bays in the canted lower body (USAF front view).
    const inboard = name === 'nose' ? 0 : -Math.sign(x) * 0.33;
    gd.rod([inboard, 0, 0], [0, radius - top, 0], name === 'nose' ? 0.045 : 0.065, metal);
    gd.rod([inboard * 0.9, -0.1, -0.6], [0, radius - top + 0.12, 0], 0.035, metal);
    gd.add(new T.CylinderGeometry(radius, radius, width, 28).rotateZ(Math.PI / 2), dark, [
      0,
      radius - top,
      0,
    ]);
    gd.add(
      new T.CylinderGeometry(radius * 0.58, radius * 0.58, width + 0.012, 24).rotateZ(Math.PI / 2),
      metal,
      [0, radius - top, 0],
    );
    const doorSide = name === 'right' ? -1 : 1;
    gd.box(
      [0.025, 0.65, name === 'nose' ? 0.7 : 0.9],
      name === 'nose' ? [doorSide * 0.2, -0.15, -0.19] : [inboard * 0.55, -0.32, -0.19],
      paint,
    );
    gd.finish();
    bindings.push(
      {
        node: g.name,
        source: 'gear',
        property: 'rotation',
        axis: 'x',
        scale: Math.PI / 2,
        offset: -Math.PI / 2,
      },
      { node: g.name, source: 'gear', property: 'position', axis: 'y', scale: -0.6, offset: 0.6 },
      { node: g.name, source: 'gearExposed', property: 'visible', scale: 1 },
    );
  }
  // Selected sawtooth access edges and RAM borders; flush surfaces do not get raised rivet grids.
  const topPoint = (x, z) => {
    const i = Math.max(
      0,
      aft.findIndex((r, j) => j < aft.length - 1 && z <= r.z && z >= aft[j + 1].z),
    );
    const a = aft[i],
      b = aft[i + 1],
      t = Math.max(0, Math.min(1, (a.z - z) / (a.z - b.z)));
    const height = (r) => {
      const pts = r.points.slice(0, 6);
      let j = pts.findIndex((p, k) => k < 5 && Math.abs(x) >= p[0] && Math.abs(x) <= pts[k + 1][0]);
      if (j < 0) j = 4;
      const p = pts[j],
        q = pts[j + 1];
      return p[1] + ((q[1] - p[1]) * (Math.abs(x) - p[0])) / (q[0] - p[0]);
    };
    return [x, height(a) + (height(b) - height(a)) * t + 0.01, z];
  };
  // Edges and patches drawn on the upper skin itself, a few millimetres proud. They had fixed
  // heights: the spine sawteeth and dark patches stood 4 to 10 cm above the sloping deck with
  // their shadows under them, and the chevron by each fin root lay 5 to 14 cm inside the body.
  const onTop = (x, z, lift) => {
    const p = topPoint(x, z);
    return [p[0], p[1] - 0.01 + lift, p[2]];
  };
  for (const side of [-1, 1]) {
    outline(
      d,
      [
        [0.28, 5.35],
        [0.44, 5.18],
        [0.28, 5.01],
        [0.44, 4.84],
        [0.28, 4.67],
        [0.44, 4.5],
        [0.28, 4.33],
      ].map(([x, z]) => onTop(side * x, z, 0.002)),
      0.004,
      dark,
      false,
    );
    sheet(
      d,
      [
        [0.38, 3.4],
        [0.58, 3.16],
        [0.43, 2.96],
        [0.23, 3.16],
      ].map(([x, z]) => onTop(side * x, z, 0.003)),
      dark,
      [0, 1, 0],
    );
    outline(
      d,
      [
        [0.19, 2.7],
        [0.33, 2.58],
        [0.18, 2.45],
        [0.33, 2.32],
        [0.18, 2.19],
      ].map(([x, z]) => onTop(side * x, z, 0.002)),
      0.004,
      paint,
      false,
    );
    for (const centerZ of [2.0, 1.2]) {
      const contour = [
        [-0.22, 0.28],
        [-0.1, 0.36],
        [0, 0.28],
        [0.1, 0.36],
        [0.22, 0.28],
        [0.22, -0.22],
        [0.1, -0.3],
        [0, -0.22],
        [-0.1, -0.3],
        [-0.22, -0.22],
      ].map(([x, z]) => topPoint(side * (0.67 + x), centerZ + z));
      outline(d, contour, 0.003, paint);
    }
    for (const [x, z] of [
      [0.55, 4.83],
      [1.6, 1.0],
    ]) {
      const poly = [
        [-0.13, 0.17],
        [0.12, 0.17],
        [0.18, 0],
        [0.11, -0.16],
        [-0.12, -0.16],
        [-0.18, 0],
      ].map(([dx, dz]) => topPoint(side * (x + dx), z + dz));
      sheet(d, poly, dark, [0, 1, 0]);
      outline(d, poly, 0.012, paint);
    }
    outline(
      d,
      [
        [1.25, -3.9],
        [1.45, -4.1],
        [1.25, -4.3],
      ].map(([x, z]) => onTop(side * x, z, 0.003)),
      0.007,
      paint,
      false,
    );
    const skinX = (y, z) => {
      const flank = forebodyRing(sectionAt(fore, z)).slice(FORE_SILL, FORE_CHINE + 1),
        i = Math.max(
          1,
          flank.findIndex((p) => p[1] <= y),
        ),
        [[x0, y0], [x1, y1]] = [flank[i - 1], flank[i]];
      return x0 + ((x1 - x0) * (y0 - y)) / (y0 - y1);
    };
    const label = cockpitText(root, `F22-rescue-label-${side}`, 'RESCUE', [0, 0, 0], 0.055, dark);
    const position = label.geometry.getAttribute('position');
    for (let j = 0; j < position.count; j++) {
      const y = 2.27 + position.getY(j),
        z = 8.65 + side * position.getX(j);
      position.setXYZ(j, side * (skinX(y, z) + 0.0015), y, z);
    }
    label.geometry.computeVertexNormals();
    for (let j = 0; j < 12; j++)
      d.add(new T.SphereGeometry(0.0025, 5, 3), dark, [
        side * (skinX(2.3, 8.8 - j * 0.1) + 0.001),
        2.3,
        8.8 - j * 0.1,
      ]);
  }
  d.finish();
  const { stations: controlStations, hud, ...interior } = f22Cockpit(root, { metal, glass });
  Object.assign(interior.derived, {
    pitchDeflection: { op: 'multiply', args: ['pitchInput', 0.32] },
    rollDeflection: { op: 'multiply', args: ['rollInput', 0.13] },
    tailLeft: { op: 'subtract', args: ['pitchDeflection', 'rollDeflection'] },
    tailRight: { op: 'add', args: ['pitchDeflection', 'rollDeflection'] },
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...f22Frame(), controlStations },
    enginePoints: [
      { id: 'engine-1', position: [0.64, 2, -5.0] },
      { id: 'engine-2', position: [-0.64, 2, -5.0] },
    ],
    visual: {
      rotors: [],
      gearNodes: [],
      flaps: [],
      ailerons: [],
      animation: { bindings },
      interior,
      hud,
    },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

function f22Cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'F22-cabin'),
    bindings = [],
    derived = {
      gearDown: { op: 'greater', args: ['gear', 0.999] },
      gearExposed: { op: 'greater', args: ['gear', 0.02] },
    };
  // Black from the coaming to the consoles, over a grey footwell (NMUSAF cockpit photograph).
  const face = mat('F22-panel', '#2a2e31', { roughness: 0.8, side: T.DoubleSide }),
    wall = mat('F22-wall', '#353b3f', { roughness: 0.85, side: T.DoubleSide }),
    sill = mat('F22-sill', '#262a2d', { roughness: 0.7, side: T.DoubleSide }),
    deckBlack = mat('F22-console', '#202427', { roughness: 0.85, side: T.DoubleSide }),
    well = mat('F22-footwell', '#575f63', { roughness: 0.85, side: T.DoubleSide }),
    cowl = mat('F22-cowl', '#1f2224', { roughness: 0.95, side: T.DoubleSide }),
    hoodEdge = mat('F22-hood-edge', '#4a5359', { roughness: 0.9 }),
    black = mat('F22-case', '#181b1d', { roughness: 0.7 });
  root.userData.cabinLining = {
    frame: '#262a2d',
    ceiling: '#30363a',
    wall: '#353b3f',
    floor: '#33393d',
  };
  const sources = {
    gear: { component: 'aircraftState', path: ['gearPosition'] },
    flapPosition: { component: 'aircraftState', path: ['flapPosition'] },
  };
  for (const [k, v] of [
    ['pitchInput', 'pitch'],
    ['rollInput', 'roll'],
    ['yawInput', 'yaw'],
    ['power', 'power'],
  ])
    sources[k] = { component: 'aircraftInput', path: [v] };
  const z = 7.94;
  // The panel's outline from the pilot's left over the top: its sides close in toward the hood.
  const brow = [
    [0.451, 2.563],
    [0.425, 2.66],
    [0.38, 2.83],
    [0.345, 2.925],
    [0.29, 2.945],
    [0, 2.95],
    [-0.29, 2.945],
    [-0.345, 2.925],
    [-0.38, 2.83],
    [-0.425, 2.66],
    [-0.451, 2.563],
  ];
  const upright = (points, dz = 0) => points.map(([x, y]) => [x, y, z + dz]);
  sheet(
    d,
    upright([...brow, [-0.451, 2.3], [-0.115, 2.3], [0.115, 2.3], [0.451, 2.3]]),
    face,
    [0, 0, -1],
  );
  // The coaming fills the front of the bubble from sill to sill and falls away to its tip. Its
  // crest hides the tip from the eye.
  windscreenHood(
    d,
    canopySections,
    [
      [z, 2.955],
      [8.1, 2.95],
      [8.3, 2.905],
      [8.55, 2.81],
      [8.8, 2.71],
      [9.05, 2.61],
      [9.3, 2.5],
    ],
    cowl,
    { brow: upright(brow.slice(1, -1)), deck: 2.47 },
  );
  // The visor over the displays: about 12 cm deep at the top, wrapping down both sides like
  // blinkers to the side displays' middle, with a padded grey-blue edge on the side wings.
  const hoodT = 0.012,
    visor = [
      { at: [-0.451, 2.563], out: [-0.97, 0.24], depth: 0.045 },
      { at: [-0.425, 2.66], out: [-0.97, 0.24], depth: 0.085 },
      { at: [-0.38, 2.83], out: [-0.96, 0.28], depth: 0.118 },
      { at: [-0.345, 2.925], out: [-0.8, 0.6], depth: 0.126 },
      { at: [-0.29, 2.945], out: [-0.2, 0.98], depth: 0.13 },
      { at: [0, 2.95], out: [0, 1], depth: 0.13 },
    ];
  for (const p of visor.slice(0, -1).reverse())
    visor.push({ at: [-p.at[0], p.at[1]], out: [-p.out[0], p.out[1]], depth: p.depth });
  const ring = visor.map(({ at: [x, y], out: [ox, oy], depth }) => {
    const flare = 0.015 * Math.min(1, depth / 0.1),
      at = (s, dz) => [x + ox * s, y + oy * s, z + dz];
    return {
      out: [ox, oy, 0],
      root: at(0, 0),
      tip: at(flare, -depth),
      rootIn: at(-hoodT, 0),
      tipIn: at(flare - hoodT, -depth),
    };
  });
  for (let j = 0; j < ring.length - 1; j++) {
    const a = ring[j],
      b = ring[j + 1],
      out = a.out.map((v, k) => v + b.out[k]);
    quad(d, a.root, b.root, b.tip, a.tip, cowl, out);
    quad(
      d,
      a.rootIn,
      b.rootIn,
      b.tipIn,
      a.tipIn,
      cowl,
      out.map((v) => -v),
    );
    quad(d, a.tip, b.tip, b.tipIn, a.tipIn, cowl, [0, 0, -1]);
  }
  for (const [end, next] of [
    [ring[0], ring[1]],
    [ring.at(-1), ring.at(-2)],
  ])
    quad(
      d,
      end.root,
      end.tip,
      end.tipIn,
      end.rootIn,
      cowl,
      end.root.map((v, k) => v - next.root[k]),
    );
  for (const wing of [ring.slice(0, 5), ring.slice(-5)])
    outline(
      d,
      wing.map(({ tip, tipIn }) => tip.map((v, k) => (v + tipIn[k]) / 2)),
      0.006,
      hoodEdge,
      false,
    );

  // The tub: leaning walls under a broad flat sill rail, consoles running up to the panel.
  const rails = canopySections
    .filter(([at]) => at <= 9.05 && at >= 6.55)
    .map(([at, w, y]) => [at, w - 0.012, y])
    .reverse();
  const cell = fighterCell(cabin, d, {
    rails,
    floor: 1.88,
    deck: 2.2,
    outer: 0.495,
    foot: 0.48,
    inner: 0.29,
    z: { aft: 6.56, seat: 6.86, console: 7.93, front: 8.5 },
    ledge: {
      wide: (at) => 0.068 - 0.03 * Math.max(0, Math.min(1, (at - 7.5) / 0.5)),
      drop: 0.026,
      lip: 0.075,
    },
    paint: { wall, sill, deck: deckBlack, floor: well, bulkhead: well },
  });
  for (const side of [-1, 1]) {
    for (const zz of [6.85, 7.3])
      sillLug(cell.trim, cell.ledgeAt(side, zz, 0.03), m.metal, black, 0.8);
    // The panel's returns to the walls, and its foot down to the console.
    sheet(
      d,
      [
        [side * 0.3, 2.2],
        [side * 0.494, 2.2],
        [side * 0.494, 2.55],
        [side * 0.526, 2.625],
        [side * 0.53, 2.65],
        [side * 0.42, 2.65],
        [side * 0.44, 2.563],
        [side * 0.44, 2.31],
        [side * 0.3, 2.31],
      ].map(([x, y]) => [x, y, z + 0.004]),
      face,
      [0, 0, -1],
    );
  }
  cell.trim.finish();
  // The deck behind the seat, under the bubble's tail.
  const tail = [6.56, 6.2, 6].map((zz) => sectionAt(canopySections, zz));
  sheet(
    d,
    [
      ...tail.map(([zz, w, y]) => [w - 0.014, y - 0.02, zz]),
      ...tail.map(([zz, w, y]) => [0.014 - w, y - 0.02, zz]).reverse(),
    ],
    deckBlack,
    [0, 1, 0],
  );
  d.box([0.4, 0.1, 0.16], [0, 2.79, 6.42], black);

  // Six colour displays. The middle one is the pilot's moving map, so it is declared first; the
  // standby flight group is on the upper right, communication on the upper left.
  const KEYS = '#c3c8c4',
    screen = (name, at, size, lit, keys, options, { rotation, knob = 0.007 } = {}) => {
      if (!rotation) d.box([size[0], size[1], 0.024], [at[0], at[1], z + 0.002], black);
      return keyedScreen(cabin, `F22-${name}`, {
        at,
        rotation,
        size,
        lit,
        keys: { top: keys[0], bottom: keys[0], left: keys[1], right: keys[1] },
        knobs: [-1, 1].map((s) => [
          (s * (size[0] + lit[0])) / 4,
          (size[1] + lit[1]) / 4 - 0.001,
          knob,
        ]),
        keyColour: KEYS,
        options: { style: 'fighter', ...options },
      });
    };
  const front = z - 0.014;
  screen('PMFD', [0, 2.572, front], [0.258, 0.258], [0.2032, 0.2032], [5, 6], { page: 'hsd' });
  const square = [0.21, 0.21],
    six = [0.1588, 0.1588];
  screen('SMFD-left', [0.238, 2.598, front], square, six, [5, 5], { page: 'pfd' });
  screen('SMFD-right', [-0.238, 2.598, front], square, six, [5, 5], { page: 'radar' });
  screen(
    'UFD-left',
    [0.217, 2.776, front],
    [0.142, 0.116],
    [0.1016, 0.0762],
    [4, 0],
    {
      page: 'text',
      lines: ['COMM 1  251.600', 'COMM 2  131.200', 'NAV  TCN  57X', 'IFF  MODE 4', 'DL  ON'],
    },
    { knob: 0.0055 },
  );
  screen(
    'UFD-right',
    [-0.217, 2.776, front],
    [0.142, 0.116],
    [0.1016, 0.0762],
    [4, 0],
    { page: 'standby' },
    { knob: 0.0055 },
  );
  // The lower display lies back on the pedestal between the knees.
  const lay = 0.36,
    lower = [0, 2.325, 7.885];
  d.add(
    place(
      new T.BoxGeometry(0.226, 0.226, 0.05),
      [lower[0], lower[1], lower[2]],
      [lay, 0, 0],
      [1, 1, 1],
    ).translate(0, -0.03 * Math.sin(lay), 0.03 * Math.cos(lay)),
    black,
  );
  screen(
    'SMFD-lower',
    lower,
    [0.222, 0.222],
    six,
    [5, 5],
    { page: 'engine', engine: 'fighter' },
    {
      rotation: [lay, 0, 0],
    },
  );
  d.box([0.222, 0.36, 0.13], [0, 2.06, 7.94], face);
  controlPanel(cabin, 'F22-pedestal', {
    at: [0, 2.16, 7.8748],
    rotation: [0, 0, 0],
    size: [0.2, 0.1],
    look: CONSOLE,
    rows: ['k:FLOOD k:DISPLAY k:HUD', 't:DAY o:AIR t:DEFOG'],
  });

  // The integrated control panel under the head-up display, at the visor's lip: function keys
  // across the top, the keypad to the left, five option windows with their keys to the right.
  const lean = 0.12;
  d.box([0.24, 0.155, 0.09], [0, 2.829, 7.898], black);
  controlPanel(cabin, 'F22-ICP', {
    at: [0, 2.829, 7.85],
    rotation: [lean, 0, 0],
    size: [0.25, 0.17],
    thick: 0.014,
    density: 0.95,
    look: { ...CONSOLE, face: '#191c1e' },
    draw: () => {
      let art = '';
      ['COM1', 'COM2', 'NAV', 'STPT', 'ALT', 'HUD', 'A/P', 'IFF', 'OTHR'].forEach((label, i) => {
        art += keyArt(-100 + i * 25, -67, 18, 14, label);
      });
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'ENT'].forEach((label, i) => {
        art += keyArt(-97 + (i % 3) * 25, -36 + Math.floor(i / 3) * 28, 19, 19, label, {
          size: label.length > 1 ? 7 : 11,
        });
      });
      ['251.600', '131.200', 'TCN  57X', 'STPT  03', 'AP  OFF'].forEach((label, i) => {
        const y = -38 + i * 22.5;
        art += artDisc(7.4, '#07090a', -17, y) + artDisc(6.2, '#cfd3ce', -17, y);
        art += artBox(40, y, 88, 16, '#2c3234') + artBox(40, y, 84, 12.5, '#0c2013');
        art += artText(label, 40, y, 8.4, { fill: '#7fe08e' });
        art += keyArt(102, y, 14, 13);
      });
      return art + artLine([-30, 76], [82, 76], 1, '#3a4144');
    },
  });
  // Warning and caution lights, unlit, hang under the visor on both sides of it.
  for (const [side, label] of [
    [1, 'c:MASTER_WARN/#7a2a24'],
    [-1, 'c:MASTER_CAUT/#7d5a22'],
  ]) {
    d.box([0.066, 0.03, 0.06], [side * 0.178, 2.893, 7.905], black);
    controlPanel(cabin, `F22-master-${side}`, {
      at: [side * 0.178, 2.893, 7.875],
      rotation: [lean, 0, 0],
      size: [0.064, 0.03],
      look: { ...CONSOLE, face: '#4a5154' },
      rows: [label],
      screws: false,
    });
  }
  // Under the side displays: gear and stores on the left, brakes and lighting on the right.
  const unit = (name, x, w, options) =>
    controlPanel(cabin, `F22-${name}`, {
      at: [x, 2.396, z - 0.001],
      rotation: [0, 0, 0],
      size: [w, 0.164],
      look: CONSOLE,
      ...options,
    });
  unit('gear-panel', 0.366, 0.15, {
    rows: [],
    draw: () =>
      artText('GEAR', 48, 50, 5, { fill: CONSOLE.ink }) +
      artBox(48, 62, 14, 14, '#0b0d0e') +
      artLine([-30, 50], [18, 50], 0.8, CONSOLE.ink),
  });
  unit('stores-panel', 0.208, 0.156, {
    rows: ['h:EMERG_JETT x', { row: 'x', h: 0.12 }, 't:MASTER_ARM t:BAY_DOOR'],
  });
  unit('light-panel', -0.208, 0.156, {
    rows: ['k:CONSOLE k:PANEL k:FORM', 't:POS K:STROBE t:AAR'],
  });
  unit('brake-panel', -0.366, 0.15, { rows: [{ row: 'x', h: 1.5 }, 't:HOOK b:TEST'] });

  // Consoles, forward to aft. The three starting switches, in reach ahead of the throttles, and
  // everything the simulation works are stations (end of this function).
  const bank = (side, list) =>
    consolePanels(
      cabin,
      `F22-console-${side > 0 ? 'left' : 'right'}`,
      { x: side * 0.392, y: 2.2, front: 7.925, width: 0.196, look: CONSOLE },
      list,
    );
  bank(1, [
    [
      0.21,
      {
        title: 'ENGINE START',
        rows: [
          { row: 'x', h: 2 },
          { row: 'k:FUEL_XFER c:APU_ON/green k:AAR', h: 1.2 },
        ],
      },
    ],
    [0.33, { rows: [], draw: throttleSlots([-26, 38], 200) }],
    [0.15, { title: 'COMM', rows: ['k:COM_1 k:COM_2 k:ICS', 't:XMT K:CRYPTO t:GUARD'] }],
    [0.14, { title: 'FLT CTRL', rows: ['b:RESET k:TRIM g:GAIN'] }],
    [0.12, { title: 'ANTI-G', rows: ['b:TEST o:HOSE t:FLOW'] }],
    [0.11, { rows: [] }],
  ]);
  bank(-1, [
    [0.19, { title: 'ENVIRONMENT', rows: ['K:CABIN k:TEMP K:AIR', 't:DEFOG t:BLEED g:RAM'] }],
    [0.33, { rows: [] }],
    [0.27, { rows: [] }],
    [0.15, { title: 'OXYGEN', rows: ['K:SUPPLY d:PRESS t:FLOW'] }],
    [0.12, { title: 'ELEC', rows: ['t:BATT t:GEN_1 t:GEN_2'] }],
  ]);
  // The arm rest behind the side stick.
  d.add(place(roundedBox([0.1, 0.045, 0.25], 0.016), [-0.392, 2.228, 7.27]), deckBlack);
  // On the walls: breakers, an air outlet each side, and plain access covers.
  for (const side of [-1, 1]) {
    const on = (name, zz, y, options) =>
      wallPanel(cabin, `F22-wall-${name}-${side}`, side, cell.wallAt(side, zz, y), {
        look: { ...CONSOLE, face: '#2b3033', edge: '#23282b' },
        ...options,
      });
    on('vent', 7.76, 2.38, { size: [0.13, 0.13], rows: ['o:AIR'] });
    on('forward', 7.54, 2.38, { size: [0.26, 0.2], rows: [] });
    on(
      'breakers',
      7.19,
      2.38,
      side > 0
        ? { size: [0.36, 0.2], draw: breakers(12, 6) }
        : { size: [0.36, 0.2], title: 'STOWAGE', rows: [] },
    );
  }

  // The head-up display: one tombstone-shaped glass in a heavy black frame (USAF and DVIDS
  // head-on and side views; no seat photo found, so its size is a judgement). Its foot is sunk
  // in the coaming between the warning lights.
  const hud = group(cabin, 'F22-HUD', [0, 2.9029, 7.98]);
  hud.rotation.x = -0.12;
  const ud = detailKit(hud, hud.name);
  const hc = [
    [-0.1242, 0, 0],
    [-0.144, 0.19, 0],
    [-0.1152, 0.217, 0],
    [-0.0864, 0.226, 0],
    [-0.0576, 0.2312, 0],
    [-0.0288, 0.2341, 0],
    [0.0, 0.235, 0],
    [0.0288, 0.2341, 0],
    [0.0576, 0.2312, 0],
    [0.0864, 0.226, 0],
    [0.1152, 0.217, 0],
    [0.144, 0.19, 0],
    [0.1242, 0, 0],
  ].map(([x, y, dz]) => [x * 1.1, y * 1.1, dz]);
  sheet(ud, hc, m.glass, [0, 0, -1]);
  outline(ud, hc, 0.0055, black);
  const hudOutline = [hud, hc];
  ud.box([0.3, 0.05, 0.18], [0, 0.012, 0.05], black);
  ud.finish();

  // ACES II: grey-green cushions in a black seat, the yellow handles beside the thighs.
  const seatAt = [0, 2.26, 7.22],
    sg = group(cabin, 'F22-ACES-II', seatAt),
    sd = detailKit(sg, sg.name);
  crewSeat(sd, 'aces', {
    floor: seatAt[1] - 1.88,
    palette: {
      cushion: mat('F22-seat', '#4a5047', { roughness: 0.94 }),
      shell: mat('F22-seat-shell', '#2a2e31', { roughness: 0.75 }),
      strap: mat('F22-harness', '#757a68', { roughness: 0.95 }),
    },
  });
  sd.finish();
  const stick = group(cabin, 'F22-stick', [-0.392, 2.23, 7.52]),
    st = detailKit(stick, stick.name);
  f22StickGeometry(st);
  st.finish();
  // The side stick's raised block on the right console.
  d.add(place(roundedBox([0.1, 0.03, 0.13], 0.008), [-0.392, 2.215, 7.525]), black);
  bindings.push(
    { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.08 },
    { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.08 },
  );
  for (let j = 0; j < 2; j++) {
    const g = group(cabin, `F22-throttle-${j}`, [0.354 + j * 0.064, 2.2, 7.53]),
      gd = detailKit(g, g.name);
    // Twin throttles side by side: the outboard (left engine) grip carries the switches.
    f22ThrottleGeometry(gd, j === 1);
    gd.finish();
    bindings.push({
      node: g.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: 0.6,
      offset: -0.3,
    });
  }
  for (const side of [-1, 1]) {
    const g = group(cabin, `F22-pedal-${side}`, [side * 0.198, 2, 7.98]),
      gd = detailKit(g, g.name);
    pedalGeometry(gd, { style: 'fighter', side, drop: 0.07 });
    gd.finish();
    bindings.push({
      node: g.name,
      source: 'yawInput',
      property: 'position',
      axis: 'z',
      scale: -side * 0.06,
    });
  }
  const lamp = group(cabin, 'F22-gear-lamp', [0.318, 2.334, z - 0.008]),
    ld = detailKit(lamp, lamp.name);
  ld.box([0.011, 0.011, 0.004], [0, 0, 0], d.green);
  ld.finish();
  bindings.push({
    node: lamp.name,
    source: 'gearDown',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  d.finish();
  // Where the real controls are (NMUSAF cockpit photograph, USAF YF-22/F-22 cockpit releases):
  // the gear handle at the lower left beside its lamp, the flap override next to it, the parking
  // brake handle at the lower right, the speed brake on the outboard throttle grip, the APU and
  // engine switches on the left console, the canopy switch on the right sill rail.
  const top = [Math.PI / 2, 0, 0],
    start = (x) => [x, 2.1945 + 0.01, 7.84],
    [cx, cy, cz] = cell.ledgeAt(-1, 7.6, 0),
    stations = [
      {
        action: 'gear',
        style: 'jet',
        at: [0.378, 2.392, z - 0.006],
        label: 'LDG GEAR',
        labelAt: [0, 0.05, -0.002],
      },
      {
        action: 'flaps',
        style: 'toggle',
        scale: 1.2,
        at: [0.17, 2.432, z - 0.006],
        label: 'FLAPS',
        labelAt: [0, 0.024, -0.002],
      },
      {
        action: 'brake',
        style: 'loop',
        at: [-0.366, 2.432, z - 0.006],
        label: 'PARK BRK',
        labelAt: [0, 0.034, -0.002],
      },
      {
        action: 'speedBrake',
        style: 'slider',
        parent: 'F22-throttle-1',
        at: [0.425, 2.3425, 7.514],
        rotation: [Math.PI / 2, 0, 0],
      },
      {
        action: 'engine',
        style: 'guarded',
        at: start(0.335),
        rotation: top,
        label: 'APU',
        labelAt: [0, 0.04, -0.002],
      },
      {
        action: 'engine',
        engine: 1,
        style: 'guarded',
        at: start(0.392),
        rotation: top,
        label: 'R ENG',
        labelAt: [0, 0.04, -0.002],
      },
      {
        action: 'engine',
        engine: 0,
        style: 'guarded',
        at: start(0.449),
        rotation: top,
        label: 'L ENG',
        labelAt: [0, 0.04, -0.002],
      },
      {
        action: 'canopy',
        style: 'paddle',
        at: [cx, cy - 0.04, cz],
        rotation: [0, -Math.PI / 2, 0],
        label: 'CANOPY',
        labelAt: [0.045, 0, -0.002],
      },
    ];
  return {
    nodes: ['cockpit'],
    sources,
    derived,
    bindings,
    stations,
    hud: hudSpec(...hudOutline, { profile: 'us-gen5', field: [30, 25], center: -4.3 }),
  };
}

/** F-22 side-stick: a squared pistol grip, raked forward, whose head overhangs the trigger; the
 * trim hat and weapon buttons on top, the thumb switches on the inboard (+X) flank. */
function f22StickGeometry(d) {
  const P = partPalette();
  d.add(
    lathe(
      [
        [0, -0.008],
        [0.032, -0.008],
        [0.032, 0.002],
        [0.028, 0.006],
        [0, 0.006],
      ],
      18,
    ),
    P.steel,
  );
  d.add(
    lathe(
      [
        [0, 0.004],
        [0.025, 0.004],
        [0.023, 0.015],
        [0.018, 0.022],
        [0.017, 0.03],
        [0.013, 0.038],
        [0, 0.038],
      ],
      18,
      28,
    ),
    P.tread,
  );
  const mount = (g) => place(g, [0, 0.034, 0], [0.16, 0, -0.06]);
  const rows = [
    [0, 0.004, 0.016, 0.02, 2.8],
    [0.03, 0.006, 0.019, 0.025, 2.8],
    [0.07, 0.008, 0.0195, 0.026, 2.8],
    [0.1, 0.008, 0.019, 0.025, 2.8],
    [0.118, 0.014, 0.021, 0.031, 3],
    [0.134, 0.018, 0.02, 0.031, 3],
    [0.142, 0.018, 0.013, 0.022, 2.6],
  ];
  d.add(
    mount(loftUp(rows.map(([y, cz, rx, rz, p]) => ({ y, points: contour(0, cz, rx, rz, 18, p) })))),
    P.grip,
  );
  d.add(
    mount(
      place(new T.SphereGeometry(0.017, 14, 10), [-0.012, 0.055, -0.006], [0, 0, 0], [0.7, 1.4, 1]),
    ),
    P.grip,
  );
  d.add(
    mount(
      tube(
        [
          [0, 0.098, 0.03],
          [0, 0.088, 0.042],
          [0, 0.074, 0.038],
        ],
        0.0055,
        10,
      ),
    ),
    P.black,
  );
  d.add(
    mount(place(new T.CylinderGeometry(0.006, 0.006, 0.007, 14), [0.004, 0.144, 0.012])),
    P.black,
  );
  d.add(
    mount(place(new T.SphereGeometry(0.004, 10, 6), [0.004, 0.148, 0.012], [0, 0, 0], [1, 0.6, 1])),
    P.black,
  );
  d.add(
    mount(
      place(new T.CylinderGeometry(0.0045, 0.0045, 0.005, 12), [-0.007, 0.142, 0.03], [0.45, 0, 0]),
    ),
    P.red,
  );
  d.add(mount(place(roundedBox([0.006, 0.012, 0.012], 0.002), [0.021, 0.12, 0.002])), P.black);
  d.add(
    mount(place(roundedBox([0.012, 0.01, 0.008], 0.002), [0, 0.03, 0.028], [0.3, 0, 0])),
    P.black,
  );
}
/** F-22 throttle grip on a flat lever: a tall rounded grip leaning aft at the top. The outboard
 * grip carries the speed brake, radio and cursor switches on its outboard flank and top. */
function f22ThrottleGeometry(d, outboard) {
  const P = partPalette();
  d.add(place(roundedBox([0.012, 0.075, 0.022], 0.003), [0, 0.037, 0]), P.alloy);
  const rows = [
    [0.07, 0, 0, 0.018, 0.028],
    [0.085, 0.002, -0.004, 0.024, 0.038],
    [0.11, 0.004, -0.01, 0.026, 0.043],
    [0.13, 0.004, -0.016, 0.023, 0.04],
    [0.142, 0.003, -0.018, 0.015, 0.028],
  ];
  d.add(
    loftUp(rows.map(([y, cx, cz, rx, rz]) => ({ y, points: contour(cx, cz, rx, rz, 16, 2.7) }))),
    P.grip,
  );
  if (outboard) {
    for (const [x, y, z] of [
      [0.03, 0.12, -0.03],
      [0.03, 0.12, 0.004],
    ])
      d.add(place(roundedBox([0.009, 0.01, 0.01], 0.002), [x, y, z]), P.black);
    d.add(
      place(
        new T.CylinderGeometry(0.005, 0.005, 0.007, 14),
        [0.03, 0.1, -0.035],
        [0, 0, Math.PI / 2],
      ),
      P.black,
    );
  } else d.add(place(roundedBox([0.008, 0.03, 0.008], 0.002), [0, 0.1, 0.028]), P.black);
}
