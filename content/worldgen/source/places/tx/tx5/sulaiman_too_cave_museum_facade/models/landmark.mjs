import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  panel,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  shell: surface('wall', 'concrete_plain', 0.92),
  edge: surface('trim', 'concrete_panel', 0.87),
  frame: surface('trim', 'metal_painted', 0.72, 0.16),
  glass: surface('window', 'glass_frit_triangular', 0.34, 0.19),
  upperGlass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'smoky upper glazing',
    roughness: 0.58,
    metallic: 0.025,
    baseColorFactor: [0.35, 0.4, 0.38, 1],
  },
  apron: surface('foundation', 'stone_marble', 0.84),
  foothold: surface('foundation', 'stone_limestone_raw', 0.95),
  floor: surface('foundation', 'concrete_boardformed', 0.9),
};
const C = palette({
  concrete: 'a8a69b',
  shade: '8e908b',
  age: '888980',
  panel: 'acaba3',
  white: 'cecec1',
  pale: 'eeeadc',
  cream: 'bdbfb3',
  shellEdge: 'bbbbb0',
  char: '444744',
  sign: '353a36',
  brass: '8a6850',
  marble: 'b9bab1',
  gray: '9d9e95',
  paving: 'b1b3a9',
  rock: 'afa895',
  shadowRock: '8f8a7c',
  glass: '839088',
  smoky: 'a8ada4',
  glazed: '686e6d',
  lightGlass: '9c9f93',
  shadows: '363d40',
  cave: '615d52',
});
const {
  axis: [U, V],
  threshold: G,
  frontZ: Z,
  anchorSupports,
} = JSON.parse(readFileSync(new URL('../museum-plan.json', import.meta.url), 'utf8'));
const FRONT = [0, 0, 1];
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const sep = (t) => (t * Math.PI) / 180;
const angle = (i, n) => mix(-sep(40.45), Math.PI + sep(40.45), i / n);
const W = 8.26,
  GLASS = Z - 2.93;
const glassWidth = 8.07;
const shade = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
const band = (out, mat, x1, x2, y1, y2, z, col) =>
  panel(out, mat, { p: (x, y) => [x, y, z], normal: FRONT }, x1, x2, y1, y2, 0, col);
const point = ([w, h, o, z], a) => [
  w * Math.cos(a),
  G + o + h * Math.sin(a),
  Z + z - 0.18 * Math.sin(a),
];

/**
 * The mountain under the facade, meters in its own frame: a plane through the ground the World draws
 * there, which lies about 3.5 m under the finer elevation the plan was made from.
 */
const hillside = (x, z) => -3.42 + 0.183 * x - 0.393 * z;
/** How far the rock and the footings go into it. */
const ROOT = 1.3;
/** The rock begins behind the balcony's face, at the balcony's own underside. */
const ROCK_FRONT = Z - 1,
  ROCK_TOP = G - 0.3;

/** The shell's inner half width in the plane of the glass; under the shell's ends, the ends' own. */
const LENS = { half: 8.52, height: 9.28, center: G + 6.92, low: G + 0.9 };
const insideShell = (y) =>
  LENS.half * Math.sqrt(1 - ((Math.max(y, LENS.low) - LENS.center) / LENS.height) ** 2);
/** The height at which a glazing bar standing `x` off the middle comes out of the shell. */
const barFoot = (x, foot) =>
  Math.abs(x) + 0.05 <= insideShell(foot)
    ? foot
    : LENS.center - LENS.height * Math.sqrt(1 - ((Math.abs(x) + 0.05) / LENS.half) ** 2);

function rotated(out) {
  const add = (key) => (slot, graph, points, normal, uv, color) =>
    out[key](slot, graph, points.map(world), world(normal), uv, color);
  return {
    addQuad: add('addQuad'),
    addTriangle: add('addTriangle'),
    addConvexPolygon: add('addConvexPolygon'),
  };
}

