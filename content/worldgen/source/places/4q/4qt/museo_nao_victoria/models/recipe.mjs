// Nao Victoria replica with three masts, raised castles, square yards and a bowsprit.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "museo_nao_victoria", "title": "Museo Nao Victoria", "anchor": [-70.87980207, -53.1076261], "heading": 0, "description": "Nao Victoria replica with three masts, raised castles, square yards and a bowsprit.", "estimates": ["Illustrative exhibit or selected exterior. Dimensions, orientation and arrangement estimated. Nao Victoria replica with three masts, raised castles, square yards and a bowsprit."], "sources": [{ "url": "https://qualla.com/a/museo-nao-victoria-wp", "license": "Qualla story overlay, textual facts", "facts": "On the shore of the Strait of Magellan, full-size replicas of the boats that opened the bottom of the world stand rebuilt plank by plank." }, { "url": "https://www.openstreetmap.org/way/1369766157", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Mapped site control at Nao Victoria." }], "camera": [0.78, 0.41] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
function build(out, level) {
let cost=0
const baseMesh=out
out={addConvexPolygon(...p){cost+=p[2].length-2;baseMesh.addConvexPolygon(...p)},addQuad(...p){cost+=2;baseMesh.addQuad(...p)},addTriangle(...p){cost++;baseMesh.addTriangle(...p)}}
const room=(n=12)=>cost+n<=[1000,4000,16000,64000][level]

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
  function beam(p, q, r, c, slot = "stone") {
    const [dx, dy, dz] = q.map((v2, i) => v2 - p[i]), d = Math.hypot(dx, dy, dz);
    if (d < 1e-5) return;
    const a = Math.atan2(dz, dx), u = [-sin(a), 0, cos(a)], v = [dy * cos(a) / d, -Math.hypot(dx, dz) / d, dy * sin(a) / d];
    const ring = (b) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, t]) => b.map((a2, i) => a2 + r * (s * u[i] + t * v[i])));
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
  profile(0, 0, [[-0.31, 7, 0.89], [1.3, 10, 2.41], [3.4, 12.5, 3.6], [4.5, 13, 3.8], [5.2, 12.6, 3.67]], ["523824", "a47140", "805232", "ba864a"], S(10, 22, 37, 61));
  if(L>1)for(let [y,a,b] of [[3.42,12.531,3.632],[4.53,13.03,3.827],[5.14,12.68,3.715]]){const n=S(10,22,37,61),p=i=>[a*cos(tau*i/n),y,b*sin(tau*i/n)];for(let i=0;i<n&&room(16);i++)beam(p(i),p(i+1),.075,"493225")}for (let x of [-8.6, 9.3]) {
    box(x, 4.8, 0, 5.62, x < 0 ? 3.6 : 1.71, 4.1, "915330");
    box(x, x < 0 ? 8.31 : 6.43, 0, 6, 0.24, 4.6, "b38956");
  }
  beam([7, 4, 0], [18, 9, 0], 0.14, "623717");
  for (let x of [-8, -1, 6]) {
    const H = x === -8 ? 16 : x === 6 ? 20 : 24;
    beam([x, 3, 0], [x - 0.49, H, 0], 0.19, "5e371d");
    for (let s of [-1, 1]) {
      beam([x - 0.38, H * 0.87, 0], [x + 1, 4.9, s * 3], 0.045, "514338");
      if (L) for (let k = -2; k < 2; k++) beam([x - 0.38, H * 0.75, 0], [x + k * 0.67, 5.06, s * 2.93], 0.027, "50372a");
    }
    for (let k = 0; k < (x === -8 ? 1 : 2); k++) {
      const y = H * (0.71 + k * 0.19), w = x === -8 ? 3.89 : k ? 3.47 : 5.74;
      box(x - 0.31, y, 0, 0.2, 0.21, 2 * w, "53331d");
      for (let j = 0; j < S(2, 6, 14, 28); j++) {
        const t = j / S(2, 6, 14, 28);
        box(x - 0.14 + 0.49 * sin(t * 3.14), y - 0.23 - 0.22 * H * t, 0, 0.12, 0.22 * H / S(2, 6, 14, 28), 1.8 * w * (1 - t * 0.19), "e8d4b7");
      }
    }
  }


for(let side of [-1,1]){
 const n=S(4,14,32,48)
 for(let i=0;i<n;i++){
 const at=(i,y)=>[12.55*cos(Math.PI*i/n),y,side*3.641*sin(Math.PI*i/n)]
 if(room(24)){
 beam(at(i,6),at(i+1,6),.066,'76472c')
 beam(at(i,4.94),at(i,6),.057,'9e764c')
 }
 }
}
for(let x of [-8,-1,6]){
 const H=x===-8?16:x===6?20:24
 if(room(32))profile(x-.32,0,[[H*.67,.63],[H*.69,.87]],'7d522e',8)
 for(let s of [-1,1]){
 const n=S(0,4,12,39)
 for(let j=0;j<n&&room();j++){
 const t=(j+1)/(n+1)
 beam([x-.38*t-1.34*(1-t),5.06+(H*.75-5.06)*t,s*2.93*(1-t)],[x-.38*t+.67*(1-t),5.06+(H*.75-5.06)*t,s*2.93*(1-t)],.014,'937652')
 }
 }
 for(let k=0;k<(x===-8?1:2);k++){
 const y=H*(.71+k*.19),w=x===-8?3.89:k?3.47:5.74
 for(let side of [-1,1])if(room(24)){
 beam([x-.49,H,0],[x-.31,y,side*w],.032,'4b362a')
 beam([x-.31,y,side*w],[x+.52,5,side*2.64],.023,'795338')
 }
 const n=S(0,3,10,27),m=S(0,4,12,24)
 for(let j=0;j<=n;j++)for(let i=0;i<m&&room();i++){
 const p=t=>[x-.063+.49*sin(t*3.14),y-.23-.22*H*t,1.8*w*(1-t*.19)*(j/n-.5)]
 beam(p(i/m),p((i+1)/m),.018,j===0||j===n?'ac8450':'d5b78e')
 }
 }
}
for(let row=0;row<S(0,2,6,14);row++){
 const t=(row+.5)/S(1,2,6,14),n=S(0,10,24,61)
 const p=j=>[(10+2.5*t)*cos(tau*j/n),1.3+2.1*t,(2.41+1.19*t)*sin(tau*j/n)]
 for(let j=0;j<n&&room();j++)beam(p(j),p(j+1),.049,row%2?'492819':'5b341e')
}
for(let j=0;j<S(0,10,25,55)&&room();j++){
 const t=2*(j+.5)/S(1,10,25,55)-1
 box(0,5.19,3.61*t,24.96*Math.sqrt(1-t*t),.04,7.1/S(1,10,25,55),j%3?'b18551':'a77a45')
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
