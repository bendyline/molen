import { readFileSync } from 'node:fs';
import {
  areaSign,
  edge,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  adobe: surface('wall', 'plaster_lime', 0.94),
  decks: surface('roof', 'plaster_lime', 0.98),
  timber: surface('trim', 'wood_plain', 0.9),
  paint: surface('door', 'wood_painted_lap', 0.86),
  roughStone: surface('foundation', 'stone_sandstone_raw', 0.94),
  openings: {
    slot: 'window',
    localRef: 'palette:#343633',
    name: 'north-house-window-shade',
    baseColorFactor: [0.135, 0.102, 0.079, 1],
    roughness: 0.84,
    metallic: 0,
  },
};
const {
  axis: [across, along],
  outline: survey,
} = JSON.parse(readFileSync(new URL('../shelter-plan.json', import.meta.url), 'utf8'));
const world = ([x, y, z]) => [x * across[0] + z * along[0], y, x * across[1] + z * along[1]];
const target = (out) => ({
  addConvexPolygon: (slot, ref, points, normal, uv, color) =>
    out.addConvexPolygon(slot, ref, points.map(world), world(normal), uv, color),
});
const tones = palette({
  adobe: 'bc8b60',
  brickLight: 'c99b74',
  brickRose: 'a9714b',
  earthenRoof: 'ae987b',
  roofGrey: 'b09a80',
  foundation: '9b7651',
  woodChestnut: '705034',
  woodDark: '594637',
  blue: '236b94',
  turquoise: '438e8c',
  paleSill: 'b19070',
  glass: '77736a',
});

