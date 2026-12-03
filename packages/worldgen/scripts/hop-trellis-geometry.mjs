/** Terrain-following row geometry for the recorded Stekník hop parcels. */
import './install-deterministic-math.mjs';
import { decodePng16 } from '../../terrain/dist/kernel.mjs';
import { rgb } from './landmark-model-helpers.mjs';
import { closed, face, mix, pairs, surface } from './montreal-museum-pavilion-geometry.mjs';
import { tube, tubePath } from './structure-mesh.mjs';

export const surfaces = {
  leaves: { slot: 'wall', localRef: 'palette:#ffffff', name: 'hop bines', roughness: 0.94 },
  post: surface('trim', 'wood_plain'),
  concrete: surface('foundation', 'concrete_plain'),
  wire: surface('trim', 'metal_painted', 0.62, 0.36),
};

const greens = ['527240', '557444', '597743', '567448', '557641', '5e7a48'].map(rgb);
const youngLeaves = rgb('6d874d');
const wood = rgb('746955');
const concrete = rgb('a5a49a');
const galvanized = rgb('8599a3');

const detail = [
  { rowStride: 2, step: 70, profile: 0, supportRows: 15, supportSpan: 4, wire: 0 },
  { rowStride: 1, step: 62, profile: 0, supportRows: 9, supportSpan: 2, wire: 0.048 },
  { rowStride: 1, step: 24, profile: 1, supportRows: 4, supportSpan: 1, wire: 0.034 },
  {
    rowStride: 1,
    step: 4.9,
    profile: 1,
    supportRows: 4,
    supportSpan: 1,
    wire: 0.022,
    leafClusters: true,
  },
];

export function terrainSampler({ origin, size, min, max }, png) {
  const { data, width, height } = decodePng16(png);
  return ([x, z]) => {
    const u = ((x - origin[0]) / size) * (width - 1);
    const v = ((z - origin[1]) / size) * (height - 1);
    const i = Math.floor(u);
    const j = Math.floor(v);
    const a = j * width + i;
    const b = a + width;
    const low = mix(data[a], data[a + 1], u - i);
    const high = mix(data[b], data[b + 1], u - i);
    return mix(low, high, v - j) * (max - min) + min;
  };
}

// Half-open crossings pair consistently when a row passes through a polygon vertex.
function intervals(ring, u, inset) {
  const crossings = pairs(closed(ring))
    .filter(([[left], [right]]) => left <= u !== right <= u)
    .map(([[a, v], [b, w]]) => mix(v, w, (u - a) / (b - a)))
    .sort((a, b) => a - b);
  return crossings.flatMap((v, index) => {
    const w = crossings[index + 1];
    return index % 2 === 0 && w - v > 2 * inset + 4 ? [[v + inset, w - inset]] : [];
  });
}

export function fieldLayout(field) {
  const angle = (field.trainingAngle * Math.PI) / 180;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const ring = field.ring.map(([x, z]) => [c * x - s * z, s * x + c * z]);
  const world = (u, v) => [c * u + s * v, -s * u + c * v];
  const lower = Math.min(...ring.map(([u]) => u));
  const upper = Math.max(...ring.map(([u]) => u));
  const rows = [];
  for (let u = lower + field.rowSpacing / 2; u < upper - 1.15; u += field.rowSpacing) {
    const safe = [u - 1.1, u + 1.1].map((edge) => intervals(ring, edge, 5));
    for (const [start, end] of intervals(ring, u, 5)) {
      // Trim the centerline against both sides of the canopy, including concave parcel corners.
      const runs = safe.reduce(
        (spans, side) =>
          spans.flatMap(([a, b]) =>
            side.map(([v, w]) => [Math.max(a, v), Math.min(b, w)]).filter(([l, h]) => h - l > 7),
          ),
        [[start, end]],
      );
      for (const [v, w] of runs) rows.push({ u, v, w });
    }
  }
  return {
    rows,
    world,
    across: [c, 0, -s],
    along: [s, 0, c],
    transposed: ring.map(([u, v]) => [v, u]),
  };
}

function point(layout, ground, u, v, y) {
  const groundPoint = layout.world(u, v);
  return [groundPoint[0], ground(groundPoint) + y, groundPoint[1]];
}

function random(plot, row, cell) {
  const n = Math.imul(plot + 1, 4079) ^ Math.imul(row + 1, 24889) ^ Math.imul(cell + 1, 193939);
  return (Math.imul(n ^ (n >>> 7), 214013) >>> 0) / 4294967296;
}

function leafCluster(out, layout, ground, row, v, height, noise, direction, color) {
  const normal = layout.across.map((n) => n * direction);
  const y = height * (0.28 + noise * 0.36);
  const edge = row.u + direction * (0.61 + noise * 0.15);
  const spread = 0.43 + noise * 0.31;
  const p = (u, along, up) => point(layout, ground, u, v + along, y + up);
  const a = p(edge, -spread, 0.23);
  const b = p(edge, spread, 0.34);
  const c = p(edge, spread * 0.33, -0.49);
  const tip = p(row.u + direction * (0.76 + noise * 0.29), -spread * 0.2, 0.07);
  face(out, 'leaves', [a, tip, b], normal, youngLeaves);
  face(out, 'leaves', [b, tip, c], normal, color);
  face(out, 'leaves', [c, tip, a], normal, color);
}

