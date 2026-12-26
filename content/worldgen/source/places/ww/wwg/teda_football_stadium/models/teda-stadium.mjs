/** TEDA stadium: two barrel-shaped main stands under bow trusses, two low end stands, corner blocks and floodlights. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.52, metallic: 0.19 },
  fabric: { graph: 'metal_painted', slot: 'roof', roughness: 0.8, metallic: 0.08 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.31, metallic: 0.14 },
  entranceGlass: {
    name: 'translucent east entrance canopy',
    localRef: 'palette:#eef5f1',
    slot: 'window',
    roughness: 0.34,
    metallic: 0.03,
    baseColorFactor: [0.91, 0.96, 0.95, 0.7],
    alphaMode: 'BLEND',
    doubleSided: true,
  },
  grass: { localRef: 'palette:#ffffed', slot: 'wall', roughness: 0.94, metallic: 0 },
};
// Model metres in the OSM pitch frame (pitch way 365404953 centred, long axis on +X), from the
// mapped stadium outline (way 365404952), open photographs and generic rules where nothing is mapped:
// - the widest line of each main stand's curved shell stands on the mapped long wall;
// - both end stands reach 50 m beyond the pitch ends, as deep as the mapped south stand; the rest is landing;
// - the four corner blocks follow the mapped chamfers, 18 m deep with round ends;
// - floodlights stand between the end stands and the corner blocks;
// - the east canopy and south stair apron are mapped.
const trace = {
  pitch: [[65.78, -42.63], [65.78, 42.63], [-65.78, 42.63], [-65.78, -42.63]],
  // Per main stand: the mapped wall line, from its north to its south end.
  mainStands: [
    [[63.74, -99.89], [-73.66, -98.57]],
    [[58.82, 97.4], [-69.51, 99.34]],
  ],
  // Per corner block: the centre line of its plan, 9 m inside the mapped chamfer.
  corners: [
    [[84.5, -91], [106, -78.5], [117.5, -57]],
    [[115.5, 66], [101, 82], [84.5, 92.5]],
    [[-93.5, 90], [-107, 82], [-114.8, 62.5]],
    [[-114.5, -63], [-106, -79.5], [-93.5, -85.2]],
  ],
  floodlights: [[100, -52], [100, 52], [-100, -52], [-100, 52]],
  // The two diagonal corners with a video screen: north-west and south-east.
  screens: [[79, -57.5], [-79, 57.5]],
  eastCanopy: [[25.75, 99.59], [32.57, 124.29], [-38.15, 126.01], [-29.09, 98.65]],
  aprons: [
    [[-119.35, -42.53], [-107.65, 42.12], [-150.15, 46.88], [-149.51, -43.1]],
    [[138.3, -43], [138.3, 41.1], [116, 42.6], [116, -42.6]],
  ],
};
const tau = Math.PI * 2;
const roof = [0.83, 0.86, 0.85];
const soffit = [0.61, 0.64, 0.65];
const wall = [0.45, 0.465, 0.46];
const louvre = [0.16, 0.125, 0.09];
const stone = [0.6, 0.59, 0.54];
const frame = [0.89, 0.89, 0.84];
const blueGlass = [0.1, 0.145, 0.16];
const clayGrey = [0.47, 0.48, 0.46];
const turf = [0.075, 0.215, 0.12];
const white = [0.88, 0.88, 0.8];
const yellow = [0.77, 0.57, 0.16];
const blue = [0.11, 0.38, 0.58];
const paleBlue = [0.23, 0.55, 0.67];
const red = [0.58, 0.19, 0.19];
const P = ([x, z], y) => [x, y, z];
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const tint = (color, n) => color.map((v) => v * n);
const plus = (a, b) => a.map((v, i) => v + b[i]);
const minus = (a, b) => a.map((v, i) => v - b[i]);
const scale = (a, b) => a.map((v) => v * b);
const avg = (points) =>
  points[0].map((_, i) => points.reduce((v, p) => v + p[i], 0) / points.length);
function face(out, slot, points, color, normal) {
  const n = normalFor(...points.slice(0, 3));
  const ordered =
    !normal || n.reduce((v, x, i) => v + x * normal[i], 0) > 0 ? points : [...points].reverse();
  if (ordered.length === 3) {
    out.addTriangle(
      slot,
      'palette:#ffffff',
      ordered,
      normalFor(...ordered),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  } else quad(out, slot, ordered, normalFor(...ordered.slice(0, 3)), color);
}
function panel(out, slot, points, color) {
  face(out, slot, points, color, [0, 1, 0]);
}
function flatten(out, slot, outline, y, color) {
  const triangles = earcut(outline.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    panel(
      out,
      slot,
      triangles.slice(i, i + 3).map((index) => P(outline[index], y)),
      color,
    );
  }
}
function sides(out, slot, outline, high, low, color) {
  const winding =
    outline.reduce((n, a, i) => {
      const b = outline[(i + 1) % outline.length];
      return n + a[0] * b[1] - a[1] * b[0];
    }, 0) >= 0
      ? 1
      : -1;
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length],
      v = minus(b, a);
    face(out, slot, [P(a, low), P(b, low), P(b, high), P(a, high)], color, [
      winding * v[1],
      0,
      -winding * v[0],
    ]);
  }
}
function slab(out, slot, outline, high, low, color) {
  sides(out, slot, outline, high, low, color);
  flatten(out, slot, outline, high, color);
}

function field(out, detail) {
  slab(out, 'grass', trace.pitch, 0.34, 0, turf);
  const line = (a, b, width = 0.12) => {
    const d = minus(b, a),
      len = Math.hypot(...d);
    const w = [(-d[1] * width) / (2 * len), (d[0] * width) / (2 * len)];
    panel(
      out,
      'grass',
      [P(plus(a, w), 0.44), P(plus(b, w), 0.44), P(minus(b, w), 0.44), P(minus(a, w), 0.44)],
      white,
    );
  };
  for (let i = 0; i < 6; i++) {
    const x = -52.5 + i * 17.5;
    panel(
      out,
      'grass',
      [
        [x, 0.39, -34],
        [x + 8.75, 0.39, -34],
        [x + 8.75, 0.39, 34],
        [x, 0.39, 34],
      ],
      tint(turf, 1.12),
    );
  }
  for (const x of [-52.5, 0, 52.5]) line([x, -34], [x, 34]);
  for (const z of [-34, 34]) line([-52.5, z], [52.5, z]);
  if (detail > 0) {
    for (const end of [-1, 1]) {
      for (const half of [20.16, -20.16]) line([end * 52.5, half], [end * 36, half]);
      line([end * 36, -20.16], [end * 36, 20.16]);
      for (const column of [-3.66, 3.66])
        tube(out, 'steel', [end * 52.5, 0.34, column], [end * 52.5, 2.86, column], 0.065, white, 4);
      tube(out, 'steel', [end * 52.5, 2.86, -3.66], [end * 52.5, 2.86, 3.66], 0.065, white, 4);
    }
    const n = detail === 2 ? 24 : 14;
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n,
        b = ((i + 1) * tau) / n;
      line([9.15 * Math.cos(a), 9.15 * Math.sin(a)], [9.15 * Math.cos(b), 9.15 * Math.sin(b)]);
    }
  }
}

/** Points around a rectangle with cut corners, dense enough for seat blocks. Every ring has the same count. */
function ring(halfX, halfZ, cut, counts) {
  const corners = [
    [halfX, -halfZ + cut],
    [halfX, halfZ - cut],
    [halfX - cut, halfZ],
    [-halfX + cut, halfZ],
    [-halfX, halfZ - cut],
    [-halfX, -halfZ + cut],
    [-halfX + cut, -halfZ],
    [halfX - cut, -halfZ],
  ];
  return corners.flatMap((a, i) => {
    const b = corners[(i + 1) % corners.length],
      n = counts[i % counts.length];
    return Array.from({ length: n }, (_, k) => lerp(a, b, k / n));
  });
}
const LOWER = { inner: [65.78, 42.63, 5], outer: [98.5, 64.5, 25], top: 13.6 };
const UPPER = { front: 61.5, back: 89, low: 19.9, top: 29.8 };
/** Lower seats run all round; each main stand carries a second tier of yellow seats over a dark box level. */
function seating(out, detail) {
  const counts = [
    [2, 1, 4, 1],
    [6, 1, 9, 1],
    [10, 2, 16, 2],
  ][detail];
  const rows = [1, 3, 8][detail];
  const at = (t) =>
    ring(...LOWER.inner.map((v, i) => v + (LOWER.outer[i] - v) * t), counts);
  const heights = (t) => 0.5 + t * (LOWER.top - 0.5);
  for (let r = 0; r < rows; r++) {
    const a = at(r / rows),
      b = at((r + 1) / rows),
      low = heights(r / rows),
      high = heights((r + 1) / rows);
    for (let i = 0; i < a.length; i++) {
      const k = (i + 1) % a.length,
        mid = avg([a[i], a[k]]);
      const vip = mid[1] < -40 && Math.abs(mid[0]) < 21 && detail > 0 && r === rows - 1;
      const top = Math.abs(mid[0]) > 64 && detail === 2 && r === rows - 1;
      const color = vip || top
        ? red
        : (i * 5 + r * 3) % 11 === 2
          ? yellow
          : (i * 3 + r) % 4 === 0
            ? paleBlue
            : blue;
      panel(
        out,
        'concrete',
        [P(a[i], high), P(b[i], high), P(b[k], high), P(a[k], high)],
        tint(color, 0.94 + 0.04 * (r % 3)),
      );
      if (detail > 0)
        face(out, 'concrete', [P(a[i], low), P(a[i], high), P(a[k], high), P(a[k], low)], clayGrey, [
          -mid[0],
          0,
          -mid[1] * 2,
        ]);
    }
  }
  const upperRows = [1, 2, 7][detail],
    blocks = [1, 5, 12][detail];
  for (const [side, line] of trace.mainStands.entries()) {
    const s = side === 0 ? -1 : 1,
      x0 = line[1][0] + 0.4,
      x1 = line[0][0] - 0.4;
    const zAt = (t) => s * (UPPER.front + (UPPER.back - UPPER.front) * t);
    const yAt = (t) => UPPER.low + (UPPER.top - UPPER.low) * t;
    const strip = (slot, x, X, y, Y, z, color) =>
      face(out, slot, [[x, y, z], [X, y, z], [X, Y, z], [x, Y, z]], color, [0, 0, -s]);
    for (let r = 0; r < upperRows; r++)
      for (let i = 0; i < blocks; i++) {
        const t = r / upperRows,
          u = (r + 1) / upperRows,
          a = x0 + ((x1 - x0) * i) / blocks,
          b = x0 + ((x1 - x0) * (i + 1)) / blocks;
        panel(
          out,
          'concrete',
          [
            [a, yAt(u), zAt(t)],
            [b, yAt(u), zAt(t)],
            [b, yAt(u), zAt(u)],
            [a, yAt(u), zAt(u)],
          ],
          (i * 3 + r * 2) % 9 === 1 ? paleBlue : tint(yellow, 0.92 + 0.05 * ((i + r) % 3)),
        );
        if (detail > 0) strip('concrete', a, b, yAt(t), yAt(u), zAt(t), clayGrey);
      }
    strip('concrete', x0, x1, UPPER.low - 1.4, UPPER.low + 0.9, zAt(0) - s * 0.05, soffit);
    if (detail === 0) continue;
    strip('glass', x0, x1, LOWER.top, UPPER.low - 1.4, s * LOWER.outer[1], blueGlass);
    face(
      out,
      'concrete',
      [
        [x0, UPPER.low - 1.4, zAt(0)],
        [x1, UPPER.low - 1.4, zAt(0)],
        [x1, UPPER.low - 1.4, s * LOWER.outer[1]],
        [x0, UPPER.low - 1.4, s * LOWER.outer[1]],
      ],
      soffit,
      [0, -1, 0],
    );
  }
}

