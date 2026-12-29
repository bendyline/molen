// Cave of the Apocalypse — 2-level study with arch, belfry.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "cave_of_the_apocalypse", "title": "Cave of the Apocalypse", "anchor": [26.54482158, 37.31448763], "heading": -81.87, "description": "Cave of the Apocalypse — 2-level study with arch, belfry.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 7 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/cave-of-the-apocalypse-wp", "license": "Qualla story overlay, textual facts", "facts": "A grotto on the slopes of Patmos where, by Christian tradition, John of Patmos received the visions recorded in the Book of Revelation, now one of Christianity's most sacred sites." }, { "url": "https://www.openstreetmap.org/way/504766324", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 36 × 34 metres." }], "footprint": [36.062, 34.224] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "rank": 705, "rings": [[[-3.182, -17.112], [18.031, -17.112], [16.334, -7.778], [12.799, 2.828], [-2.333, 17.112], [-13.789, 14.708], [-18.031, -7.92]]], "faces": [5, 6, 0, 5, 0, 1, 5, 1, 2, 5, 2, 3, 5, 3, 4], "w": 36.062, "d": 34.224, "h": 7, "floors": 2, "pitch": 0, "bays": 3.56, "features": ["arch", "belfry"], "palette": ["f4f0eb", "66605e", "9b4d46", "374753", "f6f0db"] };
function build(out, level) {
  const L = level, S = (a, b, c, d2) => [a, b, c, d2][L], tau = 2 * Math.PI, cos = Math.cos, sin = Math.sin;
  const shade = (color, f = 1) => rgb(color).map((v) => Math.min(1, v * f));
  function box(x, y, z, w2, h2, d2, c, slot = "stone") {
    abox(out, slot, [x - w2 / 2, y, z - d2 / 2], [x + w2 / 2, y + h2, z + d2 / 2], shade(c));
  }
  function profile(x, z, bands, c, n = 8, jitter = 0, slot = "stone", phase = 0) {
    const rings2 = bands.map(([y, a, b = a, u = 0, v = 0], j) => Array.from({ length: n }, (_, i) => {
      const t = phase + tau * i / n, k = 1 + jitter * (0.6 * sin(3 * t + x) + 0.3 * cos(5 * t - z) + 0.1 * cos(j + t * 2));
      return [x + u + a * k * cos(t), y, z + v + b * k * sin(t)];
    }));
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      for (let j = 1; j < rings2.length; j++) {
        const a = rings2[j - 1], b = rings2[j], v = shade(Array.isArray(c) ? c[(j - 1) % c.length] : c, 1 + jitter * cos(3 * i));
        tri(out, slot, a[i], b[i], b[k], v);
        tri(out, slot, a[i], b[k], a[k], v);
      }
      if (i > 0 && i < n - 1) {
        const a = rings2[0], b = rings2.at(-1);
        tri(out, slot, a[0], a[i], a[k], shade(Array.isArray(c) ? c[0] : c));
        tri(out, slot, b[0], b[k], b[i], shade(Array.isArray(c) ? c[(rings2.length - 2) % c.length] : c));
      }
    }
  }
  function rock(x, y, z, a, h2, b, c, n = S(5, 8, 11, 16), j = 0.14) {
    profile(x, z, [[y, a * 0.92, b * 0.87], [y + 0.52 * h2, a, b], [y + 0.86 * h2, a * 0.79, b * 0.8, a * 0.07], [y + h2, a * 0.42, b * 0.36]], c, n, j);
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
  function hip(x, y, z, w2, h2, d2, c, top2 = 0.54, over = 0.1) {
    const ring = (u, v, t) => [[-u, -v], [-u, v], [u, v], [u, -v]].map(([a, b]) => [a + x, t + y, b + z]);
    const A = ring(w2 / 2, d2 / 2, 0), B = ring(w2 / 2, d2 / 2, over), C = ring(w2 * top2 / 2, d2 * 0.09, h2);
    for (let i = 0; i < 4; i++) {
      let j = (i + 1) % 4;
      quad4(out, "roof", A[i], A[j], B[j], B[i], shade(c, 0.79));
      quad4(out, "roof", B[i], B[j], C[j], C[i], rgb(c));
    }
    quad4(out, "roof", ...A.reverse(), rgb(c));
    quad4(out, "roof", ...C, rgb(c));
  }
  const { rings, faces, w, d, h, floors, features, palette, pitch, bays } = layout;
  const [body, roof, accent, glass, trim] = palette;
  const pts = rings.flat();
  function mass(lo, hi, colour, slot = "stone") {
    const at = (i2, t) => [pts[i2][0], t, pts[i2][1]];
    for (let i2 = 0; i2 < faces.length; i2 += 3) {
      const [a, b, c] = faces.slice(i2, i2 + 3);
      tri(out, slot, at(a, hi), at(c, hi), at(b, hi), rgb(colour));
      tri(out, slot, at(a, lo), at(b, lo), at(c, lo), shade(colour, 0.78));
    }
    let i = 0;
    for (let ring of rings) {
      const start = i;
      for (let k = 0; k < ring.length; k++, i++) {
        const j = k + 1 === ring.length ? start : i + 1;
        quad4(out, slot, at(i, lo), at(i, hi), at(j, hi), at(j, lo), rgb(colour));
      }
    }
  }
  const has = (s) => features.includes(s);
  const base = Math.min(0.12 * h, 0.87), edge = Math.min(w, d), unit = h / floors;
  const eave = Math.min(0.4, unit * 0.11);
  const linked = has("ribbon") || has("glass") || has("office");
  const hasPitch = pitch > 0;
  const flat = !hasPitch && !has("round");
  mass(-Math.max(0.69, h * 0.062), h, body);
  if (pts.length > 0) {
    mass(h, h + eave, roof, "roof");
  }
  const links = [];
  for (const ring of rings) for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i], [u, v] = ring[(i + 1) % ring.length], length = Math.hypot(u - x, v - z);
    if (length < 1.4) continue;
    const dx = (u - x) / length, dz = (v - z) / length;
    links.push({ x, z, length, dx, dz });
  }
  links.sort((a, b) => b.length - a.length);
  const front = links.filter((x) => x.dx < -0.61).sort((a, b) => b.length + 2 * b.z - a.length - 2 * a.z)[0] || links[0];
  function panel(link, k, y, width, height, deep, offset, c, slot = "trim") {
    const { x, z, dx, dz } = link;
    const p = (u, v, l) => [x + (k + u) * dx + (offset + l) * dz, y + v, z + (k + u) * dz - (offset + l) * dx];
    const a = width * 0.5, P = [p(-a, 0, 0), p(a, 0, 0), p(a, 0, deep), p(-a, 0, deep)];
    const Q = P.map(([x2, y2, z2]) => [x2, y2 + height, z2]);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad4(out, slot, P[i], P[j], Q[j], Q[i], rgb(c));
    }
    quad4(out, slot, ...Q, rgb(c));
    quad4(out, slot, ...P.reverse(), rgb(c));
  }
  // Patmos. Most of the white perimeter is unperforated.
  for(const side of links){
    const W=side.length
    panel(side,W/2,h-.2,W,.79,.47,-.38,'f9f5ed')
    if(L)panel(side,W/2,h+.58,W,.12,.55,-.42,'efe8dd')
    if(side===front||W<5)continue
    for(let k=0;k<Math.floor(W/5);k++){
      const center=(k+.5)*W/Math.floor(W/5)
      if(L)panel(side,center,4.24,.51,1.1,.1,-.018,'433839')
      if(L>=2)for(let i=-1;i<=1;i++)panel(side,center+.127*i,4.21,.031,1.17,.048,.08,'776454')
    }
  }
  const W=front.length,mid=W*.44
  for(let j=0;j<3;j++){
    const width=W*(.8-.23*j)
    panel(front,width/2,h+.56+j*.53,width,.56,.42,-.32,'f4f0eb')
  }
  const door=(u,y,w,h,o,c)=>panel(front,mid+u,y,w,h,.13,o,c)
  door(0,-.07,2.1,3.41,0,'cbbda9')
  door(0,-.08,1.73,3.15,.06,'2e2924')
  door(3.95,4.85,.55,1.34,-.02,'3e3025')
  door(2.53,1.34,.77,1.19,-.03,'b69864')
  const slices=S(9,19,41,83)
  for(let i=0;i<slices;i++){
    const t=(i+.5)*2/slices-1,H=Math.sqrt(1-t*t)
    door(t*1.08,3.34,2.17/slices,H*1.08,.018,'9c886c')
    door(t*.928,3.36,1.86/slices,H*.922,.051,'5a5454')
    if(L)door(t*.83,3.39,1.67/slices,H*.81,.09,Math.abs(t)<.23?'cda35d':'928271')
  }
  if(L)for(const s of [-1,1]){
    door(s*.94,.02,.134,3.2,.14,'eadbba')
    door(s*1.54,3.2,.14,.57,.08,'272221')
    door(s*1.54,3.52,.32,.23,.18,'382c27')
    if(L>1)for(let j=0;j<12;j++)door(s*.94,j*.257,.16,.019,.148,'cab99c')
  }
  if(L>=2){
    for(let j=0;j<11;j++)door(-.77+.154*j,.05,.021,2.94,.094,'544132')
    for(const y of [.36,1.7,2.68])door(0,y,1.68,.069,.116,'6f5845')
    for(let i=0;i<4;i++)panel(front,mid,-.29,3.17,.31+i*.06,1.64-i*.37,-.08,'c4beaf')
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
