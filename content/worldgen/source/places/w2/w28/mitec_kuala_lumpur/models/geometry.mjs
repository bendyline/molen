/** MITEC's graduated roof, aluminium seed shells and glass public approaches. */
import {
  beam,
  cross,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.77 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.26 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Cool curtain glazing',
    roughness: 0.32,
    metallic: 0.21,
  },
  shade: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Champagne anodised sunshades',
    roughness: 0.63,
    metallic: 0.23,
  },
};

const concrete = rgb('a8aaa4');
const roofWhite = rgb('d0d4d1');
const silver = rgb('c6ccce');
const darkSilver = rgb('a9b0b1');
const cool = rgb('899eaa');
const deep = rgb('677b8a');
const bronze = rgb('aba797');
const bright = rgb('e2e5e0');
const up = [0, 1, 0];

// Both roof end lips and the broadside stations come from the archived MITEC outline,
// OSM way 498363051 (within about 1 m). Width is not inferred from hall area.
// Z, west lip, east lip, west shoulder, east shoulder, crest.
const sections = [
  [-143.1, -24.1, 24.4, 24.6, 25.3, 31.1],
  [-135, -31.9, 31.7, 28.3, 28.75, 34.5],
  [-123, -35.86, 36.84, 31.1, 30.3, 37.3],
  [-106, -39.41, 42.26, 32.2, 31.9, 39.5],
  [-84, -43.19, 48.13, 33.4, 33.3, 41.0],
  [-62, -45.45, 50.97, 33.9, 34.1, 42.2],
  [-40, -47.24, 53.38, 34.0, 34.5, 42.8],
  [-19, -47.32, 53.27, 34.5, 34.8, 43],
  [0, -47.39, 53.14, 34.7, 34.8, 43],
  [24, -47.4, 52.34, 35.0, 34.8, 42.92],
  [48, -46.84, 50.39, 34.9, 34.7, 42.5],
  [72, -45.81, 47.29, 34.6, 34.4, 41.8],
  [93, -43.81, 43.08, 34.0, 33.7, 40.9],
  [111, -41.91, 39.32, 33.2, 32.9, 39.7],
  [127, -38.48, 34.71, 32.2, 31.8, 38.2],
  [139, -32.54, 29.9, 29.6, 29.8, 35.4],
  [143.1, -24.9, 24.9, 27.8, 28.1, 33.0],
];
// The east and west additions belong to the exhibition building's separate exterior tiers
// (OSM roof ways 596763541 and 596763543).
const serviceEdge = [
  [-141, 49.8],
  [-123, 58.0],
  [-106, 63.55],
  [-84, 69.29],
  [-62, 73.82],
  [-40, 76.84],
  [-19, 78.66],
  [0, 79.63],
  [24, 79.68],
  [48, 78.76],
  [72, 76.29],
  [93, 72.54],
  [111, 68.56],
  [127, 63.95],
  [142, 58.18],
  [150.3, 51.6],
];
const galleryEdge = [
  [-139, -42.5],
  [-123, -46.1],
  [-106, -48.81],
  [-84, -51.78],
  [-62, -54.42],
  [-40, -56.51],
  [-19, -57.68],
  [0, -58.73],
  [24, -59.23],
  [48, -59.39],
  [72, -59.24],
  [93, -58.74],
  [111, -58.32],
  [127, -57.04],
  [137, -55.9],
];

