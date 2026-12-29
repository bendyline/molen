// Dunster Castle — 3-level study with parapet, keeps, arch.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "dunster_castle", "title": "Dunster Castle", "anchor": [-3.44376127, 51.18164704], "heading": -56.31, "description": "Dunster Castle — 3-level study with parapet, keeps, arch.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 12 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/dunster-castle-wp", "license": "Qualla story overlay, textual facts", "facts": "A castle that has been fortified, besieged, sold, redecorated, stuffed with a polar bear, and finally given to the nation -- occupied by just two families across nearly a thousand years." }, { "url": "https://www.openstreetmap.org/way/279579285", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 62 × 33 metres." }], "footprint": [62.404, 33.005] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":1322,"rings":[[[-20.94,-7.072],[-16.78,-6.24],[-16.502,-7.627],[-5.686,-7.627],[-5.408,-5.408],[-3.19,-5.686],[-1.248,-0.971],[2.357,-0.971],[3.467,-6.518],[9.846,-5.963],[9.569,-0.971],[15.948,-0.416],[15.948,-4.022],[14.561,-4.299],[14.006,-5.131],[14.006,-8.737],[17.612,-8.737],[17.612,-15.948],[23.991,-15.393],[25.655,-16.502],[26.21,-15.67],[31.202,-15.393],[30.37,-4.022],[31.202,-4.576],[30.925,0.416],[29.538,0.139],[28.706,0.693],[30.092,0.971],[29.26,5.131],[27.874,4.854],[27.042,5.408],[24.268,4.854],[23.436,9.014],[19.831,9.014],[19.276,15.393],[17.612,16.502],[14.006,16.502],[12.065,15.393],[11.787,9.569],[3.19,9.291],[0.139,10.123],[0.416,12.342],[-1.248,13.451],[-4.022,12.897],[-5.686,14.006],[-11.233,12.897],[-12.342,11.233],[-12.065,9.846],[-13.451,9.569],[-16.78,11.787],[-18.444,9.291],[-19.831,9.014],[-20.108,10.401],[-21.772,11.51],[-23.159,11.233],[-25.655,9.291],[-31.202,8.182],[-30.647,1.803],[-24.823,-2.08],[-22.049,-1.525]]],"faces":[59,0,1,1,2,3,1,3,4,4,5,6,7,8,9,7,9,10,7,10,11,12,13,14,12,14,15,12,15,16,16,17,18,16,18,19,16,19,20,16,20,21,16,21,22,22,23,24,22,24,25,22,25,26,26,27,28,26,28,29,26,29,30,26,30,31,31,32,33,33,34,35,33,35,36,33,36,37,33,37,38,33,38,39,40,41,42,40,42,43,40,43,44,40,44,45,40,45,46,40,46,47,40,47,48,48,49,50,48,50,51,51,52,53,51,53,54,51,54,55,51,55,56,51,56,57,51,57,58,51,58,59,51,59,1,51,1,4,51,4,6,51,6,7,51,7,11,11,12,16,11,16,22,11,22,26,11,26,31,11,31,33,11,33,39,11,39,40,11,40,48,11,48,51],"w":62.404,"d":33.005,"h":12,"floors":3,"pitch":1.3,"bays":3.9,"features":["battlements","parapet"],"palette":["bf9278","665957","843829","344554","dcb493"]};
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
  const ridgeNodes=[[-19.4145,0.24443,-3.8825],[-11.233,0.07991,-6.9335],[-11.094,0.20776,-5.824],[-3.328,0.12426,-3.1895],[6.1015,0.32393,-3.467],[5.963,0.40745,-0.971],[9.1525,0.05767,-0.6935],[14.977,0.04075,-4.5765],[14.977,0.11189,-6.3795],[16.78,0.27166,-6.3795],[20.8015,0.36753,-12.065],[21.6335,0.34194,-12.6195],[21.911,0.38692,-12.2035],[24.407,0.38647,-12.065],[23.991,0.75292,-6.3795],[30.6475,0.04609,-1.803],[29.954,0.12677,-1.9415],[29.538,0.17286,-1.6645],[28.983,0.08145,2.912],[28.29,0.16288,2.7735],[27.874,0.20363,3.0505],[26.487,0.28517,2.7735],[22.0495,0.20367,6.934],[18.7215,0.08997,12.758],[16.9185,0.29695,12.758],[15.948,0.4139,12.2035],[15.809,0.45894,9.2915],[11.5105,0.04694,9.1525],[-0.5545,0.10305,11.787],[-1.9415,0.20368,11.51],[-2.7735,0.12225,12.0645],[-5.547,0.23045,11.51],[-6.1015,0.34566,10.678],[-5.963,0.40331,9.9845],[-6.656,0.44815,9.846],[-15.9475,0.17284,9.43],[-16.641,0.17284,9.2915],[-20.8015,0.05765,10.262],[-21.495,0.11525,10.1235],[-22.743,0.21865,9.1525],[-25.5165,0.08143,8.598],[-25.239,0.4481,5.4085],[-22.327,0.57613,3.467],[-20.94,0.62051,3.7445],[-18.3055,0.54651,1.387],[-12.6195,0.9,1.803],[-10.5395,0.6938,4.0215],[-8.737,0.773,4.0215],[-1.9415,0.6125,4.299],[16.78,0.11521,-4.5765],[23.159,0.72191,-2.219],[22.327,0.5876,0.1385],[20.108,0.56743,2.219],[17.8895,0.58757,4.299],[9.569,0.58274,4.4375],[8.0435,0.52915,4.8535],[1.2485,0.58298,4.5765],[-19.923,0.16295,-4.945667],[-12.989333,0.05328,-7.164667],[-9.291333,0.13851,-6.425],[-3.282,0.08284,-4.021667],[5.223333,0.21596,-4.484],[7.257333,0.27659,-2.635],[9.291333,0.03845,-0.786],[14.838333,0.02716,-4.484],[14.653333,0.07459,-5.963333],[15.855333,0.1811,-7.165333],[19.738333,0.24502,-13.359333],[22.419333,0.22796,-13.544],[23.159,0.20997,-13.636333],[25.008,0.2716,-13.266667],[26.394667,0.50195,-9.384],[30.832333,0.03073,-2.727333],[30.277667,0.08451,-1.155667],[29.538,0.13855,-1.063333],[29.352667,0.0543,2.265],[28.613333,0.10859,3.559333],[27.874,0.13855,3.651667],[26.672,0.19012,3.651667],[22.511667,0.13578,7.627333],[18.906333,0.05998,13.636333],[17.149667,0.25795,14.006],[15.300667,0.33021,13.636333],[14.561,0.30964,11.325333],[11.602667,0.03129,9.291333],[-0.231,0.0687,11.972],[-1.710333,0.13579,12.157],[-3.189667,0.0815,12.342],[-5.593333,0.15363,12.342],[-7.812,0.24444,11.417667],[-8.089333,0.35309,10.400667],[-8.459,0.40741,9.846],[-16.225,0.11522,10.215667],[-17.242,0.11522,9.291333],[-20.570333,0.03843,10.308333],[-21.587333,0.07683,10.585667],[-22.881667,0.14577,9.846],[-25.562667,0.05429,8.829],[-27.226667,0.29873,6.333],[-25.100333,0.46092,2.912333],[-22.234333,0.38408,1.803],[-19.553333,0.36434,0.416333],[-14.006333,0.69564,-0.878],[-8.829,0.8247,0.878333],[-6.240667,0.69143,2.357333],[-0.508667,0.40485,2.542333],[16.502667,0.07681,-4.391667],[21.31,0.61934,-4.391667],[25.008,0.48127,-1.248333],[22.974,0.39174,1.710333],[20.015667,0.48885,4.484],[12.989667,0.43802,5.963],[6.425667,0.35276,6.332667],[0.878667,0.38865,6.425333],[-5.778,0.81389,6.055667]];
  const facets=[117,59,60,117,60,1,117,1,0,117,0,59,118,1,61,118,61,3,118,3,2,118,2,1,119,1,62,119,62,4,119,4,3,119,3,61,119,61,1,120,4,63,120,63,6,120,6,5,120,5,4,121,7,64,121,64,9,121,9,8,121,8,7,122,7,65,122,65,10,122,10,9,122,9,64,122,64,7,123,7,66,123,66,11,123,11,10,123,10,65,123,65,7,124,12,67,124,67,14,124,14,13,124,13,12,125,12,68,125,68,15,125,15,14,125,14,67,125,67,12,126,12,69,126,69,16,126,16,15,126,15,68,126,68,12,127,16,70,127,70,18,127,18,17,127,17,16,128,16,71,128,71,19,128,19,18,128,18,70,128,70,16,129,16,72,129,72,20,129,20,19,129,19,71,129,71,16,130,16,73,130,73,21,130,21,20,130,20,72,130,72,16,131,16,74,131,74,22,131,22,21,131,21,73,131,73,16,132,22,75,132,75,24,132,24,23,132,23,22,133,22,76,133,76,25,133,25,24,133,24,75,133,75,22,134,22,77,134,77,26,134,26,25,134,25,76,134,76,22,135,26,78,135,78,28,135,28,27,135,27,26,136,26,79,136,79,29,136,29,28,136,28,78,136,78,26,137,26,80,137,80,30,137,30,29,137,29,79,137,79,26,138,26,81,138,81,31,138,31,30,138,30,80,138,80,26,139,31,82,139,82,33,139,33,32,139,32,31,140,33,83,140,83,35,140,35,34,140,34,33,141,33,84,141,84,36,141,36,35,141,35,83,141,83,33,142,33,85,142,85,37,142,37,36,142,36,84,142,84,33,143,33,86,143,86,38,143,38,37,143,37,85,143,85,33,144,33,87,144,87,39,144,39,38,144,38,86,144,86,33,145,40,88,145,88,42,145,42,41,145,41,40,146,40,89,146,89,43,146,43,42,146,42,88,146,88,40,147,40,90,147,90,44,147,44,43,147,43,89,147,89,40,148,40,91,148,91,45,148,45,44,148,44,90,148,90,40,149,40,92,149,92,46,149,46,45,149,45,91,149,91,40,150,40,93,150,93,47,150,47,46,150,46,92,150,92,40,151,40,94,151,94,48,151,48,47,151,47,93,151,93,40,152,48,95,152,95,50,152,50,49,152,49,48,153,48,96,153,96,51,153,51,50,153,50,95,153,95,48,154,51,97,154,97,53,154,53,52,154,52,51,155,51,98,155,98,54,155,54,53,155,53,97,155,97,51,156,51,99,156,99,55,156,55,54,156,54,98,156,98,51,157,51,100,157,100,56,157,56,55,157,55,99,157,99,51,158,51,101,158,101,57,158,57,56,158,56,100,158,100,51,159,51,102,159,102,58,159,58,57,159,57,101,159,101,51,160,51,103,160,103,59,160,59,58,160,58,102,160,102,51,161,51,104,161,104,1,161,1,60,161,60,59,161,59,103,161,103,51,162,51,105,162,105,4,162,4,62,162,62,1,162,1,104,162,104,51,163,51,106,163,106,6,163,6,63,163,63,4,163,4,105,163,105,51,164,51,107,164,107,7,164,7,6,164,6,106,164,106,51,165,51,108,165,108,11,165,11,66,165,66,7,165,7,107,165,107,51,166,11,109,166,109,16,166,16,69,166,69,12,166,12,11,167,11,110,167,110,22,167,22,74,167,74,16,167,16,109,167,109,11,168,11,111,168,111,26,168,26,77,168,77,22,168,22,110,168,110,11,169,11,112,169,112,31,169,31,81,169,81,26,169,26,111,169,111,11,170,11,113,170,113,33,170,33,82,170,82,31,170,31,112,170,112,11,171,11,114,171,114,39,171,39,87,171,87,33,171,33,113,171,113,11,172,11,115,172,115,40,172,40,39,172,39,114,172,114,11,173,11,116,173,116,48,173,48,94,173,94,40,173,40,115,173,115,11,174,11,108,174,108,51,174,51,96,174,96,48,174,48,116,174,116,11];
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
  let budget = S(0, 81, 264, 528);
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
  if (has("keeps") || has("bastions") || has("battlements")) {
    const R = edge * 0.139, n = S(6, 11, 21, 36);
    for (let x of [-w * 0.38, w * 0.38]) for (let z of [-d * 0.38, d * 0.38]) {
      const H = h * (has("keeps") ? 1.4 : 1.22);
      if (has("keeps")) box(x, -0.47, z, 2 * R, H + 0.47, 2 * R, body);
      else profile(x, z, [[-0.8, R], [H - 0.86, R], [H - 0.44, R * 1.04], [H, R * 1.05]], [body, accent, trim], n);
      if (has("bastions")) profile(x, z, [[H - 0.12, 1.12 * R], [H + R * 1.97, 0.4 * R], [H + 2.91 * R, 0.16]], roof, n);
      else if (L) for (let k = 0; k < 13; k++) box(x + R * 0.9 * cos(tau * k / 13), H - 0.05, z + R * 0.9 * sin(tau * k / 13), 0.91, 0.92, 0.86, body);
      if (L) for (let k = 0; k < 4; k++) for (let j = 1; j <= 3; j++) box(x + R * cos(k * tau / 4), H * (j * 0.246), z + R * sin(k * tau / 4), 0.53, 1.41, 0.56, glass);
    }
  }

  {
  // The visible facade follows the original exterior wall. All offsets are local metres.
  const tagged=k=>["crenel","sash"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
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

  if(layout.rank===1723){
    const R=edge*.378
    profile(0,0,[[h-.091,R],[h+2.297,R],[h+2.69,R*1.09]],body,S(10,18,31,49))
    if(L)for(let j=0;j<42&&room(24);j++){
      const x=R*cos(j*tau/42),z=R*sin(j*tau/42)
      box(x,h+2.483,z,.72,1.182,.712,body)
      box(x*1.039,h+1.962,z*1.039,.447,.523,.447,trim)
    }
  }else for(let j=0;j<12;j++)slab(W*(j+.5)/12,h,.498,.728,.817,trim)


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