// Section of a main stand's metal shell: height and distance outside the mapped wall line. It leans in at the
// ground, is widest at mid height and leans back to the roof edge, as the 2006 photograph shows.
const SHELL = [
  [-1.6, -7.4],
  [4.7, -3.4],
  [10.5, -0.9],
  [13.5, -0.25],
  [18, 0],
  [22, -0.6],
  [25, -1.6],
  [29, -3.6],
  [32.2, -5.9],
];
const LOUVRES = new Set([3, 6]);
const shellAt = (line, s, x, off) => {
  const t = (line[0][0] - x) / (line[0][0] - line[1][0]);
  return lerp(line[0], line[1], t)[1] + s * off;
};
function mainStands(out, detail) {
  const levels = detail === 0 ? [SHELL[0], SHELL[2], SHELL[4], SHELL[7], SHELL[8]] : SHELL;
  for (const [side, line] of trace.mainStands.entries()) {
    const s = side === 0 ? -1 : 1,
      bays = detail === 2 ? 10 : 1,
      x0 = line[1][0],
      x1 = line[0][0];
    const at = (x, [y, off]) => [x, y, shellAt(line, s, x, off)];
    for (let j = 1; j < levels.length; j++) {
      const a = levels[j - 1],
        b = levels[j];
      for (let i = 0; i < bays; i++) {
        const l = x0 + ((x1 - x0) * i) / bays,
          m = x0 + ((x1 - x0) * (i + 1)) / bays;
        face(
          out,
          'steel',
          [at(l, a), at(m, a), at(m, b), at(l, b)],
          tint(wall, 0.96 + 0.03 * ((i + j) % 3)),
          [0, a[1] - b[1], s * (b[0] - a[0])],
        );
      }
      // End walls: flat metal with two broad louvre bands.
      for (const x of [x0, x1]) {
        const inner = s * 66;
        face(
          out,
          'steel',
          [at(x, a), [x, a[0], inner], [x, b[0], inner], at(x, b)],
          detail > 0 && LOUVRES.has(j) ? louvre : tint(wall, 1.06),
          [x - (x0 + x1) / 2, 0, 0],
        );
      }
    }
    if (detail > 0)
      // Short slots, one a bay in five rows, each row shifted against the next.
      for (const [row, [lo, hi]] of [
        [0.5, 0.64],
        [1.25, 1.41],
        [3.2, 3.5],
        [4.35, 4.6],
        [6.1, 6.32],
      ].entries())
        for (let i = 0; i < (detail === 2 ? 10 : 0); i++) {
          const pitch = (x1 - x0) / 10,
            l = x0 + pitch * (i + 0.18 + ((row * 3) % 5) * 0.08),
            m = l + pitch * (0.26 + 0.06 * ((i + row) % 3));
          const j = Math.floor(lo),
            on = (x, q) => {
              const [y, off] = lerp(SHELL[j], SHELL[j + 1], q - j);
              return at(x, [y, off + 0.06]);
            };
          face(out, 'glass', [on(l, lo), on(m, lo), on(m, hi), on(l, hi)], blueGlass, [0, 0, s]);
        }
    // The roof runs from the shell's top to 28 m behind the seats' front, thin and slightly crowned.
    const edge = (x) => shellAt(line, s, x, -5.7);
    const roofLine =
      s < 0
        ? [[x1, edge(x1)], [x1 + 3, -68.5], [x0 - 3, -68.5], [x0, edge(x0)]]
        : [[x1 + 3, 68.5], [x1, edge(x1)], [x0, edge(x0)], [x0 - 3, 68.5]];
    roofDeck(out, roofLine, [0, 0], 32.2, detail);
  }
}

