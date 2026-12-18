/**
 * 'attraction_miniature_railway': a ride-on park line with a timber booking office,
 * iron platform canopy, grass-covered tunnel and a little two-door engine house.
 * The running line is dimensioned from the host train's oval at the track centre.
 */
import './install-deterministic-math.mjs';
import {
  box,
  circle2,
  lathe,
  linear,
  plate,
  sweep,
  triangle,
  tube,
  verticalFrame,
} from './attraction-structure-kit.mjs';
import { beam } from './authored-structure-mesh.mjs';

const palette = {
  rail: '#5a5f66',
  sleeper: '#6f5a42',
  ballast: '#9a958c',
  turf: '#6f9a4a',
  stone: '#a59b88',
  arch: '#cbbea7',
  cream: '#efe7d0',
  green: '#2f5d46',
  roof: '#5c6670',
  white: '#f2efe8',
  shed: '#8a3f2f',
  red: '#bd4036',
  glass: '#567477',
  brass: '#bc985d',
  tank: '#638484',
  planks: '#a68b68',
};
const c = Object.fromEntries(Object.entries(palette).map(([name, hex]) => [name, linear(hex)]));
const radius = 8.5;
const halfStraight = 11;
const halfGauge = 0.092;
const railWidth = 0.03;
const arcLength = Math.PI * radius;
const lap = 44 + 2 * arcLength;

// (x,z) is the rail centreline, (nx,nz) the unit vector pointing out of the oval.
function arcFrame(cx, angle) {
  const nx = Math.cos(angle),
    nz = Math.sin(angle);
  return { x: cx + radius * nx, z: radius * nz, nx, nz };
}

function route(distance) {
  if (distance <= 22) return { x: distance - halfStraight, z: radius, nx: 0, nz: 1 };
  if (distance < 22 + arcLength) return arcFrame(11, Math.PI / 2 - (distance - 22) / radius);
  if (distance <= 44 + arcLength)
    return { x: 11 - (distance - 22 - arcLength), z: -radius, nx: 0, nz: -1 };
  return arcFrame(-11, -Math.PI / 2 - (distance - 44 - arcLength) / radius);
}

function at(frame, offset, y) {
  return [frame.x + frame.nx * offset, y, frame.z + frame.nz * offset];
}

function face(out, part, a, b, d, e, tint) {
  triangle(out, part, [a, b, d], tint);
  triangle(out, part, [a, d, e], tint);
}

// The back straight and its turnout share material all the way through the points
// and frog. Merge the intersecting flat strips before emitting tops and side walls.
const siding = [
  [-11, 0],
  [-8, 0.32],
  [-5, 1.45],
  [-2, 3.03],
  [0, 3.68],
  [2, 3.9],
  [11, 3.9],
];
function yardBand(out, part, offsets, width, y0, y1, tint) {
  for (let i = 1; i < siding.length; i++) {
    const [x0, d0] = siding[i - 1],
      [x1, d1] = siding[i];
    const bands = offsets.flatMap((offset) =>
      [0, 1].map((branch) => {
        const edge = (t) => -radius + offset - branch * (d0 + (d1 - d0) * t);
        return { lo: (t) => edge(t) - width / 2, hi: (t) => edge(t) + width / 2, branch };
      }),
    );
    const edges = bands.flatMap(({ lo, hi }) => [lo, hi]);
    const cuts = [0, 1];
    for (const [j, a] of edges.entries()) {
      for (const b of edges.slice(j + 1)) {
        const start = a(0) - b(0),
          end = a(1) - b(1);
        if (start * end < 0) cuts.push(start / (start - end));
      }
    }
    cuts.sort((a, b) => a - b);
    for (let k = 1; k < cuts.length; k++) {
      const u = cuts[k - 1],
        v = cuts[k],
        mid = (u + v) / 2;
      if (v - u < 0.000001) continue;
      const merged = [];
      for (const band of [...bands].sort((a, b) => a.lo(mid) - b.lo(mid))) {
        const last = merged.at(-1);
        if (!last || band.lo(mid) > last.hi(mid)) merged.push({ ...band });
        else if (band.hi(mid) > last.hi(mid)) last.hi = band.hi;
      }
      for (const { lo, hi, branch } of merged) {
        const p = (t, edge, y) => [x0 + (x1 - x0) * t, y, edge(t)];
        const a = p(u, lo, y0),
          b = p(v, lo, y0),
          d = p(v, hi, y0),
          e = p(u, hi, y0);
        const A = p(u, lo, y1),
          B = p(v, lo, y1),
          D = p(v, hi, y1),
          E = p(u, hi, y1);
        face(out, part, a, b, d, e, tint);
        face(out, part, A, E, D, B, tint);
        face(out, part, a, A, B, b, tint);
        face(out, part, e, d, D, E, tint);
        if (i === siding.length - 1 && v === 1 && branch) face(out, part, b, B, D, d, tint);
      }
    }
  }
}

