/** The tapered nave, folded concrete shell and columned eastern entrance of María Reina. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.81, metallic: 0 },
  footing: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.85, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.78, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.61, metallic: 0.24 },
  doors: { slot: 'door', graph: 'wood_vertical', roughness: 0.75, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#d7e3df',
    name: 'Abstract colored cathedral glass',
    roughness: 0.27,
    metallic: 0.12,
  },
};
const tone = {
  white: rgb('e0dbca'),
  concrete: rgb('d0c8b6'),
  face: rgb('ece7d7'),
  dark: rgb('887f71'),
  stone: rgb('a8a192'),
  roof: rgb('929b96'),
  metal: rgb('6c695c'),
  wood: rgb('726451'),
  doorDark: rgb('564b43'),
};
const panes = [
  rgb('809c9e'),
  rgb('42545b'),
  rgb('588187'),
  rgb('94786a'),
  rgb('c3b58c'),
  rgb('6d7d61'),
  rgb('a5afb2'),
  rgb('426779'),
  rgb('768e80'),
  rgb('b6925c'),
];
const { left, right } = site.facade;
const middle = (left + right) * 0.5;
const ref = 'palette:#ffffff';
const lerp = (a, b, t) => a + (b - a) * t;

function face(out, slot, points, direction, color) {
  const unique = points.filter(
    (p, i) => !points.slice(0, i).some((q) => p.every((v, j) => Math.abs(v - q[j]) < 0.000001)),
  );
  if (unique.length < 3) return;
  const n = normalFor(...unique);
  const p = n.reduce((sum, t, i) => sum + t * direction[i], 0) > 0 ? unique : [...unique].reverse();
  const normal = normalFor(...p);
  if (p.length === 3)
    out.addTriangle(
      slot,
      ref,
      p,
      normal,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
  else quad(out, slot, p, normal, color);
}

function slab(out, slot, ring, y, dir, color) {
  const indices = triangulate(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const p = indices.slice(i, i + 3).map((j) => [ring[j][0], y, ring[j][1]]);
    face(out, slot, p, [0, dir, 0], color);
  }
}

function wallEdges(ring) {
  return ring.map(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    const size = Math.hypot(u - x, v - z),
      dx = (u - x) / size,
      dz = (v - z) / size;
    const point = (t, y, d = 0) => [x + t * (u - x) + d * dz, y, z + t * (v - z) - d * dx];
    return { size, point, normal: [dz, 0, -dx] };
  });
}

function wallPanel(out, slot, edge, a, b, lo, hi, depth, color) {
  const p = edge.point;
  face(
    out,
    slot,
    [p(a, lo, depth), p(b, lo, depth), p(b, hi, depth), p(a, hi, depth)],
    edge.normal,
    color,
  );
}

/** A shallow parabolic saddle in each concrete roof bay, rising toward the main façade. */
function roofHeight(u, z) {
  const first = site.roofRows[0][0];
  const v = (z - first) / (site.front - first);
  const phase = (u * 7) % 1;
  const saddle = (1 - Math.abs(2 * phase - 1)) * (0.37 + 1.86 * v);
  const crown = (1 - Math.abs(2 * u - 1)) * 2.48 * v;
  return 15.8 + 14.5 * v + 2.24 * v * v + saddle + crown;
}

function hallRoof(out, detail) {
  const widthSlices = detail < 0 ? 7 : detail === 0 ? 14 : 28;
  const rows = site.roofRows;
  const point = ([z, x, r], u) => [lerp(x, r, u), roofHeight(u, z), z];
  for (let j = 0; j < rows.length - 1; j++) {
    for (let k = 0; k < widthSlices; k++) {
      const a = k / widthSlices,
        b = (k + 1) / widthSlices;
      face(
        out,
        'roof',
        [point(rows[j], a), point(rows[j], b), point(rows[j + 1], b), point(rows[j + 1], a)],
        [0, 1, 0],
        tone.roof,
      );
    }
  }
  if (detail < 1) return;
  for (let band = 1; band < 7; band++) {
    const u = band / 7;
    for (let j = 0; j < rows.length - 1; j++) {
      const a = point(rows[j], u),
        b = point(rows[j + 1], u);
      beam(out, 'roof', a, b, 0.112, 0.112, tone.concrete);
    }
  }
}

