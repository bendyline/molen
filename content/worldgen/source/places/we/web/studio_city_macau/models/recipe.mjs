// Paired golden towers framing a figure-eight wheel with passenger cabins.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "studio_city_macau", "title": "Studio City (Macau)", "anchor": [113.56042876, 22.14105601], "heading": 2.663, "description": "Paired golden towers framing a figure-eight wheel with passenger cabins.", "estimates": ["Selected exterior, section or symbolic exhibit. Original geometric study with estimated dimensions, colors, headings and details. "], "sources": [{ "url": "https://qualla.com/a/studio-city-macau-wp", "license": "Qualla story overlay, textual facts", "facts": "Studio City is Cotai's Hollywood-themed resort — Art Deco towers inspired by Gotham City, a figure-8 ferris wheel boarding passengers on the 23rd floor, and a $70 million opening film directed by Martin Scorsese." }, { "url": "https://www.openstreetmap.org/way/389178769", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 453 × 273 metres." }], "footprint": [453.48648837976566, 272.61226070060707], "distance": 1.43 };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "r": 1738 };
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
  function beam(p, q, r2, c, slot = "stone") {
    const [dx, dy, dz] = q.map((v2, i) => v2 - p[i]), d = Math.hypot(dx, dy, dz);
    if (d < 1e-5) return;
    const a = Math.atan2(dz, dx), u = [-sin(a), 0, cos(a)], v = [dy * cos(a) / d, -Math.hypot(dx, dz) / d, dy * sin(a) / d];
    const ring = (b) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, t]) => b.map((a2, i) => a2 + r2 * (s * u[i] + t * v[i])));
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
  const cap = [1e3, 4e3, 16e3, 64e3][L];
  let used = 0;
  const sink = out;
  out = { addQuad(...a) {
    used += 2;
    sink.addQuad(...a);
  }, addTriangle(...a) {
    used++;
    sink.addTriangle(...a);
  } };
  function room(n = 12) {
    return used + n <= cap;
  }
  const { r } = layout;
  let step = 0;
  const N = (a, b, c, d) => Math.max(3, Math.floor(S(a, b, c, d) * Math.pow(0.76, step)));
  const paper = "f1e1c0", gold = "d6a349", bronze = "b87534", slate = "394556", sky = "608697", red = "994937", leaf = "617347", wood = "826149", sand = "bc9871", dark = "253240", steel = "a6afb3";
  function ell(x, y, z, a, h, b, c, q = 1) {
    let n = N(5, 11, 24, 46), v = N(3, 6, 13, 28);
    while (!room(2 * n * (v + 1)) && n > 4) {
      n--;
      v = Math.max(3, v - 1);
    }
    ;
    if (!room(2 * n * (v + 1))) return;
    profile(x, z, Array.from({ length: v + 1 }, (_, i) => {
      const t = (i / v - 0.5) * 3.104;
      return [y + h * sin(t), a * cos(t), b * cos(t)];
    }), c, n, q === 1 ? 0 : 0.047);
  }
  function drum(x, z, y, h, a, c, n = N(7, 15, 35, 71), b = a) {
    if (room(n * 4 - 4)) profile(x, z, [[y, a, b], [y + h, a, b]], c, n);
  }
  function arc(x, y, z, a, h, c, w, m = N(8, 21, 47, 87), u = 0, v = 1) {
    for (let j = 0; j < m && room(); j++) {
      const pt = (i) => [x + a * cos(tau * (u + (v - u) * i / m)), y + h * sin(tau * (u + (v - u) * i / m)), z];
      beam(pt(j), pt(j + 1), w, c);
    }
  }
  function grids(x, z, y, w, h, d, cols, rows, c = sky) {
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) for (let s of [1, -1]) if (room()) {
      box(x + w * ((i + 0.5) / cols - 0.5), y + (j + 0.22) * h / rows, z + d * s * 0.5, w * 0.73 / cols, h * 0.62 / rows, 0.15, c);
    }
  }
  function courses(x, y, z, w, h, d, c) {
    const run = Math.max(0.2, Math.sqrt(4 * (w + d) * h / Math.max(6, (cap - used) / 12)));
    const rows = Math.max(2, Math.floor(h * 2 / run));
    for (let k = 0; k < rows; k++) for (let side = 0; side < 2; side++) {
      let a = side ? d : w, n = Math.max(2, Math.ceil(a / run));
      for (let i = 0; i < n && room(); i++) for (let s of [-1, 1]) if (room()) {
        let u = a * ((i + 0.5) / n - 0.5), l = a * 0.982 / n;
        box(x + (side ? w * s * 0.5 : u), y + (k + 0.02) * h / rows, z + (side ? u : d * s * 0.5), side ? 0.052 : l, h * 0.942 / rows, side ? l : 0.052, c[(k * 17 + i * 11) % c.length]);
      }
    }
  }
  function colonnade(a, b, y, h, rad, n, c, twist = 0) {
    for (let j = 0; j < n && room(); j++) {
      const t = tau * j / n + twist;
      beam([a * cos(t), y, b * sin(t)], [a * cos(t), y + h, b * sin(t)], rad, c);
    }
  }
  const macau = r === 1738;
  const count = macau ? 2 : 6;
  for (let i = 0; i < count; i++) {
    const x = macau ? (i - 0.5) * 115 : 64 * cos(tau * i / count), z = macau ? 0 : 53 * sin(tau * i / count), h = macau ? 135 : 50 + 5 * i, d = macau ? 43 : 21, w = macau ? 52 : 26;
    box(x, -1, z, w, h + 1, d, macau ? "78848b" : "8b969c");
    box(x, h - 0.1, z, w * 0.73, 6, d * 0.71, macau ? gold : dark);
    if (!macau) {
      let a = tau * (i + 1) / count;
      beam([x, 47, z], [64 * cos(a), 47, 53 * sin(a)], 2.32, red);
    }
    if (L) grids(x, z, 0.3, w, h, d, N(3, 4, 7, 12), N(3, 5, 11, 24), macau?"78868a":"5b6f77");
  }
  if (macau) {
    for (let y of [46, 98]) arc(0, y, 0, 30, 26, gold, 2.27);
    for (let y of [46, 98]) for (let j = 0; j < N(4, 11, 21, 31) && room(24); j++) {
      let t = tau * j / N(4, 11, 21, 31);
      box(30 * cos(t), y + 26 * sin(t), 2, 4.6, 3, 3.5, red);
      beam([0, y, 0], [30 * cos(t), y + 26 * sin(t), 0], 0.27, bronze);
    }
  }
  for (let j = 0; j < 42; j++) for (let i = 0; i < count; i++) {
    const x = macau ? (i - 0.5) * 115 : 64 * cos(tau * i / count), z = macau ? 0 : 53 * sin(tau * i / count), h = macau ? 135 : 50 + 5 * i, d = macau ? 43 : 21, w = macau ? 52 : 26;
    for (let s of [-1, 1]) if (room(24)) {
      box(x, h * j / 42, z + s * d * 0.5, w, 0.18, 0.48, macau ? gold : paper);
      box(x + s * w * 0.5, h * j / 42, z, 0.48, 0.19, d, macau ? gold : paper);
    }
  }
  if (r === 1738 && L > 1) {
    for (let x of [-57.5, 57.5]) {
      for (let s of [-1, 1]) for (let j = 0; j < 38 && room(); j++) box(x - 24 + 48 * j / 37, 1, 21.5 * s, 0.421, 134, 0.58, "c7c9c6");
      for (let z of [-1, 1]) for (let j = 0; j < 38; j++) for (let k = 0; k < 19 && room(); k++) box(x + z * 26, j * 3.42 + 2, k * 2.12 - 19, 0.27, 2.64, 1.72, "727f87");
    }
    for (let z of [46, 98]) for (let k = 0; k < 6; k++) arc(0, z, 0.49 * k, 30 - k * 0.24, 26 - k * 0.21, bronze, 0.153, N(6, 14, 32, 75));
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