function railway(out) {
  // From the back-left joint around the west bend, across the front, to the back-right joint.
  const frames = [];
  for (let i = 0; i <= 24; i++) frames.push(arcFrame(-11, -Math.PI / 2 - (i * Math.PI) / 24));
  for (let i = 0; i <= 24; i++) frames.push(arcFrame(11, Math.PI / 2 - (i * Math.PI) / 24));
  const railOffset = halfGauge + railWidth / 2;
  for (const [part, offsets, width, y0, y1, tint] of [
    ['gravel', [0], 0.9, -0.3, 0.08, c.ballast],
    ['metal', [-railOffset, railOffset], railWidth, 0.12, 0.16, c.rail],
  ]) {
    for (const offset of offsets) {
      const section = [
        [-width / 2, y0],
        [width / 2, y0],
        [width / 2, y1],
        [-width / 2, y1],
      ];
      let previous;
      for (const frame of frames) {
        const next = section.map(([w, y]) => at(frame, offset + w, y));
        if (previous)
          for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4;
            face(out, part, previous[i], next[i], next[j], previous[j], tint);
          }
        previous = next;
      }
    }
    yardBand(out, part, offsets, width, y0, y1, tint);
  }
  const count = Math.round(lap / 0.4);
  for (let i = 0; i < count; i++) {
    const f = route((i * lap) / count);
    let outer = 0.3;
    if (f.nz === -1 && f.x >= -11 && f.x <= 11) {
      const j = siding.findIndex(([x], index) => index > 0 && x >= f.x);
      const [a, da] = siding[j - 1],
        [b, db] = siding[j];
      const offset = da + ((db - da) * (f.x - a)) / (b - a);
      if (offset <= 0.65) outer += offset;
      else
        beam(
          out,
          'wood',
          at(f, offset - 0.3, 0.1),
          at(f, offset + 0.3, 0.1),
          0.08,
          0.04,
          c.sleeper,
        );
    }
    beam(out, 'wood', at(f, -0.3, 0.1), at(f, outer, 0.1), 0.08, 0.04, c.sleeper);
  }
}

