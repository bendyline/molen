/**
 * Santa Fe's Puente Colgante: a Gisclard cable bridge with red lattice towers and two water pipes.
 *
 * Plan from OpenStreetMap: the 309 m deck, the two river piers and the tower feet on them. Heights,
 * cable points and the crown of the deck come from a camera fitted to one open photograph, with the
 * mapped tower spacing as the scale (plan-controls.json, reference-rights/open-review.md).
 *
 * How the cables work, seen from the side: straight stays run from each tower head to points about
 * 15 m apart, a few metres above the deck; ties join those points; short hangers carry the deck from
 * them. Both towers hold the point at mid-span. The thin cable from head to head only carries the
 * droppers that keep the long stays from sagging.
 */
import './install-deterministic-math.mjs';
import fs from 'node:fs';
import earcut from 'earcut';
import { cross, normalFor } from './authored-structure-mesh.mjs';
import { rgb } from './landmark-model-helpers.mjs';
import { outward } from './outward-faces.mjs';

const dir = new URL(
    '../../../content/worldgen/source/places/6d/6dk/puente_colgante_de_santa_fe/',
    import.meta.url,
  ),
  p = JSON.parse(fs.readFileSync(new URL('plan-controls.json', dir))),
  A = p.parameters,
  ref = 'palette:#ffffff',
  C = {
    steel: rgb('95493c'),
    cable: rgb('565c58'),
    road: rgb('5d5f5c'),
    pier: rgb('b2aa95'),
    accent: rgb('d9d8c7'),
  },
  surfaces = {
    steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.83, metallic: 0.25 },
    cable: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.5 },
    road: { slot: 'roof', graph: 'gravel', roughness: 0.98, metallic: 0 },
    pier: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96, metallic: 0 },
    accent: { slot: 'door', localRef: 'palette:#fffffe', roughness: 0.8, metallic: 0 },
  };
const [WEST, EAST] = A.deckEnds,
  MID = (A.towerX[0] + A.towerX[1]) / 2,
  // Cable planes and tower posts stand this far from the middle of the road.
  PLANE = A.cablePlaneZ,
  EDGE = 4.72;
const tint = (c, s) => c.map((v) => Math.min(1, v * s)),
  add = (a, b) => a.map((x, k) => x + b[k]),
  sub = (a, b) => a.map((x, k) => x - b[k]),
  scale = (a, s) => a.map((x) => x * s),
  unit = (a) => scale(a, 1 / Math.hypot(...a)),
  // Road level: two gentle slopes that round over at mid-span.
  deck = (x) => A.deckCrownY - A.deckSlope * (Math.sqrt((x - MID) ** 2 + 625) - 25);