const outer = survey.map(([x, z]) => [x, z]);
// Upper terraces (generic estimate): each storey above the first is the mapped footprint clipped to
// step back one sixth of its depth from the south (plaza) side and one sixth of its width from the
// east per storey, and 1.5 m per storey from the north and west, following the photographed rise
// toward the western high terrace.
const [x0, x1, z0, z1] = [0, 1].flatMap((axis) => [
  Math.min(...outer.map((p) => p[axis])),
  Math.max(...outer.map((p) => p[axis])),
]);
const southOf = (step) => z1 - (step * (z1 - z0)) / 6;
const eastOf = (step) => x1 - (step * (x1 - x0)) / 6;
function clipRing(poly, side) {
  const out = [];
  for (const [i, a] of poly.entries()) {
    const b = poly[(i + 1) % poly.length];
    const fa = side(a),
      fb = side(b);
    if (fa >= 0) out.push(a);
    if (fa >= 0 !== fb >= 0) {
      const t = fa / (fa - fb);
      out.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]);
    }
  }
  return out;
}
function terrace(step) {
  let ring = outer;
  ring = clipRing(ring, ([, z]) => southOf(step) - z);
  ring = clipRing(ring, ([x]) => eastOf(step) - x);
  ring = clipRing(ring, ([, z]) => z - (z0 + step * 1.5));
  ring = clipRing(ring, ([x]) => x - (x0 + step * 1.5));
  ring = ring.map((p) => p.map((v) => Math.round(v * 100) / 100));
  ring = ring.filter((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length],
      b = ring[(i + 1) % ring.length];
    return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) > 1e-6;
  });
  return ring;
}
const levels = [
  { id: 1, ring: outer, low: 0, high: 2.38 },
  { id: 2, ring: terrace(1), low: 2.38, high: 4.67 },
  { id: 3, ring: terrace(2), low: 4.67, high: 6.88 },
  { id: 4, ring: terrace(3), low: 6.88, high: 9.18 },
  { id: 5, ring: terrace(4), low: 9.18, high: 11.42 },
];
const ladderX = (step) => (x0 + step * 1.5 + eastOf(step)) / 2;
const cyclic = (loop) => loop.map((a, i) => [a, loop[(i + 1) % loop.length]]);
const coord = ([x, z], y) => [x, y, z];
const unit = (v) => {
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
};
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
function noise(a, b, c) {
  let bits = Math.imul(a + 117, 9103) ^ Math.imul(b + 267, 33577) ^ Math.imul(c + 23, 27851);
  bits = Math.imul(bits ^ (bits >>> 16), 0x7feb352d);
  bits = Math.imul(bits ^ (bits >>> 15), 0x846ca68b);
  return ((bits ^ (bits >>> 16)) >>> 0) / 4294967296;
}
const tint = (a, b, k) => a.map((c, i) => mix(c, b[i], k));
function planks(out, slot, a, b, width, depth, tone) {
  const axis = unit(b.map((v, i) => v - a[i]));
  const x = unit(cross(axis, Math.abs(axis[1]) > 0.97 ? [1, 0, 0] : up));
  const y = cross(x, axis);
  const local = (p, [l, h]) => p.map((v, i) => v + x[i] * l * width * 0.5 + y[i] * h * depth * 0.5);
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const directions = [y.map((v) => -v), x, y, x.map((v) => -v)];
  for (const [i, [u, v]] of cyclic(corners).entries())
    face(out, slot, [local(a, u), local(b, u), local(b, v), local(a, v)], directions[i], tone);
  face(
    out,
    slot,
    corners.map((q) => local(a, q)),
    axis.map((v) => -v),
    tone,
  );
  face(
    out,
    slot,
    corners.map((q) => local(b, q)),
    axis,
    tone,
  );
}
function roundLog(out, w, u, y, length, r, n, col) {
  const tangent = w.p(1, 0).map((v, i) => v - w.p(0, 0)[i]);
  const rim = Array.from({ length: n }, (_, i) => {
    const theta = (i * 2 * Math.PI) / n;
    return [u + r * Math.sin(theta), y + r * Math.cos(theta)];
  });
  for (const [[x, h], [v, j]] of cyclic(rim)) {
    face(
      out,
      'timber',
      [w.p(x, h, -0.055), w.p(v, j, -0.055), w.p(v, j, length), w.p(x, h, length)],
      unit(tangent.map((q, i) => (i === 1 ? h + j - 2 * y : q * (x + v - 2 * u)))),
      col,
    );
  }
  face(
    out,
    'timber',
    rim.map(([x, h]) => w.p(x, h, length)),
    w.normal,
    col,
  );
}
function deck(out, ring, y, tone) {
  const tris = earcut(ring.flat());
  for (let i = 0; i < tris.length; i += 3) {
    face(
      out,
      'decks',
      tris.slice(i, i + 3).map((j) => coord(ring[j], y)),
      up,
      tone,
    );
  }
}
function cornerCaps(out, story, w, i, col, tier) {
  if (w.length < 0.4) return;
  const num = tier === 3 ? Math.max(1, Math.round(w.length / 1.72)) : 1;
  const height = story.high + 0.29 + noise(story.id, i, 111) * 0.08;
  const crest = (u, k) =>
    height + (0.05 * noise(story.id, i, k) - 0.026) * Math.sin((Math.PI * u) / w.length);
  for (let j = 0; j < num; j++) {
    const a = (w.length * j) / num,
      b = (w.length * (j + 1)) / num;
    const topA = crest(a, j),
      topB = crest(b, j + 1);
    face(
      out,
      'adobe',
      [
        w.p(a, story.high - 0.012),
        w.p(b, story.high - 0.012),
        w.p(b, topB - 0.066),
        w.p(a, topA - 0.066),
      ],
      w.normal,
      col,
    );
    face(
      out,
      'adobe',
      [w.p(a, topA - 0.066), w.p(b, topB - 0.066), w.p(b, topB, -0.043), w.p(a, topA, -0.043)],
      w.normal,
      tint(col, tones.brickLight, 0.17),
    );
    face(
      out,
      'adobe',
      [w.p(a, topA, -0.043), w.p(b, topB, -0.043), w.p(b, topB, -0.245), w.p(a, topA, -0.245)],
      up,
      tint(col, tones.brickLight, 0.22),
    );
    face(
      out,
      'adobe',
      [
        w.p(a, story.high, -0.245),
        w.p(b, story.high, -0.245),
        w.p(b, topB, -0.245),
        w.p(a, topA, -0.245),
      ],
      w.normal.map((v) => -v),
      col,
    );
  }
  for (const x of [0, w.length]) {
    const h = height;
    face(
      out,
      'adobe',
      [
        w.p(x, story.high),
        w.p(x, h - 0.066),
        w.p(x, h, -0.043),
        w.p(x, h, -0.245),
        w.p(x, story.high, -0.245),
      ],
      w.normal.map((v, i) => (i === 1 ? 0 : i === 0 ? w.normal[2] : -w.normal[0])),
      col,
    );
  }
}
function siding(out, w, a, b, low, high, tone) {
  if (b - a < 0.0004) return;
  face(out, 'adobe', [w.p(a, low(a)), w.p(b, low(b)), w.p(b, high), w.p(a, high)], w.normal, tone);
}
const baseDoors = new Set([
  0, 2, 8, 15, 19, 21, 22, 26, 28, 32, 33, 41, 47, 52, 53, 57, 61, 64, 67, 76,
]);
function openings(story, w, i, tier) {
  if (w.length < 1.6 || tier === 0) return [];
  const street = w.normal[2] > 0.48;
  const alongPhoto = story.id === 1 && (street || w.normal[0] < -0.58);
  const door =
    story.id === 1
      ? baseDoors.has(i)
      : story.id < 5 && w.length > 3.12 && street && ((i + story.id) % 2 === 0 || w.length > 7);
  let n = 1;
  if (street && w.length > 5.2) n = Math.ceil(w.length / (story.id === 1 ? 3.2 : 3.6));
  else if (!alongPhoto && w.length < 3.1 && !door) return [];
  const width = w.length / n;
  const boxes = [];
  for (let j = 0; j < n; j++) {
    const center = width * (j + 0.5) + (noise(i, j, story.id) - 0.5) * Math.min(0.5, 0.21 * width);
    const isDoor = door && (j === 0 || (alongPhoto && j === 2));
    const radius = isDoor ? 0.35 + 0.105 * noise(i, 31, j) : 0.21 + 0.115 * noise(i, 41, j);
    if (tier === 1 && j > 0) continue;
    if (story.id > 1 && !street && noise(i, j, story.id) > 0.55) continue;
    const base = isDoor ? story.low + 0.137 : story.low + 0.97 + 0.39 * noise(i, story.id, j + 13);
    const head = isDoor
      ? story.low + 1.83 + 0.16 * noise(i, story.id, j + 57)
      : base + 0.35 + 0.26 * noise(i, story.id, j + 84);
    boxes.push({
      left: center - radius,
      right: center + radius,
      base,
      head,
      isDoor,
      blue: alongPhoto && (isDoor ? i % 4 !== 2 : (i + j) % 4 !== 0),
    });
  }
  return boxes;
}
function recessed(out, w, box, tone, tier, seed) {
  const { left: l, right: r, base: y, head: h, isDoor, blue } = box;
  const depth = isDoor ? 0.255 : 0.201;
  const wood = blue ? (seed % 3 === 0 ? tones.turquoise : tones.blue) : tones.woodDark;
  const panel = blue ? 'paint' : 'timber';
  if (tier === 1) {
    face(
      out,
      isDoor ? panel : 'openings',
      [w.p(l, y), w.p(r, y), w.p(r, h), w.p(l, h)],
      w.normal,
      isDoor ? wood : tones.glass,
    );
    return;
  }
  const tangent = w.p(1, 0).map((v, i) => v - w.p(0, 0)[i]);
  face(
    out,
    'adobe',
    [w.p(l, y), w.p(l, y, -depth), w.p(l, h, -depth), w.p(l, h)],
    tangent,
    tint(tone, tones.brickRose, 0.31),
  );
  face(
    out,
    'adobe',
    [w.p(r, y, -depth), w.p(r, y), w.p(r, h), w.p(r, h, -depth)],
    tangent.map((x) => -x),
    tint(tone, tones.brickRose, 0.36),
  );
  face(
    out,
    'adobe',
    [w.p(l, h), w.p(l, h, -depth), w.p(r, h, -depth), w.p(r, h)],
    [0, -1, 0],
    tone,
  );
  face(
    out,
    'adobe',
    [w.p(l, y, -depth), w.p(l, y), w.p(r, y), w.p(r, y, -depth)],
    up,
    tones.paleSill,
  );
  const u = isDoor ? 0.076 : 0.046;
  for (const x of [l + u * 0.43, r - u * 0.43])
    planks(out, panel, w.p(x, y, -depth * 0.44), w.p(x, h, -depth * 0.44), u, u * 0.78, wood);
  for (const py of [y + u * 0.48, h - u * 0.48]) {
    planks(out, panel, w.p(l, py, -depth * 0.44), w.p(r, py, -depth * 0.44), u, u * 0.72, wood);
  }
  const d = -depth + 0.032;
  face(
    out,
    isDoor ? panel : 'openings',
    [
      w.p(l + 0.022, y + 0.01, d),
      w.p(r - 0.022, y + 0.01, d),
      w.p(r - 0.022, h - 0.02, d),
      w.p(l + 0.022, h - 0.02, d),
    ],
    w.normal,
    isDoor ? tint(wood, tones.woodDark, 0.43) : tones.glass,
  );
  if (isDoor && tier > 1) {
    for (const t of [0.29, 0.61, 0.82]) {
      const x = mix(l, r, t);
      planks(
        out,
        panel,
        w.p(x, y + 0.014, d + 0.015),
        w.p(x, h - 0.018, d + 0.015),
        0.022,
        0.014,
        wood,
      );
    }
    planks(
      out,
      'timber',
      w.p(r - 0.128, y + 0.93, d + 0.115),
      w.p(r - 0.128, y + 0.99, d + 0.115),
      0.028,
      0.031,
      tones.woodDark,
    );
  }
  if (!isDoor && tier > 1) {
    planks(
      out,
      panel,
      w.p((l + r) * 0.5, y, -depth * 0.43),
      w.p((l + r) * 0.5, h, -depth * 0.43),
      0.032,
      0.032,
      wood,
    );
    planks(
      out,
      panel,
      w.p(l, (y + h) * 0.5, -depth * 0.42),
      w.p(r, (y + h) * 0.5, -depth * 0.42),
      0.032,
      0.032,
      wood,
    );
  }
}
function terracedStory(out, story, tier) {
  const direction = areaSign(story.ring);
  deck(out, story.ring, story.high, tint(tones.earthenRoof, tones.roofGrey, story.id * 0.08));
  for (const [i, [a, b]] of cyclic(story.ring).entries()) {
    const w = edge(a, b, direction);
    if (w.length < 0.002) continue;
    const color = tint(
      tones.adobe,
      noise(i, story.id, 23) > 0.5 ? tones.brickLight : tones.brickRose,
      noise(i, story.id, 27) * 0.32,
    );
    const shade = (u) =>
      story.id === 1
        ? mix(survey[i][2], survey[(i + 1) % survey.length][2], u / w.length) - 0.28
        : story.low;
    const openingsHere = openings(story, w, i, tier);
    let cursor = 0;
    for (const item of openingsHere) {
      if (story.id === 1 && item.isDoor) {
        item.base = Math.max(item.base, shade((item.left + item.right) * 0.5) + 0.32);
      }
      const { left, right, base, head } = item;
      siding(out, w, cursor, left, shade, story.high, color);
      siding(out, w, left, right, shade, base, color);
      siding(out, w, left, right, () => head, story.high, color);
      recessed(out, w, item, color, tier, i);
      cursor = right;
    }
    siding(out, w, cursor, w.length, shade, story.high, color);
    if (story.id === 1 && tier > 1) {
      const low = (u) => shade(u) + 0.004;
      face(
        out,
        'adobe',
        [
          w.p(0, low(0), 0.001),
          w.p(w.length, low(w.length), 0.001),
          w.p(w.length, low(w.length) + 0.31, 0.001),
          w.p(0, low(0) + 0.31, 0.001),
        ],
        w.normal,
        tint(color, tones.foundation, 0.56),
      );
    }
    if (tier > 0 && (w.normal[2] > 0.32 || story.id > 1)) cornerCaps(out, story, w, i, color, tier);
    if (tier > 1 && w.normal[2] > 0.38 && w.length > 1.23) {
      const n = Math.ceil(w.length / (tier === 3 ? 0.91 : 1.49));
      for (let j = 0; j < n; j++) {
        const p = (w.length * (j + 0.44 + 0.12 * noise(i, j, 39))) / n;
        const l = 0.18 + 0.27 * noise(j, i, story.id),
          radius = 0.045 + 0.028 * noise(i, j, story.id);
        roundLog(
          out,
          w,
          p,
          story.high - 0.14 + (noise(i, j, 23) - 0.5) * 0.095,
          l,
          radius,
          tier === 3 ? 7 : 5,
          tint(tones.woodDark, tones.woodChestnut, noise(j, i, 59) * 0.51),
        );
      }
    }
  }
}
function ladder(out, x, z, floor, rise, tier) {
  const spread = 0.45,
    d = 0.68;
  const lo = (side) => [x + side * spread, floor, z + d];
  const hi = (side) => [x + side * spread, floor + rise + 0.37, z];
  for (const side of [-1, 1])
    planks(out, 'timber', lo(side), hi(side), 0.06, 0.071, tones.woodChestnut);
  const steps = Math.floor(rise / (tier === 3 ? 0.29 : 0.47));
  for (let i = 1; i <= steps; i++) {
    const t = (i * 0.9) / (steps + 1);
    const p = (side) => lo(side).map((n, j) => mix(n, hi(side)[j], t));
    planks(out, 'timber', p(-1), p(1), 0.051, 0.051, tones.woodDark);
  }
}
function stoneSteps(out, x, z, count, width, tier) {
  if (tier < 2) return;
  for (let i = 0; i < count; i++) {
    const y = 0.095 + i * 0.142,
      dep = 0.42;
    const a = [x - width * 0.5, y, z + (count - i) * dep];
    const b = [x + width * 0.5, y - 0.018, z + (count - i) * dep];
    face(
      out,
      'roughStone',
      [a, b, [b[0], y, b[2] - dep], [a[0], y + 0.018, a[2] - dep]],
      up,
      tones.paleSill,
    );
    face(
      out,
      'roughStone',
      [a, b, [b[0], y - 0.141, b[2]], [a[0], y - 0.141, a[2]]],
      [0, 0, 1],
      tones.foundation,
    );
  }
}
function make(out, tier) {
  const g = target(out);
  for (const story of levels) terracedStory(g, story, tier);
  if (tier > 1) {
    // One ladder per terrace, centred on the south wall of the storey above.
    for (const step of [1, 2, 3, 4])
      ladder(
        g,
        ladderX(step),
        southOf(step) + 0.03,
        levels[step - 1].high,
        levels[step].high - levels[step].low,
        tier,
      );
    stoneSteps(g, 5.41, 11.64, 2, 1.12, tier);
  }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildStreet = (out) => make(out, 2);
export const buildCloseup = (out) => make(out, 3);
export const buildMaster = buildCloseup;