const faceRings = [
  [10.72, 11.74, 7.63, -0.065],
  [10.55, 11.58, 7.63, -0.35],
  [10.22, 11.28, 7.54, -0.74],
  [9.7, 10.7, 7.35, -1.39],
  [8.96, 9.85, 7.1, -2.39],
  [8.29, 8.98, 6.83, -3.34],
  [7.38, 8.43, 6.72, -4.23],
  [6.44, 7.78, 6.56, -5.06],
];
const shellRings = (lod) =>
  (lod === 0 ? [0, 2, 5, 7] : lod === 1 ? [0, 1, 3, 5, 7] : faceRings.map((_, i) => i)).map(
    (i) => faceRings[i],
  );
/** The shell's outer side; at the back it goes past the inner one, so the back closes both. */
const outerRing = (ring, lod) => {
  const [w, h, o, z] = ring;
  const thickness = lod === 0 ? 0.29 : 0.24;
  return [w + thickness, h + thickness, o, z + (ring === faceRings.at(-1) ? -0.05 : 0.04)];
};
const REAR = [0, G + 5.68, Z - 5.55];

/** The shell's lower end on the right, from the balcony back: its outer and its inner edge. */
function shellEnd(lod) {
  const rings = shellRings(lod);
  const outer = rings.map((ring) => point(outerRing(ring, lod), angle(0, 1)));
  const inner = rings.map((ring) => point(ring, angle(0, 1)));
  const k = outer.findIndex(([, , z]) => z < ROCK_FRONT);
  const t = (ROCK_FRONT - outer[k - 1][2]) / (outer[k][2] - outer[k - 1][2]);
  const start = (edge) => edge[k - 1].map((v, i) => mix(v, edge[k][i], t));
  return [outer, inner].map((edge) => [start(edge), ...edge.slice(k)]);
}

/**
 * The rock the shell closes: it meets the shell's two ends and its back, carries the floor and goes
 * down into the mountain. Without it the shell stood open underneath, on four loose footings.
 */
function rock(out, lod) {
  const [edge, inner] = shellEnd(lod);
  const rows = [1, 2, 3, 4][lod];
  const loose = (i, j, c) => ((i * i * 31 + j * 47 + i * j * 13 + c * 29) % 17) / 17;
  const tone = (i, j) => shade(C.rock, C.shadowRock, loose(i, j, 3));
  const mirrored = ([x, y, z]) => [-x, y, z];
  const inward = edge.at(-1);
  const across = (from, to, count) =>
    Array.from({ length: count - 1 }, (_, i) => mix(from, to, (i + 1) / count));
  const spread = [2, 3, 5, 8][lod];
  // Once round from the right end of the balcony: [x, z, the way out, the shell's edge over it].
  const right = edge.map((p, i) => ({
    at: [p[0], p[2]],
    way: i === 0 ? [0.8, 0.6] : i === edge.length - 1 ? [0.7, -0.7] : [1, 0],
    top: p,
  }));
  const left = right
    .map(({ at: [x, z], way: [a, b], top }) => ({ at: [-x, z], way: [-a, b], top: mirrored(top) }))
    .reverse();
  const back = across(inward[0], -inward[0], spread).map((x) => ({
    at: [x, inward[2]],
    way: [0, -1],
    top: [x, inward[1], inward[2]],
  }));
  const front = across(-edge[0][0], edge[0][0], spread + 2).map((x) => ({
    at: [x, ROCK_FRONT],
    way: [0, 1],
  }));
  const loop = [...right, ...back, ...left, ...front];
  const body = ({ at: [x, z], way: [a, b] }, i, j) => {
    const t = j / rows;
    const depth = ROCK_TOP - hillside(x, z) + ROOT;
    const reach =
      j === 0 ? 0 : 0.16 * depth * t + (lod < 2 ? 0 : (loose(i % loop.length, j, 11) - 0.5) * 0.7);
    return [x + a * reach, ROCK_TOP - depth * t, z + b * reach];
  };
  for (const [i, c] of loop.entries()) {
    const d = loop[(i + 1) % loop.length];
    const away = [c.way[0] + d.way[0], 0.1, c.way[1] + d.way[1]];
    for (let j = 0; j < rows; j++) {
      const [p, q, u, v] = [body(c, i, j), body(d, i + 1, j), body(d, i + 1, j + 1), body(c, i, j + 1)];
      face(out, 'foothold', [p, q, u], away, tone(i, j));
      face(out, 'foothold', [p, u, v], away, tone(i + 1, j));
    }
    if (c.top && d.top)
      face(out, 'foothold', [body(c, i, 0), body(d, i + 1, 0), d.top, c.top], away, tone(i, 5));
  }
  // The back's own opening over the rock, and the shell's thickness along its two ends.
  face(
    out,
    'foothold',
    [inward, mirrored(inward), REAR],
    [0, 0, -1],
    shade(C.rock, C.shadowRock, 0.4),
  );
  for (const side of [(p) => p, mirrored])
    for (let i = 0; i < edge.length - 1; i++) {
      const strip = [inner[i], inner[i + 1], edge[i + 1], edge[i]].map(side);
      face(out, 'edge', strip, [0, -1, 0], C.shellEdge);
    }
  // The floor reaches from the balcony to a little behind the glass, between the shell's ends.
  const behind = GLASS - 0.59;
  const floor = edge.filter(([, , z]) => z > behind).map(([x, , z]) => [x, G + 0.033, z]);
  const next = edge.find(([, , z]) => z <= behind),
    last = floor.at(-1);
  const t = (behind - last[2]) / (next[2] - last[2]);
  floor.push([mix(last[0], next[0], t), G + 0.033, behind]);
  for (let i = 0; i < floor.length - 1; i++)
    face(
      out,
      'floor',
      [floor[i], floor[i + 1], mirrored(floor[i + 1]), mirrored(floor[i])],
      [0, 1, 0],
      C.paving,
    );
}

