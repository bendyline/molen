// Tin elephant with flared ears, long curved trunk and a howdah viewing deck.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "lucy_the_elephant", "title": "Lucy the Elephant", "anchor": [-74.51161248, 39.32083587], "heading": 0, "description": "Tin elephant with flared ears, long curved trunk and a howdah viewing deck.", "estimates": ["Selected exterior, section or symbolic exhibit. Original geometric study with estimated dimensions, colors, headings and details. "], "sources": [{ "url": "https://qualla.com/a/lucy-the-elephant-wp", "license": "Qualla story overlay, textual facts", "facts": "A six-story tin-skinned elephant stands guard on the Jersey Shore, the oldest surviving roadside attraction in America, built in 1882 to sell real estate and still drawing visitors 140 years later." }, { "url": "https://www.openstreetmap.org/way/1352096419", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Mapped position of Lucy the Elephant." }], "camera": [-0.61, 0.32], "distance": 1.43 };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "r": 1803 };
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
  if (r === 1803) {
    for (let x of [-4, 4]) for (let z of [-2.4, 2.4]) {
      profile(x, z, [[-0.48, 1.38], [1, 1.55], [6, 1.17], [9, 1.75]], ["777e84", "82888c", "878e91"], N(6, 13, 27, 46));
    }
    ell(0, 9, 0, 7.05, 5.12, 4.95, "929797");
    ell(-5.7, 11, 0, 3.83, 3.82, 3.82, "8d969a");
    for (let s of [-1, 1]) {
      ell(-5, 10.24, s * 3.42, 2.56, 3.39, 0.89, "8b8282");
      ell(-8.3, 11.34, 2.49 * s, 0.72, 0.67, 0.47, "eeeece");
      ell(-8.57, 11.32, 2.67 * s, 0.5, 0.48, 0.39, dark);
      beam([-7, 9, s * 2], [-11.51, 7.11, 1.8 * s], 0.28, paper);
    }
    profile(-9, 0, [[0.28, 0.72, 0.73, -0.51], [1, 1.1, 1.1, -0.42], [5, 0.78, 0.77, -0.81], [9, 1.18, 1.18, -0.22], [11.46, 1.24]], "85898e", N(6, 14, 27, 41));
    box(0.52, 13.67, 0, 6.17, 0.65, 4.86, red);
    for (let x of [-2, 3]) for (let z of [-1.94, 1.94]) box(x, 14.2, z, 0.24, 2.36, 0.24, gold);
    hip(0.5,16.53,0,6.63,1.72,5.11,gold,.23);if(L)for(let s of [-1,1]){for(let i=0;i<9&&room();i++){const a=i*.116+.144;box(.52,8.91+5.12*sin(a),s*4.911*cos(a),6.223,.611,.724,i===0?gold:"a02029")}for(let j of [-1,1])if(room())beam([.52+j*3.09,9.056,s*4.991],[.52+j*3.09,13.682,s*2.229],.172,gold)}
    for (let j = 0; j < 24 && room(24); j++) for (let s of [-1, 1]) box(-2.33 + 0.241 * j, 14.1, s * 2, 0.096, 0.97, 0.096, paper);
    for (let j = 0; j < 44; j++) drum(-9.8 + 42e-5 * j * j, 0, 2 + 0.136 * j, 0.047, 0.91, "777d84", N(7, 14, 22, 36));
  }
  if (r === 1355) {
    for (let j = 0; j < 5; j++) box(0, j * 2.8 - 0.3, 0, 63 - j * 6, 3, 59 - j * 6, sand);
    drum(0, 0, 13, 3, 17, bronze);
    ell(0, 18, 0, 15.3, 4, 9.6, gold);
    ell(0, 26, 0, 8, 10, 6.3, bronze);
    ell(0, 37, 0, 5.2, 6, 4.92, gold);
    ell(0, 39.7, -1, 5.31, 4.05, 4.79, dark);
    for (let s of [-1, 1]) {
      ell(s * 7.2, 26, 1, 3.27, 6.44, 3.55, gold);
      ell(s * 5.64, 36, 0, 1, 2.65, 0.86, gold);
      beam([s * 7, 21, 2], [s * 5, s > 0 ? 26 : 21, 7], 1.75, gold);
    }
    ell(5.45, 27.8, 7, 1.84, 2.77, 1.2, gold);
    for (let j = 0; j < 5; j++) drum(4.14 + j * 0.64, 7, 28, 2.8 + 0.31 * sin(j), 0.36, gold, 8);
    for (let i = 0; i < 24; i++) ell(14.78 * cos(tau * i / 24), 15.62, 10.2 * sin(tau * i / 24), 1.71, 1.81, 1.71, bronze);
  }
  if (r === 1803 && L > 1) {
    for (let x of [-4, 4]) for (let z of [-2.4, 2.4]) for (let j = 0; j < 27; j++) {
      const y = 1 + j * 0.19;
      drum(x, z, y, 0.041, 1.56 - 0.074 * (y - 1), "676e74", N(4, 8, 15, 53));
    }
    for (let i = 0; i < 13; i++) drum(-9.6 - 0.18 * sin(i * 0.22), 0, 1.16 + 0.45 * i, 0.055, 1.02, "979ca2", N(5, 10, 21, 55));
  }
  if (r === 1820) {
    profile(0, 0, [[-0.66, 0.91], [1.41, 0.61], [3.2, 0.52, 0.53, 0.81], [5, 0.27, 0.3, 1]], wood, N(6, 13, 28, 52), 0.24);
    for (let k = 0; k < 9; k++) {
      let t = tau * k / 9;
      beam([0.27, 1.21, 0], [5 * cos(t), 3.7, 5 * sin(t)], 0.23, wood);
      rock(5 * cos(t), 3.22, 5 * sin(t), 2.96, 3.7, 2.91, k % 2 ? leaf : "435630", N(5, 12, 26, 75), 0.21);
    }
    rock(0, 4.1, 0, 5, 4.21, 4.84, "496331", N(5, 14, 26, 70));
    box(-1.46, 0, 2, 0.83, 0.68, 0.44, red);
    box(-1.26, 0.44, 2, 0.43, 0.6, 0.43, red);
    for (let j = 0; j < 1110 && room(52); j++) {
      let t = j * 2.37, p = 4 + 2.6 * sin(j * 11);
      rock(p * cos(t), 4.17 + 0.93 * sin(j * 31), p * sin(t), 0.64, 1.45, 0.75, j % 3 ? "456234" : "5d7339", 7, 0.24);
    }
  }
  if (r === 2204) {
    const count = N(12, 29, 60, 120);
    profile(-1, 0, [[-0.2, 3.4, 1.4], [0.61, 3.4, 1.4], [1.16, 3.21, 1.39], [1.86, 2.84, 1.34, 0.34], [2.32, 1.68, 1.27, 1], [6.95, 1.72, 1.38, 1], [7.77, 1.91, 1.52, 1], [7.9, 1.93, 1.51, 1]], ["272a32", "eeaf1f", "e3af25", "edbd27", "ffca31", "e79e23", dark], count);
    drum(0, 0, 7.89, 0.023, 1.62, dark, count, 1.26);
    for (let i = 0; i < 63 && room(); i++) box(0.32, 1.36 + i * 0.096, 1.38, i % 10 ? 0.34 : 0.74, 0.026, 0.07, sky);
    if (L) for (let j = 0; j < 183; j++) {
      const y = 2.42 + 0.029 * j, f = Math.max(0, (y - 6.95) / 0.82);
      const a = 1.68 + (y - 2.32) * 8e-3 + 0.19 * f, b = 1.27 + (y - 2.32) * 0.023 + 0.14 * f;
      if (j % 2 === 0 || j > 170) drum(0, 0, y, 0.022, a + 0.013, j % 4 ? "e6a025" : "f4b526", N(8, 21, 57, 145), b + 0.018);
    }
    for (let j = 0; j < 32 && room(); j++) box(-4 + j * 0.19, -0.067, 0, 0.12, 0.28, 2.53, dark);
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