// Loft a horseshoe round the actual curve. The lining and turf share their edges,
// leaving the full width of the arch open from rail level to the opposite portal.
function tunnel(out) {
  const segments = 10;
  const ringAt = (s) => arcFrame(-11, Math.PI - s / radius);
  function profiles(s, masonry) {
    const bulge = Math.cos((s * Math.PI) / 9);
    const width = masonry ? 2.05 : 1.99 + 1.55 * bulge;
    const height = masonry ? 2.15 : 2.11 + 0.91 * bulge;
    const frame = ringAt(s);
    const inner = [at(frame, -0.7, -0.31)],
      outer = [at(frame, -width, -0.31)];
    for (let i = 0; i <= segments; i++) {
      const a = (Math.PI * i) / segments;
      inner.push(at(frame, -0.7 * Math.cos(a), 1.06 + 0.7 * Math.sin(a)));
      const shoulder = masonry ? 1.35 : 0.07;
      const crown = masonry ? Math.min(1, 1.5 * Math.sin(a)) : Math.sin(a);
      const drift = masonry ? 0 : bulge * (0.27 + 0.19 * Math.sin(0.9 * s)) * crown;
      const crest = masonry ? 0 : bulge * Math.sin(2 * a) * 0.14;
      outer.push(
        at(frame, -width * Math.cos(a) + drift, shoulder + (height - shoulder) * crown + crest),
      );
    }
    inner.push(at(frame, 0.7, -0.31));
    outer.push(at(frame, width, -0.31));
    return { inner, outer };
  }
  // Each stone headwall sits proud of the turf cut. The straight arch stones
  // straddle the spring line and make the opening readable against the hillside.
  for (const [start, end, stone] of [
    [-4.71, -4.5, true],
    [-4.5, 4.5, false],
    [4.5, 4.71, true],
  ]) {
    const n = stone ? 1 : 7;
    let prev = profiles(start, stone);
    for (let k = 1; k <= n; k++) {
      const next = profiles(start + ((end - start) * k) / n, stone);
      for (let j = 0; j < prev.inner.length - 1; j++) {
        const h = j + 1;
        face(out, 'stone', prev.inner[j], next.inner[j], next.inner[h], prev.inner[h], c.stone);
        face(
          out,
          stone ? 'stone' : 'turf',
          prev.outer[j],
          prev.outer[h],
          next.outer[h],
          next.outer[j],
          stone ? c.stone : c.turf,
        );
        if (stone) {
          const side = start < 0 ? prev : next;
          const panel = [side.inner[j], side.inner[h], side.outer[h], side.outer[j]];
          if (start > 0) panel.reverse();
          face(out, 'stone', ...panel, c.stone);
        }
      }
      for (const j of [0, prev.inner.length - 1]) {
        const bottom = [prev.inner[j], prev.outer[j], next.outer[j], next.inner[j]];
        if (j > 0) bottom.reverse();
        face(out, 'stone', ...bottom, c.stone);
      }
      prev = next;
    }
  }
  // Close the exposed backs of the projecting stone parapets at the turf seams.
  for (const sign of [-1, 1]) {
    const s = sign * 4.5,
      earth = profiles(s, false).outer,
      stone = profiles(s, true).outer;
    for (let j = 0; j + 1 < earth.length; j++) {
      const panel = [earth[j], earth[j + 1], stone[j + 1], stone[j]];
      if (sign < 0) panel.reverse();
      face(out, 'stone', ...panel, c.stone);
    }
    const f = ringAt(sign * 4.72);
    const frame = verticalFrame([f.x, 0, f.z], [sign * f.nz, 0, -sign * f.nx]);
    for (let i = 0; i < 11; i++) {
      const a = (i * Math.PI) / 11 + 0.009,
        b = ((i + 1) * Math.PI) / 11 - 0.009;
      const outer = i === 5 ? 1.0 : 0.93;
      const pt = (r, angle) => [r * Math.cos(angle), 1.06 + r * Math.sin(angle)];
      plate(
        out,
        'stone',
        frame,
        [pt(0.706, a), pt(outer, a), pt(outer, b), pt(0.706, b)],
        [],
        0.09,
        c.arch,
      );
    }
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const lo = 0.01 + i * 0.35,
          hi = lo + 0.34;
        plate(
          out,
          'stone',
          frame,
          [
            [0.7 * side, lo],
            [0.94 * side, lo],
            [0.94 * side, hi],
            [0.7 * side, hi],
          ],
          [],
          0.085,
          c.arch,
        );
      }
  }
}