function canopy(out, lod) {
  const n = [24, 42, 68, 96][lod];
  const rings = shellRings(lod);
  for (const [j, a] of rings.slice(0, -1).entries()) {
    const b = rings[j + 1];
    for (let i = 0; i < n; i++) {
      const x = angle(i, n),
        y = angle(i + 1, n);
      const inner = [point(a, x), point(a, y), point(b, y), point(b, x)];
      const innerNormal = [-Math.cos((x + y) / 2), -0.64 * Math.sin((x + y) / 2), 0.32];
      const color = shade(C.concrete, C.age, ((i * 17 + j * 29) % 19) / 111);
      face(out, 'shell', inner, innerNormal, color);
      const aa = outerRing(a, lod),
        bb = outerRing(b, lod);
      face(
        out,
        'shell',
        [point(aa, x), point(aa, y), point(bb, y), point(bb, x)],
        innerNormal.map((v) => -v),
        shade(C.concrete, C.cream, 0.09 + ((i * 11 + j * 19) % 19) / 142),
      );
      if (j === 0)
        face(
          out,
          'edge',
          [point(a, x), point(a, y), point(aa, y), point(aa, x)],
          FRONT,
          shade(C.shellEdge, C.age, ((i * 3) % 13) / 87),
        );
    }
  }
  const back = rings.at(-1),
    backOuter = outerRing(back, lod);
  const reveal = [0, G + 5.68, Z - 5.44];
  for (let i = 0; i < n; i++) {
    const x = angle(i, n),
      y = angle(i + 1, n);
    const a = point(back, x),
      b = point(back, y);
    const muted = shade(C.cave, C.shadowRock, (i % 11) / 48);
    face(out, 'foothold', [reveal, a, b], FRONT, muted);
    face(
      out,
      'foothold',
      [REAR, point(backOuter, x), point(backOuter, y)],
      [0, 0, -1],
      shade(C.rock, C.shadowRock, (i % 13) / 45),
    );
  }
  if (lod < 2) return;
  const step = lod === 3 ? 6 : 8;
  for (let i = step; i < n; i += step) {
    const a = angle(i, n);
    for (const [j, ring] of faceRings.slice(0, -1).entries()) {
      const radii = ([w, h, o, z]) => [w - 0.025, h - 0.025, o, z + 0.018];
      const p = point(radii(ring), a),
        q = point(radii(faceRings[j + 1]), a);
      beam(out, 'edge', p, q, 0.021, 0.02, shade(C.shade, C.cream, (i % 7) / 30));
    }
  }
  if (lod === 3) {
    for (const j of [2, 4, 6]) {
      const a = faceRings[j];
      for (let i = 0; i < n; i++) {
        const u = angle(i, n),
          v = angle(i + 1, n);
        const inset = ([h, w, o, z]) => [h - 0.014, w - 0.014, o, z + 0.016];
        const p = point(inset(a), u),
          q = point(inset(a), v);
        beam(out, 'edge', p, q, 0.013, 0.016, C.gray);
      }
    }
  }
}

