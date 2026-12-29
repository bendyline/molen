// Pale circular keep with six projecting buttresses and a narrow stepped landing.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "conisbrough_castle", "title": "Conisbrough Castle", "anchor": [-1.2257626, 53.48435749], "heading": -18.435, "description": "Pale circular keep with six projecting buttresses and a narrow stepped landing.", "estimates": ["Selected exterior, section or symbolic exhibit. Original geometric study with estimated dimensions, colors, headings and details. "], "sources": [{ "url": "https://qualla.com/a/conisbrough-castle-wp", "license": "Qualla story overlay, textual facts", "facts": "Home to the oldest circular keep in England, this 12th-century castle inspired Walter Scott's Ivanhoe and survived the Civil War only because it had already fallen to pieces." }, { "url": "https://www.openstreetmap.org/way/968461035", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 22 × 20 metres." }], "footprint": [21.819715855161817, 19.922349259060788] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "r": 1305 };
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
  const paper = "f1e1c0", gold = "d6a349", bronze = "b87534", slate = "394556", sky = "608697", red = "994937", leaf = "617347", wood = "826149", sand = "b6a78c", dark = "253240", steel = "a6afb3";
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
  if (r === 1265) {
    for (let s of [-1, 1]) {
      const x = s * 21;
      drum(x, 0, -0.8, 60.6, 15, "435663");
      drum(x, 0, 59.75, 0.6, 15.48, "c6d3d4");
      for (let i = 0; i < N(7, 16, 32, 48) && room(); i++) {
        let t = tau * i / N(7, 16, 32, 48);
        box(x + 15.03 * cos(t), 0, 15.03 * sin(t), 0.22, 60, 0.22, steel);
      }
    }
    for (let i = 0; i < 20; i++) for (let s of [-1, 1]) {
      let x = s * 21;
      drum(x, 0, i * 3, 0.31, 15.19, steel, N(6, 12, 24, 40));
      for (let j = 0; j < 20; j++) {
        let t = tau * j / 20;
        if (room(24)) {
          box(x + 15.16 * cos(t), 0.51 + i * 3, 15.16 * sin(t), 2.11, 0.61, 2.11, [red, sky, steel, slate, paper][(i * 7 + j) % 5]);
          box(x + 15.16 * cos(t), 1.08 + i * 3, 15.16 * sin(t), 1.48, 0.55, 1.48, dark);
        }
      }
    }
  }
  if (r === 1305) {
    drum(0, 0, -0.6, 28.3, 9, "c9bba2", N(10, 26, 53, 81));
    for (let j = 0; j < 6; j++) {
      let t = j * tau / 6;
      profile(cos(t) * 8.85, sin(t) * 8.85, [[-0.4, 2.4], [20, 2.53], [22, 2.11], [28.853, 2.078]], sand, 6);
    }
    drum(0,0,27.681,.223,7.934,shadowColor());if(L)for(let i=0;i<6;i++){let t=tau*(i+.5)/6;box(8.934*cos(t),23.424,8.934*sin(t),.673,2.41,.631,"64584a")}
    box(0, 0, 8.94, 2.21, 6, 0.67, dark);
    for (let j = 0; j < 24 && room(); j++) box(0, j * 0.22, 18 - 0.36 * j, 2.14, 0.24, 0.46, sand);
    for (let j = 0; j < 67; j++) {
      let count = N(10, 27, 53, 79);
      for (let i = 0; i < count && room(); i++) {
        let a = tau * (i + j % 2 * 0.5) / count, b = a + tau / count * 0.95;
        beam([9 * cos(a), 0.22 + 0.411 * j, 9 * sin(a)], [9 * cos(b), 0.22 + 0.411 * j, 9 * sin(b)], 0.195, [sand, "c5aa87", "c2ae95"][i % 3]);
      }
    }
  }
  function shadowColor() {
    return dark;
  }
  if (r === 2066) {
    const n = N(9, 21, 45, 100), m = N(4, 9, 18, 34);
    profile(0, 0, Array.from({ length: m + 1 }, (_, k) => [0.62 + 3.34 * sin(k * 1.32 / m), 4.17 * cos(k * 1.32 / m)]), "b7ad9f", n);
    drum(0, 0, -0.2, 0.99, 4.18, stoneColor());
    drum(0, 0, 3.73, 0.71, 1.09, slate);
    box(0, 0.02, 3.93, 1.16, 2.1, 0.51, wood);
    for (let j = 0; j < 24; j++) {
      let t = j * 1.29 / 24, cnt = N(11, 18, 54, 110);
      for (let i = 0; i < cnt && room(); i++) {
        let a = tau * (i + j * 0.5) / cnt, b = a + 0.96 * tau / cnt, R = 4.15 * cos(t);
        beam([R * cos(a), 0.68 + 3.35 * sin(t), R * sin(a)], [R * cos(b), 0.68 + 3.35 * sin(t), R * sin(b)], 0.075, i % 5 ? "b6afa4" : "aba398");
      }
    }
  }
  function stoneColor() {
    return "aba398";
  }
  if (r === 1265 && L > 1) for (let k = 0; k < 5; k++) for (let j = 0; j < 96; j++) for (let s of [-1, 1]) {
    let t = tau * j / 96;
    if (room()) beam([21 * s + 15.21 * cos(t), 12 * k, 15.21 * sin(t)], [21 * s + 15.21 * cos(t), 12 * k + 11.91, 15.21 * sin(t)], 0.037, steel);
    if (room()) beam([21 * s + 15.26 * cos(t), 12 * k + 5.64, 15.26 * sin(t)], [21 * s + 15.26 * cos(t + 0.066), 12 * k + 5.64, 15.26 * sin(t + 0.066)], 0.045, paper);
  }
  if (r === 2066 && L === 3) for (let k = 0; k < 19; k++) for (let j = 0; j < 95 && room(); j++) {
    let a = k / 19 * 1.32, b = (k + 1) / 19 * 1.32, u = tau * (j + 0.53 * (k % 2)) / 95;
    const pt = (t) => [4.22 * cos(t) * cos(u), 0.63 + 3.31 * sin(t), 4.22 * cos(t) * sin(u)];
    beam(pt(a), pt(b), 0.019, "7d7b76");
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
