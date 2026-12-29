// Kia Forum — Red colonnade under a low circular roof.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "kia_forum", "title": "Kia Forum", "anchor": [-118.34197346, 33.95821412], "heading": 5.194, "description": "Kia Forum — Red colonnade under a low circular roof.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Overall 19.3 m height control. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/kia-forum-wp", "license": "Qualla story overlay, textual facts", "facts": "The Kia Forum — formerly known as The Forum and the Great Western Forum — is a legendary indoor arena in Inglewood that opened in 1967 and served as home to the Lakers and Kings for three decades, hosted some of the most famous concerts in rock history, and was listed on the National Register of Historic Places in 2014." }, { "url": "https://www.openstreetmap.org/way/26320999", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 128 × 128 metres, mapped height 19.3 m." }], "footprint": [128.47, 128.47] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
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

 const red="ba3a37",rim="df775e",shadow="712925",metal="d4d5ce"
 const n=S(28,84,160,320)
 profile(0,0,[[-1,64.3],[1.38,64.3],[1.45,58.7],[14.6,58.7],[14.68,64.27],[16.23,64.27],[16.5,63.59],[18.85,28],[19.3,8]],["b39b83","c5b09b",shadow,red,red,rim,metal,metal],n)
 const columns=40
 const radial=(t,r,y)=>[r*cos(t),y,r*sin(t)]
 for(let i=0;i<columns;i++){
   const a=i*tau/columns
   const p=radial(a,63.15,1.33)
   if(!L){box(p[0],1.31,p[2],1.43,13.46,1.41,red);continue}
   profile(p[0],p[2],[[1.3,.92],[2,.92],[2.3,.72],[11.78,.66],[14.7,1.19]],red,S(4,5,9,18))
 }
 if(L)for(let i=0;i<columns;i++){
   const angle=(i+.5)*tau/columns
   const k=S(1,2,15,42)
   for(let j=0;j<k&&room();j++){
    const at=(b)=>radial(angle+Math.sin(b*Math.PI-Math.PI/2)*.077,63.18,10.1+4.48*Math.sin(b*Math.PI))
    beam(at(j/k),at((j+1)/k),.45,red)
   }
 }
 if(L>=2){
  for(let i=0;i<columns;i++){
    const a=i*tau/columns

    for(let j=-1;j<=1;j++){
     let point=radial(a+.078+j*.032,58.76,0)
     if(room())beam([point[0],1.39,point[2]],[point[0],5.89,point[2]],.83,"353c40")
    }
    if(room())beam(radial(a,58.72,7),radial(a+.157,58.72,7),.21,rim)
    if(room(24))beam(radial(a,64.31,14.96),radial(a+.157,64.31,14.96),.129,"eda398")
    if(room())beam(radial(a,63.98,15.5),radial(a+.157,63.98,15.5),.14,"da9d75")
  }
  for(let i=0;i<n&&room(24);i++){
   const a=tau*i/n
   beam(radial(a,63.3,16.48),radial(a,28,18.86),.061,"bcbbb4")
   beam(radial(a,28,18.86),radial(a,8,19.32),.045,"bbbcb7")
  }
  for(let k=0;k<9;k++)for(let i=0;i<n&&room();i++){
   let d=61-k*3.8, y=16.5+(63.59-d)*2.35/35.59
   beam(radial(tau*i/n,d,y),radial(tau*(i+1)/n,d,y),.045,"bcbeba")
  }
 }
}
export {build,site,surfaces}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