function bookingOffice(out) {
  // A single pitched timber shell with the gable toward the park approach.
  const zFront = 14.0,
    zBack = 11.5;
  const gable = verticalFrame([0, 0, (zFront + zBack) / 2], [0, 0, 1]);
  plate(
    out,
    'wood',
    gable,
    [
      [-2, 0.26],
      [2, 0.26],
      [2, 3.35],
      [0, 4.55],
      [-2, 3.35],
    ],
    [],
    2.5,
    c.cream,
  );
  box(out, 'stone', [-2.05, -0.4, 11.46], [2.05, 0.32, 14.04], c.stone);
  sweep(
    out,
    'stone',
    [
      [14.01, -0.3],
      [15.71, -0.3],
      [15.71, 0.02],
      [14.38, 0.32],
      [14.01, 0.32],
    ],
    -0.66,
    0.66,
    c.stone,
  );
  const roof = verticalFrame([0, 0, 12.75], [0, 0, 1]);
  plate(
    out,
    'metal',
    roof,
    [
      [-2.23, 3.205],
      [0, 4.543],
      [2.23, 3.205],
      [2.23, 3.33],
      [0, 4.668],
      [-2.23, 3.33],
    ],
    [],
    2.93,
    c.roof,
  );
  for (const z of [11.29, 14.21]) {
    const verge = verticalFrame([0, 0, z], [0, 0, 1]);
    for (const side of [-1, 1]) {
      // A pierced timber verge follows the pitch, with a pendant on each tail.
      const shape = [
        [0, 4.55],
        [2.22, 3.218],
        [2.22, 3.01],
        [2.1, 2.92],
      ];
      for (let i = 9; i >= 0; i--) {
        const x = i * 0.21;
        shape.push([x + 0.09, 4.36 - 0.6 * (x + 0.09)], [x, 4.27 - 0.6 * x]);
      }
      const holes = [0.63, 1.47].map((x) => circle2(side * x, 4.425 - 0.6 * x, 0.05, 6));
      plate(
        out,
        'wood',
        verge,
        shape.map(([x, y]) => [side * x, y]),
        holes,
        0.075,
        c.green,
      );
    }
  }
  for (const x of [-1.94, 1.94])
    for (const z of [11.5, 14.0])
      box(out, 'wood', [x - 0.085, 0.32, z - 0.046], [x + 0.085, 3.34, z + 0.046], c.green);
  // A door and two booking windows on both the platform and village elevations.
  for (const [wall, sign] of [
    [zFront, 1],
    [zBack, -1],
  ]) {
    function panel(x, y, width, height, depth, offset, tint, part = 'wood') {
      const z = wall + sign * offset;
      box(
        out,
        part,
        [x - width / 2, y, z - depth / 2],
        [x + width / 2, y + height, z + depth / 2],
        tint,
      );
    }
    for (const x of [-1.23, 1.23]) {
      panel(x, 1.16, 0.91, 1.12, 0.09, 0.025, c.green);
      panel(x, 1.24, 0.74, 0.97, 0.032, 0.075, c.glass, 'metal');
      panel(x, 1.24, 0.044, 0.97, 0.028, 0.099, c.cream);
      panel(x, 1.83, 0.74, 0.049, 0.022, 0.12, c.cream);
      panel(x, 1.12, 1.0, 0.075, 0.2, 0.056, c.green);
    }
    panel(0, 0.32, 1.02, 2.12, 0.082, 0.026, c.green);
    panel(0, 1.44, 0.65, 0.78, 0.035, 0.075, c.glass, 'metal');
    panel(0, 0.5, 0.7, 0.78, 0.035, 0.075, c.tank);
    panel(0.34, 1.29, 0.09, 0.05, 0.08, 0.086, c.brass, 'metal');
    // Blank enamel nameboard with a narrow cream border.
    panel(0, 2.6, 2.5, 0.46, 0.1, 0.034, c.cream);
    panel(0, 2.65, 2.4, 0.36, 0.036, 0.092, c.green);
  }
  const clock = verticalFrame([0, 0, 14.065], [0, 0, 1]);
  plate(out, 'metal', clock, circle2(0, 3.55, 0.42, 24), [], 0.14, c.green);
  const dial = verticalFrame([0, 0, 14.14], [0, 0, 1]);
  plate(out, 'metal', dial, circle2(0, 3.55, 0.36, 24), [], 0.035, c.cream);
  for (let i = 0; i < 12; i++) {
    const a = (2 * Math.PI * i) / 12;
    const tick = (r) => [r * Math.sin(a), 3.55 + r * Math.cos(a), 14.163];
    beam(out, 'metal', tick(0.28), tick(0.335), 0.022, 0.025, c.green);
  }
  beam(out, 'metal', [0, 3.55, 14.17], [-0.15, 3.65, 14.17], 0.035, 0.035, c.rail);
  beam(out, 'metal', [0, 3.55, 14.18], [0.21, 3.69, 14.18], 0.032, 0.028, c.rail);
  box(out, 'stone', [1.17, 3.8, 12.75], [1.55, 4.77, 13.18], c.shed);
  box(out, 'stone', [1.13, 4.72, 12.71], [1.59, 4.85, 13.22], c.stone);
}

