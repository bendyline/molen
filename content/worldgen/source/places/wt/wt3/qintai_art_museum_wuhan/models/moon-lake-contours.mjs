/** Terraced lake-facing landscape roof at Qintai Art Museum. */
import {
  cross,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  gravel: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.95 },
  riser: { graph: 'metal_painted', slot: 'wall', metallic: 0.41, roughness: 0.58 },
  garden: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.96 },
  walkway: {
    localRef: 'palette:#ffffff',
    name: 'weathered boardwalk timber',
    slot: 'trim',
    metallic: 0,
    roughness: 0.82,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed gallery glazing',
    slot: 'window',
    metallic: 0.23,
    roughness: 0.25,
  },
};
const gravel = [0.82, 0.81, 0.77],
  concrete = [0.75, 0.74, 0.7],
  silver = [0.58, 0.62, 0.6];
const green = [0.42, 0.49, 0.33],
  glass = [0.15, 0.25, 0.27],
  timber = [0.51, 0.43, 0.32];
const tint = (rgb, f) => rgb.map((v) => v * f);
const peakHeight = 23.55;
const mix = (a, b, t) => a + (b - a) * t;

function widthAt(x, v) {
  const chord = Math.sqrt(Math.max(0, 1 - x * x * 0.9));
  const shore = 64 * chord + 7.3 * Math.sin(x * 6.1 + 0.5);
  const back = -64 * chord + 8.1 * Math.cos(x * 3.7 - 0.8);
  return mix(back, shore, v) + 8.4 * Math.sin(v * Math.PI) * Math.sin(x * 7.4 - v * 3);
}
function heightAt(x, v) {
  const main = Math.max(0, 1 - 1.6 * (x + 0.22) * (x + 0.22));
  const second = 0.79 * Math.max(0, 1 - 4.9 * (x - 0.6) * (x - 0.6));
  const knoll = Math.max(main, second);
  const center = 0.23 + 0.075 * Math.sin(5.5 * (x + 0.22));
  const sweep = 1 - Math.pow(Math.abs(v - center) / (v >= center ? 1 - center : 0.63), 1.39);
  return 2.0 + (peakHeight - 2.0) * Math.max(0, knoll * sweep);
}
const at = (x, v, y) => [113 * x, y, widthAt(x, v)];
function surface(out, key, points, dir, color) {
  for (const indices of [
    [0, 1, 2],
    [0, 2, 3],
  ]) {
    const ps = indices.map((i) => points[i]);
    const a = ps[1].map((v, i) => v - ps[0][i]),
      b = ps[2].map((v, i) => v - ps[0][i]);
    const normal = cross(a, b);
    if (Math.hypot(...normal) < 1e-7) continue;
    if (normal.reduce((sum, v, i) => sum + v * dir[i], 0) < 0) ps.reverse();
    out.addTriangle(
      key,
      'palette:#ffffff',
      ps,
      normalFor(...ps),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  }
}

function terraces(out, width, depth) {
  const grid = Array.from({ length: width + 1 }, (_, i) => -1 + (2 * i) / width);
  grid.splice(
    grid.findIndex((x) => x > -0.22),
    0,
    -0.22,
  );
  const rows = [
    0,
    0.23,
    ...Array.from({ length: depth }, (_, j) => 0.23 + (0.77 * (j + 1)) / depth),
  ];
  for (let i = 0; i < grid.length - 1; i++) {
    const [x, w] = [grid[i], grid[i + 1]];
    const [floorA, floorB] = [at(x, 0, 0), at(w, 0, 0)];
    const [baseA, baseB] = [at(x, 0, heightAt(x, 0)), at(w, 0, heightAt(w, 0))];
    surface(out, 'concrete', [floorA, floorB, baseB, baseA], [0, 0, -1], concrete);
    for (let j = 0; j < rows.length - 1; j++) {
      const [v, b] = [rows[j], rows[j + 1]];
      const [h, k] = [heightAt(x, v), heightAt(w, v)];
      const [a, c, d, e] = [at(x, v, h), at(w, v, k), at(w, b, k), at(x, b, h)];
      const plant =
        j > 1 && (j === 4 || j === 8 || j === 12) && Math.sin((x + w) * 7.1 + j * 1.15) > -0.25;
      surface(
        out,
        plant ? 'garden' : 'gravel',
        [a, c, d, e],
        [0, 1, 0],
        plant ? tint(green, 0.96 + 0.022 * (i % 3)) : tint(gravel, 0.96 + 0.018 * ((i + j) % 4)),
      );
      const farA = at(x, b, j === rows.length - 2 ? 0 : heightAt(x, b));
      const farB = at(w, b, j === rows.length - 2 ? 0 : heightAt(w, b));
      const raised = d[1] + e[1] - (farA[1] + farB[1]) > 0;
      surface(
        out,
        j === rows.length - 2 ? 'concrete' : 'riser',
        [e, d, farB, farA],
        [0, 0, raised ? 1 : -1],
        j === rows.length - 2 ? concrete : silver,
      );
    }
  }
  for (const x of [-1, 1]) {
    for (let j = 0; j < rows.length - 1; j++) {
      const a = rows[j],
        b = rows[j + 1],
        h = heightAt(x, a);
      surface(
        out,
        'concrete',
        [at(x, a, 0), at(x, b, 0), at(x, b, h), at(x, a, h)],
        [x, 0, 0],
        concrete,
      );
    }
  }
}
function walks(out, tier) {
  const steps = [12, 24, 56][tier];
  const routes = [
    { start: -0.92, end: 0.92, pivot: 0.62, amplitude: 0.105, width: 0.019, phase: 0.3 },
    { start: -0.88, end: 0.74, pivot: 0.43, amplitude: 0.086, width: 0.017, phase: 1.19 },
  ];
  const roofY = (x, v) => {
    const depth = [5, 11, 17][tier];
    const row = v <= 0.23 ? 0 : 0.23 + (0.77 * Math.floor(((v - 0.23) / 0.77) * depth)) / depth;
    return heightAt(x, row);
  };
  for (const route of routes) {
    const path = (t, d) => {
      const x = mix(route.start, route.end, t);
      const v = route.pivot + route.amplitude * Math.sin(t * 2.8 * Math.PI + route.phase) + d;
      const y = Math.min(
        22.95,
        Math.max(roofY(x, v - route.width), roofY(x, v + route.width)) + 0.38,
      );
      return at(x, v, y);
    };
    for (let i = 0; i < steps; i++) {
      const t = i / steps,
        b = (i + 1) / steps;
      const [a, c, d, e] = [
        path(t, -route.width),
        path(b, -route.width),
        path(b, route.width),
        path(t, route.width),
      ];
      surface(out, 'walkway', [a, c, d, e], [0, 1, 0], tint(timber, 0.92 + 0.031 * (i % 5)));
    }
  }
}
function entry(out, tier) {
  box(out, 'concrete', [-118, 0, -43], [-98, 0.72, 45], concrete);
  box(out, 'glass', [-113.25, 0.73, -19], [-110.8, 3.4, 19], glass);
  box(out, 'concrete', [-117.6, 3.4, -20], [-109.3, 3.89, 20], concrete);
  if (tier > 0)
    for (let z = -17; z < 18; z += 4.1) {
      box(out, 'riser', [-113.34, 0.72, z], [-113.2, 3.42, z + 0.15], silver);
    }
}
function build(out, tier) {
  terraces(out, [22, 43, 97][tier], [5, 11, 17][tier]);
  walks(out, tier);
  entry(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
