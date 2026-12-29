// Mast 17, lattice shaft and guy lines on the Funkerberg. The 210 m mast is the survivor of the larger array.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "konigs_wusterhausen_radio_transmitter", "title": "Königs Wusterhausen radio transmitter", "anchor": [13.617, 52.305194], "heading": 0, "description": "Mast 17, lattice shaft and guy lines on the Funkerberg. The 210 m mast is the survivor of the larger array.", "estimates": ["Illustrative exhibit or selected exterior. Dimensions, orientation and arrangement estimated. Mast 17, lattice shaft and guy lines on the Funkerberg. The 210 m mast is the survivor of the larger array."], "sources": [{ "url": "https://qualla.com/a/konigs-wusterhausen-radio-transmitter-wp", "license": "Qualla story overlay, textual facts", "facts": "The sandy hill southeast of Berlin where post office clerks played Christmas carols into a microphone in 1920 and accidentally invented German broadcasting, for an audience legally forbidden to own a radio." }, { "url": "https://de.wikipedia.org/wiki/Sender_K%C3%B6nigs_Wusterhausen", "license": "CC BY-SA, Wikipedia contributors. Coordinates and mast height only.", "facts": "210 m surviving mast at the former transmitter location on the Funkerberg. Guy-wire locations illustrative." }], "camera": [0.57, 0.23] };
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
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < 4; i++) {
    const [x, z] = corners[i], c = i % 2 ? "606366" : "694e49";
    const p = (j, y) => [corners[j % 4][0] * 2.3, y, corners[j % 4][1] * 2.3];
    beam(p(i, 0), p(i, 210), 0.29, c);
    beam(p(i, 0), p(i + 1, 0), 0.31, c);
    for (let j = 0; j < S(8, 20, 40, 56); j++) {
      const a = 210 / S(8, 20, 40, 56);
      beam(p(i, j * a), p(i + 1, (j + 1) * a), 0.13, c);
      if(L>1&&j)beam(p(i,j*a),p(i+1,j*a),.087,c);
      if (L >= 2) beam(p(i + 1, j * a), p(i, (j + 1) * a), 0.099, c);
    }
    for (let y of [72, 134, 196]) beam(p(i, y), [x * 77, 0, z * 77], 0.085, "414a4b");
  }
  box(0, -0.67, 0, 6.7, 2.52, 6.7, "868686");
  box(0, 206, 0, 5.61, 1.69, 5.61, "af4733");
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