// Section of an end stand: distance inside the outer wall and height. Wall and roof are one curved sheet.
const BARREL = [
  [0.8, -1.6],
  [0, 6],
  [0, 8],
  [0.1, 11],
  [2.2, 15.4],
  [6, 18.8],
  [13, 21.3],
  [25, 22.5],
  [38, 22.7],
];
function endStands(out, detail) {
  const levels = detail === 0 ? BARREL.filter((_, i) => [0, 3, 4, 6, 8].includes(i)) : BARREL;
  for (const s of [1, -1]) {
    const at = ([d, y], z) => [s * (116 - d), y, z],
      inner = s * 99;
    for (let j = 1; j < levels.length; j++) {
      const a = levels[j - 1],
        b = levels[j],
        roofing = b[1] > 20;
      const n = detail === 2 ? 5 : 1;
      for (let i = 0; i < n; i++) {
        const l = -42.6 + (85.2 * i) / n,
          m = l + 85.2 / n;
        face(
          out,
          roofing ? 'fabric' : 'steel',
          [at(a, l), at(a, m), at(b, m), at(b, l)],
          roofing ? tint(roof, 0.96 + 0.02 * ((i + j) % 3)) : tint(wall, 0.98 + 0.03 * ((i + j) % 3)),
          [s * (b[1] - a[1]), b[0] - a[0], 0],
        );
        if (roofing && detail > 0)
          face(
            out,
            'steel',
            [at(a, l), at(a, m), at(b, m), at(b, l)].map(([x, y, z]) => [x, y - 0.6, z]),
            soffit,
            [0, -1, 0],
          );
      }
      // Gable strips stop where the open seating begins.
      if (116 - a[0] <= 99) continue;
      for (const z of [-42.6, 42.6]) {
        const low = at(a, z),
          high = 116 - b[0] < 99 ? [inner, a[1] + ((b[1] - a[1]) * (17 - a[0])) / (b[0] - a[0]), z] : at(b, z);
        face(
          out,
          'steel',
          [low, [inner, a[1], z], [inner, high[1], z], high].filter((p, i) => i !== 2 || high[0] !== inner),
          tint(wall, 1.04),
          [0, 0, z],
        );
      }
    }
    // Front lip of the roof, and the glazed wall with raking posts behind the top seats.
    const lip = [
      [78, 22.1, -42.6],
      [78, 22.1, 42.6],
      [78, 22.7, 42.6],
      [78, 22.7, -42.6],
    ].map(([x, y, z]) => [s * x, y, z]);
    face(out, 'steel', lip, frame, [-s, 0, 0]);
    if (detail === 0) continue;
    for (const [slot, lo, hi, color] of [
      ['concrete', 13.6, 15.4, soffit],
      ['glass', 15.4, 19.2, blueGlass],
      ['concrete', 19.2, 21.4, soffit],
    ])
      face(
        out,
        slot,
        [
          [inner, lo, -42.6],
          [inner, lo, 42.6],
          [inner, hi, 42.6],
          [inner, hi, -42.6],
        ],
        color,
        [-s, 0, 0],
      );
    if (detail === 2)
      for (let i = 0; i < 8; i++) {
        const z = -37 + (74 * i) / 7;
        tube(out, 'steel', [s * 98.4, 13.6, z], [s * 92.5, 21.9, z], 0.28, frame, 4);
      }
    // A row of wide panes low in the outer wall.
    for (let i = 0; i < [0, 5, 10][detail]; i++) {
      const pitch = 76 / [1, 5, 10][detail],
        l = -38 + pitch * (i + 0.12),
        m = l + pitch * 0.76;
      const x = s * 116.06;
      face(
        out,
        'glass',
        [
          [x, 8.2, l],
          [x, 8.2, m],
          [x - s * 0.1, 10.8, m],
          [x - s * 0.1, 10.8, l],
        ],
        tint(blueGlass, 1.6),
        [s, 0, 0],
      );
    }
  }
}

