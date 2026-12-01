/** Ennead's orbital museum exterior, reconstructed as an original meter-scale shell. */
import {
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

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

function eyeVolume(out, count, [cx, cz, rx, rz], [cutX, cutZ, cutR, cutY], spec, detailed) {
  const { rise, band, perturb, shellTint } = spec;
  const outer = (inset, y) =>
    ring(count, (theta) => {
      const stretch = 1 + perturb * Math.sin(theta * 2 - 0.4) + 0.035 * Math.cos(theta * 3);
      const [x, z] = rxz(cx, cz, (rx - inset) * stretch, (rz - inset) * stretch, theta);
      return [x, y(theta), z];
    });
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
    const [x, z] = rxz(cutX, cutZ, cutR, cutR, theta);
    return [x, cutY, z];
  });
  connect(out, 'roof', top, cut, pale);
  connect(out, 'shell', cut, atHeight(cut, cutY - 1.6), silver);
}

function vestibule(out, count, detailed) {
  const centerX = -20;
  const centerZ = 47;
  const topY = (x, z) => 15.6 + (z - centerZ) * 0.063 - x * 0.014;
  const ringAt = (inner, top) =>
    ring(count, (theta) => {
      const scale = 1 + 0.102 * Math.sin(theta - 0.3);
      const [x, z] = inner
        ? rxz(centerX - 4.5, centerZ + 10, 9.6, 9.6, theta)
        : rxz(centerX, centerZ, 30.5 * scale, 32.2 * scale, theta);
      const y = topY(x, z) - (top ? 0 : 2.45 + (inner ? 0.2 : 0));
      return [x, y, z];
    });
  const crown = ringAt(false, true);
  const opening = ringAt(true, true);
  const underside = ringAt(false, false);
  const throat = ringAt(true, false);
  connect(out, 'roof', crown, opening, light);
  connect(out, 'shell', underside, crown, pale);
  connect(out, 'soffit', throat, underside, ceiling);
  connect(out, 'soffit', opening, throat, recolor(ceiling, 0.76));
  if (detailed) {
    const line = underside.map(([x, y, z]) => [
      x + (centerX - x) * 0.015,
      y - 0.11,
      z + (centerZ - z) * 0.015,
    ]);
    connect(out, 'soffit', underside, line, recolor(ceiling, 1.1));
  }
}

function dish(out, rings, count, detailed) {
  const center = [-28, -9];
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
  eyeVolume(
    out,
    count,
    [-30, -7, 49, 53],
    [-28, -9, 19.6, 18.7],
    { rise: 16.6, band: 6.5, perturb: 0.11, shellTint: pale },
    detailed,
  );
  eyeVolume(
    out,
    count,
    [42, -16, 44, 39],
    [53, -14, 13.9, 16.7],
    { rise: 14.4, band: 5.1, perturb: -0.105, shellTint: [0.68, 0.7, 0.71] },
    detailed,
  );
  vestibule(out, count, detailed);
  dish(out, detailed ? [0.95, 4.7, 8.2, 11.6, 14.8, 17.8, 20] : [1.8, 11.5, 20], count, detailed);
  sphere(
    out,
    'shell',
    [53, 15.25, -14],
    [15, 15, 15],
    silver,
    detailed ? 56 : tier === 'district' ? 30 : 14,
    detailed ? 28 : tier === 'district' ? 15 : 6,
  );
}

export const buildMaster = (out) => museum(out, 'master');
export const buildDistrict = (out) => museum(out, 'district');
export const buildSkyline = (out) => museum(out, 'skyline');
