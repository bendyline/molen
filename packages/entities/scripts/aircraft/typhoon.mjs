/** Single-seat Typhoon, clean configuration. Dimensions and reference limits in reference-review.
 * +Z forward, +X pilot left. Three-display cockpit, not the proposed large-area-display upgrade.
 */

import { leverGeometry, pedalGeometry, stickGeometry } from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { artBox, consolePanels, controlPanel, hood } from './console-panels.mjs';
import { fighterTub } from './fighter-tub.mjs';
import { glassScreen } from './glass-screens.mjs';
import { hudSpec } from './hud-combiner.mjs';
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

export const typhoonFrame = () => ({
  heli: false,
  fighter: true,
  large: false,
  radius: 0.59,
  cy: 2.1,
  ry: 0.63,
  cabinZ: 4.7,
  cabinWidth: 0.9,
  eye: [0, 3.08, 4.7],
  panelZ: 5.55,
  floor: 1.72,
});
/** Ray-casts onto the triangles `build(kit)` emits (the same quads the airframe uses) and lifts
 * the hit along the face normal toward the caster, for laying panel lines on the actual skin. */
function surfaceCaster(build, lift = 0.005) {
  const holder = new T.Group(),
    surface = new T.MeshBasicMaterial({ side: T.DoubleSide });
  build({ add: (geometry) => holder.add(new T.Mesh(geometry, surface)) });
  holder.updateMatrixWorld(true);
  const ray = new T.Raycaster();
  return (origin, direction) => {
    const dir = new T.Vector3(...direction).normalize();
    ray.set(new T.Vector3(...origin), dir);
    const hit = ray.intersectObject(holder, true)[0];
    if (!hit) throw Error(`Typhoon marking misses the skin at ${origin}`);
    const normal = hit.face.normal.clone();
    if (normal.dot(dir) > 0) normal.negate();
    return hit.point.addScaledVector(normal, lift).toArray();
  };
}
/** Points every `step` metres along a polyline of 2-D corners, each mapped by `at`. A straight
 * tube between two corners would cut through the convex creases between loft facets. */
