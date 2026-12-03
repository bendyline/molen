import { beam } from './authored-structure-mesh.mjs';
import { extrude, tri } from './place-recipe-kit.mjs';

export function courtyardFrame({ center: [x, z], along: [a, b] }) {
  return (u, y, v) => [x + u * a - v * b, y, z + u * b + v * a];
}

export const footprint = (point, left, right, near, far) =>
  [
    [left, near],
    [left, far],
    [right, far],
    [right, near],
  ].map(([u, v]) => {
    const [x, , z] = point(u, 0, v);
    return [x, z];
  });

/** A tiled hip-and-gable roof with a raised cap and gently swept eaves. */
export function courtyardRoof(out, mesh, point, w, d, eave, rise, color, level) {
  const rings =
    level < 2
      ? [
          [1, 1, 0],
          [0.74, 0, 1],
        ]
      : [
          [1, 1, 0],
          [0.94, 0.74, 0.14],
          [0.84, 0.38, 0.5],
          [0.74, 0, 1],
        ];
  const loops = rings.map(([a, b, h]) => {
    const width = a * w,
      depth = b * d,
      y = eave + h * rise;
    return [
      [-width, -depth],
      [-width, depth],
      [width, depth],
      [width, -depth],
    ].flatMap(([u, v], i) => {
      const corner = point(u, y + (b && level >= 2 ? (1 - h) * rise * 0.12 : 0), v);
      if (level < 2 || b === 0) return [corner];
      return [corner, point(i % 2 === 0 ? u : 0, y, i % 2 === 0 ? 0 : v)];
    });
  });
  for (let j = 1; j < loops.length; j++) {
    const outside = loops[j - 1],
      inside = loops[j];
    const index = (i) => (inside.length === outside.length ? i : Math.floor(i / 2));
    for (let i = 0; i < outside.length; i++) {
      const k = (i + 1) % outside.length,
        a = inside[index(i)],
        b = inside[index(k)];
      tri(out, 'roof', outside[i], outside[k], b, color);
      if (a[0] !== b[0] || a[2] !== b[2]) tri(out, 'roof', outside[i], b, a, color);
    }
  }
  if (level >= 1) {
    const edge = loops[0];
    const center = point(0, eave - 0.12, 0);
    for (const [i, p] of edge.entries())
      tri(out, 'trim', center, edge[(i + 1) % edge.length], p, color);
  }
  if (level < 2) return;
  extrude(
    mesh,
    'trim',
    footprint(point, -w * 0.93, w * 0.93, -d * 0.87, d * 0.87),
    eave - 0.24,
    eave + 0.1,
    color,
  );
  beam(
    out,
    'roof',
    point(-w * 0.77, eave + rise + 0.045, 0),
    point(w * 0.77, eave + rise + 0.045, 0),
    0.18,
    0.13,
    color,
  );
}
