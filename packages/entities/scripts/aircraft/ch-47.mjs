/** CH-47F: dimensioned OPF00001 drawing and US Army CAAS cockpit photographs.
 * Tandem hub spacing, 60-foot rotors and ramp/sponson contours are authored here.
 */

import { avionicsUnit } from './avionics-units.mjs';
import { cockpitBulkhead, skinSection } from './cockpit-fit.mjs';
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
import { crewSeat, cushion } from './cockpit-seats.mjs';
import { glassScreen } from './glass-screens.mjs';
import { breakers, cabinFrames, centreConsole, slingSeat, switchPanel } from './heli-cockpit.mjs';
import { partBatch } from './huey.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
import {
  cleanGeometry,
  detailKit,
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

/** Flat gray of the cockpit's walls, roof and posts. */
const LINING = '#626964';
export const ch47Frame = () => ({
  heli: true,
  fighter: false,
  large: true,
  radius: 1.27,
  cy: 1.9,
  ry: 1.25,
  cabinZ: 6.08,
  cabinWidth: 2.25,
  // 0.8 m over the cushion and 0.18 m over the 2.12 m glare shield; at 2.63 m the eye stood
  // 1.08 m above the cushion, looking over the whole panel.
  eye: [-0.57, 2.3, 6.08],
  panelZ: 6.72,
  floor: 1.15,
  mainRotorPosition: [0, 4.43, 5.9309],
});
export function buildCH47(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('CH47-olive', '#666951', { side: T.DoubleSide }),
    trim = mat('CH47-trim', '#252c2a'),
    metal = mat('CH47-metal', '#979c93', { metalness: 0.6 }),
    rubber = mat('CH47-tires', '#222725'),
    glass = mat('CH47-glass', '#a1bcc3', {
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.18,
    }),
    // Eyebrow and chin panes read dark tinted in the photos.
    tint = mat('CH47-tinted-glass', '#2f464e', {
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    });
  const d = detailKit(root, 'CH47-shell');
  // The nose is a broad rounded bulb in plan and head-on views (not a wedge): two
  // superelliptic rings and a dome close it to the tip at 7.62 m.
  const measured = [
    [7.45, 0.6, 1.07, 1.92],
    [7.28, 0.82, 0.94, 2.06],
    [7.12, 0.88, 0.9, 2.15],
    // Glare shield top about 2.1 m (Dubai and Fort Campbell head-on photos).
    [6.72, 1.04, 0.78, 2.12],
    [6.06, 1.18, 0.72, 3.04],
    [5.35, 1.27, 0.7, 3.24],
    [3.8, 1.27, 0.68, 3.25],
    [-4.5, 1.27, 0.68, 3.25],
    [-6.1, 1.15, 0.85, 3.25],
    [-7.25, 0.93, 1.51, 3.24],
    [-7.8486, 0.6, 2.25, 2.94],
  ];
  // Head-on (front photo, 3-view) the Chinook is a rounded box: large-radius roof shoulders and
  // belly corners over flat window sides, and a broad nose bulb. Rounded, smooth-shaded
  // sections keep the flat side between fixed indices (see `section`) for the window sheets.
  const ring = ([z, w, b, t], i) => ({
    z,
    points:
      i < 2
        ? section(w, b, t, (t - b) * 0.52, (t - b) * 0.46, 3.2, 2.8)
        : section(
            w,
            b - 0.05,
            t,
            Math.min(0.34, (t - b) * 0.42),
            Math.min(0.54, (t - b) * 0.55),
            3.5,
          ),
  });
  const rings = measured.map(ring),
    n = rings[0].points.length,
    p = (i, j) => [...rings[i].points[(j + n) % n], rings[i].z],
    // Ring segment j (point j to j + 1) by its place on either half: 0 next to the crown,
    // SIDE_TOP the flat side, SIDE_TOP + 5 next to the keel.
    half = (j) => (j < n / 2 ? j : n - 1 - j),
    windscreen = (j) => half(j) < SIDE_TOP,
    // Corner eyebrow windows above the side panes, chin windows in the lower nose corners and
    // the dark glare shield ahead of the windscreen (front photo).
    eyebrow = (j) => half(j) >= 2 && half(j) < SIDE_TOP,
    chin = (j) => half(j) > SIDE_TOP && half(j) < SIDE_TOP + 5,
    shield = (j) => half(j) < 4;
  const skip = (i, j) =>
    (i === 3 && windscreen(j)) ||
    ([2, 3, 4, 5, 6].includes(i) && half(j) === SIDE_TOP) ||
    (i === 4 && eyebrow(j)) ||
    ((i === 1 || i === 2) && (chin(j) || shield(j)));
  loft(d, rings, paint, { skip });
  noseDome(d, rings[0].points, 7.45, 7.625, 1.47, paint, 0.3);
  const lining = mat('CH47-cockpit-lining', LINING, { side: T.DoubleSide, roughness: 0.93 });
  const inset = (q) => [q[0] * 0.987, 1.8 + (q[1] - 1.8) * 0.987, q[2]];
  loft(
    d,
    rings
      .slice(0, 7)
      .map((r) => ({ z: r.z, points: r.points.map((q) => inset([...q, r.z]).slice(0, 2)) })),
    lining,
    { skip, caps: false },
  );
  // Forward panes wrapping into the roof shoulders. Head-on (Dubai and Fort Campbell photos) the
  // windscreen ends about 0.4 m below the cockpit roof: above it a painted band under the pylon
  // and curved eyebrow panes over the outer panes, running on over the shoulders.
  const mix = (a, b, u) => a.map((v, k) => v + (b[k] - v) * u),
    TOP = 0.58,
    top = (j) => mix(p(3, j), p(4, j), TOP),
    // Share of the crown segment (x 0 to about 0.6 m) left painted between the eyebrows.
    BAND = 0.55;
  for (let j = -SIDE_TOP; j < SIDE_TOP; j++) {
    quad(d, p(3, j), top(j), top(j + 1), p(3, j + 1), glass, [0, 1, 1]);
    if (half((j + n) % n) > 0) {
      quad(d, top(j), p(4, j), p(4, j + 1), top(j + 1), tint, [0, 1, 1]);
      continue;
    }
    // Crown segment: painted next to the centreline, eyebrow glass outboard.
    const u = j < 0 ? 1 - BAND : BAND;
    for (const [u0, u1] of [
      [0, u],
      [u, 1],
    ])
      quad(
        d,
        mix(top(j), top(j + 1), u0),
        mix(p(4, j), p(4, j + 1), u0),
        mix(p(4, j), p(4, j + 1), u1),
        mix(top(j), top(j + 1), u1),
        j < 0 === u0 < u ? tint : paint,
        [0, 1, 1],
      );
  }
  const upper = Array.from({ length: 2 * SIDE_TOP + 1 }, (_, k) => k - SIDE_TOP),
    front = [...upper.map((j) => top(j)), ...[...upper].reverse().map((j) => p(3, j))];
  outline(d, front, 0.021, paint);
  // Rings 1-3: matt glare shield ahead of the panes and glazed chin corners, framed. The shield is
  // flat black: seen from the seats through the windscreen's foot it reads as the coaming's top,
  // which the Army cockpit photographs show black.
  const shieldBlack = mat('CH47-glare-shield', '#121615', { roughness: 0.96 });
  for (let j = 0; j < n; j++) {
    for (const i of [1, 2]) {
      // The shield has no lining: its inside face closes the sill under the windscreen, where
      // the one-sided outer face culled and showed sky past the cockpit glare shield's edge.
      if (shield(j))
        for (const facing of [1, -1])
          quad(d, p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), shieldBlack, [
            0,
            facing,
            facing,
          ]);
      if (chin(j)) quad(d, p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), tint, [0, -1, 1]);
    }
    // The eyebrows run on over the shoulders into the ring 4-5 bay, painted behind.
    if (eyebrow(j)) {
      const a = p(4, j),
        b = p(5, j),
        c = p(5, j + 1),
        e = p(4, j + 1);
      for (const [u0, u1, m] of [
        [0, 0.5, tint],
        [0.5, 1, paint],
      ])
        quad(d, mix(a, b, u0), mix(a, b, u1), mix(e, c, u1), mix(e, c, u0), m, [0, 1, 0]);
    }
  }
  for (const side of [-1, 1]) {
    const s = (k) => side * k,
      inner = (row) => mix(row(0), row(s(1)), BAND),
      brow = [
        inner(top),
        inner((j) => p(4, j)),
        p(4, s(1)),
        p(4, s(2)),
        ...[2, 3, 4, 5].map((k) => mix(p(4, s(k)), p(5, s(k)), 0.5)),
        p(4, s(5)),
        ...[5, 4, 3, 2, 1].map((k) => top(s(k))),
      ];
    outline(d, brow, 0.016, trim);
    const chinEdge = [6, 7, 8, 9, 10].map(s);
    outline(
      d,
      [
        ...chinEdge.map((j) => p(1, j)),
        p(2, s(10)),
        ...[...chinEdge].reverse().map((j) => p(3, j)),
        p(2, s(6)),
      ],
      0.014,
      trim,
    );
  }
  // Posts on the skin: a narrow centre pane (posts at about 0.22 of the half width) and broad
  // outer panes reaching the shoulders (Dubai head-on photo).
  const onArc = (row, side, f) => {
    const arc = Array.from({ length: SIDE_TOP + 1 }, (_, k) => row(side * k)),
      x = f * Math.abs(arc.at(-1)[0]);
    const k = Math.max(
      0,
      arc.findIndex((q, i) => i && Math.abs(q[0]) >= x),
    );
    const a = arc[Math.max(0, k - 1)],
      b = arc[k];
    return mix(a, b, (x - Math.abs(a[0])) / (Math.abs(b[0]) - Math.abs(a[0]) || 1));
  };
  for (const side of [-1, 1])
    for (const [f, r] of [
      [0.22, 0.03],
      [0.82, 0.024],
    ])
      d.rod(
        onArc((j) => p(3, j), side, f),
        onArc(top, side, f),
        r,
        paint,
      );
  const sx = (z, side) => {
    const i = measured.findIndex(
      (a, i) => i < measured.length - 1 && z <= a[0] && z >= measured[i + 1][0],
    );
    if (i < 0) return side * 1.27;
    const a = measured[i],
      b = measured[i + 1],
      u = (a[0] - z) / (a[0] - b[0]);
    return side * (a[1] * (1 - u) + b[1] * u);
  };
  for (const side of [-1, 1]) {
    const q = (z, y) => [sx(z, side), y, z],
      j = side * SIDE_TOP,
      k = side * (SIDE_TOP + 1);
    const windows = [
      [
        // Upper corners 4 to 6 cm inside the side panel's sloping edge, clear of the pillar.
        [7.03, 1.71],
        [6.745, 1.725],
        [6.745, 1.34],
        [6.88, 1.35],
      ],
      [
        [6.5, 2.035],
        [6.05, 2.66],
        [5.55, 2.84],
        [5.55, 2.02],
        [6.5, 1.99],
      ],
      [
        [6.6, 1.9],
        [5.55, 1.9],
        [5.55, 1.25],
        [6.24, 1.28],
        [6.6, 1.4],
      ],
      [
        [5.42, 2.86],
        [4.87, 2.86],
        [4.87, 2.07],
        [5.42, 2.07],
      ],
    ].map((a) => a.map(([z, y]) => q(z, y)));
    for (const z of [3.88, 1.83, -0.22, -2.27, -4.32])
      windows.push(
        Array.from({ length: 24 }, (_, i) =>
          q(z + Math.cos((i * Math.PI) / 12) * 0.255, 2.13 + Math.sin((i * Math.PI) / 12) * 0.255),
        ),
      );
    // Clip openings into each planar side section. A single nonplanar polygon
    // with holes extending beyond its contour produced disconnected triangles.
    const clip = (points, dist) => {
      const out = [];
      for (let i = 0; i < points.length; i++) {
        const a = points[i],
          b = points[(i + 1) % points.length],
          da = dist(a),
          db = dist(b);
        if (da >= -1e-9) out.push(a);
        if (da < 0 !== db < 0) out.push(a.map((v, k) => v + ((b[k] - v) * da) / (da - db)));
      }
      return out;
    };
    for (let station = 2; station < 7; station++) {
      let pieces = [[p(station, j), p(station + 1, j), p(station + 1, k), p(station, k)]];
      for (const hole of windows) {
        const area = hole.reduce((sum, a, i) => {
            const b = hole[(i + 1) % hole.length];
            return sum + a[2] * b[1] - b[2] * a[1];
          }, 0),
          next = [];
        for (const cell of pieces) {
          let inside = cell;
          for (let i = 0; i < hole.length && inside.length; i++) {
            const a = hole[i],
              b = hole[(i + 1) % hole.length];
            const dist = (q) =>
              Math.sign(area) * ((b[2] - a[2]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[2] - a[2]));
            const out = clip(inside, (q) => -dist(q));
            if (out.length >= 3) next.push(out);
            inside = clip(inside, dist);
          }
          if (inside.length >= 3) sheet(d, inside, glass, [side, 0, 0]);
        }
        pieces = next;
      }
      for (const cell of pieces) {
        sheet(d, cell, paint, [side, 0, 0]);
        if (station < 6) sheet(d, cell.map(inset), lining, [-side, 0, 0]);
      }
    }
    for (const h of windows) {
      outline(d, h, 0.018, trim);
    }
    for (const zz of [5.48, 4.75]) d.rod(q(zz, 1.17), q(zz, 2.92), 0.004, trim);
    outline(
      d,
      [
        [4.56, 1.09],
        [4.56, 2.85],
        [3.38, 2.85],
        [3.38, 1.09],
      ].map(([z, y]) => q(z, y)),
      0.005,
      trim,
    );
    for (const z of [5.48, 4.55, 3.38, 2.7, 0.65, -1.4, -3.45, -4.9])
      for (let i = 0; i < 16; i++)
        d.add(new T.SphereGeometry(0.004, 5, 3), metal, q(z, 1.12 + i * 0.1));
    for (const y of [1.12, 2.73]) d.rod(q(3.3, y), q(-4.5, y), 0.003, trim);
    d.rod(q(5.5, 1.9), q(5.5, 1.74), 0.014, trim);
    d.rod(q(3.6, 1.55), q(3.8, 1.55), 0.016, trim);
    // Integral long lower fuel sponsons, tapering into the nose and rear ramp.
    const sp = group(root, `CH47-sponson-${side}`),
      sd = detailKit(sp, 'sponson');
    // Full superelliptic pods reaching up to the window sills behind the forward door (front
    // and right-side photos), so the lower fuselage reads broad head-on; ahead of that they
    // taper into a low fairing under the door sill. Stations: z, reach, bottom, top.
    const stations = [
      [5.24, 0.12, 0.74, 1.04],
      [4.45, 0.38, 0.64, 1.08],
      [3.55, 0.54, 0.59, 1.2],
      [3.1, 0.57, 0.59, 1.63],
      [-4.6, 0.57, 0.59, 1.63],
      [-5.7, 0.48, 0.75, 1.79],
      [-6.7, 0.15, 1.19, 2.23],
    ];
    const pod = (r, bottom, top) => {
      const low = Math.min(0.48, (top - bottom) / 2),
        y = bottom + low;
      return Array.from({ length: 20 }, (_, i) => {
        const s = Math.sin((i * Math.PI) / 10),
          c = Math.cos((i * Math.PI) / 10);
        return [
          side * 1.28 + Math.sign(s) * Math.pow(Math.abs(s), 2 / 2.6) * r,
          y + Math.sign(c) * Math.pow(Math.abs(c), 2 / 2.6) * (c > 0 ? top - y : low),
        ];
      });
    };
    loft(
      sd,
      stations.map(([z, r, bottom, top]) => ({ z, points: pod(r, bottom, top) })),
      paint,
    );
    for (const z of [2.9, 1.35, -0.7, -2.75, -4.5])
      outline(
        sd,
        pod(0.575, 0.585, 1.635).map((q) => [...q, z]),
        0.003,
        trim,
      );
    for (const z of [2.95, -1.1, -4.1]) {
      sd.box([0.01, 0.16, 0.2], [side * 1.856, 1.13, z], paint);
      sd.ring(0.054, 0.009, [side * 1.863, 1.17, z], metal, 'x');
    }
    sd.finish();
    // Forward twin wheels and aft singles: four oleo legs, not a tailwheel layout.
    for (const [z, x, dual] of [
      [1.63, 1.55, true],
      [-5.228, 1.41, false],
    ]) {
      d.rod([side * x, 1.0, z], [side * x, 0.38, z], 0.058, metal);
      d.rod([side * (x - 0.2), 0.91, z + 0.25], [side * x, 0.46, z], 0.032, paint);
      for (const off of dual ? [-0.145, 0.145] : [0])
        wheel(d, [side * x + off, 0.38, z], 0.38, 0.23, rubber, metal, paint);
    }
    d.box([0.06, 0.06, 0.09], [side * 1.3, 2.93, 4.55], side < 0 ? d.green : d.red);
    d.rod([side * 1.6, 0.7, 4.35], [side * 1.6, 0.7, 3.45], 0.026, trim);
    d.rod([side * 1.27, 1.02, 4.35], [side * 1.6, 0.7, 4.35], 0.02, trim);
    d.rod([side * 1.27, 1.02, 3.45], [side * 1.6, 0.7, 3.45], 0.02, trim);
  }
  // Rear loading ramp: its seam and side rails lie on the rising aft belly. The skin's own
  // section at z (between lofted rings), its half width at height y on the belly corner, and a
  // point of the section stood 5 mm off the skin.
  const skinRing = (z) => {
    let i = rings.findIndex((r, k) => k < rings.length - 1 && z <= r.z && z >= rings[k + 1].z);
    if (i < 0) i = rings.length - 2;
    const u = (rings[i].z - z) / (rings[i].z - rings[i + 1].z);
    return rings[i].points.map((q, j) => q.map((v, k) => v + (rings[i + 1].points[j][k] - v) * u));
  };
  const bellyX = (ring, y) => {
    for (let j = SIDE_TOP + 1; j < n / 2; j++) {
      const a = ring[j],
        c = ring[j + 1];
      if (y <= a[1] && y >= c[1]) return a[0] + ((c[0] - a[0]) * (y - a[1])) / (c[1] - a[1] || 1);
    }
    return y > ring[SIDE_TOP + 1][1] ? ring[SIDE_TOP + 1][0] : 0;
  };
  const onBelly = (ring, [x, y], z) => {
    const cy = (ring[0][1] + ring[n / 2][1]) / 2,
      reach = Math.hypot(x, y - cy) || 1;
    return [x + (x / reach) * 0.005, y + ((y - cy) / reach) * 0.005, z];
  };
  // The seam crosses under the belly at two stations and climbs the corners between them. It
  // was a flat rectangle at the fuselage's full width, standing up to 0.3 m off the tapering
  // tail with the two side rails beside it in the air.
  const rampEdge = (z, y) => {
    const ring = skinRing(z),
      x = bellyX(ring, y);
    return [
      [x, y],
      // The ring's lower half (belly corners and keel) below the seam's own corners.
      ...ring.slice(SIDE_TOP + 1, n - SIDE_TOP).filter((q) => q[1] < y && Math.abs(q[0]) < x),
      [-x, y],
    ].map((q) => onBelly(ring, q, z));
  };
  const rampSide = (side, z0, y0, z1, y1, steps) =>
    Array.from({ length: steps + 1 }, (_, k) => {
      const u = k / steps,
        z = z0 + (z1 - z0) * u,
        y = y0 + (y1 - y0) * u,
        ring = skinRing(z);
      return onBelly(ring, [side * bellyX(ring, y), y], z);
    });
  outline(
    d,
    [
      ...rampEdge(-7.2, 1.63),
      ...rampSide(-1, -7.2, 1.63, -7.83, 2.23, 4).slice(1, -1),
      ...rampEdge(-7.83, 2.23).reverse(),
      ...rampSide(1, -7.83, 2.23, -7.2, 1.63, 4).slice(1, -1),
    ],
    0.006,
    trim,
  );
  for (const side of [-1, 1])
    outline(d, rampSide(side, -6.85, 1.31, -7.76, 2.15, 5), 0.022, metal, false);
  // Pylons: flat upright sides under a large-radius crown (aft pylon close-up and rear photos).
  const pylon = (z, w, b, t) => ({
    z,
    points: [
      [-w, b],
      ...Array.from({ length: 11 }, (_, k) => {
        const a = ((k - 5) * Math.PI) / 10,
          s = Math.sin(a),
          y = t - Math.min(0.4, (t - b) * 0.75);
        return [
          w * Math.sign(s) * Math.pow(Math.abs(s), 2 / 3.4),
          y + (t - y) * Math.pow(Math.cos(a), 2 / 3.4),
        ];
      }),
      [w, b],
    ],
  });
  loft(
    d,
    [
      // Head-on photo (fleet reference exterior-1): about 1.0 m wide (0.27 of the pod span in
      // the photo and the 3-view). Its front face rises from the cockpit roof behind the
      // windscreen header (right-side photo); no overhang. Side photos of 06-08021 put the
      // flat crest about 1.1 m over the cabin roof, just under the swashplate: at 4.0 m it stood
      // 0.45 m under the hub over a long bare mast, a stubby hump beside the tall aft pylon.
      pylon(6.12, 0.3, 2.95, 3.55),
      pylon(6.0, 0.46, 3.0, 4.02),
      pylon(5.85, 0.52, 3.06, FORWARD_CREST),
      pylon(5.0, 0.48, 3.2, 4.14),
      pylon(4.4, 0.39, 3.2, 3.62),
      pylon(4.15, 0.3, 3.2, 3.3),
    ],
    paint,
  );
  loft(
    d,
    [
      // Published height 5.68 m to the top of the aft head puts the hub near 5.5 m.
      pylon(-4.0, 0.48, 3.17, 3.35),
      pylon(-4.72, 0.7, 3.19, 4.95),
      pylon(-5.76, 0.73, 3.16, 5.17),
      pylon(-6.72, 0.65, 3.05, 5.1),
      pylon(-7.45, 0.43, 2.87, 4.6),
    ],
    paint,
  );
  for (const side of [-1, 1]) {
    d.box([0.015, 0.25, 0.36], [side * 0.505, 3.43, 5.45], trim);
    for (const z of [-5.0, -6.0, -7.0])
      for (let i = 0; i < 10; i++)
        d.add(new T.SphereGeometry(0.0035, 5, 3), metal, [
          side * (z < -6.5 ? 0.5 : 0.72),
          3.35 + i * 0.125,
          z,
        ]);
    // Oil-cooler intake louvres up the aft pylon's leading face, each set on the face at its own
    // height and kept to the flat middle of the crown. They used to stand 0.3 m behind the face,
    // inside the pylon, with only their ends showing through its flanks.
    for (let i = 0; i < 8; i++) {
      const y = 3.52 + i * 0.105,
        u = (y - 3.35) / (4.95 - 3.35),
        w = (0.48 + 0.22 * u) * 0.7 - 0.03;
      d.box([w, 0.045, 0.018], [side * (0.03 + w / 2), y, -4.004 - 0.72 * u], trim);
    }
    // T55 engine pods are outboard of the rear pylon with forward intake domes.
    const eg = group(root, `CH47-engine-${side}`, [side * 1.35, 3.21, -5.8]),
      ed = detailKit(eg, 'T55');
    loft(
      ed,
      [
        [0.98, 0.25],
        [0.73, 0.47],
        [-0.5, 0.45],
        [-0.94, 0.32],
      ].map(([z, r]) => ({
        z,
        points: Array.from({ length: 20 }, (_, i) => [
          Math.sin((i * Math.PI) / 10) * r,
          Math.cos((i * Math.PI) / 10) * r,
        ]),
      })),
      paint,
      { caps: false },
    );
    ed.add(new T.SphereGeometry(1, 20, 10).scale(0.43, 0.43, 0.19), paint, [0, 0, 0.74]);
    ed.ring(0.38, 0.028, [0, 0, 0.87], trim);
    ed.rod([0, 0, 0.94], [0, 0, 1.43], 0.05, paint);
    ed.add(
      new T.CylinderGeometry(0.31, 0.31, 0.4, 20, 1, true).rotateX(Math.PI / 2),
      metal,
      [0, 0, -0.98],
    );
    ed.add(new T.CircleGeometry(0.29, 20).rotateY(Math.PI), trim, [0, 0, -1.19]);
    ed.ring(0.31, 0.026, [0, 0, -1.19], metal);
    ed.finish();
  }
  d.rod([0, 3.24, 3.1], [0, 3.56, 3.1], 0.018, trim);
  d.rod([0, 3.56, 3.1], [0, 3.56, 2.7], 0.014, trim);
  d.rod([0, 3.25, -1.8], [0, 3.64, -1.9], 0.02, paint);
  // Beacon standing on the cabin roof (3.25 m, and the cabin's own ceiling, so it is not sunk
  // through it); it used to hover 2.5 cm over the skin.
  d.box([0.065, 0.07, 0.065], [0, 3.287, 1.2], d.red);
  for (const side of [-1, 1]) {
    d.rod([side * 0.4, 1.36, 7.43], [side * 0.8, 1.37, 7.65], 0.012, trim);
    d.ring(0.065, 0.014, [side * 0.55, 1.48, 7.44], paint);
    d.add(new T.CircleGeometry(0.05, 16), glass, [side * 0.55, 1.48, 7.455]);
  }
  // Intermeshing counter-rotating three-bladed heads at published longitudinal spacing.
  // The swashplate rings sit on each pylon's crest (5.17 m aft): the stationary one on the
  // crest and the rotating one 7 cm over it, where the pitch links start. The rotating ring
  // used to ride up to 17 cm higher, under the hub, while the links ended 3 cm from the lower
  // ring (aft) or inside the pylon (forward).
  for (const [i, z, y, crest] of [
    [0, 5.9309, 4.43, FORWARD_CREST],
    [1, -5.9309, 5.5, 5.17],
  ]) {
    const mast = group(root, `CH47-mast-${i}`, [0, y, z]),
      md = detailKit(mast, 'mast'),
      rise = 0.07;
    md.rod([0, -0.43, 0], [0, 0, 0], 0.13, metal);
    md.ring(0.37, 0.04, [0, crest - y, 0], trim, 'y');
    // The stationary ring rims a fairing round the mast that funnels down into the pylon (part
    // of the painted shell). The forward head stands at the front edge of its pylon's crest,
    // and the bare ring and the mast's foot hung out over the front slope with nothing under.
    d.add(new T.CylinderGeometry(0.37, 0.13, 0.5, 20), paint, [0, crest - 0.252, z]);
    md.ring(0.27, 0.035, [0, crest - y + rise, 0], metal, 'y');
    // The rotating swashplate is a plate on the mast with that ring as its rim: the bare ring
    // hung round the mast touching nothing.
    md.add(new T.CylinderGeometry(0.255, 0.255, 0.04, 20), metal, [0, crest - y + rise, 0]);
    md.finish();
    const rotor = group(mast, `rotor-${i}`),
      rd = detailKit(rotor, 'hub');
    rd.add(new T.SphereGeometry(1, 16, 8).scale(0.3, 0.17, 0.3), metal, [0, 0, 0]);
    for (let b = 0; b < 3; b++) {
      const bg = group(rotor, `CH47-blade-${i}-${b}`),
        bd = detailKit(bg, 'blade');
      bg.rotation.y = (-(90 + b * 120) * Math.PI) / 180;
      bd.rod([0.1, 0, 0], [1.02, 0, 0], 0.07, metal);
      // Pitch link from the rotating swashplate's rim up to the pitch housing.
      bd.rod([0.25, crest - y + rise, 0.14], [0.83, -0.02, 0.14], 0.025, metal);
      bd.box([0.3, 0.15, 0.35], [0.67, 0, 0], trim);
      wing(
        bd,
        [
          [0.95, 0, 0.4064, -0.4064],
          [7.6, -0.15, 0.4064, -0.4064],
          [9.144, -0.33, 0.38, -0.4],
        ],
        trim,
        0.04,
      );
      bd.box([0.11, 0.015, 0.77], [8.99, -0.29, -0.01], paint);
      bd.finish();
    }
    rd.finish();
  }
  d.finish();
  const interior = cockpit(root, { paint, trim, metal }, rings);
  cleanGeometry(root);
  return {
    root,
    frame: ch47Frame(),
    enginePoints: [],
    visual: {
      rotors: [
        { node: 'rotor-0', axis: 'y', multiplier: 1 },
        { node: 'rotor-1', axis: 'y', multiplier: -1 },
      ],
      gearNodes: [],
      flaps: [],
      ailerons: [],
      animation: { bindings: [] },
      interior,
    },
  };
}
function wheel(d, p, r, w, rubber, metal, paint) {
  d.add(new T.CylinderGeometry(r * 0.85, r * 0.85, w, 24).rotateZ(Math.PI / 2), rubber, p);
  for (const s of [-1, 1]) {
    d.ring(r * 0.82, r * 0.18, [p[0] + s * w * 0.3, p[1], p[2]], rubber, 'x');
    d.add(new T.CylinderGeometry(r * 0.48, r * 0.48, 0.025, 18).rotateZ(Math.PI / 2), paint, [
      p[0] + s * w * 0.52,
      p[1],
      p[2],
    ]);
    d.ring(r * 0.38, 0.012, [p[0] + s * w * 0.57, p[1], p[2]], metal, 'x');
  }
}
const cylinder = (r, h, at, rotation = [0, 0, 0], sides = 16, r2 = r) =>
  place(new T.CylinderGeometry(r2, r, h, sides), at, rotation);
