// Dusit Palace — 3-level study with veranda, pavilion.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "dusit_palace", "title": "Dusit Palace", "anchor": [100.51245088, 13.77419783], "heading": -18.435, "description": "Dusit Palace — 3-level study with veranda, pavilion.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 11 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/dusit-palace-wp", "license": "Qualla story overlay, textual facts", "facts": "A sprawling compound of royal residences born from one king's claustrophobia in the Grand Palace, where gardens replace walls and gate names are drawn from Chinese porcelain." }, { "url": "https://www.openstreetmap.org/way/31987914", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 132 × 72 metres." }], "footprint": [131.551, 71.784] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":737,"rings":[[[-65.775,-28.302],[-56.921,-35.892],[-40.793,-21.029],[-29.093,-21.345],[-21.187,-13.44],[-19.922,-4.585],[-4.427,9.012],[2.53,0.791],[1.581,-2.688],[1.581,-5.85],[3.162,-7.431],[6.957,-9.329],[10.752,-8.064],[15.495,-12.807],[17.709,-9.961],[36.682,-32.097],[65.775,-5.534],[58.502,0.474],[62.929,6.166],[55.34,16.286],[33.204,-2.688],[26.879,3.637],[28.46,5.218],[29.409,8.696],[27.512,14.388],[25.931,15.97],[19.922,18.183],[15.179,16.602],[13.598,18.183],[26.563,29.884],[21.82,34.627],[8.854,22.927],[-3.795,35.576],[-9.171,35.892],[-13.598,33.362],[-15.179,28.619],[-14.23,25.773],[-12.649,24.191],[-30.99,6.483],[-40.161,5.534],[-53.126,19.132],[-60.4,12.491],[-47.434,-1.107],[-47.434,-10.594]]],"faces":[43,0,1,43,1,2,43,2,3,43,3,4,43,4,5,43,5,6,7,8,9,7,9,10,7,10,11,7,11,12,7,12,13,7,13,14,14,15,16,14,16,17,14,17,18,18,19,20,21,22,23,21,23,24,21,24,25,21,25,26,21,26,27,21,27,28,28,29,30,28,30,31,31,32,33,31,33,34,31,34,35,31,35,36,31,36,37,31,37,38,39,40,41,39,41,42,39,42,43,39,43,6,6,7,14,14,18,20,14,20,21,14,21,28,14,28,31,38,39,6,6,14,31,6,31,38],"w":131.551,"d":71.784,"h":11,"floors":2,"pitch":1.78,"bays":3.43,"features":["dome","arch"],"palette":["e4e0d8","8b9186","8a5434","2d4654","f6f3ea"]};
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
  const ridgeNodes=[[-52.1775,0.6177,-23.243],[-44.1135,0.64481,-15.8115],[-38.2635,0.54544,-15.9695],[-34.3105,0.97721,-12.017],[-33.678,1.38,-7.5895],[-25.9305,0.75614,-0.791],[2.0555,0.04427,-2.5295],[2.846,0.1346,-3.32],[4.7435,0.33651,-4.269],[6.641,0.5267,-3.6365],[9.0125,0.26608,-6.008],[10.1195,0.37626,-4.585],[41.742,1,-7.7475],[38.1055,0.50549,-4.7435],[40.319,0.42884,-1.8975],[48.0665,0.67156,1.739],[28.144,0.05901,6.1665],[27.1955,0.2128,9.0125],[26.405,0.26599,9.8035],[23.4005,0.53206,10.91],[21.029,0.76444,10.1195],[20.2385,0.71457,10.91],[17.709,0.3564,26.405],[11.226,0.35647,20.555],[-0.1585,0.19036,29.4095],[-2.372,0.45209,28.1445],[-3.1625,0.69,25.773],[-2.688,0.76136,24.35],[-1.8975,0.7614,23.559],[-11.068,0.84301,14.705],[-50.2805,0.52387,9.0125],[-43.7975,0.52387,2.2135],[-43.7975,0.38695,-2.53],[-22.294,0.58223,7.273],[6.641,0.45746,-0.4745],[25.4565,0.85654,-6.3245],[22.294,0.85654,-3.162],[15.6535,1.19553,4.111],[13.2815,1.0955,6.483],[-17.7085,0.831,7.7475],[2.2135,1.0234,15.9695],[-56.71,0.4118,-24.929333],[-48.382667,0.4318,-22.505],[-39.106667,0.36362,-17.656],[-32.571333,0.65147,-15.126333],[-29.514333,0.92,-9.539667],[-23.927667,0.50409,-2.055667],[1.897333,0.02951,-2.582333],[2.424333,0.08974,-4.163333],[4.216333,0.23794,-5.323],[6.746333,0.35114,-5.534],[9.592333,0.17739,-6.693333],[11.911333,0.14278,-7.325667],[40.055333,1.03357,-15.864],[47.328667,1.16547,-5.007],[46.38,0.7847,-1.107],[50.491,0.44771,6.588],[28.249333,0.03934,5.850333],[27.933333,0.14187,8.907],[26.774,0.17733,11.331667],[24.244,0.3807,12.596667],[20.66,0.50962,12.807333],[18.552,0.49655,12.807333],[20.660333,0.2376,27.564667],[14.757333,0.23765,25.245667],[-1.370667,0.12691,31.465],[-4.638333,0.4283,30.727],[-6.641,0.76139,28.302667],[-6.851667,0.63943,25.773],[-6.008333,0.7067,24.297],[-11.595,0.562,17.867],[-51.229,0.34927,12.385667],[-49.331667,0.34925,5.639333],[-45.009667,0.25797,-2.055667],[-30.674,0.5502,1.317333],[5.270667,0.30497,-0.052667],[37.947333,0.2859,-2.161],[25.930667,0.57103,-3.004],[19.395333,0.79702,3.953],[13.387,0.68867,10.383],[-25.192667,0.38815,7.009667],[7.378667,0.84303,7.326],[-8.854333,0.61427,12.807333]];
  const facets=[85,43,44,85,44,1,85,1,0,85,0,43,86,43,45,86,45,2,86,2,1,86,1,44,86,44,43,87,43,46,87,46,3,87,3,2,87,2,45,87,45,43,88,43,47,88,47,4,88,4,3,88,3,46,88,46,43,89,43,48,89,48,5,89,5,4,89,4,47,89,47,43,90,43,49,90,49,6,90,6,5,90,5,48,90,48,43,91,7,50,91,50,9,91,9,8,91,8,7,92,7,51,92,51,10,92,10,9,92,9,50,92,50,7,93,7,52,93,52,11,93,11,10,93,10,51,93,51,7,94,7,53,94,53,12,94,12,11,94,11,52,94,52,7,95,7,54,95,54,13,95,13,12,95,12,53,95,53,7,96,7,55,96,55,14,96,14,13,96,13,54,96,54,7,97,14,56,97,56,16,97,16,15,97,15,14,98,14,57,98,57,17,98,17,16,98,16,56,98,56,14,99,14,58,99,58,18,99,18,17,99,17,57,99,57,14,100,18,59,100,59,20,100,20,19,100,19,18,101,21,60,101,60,23,101,23,22,101,22,21,102,21,61,102,61,24,102,24,23,102,23,60,102,60,21,103,21,62,103,62,25,103,25,24,103,24,61,103,61,21,104,21,63,104,63,26,104,26,25,104,25,62,104,62,21,105,21,64,105,64,27,105,27,26,105,26,63,105,63,21,106,21,65,106,65,28,106,28,27,106,27,64,106,64,21,107,28,66,107,66,30,107,30,29,107,29,28,108,28,67,108,67,31,108,31,30,108,30,66,108,66,28,109,31,68,109,68,33,109,33,32,109,32,31,110,31,69,110,69,34,110,34,33,110,33,68,110,68,31,111,31,70,111,70,35,111,35,34,111,34,69,111,69,31,112,31,71,112,71,36,112,36,35,112,35,70,112,70,31,113,31,72,113,72,37,113,37,36,113,36,71,113,71,31,114,31,73,114,73,38,114,38,37,114,37,72,114,72,31,115,39,74,115,74,41,115,41,40,115,40,39,116,39,75,116,75,42,116,42,41,116,41,74,116,74,39,117,39,76,117,76,43,117,43,42,117,42,75,117,75,39,118,39,77,118,77,6,118,6,49,118,49,43,118,43,76,118,76,39,119,6,78,119,78,14,119,14,55,119,55,7,119,7,6,120,14,79,120,79,20,120,20,59,120,59,18,120,18,58,120,58,14,121,14,80,121,80,21,121,21,20,121,20,79,121,79,14,122,14,81,122,81,28,122,28,65,122,65,21,122,21,80,122,80,14,123,14,82,123,82,31,123,31,67,123,67,28,123,28,81,123,81,14,124,38,83,124,83,6,124,6,77,124,77,39,124,39,38,125,6,84,125,84,31,125,31,82,125,82,14,125,14,78,125,78,6,126,6,83,126,83,38,126,38,73,126,73,31,126,31,84,126,84,6];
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
  if (has("lanterns") || has("pavilion")) {
    const n = has("lanterns") ? 3 : 1;
    for (let i = -n; i <= n; i += 2) {
      const x = i * w * 0.38 / n, a = Math.min(w * 0.34 / n, d * 0.55);
      box(x, h * 0.82, 0, a, h * 0.44, a, body);
      hip(x, h * 1.26 - 0.04, 0, a * 1.15, h * 0.43, a * 1.08, roof, 0.24);
      if (L) for (let s of [-1, 1]) for (let k = -1; k <= 1; k++) box(x + k * a * 0.25, h * 1.03, s * a * 0.5, a * 0.17, h * 0.155, 0.16, glass);
    }
  }
  {
  // The visible facade follows the original exterior wall. All offsets are local metres.
  const tagged=k=>["pier","cornice"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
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