const lerp = (a, b, f) => a + (b - a) * f;
const pointBetween = (a, b, f) => a.map((v, i) => lerp(v, b[i], f));
const shadeBy = (color, f) => color.map((v) => v * f);
function profile(stations, z) {
  const next = stations.findIndex((r) => r[0] > z);
  if (next === 0) return stations[0].slice(1);
  if (next < 0) return stations.at(-1).slice(1);
  const a = stations[next - 1],
    b = stations[next];
  return pointBetween(a.slice(1), b.slice(1), (z - a[0]) / (b[0] - a[0]));
}
function section(z, v) {
  const [west, east, wl, el, peak] = profile(sections, z);
  const shoulder = lerp(wl, el, v);
  const rise = Math.pow(Math.sin(Math.PI * v), 0.8);
  return [lerp(west, east, v), Math.min(peak, shoulder + (peak - (wl + el) / 2) * rise), z];
}
function face(out, role, points, direction, color) {
  const a = points[1].map((u, i) => u - points[0][i]);
  const b = points[2].map((u, i) => u - points[0][i]);
  const n = cross(a, b);
  if (Math.hypot(...n) < 1e-5) return;
  if (n.reduce((sum, v, i) => sum + v * direction[i], 0) < 0) points.reverse();
  const vertical = Math.abs(n[1]) < Math.hypot(...n) * 0.65;
  const uv = points.map(([x, y, z]) =>
    vertical ? [(Math.abs(n[0]) > Math.abs(n[2]) ? z : x) * 0.1, y * 0.14] : [x * 0.09, z * 0.09],
  );
  out.addTriangle(role, 'palette:#ffffff', points, normalFor(...points), uv, color);
}
function quad(out, role, a, b, c, d, direction, color) {
  face(out, role, [a, b, c], direction, color);
  face(out, role, [a, c, d], direction, color);
}
function series(a, b, n) {
  return Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
}
function uniqueSorted(values) {
  return [...new Set(values)].sort((a, b) => a - b);
}
function shell(out, tier) {
  const n = [12, 19, 34, 55][tier],
    k = [8, 12, 18, 24][tier];
  const zs = uniqueSorted([...series(-143.1, 143.1, n), -19, 0]);
  for (let i = 0; i < zs.length - 1; i++) {
    const a = zs[i],
      b = zs[i + 1];
    for (let j = 0; j < k; j++) {
      const u = j / k,
        v = (j + 1) / k;
      const a0 = section(a, u),
        a1 = section(a, v),
        b0 = section(b, u),
        b1 = section(b, v);
      const variation = 1 + 0.012 * Math.sin(2.38 * j) + 0.009 * Math.sin(0.53 * i + 0.74 * j);
      quad(out, 'roof', a0, a1, b1, b0, up, shadeBy(roofWhite, variation));
      if (tier > 1 && j % [1, 1, 9, 2][tier] === 0) {
        beam(
          out,
          'metal',
          [a0[0], a0[1] + 0.04, a0[2]],
          [b0[0], b0[1] + 0.04, b0[2]],
          0.1,
          0.07,
          silver,
        );
      }
    }
  }
}

function galleryX(z) {
  return profile(galleryEdge, z)[0];
}
function tallGallery(out, tier) {
  const count = [9, 11, 36, 60][tier];
  const points = series(-133, 134, count);
  const glassX = (z) => galleryX(z) + 2.75;
  const head = (z) => section(z, 0)[1] - 0.72;
  const body = (z, f) => [glassX(z), lerp(-0.2, head(z), f), z];
  const glare = (z) => 0.96 + 0.08 * Math.cos(z / 31);
  for (let i = 0; i < points.length - 1; i++) {
    const z0 = points[i],
      z1 = points[i + 1];
    for (let b = 0; b < 3; b++) {
      const h0 = b / 3,
        h1 = (b + 1) / 3;
      quad(
        out,
        'glass',
        body(z0, h0),
        body(z1, h0),
        body(z1, h1),
        body(z0, h1),
        [-1, 0, 0],
        shadeBy(b === 1 ? deep : cool, glare((z0 + z1) / 2)),
      );
    }
    const p = (z, h) => [galleryX(z) - 0.15, h, z];
    const shade = (z, row) =>
      3.95 +
      row * 5.33 +
      2.4 * Math.tanh((z + 36 - row * 2.6) / 22) -
      1.3 * Math.tanh((z - 66 + row * 3.2) / 25) +
      0.54 * Math.sin((z + 19) / 18);

    quad(
      out,
      'roof',
      p(z0, head(z0) + 0.8),
      p(z1, head(z1) + 0.8),
      section(z1, 0),
      section(z0, 0),
      up,
      roofWhite,
    );
    quad(
      out,
      'metal',
      p(z0, head(z0)),
      p(z1, head(z1)),
      p(z1, head(z1) + 0.8),
      p(z0, head(z0) + 0.8),
      [-1, 0, 0],
      silver,
    );
    quad(
      out,
      'shade',
      p(z0, head(z0)),
      p(z1, head(z1)),
      body(z1, 1),
      body(z0, 1),
      [0, -1, 0],
      bronze,
    );
    for (let row = 0; row < (tier === 0 ? 4 : 5); row++) {
      const a = p(z0, shade(z0, row)),
        b = p(z1, shade(z1, row));
      const p0 = [a[0] + 1.1, a[1] - 0.16, a[2]],
        p1 = [b[0] + 1.1, b[1] - 0.16, b[2]];
      quad(out, 'shade', a, b, p1, p0, up, bronze);
      if (tier > 0) beam(out, 'shade', a, b, 0.24, 0.19, bronze);
    }
    if (tier > 0)
      beam(
        out,
        'metal',
        [glassX(z0) - 0.08, 0, z0],
        [glassX(z0) - 0.08, head(z0), z0],
        tier === 1 ? 0.22 : 0.13,
        0.13,
        silver,
      );
  }
  // The wide elevated line of floor slabs is visible behind the southwest curtain wall.
  for (const y of [10.4, 20.4]) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i];
      if (tier > 0)
        beam(out, 'metal', [glassX(a) - 0.05, y, a], [glassX(b) - 0.05, y, b], 0.23, 0.17, silver);
    }
  }
  for (const z of [-133, 134]) {
    const inner = section(z, 0);
    const outer = [glassX(z), 0, z];
    quad(
      out,
      'glass',
      outer,
      [inner[0], 0, z],
      [inner[0], head(z), z],
      [outer[0], head(z), z],
      [0, 0, Math.sign(z)],
      deep,
    );
  }
}

