// The Admiral's Cave — 1-level study with shrine, portico.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "sam_poo_kong", "title": "The Admiral's Cave", "anchor": [110.39803063, -6.99628134], "heading": -56.31, "description": "The Admiral's Cave — 1-level study with shrine, portico.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 7 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/sam-poo-kong-wp", "license": "Qualla story overlay, textual facts", "facts": "Semarang's oldest Chinese temple traces its origins to Admiral Zheng He, who found a cave in a Javanese hillside six centuries ago and left behind a deputy, a statuette, and a legacy that would survive landslides, landlords, revolution, and political upheaval." }, { "url": "https://www.openstreetmap.org/way/339320077", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 38 × 36 metres." }], "footprint": [38.274, 36.056] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "rank": 700, "rings": [[[-19.137156769770407, -18.027756377319946], [19.137156769770407, -18.027756377319946], [19.137156769770407, 18.027756377319946], [-19.137156769770407, 18.027756377319946]]], "faces": [2, 3, 0, 2, 0, 1], "w": 38.274, "d": 36.056, "h": 7, "floors": 1, "pitch": 5, "bays": 3.56, "features": ["shrine", "portico"], "palette": ["a44d39", "605558", "843829", "344554", "eed9b6"] };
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
  // Swept eaves with a raised corner, lacquered fascia and ridge cap.
  for(let q=0;q<3;q++){
    const A=w*(.598-.095*q),B=d*(.59-.105*q),Y=6.66+q*3.63
    if(q)box(0,Y-2.9,0,1.66*A,3,1.59*B,'64292b')
    const N=S(4,8,14,35),M=S(1,2,4,11)
    for(let side=0;side<4;side++){
      const edgePoint=(u,f)=>{
        const a=A*(1-f*.41),b=B*(1-f*.87)
        const [x,z]=[[-a,u*b],[u*a,b],[a,-u*b],[-u*a,-b]][side]
        return [x,Y+(.28+.72*f)*f*3.54+(1-.58*f)*2.35*Math.pow(u,6),z]
      }
      const pt=(i,j,t)=>{const [x,y,z]=edgePoint(2*i/N-1,j/M);return [x,y+t,z]}
      for(let i=0;i<N;i++){
        for(let j=0;j<M;j++){
          const a=t=>pt(i,j,t),b=t=>pt(i+1,j,t),c=t=>pt(i+1,j+1,t),e=t=>pt(i,j+1,t)
          quad4(out,'roof',a(0),b(0),c(0),e(0),rgb(i%2?'a8372b':'ae3e2f'))
          quad4(out,'roof',e(-.25),c(-.25),b(-.25),a(-.25),rgb('692525'))
          if(!j)quad4(out,'roof',a(-.25),b(-.25),b(0),a(0),rgb('e6ad68'))
          if(j===M-1)quad4(out,'roof',c(-.25),e(-.25),e(0),c(0),rgb('832a21'))
          if(L>=2&&i%2===0)beam(a(.008),e(.008),.052,'d36647')
        }
      }
      if(L>1)for(let j=0;j<M;j++)beam(pt(0,j,.12),pt(0,j+1,.12),.16,'e7b379')
    }
    box(0,Y+3.19,0,A*1.19,.44,B*.264,'862720')
    if(L)box(0,Y+3.6,0,A*1.36,.42,.53,'c54b32')
  }
  if(L)for(const side of links){
    const count=S(0,7,9,9)
    for(let i=0;i<count;i++){
      const at=(i+.5)*side.length/count
      panel(side,at,.86,3.32,5.3,.18,-.03,'402932')
      panel(side,at,.01,.59,6.77,.61,1.15,'be3328')
      panel(side,at,.01,.86,.78,.94,.98,'d1c6af')
      for(const y of [1,5.7,6.32])panel(side,at,y,.68,.21,.7,1.11,'e2b650')
      if(L>=2){
        panel(side,at,6.39,1.52,.32,1.9,-.11,'ab3024')
        for(let k=-2;k<=2;k++)panel(side,at+k*.59,.93,.085,5.31,.096,.17,'a0422b')
        if(L===3)for(let j=0;j<9;j++)panel(side,at,2+j*.39,3.4,.05,.16,.14,'a4422a')
      }
    }
    panel(side,side.length/2,-.38,side.length,1.11,2.28,-.05,'ddd5c6')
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
