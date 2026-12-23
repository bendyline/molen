/** JAS 39C: single-seat, RM12, portrait CMFD cockpit. See reference-review.json.
 * Metres, +Y up, +Z forward, +X pilot left. No external stores.
 */

import {
  contour,
  leverGeometry,
  loftUp,
  partPalette,
  pedalGeometry,
  place,
  roundedBox,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { artBox, artText, consolePanels, controlPanel, hood } from './console-panels.mjs';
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

export const gripenFrame = () => ({
  heli: false,
  fighter: true,
  large: false,
  radius: 0.57,
  cy: 1.78,
  ry: 0.62,
  cabinZ: 2.9,
  cabinWidth: 0.88,
  eye: [0, 2.48, 2.9],
  panelZ: 3.68,
  floor: 1.17,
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
    if (!hit) throw Error(`Gripen marking misses the skin at ${origin}`);
    const normal = hit.face.normal.clone();
    if (normal.dot(dir) > 0) normal.negate();
    return hit.point.addScaledVector(normal, lift).toArray();
  };
}
/** Points every `step` along a polyline of 2-D corners, each mapped by `at`. A straight tube
 * between two corners would cut through the creases between loft facets or float over the
 * wing's camber. */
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
export function buildGripenC(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('Gripen-gray', '#959fa4', { side: T.DoubleSide }),
    radome = mat('Gripen-radome', '#818b91'),
    seam = mat('Gripen-seal', '#414a4e'),
    metal = mat('Gripen-alloy', '#a8afb0', { metalness: 0.7 }),
    dark = mat('Gripen-duct', '#10191c', { side: T.DoubleSide }),
    hot = mat('Gripen-nozzle', '#77766c', { side: T.DoubleSide, metalness: 0.7 }),
    glass = mat('Gripen-glass', '#acbebd', {
      transparent: true,
      opacity: 0.17,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    });
  const d = detailKit(root, 'Gripen-airframe'),
    bindings = [];
  const hinged = (g, axis, dir) => {
    const mount = group(g.parent, `${g.name}-mount`, g.position.toArray());
    mount.quaternion.setFromUnitVectors(new T.Vector3(...axis), new T.Vector3(...dir).normalize());
    const inv = mount.quaternion.clone().invert();
    g.traverse((n) => {
      if (n.isMesh) n.geometry.applyQuaternion(inv);
    });
    mount.add(g);
    g.position.set(0, 0, 0);
  };
  // Forebody stations from the side/top references; the cockpit roof is an actual aperture.
  const foreData = [
    [7.1, 0.006, 1.33, 1.35],
    [6.85, 0.11, 1.3, 1.46],
    [6.2, 0.27, 1.16, 1.68],
    [5.36, 0.46, 1.08, 1.9],
    [4.9, 0.49, 1.08, 2.02],
    [3.7, 0.52, 1.07, 2.08],
    [2.05, 0.55, 1.1, 2.28],
    [1.05, 0.55, 1.1, 2.46],
    [0.25, 0.59, 1.09, 2.44],
  ];
  const ellipses = (data) =>
    data.map(([z, w, b, t]) => ({
      z,
      points: Array.from({ length: 24 }, (_, i) => {
        const a = (i * Math.PI) / 12;
        return [Math.sin(a) * w, (b + t) / 2 + (Math.cos(a) * (t - b)) / 2];
      }),
    }));
  const fore = ellipses(foreData);
  loft(d, fore.slice(0, 4), radome);
  loft(d, fore.slice(3, 5), paint, { caps: false });
  loft(d, fore.slice(4, 8), paint, { caps: false, skip: (_, j) => j < 4 || j >= 20 });
  loft(d, fore.slice(7), paint, { caps: false });
  outline(
    d,
    fore[3].points.map((p) => [...p, 5.36]),
    0.004,
    seam,
  );
  d.rod([0, 1.34, 7.1], [0, 1.31, 7.9], 0.009, metal);
  // The bubble stands about 0.35-0.4 m proud of the spine behind it (side photograph), higher
  // than the line drawing suggests; the sill line is unchanged.
  const canopy = [
    [4.9, 0.02, 2.02, 2.03],
    [3.85, 0.4, 2.075, 2.65],
    [3.45, 0.44, 2.11, 2.8],
    [2.65, 0.44, 2.2, 2.78],
    [2.05, 0.4, 2.28, 2.65],
    [1.05, 0.02, 2.46, 2.47],
  ];
  const cr = canopy.map(([z, w, b, t]) => ({
    z,
    points: Array.from({ length: 21 }, (_, i) => [
      Math.cos((i * Math.PI) / 20) * w,
      b + Math.sin((i * Math.PI) / 20) * (t - b),
    ]),
  }));
  // Glazing ends at z 2.05, about 0.8 m behind the eye (side photographs and the 3-view put the
  // rear of the transparency 4.9-5.0 m aft of the radome tip); a painted fairing carries the
  // canopy line down into the spine. Glass all the way to z 1.05 made the canopy a metre long.
  loft(d, cr.slice(0, 5), glass, { caps: false, skip: (_, j) => j === 20 });
  loft(d, cr.slice(4), paint, { caps: false, skip: (_, j) => j === 20 });
  for (const k of [0, 20])
    outline(
      d,
      cr.map((r) => [...r.points[k], r.z]),
      0.018,
      paint,
      false,
    );
  outline(
    d,
    cr[4].points.map(([x, y]) => [x * 1.01, y + 0.004, cr[4].z]),
    0.02,
    seam,
    false,
  );
  for (const i of [0, 1])
    outline(
      d,
      cr[i].points.map((p) => [...p, cr[i].z]),
      i === 1 ? 0.017 : 0.013,
      paint,
      false,
    );
  // The frames' inboard faces are the dark canopy seal: from the seat the bow and the sill rails
  // read black, as in the cockpit photographs, not as the gray paint they wear outside.
  outline(
    d,
    cr[1].points.map(([x, y]) => [x * 0.975, y - 0.006, cr[1].z - 0.012]),
    0.017,
    seam,
    false,
  );
  for (const k of [0, 20])
    outline(
      d,
      cr
        .slice(1, 5)
        .map((r) => [
          r.points[k][0] - Math.sign(r.points[k][0]) * 0.01,
          r.points[k][1] + 0.006,
          r.z,
        ]),
      0.014,
      seam,
      false,
    );
  // Thin canopy sill bridges close the shell without putting a solid block through the pilot.
  const foreAt = (z) => {
    let i = foreData.findIndex(
      (a, k) => k < foreData.length - 1 && z <= a[0] && z >= foreData[k + 1][0],
    );
    if (i < 0) i = foreData.length - 2;
    const a = foreData[i],
      b = foreData[i + 1],
      u = (a[0] - z) / (a[0] - b[0]);
    return a.map((v, k) => v + (b[k] - v) * u);
  };
  const canopyAt = (z) => {
    const i = Math.max(
      0,
      canopy.findIndex((a, k) => k < canopy.length - 1 && z <= a[0] && z >= canopy[k + 1][0]),
    );
    const a = canopy[i],
      b = canopy[i + 1],
      u = (a[0] - z) / (a[0] - b[0]);
    return a.map((v, k) => v + (b[k] - v) * u);
  };
  // Bridge on every fuselage and canopy station: the forebody loft kinks at z 3.7, between two
  // canopy stations, and a bridge drawn only on the canopy stations left a sliver of sky there.
  const sill = [
    ...new Set(
      [...canopy.map((r) => r[0]), ...foreData.map((r) => r[0])].filter(
        (z) => z <= canopy[0][0] && z >= canopy.at(-1)[0],
      ),
    ),
  ].sort((a, b) => b - a);
  for (const side of [-1, 1])
    for (let i = 0; i < sill.length - 1; i++) {
      const a = canopyAt(sill[i]),
        b = canopyAt(sill[i + 1]),
        fa = foreAt(a[0]),
        fb = foreAt(b[0]);
      const p = (r) => [
        side * r[1] * Math.sin(Math.PI / 3),
        (r[2] + r[3]) / 2 + (r[3] - r[2]) * 0.25,
        r[0],
      ];
      quad(d, p(fa), p(fb), [side * b[1], b[2], b[0]], [side * a[1], a[2], a[0]], paint, [
        side,
        1,
        0,
      ]);
    }
  for (const side of [-1, 1])
    for (let i = 0; i < canopy.length - 1; i++) {
      const a = canopy[i],
        b = canopy[i + 1];
      for (let j = 0; j < 6; j++) {
        const u = j / 6;
        d.add(new T.SphereGeometry(0.0028, 5, 3), metal, [
          side * (a[1] + (b[1] - a[1]) * u),
          a[2] + (b[2] - a[2]) * u + 0.016,
          a[0] + (b[0] - a[0]) * u,
        ]);
      }
    }
  // Intake shoulders blend into the single engine under a broad, rounded dorsal spine.
  const aftData = [
    [1.05, 0.96, 1.1, 2.46],
    [0.25, 1.02, 1.08, 2.44],
    [-1.65, 0.98, 1.18, 2.44],
    [-2.88, 0.93, 1.29, 2.46],
    [-4.84, 0.72, 1.32, 2.28],
    [-6.1, 0.53, 1.32, 2.28],
  ];
  // The last ring keeps the narrow top that meets the nozzle circle.
  const broad = (w) => Math.min(Math.max((w - 0.53) / 0.19, 0), 1);
  const aft = aftData.map(([z, w, b, t]) => ({
    z,
    points: [
      [0, t],
      [0.27 + 0.03 * broad(w), t - 0.015 - 0.02 * broad(w)],
      [0.46 + 0.04 * broad(w), t - 0.22 + 0.07 * broad(w)],
      [w * 0.95, t - 0.39 + 0.03 * broad(w)],
      [w, (b + t) / 2],
      [w * 0.83, b + 0.1],
      [w * 0.45, b],
      [0, b],
      [-w * 0.45, b],
      [-w * 0.83, b + 0.1],
      [-w, (b + t) / 2],
      [-w * 0.95, t - 0.39],
      [-0.46, t - 0.22],
      [-0.27, t - 0.015],
    ],
  }));
  loft(d, aft, paint, { caps: false });
  // Panel markings lie on the loft's actual triangles (hit from outboard, lifted along the face
  // normal): corners interpolated between rings sank under the warped quads' diagonals.
  const onSkin = surfaceCaster((kit) => loft(kit, aft, null, { caps: false, smooth: false }));
  const atSide = (side, y, z) => onSkin([side * 3, y, z], [-side, 0, 0]);
  for (const side of [-1, 1]) {
    // D-shaped mouth: flat inboard splitter side, rounded outboard side (front elevation).
    const mouth = Array.from({ length: 11 }, (_, k) => {
      const a = Math.PI / 2 - (k * Math.PI) / 10,
        c = Math.cos(a),
        s = Math.sin(a);
      return [
        0.57 + 0.43 * Math.pow(Math.max(c, 0), 0.72),
        1.55 + 0.39 * Math.sign(s) * Math.pow(Math.abs(s), 0.72),
      ];
    }).map(([x, y]) => [side * x, y, 3.05 + (y - 1.55) * 0.1]);
    // The duct necks in toward its own centre: kept at 98 % of the mouth it ran only 2-4 cm inside
    // the outer cowl, and a fixed-point depth buffer showed it through the cowl at range.
    const inside = mouth.map(([x, y, z]) => [
      side * (0.78 + (Math.abs(x) - 0.78) * 0.8),
      1.55 + (y - 1.55) * 0.85,
      z - 0.8,
    ]);
    // A painted lip band inside the mouth, so the opening reads as a lipped D, not a dark slot.
    const lip = mouth.map((p, i) => p.map((v, k) => v + (inside[i][k] - v) * 0.16));
    const back = mouth.map(([x, y]) => [x * 1.06, 1.58 + (y - 1.55) * 1.2, 1.05]);
    for (let i = 0; i < mouth.length; i++) {
      const j = (i + 1) % mouth.length;
      const face = (a, b, c, e, material) => {
        const normal = new T.Vector3(...b)
          .sub(new T.Vector3(...a))
          .cross(new T.Vector3(...e).sub(new T.Vector3(...a)));
        quad(d, a, b, c, e, material, normal.toArray());
      };
      face(mouth[i], mouth[j], lip[j], lip[i], paint);
      face(lip[i], lip[j], inside[j], inside[i], dark);
      face(mouth[i], back[i], back[j], mouth[j], paint);
    }
    sheet(d, inside, dark, [0, 0, 1]);
    outline(d, mouth, 0.02, paint);
    // Thin inner splitter, with a visible boundary-layer gap beside the forward fuselage.
    quad(
      d,
      [side * 0.545, 1.16, 3.22],
      [side * 0.545, 1.96, 3.24],
      [side * 0.545, 2.0, 2.62],
      [side * 0.545, 1.16, 2.62],
      paint,
      [side, 0, 0],
    );
    // Fillets close the crevices between the round fuselage and the flat inboard wall of the
    // intake trunk, above and below, from the end of the splitter back to the body. The trunk
    // only touched the fuselage at mid-height, so from above and below a slit of sky ran along
    // it. The boundary-layer gap ahead of the fillets stays open.
    for (const k of [0, 10]) {
      const strip = [2.62, 2.1, 1.6, 1.06].map((z) => {
        const f = (mouth[k][2] - z) / (mouth[k][2] - back[k][2]),
          [x, y] = mouth[k].map((v, n) => v + (back[k][n] - v) * f),
          [, w, b, t] = foreAt(z),
          u = (2 * y - b - t) / (t - b);
        return [
          // Sunk a centimetre into the body, but beside the cockpit only as far as the tub's wall.
          [
            side *
              (w * Math.sqrt(Math.max(0, 1 - u * u)) - (z > 2.5 ? -0.01 : z > 2 ? -0.004 : 0.01)),
            y,
            z,
          ],
          [x + side * 0.005, y, z],
        ];
      });
      for (let i = 0; i < strip.length - 1; i++)
        quad(d, strip[i][0], strip[i][1], strip[i + 1][1], strip[i + 1][0], paint, [
          0,
          k ? -1 : 1,
          0,
        ]);
    }
    wing(
      d,
      [
        [side * 0.4, 1.74, 1.05, -5.25, 0.09],
        [side * 1.0, 1.72, 0.32, -4.6, 0.075],
      ],
      paint,
    );
    const name = side === 1 ? 'left' : 'right';
    const a = [1.0, 1.72, 0.32, -4.6, 0.075],
      b = [4.18, 1.69, -3.17, -4.45, 0.017],
      mix = (u) => a.map((v, i) => v + (b[i] - v) * u),
      mid = mix(0.53),
      cut = (p, f) => p[2] + (p[3] - p[2]) * f;
    const fixedWing = [a, b].map((p) => [side * p[0], p[1], cut(p, 0.1), cut(p, 0.79), p[4]]);
    wing(d, fixedWing, paint);
    const onWing = surfaceCaster((kit) => wing(kit, fixedWing, null), 0.004),
      wingAt = (u, f) => {
        const p = mix(u);
        return onWing([side * p[0], 4, cut(p, f)], [0, -1, 0]);
      };
    for (const [j, ss] of [
      [0, [a, mid]],
      [1, [mid, b]],
    ]) {
      const pivot = [side * ss[0][0], ss[0][1], cut(ss[0], 0.79)],
        g = group(root, `Gripen-elevon-${name}-${j}`, pivot),
        gd = detailKit(g, g.name);
      wing(
        gd,
        ss.map((p) => [
          side * p[0] - pivot[0],
          p[1] - pivot[1],
          cut(p, 0.79) - pivot[2],
          p[3] - pivot[2],
          p[4] * 0.5,
        ]),
        paint,
      );
      gd.finish();
      hinged(
        g,
        [1, 0, 0],
        [
          ss[1][0] - ss[0][0],
          side * (ss[1][1] - ss[0][1]),
          side * (cut(ss[1], 0.79) - cut(ss[0], 0.79)),
        ],
      );
      bindings.push({
        node: g.name,
        source: side === 1 ? 'elevonLeft' : 'elevonRight',
        property: 'rotation',
        axis: 'x',
        scale: 1,
      });
    }
    const sp = [side * a[0], a[1], cut(a, 0.1)],
      sl = group(root, `Gripen-slat-${name}`, sp),
      sd = detailKit(sl, sl.name);
    wing(
      sd,
      [a, b].map((p) => [
        side * p[0] - sp[0],
        p[1] - sp[1],
        p[2] - sp[2],
        cut(p, 0.1) - sp[2],
        p[4] * 0.35,
      ]),
      paint,
    );
    sd.finish();
    hinged(sl, [1, 0, 0], [b[0] - a[0], side * (b[1] - a[1]), side * (cut(b, 0.1) - cut(a, 0.1))]);
    bindings.push({
      node: sl.name,
      source: 'flapPosition',
      property: 'rotation',
      axis: 'x',
      scale: 0.16,
    });
    // Close-coupled canards: about 6 deg dihedral (front elevation and head-on photo) and a
    // visible root thickness, so they still read edge-on in level 3/4 and front views.
    const cg = group(root, `Gripen-canard-${name}`, [side * 0.94, 2.1, 1.65]),
      cd = detailKit(cg, cg.name);
    wing(
      cd,
      [
        [0, 0, 1.1, -0.9, 0.055],
        [side * 1.34, 0.14, -0.99, -1.41, 0.016],
      ],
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
    // Canard root fairing: the body's shoulder carried forward along the intake's upper corner
    // to the canard's leading edge, its outboard face 1.5 cm from the root rib, with the pivot
    // shaft through both, then down onto the cowl at the lip. The canard's root used to hang
    // 0.15 to 0.25 m above the cowl, meeting the body only at its trailing corner (and on the
    // right not even there).
    loft(
      d,
      [
        [0.6, 0.9, 2.04, 1.9, 0.72, 1.95],
        [1, 0.925, 2.13, 1.93, 0.72, 1.99],
        [1.65, 0.925, 2.13, 1.89, 0.72, 1.96],
        [2.75, 0.925, 2.13, 1.81, 0.74, 1.9],
        [3, 0.925, 1.82, 1.79, 0.85, 1.86],
      ].map(([z, outer, crest, foot, inner, heel]) => ({
        z,
        points: [
          [side * outer, crest],
          [side * outer, foot],
          [side * inner, heel],
        ],
      })),
      paint,
    );
    d.rod([side * 0.912, 2.1, 1.65], [side * 0.99, 2.1, 1.65], 0.022, dark);
    // Wingtip fairing only: missiles and drawing's weapons pylons are excluded.
    beveledBox(d, [0.04, 0.07, 1.37], [side * 4.18, 1.7, -3.81], paint, 0.01);
    // Hinge and rib lines lie on the fixed wing's surface; drawn at the crest height they floated
    // up to 8 cm over the leading and trailing edges.
    for (const f of [0.105, 0.785])
      outline(
        d,
        sampledPath(
          [
            [0.01, f],
            [0.99, f],
          ],
          wingAt,
          0.1,
          false,
        ),
        0.003,
        seam,
        false,
      );
    for (const u of [0.23, 0.53, 0.78])
      outline(
        d,
        // Corners on the section's 25 % and 75 % creases of the fixed chord (0.1 to 0.79).
        sampledPath(
          [
            [u, 0.16],
            [u, 0.2725],
            [u, 0.6175],
            [u, 0.73],
          ],
          wingAt,
          1,
          false,
        ),
        0.0025,
        seam,
        false,
      );
    for (const [za, zb, ya, yb] of [
      [0.1, -1.3, 2.14, 1.93],
      [-1.6, -2.7, 2.23, 2.02],
      [-3.2, -4.7, 2.06, 1.88],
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
          (y, z) => atSide(side, y, z),
          0.08,
        ),
        0.003,
        seam,
      );
      for (let j = 0; j < 8; j++)
        d.add(
          new T.SphereGeometry(0.0025, 5, 3),
          metal,
          atSide(side, ya, za + ((zb - za) * j) / 8),
        );
    }
    const nav = mat(`Gripen-nav-${name}`, side === 1 ? '#bb3535' : '#42b671', {
      emissive: side === 1 ? '#aa2020' : '#26a64b',
      emissiveIntensity: 0.7,
    });
    d.add(new T.SphereGeometry(0.025, 10, 6), nav, [side * 1.015, 1.7, 2.2]);
  }
  // Tall single fin with near-vertical trailing edge and separate rudder.
  const fin = [
    [0, 2.43, -2.75],
    [0, 4.5, -5.33],
    [0, 4.5, -5.92],
    [0, 3.72, -5.94],
    [0, 3.72, -5.54],
    [0, 2.27, -5.4],
  ];
  const solidFin = (kit, poly) => {
    for (const side of [-1, 1])
      sheet(
        kit,
        poly.map((p) => [side * 0.035, p[1], p[2]]),
        paint,
        [side, 0, 0],
      );
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i],
        b = poly[(i + 1) % poly.length];
      quad(
        kit,
        [-0.035, a[1], a[2]],
        [0.035, a[1], a[2]],
        [0.035, b[1], b[2]],
        [-0.035, b[1], b[2]],
        paint,
        [0, 1, 0],
      );
    }
  };
  solidFin(d, fin);
  const rg = group(root, 'Gripen-rudder', [0, 2.27, -5.4]),
    rd = detailKit(rg, rg.name);
  solidFin(rd, [
    [0, 0, 0],
    [0, 1.45, -0.14],
    [0, 1.45, -0.54],
    [0, 0, -0.7],
  ]);
  // Main rudder occupies the lower aft fin, below the fixed fin-top sensor.
  rd.finish();
  hinged(rg, [0, 1, 0], [0, 1.45, -0.14]);
  bindings.push({ node: rg.name, source: 'yawInput', property: 'rotation', axis: 'y', scale: 0.3 });
  beveledBox(d, [0.2, 0.18, 1.8], [0, 3.94, -5.02], paint, 0.045);
  d.rod([0, 3.22, -3.95], [0, 3.22, -3.05], 0.008, metal);
  for (const [z, y, h] of [
    [0.05, 2.43, 0.36],
    [-1.6, 2.44, 0.1],
    [-3.2, 2.42, 0.09],
  ])
    sheet(
      d,
      [
        [0, y, z],
        [0, y + h, z + 0.17],
        [0, y + h, z + 0.05],
        [0, y, z - 0.18],
      ],
      paint,
      [1, 0, 0],
    );
  const rings = [
    [-6.1, 0.53],
    [-6.36, 0.49],
    [-7, 0.43],
  ].map(([z, r]) => ({
    z,
    points: Array.from({ length: 28 }, (_, i) => [
      Math.sin((i * Math.PI) / 14) * r,
      1.8 + Math.cos((i * Math.PI) / 14) * r,
    ]),
  }));
  // Fixed shroud, then 14 flat convergent petals (double-sided) whose tips run past the seams
  // into a scalloped trailing edge. Inside the exit a lighter divergent-flap ring leads to the
  // dark throat (rear photograph); the end plate stays at z -6.21.
  loft(d, rings.slice(0, 2), hot, { caps: false });
  const nozzleAt = (a, r, z) => [Math.sin(a) * r, 1.8 + Math.cos(a) * r, z];
  for (let k = 0; k < 14; k++) {
    const a0 = (k * Math.PI) / 7,
      a1 = ((k + 1) * Math.PI) / 7,
      am = (a0 + a1) / 2,
      c = Math.cos(Math.PI / 14),
      seamZ = -6.94,
      root = nozzleAt(am, 0.49 * c, -6.36),
      exit = nozzleAt(am, 0.43 * c, seamZ),
      u = (-7 + 6.36) / (seamZ + 6.36),
      tip = root.map((v, i) => v + (exit[i] - v) * u);
    const petal = [
      nozzleAt(a0, 0.49, -6.36),
      nozzleAt(a1, 0.49, -6.36),
      nozzleAt(a1, 0.43, seamZ),
      tip,
      nozzleAt(a0, 0.43, seamZ),
    ];
    sheet(d, petal, hot, [Math.sin(am), Math.cos(am), 0]);
    // Sooted inner face, just inside the outer face.
    sheet(
      d,
      petal.map(([x, y, z]) => [x * 0.98, 1.8 + (y - 1.8) * 0.98, z]),
      dark,
      [-Math.sin(am), -Math.cos(am), 0],
    );
    // Inward-facing divergent flaps, visible from behind through the exit.
    quad(
      d,
      nozzleAt(a0, 0.415, -6.93),
      nozzleAt(a1, 0.415, -6.93),
      nozzleAt(a1, 0.385, -6.7),
      nozzleAt(a0, 0.385, -6.7),
      metal,
      [-Math.sin(am), -Math.cos(am), 0],
    );
  }
  const throat = (z, r) => ({
    z,
    points: Array.from({ length: 28 }, (_, i) => nozzleAt((i * Math.PI) / 14, r, z).slice(0, 2)),
  });
  loft(d, [throat(-6.7, 0.385), throat(-6.22, 0.38)], dark, { caps: false });
  d.add(new T.CircleGeometry(0.38, 28).rotateY(Math.PI), dark, [0, 1.8, -6.21]);
  // Close the tail. From dead astern the gaps between the flaps and petal tips, between the flat
  // petals and the round shroud, and at the fuselage's lower corners (which reach outside the
  // shroud circle) looked straight up the hollow fuselage into the cockpit. A dark ring behind
  // the end plate fills the nozzle gaps; a painted aft face on the last fuselage section closes
  // the rest.
  const tailRing = (r, z) =>
    Array.from({ length: 28 }, (_, i) => nozzleAt((i * Math.PI) / 14, r, z));
  sheet(d, tailRing(0.5, -6.2), dark, [0, 0, -1], [tailRing(0.37, -6.2)]);
  sheet(
    d,
    aft.at(-1).points.map((p) => [...p, aft.at(-1).z]),
    paint,
    [0, 0, -1],
  );
  for (let i = 0; i < 14; i++)
    outline(
      d,
      rings.slice(0, 2).map((r) => [...r.points[i * 2], r.z]),
      0.004,
      seam,
      false,
    );
  // National markings are livery decals (liveries/aircraft/gripen-c.mjs): operators differ.
  for (const [name, x, z, r, w, top] of [
    ['left', 1.02, -1.55, 0.34, 0.22, 1.2],
    ['right', -1.02, -1.55, 0.34, 0.22, 1.2],
    ['nose', 0, 3.43, 0.19, 0.13, 1.13],
  ]) {
    const g = group(root, `Gripen-gear-${name}`, [x, top, z]),
      gd = detailKit(g, g.name);
    gd.rod([0, 0, -0.13], [0, r - top, 0], 0.036, metal);
    // Drag brace: the nose leg's runs up into the keel, the main legs' inboard into the lower
    // fuselage corner (their upper ends used to stop in the air under the wing).
    gd.rod(
      name === 'nose' ? [0, -0.05, -0.43] : [-Math.sign(x) * 0.3, 0.12, -0.43],
      [0, r - top + 0.18, 0],
      0.024,
      metal,
    );
    if (name !== 'nose') {
      // Torque-link scissor ahead of the oleo, clear of the tyre.
      const leg = (f) => [0, (r - top) * f, -0.13 * (1 - f)],
        knee = [0, (r - top) * 0.46, 0.1],
        doorX = x > 0 ? 0.15 : -0.15;
      gd.rod(leg(0.34), knee, 0.012, metal);
      gd.rod(knee, leg(0.56), 0.012, metal);
      // The leg's trunnion arm cranks inboard and up into the fuselage side, and the door rides
      // on the leg on two links. The upright leg used to end in the air under the wing, 0.2 m
      // outboard of the body, with its door hanging beside it.
      gd.rod(leg(0), [-Math.sign(x) * 0.32, 0.2, -0.13], 0.04, metal);
      for (const f of [0.1, 0.32]) gd.rod(leg(f), [doorX, leg(f)[1], leg(f)[2]], 0.012, metal);
    }
    for (const off of name === 'nose' ? [-0.1, 0.1] : [0]) {
      gd.add(new T.CylinderGeometry(r, r, w, 24).rotateZ(Math.PI / 2), seam, [off, r - top, 0]);
      gd.add(
        new T.CylinderGeometry(r * 0.55, r * 0.55, w + 0.012, 20).rotateZ(Math.PI / 2),
        metal,
        [off, r - top, 0],
      );
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        gd.add(
          new T.CylinderGeometry(r * 0.055, r * 0.055, w + 0.015, 8).rotateZ(Math.PI / 2),
          dark,
          [off, r - top + Math.cos(a) * r * 0.38, Math.sin(a) * r * 0.38],
        );
      }
    }
    // Nose bay door hangs along the leg below the belly; a transverse plate stood 0.1 m up
    // through the cockpit floor in front of the pedals.
    if (name === 'nose') gd.box([0.025, 0.34, 0.5], [0.17, -0.2, -0.05], paint);
    else gd.box([0.025, 0.42, 0.54], [x > 0 ? 0.15 : -0.15, -0.15, -0.16], paint);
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
  const { stations: controlStations, hud, ...interior } = gripenCockpit(root, { metal, glass });
  Object.assign(interior.derived, {
    pitchDeflection: { op: 'multiply', args: ['pitchInput', 0.28] },
    rollDeflection: { op: 'multiply', args: ['rollInput', 0.24] },
    elevonLeft: { op: 'subtract', args: ['pitchDeflection', 'rollDeflection'] },
    elevonRight: { op: 'add', args: ['pitchDeflection', 'rollDeflection'] },
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...gripenFrame(), controlStations },
    enginePoints: [{ id: 'engine-1', position: [0, 1.8, -6.3] }],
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

function gripenCockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'Gripen-cabin'),
    bindings = [];
  // A dark tub round a black panel (ADAS 2018 seat view); grays kept light enough to read.
  const panel = mat('Gripen-panel', '#33393c', { roughness: 0.8, side: T.DoubleSide }),
    wall = mat('Gripen-wall', '#454c4f', { roughness: 0.85, side: T.DoubleSide }),
    pad = mat('Gripen-pad', '#282b2d', { roughness: 0.92, side: T.DoubleSide }),
    black = mat('Gripen-black', '#15181a', { roughness: 0.7, side: T.DoubleSide }),
    green = mat('Gripen-display', '#99d6a6', { emissive: '#356544', emissiveIntensity: 0.6 });
  root.userData.cabinLining = {
    frame: '#2a2e30',
    ceiling: '#2a2e30',
    wall: '#3a4043',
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
  const z = gripenFrame().panelZ,
    deck = 1.76,
    floor = 1.17,
    look = { face: '#2a2f32', ink: '#e4e7e1', line: '#121618', knob: '#121517', edge: '#30363a' },
    flat = { ...look, face: '#343a3d', line: '#1a1e20' };
  fighterTub(d, root, cabin, {
    z: { aft: 2.02, seat: 2.08, console: 3.57, panel: z, front: 4.1 },
    // The sill falls forward along the canopy rail.
    y: { floor, deck, skirt: 1.66, sill: (at) => 2.087 + (3.85 - at) * 0.114 },
    inner: 0.272,
    pad: { wide: 0.045, deep: 0.045, round: 0.015, from: 2.08, to: 3.58, lift: -0.004 },
    paint: { wall, deck: panel, floor: panel, pad, bulkhead: panel },
  });
  const edge = [
    [0.4, 1.68],
    [0.41, 2.09],
    [0.335, 2.2],
    [0.24, 2.245],
    [0.13, 2.262],
    [-0.13, 2.262],
    [-0.24, 2.245],
    [-0.335, 2.2],
    [-0.41, 2.09],
    [-0.4, 1.68],
  ];
  sheet(
    d,
    edge.map((p) => [...p, z]),
    panel,
    [0, 0, -1],
  );
  const rim = [[0.409, 2.075], ...edge.slice(2, 8), [-0.409, 2.075]];
  hood(d, {
    edge: rim,
    z,
    over: 0.055,
    thick: 0.018,
    // Narrow enough at its forward end to stay inside the windscreen's base and sill.
    front: rim.map(([x, y]) => [x * 0.78, y - 0.05, z + 0.32]),
    material: pad,
  });
  // Three equal portrait displays, 6.2 x 8.3 inches lit (Saab's ICAS paper and the display
  // exhibit), the middle one lower under the keypad: flight data, map, radar.
  const display = (name, x, y, page, at = z - 0.016) =>
    glassScreen(cabin, `Gripen-${name}`, {
      at: [x, y, at],
      size: [0.15748, 0.21082],
      page,
      style: 'fighter',
      engine: 'fighter',
      bezel: {
        width: 0.0195,
        depth: 0.026,
        colour: '#1b1f21',
        keyColour: '#3d4448',
        keys: { left: 7, right: 7, bottom: 6 },
        knobs: [
          [-0.0885, 0.1155, 0.0055],
          [0.0885, 0.1155, 0.0055],
        ],
      },
    });
  display('MFD-centre', 0, 1.913, 'hsd', z - 0.03);
  display('MFD-left', 0.227, 2.06, 'pfd');
  display('MFD-right', -0.227, 2.06, 'radar');
  beveledBox(d, [0.19, 0.24, 0.034], [0, 1.913, z - 0.002], black, 0.004);
  // The keypad stands out over the middle display on its own block, its menu window at the right.
  const keypad = group(cabin, 'Gripen-keypad', [0, 2.156, z - 0.068]);
  keypad.rotation.x = 0.2;
  controlPanel(keypad, 'Gripen-keypad-face', {
    rotation: [0, 0, 0],
    size: [0.248, 0.136],
    thick: 0.06,
    at: [0, 0, 0.045],
    look: { ...look, key: '#434b4f' },
    legend: 4.4,
    rows: [
      'b:MEN b:1 b:2 b:3 b:DAT x x',
      'b:HOME b:4 b:5 b:6 b:IFF x x',
      'b:ENT b:7 b:8 b:9 b:CLR x x',
      { row: 'x x c:/#a8622f x x x x', h: 0.45 },
    ],
  });
  glassScreen(keypad, 'Gripen-menu', {
    at: [-0.083, 0.012, -0.0175],
    size: [0.06, 0.084],
    page: 'text',
    style: 'mono',
    lines: ['MENU', '> COM', 'NAV', 'SYSTEMS', 'TEST'],
    bezel: { width: 0.005, depth: 0.005, colour: '#101314' },
  });
  // Lower panels flank the middle display: engine control, emergency power and the landing gear
  // handle on the left; the warning panel, flap override and parking brake on the right.
  const lean = 0.2,
    lowAt = [0.247, 1.795, z - 0.022];
  for (const side of [-1, 1])
    controlPanel(cabin, `Gripen-lower-${side}`, {
      at: [side * lowAt[0], lowAt[1], lowAt[2]],
      rotation: [lean, 0, 0],
      size: [0.196, 0.226],
      thick: 0.014,
      look,
      rows:
        side > 0
          ? [
              { row: 'g:APU_EMGY x', h: 1 },
              { row: 'K:ENG_CTRL x', h: 1 },
              { row: 'w:NORM/#e8a13a w:28.1_V/#e8a13a', h: 0.55 },
              { row: 'b:UO3 b:UO2 b:UO1 b:IFF', h: 0.7 },
            ]
          : [
              { row: 'x', h: 1.55 },
              { row: 'c:MISSION c:AIR_DATA c:ENGINE', h: 0.36 },
              { row: 'c:HYD_1 c:HYD_2 c:FUEL', h: 0.36 },
              { row: 'c:DC_BUS c:AC_BUS/#b67c28 c:OXY', h: 0.36 },
              { row: 'c:FLT_CTRL c:CANOPY c:FIRE/#8f2d25', h: 0.36 },
            ],
      draw:
        side > 0
          ? () =>
              artBox(46, -56, 13, 74, '#0b0d0e', 'rx="4"') +
              artText('DOWN', 72, -24, 4.2) +
              artText('UP', 72, -84, 4.2)
          : undefined,
    });
  const lowerAt = (side, u, v, out = 0.0145) => [
    side * lowAt[0] + u,
    lowAt[1] + v * Math.cos(lean) + out * Math.sin(lean),
    lowAt[2] + v * Math.sin(lean) - out * Math.cos(lean),
  ];
  // The pedestal runs down between the knees to the stick.
  beveledBox(d, [0.15, 0.16, 0.09], [0, 1.735, z + 0.02], panel, 0.01);
  beveledBox(d, [0.13, 0.5, 0.08], [0, 1.42, z + 0.05], panel, 0.01);
  controlPanel(cabin, 'Gripen-pedestal-face', {
    at: [0, 1.72, z - 0.026],
    rotation: [0, 0, 0],
    size: [0.136, 0.124],
    look,
    rows: ['k:BRT k:CONT', 't:PITOT t:NAV t:TILS'],
  });
  const hud = group(cabin, 'Gripen-HUD', [0, 2.28, 3.73]),
    hd = detailKit(hud, hud.name);
  hud.rotation.x = -0.18;
  // A shield of glass (Czech pilot's in-flight seat photograph; ADAS 2018 seat view): a gently
  // arched top with small chamfers, straight sides, the lower 40% tapering to a foot three
  // quarters as wide, with a thin gold edge and no frame. Black posts rise from the coaming
  // outboard of the foot to clamps at mid-height. Rake them back over the keypad so the
  // shield fills more of the windscreen without widening the glass into the bow.
  const hc = [
    [-0.15, 0, 0],
    [-0.2, 0.12, 0],
    [-0.2, 0.2, 0],
    [-0.14, 0.25, 0],
    [-0.105, 0.2631, 0],
    [-0.07, 0.2725, 0],
    [-0.035, 0.2781, 0],
    [0.0, 0.28, 0],
    [0.035, 0.2781, 0],
    [0.07, 0.2725, 0],
    [0.105, 0.2631, 0],
    [0.14, 0.25, 0],
    [0.2, 0.2, 0],
    [0.2, 0.12, 0],
    [0.15, 0, 0],
  ];
  sheet(hd, hc, m.glass, [0, 0, -1]);
  const hudOutline = [hud, hc];
  outline(hd, hc, 0.0022, mat('Gripen-HUD-edge', '#b08d4a', { metalness: 0.6, roughness: 0.35 }));
  for (const side of [-1, 1]) {
    hd.rod([side * 0.17, -0.07, 0.16], [side * 0.205, 0.14, 0], 0.009, black);
    hd.box([0.014, 0.022, 0.01], [side * 0.203, 0.14, 0], black);
  }
  hd.box([0.31, 0.03, 0.16], [0, -0.015, 0.077], black);
  hd.finish();
  const lamp = group(cabin, 'Gripen-gear-lamp', lowerAt(1, -0.016, 0.03)),
    ld = detailKit(lamp, lamp.name);
  lamp.rotation.x = lean;
  ld.box([0.012, 0.012, 0.003], [0, 0, 0], green);
  ld.finish();
  bindings.push({
    node: lamp.name,
    source: 'gearDown',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  // Side consoles: the throttle's quadrant forward on the left behind the engine start panel,
  // the canopy handle on the right.
  const bank = (side, list) =>
    consolePanels(
      cabin,
      `Gripen-console-${side > 0 ? 'left' : 'right'}`,
      { x: side * 0.384, y: deck, front: 3.555, width: 0.216, look: flat },
      list,
    );
  const slotX = 0.345,
    slotZ = 3.17;
  bank(1, [
    [0.15, { rows: ['t:LP_COCK x h:EMGY'] }],
    [
      0.34,
      {
        rows: [
          { row: 't:AFT_SEL t:TRIM b:CUT', h: 0.6 },
          { row: 'x', h: 2 },
          { row: 't:HOLD t:REV/yellow t:TEST', h: 0.6 },
        ],
        draw: () =>
          artBox((0.384 - slotX) * 1000, 10, 13, 190, '#0b0d0e', 'rx="5"') +
          [-70, -35, 0, 35, 70]
            .map((y) => artBox((0.384 - slotX) * 1000 - 14, y + 10, 8, 1, look.ink))
            .join(''),
      },
    ],
    [0.19, { title: 'RADIO', rows: ['w:251.600 w:124.850', 'k:COM_1 k:COM_2 K:MODE'] }],
    [0.17, { title: 'POWER', rows: ['t:MAIN t:GEN t:APU', 'b b h'] }],
    [0.18, { title: 'FUEL', rows: ['d k:XFER', 't t t'] }],
    [0.2, { rows: ['b*5', 'b*5', 'b*5'] }],
    [0.2, { rows: ['o k', 't t t'] }],
  ]);
  bank(-1, [
    [0.19, { title: 'LIGHTING', rows: ['k:PANEL k:DISPL k:FLOOD', 't:NAV t:FORM t:LAND'] }],
    [0.2, { title: 'CANOPY', rows: ['x'] }],
    [0.19, { title: 'OXYGEN', rows: ['d o T:100%', 't t t'] }],
    [0.19, { title: 'ECS', rows: ['K:TEMP k:FLOW', 't:RAM t:DEMIST t:SUIT'] }],
    [0.17, { title: 'EWS', rows: ['w:AUTO w:STBY', 'b b b b'] }],
    [0.19, { rows: ['b*5', 'b*5', 'b*5'] }],
    [0.3, { rows: ['o k', 't t t', 'k k k'] }],
  ]);
  // Mk 10L seat, laid back 27 degrees.
  const seat = group(cabin, 'Gripen-Mk10L-seat', [0, 1.7, 2.92]),
    sd = detailKit(seat, seat.name);
  crewSeat(sd, 'martin', {
    floor: 1.7 - floor,
    recline: 0.44,
    rake: 0.2,
    palette: {
      cushion: mat('Gripen-cushion', '#4d5a49', { roughness: 0.94 }),
      shell: mat('Gripen-seat-shell', '#2a2f31', { roughness: 0.75 }),
      strap: mat('Gripen-harness', '#8d907c', { roughness: 0.95 }),
    },
  });
  sd.finish();
  // Short centre stick: a rubber gaiter, a slim shaft and the Gripen's rounded grip.
  const stick = group(cabin, 'Gripen-stick', [0, 1.5, 3.41]),
    st = detailKit(stick, stick.name);
  gripenStickGeometry(st);
  st.finish();
  beveledBox(d, [0.15, 1.5 - floor, 0.15], [0, (1.5 + floor) / 2, 3.41], panel, 0.012);
  bindings.push(
    { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.15 },
    { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.14 },
  );
  const th = group(cabin, 'Gripen-throttle', [slotX, deck, slotZ]),
    td = detailKit(th, th.name);
  leverGeometry(td, { style: 'hotas-euro', height: 0.075, rake: -0.01, side: 1 });
  td.finish();
  bindings.push({
    node: th.name,
    source: 'power',
    property: 'rotation',
    axis: 'x',
    scale: 0.6,
    offset: -0.3,
  });
  for (const side of [-1, 1]) {
    const g = group(cabin, `Gripen-pedal-${side}`, [side * 0.16, 1.36, 3.72]),
      gd = detailKit(g, g.name);
    pedalGeometry(gd, { style: 'fighter', side, drop: 0.12, scale: 0.92, lean: 0.34 });
    gd.finish();
    bindings.push({
      node: g.name,
      source: 'yawInput',
      property: 'position',
      axis: 'z',
      scale: -side * 0.06,
    });
  }
  d.finish();
  // Where the controls are (reference-review.json cockpit sources): the gear handle on the panel's
  // lower left beside its lamp, the flap override and the parking brake handle on the lower right,
  // the speed brake on the throttle grip, the engine start button forward on the left console and
  // the canopy handle on the right console.
  const top = [Math.PI / 2, 0, 0],
    tilt = [lean, 0, 0];
  const stations = [
    {
      action: 'gear',
      style: 'jet',
      scale: 0.8,
      at: lowerAt(1, -0.046, 0.056),
      rotation: tilt,
    },
    {
      action: 'flaps',
      style: 'toggle',
      scale: 1.15,
      at: lowerAt(-1, 0.045, 0.062),
      rotation: tilt,
      label: 'FLAPS',
      labelAt: [0, 0.026, -0.001],
      labelHeight: 0.005,
    },
    {
      action: 'brake',
      style: 'tee',
      scale: 0.75,
      at: lowerAt(-1, -0.035, 0.062),
      rotation: tilt,
      label: 'PARK BRK',
      labelAt: [0, 0.026, -0.001],
      labelHeight: 0.005,
    },
    {
      action: 'speedBrake',
      style: 'slider',
      parent: 'Gripen-throttle',
      at: [slotX - 0.021, deck + 0.135, slotZ - 0.008],
      rotation: [0, Math.PI / 2, 0],
    },
    {
      action: 'engine',
      style: 'button',
      at: [0.384, deck + 0.0045, 3.474],
      rotation: top,
      label: 'ENG START',
      labelAt: [0, 0.036, -0.002],
    },
    {
      action: 'canopy',
      style: 'canopy',
      at: [-0.384, deck + 0.0045, 3.255],
      rotation: top,
    },
  ];
  return {
    nodes: ['cockpit'],
    sources,
    derived,
    bindings,
    stations,
    hud: hudSpec(...hudOutline, { profile: 'euro', field: [28, 22], center: -6.6 }),
  };
}

/** Gripen centre stick: a ribbed gaiter on its pedestal, a slim raked shaft and a rounded grip
 * whose broad head overhangs forward and to the thumb (+X) side; trim hat, two buttons and a
 * castle switch on top, the trigger in front and a pinky paddle low on the front. */
function gripenStickGeometry(d) {
  const P = partPalette();
  d.add(
    loftUp(
      [0, 0.02, 0.035, 0.05, 0.065, 0.08, 0.09].map((y, i) => ({
        y,
        points: contour(
          0,
          0,
          [0.07, 0.066, 0.052, 0.046, 0.034, 0.028, 0.02][i],
          [0.07, 0.066, 0.052, 0.046, 0.034, 0.028, 0.02][i],
          18,
          2,
        ),
      })),
      30,
    ),
    P.tread,
  );
  const topAt = [0, 0.28, -0.03],
    tilt = Math.atan2(-0.03, 0.28);
  d.add(
    loftUp([
      { y: 0.08, points: contour(0, 0, 0.012, 0.012, 14, 2) },
      { y: 0.28, points: contour(0, -0.03, 0.011, 0.011, 14, 2) },
    ]),
    P.alloy,
  );
  const mount = (g) => place(g, topAt, [tilt, 0, 0]);
  const rows = [
    [0, 0, 0.017, 0.02, 2.1],
    [0.035, 0.002, 0.019, 0.023, 2.1],
    [0.07, 0.003, 0.0195, 0.024, 2.1],
    [0.1, 0.006, 0.021, 0.026, 2.3],
    [0.118, 0.012, 0.025, 0.031, 2.6],
    [0.13, 0.014, 0.025, 0.031, 2.7],
    [0.136, 0.014, 0.017, 0.022, 2.5],
  ];
  d.add(
    mount(
      loftUp(rows.map(([y, cz, rx, rz, p]) => ({ y, points: contour(0.002, cz, rx, rz, 18, p) }))),
    ),
    P.grip,
  );
  d.add(
    mount(
      tube(
        [
          [0, 0.1, 0.028],
          [0, 0.088, 0.04],
          [0, 0.074, 0.035],
        ],
        0.0055,
        10,
      ),
    ),
    P.black,
  );
  d.add(
    mount(place(new T.CylinderGeometry(0.0058, 0.0058, 0.007, 14), [0.008, 0.137, -0.004])),
    P.black,
  );
  d.add(
    mount(
      place(new T.SphereGeometry(0.004, 10, 6), [0.008, 0.141, -0.004], [0, 0, 0], [1, 0.6, 1]),
    ),
    P.black,
  );
  d.add(
    mount(place(new T.CylinderGeometry(0.0042, 0.0042, 0.005, 12), [-0.008, 0.137, 0.018])),
    P.red,
  );
  d.add(
    mount(place(new T.CylinderGeometry(0.0038, 0.0038, 0.005, 12), [0.012, 0.137, 0.022])),
    P.black,
  );
  d.add(mount(place(roundedBox([0.008, 0.012, 0.012], 0.002), [0.025, 0.122, -0.002])), P.black);
  d.add(
    mount(place(roundedBox([0.012, 0.012, 0.008], 0.002), [0, 0.032, 0.022], [0.3, 0, 0])),
    P.black,
  );
}
