import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

/** Pen strokes on a unit cap height; lower-case bodies are 0.72 high. */
const bowl = [[0.48, 0.58], [0.36, 0.72], [0.14, 0.72], [0.03, 0.58], [0.03, 0.14], [0.14, 0], [0.36, 0], [0.48, 0.14]];
const e = [[0.03, 0.38], [0.47, 0.38], [0.47, 0.58], [0.36, 0.72], [0.14, 0.72], [0.03, 0.58], [0.03, 0.14], [0.14, 0], [0.36, 0], [0.46, 0.1]];
const glyphs = {
  a: [[[0.06, 0.62], [0.2, 0.72], [0.36, 0.72], [0.48, 0.6], [0.48, 0]], [[0.48, 0.42], [0.16, 0.42], [0.03, 0.3], [0.03, 0.13], [0.14, 0], [0.34, 0], [0.48, 0.13]]],
  C: [[[0.55, 0.8], [0.42, 1], [0.15, 1], [0.02, 0.82], [0.02, 0.18], [0.15, 0], [0.42, 0], [0.55, 0.2]]],
  s: [[[0.42, 0.6], [0.32, 0.72], [0.13, 0.72], [0.04, 0.6], [0.04, 0.47], [0.13, 0.38], [0.34, 0.34], [0.42, 0.25], [0.42, 0.12], [0.33, 0], [0.12, 0], [0.02, 0.12]]],
  d: [[[0.48, 1], [0.48, 0]], bowl],
  o: [[...bowl, bowl[0]]],
  R: [[[0, 0], [0, 1], [0.36, 1], [0.52, 0.86], [0.52, 0.64], [0.36, 0.5], [0, 0.5]], [[0.3, 0.5], [0.54, 0]]],
  i: [[[0.02, 0], [0.02, 0.72]], [[0.02, 0.9], [0.02, 0.98]]],
  V: [[[0, 1], [0.28, 0], [0.56, 1]]],
  e: [e],
  r: [[[0, 0], [0, 0.72]], [[0, 0.55], [0.14, 0.71], [0.3, 0.7]]],
  m: [[[0, 0], [0, 0.72]], [[0, 0.56], [0.12, 0.72], [0.24, 0.72], [0.34, 0.58], [0.34, 0]], [[0.34, 0.56], [0.46, 0.72], [0.58, 0.72], [0.68, 0.58], [0.68, 0]]],
  l: [[[0, 1], [0, 0.1], [0.1, 0], [0.18, 0]]],
  h: [[[0, 0], [0, 1]], [[0, 0.56], [0.14, 0.72], [0.34, 0.72], [0.46, 0.58], [0.46, 0]]],
  J: [[[0.4, 1], [0.4, 0.16], [0.28, 0], [0.1, 0], [0, 0.14]]],
  g: [bowl, [[0.48, 0.72], [0.48, -0.14], [0.36, -0.28], [0.1, -0.28]]],
  A: [[[0, 0], [0.28, 1], [0.56, 0]], [[0.1, 0.34], [0.46, 0.34]]],
  Z: [[[0, 1], [0.5, 1], [0, 0], [0.52, 0]]],
  é: [e, [[0.2, 0.86], [0.34, 1.02]]],
  G: [[[0.55, 0.8], [0.42, 1], [0.15, 1], [0.02, 0.82], [0.02, 0.18], [0.15, 0], [0.42, 0], [0.55, 0.16], [0.55, 0.48], [0.32, 0.48]]],
  t: [[[0.1, 1], [0.1, 0.1], [0.2, 0], [0.34, 0]], [[-0.02, 0.72], [0.32, 0.72]]],
};
const widthOf = (letter) =>
  letter === ' ' ? 0.3 : Math.max(...glyphs[letter].flat().map(([x]) => x)) + 0.2;

/** A cut-out plate that faces the street, `deep` proud of `z`. */
function plate(out, points, z, deep, color, rim) {
  const at = ([x, y], lift) => [x, y, z + lift];
  const area = points.reduce((sum, [x, y], i) => {
    const [u, v] = points[(i + 1) % points.length];
    return sum + x * v - u * y;
  }, 0);
  const ring = area > 0 ? points : [...points].reverse();
  const add = (corners, paint) =>
    out.addConvexPolygon(
      'iron',
      'palette:#ffffff',
      corners,
      normalFor(...corners.slice(0, 3)),
      ([x, y]) => [x, y],
      paint,
    );
  add(ring.map((p) => at(p, deep)), color);
  if (rim)
    for (const [i, p] of ring.entries()) {
      const next = ring[(i + 1) % ring.length];
      add([at(p, 0), at(next, 0), at(next, deep), at(p, deep)], color);
    }
}

