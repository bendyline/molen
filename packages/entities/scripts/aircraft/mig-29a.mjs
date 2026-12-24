/** MiG-29A 9.12, unarmed. Dimensions and fin cant from GAF T.O. 1F-MIG29-1;
 * sections from the cited three-view, analog cabin from IrasD's period photos.
 * +Y up, +Z forward, +X pilot left. Ground-contact datum.
 */

import { windscreenHood } from './cockpit-fit.mjs';
import {
  contour,
  lathe,
  leverGeometry,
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
  hood,
} from './console-panels.mjs';
import { glassScreen } from './glass-screens.mjs';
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
import { breakers, fighterCell, sillLug, wallPanel } from './us-fighter-kit.mjs';

export const mig29Frame = () => ({
  heli: false,
  fighter: true,
  large: false,
  radius: 0.58,
  cy: 2.13,
  ry: 0.52,
  cabinZ: 3.4,
  cabinWidth: 0.88,
  eye: [0, 3.05, 3.4],
  panelZ: 4.2,
  floor: 1.7,
});

export function buildMiG29A(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('MiG29-gray-green', '#a0aaa3', { side: T.DoubleSide }),
    radome = mat('MiG29-radome', '#87938f'),
    upper = mat('MiG29-upper', '#697f73', { side: T.DoubleSide }),
    seam = mat('MiG29-seal', '#384441'),
    dark = mat('MiG29-duct', '#161e1d', { side: T.DoubleSide }),
    metal = mat('MiG29-alloy', '#b2b9b5', { metalness: 0.7 }),
    hot = mat('MiG29-nozzle', '#7a7b72', { side: T.DoubleSide, metalness: 0.45 }),
    glass = mat('MiG29-glass', '#7f9895', {
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    });
  const d = detailKit(root, 'MiG29-airframe'),
    bindings = [];
  const hinge = (g, axis, dir) => {
    const mount = group(g.parent, `${g.name}-mount`, g.position.toArray());
    mount.quaternion.setFromUnitVectors(new T.Vector3(...axis), new T.Vector3(...dir).normalize());
    const inv = mount.quaternion.clone().invert();
    g.traverse((n) => {
      if (n.isMesh) n.geometry.applyQuaternion(inv);
    });
    mount.add(g);
    g.position.set(0, 0, 0);
  };
  // SVG body: nose x=83, exhaust=973, stabilator trailing edge=1065; 60.32 px/m.
  const noseZ = 8.14,
    px = 60.32,
    z = (u) => noseZ - (u - 83) / px,
    y = (v) => 4.73 - (v - 12) / px;
  const sections = [
    [83, 0.005, 190, 191],
    [110, 0.16, 177, 197],
    [150, 0.31, 161, 204],
    [193, 0.43, 152, 202],
    [262, 0.49, 139, 200],
    [310, 0.51, 133, 198],
    [408, 0.5, 124, 197],
    [445, 0.48, 127, 195],
    [550, 0.47, 128, 197],
    [650, 0.4, 142, 199],
    [743, 0.3, 153, 201],
    [840, 0.2, 169, 204],
    [930, 0.04, 179, 208],
  ];
  const rings = sections.map(([u, w, top, bottom]) => ({
    z: z(u),
    points: Array.from({ length: 24 }, (_, j) => {
      const a = (j * Math.PI) / 12;
      return [Math.sin(a) * w, (y(top) + y(bottom)) / 2 + (Math.cos(a) * (y(top) - y(bottom))) / 2];
    }),
  }));
  loft(d, rings.slice(0, 4), radome);
  loft(d, rings.slice(3), paint, {
    caps: false,
    skip: (i, j) => i >= 1 && i < 4 && (j < 4 || j >= 20),
  });
  for (const i of [3, 4, 8, 9])
    outline(
      d,
      rings[i].points.map((q) => [q[0] * 1.004, q[1], rings[i].z]),
      0.003,
      seam,
    );
  d.rod([0, y(191), 8.14], [0, y(197), 9.18], 0.014, metal);
  for (const side of [-1, 1]) {
    d.rod([side * 0.012, y(193), 8.72], [side * 0.065, y(193), 8.65], 0.006, metal);
  }
  // The bubble stands proud of the spine with full sides (superellipse arch), as photographed.
  const canopy = [
    [262, 0.025, 139, 138],
    [310, 0.35, 132, 99],
    [325, 0.4, 130, 95],
    [365, 0.43, 126, 92],
    [408, 0.39, 124, 97],
    [435, 0.2, 126, 102],
    [445, 0.025, 127, 122],
  ];
  const cr = canopy.map(([u, w, b, t]) => ({
    z: z(u),
    points: Array.from({ length: 17 }, (_, j) => {
      const c = Math.cos((j * Math.PI) / 16),
        s = Math.sin((j * Math.PI) / 16);
      return [
        Math.sign(c) * Math.pow(Math.abs(c), 0.8) * w,
        y(b) + Math.pow(s, 0.8) * (y(t) - y(b)),
      ];
    }),
  }));
  loft(d, cr, glass, { caps: false, skip: (_, j) => j === 16 });
  for (const i of [0, 1, 6])
    outline(
      d,
      cr[i].points.map((q) => [...q, cr[i].z]),
      i === 1 ? 0.024 : 0.018,
      paint,
      false,
    );
  for (const j of [0, 16])
    outline(
      d,
      cr.map((r) => [...r.points[j], r.z]),
      0.024,
      paint,
      false,
    );
  // The frames' inboard faces are the dark canopy seal: from the seat the windscreen bow and the
  // sill rails read dark, as in the cockpit photographs, not as the gray-green paint outside.
  outline(
    d,
    cr[1].points.map(([x, yy]) => [x * 0.97, yy - 0.008, cr[1].z - 0.014]),
    0.022,
    seam,
    false,
  );
  for (const j of [0, 16])
    outline(
      d,
      cr
        .slice(1, -1)
        .map((r) => [
          r.points[j][0] - Math.sign(r.points[j][0]) * 0.013,
          r.points[j][1] + 0.006,
          r.z,
        ]),
      0.018,
      seam,
      false,
    );
  // Continuous inner sills close the gap between the sloping canopy rails and tub. They face the
  // pilot, so they wear the dark seal color: in exterior paint they lined the cockpit gray-green.
  for (const side of [-1, 1])
    for (let i = 0; i < cr.length - 1; i++) {
      const a = cr[i],
        b = cr[i + 1],
        j = side === 1 ? 0 : 16;
      quad(
        d,
        [...a.points[j], a.z],
        [...b.points[j], b.z],
        [side * 0.44, 2.42, b.z],
        [side * 0.44, 2.42, a.z],
        seam,
        [-side, 0, 0],
      );
    }
  // Side shoulders join the hollow forebody to the canopy rails.
  const shoulderAt = (zz, j) => {
    const i = rings.findIndex(
      (r, index) => index < rings.length - 1 && r.z >= zz && rings[index + 1].z <= zz,
    );
    const a = rings[i],
      b = rings[i + 1],
      t = (zz - a.z) / (b.z - a.z);
    return [
      a.points[j][0] + (b.points[j][0] - a.points[j][0]) * t,
      a.points[j][1] + (b.points[j][1] - a.points[j][1]) * t,
      zz,
    ];
  };
  for (const side of [-1, 1])
    for (let i = 0; i < cr.length - 1; i++) {
      const a = cr[i],
        b = cr[i + 1],
        j = side === 1 ? 4 : 20;
      const rail = side === 1 ? 0 : 16;
      quad(
        d,
        shoulderAt(a.z, j),
        shoulderAt(b.z, j),
        [...b.points[rail], b.z],
        [...a.points[rail], a.z],
        paint,
        [side, 1, 0],
      );
    }
  // Seal the curved forebody section against the canopy at both ends.
  for (const [body, canopyRing, normal] of [
    [rings[4], cr[0], 1],
    [rings[7], cr.at(-1), -1],
  ])
    sheet(
      d,
      [
        ...[4, 3, 2, 1, 0, 23, 22, 21, 20].map((j) => [...body.points[j], body.z]),
        ...canopyRing.points.toReversed().map((p) => [...p, canopyRing.z]),
      ],
      paint,
      [0, 0, normal],
    );
  for (let j = 0; j < 17; j++)
    d.add(new T.SphereGeometry(0.0038, 5, 3), metal, [
      cr[1].points[j][0],
      cr[1].points[j][1] + 0.014,
      cr[1].z,
    ]);
  // Dorsal hump: the canopy runs into a raised spine that falls gently to the wing box
  // (3.16m at the canopy end, about 3.0m at z 1.5, joining the body by z 0.2).
  loft(
    d,
    [
      [2.25, 0.3, 3.16, 2.55],
      [2.0, 0.37, 3.13, 2.52],
      [1.5, 0.38, 3.02, 2.5],
      [0.9, 0.34, 2.88, 2.5],
      [0.2, 0.2, 2.78, 2.5],
    ].map(([zz, w, t, b]) => ({
      z: zz,
      points: [
        ...Array.from({ length: 13 }, (_, k) => {
          const a = -Math.PI / 2 + (k * Math.PI) / 12;
          return [Math.sin(a) * w, b + (t - b) * Math.pow(Math.cos(a), 0.8)];
        }),
        [0, b - 0.05],
      ],
    })),
    paint,
  );
  // Offset IRST ball ahead of the windscreen, port-side built-in cannon fairing only.
  d.add(new T.SphereGeometry(0.12, 16, 10).scale(1, 0.8, 1), dark, [-0.2, 2.64, z(250)]);
  d.add(new T.SphereGeometry(0.085, 12, 8), glass, [-0.2, 2.65, z(245)]);
  beveledBox(d, [0.25, 0.11, 0.3], [-0.2, 2.55, z(253)], paint, 0.025);
  d.rod([0.67, 2.18, 3.5], [0.67, 2.18, 3.85], 0.038, dark);
  // The last column holds the underside above each inlet, from ahead of the lip to
  // just behind the recessed fan. Only the narrow keel between the ducts drops to b.
  const broad = [
    [270, 0.44, 2.3, 1.65],
    [360, 0.88, 2.38, 1.67, 2.13],
    [445, 1.28, 2.36, 1.66, 2.13],
    [550, 1.64, 2.29, 1.66, 2.17],
    [614, 1.65, 2.23, 1.664, 2.16],
    [720, 1.67, 2.13, 1.67],
    [840, 1.5, 2.02, 1.69],
    // Ends ahead of the nozzle bulkhead so no lifting-body skin shows inside the exhausts.
    [912, 1.22, 1.91, 1.73],
    [922, 0.05, 1.88, 1.78],
  ];
  // The LERX underside is a thin, nearly flat blade that curves down into the body, not one
  // flat wedge facet from the leading edge to the belly.
  const br = broad.map(([u, w, t, b, roof]) => {
    const flank = [
      [w * 0.6, t + 0.02],
      [w, t - 0.03],
      [w, t - 0.065],
      [w * 0.84, Math.max(roof ?? b, t - 0.1 - (t - b) * 0.05)],
      roof ? [0.45, roof] : [w * 0.68, t - 0.065 - (t - 0.065 - b) * 0.45],
      [roof ? 0.38 : w * 0.6, b],
    ];
    return {
      z: z(u),
      points: [
        [0, t + 0.07],
        ...flank,
        [0, b - 0.02],
        ...flank.toReversed().map(([x, y]) => [-x, y]),
      ],
    };
  });
  // Do not lay a center roof across the cockpit aperture: front sections are separate shoulders.
  loft(d, br, paint, { caps: false, skip: (i, j) => i < 3 && (j === 0 || j === 13) });
  // Height of the lifting body's upper skin at |x| and station z (its three upper facets).
  const broadTop = (xx, zz) => {
    const i = Math.max(0, br.findIndex((r) => r.z < zz) - 1),
      a = br[i],
      b = br[i + 1],
      f = (zz - a.z) / (b.z - a.z),
      pts = [0, 1, 2].map((k) => a.points[k].map((v, n) => v + (b.points[k][n] - v) * f));
    for (let k = 0; k < 2; k++)
      if (xx <= pts[k + 1][0] || k === 1) {
        const g = (xx - pts[k][0]) / (pts[k + 1][0] - pts[k][0]);
        return pts[k][1] + (pts[k + 1][1] - pts[k][1]) * g;
      }
  };
  // Join the widening wing-root shoulders to the tub at both profiles' stations.
  const joins = [
    ...new Set([
      ...br.slice(0, 4).map((r) => r.z),
      ...rings.filter((r) => r.z < br[0].z && r.z > br[3].z).map((r) => r.z),
    ]),
  ].sort((a, b) => b - a);
  const broadAt = (zz, j) => {
    const i = br.findIndex(
      (r, index) => index < br.length - 1 && r.z >= zz && br[index + 1].z <= zz,
    );
    const a = br[i],
      b = br[i + 1],
      t = (zz - a.z) / (b.z - a.z);
    return [
      a.points[j][0] + (b.points[j][0] - a.points[j][0]) * t,
      a.points[j][1] + (b.points[j][1] - a.points[j][1]) * t,
      zz,
    ];
  };
  for (const side of [-1, 1])
    for (let i = 0; i < joins.length - 1; i++) {
      const a = joins[i],
        b = joins[i + 1],
        body = side === 1 ? 6 : 18,
        outer = side === 1 ? 1 : 13;
      quad(
        d,
        shoulderAt(a, body),
        shoulderAt(b, body),
        broadAt(b, outer),
        broadAt(a, outer),
        paint,
        [side, 1, 0],
      );
    }
  for (const side of [-1, 1]) {
    // Intakes and engine pods sit close under the lifting body: compressor faces about 0.95m
    // and nozzles 0.86m off the centreline (three-view and rear photographs), leaving the
    // narrow tunnel and brake-chute fairing between round, not squashed, RD-33 nozzles.
    const x = side * 0.95;
    // Rectangular intake lips, aft-sloping lower leading edge, real empty ducts.
    const mouth = [
      [0.5, 2.12, 2.44],
      [1.22, 2.12, 2.44],
      [1.3, 1.13, 1.18],
      [0.55, 1.07, 1.18],
    ].map(([xx, yy, zz]) => [xx * side, yy, zz]);
    const back = [
      [0.46, 2.16, -0.15],
      [1.38, 2.16, -0.15],
      [1.46, 1.03, -0.15],
      [0.47, 0.97, -0.15],
    ].map(([xx, yy, zz]) => [xx * side, yy, zz]);
    // Carry the lip thickness through the throat. Sharing the back edge let the
    // painted pod cut through the dark liner where the rectangle rounds off.
    const inset = (corners, setback) => {
      const center = corners.reduce(
        (sum, p) => sum.map((v, i) => v + p[i] / corners.length),
        [0, 0, 0],
      );
      return corners.map((p) =>
        p.map((v, i) => center[i] + (v - center[i]) * 0.97 - (i === 2 ? setback : 0)),
      );
    };
    const innerMouth = inset(mouth, 0.015),
      innerBack = inset(back, 0);
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4,
        n = new T.Vector3(...mouth[k])
          .sub(new T.Vector3(...mouth[j]))
          .cross(new T.Vector3(...back[j]).sub(new T.Vector3(...mouth[j])))
          .toArray();
      quad(d, mouth[j], mouth[k], back[k], back[j], paint, n);
      quad(d, innerMouth[j], innerMouth[k], innerBack[k], innerBack[j], dark, n);
      quad(d, mouth[j], mouth[k], innerMouth[k], innerMouth[j], paint, [0, 0, 1]);
    }
    outline(d, mouth, 0.015, paint);
    const throat = (corners) => ({
      z: corners[0][2],
      points: Array.from({ length: 28 }, (_, j) => {
        const a = corners[Math.floor(j / 7)],
          b = corners[(Math.floor(j / 7) + 1) % 4],
          t = (j % 7) / 7;
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      }),
    });
    const angle = (j) => -Math.PI / 4 + (j * Math.PI) / 14;
    const compressor = {
      z: -0.65,
      points: Array.from({ length: 28 }, (_, j) => [
        x + side * Math.sin(angle(j)) * 0.37,
        1.74 + Math.cos(angle(j)) * 0.37,
      ]),
    };
    loft(d, [throat(innerBack), compressor], dark, { caps: false });
    // Recessed compressor, inaccessible until the open duct is viewed from ahead.
    sheet(
      d,
      compressor.points.map((p) => [...p, compressor.z]),
      dark,
      [0, 0, 1],
    );
    for (let j = 0; j < 20; j++) {
      const a = (j * Math.PI) / 10;
      d.rod(
        [x + Math.sin(a) * 0.12, 1.74 + Math.cos(a) * 0.12, -0.635],
        [x + Math.sin(a + 0.14) * 0.34, 1.74 + Math.cos(a + 0.14) * 0.34, -0.635],
        0.014,
        hot,
      );
    }
    d.add(new T.ConeGeometry(0.09, 0.18, 16).rotateX(Math.PI / 2), metal, [x, 1.74, -0.55]);
    // Perforated FOD door: on the ground it hangs from the duct roof and closes the main
    // inlet (air then enters through the LERX louvers), so the inlets read as recessed grey
    // panels, not open black holes; it folds flat against the roof as the gear retracts.
    // Recess the hinge far enough for the ribs to tuck behind the dark roof in flight.
    const door = group(root, `MiG29-intake-door-${side === 1 ? 'left' : 'right'}`, [
        side * 0.9,
        2.168,
        1.0,
      ]),
      dd = detailKit(door, door.name);
    sheet(
      dd,
      [
        [-0.395, 0, 0],
        [0.395, 0, 0],
        [0.395, -1.08, -0.44],
        [-0.395, -1.08, -0.44],
      ],
      paint,
      [0, -0.37, 0.93],
    );
    for (let j = 1; j < 8; j++)
      dd.rod(
        [-0.33, -0.135 * j - 0.004, -0.055 * j + 0.011],
        [0.33, -0.135 * j - 0.004, -0.055 * j + 0.011],
        0.012,
        dark,
      );
    dd.finish();
    bindings.push({
      node: door.name,
      source: 'gear',
      property: 'rotation',
      axis: 'x',
      scale: -1.2,
      offset: 1.2,
    });
    const pods = [
      [-0.65, 0.55, 1.57, 0.6, 0.95],
      [-1.6, 0.55, 1.57, 0.61, 0.95],
      [-3.1, 0.55, 1.59, 0.6, 0.93],
      [-4.55, 0.54, 1.61, 0.56, 0.9],
      [-5.1, 0.53, 1.62, 0.53, 0.88],
      [-5.35, 0.51, 1.62, 0.51, 0.87],
      [-6.61, 0.47, 1.62, 0.47, 0.86],
    ];
    const pr = pods.map(([zz, r, cy, ry, cx]) => ({
      z: zz,
      cx: side * cx,
      cy,
      points: Array.from({ length: 28 }, (_, j) => [
        side * cx + side * Math.sin(angle(j)) * r,
        cy + Math.cos(angle(j)) * ry,
      ]),
    }));
    loft(d, [throat(back), ...pr.slice(0, 5)], paint, { caps: false });
    loft(d, pr.slice(4, 6), hot, { caps: false });
    // Fourteen flat convergent petals (double-sided), each ending in a shallow point so the
    // exit reads serrated, as on the RD-33, instead of a smooth cone.
    for (let k = 0; k < 14; k++) {
      const [r0, r1] = [pr[5], pr[6]],
        at = (r, j, s = 1) => [
          r.cx + (r.points[j % 28][0] - r.cx) * s,
          r.cy + (r.points[j % 28][1] - r.cy) * s,
          r.z,
        ],
        mid = at(r1, 2 * k + 1, Math.cos(Math.PI / 14));
      sheet(
        d,
        [
          at(r0, 2 * k),
          at(r0, 2 * k + 2),
          at(r1, 2 * k + 2),
          [mid[0], mid[1], r1.z - 0.08],
          at(r1, 2 * k),
        ],
        hot,
        [mid[0] - r1.cx, mid[1] - r1.cy, -0.05],
      );
    }
    const inner = pr.slice(4).map((r) => ({
      ...r,
      points: r.points.map(([xx, yy]) => [r.cx + (xx - r.cx) * 0.91, r.cy + (yy - r.cy) * 0.91]),
    }));
    loft(d, inner, dark, { caps: false });
    for (let j = 0; j < 28; j++) {
      const k = (j + 1) % 28,
        outer = pr.at(-1),
        inside = inner.at(-1);
      quad(
        d,
        [...outer.points[j], outer.z],
        [...outer.points[k], outer.z],
        [...inside.points[k], inside.z],
        [...inside.points[j], inside.z],
        hot,
        [0, 0, -1],
      );
    }
    // Petal seams follow every nozzle station rather than floating across bends.
    for (let j = 0; j < 14; j++)
      outline(
        d,
        pr.slice(4).map((r) => {
          const [xx, yy] = r.points[j * 2];
          return [r.cx + (xx - r.cx) * 1.004, r.cy + (yy - r.cy) * 1.004, r.z];
        }),
        0.004,
        seam,
        false,
      );
    outline(
      d,
      pr.at(-1).points.map((q) => [...q, -6.61]),
      0.012,
      metal,
    );
    d.add(new T.CircleGeometry(0.44, 28).rotateY(Math.PI), dark, [side * 0.87, 1.62, -5.7]);
    // Upper auxiliary intake louvers feed the engines while the inlet doors are shut: on the
    // ground (gear down, the built pose) each slat hangs open into its recess, and it closes
    // flush as the gear retracts. Each slat lies on the LERX skin, rolled to its 0.08 outboard
    // fall: level boxes at one height stood 1-6 cm proud, a raised dark rim round closed slats.
    const roll = -side * 0.082;
    for (let j = 0; j < 5; j++) {
      const zz = z(446 + j * 13),
        hingeZ = zz + 0.0815,
        lift = broadTop(0.78, hingeZ) + 0.0075,
        on = (dx, dy, dz) => [
          side * 0.78 + dx * Math.cos(roll) - dy * Math.sin(roll),
          lift + dx * Math.sin(roll) + dy * Math.cos(roll),
          hingeZ + dz,
        ];
      // Dark duct opening under each slat only, covered when the slat is closed.
      sheet(
        d,
        [
          on(-0.21, -0.0045, -0.01),
          on(0.21, -0.0045, -0.01),
          on(0.21, -0.0045, -0.125),
          on(-0.21, -0.0045, -0.125),
        ],
        dark,
        [0, 1, 0],
      );
      const mount = group(root, `MiG29-louver-${side === 1 ? 'left' : 'right'}-${j}-mount`, [
        side * 0.78,
        lift,
        hingeZ,
      ]);
      mount.rotation.z = roll;
      const slat = group(mount, `MiG29-louver-${side === 1 ? 'left' : 'right'}-${j}`),
        sd = detailKit(slat, slat.name);
      sd.box([0.45, 0.012, 0.135], [0, 0, -0.0675], paint);
      sd.finish();
      slat.rotation.x = -0.6;
      bindings.push({
        node: slat.name,
        source: 'gear',
        property: 'rotation',
        axis: 'x',
        scale: -0.6,
        offset: 0.6,
      });
    }
    for (const u of [445, 512, 550, 650, 720, 840]) {
      const yy = 2.35 - (u - 445) * 0.001;
      d.rod([side * 0.52, yy, z(u)], [side * (u < 500 ? 1.2 : 1.42), yy - 0.03, z(u)], 0.003, seam);
    }
  }
  // Swept wings with separately hinged leading slats, inboard flaps and outboard ailerons.
  for (const side of [-1, 1]) {
    const label = side === 1 ? 'left' : 'right',
      stations = [
        [1.6, 2.03, z(552), z(809), 0.1],
        [5.5, 1.88, z(778), z(845), 0.026],
        [5.68, 1.87, z(804), z(848), 0.015],
      ];
    const cut = (q, a, b) => [
      side * q[0],
      q[1],
      q[2] + (q[3] - q[2]) * a,
      q[2] + (q[3] - q[2]) * b,
      q[4] * (b - a),
    ];
    wing(
      d,
      stations.map((q) => cut(q, 0.13, 0.76)),
      paint,
    );
    const surface = (name, ss, a, b, source, scale) => {
      const rr = ss.map((q) => cut(q, a, b)),
        pivot = [rr[0][0], rr[0][1], rr[0][2]],
        g = group(root, `MiG29-${name}-${label}`, pivot),
        gd = detailKit(g, g.name);
      wing(
        gd,
        rr.map((q) => [q[0] - pivot[0], q[1] - pivot[1], q[2] - pivot[2], q[3] - pivot[2], q[4]]),
        paint,
      );
      gd.finish();
      hinge(
        g,
        [1, 0, 0],
        [rr.at(-1)[0] - pivot[0], rr.at(-1)[1] - pivot[1], rr.at(-1)[2] - pivot[2]],
      );
      bindings.push({ node: g.name, source, property: 'rotation', axis: 'x', scale: scale * side });
    };
    // Slat hinge is the aft edge; construct it with reversed chord so the pivot is on that edge.
    const slat = stations.map((q) => [q[0], q[1], q[2] + (q[3] - q[2]) * 0.13, q[2], q[4] * 0.13]);
    surface('slat', slat, 0, 1, 'flapPosition', 0.24);
    const split = [3.38, 1.96, z(655), z(827), 0.06];
    surface('flap', [stations[0], split], 0.76, 1, 'flapPosition', -0.4);
    surface('aileron', [split, stations[1], stations[2]], 0.76, 1, 'rollInput', side * -0.28);
    for (const f of [0.13, 0.76])
      outline(
        d,
        stations.map((q) => [side * q[0], q[1] + 0.015, q[2] + (q[3] - q[2]) * f]),
        0.004,
        seam,
        false,
      );
    // Skin-panel seams and fasteners follow the actual faceted upper wing surface.
    const upperPoint = (span, fraction) => {
      const a = stations.findLast((q) => q[0] <= span) ?? stations[0];
      const b = stations.find((q) => q[0] > span) ?? stations.at(-1);
      const f = a === b ? 0 : (span - a[0]) / (b[0] - a[0]);
      const q = a.map((v, i) => v + (b[i] - v) * f);
      const chordFraction = (fraction - 0.13) / 0.63;
      const lift =
        chordFraction < 0.25
          ? chordFraction / 0.25
          : chordFraction < 0.75
            ? 1 - (0.48 * (chordFraction - 0.25)) / 0.5
            : (0.52 * (1 - chordFraction)) / 0.25;
      return [side * span, q[1] + q[4] * 0.63 * lift + 0.004, q[2] + (q[3] - q[2]) * fraction];
    };
    for (const span of [2.65, 3.8, 5.12]) {
      outline(
        d,
        Array.from({ length: 17 }, (_, i) => upperPoint(span, 0.16 + i * 0.035)),
        0.0025,
        seam,
        false,
      );
      for (let i = 0; i < 16; i++)
        d.add(new T.SphereGeometry(0.003, 5, 3), metal, upperPoint(span + 0.025, 0.17 + i * 0.035));
    }
    for (const f of [0.18, 0.72]) {
      outline(
        d,
        Array.from({ length: 50 }, (_, i) => upperPoint(1.68 + i * 0.079, f)),
        0.0023,
        seam,
        false,
      );
      for (let i = 0; i < 60; i++)
        d.add(new T.SphereGeometry(0.003, 5, 3), metal, upperPoint(1.68 + i * 0.065, f + 0.008));
    }
    // All-moving horizontal tail; published 7.78m total tail span.
    const g = group(root, `MiG29-stabilator-${label}`, [side * 1.48, 1.99, -5.75]),
      gd = detailKit(g, g.name);
    wing(
      gd,
      [
        [0, 0, 0.95, -0.85, 0.065],
        [side * 2.2, -0.04, -1.32, -2.39, 0.025],
        [side * 2.41, -0.04, -1.5, -2.25, 0.015],
      ],
      paint,
    );
    gd.finish();
    bindings.push({
      node: g.name,
      source: side === 1 ? 'tailLeft' : 'tailRight',
      property: 'rotation',
      axis: 'x',
      scale: 1,
    });
    // 6-degree outward-canted twin fins. The rudder rotates around its swept hinge.
    const fg = group(root, `MiG29-fin-${label}`, [side * 1.69, 2.105, -3.91]);
    fg.rotation.z = (-side * Math.PI) / 30;
    loft(
      d,
      [
        [-2.7, 0.02, 2.1, 2.0],
        [-3.5, 0.14, 2.15, 1.82],
        [-5.2, 0.13, 2.14, 1.75],
        [-6.66, 0.055, 2.11, 1.92],
      ].map(([zz, w, t, b]) => ({
        z: zz,
        points: [
          [side * 1.69, t],
          [side * 1.69 + w, (t + b) / 2],
          [side * 1.69, b],
          [side * 1.69 - w, (t + b) / 2],
        ],
      })),
      paint,
    );
    // The lifting body's edge is carried out to the boom from where the two part (z -3.6) back
    // to the end of the engine pod. The body narrows there while the boom runs straight, which
    // left a wedge of sky up to 0.25 m wide between them, ahead of the real gap that separates
    // each nozzle from its boom.
    loft(
      d,
      [-3.6, br[5].z, -5.1].map((zz) => {
        const i = Math.max(0, br.findIndex((r) => r.z < zz) - 1),
          f = (zz - br[i].z) / (br[i + 1].z - br[i].z),
          [top, bottom] = [2, 3].map((k) =>
            br[i].points[k].map((v, n) => v + (br[i + 1].points[k][n] - v) * f),
          );
        return {
          z: zz,
          points: [
            [side * (top[0] - 0.06), top[1]],
            [side * 1.62, top[1]],
            [side * 1.62, bottom[1]],
            [side * (bottom[0] - 0.06), bottom[1]],
          ],
        };
      }),
      paint,
    );
    const fd = detailKit(fg, fg.name),
      profile = [
        [0, 0, 1.25],
        [0, 0.55, 0],
        [0, 2.64, -2.24],
        [0, 2.4, -2.77],
        [0, 1.71, -2.77],
        [0, 1.71, -2.27],
        [0, 0.43, -2.02],
        [0, 0.43, -2.74],
        [0, 0, -2.75],
      ];
    for (const sx of [-1, 1])
      sheet(
        fd,
        profile.map(([xx, yy, zz]) => [xx + sx * 0.055, yy, zz]),
        paint,
        [sx, 0, 0],
      );
    for (let j = 0; j < profile.length; j++) {
      const a = profile[j],
        b = profile[(j + 1) % profile.length];
      quad(
        fd,
        [0.055, a[1], a[2]],
        [0.055, b[1], b[2]],
        [-0.055, b[1], b[2]],
        [-0.055, a[1], a[2]],
        paint,
        [0, b[2] - a[2], a[1] - b[1]],
      );
    }
    const rud = group(fg, `MiG29-rudder-${label}`, [0, 0.43, -2.02]),
      rd = detailKit(rud, rud.name),
      rp = [
        [0, 0, 0],
        [0, 1.28, -0.25],
        [0, 1.28, -0.75],
        [0, 0, -0.72],
      ];
    for (const sx of [-1, 1])
      sheet(
        rd,
        rp.map(([xx, yy, zz]) => [xx + sx * 0.04, yy, zz]),
        paint,
        [sx, 0, 0],
      );
    rd.finish();
    hinge(rud, [0, 1, 0], [0, 1.28, -0.25]);
    bindings.push({
      node: rud.name,
      source: 'yawInput',
      property: 'rotation',
      axis: 'y',
      scale: 0.3,
    });
    fd.rod([0, 2.0, -2.1], [0, 2.0, -2.99], 0.025, paint);
    // Seam of the fin's leading-edge strip, 9 cm behind the edge on the outboard face; no
    // missile rails or stores. It used to run up to 0.23 m ahead of the leading edge, a thread
    // in the air with sky between it and the fin.
    outline(
      fd,
      [
        [side * 0.057, 0.2, 0.7],
        [side * 0.057, 0.55, -0.09],
        [side * 0.057, 2.2, -1.86],
      ],
      0.003,
      seam,
      false,
    );
    fd.finish();
    // Main gear track 3.10m and axle spacing 3.645m.
  }
  for (const [name, x, zz, r, w, top] of [
    ['left', 1.55, -1.635, 0.4, 0.22, 1.88],
    ['right', -1.55, -1.635, 0.4, 0.22, 1.88],
    ['nose', 0, 2.01, 0.28, 0.13, 1.8],
  ]) {
    const g = group(root, `MiG29-gear-${name}`, [x, top, zz]),
      gd = detailKit(g, g.name);
    gd.rod([0, 0, -0.18], [0, r - top, 0], 0.045, metal);
    gd.rod([0, -0.1, -0.55], [0, r - top + 0.24, 0], 0.028, metal);
    for (const off of name === 'nose' ? [-0.13, 0.13] : [0]) {
      gd.add(new T.CylinderGeometry(r, r, w, 28).rotateZ(Math.PI / 2), seam, [off, r - top, 0]);
      gd.add(
        new T.CylinderGeometry(r * 0.58, r * 0.58, w + 0.014, 20).rotateZ(Math.PI / 2),
        upper,
        [off, r - top, 0],
      );
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        gd.add(
          new T.CylinderGeometry(r * 0.06, r * 0.06, w + 0.017, 7).rotateZ(Math.PI / 2),
          metal,
          [off, r - top + Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4],
        );
      }
    }
    if (name === 'nose') {
      gd.box([0.45, 0.03, 0.52], [0, r - top + 0.22, 0.13], paint);
      gd.box([0.34, 0.75, 0.035], [0, -0.35, 0.15], paint);
    } else {
      // The main door rides on its leg on two links; it used to hang beside the leg, 8 cm
      // under the wing root, held by nothing.
      const doorX = Math.sign(x) * 0.16,
        legZ = (yy) => -0.18 * (1 - yy / (r - top));
      gd.box([0.035, 0.65, 0.72], [doorX, -0.29, -0.05], paint);
      for (const yy of [-0.12, -0.45])
        gd.rod([0, yy, legZ(yy)], [doorX, yy, legZ(yy)], 0.014, metal);
    }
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
      { node: g.name, source: 'gearExposed', property: 'visible', scale: 1 },
    );
  }
  // Geometric low-contrast panels, fasteners and service stencils.
  for (const side of [-1, 1]) {
    for (const u of [195, 263])
      for (let j = 3; j < 21; j++) {
        const r = rings[u === 195 ? 3 : 4],
          q = r.points[j];
        d.add(new T.SphereGeometry(0.0036, 5, 3), metal, [q[0] * 1.008, q[1], r.z + 0.035]);
      }
    // The rescue stencil lies on the shoulder panel under the canopy rail (the lower triangle
    // of that panel's quad at this station) and leans with it. At a fixed 0.51 m it stood 9 cm
    // off the skin and cast its own shadow on it.
    const [sa, sb, rb] = [
        shoulderAt(cr[1].z, 4),
        shoulderAt(cr[2].z, 4),
        [...cr[2].points[0], cr[2].z],
      ],
      shoulderX = (yy, zz) => {
        const s = (zz - sb[2]) / (sa[2] - sb[2]),
          t = (yy - sb[1] - s * (sa[1] - sb[1])) / (rb[1] - sb[1]);
        return sb[0] + s * (sa[0] - sb[0]) + t * (rb[0] - sb[0]);
      },
      stencil = d.text(
        'RESCUE',
        [side * (shoulderX(2.6, 4.2) + 0.004), 2.6, 4.2],
        0.025,
        (side * Math.PI) / 2,
        seam,
      );
    stencil.rotation.order = 'YXZ';
    stencil.rotation.x = -Math.atan((shoulderX(2.55, 4.2) - shoulderX(2.65, 4.2)) / 0.1);
    d.rod([side * 1.7, 2.12, -4.1], [side * 1.7, 2.12, -4.5], 0.007, metal);
  }
  d.finish();
  const glassSections = canopy.map(([u, w, b, t]) => [z(u), w, y(b), y(t)]);
  const {
    stations: controlStations,
    hud,
    ...interior
  } = mig29Cockpit(root, { metal, glass }, glassSections);
  Object.assign(interior.derived, {
    tailPitch: { op: 'multiply', args: ['pitchInput', 0.29] },
    tailRoll: { op: 'multiply', args: ['rollInput', 0.13] },
    tailLeft: { op: 'subtract', args: ['tailPitch', 'tailRoll'] },
    tailRight: { op: 'add', args: ['tailPitch', 'tailRoll'] },
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...mig29Frame(), controlStations },
    enginePoints: [
      { id: 'engine-1', position: [0.87, 1.62, -5.5] },
      { id: 'engine-2', position: [-0.87, 1.62, -5.5] },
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

function mig29Cockpit(root, m, canopy) {
  const cabin = group(root, 'cockpit', [0, 0, -0.72]),
    d = detailKit(cabin, 'MiG29-panel'),
    ins = instrumentGeometry(cabin, 'MiG29', { style: 'soviet' }),
    { bindings, derived, black } = ins;
  // Turquoise-grey panel, walls and consoles round black instruments (GAF T.O. 1F-MIG29-1
  // photographs, Commons "MiG-29 cockpit 1" and "3").
  const panel = mat('MiG29-panel', '#73868a', { side: T.DoubleSide }),
    trim = mat('MiG29-panel-trim', '#2f383a', { roughness: 0.9, side: T.DoubleSide }),
    wall = mat('MiG29-wall', '#617073', { roughness: 0.85, side: T.DoubleSide }),
    floorGrey = mat('MiG29-floor', '#3f484b', { roughness: 0.9, side: T.DoubleSide }),
    red = mat('MiG29-handles', '#c23f33'),
    yellow = mat('MiG29-yellow', '#d9b02f');
  root.userData.cabinLining = {
    frame: '#384346',
    ceiling: '#384346',
    wall: '#617073',
    floor: '#3f484b',
  };
  const GREY = {
      face: '#66787c',
      ink: '#f3f4ee',
      line: '#3c4a4c',
      edge: '#5c6d71',
      knob: '#15191b',
      key: '#262d30',
    },
    BLACK = {
      face: '#1d2224',
      ink: '#eef0e8',
      line: '#0b0d0e',
      edge: '#191d1f',
      knob: '#101314',
      key: '#3b4346',
      metal: '#d5d9d6',
    };
  const sources = Object.fromEntries(
    [
      'airspeed',
      'pitch',
      'roll',
      'yaw',
      'yawRate',
      'verticalSpeed',
      'altitudeAGL',
      'gearPosition',
      'flapPosition',
      'loadFactor',
      'angleOfAttack',
    ].map((k) => [
      { airspeed: 'trueAirspeed', gearPosition: 'gear' }[k] ?? k,
      { component: 'aircraftState', path: [k] },
    ]),
  );
  sources.altitude = { component: 'transform', path: ['pos', 1] };
  for (const i of [1, 2])
    sources[`engine${i}`] = { component: 'aircraftState', path: ['engines', `engine-${i}`, 'rpm'] };
  for (const [k, v] of [
    ['pitchInput', 'pitch'],
    ['rollInput', 'roll'],
    ['yawInput', 'yaw'],
    ['power', 'power'],
  ])
    sources[k] = { component: 'aircraftInput', path: [v] };
  Object.assign(derived, {
    kph: { op: 'multiply', args: ['trueAirspeed', 3.6] },
    altitudeKm: { op: 'divide', args: ['altitude', 1000] },
    altitudeRemainder: { op: 'modulo', args: ['altitude', 1000] },
    // The standard atmosphere's speed of sound, falling to the tropopause.
    soundLoss: { op: 'multiply', args: ['altitude', 0.0041] },
    soundFalling: { op: 'subtract', args: [340.3, 'soundLoss'] },
    soundSpeed: { op: 'max', args: ['soundFalling', 295.1] },
    mach: { op: 'divide', args: ['trueAirspeed', 'soundSpeed'] },
    aoaDegrees: { op: 'multiply', args: ['angleOfAttack', 180 / Math.PI] },
    rightYawRate: { op: 'multiply', args: ['yawRate', -1] },
    headingRaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['headingRaw', 2 * Math.PI] },
    gearDown: { op: 'greater', args: ['gear', 0.999] },
    gearExposed: { op: 'greater', args: ['gear', 0.02] },
  });
  const z = 4.92,
    deck = 2.26,
    floor = 1.8,
    face = (x, y, out = 0.004) => [x, y, z - out],
    /** A unit on the panel's face. */
    unit = (name, x, y, w, h, options, out = 0.001) =>
      controlPanel(cabin, `MiG29-${name}`, {
        at: face(x, y, out),
        rotation: [0, 0, 0],
        size: [w, h],
        look: BLACK,
        legend: 3,
        ...options,
      });
  const edge = [
    [-0.4, 2.2],
    [-0.396, 2.54],
    [-0.372, 2.68],
    [-0.325, 2.737],
    [0, 2.79],
    [0.325, 2.737],
    [0.372, 2.68],
    [0.396, 2.54],
    [0.4, 2.2],
  ];
  sheet(
    d,
    edge.map((p) => [...p, z]),
    panel,
    [0, 0, -1],
  );
  d.box([0.6, 0.014, 0.03], [0, 2.2, z + 0.008], panel);
  // Follow the sill rails all the way to the nose. The crest hides their junction
  // from the seat. Convert the airframe's glass stations to the cabin frame.
  windscreenHood(
    d,
    canopy.map(([zz, ...section]) => [zz - cabin.position.z, ...section]),
    [
      [z, 2.798],
      [z + 0.06, 2.75],
      [z + 0.25, 2.757],
      [z + 0.38, 2.803],
      [z + 0.45, 2.794],
      [z + 0.6, 2.77],
      [z + 0.75, 2.715],
      [z + 0.9, 2.66],
    ],
    trim,
    {
      brow: edge
        .slice(2, -2)
        .toReversed()
        .map((p) => [...p, z]),
      deck: 2.6,
    },
  );
  const rim = [
    [0.348, 2.712],
    [0.325, 2.737],
    [0, 2.79],
    [-0.325, 2.737],
    [-0.348, 2.712],
  ];
  hood(d, {
    edge: rim,
    z,
    over: 0.045,
    thick: 0.016,
    front: rim.map(([x, y]) => [x * 0.98, y + 0.012, z + 0.03]),
    material: trim,
  });

  // The six flight instruments: airspeed over altimeter on the left, attitude over the heading
  // indicator, vertical speed over the Mach meter on the right, beside the white stripe that shows
  // where to hold the stick in a spin.
  const row = [2.56, 2.437, 2.318];
  ins.attitude('ADI', face(0.165, row[0]), 0.053);
  ins.directional('heading', face(0.165, row[1]), 0.052, 'trueHeading', { cdi: true });
  ins.dial(
    'airspeed',
    face(0.272, row[0]),
    0.045,
    'kph',
    [
      [0, 0],
      [200, 0.7],
      [400, 1.75],
      [600, 2.8],
      [800, 3.7],
      [1200, 4.7],
      [1600, 5.7],
    ],
    [0, 200, 400, 600, 800, 1000, 1200, 1400, 1600],
    'KM/H',
    {
      minorStep: 50,
      tickLabels: { 0: 0, 200: 2, 400: 4, 600: 6, 800: 8, 1000: 10, 1200: 12, 1400: '', 1600: 16 },
    },
  );
  // Hundreds of metres on the long hand, kilometres on the short one, both ten to a turn.
  ins.dial(
    'altitude',
    face(0.264, row[1]),
    0.043,
    'altitudeRemainder',
    [
      [0, 0],
      [1000, 2 * Math.PI],
    ],
    [0, 100, 200, 300, 400, 500, 600, 700, 800, 900],
    'M',
    {
      period: 2 * Math.PI,
      tickLabels: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i * 100, i])),
    },
  );
  ins.pointer(
    'altitude-km',
    face(0.264, row[1], 0.0098),
    0.021,
    'altitudeKm',
    [
      [-1, -0.2 * Math.PI],
      [30, 6 * Math.PI],
    ],
    { kind: 'broad' },
  );
  // Combined instrument: vertical speed round the rim from zero at the left, the turn needle from
  // the top and the slip ball below.
  ins.dial(
    'vertical-speed',
    face(0.059, row[0]),
    0.045,
    'verticalSpeed',
    [
      [-200, -1.5 * Math.PI + 0.35],
      [-100, -2.05 * 1.25],
      [-50, -1.5 * 1.42],
      [-20, -1.32 * 1.42],
      [0, -Math.PI / 2],
      [20, -1.27],
      [50, -1.01],
      [100, -0.58],
      [200, Math.PI / 2 - 0.35],
    ],
    [-200, -100, -50, -20, 0, 20, 50, 100, 200],
    'M/S',
    {
      minorStep: 0,
      captionAt: -0.4,
      tickLabels: {
        '-200': 200,
        '-100': 100,
        '-50': 50,
        '-20': '',
        0: 0,
        20: '',
        50: 50,
        100: 100,
        200: 200,
      },
    },
  );
  ins.pointer(
    'turn',
    face(0.059, row[0], 0.0098),
    0.022,
    'rightYawRate',
    [
      [-0.1, -0.62],
      [0.1, 0.62],
    ],
    { material: ins.amber },
  );
  ins.dial(
    'mach',
    face(0.058, row[1]),
    0.041,
    'mach',
    [
      [0, -2.5],
      [0.4, -1.75],
      [1, 0],
      [2, 1.6],
      [2.5, 2.4],
    ],
    [0, 0.4, 0.6, 0.8, 1, 1.5, 2, 2.5],
    'M',
    { minorStep: 0.1 },
  );
  ins.clock('clock', face(0.056, row[2] + 0.008), 0.036, 9.4);
  d.box([0.011, 0.082, 0.0012], face(0.004, row[0], 0.0006), mat('MiG29-stripe', '#e9ebe4'));
  // Acceleration and angle of attack share the small gauge at the top left.
  ins.twin(
    'load',
    face(0.205, 2.708),
    0.029,
    [
      { label: 'G', source: 'loadFactor' },
      {
        label: 'alpha',
        source: 'aoaDegrees',
        kind: 'broad',
        material: ins.amber,
        reads: [
          [-10, -3],
          [0, 0],
          [30, 9],
        ],
      },
    ],
    [
      [-3, -1.9],
      [0, -0.9],
      [9, 2.3],
    ],
    [-3, 0, 3, 6, 9],
    'G',
    { minorStep: 1 },
  );
  // Engine speed, both engines on one dial, over the two turbine temperature gauges.
  const speeds = [
    [0, -2.5],
    [60, -0.7],
    [110, 2.5],
  ];
  ins.twin(
    'RPM',
    face(-0.05, row[0]),
    0.043,
    [
      {
        label: 'left',
        source: 'engine1',
        reads: [
          [0, 0],
          [0.65, 70],
          [1.1, 104],
        ],
      },
      {
        label: 'right',
        source: 'engine2',
        kind: 'broad',
        reads: [
          [0, 0],
          [0.65, 70],
          [1.1, 104],
        ],
      },
    ],
    speeds,
    [0, 20, 40, 60, 70, 80, 90, 100, 110],
    'RPM %',
    {
      minorStep: 5,
      bands: [[100, 105, '#d8402f']],
      tickLabels: { 0: 0, 20: 2, 40: 4, 60: 6, 70: 7, 80: 8, 90: 9, 100: 10, 110: '' },
    },
  );
  // Radio height, on its stop above a kilometre.
  ins.dial(
    'radio-height',
    face(-0.13, row[0]),
    0.0305,
    'altitudeAGL',
    [
      [0, -2.5],
      [100, -1],
      [300, 0.5],
      [1000, 2.3],
      [1100, 2.75],
    ],
    [0, 50, 100, 200, 300, 500, 700, 1000],
    'M',
    {
      minorStep: 0,
      tickLabels: { 0: 0, 50: 5, 100: 10, 200: '', 300: 30, 500: 50, 700: '', 1000: 100 },
      marks: [[60, '#ff8a2b']],
    },
  );
  for (const [i, x] of [
    [1, -0.052],
    [2, -0.123],
  ])
    ins.dial(
      `EGT-${i}`,
      face(x, row[1]),
      0.032,
      `engine${i}`,
      [
        [200, -2],
        [1000, 2],
      ],
      [200, 400, 600, 800, 1000],
      'C X100',
      {
        reads: [
          [0, 210],
          [0.3, 520],
          [0.65, 480],
          [1, 760],
        ],
        bands: [[850, 1000, '#d8402f']],
        tickLabels: { 200: 2, 400: 4, 600: 6, 800: 8, 1000: 10 },
      },
    );
  // Tall fuel scale under the radar hood: total on the left, the consumption order beside it.
  unit('fuel', -0.193, 2.482, 0.036, 0.15, {
    screws: false,
    draw: () =>
      Array.from({ length: 12 }, (_, i) =>
        [
          artLine([-3, 56 - i * 10], [i % 2 ? 0 : 3, 56 - i * 10], 1, BLACK.ink),
          i % 2 ? '' : artText(String(i / 2), 8, 56 - i * 10, 5),
        ].join(''),
      ).join('') +
      artBox(-9, 13, 6, 86, '#e9ebe2') +
      artBox(-9, -43, 6, 24, '#26302f') +
      artText('T', 8, -67, 5),
  });
  // The dark recess at the right edge, with the radar warning receiver at its foot: an aircraft
  // seen from above in a ring of lamps.
  unit('warning-recess', -0.257, 2.422, 0.078, 0.27, {
    screws: false,
    look: { ...BLACK, face: '#14181a' },
    rows: [
      { row: 'k:BRT k:CONT', h: 1 },
      { row: 't t t', h: 0.8 },
      { row: 'x', h: 2.6 },
    ],
    draw: () => {
      let art = artBox(0, 48, 64, 68, '#090b0c', 'stroke="#4b5456" stroke-width="1.2"');
      for (const [sx, y, len] of [
        [1, 47, 15],
        [1, 58, 7],
      ])
        for (const s of [-1, 1]) art += artLine([0, y - 4], [s * len * sx, y + 3], 2.6, '#7d8a87');
      art += artLine([0, 32], [0, 62], 4, '#7d8a87');
      for (let i = 0; i < 10; i++) {
        const a = -2.2 + (i * 4.4) / 9;
        art += artDisc(
          2.4,
          i === 5 ? '#e8b53a' : '#4a3a1c',
          Math.sin(a) * 25,
          48 - Math.cos(a) * 26,
        );
      }
      for (let i = 0; i < 6; i++) art += artDisc(2, '#3f1c17', -20 + i * 8, 76);
      return art;
    },
  });
  // Coloured pressure strips, the intake-ramp comb, and the switches under the heading indicator.
  const bars = (colours) => () =>
    colours
      .map(
        (c, i) =>
          artBox((i - (colours.length - 1) / 2) * 8.4, 0, 6.6, 26, c) +
          artLine(
            [(i - (colours.length - 1) / 2) * 8.4 - 3.3, i % 2 ? -4 : -1],
            [(i - (colours.length - 1) / 2) * 8.4 + 3.3, i % 2 ? -4 : -1],
            1.6,
            '#f4f4ee',
          ),
      )
      .join('');
  unit('hydraulics', -0.045, row[2] + 0.028, 0.056, 0.038, {
    screws: false,
    draw: bars(['#c9b23a', '#3f86c4', '#3f86c4', '#3f86c4', '#4d9a63']),
  });
  unit('oxygen', -0.108, row[2] + 0.028, 0.056, 0.038, {
    screws: false,
    draw: bars(['#b8402f', '#2a3032', '#c9b23a', '#2a3032', '#b8402f']),
  });
  unit('ramps', -0.17, row[2] + 0.028, 0.046, 0.05, {
    screws: false,
    draw: () =>
      Array.from({ length: 10 }, (_, i) =>
        artBox(i % 2 ? 8 : -8, -16 + Math.floor(i / 2) * 8, 13, 5.4, '#d9dcd4'),
      ).join(''),
  });
  unit('course', 0.165, 2.362, 0.106, 0.028, { look: GREY, screws: false, rows: ['k t o t k'] });
  unit('lower-switches', -0.11, 2.253, 0.19, 0.05, {
    look: GREY,
    rows: ['t:NAV t:ILS k:QFE b/red t:LAMP'],
  });
  unit('annunciator', 0.056, 2.253, 0.09, 0.04, { rows: ['c:GEAR c:FLAP', 'c:PITOT c:TRIM'] });
  // Gear, flaps and airbrake on the outline of an aircraft; the three lamps are lit gear-down.
  unit('position', 0.266, 2.352, 0.072, 0.066, {
    screws: false,
    draw: () =>
      artLine([-26, 2], [26, 2], 3.4, '#8d9896') +
      artLine([0, -20], [0, 22], 5, '#8d9896') +
      artLine([-11, 18], [11, 18], 3, '#8d9896') +
      artBox(-17, 9, 12, 4, '#4a5452') +
      artBox(17, 9, 12, 4, '#4a5452'),
  });
  const lamp = group(cabin, 'MiG29-gear-lamp', face(0.266, 2.352, 0.0056)),
    ld = detailKit(lamp, lamp.name);
  for (const [x, y] of [
    [0, 0.013],
    [0.012, -0.002],
    [-0.012, -0.002],
  ])
    ld.box([0.0062, 0.0062, 0.0015], [x, y, 0], d.green);
  ld.finish();
  bindings.push({
    node: lamp.name,
    source: 'gearDown',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  // Under the head-up display its control panel, a drum indicator either side of it.
  unit(
    'HUD-control',
    0,
    2.688,
    0.19,
    0.115,
    {
      look: { ...GREY, face: '#5c6b70', edge: '#4e5b60' },
      rows: [
        { row: 'K:MODE x:HUD k:BRT', h: 1 },
        { row: 't:NIGHT b k:SCALE t:TEST', h: 0.9 },
      ],
    },
    0.02,
  );
  d.box([0.19, 0.115, 0.02], face(0, 2.688, 0.01), trim);
  for (const x of [0.128, -0.128]) {
    d.box([0.048, 0.1, 0.05], face(x, 2.69, 0.025), black);
    unit(
      `drum-${x > 0 ? 'left' : 'right'}`,
      x,
      2.69,
      0.044,
      0.092,
      {
        screws: false,
        draw: () =>
          artBox(0, 2, 20, 52, '#e4e6da') +
          Array.from({ length: 9 }, (_, i) =>
            artLine([-9, -20 + i * 5.4], [i % 2 ? -3 : 1, -20 + i * 5.4], 1, '#15181a'),
          ).join('') +
          artLine([-10, 6], [10, 6], 1.8, '#c23f33'),
      },
      0.05,
    );
  }
  // The weapons panel at the upper left, and the grey caution lights down the right corner.
  unit('weapons', 0.31, 2.652, 0.13, 0.092, {
    rows: ['b/yellow t:SEL k:RATE', 't t/white K:MODE'],
  });
  const caution = group(cabin, 'MiG29-caution', [-0.366, 2.572, z - 0.028]);
  caution.rotation.set(0, -0.62, 0);
  controlPanel(caution, 'MiG29-caution-lights', {
    rotation: [0, 0, 0],
    size: [0.068, 0.2],
    thick: 0.012,
    screws: false,
    look: { ...BLACK, key: '#8b9592' },
    rows: Array.from({ length: 8 }, () => 'c/#87918e*2'),
  });
  // The radar display, a green tube deep in its hood at the upper right.
  const scope = [-0.244, 2.662];
  glassScreen(cabin, 'MiG29-radar', {
    at: face(...scope, 0.034),
    size: [0.128, 0.122],
    page: 'radar',
    style: 'mono',
    bezel: { width: 0.012, depth: 0.03, colour: '#202628' },
  });
  for (const s of [-1, 1])
    sheet(
      d,
      [
        [scope[0] + s * 0.08, scope[1] - 0.078, z - 0.004],
        [scope[0] + s * 0.08, scope[1] + 0.082, z - 0.004],
        [scope[0] + s * 0.08, scope[1] + 0.082, z - 0.115],
        [scope[0] + s * 0.08, scope[1] + 0.02, z - 0.085],
        [scope[0] + s * 0.08, scope[1] - 0.078, z - 0.05],
      ],
      trim,
      [s, 0, 0],
    );
  d.box([0.163, 0.009, 0.112], [scope[0], scope[1] + 0.084, z - 0.06], trim);
  // ILS-31 HUD (Ukrainian Air Force in-flight frames from the seat, CC BY 4.0): one glass a little
  // wider than tall, about 25° by 22° from the eye, between heavy lattice side frames under a wide
  // curved black hood that droops past the frames. The projector's round lens shows below the
  // glass. The offset control box stands in the windscreen beside it.
  const hud = group(cabin, 'MiG29-HUD', [0, 2.73, z]),
    hd = detailKit(hud, hud.name);
  hud.rotation.x = -0.14;
  const hp = [
    [-0.145, 0.09, 0],
    [-0.165, 0.11, 0],
    [-0.165, 0.37, 0],
    [-0.145, 0.39, 0],
    [0.145, 0.39, 0],
    [0.165, 0.37, 0],
    [0.165, 0.11, 0],
    [0.145, 0.09, 0],
  ];
  sheet(hd, hp, m.glass, [0, 0, -1]);
  const hudOutline = [hud, hp];
  outline(hd, hp, 0.006, trim);
  // Seat the projector on the coaming, with the lens clear of its curved surface.
  hd.box([0.27, 0.09, 0.28], [0, -0.022, 0.13], trim);
  hd.add(
    new T.CylinderGeometry(0.105, 0.105, 0.012, 32),
    mat('MiG29-HUD-lens', '#2f4a40', { metalness: 0.3, roughness: 0.25 }),
    [0, 0.029, 0.15],
  );
  for (const side of [-1, 1]) {
    hd.rod([side * 0.175, -0.035, 0.04], [side * 0.175, 0.385, 0], 0.013, trim);
    hd.rod([side * 0.2, -0.035, 0.06], [side * 0.19, 0.33, 0.01], 0.008, trim);
    hd.rod([side * 0.175, 0.0, 0.035], [side * 0.195, 0.2, 0.03], 0.006, trim);
  }
  // The hood: a thick black band arching over the glass, its ends drooping outside the frames.
  outline(
    hd,
    Array.from({ length: 13 }, (_, i) => {
      const x = -0.25 + (i / 12) * 0.5;
      return [x, 0.335 + 0.075 * Math.pow(Math.cos((x / 0.25) * (Math.PI / 2)), 0.6), -0.005];
    }),
    0.022,
    trim,
    false,
  );
  hd.finish();
  // The photographs put this box in the windscreen beside the right combiner post, on a bracket.
  d.box([0.126, 0.17, 0.06], [-0.24, 2.9, z + 0.005], trim);
  d.box([0.05, 0.03, 0.03], [-0.16, 2.87, z + 0.01], trim);
  controlPanel(cabin, 'MiG29-HUD-side', {
    at: [-0.24, 2.9, z - 0.025],
    rotation: [0, 0, 0],
    size: [0.126, 0.17],
    look: BLACK,
    rows: ['w:0325 w:18', 't:RDR t:IR t:HMS', 'k:TGT k:SPAN', 't K:MODE t'],
  });

  // The tub: walls and sills from the canopy rails down, consoles, floor and bulkheads.
  const rails = canopy
      .map(([zz, w, y]) => [zz - cabin.position.z, w - 0.012, y + 0.004])
      .filter(([zz]) => zz > 3 && zz < 5.3)
      .reverse(),
    aft = 3.3,
    {
      trim: side,
      ledgeAt,
      wallAt,
    } = fighterCell(cabin, d, {
      rails,
      floor,
      deck,
      outer: 0.424,
      foot: 0.29,
      inner: 0.252,
      z: { aft, seat: 3.52, console: 4.72, front: 5.2 },
      ledge: {
        wide: (zz) => 0.052 - 0.044 * Math.max(0, Math.min(1, (zz - 4.5) / 0.38)),
        drop: 0.022,
        lip: 0.028,
      },
      paint: { wall, sill: trim, deck: panel, floor: floorGrey, bulkhead: trim },
    });
  // The shelf behind the headrest, under the rear of the canopy.
  quad(
    d,
    [0.3, 2.83, aft],
    [0.12, 2.83, 2.92],
    [-0.12, 2.83, 2.92],
    [-0.3, 2.83, aft],
    trim,
    [0, 1, 0],
  );
  // The right sill carries the row of guarded emergency toggles, red and yellow-tipped.
  for (let i = 0; i < 9; i++) {
    const [x, y, zz] = ledgeAt(-1, 4.14 + i * 0.056, 0.012);
    side.rod([x, y, zz], [x + 0.012, y + 0.02, zz], 0.0085, red);
    side.rod([x + 0.012, y + 0.02, zz], [x + 0.021, y + 0.035, zz], 0.0075, i % 2 ? yellow : black);
  }
  for (const s of [-1, 1])
    for (const zz of [3.72, 4.62]) sillLug(side, ledgeAt(s, zz, 0.03), m.metal, black, 0.8);
  side.finish();
  for (const [name, s, zz, y, size, options] of [
    [
      'cabin-air',
      1,
      4.22,
      2.52,
      [0.24, 0.13],
      { look: GREY, title: 'CANOPY SEAL', rows: ['K t d'] },
    ],
    ['lights', 1, 3.82, 2.52, [0.24, 0.13], { look: BLACK, rows: ['t t t t', 'k k k'] }],
    [
      'breakers',
      -1,
      4.22,
      2.52,
      [0.24, 0.15],
      { look: GREY, draw: breakers(9, 5, 23), screws: true },
    ],
    ['cover-left', 1, 4.14, 2.67, [0.5, 0.1], { look: GREY }],
    ['cover-right', -1, 4.14, 2.67, [0.5, 0.1], { look: GREY }],
    [
      'oxygen-supply',
      -1,
      3.82,
      2.52,
      [0.24, 0.13],
      { look: GREY, title: 'OXYGEN', rows: ['d K o'] },
    ],
  ])
    wallPanel(cabin, `MiG29-wall-${name}`, s, wallAt(s, zz, y), { size, ...options });
  // Quarter panels slope from the consoles up to the panel's lower corners: the gear lever and
  // stores switches on the left, the amber-lit electrical and systems panel on the right.
  const tilt = 0.92,
    quarter = (s, u, v, out = 0) => [
      s * 0.366 + u,
      2.36 + v * Math.cos(tilt) + out * Math.sin(tilt),
      4.728 + v * Math.sin(tilt) - out * Math.cos(tilt),
    ];
  for (const s of [-1, 1]) {
    sheet(
      d,
      [
        quarter(s, 0, -0.142),
        quarter(s, 0, 0.142),
        [0, 2.446, z],
        [0, deck, z],
        [0, deck, 4.62],
      ].map(([, y, zz]) => [s * 0.313, y, zz]),
      panel,
      [-s, 0, 0],
    );
    // Its bed runs on to the wall and to the main panel.
    quad(
      d,
      [s * 0.313, ...quarter(s, 0, -0.142, -0.002).slice(1)],
      [s * 0.313, ...quarter(s, 0, 0.19, -0.002).slice(1)],
      [s * 0.425, ...quarter(s, 0, 0.19, -0.002).slice(1)],
      [s * 0.425, ...quarter(s, 0, -0.142, -0.002).slice(1)],
      panel,
      [0, 1, -1],
    );
    controlPanel(cabin, `MiG29-quarter-${s}`, {
      at: quarter(s, 0, 0),
      rotation: [tilt, 0, 0],
      size: [0.104, 0.284],
      look: s > 0 ? GREY : BLACK,
      rows:
        s > 0
          ? [
              { row: 't/white t/white t/white', h: 1 },
              { row: 'g t/white g', h: 1 },
              { row: 'x', h: 1.7 },
              { row: 'k:DIM b/yellow', h: 0.8 },
            ]
          : [
              { row: 'c:GEN/#e0922c c:DC/#e0922c c:AC/#e0922c', h: 0.55 },
              { row: 'c:HYD/#e0922c c:OIL/#e0922c c:FUEL/#e0922c', h: 0.55 },
              { row: 'c:ICE/#e0922c c c:ECS/#e0922c', h: 0.55 },
              { row: 't:BAT t:GEN_L t:GEN_R', h: 1 },
              { row: 'k:PNL k:FLD', h: 1 },
              { row: 'd:VOLT o', h: 1.2 },
            ],
    });
  }
  // Consoles: grey plates and black units crowded with knobs, switches and small lamps. The twin
  // throttles stand forward on the left with the engine switches ahead of them.
  const bank = (s, list) =>
    consolePanels(
      cabin,
      `MiG29-console-${s > 0 ? 'left' : 'right'}`,
      { x: s * 0.338, y: deck, front: 4.6, width: 0.164, look: GREY },
      list,
    );
  bank(1, [
    [0.12, { title: 'ENGINE START', rows: ['x'] }],
    [
      0.26,
      {
        rows: [
          { row: 't:AB t:FLAP h', h: 0.55 },
          { row: 'x', h: 2 },
          { row: 'b/red b/yellow b/red k', h: 0.5 },
        ],
        draw: () => [27, -37].map((x) => artBox(x, 4, 9, 128, '#0c0e0f', 'rx="4"')).join(''),
      },
    ],
    [0.17, { look: BLACK, title: 'RADIO', rows: ['k:CHAN w:12 k:VOL', 't t K:MODE t'] }],
    [0.17, { rows: ['b/green b/red o', 'K:NAV k k'] }],
    [0.17, { look: BLACK, title: 'IFF', rows: ['k k t', 'w:4 t t/orange'] }],
    [0.18, { rows: ['o o', 't:PUMP t:TANK t:VENT'] }],
  ]);
  bank(-1, [
    [0.16, { look: GREY, title: 'START APU', rows: ['b/red t t', 't:L t:R g'] }],
    [0.15, { title: 'CANOPY', rows: ['x'] }],
    [0.19, { look: BLACK, title: 'NAVIGATION', rows: ['K:MODE w:03 k', 'b b b b', 't k t'] }],
    [0.2, { title: 'CABIN AIR', rows: ['k:TEMP K:FLOW', 'd k d'] }],
    [0.19, { look: BLACK, title: 'LIGHTS', rows: ['k:PNL k:FLD k:NAV', 't t/red t'] }],
    [0.18, { rows: ['K o', 't t g'] }],
  ]);
  // Hoses from the left console to the pilot's harness block.
  for (const [dx, material] of [
    [0, floorGrey],
    [0.022, black],
  ])
    d.path(
      [
        [0.4 - dx, deck + 0.02, 3.74],
        [0.36 - dx, deck + 0.12, 3.82],
        [0.29 - dx, deck + 0.12, 3.94],
        [0.246 - dx, deck + 0.04, 3.99],
      ],
      0.013 - dx * 0.2,
      material,
    );
  // The footwell: ribbed heel plates and the dark front of it.
  for (const s of [-1, 1]) {
    d.box([0.15, 0.006, 0.42], [s * 0.15, floor + 0.004, 4.78], trim);
    for (let i = 0; i < 4; i++)
      d.box([0.008, 0.006, 0.34], [s * (0.105 + i * 0.03), floor + 0.01, 4.78], floorGrey);
  }
  // K-36 seat in brown leather, its twin red loop handles between the thighs.
  const seat = group(cabin, 'MiG29-K36-seat', [0, 2.25, 3.84]),
    sd = detailKit(seat, seat.name);
  crewSeat(sd, 'zvezda', {
    floor: 2.25 - floor,
    palette: {
      cushion: mat('MiG29-seat-cushion', '#5a4338', { roughness: 0.8 }),
      shell: mat('MiG29-seat-shell', '#2f3638', { roughness: 0.75 }),
      strap: mat('MiG29-harness', '#8f8c7c', { roughness: 0.95 }),
      handle: red,
    },
  });
  sd.finish();
  const stick = group(cabin, 'MiG29-stick', [0, floor, 4.55]),
    st = detailKit(stick, stick.name);
  mig29StickGeometry(st, { blue: ins.sky, pink: mat('MiG29-stick-pink', '#d9907f') });
  st.finish();
  bindings.push(
    { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.15 },
    { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.14 },
  );
  for (const side of [-1, 1]) {
    const th = group(cabin, `MiG29-throttle-${side}`, [0.343 + side * 0.032, deck, 4.335]),
      td = detailKit(th, th.name);
    // Twin RUD throttles: round-headed levers side by side, the switches outboard on each.
    leverGeometry(td, { style: 'mig', height: 0.1, rake: -0.012, side, scale: 1.15 });
    td.finish();
    bindings.push({
      node: th.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: 0.6,
      offset: -0.3,
    });
    const pg = group(cabin, `MiG29-pedal-${side}`, [side * 0.15, 1.9, 4.82]),
      pd = detailKit(pg, pg.name);
    // Stirrup pedals with toe straps, as Soviet fighters have.
    pedalGeometry(pd, { style: 'warbird', side, drop: 0.026, scale: 1.1, lean: 0.3 });
    pd.finish();
    bindings.push({
      node: pg.name,
      source: 'yawInput',
      property: 'position',
      axis: 'z',
      scale: -side * 0.06,
    });
  }
  d.finish();
  // Where the controls are (GAF T.O. 1F-MIG29-1; MiG-29 cockpit photographs on Wikimedia Commons,
  // CC BY-SA 4.0): the gear lever on the left quarter panel, the flap switch by the throttles, the
  // parking brake handle low on the panel's right, the airbrake on the left throttle, the engine
  // start button and the engine switches forward on the left console, the canopy handle on the
  // right console. Station positions are in the model frame: the cabin group sits 0.72 m aft.
  const model = ([x, y, zz]) => [x, y, zz + cabin.position.z],
    top = [Math.PI / 2, 0, 0],
    plate = (s, zz, dx = 0) => model([s * 0.338 + dx, deck + 0.004, zz]);
  const stations = [
    {
      action: 'gear',
      style: 'lever',
      scale: 0.85,
      at: model(quarter(1, 0, -0.03, 0.004)),
      rotation: [tilt, 0, 0],
      label: 'LDG GEAR',
      labelAt: [0, 0.034, -0.002],
      labelHeight: 0.006,
    },
    {
      action: 'flaps',
      style: 'toggle',
      scale: 1.15,
      at: plate(1, 4.375, 0.066),
      rotation: top,
      label: 'FLAPS',
      labelAt: [0, -0.026, -0.002],
      labelHeight: 0.006,
    },
    {
      action: 'brake',
      style: 'tee',
      scale: 0.75,
      at: model(face(-0.235, 2.252, 0.002)),
      label: 'PARK BRK',
      labelAt: [0, 0.024, -0.002],
      labelHeight: 0.006,
    },
    {
      action: 'speedBrake',
      style: 'slider',
      parent: 'MiG29-throttle-1',
      at: model([0.375, deck + 0.14, 4.2925]),
      rotation: [-0.12, 0, 0],
    },
    ...[
      [undefined, 'START', -0.052, 'button'],
      [1, 'ENG R', 0, 'guarded'],
      [0, 'ENG L', 0.052, 'guarded'],
    ].map(([engine, label, dx, style]) => ({
      action: 'engine',
      ...(engine === undefined ? {} : { engine }),
      style,
      at: plate(1, 4.532, dx),
      rotation: top,
      label,
      labelAt: [0, 0.03, -0.002],
    })),
    {
      action: 'canopy',
      style: 'canopy',
      at: plate(-1, 4.36),
      rotation: top,
      label: 'CANOPY',
      labelAt: [0, -0.045, -0.002],
    },
  ];
  return {
    nodes: ['cockpit'],
    sources,
    derived,
    bindings,
    stations,
    hud: hudSpec(...hudOutline, { profile: 'soviet', field: [20, 18], center: -5.1 }),
  };
}

/** MiG-29 control stick (RUS): a rubber boot, a raked shaft and the Soviet grip: a textured round
 * handle under a broad head that bulges to the left, its aft face carrying the four round
 * buttons (red, ribbed, blue lamp, trim), the wheel-brake lever arcing down its front-left. */
function mig29StickGeometry(d, { blue, pink }) {
  const P = partPalette();
  d.add(
    lathe(
      [
        [0, 0],
        [0.072, 0],
        [0.07, 0.016],
        [0.056, 0.026],
        [0.054, 0.04],
        [0.04, 0.05],
        [0.038, 0.064],
        [0.024, 0.08],
        [0.02, 0.1],
        [0, 0.1],
      ],
      20,
      28,
    ),
    P.tread,
  );
  d.add(
    tube(
      [
        [0, 0.09, 0],
        [0, 0.56, -0.07],
      ],
      0.015,
      14,
    ),
    P.steel,
  );
  const mount = (g) => place(g, [0, 0.56, -0.07], [Math.atan2(-0.07, 0.56), 0, 0]);
  d.add(
    mount(
      lathe(
        [
          [0, 0],
          [0.024, 0],
          [0.024, 0.012],
          [0, 0.012],
        ],
        18,
      ),
    ),
    P.alloy,
  );
  d.add(
    mount(
      lathe(
        [
          [0, 0.01],
          [0.019, 0.01],
          [0.021, 0.04],
          [0.0205, 0.08],
          [0.022, 0.105],
          [0, 0.11],
        ],
        18,
        50,
      ),
    ),
    P.grip,
  );
  // Raised rings read as the photograph's knurled rubber.
  for (let i = 0; i < 4; i++)
    d.add(
      mount(
        place(
          new T.TorusGeometry(0.021, 0.0012, 4, 20),
          [0, 0.03 + i * 0.016, 0],
          [Math.PI / 2, 0, 0],
        ),
      ),
      P.black,
    );
  const head = [
    [0.1, 0.004, 0, 0.022, 0.024, 2.2],
    [0.115, 0.01, 0.002, 0.04, 0.03, 2.6],
    [0.14, 0.012, 0.002, 0.052, 0.032, 2.8],
    [0.162, 0.01, 0.002, 0.048, 0.03, 2.7],
    [0.172, 0.008, 0.002, 0.034, 0.022, 2.4],
  ];
  d.add(
    mount(
      loftUp(head.map(([y, cx, cz, rx, rz, p]) => ({ y, points: contour(cx, cz, rx, rz, 20, p) }))),
    ),
    P.grip,
  );
  // Each button's housing runs back into the head, so its sides never show a gap where the head's
  // aft face curves away near its edge.
  const button = (x, y, r, material, rim = P.black) => {
    d.add(
      mount(
        place(new T.CylinderGeometry(r, r * 1.05, 0.018, 18), [x, y, -0.027], [Math.PI / 2, 0, 0]),
      ),
      rim,
    );
    d.add(
      mount(
        place(
          new T.CylinderGeometry(r * 0.62, r * 0.62, 0.004, 16),
          [x, y, -0.037],
          [Math.PI / 2, 0, 0],
        ),
      ),
      material,
    );
  };
  // Sized from the close-up (head about 0.1 m across): the pale-pink button in its cream ring, the
  // ribbed button, the blue lamp, the large ribbed button below, and the white square button in
  // its black housing on the grip front.
  button(0.041, 0.153, 0.0145, pink, P.white);
  button(0.011, 0.156, 0.0135, P.steel);
  button(-0.017, 0.152, 0.0115, blue);
  button(0.036, 0.123, 0.0145, P.steel);
  d.add(mount(place(roundedBox([0.022, 0.024, 0.01], 0.003), [0.004, 0.118, -0.028])), P.black);
  d.add(mount(place(roundedBox([0.014, 0.014, 0.006], 0.002), [0.004, 0.119, -0.034])), P.white);
  // Wheel-brake lever along the front-left, and the trigger.
  d.add(
    mount(
      tube(
        [
          [0.034, 0.135, 0.028],
          [0.04, 0.11, 0.05],
          [0.042, 0.06, 0.056],
          [0.04, 0.03, 0.044],
        ],
        0.0045,
        12,
      ),
    ),
    P.alloy,
  );
  d.add(mount(place(new T.SphereGeometry(0.0065, 12, 8), [0.04, 0.03, 0.044])), P.alloy);
  d.add(
    mount(
      tube(
        [
          [0, 0.1, 0.022],
          [0, 0.09, 0.034],
          [0, 0.078, 0.03],
        ],
        0.0055,
        10,
      ),
    ),
    P.black,
  );
}