function T(o, s, q, n, col = C[s]) {
  q = q.map((v) => v.map(Math.fround));
  const cr = cross(sub(q[1], q[0]), sub(q[2], q[0]));
  if (Math.hypot(...cr) < 1e-8) return;
  if (n && cr.reduce((v, x, k) => v + x * n[k], 0) < 0) [q[1], q[2]] = [q[2], q[1]];
  const N = normalFor(...q);
  o.addTriangle(
    s,
    ref,
    q,
    N,
    q.map((v) =>
      Math.abs(N[1]) > 0.65 ? [v[0], v[2]] : [Math.abs(N[0]) > 0.65 ? v[2] : v[0], v[1]],
    ),
    col,
  );
}
function Q(o, s, q, n, col = C[s]) {
  T(o, s, q.slice(0, 3), n, col);
  T(o, s, [q[0], q[2], q[3]], n, col);
}
function box(o, s, x, y, z, w, h, l, col = C[s]) {
  const a = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => [x + (i * w) / 2, y, z + (j * l) / 2]),
    b = a.map((v) => [v[0], y + h, v[2]]);
  Q(o, s, a.toReversed(), [0, -1, 0], col);
  Q(o, s, b, [0, 1, 0], col);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    Q(o, s, [a[i], a[j], b[j], b[i]], [a[j][2] - a[i][2], 0, a[i][0] - a[j][0]], col);
  }
}
function rod(o, s, a, b, r, d, col = C[s], shape) {
  const v = unit(sub(b, a)),
    u = unit(cross(v, Math.abs(v[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])),
    w = cross(v, u),
    N = shape ?? [0, 3, 4, 6][d];
  if (N === 0) {
    for (const q of [u, w])
      Q(
        o,
        s,
        [add(a, scale(q, -r)), add(b, scale(q, -r)), add(b, scale(q, r)), add(a, scale(q, r))],
        null,
        col,
      );
    return;
  }
  const ring = (q) =>
      Array.from({ length: N }, (_, i) =>
        add(
          q,
          add(
            scale(u, r * Math.cos((i * 2 * Math.PI) / N)),
            scale(w, r * Math.sin((i * 2 * Math.PI) / N)),
          ),
        ),
      ),
    aa = ring(a),
    bb = ring(b);
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    Q(o, s, [aa[i], aa[j], bb[j], bb[i]], sub(aa[i], a), col);
  }
  for (let i = 1; i < N - 1; i++) {
    T(o, s, [aa[0], aa[i + 1], aa[i]], scale(v, -1), col);
    T(o, s, [bb[0], bb[i], bb[i + 1]], v, col);
  }
}
/** A flat plate across the bridge: `poly` in (z, y), from `x0` to `x1`. */
function plate(o, s, poly, x0, x1, col = C[s]) {
  const ids = earcut(poly.flat()),
    V = ([z, y], x) => [x, y, z];
  for (let i = 0; i < ids.length; i += 3) {
    const a = ids.slice(i, i + 3).map((k) => poly[k]);
    T(
      o,
      s,
      a.map((q) => V(q, x0)),
      [-1, 0, 0],
      col,
    );
    T(
      o,
      s,
      a.map((q) => V(q, x1)),
      [1, 0, 0],
      col,
    );
  }
  let area = 0;
  poly.forEach(([z, y], i) => {
    const [zz, yy] = poly[(i + 1) % poly.length];
    area += z * yy - zz * y;
  });
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length],
      turn = area > 0 ? 1 : -1;
    Q(
      o,
      s,
      [V(a, x0), V(b, x0), V(b, x1), V(a, x1)],
      [0, (a[0] - b[0]) * turn, (b[1] - a[1]) * turn],
      col,
    );
  });
}
/** A flat bar on a face that looks along the bridge. */
function strip(o, x, [z0, y0], [z1, y1], w, facing) {
  const l = Math.hypot(z1 - z0, y1 - y0),
    dz = ((y1 - y0) / l) * (w / 2),
    dy = ((z1 - z0) / l) * (w / 2);
  Q(
    o,
    'steel',
    [
      [x, y0 + dy, z0 - dz],
      [x, y1 + dy, z1 - dz],
      [x, y1 - dy, z1 + dz],
      [x, y0 - dy, z0 + dz],
    ],
    [facing, 0, 0],
  );
}
function crosses(o, x, z0, z1, y0, y1, cells, along, w, facing) {
  for (let i = 0; i < cells; i++) {
    const [a, b, c, e] =
      along === 'y'
        ? [z0, z1, y0 + ((y1 - y0) * i) / cells, y0 + ((y1 - y0) * (i + 1)) / cells]
        : [z0 + ((z1 - z0) * i) / cells, z0 + ((z1 - z0) * (i + 1)) / cells, y0, y1];
    strip(o, x, [a, c], [b, e], w, facing);
    strip(o, x + facing * 0.012, [b, c], [a, e], w, facing);
  }
}
/** River pier: the mapped oval with a lip, narrowing upward. */
function pier(o, cx, cz, d) {
  const N = [3, 5, 9, 14][d],
    oval = (grow) => {
      const r = A.pierHalfWidth + grow,
        straight = A.pierHalfLength - A.pierHalfWidth,
        out = [];
      for (const end of [1, -1])
        for (let i = 0; i <= N; i++) {
          const t = (Math.PI * i) / N;
          out.push([cx + end * r * Math.cos(t), cz + end * (straight + r * Math.sin(t))]);
        }
      return out;
    },
    rings =
      d === 0
        ? [
            [A.pierBaseY, 0.35],
            [A.pierCapY, -0.25],
          ]
        : [
            [A.pierBaseY, 0.45],
            [A.pierCapY - 0.6, -0.45],
            [A.pierCapY - 0.55, -0.1],
            [A.pierCapY - 0.12, -0.1],
            [A.pierCapY, -0.3],
          ];
  const levels = rings.map(([y, grow]) => oval(grow).map(([x, z]) => [x, y, z]));
  for (let k = 0; k + 1 < levels.length; k++)
    levels[k].forEach((a, i) => {
      const j = (i + 1) % levels[k].length,
        b = levels[k][j],
        out = [(a[0] + b[0]) / 2 - cx, 0, (a[2] + b[2]) / 2 - cz];
      Q(o, 'pier', [a, b, levels[k + 1][j], levels[k + 1][i]], out);
    });
  const cap = levels.at(-1);
  for (let i = 1; i + 1 < cap.length; i++)
    T(o, 'pier', [cap[0], cap[i], cap[i + 1]], [0, 1, 0], tint(C.pier, 1.06));
}
/** One tower post: plates on its river and road sides, laced faces along the bridge. */
function post(o, cx, z, d) {
  const foot = A.pierCapY + 1.1,
    neck = A.pylonTopY - 2.8,
    road = deck(cx) + 0.16,
    door = road + 3.2,
    half = 0.875;
  if (d === 0) {
    box(o, 'steel', cx, A.pierCapY, z, 1.5, A.pylonTopY - A.pierCapY, 1.5, tint(C.steel, 0.9));
    return;
  }
  for (const side of [-1, 1]) {
    box(o, 'steel', cx, foot, z + side * 0.82, half * 2, neck - foot, 0.16);
    box(o, 'steel', cx, A.pierCapY, z + side * 0.6, 0.95, 1.1, 0.5, tint(C.steel, 0.8));
    if (d > 1) box(o, 'steel', cx, A.pierCapY, z + side * 0.6, 1.5, 0.22, 0.74);
  }
  for (const face of [-1, 1]) {
    const x = cx + face * (half - 0.04);
    for (const side of [-1, 1])
      if (d > 1) box(o, 'steel', x, foot, z + side * 0.63, 0.08, neck - foot, 0.22);
    const edge = d > 1 ? 0.52 : 0.74,
      cells = [0, 6, 16, 16][d];
    crosses(
      o,
      x - face * 0.02,
      z - edge,
      z + edge,
      door,
      neck,
      cells,
      'y',
      [0, 0.24, 0.13, 0.13][d],
      face,
    );
    crosses(
      o,
      x - face * 0.02,
      z - edge,
      z + edge,
      foot,
      deck(cx) - 0.7,
      d === 1 ? 1 : 3,
      'y',
      0.14,
      face,
    );
    if (d === 3)
      for (let k = 0; k <= cells; k++) {
        const y = door + ((neck - door) * k) / cells;
        strip(o, x - face * 0.035, [z - edge, y], [z + edge, y], 0.16, face);
      }
    // The sidewalk runs through the post under a small arch.
    const N = d === 3 ? 10 : 5,
      poly = [
        [z - edge, door + 0.1],
        [z + edge, door + 0.1],
      ];
    for (let k = 0; k <= N; k++) {
      const t = (Math.PI * k) / N;
      poly.push([z + edge * Math.cos(t), road + 1.95 + 0.5 * Math.sin(t)]);
    }
    if (d > 1) plate(o, 'steel', poly, x - 0.03, x + 0.03);
  }
  box(o, 'steel', cx, neck, z, half * 2, 2.8, 1.8);
  // Cable ends clustered round the saddles.
  for (const face of [-1, 1])
    box(o, 'cable', cx + face * 1.2, A.pylonTopY - 2.1, z, 0.66, 1.85, d > 1 ? 1.35 : 1.5);
}
/** A laced beam between the posts, its lower edge curving down into them. */
function crossbeam(o, cx, cz, [lo, hi], d, haunch = 1.25) {
  const reach = PLANE - 0.9;
  if (d === 0) {
    box(o, 'steel', cx, lo - 0.1, cz, 1.2, hi - lo, reach * 2);
    return;
  }
  box(o, 'steel', cx, hi - 0.3, cz, 1.3, 0.3, reach * 2);
  const N = [0, 2, 5, 8][d],
    low = [
      [cz - reach, lo + 0.3],
      [cz + reach, lo + 0.3],
    ];
  if (haunch)
    for (const side of [1, -1])
      for (let k = 0; k <= N; k++) {
        const t = ((side > 0 ? k : N - k) * Math.PI) / 2 / N;
        low.push([
          cz + side * (reach - haunch + haunch * Math.cos(t)),
          lo - haunch + haunch * Math.sin(t),
        ]);
      }
  else low.push([cz + reach, lo], [cz - reach, lo]);
  plate(o, 'steel', low, cx - 0.65, cx + 0.65);
  for (const face of [-1, 1])
    crosses(
      o,
      cx + face * 0.6,
      cz - reach,
      cz + reach,
      lo + 0.28,
      hi - 0.28,
      d === 1 ? 3 : 5,
      'z',
      d === 1 ? 0.24 : 0.16,
      face,
    );
}
function towers(o, d) {
  A.pylonCentres.forEach(([cx, cz]) => {
    pier(o, cx, cz, d);
    for (const side of [-1, 1]) post(o, cx, cz + side * PLANE, d);
    for (const beam of A.crossbeams) crossbeam(o, cx, cz, beam, d);
    crossbeam(o, cx, cz, A.lowerBeam, d, 0);
  });
}
/** Stations along the deck, so that every level follows its crown. */
const stations = (n) => Array.from({ length: n + 1 }, (_, i) => WEST + ((EAST - WEST) * i) / n);
function roadAndPipes(o, d) {
  const xs = stations([4, 10, 24, 44][d]);
  for (let i = 0; i + 1 < xs.length; i++) {
    const [x, xx] = [xs[i], xs[i + 1]],
      [y, yy] = [deck(x), deck(xx)],
      run = (s, [z, dy], [zz, dyy], n, col) =>
        Q(
          o,
          s,
          [
            [x, y + dy, z],
            [xx, yy + dy, z],
            [xx, yy + dyy, zz],
            [x, y + dyy, zz],
          ],
          n,
          col,
        );
    run('road', [-3, 0], [3, 0], [0, 1, 0]);
    run('steel', [-EDGE, -0.62], [EDGE, -0.62], [0, -1, 0], tint(C.steel, 0.7));
    for (const side of [-1, 1]) {
      run('pier', [side * 3, 0], [side * 3, 0.16], [0, 0, -side]);
      run('pier', [side * 3, 0.16], [side * EDGE, 0.16], [0, 1, 0]);
      run('steel', [side * EDGE, -0.62], [side * EDGE, 0.16], [0, 0, side]);
      rod(
        o,
        'steel',
        [x, y - 1.22, side * 4.15],
        [xx, yy - 1.22, side * 4.15],
        A.waterPipeRadius,
        d,
        tint(C.steel, 0.78),
        [4, 6, 8, 12][d],
      );
    }
  }
  const length = EAST - WEST;
  for (const side of [-1, 1]) {
    // Pipe joints.
    const joints = Math.round(length / [1e9, 1e9, 5.2, 2.6][d]);
    for (let i = 1; i < joints; i++) {
      const x = WEST + (length * i) / joints,
        y = deck(x) - 1.22;
      rod(
        o,
        'steel',
        [x - 0.07, y, side * 4.15],
        [x + 0.07, y, side * 4.15],
        A.waterPipeRadius + 0.08,
        d,
        C.steel,
        d === 3 ? 12 : 6,
      );
    }
    // Railing.
    const z = side * (EDGE - 0.1),
      top = 1.2;
    for (let i = 0; i + 1 < xs.length; i++)
      for (const [h, r] of [
        [
          [top, 0.05],
          [top, 0.05],
          [top, 0.05],
          [top, 0.045],
        ][d],
        ...(d > 1
          ? [
              [0.98, 0.025],
              [0.3, 0.03],
            ]
          : []),
      ])
        rod(
          o,
          'steel',
          [xs[i], deck(xs[i]) + h, z],
          [xs[i + 1], deck(xs[i + 1]) + h, z],
          r,
          d,
          C.steel,
          [0, 3, 3, 4][d],
        );
    const bars = Math.round(length / [1e9, 7.7, 1.3, 0.43][d]);
    for (let i = 0; bars && i <= bars; i++) {
      const x = WEST + 0.1 + ((length - 0.2) * i) / bars,
        main = d < 3 ? d === 1 || i % 2 === 0 : i % 6 === 0,
        w = main ? 0.05 : 0.018;
      Q(
        o,
        'steel',
        [
          [x - w, deck(x) + 0.16, z],
          [x + w, deck(x) + 0.16, z],
          [x + w, deck(x) + top, z],
          [x - w, deck(x) + top, z],
        ],
        [0, 0, side],
      );
    }
  }
  if (d > 1)
    for (let i = 1, n = d === 3 ? 60 : 30; i < n; i++) {
      const x = WEST + (length * i) / n;
      if (A.towerX.some((t) => Math.abs(t - x) < 1.4)) continue;
      box(o, 'steel', x, deck(x) - 1.02, 0, 0.24, 0.42, 7.1, tint(C.steel, 0.75));
    }
  if (d > 0)
    for (let x = WEST + 4; x < EAST - 5; x += 9)
      Q(
        o,
        'accent',
        [
          [x, deck(x) + 0.035, -0.07],
          [x + 3, deck(x + 3) + 0.035, -0.07],
          [x + 3, deck(x + 3) + 0.035, 0.07],
          [x, deck(x) + 0.035, 0.07],
        ],
        [0, 1, 0],
      );
}
/** Bank piers, wing walls with pale posts, and the small steel portal over each end. */
function ends(o, d) {
  for (const [x, out] of [
    [WEST, -1],
    [EAST, 1],
  ]) {
    const y = deck(x),
      base = A.abutmentBaseY;
    box(o, 'pier', x - out * 0.85, base, 0, 1.5, y - 0.64 - base, 11.6);
    for (const side of [-1, 1]) {
      box(o, 'pier', x + out * 1.5, base, side * 5.45, 6.2, y + 0.75 - base, 0.7);
      if (d > 0) {
        for (const at of [-1.2, 4.2]) {
          box(o, 'accent', x + out * at, y + 0.7, side * 5.45, 0.95, 0.95, 0.95);
          box(o, 'accent', x + out * at, y + 1.65, side * 5.45, 1.2, 0.2, 1.2);
        }
        box(o, 'accent', x + out * 1.5, y + 0.75, side * 5.45, 4.4, 0.55, 0.32);
      }
      box(o, 'steel', x - out * 1.4, y - 0.6, side * PLANE, 0.6, A.portalTopY - y + 0.6, 0.6);
    }
    if (d === 0) box(o, 'steel', x - out * 1.4, A.portalTopY - 1, 0, 0.6, 0.6, PLANE * 2);
    else {
      const N = d === 1 ? 2 : 6,
        w = PLANE - 0.3,
        top = A.portalTopY - 0.15,
        poly = [
          [-w, top],
          [w, top],
          [w, top - 1.7],
        ];
      for (let k = 0; k <= N; k++) {
        const t = (Math.PI / 2) * (k / N);
        poly.push([w - 1 + Math.cos(t), top - 1.7 + 0.9 * Math.sin(t)]);
      }
      for (let k = N; k >= 0; k--) {
        const t = (Math.PI / 2) * (k / N);
        poly.push([-(w - 1 + Math.cos(t)), top - 1.7 + 0.9 * Math.sin(t)]);
      }
      poly.push([-w, top - 1.7]);
      const at = x - out * 1.4;
      plate(o, 'steel', poly.slice(0, 2).concat(poly.slice(3, -1)), at - 0.25, at + 0.25);
    }
  }
}
/** A bundle of parallel wires from `a` to `b`: `across` of them side by side, `deep` one above another. */
function bundle(o, a, b, across, deep, d, r = 0.05) {
  if (d < 2) {
    rod(o, 'cable', a, b, (d === 0 ? 0.13 : 0.11) + 0.012 * across * deep, 0);
    return;
  }
  const [n, m] = d === 2 ? [2, Math.min(deep, across * deep > 4 ? 2 : 1)] : [across, deep];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const shift = [0, (j - (m - 1) / 2) * 0.24, (i - (n - 1) / 2) * (n > 2 ? 0.26 : 0.42)];
      rod(o, 'cable', add(a, shift), add(b, shift), d === 2 ? r * 1.35 : r, d, C.cable, 3);
    }
}
function cableSystem(o, d) {
  // Cable points: [x, y] from each tower head outward; the last of a main-span half is mid-span.
  const [w, e] = A.towerX,
    fan = [];
  for (const [tower, inward] of [
    [w, 1],
    [e, -1],
  ]) {
    fan.push({ tower, dir: inward, points: A.mainPoints.map(([u, y]) => [tower + inward * u, y]) });
    const end = inward > 0 ? WEST + 1.4 : EAST - 1.4,
      span = Math.abs(end - tower);
    fan.push({
      tower,
      dir: -inward,
      points: [
        ...A.sidePoints.filter(([u]) => u < span - 9).map(([u, y]) => [tower - inward * u, y]),
        [end, A.portalTopY],
      ],
      end: true,
    });
  }
  const sizes = [
    [2, 2],
    [2, 2],
    [2, 2],
    [3, 2],
    [3, 2],
    [3, 2],
  ];
  const sag = (x) => {
    const t = (x - w) / (e - w);
    return A.pylonTopY - 0.35 - A.headCableSag * 4 * t * (1 - t);
  };
  for (const side of [-1, 1]) {
    const z = side * PLANE;
    for (const { tower, dir: way, points, end } of fan) {
      points.forEach(([x, y], i) => {
        const last = i === points.length - 1,
          [across, deep] = last ? [3, 2] : sizes[i],
          head = [tower + way * 1.45, A.pylonTopY - 0.55 - 0.32 * (points.length - 1 - i), z];
        bundle(o, head, [x, y, z], across, deep, d);
        const next = points[i + 1];
        if (next) bundle(o, [x, y - 0.05, z], [next[0], next[1] - 0.05, z], 2, i ? 1 : 2, d);
        const midspan = last && !end;
        if (!(last && end) && (!midspan || way > 0)) {
          // Clamp and hangers down to the edge of the deck.
          if (d > 0) box(o, 'cable', x, y - 0.4, z, d === 1 ? 1.3 : 1.5, 0.72, 0.9);
          for (const u of [[], [0], [-0.32, 0.32], [-0.32, 0.32]][d]) {
            rod(
              o,
              'cable',
              [x + u, y - 0.35, z],
              [x + u, deck(x) + 0.14, z],
              d > 1 ? 0.035 : 0.07,
              d < 2 ? 0 : d,
              C.cable,
              d < 2 ? 0 : 3,
            );
            if (d > 1) box(o, 'cable', x + u, y - 1.35, z, 0.15, 1.0, 0.15);
          }
        }
        // Droppers and spacer bars where the stays pass above this point.
        if (d > 1 && !last) {
          const crossings = points.slice(i + 1).map(([px, py], k) => {
            const j = i + 1 + k,
              hx = tower + way * 1.45,
              hy = A.pylonTopY - 0.55 - 0.32 * (points.length - 1 - j);
            return hy + ((py - hy) * (x - hx)) / (px - hx);
          });
          if (!end) crossings.push(sag(x));
          for (const y1 of crossings) {
            box(o, 'accent', x, y1 - 0.2, z, 0.07, 0.07, 1.15);
            if (d === 3) box(o, 'accent', x + 0.34, y1 - 0.2, z, 0.07, 0.07, 1.15);
          }
          if (d === 3)
            for (const u of [-0.5, 0.5])
              rod(
                o,
                'cable',
                [x, y + 0.3, z + u],
                [x, Math.max(...crossings) - 0.15, z + u],
                0.014,
                3,
                C.cable,
                3,
              );
        }
        if (last && end)
          bundle(o, [x, y - 0.1, z], [x + way * 4.6, deck(x) + 0.6, side * 5.45], 3, 2, d);
      });
    }
    const xs = [w + 1, ...stationsOnHead(d), e - 1];
    for (let i = 0; i + 1 < xs.length; i++)
      bundle(o, [xs[i], sag(xs[i]), z], [xs[i + 1], sag(xs[i + 1]), z], 2, 1, d, 0.04);
  }
}
/** Bends of the head-to-head cable: at the droppers, fewer from afar. */
function stationsOnHead(d) {
  const all = [
    ...A.mainPoints.map(([u]) => A.towerX[0] + u),
    ...A.mainPoints
      .slice(0, -1)
      .map(([u]) => A.towerX[1] - u)
      .reverse(),
  ];
  return d === 0 ? [all[1], all[4], all[7]] : all;
}
function lamps(o, d) {
  const xs = [-139, -108, -39.5, -9, 22, 54, 107, 138];
  for (const side of [-1, 1])
    for (const x of xs) {
      if (d < 2) continue;
      const z = side * 4.45,
        y = deck(x) + 0.16;
      rod(o, 'cable', [x, y, z], [x, y + 4.7, z], 0.06, d, C.cable, 4);
      rod(o, 'cable', [x, y + 4.7, z], [x, y + 5, z - side * 1.3], 0.045, d, C.cable, 4);
      box(o, 'accent', x, y + 4.93, z - side * 1.5, 0.24, 0.13, 0.7);
    }
}
function build(o, _frame, d = 3) {
  towers(o, d);
  roadAndPipes(o, d);
  ends(o, d);
  cableSystem(o, d);
  lamps(o, d);
}
export function santaFeSuspensionCounts(d) {
  const c = {};
  for (const fn of [towers, roadAndPipes, ends, cableSystem, lamps]) {
    let n = 0;
    fn(
      {
        addTriangle() {
          n++;
        },
      },
      d,
    );
    c[fn.name] = n;
  }
  return c;
}
export const santaFeSuspensionSkyline = outward((o, f) => build(o, f, 0), {
    grade: -6,
    maxTriangles: 1000,
  }),
  santaFeSuspensionDistrict = outward((o, f) => build(o, f, 1), { grade: -6, maxTriangles: 4000 }),
  santaFeSuspensionStreet = outward((o, f) => build(o, f, 2), { grade: -6, maxTriangles: 16000 }),
  santaFeSuspensionCloseup = outward((o, f) => build(o, f, 3), { grade: -6 });
