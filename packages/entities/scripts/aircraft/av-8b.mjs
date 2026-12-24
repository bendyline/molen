/** AV-8B II Plus, clean configuration. Public NATOPS Fig1-2 sheet2 and FO-1.
 * Original geometry. Dimensioned layout and estimated transverse sections are kept separate. */

import {
  bar,
  contour,
  gearHandleGeometry,
  lathe,
  loftUp,
  partPalette,
  place,
  roundedBox,
  sphere,
  stickGeometry,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { artBox, artLine, artText, consolePanels, controlPanel, hood } from './console-panels.mjs';
import { glassScreen } from './glass-screens.mjs';
import { hudSpec } from './hud-combiner.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
import {
  cleanGeometry,
  detailKit,
  ellipsoid,
  group,
  loft,
  mat,
  outline,
  quad,
  sheet,
  T,
  wing,
} from './mesh-kit.mjs';
import {
  breakers,
  CONSOLE,
  fighterCell,
  GULL,
  sillLug,
  wallPanel,
  warningScope,
} from './us-fighter-kit.mjs';

/** Harrier rudder pedal, drawn at its pad center: a compact plate with a toe strap across it,
 * a heel bar and a straight arm forward to the pedal box. The top leans forward. */
function harrierPedal(kit) {
  const P = partPalette(),
    lean = 0.38;
  const parts = [
    [P.steel, roundedBox([0.082, 0.13, 0.011], 0.009, 1)],
    [P.tread, place(roundedBox([0.066, 0.1, 0.003], 0.007, 1), [0, -0.004, -0.007])],
    [
      P.tread,
      tube(
        [
          [-0.042, 0.02, -0.004],
          [-0.03, 0.026, -0.03],
          [0.03, 0.026, -0.03],
          [0.042, 0.02, -0.004],
        ],
        0.006,
        8,
      ),
    ],
    [P.steel, bar([-0.042, -0.064, -0.016], [0.042, -0.064, -0.016], 0.005, 10)],
    [P.alloy, bar([0, -0.03, 0.008], [0, -0.09, 0.07], 0.0075, 10)],
  ];
  for (const [material, geometry] of parts)
    kit.add(place(geometry, [0, 0, 0], [lean, 0, 0]), material);
}
/** Harrier throttle grip on its arm: a fat, forward-canted grip with a thumb shelf on its
 * inboard side carrying the speed-brake and mic switches; the nozzle lever stands inboard of it
 * (NATOPS: the nozzle control lever is inboard of the throttle). */
function harrierThrottle(kit) {
  const P = partPalette();
  kit.add(place(roundedBox([0.012, 0.065, 0.02], 0.003, 1), [0, 0.0325, 0]), P.alloy);
  kit.add(
    loftUp([
      { y: 0.055, points: contour(0, 0, 0.018, 0.024, 16, 2.6) },
      { y: 0.085, points: contour(-0.002, 0.008, 0.024, 0.032, 16, 2.4) },
      { y: 0.12, points: contour(-0.003, 0.018, 0.025, 0.034, 16, 2.4) },
      { y: 0.14, points: contour(-0.002, 0.024, 0.02, 0.028, 16, 2.4) },
      { y: 0.148, points: contour(-0.001, 0.024, 0.01, 0.014, 16, 2.2) },
    ]),
    P.grip,
  );
  kit.add(
    place(roundedBox([0.018, 0.01, 0.03], 0.003), [-0.024, 0.122, 0.012], [0, 0, -0.3]),
    P.grip,
  );
  for (const [x, z] of [
    [-0.026, 0.004],
    [-0.024, 0.022],
  ])
    kit.add(place(roundedBox([0.008, 0.007, 0.008], 0.002), [x, 0.13, z]), P.black);
  // AV-8B 164549 and up (NATOPS Figure 2-6): the round slew/designate control in a ring on the
  // grip's top, with the ECM dispense knob ahead of it.
  kit.add(
    lathe(
      [
        [0.0128, 0],
        [0.0128, 0.003],
        [0.0104, 0.0042],
        [0, 0.0042],
      ],
      16,
    ),
    P.black,
    [0, 0.1465, 0.024],
  );
  kit.add(place(new T.CylinderGeometry(0.0092, 0.0092, 0.003, 16), [0, 0.1497, 0.024]), P.alloy);
  kit.add(
    place(new T.CylinderGeometry(0.0032, 0.0036, 0.006, 10), [0.009, 0.1445, 0.036]),
    P.black,
  );
}
/** The nozzle control lever: a slim stalk to a black ball knob (NATOPS Figure 2-6; DCS AV-8B
 * N/A cockpit), standing in the slot of the raised nozzle quadrant. */
function harrierNozzleLever(kit) {
  const P = partPalette();
  kit.add(bar([0, 0.002, 0], [0, 0.103, 0.003], 0.0034, 12, 0.0029), P.alloy);
  kit.add(sphere(0.0135, [0, 0.114, 0.003], [1, 1.08, 1], 12, 8), P.black);
}
/** The raised nozzle quadrant inboard of the throttle: a band curved over the nozzle lever's
 * pivot (`zc`), `half` long either way and `rise` above the console face at `y`. Across it (`xs`,
 * ascending x): a plain strip, the lever slot, and the scale strip with the short-takeoff stop's
 * row of detent holes and the nozzle-angle ticks. */
function nozzleQuadrant(d, { xs, y, zc, half, rise, R = 0.3, n = 12, strip, scale, ticks }) {
  const A = Math.asin(half / R),
    yc = y + rise - R,
    at = (a, x, dy = 0) => [x, yc + R * Math.cos(a) + dy, zc + R * Math.sin(a)],
    base = (a, x) => [x, y, zc + R * Math.sin(a)];
  for (let k = 0; k < n; k++) {
    const a = -A + (2 * A * k) / n,
      b = -A + (2 * A * (k + 1)) / n;
    quad(d, at(a, xs[0]), at(a, xs[1]), at(b, xs[1]), at(b, xs[0]), strip, [0, 1, 0]);
    quad(d, at(a, xs[2]), at(a, xs[3]), at(b, xs[3]), at(b, xs[2]), scale, [0, 1, 0]);
    for (const [j, x] of xs.entries())
      quad(d, at(a, x), at(b, x), base(b, x), base(a, x), strip, [j % 2 ? 1 : -1, 0, 0]);
  }
  // The lever slot's floor, and the scale strip's holes and ticks.
  d.box([xs[2] - xs[1], 0.002, 2 * half], [(xs[1] + xs[2]) / 2, y + 0.001, zc], strip);
  for (let i = 0; i < 9; i++) {
    const a = -A * 0.82 + (1.64 * A * i) / 8;
    d.add(
      place(new T.CircleGeometry(0.0021, 8), at(a, xs[2] + 0.0075, 0.0004), [
        a - Math.PI / 2,
        0,
        0,
      ]),
      strip,
    );
    d.add(
      place(new T.BoxGeometry(0.007, 0.0012, 0.0006), at(a, xs[3] - 0.0075, 0.0004), [
        a - Math.PI / 2,
        0,
        0,
      ]),
      ticks,
    );
  }
  return (a, x) => ({ at: at(a, x), angle: a, A });
}
export const av8Frame = () => ({
  heli: false,
  fighter: true,
  large: false,
  radius: 0.66,
  cy: 1.85,
  ry: 0.83,
  cabinZ: 3.95,
  cabinWidth: 0.84,
  eye: [0, 3.02, 3.95],
  panelZ: 4.65,
  floor: 1.95,
});
function slopeWing(geometry) {
  const p = geometry.getAttribute('position');
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 0.13 * (p.getZ(i) - 1.62));
  geometry.computeVertexNormals();
}
function fixedWing(d, stations, material) {
  const temp = new T.Group(),
    dd = detailKit(temp, 'temporary');
  wing(dd, stations, material);
  dd.finish();
  temp.traverse((m) => {
    if (m.isMesh) {
      slopeWing(m.geometry);
      d.add(m.geometry, material);
    }
  });
}
function hinge(root, name, stations, material, bindings, source, scale, sloped = false) {
  const point = (p) => [p[0], p[1] + (sloped ? 0.13 * (p[2] - 1.62) : 0), p[2]],
    a = point(stations[0]),
    b = point(stations.at(-1)),
    mount = group(root, `${name}-mount`, a.slice(0, 3)),
    g = group(mount, name);
  mount.quaternion.setFromUnitVectors(
    new T.Vector3(1, 0, 0),
    new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(),
  );
  const inv = new T.Matrix4()
      .compose(mount.position, mount.quaternion, new T.Vector3(1, 1, 1))
      .invert(),
    temp = new T.Group(),
    d = detailKit(temp, name);
  wing(d, stations, material);
  d.finish();
  for (const n of [...temp.children]) {
    n.traverse((m) => {
      if (m.isMesh) {
        if (sloped) slopeWing(m.geometry);
        m.geometry.applyMatrix4(inv);
      }
    });
    g.add(n);
  }
  bindings.push({ node: name, source, property: 'rotation', axis: 'x', scale });
}
/** A superellipse section, [across, up] pairs: `n` 2 is an ellipse, about 3.4 a rounded
 * rectangle. Point 0 faces +across. */
function superellipse(halfAcross, halfUp, n, count = 24) {
  return Array.from({ length: count }, (_, j) => {
    const t = (j / count) * Math.PI * 2,
      c = Math.cos(t),
      s = Math.sin(t);
    return [
      halfAcross * Math.sign(c) * Math.pow(Math.abs(c), 2 / n),
      halfUp * Math.sign(s) * Math.pow(Math.abs(s), 2 / n),
    ];
  });
}
/** Quads between consecutive 3D rings of equal length, each ring closed on itself. */
function ringSkin(d, rings, material) {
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
  d.add(geometry, material);
}
/**
 * One Pegasus vectoring nozzle inside its rotating group: the origin is on the bearing axis at
 * the fuselage wall and local -Z is the outlet at rest. A short round collar leaves the skin, a
 * 90 degree elbow eases from the round bearing to a rounded-rectangle outlet, and a straight lip
 * ends in the exit, which shows a dark duct and the turning vanes across it (close-up
 * photographs of the AV-8B and Harrier GR.9 nozzles). `half` is [across, up] at the outlet.
 */