const glazingHeight = (x) => G + 1.47 + 10.99 * Math.sqrt(1 - (x / (glassWidth + 0.21)) ** 2);
function mouth(out, lod) {
  const bars = [-7.54, -6.32, -4.9, -3.19, -1.57, 0, 1.57, 3.19, 4.9, 6.32, 7.54];
  const panelLines = [-glassWidth, ...bars, glassWidth];
  const g = G + 0.26;
  const counts = [4, 7, 9, 9][lod];
  for (let j = 0; j < panelLines.length - 1; j++) {
    const a = panelLines[j],
      b = panelLines[j + 1];
    const c = Math.min(glazingHeight(a), glazingHeight(b));
    for (let i = 0; i < counts; i++) {
      const y = i === 0 ? G + 0.033 : mix(g, c, i / counts),
        h = mix(g, c, (i + 1) / counts);
      const divide = G + 6.88;
      if (y < divide) {
        // Cut to the shell, which draws in toward its foot.
        const high = Math.min(h, divide);
        const [low, up] = [insideShell(y), insideShell(high)];
        const cut = (x, half) => Math.max(-half, Math.min(half, x));
        const pane = [
          [cut(a, low), y],
          [cut(b, low), y],
          [cut(b, up), high],
          [cut(a, up), high],
        ];
        const corners = pane.filter(
          ([u, v], k) => k === 0 || Math.hypot(u - pane[k - 1][0], v - pane[k - 1][1]) > 1e-6,
        );
        if (corners.length > 2)
          face(
            out,
            'glass',
            corners.map(([u, v]) => [u, v, GLASS - 0.013]),
            FRONT,
            shade(C.glazed, C.lightGlass, ((j * 21 + i * 19) % 11) / 14),
          );
      }
      if (h > divide)
        band(
          out,
          'upperGlass',
          a,
          b,
          Math.max(y, divide),
          h,
          GLASS - 0.013,
          shade(C.glass, C.smoky, ((j * 13 + i * 7) % 15) / 19),
        );
    }
    face(
      out,
      c > G + 6.3 ? 'upperGlass' : 'glass',
      [
        [a, c - 0.012, GLASS - 0.014],
        [b, c - 0.012, GLASS - 0.014],
        [b, glazingHeight(b), GLASS - 0.014],
        [a, glazingHeight(a), GLASS - 0.014],
      ].filter((p, k) => k < 2 || p[1] > c + 0.001),
      FRONT,
      C.glass,
    );
  }
  const metal = 'frame';
  if (lod > 0) {
    const railHeights = [
      G + 0.88,
      G + 2.08,
      G + 3.28,
      G + 4.48,
      G + 5.68,
      G + 6.88,
      G + 8.08,
      G + 9.28,
      G + 10.48,
      G + 11.66,
    ];
    for (const [i, y] of railHeights.entries()) {
      const x = Math.min(
        insideShell(y),
        glassWidth * Math.sqrt(Math.max(0, 1 - ((y - (G + 1.49)) / 11.38) ** 2)),
      );
      const h = i % 3 === 0 ? 0.064 : 0.046;
      block(out, metal, -x, y, GLASS + 0.013, 2 * x, h, 0.069, shade(C.white, C.cream, i * 0.019));
    }
  } else {
    for (const y of [G + 2.5, G + 5.1, G + 7.7, G + 10.1]) {
      const x = Math.min(
        insideShell(y),
        glassWidth * Math.sqrt(Math.max(0, 1 - ((y - (G + 1.72)) / 11.38) ** 2)),
      );
      band(out, metal, -x, x, y, y + 0.09, GLASS + 0.028, C.white);
    }
  }
  const major = [-4.9, -3.19, -1.57, 0, 1.57, 3.19, 4.9];
  for (const [i, x] of (lod === 0 ? major : bars).entries()) {
    const fin = major.includes(x);
    const extra = fin ? [0.14, 0.26, 0.65, 1, 0.77, 0.48, 0.37][major.indexOf(x)] : 0.01;
    const w = fin ? 0.245 : 0.074;
    const hz = glazingHeight(x) + extra,
      foot = barFoot(x, g - 0.028);
    block(
      out,
      metal,
      x - w / 2,
      foot,
      GLASS + 0.045,
      w,
      hz - foot,
      fin ? 0.43 : 0.092,
      shade(C.pale, C.white, (i % 4) / 9),
    );
    if (lod > 1 && fin) {
      band(out, 'edge', x - w * 0.3, x + w * 0.3, g - 0.008, hz - 0.04, GLASS + 0.483, C.pale);
    }
  }
  if (lod > 1) {
    for (const [i, y] of [G + 1.75, G + 3.14, G + 4.54, G + 5.88].entries()) {
      for (const [j, x] of [
        -6.68, -5.51, -4, -2.36, -0.76, 0.8, 2.36, 4.02, 5.54, 6.74,
      ].entries()) {
        if (Math.abs(x) > 4.4 && i > 1) continue;
        const n = lod === 3 ? 10 : 6,
          r = 0.33 + ((i + 2 * j) % 4) * 0.043;
        const middle = Math.sign(x) * Math.min(Math.abs(x), insideShell(y - r) - 1.16 * r - 0.04);
        for (let k = 0; k < n; k++) {
          const a = (2 * Math.PI * k) / n,
            b = (2 * Math.PI * (k + 1)) / n;
          const pos = (t) => [
            middle + r * Math.cos(t) * (1 + (j % 2) * 0.16),
            y + r * Math.sin(t),
            GLASS + 0.027,
          ];
          beam(
            out,
            metal,
            pos(a),
            pos(b),
            0.018 + 0.008 * (i % 2),
            0.021,
            shade(C.char, C.shadows, (j % 4) / 6),
          );
        }
      }
    }
  }
  if (lod > 0) {
    const d = -5.68;
    band(out, 'glass', d - 0.56, d + 0.56, g, g + 2.32, GLASS + 0.078, C.shadows);
    for (const x of [d - 0.56, d + 0.56])
      block(out, metal, x - 0.033, g, GLASS + 0.081, 0.066, 2.38, 0.081, C.white);
    block(out, metal, d - 0.57, g + 2.32, GLASS + 0.08, 1.14, 0.077, 0.076, C.white);
    if (lod > 1) block(out, metal, d + 0.29, g + 1.03, GLASS + 0.167, 0.04, 0.31, 0.064, C.gray);
  }
}