/**
 * The Chinook cyclic grip, base at the origin, up +Y, trigger toward +Z: a round hand-hold under a
 * head swept well forward, its crown carrying the trim beep hat and the cargo-hook release, a
 * thumb pad with the AFCS and hover buttons on the pilot's side and the ICS trigger in front.
 */
function chinookGripInto(b, P) {
  const L = (rows) =>
    loftUp(
      rows.map(([y, cz, rx, rz, power = 2.2]) => ({
        y,
        points: contour(0, cz, rx, rz, 16, power),
      })),
    );
  b.add(
    P.alloy,
    lathe(
      [
        [0, -0.022],
        [0.019, -0.022],
        [0.02, 0.002],
        [0.018, 0.01],
        [0, 0.01],
      ],
      14,
    ),
  );
  b.add(
    P.grip,
    L([
      [0.006, 0, 0.019, 0.019],
      [0.05, 0.002, 0.021, 0.021],
      [0.09, 0.008, 0.021, 0.022],
      [0.112, 0.02, 0.024, 0.028, 2.6],
      [0.128, 0.032, 0.025, 0.033, 2.8],
      [0.14, 0.038, 0.021, 0.03, 2.6],
      [0.146, 0.04, 0.012, 0.018, 2.4],
    ]),
  );
  b.add(P.black, cylinder(0.006, 0.008, [0, 0.146, 0.026], [0.35, 0, 0], 12));
  b.add(
    P.black,
    place(new T.SphereGeometry(0.0048, 10, 6), [0, 0.15, 0.028], [0, 0, 0], [1, 0.55, 1]),
  );
  b.add(P.red, cylinder(0.0048, 0.006, [-0.011, 0.142, 0.05], [0.35, 0, 0], 10));
  b.add(P.grip, place(roundedBox([0.03, 0.03, 0.012], 0.005, 1), [0, 0.124, 0.004], [-0.45, 0, 0]));
  for (const x of [-0.008, 0.008])
    b.add(P.black, cylinder(0.0042, 0.006, [x, 0.126, -0.003], [Math.PI / 2 - 0.45, 0, 0], 10));
  b.add(
    P.black,
    tube(
      [
        [0, 0.112, 0.05],
        [0, 0.098, 0.062],
        [0, 0.082, 0.056],
      ],
      0.0055,
      8,
    ),
  );
}
/** The Chinook cyclic from its pivot in the deck: a boot, the tube bent aft through `path` and
 * the grip on its end. */