function vectoringNozzle(g, side, { radius, half, bend, lip, vanes }, skin, duct, vane) {
  const nd = detailKit(g, g.name),
    collar = 0.05,
    ring = (centre, across, k, shrink = 1) => {
      const e = k * k * (3 - 2 * k);
      return superellipse(
        (radius + (half[0] - radius) * e) * shrink,
        (radius + (half[1] - radius) * e) * shrink,
        2 + 1.4 * e,
      ).map(([u, v]) => [
        side * (centre[0] + across[0] * u),
        centre[1] + v,
        centre[2] + across[2] * u,
      ]);
    },
    // The elbow's centreline: k 0 at the bearing, 1 where the outlet turns aft.
    at = (k, shrink) => {
      const a = (k * Math.PI) / 2;
      return ring(
        [collar + bend * Math.sin(a), 0, -bend * (1 - Math.cos(a))],
        [Math.sin(a), 0, Math.cos(a)],
        k,
        shrink,
      );
    },
    outlet = (l, shrink) => ring([collar + bend, 0, -bend - l], [1, 0, 0], 1, shrink),
    rings = [
      ring([-0.16, 0, 0], [0, 0, 1], 0),
      ...Array.from({ length: 9 }, (_, i) => at(i / 8)),
      outlet(lip / 2),
      outlet(lip),
    ];
  ringSkin(nd, rings, skin);
  // Bearing flange where the elbow leaves the skin, and the rolled outlet lip.
  outline(nd, ring([collar - 0.01, 0, 0], [0, 0, 1], 0, 1.05), 0.012, skin);
  ringSkin(nd, [outlet(lip), outlet(lip, 0.86)], skin);
  // The duct inside the lip, closed a short way up the elbow.
  const inner = [outlet(lip, 0.86), outlet(0, 0.86), at(0.75, 0.86), at(0.5, 0.86)];
  ringSkin(nd, inner, duct);
  sheet(nd, inner.at(-1), duct, [side * Math.SQRT1_2, 0, Math.SQRT1_2]);
  for (const v of vanes)
    nd.box(
      [half[0] * 1.72, 0.014, 0.17],
      [side * (collar + bend), v * half[1], -bend - lip + 0.1],
      vane,
    );
  nd.finish();
}
export function buildAV8B(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('AV8-gray', '#8c969d', { side: T.DoubleSide }),
    upper = mat('AV8-upper', '#727f89', { side: T.DoubleSide }),
    dark = mat('AV8-seals', '#283137', { side: T.DoubleSide }),
    metal = mat('AV8-alloy', '#a5afb3', { metalness: 0.75 }),
    // Bare hot-section metal: the rear nozzles and the heat shields behind them stay unpainted
    // under every finish (Harrier GR.9 and AV-8B close-ups); the front nozzles are painted.
    heat = mat('AV8-heat-shield', '#8a8780', {
      metalness: 0.3,
      roughness: 0.62,
      side: T.DoubleSide,
    }),
    hot = mat('AV8-hot-nozzle', '#8f897d', { metalness: 0.5, roughness: 0.45, side: T.DoubleSide }),
    duct = mat('AV8-nozzle-duct', '#3b3e3f', { side: T.DoubleSide }),
    rubber = mat('AV8-tires', '#171b1e'),
    glass = mat('AV8-glass', '#91a9b2', {
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    });
  const d = detailKit(root, 'AV8-airframe'),
    bindings = [];
  // Raster positions are documented in reference-review.json. Widths are reconstructed
  // from the plan/front diagrams and independent oblique photograph.
  const ppm = 569 / 14.5542,
    sz = (u) => 7.2771 - (u - 144) / ppm,
    sy = (v) => (443 - v) / ppm;
  // Behind the wing the body droops toward the tail cone: on the 3-view and the side
  // photographs the fin stands about 2 m above the tail cone, with the 3.55 m height kept.
  const tailDrop = (z) => {
    const s = Math.min(1, Math.max(0, (-1.5 - z) / 5.8));
    return -0.28 * s * s * (3 - 2 * s);
  };
  // The APG-65 radome is a blunt, drooped ogive about 0.95m across at its base, its tip level
  // with the intake centres (head-on and side photographs); the forebody stays about 0.95m
  // wide back to the intakes (plan view), not a narrow raised wedge.
  const sections = [
    [144, 0.08, 368, 363],
    [174, 0.37, 377, 348.5],
    [204, 0.46, 380, 342],
    [235, 0.47, 378, 339],
    [255, 0.48, 382, 339],
    [290, 0.5, 387, 332],
    [330, 0.6, 394, 327],
    [380, 0.68, 399, 333],
    [450, 0.62, 406, 342],
    [510, 0.5, 407, 349],
    [570, 0.4, 406, 355],
    // The top line stays level under the fin root back to the tail cone (plan 3-view); it
    // used to fall away and leave the fin and rudder standing off the boom.
    [640, 0.3, 416, 359],
    [680, 0.16, 405, 362.5],
    [713, 0.03, 381, 368],
  ];
  // Behind the hot nozzles the body is a rounded tail tube that tapers into the round tail
  // cone, with a thin ventral fin below it (side, underside and tail photographs), not a tall
  // flat-sided oval with a hull keel. Raster column -> [upper half-width, lower half-width,
  // tube bottom y (m) and fin half-width where the ventral fin hangs below the tube]. The
  // side profile (b, t) is unchanged: b is the fin's lower edge there.
  const boom = {
    510: [0.52, 0.46],
    570: [0.45, 0.36],
    640: [0.36, 0.3, 1.3, 0.05],
    680: [0.25, 0.22, 1.52, 0.04],
    713: [0.15, 0.15],
  };
  const boomPoint = ([wu, wl, tube, fin], b, t, j) => {
    const bottom = tube ?? b,
      yc = (t + bottom) / 2,
      hh = (t - bottom) / 2;
    if (tube && j === 12) return [0, b];
    if (tube && j === 11) return [fin, bottom + hh * 0.01];
    const a = (j * Math.PI) / 12,
      s = (1 - Math.cos(a)) / 2;
    return [Math.pow(Math.sin(a), 0.75) * (wu + (wl - wu) * s * s), yc + Math.cos(a) * hh];
  };
  const rings = sections.map(([u, w, b, t]) => ({
    z: sz(u),
    points: Array.from({ length: 24 }, (_, j) => {
      if (boom[u]) {
        const [x, y] = boomPoint(boom[u], sy(b), sy(t), j > 12 ? 24 - j : j),
          keel = boom[u][2] && j === 12;
        return [j > 12 ? -x : x, y + (keel ? 0 : tailDrop(sz(u)))];
      }
      const a = (j * Math.PI) / 12;
      return [Math.sin(a) * w, sy((b + t) / 2) + (Math.cos(a) * (b - t)) / ppm / 2];
    }),
  }));
  // Only the tail cone needs an end cap. The radome below stands in for the first two bands, and
  // the body's own nose cap, 0.16 m across, hung on its tip as a loose disc.
  loft(d, rings, paint, {
    caps: false,
    skip: (i, j) => i < 2 || (i >= 2 && i < 6 && (j < 5 || j >= 19)),
  });
  sheet(
    d,
    rings.at(-1).points.map((q) => [...q, rings.at(-1).z]),
    paint,
    [0, 0, -1],
  );
  // The lofted skin between its ring stations, as the loft's quads interpolate it: the 24 ring
  // points at z, the upper skin's half-width at height y, and the skin's height at half-width x
  // (upper half, or the belly). Parts that have to meet the skin are seated with these.
  const bodyRing = (z) => {
      const next = rings.findIndex((r) => r.z < z),
        k = Math.min(rings.length - 2, Math.max(0, (next < 0 ? rings.length : next) - 1)),
        a = rings[k],
        b = rings[k + 1],
        f = (a.z - z) / (a.z - b.z);
      return a.points.map(([x, y], j) => [
        x + (b.points[j][0] - x) * f,
        y + (b.points[j][1] - y) * f,
      ]);
    },
    bodyHalfWidth = (z, y) => {
      const p = bodyRing(z);
      for (let j = 0; j < 6; j++)
        if (y >= p[j + 1][1])
          return Math.max(
            0,
            p[j][0] + ((p[j + 1][0] - p[j][0]) * (p[j][1] - y)) / (p[j][1] - p[j + 1][1]),
          );
      return p[6][0];
    },
    bodyY = (z, x, belly = false) => {
      const p = bodyRing(z);
      for (let j = 0; j < 6; j++) {
        const [a, b] = belly ? [p[12 - j], p[11 - j]] : [p[j], p[j + 1]];
        if (x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
      }
      return p[6][1];
    };
  // Pointed, slightly drooped tangent-ogive radome (Harrier II Plus photographs 05, 09, 12):
  // the section follows the ogive of the radome's own length and base radius, and its axis
  // bends down toward the 1.98 m tip, so the top line falls and the chin stays full.
  const [tip, , base] = rings,
    centre = (r) => (r.points[0][1] + r.points[12][1]) / 2,
    tipY = centre(tip),
    baseY = centre(base),
    L = tip.z - base.z,
    R = base.points[6][0],
    rho = (R * R + L * L) / (2 * R);
  loft(
    d,
    [0, 0.04, 0.1, 0.25, 0.45, 0.7, 1].map((f) => {
      const g = f ? (Math.sqrt(rho * rho - L * L * (1 - f) * (1 - f)) - (rho - R)) / R : 0.02,
        y = tipY + (baseY - tipY) * Math.sqrt(f);
      return {
        z: tip.z + (base.z - tip.z) * f,
        points: base.points.map(([x, py]) => [x * g, y + (py - baseY) * g]),
      };
    }),
    mat('AV8-radome', '#a0a6aa'),
  );
  for (const i of [2, 7, 9, 11])
    outline(
      d,
      rings[i].points.map(([x, y]) => [x * 1.007, y, rings[i].z]),
      0.0025,
      dark,
    );
  // Raised bubble: crown about 0.06 m higher than before (3-view canopy line).
  const canopy = [
    [5.74, 0.015, 2.58, 2.6],
    [5.25, 0.3, 2.6, 2.99],
    [4.46, 0.46, 2.61, 3.3],
    [3.8, 0.46, 2.78, 3.29],
    [3.1, 0.33, 2.94, 3.17],
    [2.6, 0.02, 2.96, 2.98],
  ];
  const cr = canopy.map(([z, w, b, t]) => ({
    z,
    points: Array.from({ length: 17 }, (_, j) => [
      Math.cos((j * Math.PI) / 16) * w,
      b + Math.sin((j * Math.PI) / 16) * (t - b),
    ]),
  }));
  loft(d, cr, glass, { caps: false, skip: (_, j) => j === 16 });
  for (const i of [0, 2, 5])
    outline(
      d,
      cr[i].points.map((p) => [...p, cr[i].z]),
      i === 2 ? 0.03 : 0.016,
      paint,
      false,
    );
  for (const j of [0, 16])
    outline(
      d,
      cr.map((r) => [...r.points[j], r.z]),
      0.022,
      paint,
      false,
    );
  // Close shell shoulders down to the cabin rails, leaving a true transparent opening.
  for (const side of [-1, 1]) {
    const railAt = (z) => {
      let i = 0;
      while (i < canopy.length - 2 && z < canopy[i + 1][0]) i++;
      const a = canopy[i],
        b = canopy[i + 1],
        t = Math.max(0, Math.min(1, (a[0] - z) / (a[0] - b[0])));
      return [side * (a[1] + (b[1] - a[1]) * t), a[2] + (b[2] - a[2]) * t, z];
    };
    // Split at the canopy rows as well as the body rings: the rail kinks at z 3.8 and 3.1, and
    // straight quads between ring stations left slits under the glass edge (seen from aft).
    const ringAt = (z, j) => {
      const k = Math.min(5, Math.max(2, rings.findIndex((r) => r.z < z) - 1)),
        a = rings[k],
        b = rings[k + 1],
        f = (a.z - z) / (a.z - b.z);
      return [
        a.points[j][0] + (b.points[j][0] - a.points[j][0]) * f,
        a.points[j][1] + (b.points[j][1] - a.points[j][1]) * f,
        z,
      ];
    };
    const zs = [
      ...new Set([
        ...rings.slice(2, 7).map((r) => r.z),
        ...canopy.map(([z]) => z).filter((z) => z < rings[2].z && z > rings[6].z),
      ]),
    ].sort((p, q) => q - p);
    for (let i = 0; i < zs.length - 1; i++) {
      const j = side === 1 ? 5 : 19;
      quad(d, ringAt(zs[i], j), ringAt(zs[i + 1], j), railAt(zs[i + 1]), railAt(zs[i]), paint, [
        side,
        1,
        0,
      ]);
    }
    for (let i = 0; i < canopy.length - 1; i++)
      for (let j = 0; j < 7; j++) {
        const a = canopy[i],
          b = canopy[i + 1],
          t = j / 7;
        d.add(new T.SphereGeometry(0.003, 5, 3), metal, [
          side * (a[1] + (b[1] - a[1]) * t),
          a[2] + (b[2] - a[2]) * t + 0.018,
          a[0] + (b[0] - a[0]) * t,
        ]);
      }
  }
  // The shoulders meet 4 cm apart behind the glass (z 2.52-2.6): close that slit, and glaze the
  // canopy's small aft arch, so neither shows the cockpit from above.
  const tail = canopy.at(-1);
  quad(
    d,
    [tail[1], tail[2], tail[0]],
    [tail[1], tail[2], rings[6].z],
    [-tail[1], tail[2], rings[6].z],
    [-tail[1], tail[2], tail[0]],
    paint,
    [0, 1, 0],
  );
  sheet(
    d,
    cr.at(-1).points.map((p) => [...p, cr.at(-1).z]),
    glass,
    [0, 0, -1],
  );
  // FLIR fairing above the long radar nose; no sensor or targeting behavior.
  const sensor = [
    [0.12, 2.66, 5.73],
    [0.12, 2.62, 6.33],
    [-0.12, 2.62, 6.33],
    [-0.12, 2.66, 5.73],
  ];
  sheet(d, sensor, upper, [0, 1, 0]);
  d.box([0.22, 0.12, 0.06], [0, 2.56, 6.33], dark);
  for (const side of [-1, 1])
    quad(
      d,
      [side * 0.12, 2.66, 5.73],
      [side * 0.12, 2.62, 6.33],
      [side * 0.12, 2.4, 6.33],
      [side * 0.12, 2.5, 5.73],
      paint,
      [side, 0, 0],
    );
  // Large side intakes, open ducts and auxiliary intake-door recesses.
  for (const side of [-1, 1]) {
    const shape = Array.from({ length: 24 }, (_, j) => {
      const a = (j * Math.PI) / 12;
      // Lip height about 1.4m (head-on photograph and side view), width 0.48m outboard.
      return [side * Math.max(0.53, 0.7 + Math.sin(a) * 0.48), 1.93 + Math.cos(a) * 0.7];
    });
    // The cowl keeps swelling behind the lip and only then fairs back, so each intake reads
    // as a round ear rather than a flat-sided box (head-on and 3/4 photographs).
    const first = d.root.children.length,
      scarf = (x) => 0.26 * Math.min(1, Math.max(0, (Math.abs(x) - 0.53) / 0.65));
    const outer = [
      { z: 3.7, points: shape },
      { z: 3.48, points: shape.map(([x, y]) => [x * 1.025, y]) },
      { z: 2.7, points: shape.map(([x, y]) => [x * 1.0, 1.92 + (y - 1.93) * 0.95]) },
      { z: 0.9, points: shape.map(([x, y]) => [x * 0.76, 1.85 + (y - 1.93) * 0.7]) },
      // Aft of the front nozzles the cowl fairs into the body side by the rear nozzles (it
      // used to stop open at z 0.9 under a large fixed pod).
      { z: 0.25, points: shape.map(([x, y]) => [x * 0.65, 1.82 + (y - 1.93) * 0.6]) },
      { z: -0.45, points: shape.map(([x, y]) => [x * 0.54, 1.8 + (y - 1.93) * 0.5]) },
    ];
    loft(d, outer, paint, { caps: false });
    // Thick rolled lip around the mouth.
    outline(
      d,
      shape.map(([x, y]) => [x + side * 0.012, y, 3.7]),
      0.032,
      paint,
    );
    const inside = shape.map(([x, y]) => [
      side * 0.7 + (x - side * 0.7) * 0.88,
      1.93 + (y - 1.93) * 0.88,
    ]);
    // The duct curves outboard of the fuselage skin toward the fan face, so the mouth reads as
    // one dark D from the 3/4 views instead of showing the grey body side inside it.
    const fanFace = inside.map(([x, y]) => [
      side * 0.8 + (x - side * 0.7) * 0.7,
      1.93 + (y - 1.93) * 0.85,
    ]);
    loft(
      d,
      [
        { z: 3.702, points: inside },
        { z: 2.3, points: fanFace },
      ],
      dark,
      { caps: false },
    );
    for (let j = 0; j < 24; j++)
      quad(
        d,
        [...shape[j], 3.7],
        [...shape[(j + 1) % 24], 3.7],
        [...inside[(j + 1) % 24], 3.705],
        [...inside[j], 3.705],
        paint,
        [0, 0, 1],
      );
    // Scarfed mouth: the outer lip sits about 0.26 m aft of the inner one, so the opening
    // faces forward and outboard and stays visible from 3/4 views (photographs 09, 12).
    for (const mesh of d.root.children.slice(first)) {
      const p = mesh.geometry.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const z = p.getZ(i);
        if (z > 2.7) p.setZ(i, z - scarf(p.getX(i)) * Math.min(1, z - 2.7));
      }
      p.needsUpdate = true;
    }
    sheet(
      d,
      fanFace.map((p) => [...p, 2.3]),
      rubber,
      [0, 0, 1],
    );
    // Auxiliary inlet doors round the outboard face of the cowl, on its lofted skin at z 3.22
    // (x scaled 1.017 and y 0.983 there) and square to its normal. The old ring sat 1-2 cm
    // inside the skin and ran onto the flat inboard wall, so it showed as dark corner slivers.
    for (let j = 0; j < 8; j++) {
      const a = -1.0 + j * 0.35,
        x = side * (0.712 + Math.cos(a) * 0.488),
        y = 1.9267 + Math.sin(a) * 0.6883,
        normal = Math.atan2(Math.sin(a) / 0.6883, Math.cos(a) / 0.488);
      const g = group(root, `AV8-inlet-door-${side}-${j}`, [x, y, 3.22 - scarf(x) * 0.52]),
        dd = detailKit(g, g.name);
      g.rotation.z = side * (normal - Math.PI / 2);
      dd.box([0.15, 0.006, 0.22], [0, 0.002, 0], dark);
      dd.box([0.13, 0.008, 0.16], [0, 0.006, -0.035], paint);
      dd.finish();
    }
    // The four Pegasus nozzles sit on the engine, front (fan air, painted) and rear (hot, bare
    // metal) bearings about 1.9 m apart, as on the engine (museum Pegasus 11 and 103
    // photographs). Each outlet is a compact rounded rectangle tucked against the body:
    // front 0.50 m tall by 0.36 m across, its outer face about 0.2 m outboard of the intake
    // cowl; rear 0.42 by 0.30 m under the flap (side, head-on and close-up photographs).
    // Earlier they were long round pipes 0.5 m out from the skin with black exits, and the
    // rear pair stood 3.1 m behind the front pair.
    const fairing = [
      // z, across and up scale of the pod section (its inboard edge stays inside the cowl)
      [2.66, 0.18, 0.3],
      [2.5, 0.58, 0.64],
      [2.32, 0.88, 0.92],
      [2.16, 1, 1],
      [1.52, 1, 1],
      [1.44, 0.95, 0.95],
      [1.39, 0.78, 0.84],
      [1.365, 0.45, 0.55],
      [1.358, 0.08, 0.12],
    ];
    // Fixed pod ahead of each front nozzle (it carries the national insignia), ending just
    // ahead of the bearing so the elbow swings clear of it.
    ringSkin(
      d,
      fairing.map(([z, fa, fu]) =>
        superellipse(0.27, 0.22, 2.5).map(([u, v]) => [
          side * (0.74 + fa * (0.27 + u)),
          1.72 + fu * v,
          z,
        ]),
      ),
      paint,
    );
    for (const [i, x, y, z, shape, skin] of [
      [
        0,
        0.87,
        1.68,
        1.13,
        { radius: 0.25, half: [0.18, 0.25], bend: 0.27, lip: 0.2, vanes: [-0.34, 0.34] },
        paint,
      ],
      [
        1,
        0.6,
        1.62,
        -0.77,
        { radius: 0.21, half: [0.15, 0.21], bend: 0.22, lip: 0.14, vanes: [0] },
        hot,
      ],
    ]) {
      const g = group(root, `AV8-nozzle-${side}-${i}`, [side * x, y, z]);
      vectoringNozzle(g, side, shape, skin, duct, i ? hot : metal);
      bindings.push({
        node: g.name,
        source: 'thrustVector',
        property: 'rotation',
        axis: 'x',
        scale: -Math.PI / 2,
      });
    }
    // Bare heat shield on the body side and belly behind each rear nozzle, along the jet: the
    // lofted skin's own columns (j 6-10, side to lower quarter), 6 mm proud of it.
    const bodyAt = (z, j) => {
      const k = Math.min(rings.length - 2, Math.max(0, rings.findIndex((r) => r.z < z) - 1)),
        a = rings[k],
        b = rings[k + 1],
        f = (a.z - z) / (a.z - b.z),
        lerp = (n, q) => a.points[q][n] + (b.points[q][n] - a.points[q][n]) * f,
        q = side === 1 ? j : 24 - j,
        x = lerp(0, q),
        y = lerp(1, q),
        cy = (lerp(1, 0) + lerp(1, 12)) / 2,
        len = Math.hypot(x, y - cy);
      return [x + (x / len) * 0.006, y + ((y - cy) / len) * 0.006, z];
    };
    const shield = [-1.0, -1.32, -1.68, -2.0, -2.25].map((z) =>
      [6, 7, 8, 9, 10].map((j) => bodyAt(z, j)),
    );
    for (let i = 0; i < shield.length - 1; i++)
      for (let j = 0; j < 4; j++)
        quad(d, shield[i][j], shield[i + 1][j], shield[i + 1][j + 1], shield[i][j + 1], heat, [
          side,
          -0.5,
          0,
        ]);
    // Broad anhedral wing with a rounded tip and distinct inboard flap/outboard aileron.
    const ws = [
      [0.45, 2.78, 1.62, -1.92, 0.14],
      [1.2, 2.63, 1.48, -1.98, 0.13],
      [2.75, 2.33, 0.35, -2.0, 0.09],
      [4.35, 2.02, -0.86, -2.28, 0.06],
      [4.62, 1.97, -1.25, -2.29, 0.045],
    ];
    // The one-piece wing carries through over the body: between the roots its skin is the top
    // of the fuselage (photographs from above and behind). The root rib used to end 0.45 m out,
    // 0.15-0.25 m clear of the narrower body, so the wing stood off it with sky between.
    const [, rootY, rootLead, rootTrail, rootHalf] = ws[0],
      rootHinge = rootLead + (rootTrail - rootLead) * 0.72,
      rootX = 0.44;
    fixedWing(
      d,
      [[0, rootY, rootLead, rootTrail, rootHalf], ...ws].map(([x, y, l, t, h]) => [
        side * x,
        y,
        l,
        l + (t - l) * 0.72,
        h,
      ]),
      upper,
    );
    // Inboard of the flap the trailing edge is fixed, a finger short of the flap's end rib.
    fixedWing(
      d,
      [0, rootX].map((x) => [side * x, rootY, rootHinge, rootTrail, rootHalf * 0.45]),
      paint,
    );
    // Root fairing: a wall from the wing's lower skin down into the body side, closed under the
    // leading edge and run out aft of the trailing edge onto the boom. `under` is the root
    // section's lower skin as `wing` draws it (fixed chord, then the flap chord), on the wing's
    // slope; the wall is split at the body's ring stations so its foot follows the skin.
    const chord = rootLead - rootHinge,
      flapChord = rootHinge - rootTrail,
      under = [
        [rootLead, 0],
        [rootLead - chord * 0.25, -0.65],
        [rootHinge + chord * 0.25, -0.36],
        [rootHinge, 0],
        [rootHinge - flapChord * 0.25, -0.65 * 0.45],
        [rootTrail + flapChord * 0.25, -0.36 * 0.45],
        [rootTrail, 0],
      ].map(([z, f]) => [z, rootY + f * rootHalf + 0.13 * (z - 1.62)]),
      foot = (z) => bodyY(z, rootX) - 0.03,
      wall = [];
    for (let i = 0; i < under.length - 1; i++) {
      const [za, ya] = under[i],
        [zb, yb] = under[i + 1];
      for (const z of [za, ...rings.map((r) => r.z).filter((q) => q < za && q > zb)])
        wall.push([z, ya + ((yb - ya) * (za - z)) / (za - zb)]);
    }
    wall.push(under.at(-1));
    for (let i = 0; i < wall.length - 1; i++) {
      const [za, ya] = wall[i],
        [zb, yb] = wall[i + 1];
      quad(
        d,
        [side * rootX, ya, za],
        [side * rootX, yb, zb],
        [side * rootX, foot(zb), zb],
        [side * rootX, foot(za), za],
        paint,
        [side, 0, 0],
      );
    }
    sheet(
      d,
      [
        [side * rootX, under[0][1], rootLead],
        [side * rootX, foot(rootLead), rootLead],
        [side * (bodyHalfWidth(rootLead, under[0][1]) - 0.03), under[0][1], rootLead],
      ],
      paint,
      [0, 0, 1],
    );
    const trailY = under.at(-1)[1],
      runoutZ = rootTrail - 0.85,
      runoutY = (trailY + foot(rootTrail)) / 2 - 0.05,
      runout = [side * (bodyHalfWidth(runoutZ, runoutY) - 0.03), runoutY, runoutZ],
      trailOut = [side * rootX, trailY, rootTrail];
    sheet(d, [trailOut, [side * rootX, foot(rootTrail), rootTrail], runout], paint, [
      side,
      0,
      -0.3,
    ]);
    sheet(
      d,
      [trailOut, runout, [side * (bodyHalfWidth(rootTrail, trailY) - 0.03), trailY, rootTrail]],
      paint,
      [0, 1, 0],
    );
    for (const [j, a, b, source] of [
      [0, 0, 2, 'flapPosition'],
      [1, 2, 4, 'rollInput'],
    ]) {
      const part = ws
        .slice(a, b + 1)
        .map(([x, y, l, t, h]) => [side * x, y, l + (t - l) * 0.72, t, h * 0.45]);
      hinge(
        root,
        `AV8-${j ? 'aileron' : 'flap'}-${side}`,
        part,
        paint,
        bindings,
        source,
        j ? -0.3 : -side * 0.65,
        true,
      );
    }
    for (let i = 0; i < ws.length - 1; i++) {
      const a = ws[i],
        b = ws[i + 1];
      // Panel lines along the upper skin's two ridges, a quarter and three quarters of the way
      // back on the fixed chord, where `wing` puts the full and 0.52 section heights. They were
      // drawn at the full height between the ridges, so they hovered 2-8 cm above the skin.
      for (const [f, height] of [
        [0.18, 1],
        [0.54, 0.52],
      ]) {
        const za = a[2] + (a[3] - a[2]) * f,
          zb = b[2] + (b[3] - b[2]) * f;
        d.rod(
          [side * a[0], a[1] + a[4] * height + 0.002 + 0.13 * (za - 1.62), za],
          [side * b[0], b[1] + b[4] * height + 0.002 + 0.13 * (zb - 1.62), zb],
          0.002,
          dark,
        );
      }
    }
    // LERX upper shoulder, with the intake opening kept clear. Its root runs in just under the
    // canopy shoulder's skin and on under the spine (it used to end 0.48 m out, clear of both),
    // and its trailing edge ends 3 cm inside the wing's leading edge (it stood 2-6 cm above it,
    // a slit of sky from ahead and below).
    wing(
      d,
      [
        [0, 2.777, 2.5, 1.59, 0.06],
        [side * 0.14, 2.777, 2.56, 1.59, 0.06],
        [side * 0.3, 2.777, 3.0, 1.59, 0.06],
        [side * 0.36, 2.777, 3.2, 1.59, 0.06],
        [side * 0.48, 2.77, 3.3, 1.584, 0.06],
        [side * 0.92, 2.672, 3.2, 1.502, 0.06],
        [side * 1.18, 2.613, 2.64, 1.454, 0.05],
      ],
      upper,
    );
    // The stabilator root rides down with the drooping tail; the hinge follows its stations.
    const tails = [
      [side * 0.22, 2.02, -4.5, -6.24, 0.07],
      [side * 1.96, 1.48, -6.08, -6.72, 0.05],
      [side * 2.123, 1.43, -6.28, -6.76, 0.03],
    ].map(([x, y, a, b, h]) => [x, y + tailDrop(-5.4), a, b, h]);
    hinge(root, `AV8-stabilator-${side}`, tails, paint, bindings, 'pitchInput', side * 0.3);
    // Clean underside lift-improvement strakes, without optional gun pods or stores: thin fences
    // on the belly's lower corners where the pods would mount, from behind the nose-gear bay to
    // just ahead of the main wheels (side and underside photographs), canted a little outboard
    // and rooted inside the skin. They used to be flat plates 4.4 m long, running past the main
    // gear to the speed brake and hanging 0.1-0.2 m clear of the belly. [z, y] outline; the
    // faces' x and the fence's half thickness depend on height alone, so each face is flat.
    const strakeRoot = (z) => bodyY(z, 0.4, true) + 0.05,
      strake = [
        [2.1, strakeRoot(2.1)],
        [-0.25, strakeRoot(-0.25)],
        [-0.15, 0.82],
        [1.55, 0.97],
      ],
      strakeFace = (out) =>
        strake.map(([z, y]) => [
          side * (0.4 + 0.14 * (1.3 - y) + out * (0.016 - 0.018 * (1.3 - y))),
          y,
          z,
        ]),
      strakeOuter = strakeFace(1),
      strakeInner = strakeFace(-1),
      strakeMid = [0, 1].map((n) => strake.reduce((sum, p) => sum + p[n] / strake.length, 0));
    sheet(d, strakeOuter, paint, [side, 0, 0]);
    sheet(d, strakeInner, paint, [-side, 0, 0]);
    for (let i = 1; i < strake.length; i++) {
      const j = (i + 1) % strake.length;
      quad(d, strakeOuter[i], strakeOuter[j], strakeInner[j], strakeInner[i], paint, [
        0,
        (strake[i][1] + strake[j][1]) / 2 - strakeMid[1],
        (strake[i][0] + strake[j][0]) / 2 - strakeMid[0],
      ]);
    }
    // Operator titles (MARINES, ARMADA, MARINA) are livery markings, not geometry.
    d.text('RESCUE', [side * 0.43, 2.3, 4.4], 0.065, (side * Math.PI) / 2, dark);
    for (const z of [4.3, 4.9]) d.box([0.009, 0.03, 0.29], [side * 0.4, 1.91, z], dark);
    d.add(
      new T.SphereGeometry(0.025, 8, 4),
      mat(`AV8-nav-${side}`, side === 1 ? '#b93939' : '#3d986f', {
        emissive: side === 1 ? '#641b1b' : '#1b5c38',
      }),
      [side * 4.62, 1.54, -1.7],
    );
  }
  // Single fin, with finite-thickness surfaces and a separately hinged rudder. A low dorsal
  // fillet runs into a leading edge swept about 50 deg (3-view), and the tip stays at 3.55 m
  // while the root follows the drooping tail, so the fin stands taller above the body.
  // The fillet rises out of the spine and the fin's foot follows the crown 3 cm inside it. As
  // one straight edge from nose to stern the foot stood 1-10 cm above the spine under the fillet.
  const spine = (z) => bodyRing(z)[0][1] - 0.03,
    fin = [
      [0, spine(-3.55), -3.55],
      [0, 2.31 + tailDrop(-4.85), -4.85],
      [0, 2.56 + tailDrop(-5.15), -5.15],
      [0, 3.47, -6.42],
      [0, 3.55, -6.6],
      [0, 3.55, -6.91],
      [0, 2.03 + tailDrop(-6.57), -6.57],
      ...[-6, -5.41, -4.6, -3.62].map((z) => [0, spine(z), z]),
    ];
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map((p) => [side * 0.045, p[1], p[2]]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(
      d,
      [-0.045, a[1], a[2]],
      [0.045, a[1], a[2]],
      [0.045, b[1], b[2]],
      [-0.045, b[1], b[2]],
      paint,
      [0, a[1] - 2, a[2] + 5],
    );
  }
  const rudder = group(root, 'AV8-rudder', [0, 2.05, -6.58]),
    rd = detailKit(rudder, rudder.name);
  for (const side of [-1, 1])
    sheet(
      rd,
      [
        [side * 0.036, 0, 0],
        [side * 0.036, 1.5, -0.33],
        [side * 0.036, 1.48, -0.48],
        [side * 0.036, 0, -0.18],
      ],
      upper,
      [side, 0, 0],
    );
  rd.rod([0, 0, -0.17], [0, 1.48, -0.47], 0.025, upper);
  rd.finish();
  bindings.push({
    node: rudder.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.38,
  });
  // Bicycle gear: single nose wheel, paired main wheels and two wing outriggers.
  for (const [name, x, z, r] of [
    ['nose', 0, 2.65, 0.35],
    ['main', 0, -0.831, 0.365],
    ['left', 2.591, -1.517, 0.18],
    ['right', -2.591, -1.517, 0.18],
  ]) {
    const g = group(root, `AV8-gear-${name}`),
      gd = detailKit(g, g.name),
      h = x === 0 ? 1.32 : 1.74;
    gd.rod([x, h, z + 0.19], [x, r, z], x === 0 ? 0.05 : 0.029, metal);
    gd.rod([x, h - 0.15, z + 0.48], [x, r + 0.13, z], 0.024, metal);
    // The twin main wheels ride one axle through the leg (they stood 7 cm either side of it).
    if (name === 'main') gd.rod([x - 0.21, r, z], [x + 0.21, r, z], 0.035, metal);
    for (const dx of name === 'main' ? [-0.21, 0.21] : [0]) {
      gd.add(new T.CylinderGeometry(r, r, 0.17, 24).rotateZ(Math.PI / 2), rubber, [x + dx, r, z]);
      for (const side of [-1, 1])
        gd.add(new T.CylinderGeometry(r * 0.55, r * 0.55, 0.018, 20).rotateZ(Math.PI / 2), metal, [
          x + dx + side * 0.09,
          r,
          z,
        ]);
    }
    // The outrigger pod is let 1 cm into the wing's lower skin and each door runs up into what
    // it hangs from, the pod or the belly. The pods hung 3 cm under the wing and the doors
    // stood 4-10 cm clear of everything.
    if (x !== 0) {
      ellipsoid(d, [x, 1.8, z + 0.2], [0.13, 0.14, 0.64], paint, 16);
      gd.box([0.025, 0.67, 0.23], [x + 0.1, 1.425, z + 0.06], paint);
    } else gd.box([0.025, 0.6, 0.55], [0.2, 1.025, z + 0.12], paint);
    gd.finish();
    bindings.push(
      { node: g.name, source: 'gear', property: 'position', axis: 'y', scale: -0.9, offset: 0.9 },
      { node: g.name, source: 'gearExposed', property: 'visible', scale: 1, missing: 'hide' },
    );
  }
  // Rounded tail-cone bullet (pitch/yaw reaction-control housing) closing the boom.
  ellipsoid(d, [0, 1.75 + tailDrop(-7.2), -7.2], [0.15, 0.17, 0.12], paint, 16);
  // Spine vents and access lines are geometric, not photograph textures. Each vent is let into
  // the crown at its own station; at one height the aft ones stood clear of the falling spine.
  for (let j = 0; j < 7; j++) {
    const z = -3.6 - j * 0.07;
    d.box([0.29, 0.012, 0.035], [0, bodyRing(z)[0][1] - 0.003, z], dark);
  }
  // Blade antennas stand 0.2 m out of the spine, their feet inside its skin. They were set at
  // fixed heights: the aft one hung 0.2 m above the drooped boom, the forward one was half buried.
  for (const z of [-0.3, -3.5]) {
    const crown = (q) => bodyRing(q)[0][1];
    sheet(
      d,
      [
        [0, crown(z) - 0.03, z],
        [0, crown(z) + 0.2, z - 0.04],
        [0, crown(z) + 0.15, z - 0.22],
        [0, crown(z - 0.28) - 0.03, z - 0.28],
      ],
      upper,
      [1, 0, 0],
    );
  }
  d.finish();
  const {
    stations: controlStations,
    hud,
    ...interior
  } = av8Cockpit(root, { metal, glass }, canopy);
  cleanGeometry(root);
  return {
    root,
    frame: { ...av8Frame(), controlStations },
    enginePoints: [{ id: 'engine-1', position: [0, 1.68, -1.94] }],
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

function av8Cockpit(root, m, canopy) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'AV8-cabin'),
    ins = instrumentGeometry(cabin, 'AV8', { style: 'military' }),
    { bindings, derived, black } = ins,
    // Dark gull grey structure under black sub-panels (AV-8B+ photographs: Flickr 1346172320,
    // Spanish Navy BUNO 165033, and 6761992205).
    panel = mat('AV8-panel', '#5d6469', { side: T.DoubleSide }),
    wall = mat('AV8-wall', '#596065', { roughness: 0.85, side: T.DoubleSide }),
    floorGrey = mat('AV8-floor', '#3b4145', { roughness: 0.9, side: T.DoubleSide }),
    cowl = mat('AV8-coaming', '#24282a', { roughness: 0.95, side: T.DoubleSide }),
    green = mat('AV8-display', '#79d38d', { emissive: '#295e37', emissiveIntensity: 0.7 }),
    P = partPalette();
  root.userData.cabinLining = {
    frame: '#2a2e31',
    ceiling: '#2a2e31',
    wall: '#596065',
    floor: '#3b4145',
  };
  const sources = Object.fromEntries(
    [
      'airspeed',
      'pitch',
      'roll',
      'yaw',
      'verticalSpeed',
      'angleOfAttack',
      'gearPosition',
      'flapPosition',
      'thrustVectorPosition',
    ].map((k) => [
      { airspeed: 'trueAirspeed', gearPosition: 'gear', thrustVectorPosition: 'thrustVector' }[k] ??
        k,
      { component: 'aircraftState', path: [k] },
    ]),
  );
  sources.altitude = { component: 'transform', path: ['pos', 1] };
  sources.engine1 = { component: 'aircraftState', path: ['engines', 'engine-1', 'rpm'] };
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
    headingDegrees: { op: 'multiply', args: ['trueHeading', 180 / Math.PI] },
    aoaDegrees: { op: 'multiply', args: ['angleOfAttack', 180 / Math.PI] },
    nozzleDegrees: { op: 'multiply', args: ['thrustVector', 90] },
    rpmPercent: { op: 'multiply', args: ['engine1', 100] },
    gearExposed: { op: 'greater', args: ['gear', 0.02] },
    gearDown: { op: 'greater', args: ['gear', 0.999] },
  });
  // FO-1 crop coordinates, uniform estimated panel width. Absolute panel dimensions
  // are not provided by this foldout; see the stated limitation in its review.
  const k = 0.00094,
    z = 4.65,
    deck = 2.2,
    floor = 1.93,
    at = (u, v, dz = 0) => [(535 - u) * k, 2.4 + (400 - v) * k, z + dz],
    /** A black unit bolted to the panel, given in foldout units. */
    unit = (name, u, v, w, h, options, dz = -0.001) =>
      controlPanel(cabin, `AV8-${name}`, {
        at: at(u, v, dz),
        rotation: [0, 0, 0],
        size: [w * k, h * k],
        look: CONSOLE,
        legend: 3,
        ...options,
      });
  // The panel fills the cabin from wall to wall; its top is one smooth arch under the coaming.
  const arch = [
    [0.428, 2.575],
    [0.412, 2.624],
    [0.38, 2.672],
    [0.335, 2.71],
    [0.275, 2.738],
    [0.2, 2.757],
    [0.1, 2.768],
    [0, 2.771],
  ];
  const rim = [
    ...arch,
    ...arch
      .slice(0, -1)
      .map(([x, y]) => [-x, y])
      .reverse(),
  ];
  sheet(
    d,
    [
      [0.432, 2.272],
      ...rim,
      [-0.432, 2.272],
      [-0.108, 2.272],
      [-0.108, floor],
      [0.108, floor],
      [0.108, 2.272],
    ].map(([x, y]) => [x, y, z]),
    panel,
    [0, 0, -1],
  );
  hood(d, {
    edge: rim,
    z,
    over: 0.075,
    thick: 0.026,
    front: rim.map(([x, y]) => [x * 0.8, y - 0.012, z + 0.26]),
    material: cowl,
  });
  // Two color multipurpose displays, twenty keys round each and a rocker at every corner: the
  // moving map on the right, the APG-65 radar on the left.
  const display = (name, u, v, page) =>
    glassScreen(cabin, `AV8-${name}`, {
      at: at(u, v, -0.014),
      size: [0.127, 0.127],
      page,
      style: 'fighter',
      engine: 'fighter',
      bezel: {
        around: { left: 0.039, right: 0.039, top: 0.04, bottom: 0.04 },
        depth: 0.022,
        colour: '#22272a',
        keyColour: '#7a8286',
        keys: { left: 5, right: 5, top: 5, bottom: 5 },
        buttons: [-1, 1].flatMap((a) => [-1, 1].map((b) => [a * 0.084, b * 0.085, 0.013, 0.02])),
      },
    });
  display('MPCD-right', 783, 262, 'hsd');
  display('MPCD-left', 287, 262, 'radar');
  // Standby instruments, low in the middle.
  ins.attitude('standby', at(570, 389, -0.004), 0.037);
  ins.dial(
    'speed',
    at(468, 412, -0.004),
    0.037,
    'knots',
    [
      [0, 0],
      [100, 0.75],
      [200, 1.7],
      [300, 2.65],
      [400, 3.6],
      [600, 5.5],
    ],
    [0, 100, 200, 300, 400, 600],
    'TAS',
    { tickLabels: { 0: 0, 100: 1, 200: 2, 300: 3, 400: 4, 600: 6 }, minorStep: 20 },
  );
  ins.altimeter('altimeter', at(570, 485, -0.004), 0.037, 'feet');
  ins.dial(
    'AOA',
    at(468, 499, -0.004),
    0.034,
    'aoaDegrees',
    [
      [-10, -2.2],
      [0, -0.9],
      [30, 2.4],
    ],
    [-10, 0, 10, 20, 30],
    'AOA',
    { minorStep: 2, bands: [[10, 13, '#4fae62']] },
  );
  ins.dial(
    'vertical-speed',
    at(668, 462, -0.004),
    0.036,
    'verticalFpm',
    [
      [-6000, -1.5 * Math.PI + 0.3],
      [0, -Math.PI / 2],
      [6000, Math.PI / 2 - 0.3],
    ],
    [-6000, -4000, -2000, 0, 2000, 4000, 6000],
    'FPM',
    { tickLabels: { '-6000': 6, '-4000': 4, '-2000': 2, 0: 0, 2000: 2, 4000: 4, 6000: 6 } },
  );
  // The up-front control under the head-up display: its scratchpad and keypad, the five option
  // windows beside it and the HUD controls below, one block standing proud of the panel.
  d.box([0.176, 0.19, 0.05], at(535, 121, -0.022), black);
  unit(
    'UFC',
    535,
    121,
    186,
    200,
    {
      legend: 3.6,
      rows: [
        { row: 'w:251.600', h: 0.85 },
        'b:1 b:2 b:3 k:BRT',
        'b:4 b:5 b:6 k:VOL',
        'b:7 b:8 b:9 b:ALT',
        'b:CLR b:0 b:ENT b:ON',
        { row: 'b:TMR b:TCN b:AWL b:WOF b:BCN', h: 0.9 },
      ],
    },
    -0.047,
  );
  unit(
    'ODU',
    418,
    121,
    32,
    170,
    { screws: false, rows: ['w:TCN', 'w:AWL', 'w:WYPT', 'w:RAD', 'w:DSPL'] },
    -0.02,
  );
  unit(
    'HUD-control',
    535,
    268,
    190,
    48,
    {
      rows: ['k:BRT t:NORM k:ATT k:VIDEO t:ALT k:CONT'],
    },
    -0.004,
  );
  // Engine display panel at the upper right: core speed and nozzle angle live, the rest reading
  // what they show at a cruise setting.
  unit('engine', 758, 100, 168, 94, {
    title: 'ENGINE',
    draw: () =>
      [
        [18, -20, 'RPM', ''],
        [18, 4, 'JPT', '512'],
        [18, 28, 'DUCT', '46'],
        [56, -20, 'FF', '74'],
        [56, 4, 'STAB', '2'],
        [56, 28, 'H2O', '50'],
      ]
        .map(
          ([x, y, label, value]) =>
            artBox(x, y, 32, 12, '#070a09', 'stroke="#0a0c0d" stroke-width="1"') +
            artText(value, x + 2, y, 7.5, { fill: '#7fe08e' }) +
            artText(label, x, y - 9.4, 3.4),
        )
        .join('') + artText('NOZZLE', -44, 36, 3.8),
  });
  ins.readout('rpm', at(777, 79, -0.0062), 'rpmPercent', 3, 0.0085, green, false, true);
  ins.dial(
    'nozzle-indicator',
    at(711, 102, -0.007),
    0.027,
    'nozzleDegrees',
    [
      [0, -Math.PI / 2],
      [120, Math.PI / 2 + 0.52],
    ],
    [0, 30, 60, 90, 120],
    '',
    { minorStep: 10, numeralHeight: 0.2 },
  );
  // Threat and caution captions over the left display, and the master-arm strip beside it.
  unit('captions', 290, 104, 188, 40, {
    screws: false,
    rows: ['t:DAY c:CAUTION/yellow c:SAM c:AAA c:LAW k:BRT'],
  });
  unit('master-mode', 149, 262, 38, 184, {
    screws: false,
    rows: ['b:NAV/grey b:VSTL/grey b:A/G/grey', 'h/yellow', 't:ARM'].flatMap((row) =>
      row.split(' ').map((token) => token.replace('A/G/grey', 'AG/grey')),
    ),
  });
  warningScope(cabin, 'AV8-RWR', at(929, 270, -0.006), 0.031);
  // Armament control panel under the left display and the fuel panel under the right one.
  unit('armament', 283, 462, 270, 104, {
    rows: [
      { row: 'w:CCIP w:N w:2 w:1 w:60 k:MODE', h: 0.8 },
      { row: 't:1 t:2 t:3 t:4 t:5 t:6 t:7', h: 1 },
      { row: 'b/red b/grey b/grey b/grey b/grey b/grey b/grey b/grey', h: 0.7 },
    ],
  });
  unit('fuel', 832, 462, 220, 104, {
    title: 'FUEL',
    rows: [
      { row: 'w:7.6 w:3.8 w:3.8', h: 0.9 },
      { row: 'K:TOTAL w:2.0 k:BINGO', h: 1.1 },
    ],
  });
  // The centre pedestal (NATOPS FO-2, AV-8B 163853 and up): FLIR switch and miscellaneous
  // switches, the bureau number plate, circuit breakers below.
  unit('pedestal', 535, 655, 206, 224, {
    rows: [
      { row: 't:FLIR t:VRS t:MPCD c:164549/#c9cdc8', h: 1 },
      { row: 'K:INS t:DMT t:DP', h: 1.2 },
      { row: 'x t:PRB_HT t:MC', h: 1 },
    ],
  });
  unit('pedestal-breakers', 535, 820, 206, 96, { draw: breakers(7, 3, 24) });

  // Dual combiner (two plates read as one glass with a seam) on black X-braced truss brackets
  // either side of the UFC (DVIDS video 917914 from the canopy rail). NATOPS gives the field as
  // 22° from 5° above the boresight down to the over-nose line at -17°. Leave a margin
  // around that field inside the roughly square, flat-topped glass with chamfered corners. The
  // client draws the symbology (visual.hud).
  const hud = [
    [392, -61],
    [392, -300],
    [429, -335],
    [641, -335],
    [678, -300],
    [678, -61],
  ].map((p) => at(...p, -0.09));
  sheet(d, hud, m.glass, [0, 0, -1]);
  outline(d, hud, 0.004, black);
  const hudOutline = [d.root, hud];
  // The upper plate's lower edge.
  d.rod(at(394, -221, -0.092), at(676, -221, -0.092), 0.0012, black);
  for (const side of [-1, 1]) {
    const inner = 535 + side * 148,
      outer = 535 + side * 166;
    d.rod(at(inner, 4, -0.09), at(inner, -250, -0.09), 0.0045, black);
    d.rod(at(outer, 4, -0.09), at(outer, -250, -0.09), 0.0045, black);
    for (let v = 4; v > -250; v -= 64) {
      const next = Math.max(-250, v - 64);
      d.rod(at(inner, v, -0.09), at(outer, next, -0.09), 0.0035, black);
      d.rod(at(outer, v, -0.09), at(inner, next, -0.09), 0.0035, black);
    }
  }
  // The projector under the glass, between the brackets.
  d.box([0.28, 0.06, 0.12], at(535, -20, -0.03), cowl);

  // The tub: grey walls under a black sill that follows the canopy rail, consoles and floor.
  const rails = canopy
      .filter(([zz]) => zz < 5 && zz > 3)
      .map(([zz, w, y]) => [zz, w - 0.014, y + 0.004])
      .reverse(),
    ahead = [4.8, 0.386, 2.61],
    aft = 3;
  rails.unshift([aft, 0.3, 2.95]);
  rails.push(ahead);
  const {
    trim: sills,
    ledgeAt,
    wallAt,
  } = fighterCell(cabin, d, {
    rails,
    floor,
    deck,
    outer: 0.426,
    foot: 0.385,
    inner: 0.244,
    z: { aft, seat: 3.32, console: 4.36, front: 4.78 },
    ledge: {
      wide: (zz) => 0.06 - 0.05 * Math.max(0, Math.min(1, (zz - 4.25) / 0.36)),
      drop: 0.024,
      lip: 0.03,
    },
    paint: { wall, sill: cowl, deck: panel, floor: floorGrey, bulkhead: wall },
  });
  for (const s of [-1, 1]) {
    for (const zz of [3.5, 3.95, 4.4]) {
      const [x, y, z] = ledgeAt(s, zz, 0.034);
      // Set into the ledge: it rises forward, and the lugs stay clear of the eye line.
      sillLug(sills, [x, y - 0.006, z], m.metal, black, 0.85);
    }
  }
  sills.finish();
  // The shelf behind the headrest, under the narrow tail of the canopy.
  quad(
    d,
    [0.3, 2.94, aft],
    [0.03, 2.95, 2.62],
    [-0.03, 2.95, 2.62],
    [-0.3, 2.94, aft],
    cowl,
    [0, 1, 0],
  );
  // On the walls: the LANDING and TAKEOFF checklist plates (lettered as in the GR9 cockpit
  // photograph, Crown copyright OGL, Commons 45151641: the same Harrier II cockpit family), the
  // seat-adjust and exterior-light switches, circuit breakers and the DECS box.
  const checklist = (title, lines) => ({
    size: [0.08, 0.074],
    look: CONSOLE,
    title,
    draw: () =>
      lines.map((line, i) => artText(line, 0, -20 + i * (52 / lines.length), 4.2)).join(''),
  });
  for (const [name, s, zz, y, options] of [
    [
      'landing',
      1,
      4.46,
      2.44,
      checklist('LANDING', ['GEAR', 'FLAPS', 'FUEL', 'BRAKES', 'STO', 'DUCTS', 'CAUT LTS']),
    ],
    [
      'takeoff',
      -1,
      4.46,
      2.44,
      checklist('TAKEOFF', ['FUEL', 'FLAPS', 'STO', 'TRIMS', 'DUCTS', 'CAUT LTS']),
    ],
    [
      'seat',
      1,
      3.98,
      2.4,
      { size: [0.2, 0.09], look: CONSOLE, rows: ['t:SEAT_ADJ t:EXT_LT t:H2O'] },
    ],
    ['cover-left', 1, 4.14, 2.58, { size: [0.36, 0.11], look: GULL }],
    ['cover-right', -1, 4.14, 2.58, { size: [0.36, 0.11], look: GULL }],
    ['cover-aft', 1, 3.66, 2.56, { size: [0.46, 0.16], look: GULL }],
    ['map-case', -1, 3.66, 2.6, { size: [0.4, 0.13], look: CONSOLE, title: 'MAPS AND DATA' }],
    ['breakers', -1, 3.52, 2.42, { size: [0.24, 0.14], look: GULL, draw: breakers(9, 5, 23) }],
  ])
    wallPanel(cabin, `AV8-wall-${name}`, s, wallAt(s, zz, y), options);
  // The sloping panels ahead of the consoles. Left: emergency jettison, flaps, landing gear and
  // antiskid (AV-8B+ photograph, Flickr 1346172320). Right: caution lights, brake and hydraulic
  // pressure.
  const tilt = Math.atan2(0.27, 0.075),
    slope = (s, u, v, out = 0) => [
      s * 0.334 + u,
      2.2375 + v * Math.cos(tilt) + out * Math.sin(tilt),
      4.495 + v * Math.sin(tilt) - out * Math.cos(tilt),
    ];
  for (const s of [-1, 1]) {
    const mount = group(cabin, `AV8-slope-${s}`, slope(s, 0, 0));
    mount.rotation.x = tilt;
    controlPanel(mount, `AV8-slope-face-${s}`, {
      rotation: [0, 0, 0],
      size: [0.178, 0.278],
      look: CONSOLE,
      rows:
        s > 0
          ? [
              { row: 'h:EMER_JETT/yellow x x', h: 1.2 },
              { row: 'x x t:ANTISKID', h: 1 },
              { row: 'x:LDG_GEAR x x', h: 0.5 },
              { row: 'x x t:L/R_TRIM', h: 1.3 },
            ]
          : [
              ...[
                ['L FUEL', 'R FUEL', 'OIL'],
                ['HYD 1', 'HYD 2', 'JPT'],
                ['GEN', 'APU GEN', 'STBY TR'],
                ['FLAPS 1', 'FLAPS 2', 'NWS'],
                ['OXY', 'CW NOGO', 'ANTISKD'],
              ].map((words) => ({
                row: words.map((w) => `c:${w.replaceAll(' ', '_')}`).join(' '),
                h: 0.5,
              })),
              { row: 'x x', h: 1.9 },
            ],
    });
    const small = instrumentGeometry(mount, `AV8-slope${s > 0 ? 'L' : 'R'}`, { style: 'military' });
    if (s > 0)
      small.dial(
        'flap-indicator',
        [0.05, -0.094, -0.0055],
        0.026,
        'flapPosition',
        [
          [0, -2],
          [1, 2],
        ],
        [0, 0.4, 0.8],
        'FLAPS',
        { minorStep: 0.1, tickLabels: { 0: 0, 0.4: 25, 0.8: 50 } },
      );
    else
      for (const [label, x, top, reading] of [
        ['BRAKE', 0.044, 4, 3],
        ['HYD', -0.044, 4, 3],
      ])
        small.dial(
          label,
          [x, -0.085, -0.0055],
          0.03,
          'engine1',
          [
            [0, -2.3],
            [top, 2.3],
          ],
          [0, 1, 2, 3, 4],
          label,
          {
            reads: [
              [0, 0.4],
              [0.3, reading],
              [1, reading],
            ],
          },
        );
    bindings.push(...small.bindings);
    Object.assign(derived, small.derived);
    // The structure under it, to the wall outboard and the panel ahead.
    quad(
      d,
      [s * 0.244, ...slope(s, 0, -0.142, -0.002).slice(1)],
      [s * 0.244, ...slope(s, 0, 0.165, -0.002).slice(1)],
      [s * 0.428, ...slope(s, 0, 0.165, -0.002).slice(1)],
      [s * 0.428, ...slope(s, 0, -0.142, -0.002).slice(1)],
      panel,
      [0, 1, -0.2],
    );
    sheet(
      d,
      [
        [s * 0.244, floor, 4.36],
        [s * 0.244, deck, 4.36],
        [s * 0.244, 2.282, z],
        [s * 0.244, floor, z],
      ],
      panel,
      [-s, 0, 0],
    );
  }
  // The gear handle out of its gate, a large light grey wheel-shaped knob on its stem, and the
  // three green lamps over it.
  const gate = group(cabin, 'AV8-gear-gate', slope(1, 0.05, -0.012, 0.005));
  gate.rotation.x = tilt;
  const gearLever = group(gate, 'AV8-gear-lever', [0, 0, -0.03]),
    gld = detailKit(gearLever, gearLever.name);
  gld.add(
    place(new T.CylinderGeometry(0.0045, 0.0045, 0.034, 12), [0, 0, 0.016], [Math.PI / 2, 0, 0]),
    m.metal,
  );
  gearHandleGeometry(gld, { style: 'jet', scale: 0.8, lamp: false, knobColor: P.white });
  gld.finish();
  bindings.push({
    node: gearLever.name,
    source: 'gear',
    property: 'rotation',
    axis: 'x',
    scale: -0.7,
    offset: 0.35,
  });
  const lamps = group(cabin, 'AV8-gear-lamps', slope(1, 0, 0.03, 0.006)),
    ld = detailKit(lamps, lamps.name);
  lamps.rotation.x = tilt;
  for (const [x, y] of [
    [0, 0.01],
    [0.013, -0.004],
    [-0.013, -0.004],
  ])
    ld.box([0.008, 0.008, 0.002], [x, y, 0], green);
  ld.finish();
  bindings.push({
    node: lamps.name,
    source: 'gearDown',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });

  // Side consoles, laid out from the AV-8B NATOPS cockpit foldout (A1-AV8BB-NFM-000, FO-2: AV-8B
  // 163853 and up) and its Figure 2-6 throttle nozzle quadrant, checked against the DCS AV-8B N/A
  // cockpit (RAZBAM pocket guide; Chuck's guide). Left, fore to aft: SAAHS, the throttle nozzle
  // quadrant, fuel, exterior lights and pilot services. Right: electrical, V/UHF radio set
  // control, ACNIP, interior lights, ECS, the air vent and the NVG and video recorder stowage.
  // Spacing follows the foldout, anchored on the throttle and nozzle lever pivots.
  const bank = (s, list) =>
    consolePanels(
      cabin,
      `AV8-console-${s > 0 ? 'left' : 'right'}`,
      { x: s * 0.334, y: deck, front: 4.352, width: 0.178, look: CONSOLE },
      list,
    );
  bank(1, [
    [0.082, { rows: ['t:Q_FEEL t:ALT_HOLD t:AFC', 't:YAW t:ROLL t:PITCH'] }],
    [
      0.266,
      {
        // The throttle's slot is outboard, the raised nozzle quadrant inboard, and down the
        // middle the JPTL, engine monitor, rudder trim and guarded manual fuel switches.
        rows: [
          { row: 'x t:JPTL x', h: 1 },
          { row: 'x b:EMS/grey x', h: 0.8 },
          { row: 'x t:TRIM x', h: 1 },
          { row: 'x h:MAN_FUEL/yellow x', h: 1.1 },
        ],
        draw: () =>
          artBox(-46, -4, 12, 224, '#08090a', 'rx="4"') +
          ['MAX', 'MIL', 'IDLE', 'OFF']
            .map(
              (word, i) =>
                artLine([-56, -96 + i * 62], [-53, -96 + i * 62], 0.9, CONSOLE.ink) +
                artText(word, -66, -96 + i * 62, 3.6),
            )
            .join(''),
      },
    ],
    [0.108, { title: 'FUEL', rows: ['K:PROP t:PUMP_L t:PUMP_R', 't:A/R t:DUMP_L t:DUMP_R'] }],
    [0.07, { rows: ['k:FORM t:POS t:COLL t:AUX'] }],
    [0.21, { title: 'PILOT SERVICES', rows: ['t:OXY t:H2O o', 't:LIDS o x', 't:RPM t:EFC o'] }],
    [0.24, { look: GULL, rows: ['x'] }],
  ]);
  bank(-1, [
    [0.11, { title: 'ELEC', rows: ['d:BATT t:DC_TEST x', 't:APU t:START t:GEN t:BATT'] }],
    [0.08, { rows: ['k:CHAN w:251.000 k:VOL'] }],
    [
      0.185,
      {
        title: 'ACNIP',
        rows: ['w:KY t:MODE t:KY t', 'k:CODE k:MODE t:ZERO t:RVI', 'k:VOL t:MIC t:IFF t'],
      },
    ],
    [0.14, { title: 'INTR LT', rows: ['t:COMP k:INST k:CONSL', 'x k:FLD k:WARN'] }],
    [0.14, { title: 'ECS', rows: ['K:TEMP t:EQUIP t:DFOG', 'x t:PRESS o'] }],
    [0.32, { look: GULL, title: 'NVG STOWAGE', rows: [{ row: 'x', h: 3 }, 'k:LOCK t:REC'] }],
  ]);
  {
    // The raised nozzle quadrant on the left console, over the nozzle lever's pivot, with the
    // short-takeoff stop's mushroom knob on its scale strip.
    const onBand = nozzleQuadrant(d, {
      xs: [0.256, 0.283, 0.297, 0.326],
      y: deck + 0.004,
      zc: 4.14,
      half: 0.11,
      rise: 0.024,
      strip: black,
      scale: panel,
      ticks: P.legend,
    });
    const { at: sto, angle } = onBand(Math.asin(-0.066 / 0.3), 0.31);
    d.add(
      place(
        lathe(
          [
            [0.0024, 0],
            [0.0024, 0.011],
            [0.0072, 0.0125],
            [0.0072, 0.016],
            [0.0045, 0.0185],
            [0, 0.019],
          ],
          12,
        ),
        sto,
        [angle, 0, 0],
      ),
      P.black,
    );
  }
  // The footwell's heel plates.
  for (const s of [-1, 1]) d.box([0.2, 0.006, 0.36], [s * 0.17, floor + 0.004, 4.44], cowl);
  // SJU-4-family ejection seat in olive, its yellow and black loop handle between the thighs.
  const sg = group(cabin, 'AV8-seat', [0, 2.22, 3.66]),
    sd = detailKit(sg, sg.name);
  crewSeat(sd, 'martin', {
    floor: 2.22 - floor,
    palette: {
      cushion: mat('AV8-upholstery', '#565a42', { roughness: 0.94 }),
      shell: mat('AV8-seat-shell', '#2b2f31', { roughness: 0.75 }),
      strap: mat('AV8-harness', '#8b8f7d', { roughness: 0.95 }),
    },
  });
  sd.finish();
  // Center stick: the B-8-family grip (trim, bomb release, castle switch, trigger) on a slim
  // column out of a short boot, with the stick-mounted nosewheel-steering button.
  const stick = group(cabin, 'AV8-stick', [0, floor, 4.3]),
    st = detailKit(stick, stick.name);
  stickGeometry(st, { style: 'b8', height: 0.44, rake: -0.05, shaft: 0.012, scale: 1.0 });
  st.add(
    lathe(
      [
        [0.0145, 0],
        [0.0155, 0.01],
        [0.0145, 0.02],
      ],
      14,
    ),
    P.steel,
    [0, 0.33, -0.037],
  );
  st.finish();
  bindings.push(
    { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.22 },
    { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.22 },
  );
  for (const [name, x, source, scale] of [
    ['throttle', 0.38, 'power', 0.7],
    ['nozzle-lever', 0.29, 'thrustVector', -0.9],
  ]) {
    const g = group(cabin, `AV8-${name}`, [x, deck + 0.01, 4.14]),
      dd = detailKit(g, g.name);
    // The throttle carries the HOTAS grip; the nozzle lever inboard of it is a slim stalk with a
    // ball knob, out of the raised nozzle quadrant.
    if (source === 'power') harrierThrottle(dd);
    else harrierNozzleLever(dd);
    dd.finish();
    bindings.push({
      node: g.name,
      source,
      property: 'rotation',
      axis: 'x',
      scale,
      offset: source === 'power' ? -0.35 : 0.45,
    });
  }
  for (const side of [-1, 1]) {
    const g = group(cabin, `AV8-pedal-${side}`, [side * 0.17, 2.04, 4.6]),
      dd = detailKit(g, g.name);
    harrierPedal(dd);
    dd.finish();
    bindings.push({
      node: g.name,
      source: 'yawInput',
      property: 'position',
      axis: 'z',
      scale: -side * 0.055,
    });
  }
  {
    // Parking brake lever: a flat black paddle in its detent slot just outboard of the throttle
    // (NATOPS 2.17.6.1, "outboard of the throttle"; Figure 2-6; DCS cockpit). Aft is ON.
    const brake = group(cabin, 'AV8-park-brake', [0.411, deck + 0.004, 4.205]);
    brake.userData.aircraftControl = {
      action: 'brake',
      motion: { property: 'rotation', axis: 'x', scale: -0.45 },
    };
    const bk = detailKit(brake, brake.name);
    bk.add(bar([0, -0.004, 0], [0, 0.022, 0.004], 0.0028, 10), P.steel);
    bk.add(
      place(roundedBox([0.007, 0.03, 0.026], 0.003), [0, 0.034, 0.006], [0.15, 0, 0]),
      P.black,
    );
    bk.finish();
  }
  {
    // Fuel shutoff handle on the wall aft of the left console, over the pilot services panel
    // (NATOPS FO-2 item 8; DCS cockpit): a yellow-and-black striped grip on a short arm out of
    // its pivot box, the DECS enable switch on the box. Down is ON.
    d.box([0.026, 0.07, 0.07], [0.402, 2.355, 3.6], black);
    d.add(bar([0.389, 2.382, 3.585], [0.374, 2.387, 3.586], 0.0026, 8, 0.0017), m.metal);
    const fuel = group(cabin, 'AV8-fuel-shutoff', [0.387, 2.35, 3.625]);
    fuel.userData.aircraftControl = {
      action: 'engine',
      motion: { property: 'rotation', axis: 'x', scale: 0.5, offset: -0.25 },
    };
    const fk = detailKit(fuel, fuel.name),
      ax = (zz) => -0.003 - ((zz - 0.05) / 0.068) * 0.004;
    fk.add(bar([0, 0, -0.01], [-0.003, 0, 0.05], 0.0045, 12), P.alloy);
    fk.add(bar([-0.003, 0, 0.05], [-0.007, 0, 0.118], 0.0088, 12), P.yellow);
    for (let i = 0; i < 3; i++) {
      const z0 = 0.058 + i * 0.02;
      fk.add(bar([ax(z0), 0, z0], [ax(z0 + 0.008), 0, z0 + 0.008], 0.0091, 12), P.black);
    }
    fk.add(bar([-0.007, 0, 0.118], [-0.0072, 0, 0.122], 0.004, 10), P.alloy);
    fk.finish();
  }
  d.finish();
  // Where the controls are (AV-8B NATOPS cockpit, FO-2 and Figure 2-6; AV-8B+ photographs): the
  // flap mode switch beside the gear handle, the speed brake switch on the throttle grip's
  // inboard thumb shelf and the canopy handle on the right wall. The parking brake lever and the
  // fuel shutoff handle are modelled above.
  const lock = wallAt(-1, 4.02, 2.46).at;
  const stations = [
    {
      action: 'flaps',
      style: 'toggle',
      scale: 1.15,
      at: slope(1, 0, 0.092, 0.004),
      rotation: [tilt, 0, 0],
      label: 'FLAPS',
      labelAt: [0, 0.026, -0.001],
      labelHeight: 0.0055,
    },
    {
      action: 'speedBrake',
      style: 'slider',
      parent: 'AV8-throttle',
      at: [0.356, deck + 0.142, 4.156],
      rotation: [Math.PI / 2, 0, -0.3],
    },
    {
      action: 'canopy',
      style: 'canopy',
      at: [lock[0] + 0.004, lock[1], lock[2]],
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
    hud: hudSpec(...hudOutline, { profile: 'us-gen4', field: [22, 22], round: true, center: -6 }),
  };
}
