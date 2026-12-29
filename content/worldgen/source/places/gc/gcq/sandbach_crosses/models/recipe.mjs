// Two tapered stone shafts with restored cross heads on a stepped sandstone platform.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "sandbach_crosses", "title": "Sandbach Crosses", "anchor": [-2.36210498, 53.14402695], "heading": 0, "description": "Two tapered stone shafts with restored cross heads on a stepped sandstone platform.", "estimates": ["Illustrative exhibit or selected exterior. Dimensions, orientation and arrangement estimated. Two tapered stone shafts with restored cross heads on a stepped sandstone platform."], "sources": [{ "url": "https://qualla.com/a/sandbach-crosses-wp", "license": "Qualla story overlay, textual facts", "facts": "Two ninth-century Anglo-Saxon stone crosses, thrown down by reformers or civil-war soldiers and pieced back together in 1816, still standing where Mercian carvers raised them." }, { "url": "https://www.openstreetmap.org/node/871783409", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Mapped site control at Sandbach Crosses." }] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
function build(out, level) {
  const L = level, S = (a, b, c, d) => [a, b, c, d][L], tau = 2 * Math.PI, cos = Math.cos, sin = Math.sin;
  const shade = (color, f = 1) => rgb(color).map((v) => Math.min(1, v * f));
  function box(x, y, z, w, h, d, c, slot = "stone") {
    abox(out, slot, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], shade(c));
  }
  function profile(x, z, bands, c, n = 8, jitter = 0, slot = "stone", phase = 0) {
    const rings = bands.map(([y, a, b = a, u = 0, v = 0], j) => Array.from({ length: n }, (_, i) => {
      const t = phase + tau * i / n, k = 1 + jitter * (0.6 * sin(3 * t + x) + 0.3 * cos(5 * t - z) + 0.1 * cos(j + t * 2));
      return [x + u + a * k * cos(t), y, z + v + b * k * sin(t)];
    }));
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      for (let j = 1; j < rings.length; j++) {
        const a = rings[j - 1], b = rings[j], v = shade(Array.isArray(c) ? c[(j - 1) % c.length] : c, 1 + jitter * cos(3 * i));
        tri(out, slot, a[i], b[i], b[k], v);
        tri(out, slot, a[i], b[k], a[k], v);
      }
      if (i > 0 && i < n - 1) {
        const a = rings[0], b = rings.at(-1);
        tri(out, slot, a[0], a[i], a[k], shade(Array.isArray(c) ? c[0] : c));
        tri(out, slot, b[0], b[k], b[i], shade(Array.isArray(c) ? c[(rings.length - 2) % c.length] : c));
      }
    }
  }
  function rock(x, y, z, a, h, b, c, n = S(5, 8, 11, 16), j = 0.14) {
    profile(x, z, [[y, a * 0.92, b * 0.87], [y + 0.52 * h, a, b], [y + 0.86 * h, a * 0.79, b * 0.8, a * 0.07], [y + h, a * 0.42, b * 0.36]], c, n, j);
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
  for (let i = 0; i < 3; i++) box(0, i * 0.19 - 0.065, 0, 5.4 - i * 0.39, 0.2, 3 - i * 0.31, i === 1 ? "9e7556" : "af896b");
  for (let u of [-1, 1]) {
    const x = u * 1.13, h = u === 1 ? 3.02 : 3.94, c = u === 1 ? "a77b5c" : "986b50";
    box(x, 0.47, 0, 0.9, 0.48, 0.88, c);
    box(x,.822,0,.994,.123,.943,c);if(L>1)for(let s of [-1,1])for(let v of [-1,1])beam([x+s*.327,1.031,v*.283],[x+s*.248,h-.07,v*.203],.027,"83664c")
    profile(x, 0, [[0.84, 0.54, 0.42], [h, 0.36, 0.29], [h + 0.167, 0.44, 0.4]], c, 4, 0.022, "stone", Math.PI * 0.25);
    box(x, h + 0.11, 0, 0.36, 0.79, 0.34, c);
    box(x, h + 0.36, 0, 0.96, 0.29, 0.27, c);
    if (L) for (let j = 0; j < 8; j++) for (let v of [-1, 1]) {
      const y = 1 + (h - 1) * j / 8;
      box(x, y, v * (0.29 - j * 0.012), 0.32, 0.087, 0.08, "775a48");
      beam([x - 0.14, y + 0.047, v * (0.29 - j * 0.012)], [x + 0.14, y + 0.21, v * (0.29 - j * 0.012)], 0.03, "bf9070");
    }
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