function chinookCyclic(d, { path, tubeMaterial, palette }) {
  const P = partPalette(palette),
    b = partBatch();
  const points = [];
  for (let i = 0; i < path.length - 1; i++)
    for (let k = 0; k < (i === path.length - 2 ? 5 : 4); k++)
      points.push(path[i].map((v, j) => v + (path[i + 1][j] - v) * (k / 4)));
  b.add(tubeMaterial ?? P.black, tube(points, 0.017, 12));
  b.add(
    P.tread,
    lathe(
      [
        [0, 0],
        [0.065, 0],
        [0.06, 0.016],
        [0.042, 0.03],
        [0.036, 0.06],
        [0.026, 0.085],
        [0.022, 0.1],
        [0, 0.1],
      ],
      14,
      28,
    ),
  );
  b.emit(d);
  const top = points.at(-1),
    back = points.at(-2);
  chinookGripInto(b, P);
  b.emit(d, top, [Math.atan2(top[2] - back[2], top[1] - back[1]), 0, 0]);
}
/**
 * The Chinook thrust control lever from its pivot in the side console to `end` ([0, rise, run]):
 * the lever arm and an upright pistol grip on its tip, the thumb switches (trim beep, searchlight,
 * hover hold) on its crown and the release trigger in front; no twist grip, the engines run
 * from the condition levers overhead.
 */