/** Outline of a bent bar with round ends around a centre line. */
function capsule(path, radius, steps) {
  const side = (points) =>
    points.map((p, i) => {
      const a = points[Math.max(0, i - 1)],
        b = points[Math.min(points.length - 1, i + 1)],
        d = minus(b, a),
        n = Math.hypot(...d);
      return [p[0] + (d[1] / n) * radius, p[1] - (d[0] / n) * radius];
    });
  const end = (tip, from) => {
    const d = minus(tip, from),
      a = Math.atan2(d[1], d[0]);
    return Array.from({ length: steps - 1 }, (_, i) => {
      const t = a - Math.PI / 2 + (Math.PI * (i + 1)) / steps;
      return [tip[0] + Math.cos(t) * radius, tip[1] + Math.sin(t) * radius];
    });
  };
  const back = [...path].reverse();
  return [...side(path), ...end(path.at(-1), path.at(-2)), ...side(back), ...end(path[0], path[1])];
}
function cornerBlocks(out, detail) {
  const top = 26.4;
  for (const path of trace.corners) {
    const outline = capsule(path, 9, [3, 5, 8][detail]);
    const area = outline.reduce((n, a, i) => {
      const b = outline[(i + 1) % outline.length];
      return n + a[0] * b[1] - a[1] * b[0];
    }, 0);
    const w = area > 0 ? 1 : -1;
    for (const [i, a] of outline.entries()) {
      const b = outline[(i + 1) % outline.length],
        d = minus(b, a),
        long = Math.hypot(...d) > 14,
        mid = avg([a, b]),
        outer = mid[0] * w * d[1] - mid[1] * w * d[0] > 0;
      const put = (slot, lo, hi, color, u = 0, v = 1, off = 0) => {
        const o = scale([w * d[1], -w * d[0]], off / Math.hypot(...d)),
          p = plus(lerp(a, b, u), o),
          q = plus(lerp(a, b, v), o);
        face(out, slot, [P(p, lo), P(q, lo), P(q, hi), P(p, hi)], color, [w * d[1], 0, -w * d[0]]);
      };
      put('steel', -3.8, top, tint(wall, 1.02 + 0.03 * (i % 2)));
      // Tall dark glazing in the middle of the outer face, and one band under the roof.
      if (!long || !outer || detail === 0) continue;
      const first = i === 0;
      put('glass', 5.2, 18.6, tint(blueGlass, 1.7), first ? 0.42 : 0.03, first ? 0.97 : 0.58, 0.07);
      put('glass', 21, 23, louvre, first ? 0.42 : 0.03, first ? 0.97 : 0.58, 0.07);
    }
    flatten(out, 'fabric', outline, top, tint(roof, 0.9));
  }
  // Terraces close the ground between the bowl and the corner blocks; two of them carry a video screen.
  for (const path of trace.corners) {
    const sx = path[1][0] > 0 ? 1 : -1,
      sz = path[1][1] > 0 ? 1 : -1;
    const terrace = [
      [sx * 62, sz * 63],
      [sx * 62, sz * 90],
      ...(sx * sz < 0 ? [path[0], path[1], path[2]] : [path[2], path[1], path[0]]),
      [sx * 112, sz * 42],
      [sx * 97.5, sz * 42],
      [sx * 97.5, sz * 40],
      [sx * 74.5, sz * 63],
    ];
    slab(out, 'concrete', terrace, 13.2, -3.8, tint(stone, 0.95));
  }
  for (const [x, z] of trace.screens) {
    const len = Math.hypot(x, z * 1.35),
      n = [-x / len, (-z * 1.35) / len],
      u = [-n[1], n[0]];
    const at = (k, y, d) => [x + u[0] * k + n[0] * d, y, z + u[1] * k + n[1] * d];
    const board = [at(-11.5, 14.2, 0), at(11.5, 14.2, 0), at(11.5, 23, 0), at(-11.5, 23, 0)];
    face(out, 'steel', board, louvre, [n[0], 0, n[1]]);
    face(out, 'steel', board, louvre, [-n[0], 0, -n[1]]);
    if (detail > 0)
      face(
        out,
        'glass',
        [at(-10.6, 15, 0.12), at(10.6, 15, 0.12), at(10.6, 22.2, 0.12), at(-10.6, 22.2, 0.12)],
        [0.12, 0.2, 0.42],
        [n[0], 0, n[1]],
      );
    if (detail > 0)
      for (const k of [-9, 9])
        box(
          out,
          'steel',
          at(k, 13.1, -0.6).map((v) => v - 0.3),
          at(k, 14.5, -0.6).map((v) => v + 0.3),
          frame,
        );
  }
}

