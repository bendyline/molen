// Ski jump museum at the base of a sloping steel launch ramp with twin edge girders.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "holmenkollen_ski_museum", "title": "Holmenkollen Ski Museum", "anchor": [10.6666136, 59.96460647], "heading": 0, "description": "Ski jump museum at the base of a sloping steel launch ramp with twin edge girders.", "estimates": ["Selected exterior, section or symbolic exhibit. Original geometric study with estimated dimensions, colors, headings and details. "], "sources": [{ "url": "https://qualla.com/a/holmenkollen-ski-museum-wp", "license": "Qualla story overlay, textual facts", "facts": "The world's oldest ski museum sits beneath one of Norway's most iconic ski jumps, housing four millennia of skiing history from Stone Age rock carvings to polar expedition gear." }, { "url": "https://www.openstreetmap.org/node/6593517789", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Mapped position of Skimuseet." }] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "r": 1574 };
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
  if (r === 1291) {
    for (let i = -2; i <= 2; i++) box(i * 29, -1, 0, 4.2, 8, 22, steel);
    box(0, 6, 0, 201, 16, 29, sky);
    box(0, 22, 0, 202, 0.7, 29.7, steel);
    const n = N(10, 23, 39, 50);
    for (let k = 0; k < n; k++) for (let s of [1, -1]) beam([-100 + k * 200 / n, k % 2 ? 6 : 22, s * 14.6], [-100 + (k + 1) * 200 / n, k % 2 ? 22 : 6, s * 14.6], 0.22, paper);
    grids(0, 0, 6, 200, 16, 29, N(6, 36, 113, 204), S(1, 2, 4, 9), "446777");
    courses(0, 6, 0, 201, 16, 29, ["4a7589", "648290", "537689"]);
  }
  if (r === 1363 || r === 2382 || r === 2103) {
    const w = r === 1363 ? 158 : r === 2382 ? 114 : 103, d = r === 1363 ? 77 : 46, h = r === 1363 ? 14 : r === 2382 ? 31 : 21;
    const n = N(17, 64, 190, 450), color = r === 1363 ? leaf : r === 2382 ? "508477" : steel;
    for (let j = 0; j < n; j++) {
      const t = j / n, z = d * (r === 2382 ? 1 - 0.4 * t : 1), y = 1.2 + h * (r === 2382 ? t * t : t);
      box((t - 0.5 + 0.5 / n) * w, -0.45, 0, w / n + 2e-3, y + 0.43, z, r === 1363 ? slate : color);
      box((t - 0.5 + 0.5 / n) * w, y - 0.09, 0, w / n + 0.013, 0.25, z + 0.67, j % 4 ? color : r === 1363 ? "768446" : r === 2382 ? "618f7c" : "8b969e");
    }
    if (r === 1363 || r === 2382) {
      for (let i = 0; i < 120; i++) for (let side of [-1, 1]) if (room()) {
        let t = i / 120, y = 1.2 + h * (r === 2382 ? t * t : t), z = d * 0.5 * (r === 2382 ? 1 - 0.4 * t : 1);
        box((t - 0.5) * w, 0.28, z * side, 0.143, y - 0.31, 0.51, steel);
      }
    }
    for (let j = 0; j < n; j++) for (let k = 0; k < 10 && room(); k++) {
      let t = j / n, y = 1.2 + h * (r === 2382 ? t * t : t), z = d * (r === 2382 ? 1 - 0.4 * t : 1);
      box((t - 0.5 + 0.5 / n) * w, y + 0.156, (k - 4.5) * z / 10, w / n * 0.967, 0.035, z * 0.098, r === 1363 ? ["677c48", "637b4b", "738251"][(k + 3 * j) % 3] : r === 2382 ? "699589" : "838771");
    }
  }
  if (r === 1574) {
    box(0, -1, 0, 42, 9, 17, slate);
    grids(0, 0, 0, 42, 8, 17, N(6, 16, 26, 34), 1);
    const pt = (t, s) => [71 * t - 31, 10 + 42 * t * t, 6 * s];
    for (let s of [-1, 1]) for (let i = 0; i < N(10, 31, 44, 78); i++) {
      let a = i / N(10, 31, 44, 78), b = (i + 1) / N(10, 31, 44, 78);
      beam(pt(a,s),pt(b,s),.72,steel);if(L>=2&&room(24)){const rail=t=>{const [x,y,z]=pt(t,s);return [x,y+1.168,z]};beam(rail(a),rail(b),.087,steel);if(i%2===0)beam(pt(a,s),rail(a),.098,steel)}
      beam(pt(a, s), pt(a, -s * 0.03), 0.62, "abc2c9");
    }
    for (let i = 0; i < 7; i++) for (let s of [1, -1]) beam([13, 0, s * 5], pt(0.4 + i * 0.1, s), 0.5, steel);
    for (let s of [-1, 1]) for (let j = 0; j < N(3,11,24,47) && room(); j++) {
      let t=j/N(3,11,24,47),p=pt(.42+.58*t,s)
 beam([13,.2,s*5.7],p,.3,j%2?"84969d":steel)
 if(L)for(let k=1;k<N(1,5,17,47)&&room();k++){
 const u=k/N(1,5,17,47),z=s*(5.7+.3*u)
 const a=pt(.42+.58*(j+1)/N(3,11,24,47),s)
 beam([13+(p[0]-13)*u,u*p[1],z],[13+(a[0]-13)*u,u*a[1],z],.095,"84969d")
 }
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
