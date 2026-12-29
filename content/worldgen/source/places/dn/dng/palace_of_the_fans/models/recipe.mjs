// Palace of the Fans — Ballpark with a diamond and a curved grandstand.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "palace_of_the_fans", "title": "Palace of the Fans", "anchor": [-84.53666667, 39.11694444], "heading": 0, "description": "Palace of the Fans — Ballpark with a diamond and a curved grandstand.", "estimates": ["Estimated play area, risers, structural supports, lighting, seating and colors. Outer edge and its bearing follow the principal field where available."], "sources": [{ "url": "https://qualla.com/a/palace-of-the-fans-wp", "license": "Qualla story overlay, textual facts", "facts": "For ten seasons the Cincinnati Reds played in a neoclassical ballpark of Corinthian columns, opera boxes and carriage stalls, a palace so grand its designers forgot to give the players dugouts." }], "camera": [0.41, 0.95], "historical": true, "appearance": { "kind": "historical", "currentWorldEligible": false, "representedDate": "1906-07-01", "validFrom": "1906-01-01", "validUntil": "1906-12-30" } };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "rank": 1927, "w": 141, "d": 139, "shape": 0.98, "height": 12, "pitch": [56, 54], "layoutType": "baseball", "colors": ["b69266", "c5b797", "c1c8ce"] };
function build(out, level) {
  const L = level, S = (a, b, c, d2) => [a, b, c, d2][L], tau = 2 * Math.PI, cos = Math.cos, sin = Math.sin;
  const shade = (color, f = 1) => rgb(color).map((v) => Math.min(1, v * f));
  function box(x, y, z, w2, h, d2, c, slot = "stone") {
    abox(out, slot, [x - w2 / 2, y, z - d2 / 2], [x + w2 / 2, y + h, z + d2 / 2], shade(c));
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
  function beam(p, q, r, c, slot = "stone") {
    const [dx, dy, dz] = q.map((v2, i) => v2 - p[i]), d2 = Math.hypot(dx, dy, dz);
    if (d2 < 1e-5) return;
    const a = Math.atan2(dz, dx), u = [-sin(a), 0, cos(a)], v = [dy * cos(a) / d2, -Math.hypot(dx, dz) / d2, dy * sin(a) / d2];
    const ring = (b) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, t]) => b.map((a2, i) => a2 + r * (s * u[i] + t * v[i])));
    const A = ring(p), B = ring(q);
    for (let i = 0; i < 4; i++) {
      let k = (i + 1) % 4;
      quad4(out, slot, A[i], A[k], B[k], B[i], rgb(c));
    }
    quad4(out, slot, ...A.reverse(), rgb(c));
    quad4(out, slot, ...B, rgb(c));
  }
  function hip(x, y, z, w2, h, d2, c, top = 0.54, over = 0.1) {
    const ring = (u, v, t) => [[-u, -v], [-u, v], [u, v], [u, -v]].map(([a, b]) => [a + x, t + y, b + z]);
    const A = ring(w2 / 2, d2 / 2, 0), B = ring(w2 / 2, d2 / 2, over), C = ring(w2 * top / 2, d2 * 0.09, h);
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
  const { rank, w, d, shape, height, pitch, layoutType, colors } = layout;
  const [seat, wall, steel] = colors;
  const R = w / 2, T = d / 2, n = S(18, 42, 97, 192);
  const rectangular = shape < 0.6, open = layoutType === "open", theatre = layoutType === "theater";
  const curve = (t) => Math.sign(t) * Math.pow(Math.abs(t), shape);
  function strip(a, b, c, f, g, h, y, z, paint, from = 0, to = 1, steps = n) {
    const at = (k, A, B, Y) => {
      const theta = tau * (from + (to - from) * k / steps);
      return [A * curve(cos(theta)), Y, B * curve(sin(theta))];
    };
    const ring = (k) => [at(k, a, b, c), at(k, f, g, h), at(k, f, g, h + y), at(k, a, b, c + z)];
    for (let i = 0; i < steps; i++) {
      const A = ring(i), B = ring(i + 1 === steps && to - from === 1 ? 0 : i + 1);
      for (let j = 0; j < 4; j++) {
        const m = (j + 1) % 4;
        quad4(out, "stone", A[j], A[m], B[m], B[j], shade(paint, j === 2 ? 1 : 0.79));
      }
      if (i === 0 && to - from < 1) quad4(out, "stone", ...A.slice().reverse(), rgb(wall));
      if (i === steps - 1 && to - from < 1) quad4(out, "stone", ...B, rgb(wall));
    }
  }
  const [px, pz] = pitch;
  if (rectangular) box(0, -0.87, 0, px * 2 + 0.7, 1.03, pz * 2 + 0.66, rank === 1395 ? "178182" : "4e854a");
  else profile(0, 0, [[-0.93, px + 0.43, pz + 0.43], [0.16, px + 0.42, pz + 0.44]], theatre ? "bc976e" : "689553", n);
  if (layoutType === "baseball") {
    box(-16, 0.135, -16, 32, 0.06, 36, "b7804f");
    box(-16, 0.18, -16, 26, 0.052, 30, "689553");
    for (let x of [-30, -2]) for (let z of [-30, -2]) box(x, 0.19, z, 1.15, 0.066, 1.15, "eee9cf");
  }
  if (rank === 1395) {
    for (let k = -10; k <= 10; k++) box(k * 4.57, 0.158, 0, 0.12, 0.06, 47, "efeeea");
    for (let u of [-1, 1]) {
      box(55 * u, 0.13, 0, 0.19, 5, 0.21, steel);
      box(55 * u, 4, 0, 0.2, 0.16, 6.4, "ecd537");
      for (let s of [-1, 1]) box(55 * u, 4, s * 3, 0.14, 4, 0.15, "ecd537");
    }
  } else if (L && rectangular) {
    for (let s of [-1, 1]) {
      box(0, 0.15, pz * s * 0.89, 1.84 * px, 0.061, 0.19, "f0eecc");
      box(px * s * 0.92, 0.15, 0, 0.2, 0.062, 1.78 * pz, "f0eecc");
      box(px * s * 0.92, 0.14, 0, 0.84, 2.54, 7.38, "eee9d9");
      for (let t of [-1, 1]) box(px * s * 0.81, 0.15, t * 16, px * 0.215, 0.069, 0.2, "ece6da");
      box(px * 0.704 * s, 0.15, 0, 0.24, 0.073, 32, "ece6da");
    }
    box(0, 0.15, 0, 0.22, 0.06, pz * 1.78, "ede6ca");
  }
  if ([1231,2495].includes(rank)) box(0, 0.15, 0, 22, 0.06, 3.44, "d3c691");
  const track = ["track", "dirt", "bank"].includes(layoutType);
  const X = track ? px + (R - px) * 0.55 : px, Z = track ? pz + (T - pz) * 0.55 : pz;
  if (track) {
    strip(px - 0.19, pz - 0.19, -0.39, X, Z, -0.39, rank === 642 ? 4.38 : 0.64, 0.62, rank === 642 ? "a09c96" : rank === 484 ? "ae6a39" : "bb613e");
    if (L) for (let k = 1; k < 6; k++) {
      const u = k / 6, a = px + (X - px) * u, b = pz + (Z - pz) * u;
      const floor = 0.23 + (rank === 642 ? 3.76 : 0.02) * u;
      strip(a, b, floor, a + 0.22, b + 0.22, floor, 0.038, 0.042, "efdecb");
    }
  }
  const banks = rank===1231? [[-.412,.412]] : theatre ? [[0.51, 0.99]] : open ? [[0.087, 0.418], [0.61, 0.88]] : layoutType === "baseball" ? [[0.44, 0.79]] : rank === 484 || rank === 642 ? [[0.13, 0.37]] : [[0, 1]];
  for (let [from, to] of banks) {
    const m = Math.max(6, Math.ceil(n * (to - from)));
    const count = S(3, 6, 12, 24);
    const section = (k) => {
      const t = tau * (from + (to - from) * k / m);
      const at = (f, y) => [(X - 0.28 + (R - X + 0.28) * f) * curve(cos(t)), y, (Z - 0.28 + (T - Z + 0.28) * f) * curve(sin(t))];
      const points = [at(0, -0.52), at(1, -0.52)];
      for (let j = count; j > 0; j--) {
        const y = 1.23 + (height - 1.23) * j / count;
        points.push(at(j / count, y), at((j - 1) / count, y));
      }
      return points;
    };
    for (let i = 0; i < m; i++) {
      const a = section(i), b = section(i === m - 1 && to - from === 1 ? 0 : i + 1);
      for (let j = 0; j < a.length; j++) {
        const k = (j + 1) % a.length;
        const color = j < 2 ? wall : L && j % 6 === 2 ? "c5bbb0" : seat;
        quad4(out, "stone", a[j], a[k], b[k], b[j], shade(color, j % 2 === 0 ? 1 : 0.79));
        if (to - from < 1 && j > 1) {
          if (i === 0) tri(out, "stone", a[1], a[k], a[j], rgb(wall));
          if (i === m - 1) tri(out, "stone", b[1], b[j], b[k], rgb(wall));
        }
      }
    }
    if (!theatre && rank !== 1395 && layoutType !== "baseball" && rank !== 642 && rank !== 484) {
      const cover = rank === 237 ? 0.3 : rank === 504 ? 0.72 : 0.84;
      const gap = height * 0.33;
      strip(R - (R - X) * cover, T - (T - Z) * cover, height + gap - 0.35, R + 0.62, T + 0.62, height + gap, 0.79, 0.53, steel, from, to, m);
      const trusses=Math.ceil(S(8, 18, 38, 64)*(to-from));
      for (let k=0;k<trusses;k++){
        const t=(from+(to-from)*(k+.5)/trusses)*tau;
        const x=curve(cos(t)),z=curve(sin(t))
        if(L>=2){
          const tx=(R-(R-X)*cover)*x,tz=(T-(T-Z)*cover)*z
          beam([R*x,height-1,T*z],[tx,height+gap-.22,tz],.31,steel)
          beam([R*x,height+gap+1.9,T*z],[tx,height+gap+.15,tz],.19,wall)
          box(R*x,height+gap+.12,T*z,.65,1.9,.65,steel)
        }
        box(R * curve(cos(t)), -0.56, T * curve(sin(t)), 0.96, height + gap + 0.64, 0.96, steel);
      }
    }
  }
  if (rank === 237) {
    box(R * 0.48, -0.6, T * 0.91, 5.05, 41, 5.12, wall);
    profile(R * 0.48, T * 0.91, [[39, 1.74], [42, 3.94], [43.57, 4.09]], "895941", S(8, 12, 24, 28));
  }
  if (!theatre && rank !== 1395 && rank !== 642 && layoutType !== "baseball") for (let s of [-1, 1]) for (let t of [-1, 1]) {
    const a = rectangular ? 0.95 : 0.71;
    box(R * s * a, 0.01, T * t * a, 0.79, height * 1.82, 0.78, steel);
    box(R * s * a, height * 1.81, T * t * a, 7.5, 3.32, 0.61, "f5ecce");
  }
  
 if(rank===1231){
   box(-R+9,0,0,6,16,33,"214433")
   hip(-R+9,15.8,0,7.6,2.35,35,"484739")
   if(L){
     box(-R+7,0,0,1.6,21,6,"23432d")
     for(let j=0;j<6;j++)box(-R+12.09,2+j*2.13,0,.39,.15,30,"eeeade")
     for(let k=-4;k<=4;k++)box(-R+12.23,1.78,k*3.72,.21,12,.11,"e5e3db")
     if(L>1)for(let i=0;i<6;i++)for(let j=-11;j<12;j++)box(-R+12.08,2.43+i*2.13,j*1.24,.27,.82,.42,"d4d2c0")
   }
 }
  if (rank === 1927) for (let i = 0; i < 14; i++) {
    const a = (0.445 + 0.34 * i / 13) * tau;
    if (room(12)) box(R * cos(a), -0.2, T * sin(a), 1.05, height + 3, 1.05, "e7dab9");
  }
  if (theatre) box(0, 0.16, 1, px * 1.92, 0.47, pz * 0.83, "c5b193");
  if(L>=2&&layoutType==="baseball"){
 for(const k of [-1,1]){
  box(k*29,.14,-21,.28,16,.28,steel)
  box(k*29,15.65,-21,5.1,2.36,.27,wall)
 }
}
if(L===3 && (theatre||layoutType==="baseball")){
 for(const [start,end] of banks)for(let j=1;j<25;j++){
  let t=tau*(start+(end-start)*j/25)
  box(R*curve(cos(t)),0,T*curve(sin(t)),.34,height+1.22,.35,wall)
 }
}
const available=Math.floor((cap-used)/12)
const share=banks.reduce((sum,[a,b])=>sum+b-a,0)
if (L >= 1) for (let j = 0; j < countFix(); j++) {
    let f = j / countFix();
    const seats = Math.ceil(Math.min((w+d)*(1.2+f),available*(.9+.4*f)/countFix()/share));
    for (let i = 0; i < seats && room(); i++) {
      let t = tau * (i + 0.5) / seats;
      if (!banks.some(([from, to]) => t >= from * tau && t < to * tau)) continue;
      if (i % 13 === 0) continue;
      const x = (X - 0.28 + (R - X + 0.28) * (f + 0.41 / countFix())) * curve(cos(t)), z = (Z - 0.28 + (T - Z + 0.28) * (f + 0.41 / countFix())) * curve(sin(t));
      const y = 1.216 + (height - 1.23) * (f + 1 / countFix());
      box(x, y, z, theatre ? 0.48 : 0.54, theatre ? 0.14 : 0.56, 0.46, i % 5 === 0 ? wall : seat);
    }
  }
  function countFix() {
    return S(3, 6, 12, 24);
  }
  for (let j = 0; j < 6; j++) for (let [a, b] of banks) for (let i = 0; i < n && room(); i++) {
    const paint = j % 2 ? seat : wall;
    const pt = (k) => [R * curve(cos(k * tau)), height * (0.21 + j * 0.11), T * curve(sin(k * tau))];
    beam(pt(a + i * (b - a) / n), pt(a + (i + 1) * (b - a) / n), 0.098, paint);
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