function thrustControlLever(d, { end, palette, tubeMaterial }) {
  const P = partPalette(palette),
    b = partBatch();
  const length = Math.hypot(end[1], end[2]),
    pitch = Math.atan2(end[1], end[2]),
    along = [Math.PI / 2, 0, 0];
  b.add(
    P.tread,
    lathe(
      [
        [0, -0.04],
        [0.045, -0.04],
        [0.043, -0.022],
        [0.03, -0.008],
        [0.026, 0.02],
        [0, 0.02],
      ],
      12,
    ).rotateX(Math.PI / 2),
  );
  b.add(tubeMaterial ?? P.black, cylinder(0.0185, length, [0, 0, length / 2], along, 14));
  b.add(P.steel, place(roundedBox([0.05, 0.05, 0.06], 0.01, 1), [0, 0, length]));
  b.emit(d, [0, 0, 0], [-pitch, 0, 0]);
  const g = partBatch(),
    tip = [0, end[1] + 0.02, end[2]];
  g.add(
    P.grip,
    loftUp(
      [
        [0, 0, 0.02, 0.024],
        [0.04, 0.004, 0.021, 0.026],
        [0.08, 0.008, 0.022, 0.028],
        [0.1, 0.01, 0.024, 0.031],
        [0.112, 0.01, 0.02, 0.026],
      ].map(([y, cz, rx, rz]) => ({ y, points: contour(0, cz, rx, rz, 16, 2.4) })),
    ),
  );
  g.add(P.black, place(roundedBox([0.036, 0.006, 0.04], 0.003, 1), [0, 0.113, 0.01]));
  g.add(P.black, cylinder(0.0065, 0.008, [0.006, 0.118, 0.016], [0, 0, 0], 12));
  for (const [x, z] of [
    [-0.01, -0.004],
    [0.01, -0.004],
  ]) {
    g.add(P.alloy, cylinder(0.004, 0.004, [x, 0.118, z], [0, 0, 0], 8));
    g.add(
      P.alloy,
      place(new T.CylinderGeometry(0.0013, 0.002, 0.013, 8), [x, 0.125, z - 0.002], [-0.3, 0, 0]),
    );
  }
  g.add(P.red, cylinder(0.0045, 0.006, [-0.012, 0.117, 0.024], [0, 0, 0], 10));
  g.add(
    P.black,
    tube(
      [
        [0, 0.085, 0.034],
        [0, 0.072, 0.046],
        [0, 0.058, 0.04],
      ],
      0.0055,
      8,
    ),
  );
  g.emit(d, tip, [0.15, 0, 0]);
}
/** An engine condition lever hanging from the overhead quadrant: a flat bar under a round
 * fluted knob, pivot at the origin, the lever down local +Y. */