export const santaFeSuspensionModel = {
  id: 'puente_colgante_de_santa_fe',
  key: 'puente_colgante_de_santa_fe',
  cell: '6d/6dk',
  recipe: 'structure-puente-colgante-santa-fe.mjs',
  title: 'Puente Colgante de Santa Fe',
  category: 'bridge',
  progressLedger: 'qualla-002.PROGRESS.md',
  build: outward(build, { grade: -6 }),
  surfaces,
  brief: p.authoringDirection,
  camera: [-150, 26, -175],
  lookAt: [0, 8, 0],
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'preview-proposal',
  groundContactBasis: `${p.geometryBasis} ${p.baseDecision}`,
  mediumFiContext: { scale: 2.4 },
  qaCameras: [
    {
      name: 'whole-bridge-from-the-north',
      position: [7, 45, -260],
      lookAt: [7, 8, 0],
      reviewLod: 'skyline',
    },
    // The standpoint the plan was fitted from.
    { name: 'from-the-west-bank', position: [-119, 0, -103], lookAt: [-35, 12, 0], fov: 60 },
    {
      name: 'west-tower-and-pier',
      position: [-104, 3, -28],
      lookAt: [A.towerX[0], 14, 0],
      fov: 62,
    },
    {
      name: 'on-the-road-toward-the-tower',
      position: [A.towerX[0] - 32, 6, 1.5],
      lookAt: [A.towerX[0], 13, 0],
      fov: 58,
    },
    {
      name: 'pipes-railing-and-hangers',
      position: [A.towerX[1] - 42, 1.4, -17],
      lookAt: [A.towerX[1] - 18, 5, -4],
      fov: 55,
    },
    { name: 'east-end-portal', position: [EAST - 34, 10, -26], lookAt: [EAST, 4, 0], fov: 48 },
  ],
  runtimeLodOverlay: {
    module: 'packages/worldgen/scripts/structure-puente-colgante-santa-fe.mjs',
    level: 'skyline',
    export: 'santaFeSuspensionSkyline',
    errorMeters: 2.0,
    surfaces,
    authoredLevels: {
      district: { export: 'santaFeSuspensionDistrict', errorMeters: 0.8, surfaces },
      street: { export: 'santaFeSuspensionStreet', errorMeters: 0.22, surfaces },
      closeup: { export: 'santaFeSuspensionCloseup', errorMeters: 0, surfaces },
    },
  },
  limitations: [
    p.geometryBasis,
    p.baseDecision,
    'Tower heights, crossbeams, deck crown and cable points come from one photograph with a fitted camera and are good to a few percent. The number of wires in a bundle, the lacing pattern, railing, lamps and the underside are simplified.',
    'The side-span cable points beyond the second from each tower are partly hidden in the photographs and follow the pattern of the main span. The backstays end on the wing walls; the real ones run further into the bank.',
    'The parallel road bridge, the water, banners and decorative lighting are not modelled.',
  ],
};
