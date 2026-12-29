// Jimmy Carter Library and Museum — 2-level study with ribbon, rotunda, flag.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "jimmy_carter_library_and_museum", "title": "Jimmy Carter Library and Museum", "anchor": [-84.35684398, 33.7669795], "heading": 26.565, "description": "Jimmy Carter Library and Museum — 2-level study with ribbon, rotunda, flag.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 8 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/jimmy-carter-library-and-museum-wp", "license": "Qualla story overlay, textual facts", "facts": "On land once meant for a freeway interchange and once part of Sherman's headquarters, Atlanta's Jimmy Carter Library and Museum holds about 27 million pages of a presidency, a replica Oval Office and the Nobel Peace Prize." }, { "url": "https://www.openstreetmap.org/way/29094121", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 208 × 148 metres." }], "footprint": [207.954, 147.58] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":772,"rings":[[[-103.083,54.113],[-103.53,42.038],[-95.033,23.255],[-101.741,5.367],[-100.847,-6.261],[-92.797,-14.758],[-84.3,-17.889],[-85.194,-35.33],[-78.933,-47.405],[-63.281,-54.113],[-54.784,-50.535],[-48.075,-55.007],[-47.181,-59.927],[-35.553,-72.449],[-20.348,-73.343],[-10.062,-66.188],[-5.143,-54.113],[-6.037,-46.957],[14.534,-39.355],[26.609,-57.691],[36.448,-51.43],[40.026,-57.691],[47.628,-53.666],[44.051,-47.405],[53.442,-42.038],[48.075,-32.647],[67.753,-6.708],[74.014,14.758],[85.641,15.652],[98.163,25.044],[103.977,47.852],[97.716,62.163],[84.747,72.001],[67.753,73.79],[59.256,70.213],[44.498,51.877],[45.392,35.777],[49.864,26.833],[62.834,16.994],[51.653,-12.075],[34.212,-29.069],[20.348,-36.672],[17.218,-31.752],[-7.826,-41.591],[-23.926,-31.305],[-31.081,-32.199],[-41.814,-38.013],[-47.628,-18.336],[-57.914,-12.075],[-69.989,-11.628],[-64.622,3.578],[-68.647,17.889],[-76.25,22.808],[-75.803,25.938],[-71.778,27.28],[-61.492,41.144],[-62.834,54.113],[-69.542,63.057],[-68.647,67.082],[-71.331,70.66],[-88.325,72.449],[-91.455,68.424],[-91.008,64.846]]],"faces":[62,0,1,62,1,2,2,3,4,2,4,5,2,5,6,6,7,8,6,8,9,6,9,10,6,10,11,11,12,13,11,13,14,11,14,15,11,15,16,11,16,17,11,17,18,18,19,20,20,21,22,20,22,23,20,23,24,20,24,25,25,26,27,27,28,29,27,29,30,27,30,31,27,31,32,27,32,33,27,33,34,27,34,35,27,35,36,27,36,37,27,37,38,27,38,39,41,42,43,43,44,45,43,45,46,46,47,48,46,48,49,49,50,51,49,51,52,53,54,55,53,55,56,53,56,57,57,58,59,57,59,60,57,60,61,57,61,62,57,62,2,57,2,6,18,20,25,25,27,39,25,39,40,25,40,41,25,41,43,53,57,6,18,25,43,52,53,6,11,18,43,11,43,46,11,46,49,49,52,6,49,6,11],"w":207.954,"d":147.58,"h":8,"floors":1,"pitch":2.21,"bays":5.64,"features":[],"palette":["c9c6b4","718479","a8927a","344853","e2ded4"]};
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
  const ridgeNodes=[[-97.269,0.31194,53.442],[-93.0205,0.74373,44.0505],[-97.94,0.17584,8.497],[-93.915,0.55163,4.2485],[-89.6665,0.84584,2.683],[-81.6165,0.24557,-32.647],[-73.7905,0.70155,-36.001],[-69.542,1.03001,-34.212],[-66.1875,1.07876,-36.448],[-41.814,0.09624,-63.728],[-34.2115,0.47271,-64.175],[-29.0685,0.87289,-60.5975],[-26.609,1.31402,-54.56],[-27.056,1.30572,-50.982],[-16.7705,0.68094,-47.181],[25.491,0.41675,-45.3925],[42.038,0.2576,-52.548],[40.2495,0.3073,-49.4175],[44.945,0.00993,-46.734],[42.2615,0.39651,-42.0385],[61.0445,0.28541,-8.9445],[86.0885,0.22378,19.901],[88.9955,0.74553,31.305],[85.865,1.0887,38.4605],[79.3805,1.6247,43.3795],[70.8835,1.81,44.274],[66.635,1.5427,42.4855],[59.256,0.77502,33.3175],[59.703,0.3359,25.2675],[61.939,0.17782,20.7955],[68.424,0.40596,15.876],[62.8335,0.40162,1.3415],[6.261,0.20457,-39.1315],[-19.4535,0.1646,-36.895],[-24.82,0.54623,-39.802],[-49.864,0.28915,-25.044],[-55.9015,0.69849,-24.8205],[-69.318,0.30589,3.1305],[-73.1195,0.54578,5.59],[-68.6475,0.08695,33.541],[-69.3185,0.40165,40.0255],[-72.6725,0.77026,44.4975],[-70.4365,0.11191,66.8585],[-78.9335,0.26354,67.753],[-80.4985,0.41832,65.7405],[-80.275,0.54382,63.9515],[-82.2875,1.27947,43.156],[-76.921,0.05056,22.584],[31.3045,0.33452,-36.001],[49.864,0.34249,-22.361],[41.1435,0.43736,-30.858],[34.2115,0.35036,-34.6595],[20.1245,0.03572,-37.119],[-80.0515,1.05064,4.0245],[3.354,0.20205,-40.473],[-80.275,1.02847,2.4595],[-27.9505,1.11848,-48.299],[-44.9445,0.62949,-46.51],[-59.032,1.08519,-33.3175],[-77.1445,0.55828,-14.7585],[-99.207,0.20796,53.665667],[-96.523667,0.49582,43.379667],[-99.207,0.11723,7.453667],[-96.225667,0.36775,0.745333],[-90.71,0.6799,-3.130667],[-82.809,0.16371,-33.541333],[-75.504667,0.4677,-39.802333],[-67.455,0.75414,-40.845667],[-62.386333,0.82957,-41.143667],[-43.603,0.06416,-62.461],[-34.658667,0.31514,-66.933],[-26.161667,0.58193,-64.846],[-21.093333,0.90516,-58.436],[-19.751667,1.01767,-52.025667],[-13.192667,0.5116,-47.106333],[25.863667,0.27784,-49.492],[41.367333,0.17173,-54.262333],[42.709,0.20487,-50.833667],[44.647,0.00662,-46.957667],[45.988333,0.26434,-42.038333],[63.280667,0.19027,-8.199],[85.939333,0.14918,18.484667],[92.051333,0.49702,29.218],[91.902333,0.7258,41.591],[85.492333,1.15926,49.640667],[75.504667,1.38318,53.516333],[67.007667,1.20667,52.920333],[59.256,1.02846,45.616],[54.634667,0.5385,34.137333],[56.423333,0.22393,25.789333],[62.237333,0.11855,19.528333],[62.833667,0.26775,6.559],[9.913333,0.13638,-36.671667],[-20.944333,0.10973,-35.031667],[-26.907,0.3965,-37.267667],[-49.118667,0.19276,-22.808],[-56.572333,0.46895,-20.572],[-67.752667,0.20392,3.279667],[-71.628667,0.36385,9.689667],[-69.691,0.05797,31.454],[-66.709667,0.26777,40.398333],[-69.393,0.51351,47.702667],[-69.84,0.07461,66.933],[-76.399333,0.1757,68.722],[-83.107333,0.27888,67.976667],[-84.001667,0.46573,65.442333],[-85.194333,1.04861,50.386],[-82.958333,0.47951,22.807667],[33.019,0.71579,-41.144],[57.914,0.36415,-9.988],[44.646667,0.29157,-24.597],[34.211667,0.23357,-32.796],[20.199,0.02382,-36.97],[-76.548333,0.03015,23.702],[18.261,0.17161,-37.864333],[-78.784333,0.8447,10.285667],[-13.789,0.45396,-45.317667],[-32.571667,0.74565,-44.870333],[-53.292667,0.72346,-34.882667],[-76.846333,0.68565,-2.236333],[-67.454667,1.17524,-28.174667]];
  const facets=[123,62,63,123,63,1,123,1,0,123,0,62,124,62,64,124,64,2,124,2,1,124,1,63,124,63,62,125,2,65,125,65,4,125,4,3,125,3,2,126,2,66,126,66,5,126,5,4,126,4,65,126,65,2,127,2,67,127,67,6,127,6,5,127,5,66,127,66,2,128,6,68,128,68,8,128,8,7,128,7,6,129,6,69,129,69,9,129,9,8,129,8,68,129,68,6,130,6,70,130,70,10,130,10,9,130,9,69,130,69,6,131,6,71,131,71,11,131,11,10,131,10,70,131,70,6,132,11,72,132,72,13,132,13,12,132,12,11,133,11,73,133,73,14,133,14,13,133,13,72,133,72,11,134,11,74,134,74,15,134,15,14,134,14,73,134,73,11,135,11,75,135,75,16,135,16,15,135,15,74,135,74,11,136,11,76,136,76,17,136,17,16,136,16,75,136,75,11,137,11,77,137,77,18,137,18,17,137,17,76,137,76,11,138,18,78,138,78,20,138,20,19,138,19,18,139,20,79,139,79,22,139,22,21,139,21,20,140,20,80,140,80,23,140,23,22,140,22,79,140,79,20,141,20,81,141,81,24,141,24,23,141,23,80,141,80,20,142,20,82,142,82,25,142,25,24,142,24,81,142,81,20,143,25,83,143,83,27,143,27,26,143,26,25,144,27,84,144,84,29,144,29,28,144,28,27,145,27,85,145,85,30,145,30,29,145,29,84,145,84,27,146,27,86,146,86,31,146,31,30,146,30,85,146,85,27,147,27,87,147,87,32,147,32,31,147,31,86,147,86,27,148,27,88,148,88,33,148,33,32,148,32,87,148,87,27,149,27,89,149,89,34,149,34,33,149,33,88,149,88,27,150,27,90,150,90,35,150,35,34,150,34,89,150,89,27,151,27,91,151,91,36,151,36,35,151,35,90,151,90,27,152,27,92,152,92,37,152,37,36,152,36,91,152,91,27,153,27,93,153,93,38,153,38,37,153,37,92,153,92,27,154,27,94,154,94,39,154,39,38,154,38,93,154,93,27,155,41,95,155,95,43,155,43,42,155,42,41,156,43,96,156,96,45,156,45,44,156,44,43,157,43,97,157,97,46,157,46,45,157,45,96,157,96,43,158,46,98,158,98,48,158,48,47,158,47,46,159,46,99,159,99,49,159,49,48,159,48,98,159,98,46,160,49,100,160,100,51,160,51,50,160,50,49,161,49,101,161,101,52,161,52,51,161,51,100,161,100,49,162,53,102,162,102,55,162,55,54,162,54,53,163,53,103,163,103,56,163,56,55,163,55,102,163,102,53,164,53,104,164,104,57,164,57,56,164,56,103,164,103,53,165,57,105,165,105,59,165,59,58,165,58,57,166,57,106,166,106,60,166,60,59,166,59,105,166,105,57,167,57,107,167,107,61,167,61,60,167,60,106,167,106,57,168,57,108,168,108,62,168,62,61,168,61,107,168,107,57,169,57,109,169,109,2,169,2,64,169,64,62,169,62,108,169,108,57,170,57,110,170,110,6,170,6,67,170,67,2,170,2,109,170,109,57,171,18,111,171,111,25,171,25,82,171,82,20,171,20,78,171,78,18,172,25,112,172,112,39,172,39,94,172,94,27,172,27,83,172,83,25,173,25,113,173,113,40,173,40,39,173,39,112,173,112,25,174,25,114,174,114,41,174,41,40,174,40,113,174,113,25,175,25,115,175,115,43,175,43,95,175,95,41,175,41,114,175,114,25,176,53,116,176,116,6,176,6,110,176,110,57,176,57,104,176,104,53,177,18,117,177,117,43,177,43,115,177,115,25,177,25,111,177,111,18,178,52,118,178,118,6,178,6,116,178,116,53,178,53,52,179,11,119,179,119,43,179,43,117,179,117,18,179,18,77,179,77,11,180,11,120,180,120,46,180,46,97,180,97,43,180,43,119,180,119,11,181,11,121,181,121,49,181,49,99,181,99,46,181,46,120,181,120,11,182,49,122,182,122,6,182,6,118,182,118,52,182,52,101,182,101,49,183,49,121,183,121,11,183,11,71,183,71,6,183,6,122,183,122,49];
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
  if (has("flag") || has("sign")) {
    const x = front.x + front.dx * frontWidth * 0.29, z = front.z + front.dz * frontWidth * 0.29;
    if (has("flag")) {
      box(x, h - 0.43, z, 0.13, top - h + 5, 0.13, "77736f");
      box(x + 1.12, top + 3.18, z, 2.22, 1.14, 0.095, accent);
    } else {
      box(x, unit * 0.84, z, 0.82, h * 0.94, 1.66, accent);
      if (L) for (let k = 0; k < 6; k++) box(x, unit * 0.89 + h * k * 0.134, z, 0.91, h * 0.045, 1.72, trim);
    }
  }
  if (has("rotunda")) {
    const x = w * 0.22, z = d * 0.26, r = edge * 0.194;
    profile(x, z, [[-0.58, r], [h * 1.19, r], [h * 1.25, r * 1.09], [h * 1.35, 0.32 * r]], [body, trim, roof], S(9, 20, 37, 60));
    if (L) for (let j = 0; j < 23; j++) box(x + r * cos(tau * j / 23), h * 0.22, z + r * sin(tau * j / 23), 0.61, h * 0.78, 0.58, glass);
  }
  {
  // The visible facade follows the original exterior wall. All offsets are local metres.
  const tagged=k=>["veranda","pier"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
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
   const H=unit*.884
   slab(M,H,W*.847,.274,2.32,roof)
   for(let i=0;i<9;i++)slab(M+.787*W*(i/8-.5),0,.186,H,.216,trim,1.973)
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
