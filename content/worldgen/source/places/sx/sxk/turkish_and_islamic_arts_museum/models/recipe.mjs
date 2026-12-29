// Turkish and Islamic Arts Museum — 3-level study with cornice, arch.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "turkish_and_islamic_arts_museum", "title": "Turkish and Islamic Arts Museum", "anchor": [28.97478604, 41.00647], "heading": -55.592, "description": "Turkish and Islamic Arts Museum — 3-level study with cornice, arch.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 13 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/turkish-and-islamic-arts-museum-wp", "license": "Qualla story overlay, textual facts", "facts": "Inside Suleiman the Magnificent's grand vizier's palace on Sultanahmet Square sits the world's most important collection of Islamic carpets, plus a quarter-million Qur'an fragments rescued from the Umayyad Mosque." }, { "url": "https://www.openstreetmap.org/relation/8120955", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 130 × 56 metres." }], "footprint": [129.53, 56.418] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":2485,"rings":[[[-64.573,-22.83],[10.878,-22.389],[10.528,-28.209],[19.128,-28.04],[19.14,-5.018],[28.565,-5.414],[28.351,-0.418],[64.403,-0.87],[64.765,27.972],[25.932,27.904],[25.661,6.272],[17.885,5.538],[18.801,12.183],[23.796,12.398],[23.717,28.209],[-64.765,28.209]],[[-46.671,-10.85],[-46.784,24.378],[-15.726,23.711],[-16.122,14.285],[-8.911,14.195],[-8.403,-11.607]],[[38.386,3.617],[38.262,15.822],[50.468,15.947],[50.592,3.741]]],"faces":[12,13,14,14,15,17,14,17,18,14,18,19,14,19,20,14,20,21,16,17,15,16,15,0,16,0,1,1,2,3,1,3,4,4,5,6,12,14,21,21,16,1,21,1,4,21,4,6,11,12,21,11,21,6,11,6,7,7,24,25,7,25,22,22,23,10,22,10,11,22,11,7,24,7,8,24,8,9,9,10,23,9,23,24],"w":129.53,"d":56.418,"h":13,"floors":3,"pitch":1.94,"bays":5.19,"features":["cornice","few"],"palette":["918a7f","6c5947","8a7960","3a4a54","aca69c"]};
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
  const ridgeNodes=[[21.259,0.27937,20.196],[-11.5335,0.21423,26.2935],[-55.7745,0.21423,26.2935],[3.9955,0.25153,25.96],[3.7975,0.77862,21.247],[7.403,0.78366,21.202],[7.657,1.17537,8.301],[-55.718,1.00358,8.6795],[-55.622,0.66405,-16.84],[-17.8965,0.58148,-16.6195],[15.003,0.325,-25.2145],[15.009,0.4615,-13.7035],[23.7455,0.27863,-2.718],[5.199,1.53549,0.288],[1.2375,0.60922,-16.998],[5.3685,1.54,-8.3125],[9.974,1.02506,-6.0125],[4.741,1.4886,-3.0345],[23.118,0.38658,2.56],[41.144,0.14662,2.334],[57.4975,0.24814,1.4355],[57.4355,0.76965,7.5385],[51.3945,0.23265,1.3735],[32.0235,0.60484,4.9445],[31.9615,0.6979,11.047],[28.1355,0.33541,4.5775],[57.6165,0.67103,21.9595],[38.2,0.67103,21.9255],[32.097,0.67683,21.863],[22.104667,0.18625,17.596667],[-29.277333,0.14282,26.932],[-12.931,0.3105,25.432667],[-2.710333,0.68677,22.068333],[-0.438667,1.04152,18.896333],[2.134333,1.22641,10.265667],[-52.74,0.66986,13.912333],[-58.669667,0.66906,-1.823667],[-33.455333,0.4427,-18.689667],[13.511333,0.21667,-26.212667],[16.382,0.30767,-18.482333],[25.352,0.18575,-3.616667],[11.371667,0.78358,9.595],[-14.732,0.38766,-14.948667],[7.205,1.05192,-13.004667],[13.029333,0.68337,-5.681],[9.427667,1.02366,2.038],[12.611,0.79699,-2.162333],[36.879667,0.21713,1.416667],[55.154333,0.5131,6.272667],[51.127,0.18638,2.162667],[34.103,0.47335,8.570333],[27.310667,0.22361,5.142333],[40.224667,0.09774,2.761667],[59.878667,0.52732,14.349667],[47.055,0.44735,23.941],[29.951667,0.46526,16.666],[38.220667,0.4551,19.891]];
  const facets=[55,12,26,55,26,14,55,14,13,55,13,12,56,14,27,56,27,17,56,17,28,56,28,15,56,15,14,57,14,29,57,29,18,57,18,17,57,17,27,57,27,14,58,14,30,58,30,19,58,19,18,58,18,29,58,29,14,59,14,31,59,31,20,59,20,19,59,19,30,59,30,14,60,14,32,60,32,21,60,21,20,60,20,31,60,31,14,61,16,33,61,33,15,61,15,28,61,28,17,61,17,16,62,16,34,62,34,0,62,0,15,62,15,33,62,33,16,63,16,35,63,35,1,63,1,0,63,0,34,63,34,16,64,1,36,64,36,3,64,3,2,64,2,1,65,1,37,65,37,4,65,4,3,65,3,36,65,36,1,66,4,38,66,38,6,66,6,5,66,5,4,67,12,39,67,39,21,67,21,32,67,32,14,67,14,26,67,26,12,68,21,40,68,40,1,68,1,35,68,35,16,68,16,21,69,21,41,69,41,4,69,4,37,69,37,1,69,1,40,69,40,21,70,21,42,70,42,6,70,6,38,70,38,4,70,4,41,70,41,21,71,11,43,71,43,21,71,21,39,71,39,12,71,12,11,72,11,44,72,44,6,72,6,42,72,42,21,72,21,43,72,43,11,73,11,45,73,45,7,73,7,6,73,6,44,73,44,11,74,7,46,74,46,25,74,25,24,74,24,47,74,47,7,75,7,48,75,48,22,75,22,25,75,25,46,75,46,7,76,22,49,76,49,10,76,10,50,76,50,23,76,23,22,77,22,51,77,51,11,77,11,10,77,10,49,77,49,22,78,22,48,78,48,7,78,7,45,78,45,11,78,11,51,78,51,22,79,24,52,79,52,8,79,8,7,79,7,47,79,47,24,80,24,53,80,53,9,80,9,8,80,8,52,80,52,24,81,9,54,81,54,23,81,23,50,81,50,10,81,10,9,82,9,53,82,53,24,82,24,23,82,23,54,82,54,9];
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
  if (has("arch") || has("parapet") || has("mural")) {
    const length = front.length;
    if (has("parapet")) for (let k = 0; k < 9; k++) panel(front, length * (k + 0.5) / 9, h, length * 0.059, 1.48, 0.74, -0.24, trim);
    if (has("arch") && L) {
      const n = Math.max(2, Math.min(17, Math.round(length / 4.5))), step = length / n;
      for (let j = 0; j < n; j++) {
        let c = step * (j + 0.5);
        panel(front, c, 0.1, step * 0.64, unit * 0.56, 0.31, 0, glass);
        for (let i = 0; i < 4; i++) panel(front, c, unit * 0.57 + unit * i * 0.055, step * (0.64 - 0.032 * i * i), unit * 0.055, 0.31, 0, glass);
      }
    }
    if (has("mural")) for (let i = 0; i < 13; i++) panel(front, length * (i + 0.5) / 13, h * 0.32, length / 13, h * (0.45 + 0.15 * cos(i)), 0.25, 0.15, [roof, "a84736", "cd8732", "206867"][i % 4]);
  }
  if (has("cornice") || has("terrace")) {
    for (let side of links.slice(0, S(3, 12, 28, 58))) {
      panel(side, side.length * 0.5, h - 0.34, side.length + 0.44, 0.43, 0.55, -0.07, trim);
      if (has("terrace")) panel(side, side.length * 0.5, h * 0.55, side.length, 0.24, 2.7, -0.04, accent);
      else if (L) for (let j = 1; j < floors; j++) panel(side, side.length * 0.5, j * unit - 0.11, side.length, 0.21, 0.22, -0.03, trim);
    }
  }

  {
  // The visible facade follows the original exterior wall. All offsets are local metres.
  const tagged=k=>["wallcourses","cornice"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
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

  if(L)for(let j=0;j<h/.489&&room();j++){
    slab(M,.375+j*.489,W,.047,.162,j%4?body:trim)
    if(L>1)for(let k=.415+(j%2)*.689;k<W&&room();k+=1.476)slab(k,.404+j*.489,.027,.428,.134,body)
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
