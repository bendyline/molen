// Linked courtyard ranges, pitched tiles, inner partitions and a formal gate in a representative section of the Shi family estate.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "shi_family_grand_courtyard", "title": "Shi Family Grand Courtyard", "anchor": [117.00445131, 39.13393259], "heading": 0, "description": "Linked courtyard ranges, pitched tiles, inner partitions and a formal gate in a representative section of the Shi family estate.", "estimates": ["Illustrative exhibit or selected exterior. Dimensions, orientation and arrangement estimated. Linked courtyard ranges, pitched tiles, inner partitions and a formal gate in a representative section of the Shi family estate."], "sources": [{ "url": "https://qualla.com/a/shi-family-grand-courtyard-wp", "license": "Qualla story overlay, textual facts", "facts": "The 'First Mansion in North China' -- a 10,000 square meter merchant's estate in Yangliuqing built in 1875, with over 275 rooms, a private theater, and gardens that blend imperial grandeur with southern delicacy." }, { "url": "https://www.openstreetmap.org/way/1416230644", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Mapped site control at 石家大院." }], "camera": [0.61, 1.18] };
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
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const x = i * 22, z = j * 22, c = i === 0 ? "5f5551" : "716864";
    box(x, -0.26, z, 21.87, 4.38, 6, c);
    hip(x, 4, z, 22, 2.94, 8.6, "534b47", 0.93);
    if (L) for (let k = -3; k <= 3; k++) {
      box(x + 2.84 * k, 0.32, z + 3, 1.6, 2.86, 0.33, "382c2a");
      box(x + 2.84 * k, 2.81, z + 3.15, 1.59, 0.29, 0.2, "be8c56");
    }
  }
  for (let k of [-33, -11, 11, 33]) for (let t of [-11, 11]) {
    box(k, -0.17, t, 4.1, 4, 16.11, "827873");
    hip(k, 3.6, t, 5.32, 1.9, 16.77, "625d59", 0.08);
  }
  hip(0,5.7,22,11,3.21,10,"4e4b49");box(0,.041,25.256,3.323,4.531,.413,"292727");for(let s of [-1,1])box(1.761*s,.06,25.407,.297,4.632,.558,"802d25");for(let i=0;i<4;i++)box(0,4.451+.312*i,25.087,5.83+.457*i,.341,1.422+.201*i,i===1?"393735":"6b6864");if(L>1)for(let i=-11;i<=11;i++)box(i*.337,5.561,26.119,.213,.554,.271,"969691")
  for (let s of [-1, 1]) box(3.92 * s, 0, 26, 0.49, 5.97, 0.49, "a43c2b");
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