function blankWall(out, detail) {
  const roofEdge = (side, p) => roofHeight(side, p[2]);
  for (const [index, edge] of wallEdges(site.nave).entries()) {
    const a = edge.point(0, site.deck),
      b = edge.point(1, site.deck);
    wallPanel(out, 'footing', edge, 0, 1, site.footing, site.deck, 0, tone.stone);
    if (Math.abs(a[2] - site.front) < 0.001 && Math.abs(b[2] - site.front) < 0.001) continue;
    const side = edge.point(0.5, 0)[0] < middle ? 0 : 1;
    const divisions = Math.max(1, Math.ceil(edge.size / 3.3));
    for (let j = 0; j < divisions; j++) {
      const x = j / divisions,
        y = (j + 1) / divisions;
      const top = (t) => {
        const p = edge.point(t, 0);
        return edge.point(t, roofEdge(side, p));
      };
      face(
        out,
        'wall',
        [edge.point(x, site.deck), edge.point(y, site.deck), top(y), top(x)],
        edge.normal,
        tone.white,
      );
    }
    if (
      detail < 0 ||
      edge.size < 8.7 ||
      Math.max(a[2], b[2]) < -12 ||
      site.sharedNaveEdges.includes(index)
    )
      continue;
    const leftCount = edge.size > 25 ? 3 : edge.size > 16 ? 2 : 1;
    const low = site.deck + 0.78;
    for (let j = 0; j < leftCount; j++) {
      const center = (j + 0.5) / leftCount;
      const half = Math.min(0.24 / leftCount, 2.42 / edge.size);
      const apex = Math.min(roofEdge(side, edge.point(center, 0)) - 1.4, 25.2);
      const z = 0.022;
      wallPanel(
        out,
        'wall',
        edge,
        center - half - 0.008,
        center + half + 0.008,
        low - 0.26,
        apex + 0.25,
        z,
        tone.concrete,
      );
      wallPanel(
        out,
        'glass',
        edge,
        center - half,
        center + half,
        low,
        apex,
        z + 0.012,
        panes[(j + 4) % panes.length],
      );
      if (detail < 1) continue;
      for (let k = 1; k < 10; k++) {
        const y = lerp(low, apex, k / 10);
        wallPanel(
          out,
          'trim',
          edge,
          center - half,
          center + half,
          y - 0.023,
          y + 0.023,
          z + 0.021,
          tone.metal,
        );
      }
      for (const t of [center - half, center, center + half])
        wallPanel(out, 'trim', edge, t - 0.001, t + 0.001, low, apex, z + 0.028, tone.metal);
    }
  }
}

function patternedGlass(out, a, b, c, detail, shift) {
  const count = detail < 0 ? 1 : detail === 0 ? 4 : detail === 1 ? 8 : 12;
  const at = (row, column) => {
    const t = row / count,
      s = column / count;
    return a.map((n, i) => n + (b[i] - n) * s + (c[i] - n) * t);
  };
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < count - i; j++) {
      const q = at(i, j),
        r = at(i, j + 1),
        s = at(i + 1, j);
      const color = panes[(shift + 2 * i + j * 3) % panes.length];
      face(out, 'glass', [q, r, s], [0, 0, 1], color);
      if (j < count - i - 1)
        face(
          out,
          'glass',
          [r, at(i + 1, j + 1), s],
          [0, 0, 1],
          panes[(shift + i + 3 * j + 2) % panes.length],
        );
    }
  }
  if (detail < 1) return;
  for (let i = 1; i < count; i++) {
    for (const [p, q] of [
      [at(i, 0), at(i, count - i)],
      [at(0, i), at(count - i, i)],
      [at(i, 0), at(0, i)],
    ]) {
      p[2] += 0.011;
      q[2] += 0.011;
      beam(out, 'trim', p, q, 0.022, 0.032, tone.metal);
    }
  }
}

