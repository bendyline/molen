// Llao Llao Hotel — 4-level study with manor, wing, lodge.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "llao_llao_hotel", "title": "Llao Llao Hotel", "anchor": [-71.53118143, -41.05776261], "heading": 15.524, "description": "Llao Llao Hotel — 4-level study with manor, wing, lodge.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 16 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/llao-llao-hotel-wp", "license": "Qualla story overlay, textual facts", "facts": "Argentina's most storied resort hotel rose twice from a forested hill between two Patagonian lakes, the second time in stone after fire took the first." }, { "url": "https://www.openstreetmap.org/way/109337599", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 125 × 77 metres." }], "footprint": [124.99, 76.921] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":187,"rings":[[[-62.388,20.475],[-62.495,-2.329],[-55.215,-2.275],[-54.68,-37.711],[-27.755,-37.925],[-28.129,-24.329],[-31.288,-24.489],[-31.662,-10.893],[-12.981,-10.893],[-12.392,-16.246],[16.728,-16.032],[16.407,-9.715],[35.088,-9.715],[34.66,-26.202],[30.538,-26.095],[30.217,-38.46],[62.495,-38.086],[62.388,-23.526],[50.023,-23.205],[49.916,-8.645],[55.001,-9.02],[54.626,4.577],[50.504,4.684],[50.397,37.925],[33.91,38.353],[34.499,14.319],[19.939,14.212],[20.047,18.334],[10.84,18.815],[10.947,22.937],[-3.613,22.83],[-4.256,16.781],[-13.462,17.263],[-13.302,14.105],[-29.093,13.302],[-29.414,38.3],[-44.937,38.46],[-45.044,34.339],[-53.288,34.553],[-53.181,19.993]]],"faces":[39,0,1,39,1,2,39,2,3,39,3,4,4,5,6,8,9,10,8,10,11,13,14,15,13,15,16,13,16,17,13,17,18,13,18,19,19,20,21,19,21,22,19,22,23,19,23,24,19,24,25,19,25,26,26,27,28,28,29,30,28,30,31,31,32,33,34,35,36,34,36,37,34,37,38,34,38,39,39,4,6,39,6,7,39,7,8,39,8,11,39,11,12,12,13,19,12,19,26,12,26,28,12,28,31,12,31,33,12,33,34,12,34,39],"w":124.99,"d":76.921,"h":16,"floors":3,"pitch":6.9,"bays":4.1,"features":["wing","lodge"],"palette":["e3d4bb","a95538","623a2c","30404a","e9e4db"]};
function build(out, level) {
  const sink=out;let made=0;
  function room(n=12){return made+n<=[998,3994,15994,63994][level]}
  const counted=k=>(s,m,a,...rest)=>{made+=a.length-2;sink[k](s,m,a,...rest)};
  out={addTriangle:counted('addTriangle'),addQuad:counted('addQuad'),addConvexPolygon:counted('addConvexPolygon')};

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
  // Use only points inside the mapped plan. Rise follows the clearance to its edges.
  const ridgeNodes=[[-57.838,1.79753,8.832],[-54.198,3.21845,8.859],[-53.9305,0.46258,-8.859],[-40.468,3.51902,-8.966],[-29.5215,0.61723,-31.207],[1.8735,1.04567,-13.4625],[1.713,2.27911,-10.304],[32.4385,0.80484,-32.331],[48.5775,2.38243,-32.144],[48.524,0.87285,-24.864],[42.3415,2.98251,-24.7035],[42.288,2.88788,-17.4235],[52.271,0.99014,-2.034],[50.21,1.79383,-1.9805],[50.1565,0.12315,14.64],[41.913,2.89852,14.854],[42.2075,3.31807,2.837],[34.9275,4.50632,2.7835],[15.3895,0.80458,16.5135],[3.6135,0.8044,20.8225],[3.292,1.98414,17.798],[-8.779,0.61393,15.443],[-37.015,3.02928,25.881],[-37.0685,3.06049,23.8205],[-41.1905,4.33389,23.9275],[-41.137,4.68457,16.6475],[-42.2345,5.0669,-2.248],[-42.4215,5.66056,4.55],[-33.081,3.75458,4.55],[-18.387,3.39481,5.139],[-9.0465,3.87437,5.139],[42.502,2.89573,-9.18],[27.5135,4.6703,2.2485],[22.964,3.78042,4.55],[15.416,4.52736,3.533],[10.893,5.12353,2.195],[2.9975,6.5,1.7935],[-59.354667,1.19835,12.713],[-56.963667,2.14563,5.129667],[-54.358667,0.30839,-6.664333],[-45.205333,3.81122,-18.547667],[-29.057333,0.41149,-28.914333],[-2.881667,0.69711,-14.390333],[6.718,1.5194,-12.213333],[31.805,0.53656,-30.252333],[42.457333,1.58828,-34.249333],[53.181,2.33538,-29.271333],[49.023667,0.5819,-24.311],[44.866333,2.00194,-19.350667],[53.181,0.6601,-4.362667],[51.682,1.19589,0.205333],[50.272333,0.0821,11.321333],[44.741,2.2273,22.544333],[39.441667,1.93235,14.675667],[34.784667,3.00422,6.628667],[16.942,0.53638,17.120333],[6.058,0.53626,21.527333],[0.990333,1.32276,19.475333],[-10.34,0.40929,16.049667],[-34.481333,2.01952,30.020667],[-39.691333,3.03507,28.700333],[-42.475,2.88926,27.398],[-45.187333,3.128,22.616],[-37.408,2.27713,-14.140333],[-38.710333,3.55427,-5.129667],[-32.608,4.03601,-0.597667],[-16.585,4.17237,-0.205],[-0.562,6.38125,0.187667],[39.888,1.92525,-14.854],[34.981,3.25277,-1.382667],[21.955667,2.52028,7.770667],[13.890667,3.21381,8.627],[5.843333,4.98735,7.057],[-2.435667,4.30777,5.897333],[-15.728667,2.38666,7.86]];
  const facets=[77,39,40,77,40,1,77,1,0,77,0,39,78,39,41,78,41,2,78,2,1,78,1,40,78,40,39,79,39,42,79,42,3,79,3,2,79,2,41,79,41,39,80,39,43,80,43,4,80,4,3,80,3,42,80,42,39,81,4,44,81,44,6,81,6,5,81,5,4,82,8,45,82,45,10,82,10,9,82,9,8,83,8,46,83,46,11,83,11,10,83,10,45,83,45,8,84,13,47,84,47,15,84,15,14,84,14,13,85,13,48,85,48,16,85,16,15,85,15,47,85,47,13,86,13,49,86,49,17,86,17,16,86,16,48,86,48,13,87,13,50,87,50,18,87,18,17,87,17,49,87,49,13,88,13,51,88,51,19,88,19,18,88,18,50,88,50,13,89,19,52,89,52,21,89,21,20,89,20,19,90,19,53,90,53,22,90,22,21,90,21,52,90,52,19,91,19,54,91,54,23,91,23,22,91,22,53,91,53,19,92,19,55,92,55,24,92,24,23,92,23,54,92,54,19,93,19,56,93,56,25,93,25,24,93,24,55,93,55,19,94,19,57,94,57,26,94,26,25,94,25,56,94,56,19,95,26,58,95,58,28,95,28,27,95,27,26,96,28,59,96,59,30,96,30,29,96,29,28,97,28,60,97,60,31,97,31,30,97,30,59,97,59,28,98,31,61,98,61,33,98,33,32,98,32,31,99,34,62,99,62,36,99,36,35,99,35,34,100,34,63,100,63,37,100,37,36,100,36,62,100,62,34,101,34,64,101,64,38,101,38,37,101,37,63,101,63,34,102,34,65,102,65,39,102,39,38,102,38,64,102,64,34,103,39,66,103,66,6,103,6,44,103,44,4,103,4,43,103,43,39,104,39,67,104,67,7,104,7,6,104,6,66,104,66,39,105,39,68,105,68,8,105,8,7,105,7,67,105,67,39,106,39,69,106,69,11,106,11,46,106,46,8,106,8,68,106,68,39,107,39,70,107,70,12,107,12,11,107,11,69,107,69,39,108,12,71,108,71,19,108,19,51,108,51,13,108,13,12,109,12,72,109,72,26,109,26,57,109,57,19,109,19,71,109,71,12,110,12,73,110,73,28,110,28,58,110,58,26,110,26,72,110,72,12,111,12,74,111,74,31,111,31,60,111,60,28,111,28,73,111,73,12,112,12,75,112,75,33,112,33,61,112,61,31,112,31,74,112,74,12,113,12,76,113,76,34,113,34,33,113,33,75,113,75,12,114,12,70,114,70,39,114,39,65,114,65,34,114,34,76,114,76,12];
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

  const panes=[], links=[];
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
  let budget = S(0, 132, 264, 528);
  if (L) for (const side of links) {
    const { length } = side;
    if (length < 1.65 || budget < floors) continue;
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
        panes.push({side,center,y,width,ph}); budget -= price;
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
  if (has("ridge") || has("gable") || has("manor")) {
    for (let s of [-1, 1]) {
      box(w * s * 0.34, h - 0.22, -d * 0.075, 0.92, pitch + 1.78, 1.28, accent);
      box(w * s * 0.34, top + 1.34, -d * 0.075, 1.14, 0.49, 1.49, trim);
    }
    if (L && pitch > 0) for (let j = -2; j <= 2; j++) {
      box(j * w * 0.153, h - 0.05, d * 0.273, w * 0.071, pitch * 0.74, d * 0.18, body);
      hip(j * w * 0.153, h + pitch * 0.65, d * 0.27, w * 0.092, pitch * 0.35, d * 0.23, roof, 0.34);
      box(j * w * 0.153, h + 0.26, d * 0.368, w * 0.048, pitch * 0.43, 0.08, glass);
    }
  }
  if (has("gables") || has("wing") || has("lodge")) {
    for (let s of [-1, 1]) {
      const x = w * s * 0.34;
      box(x, -0.19, d * 0.22, w * 0.217, h * 1.1 + 0.19, d * 0.63, body);
      hip(x, h * 1.1 - 0.03, d * 0.22, w * 0.247, Math.min(10, h * 0.53), d * 0.692, roof, 0.78);
      if (L) for (let j = -1; j <= 1; j++) for (let k = 0; k < floors; k++) {
        box(x + w * 0.064 * j, k * unit + unit * 0.26, d * 0.536, w * 0.04, unit * 0.57, 0.21, glass);
      }
    }
  }
  {
  // The visible facade follows the original exterior wall. All offsets are local metres.
  const tagged=k=>["roofbay","stacks"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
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
   const B=Math.min(W*.33,8.33),Y=Math.max(1.73,pitch*.819),H=h+Y*.525
   slab(M,h-.32,B,Y*.525+.32,d*.251,body,-d*.233)
   gable(M,H,B,Y*.61,.346,trim)
   slab(M,h-.22,B*.321,.765*Y,.434,glass)
   if(L)slab(M,h-.221,.079,.79*Y,.509,trim)
  }

  for(const s of sides){
    const [x,z]=s>0?[48.87109,0]:[-48.87109,0]
    box(x,h-.38,z,1.16,pitch+1.91,1.574,layout.rank===1084?"bda186":body)
    box(x,top+1.426,z,1.36,.23,1.815,trim)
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