function roofDeck(out, outline, innerEdges, top, detail) {
  const [a, b, c, d] = outline;
  const point = (u, v) => lerp(lerp(a, b, v), lerp(d, c, v), u);
  const y = (u, v) =>
    top +
    (innerEdges[0] + (innerEdges[1] - innerEdges[0]) * v) +
    0.85 * Math.sin(v * Math.PI) +
    0.36 * Math.sin(u * Math.PI);
  const at = (u, v, yOffset = 0) => P(point(u, v), y(u, v) + yOffset);
  const span = [3, 5, 12][detail];
  const along = [2, 3, 4][detail];
  for (let i = 0; i < span; i++)
    for (let k = 0; k < along; k++) {
      const p = i / span,
        q = (i + 1) / span,
        r = k / along,
        s = (k + 1) / along;
      panel(
        out,
        'fabric',
        [at(p, r), at(q, r), at(q, s), at(p, s)],
        tint(roof, 0.96 + 0.013 * ((i + k) % 4)),
      );
      if (detail > 0)
        face(
          out,
          'steel',
          [at(p, r, -0.47), at(q, r, -0.47), at(q, s, -0.47), at(p, s, -0.47)],
          soffit,
          [0, -1, 0],
        );
    }
  for (const [u, v, p, q] of [
    [0, 0, 0, 1],
    [1, 0, 1, 1],
    [0, 0, 1, 0],
    [0, 1, 1, 1],
  ]) {
    const a = at(u, v),
      b = at(p, q),
      c = at(p, q, -0.55),
      d = at(u, v, -0.55);
    face(out, 'steel', [a, b, c, d], frame, [
      v === q ? 0 : u < 0.5 ? 1 : -1,
      0,
      u === p ? 0 : v < 0.5 ? -1 : 1,
    ]);
  }
  return at;
}