function conditionLever(d, P, length = 0.085) {
  const b = partBatch();
  b.add(P.alloy, place(roundedBox([0.008, length, 0.016], 0.002, 1), [0, length / 2, 0]));
  b.add(
    P.grip,
    place(
      lathe(
        [
          [0.006, 0],
          [0.016, 0.004],
          [0.019, 0.016],
          [0.017, 0.028],
          [0.011, 0.034],
          [0, 0.035],
        ],
        14,
      ),
      [0, length, 0],
    ),
  );
  b.emit(d);
}
function cockpit(root, m, rings) {
  const parts = partPalette();
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'CH47-cockpit'),
    bindings = [],
    face = mat('CH47-panel', '#30363a'),
    shell = mat('CH47-console', '#373d3e', { roughness: 0.85 }),
    deck = mat('CH47-deck', '#565c5a', { roughness: 0.94 }),
    wall = mat('CH47-bulkhead', LINING, { roughness: 0.93, side: T.DoubleSide }),
    seat = mat('CH47-seat', '#33383a', { roughness: 0.94 }),
    canvas = mat('CH47-troop-seat', '#54584a', { roughness: 0.96 }),
    belt = mat('CH47-harness', '#504f41'),
    z = 6.72,
    k = 0.1524 / 104,
    px = (u) => (887 - u) * k,
    // The glareshield meets the windscreen sill, as the Army photograph shows: no skin between them.
    py = (v) => 2.03 - (v - 800) * k,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz],
    // Windscreen sill height at x: ring 3's crown, from the centre line out to the flat side.
    crown = rings[3].points.slice(0, SIDE_TOP + 1),
    sill = (x) => {
      const ax = Math.abs(x),
        i = Math.max(
          1,
          crown.findIndex(([cx]) => cx >= ax),
        );
      if (crown.at(-1)[0] < ax) return crown.at(-1)[1];
      const [x0, y0] = crown[i - 1],
        [x1, y1] = crown[i];
      return y0 + ((y1 - y0) * (ax - x0)) / (x1 - x0 || 1);
    };
  // Posts, headers and door frames in the lining's own gray.
  root.userData.cabinLining = {
    frame: LINING,
    ceiling: LINING,
    wall: LINING,
    floor: '#575e5a',
    sill: '#545b58',
  };
  // Central MFD scale uses Collins' 6x8-inch active display; outer banks retain photo perspective.
  const contour = [
    [370, 817],
    [690, 807],
    [750, 767],
    [1015, 767],
    [1050, 809],
    [1342, 823],
    [1375, 975],
    [1030, 1007],
    [745, 1008],
    [415, 971],
  ].map(([u, v]) => at(u, v));
  sheet(d, contour, face, [0, 0, -1]);
  // The forward end drops so the box stays under the sloping nose skin.
  const forward = (p) => [p[0], p[1] - 0.14, z + 0.2];
  sheet(d, contour.map(forward), m.trim, [0, 0, 1]);
  for (let i = 0; i < contour.length; i++) {
    const a = contour[i],
      b = contour[(i + 1) % contour.length];
    quad(d, a, b, forward(b), forward(a), m.trim, [0, 1, 0]);
  }
  const brow = [
    [225, 800],
    [305, 758],
    [465, 723],
    [575, 721],
    [695, 741],
    [842, 742],
    [1015, 739],
    [1135, 719],
    [1254, 722],
    [1430, 764],
    [1490, 806],
  ]
    .map(([u, v]) => at(u, 800 - (800 - v) * 0.5, -0.015))
    // Held just under the windscreen sill (ring 3), which falls round the shoulders: the outer
    // ends of the hood stood up to 4 cm above it, through the skin beside the windscreen.
    .map(([x, y, zz]) => [x, Math.min(y, sill(x) - 0.012), zz]);
  sheet(d, [...brow, ...contour.slice(0, 6).reverse()], m.trim, [0, 0, -1]);
  for (let i = 0; i < brow.length - 1; i++) {
    const a = brow[i],
      b = brow[i + 1];
    quad(d, a, b, [b[0], b[1] - 0.17, z + 0.24], [a[0], a[1] - 0.17, z + 0.24], m.trim, [0, 1, 0]);
  }
  outline(d, brow, 0.022, m.trim, false);
  // Five 6 by 8 in displays: the map beside each pilot's flight page, the engines between them.
  for (const [name, u, v, page, title] of [
    ['CH47-pilot-map', 1109, 895, 'nd'],
    ['CH47-pilot-pfd', 1259, 901, 'pfd'],
    ['CH47-engine-display', 887, 919, 'engine', 'ENGINE'],
    ['CH47-copilot-map', 644, 894, 'nd'],
    ['CH47-copilot-pfd', 508, 899, 'pfd'],
  ])
    glassScreen(cabin, name, {
      at: at(u, v, -0.014),
      size: [0.1524, 0.2032],
      page,
      title,
      style: 'collins',
      engine: 'turboshaft',
      engines: 2,
      bezel: {
        width: [0.019, 0.02],
        depth: 0.022,
        colour: '#202528',
        keyColour: '#454c50',
        keys: { top: 6, bottom: 6, left: 8, right: 8 },
        knobs: [[-0.083, -0.112, 0.0075]],
      },
    });
  // A standby display each side of the engine page, a clock under one and the display dimmers
  // under both.
  const ins = instrumentGeometry(cabin, 'CH47', { style: 'military', flange: true });
  for (const [i, u] of [786, 979].entries()) {
    glassScreen(cabin, `CH47-standby-${i}`, {
      at: at(u, 850, -0.012),
      size: [0.056, 0.058],
      page: 'standby',
      style: 'collins',
      bezel: { width: 0.01, depth: 0.018, knobs: [[0.03, -0.034, 0.0045]] },
    });
    switchPanel(cabin, `CH47-display-dim-${i}`, {
      at: at(u, 976, -0.004),
      size: [0.074, 0.05],
      rows: i ? [['k BRT', 'T MSTR LT']] : [['k BRT', 'T NVG']],
      detail: 0.5,
      screws: false,
    });
  }
  ins.clock('clock', at(979, 921, -0.004), 0.024, 9.4);
  switchPanel(cabin, 'CH47-radar-altimeter-set', {
    at: at(786, 921, -0.004),
    size: [0.074, 0.05],
    rows: [['k LO SET', 'k HI SET']],
    detail: 0.5,
    screws: false,
  });
  // Engine fire T-handles at the head of the centre panel (Army cockpit photograph): a plate in a
  // yellow-and-black hatched border, the ENG 1 (left) and ENG 2 handles side by side and the
  // discharge button between them. It sits below the hood's rounded lip (down to 2.05 m), which
  // hides anything above 2.04 m from the seats, and above the engine display's bezel (1.985 m).
  {
    const fy = 2.0115,
      fw = 0.19,
      fh = 0.05,
      band = 0.008;
    d.box([fw, fh, 0.006], [0, fy, z - 0.003], parts.yellow);
    const dash = (x, y) => {
      d.box([0.003, 0.0075, 0.0012], [x, y, z - 0.0066], parts.black).rotation.z = 0.6;
    };
    for (let i = 0; i < 13; i++)
      for (const s of [-1, 1]) dash(-fw / 2 + 0.008 + i * 0.0145, fy + s * (fh / 2 - band / 2));
    for (const s of [-1, 1])
      for (const dy of [-0.01, 0, 0.01]) dash(s * (fw / 2 - band / 2), fy + dy);
    d.box([fw - 2 * band, fh - 2 * band, 0.004], [0, fy, z - 0.008], m.trim);
    for (const s of [-1, 1]) {
      d.box([0.008, 0.008, 0.008], [s * 0.042, fy - 0.005, z - 0.014], parts.steel);
      d.box([0.062, 0.012, 0.01], [s * 0.042, fy - 0.005, z - 0.023], parts.steel);
      d.text(
        s > 0 ? 'ENG 1' : 'ENG 2',
        [s * 0.042, fy + 0.01, z - 0.0102],
        0.005,
        Math.PI,
        d.ivory,
      );
    }
    d.add(new T.CylinderGeometry(0.006, 0.006, 0.006, 12).rotateX(Math.PI / 2), parts.black, [
      0,
      fy + 0.009,
      z - 0.013,
    ]);
  }
  // The canted console under the engine page carries the two keypad units; the centre console
  // runs on aft between the seats with the radio and system panels.
  const [[canted, cantedLong], [console, consoleLong]] = centreConsole(
      d,
      cabin,
      'CH47-pedestal',
      [
        [1.735, 6.735],
        [1.545, 6.53],
        [1.42, 5.72],
      ],
      { half: 0.243, floor: 1.155, front: [1.6, 6.9], material: shell },
    ),
    cantedHalf = cantedLong / 2,
    head = consoleLong / 2;
  for (const s of [-1, 1]) {
    avionicsUnit(canted, `CH47-cdu-${s}`, 'cdu', {
      at: [s * 0.162, cantedHalf - 0.139, -0.006],
      style: 'collins',
      lines: [
        '  CAAS FPN 01',
        'WPT  BRG  DIST',
        '03  047   8.4',
        '04  051  12.6',
        'GS   ETE',
        '118  06:24',
      ],
      colour: '#24292c',
      keyColour: '#4a5155',
    });
    avionicsUnit(console, `CH47-radio-${s}`, 'tuner', {
      at: [s * 0.162, head - 0.062, -0.006],
      style: 'collins',
      lines: ['UHF 251.00 243.00'],
      colour: '#24292c',
    });
    switchPanel(console, `CH47-ics-${s}`, {
      at: [s * 0.162, head - 0.178, -0.004],
      size: [0.146, 0.142],
      title: s > 0 ? 'CPLT ICS' : 'PLT ICS',
      rows: [
        ['T 1', 'T 2', 'T 3', 'D 4', 'D 5'],
        ['K VOL', 'T AUX', 'T NAV', 'K MODE'],
      ],
      detail: 0.42,
    });
  }
  switchPanel(canted, 'CH47-caution-panel', {
    at: [0, cantedHalf - 0.139, -0.004],
    size: [0.146, 0.22],
    title: 'CAUTION',
    rows: [
      ['A !ENG 1 FAIL', 'A !ENG 2 FAIL'],
      ['A XMSN OIL', 'A XMSN CHIP'],
      ['A HYD 1', 'A HYD 2'],
      ['A GEN 1', 'A GEN 2'],
      ['A FUEL LOW', 'A PARK BRK'],
      ['B TEST', 'B RESET'],
    ],
    detail: 0.42,
  });
  switchPanel(console, 'CH47-flight-control-panel', {
    at: [0, head - 0.112, -0.004],
    size: [0.146, 0.19],
    title: 'DAFCS',
    rows: [
      ['K AFCS', 'A *1 ON', 'A *2 ON'],
      ['T HDG', 'T ALT', 'T HOVER'],
      ['G CYCLIC TRIM', 'k FWD', 'k AFT'],
    ],
    detail: 0.42,
  });
  switchPanel(console, 'CH47-cargo-hook', {
    at: [0, head - 0.29, -0.004],
    size: [0.146, 0.15],
    title: 'CARGO HOOK',
    rows: [
      ['K SEL', 'T MSTR'],
      ['G EMER REL ALL', 'T RAMP'],
    ],
    detail: 0.42,
  });
  switchPanel(console, 'CH47-steering', {
    at: [0, head - 0.45, -0.004],
    size: [0.146, 0.15],
    rows: [['P PARKING BRAKE'], ['H'], ['T SWIVEL', 'K STEER']],
    weights: [0.35, 0.8, 1],
    detail: 0.42,
  });
  for (const s of [-1, 1]) {
    switchPanel(console, `CH47-transponder-${s}`, {
      at: [s * 0.162, head - 0.32, -0.004],
      size: [0.146, 0.125],
      title: s > 0 ? 'IFF' : 'CMWS',
      rows:
        s > 0
          ? [
              ['N 1200', 'K MODE'],
              ['T M1', 'T M2', 'T M3', 'T M4'],
            ]
          : [
              ['A *READY', 'K SELECT'],
              ['G ARM', 'T AUDIO', 'B TEST'],
            ],
      detail: 0.42,
    });
    // Padded wrist rests at the aft end.
    d.add(
      place(
        cushion([0.15, 0.045, 0.24], { radius: 0.02, across: 4, along: 5 }),
        [s * 0.162, 1.468, 5.89],
        [-0.153, 0, 0],
      ),
      seat,
    );
  }
  // The cockpit deck is a step above the cargo floor, which sits level with the door sills
  // (about 1.0 m in the right-side photos); the deck's deep aft face closes the step.
  fittedFloor(d, rings, deck, { y: 1.155, front: 7.1, back: 5.0, width: 2.22, thickness: 0.2 });
  fittedFloor(d, rings, deck, { y: 0.98, front: 5.0, back: -4.8, width: 2.22, thickness: 0.05 });
  for (const side of [-1, 1]) {
    const x = side * 0.57;
    crewSeat(d, 'armoured', {
      at: [x, 1.52, 6.0],
      floor: 0.365,
      palette: { cushion: seat, trim: seat, shell, strap: belt },
    });
    // Deck-mounted cyclic jogged aft, the Chinook grip on top (Army CH-47F cockpit photos).
    const cg = group(cabin, `CH47-cyclic-${side}`, [x, 1.16, 6.27]),
      cd = detailKit(cg, 'cyclic');
    chinookCyclic(cd, {
      path: [
        [0, 0, 0],
        [0, 0.28, 0],
        [0, 0.39, -0.06],
        [0, 0.47, -0.085],
        [0, 0.58, -0.09],
      ],
      tubeMaterial: m.trim,
      palette: parts,
    });
    cd.finish();
    bindings.push(
      { node: cg.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.15 },
      { node: cg.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.15 },
    );
    const lg = group(cabin, `CH47-thrust-${side}`, [x + 0.28, 1.3, 5.72]),
      ld = detailKit(lg, 'thrust');
    // Thrust control lever with its upright switch grip (the Chinook's collective).
    thrustControlLever(ld, { end: [0, 0.27, 0.4], tubeMaterial: m.trim, palette: parts });
    ld.finish();
    bindings.push({ node: lg.name, source: 'power', property: 'rotation', axis: 'x', scale: -0.4 });
    for (const j of [-1, 1]) {
      const g = group(cabin, `CH47-pedal-${side}-${j}`, [x + j * 0.14, 1.27, 6.94]),
        dd = detailKit(g, 'pedal');
      pedalGeometry(dd, {
        style: 'heli',
        side: j,
        scale: 1.15,
        drop: 0.045,
        lean: 0.45,
        palette: parts,
      });
      dd.finish();
      bindings.push({
        node: g.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        scale: -j * 0.04,
      });
    }
  }
  // The bulkhead behind the crew, with the companionway through it to the cargo cabin.
  cockpitBulkhead(d, root, {
    z: 4.78,
    yFrom: 1.0,
    yTo: 3.18,
    material: wall,
    normal: [0, 0, 1],
    holes: [
      [
        [-0.42, 1.03],
        [0.42, 1.03],
        [0.42, 2.72],
        [0.3, 2.86],
        [-0.3, 2.86],
        [-0.42, 2.72],
      ],
    ],
  });
  outline(
    d,
    [
      [-0.42, 1.03, 4.79],
      [-0.42, 2.72, 4.79],
      [-0.3, 2.86, 4.79],
      [0.3, 2.86, 4.79],
      [0.42, 2.72, 4.79],
      [0.42, 1.03, 4.79],
    ],
    0.022,
    shell,
    false,
  );
  // Avionics shelves fill the bulkhead's forward face beside the companionway.
  const rack = group(cabin, 'CH47-avionics-rack', [0, 0, 4.98]);
  rack.rotation.y = Math.PI;
  for (const s of [-1, 1]) {
    d.box([0.5, 1.5, 0.2], [s * 0.74, 1.93, 4.885], shell);
    for (const [i, y] of [1.42, 1.78, 2.14, 2.5].entries())
      switchPanel(rack, `CH47-avionics-${s}-${i}`, {
        at: [-s * 0.74, y, -0.006],
        size: [0.44, 0.3],
        title: ['GPU', 'DCU', 'IBS', 'CVR/FDR'][i],
        rows: [['P', 'C PWR', 'A *OK', 'P'], ['-']],
        detail: 0.16,
      });
  }
  cabinFrames(d, (zz) => skinSection(root, zz), shell, {
    at: [5.485],
    centre: [0, 2.0],
    width: 0.07,
    deep: 0.035,
    down: 2.0,
  });
  // The cargo cabin's frames, and its troop seats along both walls facing inward.
  for (const zz of [4.3, 2.8, 1.3, -0.2, -1.7, -3.2, -4.7]) {
    outline(
      d,
      [
        [-1.12, 1.03, zz],
        [-1.12, 2.7, zz],
        [-0.8, 3.02, zz],
        [0, 3.12, zz],
        [0.8, 3.02, zz],
        [1.12, 2.7, zz],
        [1.12, 1.03, zz],
      ],
      0.025,
      shell,
      false,
    );
    if (zz > 4) continue;
    for (const side of [-1, 1])
      slingSeat(d, {
        at: [side * 1.06, 1.42, zz + 0.75],
        rotation: [0, (-side * Math.PI) / 2, 0],
        floor: 0.42,
        width: 1.42,
        plain: true,
        canvas,
        tube: m.metal,
      });
  }
  // A deep overhead console fills the roof between the pilots (Army cockpit photograph looking
  // forward): its top follows the roof lining 1-2 cm under it (probed), and a narrower nose runs
  // on down the header's slope to the centre windscreen's top, inside the solid skin there (the
  // upper panes start outboard of 0.3 m). Black switch panels hang under both.
  const og = group(cabin, 'CH47-overhead', [0, 2.95, 5.48]),
    od = detailKit(og, 'overhead'),
    local = ([zz, y]) => [y - 2.95, zz - 5.48];
  const prism = (profile, hw) => {
    const pts = profile.map(local),
      [cy, cz] = pts.reduce(([a, b], [y, zz]) => [a + y / pts.length, b + zz / pts.length], [0, 0]);
    for (const s of [-1, 1])
      sheet(
        od,
        pts.map(([y, zz]) => [s * hw, y, zz]),
        m.trim,
        [s, 0, 0],
      );
    for (let i = 0; i < pts.length; i++) {
      const [ya, za] = pts[i],
        [yb, zb] = pts[(i + 1) % pts.length];
      let ny = zb - za,
        nz = ya - yb;
      if (ny * ((ya + yb) / 2 - cy) + nz * ((za + zb) / 2 - cz) < 0) [ny, nz] = [-ny, -nz];
      quad(od, [-hw, ya, za], [hw, ya, za], [hw, yb, zb], [-hw, yb, zb], m.trim, [0, ny, nz]);
    }
  };
  prism(
    [
      [5.005, 2.9175],
      [5.005, 3.175],
      [5.955, 3.03],
      [5.955, 2.9175],
    ],
    0.345,
  );
  prism(
    [
      [5.955, 2.9175],
      [5.955, 3.03],
      [6.05, 2.96],
      [6.15, 2.88],
      [6.2, 2.81],
      [6.25, 2.73],
      [6.25, 2.69],
    ],
    0.3,
  );
  // Panels under the console and down its sloping nose. Each page's top is aft, as it reads with
  // the head tipped back.
  const up = group(og, 'CH47-overhead-panels', [0, -0.0335, 0]);
  up.rotation.x = -Math.PI / 2;
  const names = ['ENG 1', 'AFCS', 'HYD', 'FUEL', 'LTG', 'ICS', 'XMSN', 'NAV', 'APU', 'HTR'];
  for (const [title, col, row, rows] of [
    ['NO 1 DC BUS', 1, 0, breakers(['BUS', 'BUS', 'BUS', 'BUS'], 6, names)],
    [
      'HYD',
      0,
      0,
      [
        ['T PWR XFER 1', 'T PWR XFER 2'],
        ['G FLT CONTR', 'T STEER'],
        ['T MAINT', 'T RAMP PWR'],
      ],
    ],
    ['NO 2 DC BUS', -1, 0, breakers(['BUS', 'BUS', 'BUS', 'BUS'], 6, names)],
    [
      'EXT LTG',
      1,
      1,
      [
        ['K FORM', 'T POSN', 'T ANTI COL'],
        ['T SLT', 'T LDG', 'K NVG'],
      ],
    ],
    [
      'ELECT',
      0,
      1,
      [
        ['T GEN 1', 'T GEN 2', 'T APU GEN'],
        ['T BATT', 'T EMER', 'T UTIL'],
      ],
    ],
    [
      'ANTI-ICE',
      -1,
      1,
      [
        ['T PITOT', 'T W/S CPLT', 'T W/S PLT'],
        ['T CTR', 'K WIPER', 'T HTR'],
      ],
    ],
    [
      'CPLT LTG',
      1,
      2,
      [
        ['K FLT INST', 'K CTR INST'],
        ['K CONSOLE', 'K FLOOD'],
      ],
    ],
    [
      'ENGINE',
      0,
      2,
      [
        ['T FADEC 1', 'K NR %', 'T FADEC 2'],
        ['T LOAD', 'G OSPD TEST', 'T START'],
      ],
    ],
    [
      'PLT LTG',
      -1,
      2,
      [
        ['K FLT INST', 'K CTR INST'],
        ['K CONSOLE', 'K FLOOD'],
      ],
    ],
  ])
    switchPanel(up, `CH47-overhead-${title.toLowerCase().replaceAll(/[ /]/g, '-')}`, {
      at: [col * 0.228, 0.345 - row * 0.255, 0],
      size: [0.22, 0.245],
      title,
      rows,
      detail: 0.34,
    });
  // The nose's sloping underside, from the console's foot at 5.955 m to 2.69 m at the header.
  const fg = group(cabin, 'CH47-overhead-nose', [0, (2.9175 + 2.69) / 2, (5.955 + 6.25) / 2]);
  fg.rotation.x = -Math.atan2(6.25 - 5.955, 2.9175 - 2.69);
  for (const [title, x, rows] of [
    ['APU', 0.196, [['T APU START'], ['G FIRE EXT'], ['T HOIST', 'T DOME']]],
    [
      'FUEL CONTR',
      0,
      [
        ['K XFEED', 'T REFUEL'],
        ['T L MAIN', 'T R MAIN'],
        ['T L AUX', 'T R AUX'],
      ],
    ],
    ['TROOP WARN', -0.196, [['A *GREEN', 'A !RED'], ['T ALARM', 'T LT'], ['K TEST']]],
  ])
    switchPanel(fg, `CH47-nose-${title.toLowerCase().replaceAll(' ', '-')}`, {
      at: [x, 0, -0.001],
      size: [0.19, 0.34],
      title,
      rows,
      detail: 0.34,
    });
  // Engine control quadrant at the forward end: slots and detents for the two condition levers.
  switchPanel(up, 'CH47-engine-quadrant', {
    at: [0, -0.39, 0],
    size: [0.62, 0.155],
    rows: [
      ['P ENG 1', 'P STOP', 'P ENG COND', 'P STOP', 'P ENG 2'],
      ['-', 'P GND', '-', 'P GND', '-'],
      ['-', 'P FLT', '-', 'P FLT', '-'],
    ],
    detail: 0.34,
  });
  for (const x of [-0.15, 0.15]) od.box([0.012, 0.004, 0.13], [x, -0.0345, 0.4], parts.black);
  od.finish();
  // ENG 1 and ENG 2 condition levers (STOP / GROUND / FLIGHT), moving together as the engine
  // master: forward is FLIGHT. They hang from the quadrant, so their rest pose is upside down.
  for (const x of [0.15, -0.15]) {
    const lever = group(og, `CH47-condition-lever-${x > 0 ? 1 : 2}`, [x, -0.033, 0.4]);
    lever.rotation.x = Math.PI;
    const lk = detailKit(lever, lever.name);
    conditionLever(lk, parts, 0.075);
    lk.finish();
    lever.userData.aircraftControl = {
      action: 'engine',
      motion: { property: 'rotation', axis: 'x', scale: -0.7, offset: 0.35 },
    };
  }
  d.finish();
  return {
    nodes: ['cockpit'],
    bindings: [...bindings, ...ins.bindings],
    derived: ins.derived,
  };
}

