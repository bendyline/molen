/** F-35A clean CTOL airframe. JPO three-view and cockpit references, reviewed separately.
 * +Z forward, +X pilot left. Public display mock-up guides the panel, not production software.
 */
import { smoothSurface } from '../surface-normals.mjs';
import { cockpitBulkhead, skinSection, wallAt } from './cockpit-fit.mjs';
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

export const f35Frame = () => ({
  heli: false,
  fighter: true,
  large: false,
  radius: 0.62,
  cy: 1.94,
  ry: 0.66,
  cabinZ: 5.7,
  cabinWidth: 0.88,
  eye: [0, 2.91, 5.7],
  panelZ: 6.55,
  floor: 1.72,
});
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
/** Quads between consecutive closed 3D rings of equal length (rings may be non-planar). */
function skin(kit, rings, material) {
  const count = rings[0].length,
    index = [];
  for (let i = 0; i < rings.length - 1; i++)
    for (let j = 0; j < count; j++) {
      const a = i * count + j,
        b = i * count + ((j + 1) % count);
      index.push(a, a + count, b, b, a + count, b + count);
    }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(rings.flat(2), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  kit.add(geometry, material);
}
export function buildF35A(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('F35-gray', '#777f86', { side: T.DoubleSide }),
    edge = mat('F35-edge', '#9ba0a3', { side: T.DoubleSide }),
    dark = mat('F35-seal', '#282e32'),
    metal = mat('F35-alloy', '#9ca4a6', { metalness: 0.7 }),
    nozzle = mat('F35-nozzle', '#6e6f6a', { side: T.DoubleSide, metalness: 0.5, roughness: 0.46 }),
    lining = mat('F35-duct', '#171e23', { side: T.DoubleSide }),
    // Gold ITO-coated canopy: reads as a smoked bronze bubble in every photograph.
    glass = mat('F35-canopy', '#86764a', {
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    }),
    sensor = mat('F35-sensor', '#34515b', { metalness: 0.55, roughness: 0.15 }),
    formation = mat('F35-formation', '#c3cbae', { emissive: '#56703a', emissiveIntensity: 0.25 });
  const d = detailKit(root, 'F35-airframe'),
    bindings = [];
  const mountHinge = (node, axis, direction) => {
    const mount = group(node.parent, `${node.name}-mount`, node.position.toArray());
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
  // Chined nose, hollow cockpit aperture, shoulders rising into the single spine. The section
  // is smooth-shaded with a full, rounded underside below the chine (Komatsu head-on and 3/4
  // photographs), not a faceted diamond; the tip is a small blunt ogive.
  const fore = [
    [9.1, 0.045, 1.71, 1.77, 1.74],
    [8.55, 0.28, 1.45, 1.98, 1.73],
    [7.85, 0.46, 1.25, 2.18, 1.74],
    [7.25, 0.56, 1.17, 2.34, 1.78],
    [6.7, 0.61, 1.14, 2.4, 1.8],
    [5.95, 0.64, 1.12, 2.47, 1.85],
    [5.2, 0.66, 1.1, 2.64, 1.9],
    [4.45, 0.69, 1.07, 2.78, 1.92],
    [3.8, 0.8, 1.02, 2.77, 1.93],
  ].map(([z, w, b, t, c]) => ({
    z,
    points: [
      [0, t],
      [w * 0.68, t - 0.06],
      [w * 0.96, c + 0.15],
      [w, c],
      [w * 0.98, c - (c - b) * 0.42],
      [w * 0.76, b + (c - b) * 0.1],
      [0, b],
      [-w * 0.76, b + (c - b) * 0.1],
      [-w * 0.98, c - (c - b) * 0.42],
      [-w, c],
      [-w * 0.96, c + 0.15],
      [-w * 0.68, t - 0.06],
    ],
  }));
  // Shaded as one continuous curved skin (shoulder and chine turns are about 55-60 deg, above
  // the kit's 40 deg crease), with the chine drawn as a fine edge line.
  const soft = { add: (geometry, material) => d.add(smoothSurface(geometry, 62), material) };
  loft(soft, fore, paint, {
    smooth: true,
    skip: (i, j) => i >= 3 && i < 7 && (j === 0 || j === 11),
  });
  for (const k of [3, 9])
    outline(
      d,
      fore.slice(1).map((r) => [r.points[k][0] * 1.004, r.points[k][1], r.z]),
      0.005,
      edge,
      false,
    );
  const canopy = [
    [7.3, 0.025, 2.33, 2.35],
    [6.9, 0.28, 2.37, 2.73],
    [6.45, 0.43, 2.42, 3.0],
    [5.9, 0.52, 2.48, 3.11],
    [5.35, 0.51, 2.6, 3.09],
    [4.8, 0.39, 2.72, 3.02],
    [4.35, 0.025, 2.78, 2.8],
  ];
  const cr = canopy.map(([z, w, b, t]) => ({
    z,
    points: Array.from({ length: 21 }, (_, j) => [
      Math.cos((j * Math.PI) / 20) * w,
      b + Math.sin((j * Math.PI) / 20) * (t - b),
    ]),
  }));
  loft(d, cr, glass, { caps: false, skip: (_, j) => j === 20 });
  // Internal windshield bow is visible in the USAF photograph. The outer acrylic stays continuous.
  outline(
    d,
    cr[2].points.map(([x, y]) => [x * 0.98, y - 0.012, cr[2].z]),
    0.013,
    dark,
    false,
  );
  for (const j of [0, 20]) {
    outline(
      d,
      cr.map((r) => [...r.points[j], r.z]),
      0.022,
      edge,
      false,
    );
    // The frame's inboard face is the dark canopy seal: from the seat the sill rail reads black,
    // as in the cockpit photographs, not as the gray skin it is outside.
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
  for (const i of [0, 6])
    outline(
      d,
      cr[i].points.map((p) => [...p, cr[i].z]),
      0.018,
      edge,
      false,
    );
  for (const side of [-1, 1]) {
    const rail = [
      [0.025, 2.34],
      [0.36, 2.4],
      [0.52, 2.48],
      [0.49, 2.64],
      [0.09, 2.78],
    ];
    for (let i = 3; i < 7; i++) {
      const a = fore[i],
        b = fore[i + 1],
        q = side === 1 ? 1 : 11;
      quad(
        d,
        [...a.points[q], a.z],
        [...b.points[q], b.z],
        [side * rail[i - 2][0], rail[i - 2][1], b.z],
        [side * rail[i - 3][0], rail[i - 3][1], a.z],
        paint,
        [side, 1, 0],
      );
    }
    for (let i = 0; i < canopy.length - 1; i++)
      for (let j = 0; j < 5; j++) {
        const a = canopy[i],
          b = canopy[i + 1],
          t = j / 5;
        d.add(new T.SphereGeometry(0.003, 5, 3), metal, [
          side * (a[1] + (b[1] - a[1]) * t),
          a[2] + (b[2] - a[2]) * t + 0.017,
          a[0] + (b[0] - a[0]) * t,
        ]);
      }
  }
  // JPO front elevation: the upper body falls from the spine to the chine over the ducts
  // and bays; the shoulder at 63 % of the half-width sits about 0.36 m below the spine.
  // The spine itself is a rounded dorsal hump about 1 m across (JPO plan view, Komatsu
  // photographs), not a flat deck, and the aft ring rounds into the F135 shroud.
  const shoulderDrop = 0.36;
  // Aft of the wing the real body is a narrow engine tube about 1.5 m across that runs nearly
  // parallel to the nozzle (JPO plan view). A thin shelf at fin-root height carries the fins
  // and the stabilator booms, and under it the belly narrows to a shallow keel that rises into
  // the nozzle (Komatsu rear and low-rear photographs). These rings used to keep a 2.6 m wide
  // round belly to within 0.65 m of the nozzle, which read as a fat bomb shape from behind.
  // Half sections, spine to keel: [x, y] for the spine, two crown points, the shoulder, the
  // shelf edge, the shelf underside, the lower side and the keel.
  const aft = {
    [-3.2]: [
      [0, 2.66],
      [0.3, 2.64],
      [0.6, 2.54],
      [0.98, 2.3],
      [1.56, 2.05],
      [1.2, 1.86],
      [0.86, 1.04],
      [0, 0.93],
    ],
    [-3.75]: [
      [0, 2.57],
      [0.3, 2.55],
      [0.56, 2.46],
      [0.84, 2.27],
      [1.44, 2.06],
      [0.97, 1.9],
      [0.64, 1.24],
      [0, 1.06],
    ],
  };
  const body = [
    [3.7, 1.65, 0.95, 2.87],
    [1.3, 1.85, 0.89, 2.84],
    [-0.7, 1.87, 0.84, 2.79],
    [-2.6, 1.67, 0.78, 2.72],
    [-3.2],
    [-3.75],
    [-4.35, 0.665],
  ].map(([z, w, b, t], i, all) => {
    const c = Math.min(0.5, w * 0.5),
      half = aft[z] ?? [
        [0, t],
        [c * 0.5, t - 0.025],
        [c, t - 0.1],
        [w * 0.63, t - shoulderDrop],
        [w, 2.0],
        [w * 0.82, 1.28],
        [w * 0.61, b + 0.06],
        [0, b],
      ];
    // Last ring: a round collar about the nozzle axis, just outside the shroud, whose
    // saw-toothed trailing edge overlaps the nozzle.
    const collar = (j) => {
      const a = (j * Math.PI) / 7;
      return [Math.sin(a) * w, 1.8 + Math.cos(a) * w];
    };
    const side = i === all.length - 1 ? half.map((_, j) => collar(j)) : half;
    return {
      z,
      points: [
        ...side,
        ...side
          .slice(1, -1)
          .reverse()
          .map(([x, y]) => [-x, y]),
      ],
    };
  });
  loft(d, body, paint, { caps: false });
  const deck = 2.72;
  // Close the collar round the nozzle, leaving the duct open to the liner.
  sheet(
    d,
    body.at(-1).points.map((p) => [...p, -4.35]),
    lining,
    [0, 0, -1],
    [
      Array.from({ length: 30 }, (_, j) => [
        Math.cos((j * Math.PI) / 15) * 0.57,
        1.8 + Math.sin((j * Math.PI) / 15) * 0.57,
        -4.35,
      ]),
    ],
  );
  for (const side of [-1, 1]) {
    // Open raked inlet with an inner diverterless compression bump, no splitter plate.
    // The deck behind the canopy falls away from the dorsal hump toward the inlet ramps.
    sheet(
      d,
      [
        [0, 2.78, 4.45],
        [side * 0.69, deck, 4.45],
        [side * 0.5, 2.77, 3.7],
        [side * 0.25, 2.845, 3.7],
        [0, 2.87, 3.7],
      ],
      paint,
      [0, 1, 0],
    );
    const mouth = [
      [side * 0.69, 2.27, 4.95],
      [side * 1.46, 2.2, 4.62],
      [side * 1.56, 1.27, 4.35],
      [side * 0.77, 1.15, 4.7],
    ];
    const rear = mouth.map(([x, y, z]) => [x * 0.78, 1.7 + (y - 1.7) * 0.8, z - 1.1]);
    for (let j = 0; j < 4; j++)
      quad(d, mouth[j], rear[j], rear[(j + 1) % 4], mouth[(j + 1) % 4], lining, [0, 0, 1]);
    sheet(d, rear, lining, [0, 0, 1]);
    outline(d, mouth, 0.022, edge);
    const bump = [
      {
        z: 6.05,
        points: [
          [side * 0.59, 2.36],
          [side * 0.62, 1.85],
          [side * 0.62, 1.26],
        ],
      },
      {
        z: 5.38,
        points: [
          [side * 0.68, 2.35],
          [side * 0.94, 1.83],
          [side * 0.73, 1.2],
        ],
      },
      {
        z: 4.7,
        points: [
          [side * 0.74, 2.27],
          [side * 0.96, 1.77],
          [side * 0.79, 1.15],
        ],
      },
      {
        z: 4.1,
        points: [
          [side * 0.72, 2.2],
          [side * 0.82, 1.76],
          [side * 0.77, 1.18],
        ],
      },
    ];
    loft(d, bump, paint, { caps: false });
    // The shoulder sheet over the inlet starts on the forebody's own shoulder line. Its forward
    // corner used to stand 0.2 m outboard of the skin beside the canopy, a pointed flap with
    // sky between it and the fuselage.
    quad(
      d,
      [side * (fore[4].points[1][0] - 0.01), fore[4].points[1][1], fore[4].z],
      [side * 0.69, deck, 4.45],
      [side * 1.46, 2.2, 4.62],
      [side * 0.69, 2.27, 4.95],
      paint,
      [0, 1, 0],
    );
    quad(
      d,
      [side * 1.46, 2.2, 4.62],
      [side * 1.65, 2, 3.7],
      [side * 1.353, 1.28, 3.7],
      [side * 1.56, 1.27, 4.35],
      paint,
      [side, 0, 0],
    );
    // A-model root extension runs into the shoulder; no B-model lift-fan doors.
    sheet(
      d,
      [
        [side * 0.69, deck, 4.45],
        [side * 0.5, 2.77, 3.7],
        [side * 1.0395, 2.87 - shoulderDrop, 3.7],
        [side * 1.65, 2.0, 3.7],
        [side * 1.46, 2.2, 4.62],
        [side * 0.69, 2.27, 4.95],
      ],
      paint,
      [0, 1, 0],
    );
    sheet(
      d,
      [
        [side * 1.56, 1.27, 4.35],
        [side * 1.353, 1.28, 3.7],
        [side * 1.0065, 1.01, 3.7],
        [side * 0.77, 1.15, 4.7],
      ],
      paint,
      [0, -1, 0],
    );
    wing(
      d,
      [
        [side * 1.36, 2.0, 4.2, -3.2, 0.1],
        [side * 1.65, 2.0, 4.05, -3.37, 0.075],
        [side * 2.22, 2.0, 1.05, -3.25, 0.06],
      ],
      paint,
    );
    const st = [
      [2.22, 2, 1.05, -3.25, 0.06],
      [5.334, 2.0, -0.93, -2.47, 0.018],
    ];
    const main = st.map(([x, y, a, b, h]) => [
      side * x,
      y,
      a - (a - b) * 0.12,
      b + (a - b) * 0.23,
      h,
    ]);
    wing(d, main, paint);
    const leadZ = st[0][2] - (st[0][2] - st[0][3]) * 0.12,
      pivot = [side * 2.22, 2, leadZ],
      lg = group(root, `F35-leading-${side}`, pivot),
      ld = detailKit(lg, lg.name);
    wing(
      ld,
      st.map(([x, y, a, b, h]) => [
        side * x - pivot[0],
        y - 2,
        a - leadZ,
        a - (a - b) * 0.12 - leadZ,
        h * 0.3,
      ]),
      edge,
    );
    ld.finish();
    mountHinge(
      lg,
      [1, 0, 0],
      [5.334 - 2.22, 0, side * (st[1][2] - (st[1][2] - st[1][3]) * 0.12 - leadZ)],
    );
    bindings.push({
      node: lg.name,
      source: 'flapPosition',
      property: 'rotation',
      axis: 'x',
      scale: 0.16,
    });
    // One trailing flaperon per wing. Hinge direction is retained under either input.
    const tz = st[0][3] + (st[0][2] - st[0][3]) * 0.23,
      tg = group(root, `F35-flaperon-${side}`, [side * 2.22, 2, tz]),
      td = detailKit(tg, tg.name);
    wing(
      td,
      st.map(([x, y, a, b, h]) => [
        side * (x - 2.22),
        y - 2,
        b + (a - b) * 0.23 - tz,
        b - tz,
        h * 0.3,
      ]),
      edge,
    );
    td.finish();
    mountHinge(
      tg,
      [1, 0, 0],
      [5.334 - 2.22, 0, side * (st[1][3] + (st[1][2] - st[1][3]) * 0.23 - tz)],
    );
    bindings.push({
      node: tg.name,
      source: side === 1 ? 'flaperonLeft' : 'flaperonRight',
      property: 'rotation',
      axis: 'x',
      scale: 1,
    });
    // Tail boom beside the nozzle carries the stabilator pivot (Komatsu rear photos). It grows
    // out from under the fin-root shelf, stands clear of the shroud, and runs aft past the
    // nozzle exit; its outer edge stays under the fin root back to the fin's trailing edge.
    loft(
      d,
      [
        [-3.1, 1.1, 0.36, 2.06, 1.74],
        [-3.9, 1.08, 0.37, 2.045, 1.73],
        [-4.45, 1.05, 0.35, 2.03, 1.74],
        [-4.95, 1.0, 0.25, 2.0, 1.77],
        [-5.45, 0.97, 0.14, 1.975, 1.81],
        [-5.75, 0.96, 0.04, 1.94, 1.88],
      ].map(([z, cx, hw, top, bottom]) => ({
        z,
        // Flattened, square-shouldered section rather than a round pipe.
        points: Array.from({ length: 12 }, (_, j) => {
          const a = (j * Math.PI) / 6,
            s = Math.sin(a),
            c = Math.cos(a);
          return [
            side * (cx + Math.sign(s) * Math.pow(Math.abs(s), 0.6) * hw),
            (top + bottom) / 2 + (Math.sign(c) * Math.pow(Math.abs(c), 0.6) * (top - bottom)) / 2,
          ];
        }),
      })),
      paint,
    );
    const tp = [side * 0.9, 1.94, -4.8],
      tail = group(root, `F35-stabilator-${side}`, tp),
      ad = detailKit(tail, tail.name);
    const ts = [
      [0.9, 1.94, -3.65, -6.567, 0.05],
      [1.65, 1.94, -4.0, -6.36, 0.038],
      [3.429, 1.94, -5.04, -5.93, 0.014],
    ];
    wing(
      ad,
      ts.map(([x, y, a, b, h]) => [side * x - tp[0], y - tp[1], a - tp[2], b - tp[2], h]),
      paint,
    );
    outline(
      ad,
      ts.map(([x, y, a]) => [side * x - tp[0], y - tp[1] + 0.016, a - tp[2]]),
      0.006,
      edge,
      false,
    );
    ad.finish();
    bindings.push({
      node: tail.name,
      source: side === 1 ? 'tailLeft' : 'tailRight',
      property: 'rotation',
      axis: 'x',
      scale: 1,
    });
    const height = (4.38 - 2.18) / Math.cos((19 * Math.PI) / 180),
      fg = group(root, `F35-fin-${side}`, [side * 1.42, 2.18, -2.45]);
    fg.rotation.z = (-side * 19 * Math.PI) / 180;
    const fd = detailKit(fg, fg.name);
    // Airfoil-section fin (about 5 % thick at the root) so it reads edge-on from ahead/behind.
    finSlab(
      fd,
      [
        [-0.08, 0.07, -1.87, 0.06],
        [0.12, -0.05, -1.84, 0.058],
        [height, -1.93, -2.92, 0.018],
      ],
      paint,
    );
    outline(
      fd,
      [
        [0, 0, 0],
        [0, height, -1.93],
        [0, height, -2.92],
      ],
      0.015,
      edge,
      false,
    );
    // Electroluminescent formation-light strip on the fin's outer face, parallel to the leading
    // edge (JPO side view, Komatsu photographs). Fin-local +x is outboard on the left fin.
    fd.rod([side * 0.0375, 0.6, -0.8], [side * 0.033, 1.4, -1.48], 0.009, formation);
    const rg = group(fg, `F35-rudder-${side}`, [0, 0.12, -1.84]),
      rd = detailKit(rg, rg.name);
    finSlab(
      rd,
      [
        [0, 0, -0.5, 0.025],
        [height - 0.12, -1.08, -1.52, 0.01],
      ],
      edge,
      true,
    );
    rd.finish();
    mountHinge(rg, [0, 1, 0], [0, height - 0.12, -1.08]);
    bindings.push({
      node: rg.name,
      source: 'yawInput',
      property: 'rotation',
      axis: 'y',
      scale: 0.35,
    });
    // Exterior operator identifiers are supplied by the selected livery.
    fd.finish();
    d.box(
      [0.045, 0.025, 0.17],
      [side * 5.31, 2.016, -1.22],
      side === 1
        ? mat('F35-red', '#e34439', { emissive: '#b32118', emissiveIntensity: 0.4 })
        : mat('F35-green', '#53bc85', { emissive: '#158d4d', emissiveIntensity: 0.4 }),
    );
  }
  // F135 axisymmetric nozzle, no vectoring: 15 flat outer flaps hinged at a band 0.3 m aft of
  // the body, 1.25 m across at the base and 0.92 m at the exit (JPO plan view; it was 1.36 m),
  // a saw-toothed exit lip and dark flap seams (Komatsu nozzle close-ups). Inside: the liner,
  // the exhaust cone and the afterburner flame holder behind the turbine disc that the
  // articulation pass adds at z -4.33.
  const flaps = 15,
    axisY = 1.8,
    // Flap corners (even) and flap middles (odd) on a flat-sided ring of corner radius r.
    flapRing = (r, z, lip = 0) =>
      Array.from({ length: flaps * 2 }, (_, i) => {
        const a = Math.PI / 2 + ((i - 1) * Math.PI) / flaps,
          rr = i % 2 ? r * Math.cos(Math.PI / (flaps * 2)) : r;
        return [Math.cos(a) * rr, axisY + Math.sin(a) * rr, z + (i % 2 ? -lip : lip)];
      }),
    shroud = [flapRing(0.625, -4.3), flapRing(0.6, -4.62), flapRing(0.462, -5.0, 0.035)],
    liner = shroud.map((ring) =>
      ring.map(([x, y, z]) => [x * 0.93, axisY + (y - axisY) * 0.93, z]),
    );
  skin(d, shroud, nozzle);
  skin(d, liner, lining);
  skin(d, [shroud.at(-1), liner.at(-1)], nozzle);
  sheet(
    d,
    liner[0].map(([x, y]) => [x, y, -4.31]),
    lining,
    [0, 0, -1],
  );
  // Flap seams and the hinge band.
  for (let i = 0; i < flaps * 2; i += 2)
    outline(
      d,
      shroud.map((ring) => {
        const [x, y, z] = ring[i];
        return [x * 1.008, axisY + (y - axisY) * 1.008, z];
      }),
      0.006,
      dark,
      false,
    );
  outline(
    d,
    shroud[1].map(([x, y, z]) => [x * 1.008, axisY + (y - axisY) * 1.008, z]),
    0.006,
    dark,
  );
  // Exhaust cone, afterburner spray bars and flame-holder ring.
  d.add(new T.ConeGeometry(0.17, 0.26, 16, 1, true).rotateX(-Math.PI / 2), lining, [
    0,
    axisY,
    -4.44,
  ]);
  // The spray bars run from inside the cone out through the liner. They stopped 3 cm short of
  // both, so bars and flame-holder ring hung in the jet pipe touching nothing.
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4;
    d.rod(
      [Math.cos(a) * 0.08, axisY + Math.sin(a) * 0.08, -4.42],
      [Math.cos(a) * 0.585, axisY + Math.sin(a) * 0.585, -4.42],
      0.014,
      dark,
    );
  }
  outline(
    d,
    Array.from({ length: 32 }, (_, j) => [
      Math.cos((j * Math.PI) / 16) * 0.34,
      axisY + Math.sin((j * Math.PI) / 16) * 0.34,
      -4.47,
    ]),
    0.022,
    dark,
  );
  // The body's trailing edge overlaps the shroud base in 24 large saw teeth.
  for (let j = 0; j < 24; j++) {
    const a0 = (j * Math.PI) / 12,
      a1 = ((j + 1) * Math.PI) / 12,
      am = (a0 + a1) / 2,
      at = (a, r, z) => [Math.cos(a) * r, axisY + Math.sin(a) * r, z];
    sheet(d, [at(a0, 0.662, -4.35), at(a1, 0.662, -4.35), at(am, 0.617, -4.5)], paint, [
      Math.cos(am),
      Math.sin(am),
      -0.6,
    ]);
  }
  // Faceted EOTS enclosure under the forward nose: optical housing only.
  loft(
    d,
    [
      {
        z: 7.65,
        points: [
          [-0.12, 1.26],
          [0.12, 1.26],
          [0.09, 1.08],
          [-0.09, 1.08],
        ],
      },
      {
        z: 7.16,
        points: [
          [-0.22, 1.18],
          [0.22, 1.18],
          [0.16, 0.99],
          [-0.16, 0.99],
        ],
      },
      {
        z: 6.95,
        points: [
          [-0.17, 1.16],
          [0.17, 1.16],
          [0.12, 1.06],
          [-0.12, 1.06],
        ],
      },
    ],
    sensor,
  );
  // Main legs hang from the fuselage side under the wing root: about 3.7 m track (front photos).
  for (const [name, x, z, r, w, top] of [
    ['left', 1.84, -0.6, 0.37, 0.25, 1.94],
    ['right', -1.84, -0.6, 0.37, 0.25, 1.94],
    ['nose', 0, 5.65, 0.27, 0.18, 1.2],
  ]) {
    const g = group(root, `F35-gear-${name}`, [x, top, z]),
      gd = detailKit(g, g.name);
    gd.rod([0, 0, 0], [0, r - top, 0], name === 'nose' ? 0.045 : 0.065, metal);
    gd.rod([0, -0.1, -0.45], [0, r - top + 0.1, 0], 0.032, metal);
    gd.add(new T.CylinderGeometry(r, r, w, 28).rotateZ(Math.PI / 2), dark, [0, r - top, 0]);
    gd.add(new T.CylinderGeometry(r * 0.58, r * 0.58, w + 0.012, 24).rotateZ(Math.PI / 2), metal, [
      0,
      r - top,
      0,
    ]);
    // Each door hangs from the skin above it: the nose door's top is inside the keel, and the
    // main doors run 3 cm into the wing root (they stopped 2.5 cm under it).
    gd.box(
      name === 'nose' ? [0.025, 0.54, 0.7] : [0.025, 0.6, 0.8],
      [name === 'right' ? -0.2 : 0.2, name === 'nose' ? -0.18 : -0.24, -0.18],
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
  // Selected flush RAM panel edges sit on the actual loft; avoid invented all-over rivet grids.
  const topPoint = (x, z) => {
    let i = body.findIndex((r, j) => j < body.length - 1 && z <= r.z && z >= body[j + 1].z);
    i = Math.max(0, i);
    const a = body[i],
      b = body[i + 1],
      t = Math.max(0, Math.min(1, (a.z - z) / (a.z - b.z)));
    const y = (r) => {
      const pts = r.points.slice(0, 5);
      let k = pts.findIndex((p, j) => j < 4 && Math.abs(x) >= p[0] && Math.abs(x) <= pts[j + 1][0]);
      k = k < 0 ? 3 : k;
      return (
        pts[k][1] +
        ((pts[k + 1][1] - pts[k][1]) * (Math.abs(x) - pts[k][0])) / (pts[k + 1][0] - pts[k][0])
      );
    };
    return [x, y(a) + (y(b) - y(a)) * t + 0.008, z];
  };
  // Half-breadth of the nose flank (the facet from the shoulder down to the chine) at a height.
  const flankX = (y, z) => {
    const i = Math.max(
        0,
        fore.findIndex((r, j) => j < fore.length - 1 && z <= r.z && z >= fore[j + 1].z),
      ),
      t = (fore[i].z - z) / (fore[i].z - fore[i + 1].z),
      [p, q] = [1, 2].map((k) =>
        fore[i].points[k].map((v, n) => v + (fore[i + 1].points[k][n] - v) * t),
      );
    return p[0] + ((q[0] - p[0]) * (p[1] - y)) / (p[1] - q[1]);
  };
  for (const side of [-1, 1]) {
    outline(
      d,
      [
        [side * 0.22, 3.42],
        [side * 0.22, 2.85],
        [side * 0.08, 2.7],
        [side * 0.08, 1.9],
        [side * 0.2, 1.76],
        [side * 0.2, 1.08],
      ].map(([x, z]) => topPoint(x, z)),
      0.004,
      edge,
      false,
    );
    for (const z of [2.2, 0.7, -0.8])
      outline(
        d,
        [
          [-0.2, 0.22],
          [0, 0.32],
          [0.2, 0.22],
          [0.2, -0.22],
          [0, -0.32],
          [-0.2, -0.22],
        ].map(([x, dz]) => topPoint(side * (1.13 + x), z + dz)),
        0.0035,
        edge,
      );
    // The rescue stencil lies on the canted, tapering nose flank: laid back with the facet and
    // turned along the taper, 5 mm proud. Upright at a fixed 0.603 m it stood 6 to 10 cm off
    // the skin and cast its own shadow on it.
    const stencil = d.text(
      'RESCUE',
      [side * (flankX(2.13, 6.68) + 0.005), 2.13, 6.68],
      0.065,
      side * (Math.PI / 2 - Math.atan((flankX(2.13, 6.53) - flankX(2.13, 6.83)) / 0.3)),
      edge,
    );
    stencil.rotation.order = 'YXZ';
    stencil.rotation.x = -Math.atan((flankX(2.1, 6.68) - flankX(2.16, 6.68)) / 0.06);
    outline(
      d,
      [
        [side * 0.62, 2.24, 5.9],
        [side * 0.64, 2.36, 5.75],
        [side * 0.64, 2.24, 5.6],
      ],
      0.005,
      edge,
    );
  }
  // Underside counterpart of topPoint: keel, bay and lower-side points of each body ring,
  // 8 mm below the skin.
  const bottomPoint = (x, z) => {
    let i = body.findIndex((r, j) => j < body.length - 1 && z <= r.z && z >= body[j + 1].z);
    i = Math.max(0, i);
    const a = body[i],
      b = body[i + 1],
      t = Math.max(0, Math.min(1, (a.z - z) / (a.z - b.z))),
      y = (r) => {
        const pts = [r.points[7], r.points[6], r.points[5]],
          k = Math.abs(x) <= pts[1][0] ? 0 : 1;
        return (
          pts[k][1] +
          ((pts[k + 1][1] - pts[k][1]) * (Math.abs(x) - pts[k][0])) / (pts[k + 1][0] - pts[k][0])
        );
      };
    return [x, y(a) + (y(b) - y(a)) * t - 0.008, z];
  };
  const lift = ([x, y, z], dy) => [x, y + dy, z];
  // Two internal weapons bays, each closed by an inner and an outer door whose ends are
  // saw-toothed (JPO side view; Komatsu photographs with the doors open).
  for (const side of [-1, 1]) {
    const saw = (z, from, to, depth) =>
      Array.from({ length: 7 }, (_, k) => [from + ((to - from) * k) / 6, z + (k % 2 ? depth : 0)]);
    outline(
      d,
      [...saw(3.35, 0.12, 0.86, 0.15), ...saw(-0.45, 0.86, 0.12, -0.15)].map(([x, z]) =>
        bottomPoint(side * x, z),
      ),
      0.004,
      edge,
    );
    outline(
      d,
      [
        [0.49, 3.35],
        [0.49, -0.45],
      ].map(([x, z]) => bottomPoint(side * x, z)),
      0.0035,
      edge,
      false,
    );
  }
  // F-35A internal GAU-22/A: a long low fairing on the left shoulder from just behind the
  // intake to the wing root, the port door at its front and gun-gas louvres on its rear (JPO
  // plan and side views; tanker-boom photograph from above).
  const gunRise = (x, z) => {
      const s = Math.max(0, Math.min(1, (3.62 - z) / 0.35, (z - 1.22) / 0.3)),
        u = (x - 1.4) / 0.13;
      return 0.065 * s * Math.max(0, 1 - u * u) - 0.004;
    },
    onGun = (x, z, above = 0) => lift(topPoint(x, z), gunRise(x, z) + above);
  const gun = [3.62, 3.45, 3.1, 2.4, 1.7, 1.38, 1.22].map((z) =>
    Array.from({ length: 7 }, (_, k) => onGun(1.4 + ((k - 3) / 3) * 0.13, z)),
  );
  for (let i = 0; i < gun.length - 1; i++)
    for (let k = 0; k < 6; k++)
      quad(d, gun[i][k], gun[i + 1][k], gun[i + 1][k + 1], gun[i][k + 1], paint, [0, 1, 0]);
  outline(
    d,
    [
      [1.33, 3.52],
      [1.47, 3.52],
      [1.5, 3.36],
      [1.4, 3.26],
      [1.3, 3.36],
    ].map(([x, z]) => onGun(x, z, 0.004)),
    0.004,
    edge,
  );
  for (let k = 0; k < 7; k++) {
    const z = 2.1 - k * 0.1;
    outline(
      d,
      [1.31, 1.35, 1.4, 1.45, 1.49].map((x) => onGun(x, z, 0.003)),
      0.009,
      dark,
      false,
    );
  }
  // Two louvred grille panels on the right shoulder (JPO plan view).
  for (const [front, back] of [
    [3.56, 3.2],
    [2.78, 2.3],
  ]) {
    outline(
      d,
      [
        [-1.42, front],
        [-1.6, front],
        [-1.6, back],
        [-1.42, back],
      ].map(([x, z]) => lift(topPoint(x, z), 0.002)),
      0.004,
      edge,
    );
    for (let z = front - 0.04; z > back + 0.02; z -= 0.055)
      d.rod(lift(topPoint(-1.445, z), 0.001), lift(topPoint(-1.575, z), 0.001), 0.009, dark);
  }
  // AN/AAQ-37 distributed-aperture windows: above the nose and behind the canopy, under the
  // nose and the aft body, and one each side of the nose.
  const das = (points, normal) => sheet(d, points, sensor, normal);
  das(
    [
      [-0.06, 2.236, 7.7],
      [0.06, 2.236, 7.7],
      [0.07, 2.27, 7.56],
      [-0.07, 2.27, 7.56],
    ],
    [0, 1, 0.3],
  );
  das(
    [
      [-0.06, 2.83, 4.1],
      [0.06, 2.83, 4.1],
      [0.06, 2.85, 3.92],
      [-0.06, 2.85, 3.92],
    ],
    [0, 1, 0],
  );
  das(
    [
      [-0.06, 1.126, 6.58],
      [0.06, 1.126, 6.58],
      [0.06, 1.122, 6.42],
      [-0.06, 1.122, 6.42],
    ],
    [0, -1, 0],
  );
  das(
    [
      [-0.07, 0.79, -1.9],
      [0.07, 0.79, -1.9],
      [0.07, 0.787, -2.08],
      [-0.07, 0.787, -2.08],
    ],
    [0, -1, 0],
  );
  for (const side of [-1, 1])
    das(
      [
        [side * 0.6, 1.69, 6.92],
        [side * 0.6, 1.62, 6.99],
        [side * 0.6, 1.55, 6.92],
        [side * 0.6, 1.62, 6.85],
      ],
      [side, 0, 0],
    );
  d.finish();
  const { stations: controlStations, ...interior } = f35Cockpit(root, { metal });
  Object.assign(interior.derived, {
    pitchDeflection: { op: 'multiply', args: ['pitchInput', 0.32] },
    rollDeflection: { op: 'multiply', args: ['rollInput', 0.13] },
    tailLeft: { op: 'subtract', args: ['pitchDeflection', 'rollDeflection'] },
    tailRight: { op: 'add', args: ['pitchDeflection', 'rollDeflection'] },
    flapDeflection: { op: 'multiply', args: ['flapPosition', -0.38] },
    aileronDeflection: { op: 'multiply', args: ['rollInput', 0.28] },
    flaperonLeft: { op: 'subtract', args: ['flapDeflection', 'aileronDeflection'] },
    flaperonRight: { op: 'add', args: ['flapDeflection', 'aileronDeflection'] },
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...f35Frame(), controlStations },
    enginePoints: [{ id: 'engine-1', position: [0, 1.8, -4.35] }],
    visual: {
      rotors: [],
      gearNodes: [],
      flaps: [],
      ailerons: [],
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

function f35Cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'F35-cabin'),
    ins = instrumentGeometry(cabin, 'F35'),
    { bindings, derived, ink, black, amber } = ins;
  const panel = mat('F35-panel', '#333c40', { side: T.DoubleSide }),
    button = mat('F35-key', '#7b8689'),
    green = mat('F35-display', '#8de0a9', { emissive: '#245b38', emissiveIntensity: 0.6 }),
    seat = mat('F35-seat', '#394139'),
    belt = mat('F35-harness', '#7b826d');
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
  const z = 6.55,
    rect = (x, y, w, h, dz = 0) =>
      [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ].map(([u, v]) => [x + u * w, y + v * h, z + dz]),
    txt = (t, x, y, h = 0.009, color = ink, dz = -0.035, role = 'panel') =>
      d.text(t, [x, y, z + dz], h, Math.PI, color, role);
  // The JPO publishes a20x8in active area. Single panoramic face with real horizon apertures.
  const edge = [
    [-0.37, 2.388],
    [-0.37, 2.46],
    [-0.34, 2.54],
    [-0.32, 2.66],
    [-0.29, 2.68],
    [0.29, 2.68],
    [0.32, 2.66],
    [0.34, 2.54],
    [0.37, 2.46],
    [0.37, 2.388],
    // The centre pedestal is wide enough for the gear handle on its left and the parking brake
    // on its right, either side of the keypad and the standby display.
    [0.165, 2.388],
    [0.165, 2.17],
    [-0.165, 2.17],
    [-0.165, 2.388],
  ];
  const holes = [rect(-0.03, 2.55, 0.102, 0.077), rect(-0.043, 2.3, 0.064, 0.05)];
  sheet(
    d,
    edge.map(([x, y]) => [x, y, z]),
    panel,
    [0, 0, -1],
    holes,
  );
  outline(
    d,
    edge.map(([x, y]) => [x, y, z - 0.005]),
    0.008,
    black,
  );
  for (let j = 0; j < 9; j++) {
    const a = edge[j],
      b = edge[j + 1];
    quad(
      d,
      [...a, z],
      [...b, z],
      [b[0] * 0.72, b[1] - 0.04, z + 0.26],
      [a[0] * 0.72, a[1] - 0.04, z + 0.26],
      black,
      [0, 1, 0],
    );
  }
  sheet(
    d,
    rect(0, 2.54, 0.556, 0.25, -0.012),
    black,
    [0, 0, -1],
    [rect(-0.03, 2.55, 0.102, 0.077, -0.012)],
  );
  outline(d, rect(0, 2.54, 0.508, 0.2032, -0.023), 0.0025, button);
  txt('FLIGHT / SIM', -0.03, 2.628, 0.008, green, undefined, 'display');
  for (const x of [-0.127, 0.127])
    d.rod([x, 2.443, z - 0.027], [x, 2.632, z - 0.027], 0.0008, button);
  txt('TACTICAL', 0.19, 2.56, 0.008, amber, undefined, 'display');
  // Blank tactical and sensor formats in the side portals: neither picture is simulated.
  mfdPage(d, [0.19, 2.5, z - 0.014], 0.11, 0.11, 'tactical');
  txt('SENSORS', -0.19, 2.56, 0.008, amber, undefined, 'display');
  mfdPage(d, [-0.19, 2.5, z - 0.014], 0.11, 0.11, 'radar');
  ins.horizon('attitude', [-0.03, 2.55, z + 0.012], 0.1, 0.075, { blankBackdrop: true });
  txt('TAS', 0.079, 2.573, 0.006, green, undefined, 'display');
  ins.readout('speed', [0.079, 2.552, z - 0.036], 'knots', 3, 0.009, green);
  txt('GEO FT', -0.1, 2.506, 0.0055, green, undefined, 'display');
  ins.readout('altitude', [-0.1, 2.49, z - 0.036], 'feet', 5, 0.006, green, true, true);
  txt('FPM', 0.076, 2.506, 0.006, green, undefined, 'display');
  ins.readout(
    'vertical-speed',
    [0.076, 2.49, z - 0.036],
    'verticalFpm',
    5,
    0.006,
    green,
    true,
    true,
  );
  const hg = group(cabin, 'F35-heading', [-0.028, 2.473, z - 0.038]),
    hd = detailKit(hg, hg.name);
  for (let j = 0; j < 36; j++) {
    const a = (j * Math.PI) / 18,
      p = (r) => [-Math.sin(a) * r, Math.cos(a) * r, 0];
    hd.rod(p(j % 3 ? 0.019 : 0.017), p(0.021), 0.0004, green);
    if (j % 9 === 0) hd.text(['N', 'E', 'S', 'W'][j / 9], p(0.012), 0.004, Math.PI, green);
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
  d.rod([-0.028, 2.499, z - 0.04], [-0.028, 2.495, z - 0.04], 0.0007, ink);
  txt('TRUE', -0.028, 2.445, 0.004, green, undefined, 'display');
  for (let j = 0; j < 6; j++) {
    const x = 0.21 - j * 0.084;
    outline(d, rect(x, 2.452, 0.075, 0.012, -0.03), 0.0006, button);
    txt(['MENU', 'DATA', 'NAV', 'SYS', 'CNI', 'FUEL'][j], x, 2.452, 0.004, button);
  }
  // Lower integrated standby unit and keypad, physically below the PCD as in the mock-up.
  sheet(
    d,
    rect(0, 2.3, 0.205, 0.119, -0.012),
    black,
    [0, 0, -1],
    [rect(-0.043, 2.3, 0.064, 0.05, -0.012)],
  );
  ins.horizon('standby-attitude', [-0.043, 2.3, z + 0.01], 0.062, 0.048, { blankBackdrop: true });
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 3; col++) {
      const x = 0.08 - col * 0.026,
        y = 2.334 - row * 0.022;
      d.box([0.019, 0.015, 0.006], [x, y, z - 0.021], button);
      txt(String((row * 3 + col + 1) % 10), x, y, 0.008, black, -0.026);
    }
  for (let j = 0; j < 8; j++)
    for (const side of [-1, 1])
      d.box([0.013, 0.007, 0.006], [0.085 - j * 0.024, 2.3 + side * 0.051, z - 0.021], button);
  txt('STANDBY / SIM', -0.044, 2.339, 0.005, green, undefined, 'display');
  // No conventional HUD. The real helmet display is not synthesized by this model.
  d.box([0.86, 0.05, 1.9], [0, 1.695, 5.85], panel);
  d.box([0.74, 0.58, 0.035], [0, 2.01, 6.8], panel);
  // Fit: dark liners follow the skin from the floor up to the canopy sill, the consoles' tops run
  // out to them, and a bulkhead closes the nose ahead of the footwell, so no painted skin shows
  // beside the consoles, under the panel or along the sill.
  sillLiner(d, root, {
    zFrom: 5.15,
    zTo: 6.84,
    yFrom: 1.69,
    yTo: 2.56,
    material: panel,
    zSteps: 18,
    inset: 0.016,
  });
  consoleShelf(d, root, {
    zFrom: 4.98,
    zTo: 6.84,
    y: 1.718,
    x: 0.42,
    material: panel,
    steps: 10,
    inset: 0.025,
  });
  consoleShelf(d, root, {
    zFrom: 5.05,
    zTo: 6.25,
    y: 2.015,
    x: 0.45,
    material: panel,
    inset: 0.025,
  });
  cockpitBulkhead(d, root, { z: 6.84, yFrom: 1.69, yTo: 2.42, material: panel });
  for (const side of [-1, 1]) {
    d.box([0.18, 0.15, 1.2], [side * 0.36, 1.94, 5.65], panel);
    const g = group(cabin, `F35-console-${side}`, [side * 0.36, 2.02, 5.65]);
    g.rotation.x = Math.PI / 2;
    const gd = detailKit(g, g.name);
    for (const [j, label] of (side === 1
      ? ['FLCS', 'THROTTLE', 'FUEL', 'ENGINE']
      : ['CANOPY', 'STICK', 'LIGHT', 'OXY']
    ).entries()) {
      const v = 0.46 - j * 0.28;
      gd.box([0.15, 0.24, 0.007], [0, v, 0], black);
      // The throttle quadrant and the side-stick block stand on the second plates; the first and
      // last carry the flap, canopy and engine controls (stations below), the rest small knobs.
      if (j === 1) {
        if (side === 1) gd.box([0.012, 0.2, 0.004], [0.012, v, -0.004], panel);
        continue;
      }
      gd.text(label, [0, v + 0.085, -0.009], 0.009, Math.PI, ink);
      const stationPlate = j === 0 || (side === 1 && j === 3);
      for (const x of stationPlate ? [-0.045, 0.045] : [-0.04, 0.04]) {
        gd.add(new T.CylinderGeometry(0.008, 0.009, 0.01, 16).rotateX(Math.PI / 2), button, [
          x,
          v - 0.05,
          -0.0085,
        ]);
        if (!stationPlate)
          gd.add(bar([x, v + 0.02, -0.0035], [x, v + 0.028, -0.02], 0.0016, 10, 0.0024), m.metal);
      }
    }
    gd.finish();
  }
  // The side-stick's raised block on the right console.
  d.add(place(roundedBox([0.085, 0.024, 0.11], 0.008), [-0.345, 2.031, 5.945]), black);
  d.box([0.4, 0.3, 0.42], [0, 1.85, 5.68], black);
  const sg = group(cabin, 'F35-US16E-seat', [0, 2.02, 5.55]);
  sg.rotation.x = -0.2;
  const sd = detailKit(sg, sg.name);
  beveledBox(sd, [0.46, 0.12, 0.51], [0, 0, 0.2], seat);
  beveledBox(sd, [0.44, 0.68, 0.13], [0, 0.39, -0.08], seat);
  beveledBox(sd, [0.3, 0.3, 0.18], [0, 0.87, -0.08], black);
  for (const side of [-1, 1]) {
    sd.rod([side * 0.25, -0.1, -0.19], [side * 0.25, 0.98, -0.19], 0.022, m.metal);
    sheet(
      sd,
      [
        [side * 0.08, 0.74, 0.01],
        [side * 0.14, 0.74, 0.01],
        [side * 0.12, 0.12, 0.1],
        [side * 0.06, 0.12, 0.1],
      ],
      belt,
      [0, 0, 1],
    );
    sd.box([0.12, 0.04, 0.21], [side * 0.16, 0.1, 0.18], belt);
    sd.box([0.055, 0.36, 0.12], [side * 0.27, 0.53, -0.15], black);
  }
  sd.box([0.065, 0.045, 0.025], [0, 0.1, 0.21], m.metal);
  sd.ring(0.045, 0.009, [0, 0.14, 0.43], amber);
  sd.finish();
  const stick = group(cabin, 'F35-stick', [-0.34, 2.04, 5.94]),
    st = detailKit(stick, stick.name);
  f35StickGeometry(st);
  st.finish();
  bindings.push(
    { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.08 },
    { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.08 },
  );
  const throttle = group(cabin, 'F35-throttle', [0.34, 2.04, 5.81]),
    td = detailKit(throttle, throttle.name);
  f35ThrottleGeometry(td);
  td.finish();
  bindings.push({
    node: throttle.name,
    source: 'power',
    property: 'rotation',
    axis: 'x',
    scale: 0.6,
    offset: -0.3,
  });
  for (const side of [-1, 1]) {
    const g = group(cabin, `F35-pedal-${side}`, [side * 0.15, 1.85, 6.55]),
      gd = detailKit(g, g.name);
    pedalGeometry(gd, { style: 'fighter', side, drop: 0.06, scale: 0.95, lean: 0.36 });
    gd.finish();
    bindings.push({
      node: g.name,
      source: 'yawInput',
      property: 'position',
      axis: 'z',
      scale: -side * 0.06,
    });
  }
  const lamp = group(cabin, 'F35-gear-lamp', [0.34, 2.43, z - 0.034]),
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
  txt('GEAR', 0.34, 2.411, 0.007);
  txt('ENGINE --', 0.19, 2.473, 0.007, amber, undefined, 'display');
  txt('FUEL --', -0.19, 2.473, 0.007, amber, undefined, 'display');
  d.finish();
  // Where the real controls are (public mock-up and demonstrator photographs): the gear handle
  // on the left of the centre pedestal beside the standby display, the parking brake handle on
  // its right, speed brake on the throttle grip, the flap override forward and the engine start
  // switch aft on the left console, the canopy switch forward on the right console.
  const top = [Math.PI / 2, 0, 0],
    plate = (side, j) => [side * 0.36, 2.0235, 5.65 + 0.46 - j * 0.28 + 0.03];
  const stations = [
    {
      action: 'gear',
      style: 'jet',
      scale: 0.72,
      at: [0.135, 2.262, z - 0.002],
      label: 'LDG GEAR',
      labelAt: [0, 0.045, -0.002],
      labelHeight: 0.0065,
    },
    {
      action: 'brake',
      style: 'tee',
      scale: 0.8,
      at: [-0.135, 2.262, z - 0.002],
      label: 'PARK BRK',
      labelAt: [0, 0.045, -0.002],
      labelHeight: 0.0065,
    },
    {
      action: 'speedBrake',
      style: 'slider',
      parent: 'F35-throttle',
      at: [0.329, 2.176, 5.8],
      rotation: [Math.PI / 2 - 0.15, 0, 0],
    },
    {
      action: 'flaps',
      style: 'toggle',
      scale: 1.2,
      at: plate(1, 0),
      rotation: top,
      label: 'FLAPS',
      labelAt: [0, 0.03, -0.002],
    },
    {
      action: 'engine',
      style: 'guarded',
      at: plate(1, 3),
      rotation: top,
      label: 'ENG START',
      labelAt: [0, 0.035, -0.002],
    },
    {
      action: 'canopy',
      style: 'paddle',
      scale: 1.3,
      at: plate(-1, 0),
      rotation: top,
      label: 'CANOPY',
      labelAt: [0, 0.035, -0.002],
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}

/** Sidewall liners from `yFrom` up to the canopy sill, `inset` inside the skin. Each station's
 * column climbs the wall in 1 cm steps and stops below `yTo` where that side's skin ends or jumps
 * to another surface (a shoulder or chine outboard), so the liner meets the sill instead of
 * leaving a painted strip above its last row, and never reaches out through the skin. */
function sillLiner(
  d,
  root,
  { zFrom, zTo, yFrom, yTo, material, zSteps = 14, ySteps = 8, inset = 0.008 },
) {
  for (const side of [1, -1]) {
    const columns = [];
    for (let i = 0; i <= zSteps; i++) {
      const z = zFrom + ((zTo - zFrom) * i) / zSteps,
        segments = skinSection(root, z);
      let lo = yFrom,
        last = wallAt(segments, yFrom, side);
      if (last === undefined) {
        columns.push(undefined);
        continue;
      }
      for (let y = yFrom + 0.01; y <= yTo + 1e-9; y += 0.01) {
        const x = wallAt(segments, y, side);
        if (x === undefined || Math.abs(x - last) > 0.03) break;
        lo = y;
        last = x;
      }
      columns.push(
        Array.from({ length: ySteps + 1 }, (_, j) => {
          const y = yFrom + ((lo - yFrom) * j) / ySteps,
            x = wallAt(segments, y, side);
          return x === undefined ? undefined : [x - side * inset, y, z];
        }),
      );
    }
    for (let i = 0; i < zSteps; i++)
      for (let j = 0; j < ySteps; j++) {
        const corners = [
          columns[i]?.[j],
          columns[i + 1]?.[j],
          columns[i + 1]?.[j + 1],
          columns[i]?.[j + 1],
        ];
        if (corners.every(Boolean)) quad(d, ...corners, material, [-side, 0, 0]);
      }
  }
}
/** A console top at height `y` from its outboard edge `x` out to the skin, both sides. */
function consoleShelf(d, root, { zFrom, zTo, y, x, material, steps = 8, inset = 0.008 }) {
  for (const side of [1, -1]) {
    const row = [];
    for (let i = 0; i <= steps; i++) {
      const z = zFrom + ((zTo - zFrom) * i) / steps,
        wall = wallAt(skinSection(root, z), y, side);
      if (wall !== undefined) row.push([z, wall - side * inset]);
    }
    for (let i = 0; i + 1 < row.length; i++) {
      const [z0, w0] = row[i],
        [z1, w1] = row[i + 1];
      quad(d, [side * x, y, z0], [side * x, y, z1], [w1, y, z1], [w0, y, z0], material, [0, 1, 0]);
    }
  }
}
/** F-35 side-stick: a slim grip with a forward-hooked head on a short booted pedestal, raked
 * forward and canted inboard. Thumb switches on the inboard (+X) flank, trigger in front. */
function f35StickGeometry(d) {
  const P = partPalette();
  d.add(
    lathe(
      [
        [0, -0.006],
        [0.03, -0.006],
        [0.03, 0.002],
        [0.026, 0.006],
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
        [0.024, 0.004],
        [0.022, 0.014],
        [0.017, 0.02],
        [0.016, 0.028],
        [0.012, 0.035],
        [0.011, 0.042],
        [0, 0.042],
      ],
      18,
      28,
    ),
    P.tread,
  );
  const mount = (g) => place(g, [0, 0.038, 0], [0.12, 0, -0.07]);
  const rows = [
    [0, 0, 0.015, 0.018, 2.2],
    [0.02, 0.002, 0.017, 0.021, 2.2],
    [0.06, 0.004, 0.0175, 0.022, 2.2],
    [0.095, 0.006, 0.018, 0.023, 2.3],
    [0.115, 0.012, 0.02, 0.028, 2.5],
    [0.132, 0.018, 0.021, 0.031, 2.6],
    [0.145, 0.02, 0.017, 0.026, 2.4],
    [0.15, 0.02, 0.009, 0.014, 2.2],
  ];
  d.add(
    mount(loftUp(rows.map(([y, cz, rx, rz, p]) => ({ y, points: contour(0, cz, rx, rz, 18, p) })))),
    P.grip,
  );
  d.add(
    mount(
      tube(
        [
          [0, 0.106, 0.026],
          [0, 0.097, 0.037],
          [0, 0.083, 0.033],
        ],
        0.005,
        10,
      ),
    ),
    P.black,
  );
  d.add(
    mount(place(new T.CylinderGeometry(0.006, 0.006, 0.007, 14), [0.003, 0.152, 0.014])),
    P.black,
  );
  d.add(
    mount(
      place(new T.SphereGeometry(0.0042, 10, 6), [0.003, 0.156, 0.014], [0, 0, 0], [1, 0.6, 1]),
    ),
    P.black,
  );
  d.add(
    mount(
      place(new T.CylinderGeometry(0.0045, 0.0045, 0.005, 12), [-0.006, 0.149, 0.032], [0.5, 0, 0]),
    ),
    P.red,
  );
  d.add(mount(place(roundedBox([0.006, 0.011, 0.01], 0.002), [0.02, 0.126, 0.004])), P.black);
  d.add(mount(place(roundedBox([0.006, 0.008, 0.008], 0.002), [0.017, 0.14, -0.008])), P.black);
  d.add(
    mount(place(roundedBox([0.012, 0.012, 0.008], 0.002), [0, 0.03, 0.022], [0.3, 0, 0])),
    P.black,
  );
}
/** F-35 throttle (left console): a short lever under a broad, mouse-shaped grip that bulges
 * inboard (-X) under the thumb; switches on the inboard flank, top and front. */
function f35ThrottleGeometry(d) {
  const P = partPalette();
  d.add(place(roundedBox([0.014, 0.07, 0.024], 0.003), [0, 0.035, 0]), P.alloy);
  const rows = [
    [0.06, 0, 0, 0.02, 0.034],
    [0.075, -0.004, 0.004, 0.028, 0.05],
    [0.1, -0.007, 0.008, 0.031, 0.056],
    [0.12, -0.006, 0.006, 0.027, 0.05],
    [0.132, -0.004, 0.002, 0.019, 0.036],
    [0.137, -0.003, 0, 0.009, 0.018],
  ];
  d.add(
    loftUp(rows.map(([y, cx, cz, rx, rz]) => ({ y, points: contour(cx, cz, rx, rz, 18, 2.6) }))),
    P.grip,
  );
  for (const [x, y, z] of [
    [-0.037, 0.1, -0.012],
    [-0.035, 0.1, 0.018],
    [-0.03, 0.118, 0.034],
  ])
    d.add(place(roundedBox([0.008, 0.01, 0.011], 0.002), [x, y, z]), P.black);
  d.add(
    place(
      new T.CylinderGeometry(0.006, 0.006, 0.008, 14),
      [-0.034, 0.088, -0.03],
      [0, 0, Math.PI / 2],
    ),
    P.black,
  );
  d.add(place(new T.CylinderGeometry(0.005, 0.005, 0.006, 14), [-0.01, 0.136, 0.018]), P.black);
  d.add(place(roundedBox([0.014, 0.01, 0.008], 0.002), [0, 0.098, 0.058]), P.black);
  d.add(place(roundedBox([0.01, 0.008, 0.008], 0.002), [0.012, 0.11, 0.054]), P.black);
}