function platform(out) {
  const ramp = [
    [-6.35, -0.38],
    [6.35, -0.38],
    [6.35, 0.018],
    [5, 0.35],
    [-5, 0.35],
    [-6.35, 0.018],
  ];
  plate(out, 'stone', verticalFrame([0, 0, 10.3], [0, 0, 1]), ramp, [], 2.5, c.stone);
  const edge = [
    [-6.35, 0.018],
    [-5, 0.35],
    [5, 0.35],
    [6.35, 0.018],
    [6.35, 0.029],
    [5, 0.362],
    [-5, 0.362],
    [-6.35, 0.029],
  ];
  plate(out, 'wood', verticalFrame([0, 0, 9.129], [0, 0, 1]), edge, [], 0.16, c.white);
  // The canopy's low eave clears the platform by 2.4 m even under its valance.
  sweep(
    out,
    'metal',
    [
      [9.03, 2.96],
      [11.55, 3.25],
      [11.55, 3.37],
      [9.03, 3.08],
    ],
    -4.55,
    4.55,
    c.roof,
  );
  for (const x of [-4.13, -1.48, 1.48, 4.13])
    for (const z of [9.37, 11.24]) {
      const y = 2.99 + (z - 9.03) * 0.115;
      lathe(
        out,
        'metal',
        [
          [0, 0.347],
          [0.095, 0.347],
          [0.095, 0.52],
          [0.052, 0.59],
          [0.052, y - 0.17],
          [0.105, y],
          [0, y],
        ],
        6,
        c.green,
        { center: [x, z] },
      );
      for (const side of [-1, 1]) {
        if (Math.abs(x + side * 0.46) > 4.55) continue;
        beam(out, 'metal', [x, y - 0.23, z], [x + side * 0.44, y + 0.02, z], 0.049, 0.055, c.green);
      }
    }
  const scallop = [
    [-4.55, 3.025],
    [4.55, 3.025],
    [4.55, 2.85],
  ];
  for (let i = 0; i < 30; i++) {
    const x = 4.55 - (i * 9.1) / 30,
      pitch = 9.1 / 30;
    scallop.push(
      [x - pitch * 0.3, 2.835],
      [x - pitch * 0.5, 2.76],
      [x - pitch * 0.7, 2.835],
      [x - pitch, 2.85],
    );
  }
  plate(out, 'wood', verticalFrame([0, 0, 9.04], [0, 0, 1]), scallop, [], 0.075, c.cream);
  for (const x of [-3.2, 3.2]) {
    for (const dx of [-0.5, 0.5]) {
      box(out, 'metal', [x + dx - 0.04, 0.34, 10.77], [x + dx + 0.04, 0.76, 11.09], c.green);
      beam(out, 'metal', [x + dx, 0.68, 11.0], [x + dx, 1.2, 11.11], 0.055, 0.06, c.green);
    }
    box(out, 'wood', [x - 0.72, 0.735, 10.73], [x + 0.72, 0.8, 11.06], c.planks);
    box(out, 'wood', [x - 0.72, 0.99, 11.07], [x + 0.72, 1.19, 11.13], c.green);
  }
  bookingOffice(out);
}