function line(out, text, [x0, x1], base, height, pen, z, deep, color, rim) {
  const total = [...text].reduce((sum, letter) => sum + widthOf(letter), -0.2);
  const wide = (x1 - x0) / total;
  let cursor = x0;
  for (const letter of text) {
    for (const path of glyphs[letter] ?? [])
      for (let i = 1; i < path.length; i++) {
        const [p, q] = [path[i - 1], path[i]].map(([x, y]) => [cursor + x * wide, base + y * height]);
        const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const [dx, dy] = [((q[0] - p[0]) / length) * pen, ((q[1] - p[1]) / length) * pen];
        const tail = 0.45;
        plate(
          out,
          [
            [p[0] - dx * tail + dy, p[1] - dy * tail - dx],
            [q[0] + dx * tail + dy, q[1] + dy * tail - dx],
            [q[0] + dx * tail - dy, q[1] + dy * tail + dx],
            [p[0] - dx * tail - dy, p[1] - dy * tail + dx],
          ],
          z,
          deep,
          color,
          rim,
        );
      }
    cursor += widthOf(letter) * wide;
  }
}

/** The dancing figure with staff and mask, in meters from the lower left corner of the panel. */
const figure = [
  [[0.11, 0.15], [0.155, 0.15], [0.155, 1.25], [0.11, 1.25]],
  [[0.04, 0.12], [0.2, 0.03], [0.8, 0.03], [0.95, 0.12], [0.9, 0.24], [0.3, 0.2]],
  [[0.72, 0.18], [0.93, 0.18], [0.9, 0.46], [0.78, 0.46]],
  [[0.7, 0.46], [0.93, 0.42], [0.97, 0.58], [0.82, 0.69]],
  [[0.18, 0.15], [0.32, 0.15], [0.54, 0.62], [0.38, 0.66]],
  [[0.62, 0.18], [0.76, 0.18], [0.6, 0.66], [0.42, 0.62]],
  [[0.36, 0.6], [0.6, 0.6], [0.55, 1.03], [0.36, 1.03]],
  [[0.3, 1.0], [0.52, 1.0], [0.47, 1.2], [0.32, 1.33]],
  [[0.52, 0.86], [0.81, 1.24], [0.74, 1.31], [0.46, 1.0]],
  [[0.4, 0.97], [0.13, 0.8], [0.13, 0.71], [0.38, 0.86]],
];
const disc = (cx, cy, rx, ry, n) =>
  Array.from({ length: n }, (_, i) => [
    cx + rx * Math.cos((2 * Math.PI * i) / n),
    cy + ry * Math.sin((2 * Math.PI * i) / n),
  ]);

/** "a Casa do Rio Vermelho / Jorge Amado e Zélia Gattai" beside the figure with the mask. */
export function signText(out, detail, { x, y }, z, black, white) {
  const wide = x[1] - x[0];
  const [from, to, half] = [0.198, 0.9, 0.494].map((f) => x[0] + f * wide);
  const [base, small] = [y[0] + 0.55, y[0] + 0.27];
  const strip = (u, v, color) =>
    plate(out, [[u[0], v[0]], [u[1], v[0]], [u[1], v[1]], [u[0], v[1]]], z, 0.05, color, false);
  const blend = [0.06, 0.2, 0.31];
  if (detail) line(out, 'a Casa do Rio Vermelho', [from, to], base, 0.4, 0.034, z, 0.07, black, detail === 2);
  else strip([from, to], [base, base + 0.32], blend);
  if (detail === 2) line(out, 'Jorge Amado e Zélia Gattai', [from, half], small, 0.165, 0.013, z, 0.035, black, false);
  else if (detail) strip([from, half], [small, small + 0.13], blend);
  const at = (points) => points.map(([u, v]) => [x[0] + u, y[0] + v]);
  for (const [i, part] of figure.entries())
    if (detail || i > 3) plate(out, at(part), z, detail ? 0.05 + i * 0.002 : 0.05, black, detail === 2);
  const mask = [0.83, 1.46];
  plate(out, at(disc(...mask, 0.165, 0.18, detail === 2 ? 12 : 6)), z, 0.09, black, detail === 2);
  if (detail) plate(out, at(disc(...mask, 0.13, 0.145, detail === 2 ? 12 : 6)), z, 0.125, white, false);
  if (detail === 2) {
    for (const side of [-1, 1]) plate(out, at(disc(mask[0] + side * 0.05, mask[1] + 0.035, 0.024, 0.016, 5)), z, 0.16, black, false);
    plate(out, at([[0.77, 1.405], [0.8, 1.375], [0.86, 1.375], [0.89, 1.405], [0.83, 1.392]].slice(0, 4)), z, 0.16, black, false);
  }
}
