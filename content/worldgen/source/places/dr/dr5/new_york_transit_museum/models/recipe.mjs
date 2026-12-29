// Subway museum stair entrance, dark metal railings, paired globe lamps and a station sign.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "new_york_transit_museum", "title": "New York Transit Museum", "anchor": [-73.98997631, 40.69051678], "heading": 0, "description": "Subway museum stair entrance, dark metal railings, paired globe lamps and a station sign.", "estimates": ["Selected exterior, section or symbolic exhibit. Original geometric study with estimated dimensions, colors, headings and details. "], "sources": [{ "url": "https://qualla.com/a/new-york-transit-museum-wp", "license": "Qualla story overlay, textual facts", "facts": "Housed in a decommissioned 1936 subway station beneath downtown Brooklyn, the Transit Museum preserves working railcars dating back to the early 1900s on fully powered tracks -- a living archive of the system that built modern New York." }, { "url": "https://www.openstreetmap.org/node/368061648", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Mapped position of undefined." }] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "r": 1365 };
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
  if (r === 1327 || r === 1963) {
    const w = r === 1327 ? 55 : 17, h = r === 1327 ? 16 : 5, d = r === 1327 ? 24 : 7;
    box(0, -0.44, 0, w, h, d, r === 1327 ? paper : red);
    hip(0, h - 0.5, 0, w + 2, h * 0.37, d + 1, red, 0.76);
    for (let j = -4; j <= 4; j++) {
      const x = j * w / 10;
      drum(x, d * 0.6, 0, h, 0.02 * w, paper, N(6, 18, 34, 86));
      if (j < 4) arc(x + w * 0.05, h * 0.69, d * 0.53, w * 0.045, h * 0.21, gold, 0.155, N(3, 8, 25, 63), 0, 0.5);
    }
    box(0, h - 0.08, d * 0.571, w, 0.69, d * 0.19, gold);
    box(0, -0.49, d * 0.57, w, 0.78, d * 0.27, sand);
    grids(0, 0, 0.11, w, h, d, N(5, 13, 27, 55), 3, dark);
    courses(0, 0.01, 0, w, h, d, [sand, paper, "e4ca99"]);
  }
  if (r === 1365) {
    for (let s of [-1, 1]) {
      box(1.47 * s, 0.02, 0, 0.15, 0.37, 6, metalPaint());
      beam([s * 1.47, 1.17, -3], [s * 1.47, 1.17, 3], 0.061, metalPaint());
      drum(s*1.47,2.78,0,2.21,.091,slate);if(L&&room(368)){drum(s*1.47,2.78,2.147,2.252,.154,metalPaint());beam([s*1.382,.971,-2.73],[s*1.382,.971,2.728],.041,metalPaint());beam([s*1.47,.442,-3],[s*1.47,.442,3],.064,metalPaint())}
      ell(s * 1.47, 2.53, 2.78, 0.36, 0.36, 0.36, paper);
      for (let i = 0; i < 47 && room(394); i++) box(1.47 * s, 0.25, i * 0.128 - 2.94, 0.041, 0.9, 0.041, slate);
    }
    box(0, 0.62, -3, 2.93, 0.66, 0.14, dark);
    box(0, -0.53, 0, 3, 0.61, 6, "414346");
    for (let j = 0; j < 17; j++) box(0, 0.013, 0.31 * j - 2.72, 2.8, 0.086, 0.21, slate);
    courses(0, -0.3, 0, 3, 0.42, 6, [slate, dark]);
  }
  function metalPaint() {
    return "32635b";
  }
  if (r === 2194) {
    for (let s of [1, -1]) box(2 * s, -0.51, 0, 0.56, 24, 0.66, red);
    for (let j = 0; j < 9; j++) beam([j % 2 ? 2 : -2, 2 * j, 0], [j % 2 ? -2 : 2, 2 * j + 2, 0], 0.123, slate);
    box(0, 16, 0, 14, 6, 1, red);
    box(0, 16.78, 0.54, 12, 4.54, 0.27, sky);
    for (let s of [1, -1]) beam([-7, 14, 0.01], [-4, 14 + s * 1.96, 0], 0.38, red);
    beam([-7, 14, 0.01], [6, 14, 0.01], 0.38, red);
    for (let j = 0; j < 5; j++) for (let k = 0; k < 61; k++) drum(-6.7 + k * 0.222, 0.58, 16 + j * 1.41, 0.14, 0.086, paper, N(4, 7, 17, 45));
  }
  if (r === 1365 && L) {
    for (let s of [-1, 1]) for (let i = 0; i < 48; i++) {
      let z = i * 0.123 - 2.91;
      for (let j = 0; j < 5; j++) drum(1.47 * s, z, 0.3 + j * 0.16, 0.118, 0.038, metalPaint(), N(4, 7, 13, 26));
    }
    for (let j = 0; j < 32 && room(); j++) box(1.43 + 0.02 * cos(j), 1.09, j * 0.18 - 2.91, 0.243, 0.23, 0.084, metalPaint());
  }
  if (r === 2194 && L > 1) for (let i = 0; i < 6; i++) for (let j = 0; j < 20; j++) {
    const x = -6 + i * 2.13;
    if (room()) beam([x, 17.17 + j * 0.152, 0.75], [x + 1.73, 17.17 + j * 0.152, 0.75], 0.037, paper);
    drum(x, 0.67, 16 + j * 0.27, 0.25, 0.064, sky, 17);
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