function serviceX(z) {
  return profile(serviceEdge, z)[0];
}
// Three silver sleeves bend over dark glazed joints. Their cuts sweep down toward
// the lower loading terraces, matching the separations visible in daylight.
const leaves = [
  { start: [-131, -143], end: [-93, -81], swell: 5.28, lower: 4.7, upper: 29.5, reach: 0.94 },
  { start: [-74, -79], end: [56, 75], swell: 5.2, lower: 4.2, upper: 33.4, reach: 1.0 },
  { start: [78, 76], end: [137, 146], swell: 2.4, lower: 7.8, upper: 29.6, reach: 0.95 },
];
function screenPoint(leaf, t, u) {
  const rise = Math.sin(Math.PI * u * 0.92);
  const from = lerp(leaf.start[0], leaf.start[1], u) + 4.3 * Math.sin(Math.PI * u);
  const to = lerp(leaf.end[0], leaf.end[1], u) - 3.6 * Math.sin(Math.PI * u);
  const z = lerp(from, to, t);
  const core = section(z, 1)[0];
  const rear = serviceX(z);
  const arch = Math.pow(Math.sin(Math.PI * t), 1.35);
  const y = lerp(leaf.lower + 1.4 * Math.sin(t * Math.PI), leaf.upper + leaf.swell * arch, u);
  const reach = (0.34 + 0.58 * rise) * leaf.reach - 0.11 * Math.cos(Math.PI * t * 2);
  return [lerp(core + 0.85, rear - 0.23, reach), y, z];
}
function panelSeam(out, a, b) {
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const width = 0.033 / Math.hypot(dy, dz);
  const edge = ([x, y, z], sign) => [x + 0.16, y + sign * dz * width, z - sign * dy * width];
  quad(
    out,
    'metal',
    edge(a, -1),
    edge(a, 1),
    edge(b, 1),
    edge(b, -1),
    [1, 0, 0],
    shadeBy(darkSilver, 0.79),
  );
}
function seedScreen(out, tier) {
  const backing = series(-142, 146, [7, 11, 18, 24][tier]);
  for (let i = 1; i < backing.length; i++) {
    const z = backing[i - 1],
      w = backing[i];
    const a = section(z, 1),
      b = section(w, 1);
    const top = ([x, y, z]) => [x + 0.16, y, z];
    const base = ([x, , z]) => [x + 0.16, -0.65, z];
    const belt = ([x, , z]) => [x + 0.16, 7.7, z];
    quad(out, 'wall', base(a), base(b), belt(b), belt(a), [1, 0, 0], concrete);
    quad(out, 'glass', belt(a), belt(b), top(b), top(a), [1, 0, 0], deep);
  }
  for (const [index, leaf] of leaves.entries()) {
    const k = [4, 5, 10, 20][tier] + (index === 1 ? [0, 1, 4, 10][tier] : 0);
    const rows = [2, 3, 6, 9][tier];
    for (let i = 1; i <= k; i++) {
      const f = (i - 1) / k,
        g = i / k;
      for (let j = 1; j <= rows; j++) {
        const u = (j - 1) / rows,
          v = j / rows;
        const a = screenPoint(leaf, f, u),
          b = screenPoint(leaf, g, u);
        const c = screenPoint(leaf, g, v),
          d = screenPoint(leaf, f, v);
        const tone = 1 + 0.022 * Math.sin(i * 1.65 + j * 2.8) + 0.016 * Math.cos(i * 0.79 - j);
        const color = shadeBy(silver, tone);
        if (tier < 2) {
          quad(out, 'metal', a, b, c, d, [1, 0, 0], color);
          continue;
        }
        const mid = screenPoint(leaf, (f + g) / 2, (u + v) / 2);
        face(out, 'metal', [a, b, mid], [1, 0, 0], color);
        face(out, 'metal', [b, c, mid], [1, 0, 0], shadeBy(color, 1.025));
        face(out, 'metal', [c, d, mid], [1, 0, 0], shadeBy(color, 0.994));
        face(out, 'metal', [d, a, mid], [1, 0, 0], shadeBy(color, 0.977));
        if (tier === 3 || j % 2 === 1) {
          panelSeam(out, a, mid);
          panelSeam(out, b, mid);
          panelSeam(out, c, mid);
          panelSeam(out, d, mid);
        }
      }
      const lip = screenPoint(leaf, f, 1),
        next = screenPoint(leaf, g, 1);
      quad(out, 'roof', lip, next, section(next[2], 1), section(lip[2], 1), up, roofWhite);
      if (tier > 0 && i % 3 === 0) {
        const toe = screenPoint(leaf, f, 0);
        beam(out, 'metal', [toe[0] + 0.9, 2.6, toe[2]], toe, 0.25, 0.25, bright);
      }
    }
    // Fold the cut edges back under the skin, leaving the recessed glazed
    // bay visible without a through-wall opening or a paper-thin edge.
    for (const t of [0, 1]) {
      for (let j = 1; j <= rows; j++) {
        const a = screenPoint(leaf, t, (j - 1) / rows),
          b = screenPoint(leaf, t, j / rows);
        const inner = (pt) => [section(pt[2], 1)[0] + 0.45, pt[1] - 0.23, pt[2]];
        quad(out, 'shade', a, inner(a), inner(b), b, [0, 0, t ? 1 : -1], shadeBy(darkSilver, 0.86));
      }
    }
  }
}