function roofTrusses(out, detail) {
  for (const [side, line] of trace.mainStands.entries()) {
    const sign = side === 0 ? -1 : 1;
    for (let bay = 0; bay < 11; bay++) {
      const x = line[0][0] - 5 - ((line[0][0] - line[1][0] - 10) * bay) / 10,
        z = shellAt(line, sign, x, 0);
      const base = 4.6;
      const y = [base, 11, 18, 25, 32, 39.5, 46, 49.75];
      const profile = [-1.4, 1.1, 2.0, 0.7, -3.4, -8.6, -14.6, -20.5];
      const bow = y.map((h, k) => [x, h, z + sign * profile[k]]);
      const tubeDetail = 4;
      const outer = detail === 2 ? bow : bow.filter((_, i) => i % 2 === 0 || i === 7);
      if (detail < 2) {
        const ribbon = (a, b, width) => {
          const offset = [width, 0, 0];
          const strip = [minus(a, offset), plus(a, offset), plus(b, offset), minus(b, offset)];
          face(out, 'steel', strip, frame, [0, 0, sign]);
          face(out, 'steel', strip, frame, [0, 0, -sign]);
        };
        for (let i = 0; i < outer.length - 1; i++) ribbon(outer[i], outer[i + 1], 0.38);
        if (detail === 1) ribbon(bow.at(-1), [x, 32.6, z - sign * 28], 0.084);
        continue;
      }
      // White battered pier: steep outside, sloping back under the shell.
      const pier = (y, half, front, back) =>
        [
          [x - half, z + sign * front],
          [x + half, z + sign * front],
          [x + half, z + sign * back],
          [x - half, z + sign * back],
        ].map((p) => P(p, y));
      const foot = pier(-1.6, 1.9, 0.4, -7.6),
        head = pier(base + 0.3, 1.2, -0.4, -2.7);
      for (let k = 0; k < 4; k++) {
        const m = (k + 1) % 4,
          c = avg([foot[k], foot[m]]);
        face(out, 'concrete', [foot[k], foot[m], head[m], head[k]], tint(white, 0.8), [
          c[0] - x,
          0.2,
          c[2] - (z - sign * 3.6),
        ]);
      }
      panel(out, 'concrete', head, tint(white, 0.8));
      tubePath(out, 'steel', outer, 0.31, frame, tubeDetail);
      if (detail === 2) {
        const chords = [1, -1].map((dir) =>
          bow.map(([x, y, z], k) => [x + dir * (1.5 - 0.21 * k), y - 0.12 * k, z - sign * (1.5 - 0.2 * k)]),
        );
        for (const parts of chords) tubePath(out, 'steel', parts, 0.234, frame, tubeDetail);
        for (let j = 0; j < bow.length - 1; j++) {
          for (const [side, parts] of chords.entries()) {
            const forward = (j + side) % 2 === 0;
            tube(
              out,
              'steel',
              forward ? bow[j] : parts[j],
              forward ? parts[j + 1] : bow[j + 1],
              0.104,
              frame,
              3,
            );
          }
        }
      }
      tube(out, 'steel', bow.at(-1), [x, 32.6, z - sign * 28], 0.095, soffit, 3);
    }
  }
}

