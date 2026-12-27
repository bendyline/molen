import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** Rounded copper east gallery and pale osmanthus facade of the city art museum. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.79 },
  roof: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.83 },
  copper: { graph: 'metal_painted', slot: 'trim', metallic: 0.6, roughness: 0.47 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed gallery and entrance glass',
    slot: 'window',
    metallic: 0.26,
    roughness: 0.3,
  },
};
const ivory = [0.8, 0.79, 0.73],
  pale = [0.85, 0.83, 0.77],
  concrete = [0.67, 0.67, 0.62];
const bronze = [0.63, 0.44, 0.29],
  ochre = [0.72, 0.51, 0.32],
  shadow = [0.35, 0.3, 0.25];
const glass = [0.26, 0.39, 0.41],
  slate = [0.46, 0.5, 0.5];
const tint = (c, f) => c.map((x) => x * f);
const mix = (a, b, f) => a + (b - a) * f;
const lerpPoint = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
function face(out, key, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n.reduce((sum, w, i) => sum + w * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function plan(rect, curve, segments) {
  const [x0, x1, z0, z1, r] = rect;
  const center = [
    [x1 - r, z1 - r],
    [x0 + r, z1 - r],
    [x0 + r, z0 + r],
    [x1 - r, z0 + r],
  ];
  const output = [];
  for (let i = 0; i < 4; i++) {
    const [x, z] = center[i];
    const begin = (i * Math.PI) / 2,
      end = ((i + 1) * Math.PI) / 2;
    const next = center[(i + 1) % 4];
    for (let j = 0; j < curve; j++) {
      const a = mix(begin, end, j / curve);
      output.push([x + r * Math.cos(a), z + r * Math.sin(a)]);
    }
    const d = [r * Math.cos(end), r * Math.sin(end)];
    const a = [x + d[0], z + d[1]],
      b = [next[0] + d[0], next[1] + d[1]];
    for (let j = 0; j < segments; j++) output.push(lerpPoint(a, b, j / segments));
  }
  return output;
}
function petalPanel(out, fn, dir, key, color, opening) {
  const corners = [fn(0, 0), fn(1, 0), fn(1, 1), fn(0, 1)];
  if (opening === 0) {
    face(out, key, corners, dir, color);
    return;
  }
  const w = opening,
    h = opening * 0.86;
  const hole = [fn(0.5, 0.5 - h), fn(0.5 + w, 0.5), fn(0.5, 0.5 + h), fn(0.5 - w, 0.5)];
  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4;
    face(out, key, [corners[i], corners[next], hole[next], hole[i]], dir, color);
  }
}
function envelope(out, rect, high, bottom, tier, metal) {
  const [x0, x1, z0, z1] = rect;
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2;
  const outline = plan(rect, [3, 5, 8][tier], (metal ? [5, 10, 21] : [6, 10, 18])[tier]);
  const rows = (metal ? [1, 5, 9] : [1, 4, 7])[tier];
  const scale = (point, y, delta = 0) => {
    const [x, z] = point;
    const f = 1 + delta;
    return [cx + (x - cx) * f, y, cz + (z - cz) * f];
  };
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    const n = [b[1] - a[1], 0, a[0] - b[0]];
    const eastScreen = metal && n[2] > 0.54 * Math.hypot(n[0], n[2]);
    face(
      out,
      'roof',
      [scale(a, high), scale(b, high), [cx, high, cz]],
      [0, 1, 0],
      metal ? concrete : pale,
    );
    for (let j = 0; j < rows; j++) {
      const y0 = mix(bottom, high, j / rows),
        y1 = mix(bottom, high, (j + 1) / rows);
      const loc = (f, g) => scale(lerpPoint(a, b, f), mix(y0, y1, g));
      const u = (2 * Math.PI * i) / outline.length,
        v = j / rows;
      const wave = Math.sin(5 * u + 7.4 * v + 0.7 * Math.sin(3 * u + 1.55 * v));
      const ripple = wave > 0.2;
      const hole = eastScreen
        ? tier === 2 && (ripple || i % 3 === 0)
          ? 0.21
          : 0
        : tier > 0 && (i + 2 * j) % 6 < (tier === 2 ? 4 : 3)
          ? tier === 2
            ? 0.22
            : 0.16
          : 0;
      const color = eastScreen
        ? tint(ripple ? ochre : bronze, 0.9 + 0.021 * ((i + j) % 5))
        : tint((j + i) % 5 === 0 ? pale : ivory, 0.96 + 0.015 * ((i + j) % 6));
      petalPanel(out, loc, n, eastScreen ? 'copper' : 'wall', color, hole);
      if (hole > 0) {
        const recess = (f, g) => scale(lerpPoint(a, b, f), mix(y0, y1, g), -0.012);
        face(
          out,
          eastScreen ? 'copper' : 'glass',
          [recess(0, 0), recess(1, 0), recess(1, 1), recess(0, 1)],
          n,
          eastScreen ? shadow : slate,
        );
      }
    }
  }
}
function entry(out, tier) {
  box(out, 'base', [-55.5, 0, -48.4], [54.8, 0.64, 44.4], concrete);
  box(out, 'base', [43.58, 0.19, -38.2], [65.2, 0.54, 25.17], ivory);
  box(out, 'glass', [-42.2, 0.62, -40.4], [42.8, 11.92, 36.1], glass);
  box(out, 'roof', [40.7, 10.58, -37.0], [50.1, 11.67, -0.2], pale);
  box(out, 'roof', [-40.92, 28.8, -34.12], [16.9, 29.55, -29.28], slate);
  if (tier > 0) {
    for (const z of [-31.8, -22.3, -12.7, -3.8]) {
      box(out, 'wall', [48.56, 0.63, z - 0.34], [49.25, 10.6, z + 0.34], concrete);
    }
    const count = tier === 2 ? 22 : 10;
    for (let i = 0; i < count; i++) {
      const z = mix(-38, 35, (i + 0.5) / count);
      box(out, 'copper', [42.81, 0.72, z - 0.044], [42.9, 10.22, z + 0.044], shadow);
    }
  }
}
// Fit the two curved galleries to the roughly 62 m by 114 m OSM outline on way 1421532636.
function build(target, tier) {
  const sx = 0.628,
    sz = 1.233;
  function scaled(points, normal) {
    const n = [normal[0] / sx, normal[1], normal[2] / sz],
      factor = Math.hypot(...n);
    return [points.map(([x, y, z]) => [x * sx, y, z * sz]), n.map((t) => t / factor)];
  }
  const out = {
    addTriangle(key, ref, points, normal, ...attrs) {
      target.addTriangle(key, ref, ...scaled(points, normal), ...attrs);
    },
    addQuad(key, ref, points, normal, ...attrs) {
      target.addQuad(key, ref, ...scaled(points, normal), ...attrs);
    },
  };

  entry(out, tier);
  envelope(out, [-50.15, 28.4, -45.13, 9.6, 10.46], 29.2, 5.8, tier, false);
  envelope(out, [-31.67, 49.2, -24.2, 42.8, 10.12], 31.87, 8.4, tier, true);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