function engineShed(out) {
  const z = -12.4;
  for (const side of [-1, 1]) {
    const wall = z + side * 1.445;
    box(out, 'wood', [3.45, -0.32, wall - 0.055], [10.45, 2.45, wall + 0.055], c.shed);
    for (let i = 0; i < 14; i++) {
      const x = 3.57 + 0.51 * i,
        outer = wall + side * 0.06;
      box(out, 'wood', [x - 0.024, 0.04, outer - 0.018], [x + 0.024, 2.42, outer + 0.018], c.shed);
    }
    for (const x of [5.45, 8.45]) {
      const frame = wall + side * 0.084,
        pane = wall + side * 0.112;
      box(out, 'wood', [x - 0.62, 1.16, frame - 0.035], [x + 0.62, 2.0, frame + 0.035], c.planks);
      box(out, 'metal', [x - 0.55, 1.24, pane - 0.018], [x + 0.55, 1.92, pane + 0.018], c.glass);
      box(
        out,
        'wood',
        [x - 0.024, 1.23, pane + side * 0.025 - 0.014],
        [x + 0.024, 1.93, pane + side * 0.025 + 0.014],
        c.planks,
      );
    }
    // The two ledged doors are folded open towards the arriving locomotive.
    const hinge = [3.46, wall],
      tip = [2.14, wall + side * 0.34];
    const axis = [tip[0] - hinge[0], tip[1] - hinge[1]];
    const length = Math.hypot(...axis);
    const n = [-axis[1] / length, axis[0] / length];
    const frame = verticalFrame(
      [(hinge[0] + tip[0]) / 2, 0, (hinge[1] + tip[1]) / 2],
      [n[0], 0, n[1]],
    );
    plate(
      out,
      'wood',
      frame,
      [
        [-length / 2, 0.11],
        [length / 2, 0.11],
        [length / 2, 2.39],
        [-length / 2, 2.39],
      ],
      [],
      0.09,
      c.shed,
    );
    for (const y of [0.4, 2.12])
      beam(
        out,
        'wood',
        frame.point(-0.64, y, 0.058),
        frame.point(0.64, y, 0.058),
        0.049,
        0.112,
        c.planks,
      );
    beam(
      out,
      'wood',
      frame.point(-0.6, 0.45, 0.058),
      frame.point(0.6, 2.07, 0.058),
      0.05,
      0.1,
      c.planks,
    );
  }
  for (const x of [3.49, 10.42])
    sweep(
      out,
      'wood',
      [
        [z - 1.5, 2.41],
        [z + 1.5, 2.41],
        [z, 3.29],
      ],
      x - 0.045,
      x + 0.045,
      c.shed,
    );
  // The buffer sits behind the shed. A second open doorway keeps the rail visible.
  sweep(
    out,
    'metal',
    [
      [z - 1.69, 2.34],
      [z, 3.33],
      [z + 1.69, 2.34],
      [z + 1.69, 2.44],
      [z, 3.43],
      [z - 1.69, 2.44],
    ],
    3.22,
    10.68,
    c.roof,
  );
  for (const zz of [z - 0.2, z + 0.2])
    beam(out, 'metal', [10.91, 0.08, zz], [10.58, 0.48, zz], 0.08, 0.08, c.rail);
  box(out, 'wood', [10.51, 0.42, z - 0.37], [10.66, 0.57, z + 0.37], c.red);
}

