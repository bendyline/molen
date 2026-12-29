// Philbrook Museum of Art — 2-level study with arch, pavilion.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "philbrook_museum_of_art", "title": "Philbrook Museum of Art", "anchor": [-95.96991748, 36.12377478], "heading": -86.82, "description": "Philbrook Museum of Art — 2-level study with arch, pavilion.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 10 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/philbrook-museum-of-art-wp", "license": "Qualla story overlay, textual facts", "facts": "Oil pioneer Waite Phillips's glittering Italian Renaissance-style villa in Tulsa became the Philbrook Museum of Art, where painted-plaster illusions, a flapper mural and gardens modeled on a 16th-century Roman estate frame collections from around the world." }, { "url": "https://www.openstreetmap.org/way/71580312", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 146 × 70 metres." }], "footprint": [146.274, 69.837] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":836,"rings":[[[-10.955,-33.864],[-10.623,-27.874],[2.413,-27.596],[2.136,-32.589],[11.122,-33.088],[11.344,-29.094],[16.17,-32.367],[16.059,-34.364],[26.043,-34.918],[29.371,-29.094],[30.092,-34.142],[39.079,-34.641],[40.354,-29.704],[59.325,-30.758],[59.991,-18.777],[73.137,-16.502],[65.926,15.948],[44.681,12.12],[45.624,11.066],[29.371,6.961],[21.827,33.421],[12.897,34.918],[9.458,27.097],[5.408,26.321],[7.183,22.216],[10.234,23.048],[15.116,2.746],[11.066,1.969],[13.84,-2.191],[10.844,-2.025],[6.629,-5.797],[3.633,-5.63],[-1.747,-12.342],[2.247,-12.564],[2.912,-18.61],[-5.076,-18.166],[-4.854,-14.173],[-9.846,-13.895],[-10.456,-6.851],[-22.438,-6.185],[-22.271,-3.19],[-28.262,-2.857],[-28.428,-5.852],[-40.41,-5.186],[-41.076,-17.168],[-59.103,-17.168],[-58.881,-13.174],[-67.868,-12.675],[-68.145,-17.667],[-73.137,-17.39],[-72.583,-25.433],[-67.59,-25.71],[-67.868,-30.703],[-58.881,-31.202],[-58.66,-27.208],[-41.63,-27.153],[-41.797,-30.148],[-18.777,-30.425],[-18.943,-33.421]]],"faces":[57,58,0,57,0,1,2,3,4,2,4,5,6,7,8,6,8,9,9,10,11,9,11,12,12,13,14,14,15,16,16,17,18,16,18,19,19,20,21,19,21,22,22,23,24,22,24,25,22,25,26,26,27,28,28,29,30,30,31,32,30,32,33,30,33,34,35,36,37,37,38,39,39,40,41,39,41,42,39,42,43,39,43,44,45,46,47,45,47,48,48,49,50,48,50,51,51,52,53,51,53,54,51,54,55,55,56,57,55,57,1,55,1,2,5,6,9,9,12,14,9,14,16,9,16,19,9,19,22,9,22,26,9,26,28,9,28,30,9,30,34,9,34,35,35,37,39,35,39,44,35,44,45,35,45,48,35,48,51,35,51,55,35,55,2,35,2,5,35,5,9],"w":146.274,"d":69.837,"h":10,"floors":2,"pitch":2.31,"bays":4.87,"features":["pavilion"],"palette":["dcb2a3","99533d","b37850","414955","e3c6ba"]};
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
  const ridgeNodes=[[-14.866,0.16019,-32.1445],[-14.7,0.42712,-29.1495],[6.7675,0.26697,-30.342],[6.8785,0.4805,-28.345],[21.1065,0.10678,-33.6425],[22.7705,0.42707,-30.7305],[34.225,0.26695,-31.8675],[34.8625,0.53389,-29.399],[50.1725,0.64062,-24.2405],[62.9585,0.71146,-1.4145],[55.775,0.06431,13.507],[47.6485,0.12612,11.4545],[21.134,0.43656,20.9395],[19.4145,0.72761,17.029],[8.3205,0.2149,24.6565],[9.846,0.2201,25.0725],[12.287,0.01026,14.9215],[14.478,0.20291,0.2775],[10.2345,0.11327,-3.994],[2.441,0.13038,-9.0695],[4.438,0.30417,-9.1805],[4.7705,0.27218,-12.2035],[-7.461,0.2135,-16.0305],[-16.142,0.37367,-10.04],[-25.35,0.16014,-4.521],[-25.433,0.32028,-6.0185],[-31.424,0,-5.6855],[-31.757,0.64068,-11.6765],[-63.4855,0.21356,-14.9215],[-63.624,0.48048,-17.4175],[-70.364,0.26486,-21.55],[-67.8675,0.42709,-21.6885],[-63.2355,0.26698,-28.456],[-63.125,0.48046,-26.459],[-54.61,0.08151,-26.4315],[-30.2035,0.15999,-28.789],[-26.1265,0.30141,-27.5135],[-19.6085,0.32462,-27.3745],[20.3575,0.56749,-29.094],[44.681,0.64061,-23.9355],[47.6485,1.85331,-6.573],[29.371,1.91,-11.0665],[19.4145,0.60868,-0.9985],[22.2435,1.4766,-13.174],[21.6055,1.65843,-15.6425],[18,1.43249,-17.4455],[16.1415,0.75075,-23.852],[12.1475,0.58969,-23.63],[-13.757,0.4002,-12.1755],[-23.076,1.22788,-17.667],[-32.0895,0.96101,-17.667],[-36.6105,0.48345,-17.9165],[-36.333,0.71824,-21.938],[-23.353,0.82322,-22.6595],[-1.3315,0.48048,-22.881],[3.134,0.43041,-23.63],[-16.225,0.1068,-32.57],[-13.451667,0.28474,-30.721],[5.223667,0.17798,-31.091],[8.293,0.32034,-29.926],[19.424,0.07119,-33.883],[23.861333,0.28471,-32.126333],[32.847333,0.17797,-32.625667],[36.268,0.35593,-31.146333],[53.223333,0.42708,-26.413],[66.351333,0.47431,-6.443667],[52.077,0.04287,13.044667],[46.973667,0.12695,11.325],[21.365,0.29104,25.1],[17.242,0.72614,22.992],[7.349667,0.14327,25.211333],[8.958333,0.1463,24.120333],[11.602667,0.00684,17.630333],[13.340667,0.13527,0.841333],[10.437667,0.07551,-3.337667],[2.838333,0.08692,-7.923],[2.376333,0.20278,-10.234333],[3.929333,0.18145,-12.323667],[-6.592,0.14234,-15.411333],[-14.246667,0.24912,-8.977],[-24.323667,0.10676,-4.077333],[-26.376,0.21352,-4.964667],[-30.425333,0,-5.741],[-34.641333,0.42712,-9.513],[-61.950667,0.14237,-14.339],[-65.038667,0.32032,-15.836667],[-71.288333,0.17658,-20.163333],[-69.439333,0.28473,-22.936667],[-64.779667,0.17798,-29.205],[-61.710333,0.32029,-28.04],[-55.96,0.05434,-26.690333],[-34.068,0.10666,-29.242],[-23.676667,0.20094,-28.484],[-16.613333,0.38496,-27.541],[18.961667,0.37833,-30.185],[43.238667,0.42707,-25.858333],[51.762667,1.23554,-10.641],[41.556,1.25266,-2.061667],[22.733333,0.82164,1.654667],[17.981667,0.4058,0.249667],[19.442333,0.9844,-9.513],[16.613333,1.12551,-12.360667],[12.970667,1.0772,-17.833667],[9.069,0.74825,-21.956667],[-12.453333,0.2668,-12.748667],[-22.863333,0.81858,-13.839667],[-35.085,0.64067,-17.500667],[-44.108,0.05328,-17.667],[-46.937,0.3573,-20.514333],[-38.098667,0.52913,-23.676333],[-14.764333,0.58374,-24.305],[2.893667,0.28694,-24.952],[11.879667,0.39313,-25.451333]];
  const facets=[115,57,59,115,59,0,115,0,58,115,58,57,116,57,60,116,60,1,116,1,0,116,0,59,116,59,57,117,2,61,117,61,4,117,4,3,117,3,2,118,2,62,118,62,5,118,5,4,118,4,61,118,61,2,119,6,63,119,63,8,119,8,7,119,7,6,120,6,64,120,64,9,120,9,8,120,8,63,120,63,6,121,9,65,121,65,11,121,11,10,121,10,9,122,9,66,122,66,12,122,12,11,122,11,65,122,65,9,123,12,67,123,67,14,123,14,13,123,13,12,124,14,68,124,68,16,124,16,15,124,15,14,125,16,69,125,69,18,125,18,17,125,17,16,126,16,70,126,70,19,126,19,18,126,18,69,126,69,16,127,19,71,127,71,21,127,21,20,127,20,19,128,19,72,128,72,22,128,22,21,128,21,71,128,71,19,129,22,73,129,73,24,129,24,23,129,23,22,130,22,74,130,74,25,130,25,24,130,24,73,130,73,22,131,22,75,131,75,26,131,26,25,131,25,74,131,74,22,132,26,76,132,76,28,132,28,27,132,27,26,133,28,77,133,77,30,133,30,29,133,29,28,134,30,78,134,78,32,134,32,31,134,31,30,135,30,79,135,79,33,135,33,32,135,32,78,135,78,30,136,30,80,136,80,34,136,34,33,136,33,79,136,79,30,137,35,81,137,81,37,137,37,36,137,36,35,138,37,82,138,82,39,138,39,38,138,38,37,139,39,83,139,83,41,139,41,40,139,40,39,140,39,84,140,84,42,140,42,41,140,41,83,140,83,39,141,39,85,141,85,43,141,43,42,141,42,84,141,84,39,142,39,86,142,86,44,142,44,43,142,43,85,142,85,39,143,45,87,143,87,47,143,47,46,143,46,45,144,45,88,144,88,48,144,48,47,144,47,87,144,87,45,145,48,89,145,89,50,145,50,49,145,49,48,146,48,90,146,90,51,146,51,50,146,50,89,146,89,48,147,51,91,147,91,53,147,53,52,147,52,51,148,51,92,148,92,54,148,54,53,148,53,91,148,91,51,149,51,93,149,93,55,149,55,54,149,54,92,149,92,51,150,55,94,150,94,57,150,57,56,150,56,55,151,55,95,151,95,1,151,1,60,151,60,57,151,57,94,151,94,55,152,55,96,152,96,2,152,2,1,152,1,95,152,95,55,153,5,97,153,97,9,153,9,64,153,64,6,153,6,5,154,9,98,154,98,14,154,14,67,154,67,12,154,12,66,154,66,9,155,9,99,155,99,16,155,16,68,155,68,14,155,14,98,155,98,9,156,9,100,156,100,19,156,19,70,156,70,16,156,16,99,156,99,9,157,9,101,157,101,22,157,22,72,157,72,19,157,19,100,157,100,9,158,9,102,158,102,26,158,26,75,158,75,22,158,22,101,158,101,9,159,9,103,159,103,28,159,28,76,159,76,26,159,26,102,159,102,9,160,9,104,160,104,30,160,30,77,160,77,28,160,28,103,160,103,9,161,9,105,161,105,34,161,34,80,161,80,30,161,30,104,161,104,9,162,9,106,162,106,35,162,35,34,162,34,105,162,105,9,163,35,107,163,107,39,163,39,82,163,82,37,163,37,81,163,81,35,164,35,108,164,108,44,164,44,86,164,86,39,164,39,107,164,107,35,165,35,109,165,109,45,165,45,44,165,44,108,165,108,35,166,35,110,166,110,48,166,48,88,166,88,45,166,45,109,166,109,35,167,35,111,167,111,51,167,51,90,167,90,48,167,48,110,167,110,35,168,35,112,168,112,55,168,55,93,168,93,51,168,51,111,168,111,35,169,35,113,169,113,2,169,2,96,169,96,55,169,55,112,169,112,35,170,35,114,170,114,5,170,5,62,170,62,2,170,2,113,170,113,35,171,35,106,171,106,9,171,9,97,171,97,5,171,5,114,171,114,35];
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
  const tagged=k=>["fan","cornice"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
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
    const R=Math.min(W*.22,h*.35),y=h*.58,D=1.19,n=S(6,12,25,44)
    for(let i=0;i<n&&room(32);i++)slab(M,y+R*i/n,2*R*Math.sqrt(1-((i+.5)/n)**2),R/n+.013,D,layout.rank===1449?body:glass)
    for(let j=0;j<2;j++)curve(M,y,R+j*.34,R+j*.34,D+.13,trim,undefined,.26)
    if(L)for(let j=1;j<11;j++){
      const a=j*Math.PI/11
      ridge(M,y,D+.101,M+R*cos(a),y+R*sin(a),D+.101,.088,trim)
    }
    slab(M,y-.23,R*2+.67,.336,D+.57,trim)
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
