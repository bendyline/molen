import { readFileSync } from 'node:fs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const layout = JSON.parse(readFileSync(new URL('./boardwalk-layout.json', import.meta.url)));
export const surfaces = {
  deck: { slot: 'foundation', graph: 'wood_plain', roughness: 0.92 },
  rail: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
};
const C = { deck: rgb('999586'), rail: rgb('b6b2a3') };
function face(o, k, p, n, col) {
  p = [...p];
  if (normalFor(...p.slice(0, 3)).reduce((v, x, i) => v + x * n[i], 0) < 0) p.reverse();
  quad(o, k, p, normalFor(...p.slice(0, 3)), col);
}
function prism(o, a, b, l0, r0, l1, r1) {
  const top = [l0, r0, r1, l1],
    bottom = top.map((p) => [p[0], p[1] - 0.085, p[2]]);
  face(o, 'deck', top, [0, 1, 0], C.deck);
  face(o, 'deck', bottom, [0, -1, 0], C.deck);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4,
      m = top[i].map((v, k) => (v + top[j][k]) / 2),
      c = a.map((v, k) => (v + b[k]) / 2);
    face(o, 'deck', [bottom[i], bottom[j], top[j], top[i]], [m[0] - c[0], 0, m[2] - c[2]], C.deck);
  }
}
function sides(path) {
  const p = path.points,
    n = p.length;
  return p.map((a, i) => {
    const before = p[(i - 1 + n) % n],
      after = p[(i + 1) % n],
      dir = (a, b) => {
        const d = Math.hypot(b[0] - a[0], b[2] - a[2]);
        return [(b[0] - a[0]) / d, (b[2] - a[2]) / d];
      };
    let incoming = dir(before, a),
      outgoing = dir(a, after);
    if (!path.closed && i === 0) incoming = outgoing;
    if (!path.closed && i === n - 1) outgoing = incoming;
    const tangent = [incoming[0] + outgoing[0], incoming[1] + outgoing[1]],
      d = Math.hypot(...tangent),
      normal = [-tangent[1] / d, tangent[0] / d],
      cross = Math.max(0.65, normal[0] * -outgoing[1] + normal[1] * outgoing[0]),
      w = 1.1 / cross;
    return [1, -1].map((sign) => [a[0] + normal[0] * w * sign, a[1], a[2] + normal[1] * w * sign]);
  });
}
export function build(o, tier = 4) {
  for (const path of layout.paths) {
    const edge = sides(path),
      n = path.points.length;
    for (let i = 0; i < n - (path.closed ? 0 : 1); i++) {
      const j = (i + 1) % n,
        a = path.points[i],
        b = path.points[j],
        d = Math.hypot(b[0] - a[0], b[2] - a[2]),
        lerp = (p, q, t) => p.map((v, k) => v + (q[k] - v) * t),
        count = tier < 2 ? 1 : Math.ceil(d / (tier === 2 ? 0.32 : 0.25));
      for (let k = 0; k < count; k++) {
        const t0 = k / count,
          t1 = (k + 1) / count - (tier < 2 ? 0 : 0.006 / d);
        prism(
          o,
          lerp(a, b, t0),
          lerp(a, b, t1),
          lerp(edge[i][0], edge[j][0], t0),
          lerp(edge[i][1], edge[j][1], t0),
          lerp(edge[i][0], edge[j][0], t1),
          lerp(edge[i][1], edge[j][1], t1),
        );
      }
      if (tier === 0) continue;
      for (let side = 0; side < 2; side++) {
        const l = edge[i][side],
          r = edge[j][side],
          mid = lerp(l, r, 0.5),
          center = lerp(a, b, 0.5);
        if (
          path.outerRail &&
          mid[0] * mid[0] + mid[2] * mid[2] < center[0] * center[0] + center[2] * center[2]
        )
          continue;
        const pieces = Math.ceil(d / (tier === 1 ? 3.4 : 2.4));
        for (let k = 0; k < pieces; k++) {
          const t0 = k / pieces,
            t1 = (k + 1) / pieces,
            p = lerp(l, r, t0),
            q = lerp(l, r, t1),
            m = lerp(p, q, 0.5);
          if (
            layout.joints.some((v) =>
              [p, m, q].some((t) => Math.hypot(v[0] - t[0], v[2] - t[2]) < 1.5),
            )
          )
            continue;
          for (const h of [0.48, 0.98])
            beam(o, 'rail', [p[0], p[1] + h, p[2]], [q[0], q[1] + h, q[2]], 0.07, 0.08, C.rail);
          beam(o, 'rail', [p[0], p[1] - 0.25, p[2]], [p[0], p[1] + 1.04, p[2]], 0.09, 0.09, C.rail);
        }
      }
    }
  }
}
export const buildSkyline = (o) => build(o, 0),
  buildDistrict = (o) => build(o, 1),
  buildStreet = (o) => build(o, 2),
  buildCloseup = (o) => build(o, 3),
  buildMaster = (o) => build(o, 4);