function bines(out, layout, ground, row, plot, index, options, height) {
  const count = Math.ceil((row.w - row.v) / options.step);
  const rings = Array.from({ length: count + 1 }, (_, cell) => {
    const jitter = random(plot, index, cell);
    const v =
      mix(row.v, row.w, cell / count) + (cell > 0 && cell < count ? (jitter - 0.5) * 0.74 : 0);
    const volume = 0.66 + jitter * 0.32;
    const shift = (jitter - 0.5) * 0.27;
    const foot = cell === 0 || cell === count ? 0.75 : 1;
    const tip = height - 0.28 - (1 - jitter) * 0.48;
    const section = options.profile
      ? [
          [-0.32, 0.28],
          [-volume, tip * 0.74],
          [0, tip],
          [volume * 0.9, tip * 0.69],
          [0.25, 0.45],
        ]
      : [
          [-0.57, 0.36],
          [0, tip],
          [0.57, 0.36],
        ];
    return section.map(([offset, y]) => point(layout, ground, row.u + shift + offset * foot, v, y));
  });
  const left = layout.across.map((value) => -value);
  for (const [[a, b], i] of pairs(rings).map((value, index) => [value, index])) {
    const color = greens[Math.floor(random(plot, index, i + 35) * greens.length)];
    for (let j = 0; j < a.length - 1; j++) {
      const normal = j < (a.length - 1) / 2 ? left : layout.across;
      face(out, 'leaves', [a[j], b[j], b[j + 1], a[j + 1]], normal, color);
    }
    if (options.leafClusters) {
      const v = mix(row.v, row.w, (i + 0.5) / count);
      const noise = random(plot, index + 19, i);
      leafCluster(out, layout, ground, row, v, height, noise, -1, color);
      leafCluster(out, layout, ground, row, v + 0.4, height, 1 - noise, 1, color);
    }
  }
  // Close the narrow ends so the rows hold their volume when seen down an aisle.
  const start = rings[0];
  const end = rings.at(-1);
  face(
    out,
    'leaves',
    start,
    layout.along.map((n) => -n),
    greens[0],
  );
  face(out, 'leaves', end, layout.along, greens[0]);
}

function vineWire(out, layout, stations, { u, v, w }, radius) {
  const points = stations.flatMap(({ at, locs, top }) => {
    if (at < v || at > w || u < locs[0] || u > locs.at(-1)) return [];
    const i = locs.findIndex((offset) => offset >= u);
    if (locs[i] === u) return [top[i]];
    const [x, z] = layout.world(u, at);
    return [[x, mix(top[i - 1][1], top[i][1], (u - locs[i - 1]) / (locs[i] - locs[i - 1])), z]];
  });
  if (points.length > 1) tubePath(out, 'wire', points, radius, galvanized, 3);
}

function supportGrid(out, layout, ground, field, options, height, span) {
  const rows = layout.rows.filter((_, i) => i % options.supportRows === 0);
  const first = Math.min(...layout.rows.map(({ v }) => v));
  const last = Math.max(...layout.rows.map(({ w }) => w));
  const pitch = span * options.supportSpan;
  const stations = [];
  for (let v = first + pitch / 2; v < last - 1; v += pitch) {
    for (const [a, b] of intervals(layout.transposed, v, 1.25)) {
      const posts = rows.filter((r) => r.u > a && r.u < b && v >= r.v && v <= r.w);
      const locs = [...new Set(posts.map(({ u }) => u))];
      // The cables and their perimeter braces share the same stack of supports.
      if (!locs.length) continue;
      const top = locs.map((u) => point(layout, ground, u, v, height));
      for (const [i, u] of locs.entries()) {
        const stone = field.canopy === 'bare' || i % 5 === 4;
        const base = point(layout, ground, u, v, -0.18);
        tube(
          out,
          stone ? 'concrete' : 'post',
          base,
          top[i],
          stone ? 0.12 : 0.11,
          stone ? concrete : wood,
          3,
        );
      }
      if (!options.wire || locs.length < 2) continue;
      stations.push({ at: v, locs, top });
      // Each span follows its pole tops. A short brace stands inside each headland.
      for (const [left, right] of pairs(top))
        tube(out, 'wire', left, right, options.wire, galvanized, 3);
      for (const [i, end] of [
        [0, a],
        [locs.length - 1, b],
      ]) {
        const u = locs[i];
        const lean = Math.sign(end - u) * Math.min(2.5, Math.abs(end - u) * 0.66);
        if (Math.abs(lean) > 0.45)
          tube(out, 'post', point(layout, ground, u + lean, v, -0.1), top[i], 0.065, wood, 3);
      }
    }
  }
  return stations;
}

export function buildTrellises(out, site, ground, level) {
  const options = detail[level];
  const height = site.supportHeight;
  for (const [plot, field] of site.fields.entries()) {
    const layout = fieldLayout(field);
    const stations = supportGrid(
      out,
      layout,
      ground,
      field,
      options,
      height,
      site.firstSupportInterval,
    );
    for (const [i, row] of layout.rows.entries()) {
      if (i % options.rowStride === 0 && field.canopy === 'mature')
        bines(out, layout, ground, row, plot, i, options, height);
      const stride = level < 3 ? 3 : 1;
      if (options.wire && i % stride === 0) vineWire(out, layout, stations, row, options.wire);
    }
  }
}
