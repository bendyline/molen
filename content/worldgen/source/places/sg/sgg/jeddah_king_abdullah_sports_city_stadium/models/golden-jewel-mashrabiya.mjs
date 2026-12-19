/** Faceted golden mashrabiya around the open Al-Jawhara stadium roof and bowl. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.92 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.89 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.44, roughness: 0.54 },
  mesh: { graph: 'metal_painted', slot: 'trim', metallic: 0.53, roughness: 0.52 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'shaded stadium concourse',
    slot: 'window',
    metallic: 0.1,
    roughness: 0.42,
  },
  field: {
    localRef: 'palette:#ffffff',
    name: 'field, pitch marking and seat colors',
    slot: 'foundation',
    metallic: 0,
    roughness: 0.86,
  },
};
const tau = 2 * Math.PI;
const gold = [0.68, 0.5, 0.31],
  honey = [0.77, 0.6, 0.39],
  umber = [0.47, 0.38, 0.27],
  silver = [0.78, 0.79, 0.76];
const pale = [0.84, 0.85, 0.8],
  concrete = [0.68, 0.66, 0.6],
  grass = [0.32, 0.49, 0.28],
  seat = [0.33, 0.43, 0.51];
const shade = [0.31, 0.36, 0.34],
  paint = [0.87, 0.84, 0.74];
const tint = (c, f) => c.map((v) => v * f);
const mix = (a, b, f) => a + (b - a) * f;
const oval = (a, x, z, y) => [x * Math.cos(a), y, z * Math.sin(a)];
function face(out, key, pts, dir, col) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      col,
    );
  else quad(out, key, p, normalFor(...p.slice(0, 3)), col);
}
function band(out, key, a, b, p, q, dir, c) {
  face(out, key, [p(a), p(b), q(b), q(a)], dir, c);
}
function triangleScreen(out, triangle, dir, color, hole) {
  if (hole === 0) {
    face(out, 'mesh', triangle, dir, color);
    return;
  }
  const mid = triangle[0].map((_, i) => (triangle[0][i] + triangle[1][i] + triangle[2][i]) / 3);
  const detail = triangle.map((p) => p.map((v, i) => mix(mid[i], v, hole)));
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    face(out, 'mesh', [triangle[i], triangle[j], detail[j], detail[i]], dir, color);
  }
}
function shell(out, tier) {
  const spans = [17, 36, 65][tier],
    beltRows = [1, 3, 5][tier];
  const shellPoint = (a, r) => {
    const ref = Math.sin(r * Math.PI);
    const h = mix(9.4, 47.6, r) + 1.35 * Math.cos(2 * a) * r;
    return oval(a, 119.4 + 6.8 * ref - 0.85 * r, 129.0 + 7.3 * ref + 2.7 * r, h);
  };
  const roofPoint = (a, r) =>
    oval(
      a,
      mix(118.55, 59.0, r),
      mix(131.7, 82.2, r),
      mix(47.6, 43.9, r) + 1.35 * Math.cos(2 * a) + 3.25 * Math.sin(r * Math.PI),
    );
  for (let i = 0; i < spans; i++) {
    const a = (i * tau) / spans,
      b = ((i + 1) * tau) / spans,
      c = (a + b) / 2,
      dir = [Math.cos(c), 0, Math.sin(c)];
    band(
      out,
      'base',
      a,
      b,
      (d) => oval(d, 128, 141, 0),
      (d) => oval(d, 128, 141, 0.69),
      dir,
      concrete,
    );
    band(
      out,
      'base',
      a,
      b,
      (d) => oval(d, 128, 141, 0.69),
      (d) => oval(d, 117, 128, 2.15),
      [0, 1, 0],
      concrete,
    );
    band(
      out,
      'glass',
      a,
      b,
      (d) => oval(d, 117.7, 127.6, 1.04),
      (d) => oval(d, 117.9, 128.0, 9.42),
      dir,
      tint(shade, 0.94 + 0.031 * (i % 4)),
    );
    if (tier > 0 && i % 2 === 0) {
      const [x, , z] = oval(c, 118.55, 128.94, 0);
      box(out, 'wall', [x - 0.49, 0.83, z - 0.49], [x + 0.49, 9.45, z + 0.49], concrete);
    }
    for (let j = 0; j < beltRows; j++) {
      const u = j / beltRows,
        v = (j + 1) / beltRows;
      const points = [shellPoint(a, u), shellPoint(b, u), shellPoint(b, v), shellPoint(a, v)];
      const sub = [points.slice(0, 3), [points[0], points[2], points[3]]];
      if ((i + j) % 2) {
        sub[0] = [points[0], points[1], points[3]];
        sub[1] = [points[1], points[2], points[3]];
      }
      for (const [k, triangle] of sub.entries()) {
        const hole =
          tier > 0 && (i + 2 * j + k) % 5 !== 0 ? ((i + j + k) % 4 === 0 ? 0.7 : 0.51) : 0;
        triangleScreen(
          out,
          triangle,
          dir,
          tint((i + j + k) % 3 === 0 ? honey : gold, 0.9 + 0.036 * ((i * 3 + j + k) % 5)),
          hole,
        );
      }
      if (tier > 0) {
        band(
          out,
          'wall',
          a,
          b,
          (d) => shellPoint(d, u).map((p, k) => (k === 1 ? p : p * 0.988)),
          (d) => shellPoint(d, u).map((p, k) => (k === 1 ? p + 0.32 : p * 0.988)),
          dir,
          umber,
        );
      }
    }
    const roofRows = [2, 4, 6][tier];
    for (let j = 0; j < roofRows; j++) {
      const u = j / roofRows,
        v = (j + 1) / roofRows;
      const p = roofPoint(a, u),
        q = roofPoint(b, u),
        r = roofPoint(b, v),
        s = roofPoint(a, v);
      face(out, 'roof', [p, q, r], [0, 1, 0], tint(silver, 0.93 + 0.029 * ((i + j) % 5)));
      face(out, 'roof', [p, r, s], [0, 1, 0], tint(pale, 0.94 + 0.021 * ((i + 2 * j) % 4)));
    }
  }
}
function bowl(out, tier) {
  const count = [17, 35, 64][tier],
    rows = [2, 5, 12][tier];
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count,
      b = ((i + 1) * tau) / count,
      c = (a + b) / 2,
      dir = [-Math.cos(c), 0, -Math.sin(c)];
    for (let j = 0; j < rows; j++) {
      const u = j / rows,
        v = (j + 1) / rows;
      const p = (d, f, y) => oval(d, mix(45.2, 109.0, f), mix(63.8, 121.4, f), y);
      const y = 3.3 + 31.4 * v - 0.16;
      band(
        out,
        'field',
        a,
        b,
        (d) => p(d, u, tier === 0 ? 3.3 + 30.6 * u : y - 0.16),
        (d) => p(d, v, y),
        [0, 1, 0],
        tint(i % 7 === 1 ? concrete : seat, 0.9 + 0.038 * ((i + j) % 5)),
      );
      if (tier > 0)
        band(
          out,
          'wall',
          a,
          b,
          (d) => p(d, u, 3.3 + 31.4 * u),
          (d) => p(d, u, y - 0.16),
          dir,
          concrete,
        );
    }
  }
}
function pitch(out, tier) {
  const y = 2.18;
  box(out, 'field', [-43.95, 1.09, -62], [43.95, y, 62], grass);
  const line = (x0, x1, z0, z1) =>
    face(
      out,
      'field',
      [
        [x0, y + 0.03, z0],
        [x1, y + 0.03, z0],
        [x1, y + 0.03, z1],
        [x0, y + 0.03, z1],
      ],
      [0, 1, 0],
      paint,
    );
  if (tier > 0) {
    for (const x of [-34.0, 33.86]) line(x, x + 0.14, -52.5, 52.5);
    for (const z of [-52.5, 0, 52.36]) line(-34.0, 34.0, z, z + 0.14);
    for (const s of [-1, 1]) {
      line(-20.16, 20.16, 36 * s, 36 * s + 0.14);
      for (const x of [-20.16, 20.02]) line(x, x + 0.14, 36 * s, 52.5 * s);
    }
    const n = tier === 1 ? 18 : 30;
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n,
        b = ((i + 1) * tau) / n;
      band(
        out,
        'field',
        a,
        b,
        (d) => oval(d, 9.15, 9.15, y + 0.035),
        (d) => oval(d, 9.29, 9.29, y + 0.035),
        [0, 1, 0],
        paint,
      );
    }
  }
}
function build(out, tier) {
  pitch(out, tier);
  bowl(out, tier);
  shell(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['field'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['field'], maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { ground: ['field'], maxTriangles: 16000 });