function tower(out, point, detail) {
  const [x, z] = point;
  if (detail > 0) box(out, 'concrete', [x - 2.7, 0, z - 2.7], [x + 2.7, 14, z + 2.7], stone);
  const center = [x, 0, z];
  const normal = scale([-x, 0, -z], 1 / Math.hypot(x, z));
  const along = [normal[2], 0, -normal[0]];
  const conn = (y, offset) => plus([center[0], y, center[2]], scale(normal, offset));
  const mast =
    detail === 0
      ? [
          [0, 2.22],
          [23, 1.59],
          [50, 1.0],
        ]
      : [
          [0.59, 2.22],
          [12, 1.97],
          [23, 1.59],
          [34, 1.33],
          [45, 1.1],
          [50, 1.0],
        ];
  for (let i = 0; i < mast.length - 1; i++) {
    const [a, ra] = mast[i],
      [b, rb] = mast[i + 1];
    // Stepped diameter changes follow the tapered floodlight shafts.
    tube(out, 'steel', conn(a, 0), conn(b + 0.03, 0), (ra + rb) * 0.5, frame, detail === 2 ? 8 : 4);
  }
  const frames = [conn(50, 0), conn(54, 0.6), conn(59, 2.25), conn(63.82, 5.5)];
  const widths = [1.05, 2.65, 3.56, 3.7];
  const tips = frames.map((v, i) => [
    plus(v, scale(along, widths[i])),
    minus(v, scale(along, widths[i])),
  ]);
  for (let i = 1; i < tips.length; i++) {
    const [a, b] = tips[i - 1],
      [c, d] = tips[i];
    face(out, 'steel', [a, b, d, c], tint(soffit, 0.84), normal);
    if (detail > 0) {
      tube(out, 'steel', a, c, 0.16, frame, 5);
      tube(out, 'steel', b, d, 0.16, frame, 5);
      tube(out, 'steel', c, d, 0.14, frame, 4);
      const lamps = detail === 2 ? 7 : 4;
      for (let k = 0; k < lamps; k++) {
        const off = scale(normal, 0.11);
        const lamp = (p, q, t) => plus(lerp(p, q, t), off);
        face(
          out,
          'glass',
          [
            lamp(a, b, (k + 0.12) / lamps),
            lamp(a, b, (k + 0.84) / lamps),
            lamp(c, d, (k + 0.84) / lamps),
            lamp(c, d, (k + 0.12) / lamps),
          ],
          white,
          normal,
        );
      }
    }
  }
}