/** Index of the +X side's upper corner in `section` rings (its mirror is ring length - 5). */
const SIDE_TOP = 5;
/** Forward pylon crest height over the mast, just under the 4.43 m hub. */
const FORWARD_CREST = 4.24;
/** 22-point fuselage section in the template's point order (top, +X side, keel): superelliptic
 * roof shoulders `upper` tall and belly corners `lower` tall (exponents n, m) joined by a flat,
 * upright side from index SIDE_TOP to SIDE_TOP + 1, so window sheets stay planar. */
function section(w, b, t, upper, lower, n = 4, m = 3) {
  const steps = [18, 36, 54, 72, 90].map((a) => (a * Math.PI) / 180),
    top = steps.map((a) => [
      w * Math.pow(Math.sin(a), 2 / n),
      t - upper + upper * Math.pow(Math.cos(a), 2 / n),
    ]),
    bottom = [...steps]
      .reverse()
      .map((a) => [
        w * Math.pow(Math.sin(a), 2 / m),
        b + lower - lower * Math.pow(Math.cos(a), 2 / m),
      ]),
    half = [...top, ...bottom];
  return [[0, t], ...half, [0, b], ...half.reverse().map(([x, y]) => [-x, y])];
}

/** Nose dome from a fuselage ring at z0 to a rounded tip at z1: quarter-ellipse in plan,
 * blended toward a straight taper in profile by `wedge` (0 = elliptical, 1 = conical). */
function noseDome(d, ring, z0, z1, tipY, material, wedge = 0) {
  const points = ring.flatMap((q, i) => {
    const n = ring[(i + 1) % ring.length];
    return [q, [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]];
  });
  loft(
    d,
    [0, 0.35, 0.62, 0.82, 0.94, 0.99].map((u) => {
      const s = Math.sqrt(1 - u * u),
        sy = s * (1 - wedge) + (1 - u) * wedge;
      return {
        z: z0 + (z1 - z0) * u,
        points: points.map(([x, y]) => [x * s, tipY + (y - tipY) * sy]),
      };
    }),
    material,
  );
}