function sampledPath(corners, at, step, closed = true) {
  const points = [];
  for (let i = 0; i < (closed ? corners.length : corners.length - 1); i++) {
    const [ua, va] = corners[i],
      [ub, vb] = corners[(i + 1) % corners.length],
      steps = Math.max(1, Math.ceil(Math.hypot(ub - ua, vb - va) / step));
    for (let k = 0; k < steps; k++)
      points.push(at(ua + ((ub - ua) * k) / steps, va + ((vb - va) * k) / steps));
  }
  if (!closed) points.push(at(...corners.at(-1)));
  return points;
}
export function buildTyphoon(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('Typhoon-gray', '#959fa4', { side: T.DoubleSide }),
    // Service radomes are painted close to the airframe grey, not a dark cone.
    radome = mat('Typhoon-radome', '#87939a'),
    seal = mat('Typhoon-seal', '#343b3e'),
    metal = mat('Typhoon-alloy', '#a4a9a9', { metalness: 0.7 }),
    // Bare-metal EJ200 petals read light against the dark throats (nozzle photograph).
    exhaust = mat('Typhoon-exhaust', '#8d8a83', { metalness: 0.6, side: T.DoubleSide }),
    duct = mat('Typhoon-duct', '#161e22', { side: T.DoubleSide }),
    glass = mat('Typhoon-glass', '#96bbc2', {
      transparent: true,
      opacity: 0.19,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.12,
    });
  const d = detailKit(root, 'Typhoon-airframe'),
    bindings = [];
  const hinge = (g, axis, direction) => {
    const mount = group(g.parent, `${g.name}-mount`, g.position.toArray());
    mount.quaternion.setFromUnitVectors(
      new T.Vector3(...axis),
      new T.Vector3(...direction).normalize(),
    );
    const inv = mount.quaternion.clone().invert();
    g.traverse((n) => {
      if (n.isMesh) n.geometry.applyQuaternion(inv);
    });
    mount.add(g);
    g.position.set(0, 0, 0);
  };
  const fore = [
    [9, 0.006, 1.78, 1.79],
    [8.5, 0.2, 1.65, 2.04],
    [7.6, 0.39, 1.53, 2.36],
    [6.84, 0.5, 1.53, 2.49],
    [6.2, 0.53, 1.54, 2.61],
    [5.5, 0.56, 1.55, 2.68],
    [4.6, 0.58, 1.55, 2.77],
    [3.5, 0.64, 1.53, 2.89],
    [2.8, 0.75, 1.43, 2.98],
  ].map(([z, w, b, t]) => ({
    z,
    points: Array.from({ length: 24 }, (_, i) => {
      const a = (i * Math.PI) / 12;
      return [Math.sin(a) * w, (t + b) / 2 + (Math.cos(a) * (t - b)) / 2];
    }),
  }));
  loft(d, fore.slice(0, 4), radome);
  // Omit upper body facets under the bubble; the cockpit is an actual cavity.
  loft(d, fore.slice(3), paint, { caps: false, skip: (_, j) => j < 4 || j >= 20 });
  outline(
    d,
    fore[3].points.map((p) => [...p, 6.84]),
    0.008,
    seal,
  );
  const canopy = [
    [6.84, 0.02, 2.49, 2.51],
    [6.2, 0.34, 2.61, 2.94],
    [5.5, 0.48, 2.68, 3.23],
    [4.7, 0.51, 2.77, 3.34],
    [3.8, 0.46, 2.87, 3.25],
    [2.8, 0.04, 2.98, 3.01],
  ];
  const cr = canopy.map(([z, w, b, t]) => ({
    z,
    points: Array.from({ length: 21 }, (_, j) => [
      Math.cos((j * Math.PI) / 20) * w,
      b + Math.sin((j * Math.PI) / 20) * (t - b),
    ]),
  }));
  loft(d, cr, glass, { caps: false, skip: (_, j) => j === 20 });
  for (const j of [0, 20])
    outline(
      d,
      cr.map((r) => [...r.points[j], r.z]),
      0.024,
      paint,
      false,
    );
  for (const i of [0, 2, 5])
    outline(
      d,
      cr[i].points.map((p) => [...p, cr[i].z]),
      i === 2 ? 0.018 : 0.016,
      paint,
      false,
    );
  // The frames' inboard faces are the dark canopy seal: from the seat the windscreen bow and the
  // sill rails read dark, as in the cockpit photographs, not as the gray they wear outside.
  outline(
    d,
    cr[2].points.map(([x, y]) => [x * 0.975, y - 0.006, cr[2].z - 0.012]),
    0.018,
    seal,
    false,
  );
  for (const j of [0, 20])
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
      seal,
      false,
    );
  for (const side of [-1, 1]) {
    for (let i = 0; i < canopy.length - 1; i++) {
      const a = fore[i + 3],
        b = fore[i + 4],
        ca = canopy[i],
        cb = canopy[i + 1],
        j = side === 1 ? 4 : 20;
      quad(
        d,
        [...a.points[j], a.z],
        [...b.points[j], b.z],
        [side * cb[1], cb[2], cb[0]],
        [side * ca[1], ca[2], ca[0]],
        paint,
        [side, 1, 0],
      );
      for (let n = 0; n < 7; n++) {
        const t = n / 7;
        d.add(new T.SphereGeometry(0.0035, 5, 3), metal, [
          side * (ca[1] + (cb[1] - ca[1]) * t),
          ca[2] + (cb[2] - ca[2]) * t + 0.022,
          ca[0] + (cb[0] - ca[0]) * t,
        ]);
      }
    }
  }
  // Twin-engine body and high, narrow dorsal spine. The chin duct joins below the forebody.
  const aft = [
    [2.8, 0.99, 0.91, 2.98],
    [1.5, 1.13, 0.92, 2.83],
    [0, 1.2, 0.96, 2.76],
    [-2, 1.23, 1.03, 2.61],
    [-4.2, 1.24, 1.1, 2.46],
    [-5.25, 1.12, 1.23, 2.39],
  ].map(([z, w, b, t]) => ({
    z,
    points: [
      [0, t],
      [0.31, t - 0.04],
      [0.48, t - 0.22],
      [w * 0.76, Math.max(2.11, t - 0.53)],
      [w, 2.04],
      [w * 0.96, b + 0.16],
      [w * 0.58, b],
      [0, b + 0.03],
      [-w * 0.58, b],
      [-w * 0.96, b + 0.16],
      [-w, 2.04],
      [-w * 0.76, Math.max(2.11, t - 0.53)],
      [-0.48, t - 0.22],
      [-0.31, t - 0.04],
    ],
  }));
  // The tail closes round over the two close-set nozzles (four-view plan: about +/-1.0 m),
  // instead of ending as a broad flat hexagon.
  const nozzleX = 0.52,
    tailHalf = [
      [0, 2.36],
      [0.31, 2.36],
      [0.6, 2.32],
      [0.86, 2.2],
      [1.02, 1.92],
      [0.96, 1.56],
      [0.6, 1.3],
      [0, 1.33],
    ];
  aft.at(-1).points = [
    ...tailHalf,
    ...tailHalf
      .slice(1, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
  loft(d, aft, paint, { caps: false });
  // Markings are laid on the loft's actual triangles (hit from outboard, lifted along the face
  // normal). Corners interpolated between rings sat under the warped quads' diagonals, so each
  // panel rectangle showed only broken fragments.
  const onSkin = surfaceCaster((kit) => loft(kit, aft, null, { caps: false, smooth: false }));
  const sideSkin = (side, y, z) => onSkin([side * 3, y, z], [-side, 0, 0]);
  // Fill the forebody/engine-shoulder join; the section change must not leave open slivers.
  // A fan from the forebody ring to the shoulder ring rounds the step instead of one flat facet.
  const shoulderFore = [fore[7].points[6], fore[7].points[5], fore[7].points[4], [0.43, 2.82]],
    shoulderAft = [aft[0].points[4], aft[0].points[3], aft[0].points[2], aft[0].points[1]];
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++)
      quad(
        d,
        [side * shoulderFore[i][0], shoulderFore[i][1], 3.5],
        [side * shoulderAft[i][0], shoulderAft[i][1], 2.8],
        [side * shoulderAft[i + 1][0], shoulderAft[i + 1][1], 2.8],
        [side * shoulderFore[i + 1][0], shoulderFore[i + 1][1], 3.5],
        paint,
        [side, 1, 0],
      );
  // Painted tail face with apertures for the nozzle ducts.
  sheet(
    d,
    aft.at(-1).points.map((p) => [...p, -5.25]),
    paint,
    [0, 0, -1],
    [-1, 1].map((side) =>
      Array.from({ length: 20 }, (_, i) => [
        side * nozzleX + Math.sin((i * Math.PI) / 10) * 0.455,
        1.82 + Math.cos((i * Math.PI) / 10) * 0.455,
        -5.25,
      ]),
    ),
  );
  // Chin intake "smile": a raked rim, a broad central splitter, and a painted lower-lip ramp
  // in front of each dark throat. The throats are lowest beside the splitter and rise toward
  // the rounded outer corners (head-on photographs and the four-view front elevation).
  const rimZ = (y) => 3.95 + (y - 0.85) * 0.5;
  for (const side of [-1, 1]) {
    // Head-on photograph: box about +/-0.91 m wide and 0.76 m deep, a thin central splitter,
    // dark openings filling most of it.
    const rimXY = [
        [0.03, 1.6],
        [0.45, 1.6],
        [0.8, 1.57],
        [0.9, 1.5],
        [0.93, 1.16],
        [0.9, 0.93],
        [0.72, 0.85],
        [0.4, 0.81],
        [0.03, 0.79],
      ],
      mouth = rimXY.map(([x, y]) => [side * x, y, rimZ(y)]),
      throat = [
        [0.045, 1.55],
        [0.45, 1.55],
        [0.81, 1.53],
        [0.88, 1.46],
        [0.89, 1.18],
        [0.85, 0.99],
        [0.66, 0.92],
        [0.35, 0.89],
        [0.045, 0.88],
      ].map(([x, y]) => [side * x, y, rimZ(y) - 0.06 - ((1.6 - y) / 0.75) * 0.24]),
      rear = throat.map(([x, y, z]) => [
        side * 0.46 + (x - side * 0.46) * 0.85,
        1.28 + (y - 1.28) * 0.85,
        z - 0.7,
      ]),
      // Trunk sections at the wing-root station, on the engine-body ring.
      back = [
        [0.045, 1.6],
        [0.5, 1.78],
        [0.9, 1.97],
        [0.99, 2.04],
        [0.97, 1.55],
        [0.95, 1.07],
        [0.75, 0.985],
        [0.4, 0.92],
        [0, 0.94],
      ].map(([x, y]) => [side * x, y, 2.8]);
    const face = (a, b, c, e, material) => {
      const normal = new T.Vector3(...b)
        .sub(new T.Vector3(...a))
        .cross(new T.Vector3(...e).sub(new T.Vector3(...a)));
      quad(d, a, b, c, e, material, normal.toArray());
    };
    for (let i = 0; i < mouth.length; i++) {
      const j = (i + 1) % mouth.length;
      face(mouth[i], mouth[j], throat[j], throat[i], paint);
      face(throat[i], throat[j], rear[j], rear[i], duct);
      if (j) face(mouth[i], back[i], back[j], mouth[j], paint);
    }
    sheet(d, rear, duct, [0, 0, 1]);
    outline(d, mouth, 0.026, paint);
    // The splitter's leading edge and the keel between the two trunks.
    if (side === 1) {
      quad(
        d,
        [-0.03, 1.6, rimZ(1.6)],
        [0.03, 1.6, rimZ(1.6)],
        [0.03, 0.79, rimZ(0.79)],
        [-0.03, 0.79, rimZ(0.79)],
        paint,
        [0, 0, 1],
      );
      sheet(
        d,
        [
          [-0.03, 0.79, rimZ(0.79)],
          [0.03, 0.79, rimZ(0.79)],
          [0, 0.94, 2.8],
        ],
        paint,
        [0, -1, 0],
      );
    }
    // Diverter surface and perforated bleed strip remain distinct from the dark aperture.
    quad(
      d,
      [side * 0.06, 1.67, 4.5],
      [side * 0.8, 1.76, 4.54],
      [side * 0.9, 1.72, 3.4],
      [side * 0.06, 1.68, 3.4],
      paint,
      [0, 1, 0],
    );
    // Bleed slots ride on the flared trunk side.
    for (let n = 0; n < 17; n++) {
      const z = 3.25 + n * 0.03,
        x = 0.932 + (3.73 - z) * 0.065;
      d.rod([side * x, 1.62, z], [side * x, 1.72, z], 0.003, seal);
    }
    // Close-coupled all-moving canard. Positive pitch lowers the trailing edge.
    const cg = group(root, `Typhoon-canard-${side}`, [side * 0.61, 1.95, 5.57]),
      cd = detailKit(cg, cg.name);
    wing(
      cd,
      [
        // A visible root thickness keeps the canard readable edge-on in level 3/4 views.
        [0.54, 1.95, 6.55, 4.97, 0.062],
        // About 15 degrees of anhedral (head-on photograph and four-view front elevation).
        [1.94, 1.6, 5.08, 4.68, 0.018],
      ].map(([x, y, a, b, h]) => [
        side * x - cg.position.x,
        y - cg.position.y,
        a - cg.position.z,
        b - cg.position.z,
        h,
      ]),
      paint,
    );
    cd.finish();
    bindings.push({
      node: cg.name,
      source: 'pitchInput',
      property: 'rotation',
      axis: 'x',
      scale: -0.26,
    });
    // Delta has independently hinged leading slats and two elevons, no horizontal tail.
    const stations = [
      [1.1, 1.48, 2.8, -4.02, 0.095],
      [5.36, 1.48, -2.6, -3.85, 0.018],
    ];
    const interp = (x) => {
      const t = (x - 1.1) / 4.26;
      return stations[0].map((v, i) => (i === 0 ? x : v + (stations[1][i] - v) * t));
    };
    const refl = (q) => q.map(([x, ...rest]) => [side * x, ...rest]);
    const fixedWing = refl(
      stations.map(([x, y, a, b, h]) => [x, y, a - (a - b) * 0.1, b + (a - b) * 0.19, h]),
    );
    wing(d, fixedWing, paint);
    const onWing = surfaceCaster((kit) => wing(kit, fixedWing, null), 0.004);
    for (const [name, x0, x1, leading, src] of [
      ['slat', 1.1, 5.36, true, 'flapPosition'],
      ['inboard-elevon', 1.1, 3.2, false, side === 1 ? 'elevonLeft' : 'elevonRight'],
      ['outboard-elevon', 3.2, 5.36, false, side === 1 ? 'elevonLeft' : 'elevonRight'],
    ]) {
      const a = interp(x0),
        b = interp(x1),
        hz = (q) => (leading ? q[2] - (q[2] - q[3]) * 0.1 : q[3] + (q[2] - q[3]) * 0.19),
        p = [side * x0, a[1], hz(a)],
        g = group(root, `Typhoon-${name}-${side}`, p),
        gd = detailKit(g, g.name);
      wing(
        gd,
        [a, b].map((q) => [
          side * q[0] - p[0],
          q[1] - p[1],
          (leading ? q[2] : hz(q)) - p[2],
          (leading ? hz(q) : q[3]) - p[2],
          q[4] * 0.3,
        ]),
        paint,
      );
      gd.finish();
      hinge(g, [1, 0, 0], [x1 - x0, 0, side * (hz(b) - hz(a))]);
      bindings.push({
        node: g.name,
        source: src,
        property: 'rotation',
        axis: 'x',
        scale: leading ? 0.12 : 1,
      });
    }
    // Wingtip defensive-aids fairings are part of the airframe, not missile shapes.
    const pod = group(root, `Typhoon-DASS-${side}`, [side * 5.36, 1.48, -3.15]),
      pd = detailKit(pod, pod.name);
    loft(
      pd,
      [
        [1.18, 0.015],
        [0.85, 0.1],
        [0.4, 0.115],
        [-1.15, 0.115],
        [-1.25, 0.07],
      ].map(([z, r]) => ({
        z,
        points: Array.from({ length: 12 }, (_, i) => [
          Math.sin((i * Math.PI) / 6) * r,
          Math.cos((i * Math.PI) / 6) * r,
        ]),
      })),
      paint,
    );
    pd.finish();
    // Selected inspection panels and control hinges, following the measured wing sweep. Points
    // lie on the fixed wing's upper surface, not on a flat plane that floated over the slat and
    // sank into the aft wing.
    const wingPath = (corners, closed) =>
      sampledPath(corners, (x, z) => onWing([side * x, 3, z], [0, -1, 0]), 0.2, closed);
    // Slat hinge: just behind the fixed wing's leading edge.
    const hingeZ = (x) => {
      const [, , le, te] = interp(x);
      return le - (le - te) * 0.115;
    };
    outline(
      d,
      wingPath(
        [
          [1.2, hingeZ(1.2)],
          [5.25, hingeZ(5.25)],
        ],
        false,
      ),
      0.004,
      seal,
      false,
    );
    // Access panels behind the slat (they used to run 4 m aft across the elevon hinge).
    for (const x of [2.1, 3.2, 4.3])
      outline(
        d,
        wingPath(
          [
            [x, hingeZ(x) - 0.15],
            [x + 0.28, hingeZ(x + 0.28) - 0.15],
            [x + 0.28, hingeZ(x + 0.28) - 0.75],
            [x, hingeZ(x) - 0.75],
          ],
          true,
        ),
        0.003,
        seal,
      );
    // EJ200 round petal exhausts, separate nozzles and dark, recessed throat.
    // Four-view plan: nozzle pair spans about +/-0.85 m at the exit, which lies near z -5.75.
    const eg = group(root, `Typhoon-exhaust-${side}`, [side * nozzleX, 1.82, -5.14]),
      ed = detailKit(eg, eg.name);
    const rings = [
      [0, 0.5],
      [-0.38, 0.47],
      [-0.62, 0.36],
    ].map(([z, r]) => ({
      z,
      points: Array.from({ length: 28 }, (_, i) => [
        Math.sin((i * Math.PI) / 14) * r,
        Math.cos((i * Math.PI) / 14) * r,
      ]),
    }));
    // Smooth shroud, then 14 flat double-sided petals that narrow toward the exit, leaving the
    // dark liner showing in the gaps, with a scalloped trailing edge (nozzle photograph).
    loft(ed, rings.slice(0, 2), exhaust, { caps: false });
    loft(
      ed,
      rings.map((r) => ({ z: r.z, points: r.points.map(([x, y]) => [x * 0.94, y * 0.94]) })),
      duct,
      { caps: false },
    );
    sheet(
      ed,
      rings[0].points.map((p) => [...p, 0.015]),
      duct,
      [0, 0, -1],
    );
    const at = (a, r, z) => [Math.sin(a) * r, Math.cos(a) * r, z];
    for (let k = 0; k < 14; k++) {
      const a0 = (k * Math.PI) / 7,
        a1 = ((k + 1) * Math.PI) / 7,
        am = (a0 + a1) / 2,
        gap = Math.PI / 70,
        seamZ = -0.57,
        root = at(am, 0.47 * Math.cos(Math.PI / 14), -0.38),
        exit = at(am, 0.36 * Math.cos(Math.PI / 14 - gap), seamZ),
        u = (-0.62 + 0.38) / (seamZ + 0.38),
        tip = root.map((v, i) => v + (exit[i] - v) * u);
      const petal = [
        at(a0, 0.47, -0.38),
        at(a1, 0.47, -0.38),
        at(a1 - gap, 0.36, seamZ),
        tip,
        at(a0 + gap, 0.36, seamZ),
      ];
      sheet(ed, petal, exhaust, [Math.sin(am), Math.cos(am), 0]);
      // Sooted inner face, just inside the bare-metal outer face.
      sheet(
        ed,
        petal.map(([x, y, z]) => [x * 0.98, y * 0.98, z]),
        duct,
        [-Math.sin(am), -Math.cos(am), 0],
      );
    }
    ed.finish();
  }
  // Brake-chute housing: a round can between the nozzle tops under the rudder (rear photograph).
  loft(
    d,
    [
      [-5.2, 0.2],
      [-5.55, 0.2],
      [-5.64, 0.16],
      [-5.7, 0.08],
      [-5.72, 0.01],
    ].map(([z, r]) => ({
      z,
      points: Array.from({ length: 16 }, (_, i) => [
        Math.sin((i * Math.PI) / 8) * r,
        2.2 + Math.cos((i * Math.PI) / 8) * r,
      ]),
    })),
    paint,
  );
  // Single swept fin with real swept hinge. Height is the independently published RAF dimension.
  const fin = [
    [0, 2.57, -2.67],
    [0, 5.29, -6.06],
    [0, 5.29, -6.96],
    [0, 2.43, -5.6],
  ];
  const hingeBottom = [0, 2.38, -4.8],
    hingeTop = [0, 4.98, -6.3];
  const thickFin = (kit, points) => {
    const sections = [-1, 1].map((side) =>
      points.map(([x, y, z]) => [x + side * (y > 4.9 ? 0.025 : 0.055), y, z]),
    );
    for (let i = 0; i < 2; i++) sheet(kit, sections[i], paint, [i ? 1 : -1, 0, 0]);
    for (let i = 0; i < points.length; i++)
      quad(
        kit,
        sections[0][i],
        sections[1][i],
        sections[1][(i + 1) % points.length],
        sections[0][(i + 1) % points.length],
        paint,
        [0, 1, 1],
      );
  };
  thickFin(d, [fin[0], fin[1], [0, 5.29, -6.65], hingeTop, hingeBottom]);
  const rg = group(root, 'Typhoon-rudder', hingeBottom),
    rd = detailKit(rg, rg.name);
  thickFin(
    rd,
    [hingeBottom, hingeTop, [0, 5.29, -6.65], fin[2], fin[3]].map((p) =>
      p.map((v, i) => v - hingeBottom[i]),
    ),
  );
  rd.finish();
  hinge(rg, [0, 1, 0], [0, 2.6, -1.5]);
  bindings.push({
    node: rg.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.32,
  });
  // Fin root electronics fairing and dorsal airbrake, stowed in this configuration.
  beveledBox(d, [0.27, 0.38, 1.37], [0, 2.67, -3.05], paint, 0.04);
  // The airbrake's seam is laid on the spine itself. As four straight rods at fixed heights it
  // stood up to 8 cm above the falling deck, a second outline hovering over the brake's own lip.
  outline(
    d,
    sampledPath(
      [
        [-0.23, 2.58],
        [0.23, 2.58],
        [0.35, 1.2],
        [-0.35, 1.2],
      ],
      (x, z) => onSkin([x, 5, z], [0, -1, 0]),
      0.1,
    ),
    0.004,
    seal,
  );
  // The forebody's own flank, for the rescue stencils: each lies on its facet, 4 mm proud,
  // leaning and tapering with it. Upright at a fixed 0.55 m they stood 3 to 7 cm off the skin
  // and cast their own shadows on it.
  const onFore = surfaceCaster(
      (kit) =>
        loft(kit, fore.slice(3), null, {
          caps: false,
          smooth: false,
          skip: (_, j) => j < 4 || j >= 20,
        }),
      0.004,
    ),
    flank = (side, yy, zz) => onFore([side * 3, yy, zz], [-side, 0, 0]);
  for (const side of [-1, 1]) {
    // Exterior operator identifiers are supplied by the selected livery.
    const breadth = (yy, zz) => Math.abs(flank(side, yy, zz)[0]),
      stencil = d.text(
        'RESCUE',
        flank(side, 2.32, 5.82),
        0.06,
        side * (Math.PI / 2 - Math.atan((breadth(2.32, 5.69) - breadth(2.32, 5.95)) / 0.26)),
        seal,
      );
    stencil.rotation.order = 'YXZ';
    stencil.rotation.x = -Math.atan((breadth(2.29, 5.82) - breadth(2.35, 5.82)) / 0.06);
    for (const z of [1.5, 0.6, -0.3, -1.2, -2.1])
      outline(
        d,
        sampledPath(
          [
            [2.43, z],
            [2.43, z - 0.34],
            [2.12, z - 0.34],
            [2.12, z],
          ],
          (y, z) => sideSkin(side, y, z),
          0.07,
        ),
        0.003,
        seal,
      );
    for (const z of [1.5, 0.6, -0.3, -1.2, -2.1])
      for (const y of [2.14, 2.27, 2.41])
        d.add(new T.SphereGeometry(0.0025, 5, 3), metal, sideSkin(side, y, z - 0.025));
  }
  // National markings are livery decals (liveries/aircraft/typhoon.mjs): operators differ.
  // PIRATE optical fairing to port of the forward canopy. Static sensor, not simulated tracking.
  loft(
    d,
    [
      [6.98, 0.04, 2.51],
      [6.8, 0.13, 2.57],
      [6.2, 0.12, 2.65],
    ].map(([z, r, y]) => ({
      z,
      points: Array.from({ length: 12 }, (_, i) => [
        0.34 + Math.sin((i * Math.PI) / 6) * r,
        y + Math.cos((i * Math.PI) / 6) * r,
      ]),
    })),
    paint,
  );
  d.add(new T.CircleGeometry(0.078, 12), glass, [0.34, 2.57, 6.985]);
  for (const [name, x, z, r, w, top] of [
    // Wide track: the main legs hang from the wing roots outboard of the intake
    // (four-view front elevation, museum and taxi photographs: about 3.6 m track).
    ['left', 1.8, -0.57, 0.335, 0.22, 1.42],
    ['right', -1.8, -0.57, 0.335, 0.22, 1.42],
    ['nose', 0, 3.58, 0.22, 0.15, 1.24],
  ]) {
    const g = group(root, `Typhoon-gear-${name}`, [x, top, z]),
      gd = detailKit(g, g.name);
    gd.rod([0, 0, 0], [0, r - top, 0], 0.043, metal);
    gd.rod([0, -0.1, -0.48], [0, r - top + 0.1, 0], 0.026, metal);
    if (name !== 'nose') {
      // Torque-link scissor ahead of the oleo, clear of the tyre.
      const knee = [0, (r - top) * 0.55, 0.11];
      gd.rod([0, (r - top) * 0.42, 0], knee, 0.013, metal);
      gd.rod(knee, [0, (r - top) * 0.66, 0], 0.013, metal);
    }
    gd.add(new T.CylinderGeometry(r, r, w, 24).rotateZ(Math.PI / 2), seal, [0, r - top, 0]);
    gd.add(new T.CylinderGeometry(r * 0.55, r * 0.55, w + 0.015, 20).rotateZ(Math.PI / 2), metal, [
      0,
      r - top,
      0,
    ]);
    // The nose door hangs below the intake trunk instead of standing up inside the duct.
    if (name === 'nose') gd.box([0.025, 0.3, 0.55], [0.17, -0.5, -0.12], paint);
    else gd.box([0.025, 0.47, 0.55], [name === 'right' ? -0.17 : 0.17, -0.15, -0.12], paint);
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
  d.finish();
  const { stations: controlStations, hud, ...interior } = typhoonCockpit(root, { metal, glass });
  Object.assign(interior.derived, {
    pitchDeflection: { op: 'multiply', args: ['pitchInput', 0.28] },
    rollDeflection: { op: 'multiply', args: ['rollInput', 0.24] },
    elevonLeft: { op: 'subtract', args: ['pitchDeflection', 'rollDeflection'] },
    elevonRight: { op: 'add', args: ['pitchDeflection', 'rollDeflection'] },
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...typhoonFrame(), controlStations },
    enginePoints: [
      { id: 'engine-1', position: [0.52, 1.82, -5.14] },
      { id: 'engine-2', position: [-0.52, 1.82, -5.14] },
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

function typhoonCockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'Typhoon-cabin'),
    bindings = [],
    derived = {};
  // Consoles, pedestal and display bezels are one mid gray; the coaming, the panel behind the
  // displays, the head-up panel and the padded sills are near-black (Commons "Eurofighter
  // cockpit int.jpg" and "Eurofighter Cockpit.jpg").
  const panel = mat('Typhoon-panel', '#5b6468', { side: T.DoubleSide }),
    // The same gray, set darker where it lies flat under the canopy and takes the whole sky:
    // console tops and floor.
    consoleTop = mat('Typhoon-console', '#434a4e', { roughness: 0.8, side: T.DoubleSide }),
    fascia = mat('Typhoon-fascia', '#2b3033', { roughness: 0.85, side: T.DoubleSide }),
    pad = mat('Typhoon-pad', '#303230', { roughness: 0.9 }),
    wall = mat('Typhoon-wall', '#5c666a', { roughness: 0.8, side: T.DoubleSide }),
    black = mat('Typhoon-black', '#15181a', { roughness: 0.7 }),
    green = mat('Typhoon-display', '#89d79c', { emissive: '#27563b', emissiveIntensity: 0.6 });
  root.userData.cabinLining = {
    frame: '#2c3033',
    ceiling: '#2c3033',
    wall: '#4a5256',
    floor: '#3a4043',
  };
  const sources = Object.fromEntries(
    [
      ['gear', 'gearPosition'],
      ['flapPosition', 'flapPosition'],
    ].map(([k, v]) => [k, { component: 'aircraftState', path: [v] }]),
  );
  for (const [k, v] of [
    ['pitchInput', 'pitch'],
    ['rollInput', 'roll'],
    ['yawInput', 'yaw'],
    ['power', 'power'],
  ])
    sources[k] = { component: 'aircraftInput', path: [v] };
  Object.assign(derived, {
    gearDown: { op: 'greater', args: ['gear', 0.999] },
    gearExposed: { op: 'greater', args: ['gear', 0.02] },
  });
  const z = 5.55,
    deck = 2.42,
    floor = 1.72;
  const { padAt } = fighterTub(d, root, cabin, {
    z: { aft: 4.02, seat: 4.06, console: 5.34, panel: z, front: 5.83 },
    y: { floor, deck, skirt: 2.36, sill: 2.8 },
    inner: 0.268,
    pad: { wide: 0.06, deep: 0.055, round: 0.018, from: 4.06, to: 5.4, lift: -0.004 },
    paint: { wall, deck: consoleTop, floor: consoleTop, pad, bulkhead: fascia },
  });
  // The panel: dark behind the displays, its lower middle running down into the pedestal.
  const edge = [
    [0.44, 2.38],
    [0.445, 2.56],
    [0.36, 2.81],
    [0.24, 2.86],
    [-0.24, 2.86],
    [-0.36, 2.81],
    [-0.445, 2.56],
    [-0.44, 2.38],
    [-0.105, 2.36],
    [0.105, 2.36],
  ];
  sheet(
    d,
    edge.map((p) => [...p, z]),
    fascia,
    [0, 0, -1],
  );
  const rim = [[0.449, 2.66], ...edge.slice(2, 6), [-0.449, 2.66]];
  hood(d, {
    edge: rim,
    z,
    over: 0.06,
    thick: 0.026,
    front: rim.map(([x, y]) => [x * 0.84, y - 0.012, z + 0.3]),
    material: pad,
  });
  // Three equal 6.25 in displays, the middle one lower under the head-up panel. Bezels in the
  // panel gray with black keys down both sides and along the foot; the map is the pilot's own.
  const display = (name, x, y, page, extra) =>
    glassScreen(cabin, `Typhoon-${name}`, {
      at: [x, y, z - 0.014],
      size: [0.1585, 0.1585],
      page,
      style: 'fighter',
      engine: 'fighter',
      bezel: {
        around: { left: 0.027, right: 0.027, top: 0.02, bottom: 0.036 },
        depth: 0.022,
        colour: '#7b8589',
        keyColour: '#15181a',
        keys: { left: 6, right: 6, bottom: 6 },
        knobs: [
          [-0.092, -0.1, 0.0075],
          [0.092, -0.1, 0.0075],
        ],
      },
      ...extra,
    });
  display('MHDD-centre', 0, 2.474, 'hsd');
  display('MHDD-left', 0.223, 2.57, 'pfd');
  display('MHDD-right', -0.223, 2.57, 'engine');
  glassScreen(cabin, 'Typhoon-standby', {
    at: [-0.232, 2.752, z - 0.01],
    size: [0.062, 0.062],
    page: 'standby',
    style: 'fighter',
    bezel: { width: 0.009, depth: 0.016, colour: '#1d2124' },
  });
  // The head-up panel stands out from the coaming on its own block: five lit captions over a
  // green text window, keys at each side, a dark red-brown lens above for the projector.
  const cg = group(cabin, 'Typhoon-HUCP', [0, 2.752, z - 0.1]),
    cd = detailKit(cg, cg.name),
    dark = { face: '#2a2f32', ink: '#dfe3de', line: '#111416', edge: '#2a2f32', key: '#454d51' };
  cg.rotation.x = 0.12;
  beveledBox(cd, [0.236, 0.15, 0.13], [0, 0, 0.05], fascia, 0.014);
  cd.finish();
  controlPanel(cg, 'Typhoon-HUCP-face', {
    at: [0, 0, -0.0152],
    rotation: [0, 0, 0],
    size: [0.224, 0.138],
    look: dark,
    rows: [
      { row: 'c:1/#9fd4ea c:2/#9fd4ea c:3/#9fd4ea c:4/#9fd4ea c:5/#9fd4ea', h: 0.5 },
      { row: 'x', h: 1.1 },
      { row: 'k:BRT b b b b k:VOL', h: 0.75 },
    ],
    draw: () =>
      [-1, 1]
        .flatMap((s) => [0, 1, 2].map((i) => artBox(s * 98, -20 + i * 13, 11, 9, '#0f1214')))
        .join(''),
  });
  glassScreen(cg, 'Typhoon-HUCP-window', {
    at: [0, 0.01, -0.0205],
    size: [0.164, 0.048],
    page: 'text',
    style: 'mono',
    lines: ['UHF 251.600  MAN', 'VHF 124.850  TAC 47X'],
    bezel: { width: 0.004, depth: 0.004, colour: '#14181a' },
  });
  // HUD optics only; the client draws the collimated symbology through the combiner (visual.hud).
  const hud = group(cabin, 'Typhoon-HUD', [0, 2.93, 5.49]),
    ud = detailKit(hud, hud.name);
  hud.rotation.x = -0.15;
  // A rounded cushion of clear glass, about 1.25:1, its foot on the projector over the up-front
  // panel and its top just under the windscreen arch (Ninetalis walkaround and RAF video frames;
  // no seat photo found). Clear-edged; thin black struts rise from near the foot's centre to
  // clamps at half height.
  const hc = Array.from({ length: 32 }, (_, i) => {
    const t = (i * Math.PI) / 16,
      c = Math.cos(t),
      s = Math.sin(t);
    return [
      0.195 * Math.sign(c) * Math.pow(Math.abs(c), 0.67),
      0.0795 + 0.1445 * Math.sign(s) * Math.pow(Math.abs(s), 0.67),
      0,
    ];
  });
  sheet(ud, hc, m.glass, [0, 0, -1]);
  outline(ud, hc, 0.0022, mat('Typhoon-HUD-edge', '#b9bec0', { roughness: 0.4 }));
  const hudOutline = [hud, hc];
  for (const side of [-1, 1]) {
    ud.rod([side * 0.045, -0.07, -0.015], [side * 0.191, 0.09, -0.004], 0.004, black);
    ud.box([0.012, 0.022, 0.01], [side * 0.192, 0.09, -0.004], black);
  }
  beveledBox(ud, [0.23, 0.05, 0.16], [0, -0.092, 0.055], black, 0.008);
  // The projector lens under the glass.
  ud.box(
    [0.17, 0.004, 0.11],
    [0, -0.066, 0.02],
    mat('Typhoon-lens', '#7a2c1c', { roughness: 0.25 }),
  );
  ud.finish();
  // The data-entry keypad on the left quarter, turned toward the pilot; function keys along the
  // coaming beside the head-up panel, warning lamps either side of it.
  const keypad = group(cabin, 'Typhoon-left-keypad', [0.396, 2.668, z - 0.03]);
  keypad.rotation.set(0.06, 0.3, -0.16);
  controlPanel(keypad, 'Typhoon-keypad-face', {
    rotation: [0, 0, 0],
    size: [0.082, 0.176],
    thick: 0.02,
    look: { ...dark, key: '#565f63' },
    rows: [{ row: 'x', h: 1.5 }, 'b*3', 'b*3', 'b*3', 'b*3', 'b*3'],
  });
  glassScreen(keypad, 'Typhoon-keypad-window', {
    at: [0, 0.061, -0.0215],
    size: [0.058, 0.034],
    page: 'text',
    style: 'mono',
    lines: ['WPT 04', '069/12.4'],
    bezel: { width: 0.003, depth: 0.004, colour: '#111517' },
  });
  controlPanel(cabin, 'Typhoon-function-keys', {
    at: [0.225, 2.757, z - 0.002],
    rotation: [0, 0, 0],
    size: [0.142, 0.092],
    look: dark,
    screws: false,
    rows: ['b:NAV b:COM b:SYS b:DAS b:FFT', 'b:RAD b:PIR b:DTL b:MAN b:XPD'],
  });
  for (const side of [-1, 1])
    controlPanel(cabin, `Typhoon-attention-${side}`, {
      at: [side * 0.158, 2.832, z - 0.058],
      rotation: [0, 0, 0],
      size: [0.046, 0.026],
      thick: 0.012,
      screws: false,
      look: dark,
      rows: [side > 0 ? 'c:ATTN/#8d2f26' : 'c:ATTN/#8d2f26'],
    });
  // Quarter panels slope from the consoles up to the main panel. Left: air outlet, gear lever,
  // guarded jettison; right: outlet, a small systems display, parking brake and flap override.
  const grey = {
      face: '#5d666a',
      ink: '#f1f3ee',
      line: '#3d4548',
      knob: '#1b1e20',
      edge: '#545d61',
    },
    flat = { ...grey, face: '#454c50', line: '#2c3235', edge: '#3f464a' };
  const tiltA = 0.92;
  for (const side of [-1, 1]) {
    const g = group(cabin, `Typhoon-front-console-${side}`, [side * 0.386, 2.523, 5.392]);
    g.rotation.x = tiltA;
    const gd = detailKit(g, g.name);
    beveledBox(gd, [0.158, 0.36, 0.024], [0, 0, 0.012], panel, 0.005);
    gd.finish();
    controlPanel(g, `Typhoon-front-face-${side}`, {
      rotation: [0, 0, 0],
      size: [0.15, 0.352],
      look: grey,
      rows:
        side > 0
          ? [
              { row: 'o', h: 1.25 },
              { row: 'h t:DOOR h', h: 0.8 },
              { row: 'x', h: 1.15 },
              { row: 'k:HYD t:NWS k:TRIM', h: 0.75 },
            ]
          : [
              { row: 'o', h: 1.25 },
              { row: 'x', h: 1.25 },
              { row: 'x', h: 1 },
              { row: 'k:DIM t:ANTI k:FLD', h: 0.75 },
            ],
    });
  }
  glassScreen(cabin.getObjectByName('Typhoon-front-console--1'), 'Typhoon-systems', {
    at: [0.004, 0.022, -0.007],
    size: [0.084, 0.066],
    page: 'status',
    style: 'mono',
    bezel: { width: 0.007, depth: 0.007, colour: '#1a1e20' },
  });
  // The pedestal: a sloping face of switches between the knees that runs down to the stick.
  const slope = [
    [2.352, 5.52],
    [2.135, 5.262],
    [1.95, 5.262],
    [1.95, 5.62],
    [2.352, 5.62],
  ];
  for (const side of [-1, 1])
    sheet(
      d,
      slope.map(([y, zz]) => [side * 0.105, y, zz]),
      panel,
      [side, 0, 0],
    );
  quad(
    d,
    [-0.105, ...slope[0]],
    [0.105, ...slope[0]],
    [0.105, ...slope[1]],
    [-0.105, ...slope[1]],
    panel,
    [0, 1, -1],
  );
  quad(
    d,
    [-0.105, ...slope[1]],
    [0.105, ...slope[1]],
    [0.105, ...slope[2]],
    [-0.105, ...slope[2]],
    panel,
    [0, 0, -1],
  );
  beveledBox(d, [0.15, 0.24, 0.36], [0, floor + 0.115, 5.36], panel, 0.012);
  controlPanel(cabin, 'Typhoon-pedestal-face', {
    at: [0, 2.2445, 5.3905],
    rotation: [Math.atan2(5.52 - 5.262, 2.352 - 2.135), 0, 0],
    size: [0.198, 0.32],
    look: grey,
    rows: [
      { row: 'k:BARO k:SET', h: 0.8 },
      { row: 'b:NORM b:STBY/#7e2f28 h', h: 1 },
      { row: 'b:GPS b:INS b:MLS', h: 0.8 },
      { row: 't:LGT t:DIM k:FLD', h: 0.9 },
    ],
  });
  // Consoles: gray plates with white legends, black rotary knobs, yellow-and-black guards. The
  // throttle quadrant is forward on the left, engine start behind it.
  const bank = (side, list) =>
    consolePanels(
      cabin,
      `Typhoon-console-${side > 0 ? 'left' : 'right'}`,
      { x: side * 0.376, y: deck, front: 5.2, width: 0.206, look: flat },
      list,
    );
  bank(1, [
    [
      0.4,
      {
        rows: [
          { row: 't:LP_L t:LP_R h', h: 0.55 },
          { row: 'x', h: 2.2 },
          { row: 't:BOOST t:XFEED t:TANK', h: 0.55 },
        ],
        draw: () =>
          [38, -20]
            .map(
              (x) =>
                artBox(x, 6, 11, 208, '#0c0e0f', 'rx="4"') +
                [-80, -40, 0, 40, 80].map((y) => artBox(x + 10, y + 6, 5, 0.9, '#f1f3ee')).join(''),
            )
            .join(''),
      },
    ],
    [0.17, { title: 'ENGINE START', rows: ['x', { row: 'c:APU c:L_GBX c:R_GBX', h: 0.45 }] }],
    [0.2, { title: 'COMMS', rows: ['k:UHF k:VHF k:AUD', 'k:MIC k:NAV K:XPDR'] }],
    [0.16, { rows: ['t:BATT g:EMGY h', 't:L_GEN t:R_GEN t:TRU'] }],
    [0.19, { title: 'ANTI-G', rows: ['k:FLOW t:TEST o', 't t t'] }],
  ]);
  bank(-1, [
    [0.2, { title: 'LIGHTING', rows: ['k:MHDD k:HUD k:PNL', 'k:FORM t:NAV k:ANTI'] }],
    [0.2, { title: 'CANOPY', rows: ['x'] }],
    [0.2, { title: 'ENVIRON', rows: ['K:TEMP k:FLOW', 't:DEMST t:RAM h'] }],
    [0.17, { title: 'OXYGEN', rows: ['d o T:100%'] }],
    [0.17, { title: 'DEFENCE AIDS', rows: ['w:AUTO/#7fe08e w:32/#7fe08e', 'b b b b'] }],
    [0.18, { rows: ['k k k', 't t g'] }],
  ]);
  // On the sills: canopy lock lugs and the hand grip at the windscreen arch.
  for (const side of [-1, 1])
    for (const zz of [4.42, 4.86, 5.24]) {
      const [x, y] = padAt(side, zz);
      d.box([0.034, 0.012, 0.05], [x + side * 0.033, y + 0.02, zz], black);
      d.rod(
        [x + side * 0.025, y + 0.027, zz - 0.016],
        [x + side * 0.025, y + 0.027, zz + 0.016],
        0.005,
        black,
      );
    }
  // Mk 16A seat in olive with a black shell, its loop handle between the thighs.
  const seatGroup = group(cabin, 'Typhoon-Mk16A', [0, 2.29, 4.69]),
    sd = detailKit(seatGroup, seatGroup.name);
  crewSeat(sd, 'martin', {
    floor: 2.29 - floor,
    palette: {
      cushion: mat('Typhoon-seat', '#474a2e', { roughness: 0.94 }),
      shell: mat('Typhoon-seat-shell', '#23272a', { roughness: 0.75 }),
      strap: mat('Typhoon-harness', '#7f8d88', { roughness: 0.95 }),
    },
  });
  sd.finish();
  const stick = group(cabin, 'Typhoon-stick', [0, 1.95, 5.165]),
    st = detailKit(stick, stick.name);
  // Tall centre stick in a rubber boot, the Eurofighter grip with its crowded thumb shelf.
  stickGeometry(st, { style: 'euro', height: 0.42, rake: -0.05, shaft: 0.014, scale: 1.05 });
  st.finish();
  beveledBox(d, [0.13, 1.95 - floor, 0.15], [0, (1.95 + floor) / 2, 5.165], panel, 0.012);
  bindings.push(
    { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.2 },
    { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.17 },
  );
  for (let i = 0; i < 2; i++) {
    const g = group(cabin, `Typhoon-throttle-${i}`, [0.338 + i * 0.058, deck, 4.99]),
      gd = detailKit(g, g.name);
    // Twin throttles: the outboard (left engine) grip carries the switches, the inboard one is a
    // plain hand rest; a single slot each in the console's quadrant block.
    leverGeometry(gd, { style: i === 1 ? 'hotas-euro' : 'hotas-right', height: 0.075, side: 1 });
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
    const g = group(cabin, `Typhoon-pedal-${side}`, [side * 0.165, 1.89, 5.52]),
      gd = detailKit(g, g.name);
    pedalGeometry(gd, { style: 'fighter', side, drop: 0.165, scale: 1.04, lean: 0.32 });
    gd.finish();
    bindings.push({
      node: g.name,
      source: 'yawInput',
      property: 'position',
      axis: 'z',
      scale: -side * 0.06,
    });
  }
  const frontAt = (side, u, v, out = 0.004) => [
      side * 0.386 + u,
      2.523 + v * Math.cos(tiltA) + out * Math.sin(tiltA),
      5.392 + v * Math.sin(tiltA) - out * Math.cos(tiltA),
    ],
    tilt = [tiltA, 0, 0],
    top = [Math.PI / 2, 0, 0],
    plate = (side, zz, dx = 0) => [side * 0.376 + dx, deck + 0.004, zz];
  const lamp = group(cabin, 'Typhoon-gear-lamp', frontAt(1, -0.05, -0.04, 0.006)),
    ld = detailKit(lamp, lamp.name);
  lamp.rotation.x = tiltA;
  ld.box([0.014, 0.014, 0.004], [0, 0, 0], green);
  ld.finish();
  bindings.push({
    node: lamp.name,
    source: 'gearDown',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  d.finish();
  // Where the controls are (cockpit sources in reference-review.json):
  // the landing-gear lever on the left quarter panel, the parking brake and flap selectors on the
  // right one, the airbrake on the outboard throttle grip, the engine and APU switches on the
  // left console behind the throttles, the canopy handle on the right console.
  const stations = [
    {
      action: 'gear',
      style: 'jet',
      scale: 0.85,
      at: frontAt(1, 0.012, -0.045),
      rotation: tilt,
      label: 'GEAR',
      labelAt: [0, 0.034, -0.001],
      labelHeight: 0.006,
    },
    {
      action: 'brake',
      style: 'tee',
      scale: 0.75,
      at: frontAt(-1, 0.03, -0.075),
      rotation: tilt,
      label: 'PARK',
      labelAt: [0, 0.022, -0.001],
      labelHeight: 0.006,
    },
    {
      action: 'flaps',
      style: 'toggle',
      scale: 1.15,
      at: frontAt(-1, -0.035, -0.075),
      rotation: tilt,
      label: 'FLAP',
      labelAt: [0, 0.024, -0.001],
      labelHeight: 0.006,
    },
    {
      action: 'speedBrake',
      style: 'slider',
      parent: 'Typhoon-throttle-1',
      at: [0.402, deck + 0.135, 4.94],
      rotation: [0, 0, 0],
    },
    ...[
      [0, 'ENG L', 0.055],
      [1, 'ENG R', 0],
      [undefined, 'APU', -0.055],
    ].map(([engine, label, dx]) => ({
      action: 'engine',
      ...(engine === undefined ? {} : { engine }),
      style: 'guarded',
      at: plate(1, 4.72, dx),
      rotation: top,
      label,
      labelAt: [0, 0.03, -0.001],
    })),
    {
      action: 'canopy',
      style: 'canopy',
      at: plate(-1, 4.905),
      rotation: top,
    },
  ];
  return {
    nodes: ['cockpit'],
    sources,
    derived,
    bindings,
    stations,
    hud: hudSpec(...hudOutline, { profile: 'euro', field: [35, 25], center: -7.5 }),
  };
}