function stairs(out, outline, height, toe, detail) {
  const [a, b, c, d] = outline;
  const steps = [2, 5, 27][detail];
  for (let i = 0; i < steps; i++) {
    const q = i / steps,
      r = (i + 1) / steps;
    const h = toe + height * (1 - i / steps);
    const ax = lerp(a, d, q),
      bx = lerp(b, c, q),
      cx = lerp(b, c, r),
      dx = lerp(a, d, r);
    if (detail === 0) slab(out, 'concrete', [ax, bx, cx, dx], h, -3.4, stone);
    else slab(out, 'concrete', [ax, bx, cx, dx], h, -3.4, tint(stone, 0.96 + 0.03 * (i % 3)));
  }
}

function entries(out, detail) {
  const [a, b, c, d] = trace.eastCanopy;
  const edge = (p, q, t) => lerp(p, q, t);
  stairs(out, [a, d, c, b], 4.65, 0.42, detail);
  const diamondRows = [2, 7, 12][detail];
  const gl = [0.67, 0.73, 0.72];
  const canopyPoint = (t, u) =>
    P(
      edge(edge(a, d, t), edge(b, c, t), u),
      9.15 + 0.49 * Math.sin(u * Math.PI) + 0.21 * Math.sin(t * Math.PI),
    );
  for (let i = 0; i < diamondRows; i++) {
    const t = i / diamondRows,
      s = (i + 1) / diamondRows;
    panel(
      out,
      'entranceGlass',
      [canopyPoint(t, 0), canopyPoint(s, 0), canopyPoint(s, 1), canopyPoint(t, 1)],
      tint(gl, 0.96 + 0.04 * (i % 2)),
    );
    if (detail > 0) {
      tube(out, 'steel', canopyPoint(t, 0), canopyPoint(s, 1), 0.091, frame, 4);
      tube(out, 'steel', canopyPoint(s, 0), canopyPoint(t, 1), 0.091, frame, 4);
    }
  }
  const legs = [0, 4, 7][detail];
  for (let i = 0; i < legs; i++) {
    const t = (i + 0.5) / legs;
    const foot = canopyPoint(t, 0.68);
    const width = 1.05;
    const leg = [
      [foot[0], 1.5, foot[2]],
      [foot[0] - width, 5.87, foot[2] - 0.14],
      [foot[0], foot[1] - 0.09, foot[2]],
      [foot[0] + width, 5.87, foot[2] + 0.14],
    ];
    tubePath(out, 'steel', leg, 0.19, frame, 4, true);
  }
  stairs(out, trace.aprons[0], 4.35, 0.25, detail);
  stairs(out, trace.aprons[1].slice(2).concat(trace.aprons[1].slice(0, 2)), 3.65, 0.36, detail);
}

function build(out, detail) {
  field(out, detail);
  seating(out, detail);
  mainStands(out, detail);
  endStands(out, detail);
  cornerBlocks(out, detail);
  roofTrusses(out, detail);
  for (const point of trace.floodlights) tower(out, point, detail);
  entries(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { open: ['entranceGlass'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { open: ['entranceGlass'], maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { open: ['entranceGlass'], maxTriangles: 16000, dropUnseen: true, bowl: true });
