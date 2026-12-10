/** Ennead's orbital museum exterior, reconstructed as an original meter-scale shell. */
import {
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';

export const surfaces = {
  shell: { graph: 'metal_painted', slot: 'wall', roughness: 0.61, metallic: 0.17 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.81, metallic: 0 },
  footing: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  soffit: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.63, metallic: 0.36 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.19 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.22, metallic: 0.14 },
};

const pale = [0.8, 0.81, 0.79];
const light = [0.91, 0.91, 0.86];
const silver = [0.71, 0.74, 0.74];
const ceiling = [0.66, 0.48, 0.25];
const concrete = [0.56, 0.56, 0.52];
const shade = [0.12, 0.23, 0.29];
const roofGlass = [0.21, 0.4, 0.49];
const darkestGlass = [0.09, 0.16, 0.22];
const tau = Math.PI * 2;
const ring = (count, point) => Array.from({ length: count }, (_, i) => point((-tau * i) / count));
const rxz = (cx, cz, rx, rz, theta) => [cx + rx * Math.cos(theta), cz + rz * Math.sin(theta)];
const atHeight = (ringPoints, y) => ringPoints.map(([x, , z]) => [x, y, z]);
const recolor = (c, factor) => c.map((component) => component * factor);
const dishCenter = [-31, -11];
const sphereCenter = [48, -11];
const oculusCenter = [18, 37];

const upperOutline = [
  [-79, -9],
  [-70, -34],
  [-51, -48],
  [-25, -53],
  [-4, -46],
  [13, -31],
  [27, -9],
  [36, 18],
  [32, 40],
  [19, 54],
  [3, 63],
  [-15, 69],
  [-38, 66],
  [-59, 49],
  [-73, 26],
].reverse();
const lowerOutline = [
  [-71, -30],
  [-58, -49],
  [-36, -65],
  [-12, -70],
  [14, -69],
  [38, -62],
  [58, -52],
  [73, -39],
  [80, -24],
  [79, -8],
  [71, 6],
  [59, 13],
  [44, 16],
  [27, 6],
  [5, 6],
  [-20, 14],
  [-43, 18],
  [-64, 2],
].reverse();

function curvedLoop(controls, count) {
  const length = controls.length;
  return Array.from({ length: count }, (_, i) => {
    const time = (i * length) / count;
    const index = Math.floor(time);
    const t = time - index;
    const t2 = t * t;
    const t3 = t2 * t;
    const a = controls[(index + length - 1) % length];
    const b = controls[index];
    const c = controls[(index + 1) % length];
    const d = controls[(index + 2) % length];
    return b.map(
      (value, axis) =>
        0.5 *
        (2 * value +
          (-a[axis] + c[axis]) * t +
          (2 * a[axis] - 5 * value + 4 * c[axis] - d[axis]) * t2 +
          (-a[axis] + 3 * value - 3 * c[axis] + d[axis]) * t3),
    );
  });
}

function roofFace(out, slot, outside, holes, tint, upward) {
  const rings = [outside, ...holes];
  const points = rings.flat();
  const starts = rings
    .slice(0, -1)
    .map((_, i) => rings.slice(0, i + 1).reduce((total, row) => total + row.length, 0));
  const indices = earcut(
    points.flatMap(([x, , z]) => [x, z]),
    starts,
  );
  for (let i = 0; i < indices.length; i += 3) {
    const triangle = indices.slice(i, i + 3).map((index) => points[index]);
    const normal = normalFor(...triangle);
    if (normal[1] > 0 !== upward) triangle.reverse();
    out.addTriangle(
      slot,
      'palette:#ffffff',
      triangle,
      normalFor(...triangle),
      triangle.map(([x, , z]) => [x, z]),
      tint,
    );
  }
}

