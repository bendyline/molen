// Kenwood House — 3-level study with pediment, portico.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "kenwood_house", "title": "Kenwood House", "anchor": [-0.16742773, 51.57152364], "heading": -26.565, "description": "Kenwood House — 3-level study with pediment, portico.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 12 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/kenwood-house-wp", "license": "Qualla story overlay, textual facts", "facts": "On the northern edge of Hampstead Heath, Kenwood House holds a Rembrandt self-portrait and a Vermeer among 63 Old Masters — donated to the nation by the Guinness heir who bought them for almost nothing, now freely open to anyone who walks up from the Heath." }, { "url": "https://www.openstreetmap.org/way/24653374", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 121 × 47 metres." }], "footprint": [120.748, 46.51] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":2529,"rings":[[[-58.585,9.839],[-49.641,9.839],[-48.299,-8.497],[-46.957,-8.944],[-46.063,-10.733],[-36.672,-9.391],[-38.013,2.236],[-31.305,2.236],[-31.305,0],[-18.783,1.789],[-18.336,3.13],[-12.969,3.578],[-11.628,-8.05],[-1.789,-7.603],[-1.789,-5.367],[16.547,-4.025],[34.435,-15.205],[43.827,-13.864],[56.349,-23.255],[60.374,-22.361],[59.032,11.628],[19.23,8.497],[18.783,13.864],[14.311,13.864],[12.969,23.255],[-7.603,21.913],[-7.155,21.019],[-35.777,20.125],[-36.224,18.783],[-60.374,17.889],[-59.479,11.628],[-58.585,12.075]]],"faces":[31,0,1,1,2,3,1,3,4,1,4,5,1,5,6,1,6,7,7,8,9,7,9,10,7,10,11,11,12,13,11,13,14,11,14,15,15,16,17,17,18,19,17,19,20,17,20,21,21,22,23,23,24,25,23,25,26,23,26,27,23,27,28,23,28,29,29,30,31,29,31,1,29,1,7,29,7,11,29,11,15,15,17,21,15,21,23,15,23,29],"w":120.748,"d":46.51,"h":12,"floors":2,"pitch":1.52,"bays":4.67,"features":["portico","pediment"],"palette":["b5a68b","767163","9b4d46","374753","e2dbc9"]};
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
  const { rings, faces, w, d, h, floors, features, palette, pitch, bays } = layout;
  const [body, roof, accent, glass, trim] = palette;
  const pts = rings.flat();
  // Use only points inside the mapped plan. Rise follows the clearance to its edges.
  const ridgeNodes=[[-54.113,0.13794,10.957],[-48.299,0.08055,0.4475],[-47.852,0.1275,-0.447],[-43.1565,0.65886,0.224],[-43.827,0.68117,6.0375],[-40.473,0.55866,6.0375],[-25.044,0.13655,2.0125],[-24.8205,0.21454,2.683],[-22.137,0.19508,2.907],[-7.379,0.60612,-2.0125],[-7.379,0.62193,-0.8945],[1.789,0.60068,-0.2235],[30.187,0.37722,-8.9445],[52.1005,0.1931,-18.1125],[51.4295,0.9993,-1.118],[31.5285,1.12,-2.6835],[16.7705,0.27492,11.1805],[3.354,0.58348,17.8885],[3.578,0.64032,17.4415],[-10.733,0.48251,16.9945],[-10.9565,0.5644,16.3235],[-23.0315,0.57301,15.8765],[-59.4795,0.0585,14.982],[-55.0075,0.4935,13.864],[-45.8395,0.46978,10.0625],[-36.6715,0.99041,10.7335],[-21.9135,0.6441,6.932],[17.8885,0.79,2.236],[15.429,0.64401,4.9195],[-55.603667,0.09196,10.584333],[-48.299,0.0537,-2.534],[-47.553667,0.1387,-3.279333],[-44.125333,0.55921,-3.428333],[-41.442,0.43924,0.894667],[-39.653,0.37244,4.770333],[-27.131,0.09103,1.341667],[-22.808,0.14303,2.385],[-20.87,0.18205,2.981333],[-8.795333,0.40408,-4.025],[-5.515667,0.53622,-3.130667],[0.596333,0.40045,-1.938],[31.603,0.25148,-11.031333],[53.516667,0.12873,-19.826667],[54.411,0.6662,-8.199],[40.696333,0.99612,2.087],[17.441333,0.18328,12.075],[6.559,0.38899,19.677333],[-0.149,0.42688,18.932],[-9.540333,0.32167,18.336],[-19.23,0.37627,17.590667],[-27.429,0.4366,16.845333],[-59.479333,0.039,13.864],[-56.2,0.329,13.267667],[-47.106667,0.31319,9.988],[-34.882667,0.69894,7.901],[-18.932,0.33921,5.814],[26.534667,0.74667,-3.130667],[16.696,0.42934,6.112],[-9.838667,0.79851,9.242667]];
  const facets=[61,31,32,61,32,1,61,1,0,61,0,31,62,1,33,62,33,3,62,3,2,62,2,1,63,1,34,63,34,4,63,4,3,63,3,33,63,33,1,64,1,35,64,35,5,64,5,4,64,4,34,64,34,1,65,1,36,65,36,6,65,6,5,65,5,35,65,35,1,66,1,37,66,37,7,66,7,6,66,6,36,66,36,1,67,7,38,67,38,9,67,9,8,67,8,7,68,7,39,68,39,10,68,10,9,68,9,38,68,38,7,69,7,40,69,40,11,69,11,10,69,10,39,69,39,7,70,11,41,70,41,13,70,13,12,70,12,11,71,11,42,71,42,14,71,14,13,71,13,41,71,41,11,72,11,43,72,43,15,72,15,14,72,14,42,72,42,11,73,15,44,73,44,17,73,17,16,73,16,15,74,17,45,74,45,19,74,19,18,74,18,17,75,17,46,75,46,20,75,20,19,75,19,45,75,45,17,76,17,47,76,47,21,76,21,20,76,20,46,76,46,17,77,21,48,77,48,23,77,23,22,77,22,21,78,23,49,78,49,25,78,25,24,78,24,23,79,23,50,79,50,26,79,26,25,79,25,49,79,49,23,80,23,51,80,51,27,80,27,26,80,26,50,80,50,23,81,23,52,81,52,28,81,28,27,81,27,51,81,51,23,82,23,53,82,53,29,82,29,28,82,28,52,82,52,23,83,29,54,83,54,31,83,31,30,83,30,29,84,29,55,84,55,1,84,1,32,84,32,31,84,31,54,84,54,29,85,29,56,85,56,7,85,7,37,85,37,1,85,1,55,85,55,29,86,29,57,86,57,11,86,11,40,86,40,7,86,7,56,86,56,29,87,29,58,87,58,15,87,15,43,87,43,11,87,11,57,87,57,29,88,15,59,88,59,21,88,21,47,88,47,17,88,17,44,88,44,15,89,15,60,89,60,23,89,23,48,89,48,21,89,21,59,89,59,15,90,15,58,90,58,29,90,29,53,90,53,23,90,23,60,90,60,15];
  function mass(lo, hi, colour, slot = "stone") {
    const shaped=slot==='roof' && (L>0||room(8*pts.length+facets.length/3+125));
    if(shaped){
      const mesh=pts.map(([x,z])=>[x,hi,z]).concat(ridgeNodes.map(([x,r,z])=>[x,hi+r,z]));
      for(let j=0;j<facets.length;j+=3)tri(out,slot,mesh[facets[j]],mesh[facets[j+1]],mesh[facets[j+2]],rgb(colour))
    }
    const at = (i2, t) => [pts[i2][0], t, pts[i2][1]];
    for (let i2 = 0; i2 < faces.length; i2 += 3) {
      const [a, b, c] = faces.slice(i2, i2 + 3);
      if(!shaped)tri(out, slot, at(a, hi), at(c, hi), at(b, hi), rgb(colour));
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

  const panes = [], links = [];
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
  const fill = linked ? 0.68 : has("few") ? 0.3 : 0.54, occupied = has("glass") ? 0.81 : linked ? 0.57 : 0.51;
  const frontWidth = front?.length ?? w;
  
  let budget = S(0, 132, 460, 1736);
  const totalFrontage = links.reduce((sum,edge)=>sum+edge.length,0)
  const stride = Math.max(bays,totalFrontage*floors*S(1,1,2,4)/Math.max(1,budget))
  
  if (L && !has("court")) for (const side of links) {
    const { length } = side;
    if (length < 1.65 || budget < floors * S(1, 1, 2, 4)) continue;
    const price = S(1, 1, 2, 4);
    const count = Math.max(1, Math.min(Math.floor(budget / floors / price), Math.round(length / stride)));
    const spacing = length / count;
    const rows = Math.min(floors, Math.max(1, Math.floor(budget / (count * price))));
    for (let i = 0; i < count; i++) {
      let center = spacing * (i + 0.5), width = Math.min(spacing * fill, linked ? 8 : 2.25);
      for (let j = 0; j < rows; j++) {
        const y = (j + 0.5) * h / rows - unit * occupied * 0.5, ph = unit * occupied;
        panel(side, center, y, width, ph, 0.1, -0.025, glass);
        if (L >= 2) panel(side, center, y - 0.112, width * 1.09, 0.149, 0.18, -0.019, trim);
        if (L >= 3) {
          panel(side, center, y + ph - 0.018, width * 1.056, 0.148, 0.17, -0.02, trim);
          panel(side, center, y, 0.084, ph, 0.106, 0.015, accent);
        }
        panes.push({ side, center, y, width, ph });
        budget -= price;
      }
    }
  }
  if (front) {
    const W = front.length, mid = W * 0.5, s = Math.min(W * 0.64, unit * 1.36);
    panel(front, mid, 0, s, 0.84 * unit, 0.25, -0.037, accent);
    panel(front, mid, 0.035, 0.81 * s, 0.76 * unit, 0.18, 0.135, glass);
    if (L) for (let j = 0; j < 4; j++) panel(front, mid, 0, s + 1.3, 0.34 - 0.073 * j, 0.51 + j * 0.31, 0.176, trim);
    if (has("canopy") || has("glass") || has("hotel")) {
      const u = Math.min(W * 0.78, unit * 3.24);
      panel(front, mid, 0.83 * unit, u, 0.28, unit * 0.86, -0.08, trim);
      for (let k of [-0.42, 0.42]) panel(front, mid + k * u, 0.01, 0.32, unit * 0.88, 0.36, unit * 0.72, accent);
    }
    if (has("portico") || has("veranda")) {
      const ht = has("portico") ? h * 0.94 : unit * 0.97, width = W * (has("veranda") ? 0.94 : 0.61);
      const depth = Math.min(width * 0.34, ht * 0.44);
      const cols = has("six") ? 6 : has("veranda") ? 8 : 4;
      panel(front, mid, ht, width + 1, 0.53, depth + 0.55, -0.12, trim);
      for (let k = 0; k < cols; k++) {
        const u = mid + width * (k / (cols - 1) - 0.5);
        panel(front, u, 0, Math.min(0.68, width / cols * 0.31), ht, 0.53, depth - 0.45, trim);
        if (L) panel(front, u, ht - 0.59, 0.76, 0.55, 0.75, depth - 0.56, accent);
      }
    }
  }
  const top = h + Math.max(pitch, eave);
  if (has("pediment")) {
    const f = front;
    for (let i = 0; i < S(4, 10, 23, 51); i++) {
      const t = i / S(4, 10, 23, 51);
      panel(f, frontWidth * 0.5, h * 0.94 + 0.5 + t * h * 0.21, frontWidth * (1 - t) * 0.658, h * 0.21 / S(4, 10, 23, 51), Math.min(frontWidth * 0.2, h * 0.42) + 0.49, -0.08, trim);
    }
  }

  {
  // The visible facade follows the original exterior wall. All offsets are local metres.
  const tagged=k=>["pier","cornice","sash"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
  const point=(u,v,y)=>[front.x+u*front.dx+v*front.dz,y,front.z+u*front.dz-v*front.dx];
  const slab=(u,y,width,height,depth,color,v=-.058)=>{if(front&&room())panel(front,u,y,width,height,depth,v,color)};
  const ridge=(u,y,V,U,Y,R,t,color)=>{if(front&&room(16))beam(point(u,V,y),point(U,R,Y),t,color)};
  const gable=(u,y,b,r,D,C)=>{
    const n=S(4,8,18,32);
    if(room(12*n+48)){
      for(let i=0;i<n;i++){
        const q=(i+.5)/n;
        slab(u,y+r*i/n,b*(1-q),r/n+.008,D,C)
      }
      for(let s of sides)ridge(u+s*b*.5,y,D,u,y+r,D,Math.min(.238,r*.095),trim)
      slab(u,y-.172,b+.27,.191,D+.157,trim)
    }
  };
  const curve=(u,y,R,ry,D,C,N=S(6,10,18,29),thick=.152)=>{
    if(!room(N*16))return
    const q=i=>point(u+R*cos(i*Math.PI/N),D,y+ry*sin(i*Math.PI/N));
    for(let i=0;i<N;i++)beam(q(i),q(i+1),thick,C)
  };
  const line=(side,y,t,depth,C)=>{if(room())panel(side,side.length/2,y,side.length,t,depth,-.061,C)};




  if(L>0){
    for(const side of links){
      if(!room(48))break
      line(side,h-.235,.149,.234,trim)
      if(tagged("ribbon")||tagged("balcony")||tagged("artdeco")){
        for(let i=1;i<floors&&room(36);i++){
          const y=unit*i;
          line(side,y-.16,.263,tagged('balcony')?.839:.26,trim)
          if(tagged("balcony")){
            line(side,y+.743,.085,.824,trim)
            if(L>1)for(let u=.2;u<side.length&&room(24);u+=2.34)panel(side,u,y,.063,.817,.089,.641,trim)
          }
        }
      }
      if(tagged('cornice')){
        line(side,h-.48,.12,.35,trim)
        line(side,h-.724,.082,.219,body)
      }
      if(tagged('pier')){
        const n=Math.max(2,Math.round(side.length/bays));
        for(let k=0;k<=n&&room(36);k++){
          const u=.36+(side.length-.72)*k/n
          panel(side,u,.182,.41,h-.581,.346,-.089,body)
          if(L>1){
            panel(side,u,.16,.584,.476,.482,-.052,trim)
            panel(side,u,h-.743,.614,.23,.448,-.038,trim)
          }
        }
      }
    }
  }
  if(L>1){
    for(const {side,center:u,y,width:B,ph:H} of panes){
      if(!room(60))break
      for(let s of sides)panel(side,u+s*B*.5,y-.03,.097,H+.123,.194,-.041,trim)
      panel(side,u,y+.624*H,B,.062,.107,.047,trim)
      if(tagged('sash')||tagged('ribbon'))panel(side,u,y,.058,H,.114,.057,trim)
    }
  }
  if(L===3){
    for(const {side,center:u,y,width:B,ph:H} of panes){
      if(!room(192))break
      if(tagged('arch')){
        const ry=Math.min(B*.46,H*.34)
        for(let i=0;i<9;i++){
          const t=Math.PI*(i+.5)/9
          panel(side,u+B*.489*cos(t),y+H-ry+ry*sin(t),B*.171*sin(t)+.093,.14+.29*ry*Math.abs(cos(t)),.282,-.033,trim)
        }
      }else if(tagged('artdeco')){
        for(let i=-2;i<=2;i++)panel(side,u+i*B*.176,y-.479,.119,.411,.259,-.031,trim)
      }else if(tagged('sash')||tagged('ribbon')){
        for(const s of sides)panel(side,u+s*B*.265,y,.033,H,.123,.067,trim)
        panel(side,u,y+H*.332,B,.031,.115,.087,trim)
      }
      panel(side,u,y-.178,B+.235,.067,.269,-.016,trim)
    }
    if(tagged('boards')||tagged('slats'))for(const side of links){
      for(let i=1;i<h/.216&&room();i++)panel(side,side.length/2,i*.216,side.length,.038,.065,-.024,body)
    }
    if(tagged('cornice'))for(const side of links){
      const n=Math.floor(side.length/.438)
      for(let i=0;i<n&&room();i++)panel(side,(i+.5)*side.length/n,h-.644,.167,.178,.239,-.033,trim)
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