function loadingTerraces(out, tier) {
  const zs = series(-118, 148, [6, 9, 17, 28][tier]);
  for (const [floor, start, stop] of [
    [0.19, -118, 148],
    [10.72, -114, 146],
    [20.46, -92, 129],
  ]) {
    const control = uniqueSorted([...zs.filter((z) => z > start && z < stop), start, stop]);
    for (let i = 1; i < control.length; i++) {
      const a = control[i - 1],
        b = control[i];
      const pos = (z, h) => [serviceX(z) + 0.32 - (floor > 15 ? 2.55 : 0), h, z];
      const int = (z, h) => [section(z, 1)[0] - 0.22, h, z];
      quad(out, 'wall', int(a, floor), int(b, floor), pos(b, floor), pos(a, floor), up, concrete);
      quad(
        out,
        'wall',
        pos(a, floor - 0.55),
        pos(b, floor - 0.55),
        pos(b, floor),
        pos(a, floor),
        [1, 0, 0],
        concrete,
      );
      if (tier > 0) {
        const ap = pos(a, floor + 0.93),
          bp = pos(b, floor + 0.93);
        beam(out, 'metal', ap, bp, 0.16, 0.14, silver);
        if (tier > 1) {
          beam(out, 'metal', pos(a, floor + 0.04), ap, 0.1, 0.1, darkSilver);
          if (i % 2 === 0 && floor > 1)
            beam(out, 'wall', pos(a, floor - 10.0), pos(a, floor - 0.12), 0.51, 0.49, concrete);
        }
      }
    }
  }
}

