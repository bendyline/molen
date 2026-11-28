/** DA42-VI, 2024 interior with G1000 NXi and MD302. Main axle datum, +Z nose.
 * Dimensions from 7.01.16-E rev5 and the 2024 factory cabin drawing/photo.
 * Composite skin: joints/access fasteners, not a fictitious sheet-metal rivet grid.
 */
import { aircraftPanelTools as panelTools } from '../vehicle-interiors.mjs';
import {
  flapSelectorGeometry,
  leverGeometry,
  partPalette,
  stickGeometry,
  tube,
} from './cockpit-parts.mjs';
import { addG1000Bezels, addG1000Readouts } from './g1000-panel.mjs';
import { cabinLiner, gaGearSwitch, gaPedal } from './ga-cabin.mjs';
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

export const diamondFrame = () => ({
  heli: false,
  fighter: false,
  large: false,
  radius: 0.6,
  cy: 1.22,
  ry: 0.73,
  cabinZ: 0.35,
  cabinWidth: 1.06,
  eye: [0.28, 1.75, 0.35],
  panelZ: 1.18,
  floor: 0.76,
});
export function buildDiamond(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('DA42-white', '#e6e8e4', { side: T.DoubleSide }),
    accent = mat('DA42-blue', '#28577b', { side: T.DoubleSide }),
    metal = mat('DA42-alloy', '#a5afb1', { metalness: 0.7 }),
    dark = mat('DA42-trim', '#242d32'),
    rubber = mat('DA42-tire', '#1c2326'),
    glass = mat('DA42-canopy', '#aac5cd', {
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    });
  const d = detailKit(root, 'DA42-shell'),
    bindings = [],
    flaps = [],
    ailerons = [];
  // Independent side and plan landmarks; the nose has no central engine cowling.
  // [z, half width, belly, crown, belt, shoulder, shoulder half width]: the bubble canopy and
  // the cabin behind it lean in above the widest (belt) line under a round crown.
  const stations = [
    [3.28, 0.012, 1.03, 1.07],
    [2.94, 0.25, 0.94, 1.19],
    [2.3, 0.45, 0.82, 1.33],
    [1.7, 0.545, 0.72, 1.44, 1.12, 1.33, 0.5],
    [1.1, 0.565, 0.67, 1.77, 1.2, 1.6, 0.53],
    [0.42, 0.595, 0.64, 1.95, 1.22, 1.74, 0.53],
    [-0.15, 0.6, 0.65, 1.94, 1.24, 1.74, 0.53],
    [-0.95, 0.55, 0.7, 1.88, 1.24, 1.66, 0.49],
    [-1.65, 0.41, 0.77, 1.58, 1.2, 1.47, 0.35],
    [-2.65, 0.21, 0.9, 1.32],
    [-3.7, 0.1, 1, 1.22],
    [-4.5, 0.065, 1.0, 1.25],
    [-5.28, 0.015, 0.99, 1.08],
  ];
  // Points: 0 crown, 1-3 roof arc, 4 shoulder, 5 belt, 6-8 lower side, 9 keel, then mirrored.
  const rings = stations.map(
    ([z, w, b, t, belt = b + (t - b) * 0.5, shoulder = b + (t - b) * 0.8, ws = w * 0.74]) => {
      const c = Math.min(0.17, (t - b) * 0.32),
        right = [
          ...[1, 2, 3].map((k) => [
            ws * Math.pow(Math.sin((k * Math.PI) / 8), 2 / 2.8),
            shoulder + (t - shoulder) * Math.pow(Math.cos((k * Math.PI) / 8), 2 / 2.8),
          ]),
          [ws, shoulder],
          [w, belt],
          [w, b + c],
          [w * 0.75, b],
          [w * 0.35, b - 0.015],
        ];
      return {
        z,
        points: [[0, t], ...right, [0, b - 0.025], ...right.reverse().map(([x, y]) => [-x, y])],
      };
    },
  );
  const p = (i, j) => [...rings[i].points[j], rings[i].z],
    topFaces = [14, 15, 16, 17, 0, 1, 2, 3];
  loft(d, rings, paint, {
    skip: (i, j) =>
      i < 3 ||
      (i >= 3 && i <= 5 && topFaces.includes(j)) ||
      (i >= 3 && i <= 7 && [4, 13].includes(j)),
  });
  // Rounded composite nose: 36-point sections blend from the cabin section at the canopy
  // front frame (shared exactly with ring 3) towards an ellipse at the tip.
  const noseRings = [1, 0.85, 0.6, 0].map((k, i) => {
    const [z, w, b, t] = stations[i],
      c = (t + b) / 2,
      h = (t - b) / 2;
    return {
      z,
      points: rings[i].points
        .flatMap((q, j, a) => {
          const n = a[(j + 1) % a.length];
          return [q, [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]];
        })
        .map(([x, y]) => {
          const a = Math.atan2((y - c) / h, x / w);
          return [x * (1 - k) + w * Math.cos(a) * k, y * (1 - k) + (c + h * Math.sin(a)) * k];
        }),
    };
  });
  loft(d, noseRings, paint, { caps: false });
  for (let i = 3; i <= 5; i++)
    for (const j of topFaces)
      quad(d, p(i, j), p(i + 1, j), p(i + 1, (j + 1) % 18), p(i, (j + 1) % 18), glass, [0, 1, 1]);
  // The skin section at a station (the rounded nose, then the cabin and boom sections), and its
  // half-width at a height, so windows, doors, trim and the cockpit follow the curved side.
  const sectionAt = (z) => {
    const set = z > stations[3][0] ? noseRings : rings.slice(3);
    let i = set.findIndex((r, n) => n < set.length - 1 && z <= r.z && z >= set[n + 1].z);
    if (i < 0) i = z > set[0].z ? 0 : set.length - 2;
    const a = set[i],
      b = set[i + 1],
      f = (a.z - z) / (a.z - b.z);
    return a.points.map((q, n) => [
      q[0] * (1 - f) + b.points[n][0] * f,
      q[1] * (1 - f) + b.points[n][1] * f,
    ]);
  };
  const skinX = (z, y) => {
    const ring = sectionAt(z);
    for (let n = 0; n < ring.length / 2; n++) {
      const [x0, y0] = ring[n],
        [x1, y1] = ring[n + 1];
      if ((y - y0) * (y - y1) <= 0 && y0 !== y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
    }
    return Math.max(...ring.map((q) => q[0]));
  };
  for (const side of [-1, 1]) {
    const j = side > 0 ? 4 : 13,
      point = (z, y) => [side * (skinX(z, y) + (z > stations[3][0] ? 0.006 : 0)), y, z];
    // Front canopy side panes join the curved transparent crown; no opaque backing.
    for (let i = 3; i <= 5; i++) {
      const upper = side > 0 ? 4 : 14,
        lower = side > 0 ? 5 : 13;
      const a = p(i, upper),
        b = p(i + 1, upper),
        c = p(i + 1, lower),
        e = p(i, lower),
        bottom = 1.25;
      // The glazing stops at the sill line on the leaning side, part way down to the belt.
      const sill = (u, l) => {
        const f = (u[1] - Math.min(u[1] - 0.005, bottom)) / (u[1] - l[1]);
        return u.map((v, k) => v + (l[k] - v) * f);
      };
      const aa = sill(a, e),
        bb = sill(b, c);
      quad(d, a, b, bb, aa, glass, [side, 0, 0]);
      quad(d, aa, bb, c, e, paint, [side, 0, 0]);
      outline(d, [aa, bb], 0.012, paint, false);
    }
    const edge = [p(6, j), p(7, j), p(8, j), p(8, j + 1), p(7, j + 1), p(6, j + 1)],
      hole = [
        [-0.25, 1.68],
        [-0.4, 1.69],
        [-0.87, 1.59],
        [-1.25, 1.43],
        [-1.28, 1.38],
        [-0.88, 1.31],
        [-0.29, 1.29],
        [-0.25, 1.34],
      ].map((q) => point(...q));
    sheet(d, edge, paint, [side, 0, 0], [hole]);
    sheet(d, hole, glass, [side, 0, 0]);
    outline(d, hole, 0.007, dark);
    // The front canopy is one frameless bubble (windshield, roof and sides in a single molding,
    // hinged at the front): no rail runs through the glass between its top and side panes.
    // Rear passenger door on port side; opposite side has fixed glazing.
    if (side > 0) {
      outline(
        d,
        [
          [-0.18, 1.91],
          [-0.22, 1.18],
          [-1.25, 1.14],
          [-1.52, 1.45],
          [-1.05, 1.75],
        ].map((q) => point(...q)),
        0.0022,
        metal,
      );
      d.box([0.022, 0.025, 0.1], point(-0.35, 1.2), dark);
    }
    // Nose baggage door seam, in six steps a side so it follows the curved nose, and kept 2 cm
    // under the crown line: its top front corner was above the crown, where the skin sampler
    // answers with the full half width, so the seam stood off the nose as a loose frame.
    const noseCrown = (z) => {
        const i = Math.max(
            1,
            stations.findIndex((s) => s[0] <= z),
          ),
          [za, , , ta] = stations[i - 1],
          [zb, , , tb] = stations[i];
        return ta + ((tb - ta) * (za - z)) / (za - zb);
      },
      bagCorners = [
        [2.9, 1.04],
        [2.83, 1.22],
        [1.97, 1.36],
        [1.93, 1.07],
        [2.0, 1.01],
      ],
      bag = bagCorners.flatMap(([za, ya], n) => {
        const [zb, yb] = bagCorners[(n + 1) % bagCorners.length];
        return Array.from({ length: 6 }, (_, k) => {
          const z = za + ((zb - za) * k) / 6;
          return point(z, Math.min(ya + ((yb - ya) * k) / 6, noseCrown(z) - 0.02));
        });
      });
    outline(d, bag, 0.002, metal);
    d.box([0.014, 0.024, 0.065], point(2.03, 1.12), dark);
    for (let i = 1; i < stations.length - 2; i++) {
      const a = stations[i],
        b = stations[i + 1],
        ya = a[2] + 0.16,
        yb = b[2] + 0.16,
        // Flat stripe quads stand clear of the curved (ruled, triangulated) nose skin.
        sx = (z, y) => side * (skinX(z, y) + (z > stations[3][0] + 0.01 ? 0.014 : 0.002));
      quad(
        d,
        [sx(a[0], ya), ya, a[0]],
        [sx(b[0], yb), yb, b[0]],
        [sx(b[0], yb + 0.034), yb + 0.034, b[0]],
        [sx(a[0], ya + 0.034), ya + 0.034, a[0]],
        accent,
        [side, 0, 0],
      );
    }
    // Walkways and the five-degree wing dihedral. Split flaps at the nacelles.
    const y = (x) => 0.93 + Math.max(0, x - 0.55) * Math.tan((5 * Math.PI) / 180),
      le = (x) => (x < 1.7 ? 1.0 - (x - 0.55) * 0.23 : 0.735 - (x - 1.7) * 0.018),
      te = (x) => (x < 1.7 ? -0.79 + (x - 0.55) * 0.27 : -0.479 + (x - 1.7) * 0.017),
      hinge = (x) => te(x) + (le(x) - te(x)) * 0.22,
      // Upper half-thickness: the 13.7% root (FX 63-137) that houses the inward-folding mains.
      thick = (x) =>
        x < 1.7 ? 0.14 - ((x - 0.5) * 0.04) / 1.2 : 0.1 - ((x - 1.7) * 0.04) / (6.45 - 1.7),
      // A point on the upper surface (same 6-point profile as wing()).
      upperAt = (x, z, lift = 0.003) => {
        const u = (le(x) - z) / (le(x) - hinge(x)),
          f = u < 0.25 ? u / 0.25 : u < 0.75 ? 1 - (u - 0.25) * 0.96 : (0.52 * (1 - u)) / 0.25;
        return [side * x, y(x) + thick(x) * f + lift, z];
      };
    wing(
      d,
      [
        [side * 0.5, y(0.5), le(0.5), hinge(0.5), thick(0.5)],
        [side * 1.7, y(1.7), le(1.7), hinge(1.7), thick(1.7)],
        [side * 6.45, y(6.45), le(6.45), hinge(6.45), 0.06],
        [side * 6.71, y(6.71), le(6.71) - 0.07, te(6.71) + 0.12, 0.03],
      ],
      paint,
    );
    // Fixed trailing edge behind the nacelle, between the two flap panels and in their section:
    // nothing stood behind the hinge line there, so the sky showed under the nacelle's tail.
    wing(
      d,
      [
        [1.44, 0.016],
        [1.7, 0.016],
        [1.87, 0.016],
      ].map(([x, h]) => [side * x, y(x), hinge(x), te(x), h]),
      paint,
    );
    for (const [name, a, b] of [
      ['flap-inner', 0.57, 1.43],
      ['flap-outer', 1.88, 4.9],
      ['aileron', 4.94, 6.43],
    ]) {
      const g = group(root, `DA42-${name}-${side}`, [side * a, y(a), hinge(a)]),
        dd = detailKit(g, g.name);
      wing(
        dd,
        [
          [0, 0, 0, te(a) - hinge(a), 0.016],
          [side * (b - a), y(b) - y(a), hinge(b) - hinge(a), te(b) - hinge(a), 0.012],
        ],
        paint,
      );
      for (let x = a + 0.12; x < b; x += name === 'aileron' ? 0.45 : 0.48)
        // Hinge fairings straddle the hinge line under the skin (they used to hang 2 cm low), and
        // climb with the dihedral: at the panel root's height they fell up to 25 cm below the
        // outboard hinge line.
        dd.box(
          [0.022, 0.016, 0.07],
          [side * (x - a), y(x) - y(a) - 0.008, hinge(x) - hinge(a) + 0.01],
          metal,
        );
      dd.finish();
      (name === 'aileron' ? ailerons : flaps).push({
        node: g.name,
        axis: 'x',
        multiplier: name === 'aileron' ? -side * 0.3 : (-42 * Math.PI) / 180,
      });
    }
    // Narrow, swept, nearly vertical winglets follow the plan and frontal drawing.
    for (const dx of [-0.012, 0.012])
      sheet(
        d,
        [
          [side * (6.55 + dx), y(6.55), 0.57],
          [side * (6.71 + dx), y(6.71), -0.31],
          [side * (6.71 + dx), 2.205, -0.8],
          [side * (6.66 + dx), 2.2, -0.55],
        ],
        paint,
        [side, 0, 0],
      );
    // Navigation light half sunk in the winglet's outer skin, which lies at x 6.676 here (it
    // hung 6 cm outboard of the winglet).
    ellipsoid(d, [side * 6.682, 1.53, -0.1], [0.017, 0.027, 0.055], side > 0 ? d.red : d.green, 12);
    // Non-skid walkway draped on the wing root (a flat plate sank into the thicker root).
    for (let z = 0.65; z > -0.2; z -= 0.17)
      quad(
        d,
        upperAt(0.68, z),
        upperAt(0.86, z),
        upperAt(0.86, z - 0.17),
        upperAt(0.68, z - 0.17),
        dark,
        [0, 1, 0],
      );
    d.add(new T.CylinderGeometry(0.035, 0.035, 0.009, 16), metal, upperAt(2.2, 0.38, 0.002));
    d.rod([side * 2.48, y(2.48) - 0.02, 0.48], [side * 2.48, y(2.48) - 0.24, 0.53], 0.007, metal);
    if (side > 0)
      d.rod([side * 2.48, y(2.48) - 0.24, 0.53], [side * 2.48, y(2.48) - 0.24, 0.72], 0.006, metal);
    // T-tail: independently measured 3.2m span, 2.35m2 area.
    const tl = (x) => -4.23 - Math.abs(x) * 0.22,
      tt = (x) => -5.24 + Math.abs(x) * 0.07;
    wing(
      d,
      [
        [0, 2.44, tl(0), -4.99, 0.05],
        [side * 1.5, 2.44, tl(1.5), -4.99, 0.025],
        [side * 1.6, 2.44, tl(1.6) - 0.03, tt(1.6) + 0.025, 0.018],
      ],
      paint,
    );
    const eg = group(root, `DA42-elevator-${side}`, [0, 2.44, -5.0]),
      ed = detailKit(eg, eg.name);
    wing(
      ed,
      [
        [side * 0.1, 0, 0, tt(0.1) + 5, 0.013],
        [side * 1.5, 0, 0, tt(1.5) + 5, 0.008],
      ],
      paint,
    );
    ed.finish();
    bindings.push({
      node: eg.name,
      source: 'elevator',
      property: 'rotation',
      axis: 'x',
      scale: 0.35,
    });
  }
  // Roll bar and rear canopy frame are full-width structural parts.
  for (const i of [3, 6])
    outline(
      d,
      [14, 15, 16, 17, 0, 1, 2, 3, 4].map((j) => p(i, j)),
      i === 6 ? 0.025 : 0.012,
      paint,
      false,
    );
  const fin = [
    [-2.8, 1.33],
    [-3.83, 1.42],
    [-4.05, 1.55],
    [-4.42, 2.43],
    [-4.98, 2.44],
    [-4.7, 1.03],
  ];
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map(([z, y]) => [side * 0.038, y, z]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(
      d,
      [-0.038, a[1], a[0]],
      [-0.038, b[1], b[0]],
      [0.038, b[1], b[0]],
      [0.038, a[1], a[0]],
      paint,
      [0, 1, 0],
    );
  }
  const rg = group(root, 'DA42-rudder', [0, 1.02, -4.71]),
    rd = detailKit(rg, rg.name);
  for (const side of [-1, 1]) {
    sheet(
      rd,
      [
        [side * 0.039, 0, 0],
        [side * 0.039, 1.41, -0.28],
        [side * 0.039, 1.38, -0.57],
        [side * 0.039, -0.01, -0.57],
      ],
      accent,
      [side, 0, 0],
    );
    rd.rod([side * 0.041, 0.24, -0.48], [side * 0.041, 0.65, -0.48], 0.003, metal);
  }
  rd.finish();
  bindings.push({
    node: rg.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.38,
  });
  d.rod([0, 1.67, -1.47], [0, 2.04, -1.75], 0.007, paint);
  d.rod([0, 1.43, -2.2], [0, 1.73, -2.48], 0.006, paint);
  ellipsoid(d, [0, 2.48, -4.73], [0.025, 0.01, 0.04], d.ivory, 10);
  const enginePoints = [],
    rotors = [];
  for (const [index, side] of [
    [1, 1],
    [2, -1],
  ]) {
    const x = side * 1.68,
      cy = 1.18,
      z = 1.64,
      ng = group(root, `DA42-nacelle-${index}`, [x, cy, 0]),
      nd = detailKit(ng, ng.name);
    // AE300 cowl: bulky, deep and blunt. The gearbox puts the spinner high in a broad face that
    // drops about 0.52 m below the propeller axis to a wide chin cooling inlet (D-GOMH close-up;
    // VH-VMX near-profile scaled by the 1.9 m propeller); full width just behind the spinner.
    // Superelliptic sections [z, half width, bottom, top].
    const nc = [
      [1.63, 0.27, -0.49, 0.17],
      [1.57, 0.335, -0.52, 0.245],
      [1.45, 0.375, -0.53, 0.285],
      [1.2, 0.4, -0.52, 0.3],
      [0.9, 0.395, -0.49, 0.28],
      [0.5, 0.36, -0.42, 0.24],
      [0.1, 0.32, -0.28, 0.2],
      [-0.7, 0.27, -0.11, 0.12],
      [-1.03, 0.22, -0.02, 0.06],
    ].map(([zz, w, b, t]) => ({
      z: zz,
      w,
      b,
      t,
      points: Array.from({ length: 20 }, (_, i) => {
        const c = Math.cos((i * Math.PI) / 10),
          s = Math.sin((i * Math.PI) / 10);
        return [
          w * Math.sign(c) * Math.pow(Math.abs(c), 0.8),
          (t + b) / 2 + ((t - b) / 2) * Math.sign(s) * Math.pow(Math.abs(s), 0.8),
        ];
      }),
    }));
    loft(nd, nc, paint);
    // Cowl half width at a station and height (same superellipse as the sections).
    const nx = (zz, yy) => {
      const n = nc.findIndex((r) => r.z < zz),
        i = n < 0 ? nc.length - 2 : Math.max(0, n - 1),
        f = (nc[i].z - zz) / (nc[i].z - nc[i + 1].z),
        [w, b, t] = ['w', 'b', 't'].map((k) => nc[i][k] + (nc[i + 1][k] - nc[i][k]) * f),
        v = Math.min(1, Math.abs((yy - (t + b) / 2) / ((t - b) / 2)));
      return w * Math.pow(1 - Math.pow(v, 2.5), 0.4);
    };
    for (const r of [nc[2], nc[6]])
      outline(
        nd,
        r.points.map((p) => [...p, r.z]),
        0.002,
        metal,
      );
    for (const sign of [-1, 1]) {
      // Large recessed louvred side intakes high behind the spinner.
      const at = (zz, yy, out = 0.004) => [sign * (nx(zz, yy) + out), yy, zz];
      const gill = [at(1.47, -0.08), at(1.45, 0.21), at(1.1, 0.23), at(1.12, -0.05)];
      sheet(nd, gill, dark, [sign, 0, 0]);
      outline(nd, gill, 0.013, paint);
      for (const yy of [-0.02, 0.05, 0.12, 0.18])
        nd.rod(at(1.45, yy, 0.012), at(1.13, yy + 0.03, 0.012), 0.009, metal);
      for (let zz = 0.2; zz < 1.1; zz += 0.13)
        nd.add(new T.SphereGeometry(0.003, 6, 4), metal, at(zz, -0.08, 0.001));
      nd.rod([sign * 0.25, -0.23, 0.17], [sign * 0.29, -0.4, 0.06], 0.024, metal);
    }
    // Wide chin cooling inlet: a short scoop with a polished lip and a dark throat.
    const scoop = (zz, grow) =>
      Array.from({ length: 16 }, (_, i) => [
        (0.18 + grow) * Math.cos((i * Math.PI) / 8),
        -0.385 + (0.075 + grow) * Math.sin((i * Math.PI) / 8),
        zz,
      ]);
    loft(
      nd,
      [1.6, 1.67].map((zz) => ({ z: zz, points: scoop(zz, 0).map(([a, b]) => [a, b]) })),
      paint,
      { caps: false },
    );
    sheet(nd, scoop(1.645, 0), dark, [0, 0, 1]);
    outline(nd, scoop(1.67, 0.004), 0.018, metal);
    // Cooling-air exit door on the cowl belly, laid along the keel line and half sunk in it (the
    // deepened cowl had swallowed it: it hung inside, 8 cm above the belly skin).
    const belly = (zz) => {
      const n = nc.findIndex((r) => r.z < zz),
        i = n < 0 ? nc.length - 2 : Math.max(0, n - 1);
      return nc[i].b + ((nc[i + 1].b - nc[i].b) * (nc[i].z - zz)) / (nc[i].z - nc[i + 1].z);
    };
    const door = nd.box([0.21, 0.016, 0.22], [0, belly(0.8) + 0.002, 0.8], paint);
    door.rotation.x = Math.atan((belly(0.69) - belly(0.91)) / 0.22);
    nd.finish();
    const eg = group(root, `engine-${index}`, [x, cy, z]),
      prop = group(eg, `DA42-propeller-${index}`),
      pd = detailKit(prop, prop.name);
    // Long spinner with a slight ogive, 0.37 m diameter, painted so liveries can colour it.
    pd.add(
      new T.LatheGeometry(
        [
          [0.185, 0],
          [0.18, 0.06],
          [0.163, 0.15],
          [0.13, 0.25],
          [0.087, 0.34],
          [0.042, 0.42],
          [0, 0.48],
        ].map(([r, h]) => new T.Vector2(r, h)),
        24,
      ).rotateX(Math.PI / 2),
      paint,
    );
    for (let n = 0; n < 3; n++) {
      const g = group(prop, `DA42-prop-${index}-${n}`);
      g.rotation.z = (n * 2 * Math.PI) / 3 + Math.PI / 2;
      const dd = detailKit(g, g.name),
        pts = [
          [0.12, -0.04, 0],
          [0.38, -0.07, 0.012],
          [0.84, -0.055, 0],
          [0.943, -0.02, -0.015],
          [0.95, 0.015, -0.018],
          [0.86, 0.055, -0.007],
          [0.47, 0.075, 0.01],
          [0.14, 0.04, 0],
        ];
      sheet(dd, pts, dark, [0, 0, 1]);
      sheet(
        dd,
        pts.map((p) => [p[0], p[1], p[2] - 0.012]),
        dark,
        [0, 0, -1],
      );
      dd.box([0.035, 0.06, 0.015], [0.915, 0.008, -0.012], paint);
      dd.finish();
    }
    pd.finish();
    enginePoints.push({ id: eg.name, position: [x, cy, z] });
    rotors.push({ node: prop.name, axis: 'z', multiplier: 1, engine: eg.name });
  }
  // 2.95m track, 1.735m wheelbase. Main legs fold inboard and swing forward (skewed trunnion)
  // into the thick wing root ahead of the rear spar; the nose leg folds forward into the nose.
  // Retracted, each leg also rises `lift` (its trunnion sits inside the structure), so the
  // stowed wheel and leg stay inside the skin and the strut door lies along the wing's underside.
  for (const [index, x, z, top, r, lift] of [
    [0, 0, 1.735, 0.79, 0.18, 0.24],
    [1, 1.475, 0, 0.9255, 0.1905, 0.11],
    [2, -1.475, 0, 0.9255, 0.1905, 0.11],
  ]) {
    const g = group(root, `DA42-gear-${index}`, [x, top, z]),
      dd = detailKit(g, g.name),
      h = top - r;
    dd.rod([0, 0, 0], [0, -h + 0.12, 0], 0.027, metal);
    dd.rod([0, -h + 0.16, 0], [0, -h, 0], 0.021, metal);
    dd.add(new T.CylinderGeometry(r, r, 0.12, 24).rotateZ(Math.PI / 2), rubber, [0, -h, 0]);
    for (const side of [-1, 1])
      dd.add(new T.CircleGeometry(r * 0.54, 16).rotateY((side * Math.PI) / 2), metal, [
        side * 0.062,
        -h,
        0,
      ]);
    const sign = Math.sign(x);
    if (index) {
      // Drag brace in the leg's fore-aft plane so it folds flat with the leg.
      dd.rod([sign * 0.02, -0.04, -0.22], [0, -h + 0.12, 0], 0.018, metal);
      sheet(
        dd,
        [
          [sign * 0.059, -0.03, 0.22],
          [sign * 0.059, -0.03, -0.21],
          [sign * 0.086, -h + 0.03, -0.17],
          [sign * 0.086, -h + 0.03, 0.17],
        ],
        paint,
        [sign, 0, 0],
      );
    } else {
      for (const side of [-1, 1])
        dd.rod([side * 0.07, -h + 0.18, -0.04], [side * 0.07, -h, 0], 0.016, metal);
      dd.box([0.17, 0.36, 0.015], [0, -0.25, -0.07], paint);
    }
    dd.finish();
    // Mains stop 5 degrees short of flat so the stowed wheel follows the 5-degree dihedral.
    const angle = index ? -sign * (Math.PI / 2 - (5 * Math.PI) / 180) : -Math.PI / 2;
    bindings.push({
      node: g.name,
      source: 'gear',
      property: 'rotation',
      axis: index ? 'z' : 'x',
      offset: angle,
      scale: -angle,
    });
    if (index)
      bindings.push({
        node: g.name,
        source: 'gear',
        property: 'rotation',
        axis: 'y',
        offset: sign * 0.5,
        scale: -sign * 0.5,
      });
    bindings.push({
      node: g.name,
      source: 'gear',
      property: 'position',
      axis: 'y',
      keys: index
        ? [
            [0, lift],
            [1, 0],
          ]
        : [
            [0, lift],
            [0.6, 0],
            [1, 0],
          ],
    });
  }
  d.finish();
  const { stations: controlStations, ...interior } = cockpit(root, {
    paint,
    accent,
    metal,
    dark,
    skinX,
    sectionAt,
    rings,
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...diamondFrame(), controlStations },
    enginePoints,
    visual: { rotors, gearNodes: [], flaps, ailerons, animation: { bindings }, interior },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

function cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'DA42-cabin'),
    pt = panelTools(d),
    inst = instrumentGeometry(cabin, 'DA42'),
    { bindings, derived, ink, black, red } = inst;
  const face = mat('DA42-panel', '#363d42'),
    leather = mat('DA42-leather', '#656a69'),
    headliner = mat('DA42-headliner', '#c3c6bf');
  // Manufacturer 1023px NXi photograph; 164px = 10.4-inch 4:3 active display width.
  const k = 0.211328 / 164,
    px = (u) => (500 - u) * k,
    py = (v) => 1.4 - (v - 327) * k,
    z = 1.18,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz];
  const rect = (x, y, w, h, zz = z) => [
    [x - w / 2, y - h / 2, zz],
    [x + w / 2, y - h / 2, zz],
    [x + w / 2, y + h / 2, zz],
    [x - w / 2, y + h / 2, zz],
  ];
  // The panel runs wall to wall: its ends follow the cabin side (glass above the sill) from the
  // sill up to the shoulders, then the photographed arch crosses the top. It was the photo's
  // 0.98 m outline standing free, 6 cm short of each wall.
  const sill = 1.25,
    wallYs = [sill, 1.3, 1.35, 1.4, 1.44],
    arch = [
      [176, 207],
      [235, 186],
      [348, 167],
      [500, 158],
      [669, 169],
      [776, 188],
      [836, 222],
    ].map(([u, v]) => [px(u), py(v)]),
    rim = (zz, inset) => [
      ...wallYs.map((y) => [m.skinX(zz, y) - inset, y, zz]),
      [0.49, 1.5, zz],
      ...arch.map(([x, y]) => [x, y, zz]),
      [-0.49, 1.5, zz],
      ...wallYs.toReversed().map((y) => [-(m.skinX(zz, y) - inset), y, zz]),
    ];
  const centers = [
      [px(329), py(327)],
      [px(591), py(327)],
    ],
    md = [px(497), py(212)];
  const holes = centers.map(([x, y]) => rect(x, y, 0.213, 0.16));
  holes.push(rect(md[0] + 0.034, md[1], 0.056, 0.041), rect(md[0] - 0.034, md[1], 0.056, 0.041));
  sheet(d, rim(z, 0.012), face, [0, 0, -1], holes);
  sheet(d, rim(z + 0.08, 0.012), m.dark, [0, 0, 1]);
  // Padded brow along the panel's top and down both ends to the sill rails.
  d.add(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(rim(z - 0.004, 0.026).map((p) => new T.Vector3(...p))),
      96,
      0.023,
      8,
      false,
    ),
    m.dark,
  );
  glareshield(d, m, rim(z - 0.004, 0.012), sill);
  addG1000Bezels(d, centers, z, black, m.accent);
  const sources = addG1000Readouts({
    cabin,
    d,
    instruments: inst,
    prefix: 'DA42',
    pfd: centers[0],
    mfd: centers[1],
    z: z - 0.009,
    maxRpm: 2300,
    tapeMax: 200,
    mfdReadouts: false,
  });
  Object.assign(sources, {
    propNormalized2: { component: 'aircraftState', path: ['engines', 'engine-2', 'rpm'] },
    gear: { component: 'aircraftState', path: ['gearPosition'] },
    flapPosition: { component: 'aircraftState', path: ['flapPosition'] },
  });
  Object.assign(derived, {
    propRpm2: { op: 'multiply', args: ['propNormalized2', 2300] },
    rpmTens2: { op: 'divide', args: ['propRpm2', 10] },
    rpmRound2: { op: 'add', args: ['rpmTens2', 0.5] },
    rpmWhole2: { op: 'floor', args: ['rpmRound2'] },
    rpmDisplay2: { op: 'multiply', args: ['rpmWhole2', 10] },
  });
  // DA42 EIS uses vertical twin sliders, not the Baron/King Air circular tachometer.
  const [mx, my] = centers[1],
    cx = mx + 0.079;
  sheet(d, rect(mx, my, 0.211328, 0.158496, z - 0.003), black, [0, 0, -1]);
  for (const [label, base, high] of [
    ['LOAD %', my + 0.048, 100],
    ['RPM', my + 0.015, 3000],
  ]) {
    const height = 0.024;
    for (const side of [-1, 1]) {
      d.rod(
        [cx + side * 0.012, base - height / 2, z - 0.013],
        [cx + side * 0.012, base + height / 2, z - 0.013],
        0.0009,
        d.green,
      );
      for (let t = 0; t <= 5; t++)
        d.rod(
          [cx + side * 0.012, base - height / 2 + (t * height) / 5, z - 0.014],
          [cx + side * 0.009, base - height / 2 + (t * height) / 5, z - 0.014],
          0.0005,
          ink,
        );
    }
    for (let t = 1; t <= 5; t++)
      d.text(
        String((t * high) / 5),
        [cx, base - height / 2 + (t * height) / 5, z - 0.015],
        0.0028,
        Math.PI,
        ink,
      );
    d.text(label, [cx, base - height / 2 - 0.004, z - 0.015], 0.0035, Math.PI, ink);
    if (label === 'RPM')
      for (const [index, side, source, display] of [
        [1, 1, 'propRpm', 'rpmDisplay'],
        [2, -1, 'propRpm2', 'rpmDisplay2'],
      ]) {
        const g = group(cabin, `DA42-RPM-slider-${index}`, [
            cx + side * 0.017,
            base - height / 2,
            z - 0.016,
          ]),
          dd = detailKit(g, g.name);
        sheet(
          dd,
          [
            [0, 0, 0],
            [-side * 0.004, 0.002, 0],
            [0, 0.003, 0],
          ],
          ink,
          [0, 0, -1],
        );
        dd.finish();
        bindings.push({
          node: g.name,
          source,
          property: 'position',
          axis: 'y',
          scale: height / 3000,
          min: 0,
          max: height,
          responseSeconds: 0.1,
        });
        inst.available(`RPM-slider-${index}`, source, g.name);
        inst.readout(
          `MFD-rpm-${index}`,
          [cx + side * 0.013, base - height / 2 - 0.009, z - 0.017],
          display,
          4,
          0.0038,
        );
        d.rod(
          [cx + side * 0.012, base - height / 2 + (height * 2300) / 3000, z - 0.015],
          [cx + side * 0.012, base + height / 2, z - 0.015],
          0.0011,
          red,
        );
      }
    else {
      d.rod(
        [cx - 0.015, base - 0.01, z - 0.016],
        [cx + 0.015, base + 0.01, z - 0.016],
        0.0008,
        red,
      );
      d.rod(
        [cx + 0.015, base - 0.01, z - 0.016],
        [cx - 0.015, base + 0.01, z - 0.016],
        0.0008,
        red,
      );
    }
  }
  for (const [i, label] of [
    'FUEL FLOW',
    'OIL TEMP',
    'OIL PRES',
    'COOLANT',
    'FUEL TEMP',
    'FUEL QTY',
  ].entries())
    d.text(`${label} --`, [cx, my - 0.019 - i * 0.009, z - 0.015], 0.0034, Math.PI, ink);
  d.rod([mx + 0.045, my - 0.075, z - 0.015], [mx + 0.045, my + 0.075, z - 0.015], 0.0006, ink);
  d.text('MAP DATA', [mx - 0.022, my + 0.005, z - 0.015], 0.008, Math.PI, ink, 'display');
  d.text('UNAVAILABLE', [mx - 0.022, my - 0.009, z - 0.015], 0.006, Math.PI, ink, 'display');
  // Optional MD302 above the radios; independent attitude and air-data apertures.
  sheet(
    d,
    rect(md[0], md[1], 0.14, 0.067, z - 0.006),
    black,
    [0, 0, -1],
    [
      rect(md[0] + 0.034, md[1], 0.056, 0.041, z - 0.006),
      rect(md[0] - 0.034, md[1], 0.056, 0.041, z - 0.006),
    ],
  );
  inst.horizon('MD302-horizon', [md[0] + 0.034, md[1], z + 0.006], 0.056, 0.041);
  d.box([0.056, 0.041, 0.002], [md[0] - 0.034, md[1], z], black);
  inst.readout(
    'MD302-speed',
    [md[0] - 0.025, md[1] + 0.008, z - 0.01],
    'knots',
    3,
    0.007,
    ink,
    false,
    true,
  );
  inst.readout(
    'MD302-altitude',
    [md[0] - 0.034, md[1] - 0.009, z - 0.01],
    'feet',
    5,
    0.0055,
    ink,
    true,
    true,
  );
  d.text('TAS GEO', [md[0] - 0.034, md[1] + 0.019, z - 0.012], 0.003, Math.PI, ink);
  pt.knob(md[0], md[1] - 0.025, z - 0.016, 0.005);
  for (const [u, v] of [
    [176, 330],
    [827, 330],
  ])
    pt.vent(px(u), py(v), z - 0.022, 'round', 0.069);
  inst.headingDrum('compass', at(636, 218, -0.018), 0.025, 'trueHeading');
  pt.gauge(px(765), py(223), z - 0.015, 0.021, black, false);
  d.text('O2 INOP', at(765, 247, -0.018), 0.004, Math.PI, ink);
  // Lights, ECU/voter controls, engine masters and circuit breakers in the photographed banks.
  for (const u of [248, 275]) pt.knob(px(u), py(227), z - 0.023, 0.009);
  for (const u of [304, 320, 335, 350])
    beveledBox(d, [0.011, 0.026, 0.008], at(u, 228, -0.012), headliner, 0.002);
  beveledBox(d, [0.026, 0.045, 0.012], at(375, 225, -0.016), red, 0.004);
  d.text('EMERGENCY', at(375, 246, -0.023), 0.0037, Math.PI, ink);
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 4; j++) {
      const u = 152 + j * 18,
        v = 370 + i * 17;
      pt.knob(px(u), py(v), z - 0.019, 0.0035);
      d.rod(at(u, v, -0.021), at(u, v - 4, -0.033), 0.0018, m.metal);
    }
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 8; col++) {
      if (row < 2 && col > 3) continue;
      pt.knob(px(725 + col * 17), py(305 + row * 23), z - 0.019, 0.004);
    }
  for (let col = 0; col < 8; col++) pt.knob(px(725 + col * 17), py(430), z - 0.019, 0.004);
  beveledBox(d, [0.042, 0.086, 0.008], at(737, 306, -0.009), black, 0.003);
  for (const u of [728, 747]) pt.knob(px(u), py(295), z - 0.02, 0.005);
  d.box([0.012, 0.028, 0.009], at(745, 321, -0.017), red);
  beveledBox(d, [0.028, 0.04, 0.008], at(719, 226, -0.012), black, 0.003);
  d.box([0.008, 0.022, 0.008], at(719, 227, -0.017), red);
  const ax = px(461);
  beveledBox(d, [0.026, 0.195, 0.012], [ax, py(327), z - 0.01], black, 0.003);
  for (let row = 0; row < 12; row++)
    for (const dx of [-0.007, 0.007])
      d.box([0.008, 0.004, 0.004], [ax + dx, py(274 + row * 10), z - 0.018], m.accent);
  // The electric master key and the two engine masters are control stations (end of function).
  for (const [u, v, col] of [
    [362, 430, red],
    [382, 430, headliner],
    [527, 430, headliner],
    [544, 430, headliner],
  ])
    beveledBox(d, [0.016, 0.028, 0.008], at(u, v, -0.016), col, 0.002);
  for (const u of [261, 510, 563, 578]) pt.knob(px(u), py(428), z - 0.022, 0.006);
  for (const [text, u, v] of [
    ['LIGHTS', 328, 206],
    ['ENGINE MASTER', 297, 413],
    ['GEAR', 418, 414],
    ['FUEL PUMPS', 536, 414],
    ['FLAPS', 641, 413],
    ['ECU / VOTER', 181, 356],
    ['CB', 782, 413],
  ])
    d.text(text, at(u, v, -0.023), 0.004, Math.PI, ink);
  // Three gear lamps follow measured travel, and the red lamp indicates transit only.
  Object.assign(derived, {
    gearDown: { op: 'greater', args: ['gear', 0.995] },
    gearAboveUp: { op: 'greater', args: ['gear', 0.005] },
    gearBelowDown: { op: 'less', args: ['gear', 0.995] },
    gearTransit: { op: 'and', args: ['gearAboveUp', 'gearBelowDown'] },
  });
  for (const [n, u, v] of [
    [0, 415, 434],
    [1, 405, 444],
    [2, 429, 444],
  ]) {
    const g = group(cabin, `DA42-gear-lamp-${n}`, at(u, v, -0.026)),
      dd = detailKit(g, g.name);
    dd.add(new T.CircleGeometry(0.0035, 10).rotateY(Math.PI), d.green);
    dd.finish();
    bindings.push({
      node: g.name,
      source: 'gearDown',
      property: 'visible',
      scale: 1,
      missing: 'hide',
    });
  }
  const warn = group(cabin, 'DA42-gear-transit', at(417, 425, -0.026)),
    wd = detailKit(warn, warn.name);
  wd.add(new T.CircleGeometry(0.0035, 10).rotateY(Math.PI), red);
  wd.finish();
  bindings.push({
    node: warn.name,
    source: 'gearTransit',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  // Landing-gear selector: the white wheel-shaped knob on its short lever.
  const gear = group(cabin, 'DA42-gear-selector', at(453, 430, -0.002)),
    gd = detailKit(gear, gear.name);
  gaGearSwitch(gd, { length: 0.024, radius: 0.011, palette: { black: headliner } });
  gd.finish();
  bindings.push({
    node: gear.name,
    source: 'gear',
    property: 'position',
    axis: 'y',
    scale: -0.024,
  });
  // Adjacent lights illuminate during transit as described by AFM 7-6.
  derived.flapUpOn = { op: 'less', args: ['flapPosition', 20 / 42 - 0.001] };
  derived.flapAppLow = { op: 'greater', args: ['flapPosition', 0.001] };
  derived.flapAppHigh = { op: 'less', args: ['flapPosition', 0.999] };
  derived.flapAppOn = { op: 'and', args: ['flapAppLow', 'flapAppHigh'] };
  derived.flapLdgOn = { op: 'greater', args: ['flapPosition', 20 / 42 + 0.001] };
  for (const [i, label, source] of [
    [0, 'UP', 'flapUpOn'],
    [1, 'APP', 'flapAppOn'],
    [2, 'LDG', 'flapLdgOn'],
  ]) {
    const pos = at(633, 427 + i * 8, -0.025),
      g = group(cabin, `DA42-flap-lamp-${i}`, pos),
      dd = detailKit(g, g.name);
    dd.add(new T.CircleGeometry(0.0026, 10).rotateY(Math.PI), i ? ink : d.green);
    dd.finish();
    bindings.push({ node: g.name, source, property: 'visible', scale: 1, missing: 'hide' });
    d.text(label, at(620, 427 + i * 8, -0.026), 0.0035, Math.PI, ink);
  }
  // Flap selector: a small airfoil knob on its lever (UP, APP, LDG).
  const flap = group(cabin, 'DA42-flap-selector', at(653, 427, -0.002)),
    fd = detailKit(flap, flap.name);
  flapSelectorGeometry(fd, { style: 'airfoil', scale: 0.75 });
  fd.finish();
  bindings.push({
    node: flap.name,
    source: 'flapPosition',
    property: 'position',
    axis: 'y',
    scale: -16 * k,
  });
  // Two power levers only: no fictional propeller or mixture levers in an AE300 cockpit.
  beveledBox(d, [0.17, 0.22, 0.98], [0, 0.88, 0.31], face, 0.025);
  const upright = group(cabin, 'DA42-lower-console', [0, 1.12, 1.13]),
    ud = detailKit(upright, upright.name);
  upright.rotation.x = 0.14;
  beveledBox(ud, [0.083, 0.23, 0.03], [0, 0, 0], face, 0.008);
  ud.ring(0.022, 0.004, [0, 0.065, -0.02], m.metal);
  for (const x of [-0.024, 0.024]) {
    ud.box([0.003, 0.08, 0.005], [x, -0.045, -0.02], black);
    ud.box([0.011, 0.009, 0.015], [x, -0.067, -0.027], m.metal);
  }
  ud.finish();
  // The pedestal under the panel's centre, from the floor to the firewall, that carries the
  // parking-brake plate (which hung 2 cm short of everything).
  beveledBox(d, [0.083, 0.46, 0.2], [0, 1.0, 1.245], face, 0.01);
  for (const side of [-1, 1]) {
    // Power levers: flat blades under broad black T grips, one per engine.
    const g = group(cabin, `DA42-power-${side}`, [side * 0.035, 1.0, 0.43]),
      ld = detailKit(g, g.name);
    leverGeometry(ld, { style: 'throttle-t', height: 0.085, scale: 0.95 });
    ld.finish();
    bindings.push({
      node: g.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      offset: -0.35,
      scale: 0.7,
    });
    d.box([0.003, 0.006, 0.29], [side * 0.035, 1.001, 0.43], black);
  }
  d.add(
    new T.CylinderGeometry(0.046, 0.046, 0.026, 24).rotateZ(Math.PI / 2),
    black,
    [0, 1.0, 0.16],
  );
  for (const x of [-0.05, 0.05]) {
    d.ring(0.023, 0.003, [x, 1.002, -0.08], m.metal, 'y');
    d.rod([x, 1.008, -0.1], [x, 1.008, -0.055], 0.006, red);
  }
  for (const side of [-1, 1]) {
    // Control sticks in leather boots: a slim grip with the trim hat, PTT and autopilot
    // disconnect under the thumb.
    const g = group(cabin, `DA42-stick-${side}`, [side * 0.28, 0.99, 0.5]),
      sd = detailKit(g, g.name);
    stickGeometry(sd, { style: 'cyclic', height: 0.28, rake: 0.025, shaft: 0.012, scale: 1.05 });
    sd.finish();
    bindings.push(
      { node: g.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.26 },
      { node: g.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.3 },
    );
    for (const j of [-1, 1]) {
      const g = group(cabin, `DA42-pedal-${side}-${j}`, [side * 0.27 + j * 0.08, 0.86, 1.21]),
        pd = detailKit(g, g.name);
      gaPedal(pd, { side: j, drop: 0.05, width: 0.11, tread: partPalette().tread });
      pd.finish();
      bindings.push({
        node: g.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        scale: -j * 0.04,
      });
    }
    beveledBox(d, [0.025, 0.25, 1.5], [side * 0.54, 1.06, -0.1], leather, 0.008);
    d.rod([side * 0.51, 1.15, 0.46], [side * 0.51, 1.15, -0.1], 0.024, m.dark);
    d.box([0.019, 0.03, 0.11], [side * 0.51, 1.09, 0.23], red);
  }
  // Cabin floor trimmed to the sections: a full-width slab poked out of the narrowing aft belly.
  // It runs under the firewall's foot: stopping 5 cm short left a bright slit of the white belly
  // skin below the pedals.
  fittedFloor(d, m.rings, m.dark, {
    y: 0.7735,
    front: 1.35,
    back: -1.09,
    width: 1.02,
    thickness: 0.027,
  });
  // The firewall and molded side panels close the footwells below the dashboard, trimmed to the
  // belly's curve: a square firewall poked its lower corners out through the nose skin.
  const fw = 1.345,
    fwYs = [0.775, 0.8, 0.85, 0.9, 1.0, 1.1, 1.23],
    within = (zz, y, x) => Math.min(x, m.skinX(zz, y) - 0.012);
  sheet(
    d,
    [
      ...fwYs.map((y) => [within(fw, y, 0.49), y, fw]),
      ...fwYs.toReversed().map((y) => [-within(fw, y, 0.49), y, fw]),
    ],
    face,
    [0, 0, -1],
  );
  for (const side of [-1, 1])
    sheet(
      d,
      [
        [side * within(1.34, 0.78, 0.49), 0.78, 1.34],
        [side * 0.49, 1.27, 1.34],
        [side * 0.545, 1.24, 0.45],
        [side * 0.545, 1.23, -0.97],
        [side * within(-0.97, 0.78, 0.515), 0.78, -0.97],
      ],
      leather,
      [-side, 0, 0],
    );
  // Rear seats 2 cm further in than the front pair: at 0.29 their back edges grazed through the
  // flat rear side windows, which cut inside the curved skin.
  for (const [n, x, zz] of [
    [0, 0.28, 0.24],
    [1, -0.28, 0.24],
    [2, 0.27, -0.71],
    [3, -0.27, -0.71],
  ]) {
    const sg = group(cabin, `DA42-seat-${n}`, [x, n < 2 ? 0.93 : 0.96, zz]),
      sd = detailKit(sg, sg.name);
    beveledBox(sd, [0.44, 0.1, 0.48], [0, 0, 0], leather, 0.036);
    beveledBox(sd, [0.31, 0.02, 0.36], [0, 0.06, 0.02], m.dark, 0.017);
    const shape = new T.Shape();
    const contour = [
      [-0.18, 0.02],
      [-0.21, 0.13],
      [-0.19, 0.42],
      [-0.12, 0.54],
      [0.12, 0.54],
      [0.19, 0.42],
      [0.21, 0.13],
      [0.18, 0.02],
    ];
    contour.forEach(([x, y], i) => {
      if (i) shape.lineTo(x, y);
      else shape.moveTo(x, y);
    });
    shape.closePath();
    const back = sd.add(
      new T.ExtrudeGeometry(shape, {
        depth: 0.07,
        steps: 1,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.022,
        bevelSegments: 2,
        curveSegments: 1,
      }),
      leather,
      [0, 0, -0.25],
    );
    back.rotation.x = -0.13;
    beveledBox(sd, [0.28, 0.35, 0.025], [0, 0.28, -0.16], m.dark, 0.022);
    beveledBox(sd, [0.28, 0.17, 0.11], [0, 0.6, -0.24], leather, 0.03);
    sd.rod([-0.16, 0.55, -0.12], [0.14, 0.07, -0.05], 0.013, m.dark);
    sd.rod([-0.17, 0.07, -0.1], [0.16, 0.07, 0.14], 0.011, m.dark);
    sd.box([0.034, 0.014, 0.025], [0, 0.085, 0], m.metal);
    sd.finish();
  }
  // Baggage floor trimmed to the tapering aft cabin so it stays inside the skin.
  fittedFloor(d, m.rings, leather, {
    y: 0.8525,
    front: -1.115,
    back: -1.765,
    width: 0.94,
    thickness: 0.025,
  });
  sheet(
    d,
    [0.85, 0.85, 1.45, 1.45].map((y, n) => {
      const x = Math.min(n < 2 ? 0.42 : 0.35, m.skinX(-1.76, y) - 0.015);
      return [n % 3 ? x : -x, y, -1.76];
    }),
    headliner,
    [0, 0, 1],
  );
  for (let i = -3; i <= 3; i++)
    d.rod([i * 0.12, 0.87, -1.13], [i * 0.1, 1.25, -1.65], 0.003, m.dark);
  for (let j = 0; j < 5; j++)
    d.rod(
      [-0.35, 0.87 + j * 0.08, -1.13 - j * 0.11],
      [0.35, 0.87 + j * 0.08, -1.13 - j * 0.11],
      0.003,
      m.dark,
    );
  // Gray liners over the white skin below the canopy sill (the molded side panels stop short
  // of it), from below the floor: the slot between the floor's edge and the side panels showed
  // a bright strip of bare belly skin beside the pedals.
  cabinLiner(d, root, {
    zFrom: 1.34,
    zTo: -1.1,
    yFrom: 0.7,
    yTo: 1.36,
    material: leather,
    zSteps: 12,
    rows: 4,
    reach: 0.64,
  });
  // Kick panels over the wing-root ribs, which stood white inside the footwell walls.
  for (const side of [-1, 1])
    beveledBox(d, [0.05, 0.24, 0.5], [side * 0.485, 0.9, 0.78], leather, 0.015);
  // Padded sill rails over the white skin edge the canopy closes on.
  for (const side of [-1, 1])
    d.add(
      tube(
        Array.from({ length: 15 }, (_, i) => {
          const zz = 1.16 - i * 0.15;
          return [side * (m.skinX(zz, 1.25) - 0.02), 1.262, zz];
        }),
        0.016,
        10,
      ),
      leather,
    );
  d.finish();
  // Electric master key and the guarded L/R engine master switches on the lower left panel
  // (under the ENGINE MASTER legend); the parking-brake knob on the lower center console.
  const stations = [
    {
      action: 'engine',
      style: 'key',
      at: at(235, 428, -0.001),
      label: 'ELECT MASTER',
      labelAt: [0, 0.022, -0.002],
      labelHeight: 0.0038,
    },
    {
      action: 'engine',
      engine: 0,
      style: 'guarded',
      at: at(287, 430, -0.001),
      label: 'L',
      labelAt: [0, -0.02, -0.002],
      labelHeight: 0.0045,
    },
    {
      action: 'engine',
      engine: 1,
      style: 'guarded',
      at: at(318, 430, -0.001),
      label: 'R',
      labelAt: [0, -0.02, -0.002],
      labelHeight: 0.0045,
    },
    {
      action: 'brake',
      style: 'tee',
      at: [0, 1.135, 1.112],
      rotation: [0.14, 0, 0],
      label: 'PARK BRAKE',
      labelAt: [0, 0.02, -0.002],
      labelHeight: 0.004,
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}

/**
 * The glareshield deck from the panel's brow (`rear`: sill to sill over the arch) forward to the
 * windshield's base just behind the canopy's front frame, under the glass and inside the walls.
 * Without it the panel stood alone and the windshield showed the empty bay ahead of it.
 */
function glareshield(d, m, rear, sill) {
  const front = 1.69,
    inset = 0.015,
    // The canopy's lower edge at the front: left sill, the roof chain (points 4..0, 17..14) and
    // the right sill, each sill between a shoulder and its belt point.
    chain = [4, 3, 2, 1, 0, 17, 16, 15, 14],
    ring = m.sectionAt(front),
    sillPoint = (s, b) => {
      const f = (s[1] - sill) / (s[1] - b[1]);
      return [s[0] + (b[0] - s[0]) * f, sill];
    },
    edge = [
      sillPoint(ring[4], ring[5]),
      ...chain.map((n) => ring[n]),
      sillPoint(ring[14], ring[13]),
    ],
    // Each point moved `inset` along the inward normal (the path runs left to right over the top).
    base = edge.map(([x, y], n) => {
      const a = edge[Math.max(0, n - 1)],
        b = edge[Math.min(edge.length - 1, n + 1)],
        tx = b[0] - a[0],
        ty = b[1] - a[1],
        l = Math.hypot(tx, ty);
      return [x - (inset * ty) / l, y + (inset * tx) / l, front];
    });
  const resample = (points, count) => {
    const lengths = [0];
    for (let i = 1; i < points.length; i++)
      lengths.push(
        lengths[i - 1] +
          Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]),
      );
    return Array.from({ length: count }, (_, k) => {
      const s = (lengths.at(-1) * k) / (count - 1),
        i = Math.min(
          points.length - 1,
          Math.max(
            1,
            lengths.findIndex((l) => l >= s),
          ),
        ),
        f = (s - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1);
      return points[i - 1].map((v, c) => v + (points[i][c] - v) * f);
    });
  };
  // Height of the canopy roof over x at a station (the side glass is the skin width's job).
  const roofY = (z, x) => {
    const r = m.sectionAt(z),
      c = chain.map((n) => r[n]);
    for (let n = 0; n < c.length - 1; n++) {
      const [x0, y0] = c[n],
        [x1, y1] = c[n + 1];
      if ((x - x0) * (x - x1) <= 0 && x0 !== x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    return Infinity;
  };
  const count = 33,
    rows = 8,
    back = resample(rear, count),
    fore = resample(base, count),
    grid = Array.from({ length: rows + 1 }, (_, i) => {
      const t = i / rows;
      return back.map((b, n) => {
        const f = fore[n],
          z = b[2] + (f[2] - b[2]) * t;
        let x = b[0] + (f[0] - b[0]) * t,
          y = b[1] + (f[1] - b[1]) * t;
        // A slight crown along the top so the deck reads as a molding, not a ruled sheet.
        y += 0.02 * Math.sin(Math.PI * t) * Math.min(1, Math.max(0, (y - 1.35) / 0.15));
        const wall = m.skinX(z, y) - 0.012;
        if (Math.abs(x) > wall) x = Math.sign(x) * wall;
        return [x, Math.min(y, roofY(z, x) - 0.012), z];
      });
    });
  for (let i = 0; i < rows; i++)
    for (let n = 0; n < count - 1; n++) {
      const a = grid[i][n],
        b = grid[i + 1][n],
        c = grid[i + 1][n + 1],
        e = grid[i][n + 1];
      quad(d, a, b, c, e, m.dark, [-Math.sign(a[0] + e[0]), 1, 0]);
    }
}
