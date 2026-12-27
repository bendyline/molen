export const sub = (a, b) => a.map((v, i) => v - b[i]),
  cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

export function nearest(ts, o, d) {
  return ts.reduce((best, p) => {
    const a = sub(p[1], p[0]),
      b = sub(p[2], p[0]),
      h = cross(d, b),
      det = dot(a, h);
    if (Math.abs(det) < 1e-8) return best;
    const q = sub(o, p[0]),
      normal = cross(q, a),
      u = dot(q, h) / det,
      v = dot(d, normal) / det,
      t = dot(b, normal) / det;
    return u < -1e-7 || v < -1e-7 || u + v > 1 + 1e-7 || t <= 1e-5 ? best : Math.min(best, t);
  }, Infinity);
}

// Sample the detailed model once, then compare every LOD with the same rays and distances.
export function radialProbes(triangles, heights, { radius, count, offset, x = 0, z = 0 }) {
  return heights.flatMap((y) => {
    // Horizontal rays cannot reach triangles outside this slice. Leave 1 mm for edge tolerance.
    const slice = triangles.filter(
      ([a, b, c]) =>
        Math.min(a[1], b[1], c[1]) <= y + 0.001 && Math.max(a[1], b[1], c[1]) >= y - 0.001,
    );
    return Array.from({ length: count }, (_, k) => {
      const angle = ((k + offset) * Math.PI * 2) / count,
        o = [x + radius * Math.cos(angle), y, z + radius * Math.sin(angle)],
        d = [-Math.cos(angle), 0, -Math.sin(angle)];
      return { y, k, o, d, target: nearest(slice, o, d) };
    });
  });
}