function entranceGlazing(out, tier, { z, sign, a, b, base, top, frame }) {
  const n = [5, 8, 16, 28][tier];
  const panels = series(a, b, n);
  const direction = [0, 0, sign];
  const point = (x, level) => [x, level, z];
  for (let i = 1; i < panels.length; i++) {
    const x = panels[i - 1],
      y = panels[i];
    const h0 = top(x),
      h1 = top(y);
    const vh = (f) => lerp(base, h0, f),
      wh = (f) => lerp(base, h1, f);
    for (let j = 0; j < 3; j++) {
      const u = j / 3,
        v = (j + 1) / 3;
      quad(
        out,
        'glass',
        point(x, vh(u)),
        point(y, wh(u)),
        point(y, wh(v)),
        point(x, vh(v)),
        direction,
        j === 1 ? deep : cool,
      );
    }
    if (tier > 0)
      beam(out, 'metal', [x, base, z + sign * 0.13], [x, h0, z + sign * 0.13], 0.13, 0.15, frame);
  }
  if (tier > 0) {
    const horizontal = (x, level) => [x, lerp(base, top(x), level), z + sign * 0.19];
    for (const level of [0.27, 0.48, 0.68, 0.86]) {
      for (let i = 1; i < panels.length; i++) {
        beam(
          out,
          'metal',
          horizontal(panels[i - 1], level),
          horizontal(panels[i], level),
          0.13,
          0.15,
          frame,
        );
      }
    }
  }
  if (tier > 1) {
    const center = (a + b) * 0.5;
    const line = z + sign * 0.2;
    for (const s of [-1, 1]) {
      for (const x of [center + s * 1.6, center + s * 5.0, center + s * 8.3]) {
        beam(out, 'metal', [x, base + 0.11, line], [x, base + 3.9, line], 0.16, 0.16, bright);
      }
    }
    beam(
      out,
      'metal',
      [center - 8.3, base + 3.9, line],
      [center + 8.3, base + 3.9, line],
      0.16,
      0.14,
      bright,
    );
  }
}
function north(out, tier) {
  const front = -144.72,
    faceZ = -141.7;
  const crown = (x) => section(-143.1, (x + 24.1) / 48.5)[1] - 0.6;
  entranceGlazing(out, tier, {
    z: faceZ,
    sign: -1,
    a: -23.3,
    b: 23.3,
    base: 0.07,
    top: crown,
    frame: silver,
  });
  const count = [8, 13, 23, 32][tier];
  const ribs = series(-24.1, 24.4, count);
  for (let i = 1; i < ribs.length; i++) {
    const a = ribs[i - 1],
      b = ribs[i];
    const fa = [a, crown(a) + 0.34, front],
      fb = [b, crown(b) + 0.34, front];
    quad(
      out,
      'roof',
      fa,
      fb,
      section(-143.1, (b + 24.1) / 48.5),
      section(-143.1, (a + 24.1) / 48.5),
      up,
      roofWhite,
    );
    quad(
      out,
      'metal',
      [a, fa[1] - 0.55, front],
      [b, fb[1] - 0.55, front],
      fb,
      fa,
      [0, 0, -1],
      silver,
    );
    quad(
      out,
      'shade',
      [a, fa[1] - 0.55, front],
      [b, fb[1] - 0.55, front],
      [b, crown(b) - 0.28, faceZ],
      [a, crown(a) - 0.28, faceZ],
      [0, -1, 0],
      bronze,
    );
  }
  // Close the tall curtain's side returns behind the bowed metal wings. Their
  // real shadowed side lights continue to the upper gallery beneath the canopy.
  for (const sign of [-1, 1]) {
    const z = -136.72;
    const outer = sign * (sign > 0 ? 42.2 : 36.0);
    const inner = sign * 23.16;
    const panels = series(inner, outer, [2, 2, 6, 8][tier]);
    for (let j = 1; j < panels.length; j++) {
      const a = panels[j - 1],
        b = panels[j];
      const crown = (x) => 26.78 + 0.56 * Math.cos((Math.abs(x) - 23) / 12);
      const low = (x) => [x, -0.22, z];
      const high = (x) => [x, crown(x), z];
      quad(out, 'glass', low(a), low(b), high(b), high(a), [0, 0, -1], shadeBy(deep, 0.8));
      if (tier > 1)
        beam(out, 'metal', [a, -0.16, z - 0.02], [a, crown(a), z - 0.02], 0.12, 0.13, darkSilver);
    }
    quad(
      out,
      'glass',
      [inner, 0.05, faceZ],
      [inner, 0.05, z],
      [inner, 26.92, z],
      [inner, 26.92, faceZ],
      [sign, 0, 0],
      deep,
    );
  }
  box(out, 'wall', [-22.7, -0.39, -149.8], [22.5, 0.07, -141.6], concrete);
  for (const s of [-1, 1]) {
    beam(out, 'wall', [s * 12.7, 0.1, -146.0], [s * 22.3, 23.6, -143.0], 1.29, 1.58, bright);
    const wing = (t, u) => {
      const wide = lerp(22.4, s > 0 ? 40.6 : 34.1, Math.sin(u * Math.PI * 0.66));
      const bulge = 2.7 * Math.sin(t * Math.PI) * (0.5 + 0.5 * u);
      return [s * (wide + bulge), lerp(0.9, 29.45, u), lerp(-149.7, -131.7, t) + 2.5 * (1 - u)];
    };
    const rows = [2, 4, 8, 11][tier],
      cols = [2, 4, 5, 9][tier];
    for (let j = 1; j <= rows; j++)
      for (let i = 1; i <= cols; i++) {
        const a = wing((i - 1) / cols, (j - 1) / rows),
          b = wing(i / cols, (j - 1) / rows);
        const c = wing(i / cols, j / rows),
          d = wing((i - 1) / cols, j / rows);
        quad(
          out,
          'metal',
          a,
          b,
          c,
          d,
          [s, 0, -0.34],
          shadeBy(silver, 0.98 + 0.019 * ((i + j) % 4)),
        );
        if (tier > 1 && j % 2 === 1) beam(out, 'metal', a, c, 0.063, 0.059, darkSilver);
      }
    for (const t of [0, 1]) {
      const a = wing(t, 0),
        b = wing(t, 1),
        c = [s * 21.8, b[1], b[2]],
        d = [s * 21.8, a[1], a[2]];
      quad(out, 'shade', a, b, c, d, [0, 0, t ? 1 : -1], bronze);
    }
  }
}

