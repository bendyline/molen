// Varanger Sami Museum — 1-level study with gable.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "varanger_sami_museum", "title": "Varanger Sami Museum", "anchor": [28.55798673, 70.17252642], "heading": -90, "description": "Varanger Sami Museum — 1-level study with gable.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 6 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/varanger-sami-museum-wp", "license": "Qualla story overlay, textual facts", "facts": "A museum in Arctic Norway dedicated to Sámi culture and the Sea Sámi heritage of the Varangerfjord coast, housed in a building inspired by traditional Sámi architecture." }, { "url": "https://www.openstreetmap.org/relation/12849697", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 48 × 43 metres." }], "footprint": [48, 43] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":1750,"rings":[[[-4.0751,-21.7898],[-3.9738,-15.1056],[-16.8359,-14.9031],[-16.7346,-12.0673],[-4.7841,-11.561],[-4.7841,-1.5347],[-1.8471,-1.5347],[-1.9483,-3.0538],[-1.1381,-4.0665],[-0.2266,-4.6742],[13.3443,-4.7755],[13.243,-8.2189],[8.8882,-8.2189],[8.7869,-20.2707],[20.7374,-20.372],[20.7374,-18.9541],[21.1425,-18.9541],[21.2438,-8.8265],[23.4719,-8.8265],[23.6744,18.8218],[-4.2777,19.0243],[-6.7083,21.3537],[-9.1389,19.0243],[-23.6214,19.0243],[-23.8239,-12.1686],[-19.3678,-12.2699],[-19.3678,-14.9031],[-24.0265,-15.0043],[-24.1277,-21.5873]],[[-4.379,4.3393],[-11.7721,4.4406],[-11.7721,11.6312],[-3.2649,11.6312],[-1.8471,10.0108],[-1.8471,5.0483],[-4.379,5.1495]]],"faces":[24,30,31,34,35,29,29,30,24,29,24,25,29,25,26,26,27,28,26,28,0,26,0,1,26,1,2,26,2,3,3,4,5,6,7,8,6,8,9,6,9,10,11,12,13,11,13,14,11,14,15,11,15,16,11,16,17,11,17,18,11,18,19,20,21,22,22,23,24,22,24,31,22,31,32,22,32,33,34,29,26,34,26,3,34,3,5,34,5,6,34,6,10,10,11,19,10,19,20,10,20,22,10,22,33,10,33,34],"w":48,"d":43,"h":6,"floors":1,"pitch":1.8,"bays":3.56,"features":[],"palette":["a44d39","605558","843829","344554","eed9b6"]};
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
  const ridgeNodes=[[-17.798,1.0366,-0.2687],[-17.798,1.04067,-3.864],[-3.11305,0.07054,4.6938],[-14.10145,1.4,-3.91465],[-11.8734,1.23539,-3.9653],[-11.8734,1.14552,-5.2819],[-21.74775,0.40573,-18.2452],[-11.72145,0.58594,-18.34645],[-11.6708,0.00347,-15.00435],[-18.10185,0.22061,-14.9031],[-18.0512,0.22047,-13.4852],[-10.75935,0.87282,-6.801],[-1.4926,0.0763,-2.8006],[-1.03685,0.11851,-3.10445],[5.7486,0.27249,-3.1551],[11.01495,0.37942,-14.2448],[16.9902,0.73167,-14.29545],[16.9902,0.73291,-13.5865],[17.19275,0.69761,-13.5865],[17.2434,0.69912,-8.5227],[18.35745,0.50576,-8.5227],[18.4587,0.89162,5.30145],[-6.7083,0.29307,19.0243],[-16.4814,0.83941,3.42785],[-10.4555,0.64417,15.32775],[-6.2019,0.64417,15.32775],[-5.493,0.50298,14.51755],[-10.60745,1.01479,-4.9274],[-9.29085,0.78535,-3.5095],[-3.3156,0.48669,1.7568],[-1.8471,0.57358,1.7568],[5.7486,0.84605,0.1364],[18.50935,0.88499,7.02315],[4.5333,1.11186,7.1244],[2.1027,0.6883,7.1244],[5.7486,1.27843,2.61765],[-15.789367,0.88848,1.301067],[-3.535033,0.04702,4.8457],[-13.325,1.00768,-1.129567],[-15.8569,0.92805,-6.699733],[-14.371533,0.7584,-7.611233],[-22.507333,0.27049,-17.1649],[-15.856867,0.39104,-19.426733],[-9.1389,0.39063,-17.266167],[-13.3925,0.00232,-14.9706],[-17.6461,0.14698,-13.957833],[-8.7676,0.58188,-8.387667],[-1.6445,0.05087,-2.885],[-1.0706,0.07901,-3.425133],[3.756867,0.18166,-3.661467],[10.306033,0.25295,-12.236167],[14.255767,0.70223,-16.2872],[18.239267,0.51131,-15.848333],[18.3743,0.4886,-15.3757],[18.5431,0.46507,-11.999833],[19.319567,0.33717,-8.623967],[20.129767,0.59441,0.592133],[-6.7083,0.19538,19.800767],[-18.8614,0.84123,8.626667],[-14.911633,0.5471,6.1623],[-8.058633,0.42945,14.095567],[-4.7503,0.33532,13.555433],[-8.5313,0.65299,-1.8385],[-12.649833,0.7986,-7.307367],[-7.7886,0.52357,-2.851233],[-2.8261,0.38239,0.659633],[3.2167,0.74569,-0.420633],[16.7539,1.1844,1.942467],[10.913667,1.37501,11.023533],[-0.0241,0.36926,11.091033],[0.7861,0.45887,8.086533],[3.2167,0.92651,3.427867]];
  const facets=[72,24,36,72,36,31,72,31,30,72,30,37,72,37,24,73,34,38,73,38,29,73,29,35,73,35,34,74,29,39,74,39,24,74,24,37,74,37,30,74,30,29,75,29,40,75,40,25,75,25,24,75,24,39,75,39,29,76,29,41,76,41,26,76,26,25,76,25,40,76,40,29,77,26,42,77,42,28,77,28,27,77,27,26,78,26,43,78,43,0,78,0,28,78,28,42,78,42,26,79,26,44,79,44,1,79,1,0,79,0,43,79,43,26,80,26,45,80,45,2,80,2,1,80,1,44,80,44,26,81,26,46,81,46,3,81,3,2,81,2,45,81,45,26,82,3,47,82,47,5,82,5,4,82,4,3,83,6,48,83,48,8,83,8,7,83,7,6,84,6,49,84,49,9,84,9,8,84,8,48,84,48,6,85,6,50,85,50,10,85,10,9,85,9,49,85,49,6,86,11,51,86,51,13,86,13,12,86,12,11,87,11,52,87,52,14,87,14,13,87,13,51,87,51,11,88,11,53,88,53,15,88,15,14,88,14,52,88,52,11,89,11,54,89,54,16,89,16,15,89,15,53,89,53,11,90,11,55,90,55,17,90,17,16,90,16,54,90,54,11,91,11,56,91,56,18,91,18,17,91,17,55,91,55,11,92,11,57,92,57,19,92,19,18,92,18,56,92,56,11,93,20,58,93,58,22,93,22,21,93,21,20,94,22,59,94,59,24,94,24,23,94,23,22,95,22,60,95,60,31,95,31,36,95,36,24,95,24,59,95,59,22,96,22,61,96,61,32,96,32,31,96,31,60,96,60,22,97,22,62,97,62,33,97,33,32,97,32,61,97,61,22,98,34,63,98,63,26,98,26,41,98,41,29,98,29,38,98,38,34,99,34,64,99,64,3,99,3,46,99,46,26,99,26,63,99,63,34,100,34,65,100,65,5,100,5,47,100,47,3,100,3,64,100,64,34,101,34,66,101,66,6,101,6,5,101,5,65,101,65,34,102,34,67,102,67,10,102,10,50,102,50,6,102,6,66,102,66,34,103,10,68,103,68,19,103,19,57,103,57,11,103,11,10,104,10,69,104,69,20,104,20,19,104,19,68,104,68,10,105,10,70,105,70,22,105,22,58,105,58,20,105,20,69,105,69,10,106,10,71,106,71,33,106,33,62,106,62,22,106,22,70,106,70,10,107,10,67,107,67,34,107,34,33,107,33,71,107,71,10];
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

  {
  // The visible facade follows the original exterior wall. All offsets are local metres.
  const tagged=k=>["sash"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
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
