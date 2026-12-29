// Schokoladenmuseum Köln — 3-level study with glass, rotunda.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "schokoladenmuseum_koln", "title": "Schokoladenmuseum Köln", "anchor": [6.96438403, 50.93197093], "heading": -90, "description": "Schokoladenmuseum Köln — 3-level study with glass, rotunda.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 11 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/schokoladenmuseum-koln-wp", "license": "Qualla story overlay, textual facts", "facts": "A glass-and-steel ship moored on the Rhine where a three-metre fountain pours warm chocolate over wafers every minute the doors are open." }, { "url": "https://www.openstreetmap.org/way/334606061", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 49 × 42 metres." }], "footprint": [49, 42] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":1346,"rings":[[[12.5,-21],[13.5,-20],[12.5,-19],[16.5,-16],[19.5,-12],[22.5,-3],[24.5,-3],[24.5,0],[9.5,3],[9.5,6],[16.5,12],[12.5,15],[11.5,17],[6.5,19],[-2.5,21],[-6.5,21],[-11.5,20],[-19.5,16],[-24.5,11],[-16.5,5],[-18.5,2],[-20.5,-4],[-20.5,-8],[-19.5,-11],[-16.5,-16],[-13.5,-19],[-10.5,-16],[-5.5,-15],[-4.5,-16],[-3.5,-16],[-2.5,-15],[-2.5,-14],[3.5,-13]]],"faces":[32,0,1,32,1,2,32,2,3,32,3,4,32,4,5,5,6,7,5,7,8,9,10,11,9,11,12,9,12,13,9,13,14,9,14,15,9,15,16,9,16,17,9,17,18,9,18,19,9,19,20,9,20,21,9,21,22,9,22,23,9,23,24,9,24,25,9,25,26,9,26,27,9,27,28,28,29,30,28,30,31,31,32,5,31,5,8,31,8,9,31,9,28],"w":49,"d":42,"h":11,"floors":4,"pitch":2.86,"bays":3.29,"features":["ridge"],"palette":["bc996c","878983","754434","34505b","ddc493"]};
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
  const ridgeNodes=[[8.5,0.13887,-16.5],[8,0.14704,-16],[10,0.629,-14.5],[11.5,1.11913,-12.5],[13,1.46198,-8],[23.5,0.19673,-1.5],[16,0.32795,0],[11,0.48012,10.5],[10.5,0.6935,11.5],[8,1.01273,12.5],[3.5,1.18428,13.5],[1.5,1.26964,13.5],[-1,1.47235,13],[-5,1.96731,11],[-7.5,1.89975,8.5],[-3.5,2.5575,5.5],[-4.5,2.36895,4],[-5.5,2.30267,1],[-5.5,2.46503,-1],[-5,2.31525,-2.5],[-3.5,1.77883,-5],[-2,1.43923,-6.5],[-0.5,1.6818,-5],[2,1.69797,-4.5],[2.5,1.58609,-5],[-3.5,0.06955,-15.5],[-3.5,0.13911,-15],[10,1.51123,-8.5],[3.5,1.47548,-5.5],[3.5,1.77058,-4],[9.833333,0.09258,-18],[9.833333,0.19061,-17.333333],[10.833333,0.51736,-16],[13.166667,0.76069,-13.666667],[15.166667,0.97465,-9.333333],[23.833333,0.13115,-2],[18.833333,0.21863,0],[12.833333,0.32008,11],[11.166667,0.52462,12.666667],[9.166667,0.67452,14],[4.5,0.78952,15.333333],[0.166667,0.84643,16],[-2.833333,1.03847,15.666667],[-7.166667,1.32465,14],[-11.5,1.53652,11],[-10.5,1.2665,7.333333],[-8.5,1.5793,4.333333],[-9.833333,1.49682,1.333333],[-10.5,1.74193,-2],[-10.166667,1.9493,-4.333333],[-8.833333,1.67189,-7],[-6.833333,1.0803,-9.666667],[-4.833333,0.96823,-9.666667],[-2.166667,1.08886,-8.333333],[-0.166667,1.02417,-8.333333],[-3.5,0.04637,-15.666667],[-3.166667,0.09274,-15],[7.833333,1.00749,-10],[9.833333,1.46612,-4.666667],[5.5,1.20918,-1.666667],[0.833333,1.05652,-8]];
  const facets=[63,32,33,63,33,1,63,1,0,63,0,32,64,32,34,64,34,2,64,2,1,64,1,33,64,33,32,65,32,35,65,35,3,65,3,2,65,2,34,65,34,32,66,32,36,66,36,4,66,4,3,66,3,35,66,35,32,67,32,37,67,37,5,67,5,4,67,4,36,67,36,32,68,5,38,68,38,7,68,7,6,68,6,5,69,5,39,69,39,8,69,8,7,69,7,38,69,38,5,70,9,40,70,40,11,70,11,10,70,10,9,71,9,41,71,41,12,71,12,11,71,11,40,71,40,9,72,9,42,72,42,13,72,13,12,72,12,41,72,41,9,73,9,43,73,43,14,73,14,13,73,13,42,73,42,9,74,9,44,74,44,15,74,15,14,74,14,43,74,43,9,75,9,45,75,45,16,75,16,15,75,15,44,75,44,9,76,9,46,76,46,17,76,17,16,76,16,45,76,45,9,77,9,47,77,47,18,77,18,17,77,17,46,77,46,9,78,9,48,78,48,19,78,19,18,78,18,47,78,47,9,79,9,49,79,49,20,79,20,19,79,19,48,79,48,9,80,9,50,80,50,21,80,21,20,80,20,49,80,49,9,81,9,51,81,51,22,81,22,21,81,21,50,81,50,9,82,9,52,82,52,23,82,23,22,82,22,51,82,51,9,83,9,53,83,53,24,83,24,23,83,23,52,83,52,9,84,9,54,84,54,25,84,25,24,84,24,53,84,53,9,85,9,55,85,55,26,85,26,25,85,25,54,85,54,9,86,9,56,86,56,27,86,27,26,86,26,55,86,55,9,87,9,57,87,57,28,87,28,27,87,27,56,87,56,9,88,28,58,88,58,30,88,30,29,88,29,28,89,28,59,89,59,31,89,31,30,89,30,58,89,58,28,90,31,60,90,60,5,90,5,37,90,37,32,90,32,31,91,31,61,91,61,8,91,8,39,91,39,5,91,5,60,91,60,31,92,31,62,92,62,9,92,9,8,92,8,61,92,61,31,93,31,59,93,59,28,93,28,57,93,57,9,93,9,62,93,62,31];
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
  let budget = S(0, 132, 680, 2176);
  if (L && !has("court")) for (const side of links) {
    const { length } = side;
    if (length < 1.65 || budget < floors * S(1, 1, 2, 4)) continue;
    const price = S(1, 1, 2, 4);
    const count = Math.max(1, Math.min(Math.floor(budget / floors / price), Math.round(length / bays)));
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
  if (has("rotunda")) {
    const x = w * 0.22, z = d * 0.26, r = edge * 0.194;
    profile(x, z, [[-0.58, r], [h * 1.19, r], [h * 1.25, r * 1.09], [h * 1.35, 0.32 * r]], [body, trim, roof], S(9, 20, 37, 60));
    if (L) for (let j = 0; j < 23; j++) box(x + r * cos(tau * j / 23), h * 0.22, z + r * sin(tau * j / 23), 0.61, h * 0.78, 0.58, glass);
  }

  {
  // The visible facade follows the original exterior wall. All offsets are local metres.
  const tagged=k=>["centerlink"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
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

  {
    const B=Math.min(W*.386,22),Y=h*.851
    slab(M,.26,B,Y,1.07,"47616b")
    for(let i=0;i<=6;i++)slab(M+B*(i/6-.5),.19,.15,Y+.139,.193,trim,.997)
    if(L)for(let i=1;i<=5;i++)slab(M,Y*i/5,B,.143,.125,trim,1.096)
  }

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