function gableFace(out, detail) {
  const z = site.front,
    bottom = site.balcony;
  const p = (x, y) => [x, y, z];
  for (let k = 0; k < 7; k++) {
    const a = k / 7,
      b = (k + 1) / 7,
      m = (a + b) / 2,
      lo = lerp(left, right, a),
      hi = lerp(left, right, b),
      c = lerp(left, right, m);
    const roofA = roofHeight(a, z),
      roofB = roofHeight(b, z),
      roofM = roofHeight(m, z);
    const low = 10.22 + 0.23 * Math.abs(k - 3),
      high = roofM - 1.96,
      edge = 0.59;
    const glassA = [lo + edge, low + 0.24, z - 0.135],
      glassB = [hi - edge, low + 0.24, z - 0.135],
      glassC = [c, high - 0.42, z - 0.135];
    const skirt = [p(lo, bottom), p(hi, bottom), p(hi, low), p(lo, low)];
    face(out, 'wall', skirt, [0, 0, 1], tone.face);
    face(out, 'wall', [p(lo, low), p(lo + edge, low), p(c, high)], [0, 0, 1], tone.white);
    face(out, 'wall', [p(lo, low), p(c, high), p(c, roofM), p(lo, roofA)], [0, 0, 1], tone.white);
    face(out, 'wall', [p(c, high), p(hi - edge, low), p(hi, low)], [0, 0, 1], tone.white);
    face(out, 'wall', [p(c, high), p(hi, low), p(hi, roofB), p(c, roofM)], [0, 0, 1], tone.white);
    const opening = [p(lo + edge, low), p(hi - edge, low), p(c, high)];
    for (let j = 0; j < 3; j++) {
      const end = (j + 1) % 3;
      face(
        out,
        'wall',
        [opening[j], opening[end], [glassA, glassB, glassC][end], [glassA, glassB, glassC][j]],
        [0, 0, 1],
        tone.dark,
      );
    }
    patternedGlass(out, glassA, glassB, glassC, detail, k + 2);
    if (detail < 1) continue;
    for (const [a, b] of [
      [opening[0], opening[2]],
      [opening[1], opening[2]],
    ])
      beam(out, 'wall', a, b, 0.31, 0.43, tone.face);
  }
}

function skylight(out, detail) {
  const x = middle,
    z = site.front;
  const tip = [x, 38, z - 1.62];
  const ring = [
    [x - 7.52, 33.08, z - 1.3],
    [x + 7.53, 33.08, z - 1.3],
    [x + 5.28, 34.92, z - 11.41],
    [x - 5.28, 34.92, z - 11.41],
  ];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const outward = [(a[0] + b[0]) * 0.5 - x, 1, (a[2] + b[2]) * 0.5 - tip[2]];
    face(out, 'glass', [a, b, tip], outward, panes[(i + 3) % panes.length]);
    if (detail >= 0) beam(out, 'trim', a, tip, 0.105, 0.117, tone.metal);
  }
}

