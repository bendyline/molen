/** Rafale C, clean configuration. Reference scope and uncertainty: reference-review.json.
 * Metres, +Z forward, +X pilot left. Geometry authored from separate C photos and B arrangement.
 */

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
import { crewSeat } from './cockpit-seats.mjs';
import { artBox, artText, consolePanels, controlPanel, hood } from './console-panels.mjs';
import { bowMirror, fighterTub } from './fighter-tub.mjs';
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

export const rafaleFrame = () => ({
  heli: false,
  fighter: true,
  large: false,
  radius: 0.65,
  cy: 1.95,
  ry: 0.65,
  cabinZ: 4.07,
  cabinWidth: 0.98,
  eye: [0, 3, 4.07],
  panelZ: 4.92,
  floor: 1.5,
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
    if (!hit) throw Error(`Rafale marking misses the skin at ${origin}`);
    const normal = hit.face.normal.clone();
    if (normal.dot(dir) > 0) normal.negate();
    return hit.point.addScaledVector(normal, lift).toArray();
  };
}
/** Points every `step` metres along a polyline of 2-D corners, each mapped by `at`. A straight
 * tube between two corners would cut through the creases between loft facets or float over
 * the wing's camber. */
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
export function buildRafaleC(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('Rafale-gray', '#939a9d', { side: T.DoubleSide }),
    radome = mat('Rafale-radome', '#777f83'),
    seal = mat('Rafale-seal', '#343b3e'),
    metal = mat('Rafale-alloy', '#a4aaad', { metalness: 0.7 }),
    exhaust = mat('Rafale-exhaust', '#77746c', { metalness: 0.7, side: T.DoubleSide }),
    duct = mat('Rafale-duct', '#111a1e', { side: T.DoubleSide }),
    glass = mat('Rafale-glass', '#b7bda3', {
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.12,
    });
  const d = detailKit(root, 'Rafale-airframe'),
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
  const foreData = [
    [8.3, 0.004, 1.62, 1.63],
    [7.65, 0.17, 1.54, 1.91],
    [6.8, 0.34, 1.44, 2.22],
    [5.95, 0.46, 1.39, 2.42],
    [5.3, 0.51, 1.36, 2.46],
    [4.7, 0.55, 1.34, 2.51],
    [4.05, 0.58, 1.32, 2.53],
    [3.25, 0.64, 1.3, 2.57],
    [2.5, 0.7, 1.27, 2.66],
    [1.4, 0.81, 1.2, 2.7],
  ];
  // Forebody chines: from the radome joint the sill line flares outboard toward the canard
  // roots (head-on and low front photographs), instead of a plain round tube.
  const chine = (z) => 0.26 * Math.pow(Math.min(Math.max((5.95 - z) / 4.55, 0), 1), 0.8);
  const flare = [0, 0, 0, 0.25, 0.8, 1, 0.35];
  const fore = foreData.map(([z, w, b, t]) => ({
    z,
    points: Array.from({ length: 24 }, (_, i) => {
      const a = (i * Math.PI) / 12,
        k = i <= 12 ? i : 24 - i;
      return [
        Math.sin(a) * w + Math.sign(Math.sin(a)) * chine(z) * (flare[k] ?? 0),
        (b + t) / 2 + (Math.cos(a) * (t - b)) / 2,
      ];
    }),
  }));
  loft(d, fore.slice(0, 4), radome);
  loft(d, fore.slice(3, 9), paint, { caps: false, skip: (_, j) => j < 4 || j >= 20 });
  loft(d, fore.slice(8), paint, { caps: false });
  outline(
    d,
    fore[3].points.map((p) => [...p, 5.95]),
    0.006,
    seal,
  );
  const canopy = [
    [5.95, 0.02, 2.42, 2.44],
    [5.3, 0.32, 2.46, 2.86],
    [4.7, 0.47, 2.51, 3.19],
    [4.05, 0.5, 2.53, 3.24],
    [3.25, 0.41, 2.57, 3.04],
    [2.5, 0.03, 2.66, 2.68],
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
      i === 2 ? 0.018 : 0.015,
      paint,
      false,
    );
  // The frames' inboard faces are the dark canopy seal: from the seat the windscreen bow and the
  // sill rails read dark, as in the cockpit photographs, not as the gray they wear outside.
  outline(
    d,
    cr[2].points.map(([x, y]) => [x * 0.97, y - 0.01, cr[2].z - 0.012]),
    0.024,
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
  for (const side of [-1, 1])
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
        const u = n / 7;
        d.add(new T.SphereGeometry(0.0035, 5, 3), metal, [
          side * (ca[1] + (cb[1] - ca[1]) * u),
          ca[2] + (cb[2] - ca[2]) * u + 0.022,
          ca[0] + (cb[0] - ca[0]) * u,
        ]);
      }
    }
  // Rounded twin-engine shoulders, narrow dorsal spine and a shallow centre belly channel.
  const aft = [
    [1.4, 1.65, 1.16, 2.7],
    [0.45, 1.86, 1.16, 2.66],
    [-1.5, 1.88, 1.16, 2.64],
    [-3.4, 1.73, 1.22, 2.64],
    [-5.4, 1.16, 1.35, 2.55],
  ].map(([z, w, b, t]) => ({
    z,
    points: [
      [0, t],
      [0.35, t - 0.025],
      [0.62, t - 0.19],
      [w * 0.72, t - 0.48],
      [w, 1.86],
      [w * 0.7, b + 0.16],
      [w * 0.6, b],
      [w * 0.34, b + 0.04],
      [0, b + 0.12],
      [-w * 0.34, b + 0.04],
      [-w * 0.6, b],
      [-w * 0.7, b + 0.16],
      [-w, 1.86],
      [-w * 0.72, t - 0.48],
      [-0.62, t - 0.19],
      [-0.35, t - 0.025],
    ],
  }));
  loft(d, aft, paint, { caps: false });
  for (const side of [-1, 1])
    quad(
      d,
      [side * 0.5, 2.57, 2.5],
      [side * 0.65, 2.51, 1.4],
      [side * 1.1, 2.25, 1.4],
      [side * 0.64, 2.2, 2.5],
      paint,
      [side, 1, 0],
    );
  sheet(
    d,
    aft.at(-1).points.map((p) => [...p, -5.4]),
    paint,
    [0, 0, -1],
  );
  // Panel markings lie on the loft's actual triangles: corners interpolated between rings sank
  // under the warped quads' diagonals and showed only fragments of each rectangle.
  const onSkin = surfaceCaster((kit) => loft(kit, aft, null, { caps: false, smooth: false }));
  const skin = (side, y, z) => onSkin([side * 3, y, z], [-side, 0, 0]);
  // Two separate semi-ventral mouths, with visible duct depth and boundary-layer gaps.
  for (const side of [-1, 1]) {
    // Head-on photograph (Rafale M, Volkel 2007) and three-view front elevation: the lips
    // sit close under the chines, about 0.7 m high, outer lip near +/-1.2 m (inboard of
    // the main wheels), not a large round scoop outboard of them.
    // Kidney-shaped mouth: flat top under the chine, full outer side, and an inner edge that
    // leans outboard toward the narrower bottom (front elevation and head-on photograph).
    const mouth = [
      [0.5, 1.98],
      [0.7, 2.02],
      [0.92, 2.03],
      [1.08, 1.98],
      [1.16, 1.86],
      [1.18, 1.7],
      [1.15, 1.53],
      [1.07, 1.4],
      [0.95, 1.31],
      [0.83, 1.29],
      [0.74, 1.33],
      [0.66, 1.43],
      [0.58, 1.58],
      [0.53, 1.74],
      [0.5, 1.88],
    ].map(([x, y]) => [side * x, y, 3.13 + (y - 1.66) * 0.32]);
    const n = mouth.length,
      throat = mouth.map(([x, y, z]) => [x * 0.98, y + 0.03, z - 0.85]),
      // Painted lip band just inside the mouth, so the opening keeps its shape head-on.
      lip = mouth.map((p, i) => p.map((v, k) => v + (throat[i][k] - v) * 0.06));
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      quad(d, mouth[i], lip[i], lip[j], mouth[j], paint, [0, 0, 1]);
      quad(d, lip[i], throat[i], throat[j], lip[j], duct, [0, 0, 1]);
    }
    sheet(d, throat, duct, [0, 0, 1]);
    outline(d, mouth, 0.025, paint);
    const outer = mouth.map(([x, y, z]) => {
        const dx = Math.abs(x) - 0.84,
          dy = y - 1.66,
          k = 0.025 / Math.hypot(dx, dy);
        return [side * (Math.abs(x) + dx * k), y + dy * k, z - 0.018];
      }),
      rear = outer.map(([x, y]) => [
        side * (0.84 + (Math.abs(x) - 0.84) * 2.2),
        1.65 + (y - 1.66) * 1.25,
        1.4,
      ]);
    for (let i = 0; i < n; i++)
      quad(d, outer[i], rear[i], rear[(i + 1) % n], outer[(i + 1) % n], paint, [side, 0, 0]);
    // SPECTRA housing aft of lip: compact teardrop, not a weapons pylon.
    loft(
      d,
      [
        [2.92, 0.015],
        [2.64, 0.085],
        [2.1, 0.045],
      ].map(([z, r]) => ({
        z,
        points: Array.from({ length: 12 }, (_, i) => [
          side * (1.3 + Math.sin((i * Math.PI) / 6) * r),
          1.36 + Math.cos((i * Math.PI) / 6) * r,
        ]),
      })),
      paint,
    );
  }
  const stations = [
      [1.82, 1.83, 0.5, -4.67, 0.09],
      [5.45, 1.71, -2.95, -4.47, 0.018],
    ],
    mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
    cut = (s, f) => [s[0], s[1], s[2] + (s[3] - s[2]) * f, s[3], s[4]];
  for (const side of [-1, 1]) {
    const names = side === 1 ? 'left' : 'right',
      a = stations[0],
      b = stations[1],
      mid = mix(a, b, (3.55 - a[0]) / (b[0] - a[0]));
    const fixedWing = stations.map((p) => [
      side * p[0],
      p[1],
      p[2] + (p[3] - p[2]) * 0.1,
      p[2] + (p[3] - p[2]) * 0.8,
      p[4],
    ]);
    wing(d, fixedWing, paint);
    const onWing = surfaceCaster((kit) => wing(kit, fixedWing, null), 0.004),
      wingAt = (x, f) => {
        const p = mix(a, b, (x - a[0]) / (b[0] - a[0]));
        return onWing([side * x, 4, p[2] + (p[3] - p[2]) * f], [0, -1, 0]);
      };
    for (const [j, ss] of [
      [0, [a, mid]],
      [1, [mid, b]],
    ]) {
      const e = ss.map((p) => cut(p, 0.8)),
        pivot = [side * e[0][0], e[0][1], e[0][2]],
        g = group(root, `Rafale-elevon-${names}-${j}`, pivot),
        gd = detailKit(g, g.name);
      wing(
        gd,
        e.map((p) => [
          side * p[0] - pivot[0],
          p[1] - pivot[1],
          p[2] - pivot[2],
          p[3] - pivot[2],
          p[4] * 0.6,
        ]),
        paint,
      );
      gd.finish();
      hinge(
        g,
        [1, 0, 0],
        [e[1][0] - e[0][0], side * (e[1][1] - e[0][1]), side * (e[1][2] - e[0][2])],
      );
      bindings.push({
        node: g.name,
        source: side === 1 ? 'elevonLeft' : 'elevonRight',
        property: 'rotation',
        axis: 'x',
        scale: 1,
      });
    }
    // The body's flank is carried out into the fixed wing's root and on aft beside the inboard
    // elevon, 1.5 cm from its end, thinning to the trailing edge. The body narrows from z -2.3
    // while the root runs straight, which left a wedge of sky up to 0.45 m wide between them.
    const hingeZ = a[2] + (a[3] - a[2]) * 0.8;
    loft(
      d,
      [
        [-2.2, 0.01, 1.845, 1.815],
        [hingeZ + 0.005, 0.01, 1.845, 1.815],
        [hingeZ - 0.005, -0.015, 1.845, 1.815],
        [a[3], -0.015, 1.842, 1.828],
      ].map(([z, reach, top, bottom]) => ({
        z,
        points: [
          [side * 1.2, top],
          [side * (a[0] + reach), top],
          [side * (a[0] + reach), bottom],
          [side * 1.2, bottom],
        ],
      })),
      paint,
    );
    const pivot = [side * a[0], a[1], a[2] + (a[3] - a[2]) * 0.1],
      sl = group(root, `Rafale-slat-${names}`, pivot),
      sd = detailKit(sl, sl.name);
    wing(
      sd,
      stations.map((p) => [
        side * p[0] - pivot[0],
        p[1] - pivot[1],
        p[2] - pivot[2],
        p[2] + (p[3] - p[2]) * 0.1 - pivot[2],
        p[4] * 0.35,
      ]),
      paint,
    );
    sd.finish();
    hinge(
      sl,
      [1, 0, 0],
      [b[0] - a[0], side * (b[1] - a[1]), side * (b[2] + (b[3] - b[2]) * 0.1 - pivot[2])],
    );
    bindings.push({
      node: sl.name,
      source: 'flapPosition',
      property: 'rotation',
      axis: 'x',
      scale: 0.13,
    });
    const cg = group(root, `Rafale-canard-${names}`, [side * 0.72, 2.44, 2.4]),
      cd = detailKit(cg, cg.name);
    wing(
      cd,
      [
        // A visible root thickness keeps the canard readable edge-on in level 3/4 views.
        [0, 0, 1, -0.55, 0.062],
        // Tip at about +/-2.4 m: head-on photograph and front elevation (canard span to
        // main-gear track about 1.65).
        [side * 1.68, 0, -0.31, -1.01, 0.02],
      ],
      paint,
    );
    cd.finish();
    bindings.push({
      node: cg.name,
      source: 'pitchInput',
      property: 'rotation',
      axis: 'x',
      scale: -0.25,
    });
    // Selected panel boundaries and flush screw lines follow the wing surface. They were drawn at
    // the section's crest height everywhere, so the hinge lines floated up to 9 cm over the
    // leading and trailing edges.
    for (const f of [0.11, 0.79])
      outline(
        d,
        sampledPath(
          [
            [a[0] + 0.03, f],
            [b[0] - 0.03, f],
          ],
          wingAt,
          0.3,
          false,
        ),
        0.004,
        seal,
        false,
      );
    for (const x of [2.5, 3.55, 4.4])
      outline(
        d,
        sampledPath(
          // Corners on the section's 25 % and 75 % creases of the fixed chord (0.1 to 0.8).
          [
            [x, 0.2],
            [x, 0.275],
            [x, 0.625],
            [x, 0.7],
          ],
          wingAt,
          0.2,
          false,
        ),
        0.003,
        seal,
        false,
      );
    for (const [za, zb, ya, yb] of [
      [0.3, -0.8, 2.17, 1.95],
      [-1, -2.4, 2.35, 2.08],
      [-2.65, -4.4, 2.2, 1.93],
    ]) {
      outline(
        d,
        sampledPath(
          [
            [ya, za],
            [ya, zb],
            [yb, zb],
            [yb, za],
          ],
          (y, z) => skin(side, y, z),
          0.08,
        ),
        0.004,
        seal,
      );
      for (let i = 0; i < 10; i++)
        d.add(new T.SphereGeometry(0.003, 5, 3), metal, skin(side, ya, za + ((zb - za) * i) / 10));
    }
  }
  // One swept fin, a separate rudder and the characteristic top sensor fairing.
  // The leading edge rises out of the spine in a long concave fillet before its straight 55 deg
  // sweep (three-view and side photographs); a straight edge from the spine made the fin fuller.
  const fin = [
    [0, 2.64, -1.2],
    [0, 2.7, -2.0],
    [0, 2.9, -2.6],
    [0, 3.3, -3.2],
    [0, 4.95, -5.6],
    [0, 4.91, -6.25],
    [0, 2.66, -5.04],
    // The foot runs down into the spine, which falls away aft: the fin's lower edge used to
    // stand up to 9 cm above it, a slit of sky under the fin from the side.
    [0, 2.5, -5.04],
    [0, 2.56, -1.2],
  ];
  const finHalf = (y) => 0.075 - ((y - 2.64) / (4.95 - 2.64)) * 0.05;
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map((p) => [side * finHalf(p[1]), p[1], p[2]]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++) {
    const p = fin[i],
      q = fin[(i + 1) % fin.length];
    quad(
      d,
      [finHalf(p[1]), p[1], p[2]],
      [-finHalf(p[1]), p[1], p[2]],
      [-finHalf(q[1]), q[1], q[2]],
      [finHalf(q[1]), q[1], q[2]],
      paint,
      [0, 1, 0],
    );
  }
  const rb = [0, 2.66, -5.04],
    rt = [0, 4.91, -6.25],
    rg = group(root, 'Rafale-rudder', rb),
    rd = detailKit(rg, rg.name);
  for (const side of [-1, 1])
    sheet(
      rd,
      [
        [side * 0.075, 0, 0],
        [side * 0.025, rt[1] - rb[1], rt[2] - rb[2]],
        [side * 0.025, rt[1] - rb[1], -6.96 - rb[2]],
        [side * 0.075, 0, -5.77 - rb[2]],
      ],
      paint,
      [side, 0, 0],
    );
  rd.finish();
  hinge(rg, [0, 1, 0], [0, rt[1] - rb[1], rt[2] - rb[2]]);
  bindings.push({
    node: rg.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.32,
  });
  beveledBox(d, [0.17, 0.24, 1.8], [0, 4.84, -6.1], paint, 0.04);
  loft(
    d,
    [
      [-5.55, 0.01, 4.98],
      [-6.2, 0.05, 5.3],
      [-6.75, 0.025, 5.09],
    ].map(([z, w, t]) => ({
      z,
      points: [
        [-w, 4.97],
        [w, 4.97],
        [w * 0.6, t],
        [0, t],
        [-w * 0.6, t],
      ],
    })),
    paint,
  );
  for (const side of [-1, 1]) {
    // Close-set M88 nozzles with a narrow divider (rear photograph, Paris 2009).
    const cx = side * 0.61,
      cy = 1.92;
    const rings = [
      [-5.4, 0.5],
      [-5.75, 0.45],
      [-5.94, 0.42],
    ].map(([z, r]) => ({
      z,
      points: Array.from({ length: 28 }, (_, i) => [
        cx + Math.sin((i * Math.PI) / 14) * r,
        cy + Math.cos((i * Math.PI) / 14) * r,
      ]),
    }));
    // Shroud, then 14 flat double-sided petals with a scalloped trailing edge; inside the exit
    // a lighter divergent-flap ring leads to the dark throat (rear photograph). The end plate
    // stays at z -5.44.
    loft(d, rings.slice(0, 2), exhaust, { caps: false });
    const at = (a, r, z) => [cx + Math.sin(a) * r, cy + Math.cos(a) * r, z];
    for (let k = 0; k < 14; k++) {
      const a0 = (k * Math.PI) / 7,
        a1 = ((k + 1) * Math.PI) / 7,
        am = (a0 + a1) / 2,
        c = Math.cos(Math.PI / 14),
        seamZ = -5.9,
        root = at(am, 0.45 * c, -5.75),
        exit = at(am, 0.42 * c, seamZ),
        u = (-5.94 + 5.75) / (seamZ + 5.75),
        tip = root.map((v, i) => v + (exit[i] - v) * u);
      sheet(
        d,
        [at(a0, 0.45, -5.75), at(a1, 0.45, -5.75), at(a1, 0.42, seamZ), tip, at(a0, 0.42, seamZ)],
        exhaust,
        [Math.sin(am), Math.cos(am), 0],
      );
      quad(
        d,
        at(a0, 0.405, -5.89),
        at(a1, 0.405, -5.89),
        at(a1, 0.37, -5.7),
        at(a0, 0.37, -5.7),
        metal,
        [-Math.sin(am), -Math.cos(am), 0],
      );
    }
    const throat = (z, r) => ({
      z,
      points: Array.from({ length: 28 }, (_, i) => at((i * Math.PI) / 14, r, z).slice(0, 2)),
    });
    loft(d, [throat(-5.7, 0.37), throat(-5.45, 0.365)], duct, { caps: false });
    d.add(new T.CircleGeometry(0.37, 28).rotateY(Math.PI), duct, [cx, cy, -5.44]);
    d.rod([cx, cy, -5.438], [cx, cy, -5.476], 0.068, metal);
    for (let j = 0; j < 14; j++)
      outline(
        d,
        rings.slice(0, 2).map((r) => [...r.points[j * 2], r.z]),
        0.005,
        seal,
        false,
      );
    // SPECTRA rear fairings ride on the spine beside the fin root (rear and 3/4 photographs);
    // at x 0.9 they floated half a metre above the engine shoulders.
    d.rod([side * 0.21, 2.6, -4.75], [side * 0.21, 2.6, -5.72], 0.07, paint);
  }
  // Central tail fairing over the nozzle pair and the narrow divider between them (rear photo).
  loft(
    d,
    [
      [-5.4, 0.14, 2.05, 2.56],
      [-5.75, 0.12, 2.12, 2.5],
      [-6.0, 0.07, 2.22, 2.42],
      [-6.1, 0.01, 2.31, 2.33],
    ].map(([z, w, b, t]) => ({
      z,
      points: Array.from({ length: 12 }, (_, i) => [
        Math.sin((i * Math.PI) / 6) * w,
        (b + t) / 2 + (Math.cos((i * Math.PI) / 6) * (t - b)) / 2,
      ]),
    })),
    paint,
  );
  beveledBox(d, [0.05, 0.62, 0.46], [0, 1.8, -5.62], paint, 0.015);
  // Fixed starboard refuelling probe and paired passive optical housings ahead of windscreen.
  // The probe's root runs on down its own line through the shoulder panel beside the
  // windscreen (it stopped 0.15 m above the skin), and each housing stands on a pedestal sunk
  // in the radome's crown, which falls away under it (the housings hung 3 to 9 cm over the
  // crown, with their shadows on it).
  const probeKnee = [-0.52, 2.91, 6.12],
    probeRoot = [-0.38, 2.45, 5.78].map((v, k) => v + (v - probeKnee[k]) * 0.51);
  d.rod(probeRoot, probeKnee, 0.045, paint);
  d.rod(probeKnee, [-0.52, 2.96, 6.67], 0.035, paint);
  d.rod([-0.52, 2.96, 6.67], [-0.52, 2.96, 6.82], 0.034, metal);
  for (const x of [-0.17, 0.17]) {
    beveledBox(d, [0.16, 0.12, 0.22], [x, 2.47, 6.15], paint, 0.03);
    beveledBox(d, [0.1, 0.24, 0.16], [x, 2.32, 6.15], paint, 0.02);
    d.add(new T.CircleGeometry(0.055, 16), glass, [x, 2.49, 6.264]);
  }
  // National markings are livery decals (liveries/aircraft/rafale-c.mjs): operators differ.
  for (const [name, x, z, r, w, top] of [
    ['left', 1.42, -1.34, 0.38, 0.25, 1.23],
    ['right', -1.42, -1.34, 0.38, 0.25, 1.23],
    ['nose', 0, 3.43, 0.195, 0.13, 1.36],
  ]) {
    const g = group(root, `Rafale-gear-${name}`, [x, top, z]),
      gd = detailKit(g, g.name);
    // Main legs rake outboard from bays under the intake fairings (head-on photograph).
    const inboard = name === 'nose' ? 0 : -Math.sign(x) * 0.27;
    gd.rod([inboard, 0, -0.12], [0, r - top, 0], 0.04, metal);
    gd.rod([inboard * 0.9, -0.12, -0.42], [0, r - top + 0.14, 0], 0.024, metal);
    if (name !== 'nose') {
      // Torque-link scissor ahead of the oleo, clear of the tyre.
      const leg = (f) => [inboard * (1 - f), (r - top) * f, -0.12 * (1 - f)],
        knee = [inboard * 0.55, (r - top) * 0.44, 0.1];
      gd.rod(leg(0.32), knee, 0.013, metal);
      gd.rod(knee, leg(0.52), 0.013, metal);
    }
    const offsets = name === 'nose' ? [-0.1, 0.1] : [0];
    for (const off of offsets) {
      gd.add(new T.CylinderGeometry(r, r, w, 24).rotateZ(Math.PI / 2), seal, [off, r - top, 0]);
      gd.add(
        new T.CylinderGeometry(r * 0.53, r * 0.53, w + 0.012, 20).rotateZ(Math.PI / 2),
        metal,
        [off, r - top, 0],
      );
    }
    gd.box(
      [0.025, 0.5, 0.54],
      name === 'nose' ? [0.18, -0.15, -0.12] : [inboard * 0.6, -0.2, -0.12],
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
      { node: g.name, source: 'gearExposed', property: 'visible', scale: 1 },
    );
  }
  d.finish();
  const { stations: controlStations, hud, ...interior } = rafaleCockpit(root, { metal, glass });
  Object.assign(interior.derived, {
    pitchDeflection: { op: 'multiply', args: ['pitchInput', 0.28] },
    rollDeflection: { op: 'multiply', args: ['rollInput', 0.24] },
    elevonLeft: { op: 'subtract', args: ['pitchDeflection', 'rollDeflection'] },
    elevonRight: { op: 'add', args: ['pitchDeflection', 'rollDeflection'] },
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...rafaleFrame(), controlStations },
    enginePoints: [
      { id: 'engine-1', position: [0.61, 1.92, -5.4] },
      { id: 'engine-2', position: [-0.61, 1.92, -5.4] },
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

function rafaleCockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'Rafale-cabin'),
    bindings = [];
  // Panel, consoles and tub are near-black neutral gray in the Rafale C cockpit photographs
  // (Flickr 9248863866, EC 1/7 dusk photograph).
  const panel = mat('Rafale-panel', '#363b3e', { roughness: 0.8, side: T.DoubleSide }),
    wall = mat('Rafale-wall', '#42484b', { roughness: 0.85, side: T.DoubleSide }),
    pad = mat('Rafale-pad', '#292c2e', { roughness: 0.92, side: T.DoubleSide }),
    black = mat('Rafale-black', '#15181a', { roughness: 0.7, side: T.DoubleSide }),
    green = mat('Rafale-display', '#89d79c', { emissive: '#27563b', emissiveIntensity: 0.6 });
  root.userData.cabinLining = {
    frame: '#2a2e30',
    ceiling: '#2a2e30',
    wall: '#363b3e',
    floor: '#2f3436',
  };
  const sources = {
      gear: { component: 'aircraftState', path: ['gearPosition'] },
      flapPosition: { component: 'aircraftState', path: ['flapPosition'] },
    },
    derived = {
      gearDown: { op: 'greater', args: ['gear', 0.999] },
      gearExposed: { op: 'greater', args: ['gear', 0.02] },
    };
  for (const [k, v] of [
    ['pitchInput', 'pitch'],
    ['rollInput', 'roll'],
    ['yawInput', 'yaw'],
    ['power', 'power'],
  ])
    sources[k] = { component: 'aircraftInput', path: [v] };
  const z = 4.92,
    deck = 2.12,
    floor = 1.5,
    look = { face: '#2d3235', ink: '#e4e7e1', line: '#14181a', knob: '#121517', edge: '#33383b' },
    flat = { ...look, face: '#33383b', line: '#1a1e20' };
  fighterTub(d, root, cabin, {
    z: { aft: 3.42, seat: 3.46, console: 4.74, panel: z, front: 5.17 },
    // The sill falls forward past the windscreen bow.
    y: { floor, deck, skirt: 2.24, sill: (at) => 2.55 - (at - 4.05) * 0.045 },
    inner: 0.272,
    // The skin swells out to the intake shoulders behind the pilot; the tub does not.
    half: 0.545,
    pad: { wide: 0.05, deep: 0.05, round: 0.016, from: 3.46, to: 4.84, lift: -0.004 },
    paint: { wall, deck: panel, floor: panel, pad, bulkhead: panel },
  });
  // The panel between the sills, with the opening of the head-level display.
  const edge = [
    [-0.41, 2.27],
    [-0.4, 2.52],
    [-0.32, 2.69],
    [-0.17, 2.72],
    [0.17, 2.72],
    [0.32, 2.69],
    [0.4, 2.52],
    [0.41, 2.27],
  ];
  const opening = [
    [-0.155, 2.35],
    [0.155, 2.35],
    [0.155, 2.67],
    [-0.155, 2.67],
  ];
  sheet(
    d,
    edge.map((p) => [...p, z]),
    panel,
    [0, 0, -1],
    [opening.map((p) => [...p, z])],
  );
  // Outer ends of the coaming follow the panel's shoulders down to the sills.
  const rim = [[0.408, 2.5], ...edge.slice(1, 7).reverse().slice(1, 5), [-0.408, 2.5]];
  hood(d, {
    edge: rim,
    z,
    over: 0.045,
    thick: 0.02,
    front: rim.map(([x, y]) => [x * 0.74, y - 0.02, z + 0.32]),
    material: pad,
  });
  // The head-level display: a deep hooded box tilted up at the pilot, its picture focused far
  // away and filling the lens. It carries the tactical page over the moving map.
  const hld = group(cabin, 'Rafale-HLD', [0, 2.51, z - 0.11]);
  hld.rotation.x = 0.38;
  const box = (w, h, depth) =>
    [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ].map(([x, y]) =>
      new T.Vector3(x * w, y * h, depth).applyEuler(hld.rotation).add(hld.position).toArray(),
    );
  const mouth = box(0.304, 0.316, 0),
    face = box(0.292, 0.304, -0.004),
    lens = box(0.268, 0.268, 0.034);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad(d, mouth[i], [...opening[i], z], [...opening[j], z], mouth[j], panel, [0, 0, -1]);
    quad(d, mouth[i], face[i], face[j], mouth[j], panel, [0, 0, -1]);
    quad(d, face[i], lens[i], lens[j], face[j], black, [0, 0, -1]);
  }
  glassScreen(hld, 'Rafale-HLD-screen', {
    at: [0, 0, 0.036],
    size: [0.262, 0.262],
    page: 'hsd',
    style: 'fighter',
    bezel: { width: 0.004, depth: 0.003, colour: '#0c0e0f' },
  });
  // The two side displays are touch screens: a plain frame, one knob and no key rows.
  const display = (name, side, page) => {
    beveledBox(d, [0.166, 0.173, 0.05], [side * 0.268, 2.5405, z - 0.027], black, 0.006);
    glassScreen(cabin, `Rafale-${name}`, {
      at: [side * 0.268, 2.545, z - 0.0535],
      size: [0.14, 0.14],
      page,
      style: 'fighter',
      engine: 'fighter',
      bezel: {
        around: { left: 0.014, right: 0.014, top: 0.013, bottom: 0.022 },
        depth: 0.012,
        colour: '#24282a',
        keyColour: '#101314',
        knobs: [[side * -0.06, -0.082, 0.0065]],
        buttons: [-0.02, 0, 0.02].map((x) => [x + side * 0.02, -0.081, 0.013, 0.008]),
      },
    });
  };
  display('side-left', 1, 'pfd');
  display('side-right', -1, 'engine');
  // Keys and warning captions under the side displays; the standby horizon is on the right.
  controlPanel(cabin, 'Rafale-keys', {
    at: [0.288, 2.385, z - 0.012],
    rotation: [0, 0, 0],
    size: [0.2, 0.092],
    thick: 0.01,
    look,
    rows: ['b:COM b:NAV b:IFF b:SPEC', 'b:1 b:2 b:3 b:4'],
  });
  controlPanel(cabin, 'Rafale-captions', {
    at: [-0.232, 2.385, z - 0.012],
    rotation: [0, 0, 0],
    size: [0.09, 0.092],
    thick: 0.01,
    look,
    rows: ['c:FUEL c:HYD', 'c:ELEC c:OXY', 'c:ENG_1 c:ENG_2', 'c:FCS c:ECS/amber'],
  });
  glassScreen(cabin, 'Rafale-standby', {
    at: [-0.335, 2.385, z - 0.02],
    size: [0.066, 0.066],
    page: 'standby',
    style: 'fighter',
    bezel: { width: 0.011, depth: 0.03, colour: '#1a1d1f', knobs: [[0.036, -0.036, 0.006]] },
  });
  for (const side of [-1, 1])
    controlPanel(cabin, `Rafale-master-${side}`, {
      at: [side * 0.235, 2.678, z - 0.05],
      rotation: [0, 0, 0],
      size: [0.07, 0.022],
      thick: 0.012,
      screws: false,
      look,
      rows: [side > 0 ? 'c:ALARM/#8f2d25 c:FIRE' : 'c:CAUT/#b67c28 c:TEST'],
    });
  // Wide chamfered HUD glass with two supports. No painted marks: the client draws collimated
  // symbology through it (visual.hud).
  const hud = group(cabin, 'Rafale-HUD', [0, 2.72, 4.83]),
    ud = detailKit(hud, hud.name);
  hud.rotation.x = -0.12;
  // About 26.5° by 22.5° from the eye, from 5.5° above the boresight to 18.5° below (EC 1/7
  // in-flight photograph from the front seat, scaled by its pitch ladder; the refuelling probe
  // stands just outside the right edge). A narrow top, long upper chamfers to the widest point
  // 40% down, near-vertical sides below, held by heavy black brackets along the lower sides.
  const hc = [
    [-0.138, 0.025, 0],
    [-0.175, 0.22, 0],
    [-0.096, 0.35, 0],
    [0.096, 0.35, 0],
    [0.175, 0.22, 0],
    [0.138, 0.025, 0],
  ];
  sheet(ud, hc, m.glass, [0, 0, -1]);
  const hudOutline = [hud, hc];
  // A hairline edge: the combiner has no frame of its own, only the brackets.
  outline(ud, hc, 0.0012, black);
  for (const side of [-1, 1]) {
    // Each bracket is a tapered plate standing on the coaming, with a clamp at its head.
    const bracket = [
      [side * 0.128, -0.03],
      [side * 0.158, 0.165],
      [side * 0.186, 0.165],
      [side * 0.176, -0.03],
    ];
    for (const [dz, n] of [
      [-0.008, -1],
      [0.03, 1],
    ])
      sheet(
        ud,
        bracket.map((p) => [...p, dz]),
        black,
        [0, 0, n],
      );
    for (const i of [0, 1, 2]) {
      const [a, b] = [bracket[i], bracket[i + 1]];
      quad(ud, [...a, -0.008], [...b, -0.008], [...b, 0.03], [...a, 0.03], black, [
        i === 0 ? -side : i === 2 ? side : 0,
        i === 1 ? 1 : 0,
        0,
      ]);
    }
    ud.box([0.026, 0.02, 0.012], [side * 0.172, 0.17, -0.004], pad);
  }
  // The projector is forward of the panel under the windscreen coaming, low enough that the eye
  // does not see it through the glass.
  beveledBox(ud, [0.27, 0.07, 0.26], [0, -0.075, 0.29], black, 0.01);
  ud.finish();
  // The mirror at the top of the windscreen bow (in-flight self-portrait, EC solo display).
  bowMirror(d, [0, 3.128, 4.672], [0.15, 0.05], {
    shell: black,
    glass: mat('Rafale-mirror', '#6f8791', { metalness: 0.5, roughness: 0.18 }),
    tilt: [0.12, 0, 0],
  });
  // Below the head-level display (Rafale C, redskin83 on Flickr; Rafale B front seat, Gilles
  // Galvao for Master194): a faceted box with three small knobs over a plate, then the housing
  // narrowing between the knees to a silver bar and a small grille.
  beveledBox(d, [0.235, 0.17, 0.155], [0, 2.262, 4.8425], panel, 0.012);
  controlPanel(cabin, 'Rafale-pedestal-face', {
    at: [0, 2.262, 4.764],
    rotation: [0, 0, 0],
    size: [0.212, 0.148],
    look,
    rows: [
      { row: 'k:LUM k:CTR k:VOL', h: 1 },
      { row: 'w:ILS_110.30 w:TCN_47X', h: 0.6 },
      { row: 'b b b b b', h: 0.65 },
    ],
  });
  beveledBox(d, [0.165, 0.26, 0.13], [0, 2.07, 4.85], panel, 0.012);
  beveledBox(d, [0.13, 0.36, 0.1], [0, 1.8, 4.9], panel, 0.01);
  d.add(bar([-0.085, 1.975, 4.779], [0.085, 1.975, 4.779], 0.0045, 10), m.metal);
  d.box([0.01, 0.022, 0.006], [0, 1.958, 4.782], m.metal);
  controlPanel(cabin, 'Rafale-pedestal-grille', {
    at: [0, 2.075, 4.784],
    rotation: [0, 0, 0],
    size: [0.13, 0.13],
    look,
    rows: ['o o', 't:PITOT t:DEFROST'],
  });
  // The strip beside each knee, from under the side displays down to the console (Rafale C
  // photograph, redskin83; Rafale B front seat, Master194). Local y runs up it.
  const lean = 0.22,
    stripAt = [0.335, 2.175, 4.845],
    strips = {};
  for (const side of [-1, 1]) {
    const front = group(cabin, `Rafale-front-console-${side}`, [
      side * stripAt[0],
      stripAt[1],
      stripAt[2],
    ]);
    front.rotation.x = lean;
    strips[side] = front;
    // Its case runs back into the main panel, which carries it.
    beveledBox(
      d,
      [0.15, 0.284, 0.084],
      [side * stripAt[0], stripAt[1] - 0.009, stripAt[2] + 0.041],
      panel,
      0.004,
    ).rotation.x = lean;
    controlPanel(front, `Rafale-front-face-${side}`, {
      rotation: [0, 0, 0],
      size: [0.156, 0.29],
      thick: 0.0125,
      look,
      rows:
        side > 0
          ? [
              // Stores jettison over the gear lever, arrester hook and probe switches; restart
              // selector; the two auxiliary engine levers.
              { row: 'h:EMGY K:STORES', h: 1 },
              { row: 'g:HOOK/yellow x', h: 1.25 },
              { row: 't:RFL t:NWS x', h: 0.8 },
              { row: 'k:FCS b b', h: 0.8 },
              { row: 'g:IDLE_1 g:IDLE_2', h: 0.9 },
            ]
          : [
              { row: 'x h:RECOV', h: 1 },
              { row: 'x', h: 1.25 },
              { row: 'b b b b', h: 0.55 },
              { row: 'k:SPOT k:FLOOD k:NVG', h: 0.95 },
              { row: 'c:PROBE/#5c9c69 c:DOORS c:LIGHTS', h: 0.55 },
            ],
      // The gear lever's slot, inboard of the hook switch.
      draw:
        side > 0
          ? () => artBox(42, -38, 12, 62, '#0b0d0e', 'rx="4"') + artText('TRAIN', 42, -2, 4.4)
          : undefined,
    });
  }
  glassScreen(strips[-1], 'Rafale-radio', {
    at: [0, 0.042, -0.0165],
    size: [0.112, 0.048],
    page: 'text',
    style: 'mono',
    lines: ['V/UHF 251.600', 'UHF   243.000'],
    bezel: { width: 0.006, depth: 0.007, colour: '#121517' },
  });
  // Side consoles. Outboard runs a column of panels; inboard stand the raised blocks of the
  // side-stick (right) and throttles (left), just under the canopy sill, each with an armrest
  // behind it (FlightGlobal flight test; Rafale C cockpit photograph).
  const column = (side, name, x, width, front, list) =>
    consolePanels(
      cabin,
      `Rafale-${name}-${side > 0 ? 'left' : 'right'}`,
      { x: side * x, y: deck, front, width, look: flat },
      list,
    );
  const outer = 0.463,
    outerWide = 0.144,
    inside = 0.334,
    insideWide = 0.112;
  column(1, 'outboard', outer, outerWide, 4.72, [
    [0.17, { title: 'RADIO', rows: ['w:251.6 w:124.8', 'k:V/U k:UHF K:XPDR'] }],
    [0.13, { title: 'CARBURANT', rows: ['k:FEED t:XFER t:DUMP'] }],
    [0.15, { title: 'ELEC', rows: ['t:BAT t:ALT_1 t:ALT_2', 'b b b'] }],
    // Aft of the throttle block, which would hide the switches from the eye beside it.
    [0.15, { title: 'ENGINES', rows: ['x'] }],
    [0.17, { title: 'SOUND', rows: ['k:TACAN k:MISSILE', 'k:ILS k:ALARM'] }],
    [0.24, { rows: ['o', 't t t', 't t t'] }],
    [0.22, { rows: ['b*4', 'b*4', 'b*4', 'b*4'] }],
  ]);
  column(-1, 'outboard', outer, outerWide, 4.72, [
    [0.17, { title: 'LIGHTING', rows: ['k:PANEL k:DISPL', 'k:FORM t:NAV t:LAND'] }],
    [0.16, { title: 'CLIM', rows: ['K:TEMP k:FLOW', 't:RAM t:DEMIST'] }],
    [0.2, { title: 'CANOPY', rows: ['x'] }],
    [0.16, { title: 'OXYGEN', rows: ['d o', 't:100% t:TEST'] }],
    [0.16, { title: 'SPECTRA', rows: ['w:AUTO w:32', 'b b b'] }],
    [0.17, { rows: ['b*4', 'b*4', 'b*4'] }],
    [0.21, { rows: ['o', 'k k', 't t t'] }],
  ]);
  const block = { inboard: [0.115, 0.17, 0.3], y: deck + 0.085 };
  for (const side of [-1, 1]) {
    beveledBox(d, block.inboard, [side * inside, block.y, 4.41], panel, 0.014);
    column(side, 'inboard', inside, insideWide, 4.72, [
      [0.13, side > 0 ? { rows: ['t:TRIM t:YAW', 'k k'] } : { rows: ['t:CDVE t:AP', 'b b b'] }],
    ]);
    // The armrest: a padded top on a post, its front edge at the back of the block.
    const from = side > 0 ? 4.13 : 4.17;
    beveledBox(d, [0.092, 0.042, 0.29], [side * 0.332, deck + 0.128, from - 0.145], pad, 0.016);
    beveledBox(d, [0.05, 0.11, 0.07], [side * 0.332, deck + 0.055, from - 0.19], panel, 0.008);
    column(side, 'aft', inside, insideWide, 3.86, [
      [0.18, { rows: side > 0 ? ['k:G_SUIT', 't t'] : ['d', 't t'] }],
      [0.2, { rows: ['b*3', 'b*3', 'b*3', 'b*3'] }],
    ]);
  }
  // The throttle's slot on its block.
  d.box([0.085, 0.004, 0.17], [0.324, block.y + 0.087, 4.4], black);
  // Mk 16F seat, laid back 29 degrees.
  const seatGroup = group(cabin, 'Rafale-F16F', [0, 2.2, 4.12]),
    sd = detailKit(seatGroup, seatGroup.name);
  crewSeat(sd, 'martin', {
    floor: 2.2 - floor,
    recline: 0.5,
    rake: 0.24,
    palette: {
      cushion: mat('Rafale-cushion', '#3b443c', { roughness: 0.94 }),
      shell: mat('Rafale-seat-shell', '#24282a', { roughness: 0.75 }),
      strap: mat('Rafale-harness', '#7c8278', { roughness: 0.95 }),
    },
  });
  sd.finish();
  // The seat's mounting, from the floor up into the pan.
  d.box([0.3, 0.62, 0.2], [0, floor + 0.31, 4.22], black);
  // Everything on the blocks turns with its lever, in the materials of the shared grips.
  const lifted = deck + 0.015;
  const stick = group(cabin, 'Rafale-stick', [-0.31, lifted, 4.38]),
    st = detailKit(stick, stick.name);
  // The grip stands on its raised block, 2.5 cm outboard of the pivot, clear of the seat shell.
  rafaleStickGeometry({ add: (g, material) => st.add(place(g, [-0.025, 0.156, 0]), material) });
  st.finish();
  bindings.push(
    { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.12 },
    { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.1 },
  );
  for (let i = 0; i < 2; i++) {
    const g = group(cabin, `Rafale-throttle-${i}`, [0.294 + i * 0.06, lifted, 4.37]),
      gd = detailKit(g, g.name);
    // The Rafale's single throttle grip, split between the two engine levers: each lever carries
    // the half of the grip toward the other, so together they read as one handle.
    rafaleThrottleGeometry(gd, i === 1 ? 1 : -1, 0.165);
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
    const g = group(cabin, `Rafale-pedal-${side}`, [side * 0.15, 1.66, 4.96]),
      gd = detailKit(g, g.name);
    pedalGeometry(gd, { style: 'fighter', side, drop: 0.08, scale: 1.02, lean: 0.28 });
    gd.finish();
    bindings.push({
      node: g.name,
      source: 'yawInput',
      property: 'position',
      axis: 'z',
      scale: -side * 0.06,
    });
  }
  {
    // Mounted on the left strip, so it pivots in the strip's own tilted frame.
    const gear = group(strips[1], 'Rafale-gear-handle', [-0.042, 0.038, -0.0125]);
    gear.userData.aircraftControl = {
      action: 'gear',
      motion: { property: 'rotation', axis: 'x', scale: -0.7, offset: 0.35 },
    };
    const gk = detailKit(gear, gear.name),
      GP = partPalette();
    gk.add(bar([0, 0, 0], [0, 0, -0.03], 0.0042, 12), GP.alloy);
    for (const x of [-0.0048, 0.0048])
      gk.add(
        place(
          new T.CylinderGeometry(0.0145, 0.0145, 0.0052, 20),
          [x, 0, -0.038],
          [0, 0, Math.PI / 2],
        ),
        GP.red,
      );
    gk.finish();
  }
  {
    // Parking brake handle (AzurPoly Rafale manual, right-console figure, item 16 "Parking Brake
    // Handle"; Rafale B front cockpit photographs, Gilles Galvao/Master194): an unlabelled dark
    // grey grip with finger grooves, lying across a well at the inboard edge of the right console
    // against the seat. It hangs on a tube that runs aft under the console's inboard lip. No
    // source shows how it moves; here it is hinged on that tube and lifts its outboard end to
    // set the brake.
    const KP = partPalette(),
      brakeZ = 4.222,
      hinge = [-0.276, deck + 0.012, brakeZ];
    for (const dz of [-0.026, 0.026])
      d.box([0.108, 0.016, 0.006], [-0.332, deck + 0.012, brakeZ + dz], black);
    d.add(bar([-0.268, deck - 0.004, 4.21], [-0.268, deck - 0.004, 3.98], 0.0055, 8), black);
    const park = group(cabin, 'Rafale-park-brake', hinge);
    park.userData.aircraftControl = {
      action: 'brake',
      motion: { property: 'rotation', axis: 'z', scale: -0.55 },
    };
    const pk = detailKit(park, park.name);
    pk.add(bar([0, 0, -0.019], [0, 0, 0.019], 0.009, 12), KP.panel);
    pk.add(place(roundedBox([0.094, 0.024, 0.034], 0.008), [-0.06, 0.016, 0]), KP.panel);
    // Four finger grooves across the grip's aft face.
    for (let i = 0; i < 4; i++)
      pk.add(
        place(new T.BoxGeometry(0.009, 0.016, 0.004), [-0.03 - i * 0.017, 0.016, -0.0165]),
        KP.tread,
      );
    pk.finish();
  }
  const frontAt = (side, u, v, out = 0.0155) => [
    side * stripAt[0] + u,
    stripAt[1] + v * Math.cos(lean) + out * Math.sin(lean),
    stripAt[2] + v * Math.sin(lean) - out * Math.cos(lean),
  ];
  const lamp = group(cabin, 'Rafale-gear-lamp', frontAt(1, -0.066, 0.05, 0.014)),
    gp = detailKit(lamp, lamp.name);
  lamp.rotation.x = lean;
  gp.box([0.011, 0.011, 0.003], [0, 0, 0], green);
  gp.finish();
  bindings.push({
    node: lamp.name,
    source: 'gearDown',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  d.finish();
  // Where the controls are (cockpit sources in reference-review.json and the lower-panel
  // photographs above): the gear lever on the left strip (modelled above), a flap switch at the
  // head of the right strip, the parking brake on the right console beside the seat, the
  // airbrake on the throttle grip, the engine master and start switches behind the throttle
  // on the left console, the canopy handle on the right.
  const top = [Math.PI / 2, 0, 0],
    enginesZ = 4.72 - 0.17 - 0.13 - 0.15 - 0.075 - 0.008,
    stations = [
      {
        action: 'flaps',
        style: 'guarded',
        scale: 0.9,
        at: frontAt(-1, 0.036, 0.1),
        rotation: [lean, 0, 0],
        label: 'FLAPS',
        labelAt: [0, 0.024, -0.002],
        labelHeight: 0.0045,
      },
      {
        action: 'speedBrake',
        style: 'slider',
        parent: 'Rafale-throttle-1',
        at: [0.342, lifted + 0.3035, 4.356],
        rotation: [Math.PI / 2, 0, 0],
      },
      ...[
        [0, 'ENG L', 0.044],
        [1, 'ENG R', 0],
        [undefined, 'START', -0.044],
      ].map(([engine, label, dx]) => ({
        action: 'engine',
        ...(engine === undefined ? {} : { engine }),
        style: 'guarded',
        at: [outer + dx, deck + 0.0045, enginesZ],
        rotation: top,
        label,
        labelAt: [0, 0.03, -0.002],
      })),
      {
        action: 'canopy',
        style: 'canopy',
        at: [-outer, deck + 0.0045, 4.72 - 0.17 - 0.16 - 0.1 - 0.006],
        rotation: top,
      },
    ];
  return {
    nodes: ['cockpit'],
    sources,
    derived,
    bindings,
    stations,
    hud: hudSpec(...hudOutline, { profile: 'euro', field: [30, 22], center: -6.1 }),
  };
}

/** Rafale side-stick (right console): a short pistol grip on a wide fixed base, its head canted
 * forward over the trigger, the thumb switches on the inboard (+X) flank. */
function rafaleStickGeometry(d) {
  const P = partPalette();
  d.add(
    lathe(
      [
        [0, 0],
        [0.05, 0],
        [0.05, 0.012],
        [0.044, 0.02],
        [0.03, 0.026],
        [0, 0.026],
      ],
      20,
    ),
    P.steel,
  );
  d.add(
    lathe(
      [
        [0, 0.024],
        [0.026, 0.024],
        [0.022, 0.036],
        [0.016, 0.044],
        [0.014, 0.052],
        [0, 0.052],
      ],
      18,
      28,
    ),
    P.tread,
  );
  const mount = (g) => place(g, [0, 0.048, 0], [0.22, 0, -0.08]);
  const rows = [
    [0, 0.002, 0.016, 0.019, 2.3],
    [0.03, 0.005, 0.019, 0.024, 2.3],
    [0.065, 0.008, 0.02, 0.025, 2.4],
    [0.088, 0.014, 0.022, 0.03, 2.6],
    [0.103, 0.018, 0.021, 0.031, 2.7],
    [0.11, 0.018, 0.013, 0.02, 2.4],
  ];
  d.add(
    mount(loftUp(rows.map(([y, cz, rx, rz, p]) => ({ y, points: contour(0, cz, rx, rz, 18, p) })))),
    P.grip,
  );
  d.add(
    mount(
      tube(
        [
          [0, 0.075, 0.034],
          [0, 0.066, 0.045],
          [0, 0.054, 0.04],
        ],
        0.0055,
        10,
      ),
    ),
    P.black,
  );
  d.add(
    mount(place(new T.CylinderGeometry(0.0055, 0.0055, 0.007, 14), [0.004, 0.111, 0.012])),
    P.black,
  );
  d.add(
    mount(place(new T.SphereGeometry(0.004, 10, 6), [0.004, 0.115, 0.012], [0, 0, 0], [1, 0.6, 1])),
    P.black,
  );
  d.add(
    mount(
      place(new T.CylinderGeometry(0.0042, 0.0042, 0.005, 12), [-0.007, 0.109, 0.03], [0.4, 0, 0]),
    ),
    P.red,
  );
  d.add(mount(place(roundedBox([0.006, 0.011, 0.011], 0.002), [0.021, 0.092, 0.006])), P.black);
}
let throttleGray;
const rafaleThrottleGray = () =>
  (throttleGray ??= mat('Rafale-throttle-grip', '#8b9092', { roughness: 0.7 }));
/** One half of the Rafale throttle grip: the lever, and the grip half that leans toward the other
 * lever (`toward` +1 for the outboard half reaching -X, -1 for the inboard half reaching +X),
 * raised `lift` above the pivot so it stands out of the quadrant block. */
function rafaleThrottleGeometry(d0, toward, lift = 0) {
  const P = partPalette(),
    d = { add: (g, material) => d0.add(place(g, [0, lift, 0]), material) };
  d0.add(place(roundedBox([0.011, 0.08 + lift, 0.02], 0.003), [0, (0.08 + lift) / 2, 0]), P.steel);
  const cx = -toward * 0.012;
  const rows = [
    [0.075, cx * 0.5, 0, 0.017, 0.028],
    [0.09, cx, -0.004, 0.022, 0.04],
    [0.112, cx, -0.01, 0.023, 0.046],
    [0.13, cx, -0.014, 0.02, 0.04],
    [0.138, cx, -0.015, 0.012, 0.026],
  ];
  // The grip is a light gray molding with black switches (Rafale C cockpit photograph).
  d.add(
    loftUp(rows.map(([y, x, z, rx, rz]) => ({ y, points: contour(x, z, rx, rz, 16, 2.8) }))),
    rafaleThrottleGray(),
  );
  if (toward > 0) {
    d.add(place(roundedBox([0.009, 0.012, 0.01], 0.002), [0.012, 0.11, -0.05]), P.black);
    d.add(
      place(
        new T.CylinderGeometry(0.005, 0.005, 0.007, 14),
        [0.013, 0.095, -0.032],
        [0, 0, Math.PI / 2],
      ),
      P.black,
    );
    d.add(place(roundedBox([0.012, 0.01, 0.008], 0.002), [-0.004, 0.11, 0.028]), P.black);
  } else
    d.add(
      place(
        new T.CylinderGeometry(0.0045, 0.0045, 0.006, 12),
        [-0.013, 0.1, -0.02],
        [0, 0, Math.PI / 2],
      ),
      P.red,
    );
}