function south(out, tier) {
  const front = 146.8;
  const top = (x) => 28.2 + 2.5 * Math.cos(x / 22);
  entranceGlazing(out, tier, {
    z: front,
    sign: 1,
    a: -38.0,
    b: 18.0,
    base: -0.32,
    top,
    frame: silver,
  });
  const panels = series(-42, 21, [7, 11, 25, 32][tier]);
  const skin = (x, lead) => [
    x,
    9.65 + 0.86 * Math.cos((x + 4) / 17) - 0.32 * lead,
    front + 12.1 * lead,
  ];
  for (let i = 1; i < panels.length; i++) {
    const a = panels[i - 1],
      b = panels[i];
    const p = skin(a, 1),
      q = skin(b, 1);
    quad(out, 'roof', skin(a, 0), skin(b, 0), q, p, up, roofWhite);
    quad(
      out,
      'metal',
      [p[0], p[1] - 0.43, p[2]],
      [q[0], q[1] - 0.43, q[2]],
      q,
      p,
      [0, 0, 1],
      silver,
    );
    const under = ([x, y, z]) => [x, y - 0.41, z];
    quad(
      out,
      'shade',
      under(skin(a, 0)),
      under(skin(b, 0)),
      under(q),
      under(p),
      [0, -1, 0],
      bronze,
    );

    if (tier > 1 && i % 5 === 0)
      beam(out, 'wall', [a, -0.37, 157.2], [a + 0.22, p[1] - 0.47, 157.2], 0.41, 0.41, concrete);
  }
  box(out, 'wall', [-41.6, -0.71, 142.4], [20.8, -0.36, 158.7], concrete);
  for (const z of [143.14, 146.79]) {
    for (const [a, b] of [
      [-41.8, -37.9],
      [18.0, 26.2],
    ]) {
      quad(
        out,
        'wall',
        [a, -0.61, z],
        [b, -0.61, z],
        [b, 27.25, z],
        [a, 27.25, z],
        [0, 0, 1],
        concrete,
      );
    }
  }
  const cap = series(0, 1, [7, 12, 19, 26][tier]);
  for (let i = 1; i < cap.length; i++) {
    const a = cap[i - 1],
      b = cap[i];
    const p = section(143.1, a),
      q = section(143.1, b);
    const sill = (v) => [-38 + 56 * v, top(-38 + 56 * v), front];
    quad(out, 'metal', p, q, sill(b), sill(a), [0, 0, 1], silver);
  }
}
// Southern aluminum return between the full-height southwest curtain and
// the shorter entrance. It carries the end of the swept roof into the canopy.
function southReturn(out) {
  const west = [galleryX(134) + 2.76, section(134, 0)[1] - 0.72, 134];
  const edge = [
    west,
    [-51.64, 30.15, 136.2],
    [-48.12, 29.6, 138.85],
    [-44.75, 28.62, 142.29],
    [-41.57, 27.3, 146.8],
  ];
  const low = ([x, , z]) => [x, -0.51, z];
  const inboard = ([x, y, z]) => [Math.max(x + 2.8, Math.min(-34, section(z, 0)[0])), y - 0.17, z];
  for (let i = 1; i < edge.length; i++) {
    const a = edge[i - 1],
      b = edge[i];
    quad(out, 'metal', low(a), low(b), b, a, [-1, 0, 1], shadeBy(silver, 1 - 0.021 * i));
    quad(out, 'roof', a, b, inboard(b), inboard(a), up, roofWhite);
  }
}
function westernPlinth(out, tier) {
  const edges = [
    [-48.1, -77.4, -56.4],
    [6.0, -76.1, -58.9],
    [31.5, -76.4, -59.2],
    [34, -80.9, -59.2],
    [61.9, -81.4, -59.4],
    [64.5, -69.8, -59.2],
    [93.3, -70.3, -58.8],
  ];
  for (let i = 1; i < edges.length; i++) {
    const [z0, x0, in0] = edges[i - 1],
      [z1, x1, in1] = edges[i];
    const level = 1.06 + 0.2 * Math.sin(z0 / 57);
    const high = [x0, level, z0],
      high2 = [x1, level, z1];
    quad(out, 'wall', [x0, -0.9, z0], [x1, -0.9, z1], high2, high, [-1, 0, 0], concrete);
    quad(out, 'wall', high, high2, [in1, level, z1], [in0, level, z0], up, concrete);
    if (tier > 0)
      beam(out, 'metal', [x0, level + 0.84, z0], [x1, level + 0.84, z1], 0.09, 0.08, silver);
  }
}
const glyphs = [
  [
    [
      [0, 0],
      [0, 1],
      [0.5, 0.38],
      [1, 1],
      [1, 0],
    ],
  ],
  [
    [
      [0.5, 0],
      [0.5, 1],
    ],
    [
      [0.15, 0],
      [0.85, 0],
    ],
    [
      [0.15, 1],
      [0.85, 1],
    ],
  ],
  [
    [
      [0, 1],
      [1, 1],
    ],
    [
      [0.5, 1],
      [0.5, 0],
    ],
  ],
  [
    [
      [1, 0],
      [0, 0],
      [0, 1],
      [1, 1],
    ],
    [
      [0, 0.52],
      [0.78, 0.52],
    ],
  ],
  [
    [
      [1, 0.86],
      [0.73, 1],
      [0.2, 1],
      [0, 0.79],
      [0, 0.21],
      [0.2, 0],
      [0.73, 0],
      [1, 0.14],
    ],
  ],
];
function letters(out, tier) {
  if (tier < 2) return;
  for (let i = 0; i < glyphs.length; i++) {
    const at = ([x, y]) => {
      const z = 38 + (i * 1.27 + x) * 2.77;
      return [galleryX(z) + 2.4, 16.4 + y * 2.74, z];
    };
    for (const stroke of glyphs[i])
      for (let j = 1; j < stroke.length; j++) {
        beam(out, 'shade', at(stroke[j - 1]), at(stroke[j]), 0.21, 0.2, bright);
      }
  }
}
function build(out, tier) {
  shell(out, tier);
  tallGallery(out, tier);
  seedScreen(out, tier);
  loadingTerraces(out, tier);
  north(out, tier);
  south(out, tier);
  southReturn(out);
  westernPlinth(out, tier);
  letters(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
