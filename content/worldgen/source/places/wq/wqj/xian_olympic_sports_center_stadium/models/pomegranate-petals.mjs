/** Twenty-eight white petals over the National Games stadium and track. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.34, roughness: 0.58 },
  lip: { graph: 'metal_painted', slot: 'trim', metallic: 0.27, roughness: 0.62 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
  field: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.96 },
  seat: { graph: 'metal_painted', slot: 'wall', metallic: 0.04, roughness: 0.8 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Olympic stadium entry glazing',
    slot: 'window',
    metallic: 0.18,
    roughness: 0.3,
  },
};
const white = [0.86, 0.88, 0.84],
  stone = [0.62, 0.63, 0.58],
  silver = [0.67, 0.71, 0.69];
const glass = [0.21, 0.26, 0.31],
  green = [0.29, 0.47, 0.26],
  brick = [0.51, 0.3, 0.27],
  seat = [0.31, 0.44, 0.5];
const tau = 2 * Math.PI;
const ring = (t, x, z, y) => [x * Math.cos(t), y, z * Math.sin(t)];
const normal = (t) => [Math.cos(t), 0, Math.sin(t)];
const tint = (rgb, f) => rgb.map((v) => v * f);
function surface(out, key, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function petals(out, tier) {
  const divisions = [2, 4, 8][tier],
    rows = [0, 0.45, 0.75, 1];
  const addRows = [0, 0.23, 0.45, 0.6, 0.75, 0.88, 1];
  const stations = tier === 2 ? addRows : rows;
  const down = ([x, y, z]) => [x, y - 1.14, z];
  const n = 28;
  for (let i = 0; i < n; i++) {
    const variant = [0, 0.72, 1.5, 2.63, 2.01, 1.41, 0.84][i % 7];
    const p = (u, r) => {
      const t = ((i + 0.025 + 0.95 * u + 0.057 * Math.sin(u * Math.PI) * r) * tau) / n;
      const rib = 4 * u * (1 - u);
      const crest = r <= 0.75 ? r / 0.75 : (1 - r) / 0.25;
      const y = Math.min(58.3, 48.3 + 3.88 * r + 7.09 * crest * rib - variant * crest);
      return ring(t, 73 + 75.5 * r + 5.75 * r * r * rib, 104 + 57.25 * r + 5.75 * r * r * rib, y);
    };
    for (let k = 0; k < divisions; k++) {
      const a = k / divisions,
        b = (k + 1) / divisions;
      for (let j = 0; j < stations.length - 1; j++) {
        const r = stations[j],
          s = stations[j + 1];
        const points = [p(a, r), p(b, r), p(b, s), p(a, s)];
        surface(
          out,
          'roof',
          points,
          [0, 1, 0],
          tint(white, 0.955 + 0.017 * (i % 4) + 0.01 * (k % 2)),
        );
        if (tier === 2) surface(out, 'roof', points.map(down), [0, -1, 0], tint(silver, 0.94));

        const d = normal(((i + 0.5) * tau) / n);
        if (j === stations.length - 2 && tier === 2) {
          const blade = (u, h) => {
            const [x, y, z] = p(u, 1);
            const depth = h + 7 * (1 - 4 * u * (1 - u));
            return [x * 0.998, y - depth, z * 0.998];
          };
          for (let h = 1.2; h < 9; h += 2.8)
            surface(
              out,
              'lip',
              [blade(a, h), blade(b, h), blade(b, h + 0.82), blade(a, h + 0.82)],
              d,
              white,
            );
        }
        if (j === 0)
          surface(
            out,
            'lip',
            [points[0], points[1], down(points[1]), down(points[0])],
            d.map((x) => -x),
            silver,
          );
        if (j === stations.length - 2)
          surface(out, 'lip', [points[2], points[3], down(points[3]), down(points[2])], d, silver);
      }
    }
    if (tier === 0) continue;
    const t = ((i + 0.5) * tau) / n;
    const footing = ring(t, 136.5, 148.2, 9.15);
    for (const u of [0.21, 0.79]) {
      beam(out, 'concrete', footing, down(p(u, 0.95)), 2.4, 2.7, white);
    }
  }
}
function concourse(out, tier) {
  const n = [17, 32, 75][tier];
  const refs = [
    [149, 157, -1.5],
    [157, 162, 2.5],
    [155, 160, 4.4],
    [151, 157, 6.5],
    [148, 154, 9.2],
    [137, 145, 9.2],
  ];
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n,
      d = normal((a + b) / 2);
    for (let j = 0; j < refs.length - 1; j++) {
      const [x, z, y] = refs[j],
        [u, v, w] = refs[j + 1];
      surface(
        out,
        'concrete',
        [ring(a, x, z, y), ring(b, x, z, y), ring(b, u, v, w), ring(a, u, v, w)],
        y === w ? [0, 1, 0] : d,
        tint(stone, 0.93 + 0.027 * (j % 4)),
      );
    }
    const at = (t, h, k) => ring(t, 138 + k, 147 + k, h);
    surface(
      out,
      'glass',
      [at(a, 9.2, 0), at(b, 9.2, 0), at(b, 47.9, 6.2), at(a, 47.9, 6.2)],
      d,
      tint(glass, 0.88 + 0.045 * (i % 5)),
    );
    if (tier === 0) continue;
    for (const y of [14.8, 24, 37.5]) {
      const k = (6.2 * (y - 9.2)) / (47.9 - 9.2) + 0.16;
      surface(
        out,
        'lip',
        [at(a, y, k), at(b, y, k), at(b, y + 0.6, k + 0.8), at(a, y + 0.6, k + 0.8)],
        d,
        stone,
      );
    }
  }
}
function seats(out, tier) {
  const n = [16, 28, 65][tier],
    rows = [1, 7, 17][tier];
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n,
      d = normal((a + b) / 2).map((v) => -v);
    for (let j = 0; j < rows; j++) {
      const r = j / rows,
        t = (j + 1) / rows,
        y = 3.4 + 40.9 * t;
      const p = (x, f, h) => ring(x, 51.8 + 84 * f, 94 + 51 * f, h);
      const [p0, p1] = [p(a, r, y), p(b, r, y)];
      const c = tint(seat, 0.89 + 0.058 * (i % 4) + 0.09 * Math.sin((j + 1) * 0.85));
      surface(out, 'seat', [p0, p1, p(b, t, y), p(a, t, y)], [0, 1, 0], c);
      if (tier > 0)
        surface(
          out,
          'seat',
          [p0, p1, p(b, r, y - 40.9 / rows), p(a, r, y - 40.9 / rows)],
          d,
          tint(c, 0.72),
        );
    }
  }
}
function track(out, tier) {
  box(out, 'field', [-51.5, 0, -94], [51.5, 2.84, 94], green);
  box(out, 'field', [-34, 2.84, -52.5], [34, 2.91, 52.5], tint(green, 1.1));
  const n = [8, 15, 24][tier];
  function capsule(r, y) {
    return [1, -1].flatMap((sign) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const a = (sign === 1 ? 0 : Math.PI) + (i * Math.PI) / n;
        return [r * Math.cos(a), y, sign * 42.2 + r * Math.sin(a)];
      }),
    );
  }
  function path(a, b, y, c) {
    const inside = capsule(a, y),
      outside = capsule(b, y);
    for (let i = 0; i < inside.length; i++) {
      const j = (i + 1) % inside.length;
      surface(out, 'field', [inside[i], inside[j], outside[j], outside[i]], [0, 1, 0], c);
    }
  }
  path(36.5, 48, 2.95, brick);
  if (tier > 0)
    for (let i = 0; i < 9; i++) {
      const r = 36.65 + 1.23 * i;
      path(r, r + 0.067, 2.976, white);
    }
}
function build(out, tier) {
  concourse(out, tier);
  petals(out, tier);
  seats(out, tier);
  track(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
