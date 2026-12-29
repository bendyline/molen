// A visitor-site exhibit of concrete figures on a blue plinth. The installation offshore is dispersed and this display at the museum pin is illustrative.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "cancun_underwater_museum", "title": "Cancún Underwater Museum", "anchor": [-86.8461941, 21.07626407], "heading": 0, "description": "A visitor-site exhibit of concrete figures on a blue plinth. The installation offshore is dispersed and this display at the museum pin is illustrative.", "estimates": ["Illustrative exhibit or selected exterior. Dimensions, orientation and arrangement estimated. A visitor-site exhibit of concrete figures on a blue plinth. The installation offshore is dispersed and this display at the museum pin is illustrative."], "sources": [{ "url": "https://qualla.com/a/cancun-underwater-museum-wp", "license": "Qualla story overlay, textual facts", "facts": "Off Cancún, some 500 concrete sculptures stand on the seabed in a museum built to lure divers away from damaged reefs, and designed to vanish slowly under living coral." }, { "url": "https://www.openstreetmap.org/node/9006677417", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Mapped site control at Museo Subacuático de Arte." }] };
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
  profile(0, 0, [[-0.32, 5, 3.5], [0.1, 4.97, 3.47], [0.25, 4.73, 3.25]], ["755b43", "287979"], S(10, 24, 32, 52));
  for (let j = -1; j <= 1; j++) for (let k = -2; k <= 2; k++) {
    const x = 1.49 * k + 0.29 * sin(j * 4), z = 1.6 * j + 0.29 * cos(k), h = 1.72 + 0.23 * cos(9 * k + 2 * j), c = ["a3ab98", "879582", "7c9e91", "a8aa95", "84a39a"][2 + k];
    if (!L && j !== 0 && Math.abs(k) > 1) continue;
    for (let s of [-1, 1]) {
      beam([x + s * 0.11, 0.21, z], [x + s * 0.08, h * 0.63, z], 0.08, c);
      if (L) beam([x + s * 0.22, 0.91 * h, z], [x + s * 0.29, h * 0.61, z + 0.23], 0.06, c);
    }
    profile(x, z, [[h * 0.58, 0.21, 0.13], [h * 0.9, 0.236, 0.138], [h * 0.93, 0.13, 0.1], [h * 0.98, 0.113, 0.13], [h * 1.057, 0.126, 0.15], [h * 1.11, 0.067, 0.071]], c, S(4, 7, 13, 21));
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
