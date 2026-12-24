/** 2016 Baron G58, TH-2453 onward equipment. Main axle origin; +Z nose, +X pilot left.
 * Manufacturer three-view and panel diagram, with exterior/cabin photographic checks.
 */
import {
  beechCabin,
  beechColours,
  beechFinish,
  beechPanel,
  beechSkin,
  sidewallPlate,
} from './beech-cabin.mjs';
import {
  bar,
  flapSelectorGeometry,
  lathe,
  leverGate,
  partPalette,
  place,
  roundedBox,
} from './cockpit-parts.mjs';
import { finishCockpit } from './cockpit-surfaces.mjs';
import { g1000Screens, g1000Sources } from './g1000-panel.mjs';
import {
  beechClimatePanel,
  beechQuadrantLever,
  beechYoke,
  gaGearSwitch,
  placedKit,
} from './ga-cabin.mjs';
import {
  archOutline,
  audioPanel,
  breakers,
  consoleBlock,
  rocker,
  rotaryKnobs,
  toggles,
  trimWheel,
  ventOutlet,
  whiskyCompass,
} from './ga-interior.mjs';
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

export const baronFrame = () => ({
  heli: false,
  fighter: false,
  large: false,
  radius: 0.625,
  cy: 1.3,
  ry: 0.76,
  cabinZ: 0.35,
  cabinWidth: 1.07,
  // Under the domed roof the headliner sits 0.19 m above the eye.
  eye: [0.28, 1.82, 0.35],
  panelZ: 1.12,
  floor: 0.75,
});
export function buildBaron(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('Baron-ivory', '#e6e6df', { side: T.DoubleSide }),
    accent = mat('Baron-navy', '#234367', { side: T.DoubleSide }),
    metal = mat('Baron-alloy', '#a7afaf', { metalness: 0.7 }),
    dark = mat('Baron-trim', '#262c31'),
    rubber = mat('Baron-tires', '#202728'),
    glass = mat('Baron-glazing', '#b2cbd0', {
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    });
  const d = detailKit(root, 'Baron-shell'),
    bindings = [],
    flaps = [],
    ailerons = [];
  // Stations follow the side-view roof/belly and independent plan-view half widths:
  // [z, half width, belly, crown, belt, dome squareness, lower roundness]. Full lower sides rise
  // to the belt (widest); above it the cabin is a superellipse dome (D55 front view) with the
  // side windows cut into that curved skin, not into a flat slab. The tail cone rounds off
  // below the belt; the cabin keeps a flat floor.
  const stations = [
    [3.25, 0.025, 1.19, 1.27],
    [2.6, 0.4, 0.87, 1.58],

    // Windscreen base; the dome stays full to the header, over the panel and glareshield.
    [1.42, 0.58, 0.59, 1.72, 1.3, 4, 0.3],
    [0.6, 0.625, 0.59, 2.14, 1.46, 2.6, 0],
    [-0.08, 0.625, 0.59, 2.12, 1.44, 2.3, 0],
    [-0.78, 0.61, 0.59, 2.02, 1.42, 2.3, 0],
    [-1.38, 0.57, 0.59, 1.91, 1.39, 2.3, 0],
    [-2.03, 0.52, 0.6, 1.8, 1.37, 2.3, 0],
    [-2.75, 0.43, 0.65, 1.73, 1.3, 2.2, 0.4],
    [-3.75, 0.3, 0.76, 1.59],
    [-4.75, 0.15, 0.94, 1.4],
    // The tail cone ends under the rudder; only the rudder reaches the overall length.
    [-5.3, 0.03, 1.18, 1.3],
  ];
  // Right-side points from the crown (0): 1-5 dome at 15-75 degrees, 6 belt, 7-10 lower side,
  // 11 keel; the left side mirrors them at index 22 - k.
  const N = 22;
  const section = ([, w, b, t, belt = b + (t - b) * 0.5, n = 2.4, round = 0.8]) => {
    const dome = [1, 2, 3, 4, 5].map((k) => {
      const a = (k * Math.PI) / 12;
      return [w * Math.pow(Math.sin(a), 2 / n), belt + (t - belt) * Math.pow(Math.cos(a), 2 / n)];
    });
    const lower = [
      [w, b + (belt - b) * 0.42],
      [w * 0.985, b + (belt - b) * 0.15],
      [w * 0.82, b + (belt - b) * 0.03],
      [w * 0.45, b - 0.012],
    ].map(([x, y], k) => {
      const a = ((k + 1) * Math.PI) / 10;
      return [
        x + (w * Math.pow(Math.cos(a), 0.8) - x) * round,
        y + (belt - (belt - b + 0.025) * Math.pow(Math.sin(a), 0.8) - y) * round,
      ];
    });
    const right = [...dome, [w, belt], ...lower];
    return [[0, t], ...right, [0, b - 0.025], ...right.reverse().map(([x, y]) => [-x, y])];
  };
  const rings = stations.map((s) => ({ z: s[0], points: section(s) }));
  const p = (i, j) => [...rings[i].points[j], rings[i].z];
  // Windscreen: crown to the 45-degree dome point, cowl ring to cabin header. The side band
  // (right-side columns k = point k to k + 1, mirrored left) is rebuilt around the windows.
  const screen = [19, 20, 21, 0, 1, 2],
    bandTop = (i) => (i === 2 ? 3 : 2),
    inBand = (i, k) => i >= 2 && i <= 6 && k >= bandTop(i) && k <= 6;
  loft(d, rings, paint, {
    skip: (i, j) =>
      i < 2 || (i === 2 && screen.includes(j)) || inBand(i, j) || inBand(i, N - 1 - j),
  });
  // The baggage nose is a rounded bullet: each section blends from the cabin's dome section
  // (exactly matching the cabin ring at the windshield) towards an ellipse.
  const noseRings = [
    [3.25, 0.025, 1.19, 1.27, 1],
    [3.18, 0.17, 1.12, 1.39, 1],
    [2.95, 0.31, 0.96, 1.49, 0.9],
    [2.6, 0.4, 0.87, 1.58, 0.72],
    [2.1, 0.51, 0.71, 1.65, 0.42],
    [1.42, 0.58, 0.59, 1.72, 0],
  ].map(([z, w, b, t, k]) => {
    const c = (t + b) / 2,
      h = (t - b) / 2;
    return {
      z,
      points: section([z, w, b, t, b + (t - b) * (0.71 / 1.13), 4, 0.3]).map(([x, y]) => {
        const a = Math.atan2((y - c) / h, x / w);
        return [x * (1 - k) + w * Math.cos(a) * k, y * (1 - k) + (c + h * Math.sin(a)) * k];
      }),
    };
  });
  loft(d, noseRings, paint, { caps: false });
  sheet(
    d,
    noseRings[0].points.map((q) => [...q, noseRings[0].z]),
    paint,
    [0, 0, 1],
  );
  // Starboard/port skin half-width of the nose at a station and height (for surface details).
  const noseX = (z, y) => {
    const i = Math.max(0, noseRings.findIndex((r, n) => n > 0 && z >= r.z) - 1),
      a = noseRings[i],
      b = noseRings[i + 1],
      f = (a.z - z) / (a.z - b.z),
      ring = a.points.map((q, j) => [
        q[0] * (1 - f) + b.points[j][0] * f,
        q[1] * (1 - f) + b.points[j][1] * f,
      ]);
    for (let j = 0; j <= 10; j++) {
      const [x0, y0] = ring[j],
        [x1, y1] = ring[j + 1];
      if ((y - y0) * (y - y1) <= 0 && y0 !== y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
    }
    return a.points[6][0];
  };
  for (const j of screen)
    quad(d, p(2, j), p(3, j), p(3, (j + 1) % N), p(2, (j + 1) % N), glass, [0, 1, 1]);
  const windscreen = [
    p(2, 19),
    ...[...screen, 3].map((j) => p(3, j)),
    ...[3, 2, 1, 0, 21, 20].map((j) => p(2, j)),
  ];
  outline(d, windscreen, 0.013, paint);
  // Skin at a station: rings interpolated in z, so windows, doors and trim follow the dome.
  const ringAt = (z) => {
    let i = rings.findIndex((r, n) => n < rings.length - 1 && z <= r.z && z >= rings[n + 1].z);
    if (i < 0) i = z > rings[0].z ? 0 : rings.length - 2;
    const a = rings[i].points,
      b = rings[i + 1].points,
      u = (z - rings[i].z) / (rings[i + 1].z - rings[i].z);
    return a.map((q, j) => [q[0] + (b[j][0] - q[0]) * u, q[1] + (b[j][1] - q[1]) * u]);
  };
  // Profile parameter v of height y: k plus the fraction from right-side point k to k + 1.
  const toV = (z, y) => {
    const q = ringAt(z);
    for (let k = 0; k <= 10; k++)
      if (y <= q[k][1] && y >= q[k + 1][1]) return k + (y - q[k][1]) / (q[k + 1][1] - q[k][1] || 1);
    return y > q[0][1] ? 0 : 11;
  };
  const onBand = (side, z, v) => {
    const q = ringAt(z),
      k = Math.min(10, Math.floor(v)),
      f = v - k;
    return [
      side * (q[k][0] + (q[k + 1][0] - q[k][0]) * f),
      q[k][1] + (q[k + 1][1] - q[k][1]) * f,
      z,
    ];
  };
  const halfWidth = (z, y) => onBand(1, z, toV(z, y))[0];
  // Side band around convex (z, v) window apertures, by vertical decomposition: between
  // consecutive breakpoints every column leaves trapezoids bounded by column lines or window
  // edges, so the skin keeps the dome's facets right up to each window frame.
  const band = (side, windows) => {
    const edges = windows.flatMap((w) => w.map((a, n) => [a, w[(n + 1) % w.length]]));
    for (let i = 2; i <= 6; i++)
      for (let k = bandTop(i); k <= 6; k++) {
        const z0 = rings[i + 1].z,
          z1 = rings[i].z,
          cuts = [z0, z1];
        for (const [[sa, va], [sb, vb]] of edges) {
          if (sa > z0 && sa < z1) cuts.push(sa);
          for (const level of [k, k + 1])
            if ((va - level) * (vb - level) < 0) {
              const s = sa + ((sb - sa) * (level - va)) / (vb - va);
              if (s > z0 && s < z1) cuts.push(s);
            }
        }
        cuts.sort((a, b) => a - b);
        for (let c = 0; c < cuts.length - 1; c++) {
          const sa = cuts[c],
            sb = cuts[c + 1],
            sm = (sa + sb) / 2;
          if (sb - sa < 1e-6) continue;
          const spans = [];
          for (const w of windows) {
            const lines = w
              .map((a, n) => [a, w[(n + 1) % w.length]])
              .filter(([[s0], [s1]]) => (s0 - sm) * (s1 - sm) < 0)
              .map(
                ([[s0, v0], [s1, v1]]) =>
                  (s) =>
                    v0 + ((v1 - v0) * (s - s0)) / (s1 - s0),
              );
            if (lines.length !== 2) continue;
            const [f, g] = lines[0](sm) < lines[1](sm) ? lines : [lines[1], lines[0]];
            if (g(sm) > k && f(sm) < k + 1) spans.push([f, g]);
          }
          spans.sort((a, b) => a[0](sm) - b[0](sm));
          const clamp = (fn) => (s) => Math.min(k + 1, Math.max(k, fn(s)));
          let low = () => k;
          for (const [f, g] of [...spans, [() => k + 1, () => k + 1]]) {
            if (f(sm) > low(sm) + 1e-9) {
              const lo = clamp(low),
                hi = clamp(f);
              quad(
                d,
                onBand(side, sa, lo(sa)),
                onBand(side, sb, lo(sb)),
                onBand(side, sb, hi(sb)),
                onBand(side, sa, hi(sa)),
                paint,
                [side, 0, 0],
              );
            }
            if (g(sm) > low(sm)) low = g;
          }
        }
      }
  };
  // A (z, v) aperture on the skin, split where it crosses columns and stations.
  const aperture = (side, w) =>
    w.flatMap(([s0, v0], n) => {
      const [s1, v1] = w[(n + 1) % w.length],
        ts = [0];
      for (let k = 1; k <= 10; k++) if ((v0 - k) * (v1 - k) < 0) ts.push((k - v0) / (v1 - v0));
      for (const r of rings) if ((s0 - r.z) * (s1 - r.z) < 0) ts.push((r.z - s0) / (s1 - s0));
      return ts
        .sort((a, b) => a - b)
        .map((t) => onBand(side, s0 + (s1 - s0) * t, v0 + (v1 - v0) * t));
    });
  // A side-view (z, y) path laid on the skin, subdivided so it follows the curvature.
  const onSkin = (side, path, closed = true, lift = 0.003) => {
    const out = [];
    for (let i = 0; i < path.length - (closed ? 0 : 1); i++) {
      const [za, ya] = path[i],
        [zb, yb] = path[(i + 1) % path.length],
        steps = Math.max(1, Math.ceil(Math.max(Math.abs(yb - ya) / 0.06, Math.abs(zb - za) / 0.3)));
      for (let k = 0; k < steps; k++) {
        const z = za + ((zb - za) * k) / steps,
          y = ya + ((yb - ya) * k) / steps;
        out.push([side * (halfWidth(z, y) + lift), y, z]);
      }
    }
    if (!closed) {
      const [z, y] = path.at(-1);
      out.push([side * (halfWidth(z, y) + lift), y, z]);
    }
    return out;
  };
  // Side-view (z, y) window layout: the pilot window, then three cabin windows whose bays span
  // u along the station pair and v down from 0.14 m under the crown towards 0.15 m over the
  // belly, each with a level sill.
  // The pilot window's front edge runs parallel to the windscreen's side edge (the 45-degree dome
  // line from z 1.42 to 0.6) behind a narrow A-post, as on the G58: a wide opaque band there read
  // as a thick blind pillar from the seat.
  const screenEdge = (y) => 1.42 - ((1.42 - 0.6) * (y - 1.653)) / (1.98 - 1.653);
  const windows = [
    [
      [1.3, 1.6],
      [screenEdge(1.68) - 0.15, 1.68],
      [screenEdge(1.955) - 0.15, 1.955],
      [0.36, 1.99],
      [0.02, 1.98],
      [0.0, 1.92],
      [0.0, 1.55],
      [0.06, 1.52],
      [1.2, 1.52],
    ],
  ];
  for (let i = 4; i <= 6; i++) {
    const [za, , ba, ta] = stations[i],
      [zb, , bb, tb] = stations[i + 1],
      bottom = 1.48 - (i - 4) * 0.03;
    windows.push(
      [
        [0.08, 0.06],
        [0.15, 0.025],
        [0.85, 0.025],
        [0.93, 0.075],
        [0.93, bottom + 0.035],
        [0.87, bottom],
        [0.13, bottom],
        [0.07, bottom + 0.035],
      ].map(([u, v], n) => {
        const top = ta - 0.14 + (tb - ta) * u;
        return [za + (zb - za) * u, n < 4 ? top + (ba + 0.15 + (bb - ba) * u - top) * v : v];
      }),
    );
  }
  const panes = [],
    apertures = windows.map((w) => w.map(([z, y]) => [z, toV(z, y)]));
  for (const side of [-1, 1]) {
    const pilotPoint = (z, y) => [side * halfWidth(z, y), y, z];
    band(side, apertures);
    for (const w of apertures) {
      const hole = aperture(side, w);
      panes.push({ side, loop: hole });
      sheet(d, hole, glass, [side, 0, 0]);
      outline(d, hole, 0.006, dark);
    }
    if (side > 0) {
      const weather = [
        [0.97, 1.55],
        [0.97, 1.68],
        [0.74, 1.68],
        [0.74, 1.55],
      ].map(([z, y]) => pilotPoint(z, y));
      outline(d, weather, 0.003, metal);
      d.rod(weather[2], weather[3], 0.004, metal);
    }
    // Two longitudinal bands and skin joints, using the local shell width at every station.
    for (let i = 2; i < stations.length - 3; i++) {
      const a = stations[i],
        b = stations[i + 1];
      for (const [offset, h] of [
        [0.28, 0.09],
        [0.43, 0.024],
      ])
        quad(
          d,
          ...[
            [a[0], a[2] + offset],
            [b[0], b[2] + offset],
            [b[0], b[2] + offset + h],
            [a[0], a[2] + offset + h],
          ].map(([z, yy]) => [side * (halfWidth(z, yy) + 0.002), yy, z]),
          accent,
          [side, 0, 0],
        );
      for (let t = 0; t < 1; t += 0.13 / Math.abs(b[0] - a[0])) {
        const z = a[0] + (b[0] - a[0]) * t,
          yy = a[2] + (b[2] - a[2]) * t + 0.22;
        d.add(new T.OctahedronGeometry(0.0025), metal, [side * (halfWidth(z, yy) + 0.003), yy, z]);
      }
    }
    // Whole rings: once, not once a side.
    if (side > 0)
      for (const r of [noseRings[3], ...[2, 7, 8, 9, 10].map((i) => rings[i])])
        outline(
          d,
          r.points.map((q) => [...q, r.z]),
          0.0016,
          metal,
        );
    if (side < 0) {
      outline(
        d,
        onSkin(-1, [
          [screenEdge(1.955) - 0.1, 1.965],
          [-0.08, 1.98],
          [-0.08, 0.71],
          [1.3, 0.72],
          [1.36, 1.58],
          [screenEdge(1.68) - 0.1, 1.68],
        ]),
        0.003,
        metal,
      );
      d.box([0.02, 0.025, 0.13], [-halfWidth(0.02, 1.27) - 0.007, 1.27, 0.02], metal);
      outline(
        d,
        onSkin(-1, [
          [-0.78, 1.88],
          [-2.03, 1.66],
          [-2.03, 0.7],
          [-0.78, 0.69],
        ]),
        0.003,
        metal,
      );
      outline(
        d,
        onSkin(
          -1,
          [
            [-1.38, 1.76],
            [-1.38, 0.68],
          ],
          false,
        ),
        0.003,
        metal,
        false,
      );
      for (const z of [-1.24, -1.51])
        d.box([0.02, 0.04, 0.08], [-halfWidth(z, 1.25) - 0.007, 1.25, z], metal);
      // Boarding step: its strut runs up through the belly skin under the cabin floor (the top
      // used to stop 5 cm outside the skin).
      d.rod([-(halfWidth(-1.46, 0.7) - 0.05), 0.7, -1.46], [-0.8, 0.31, -1.48], 0.015, metal);
      d.box([0.25, 0.025, 0.12], [-0.88, 0.31, -1.48], dark);
    }
    const y = (x) => 0.9 + Math.abs(x) * Math.tan(Math.PI / 30),
      chord = (x) => 2.27 - (1.32 * Math.abs(x)) / 5.74,
      le = (x) => 0.83 - (2.27 - chord(x)) * 0.25,
      te = (x) => le(x) - chord(x),
      hinge = (x) => te(x) + chord(x) * 0.23,
      // Upper half-thickness at the stations: a 15%-class root (NACA 23015) thinning to the tip;
      // the root also has to house the inward-retracting main wheels.
      thick = (x) =>
        Math.abs(x) < 3.08
          ? 0.18 - ((Math.abs(x) - 0.52) * (0.18 - 0.095)) / (3.08 - 0.52)
          : 0.095 - ((Math.abs(x) - 3.08) * (0.095 - 0.058)) / (5.51 - 3.08);
    wing(
      d,
      [
        [side * 0.52, y(0.52), le(0.52), hinge(0.52), thick(0.52)],
        [side * 3.08, y(3.08), le(3.08), hinge(3.08), thick(3.08)],
        [side * 5.51, y(5.51), le(5.51), hinge(5.51), thick(5.51)],
        [side * 5.74, y(5.74), le(5.74) - 0.035, te(5.74) + 0.05, 0.035],
      ],
      paint,
    );
    // Non-skid walkway on the right wing root, draped on the upper surface (it used to be a flat
    // plate under the root, seen from below as a black patch).
    if (side < 0) {
      const upperAt = (x, z) => {
        const u = (le(x) - z) / (le(x) - hinge(x)),
          f = u < 0.25 ? u / 0.25 : u < 0.75 ? 1 - (u - 0.25) * 0.96 : (0.52 * (1 - u)) / 0.25;
        return [-x, y(x) + thick(x) * f + 0.004, z];
      };
      for (let z = 0.09; z > -0.66; z -= 0.15)
        quad(
          d,
          upperAt(0.64, z),
          upperAt(0.88, z),
          upperAt(0.88, z - 0.15),
          upperAt(0.64, z - 0.15),
          dark,
          [0, 1, 0],
        );
    }
    // Fixed trailing-edge bay behind the nacelle, between the split flap panels.
    wing(
      d,
      [
        [side * 1.37, y(1.37), hinge(1.37), te(1.37), 0.018],
        [side * 2.12, y(2.12), hinge(2.12), te(2.12), 0.016],
      ],
      paint,
    );
    for (const [kind, begin, end] of [
      ['flap', 0.58, 1.37],
      ['flap', 2.12, 3.08],
      ['aileron', 3.11, 5.52],
    ]) {
      const g = group(root, `Baron-${kind}-${side}-${Math.round(begin * 100)}`, [
          side * begin,
          y(begin),
          hinge(begin),
        ]),
        dd = detailKit(g, g.name);
      wing(
        dd,
        [
          [0, 0, 0, te(begin) - hinge(begin), 0.018],
          [
            side * (end - begin),
            y(end) - y(begin),
            hinge(end) - hinge(begin),
            te(end) - hinge(begin),
            0.013,
          ],
        ],
        paint,
      );
      for (let x = begin + 0.07; x < end; x += 0.11)
        dd.rod(
          [side * (x - begin), y(x) - y(begin) + 0.015, hinge(x) - hinge(begin) - 0.015],
          [side * (x - begin), y(x) - y(begin) + 0.008, te(x) - hinge(begin) + 0.02],
          0.0018,
          metal,
        );
      dd.finish();
      (kind === 'flap' ? flaps : ailerons).push({
        node: g.name,
        axis: 'x',
        multiplier: kind === 'flap' ? -Math.PI / 6 : -side * 0.28,
      });
    }
    for (let x = 0.8; x < 5.53; x += 0.35) {
      const h = thick(x),
        upper = (u) =>
          u < 0.25
            ? (h * u) / 0.25
            : u < 0.75
              ? h * (1 - (u - 0.25) * 0.96)
              : (h * 0.52 * (1 - u)) / 0.25;
      const line = [0.05, 0.25, 0.5, 0.75, 0.96].map((u) => [
        side * x,
        y(x) + upper(u) + 0.002,
        le(x) - u * (le(x) - hinge(x)),
      ]);
      outline(d, line, 0.0014, metal, false);
      for (let u = 0.1; u < 0.96; u += 0.11)
        d.add(new T.OctahedronGeometry(0.0023), metal, [
          side * x,
          y(x) + upper(u) + 0.003,
          le(x) - u * (le(x) - hinge(x)),
        ]);
    }
    // Separate tip light, leading-edge lamp, filler and small vortex-generator plates.
    ellipsoid(
      d,
      [side * 5.7404, y(5.74), 0.32],
      [0.025, 0.026, 0.052],
      side > 0 ? d.red : d.green,
      10,
    );
    d.box([0.18, 0.055, 0.015], [side * 3.93, y(3.93), le(3.93) + 0.012], dark);
    for (const dx of [-0.045, 0.045])
      d.add(new T.CircleGeometry(0.022, 12), d.ivory, [
        side * 3.93 + dx,
        y(3.93),
        le(3.93) + 0.021,
      ]);
    d.add(new T.CylinderGeometry(0.045, 0.045, 0.01, 16), metal, [
      side * 1.17,
      y(1.17) + thick(1.17) * 0.96 + 0.004,
      0.31,
    ]);
    for (let x = 3.2; x < 5.4; x += 0.24)
      d.box(
        [0.006, 0.025, 0.037],
        [side * x, y(x) + (thick(x) * 0.1) / (0.25 * (le(x) - hinge(x))) + 0.011, le(x) - 0.1],
        paint,
      );
    const leTail = (x) => -3.82 - Math.abs(x) * 0.11,
      teTail = (x) => -5.08 + Math.abs(x) * 0.06;
    // Outboard of the elevator's end rib the tip runs the full chord. Its trailing edge used to
    // sweep from the hinge line at the elevator's end out to the tip, which left a wedge of
    // daylight up to 17 cm wide beside the elevator.
    wing(
      d,
      [
        [0, 1.27, leTail(0), -4.34, 0.06],
        [side * 2.26, 1.27, leTail(2.26), -4.34, 0.036],
        [side * 2.27, 1.27, leTail(2.27), teTail(2.27) + 0.02, 0.036],
        [side * 2.4257, 1.27, leTail(2.4257) - 0.06, teTail(2.4257) + 0.08, 0.02],
      ],
      paint,
    );
    const eg = group(root, `Baron-elevator-${side}`, [0, 1.27, -4.35]),
      ed = detailKit(eg, eg.name);
    wing(
      ed,
      [
        [side * 0.12, 0, 0, teTail(0.12) + 4.35, 0.018],
        [side * 2.26, 0, 0, teTail(2.26) + 4.35, 0.012],
      ],
      paint,
    );
    ed.rod([side * 0.2, 0.016, -0.31], [side * 0.85, 0.016, -0.28], 0.0025, metal);
    ed.finish();
    bindings.push({
      node: eg.name,
      source: 'elevator',
      property: 'rotation',
      axis: 'x',
      scale: 0.35,
    });
  }
  const fin = [
    [-2.45, 1.7],
    [-3.65, 1.68],
    [-4.03, 1.82],
    [-5.04, 2.94],
    [-5.12, 2.94],
    [-5.58, 2.9],
    [-5.05, 1.26],
  ];
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map(([z, y]) => [side * 0.034, y, z]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(
      d,
      [-0.034, a[1], a[0]],
      [-0.034, b[1], b[0]],
      [0.034, b[1], b[0]],
      [0.034, a[1], a[0]],
      paint,
      [0, 1, 0],
    );
  }
  const rg = group(root, 'Baron-rudder', [0, 1.26, -5.05]),
    rd = detailKit(rg, rg.name);
  for (const side of [-1, 1]) {
    sheet(
      rd,
      [
        [side * 0.035, 0, 0],
        [side * 0.035, 1.64, -0.53],
        [side * 0.035, 1.62, -0.79],
        [side * 0.035, 0.15, -0.5],
      ],
      accent,
      [side, 0, 0],
    );
    rd.rod([side * 0.038, 0.15, -0.22], [side * 0.038, 0.43, -0.28], 0.003, metal);
    for (let t = 0.05; t < 1; t += 0.055)
      rd.add(new T.OctahedronGeometry(0.0025), metal, [side * 0.038, t * 1.24, -0.32 * t - 0.02]);
  }
  rd.finish();
  bindings.push({
    node: rg.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.35,
  });
  d.add(new T.CylinderGeometry(0.025, 0.025, 0.036, 12), d.red, [0, 2.9538, -5.1]);
  // Roof antennas rooted in the crown skin (their bases used to stand 2-4 cm over the roof), and
  // no deeper: the headliner lies 12 mm under the skin.
  const crown = (z) => ringAt(z)[0][1];
  d.rod([0, crown(-0.4) - 0.002, -0.4], [0, 2.4, -0.64], 0.008, paint);
  d.rod([0, crown(-1.5) - 0.002, -1.5], [0, 2.09, -1.65], 0.006, paint);
  const enginePoints = [],
    rotors = [];
  for (const [index, side] of [
    [1, 1],
    [2, -1],
  ]) {
    const x = side * 1.85,
      y = 1.35,
      z = 1.88;
    const nacelle = group(root, `Baron-nacelle-${index}`, [x, y, 0]),
      nd = detailKit(nacelle, nacelle.name);
    const sections = [
      [1.86, 0.38, -0.24, 0.26],
      [1.65, 0.45, -0.29, 0.31],
      [0.65, 0.455, -0.38, 0.3],
      [0, 0.41, -0.4, 0.25],
      // The aft nacelle fairs down onto the upper wing and runs just past the trailing edge
      // (local wing chord line -0.26, trailing edge z -1.07), as on the G58; it does not stop short
      // over the flap hinge.
      [-0.4, 0.34, -0.34, 0.17],
      [-0.8, 0.22, -0.28, 0.02],
      [-1.14, 0.05, -0.255, -0.2],
    ];
    // Rounded cowl sections: a domed top over a flatter belly that carries the gear doors.
    const nr = sections.map(([zz, w, b, t]) => ({
      z: zz,
      points: Array.from({ length: 16 }, (_, k) => {
        const a = (k * Math.PI) / 8,
          c = Math.cos(a),
          e = c > 0 ? 2 / 2.6 : 0.5;
        return [
          w * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), e),
          (t + b) / 2 + ((t - b) / 2) * Math.sign(c) * Math.pow(Math.abs(c), e),
        ];
      }),
    }));
    loft(nd, nr, paint);
    for (const zz of [1.66, 0.65, 0]) {
      const ring = nr.find((r) => r.z === zz) || nr[1];
      outline(
        nd,
        ring.points.map((p) => [...p, ring.z]),
        0.002,
        metal,
      );
    }
    for (const sign of [-1, 1]) {
      ellipsoid(nd, [sign * 0.22, 0.08, 1.869], [0.13, 0.075, 0.012], dark, 16);
      nd.rod([sign * 0.3, -0.32, 0.6], [sign * 0.32, -0.48, 0.37], 0.023, metal);
      nd.box([0.19, 0.014, 0.27], [sign * 0.22, -0.35, 0.38], paint);
      for (let zz = 0.72; zz < 1.65; zz += 0.12)
        nd.add(new T.OctahedronGeometry(0.0028), metal, [sign * 0.457, 0.05, zz]);
    }
    ellipsoid(nd, [0, -0.18, 1.87], [0.095, 0.045, 0.012], dark, 16);
    nd.add(new T.CircleGeometry(0.07, 16), d.ivory, [0, -0.24, 0.45]);
    nd.finish();
    const eg = group(root, `engine-${index}`, [x, y, z]),
      prop = group(eg, `Baron-propeller-${index}`),
      pd = detailKit(prop, prop.name);
    // Bullet spinner: full-bodied ogive to a short point (G58 nacelle close-ups), not a cone.
    const spinner = Array.from({ length: 9 }, (_, i) => {
      const u = i / 8;
      return new T.Vector2(0.185 * Math.pow(1 - Math.pow(u, 1.8), 0.62), 0.42 * u);
    });
    pd.add(new T.LatheGeometry(spinner, 24).rotateX(Math.PI / 2), metal);
    for (let i = 0; i < 3; i++) {
      const g = group(prop, `Baron-prop-${index}-blade-${i}`);
      g.rotation.z = (i * 2 * Math.PI) / 3 - Math.PI / 2;
      const dd = detailKit(g, g.name),
        pts = [
          [0.12, -0.04, 0],
          [0.35, -0.075, 0.01],
          [0.86, -0.055, 0],
          [0.965, -0.025, -0.01],
          [0.9779, 0, -0.01],
          [0.965, 0.03, -0.01],
          [0.62, 0.07, 0.005],
          [0.13, 0.04, 0],
        ];
      sheet(dd, pts, dark, [0, 0, 1]);
      sheet(
        dd,
        pts.map((p) => [p[0], p[1], p[2] - 0.014]),
        dark,
        [0, 0, -1],
      );
      dd.box([0.036, 0.05, 0.016], [0.942, 0.003, -0.009], paint);
      dd.finish();
    }
    pd.finish();
    enginePoints.push({ id: eg.name, position: [x, y, z] });
    rotors.push({ node: prop.name, axis: 'z', multiplier: 1, engine: eg.name });
  }
  // Radar radome, nose baggage hatch and windscreen defrost seams.
  outline(
    d,
    [
      [1.53, 2.57],
      [1.51, 2.28],
      [1.12, 2.28],
      [1.13, 2.57],
    ].map(([y, z]) => [noseX(z, y) + 0.01, y, z]),
    0.003,
    metal,
  );
  d.box([0.015, 0.035, 0.08], [noseX(2.32, 1.34) + 0.008, 1.34, 2.32], dark);
  // Actual main struts retract inboard into the thick wing root; the nose leg retracts aft into
  // the nose. Doors stay attached to their legs. Retracted, each main leg also rises `lift` into the
  // wing (the trunnion sits inside the wing, not under it), so the flat-stowed wheel, strut and
  // door stay inside the skin; the strut door then lies along the wing's lower surface.
  const lift = 0.075;
  for (const [index, x, z, top, r] of [
    [0, 0, 2.46, 0.83, 0.205],
    [1, 1.4605, 0, 0.94, 0.24],
    [2, -1.4605, 0, 0.94, 0.24],
  ]) {
    const g = group(root, `Baron-gear-${index}`, [x, top, z]),
      dd = detailKit(g, g.name),
      h = top - r,
      sx = Math.sign(x);
    // A main leg runs on past its pivot into the wing (it used to stop 4 cm under the lower
    // skin); stowed, that stub lies outboard inside the wing.
    dd.rod([0, x ? 0.055 : 0, 0], [0, -h, 0], 0.03, metal);
    dd.rod([0, -0.18, -0.08], [0, -h + 0.1, 0], 0.018, dark);
    dd.add(new T.CylinderGeometry(r, r, 0.13, 24).rotateZ(Math.PI / 2), rubber, [0, -h, 0]);
    for (const side of [-1, 1])
      dd.add(new T.CircleGeometry(r * 0.54, 16).rotateY((side * Math.PI) / 2), metal, [
        side * 0.068,
        -h,
        0,
      ]);
    if (x) {
      // Drag brace in the leg's fore-aft plane, so it folds flat with the leg.
      dd.rod([sx * 0.02, -0.03, -0.28], [0, -h + 0.12, 0], 0.017, metal);
      // Strut door splayed to the wing's lower surface (dihedral) when the leg lies inboard.
      sheet(
        dd,
        [
          [sx * 0.045, -0.03, 0.25],
          [sx * 0.045, -0.03, -0.3],
          [sx * 0.11, -h + 0.07, -0.22],
          [sx * 0.11, -h + 0.07, 0.12],
        ],
        paint,
        [sx, 0, 0],
      );
    } else {
      for (const side of [-1, 1])
        dd.rod([side * 0.08, -h + 0.15, -0.06], [side * 0.08, -h, 0], 0.016, metal);
      dd.box([0.19, 0.35, 0.018], [0, -0.22, -0.09], paint);
    }
    dd.finish();
    // The nose leg swings 100 degrees so the stowed wheel rides up inside the nose, clear of the
    // belly; the mains stay a quarter turn (instrument tests read that pose).
    const angle = x ? (-sx * Math.PI) / 2 : Math.PI / 2 + 0.17;
    bindings.push({
      node: g.name,
      source: 'gear',
      property: 'rotation',
      axis: x ? 'z' : 'x',
      offset: angle,
      scale: -angle,
    });
    if (x)
      bindings.push({
        node: g.name,
        source: 'gear',
        property: 'position',
        axis: 'y',
        keys: [
          [0, lift],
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
    skin: beechSkin(ringAt),
    rings,
    windows: panes,
    windscreen,
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...baronFrame(), controlStations },
    enginePoints,
    visual: {
      rotors,
      gearNodes: [],
      flaps,
      ailerons,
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

function cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'Baron-cabin'),
    instruments = instrumentGeometry(cabin, 'Baron');
  const { bindings, derived, ink, black, red } = instruments,
    colours = beechColours(root, 'Baron', { leather: '#b7a585', band: '#ae9d80' }),
    { face } = colours,
    // The molded Beech wheel is satin titanium gray round its black hub plate, not black.
    yokeShell = mat('Baron-yoke', '#8f9395', { metalness: 0.35, roughness: 0.45 });
  // 2016 factory cockpit photo, 1376px page: bezel width 282px = 11.8in.
  const k = 0.29972 / 282,
    px = (u) => (686 - u) * k,
    py = (v) => 1.54 - (v - 1090) * k,
    z = 1.12,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz];
  const rect = (x, y, w, h) => [
    [x - w / 2, y - h / 2, z],
    [x + w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z],
    [x - w / 2, y + h / 2, z],
  ];
  const centers = [
      [px(436), py(1090)],
      [px(779), py(1090)],
    ],
    feet = 1.392;
  const low = beechPanel(d, m, colours, {
    z,
    outline: archOutline({ half: 0.556, base: feet, top: 1.718, corner: 0.125, arch: 0.01 }),
    holes: [
      ...centers.map(([x, y]) => rect(x, y, 0.213, 0.16)),
      Array.from({ length: 24 }, (_, i) => [
        px(968) + Math.cos((i * Math.PI) / 12) * 0.035,
        py(1084) + Math.sin((i * Math.PI) / 12) * 0.035,
        z,
      ]),
    ],
    bottom: 1.232,
  });
  // A place on the switch panel's face.
  const on = (u, v, dz = 0) => [px(u), py(v), low + dz];
  g1000Screens(cabin, 'Baron', { pfd: centers[0], mfd: centers[1], z: z - 0.004 });
  const sources = g1000Sources(derived, 2700);
  Object.assign(sources, {
    gear: { component: 'aircraftState', path: ['gearPosition'] },
    flapPosition: { component: 'aircraftState', path: ['flapPosition'] },
  });
  audioPanel(d, { at: at(607, 1090, -0.002), colour: black, key: m.dark, ink, warn: red });
  instruments.dial(
    'standby-speed',
    at(968, 999, -0.006),
    0.038,
    'knots',
    [
      [0, 0.2],
      [40, 0.5],
      [80, 1.55],
      [120, 2.8],
      [160, 4.1],
      [200, 5.15],
      [240, 5.8],
    ],
    [40, 80, 120, 160, 200, 240],
    'TAS',
    {
      responseSeconds: 0.2,
      minorStep: 10,
      // Published G58 speeds: flaps 74-122, normal 84-195, caution to 223 knots; the red and blue
      // lines are the minimum control and best single-engine climb speeds.
      bands: [
        [74, 122, '#e9e9dc', 0.93],
        [84, 195, '#3d9552', 0.85],
        [195, 223, '#d8bb37', 0.85],
        [223, 224.5, '#d74437', 0.93],
        [83.5, 85, '#d74437', 0.93],
        [100, 101.5, '#3f7fd0', 0.93],
      ],
    },
  );
  instruments.horizon('standby-attitude', at(968, 1084, 0.008), 0.06, 0.06, { round: true });
  d.ring(0.035, 0.004, at(968, 1084, -0.005), black);
  instruments.altimeter('standby-altimeter', at(968, 1164, -0.006), 0.038, 'feet');
  // Emergency locator switch, hour meter and placard on the right; fresh air at both ends.
  const sub = z - 0.002;
  d.add(place(roundedBox([0.034, 0.05, 0.004], 0.002, 1, 1), at(1070, 1050, -0.001)), black);
  rocker(d, {
    at: [...at(1070, 1052).slice(0, 2), sub],
    size: [0.014, 0.026],
    colour: red,
    frame: black,
  });
  d.text('ELT', at(1070, 1033, -0.004), 0.0045, Math.PI, ink);
  for (const u of [244, 1120])
    ventOutlet(d, { at: at(u, 1120), radius: 0.03, ring: m.metal, ball: black, vane: m.dark });
  whiskyCompass(cabin, 'BaronStandby', instruments, { at: [0, 1.782, 1.13], size: 0.024 });
  d.add(place(roundedBox([0.05, 0.026, 0.05], 0.008, 1, 2), [0, 1.734, 1.155]), black);
  d.text('MANEUVERING SPEED 156 KIAS', at(300, 962, -0.001), 0.0036, Math.PI, ink);

  // Left subpanel: two rows of toggles under their legends, the magneto keys and battery master
  // (control stations, end of function) at the outboard end.
  const upper = [
      'L ALT',
      'R ALT',
      'AVIONICS',
      'L PUMP',
      'R PUMP',
      'PROP',
      'SURF',
      'W/S HT',
      'ICE LT',
    ],
    lower = ['LDG', 'TAXI', 'NAV', 'BEACON', 'STROBE', 'L PITOT', 'R PITOT', 'STALL', 'PANEL'];
  for (const [labels, v] of [
    [upper, 1275],
    [lower, 1320],
  ])
    labels.forEach((text, i) => {
      const u = 262 + i * 28;
      toggles(d, [[px(u), py(v)]], low, { metal: m.metal });
      d.text(text, on(u, v - 17, -0.001), 0.0034, Math.PI, ink);
    });
  // Right subpanel: breakers in two rows, with the propeller deice ammeter and the instrument
  // air gauge over them.
  for (const v of [1356, 1376])
    breakers(
      d,
      Array.from({ length: 15 }, (_, i) => [px(838 + i * 22), py(v)]),
      low,
      { collar: m.metal, button: black, ink },
    );
  const small = 0.0235,
    sweep = (lo, hi) => [
      [lo, -2.2],
      [hi, 2.2],
    ];
  instruments.dial(
    'propeller-deice',
    on(905, 1296, -0.004),
    small,
    'propNormalized',
    sweep(0, 40),
    [0, 10, 20, 30, 40],
    'PROP AMPS',
    {
      reads: [
        [0, 0],
        [0.4, 0],
        [0.7, 21],
        [1, 22],
      ],
      bands: [[18, 24, '#3d9552']],
    },
  );
  instruments.dial(
    'instrument-air',
    on(1108, 1296, -0.004),
    small,
    'propNormalized',
    sweep(0, 8),
    [0, 2, 4, 6, 8],
    'INSTR AIR',
    {
      reads: [
        [0, 0],
        [0.25, 4.2],
        [0.6, 5.1],
        [1, 5.4],
      ],
      bands: [[4.3, 5.9, '#3d9552']],
    },
  );
  for (const u of [675, 733, 790])
    ventOutlet(d, { at: on(u, 1290), radius: 0.02, ring: m.metal, ball: black, vane: m.dark });
  // Circuit-breaker panel on the pilot's side panel, over the armrest (Baron 58 photographs).
  sidewallPlate(cabin, 'Baron-sidewall-breakers', m, {
    z: 0.86,
    y: 1.335,
    size: [0.36, 0.13],
    material: black,
    draw: (sd, sz) => {
      for (let row = 0; row < 4; row++)
        breakers(
          sd,
          Array.from({ length: 12 }, (_, i) => [0.154 - i * 0.028, 0.042 - row * 0.029]),
          sz,
          { collar: m.metal, button: m.dark, ink },
        );
    },
  });

  derived.gearLocked = { op: 'greater', args: ['gear', 0.999] };
  derived.gearOffStop = { op: 'greater', args: ['gear', 0.001] };
  derived.gearNotLocked = { op: 'less', args: ['gear', 0.999] };
  derived.gearInTransit = { op: 'and', args: ['gearOffStop', 'gearNotLocked'] };
  const lamp = (name, u, v, radius, material, source) => {
    const g = group(cabin, name, on(u, v, -0.003)),
      ld = detailKit(g, g.name);
    ld.add(new T.CircleGeometry(radius, 12).rotateY(Math.PI), material);
    ld.finish();
    d.add(
      new T.CylinderGeometry(radius * 1.25, radius * 1.45, 0.0025, 12).rotateX(-Math.PI / 2),
      black,
      on(u, v, -0.00125),
    );
    bindings.push({ node: g.name, source, property: 'visible', scale: 1, missing: 'hide' });
  };
  for (const [index, u, v] of [
    [0, 559, 1284],
    [1, 549, 1300],
    [2, 569, 1300],
  ])
    lamp(`Baron-gear-lamp-${index}`, u, v, 0.005, d.green, 'gearLocked');
  lamp('Baron-gear-transit', 585, 1292, 0.005, red, 'gearInTransit');
  // Landing-gear switch: the wheel-shaped knob on a short lever, on the subpanel face.
  const gearLever = group(cabin, 'Baron-gear-handle', on(569, 1340)),
    gd = detailKit(gearLever, gearLever.name);
  gaGearSwitch(placedKit(gd, [0, 0, 0], [-Math.PI / 4, 0, 0]), {
    palette: { black: partPalette().white },
  });
  gd.finish();
  d.add(place(roundedBox([0.03, 0.05, 0.003], 0.003, 1, 1), on(569, 1346, -0.0005)), black);
  d.text('LDG GEAR', on(565, 1268, -0.001), 0.004, Math.PI, ink);
  bindings.push({
    node: gearLever.name,
    source: 'gear',
    property: 'rotation',
    axis: 'x',
    offset: -0.7,
    scale: 0.7,
  });
  for (const [value, v, text] of [
    [0, 1322, 'UP'],
    [0.4, 1336, 'APH'],
    [1, 1350, 'DN'],
  ]) {
    const key = `flap.${value}`;
    derived[`${key}.delta`] = { op: 'subtract', args: ['flapPosition', value] };
    derived[`${key}.distance`] = { op: 'abs', args: [`${key}.delta`] };
    derived[key] = { op: 'less', args: [`${key}.distance`, 0.02] };
    lamp(`Baron-flap-lamp-${Math.round(value * 100)}`, 822, v, 0.004, instruments.amber, key);
    d.text(text, on(808, v, -0.001), 0.0034, Math.PI, ink);
  }
  // Flap switch: an airfoil knob in a three-position gate (UP, APPROACH, DOWN).
  const fl = group(cabin, 'Baron-flap-handle', on(845, 1323)),
    fld = detailKit(fl, fl.name);
  flapSelectorGeometry(fld, { style: 'airfoil', scale: 0.9 });
  fld.finish();
  leverGate(placedKit(d, on(845, 1336)), { size: [0.02, 0.045], marks: 3 });
  d.text('FLAPS', on(840, 1305, -0.001), 0.0042, Math.PI, ink);
  bindings.push({
    node: fl.name,
    source: 'flapPosition',
    property: 'position',
    axis: 'y',
    scale: -0.027,
  });
  for (const u of [365, 998]) {
    // Dual Beech control wheels (M-shaped, a switch head on each horn) in satin gray round the
    // black Beechcraft hub plate, on black columns (Textron G58 panel photographs). The hub stands
    // 16 cm out of the panel (any closer and full forward stick brings the outboard horn against
    // the rubber trim beside the panel) and the column runs 9.5 cm on into it, past the 5.5 cm of
    // aft travel.
    const g = group(cabin, `Baron-yoke-${u}`, at(u, 1290, -0.085)),
      dd = detailKit(g, g.name);
    beechYoke(placedKit(dd, [0, 0, -0.078]), { width: 0.26, material: yokeShell });
    dd.add(bar([0, 0, -0.063], [0, 0, 0.18], 0.0125, 16), black);
    dd.text('BEECHCRAFT', [0, -0.034, -0.1048], 0.004, Math.PI, ink);
    dd.finish();
    // The boot the column slides through.
    d.add(
      place(
        lathe(
          [
            [0.014, 0],
            [0.03, 0],
            [0.028, 0.008],
            [0.0165, 0.016],
            [0.014, 0.016],
          ],
          16,
        ),
        on(u, 1290),
        [-Math.PI / 2, 0, 0],
      ),
      m.dark,
    );
    bindings.push(
      { node: g.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.65 },
      { node: g.name, source: 'pitchInput', property: 'position', axis: 'z', scale: -0.055 },
    );
  }
  // Center pedestal: the engine quadrant on its top, three pairs in their slots (throttles black
  // barrels, the left one with the GO AROUND button; propellers fluted blue blocks; mixtures
  // fluted red barrels), the Digital Climate Control panel on its face over the rudder trim, the
  // elevator trim wheel on its left flank (Textron G58 panel photographs).
  const mid = -0.02,
    pedestal = group(cabin, 'Baron-pedestal', [mid, 1.12, 1.04]),
    dd = detailKit(pedestal, pedestal.name);
  consoleBlock(d, {
    profile: [
      [1.25, 0.76],
      [1.25, 1.262],
      [0.935, 1.262],
      [0.88, 1.238],
      [0.858, 1.2],
      [0.858, 0.76],
    ],
    x: mid,
    width: 0.25,
    bevel: 0.012,
    material: face,
  });
  dd.add(place(roundedBox([0.228, 0.006, 0.17], 0.003, 1, 1), [0, 0.144, -0.01]), black);
  for (const x of [0.104, 0.068, 0.018, -0.018, -0.068, -0.104])
    dd.add(place(roundedBox([0.008, 0.003, 0.14], 0.001, 1, 1), [x, 0.1472, -0.01]), m.dark);
  for (const [pair, x, label] of [
    [0, 0.086, 'throttle'],
    [1, 0, 'propeller'],
    [2, -0.086, 'mixture'],
  ])
    for (let i = 0; i < 2; i++) {
      const g = group(pedestal, `Baron-${label === 'propeller' ? 'prop-lever' : label}-${i + 1}`, [
          x + (i === 0 ? 0.018 : -0.018),
          0.13,
          0.035 - pair * 0.025,
        ]),
        ld = detailKit(g, g.name);
      // Keep each grip above the quadrant throughout its full aft travel.
      beechQuadrantLever(ld, {
        kind: { throttle: 'throttle', propeller: 'prop', mixture: 'mixture' }[label],
        height: 0.11,
        rake: -0.04 - pair * 0.022,
        length: 0.034,
        goAround: label === 'throttle' && i === 0,
      });
      ld.finish();
      if (label === 'throttle')
        bindings.push({
          node: g.name,
          source: 'power',
          property: 'rotation',
          axis: 'x',
          offset: -0.35,
          scale: 0.7,
        });
    }
  beechClimatePanel(dd, [0, 0.055, -0.184], { width: 0.17 });
  for (const [x, text] of [
    [0.055, 'RUDDER TRIM'],
    [-0.055, 'AILERON TRIM'],
  ]) {
    rotaryKnobs(dd, [[x, -0.055]], -0.182, { knob: black, ink, radius: 0.024, height: 0.022 });
    dd.text(text, [x, -0.018, -0.1835], 0.0048, Math.PI, ink);
  }
  dd.finish();
  trimWheel(d, {
    at: [mid + 0.137, 1.12, 0.95],
    radius: 0.072,
    width: 0.02,
    material: black,
    mark: ink,
  });
  // Fuel selectors for the two engines, on the floor ahead of the front seats.
  const fuel = group(cabin, 'Baron-fuel-selectors', [mid, 0.7745, 0.7]),
    fd = detailKit(fuel, fuel.name);
  fuel.rotation.x = Math.PI / 2;
  fd.add(place(roundedBox([0.2, 0.13, 0.014], 0.006, 1, 2), [0, 0, 0]), face);
  for (const [x, text] of [
    [0.05, 'LEFT ENGINE'],
    [-0.05, 'RIGHT ENGINE'],
  ]) {
    fd.ring(0.03, 0.0014, [x, 0, -0.0085], ink);
    fd.add(place(roundedBox([0.014, 0.056, 0.016], 0.004, 1, 2), [x, 0.004, -0.017]), red);
    fd.text(text, [x, -0.045, -0.0085], 0.005, Math.PI, ink);
    fd.text('ON', [x, 0.042, -0.0085], 0.005, Math.PI, ink);
  }
  fd.finish();
  beechCabin(d, cabin, root, m, colours, {
    prefix: 'Baron',
    eye: baronFrame().eye,
    bindings,
    ink,
    black,
  });
  d.finish();
  finishCockpit(cabin, beechFinish(colours));
  // Left subpanel: the red battery master rocker and the left and right magneto/start key
  // switches; the parking-brake pull handle below the pilot's subpanel.
  const stations = [
    {
      action: 'engine',
      style: 'rocker',
      at: on(226, 1290, -0.001),
      label: 'BAT',
      labelAt: [0, 0.024, -0.002],
      labelHeight: 0.0045,
      scale: 1.2,
    },
    {
      action: 'engine',
      engine: 0,
      style: 'key',
      at: on(232, 1352, -0.001),
      label: 'L MAG',
      labelAt: [0, -0.021, -0.001],
      labelHeight: 0.004,
    },
    {
      action: 'engine',
      engine: 1,
      style: 'key',
      at: on(282, 1352, -0.001),
      label: 'R MAG',
      labelAt: [0, -0.021, -0.001],
      labelHeight: 0.004,
    },
    {
      action: 'brake',
      style: 'tee',
      at: on(470, 1362, -0.001),
      label: 'PARK BRAKE',
      labelAt: [0, 0.018, -0.001],
      labelHeight: 0.0042,
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}