function upperWing(out, count, detailed) {
  const rim = curvedLoop(upperOutline, count);
  const high = (x, z) => 19.8 + (x + 20) * 0.018 - z * 0.016;
  const low = (x, z) => 10.6 + (x + 20) * 0.013 - z * 0.025;
  const at = (outline, altitude) => outline.map(([x, z]) => [x, altitude(x, z), z]);
  const crown = at(rim, high);
  const fascia = at(rim, (x, z) => high(x, z) - 0.48);
  const undersideOutline = rim.map(([x, z]) => [
    x + (dishCenter[0] - x) * 0.065,
    z + (dishCenter[1] - z) * 0.11,
  ]);
  const underside = at(undersideOutline, low);
  const windowOutline = undersideOutline.map(([x, z]) => {
    const taper = Math.max(0, z - 9) * 0.69;
    return [x + (dishCenter[0] - x) * 0.1, z + (dishCenter[1] - z) * 0.1 - taper];
  });
  const plinth = at(windowOutline, () => 0);
  const sill = at(windowOutline, () => 1.1);
  const lintel = at(windowOutline, () => 5.8);
  const enclosedRoof = at(windowOutline, low);
  const holes = count >= 40 ? 36 : 16;
  const dishOpening = ring(holes, (theta) => {
    const [x, z] = rxz(...dishCenter, 21.4, 21.4, theta);
    return [x, high(x, z), z];
  });
  const oculusOpening = ring(holes, (theta) => {
    const [x, z] = rxz(...oculusCenter, 4.25, 4.8, theta);
    return [x, high(x, z), z];
  });
  const oculusSpring = ring(holes, (theta) => {
    const [x, z] = rxz(...oculusCenter, 7.2, 8.3, theta);
    return [x, low(x, z), z];
  });
  const litOpening = ring(holes, (theta) => {
    const [x, z] = rxz(...dishCenter, 20.7, 20.7, theta);
    return [x, 19.62, z];
  });

  connect(out, 'footing', plinth, sill, concrete);
  connect(out, 'glass', sill, lintel, shade);
  connect(out, 'shell', lintel, enclosedRoof, silver);
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    const isEntrance = (rim[i][1] + rim[j][1]) * 0.5 > 19;
    panel(
      out,
      isEntrance ? 'soffit' : 'shell',
      [underside[i], underside[j], fascia[j], fascia[i]],
      isEntrance ? ceiling : silver,
    );
    if (detailed && i % 2 === 0) {
      const a = [sill[i][0] * 1.001, sill[i][1], sill[i][2] * 1.001];
      const b = a.map((value, axis) => value + (sill[j][axis] - sill[i][axis]) * 0.05);
      panel(out, 'frame', [a, b, [b[0], 5.8, b[2]], [a[0], 5.8, a[2]]], pale);
    }
  }
  connect(out, 'glass', fascia, crown, roofGlass);
  roofFace(out, 'roof', crown, [dishOpening, oculusOpening], light, true);
  roofFace(out, 'soffit', underside, [oculusSpring], ceiling, false);
  connect(out, 'soffit', oculusSpring, oculusOpening, recolor(ceiling, 0.78), true);
  connect(out, 'frame', litOpening, dishOpening, silver, true);
}

function panel(out, slot, points, tint, reverse = false) {
  const face = reverse ? [...points].reverse() : points;
  quad(out, slot, face, normalFor(...face.slice(0, 3)), tint);
}

function connect(out, slot, a, b, color, reverse = false) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    panel(out, slot, [a[i], a[j], b[j], b[i]], color, reverse);
  }
}

