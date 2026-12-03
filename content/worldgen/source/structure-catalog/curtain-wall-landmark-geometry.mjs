import { normalFor } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  outwardRing,
  quad4,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export function glassWall(out, slot, points, bay, floor, color) {
  const [a, b, c, d] = points;
  const u = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / bay));
  const v = Math.max(1, Math.round(Math.abs(d[1] - a[1]) / floor));
  out.addQuad(
    slot,
    'metric:uv',
    points,
    normalFor(a, b, c),
    [
      [0, 0],
      [u, 0],
      [u, v],
      [0, v],
    ],
    color,
  );
}

/** The levels scale a surveyed plan around its center and keep consecutive bands joined. */
export function glazedLoft(out, ring, center, levels, style, detail) {
  const outline = outwardRing(ring);
  const point = ([x, z], [h, s = 1, t = 1]) => [
    center[0] + (x - center[0]) * s,
    h,
    center[1] + (z - center[1]) * t,
  ];
  for (let j = 1; j < levels.length; j++) {
    const low = levels[j - 1],
      high = levels[j];
    for (let i = 0; i < outline.length; i++) {
      const p = outline[i],
        q = outline[(i + 1) % outline.length];
      const a = point(p, low),
        b = point(q, low),
        c = point(q, high),
        d = point(p, high);
      if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.004) continue;
      const color = style.colors[(i + (j === 1 ? 0 : 1)) % style.colors.length];
      glassWall(out, style.slot, [a, b, c, d], style.bay, style.floor, color);
      if (detail < 2) continue;
      const W = wallFace(p, q),
        layers = Math.floor((high[0] - low[0]) / style.floor);
      for (let k = 1; k < layers; k += detail === 3 ? 2 : 4) {
        const t = k / layers,
          between = (p, q) => p.map((x, n) => x + (q[n] - x) * t);
        const x = between(a, d),
          y = between(b, c);
        const delta = [W.normal[0] * 0.048, 0, W.normal[1] * 0.048];
        const z = (pt) => pt.map((vv, i) => vv + delta[i]);
        const u = z(x),
          v = z(y);
        quad4(
          out,
          style.frame,
          u,
          v,
          [v[0], v[1] + 0.17, v[2]],
          [u[0], u[1] + 0.17, u[2]],
          style.frameColor,
        );
      }
    }
  }
  return outline.map((p) => {
    const [x, , z] = point(p, levels.at(-1));
    return [x, z];
  });
}
