// Geevor Tin Mine — 1-level study with shed, chimney.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "geevor_tin_mine", "title": "Geevor Tin Mine", "anchor": [-5.67635188, 50.15289894], "heading": 39.472, "description": "Geevor Tin Mine — 1-level study with shed, chimney.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 6 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/geevor-tin-mine-wp", "license": "Qualla story overlay, textual facts", "facts": "When Geevor's pumps fell silent in May 1991, eighty years of underground labor flooded with seawater, drowning a way of life that had defined this stretch of Cornish cliff for centuries." }, { "url": "https://www.openstreetmap.org/way/232481445", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 167 × 70 metres." }], "footprint": [166.601, 69.61] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":1696,"rings":[[[-83.3,10.421],[-83.3,-11.602],[-43.977,-14.19],[-44.114,-12.782],[-25.542,-13.827],[-25.406,-15.234],[-7.969,-19.23],[9.558,-16.824],[10.376,-25.269],[21.001,-24.952],[21.955,-34.805],[35.259,-32.807],[33.534,-22.318],[39.8,-21.001],[39.936,-22.409],[43.523,-22.772],[40.345,-4.609],[50.198,-3.655],[50.334,-5.063],[61.459,-2.566],[61.595,-3.973],[76.171,-0.431],[77.352,-5.29],[82.983,-4.745],[81.666,1.521],[83.073,1.657],[83.3,6.652],[74.991,4.427],[75.49,6.607],[69.224,5.29],[67.498,15.779],[50.743,12.737],[52.196,5.063],[43.115,3.474],[41.662,11.148],[33.988,9.695],[33.67,20.32],[49.926,21.183],[47.928,34.487],[23.362,31.399],[24.952,22.318],[22.136,22.045],[21.773,18.458],[17.55,18.05],[14.508,34.805],[-25.542,30.219],[-22.727,8.469],[-26.949,8.06],[-25.633,1.794],[-32.035,1.884],[-31.309,9.059],[-48.336,8.832],[-48.745,13.055],[-60.778,12.601],[-60.551,17.595],[-69.133,18.186],[-69.496,14.599],[-77.307,14.553],[-77.534,9.558]]],"faces":[58,0,1,58,1,2,58,2,3,58,3,4,4,5,6,4,6,7,7,8,9,9,10,11,9,11,12,9,12,13,13,14,15,13,15,16,17,18,19,19,20,21,21,22,23,21,23,24,24,25,26,24,26,27,27,28,29,29,30,31,29,31,32,29,32,33,33,34,35,36,37,38,36,38,39,36,39,40,36,40,41,36,41,42,43,44,45,43,45,46,46,47,48,49,50,51,51,52,53,53,54,55,53,55,56,53,56,57,53,57,58,53,58,4,53,4,7,7,9,13,7,13,16,17,19,21,17,21,24,17,24,27,17,27,29,17,29,33,17,33,35,35,36,42,35,42,43,35,43,46,35,46,48,49,51,53,49,53,7,49,7,16,49,16,17,17,35,48,17,48,49],"w":166.601,"d":69.61,"h":6,"floors":1,"pitch":2.67,"bays":4.18,"features":["shed","chimney"],"palette":["bfb5a5","625f62","8a7960","3a4a54","e3d8c5"]};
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
  const ridgeNodes=[[-80.417,0.33629,-1.022],[-60.7555,1.25353,-2.316],[-60.824,1.33495,-1.612],[-51.538,1.33261,-2.1345],[-16.7555,0.07821,-16.5285],[-7.992,0.44334,-15.3255],[15.2795,0.49374,-20.888],[28.13,0.57654,-28.8795],[27.2675,0.7462,-23.635],[30.4005,0.37313,-22.9765],[41.6615,0.0809,-21.8865],[40.0725,0.19608,-12.805],[55.8285,0.08186,-3.1105],[68.815,0.08161,-1.4985],[79.577,0.28871,-2.588],[78.9185,0.33705,0.545],[82.483,0.08162,4.0865],[78.3285,0.26442,2.974],[72.1075,0.11844,4.8585],[59.9835,0.61989,9.0135],[60.71,0.90734,5.1765],[56.1695,0.47025,4.382],[38.5515,0.45552,6.5845],[40.799,0.71609,27.4035],[28.516,0.48074,25.8595],[29.311,0.52164,21.319],[27.903,0.36882,21.1825],[27.7215,0.4702,19.389],[-3.996,0.99104,24.1345],[-2.5885,2.27,13.2595],[-24.18,0.24588,5.1315],[-40.1855,0.41786,5.358],[-54.557,0.24702,10.7165],[-64.9555,0.29149,15.3935],[-65.137,0.50165,13.6],[-69.0425,0.13042,13.577],[-69.156,0.41245,11.0795],[-43.16,1.10967,-0.613],[-25.61,0.45557,-2.1115],[24.679,0.82484,-18.9125],[24.9515,1.68331,-10.7165],[63.1845,0.17498,-2.043],[65.932,0.20993,-1.067],[62.5945,0.36893,0.386],[59.711,0.42974,0.8175],[46.6565,0.45366,-0.0905],[42.093,0.13044,3.02],[27.8805,0.6968,14.0765],[25.769,0.70948,13.8725],[5.6305,1.73993,9.082],[4.1775,2.11977,5.7445],[-46.4065,0.18839,7.2425],[-11.2385,1.2519,-7.47],[4.155,1.87247,-1.3625],[9.0815,1.85999,-0.8855],[12.2825,1.88095,-0.9305],[-81.378,0.22419,2.792333],[-68.270333,0.83569,-5.411333],[-55.208333,0.88996,-5.804667],[-49.063333,0.95112,-5.683667],[-19.639,0.05214,-16.097],[-7.984333,0.29556,-16.627],[13.645,0.32916,-22.348333],[26.071667,0.38436,-30.854667],[29.931333,0.49747,-26.692333],[31.445,0.24875,-22.757],[41.086333,0.05394,-22.060667],[41.222667,0.13072,-16.127333],[53.997,0.05457,-3.761333],[66.408333,0.05441,-2.323333],[78.835333,0.19247,-3.488667],[80.273333,0.2247,-1.218333],[82.679667,0.05441,3.276667],[79.985667,0.17628,4.2],[73.235,0.07896,5.441333],[62.488333,0.41326,11.268667],[57.387667,0.65216,7.696667],[54.845,0.3135,4.609],[39.588333,0.30368,8.105667],[43.841333,0.52068,25.33],[34.986667,0.4774,28.735333],[27.328,0.32049,24.679],[26.919333,0.24588,21.561],[25.859667,0.26084,20.274333],[2.172,0.66069,27.691333],[-10.239667,1.51333,18.912667],[-25.103,0.16392,6.107667],[-37.226667,0.27858,6.591667],[-52.619667,0.16468,11.496],[-63.487333,0.19432,16.127333],[-66.469,0.33443,15.128667],[-69.193667,0.08695,13.917667],[-71.873,0.27384,12.237333],[-54.618,1.01771,2.777333],[-25.587333,0.9093,-6.016667],[23.453,0.54989,-20.925667],[29.901,1.04332,-14.144667],[62.609333,0.14021,-2.217333],[69.345,0.13995,-0.855],[68.951667,0.33433,0.764333],[64.804333,0.59097,2.020667],[54.179,0.4551,1.703],[42.433667,0.08696,3.171333],[29.810333,0.46454,16.157667],[24.437,0.47299,15.401],[9.603667,1.15996,12.071333],[-4.790667,2.10289,6.652667],[-47.049667,0.12559,7.772333],[-27.751667,0.30365,-0.779667],[5.956,1.24831,-6.516333],[19.502667,2.06995,-2.126667],[19.517667,1.81458,2.611333],[-2.49,2.13622,0.007667]];
  const facets=[115,58,59,115,59,1,115,1,0,115,0,58,116,58,60,116,60,2,116,2,1,116,1,59,116,59,58,117,58,61,117,61,3,117,3,2,117,2,60,117,60,58,118,58,62,118,62,4,118,4,3,118,3,61,118,61,58,119,4,63,119,63,6,119,6,5,119,5,4,120,4,64,120,64,7,120,7,6,120,6,63,120,63,4,121,7,65,121,65,9,121,9,8,121,8,7,122,9,66,122,66,11,122,11,10,122,10,9,123,9,67,123,67,12,123,12,11,123,11,66,123,66,9,124,9,68,124,68,13,124,13,12,124,12,67,124,67,9,125,13,69,125,69,15,125,15,14,125,14,13,126,13,70,126,70,16,126,16,15,126,15,69,126,69,13,127,17,71,127,71,19,127,19,18,127,18,17,128,19,72,128,72,21,128,21,20,128,20,19,129,21,73,129,73,23,129,23,22,129,22,21,130,21,74,130,74,24,130,24,23,130,23,73,130,73,21,131,24,75,131,75,26,131,26,25,131,25,24,132,24,76,132,76,27,132,27,26,132,26,75,132,75,24,133,27,77,133,77,29,133,29,28,133,28,27,134,29,78,134,78,31,134,31,30,134,30,29,135,29,79,135,79,32,135,32,31,135,31,78,135,78,29,136,29,80,136,80,33,136,33,32,136,32,79,136,79,29,137,33,81,137,81,35,137,35,34,137,34,33,138,36,82,138,82,38,138,38,37,138,37,36,139,36,83,139,83,39,139,39,38,139,38,82,139,82,36,140,36,84,140,84,40,140,40,39,140,39,83,140,83,36,141,36,85,141,85,41,141,41,40,141,40,84,141,84,36,142,36,86,142,86,42,142,42,41,142,41,85,142,85,36,143,43,87,143,87,45,143,45,44,143,44,43,144,43,88,144,88,46,144,46,45,144,45,87,144,87,43,145,46,89,145,89,48,145,48,47,145,47,46,146,49,90,146,90,51,146,51,50,146,50,49,147,51,91,147,91,53,147,53,52,147,52,51,148,53,92,148,92,55,148,55,54,148,54,53,149,53,93,149,93,56,149,56,55,149,55,92,149,92,53,150,53,94,150,94,57,150,57,56,150,56,93,150,93,53,151,53,95,151,95,58,151,58,57,151,57,94,151,94,53,152,53,96,152,96,4,152,4,62,152,62,58,152,58,95,152,95,53,153,53,97,153,97,7,153,7,64,153,64,4,153,4,96,153,96,53,154,7,98,154,98,13,154,13,68,154,68,9,154,9,65,154,65,7,155,7,99,155,99,16,155,16,70,155,70,13,155,13,98,155,98,7,156,17,100,156,100,21,156,21,72,156,72,19,156,19,71,156,71,17,157,17,101,157,101,24,157,24,74,157,74,21,157,21,100,157,100,17,158,17,102,158,102,27,158,27,76,158,76,24,158,24,101,158,101,17,159,17,103,159,103,29,159,29,77,159,77,27,159,27,102,159,102,17,160,17,104,160,104,33,160,33,80,160,80,29,160,29,103,160,103,17,161,17,105,161,105,35,161,35,81,161,81,33,161,33,104,161,104,17,162,35,106,162,106,42,162,42,86,162,86,36,162,36,35,163,35,107,163,107,43,163,43,42,163,42,106,163,106,35,164,35,108,164,108,46,164,46,88,164,88,43,164,43,107,164,107,35,165,35,109,165,109,48,165,48,89,165,89,46,165,46,108,165,108,35,166,49,110,166,110,53,166,53,91,166,91,51,166,51,90,166,90,49,167,49,111,167,111,7,167,7,97,167,97,53,167,53,110,167,110,49,168,49,112,168,112,16,168,16,99,168,99,7,168,7,111,168,111,49,169,49,113,169,113,17,169,17,16,169,16,112,169,112,49,170,17,114,170,114,48,170,48,109,170,109,35,170,35,105,170,105,17,171,17,113,171,113,49,171,49,48,171,48,114,171,114,17];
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
  if (has("hangar") || has("shed")) {
    const n = has("hangar") ? 4 : 6, b = w / n;
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * b - w * 0.5;
      const H = Math.min(b * 0.39, h * 0.92);
      hip(x, h + 0.032 + i * 8e-3, 0, b - 0.02, H, d, roof, 0.13);
      if (L) box(x, h + 0.43 * H, 0, b * 0.28, H * 0.22, d * 0.6, glass);
    }
  }
  if (has("chimney") || has("millwheel")) {
    const x = w * 0.39, z = d * 0.4;
    if (has("chimney")) profile(x, z, [[-0.61, 2.8], [h * 0.91, 2.6], [h * 2.41, 1.46], [h * 2.5, 1.72]], ["934434", "ae5b44", "c8986b"], S(6, 11, 19, 27));
    else for (let k = 0; k < 14; k++) {
      const p = (t) => [1.92 * cos(t), 2 + 1.92 * sin(t), d * 0.5 + 0.58];
      beam(p(k * tau / 14), p((k + 1) * tau / 14), 0.156, accent);
      if (L) beam([0, 2, d * 0.5 + 0.58], p(k * tau / 14), 0.055, roof);
    }
  }

  {
  // The visible facade follows the original exterior wall. All offsets are local metres.
  const tagged=k=>["sash","highbar"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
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
    if(L){
      let n=Math.max(4,Math.round(W/(layout.rank===1340?1.621:2.631))),B=W/n
      for(let j=0;j<n&&room(36);j++){
        let u=B*(j+.5),Y=layout.rank===1340?.791:.663
        slab(u,h*Y,B*.721,h*(.944-Y),.234,glass)
        slab(u,h*Y-.091,B*.911,.139,.284,trim)
        if(L>1)slab(u,h*Y,.069,h*(.944-Y),.138,trim,.132)
      }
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