function platform(out, detail) {
  const y = site.balcony,
    z = site.front;
  slab(out, 'wall', site.porch, y, 1, tone.white);
  slab(out, 'wall', site.porch, y - 0.47, -1, tone.concrete);
  for (const edge of wallEdges(site.porch)) {
    wallPanel(out, 'wall', edge, 0, 1, y - 0.47, y, 0, tone.white);
    if (detail < 0 || edge.size < 5 || Math.abs(edge.point(0.5, 0)[2] - z) < 0.06) continue;
    wallPanel(out, 'wall', edge, 0, 1, y, y + 0.78, -0.104, tone.concrete);
  }
  for (const [x, z] of site.columns) {
    const r = detail < 0 ? 0.53 : 0.595;
    box(out, 'wall', [x - r, site.footing, z - r], [x + r, y - 0.47, z + r], tone.white);
    if (detail > 1)
      box(
        out,
        'wall',
        [x - r - 0.11, y - 0.71, z - r - 0.1],
        [x + r + 0.11, y - 0.45, z + r + 0.1],
        tone.face,
      );
  }
  const deck = site.deck;
  box(
    out,
    'footing',
    [left + 0.17, site.footing, z - 0.01],
    [right - 0.17, deck, z + 3.04],
    tone.stone,
  );
  const doorCount = 3;
  for (let i = 0; i < doorCount; i++) {
    const cx = middle + 8.42 * (i - 1);
    const fill = [left, ...[cx - 2.58, cx + 2.58], right];
    const ranges =
      i === 0
        ? [
            [left, fill[1]],
            [fill[2], cx + 5.83],
          ]
        : i === 1
          ? [
              [cx - 5.83, fill[1]],
              [fill[2], cx + 5.83],
            ]
          : [
              [cx - 5.83, fill[1]],
              [fill[2], right],
            ];
    for (const [a, b] of ranges)
      face(
        out,
        'wall',
        [
          [a, deck, z],
          [b, deck, z],
          [b, y - 0.46, z],
          [a, y - 0.46, z],
        ],
        [0, 0, 1],
        tone.white,
      );
    box(
      out,
      'doors',
      [fill[1] - 0.1, deck, z - 0.125],
      [fill[2] + 0.1, deck + 3.68, z + 0.077],
      tone.doorDark,
    );
    face(
      out,
      'wall',
      [
        [fill[1], deck + 3.74, z],
        [fill[2], deck + 3.74, z],
        [fill[2], y - 0.46, z],
        [fill[1], y - 0.46, z],
      ],
      [0, 0, 1],
      tone.white,
    );
    if (detail < 1) continue;
    for (const d of [-1.38, 0, 1.38])
      box(
        out,
        'doors',
        [cx + d - 0.038, deck + 0.08, z + 0.075],
        [cx + d + 0.038, deck + 3.62, z + 0.125],
        tone.wood,
      );
    for (const d of [-0.19, 0.19])
      box(
        out,
        'trim',
        [cx + d - 0.047, deck + 1.16, z + 0.12],
        [cx + d + 0.047, deck + 1.41, z + 0.178],
        tone.metal,
      );
  }
}

function steps(out, detail) {
  const line = site.stairThresholds.filter((_, i) => detail >= 0 || i % 2 === 0);
  const rows = detail < 0 ? 4 : detail === 0 ? 8 : 14;
  const at = (point, row, isNear) => {
    const t = row / rows,
      n = (row + Number(isNear)) / rows;
    return [point[0], lerp(point[1], site.deck, t), lerp(point[2], site.front + 2.87, n)];
  };
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i],
        b = line[i + 1];
      face(
        out,
        'footing',
        [at(a, j, false), at(b, j, false), at(b, j, true), at(a, j, true)],
        [0, 1, 0],
        tone.concrete,
      );
      face(
        out,
        'footing',
        [at(a, j, true), at(b, j, true), at(b, j + 1, false), at(a, j + 1, false)],
        [0, 0, 1],
        tone.stone,
      );
    }
  }
  for (const [d, i] of [
    [-1, 0],
    [1, line.length - 1],
  ]) {
    const p = line[i];
    for (let j = 0; j < rows; j++) {
      const a = at(p, j, false),
        b = at(p, j, true);
      face(
        out,
        'footing',
        [a, b, [b[0], site.footing, b[2]], [a[0], site.footing, a[2]]],
        [d, 0, 0],
        tone.stone,
      );
    }
  }
}

function build(out, detail) {
  blankWall(out, detail);
  hallRoof(out, detail);
  gableFace(out, detail);
  skylight(out, detail);
  platform(out, detail);
  steps(out, detail);
}
export const buildSkyline = (out) => build(out, -1);
export const buildDistrict = (out) => build(out, 0);
export const buildStreet = (out) => build(out, 1);
export const buildCloseup = (out) => build(out, 2);
