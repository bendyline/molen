// Musée de Cluny — 3-level study with cupola, ridge, gables.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "musee_de_cluny", "title": "Musée de Cluny", "anchor": [2.34377085, 48.85058225], "heading": 28.301, "description": "Musée de Cluny — 3-level study with cupola, ridge, gables.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 12 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/musee-de-cluny-wp", "license": "Qualla story overlay, textual facts", "facts": "A museum where Roman bathhouses and medieval tapestries share the same walls, the Musée de Cluny holds two thousand years of Parisian history in a single building." }, { "url": "https://www.openstreetmap.org/way/41874779", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 109 × 54 metres, mapped height 11 m." }], "footprint": [109.111, 53.573] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":291,"rings":[[[-52.456,14.528],[-54.555,4.301],[-37.217,0.643],[-39.452,-14.054],[-28.751,-15.273],[-30.376,-24.619],[-28.48,-21.097],[-17.779,-22.317],[-18.795,-26.313],[-15.815,-16.56],[15.408,-19.743],[18.93,-6.874],[50.492,-13.647],[54.555,2.337],[45.751,7.078],[43.245,-1.795],[36.133,-0.237],[36.201,1.998],[33.559,3.42],[31.663,-0.102],[11.683,4.978],[14.46,22.791],[18.862,20.42],[19.811,22.181],[13.647,25.5],[-5.114,26.516],[-5.249,22.046],[-14.596,23.671],[-16.492,5.384],[-20.962,5.52],[-16.086,4.03],[-16.695,-1.321],[-32.747,0.508],[-32.544,7.213],[-30.783,6.265],[-33.424,7.687],[-33.559,3.217],[-42.026,4.368],[-41.89,8.839],[-43.245,8.432],[-43.109,12.902]]],"faces":[39,40,0,39,0,1,2,3,4,4,5,6,4,6,7,7,8,9,9,10,11,12,13,14,12,14,15,12,15,16,16,17,18,16,18,19,21,22,23,21,23,24,21,24,25,21,25,26,26,27,28,28,29,30,33,34,35,33,35,36,37,38,39,37,39,1,37,1,2,2,4,7,2,7,9,2,9,11,11,12,16,11,16,19,11,19,20,20,21,26,20,26,28,20,28,30,20,30,31,32,33,36,32,36,37,32,37,2,32,2,11,11,20,31,11,31,32],"w":109.111,"d":53.573,"h":12,"floors":3,"pitch":3.36,"bays":4.4,"features":["gables"],"palette":["c9b596","575650","8a5434","2d4654","e4dac3"]};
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
  const ridgeNodes=[[-47.8505,0.47043,11.48],[-48.9,0.6776,6.3665],[-32.984,1.14363,-7.315],[-28.6155,0.13438,-18.185],[-23.265,0.61161,-18.795],[-16.797,0.02083,-19.4385],[1.5575,1.39836,-11.717],[48.1215,1.03078,-3.2845],[46.8685,1.05659,-7.721],[43.3125,1.07309,-6.942],[34.846,0.21255,1.5915],[33.898,0.42503,-0.1695],[17.1355,0.21249,22.486],[14.0535,0.21249,24.1455],[4.673,0.28276,24.6535],[4.6055,0.75782,22.4185],[-10.8705,1.00572,13.715],[-16.289,0.12499,4.707],[-32.984,0.00002,7.45],[-33.0515,0.09495,5.215],[-42.6355,0.1426,6.4],[-48.2905,0.2818,4.3345],[-39.6215,0.2818,2.5055],[-27.498,0.97962,-10.837],[-26.516,1.62542,-7.9585],[-9.1435,1.64952,-3.1155],[27.5315,0.92766,-3.5555],[25.2965,0.98745,-3.488],[15.3065,1.0308,-0.948],[3.217,2.05708,13.512],[-2.4045,2.91784,5.181],[-2.2015,2.95243,4.504],[-2.506,2.9204,1.8285],[-33.153,0.09495,1.8625],[-37.3865,0.27361,2.438],[-34.982,0.4752,0.5755],[-6.9085,2.11712,-3.183],[1.1175,2.96,-4.0975],[-46.27,0.31362,11.954],[-50.085333,0.726,9.087],[-35.14,0.76242,-9.561333],[-29.202333,0.08959,-20.329667],[-25.003333,0.40774,-19.562333],[-17.463,0.01389,-21.73],[6.174333,0.93224,-14.392333],[50.266,0.68719,-1.410667],[46.496,0.72241,-2.788],[43.29,0.72928,-5.226333],[35.297667,0.1417,1.727],[33.785,0.28335,1.027],[17.711,0.14171,21.797333],[15.972667,0.14166,23.490667],[7.664333,0.18851,24.935667],[1.365667,0.50522,23.784333],[-12.112333,0.67048,17.033667],[-17.846667,0.08332,4.978],[-32.250333,0.00001,7.055],[-33.175667,0.06332,6.039],[-42.387,0.09507,7.213],[-46.608667,0.6396,5.700333],[-44.599333,0.18787,3.104],[-27.915667,0.65308,-12.315667],[-23.603667,1.21874,-12.744667],[-11.367333,1.74954,-7.597],[35.185,0.71539,-6.919333],[28.908667,0.61844,-2.404333],[20.758667,0.6872,-0.666],[6.964667,1.37138,16.605],[-3.352667,2.42317,10.802667],[-6.965,1.94523,4.797333],[-7.032667,1.94693,2.562333],[-32.95,0.0633,3.646],[-36.110667,0.18241,2.697667],[-37.33,0.24388,1.839667],[-17.011333,0.13149,-1.907667],[4.639333,1.97333,-1.072333],[-10.170667,1.41142,-2.562333]];
  const facets=[79,39,41,79,41,0,79,0,40,79,40,39,80,39,42,80,42,1,80,1,0,80,0,41,80,41,39,81,2,43,81,43,4,81,4,3,81,3,2,82,4,44,82,44,6,82,6,5,82,5,4,83,4,45,83,45,7,83,7,6,83,6,44,83,44,4,84,7,46,84,46,9,84,9,8,84,8,7,85,9,47,85,47,11,85,11,10,85,10,9,86,12,48,86,48,14,86,14,13,86,13,12,87,12,49,87,49,15,87,15,14,87,14,48,87,48,12,88,12,50,88,50,16,88,16,15,88,15,49,88,49,12,89,16,51,89,51,18,89,18,17,89,17,16,90,16,52,90,52,19,90,19,18,90,18,51,90,51,16,91,21,53,91,53,23,91,23,22,91,22,21,92,21,54,92,54,24,92,24,23,92,23,53,92,53,21,93,21,55,93,55,25,93,25,24,93,24,54,93,54,21,94,21,56,94,56,26,94,26,25,94,25,55,94,55,21,95,26,57,95,57,28,95,28,27,95,27,26,96,28,58,96,58,30,96,30,29,96,29,28,97,33,59,97,59,35,97,35,34,97,34,33,98,33,60,98,60,36,98,36,35,98,35,59,98,59,33,99,37,61,99,61,39,99,39,38,99,38,37,100,37,62,100,62,1,100,1,42,100,42,39,100,39,61,100,61,37,101,37,63,101,63,2,101,2,1,101,1,62,101,62,37,102,2,64,102,64,7,102,7,45,102,45,4,102,4,43,102,43,2,103,2,65,103,65,9,103,9,46,103,46,7,103,7,64,103,64,2,104,2,66,104,66,11,104,11,47,104,47,9,104,9,65,104,65,2,105,11,67,105,67,16,105,16,50,105,50,12,105,12,11,106,11,68,106,68,19,106,19,52,106,52,16,106,16,67,106,67,11,107,11,69,107,69,20,107,20,19,107,19,68,107,68,11,108,20,70,108,70,26,108,26,56,108,56,21,108,21,20,109,20,71,109,71,28,109,28,57,109,57,26,109,26,70,109,70,20,110,20,72,110,72,30,110,30,58,110,58,28,110,28,71,110,71,20,111,20,73,111,73,31,111,31,30,111,30,72,111,72,20,112,32,74,112,74,36,112,36,60,112,60,33,112,33,32,113,32,75,113,75,37,113,37,36,113,36,74,113,74,32,114,32,76,114,76,2,114,2,63,114,63,37,114,37,75,114,75,32,115,32,77,115,77,11,115,11,66,115,66,2,115,2,76,115,76,32,116,11,78,116,78,31,116,31,73,116,73,20,116,20,69,116,69,11,117,11,77,117,77,32,117,32,31,117,31,78,117,78,11];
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
  if (L || pts.length < 45) {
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
  const fill = linked ? 0.89 : has("few") ? 0.3 : 0.54, occupied = has("glass") ? 0.81 : linked ? 0.57 : 0.51;
  const frontWidth = front?.length ?? w;
  let budget = S(0, 122, 620, 2380);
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
  if (has("spire") || has("tower") || has("twin") || has("cupola") || has("clock")) {
    const q = has("cupola") ? 0.078 : has("twin") ? 0.088 : 0.108;
    const R = Math.max(1.06, Math.min(edge * q, 10)), H = has("tower") ? h * 2.17 : has("spire") ? h * 1.63 : Math.min(h * 0.54, 2.97 * R);
    for (let s of has("twin") ? [-1, 1] : [has("tower") || has("clock") ? 1 : 0]) {
      const x = w * 0.365 * s, z = s ? d * 0.31 : 0, y = top + H;
      box(x, h * 0.81, z, R * 2, y - 0.81 * h, R * 2, body);
      box(x, y - 0.47, z, 2.21 * R, 0.48, R * 2.21, trim);
      const t = has("spire") ? Math.min(4 * R, h * 1.65) : 1.68 * R;
      profile(x, z, [[y - 0.04, 1.18 * R], [y + 0.22 * t, 1.03 * R], [y + 0.87 * t, 0.24 * R], [y + t, 0.1 * R]], roof, S(5, 8, 14, 22));
      if (L) for (let k of [-1, 1]) {
        box(x, y - H * 0.79, z + k * R, 0.66 * R, H * 0.48, 0.18, glass);
        box(x + k * R, y - H * 0.79, z, 0.18, H * 0.48, 0.66 * R, glass);
      }
      if (has("tower")) beam([x, y + t - 0.2, z], [x, y + t + R, z], R * 0.055, "cea246");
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
  const tagged=k=>["cylinder","sash"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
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
    const isCourt=layout.rank===291,R=Math.min(12,edge*.123),X=isCourt?w*.18:0,Z=isCourt?d*.391:0,H=h*(isCourt?1.436:1.32)
    profile(X,Z,[[h-.27,R],[H-.42,R],[H-.35,R*1.069],[H+.12,R*1.069]],[body,trim,trim],S(8,14,22,34))
    if(isCourt)profile(X,Z,[[-.04,R],[h-.13,R]],body,S(8,14,22,34))
    if(L)for(let j=0;j<18&&room(24);j++){
      const t=tau*j/18
      box(X+R*cos(t),H-.73,Z+R*sin(t),.184,.699,.184,trim)
      if(isCourt&&j%3===0)box(X+R*cos(t),h*.607,Z+R*sin(t),.481,1.89,.481,glass)
    }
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
