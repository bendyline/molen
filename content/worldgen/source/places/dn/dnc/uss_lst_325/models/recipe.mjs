// Landing ship with bow ramp, aft island, ventilators and an open vehicle deck.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "uss_lst_325", "title": "USS LST-325", "anchor": [-87.58025423, 37.97275324], "heading": 36.552, "description": "Landing ship with bow ramp, aft island, ventilators and an open vehicle deck.", "estimates": ["Selected exterior, section or symbolic exhibit. Original geometric study with estimated dimensions, colors, headings and details. "], "sources": [{ "url": "https://qualla.com/a/uss-lst-325-wp", "license": "Qualla story overlay, textual facts", "facts": "A veteran of Sicily, Omaha Beach and, by her published history, Salerno that served two navies and crossed the Atlantic again in 2000–2001, LST-325 now rests in Evansville as a memorial to the ships the city built by the hundred." }, { "url": "https://www.openstreetmap.org/way/173679864", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 101 × 16 metres." }], "elevation": 0 };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "r": 1659 };
function build(out, level) {
  const L = level, S = (a, b, c, d2) => [a, b, c, d2][L], tau = 2 * Math.PI, cos = Math.cos, sin = Math.sin;
  const shade = (color, f = 1) => rgb(color).map((v) => Math.min(1, v * f));
  function box(x, y, z, w2, h2, d2, c, slot = "stone") {
    abox(out, slot, [x - w2 / 2, y, z - d2 / 2], [x + w2 / 2, y + h2, z + d2 / 2], shade(c));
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
  function rock(x, y, z, a, h2, b, c, n = S(5, 8, 11, 16), j = 0.14) {
    profile(x, z, [[y, a * 0.92, b * 0.87], [y + 0.52 * h2, a, b], [y + 0.86 * h2, a * 0.79, b * 0.8, a * 0.07], [y + h2, a * 0.42, b * 0.36]], c, n, j);
  }
  function beam(p, q, r2, c, slot = "stone") {
    const [dx, dy, dz] = q.map((v2, i) => v2 - p[i]), d2 = Math.hypot(dx, dy, dz);
    if (d2 < 1e-5) return;
    const a = Math.atan2(dz, dx), u = [-sin(a), 0, cos(a)], v = [dy * cos(a) / d2, -Math.hypot(dx, dz) / d2, dy * sin(a) / d2];
    const ring = (b) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, t]) => b.map((a2, i) => a2 + r2 * (s * u[i] + t * v[i])));
    const A = ring(p), B = ring(q);
    for (let i = 0; i < 4; i++) {
      let k = (i + 1) % 4;
      quad4(out, slot, A[i], A[k], B[k], B[i], rgb(c));
    }
    quad4(out, slot, ...A.reverse(), rgb(c));
    quad4(out, slot, ...B, rgb(c));
  }
  function hip(x, y, z, w2, h2, d2, c, top = 0.54, over = 0.1) {
    const ring = (u, v, t) => [[-u, -v], [-u, v], [u, v], [u, -v]].map(([a, b]) => [a + x, t + y, b + z]);
    const A = ring(w2 / 2, d2 / 2, 0), B = ring(w2 / 2, d2 / 2, over), C = ring(w2 * top / 2, d2 * 0.09, h2);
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
  const N = (a, b, c, d2) => Math.max(3, Math.floor(S(a, b, c, d2) * Math.pow(0.76, step)));
  const paper = "f1e1c0", gold = "d6a349", bronze = "b87534", slate = "394556", sky = "608697", red = "994937", leaf = "617347", wood = "826149", sand = "bc9871", dark = "253240", steel = "a6afb3";
  function ell(x, y, z, a, h2, b, c, q = 1) {
    let n = N(5, 11, 24, 46), v = N(3, 6, 13, 28);
    while (!room(2 * n * (v + 1)) && n > 4) {
      n--;
      v = Math.max(3, v - 1);
    }
    ;
    if (!room(2 * n * (v + 1))) return;
    profile(x, z, Array.from({ length: v + 1 }, (_, i) => {
      const t = (i / v - 0.5) * 3.104;
      return [y + h2 * sin(t), a * cos(t), b * cos(t)];
    }), c, n, q === 1 ? 0 : 0.047);
  }
  function drum(x, z, y, h2, a, c, n = N(7, 15, 35, 71), b = a) {
    if (room(n * 4 - 4)) profile(x, z, [[y, a, b], [y + h2, a, b]], c, n);
  }
  function arc(x, y, z, a, h2, c, w2, m = N(8, 21, 47, 87), u = 0, v = 1) {
    for (let j = 0; j < m && room(); j++) {
      const pt = (i) => [x + a * cos(tau * (u + (v - u) * i / m)), y + h2 * sin(tau * (u + (v - u) * i / m)), z];
      beam(pt(j), pt(j + 1), w2, c);
    }
  }
  function grids(x, z, y, w2, h2, d2, cols, rows, c = sky) {
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) for (let s of [1, -1]) if (room()) {
      box(x + w2 * ((i + 0.5) / cols - 0.5), y + (j + 0.22) * h2 / rows, z + d2 * s * 0.5, w2 * 0.73 / cols, h2 * 0.62 / rows, 0.15, c);
    }
  }
  function courses(x, y, z, w2, h2, d2, c) {
    const run = Math.max(0.2, Math.sqrt(4 * (w2 + d2) * h2 / Math.max(6, (cap - used) / 12)));
    const rows = Math.max(2, Math.floor(h2 * 2 / run));
    for (let k = 0; k < rows; k++) for (let side = 0; side < 2; side++) {
      let a = side ? d2 : w2, n = Math.max(2, Math.ceil(a / run));
      for (let i = 0; i < n && room(); i++) for (let s of [-1, 1]) if (room()) {
        let u = a * ((i + 0.5) / n - 0.5), l = a * 0.982 / n;
        box(x + (side ? w2 * s * 0.5 : u), y + (k + 0.02) * h2 / rows, z + (side ? u : d2 * s * 0.5), side ? 0.052 : l, h2 * 0.942 / rows, side ? l : 0.052, c[(k * 17 + i * 11) % c.length]);
      }
    }
  }
  function colonnade(a, b, y, h2, rad, n, c, twist = 0) {
    for (let j = 0; j < n && room(); j++) {
      const t = tau * j / n + twist;
      beam([a * cos(t), y, b * sin(t)], [a * cos(t), y + h2, b * sin(t)], rad, c);
    }
  }
  const big = r === 1840, w = big ? 268 : 98, d = big ? 32 : 15, h = big ? 9 : 5;
  profile(0, 0, [[-3, w * 0.45, d * 0.41], [0.4, w * 0.47, d * 0.48], [h, w * 0.5, d * 0.52], [h + 0.21, w * 0.5, d * 0.52]], ["853e36", "444e59", "8a918e"], N(14, 33, 68, 140));
  if(L>1){const pt=(i,y)=>[w*.497*cos(tau*i/45),y,d*.51*sin(tau*i/45)];for(let i=0;i<45&&room(24);i++){beam(pt(i,h+.117),pt(i,h+.929),.056,steel);beam(pt(i,h+.929),pt(i+1,h+.929),.056,paper)}}
  const center = big ? 0 : -0.27 * w;
  for (let i = 0; i < 4; i++) box(center, h + 0.21 + i * 3.3, 0, w * (0.24 - 0.035 * i), 3.35, d * (0.64 - 0.08 * i), steel);
  for (let i = 0; i < 2; i++) drum(center + (i - 0.5) * 0.14 * w, 0, h + 7, 10, d * 0.123, slate);
  beam([center, h + 11, 0], [center, h + 26, 0], 0.39, slate);
  if (big) for (let [x, y] of [[69, 0], [43, 5], [-69, 0]]) {
    drum(x, 0, h, 4 + y, 6.1, steel);
    box(x, h + 3.91 + y, 0, 13, 4, 11, "7e8587");
    for (let i = -1; i <= 1; i++) beam([x, h + 6 + y, 2.74 * i], [x + Math.sign(x) * 21, h + 9 + y, i * 2.74], 0.56, slate);
  }
  if (!big) box(40, 0, 0, 9, 6, 8, steel);

  if (!big){
    // Davits, vehicle staging lines, forecastle and lifelines.
    for(let side of [-1,1]){
      box(11,h+.19,side*2.4,54,.09,.15,paper)
      box(37,h+.13,side*3.83,13,.95,.24,slate)
      for(let x of [-12,23]){
        box(x,h,side*5.6,.34,5.86,.34,steel)
        beam([x,h+5.7,side*5.6],[x+6,h+4.92,side*4.42],.14,steel)
        beam([x,h+5.65,side*5.6],[x+9,h+1,side*4.08],.05,dark)
        if(L>=2)profile(x+3,side*4.53,[[h+1.08,2.58,.54],[h+2.26,3.09,1],[h+2.6,2.74,.84]],["656e77",steel],N(6,8,14,26))
      }
      if(L>1)for(let j=0;j<16;j++)box(-16+j*3.24,h+.2,side*2.85,.28,.13,.35,paper)
    }
    if(L)for(let x of [-6,10]){
      box(x,h+.18,0,10,.21,4,"6c7478")
      if(L>1)for(let k=0;k<14;k++)box(x-4.75+k*.73,h+.37,0,.12,.091,4,steel)
    }
    if(L>1)for(let side of [-1,1])for(let j=0;j<6;j++){
      const x=-25+j*9
      drum(x,side*4.51,h+.17,.94,.31,slate)
      drum(x,side*4.51,h+1.04,.24,.45,steel)
    }
  }
  if(big){
    // Stepped command tower, platforms, ventilators and rigging.
    for(let x of [-15,14]){
      box(x,h+13,0,7.61,9,6.91,"7c8993")
      box(x,h+21,0,9.4,1.34,8.26,steel)
      beam([x,h+22,0],[x,h+35,0],.28,slate)
      for(let sign of [-1,1]){
        beam([x,h+33,0],[x+sign*26,h+9,sign*6],.09,slate)
        beam([x,h+28,0],[x,h+28,sign*7],.21,steel)
      }
      if(L>=2){
       grids(x,0,h+17,7.6,2.7,6.96,8,1,dark)
       drum(x,0,h+24,2,2.49,steel)
       for(let i=-7;i<=7;i++)box(x,h+28,i*.97,.16,3.84,.16,slate)
      }
    }
    if(L)for(let sign of [-1,1])for(let x of [-49,-30,6,29,52]){
      const z=sign*(Math.abs(x)>35?9:11)
      if(room(60)){
        drum(x,z,h+.09,2.1,2.5,slate,9)
        box(x,h+1.99,z,4.82,3.27,4.34,steel)
        if(L>=2)for(let dx of [-1,1])beam([x+dx,h+4.3,z],[x+dx,h+6.8,z+sign*5.98],.18,slate)
      }
    }
    if(L>=2)for(let side of [-1,1])for(let k=0;k<20;k++){
      const x=-93+k*9.86,z=side*11
      drum(x,z,h+.2,1.45,.55,steel)
      drum(x,z,h+1.61,.38,.9,slate)
    }
    if(L===3)for(let k=-30;k<=30;k++){
      let z=k*.415
      box(0,h+.19,z,.97*w*Math.sqrt(1-(z/(d*.52))**2),.069,.081,"997e65")
    }
  }
  for(let i=1;i<=4;i++){
    const x=center,y=h+14.8+i*2.34
    box(x,y,0,.29,.21,d*.31,steel)
    if(L>1)for(let sign of [-1,1])beam([x,y,sign*.15*d],[x,h+25,0],.049,slate)
  }
  for (let i = 0; i < 4 && L; i++) grids(center, 0, h + 0.2 + i * 3.3, w * (0.24 - 0.035 * i), 3.29, d * (0.64 - 0.08 * i), N(3, 6, 13, 28), 1, dark);
  for (let j = 0; j < 3; j++) {
    const m = N(5, 24, 105, 246);
    const P = (k, y) => [w * 0.494 * cos(tau * k / m), h + y, d * 0.513 * sin(tau * k / m)];
    for (let k = 0; k < m && room(24); k++) {
      if (j===0) beam(P(k, 0.01), P(k, 1.32), 0.066, steel);
      beam(P(k, 0.38 + j * 0.45), P(k + 1, 0.38 + j * 0.45), 0.063, steel);
    }
  }
  for (let s = 0; s < 5 && L; s++) for (let k = 0; k < 185 && room(); k++) {
    const q = (i) => [w * (0.47 + 0.03 * (s + 0.7) / 5) * cos(i * tau / 185), h * (s + 0.65) / 5, d * (0.48 + 0.04 * (s + 0.7) / 5) * sin(i * tau / 185)];
    beam(q(k), q(k + 1), 0.075, slate);
  }
  if (L === 3) {
    for (let j = 0; j < 16; j++) for (let k = 0; k < 190 && room(); k++) {
      let f = j / 16, R = w * (0.47 + 0.03 * f), T = d * (0.48 + 0.04 * f);
      const pp = (t) => [R * cos(t), f * h + 0.56, T * sin(t)];
      beam(pp(tau * k / 190), pp(tau * (k + 0.82) / 190), 0.044, steel);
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