function planetariumWing(out, count, detailed) {
  const rise = 14.4;
  const band = 5.1;
  const shellTint = [0.72, 0.74, 0.74];
  const outline = curvedLoop(lowerOutline, count);
  const outer = (inset, y) =>
    outline.map(([x, z], i) => [
      x * (1 - inset / 75),
      y((-tau * i) / count),
      -17 + (z + 17) * (1 - inset / 54),
    ]);
  const basement = outer(5.2, () => 0);
  const groundBand = outer(5.2, () => 1.05);
  const windowHead = outer(4.6, (a) => band + 0.8 * Math.sin(a));
  const upperEdge = outer(0, (a) => rise + 0.9 * Math.sin(a - 0.3) + Math.cos(a) * 0.35);
  const top = outer(2.25, (a) => rise + 1.45 + 0.9 * Math.sin(a - 0.3) + Math.cos(a) * 0.35);
  connect(out, 'footing', basement, groundBand, concrete);
  const opaqueSectors = (i) => i > count * 0.12 && i < count * 0.5;
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    const w = [groundBand[i], groundBand[j], windowHead[j], windowHead[i]];
    panel(
      out,
      opaqueSectors(i) ? 'shell' : 'glass',
      w,
      opaqueSectors(i)
        ? recolor(shellTint, i % 2 ? 0.91 : 0.93)
        : recolor(shade, i % 2 ? 0.98 : 1.03),
    );
    if (detailed && !opaqueSectors(i)) {
      const [a, b, c, d] = w;
      const n = normalFor(a, b, c);
      const point = (left, right, t) =>
        left.map((value, k) => value + (right[k] - value) * t + n[k] * 0.09);
      for (const t of [0.08, 0.52]) {
        panel(
          out,
          'frame',
          [point(a, b, t), point(a, b, t + 0.018), point(d, c, t + 0.018), point(d, c, t)],
          pale,
        );
      }
    }
  }
  connect(out, 'shell', windowHead, upperEdge, shellTint);
  connect(out, 'shell', upperEdge, top, light);
  const cut = ring(count, (theta) => {
    const [x, z] = rxz(...sphereCenter, 14.7, 14.7, theta);
    return [x, 16.45, z];
  });
  roofFace(out, 'roof', top, [cut], pale, true);
  connect(out, 'shell', cut, atHeight(cut, 15.1), silver);
}

function dish(out, rings, count, detailed) {
  const center = dishCenter;
  const rim = 19.3;
  const height = (r) => rim - 4.2 * (1 - (r / 20) ** 2);
  const profile = rings.map((radius) =>
    ring(count, (theta) => {
      const [x, z] = rxz(...center, radius, radius, theta);
      return [x, height(radius), z];
    }),
  );
  for (let i = 1; i < profile.length; i++) {
    const outer = profile[i];
    const inner = profile[i - 1];
    for (let j = 0; j < count; j++) {
      const next = (j + 1) % count;
      const color = recolor(roofGlass, (j + i) % 3 === 0 ? 0.85 : 1);
      panel(out, 'glass', [outer[j], outer[next], inner[next], inner[j]], color);
    }
  }
  const core = profile[0];
  out.addConvexPolygon(
    'glass',
    'palette:#ffffff',
    core,
    [0, 1, 0],
    (p) => [p[0], p[2]],
    darkestGlass,
  );
  const edge = profile.at(-1);
  const fascia = ring(count, (theta) => {
    const [x, z] = rxz(...center, 20.7, 20.7, theta);
    return [x, rim + 0.32, z];
  });
  connect(out, 'frame', fascia, edge, silver);
  if (detailed) {
    for (const [k, row] of profile.entries()) {
      if (k === 0 || k === profile.length - 1) continue;
      const inboard = row.map(([x, y, z]) => [
        x + (center[0] - x) * 0.008,
        y + 0.11,
        z + (center[1] - z) * 0.008,
      ]);
      const outboard = row.map(([x, y, z]) => [
        x + (x - center[0]) * 0.011,
        y + 0.11,
        z + (z - center[1]) * 0.011,
      ]);
      connect(out, 'frame', outboard, inboard, silver);
    }
  }
}

function museum(out, tier) {
  const detailed = tier === 'master';
  const count = detailed ? 72 : tier === 'district' ? 40 : 18;
  upperWing(out, count, detailed);
  planetariumWing(out, count, detailed);
  dish(out, detailed ? [0.95, 4.7, 8.2, 11.6, 14.8, 17.8, 20] : [1.8, 11.5, 20], count, detailed);
  sphere(
    out,
    'shell',
    [sphereCenter[0], 15.25, sphereCenter[1]],
    [15, 15, 15],
    silver,
    detailed ? 56 : tier === 'district' ? 30 : 14,
    detailed ? 28 : tier === 'district' ? 15 : 6,
  );
}

export const buildMaster = (out) => museum(out, 'master');
export const buildDistrict = (out) => museum(out, 'district');
export const buildSkyline = (out) => museum(out, 'skyline');