function crossing(out) {
  const x = 8.25;
  for (const side of [-1, 1]) {
    const z = (r) => radius + side * r;
    sweep(
      out,
      'gravel',
      [
        [z(0.44), -0.27],
        [z(5.3), -0.27],
        [z(5.3), 0.018],
        [z(1.45), 0.058],
        [z(0.47), 0.157],
        [z(0.44), 0.157],
      ],
      x - 0.86,
      x + 0.86,
      c.ballast,
    );
    const postZ = z(1.43),
      endZ = z(2.98);
    box(out, 'wood', [x - 1.02, -0.32, postZ - 0.075], [x - 0.86, 1.12, postZ + 0.075], c.white);
    const gateX = x - 0.89;
    for (const y of [0.32, 0.89])
      beam(out, 'wood', [gateX, y, postZ], [gateX, y, endZ], 0.063, 0.09, c.white);
    for (const zz of [postZ + side * 0.09, endZ])
      box(
        out,
        'wood',
        [gateX - 0.035, 0.24, zz - 0.045],
        [gateX + 0.035, 1.01, zz + 0.045],
        c.white,
      );
    beam(
      out,
      'wood',
      [gateX + 0.033, 0.37, postZ + side * 0.08],
      [gateX + 0.033, 0.86, endZ],
      0.048,
      0.071,
      c.white,
    );
    tube(
      out,
      'metal',
      [gateX + 0.05, 0.64, z(2.18)],
      [gateX + 0.08, 0.64, z(2.18)],
      0.16,
      c.red,
      12,
    );
  }
  // Three timber strips leave a narrow flangeway on either side of each rail.
  for (const [a, b] of [
    [-0.47, -0.132],
    [-0.082, 0.082],
    [0.132, 0.47],
  ])
    box(out, 'wood', [x - 0.86, 0.115, radius + a], [x + 0.86, 0.16, radius + b], c.planks);
}

function lineside(out) {
  const x = -6.85,
    z = 9.55;
  lathe(
    out,
    'metal',
    [
      [0, -0.34],
      [0.14, -0.34],
      [0.14, 0.32],
      [0.075, 0.41],
      [0.065, 3.12],
      [0.091, 3.17],
      [0.048, 3.28],
      [0, 3.31],
    ],
    8,
    c.white,
    { center: [x, z] },
  );
  const signal = verticalFrame([x, 0, z + 0.07], [0, 0, 1]);
  plate(
    out,
    'metal',
    signal,
    [
      [-1.06, 2.74],
      [0.18, 2.74],
      [0.2, 2.93],
      [-1.06, 2.99],
    ],
    [],
    0.062,
    c.red,
  );
  box(out, 'metal', [x + 0.76, 2.743, z + 0.1], [x + 0.9, 2.964, z + 0.113], c.white);
  tube(out, 'metal', [x, 2.84, z + 0.09], [x, 2.84, z + 0.135], 0.087, c.brass, 10);

  // Riveted tank on an open, cross-braced trestle, with a swan-neck filling pipe.
  const tx = -7.6,
    tz = -5.75;
  for (const dx of [-0.63, 0.63])
    for (const dz of [-0.63, 0.63]) {
      beam(
        out,
        'wood',
        [tx + dx * 1.21, -0.34, tz + dz * 1.21],
        [tx + dx, 2.61, tz + dz],
        0.16,
        0.16,
        c.sleeper,
      );
    }
  for (const s of [-1, 1]) {
    beam(
      out,
      'wood',
      [tx - 0.72, 0.42, tz + s * 0.7],
      [tx + 0.64, 2.37, tz + s * 0.64],
      0.085,
      0.11,
      c.planks,
    );
    beam(
      out,
      'wood',
      [tx + s * 0.7, 0.42, tz + 0.72],
      [tx + s * 0.64, 2.37, tz - 0.64],
      0.085,
      0.11,
      c.planks,
    );
  }
  box(out, 'wood', [tx - 0.94, 2.47, tz - 0.94], [tx + 0.94, 2.66, tz + 0.94], c.sleeper);
  lathe(
    out,
    'metal',
    [
      [0, 2.65],
      [1.05, 2.65],
      [1.09, 2.72],
      [1.09, 3.83],
      [1.12, 3.85],
      [1.12, 3.93],
      [0.18, 4.12],
      [0, 4.13],
    ],
    20,
    c.tank,
    { center: [tx, tz] },
  );
  for (const y of [2.78, 3.38]) {
    lathe(
      out,
      'metal',
      [
        [1.08, y],
        [1.112, y],
        [1.112, y + 0.052],
        [1.08, y + 0.052],
        [1.08, y],
      ],
      20,
      c.rail,
      { center: [tx, tz] },
    );
  }
  tube(out, 'metal', [tx, 2.97, tz - 1.05], [tx, 2.97, tz - 2.35], 0.08, c.rail, 8);
  tube(out, 'metal', [tx, 3.025, tz - 2.31], [tx, 2.67, tz - 2.31], 0.105, c.rail, 8);
}