function structureBase(out, lod) {
  const lip = Z + 0.24;
  block(out, 'apron', -W, G - 0.46, Z - 1.17, 2 * W, 0.83, 1.47, C.marble);
  block(out, 'edge', -W - 0.036, G + 0.079, Z + 0.064, 2 * W + 0.072, 0.071, 0.269, C.shellEdge);
  for (const pin of anchorSupports) {
    const { x, z } = pin;
    const h = G - 0.112,
      under = hillside(x, z) - ROOT;
    const w = Math.abs(x) > 4 ? 1.47 : 1.06;
    const p0 = z - 0.66,
      p1 = z + 0.53;
    const high = [
      [x - w / 2, h, p0],
      [x + w / 2, h, p0],
      [x + w / 2, h, p1],
      [x - w / 2, h, p1],
    ];
    const lo = [
      [x - w * 0.91, under, p0 - 0.4],
      [x + w * 0.8, under, p0 - 0.31],
      [x + w * 0.79, under, p1 + 0.65],
      [x - w * 0.83, under, p1 + 0.44],
    ];
    const color = shade(C.rock, C.shadowRock, x < 0 ? 0.13 : 0.19);
    const normals = [
      [0, 0, -1],
      [1, 0, 0],
      [0, 0, 1],
      [-1, 0, 0],
    ];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      face(out, 'foothold', [lo[i], lo[j], high[j], high[i]], normals[i], color);
    }
    face(out, 'foothold', high, [0, 1, 0], color);
    block(out, 'edge', x - w * 0.58, h - 0.15, p0 - 0.081, w * 1.16, 0.19, p1 - p0 + 0.153, C.gray);
  }
  const y = G + 0.47,
    z = lip - 0.18;
  const segments = lod === 0 ? 12 : lod === 1 ? 18 : 30;
  const step = (2 * W - 0.54) / segments;
  for (let i = 0; i <= segments; i++) {
    const x = -W + 0.27 + step * i;
    block(out, 'frame', x - 0.016, y, z, 0.032, 0.71, 0.037, C.char);
  }
  const edgeColor = shade(C.char, C.cream, 0.17);
  for (const h of [y + 0.27, y + 0.71]) {
    block(out, 'frame', -W + 0.237, h, z - 0.008, 2 * W - 0.474, 0.039, 0.045, edgeColor);
    if (lod > 0)
      for (const s of [-1, 1])
        block(out, 'frame', s * (W - 0.255) - 0.02, h, z - 0.88, 0.04, 0.043, 0.9, edgeColor);
  }
  if (lod > 0) {
    for (const [i, x] of [-8.0, -6.31, -4.61, -2.88, -1.16, 0.53, 2.23, 3.94, 5.63, 7.34].entries())
      band(
        out,
        'apron',
        x - 0.009,
        x + 0.01,
        G - 0.44,
        G + 0.32,
        Z + 0.302,
        shade(C.gray, C.marble, (i % 4) / 8),
      );
  }
}

