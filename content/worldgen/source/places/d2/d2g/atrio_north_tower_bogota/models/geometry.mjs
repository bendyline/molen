/** ATRIO North Tower with its attached covered public frontage. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.9, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.78, metallic: 0.05 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.76 },
  plant: { slot: 'roof', localRef: 'palette:#536243', name: 'Terrace plantings', roughness: 0.91 },
  steel: {
    slot: 'trim',
    localRef: 'palette:#d0d1cc',
    name: 'White silver exterior columns',
    roughness: 0.48,
    metallic: 0.22,
  },
  mullion: {
    slot: 'trim',
    localRef: 'palette:#53636b',
    name: 'Graphite mullions and slab lines',
    roughness: 0.52,
    metallic: 0.18,
  },
  brace: {
    slot: 'trim',
    localRef: 'palette:#f16c26',
    name: 'Orange seam steel and joints',
    roughness: 0.59,
    metallic: 0.14,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#56768b',
    name: 'Blue-gray office curtain glass',
    roughness: 0.3,
    metallic: 0.2,
  },
  lobby: {
    slot: 'window',
    localRef: 'palette:#849b99',
    name: 'Public foyer glazing',
    roughness: 0.33,
    metallic: 0.14,
    alphaMode: 'BLEND',
    baseColorFactor: [0.94, 1, 0.99, 0.67],
    doubleSided: true,
  },
  canopy: {
    slot: 'window',
    localRef: 'palette:#c3d3d5',
    name: 'Pale transparent plaza roofs',
    roughness: 0.39,
    metallic: 0.09,
    alphaMode: 'BLEND',
    baseColorFactor: [0.98, 0.99, 1, 0.64],
    doubleSided: true,
  },
};

const stone = rgb('c7bfb2'),
  steel = rgb('d0d0c9');
const trim = rgb('637177'),
  solid = rgb('666f6e'),
  shadow = rgb('3b4f57');
const rust = rgb('e66b2d'),
  timber = rgb('9b7953'),
  foliage = rgb('536744');
const curtain = ['527083', '557386', '587789', '5b788a'].map(rgb);
const paleGlass = rgb('a0afb0'),
  lobbyGlass = rgb('77938e'),
  roofColor = rgb('636c65');
const terraceStone = rgb('949487');

// [x,z,baseY,crestY] for each vertical arris. The glass skirt of each wing hangs
// low at the shoulder masts and rises to the outer prow, which carries no mast.
const north = [
  [-10.8, -5.8, 6, 200.6],
  [-19.2, -14.7, 6, 191.9],
  [-1.7, -34.55, 35.5, 170],
  [0.55, -34.4, 35.5, 170],
  [20.42, -16.55, 6, 192.5],
  [11.49, -6.6, 6, 200.3],
];
const south = [
  [-9.5, 5.77, 6, 176.8],
  [12.76, 4.95, 6, 177.3],
  [21.36, 12.62, 6, 161.2],
  [21.37, 13.79, 6, 159.9],
  [4.01, 33.31, 35.5, 139],
  [1.43, 33.39, 35.5, 139],
  [-17.79, 16.5, 6, 158.3],
  [-17.86, 15.24, 6, 160.1],
];
// The west service shaft stops far below the crown; the east one and the core
// behind it carry on to the top.
const westShaftTop = 138,
  coreTop = 199.6;
const canopyNorth = [
  [-25.9, -24.1],
  [-27.1, -49.9],
  [-19.0, -59.7],
  [-8.5, -58.6],
  [2.6, -47.1],
];
const canopySouth = [
  [-22.2, 23.4],
  [-6.1, 29.0],
  [3.2, 37.5],
  [-11.1, 49.2],
  [-23.0, 43.2],
];
const frontage = [
  [-25.2, -23],
  [-26.9, -51.6],
  [-18.5, -61.1],
  [-8.4, -59.8],
  [32.1, -25.1],
  [46, -6.0],
  [46.4, 3.9],
  [21.6, 32.7],
  [17.7, 57.4],
  [-20.1, 61.2],
  [-25.0, 41.4],
];

const mix = (a, b, u) => a.map((n, i) => n + (b[i] - n) * u);
const vec = (p, y) => [p[0], y, p[1]];
function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}
function triangle(out, slot, points, color) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [0, 1],
      [1, 1],
    ],
    color,
  );
}
function deck(out, slot, points, elevation, color, depth = 0) {
  const top = points.map((p) => vec(p, elevation(p)));
  const ids = earcut(points.flat(), [], 2);
  for (let i = 0; i < ids.length; i += 3)
    triangle(out, slot, [top[ids[i]], top[ids[i + 2]], top[ids[i + 1]]], color);
  if (depth <= 0) return;
  for (let i = 0; i < top.length; i++) {
    const a = top[i],
      b = top[(i + 1) % top.length],
      under = (p) => [p[0], p[1] - depth, p[2]];
    face(out, slot, [a, b, under(b), under(a)], color);
  }
}
function miteredWall(out, tier, a, b, slot, tint) {
  const [x0, z0, l0, h0] = a,
    [x1, z1, l1, h1] = b;
  const span = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(1, Math.round(span / { master: 3.7, district: 9.6, skyline: 300 }[tier]));
  const rows = { master: 44, district: 9, skyline: 1 }[tier];
  const at = (u, v) => {
    const lo = l0 + (l1 - l0) * u,
      hi = h0 + (h1 - h0) * u;
    return [x0 + (x1 - x0) * u, lo + (hi - lo) * v, z0 + (z1 - z0) * u];
  };
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < rows; j++) {
      const u = i / n,
        v = j / rows,
        hi = (j + 1) / rows,
        far = (i + 1) / n;
      face(
        out,
        slot,
        [at(u, v), at(u, hi), at(far, hi), at(far, v)],
        j === Math.round(rows * 0.52) && tier !== 'skyline'
          ? curtain[3]
          : tint[(2 * i + j) % tint.length],
      );
    }
  }
  if (tier === 'skyline' || span < 3) return;
  const xo = ((z1 - z0) / span) * 0.025,
    zo = ((x0 - x1) / span) * 0.025;
  const raised = (u, v) => {
    const [x, y, z] = at(u, v);
    return [x + xo, y, z + zo];
  };
  for (let i = 1; i < n; i++) {
    const u = i / n,
      gap = 0.036 / span;
    face(
      out,
      'mullion',
      [raised(u - gap, 0), raised(u - gap, 1), raised(u + gap, 1), raised(u + gap, 0)],
      trim,
    );
  }
  if (tier === 'master')
    for (let j = 1; j < rows; j += 2) {
      const v = j / rows,
        gap = 0.033 / Math.max(h0 - l0, h1 - l1);
      face(
        out,
        'mullion',
        [raised(0, v - gap), raised(0, v + gap), raised(1, v + gap), raised(1, v - gap)],
        trim,
      );
    }
}
function wing(out, tier, outline) {
  const center = [
    outline.reduce((t, p) => t + p[0] / outline.length, 0),
    11,
    outline.reduce((t, p) => t + p[1] / outline.length, 0),
  ];
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    miteredWall(out, tier, a, b, 'glass', curtain);
    const color = i === 0 ? timber : roofColor;
    const loftBottom = (p) => vec(p, p[2]);
    triangle(out, 'timber', [loftBottom(a), loftBottom(b), center], color);
  }
}
function shaft(out, tier, x0, x1, top) {
  const z0 = -5.58,
    z1 = 5.25;
  box(out, 'wall', [x0, 0.06, z0], [x1, top, z1], solid);
  const x = x0 < 0 ? x0 - 0.03 : x1 + 0.03;
  const east = x > 0;
  const point = (z, y) => [x, y, z];
  const wall = (a, b, slot, color, y0, y1) => {
    const ps = [point(a, y0), point(a, y1), point(b, y1), point(b, y0)];
    face(out, slot, east ? ps : ps.reverse(), color);
  };
  wall(-5.56, -2.82, 'steel', steel, 0.2, top - 0.24);
  wall(2.42, 5.23, 'steel', steel, 0.2, top - 0.24);
  wall(-2.82, 2.42, 'glass', curtain[1], 1.0, top - 0.51);
  if (tier === 'skyline') return;
  const lines = tier === 'master' ? 44 : 15;
  for (let i = 1; i < lines; i++) {
    const y = (top * i) / lines;
    if (tier === 'district') {
      const ps = [
        [x + (east ? 0.03 : -0.03), y - 0.026, z0],
        [x + (east ? 0.03 : -0.03), y + 0.026, z0],
        [x + (east ? 0.03 : -0.03), y + 0.026, z1],
        [x + (east ? 0.03 : -0.03), y - 0.026, z1],
      ];
      face(out, 'mullion', east ? ps : ps.reverse(), trim);
    } else
      beam(
        out,
        'mullion',
        [x + (east ? 0.03 : -0.03), y, z0],
        [x + (east ? 0.03 : -0.03), y, z1],
        0.066,
        0.062,
        trim,
      );
  }
  const division = tier === 'master' ? 14 : 6;
  for (let i = 1; i < division; i++) {
    const z = z0 + ((z1 - z0) * i) / division;
    if (tier === 'district') {
      const xx = x + (east ? 0.04 : -0.04),
        ps = [
          [xx, 0.76, z - 0.027],
          [xx, top - 0.23, z - 0.027],
          [xx, top - 0.23, z + 0.027],
          [xx, 0.76, z + 0.027],
        ];
      face(out, 'steel', east ? ps : ps.reverse(), steel);
    } else
      beam(
        out,
        'steel',
        [x + (east ? 0.04 : -0.04), 0.76, z],
        [x + (east ? 0.04 : -0.04), top - 0.23, z],
        0.056,
        0.06,
        steel,
      );
  }
}
function frame(out, tier) {
  const masts = [
    [-19.28, -14.74, 192.3],
    [-1.74, -34.66, 154.0],
    [20.57, -16.6, 198.1],
    [-17.96, 15.41, 160.42],
    [1.56, 33.46, 130.2],
    [21.57, 13.32, 161.44],
    [-11.32, -5.92, 201.0],
    [11.83, -6.72, 200.86],
    [-9.86, 5.7, 178.15],
    [13.05, 5.12, 177.5],
  ];
  for (const [i, [x, z, y]] of masts.entries()) {
    if (i === 1 || i === 4 || (tier === 'skyline' && i >= 8)) continue;
    tube(out, 'steel', [x, -0.35, z], [x, y, z], 0.8, steel, tier === 'master' ? 8 : 4);
    const levels =
      tier === 'skyline'
        ? []
        : tier === 'district'
          ? [16.3, 64.4, 119.7]
          : [2.5, 16.3, 38, 64.4, 91.3, 119.7, 145.9, 174.35];
    for (const h of levels)
      if (h < y - 1.7)
        tube(out, 'brace', [x, h, z], [x, h + 1.35, z], 0.87, rust, tier === 'master' ? 6 : 4);
  }
  for (const sign of [-1, 1]) {
    const columns =
      sign < 0
        ? [masts[0], masts[3], masts[6], masts[8]]
        : [masts[2], masts[5], masts[7], masts[9]];
    for (let k = 0; k < 2; k++) {
      const [a, b] = [columns[k], columns[k + 2]];
      const maxY = Math.min(a[2], b[2]) - 1.03;
      for (
        let y = 13.8;
        y < maxY - 5;
        y += tier === 'skyline' ? 80.0 : tier === 'district' ? 41.1 : 26.7
      ) {
        const previous = Math.max(0.15, y - 12.8),
          next = Math.min(maxY, y + 12.7);
        beam(out, 'brace', vec(a, y), vec(b, previous), 0.58, 0.63, rust);
        beam(out, 'brace', vec(a, y), vec(b, next), 0.56, 0.6, rust);
      }
    }
  }
  for (const [wingOutline, side] of [
    [north, -1],
    [south, 1],
  ]) {
    for (let i = 0; i < wingOutline.length; i++) {
      const a = wingOutline[i],
        b = wingOutline[(i + 1) % wingOutline.length];
      if (Math.abs(a[2] - b[2]) < 5) continue;
      beam(out, 'brace', vec(a, a[2]), vec(b, b[2]), 0.36, 0.46, rust);
      if (tier !== 'skyline' && Math.abs(a[3] - b[3]) > 5)
        beam(out, 'steel', vec(a, a[3] - 0.22), vec(b, b[3] - 0.22), 0.15, 0.16, steel);
    }
    const n = wingOutline[side < 0 ? 1 : 6],
      e = wingOutline[side < 0 ? 2 : 5];
    beam(out, 'brace', vec(n, n[3] - 0.1), vec(e, e[3] - 0.1), 0.31, 0.36, rust);
    prow(out, tier, wingOutline, side);
  }
}
function prow(out, tier, outline, side) {
  // An orange fin runs up the west edge of the blunt prow. Two columns a third of
  // the way back stand under the raised skirt and end in orange collars.
  const [west, east] = side < 0 ? [outline[2], outline[3]] : [outline[5], outline[4]];
  const [westShoulder, eastShoulder] = side < 0 ? [outline[1], outline[4]] : [outline[6], outline[3]];
  const z = side * 0.12;
  beam(
    out,
    'brace',
    [west[0], west[2], west[1] + z],
    [west[0], west[3], west[1] + z],
    0.8,
    0.6,
    rust,
  );
  if (tier === 'skyline') return;
  for (const [tip, shoulder] of [
    [west, westShoulder],
    [east, eastShoulder],
  ]) {
    const [x, edge, y] = mix(
      [tip[0], tip[1], tip[2]],
      [shoulder[0], shoulder[1], shoulder[2]],
      0.36,
    );
    const at = [x * 0.93, edge - side * 0.9],
      top = y - 0.4;
    const sides = tier === 'master' ? 8 : 4;
    tube(out, 'steel', [at[0], -0.35, at[1]], [at[0], top - 3.2, at[1]], 0.8, steel, sides);
    tube(out, 'brace', [at[0], top - 3.2, at[1]], [at[0], top, at[1]], 0.87, rust, sides);
  }
}
function roofClip(outline, station, low) {
  const inside = (p) => (low ? p[1] <= station : p[1] >= station);
  return outline
    .flatMap((a, i) => {
      const b = outline[(i + 1) % outline.length],
        crossing = inside(a) !== inside(b);
      const q = crossing ? mix(a, b, (station - a[1]) / (b[1] - a[1])) : null;
      if (inside(a)) return q ? [a, q] : [a];
      return q ? [q] : [];
    })
    .filter(
      (p, i, array) => i === 0 || Math.hypot(p[0] - array[i - 1][0], p[1] - array[i - 1][1]) > 1e-6,
    );
}
function terracedRoof(out, tier, outline, side, stations) {
  // The raked curtain edge follows the perimeter. The occupied roof behind
  // it follows distinct horizontal floor plates connected by glazed risers.
  const plans = outline.map(([x, z, b, h]) => [x * 0.996, z, b, h]);
  let farther;
  for (let i = 1; i < stations.length; i++) {
    const outer = stations[i - 1],
      inner = stations[i];
    const shape = roofClip(roofClip(plans, outer, side > 0), inner, side < 0);
    const y = Math.min(...shape.map((p) => p[3])) - 1.08;
    const plan = shape.map(([x, z]) => [x, z]);
    deck(out, 'roof', plan, () => y, terraceStone);
    if (farther) {
      const [x0, x1] = farther.x.map((x) => x * 0.996);
      const riser = [
        [x0, farther.y, outer],
        [x0, y, outer],
        [x1, y, outer],
        [x1, farther.y, outer],
      ];
      face(out, 'glass', side > 0 ? riser.reverse() : riser, curtain[1]);
      if (tier !== 'skyline' && x1 - x0 > 6 && y - farther.y > 2) {
        const rim = [
          [x0 + 0.6, outer - side * 0.65],
          [x1 - 0.6, outer - side * 0.65],
        ];
        rails(out, rim, farther.y);
        const z = outer + side * 0.48;
        deck(
          out,
          'plant',
          [
            [x0 + 0.8, z - 0.34],
            [x1 - 0.8, z - 0.34],
            [x1 - 0.8, z + 0.34],
            [x0 + 0.8, z + 0.34],
          ],
          () => farther.y + 0.09,
          foliage,
        );
        if (tier === 'master') {
          const awning = [
            [x0 + 1.2, outer + side * 0.05],
            [x1 - 1.2, outer + side * 0.05],
            [x1 - 1.2, outer + side * 1.25],
            [x0 + 1.2, outer + side * 1.25],
          ];
          deck(out, 'canopy', awning, () => Math.min(y - 0.12, farther.y + 3.35), paleGlass);
        }
      }
    }
    const edge = shape.filter((p) => Math.abs(p[1] - inner) < 1e-5).map((p) => p[0]);
    farther = { y, x: [Math.min(...edge), Math.max(...edge)] };
  }
}
function clippedLine(vertices, axis, target) {
  const values = [];
  for (let i = 0; i < vertices.length; i++) {
    const a = vertices[i],
      b = vertices[(i + 1) % vertices.length];
    if (a[axis] <= target === b[axis] <= target) continue;
    values.push(mix(a, b, (target - a[axis]) / (b[axis] - a[axis])));
  }
  return values.sort((a, b) => a[1 - axis] - b[1 - axis]);
}
function shelter(out, tier, vertices, posts, roofY) {
  deck(out, 'canopy', vertices, () => roofY, paleGlass);
  for (let i = 0; i < vertices.length; i++) {
    const a = vertices[i],
      b = vertices[(i + 1) % vertices.length];
    // The rim stands 3 cm above the glass; flush with it, the two flickered.
    beam(out, 'mullion', vec(a, roofY - 0.13), vec(b, roofY - 0.13), 0.24, 0.32, trim);
  }
  for (const [x, z] of posts) {
    tube(out, 'steel', [x, -0.3, z], [x, roofY - 1.52, z], 0.31, steel, tier === 'master' ? 7 : 4);
    if (tier === 'skyline') continue;
    for (const [dx, dz] of tier === 'district'
      ? [
          [1.35, 0],
          [-1.35, 0],
        ]
      : [
          [1.55, 0],
          [-1.55, 0],
          [0, 1.55],
          [0, -1.55],
        ])
      beam(out, 'steel', [x, roofY - 1.63, z], [x + dx, roofY - 0.19, z + dz], 0.18, 0.24, steel);
  }
  if (tier === 'skyline') return;
  for (const axis of [0, 1]) {
    const vals = vertices.map((v) => v[axis]);
    const step = tier === 'master' ? 2.65 : 8.6;
    for (let t = Math.min(...vals) + step * 0.8; t < Math.max(...vals); t += step) {
      const q = clippedLine(vertices, axis, t);
      for (let j = 1; j < q.length; j += 2) {
        if (Math.hypot(q[j][0] - q[j - 1][0], q[j][1] - q[j - 1][1]) < 0.12) continue;
        beam(
          out,
          'steel',
          vec(q[j - 1], roofY - 0.15),
          vec(q[j], roofY - 0.15),
          0.096,
          0.14,
          steel,
        );
      }
    }
  }
}
function lobbyBox(out, tier, x0, x1, z0, z1, top) {
  box(
    out,
    'wall',
    [(x0 + x1) / 2 - 1.4, 0.08, z0 + 1.02],
    [(x0 + x1) / 2 + 1.4, top - 0.3, z1 - 1.02],
    shadow,
  );
  const outline = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    face(out, 'lobby', [vec(a, 0.18), vec(a, top - 0.24), vec(b, top - 0.24), vec(b, 0.18)], lobbyGlass);
    if (tier === 'skyline') continue;
    const span = Math.hypot(b[0] - a[0], b[1] - a[1]),
      parts = Math.ceil(span / (tier === 'district' ? 4.8 : 2.6));
    for (let j = 0; j <= parts; j++) {
      const p = mix(a, b, j / parts);
      if (tier === 'district') {
        const d = [((b[0] - a[0]) * 0.048) / span, ((b[1] - a[1]) * 0.048) / span];
        const l = [p[0] - d[0] + d[1], p[1] - d[1] - d[0]],
          r = [p[0] + d[0] + d[1], p[1] + d[1] - d[0]];
        face(out, 'mullion', [vec(l, 0.18), vec(l, top), vec(r, top), vec(r, 0.18)], trim);
      } else beam(out, 'mullion', vec(p, 0.18), vec(p, top), 0.1, 0.095, trim);
    }
    if (tier === 'master') beam(out, 'mullion', vec(a, 2.75), vec(b, 2.75), 0.096, 0.11, trim);
  }
  if (tier === 'master' && top > 6) {
    for (const z of [z0 - 0.022, z1 + 0.022]) {
      const x = (x0 + x1) * 0.5;
      const points = [
        [x - 1.45, 0.22, z],
        [x + 1.45, 0.22, z],
        [x + 1.45, 2.77, z],
        [x - 1.45, 2.77, z],
      ];
      face(out, 'lobby', z < z0 ? points.reverse() : points, curtain[0]);
      for (const dx of [-1.45, 0, 1.45, -0.11, 0.11]) {
        const handle = Math.abs(dx) === 0.11;
        beam(
          out,
          'steel',
          [x + dx, handle ? 1.07 : 0.23, z],
          [x + dx, handle ? 1.47 : 2.78, z],
          handle ? 0.045 : 0.092,
          handle ? 0.05 : 0.097,
          steel,
        );
      }
    }
  }
  deck(out, 'roof', outline, () => top, roofColor, 0.24);
}
function entrySteps(out, tier, x0, x1, lowZ, highZ, top) {
  const steps = tier === 'master' ? 20 : tier === 'district' ? 7 : 1;
  for (let i = 0; i < steps; i++) {
    const z0 = lowZ + ((highZ - lowZ) * i) / steps,
      z1 = lowZ + ((highZ - lowZ) * (i + 1)) / steps;
    const y = (top * (i + 1)) / steps;
    box(out, 'base', [x0, -0.15, Math.min(z0, z1)], [x1, y, Math.max(z0, z1)], stone);
  }
  for (const x of [x0 + 0.16, x1 - 0.16]) {
    if (tier === 'skyline') continue;
    beam(out, 'steel', [x, 0.93, lowZ], [x, top + 0.93, highZ], 0.095, 0.11, steel);
    for (const t of [0.1, 0.43, 0.78, 0.95])
      beam(
        out,
        'steel',
        [x, top * t, lowZ + (highZ - lowZ) * t],
        [x, top * t + 0.96, lowZ + (highZ - lowZ) * t],
        0.07,
        0.08,
        steel,
      );
  }
}
function rails(out, points, y) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    face(
      out,
      'canopy',
      [vec(a, y + 0.1), vec(a, y + 0.97), vec(b, y + 0.97), vec(b, y + 0.1)],
      paleGlass,
    );
    beam(out, 'steel', vec(a, y + 1.002), vec(b, y + 1.002), 0.064, 0.07, steel);
  }
}
function grounds(out, tier) {
  const ground = ([x, z]) => -0.04 + 0.014 * Math.max(0, x - 12) + 0.003 * Math.max(0, z - 24);
  // The plaza's edge goes down to the lower open terrain around it.
  deck(out, 'base', frontage, ground, stone, 7.4);
  lobbyBox(out, tier, -10.6, 10.6, -22.3, 18.9, 6.6);
  if (tier !== 'skyline') {
    lobbyBox(out, tier, -24.3, -13.7, -24.95, -17.1, 4.15);
    lobbyBox(out, tier, -24.62, -13.25, 27.55, 34.4, 4.15);
    lobbyBox(out, tier, 27.96, 39.75, -21.31, -14.15, 4.25);
    lobbyBox(out, tier, -4.3, 5.8, -44.5, -33.9, 4.2);
  }
  const firstFloor = [
    [-16.6, -24.3],
    [-4, -29.1],
    [5.8, -28.5],
    [17.2, -20.8],
    [17.2, 16.6],
    [5.24, 27.82],
    [-3.79, 29.2],
    [-16.4, 17.6],
  ];
  for (const [h, shrink] of [
    [4.27, 0],
    [9.2, 0.11],
    [13.98, 0.15],
    [18.75, 0.24],
  ]) {
    if (tier === 'skyline' && h !== 4.27) continue;
    // Upper floors stay behind the glass of the recesses beside the shafts.
    const profile = firstFloor.map(([x, z]) => [
      x * (h > 5 ? 0.6 : 1) * (1 - shrink),
      z * (1 - shrink),
    ]);
    deck(out, 'timber', profile, () => h, timber, 0.54);
    if (tier === 'master') {
      rails(out, [profile[0], profile[1], profile[2], profile[3]], h);
      rails(out, [profile[4], profile[5], profile[6], profile[7]], h);
    }
  }
  entrySteps(out, tier, -4.83, -1.42, 31.55, 19.8, 4.2);
  entrySteps(out, tier, -0.4, 3.14, 31.55, 19.8, 4.2);
  entrySteps(out, tier, -4.83, 0.15, -37.84, -26.12, 4.2);
  shelter(
    out,
    tier,
    canopyNorth,
    [
      [-24.3, -47.9],
      [-21.87, -32.96],
      [-13.1, -44.0],
      [-15.4, -54.9],
      [-5.25, -47.85],
    ],
    8.96,
  );
  shelter(
    out,
    tier,
    canopySouth,
    [
      [-20.45, 29.4],
      [-19.15, 41.7],
      [-10.53, 38.2],
      [-8.3, 44.45],
      [-1.9, 37.83],
    ],
    8.18,
  );
  if (tier === 'skyline') return;
  const links = [
    [
      [-21.8, 30.4],
      [-8.0, 30.4],
      [-8.0, 38.2],
      [-19.8, 39.8],
    ],
    [
      [-23.7, -46.25],
      [-18.15, -44.4],
      [-12.4, -29.15],
      [-18.5, -26.85],
    ],
  ];
  for (const link of links) {
    deck(out, 'base', link, () => 4.2, stone, 0.44);
    if (tier === 'master') rails(out, [link[0], link[1], link[2], link[3]], 4.27);
  }
  for (const [x, z, length] of [
    [16.6, 37.6, 13],
    [12.8, 44.17, 14],
    [10.0, 50.6, 6.7],
    [-13.8, 49.6, 10],
    [30.2, 9.34, 10],
  ]) {
    const grade = ground([x, z]);
    box(out, 'base', [x - 0.72, grade, z], [x + 0.72, grade + 0.28, z + length], stone);
    box(
      out,
      'plant',
      [x - 0.6, grade + 0.28, z + 0.17],
      [x + 0.6, grade + 0.36, z + length - 0.17],
      foliage,
    );
  }
}
function tower(out, tier) {
  grounds(out, tier);
  wing(out, tier, north);
  wing(out, tier, south);
  shaft(out, tier, -14.42, -10.77, westShaftTop);
  shaft(out, tier, 11.64, 15.38, coreTop);
  deck(
    out,
    'roof',
    [
      [-14.42, -5.58],
      [0.2, -5.58],
      [0.2, 5.25],
      [-14.42, 5.25],
    ],
    () => westShaftTop + 0.3,
    roofColor,
    0.36,
  );
  // The core behind the east shaft shows its ribbed west side and its framed south
  // side above the lower wing.
  box(out, 'wall', [0, westShaftTop - 1, -5.58], [11.7, coreTop, 5.25], solid);
  const panel = (x0, x1, slot, color) =>
    face(
      out,
      slot,
      [
        [x0, 160, 5.32],
        [x1, 160, 5.32],
        [x1, coreTop - 0.3, 5.32],
        [x0, coreTop - 0.3, 5.32],
      ],
      color,
    );
  panel(0, 3, 'steel', steel);
  panel(3, 12.3, 'glass', curtain[1]);
  panel(12.3, 15.38, 'steel', steel);
  if (tier !== 'skyline')
    for (let i = 1; i < 10; i++) {
      const y = westShaftTop + i * 6.2;
      beam(out, 'steel', [-0.04, y, -5.5], [-0.04, y, 5.2], 0.07, 0.09, steel);
      if (y > 176) beam(out, 'mullion', [0.1, y, 5.36], [15.3, y, 5.36], 0.09, 0.07, trim);
    }
  terracedRoof(
    out,
    tier,
    north,
    -1,
    tier === 'skyline' ? [-35, -24.7, -14.7, -5.1] : [-35, -28.9, -24.7, -19.5, -14.7, -10.7, -5.1],
  );
  terracedRoof(
    out,
    tier,
    south,
    1,
    tier === 'skyline' ? [34, 22.1, 11.2, 4.5] : [34, 29.1, 25.45, 21.2, 16.1, 10.45, 4.5],
  );
  frame(out, tier);
}
export const buildModel = outward((out) => tower(out, 'master'), { open: ['canopy', 'lobby'] });
export const buildDistrict = outward((out) => tower(out, 'district'), { open: ['canopy', 'lobby'], maxTriangles: 4000 });
export const buildSkyline = outward((out) => tower(out, 'skyline'), { open: ['canopy', 'lobby'] });
