// Low excavated court and foundation cells at the museum site.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "ennigaldi_nanna_s_museum", "title": "Ennigaldi-Nanna's museum", "anchor": [46.10504484, 30.96176753], "heading": 51.843, "description": "Low excavated court and foundation cells at the museum site.", "estimates": ["Selected exterior, section or symbolic exhibit. Original geometric study with estimated dimensions, colors, headings and details. "], "sources": [{ "url": "https://qualla.com/a/ennigaldi-nanna-s-museum-wp", "license": "Qualla story overlay, textual facts", "facts": "The world's earliest known museum, curated around 530 BCE by a Babylonian princess who cataloged artifacts spanning fifteen centuries of Mesopotamian history." }, { "url": "https://www.openstreetmap.org/way/313911634", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 54 × 53 metres." }], "footprint": [54.19979978311703, 53.413481444294575], "camera": [0.45, 1.21] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "r": 2297 };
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
  if (r === 2297 && L > 1) {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 181; i++) for (let z of [-15, 0, 15]) for (let k of [-1, 1]) if (room(1200)) box((i - 90) * 0.208, 0.19 + j * 0.165, z + 0.409 * k, 0.198, 0.156, 0.075, j % 2 ? sand : bronze);
  }
  if (r === 1806) {
    box(0, -0.72, 0, 137, 1.1, 16.5, sand);
    for (let j = 0; j < 3; j++) box(0, 0.38 + j * 0.23, 0, 136 - j, 0.24, 16 - j, paper);
    for (let k = 0; k < 3; k++) for (let j = 0; j < N(5, 14, 31, 41); j++) {
      let x = -65 + 130 * j / (N(5, 14, 31, 41) - 1), z = (k - 1) * 6;
      drum(x, z, 1.06, 0.34, 0.88, paper, N(4, 7, 13, 20));
      drum(x, z, 1.4, 0.63 + 0.52 * cos(17 * j + k), 0.68, sand, N(5, 9, 19, 42));
    }
    courses(0, -0.2, 0, 136.8, 0.63, 16.6, [sand, paper]);
  } else {
    const t = r === 2004 ? 4 : 1;
    for (let j = 0; j < t; j++) {
      let z = j * 9;
      box(0, -0.61, z, 39, 0.82 + j * 0.77, t > 1 ? 9 : 32, sand);
      for (let k = -1; k <= 1; k++) box(0, 0.18 + j * 0.77, z + (t > 1 ? 4 : 15) * k, 38.3, 0.68, 0.77, paper);
      for (let k = -2; k <= 2; k++) box(k * 9.38, 0.18 + j * 0.77, z, 0.55, 0.61, t > 1 ? 8.95 : 30.4, paper);
    }
    if (r === 2004) {
      box(4, 3, 9, 11, 0.23, 9, wood);
      hip(4, 3.16, 9, 12, 1.45, 10, red);
    }
    if (r !== 2297) {
      const n = N(4, 16, 35, 69);
      for (let i = 0; i < n; i++) for (let j = 0; j < n && room(); j++) {
        const a = (i + 0.5) / n, b = (j + 0.5) / n;
        box(1 + 7 * a, r === 2004 ? 0.967 : 0.206, (r === 2004 ? 9 : 5) + b * 6, 7 / n, 0.052, 6 / n, Math.floor(18 * Math.hypot(a - 0.5, b - 0.5)) % 2 ? red : paper);
      }
    } else for (let k = 0; k < 77; k++) for (let side of [-1, 1]) for (let z of [-15, 0, 15]) if (room()) {
      box(-18.6 + k * 0.49, 0.41, z + side * 0.39, 0.46, 0.39, 0.08, bronze);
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
