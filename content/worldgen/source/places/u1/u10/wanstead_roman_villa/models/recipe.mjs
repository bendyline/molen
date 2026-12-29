// An interpretive archaeological section with low foundation lines and a fragmentary mosaic. Pattern invented because the original pavement was lost.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "wanstead_roman_villa", "title": "Wanstead Roman Villa", "anchor": [0.04, 51.567], "heading": 0, "description": "An interpretive archaeological section with low foundation lines and a fragmentary mosaic. Pattern invented because the original pavement was lost.", "estimates": ["Illustrative exhibit or selected exterior. Dimensions, orientation and arrangement estimated. An interpretive archaeological section with low foundation lines and a fragmentary mosaic. Pattern invented because the original pavement was lost."], "sources": [{ "url": "https://qualla.com/a/wanstead-roman-villa-wp", "license": "Qualla story overlay, textual facts", "facts": "In 1715 an Essex gardener planting an avenue of trees uncovered a Roman mosaic - then watched the holes destroy it before anyone could record what it showed." }], "camera": [0.61, 1.18] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
function build(out, level) {
  const L = level, S = (a, b, c, d) => [a, b, c, d][L], tau = 2 * Math.PI, cos = Math.cos, sin = Math.sin;
  const shade = (color, f = 1) => rgb(color).map((v) => Math.min(1, v * f));
  function box(x, y, z, w, h, d, c, slot = "stone") {
    abox(out, slot, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], shade(c));
  }
  function profile(x, z, bands, c, n2 = 8, jitter = 0, slot = "stone", phase = 0) {
    const rings = bands.map(([y, a, b = a, u = 0, v = 0], j) => Array.from({ length: n2 }, (_, i) => {
      const t = phase + tau * i / n2, k = 1 + jitter * (0.6 * sin(3 * t + x) + 0.3 * cos(5 * t - z) + 0.1 * cos(j + t * 2));
      return [x + u + a * k * cos(t), y, z + v + b * k * sin(t)];
    }));
    for (let i = 0; i < n2; i++) {
      const k = (i + 1) % n2;
      for (let j = 1; j < rings.length; j++) {
        const a = rings[j - 1], b = rings[j], v = shade(Array.isArray(c) ? c[(j - 1) % c.length] : c, 1 + jitter * cos(3 * i));
        tri(out, slot, a[i], b[i], b[k], v);
        tri(out, slot, a[i], b[k], a[k], v);
      }
      if (i > 0 && i < n2 - 1) {
        const a = rings[0], b = rings.at(-1);
        tri(out, slot, a[0], a[i], a[k], shade(Array.isArray(c) ? c[0] : c));
        tri(out, slot, b[0], b[k], b[i], shade(Array.isArray(c) ? c[(rings.length - 2) % c.length] : c));
      }
    }
  }
  function rock(x, y, z, a, h, b, c, n2 = S(5, 8, 11, 16), j = 0.14) {
    profile(x, z, [[y, a * 0.92, b * 0.87], [y + 0.52 * h, a, b], [y + 0.86 * h, a * 0.79, b * 0.8, a * 0.07], [y + h, a * 0.42, b * 0.36]], c, n2, j);
  }
  function beam(p, q, r, c, slot = "stone") {
    const [dx, dy, dz] = q.map((v2, i) => v2 - p[i]), d = Math.hypot(dx, dy, dz);
    if (d < 1e-5) return;
    const a = Math.atan2(dz, dx), u = [-sin(a), 0, cos(a)], v = [dy * cos(a) / d, -Math.hypot(dx, dz) / d, dy * sin(a) / d];
    const ring = (b) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, t]) => b.map((a2, i) => a2 + r * (s * u[i] + t * v[i])));
    const A = ring(p), B = ring(q);
    for (let i = 0; i < 4; i++) {
      let k = (i + 1) % 4;
      quad4(out, slot, A[i], A[k], B[k], B[i], rgb(c));
    }
    quad4(out, slot, ...A.reverse(), rgb(c));
    quad4(out, slot, ...B, rgb(c));
  }
  function hip(x, y, z, w, h, d, c, top = 0.54, over = 0.1) {
    const ring = (u, v, t) => [[-u, -v], [-u, v], [u, v], [u, -v]].map(([a, b]) => [a + x, t + y, b + z]);
    const A = ring(w / 2, d / 2, 0), B = ring(w / 2, d / 2, over), C = ring(w * top / 2, d * 0.09, h);
    for (let i = 0; i < 4; i++) {
      let j = (i + 1) % 4;
      quad4(out, "roof", A[i], A[j], B[j], B[i], shade(c, 0.79));
      quad4(out, "roof", B[i], B[j], C[j], C[i], rgb(c));
    }
    quad4(out, "roof", ...A.reverse(), rgb(c));
    quad4(out, "roof", ...C, rgb(c));
  }
  box(0, -0.36, 0, 24, 0.42, 17, "ac8e65");
  for (let z of [-7, 0, 7]) box(0, 0.035, z, 22, 0.53, 0.72, "8b7864");
  for (let x of [-11, -4, 4, 11]) box(x, 0.042, 0, 0.65, 0.62, 14.41, "b2997f");
  for (let x of [-6.9, 0, 6.9]) box(x, 0.04, -3.5, 5.61, 0.19, 5.6, "ccb381");
  const n = S(5, 10, 20, 32);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const g = 5 / n, x = (i + 0.5) * g - 2.5, z = (j + 0.5) * g - 2.5;
    if (x + z > 3.4) continue;
    const a = Math.floor(Math.hypot(x, z) * 2) % 2 === 0;
    box(x, 0.207, z - 3.5, g * 0.98, 0.055, g * 0.98, a ? "98604a" : "eee0bb");
  }
}
export {
  build,
  site,
  surfaces
};

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