function build(out) {
  railway(out);
  tunnel(out);
  platform(out);
  crossing(out);
  engineShed(out);
  lineside(out);
}

export const miniatureRailway = {
  id: 'attraction_miniature_railway',
  recipe: 'attraction-miniature-railway-model.mjs',
  title: 'Miniature park railway',
  category: 'miniature-railway',
  brief:
    'Twin rails on timber sleepers pass a cream-and-green booking office and white-edged platform, dive under a grassy bank through keyed stone arches, then pass a water tank and the turnout to a red timber engine shed. A semaphore and open white crossing gates mark the station approach.',
  origin:
    'Y=0 is the grass surface at the centre of the oval. The station entrance faces +Z, and the booking office foundation reaches Y=-0.4 m.',
  scaleBasis:
    'The 7¼-inch-style track has 0.184 m between inner rail faces and a 0.16 m rail-head height. The platform is 10 × 2.5 m plus two 1.35 m ramps. Its edge stands 0.55 m from the front track centreline.',
  palette,
  surfaces: {
    metal: { graph: 'metal_painted', slot: 'trim', metallic: 0.22, roughness: 0.59 },
    wood: {
      graph: 'wood_plain',
      slot: 'wall',
      projection: 'long-edge',
      metallic: 0,
      roughness: 0.83,
    },
    gravel: { graph: 'gravel', slot: 'foundation', metallic: 0, roughness: 0.97 },
    stone: {
      graph: 'stone_ashlar',
      slot: 'foundation',
      projection: 'courses',
      metallic: 0,
      roughness: 0.91,
    },
    turf: { name: 'railway-bank-turf', slot: 'foundation', metallic: 0, roughness: 0.98 },
  },
  maxRelief: 0.4,
  hostPlacement: {
    overrideSize: [50, 40],
    surface: 'grass',
    notes:
      'Place at unit scale. The host train follows the oval centred at (X,Z)=(0,0), with 22 m straights from X=-11 to +11 at Z=±8.5 and radius 8.5 m semicircles centred at (-11,0) and (+11,0). Rail tops are at Y=0.16 m. The station serves the +Z straight.',
  },
  limits:
    'Static lineside infrastructure for the host-operated train. The 1.4 m wide tunnel provides 1.6 m of clearance above rail level for seated riders. Pedestrians use the level crossing and platform ramps.',
  qaCameras: [
    { name: 'eye-30m', position: [40.7, 1.7, 35.5], lookAt: [-1, 1.2, 4] },
    { name: 'platform', position: [4.78, 1.99, 9.91], lookAt: [-13, 1.56, 9.24] },
    { name: 'tunnel-entrance', position: [-16.2, 1.6, 8.4], lookAt: [-18.65, 0.8, 3.6] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 1, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.55, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
