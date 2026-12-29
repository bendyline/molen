// Turquoise sinkhole and steps in a cutaway ring of limestone.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "bimmah_sinkhole", "title": "Bimmah Sinkhole", "anchor": [59.07113889, 23.03605556], "heading": 0, "description": "Turquoise sinkhole and steps in a cutaway ring of limestone.", "estimates": ["Selected exterior, section or symbolic exhibit. Original geometric study with estimated dimensions, colors, headings and details. "], "sources": [{ "url": "https://qualla.com/a/bimmah-sinkhole-wp", "license": "Qualla story overlay, textual facts", "facts": "A turquoise pool in Oman's limestone coast that locals believed was created by a falling star, giving it the Arabic name Hawiyyat Najm -- 'the deep well of the star.'" }], "camera": [0.45, 1.21] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "r": 1612 };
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
  function room(n2 = 12) {
    return used + n2 <= cap;
  }
  const { r } = layout;
  let step = 0;
  const N = (a, b, c, d) => Math.max(3, Math.floor(S(a, b, c, d) * Math.pow(0.76, step)));
  const paper = "f1e1c0", gold = "d6a349", bronze = "b87534", slate = "394556", sky = "608697", red = "994937", leaf = "617347", wood = "826149", sand = "bc9871", dark = "253240", steel = "a6afb3";
  function ell(x, y, z, a, h, b, c, q = 1) {
    let n2 = N(5, 11, 24, 46), v = N(3, 6, 13, 28);
    while (!room(2 * n2 * (v + 1)) && n2 > 4) {
      n2--;
      v = Math.max(3, v - 1);
    }
    ;
    if (!room(2 * n2 * (v + 1))) return;
    profile(x, z, Array.from({ length: v + 1 }, (_, i) => {
      const t = (i / v - 0.5) * 3.104;
      return [y + h * sin(t), a * cos(t), b * cos(t)];
    }), c, n2, q === 1 ? 0 : 0.047);
  }
  function drum(x, z, y, h, a, c, n2 = N(7, 15, 35, 71), b = a) {
    if (room(n2 * 4 - 4)) profile(x, z, [[y, a, b], [y + h, a, b]], c, n2);
  }
  function arc(x, y, z, a, h, c, w, m2 = N(8, 21, 47, 87), u = 0, v = 1) {
    for (let j = 0; j < m2 && room(); j++) {
      const pt = (i) => [x + a * cos(tau * (u + (v - u) * i / m2)), y + h * sin(tau * (u + (v - u) * i / m2)), z];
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
      let a = side ? d : w, n2 = Math.max(2, Math.ceil(a / run));
      for (let i = 0; i < n2 && room(); i++) for (let s of [-1, 1]) if (room()) {
        let u = a * ((i + 0.5) / n2 - 0.5), l = a * 0.982 / n2;
        box(x + (side ? w * s * 0.5 : u), y + (k + 0.02) * h / rows, z + (side ? u : d * s * 0.5), side ? 0.052 : l, h * 0.942 / rows, side ? l : 0.052, c[(k * 17 + i * 11) % c.length]);
      }
    }
  }
  function colonnade(a, b, y, h, rad, n2, c, twist = 0) {
    for (let j = 0; j < n2 && room(); j++) {
      const t = tau * j / n2 + twist;
      beam([a * cos(t), y, b * sin(t)], [a * cos(t), y + h, b * sin(t)], rad, c);
    }
  }
  const R = r === 1612 ? 28 : 40, D = r === 1612 ? 19 : 31;
  const n = N(18, 41, 97, 190), m = N(3, 8, 21, 67);
  const P = (k, j) => {
    const t = k * tau / n, u = j / m, f = 0.61 + 0.39 * u + 0.071 * cos(5 * t) + 0.008 * sin(t * 6 + u * 5) + 0.004 * cos(11 * t + u * 8);
    return [R * f * cos(t), -0.3 + u * 8 + 0.12 * sin(5 * t + u), D * f * sin(t)];
  };
  drum(0, 0, -1, 1.65, R * 0.84, r === 1612 ? "238f91" : "60834c", n, D * 0.76);
  for (let i = 0; i < n; i++) {
    const a = (k) => P(k, m), b = (k) => [R * 1.28 * cos(k * tau / n), 7.62, D * 1.26 * sin(k * tau / n)], c = (k) => [b(k)[0], -0.58, b(k)[2]];
    for (let j = 0; j < m; j++) quad4(out, "stone", P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), shade(r === 1612 ? "c6aa85" : "948c71", 0.92 + 0.1 * sin(i * 2 + j * 0.23)));
    quad4(out, "stone", a(i), a(i + 1), b(i + 1), b(i), rgb(r === 1612 ? sand : leaf));
    quad4(out, "stone", b(i), b(i + 1), c(i + 1), c(i), rgb(wood));
  }
  if (r === 1612) for (let j = 0; j < N(6, 16, 26, 44); j++) {
    const u = j / N(6, 16, 26, 44);
    box(12 + 17 * u, 0, 0, 17 / N(6, 16, 26, 44) + 0.15, 0.8 + 7.43 * u, 2.3, paper);
  }
  for (let j = 0; j < 450 && room(52); j++) {
    let t = 12 * j, f = 0.66 + 0.18 * sin(j * 43);
    rock(R * f * cos(t), 0.03, D * f * sin(t), 1 + 1.12 * sin(t) ** 2, 1.44 + 0.43 * cos(j), 1.22, j % 3 ? sand : stoneGray(), 7, 0.22);
  }
  function stoneGray() {
    return "898473";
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