const museumSign = [
  [
    [
      [0, 0],
      [0, 1],
      [0.5, 0.48],
      [1, 1],
      [1, 0],
    ],
  ],
  [
    [
      [0, 1],
      [0.53, 0.55],
      [0.93, 1],
    ],
    [
      [0.53, 0.55],
      [0.36, 0.23],
      [0.12, 0],
    ],
  ],
  [
    [
      [0, 0.97],
      [0.71, 0.99],
      [0.97, 0.82],
      [0.74, 0.57],
      [0.3, 0.54],
      [0.76, 0.53],
      [0.98, 0.33],
      [0.8, 0.075],
      [0.13, 0.042],
      [0, 0.14],
    ],
  ],
  [
    [
      [1, 1],
      [0, 1],
      [0, 0],
      [1, 0],
    ],
    [
      [0, 0.52],
      [0.79, 0.52],
    ],
  ],
  [
    [
      [0, 1],
      [0, 0],
      [1, 1],
      [1, 0],
    ],
    [
      [0.29, 1.25],
      [0.49, 1.15],
      [0.72, 1.23],
    ],
  ],
];
function sign(out, lod) {
  if (lod === 0) {
    band(out, 'frame', -2.45, 2.45, G - 0.23, G + 0.23, Z + 0.365, C.char);
    return;
  }
  const scale = 0.61,
    gap = 0.99;
  for (const [i, mark] of museumSign.entries()) {
    const anchor = (i - 2.28) * gap;
    for (const path of mark)
      for (let j = 1; j < path.length; j++) {
        const p = ([x, y]) => [anchor + x * scale, G - 0.27 + y * 0.5, Z + 0.333];
        beam(out, 'frame', p(path[j - 1]), p(path[j]), 0.097, 0.056, C.sign);
      }
  }
}

function build(out, lod) {
  const mesh = rotated(out);
  structureBase(mesh, lod);
  rock(mesh, lod);
  canopy(mesh, lod);
  mouth(mesh, lod);
  sign(mesh, lod);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
