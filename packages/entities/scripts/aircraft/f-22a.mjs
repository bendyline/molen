/** F-22A clean airframe. USAF three-view, Lockheed dimensions, NMUSAF EMD cockpit.
 * +Z forward, +X pilot left; ground datum. References and limits are in reference-review.json.
 */

import { cockpitText } from './cockpit-lettering.mjs';
import {
  bar,
  contour,
  lathe,
  loftUp,
  partPalette,
  pedalGeometry,
  place,
  roundedBox,
  tube,
} from './cockpit-parts.mjs';
import { hudSpec } from './hud-combiner.mjs';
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
import { mfdPage } from './mfd-page.mjs';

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
  // Chine-edged forebody: separate upper and lower facets rather than a round tube.
  const fore = [
    [11.85, 0.007, 1.65, 1.67, 1.66],
    [11.2, 0.28, 1.45, 1.91, 1.65],
    [10.3, 0.49, 1.3, 2.17, 1.7],
    [9.4, 0.63, 1.18, 2.44, 1.72],
    [9.0, 0.68, 1.16, 2.53, 1.73],
    [8.1, 0.72, 1.14, 2.6, 1.75],
    [7.2, 0.75, 1.11, 2.68, 1.78],
    [6.0, 0.78, 1.08, 2.78, 1.84],
    [5.5, 0.85, 1.08, 2.79, 1.9],
  ];
  const stations = [...new Set([...fore, ...canopySections].map(([z]) => z))].sort((a, b) => b - a);
  const rings = stations
    .map((z) => sectionAt(fore, z))
    .map(([z, w, b, t, c]) => {
      // Facet offsets shrink with the section so the radome closes to a point instead of
      // ending in a 0.26 m vertical blade.
      const k = Math.min(1, w / 0.6);
      return {
        z,
        points: [
          [0, t],
          [w * 0.7, t - 0.08 * k],
          [w * 0.96, c + 0.19 * k],
          [w, c],
          [w * 0.7, b + 0.08 * k],
          [0, b],
          [-w * 0.7, b + 0.08 * k],
          [-w, c],
          [-w * 0.96, c + 0.19 * k],
          [-w * 0.7, t - 0.08 * k],
        ],
      };
    });
  const opening = (i) => rings[i].z <= 9.45 && rings[i + 1].z >= 5.95;
  loft(d, rings, paint, { skip: (i, j) => opening(i) && (j === 0 || j === 9) });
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
        q = side === 1 ? 1 : 9;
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
  ].map(([z, w, b, t, wu, wl]) => ({
    z,
    points: [
      [0, t - 0.09],
      [0.7, t - 0.01],
      [1.17, t],
      [1.58, t - 0.12],
      [w, 2.11],
      [wu, 2.0],
      [wl, b + 0.1],
      [1.12, b],
      [0, b],
      [-1.12, b],
      [-wl, b + 0.1],
      [-wu, 2.0],
      [-w, 2.11],
      [-1.58, t - 0.12],
      [-1.17, t],
      [-0.7, t - 0.01],
    ],
  }));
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
    // The duct turns outboard away from the forebody so no painted skin shows inside it.
    const rear = mouth.map(([x, y, z], j) => [
      j === 0 || j === 3 ? x + side * 0.25 : x * 0.98,
      y + 0.04,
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
    sheet(d, [back[3], back[4], [side * 1.91, 2.11, 6.12]], paint, [0, 0, 1]);
    // Close the lip to the canted body side and under the duct floor.
    sheet(
      d,
      [
        mouth[1],
        [side * 1.91, 2.11, 6.12],
        [side * 1.8, 2.0, 6.12],
        [side * 1.3, 1.18, 6.12],
        mouth[2],
      ],
      paint,
      [0, 0, 1],
    );
    quad(
      d,
      [side * 0.45, 1.06, 6.72],
      [side * 1.3, 1.06, 6.16],
      [side * 1.12, 1.06, 6.12],
      [side * 0.45, 1.06, 6.12],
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
      const pts = r.points.slice(0, 5);
      let j = pts.findIndex((p, k) => k < 4 && Math.abs(x) >= p[0] && Math.abs(x) <= pts[k + 1][0]);
      if (j < 0) j = 3;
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
      const [, width, , top, chine] = sectionAt(fore, z);
      const t = (top - 0.08 - y) / (top - 0.08 - chine - 0.19);
      return width * (0.7 + 0.26 * t);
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
  const {
    stations: controlStations,
    hud,
    ...interior
  } = f22Cockpit(root, { paint, metal, glass }, fore);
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

function f22Cockpit(root, m, fore) {
  const cabin = group(root, 'cockpit'),
    dashboard = group(cabin, 'F22-instrument-panel', [0, -0.11, -0.18]),
    d = detailKit(dashboard, 'F22-panel-detail'),
    ins = instrumentGeometry(dashboard, 'F22'),
    { bindings, derived, ink, black, amber } = ins;
  // Keep the instruments square and their animated children together. The wider,
  // nearer fascia fills the pilot's lower view while remaining inside the canopy.
  dashboard.scale.set(1.1, 1.1, 1);
  const panel = mat('F22-panel', '#434c50', { side: T.DoubleSide }),
    button = mat('F22-key', '#788385'),
    green = mat('F22-display', '#79d792', { emissive: '#265b36', emissiveIntensity: 0.65 }),
    seat = mat('F22-seat', '#5d6659'),
    belt = mat('F22-harness', '#939985');
  const sources = Object.fromEntries(
    [
      'airspeed',
      'pitch',
      'roll',
      'yaw',
      'verticalSpeed',
      'gearPosition',
      'flapPosition',
      'loadFactor',
    ].map((k) => [
      { airspeed: 'trueAirspeed', gearPosition: 'gear' }[k] ?? k,
      { component: 'aircraftState', path: [k] },
    ]),
  );
  sources.altitude = { component: 'transform', path: ['pos', 1] };
  for (const [k, v] of [
    ['pitchInput', 'pitch'],
    ['rollInput', 'roll'],
    ['yawInput', 'yaw'],
    ['power', 'power'],
  ])
    sources[k] = { component: 'aircraftInput', path: [v] };
  Object.assign(derived, {
    knots: { op: 'multiply', args: ['trueAirspeed', 1.9438444924406] },
    feet: { op: 'multiply', args: ['altitude', 3.2808398950131] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 196.85039370079] },
    headingRaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['headingRaw', Math.PI * 2] },
    gearDown: { op: 'greater', args: ['gear', 0.999] },
    gearExposed: { op: 'greater', args: ['gear', 0.02] },
  });
  const z = 8.12,
    rect = (x, y, w, h, dz = 0) =>
      [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ].map(([u, v]) => [x + u * w, y + v * h, z + dz]);
  const txt = (t, x, y, h = 0.009, color = ink, dz = -0.028, role = 'panel') =>
    d.text(t, [x, y, z + dz], h, Math.PI, color, role);
  const edge = [
    [-0.41, 2.2],
    [-0.41, 2.43],
    [-0.32, 2.79],
    [0.32, 2.79],
    [0.41, 2.43],
    [0.41, 2.2],
    [0.15, 2.2],
    [0.15, 1.94],
    [-0.15, 1.94],
    [-0.15, 2.2],
  ];
  // Six display housings: 8in center, three 6in neighbors, two upper auxiliary displays.
  sheet(
    d,
    edge.map(([x, y]) => [x, y, z]),
    panel,
    [0, 0, -1],
    [rect(0.225, 2.49, 0.107, 0.077)],
  );
  outline(
    d,
    edge.map(([x, y]) => [x, y, z - 0.004]),
    0.008,
    black,
  );
  for (let j = 0; j < 5; j++) {
    const a = edge[j],
      b = edge[j + 1];
    quad(
      d,
      [...a, z],
      [...b, z],
      [b[0] * 0.82, b[1] - 0.03, z + 0.3],
      [a[0] * 0.82, a[1] - 0.03, z + 0.3],
      black,
      [0, 1, 0],
    );
  }
  const display = (name, x, y, w, h, live = false) => {
    sheet(
      d,
      rect(x, y, w + 0.045, h + 0.045, -0.009),
      black,
      [0, 0, -1],
      live ? [rect(x, y + 0.02, 0.107, 0.077, -0.009)] : [],
    );
    for (const side of [-1, 1])
      for (let j = 0; j < 6; j++) {
        d.box(
          [0.009, 0.012, 0.006],
          [x + side * (w / 2 + 0.012), y - h * 0.38 + j * h * 0.152, z - 0.018],
          button,
        );
        d.box(
          [0.012, 0.009, 0.006],
          [x - w * 0.38 + j * w * 0.152, y + side * (h / 2 + 0.012), z - 0.018],
          button,
        );
      }
    for (const side of [-1, 1])
      d.add(new T.CylinderGeometry(0.006, 0.007, 0.012, 12).rotateX(Math.PI / 2), button, [
        x + side * (w / 2 + 0.013),
        y + h * 0.37,
        z - 0.023,
      ]);
    txt(name, x, y + h * 0.4, 0.007, green);
  };
  display('FLIGHT / SIM', 0.225, 2.47, 0.1524, 0.1524, true);
  ins.horizon('attitude', [0.225, 2.49, z + 0.01], 0.105, 0.075, { blankBackdrop: true });
  txt('TAS', 0.265, 2.417, 0.006, green, undefined, 'display');
  ins.readout('speed', [0.265, 2.405, z - 0.03], 'knots', 3, 0.009, green);
  txt('GEO FT', 0.185, 2.417, 0.006, green, undefined, 'display');
  ins.readout('altitude', [0.185, 2.405, z - 0.03], 'feet', 5, 0.008, green, true, true);
  display('PMFD', 0, 2.44, 0.2032, 0.2032);
  // Blank tactical and sensor formats: neither picture is simulated.
  mfdPage(d, [0, 2.44, z - 0.011], 0.2032 * 0.82, 0.2032 * 0.82, 'tactical');
  display('SMFD', -0.225, 2.47, 0.1524, 0.1524);
  mfdPage(d, [-0.225, 2.47, z - 0.011], 0.1524 * 0.82, 0.1524 * 0.82, 'radar');
  display('NAV / SIM', 0, 2.165, 0.1524, 0.1524);
  const hg = group(dashboard, 'F22-heading', [0, 2.165, z - 0.03]),
    hd = detailKit(hg, hg.name);
  for (let j = 0; j < 72; j++) {
    const a = (j * Math.PI) / 36,
      p = (r) => [-Math.sin(a) * r, Math.cos(a) * r, 0];
    hd.rod(p(j % 6 ? 0.047 : 0.043), p(0.05), 0.0006, green);
    if (j % 6 === 0) hd.text(String(j / 2), p(0.032), 0.006, Math.PI, green);
  }
  hd.finish();
  bindings.push({
    node: hg.name,
    source: 'trueHeading',
    property: 'rotation',
    axis: 'z',
    scale: -1,
    period: Math.PI * 2,
  });
  ins.available('heading', 'trueHeading', hg.name);
  txt('TRUE', 0, 2.108, 0.006, green, undefined, 'display');
  d.rod([0, 2.223, z - 0.032], [0, 2.215, z - 0.032], 0.001, ink);
  for (const side of [-1, 1]) {
    display('AUX', side * 0.225, 2.674, 0.1016, 0.0762);
    if (side === 1) {
      txt('FPM', side * 0.225, 2.686, 0.006, green, undefined, 'display');
      ins.readout(
        'vertical-speed',
        [side * 0.225, 2.663, z - 0.03],
        'verticalFpm',
        5,
        0.009,
        green,
        true,
        true,
      );
    } else {
      txt('ENGINE', side * 0.225, 2.684, 0.007);
      txt('--  --', side * 0.225, 2.662, 0.01, amber);
    }
  }
  // Deep glare-shield hood: the photograph's black visor overhangs the panel top by about 12 cm
  // and wraps down both sides to the side displays' middle. Its top stays level with the panel
  // edge, so seen from the eye it sits under the existing over-nose cut line and hides only the
  // panel's top strip, never the HUD or the view ahead. Root on the panel face, 12 mm thick.
  const hoodT = 0.012,
    sideAt = (y) => 0.41 - (0.09 * (y - 2.43)) / 0.36,
    sideOut = [0.36 / Math.hypot(0.09, 0.36), 0.09 / Math.hypot(0.09, 0.36)],
    hoodPath = [
      [2.44, 0.05],
      [2.5, 0.085],
      [2.58, 0.108],
      [2.68, 0.122],
    ].map(([y, depth]) => ({ at: [-sideAt(y), y], out: [-sideOut[0], sideOut[1]], depth }));
  hoodPath.push(
    { at: [-0.32, 2.79], out: [-0.5, 0.87], depth: 0.128 },
    { at: [0, 2.79], out: [0, 1], depth: 0.13 },
  );
  for (const p of hoodPath.slice(0, -1).reverse())
    hoodPath.push({ at: [-p.at[0], p.at[1]], out: [-p.out[0], p.out[1]], depth: p.depth });
  const hoodRing = hoodPath.map(({ at: [x, y], out: [ox, oy], depth }) => {
    const flare = 0.016 * Math.min(1, depth / 0.1),
      at = (s, dz) => [x + ox * s, y + oy * s, z + dz];
    return {
      out: [ox, oy, 0],
      root: at(0, 0),
      tip: at(flare, -depth),
      rootIn: at(-hoodT, 0),
      tipIn: at(flare - hoodT, -depth),
    };
  });
  for (let j = 0; j < hoodRing.length - 1; j++) {
    const a = hoodRing[j],
      b = hoodRing[j + 1],
      out = a.out.map((v, k) => v + b.out[k]);
    quad(d, a.root, b.root, b.tip, a.tip, black, out);
    quad(
      d,
      a.rootIn,
      b.rootIn,
      b.tipIn,
      a.tipIn,
      black,
      out.map((v) => -v),
    );
    quad(d, a.tip, b.tip, b.tipIn, a.tipIn, black, [0, 0, -1]);
  }
  for (const [end, next] of [
    [hoodRing[0], hoodRing[1]],
    [hoodRing.at(-1), hoodRing.at(-2)],
  ])
    quad(
      d,
      end.root,
      end.tip,
      end.tipIn,
      end.rootIn,
      black,
      end.root.map((v, k) => v - next.root[k]),
    );
  // Blue padded edging along the two side wings' lips, as on the photographed hood; the centre
  // lip is hidden behind the HUD and ICP there.
  const hoodEdge = mat('F22-hood-edge', '#23315c');
  for (const wing of [hoodRing.slice(0, 5), hoodRing.slice(-5)])
    outline(
      d,
      wing.map(({ tip, tipIn }) => tip.map((v, k) => (v + tipIn[k]) / 2)),
      0.0065,
      hoodEdge,
      false,
    );
  // Integrated control panel hangs from the hood straight under the HUD, its face at the
  // visor lip, on a black hanger back to the panel (photograph: protruding toward the pilot).
  d.box([0.19, 0.11, 0.076], [0, 2.72, z - 0.037], black);
  const icp = group(dashboard, 'F22-ICP', [0, 2.7, z - 0.1]),
    cd = detailKit(icp, icp.name);
  beveledBox(cd, [0.235, 0.155, 0.055], [0, 0, 0], black, 0.008);
  for (let j = 0; j < 9; j++)
    cd.box([0.017, 0.013, 0.006], [-0.096 + j * 0.024, 0.058, -0.031], button);
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 3; col++) {
      const x = 0.077 - col * 0.024,
        y = 0.025 - row * 0.025;
      cd.box([0.019, 0.019, 0.006], [x, y, -0.031], button);
      cd.text(String((row * 3 + col + 1) % 10), [x, y, -0.036], 0.009, Math.PI, ink);
    }
  for (let j = 0; j < 5; j++) {
    cd.box([0.078, 0.011, 0.004], [-0.047, 0.034 - j * 0.021, -0.031], panel);
    cd.text('----', [-0.047, 0.034 - j * 0.021, -0.035], 0.007, Math.PI, green);
    cd.add(new T.CylinderGeometry(0.005, 0.005, 0.006, 8).rotateX(Math.PI / 2), button, [
      0.005,
      0.034 - j * 0.021,
      -0.034,
    ]);
  }
  cd.finish();
  // Warning and caution light boxes hang from the hood underside beside the ICP.
  for (const side of [-1, 1]) {
    d.box([0.061, 0.032, 0.1], [side * 0.18, 2.7615, z - 0.05], black);
    txt(side === 1 ? 'WARN' : 'CAUT', side * 0.18, 2.7615, 0.007, amber, -0.1015);
  }
  // HUD optical combiner: geometry only; the client draws the flight symbology (visual.hud).
  // The mount sits 0.097 m lower (0.088 in the 1.1-scaled dashboard), so the view over the nose
  // stays clear down to the panel; the taller combiner still crosses the horizon line, its top
  // under the canopy.
  const hud = group(dashboard, 'F22-HUD', [0, 2.739, 8.3]);
  beveledBox(d, [0.27, 0.04, 0.22], [0, 2.722, 8.26], black, 0.008);
  hud.rotation.x = -0.12;
  const ud = detailKit(hud, hud.name);
  // One glass in a heavy black frame, its top arched like a tombstone over near-vertical sides
  // (USAF and DVIDS head-on and side views; no seat photo found, so its size is a judgement).
  // About 22.5° across and 18° high from the eye (a 30° by 25° field); a taller arch showed through
  // the canopy from outside. The foot stays inside the WARN and CAUT boxes either side.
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
  ];
  sheet(ud, hc, m.glass, [0, 0, -1]);
  outline(ud, hc, 0.005, black);
  const hudOutline = [hud, hc];
  ud.box([0.27, 0.03, 0.18], [0, -0.015, 0.05], black);
  ud.finish();
  // Floor, side ledges and ACES-II inspired seat preserve actual depth around the panel.
  const tub = detailKit(cabin, 'F22-cockpit-tub');
  tub.box([1.04, 0.05, 2.15], [0, 1.855, 7.475], panel);
  const wallSections = [6.4, 6.55, 7.2, 7.9, 8.55, 9.05].map((z) => sectionAt(canopySections, z));
  for (const side of [-1, 1]) {
    const wall = wallSections.map(([z, width, base]) => {
      const [, bodyWidth, , top] = sectionAt(fore, z);
      return [
        [side * (width - 0.025), base - 0.012, z],
        [side * (bodyWidth * 0.7 - 0.025), top - 0.1, z],
        [side * Math.min(0.52, width + 0.15), 2.37, z],
        [side * 0.51, 1.88, z],
      ];
    });
    for (let i = 0; i < wall.length - 1; i++) {
      for (let j = 0; j < wall[i].length - 1; j++)
        quad(tub, wall[i][j], wall[i + 1][j], wall[i + 1][j + 1], wall[i][j + 1], panel, [
          -side,
          0,
          0,
        ]);
      const [za, wa, ya] = wallSections[i],
        [zb, wb, yb] = wallSections[i + 1];
      quad(
        tub,
        wall[i][0],
        wall[i + 1][0],
        // The strip ends just inside the glazing's base edge, under the painted rail; reaching
        // the base itself it showed from outside as a dark dashed line along the sill.
        [side * (wb - 0.008), yb + 0.002, zb],
        [side * (wa - 0.008), ya + 0.002, za],
        black,
        [0, 1, 0],
      );
    }
    // Thin inner sill rail: a 25 mm tube here broke out through the painted canopy-base bridge
    // and read from outside as a dark dashed line under the glazing.
    outline(
      tub,
      wall.map(([[x, y, z]]) => [x - side * 0.006, y - 0.006, z]),
      0.01,
      black,
      false,
    );
    for (const row of wall.slice(1, -1)) {
      outline(tub, row, 0.01, panel, false);
      tub.add(new T.SphereGeometry(0.004, 8, 4), m.metal, [
        row[0][0] - side * 0.008,
        row[0][1] - 0.035,
        row[0][2],
      ]);
    }
  }
  for (const [z, top, halfWidth, normal] of [
    [6.4, 2.738, 0.3275, 1],
    [8.55, 2.558, 0.445, -1],
  ])
    sheet(
      tub,
      [
        [-0.51, 1.88, z],
        [0.51, 1.88, z],
        [0.52, 2.37, z],
        [halfWidth, top, z],
        [0, top, z],
        [-halfWidth, top, z],
        [-0.52, 2.37, z],
      ],
      panel,
      [0, 0, normal],
    );
  // Wrapped glare shield reaches the forward canopy sill, covering the exterior
  // forebody from the pilot's view. Its narrow nose stays below the sightline.
  const cowl = [
    {
      z: 8.23,
      points: [
        [-0.295, 2.926],
        [0, 2.926],
        [0.295, 2.926],
      ],
    },
    {
      z: 8.55,
      points: [
        [-0.445, 2.56],
        [0, 2.79],
        [0.445, 2.56],
      ],
    },
    {
      z: 9.05,
      points: [
        [-0.295, 2.51],
        [0, 2.57],
        [0.295, 2.51],
      ],
    },
    {
      z: 9.45,
      points: [
        [0, 2.425],
        [0, 2.425],
        [0, 2.425],
      ],
    },
  ];
  for (let i = 0; i < cowl.length - 1; i++)
    for (let j = 0; j < 2; j++)
      quad(
        tub,
        [...cowl[i].points[j], cowl[i].z],
        [...cowl[i + 1].points[j], cowl[i + 1].z],
        [...cowl[i + 1].points[j + 1], cowl[i + 1].z],
        [...cowl[i].points[j + 1], cowl[i].z],
        black,
        [0, 1, 0],
      );
  for (const side of [-1, 1]) {
    const cheek = [
      [side * 0.352, 2.959, 7.936],
      [side * 0.451, 2.563, 7.936],
      [side * 0.535, 2.618, 7.9],
      [side * 0.445, 2.56, 8.55],
      [side * 0.295, 2.926, 8.23],
    ];
    sheet(tub, cheek, black, [-side, 1, -1]);
    outline(tub, cheek.slice(0, 3), 0.018, panel, false);
  }
  for (const side of [-1, 1]) {
    tub.box([0.2, 0.14, 1.2], [side * 0.415, 2.13, 7.18], panel);
    const g = group(cabin, `F22-console-${side}`, [side * 0.4, 2.205, 7.18]);
    g.rotation.x = Math.PI / 2;
    const gd = detailKit(g, g.name);
    for (const [j, label] of (side === 1
      ? ['FUEL', 'START', 'ENGINE', 'COMM']
      : ['ECS', 'LIGHT', 'OXY', 'CANOPY']
    ).entries()) {
      const v = 0.45 - j * 0.27;
      gd.box([0.145, 0.23, 0.008], [0, v, 0], black);
      gd.text(label, [0, v + 0.085, -0.008], 0.009, Math.PI, ink);
      // The engine panel and the canopy panel carry stations (end of this function).
      const station = (side === 1 && j === 2) || (side === -1 && j === 3);
      for (const x of [-0.04, 0.04]) {
        gd.add(new T.CylinderGeometry(0.0085, 0.0095, 0.01, 16).rotateX(Math.PI / 2), button, [
          station ? x * 1.4 : x,
          v - 0.06,
          -0.009,
        ]);
        if (!station)
          gd.add(bar([x, v + 0.015, -0.004], [x, v + 0.021, -0.02], 0.0016, 10, 0.0024), m.metal);
      }
    }
    gd.finish();
  }
  tub.box([0.42, 0.26, 0.44], [0, 2, 7.34], black);
  const sg = group(cabin, 'F22-ACES-II', [0, 2.16, 7.18]);
  sg.rotation.x = -0.25;
  const sd = detailKit(sg, sg.name);
  beveledBox(sd, [0.47, 0.12, 0.49], [0, 0, 0.18], seat);
  beveledBox(sd, [0.43, 0.68, 0.13], [0, 0.37, -0.08], seat);
  beveledBox(sd, [0.33, 0.24, 0.19], [0, 0.88, -0.08], black);
  for (const side of [-1, 1]) {
    sd.rod([side * 0.25, -0.12, -0.18], [side * 0.25, 1.03, -0.18], 0.024, m.metal);
    sheet(
      sd,
      [
        [side * 0.08, 0.7, 0.01],
        [side * 0.14, 0.7, 0.01],
        [side * 0.12, 0.099, 0.1],
        [side * 0.06, 0.099, 0.1],
      ],
      belt,
      [0, 0, 1],
    );
    sd.box([0.12, 0.04, 0.2], [side * 0.16, 0.079, 0.16], belt);
  }
  sd.box([0.06, 0.04, 0.025], [0, 0.1, 0.18], m.metal);
  sd.ring(0.043, 0.009, [0, 0.13, 0.41], amber);
  sd.finish();
  const stick = group(cabin, 'F22-stick', [-0.35, 2.23, 7.48]),
    st = detailKit(stick, stick.name);
  f22StickGeometry(st);
  st.finish();
  // The side-stick's raised block on the right console.
  tub.add(place(roundedBox([0.09, 0.03, 0.12], 0.008), [-0.355, 2.215, 7.485]), black);
  bindings.push(
    { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.08 },
    { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.08 },
  );
  for (let j = 0; j < 2; j++) {
    const g = group(cabin, `F22-throttle-${j}`, [0.3 + j * 0.065, 2.22, 7.48]),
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
    const g = group(cabin, `F22-pedal-${side}`, [side * 0.14, 2, 7.95]),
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
  const lamp = group(dashboard, 'F22-gear-lamp', [0.37, 2.3, z - 0.03]),
    ld = detailKit(lamp, lamp.name);
  ld.box([0.012, 0.012, 0.004], [0, 0, 0], green);
  ld.finish();
  bindings.push({
    node: lamp.name,
    source: 'gearDown',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  txt('GEAR', 0.37, 2.28, 0.006);
  // The throttle quadrant: a raised block on the console's inboard edge, a slot per lever.
  tub.add(place(roundedBox([0.125, 0.03, 0.22], 0.008), [0.332, 2.203, 7.48]), black);
  for (let j = 0; j < 2; j++) tub.box([0.01, 0.003, 0.17], [0.3 + j * 0.065, 2.2185, 7.48], panel);
  d.finish();
  tub.finish();
  // Where the real controls are (NMUSAF cockpit photograph, USAF YF-22/F-22 cockpit releases):
  // the gear handle on the left lower panel beside the gear lamp, the flap override beside it,
  // the parking brake handle on the right lower panel, the speed brake on the outboard throttle
  // grip, the APU and engine switches on the left console, the canopy switch aft on the right.
  // The dashboard is scaled 1.1 about its own origin and offset; `panelAt` converts its frame.
  const panelAt = (x, y) => [x * 1.1, y * 1.1 - 0.11, z - 0.18 - 0.002],
    top = [Math.PI / 2, 0, 0],
    plate = (side, j, dx = 0) => [side * 0.4 + dx, 2.209, 7.18 + 0.45 - j * 0.27 + 0.02];
  const stations = [
    {
      action: 'gear',
      style: 'jet',
      scale: 0.8,
      at: panelAt(0.285, 2.3),
      label: 'LDG GEAR',
      labelAt: [0, 0.036, -0.002],
      labelHeight: 0.0065,
    },
    {
      action: 'flaps',
      style: 'toggle',
      scale: 1.2,
      at: panelAt(0.19, 2.31),
      label: 'FLAPS',
      labelAt: [0, -0.034, -0.002],
      labelHeight: 0.0065,
    },
    {
      action: 'brake',
      style: 'loop',
      scale: 0.85,
      at: panelAt(-0.27, 2.3),
      label: 'PARK BRK',
      labelAt: [0, 0.032, -0.002],
      labelHeight: 0.0065,
    },
    {
      action: 'speedBrake',
      style: 'slider',
      parent: 'F22-throttle-1',
      at: [0.372, 2.3625, 7.464],
      rotation: [Math.PI / 2, 0, 0],
    },
    {
      action: 'engine',
      engine: 0,
      style: 'guarded',
      at: plate(1, 2, 0.045),
      rotation: top,
      label: 'L ENG',
      labelAt: [0, 0.03, -0.002],
    },
    {
      action: 'engine',
      engine: 1,
      style: 'guarded',
      at: plate(1, 2),
      rotation: top,
      label: 'R ENG',
      labelAt: [0, 0.03, -0.002],
    },
    {
      action: 'engine',
      style: 'guarded',
      at: plate(1, 2, -0.045),
      rotation: top,
      label: 'APU',
      labelAt: [0, 0.03, -0.002],
    },
    {
      action: 'canopy',
      style: 'paddle',
      scale: 1.3,
      at: plate(-1, 3),
      rotation: top,
      label: 'CANOPY',
      labelAt: [0, 0.035, -0.002],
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
