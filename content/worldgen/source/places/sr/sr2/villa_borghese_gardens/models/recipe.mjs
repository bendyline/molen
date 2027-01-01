// The timber Globe replica inside the gardens with concentric seating tiers.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "villa_borghese_gardens", "title": "Villa Borghese Gardens", "anchor": [12.48561403, 41.91448917], "heading": 45, "description": "The timber Globe replica inside the gardens with concentric seating tiers.", "estimates": ["Selected exterior, section or symbolic exhibit. Original geometric study with estimated dimensions, colors, headings and details. "], "sources": [{ "url": "https://qualla.com/a/villa-borghese-gardens-wp", "license": "Qualla story overlay, textual facts", "facts": "Rome's third-largest public park began as a cardinal's party villa in 1605, holds six museums, a Shakespeare replica theater, and a colony of Mediterranean snails accidentally shipped to England on a stolen balustrade." }, { "url": "https://www.openstreetmap.org/relation/1017419", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 45 × 35 metres." }], "footprint": [44.5477272147525, 35.35533905932738], "camera": [0.45, 1.21] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "r": 2456 };
function build(out, level) {
  const L = level, S = (a, b, c, d) => [a, b, c, d][L], tau = 2 * Math.PI, cos = Math.cos, sin = Math.sin;
  const shade = (color, f = 1) => rgb(color).map((v) => Math.min(1, v * f));
  function box(x, y, z, w, h2, d, c, slot = "stone") {
    abox(out, slot, [x - w / 2, y, z - d / 2], [x + w / 2, y + h2, z + d / 2], shade(c));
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
  function rock(x, y, z, a, h2, b, c, n2 = S(5, 8, 11, 16), j = 0.14) {
    profile(x, z, [[y, a * 0.92, b * 0.87], [y + 0.52 * h2, a, b], [y + 0.86 * h2, a * 0.79, b * 0.8, a * 0.07], [y + h2, a * 0.42, b * 0.36]], c, n2, j);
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
  function hip(x, y, z, w, h2, d, c, top = 0.54, over = 0.1) {
    const ring = (u, v, t) => [[-u, -v], [-u, v], [u, v], [u, -v]].map(([a, b]) => [a + x, t + y, b + z]);
    const A = ring(w / 2, d / 2, 0), B = ring(w / 2, d / 2, over), C = ring(w * top / 2, d * 0.09, h2);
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
  function ell(x, y, z, a, h2, b, c, q = 1) {
    let n2 = N(5, 11, 24, 46), v = N(3, 6, 13, 28);
    while (!room(2 * n2 * (v + 1)) && n2 > 4) {
      n2--;
      v = Math.max(3, v - 1);
    }
    ;
    if (!room(2 * n2 * (v + 1))) return;
    profile(x, z, Array.from({ length: v + 1 }, (_, i) => {
      const t = (i / v - 0.5) * 3.104;
      return [y + h2 * sin(t), a * cos(t), b * cos(t)];
    }), c, n2, q === 1 ? 0 : 0.047);
  }
  function drum(x, z, y, h2, a, c, n2 = N(7, 15, 35, 71), b = a) {
    if (room(n2 * 4 - 4)) profile(x, z, [[y, a, b], [y + h2, a, b]], c, n2);
  }
  function arc(x, y, z, a, h2, c, w, m = N(8, 21, 47, 87), u = 0, v = 1) {
    for (let j = 0; j < m && room(); j++) {
      const pt = (i) => [x + a * cos(tau * (u + (v - u) * i / m)), y + h2 * sin(tau * (u + (v - u) * i / m)), z];
      beam(pt(j), pt(j + 1), w, c);
    }
  }
  function grids(x, z, y, w, h2, d, cols, rows, c = sky) {
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) for (let s of [1, -1]) if (room()) {
      box(x + w * ((i + 0.5) / cols - 0.5), y + (j + 0.22) * h2 / rows, z + d * s * 0.5, w * 0.73 / cols, h2 * 0.62 / rows, 0.15, c);
    }
  }
  function courses(x, y, z, w, h2, d, c) {
    const run = Math.max(0.2, Math.sqrt(4 * (w + d) * h2 / Math.max(6, (cap - used) / 12)));
    const rows = Math.max(2, Math.floor(h2 * 2 / run));
    for (let k = 0; k < rows; k++) for (let side = 0; side < 2; side++) {
      let a = side ? d : w, n2 = Math.max(2, Math.ceil(a / run));
      for (let i = 0; i < n2 && room(); i++) for (let s of [-1, 1]) if (room()) {
        let u = a * ((i + 0.5) / n2 - 0.5), l = a * 0.982 / n2;
        box(x + (side ? w * s * 0.5 : u), y + (k + 0.02) * h2 / rows, z + (side ? u : d * s * 0.5), side ? 0.052 : l, h2 * 0.942 / rows, side ? l : 0.052, c[(k * 17 + i * 11) % c.length]);
      }
    }
  }
  function colonnade(a, b, y, h2, rad, n2, c, twist = 0) {
    for (let j = 0; j < n2 && room(); j++) {
      const t = tau * j / n2 + twist;
      beam([a * cos(t), y, b * sin(t)], [a * cos(t), y + h2, b * sin(t)], rad, c);
    }
  }
  const spiral = r === 2088, R = spiral ? 11 : r === 2456 ? 17.72 : 19, h = spiral ? 9 : r === 2456 ? 13 : 12;
  const n = N(9, 29, 77, 186);
  const P = (i, f, y) => {
    let a = tau * i / n, m = R * f * (spiral ? 0.23 + 0.77 * i / n : 1);
    return [m * cos(a), y * (spiral ? 1.31 - 0.81 * i / n : 1), m * sin(a)];
  };
  for (let i = 0; i < n; i++) {
    let p = P(i, 1, -0.7), q = P(i + 1, 1, -0.7), a = P(i, 1, h), b = P(i + 1, 1, h);
    let c = P(i, 0.593, h), e = P(i + 1, 0.593, h), j = P(i, 0.593, -0.7), k = P(i + 1, 0.593, -0.7);
    const col = rgb(spiral ? sand : r === 2456 ? wood : "c69867");
    quad4(out, "stone", p, a, b, q, col);
    quad4(out, "stone", k, e, c, j, col);
    quad4(out, "roof", a, c, e, b, rgb(spiral ? slate : red));
    quad4(out, "stone", q, k, j, p, col);
    beam(a, b, 0.21, paper);
    if (L) beam(c, e, 0.22, wood);
    if (spiral && i % 4 === 0) beam([0, 12, 0], a, 0.062, dark);
    if (!spiral && L) for (let j2 = 1; j2 <= 3; j2++) beam(P(i, 1.02, j2 * 3.5), P(i + 1, 1.02, j2 * 3.5), 0.27, red);
  }

 if(L){
  box(0,0,R*.325,R*.83,1.27,R*.594,wood)
  hip(0,h*.66,R*.348,R*.92,R*.19,R*.548,red)
  for(let x of [-R*.37,R*.37])box(x,1.21,R*.126,.66,h*.66,.66,paper)
  for(let j=1;j<=3;j++)for(let i=0;i<n&&room(24);i++){
    beam(P(i,.589,j*3.5),P(i+1,.589,j*3.5),.36,wood)
    beam(P(i,.585,j*3.5-1.52),P(i+1,.585,j*3.5-1.52),.72,dark)
  }
  for(let i=0;i<24&&room(24);i++){
    beam(P(i*n/24,.557,0),P(i*n/24,.557,h),.25,wood)
    beam(P(i*n/24,.557,h),P(i*n/24,1,h),.16,wood)
  }
 }
 if (spiral) drum(0, 0, -1, 13, 0.23, slate);
  for (let i = 0; i < n && room(12); i++) beam(P(i, 1, -0.17), P(i, 1, h), 0.13, wood);
  for (let j = 0; j < 26; j++) for (let k = 0; k < n && room(); k++) {
    const y = h * (j + 0.5) / 26;
    beam(P(k, 1, y), P(k + 0.96, 1, y), 0.18, !spiral && j % 7 < 3 && k % 5 < 2 ? dark : wood);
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
