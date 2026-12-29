// Lullingstone Castle — 3-level study with parapet, arch.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "lullingstone_castle", "title": "Lullingstone Castle", "anchor": [0.19629972, 51.35784835], "heading": -45, "description": "Lullingstone Castle — 3-level study with parapet, arch.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 11 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/lullingstone-castle-wp", "license": "Qualla story overlay, textual facts", "facts": "Twenty generations of the Hart Dyke family have lived in this Kentish manor house, where Henry VIII came hunting and where a modern plant hunter now grows specimens from every country he can reach." }, { "url": "https://www.openstreetmap.org/relation/14212011", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 51 × 42 metres." }], "footprint": [50.912, 41.719] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":1716,"rings":[[[-17.678,-11.667],[-11.314,-12.374],[-12.021,-13.081],[-2.828,-15.203],[-2.828,-13.789],[0.707,-14.496],[0,-16.617],[2.828,-16.617],[3.536,-15.91],[7.071,-16.617],[6.364,-17.324],[14.142,-19.445],[14.849,-18.738],[21.213,-20.86],[22.627,-18.031],[21.92,-17.324],[23.335,-13.081],[24.042,-13.789],[25.456,-12.374],[25.456,-10.96],[22.627,-9.546],[24.042,-5.303],[19.799,-3.889],[21.92,19.445],[14.849,18.031],[14.142,18.738],[10.607,18.031],[10.607,16.617],[-9.192,12.374],[-10.607,20.86],[-25.456,18.738],[-24.042,7.425],[-15.556,7.425],[-16.971,-3.889],[-17.678,-4.596],[-19.092,-4.596],[-19.799,-9.546],[-17.678,-10.253]],[[-9.899,-3.889],[-8.485,6.01],[12.728,10.253],[12.021,2.475],[10.607,2.475],[10.607,1.061],[4.243,1.768],[4.243,0.354],[0.707,1.061],[0,0.354],[-3.536,1.061],[-6.364,-4.596]]],"faces":[33,38,39,41,42,43,43,44,45,45,46,47,47,48,49,49,38,33,49,33,34,34,35,36,34,36,37,37,0,1,1,2,3,1,3,4,5,6,7,5,7,8,5,8,9,9,10,11,9,11,12,12,13,14,12,14,15,12,15,16,16,17,18,16,18,19,16,19,20,20,21,22,22,23,24,22,24,25,22,25,26,22,26,27,28,29,30,28,30,31,28,31,32,28,32,33,28,33,39,28,39,40,45,47,49,49,34,37,49,37,1,49,1,4,49,4,5,49,5,9,49,9,12,49,12,16,49,16,20,49,20,22,27,28,40,43,45,49,43,49,22,22,27,40,22,40,41,22,41,43],"w":50.912,"d":41.719,"h":11,"floors":3,"pitch":2.73,"bays":3.17,"features":["parapet"],"palette":["955d49","635951","843829","344554","e1d2bd"]};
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
  const ridgeNodes=[[-12.728,0.97177,1.0605],[-13.435,0.97404,-3.889],[11.314,0.19627,1.768],[7.425,0.19507,0.7075],[2.1215,0.11547,0.354],[-3.182,0.4829,-2.121],[-11.6675,0.50067,-4.2425],[-12.021,0.62093,-4.596],[-18.7385,0.1943,-7.071],[-17.678,0.49962,-7.4245],[-14.496,0.19507,-11.3135],[-7.071,0.11769,-13.7885],[-7.071,0.30894,-13.0815],[1.7675,0.29441,-15.5565],[2.1215,0.39254,-15.203],[3.889,0.11545,-15.5565],[10.6065,0.1205,-18.031],[10.96,0.24099,-17.6775],[18.738,0.4346,-18.3845],[18.3845,0.49666,-18.031],[19.092,0.86899,-15.9095],[24.3955,0.13888,-12.7275],[24.3955,0.27762,-12.0205],[22.981,0.39497,-11.3135],[21.213,0.62079,-6.7175],[17.324,0.9597,7.071],[16.9705,1.06631,7.4245],[15.203,0.76423,7.071],[15.203,0.782,6.364],[-17.324,1.19384,15.556],[-16.617,0.68695,9.8995],[-12.374,1.11902,9.8995],[-13.0815,0.79128,4.2425],[-8.8385,0.88545,9.192],[1.768,0.88545,11.3135],[-1.0605,0.73147,-2.121],[-12.021,1.14471,-7.4245],[-8.839,1.19341,-8.485],[-4.596,1.36718,-9.1925],[-2.8285,1.1779,-9.546],[0.3535,1.03955,-10.6065],[4.2425,1.19412,-11.667],[8.4855,2.19447,-8.8385],[8.1315,2.31961,-7.071],[6.7175,1.4492,-4.2425],[11.6675,0.92394,13.435],[2.1215,0.69299,-1.7675],[15.203,1.33286,-1.414],[16.2635,1.15516,3.182],[15.91,1.15516,-0.707],[-11.785,0.64784,-0.589333],[11.078333,0.13085,2.003667],[6.364333,0.13005,1.061],[1.65,0.07698,0.589667],[-3.3,0.32193,-1.060333],[-11.078,0.33378,-4.124667],[-13.671,0.92541,-4.360333],[-18.856333,0.12953,-6.246],[-18.385,0.33308,-8.131667],[-15.556667,0.13005,-11.431333],[-8.721,0.07846,-13.552667],[-5.656667,0.20596,-13.788667],[1.178333,0.19627,-15.91],[2.357,0.26169,-15.674333],[3.771333,0.07697,-15.674333],[9.192333,0.08033,-17.795333],[12.020667,0.16066,-18.266667],[19.563,0.28973,-19.209667],[19.798667,0.62075,-18.031],[20.034667,0.57933,-16.381],[24.277667,0.09259,-13.081333],[24.749,0.18508,-12.138333],[23.806,0.26331,-11.195667],[22.156,0.41386,-6.246],[18.856,0.6398,11.195667],[16.263333,1.00088,10.96],[14.849333,0.62075,10.96],[13.671,0.26179,10.253],[-15.085,0.79589,17.324],[-19.563333,1.42036,12.845667],[-16.263333,0.45797,9.074667],[-13.906333,0.52752,5.303333],[-11.549333,0.79589,4.831667],[-1.649667,0.5903,9.545667],[-0.707,0.48765,-1.296],[-13.906667,1.11432,-6.481667],[-11.785333,0.89597,-9.074333],[-6.835333,1.08875,-10.253],[-2.828333,0.78527,-10.960333],[0.471333,0.69303,-11.903],[5.185333,0.79566,-13.317],[10.606667,1.58407,-12.138333],[13.199333,2.33,-9.074333],[12.020667,2.00192,-6.010333],[4.714333,0.61696,13.081333],[2.828667,0.46199,-1.060333],[8.014,1.05502,-2.474667],[14.378,0.52133,7.660333],[14.849333,0.77011,2.946333],[14.142333,0.92997,-0.117667]];
  const facets=[100,33,50,100,50,39,100,39,38,100,38,51,100,51,33,101,41,52,101,52,43,101,43,42,101,42,41,102,43,53,102,53,45,102,45,44,102,44,43,103,45,54,103,54,47,103,47,46,103,46,45,104,47,55,104,55,49,104,49,48,104,48,47,105,49,56,105,56,33,105,33,51,105,51,38,105,38,49,106,49,57,106,57,34,106,34,33,106,33,56,106,56,49,107,34,58,107,58,36,107,36,35,107,35,34,108,34,59,108,59,37,108,37,36,108,36,58,108,58,34,109,37,60,109,60,1,109,1,0,109,0,37,110,1,61,110,61,3,110,3,2,110,2,1,111,1,62,111,62,4,111,4,3,111,3,61,111,61,1,112,5,63,112,63,7,112,7,6,112,6,5,113,5,64,113,64,8,113,8,7,113,7,63,113,63,5,114,5,65,114,65,9,114,9,8,114,8,64,114,64,5,115,9,66,115,66,11,115,11,10,115,10,9,116,9,67,116,67,12,116,12,11,116,11,66,116,66,9,117,12,68,117,68,14,117,14,13,117,13,12,118,12,69,118,69,15,118,15,14,118,14,68,118,68,12,119,12,70,119,70,16,119,16,15,119,15,69,119,69,12,120,16,71,120,71,18,120,18,17,120,17,16,121,16,72,121,72,19,121,19,18,121,18,71,121,71,16,122,16,73,122,73,20,122,20,19,122,19,72,122,72,16,123,20,74,123,74,22,123,22,21,123,21,20,124,22,75,124,75,24,124,24,23,124,23,22,125,22,76,125,76,25,125,25,24,125,24,75,125,75,22,126,22,77,126,77,26,126,26,25,126,25,76,126,76,22,127,22,78,127,78,27,127,27,26,127,26,77,127,77,22,128,28,79,128,79,30,128,30,29,128,29,28,129,28,80,129,80,31,129,31,30,129,30,79,129,79,28,130,28,81,130,81,32,130,32,31,130,31,80,130,80,28,131,28,82,131,82,33,131,33,32,131,32,81,131,81,28,132,28,83,132,83,39,132,39,50,132,50,33,132,33,82,132,82,28,133,28,84,133,84,40,133,40,39,133,39,83,133,83,28,134,45,85,134,85,49,134,49,55,134,55,47,134,47,54,134,54,45,135,49,86,135,86,37,135,37,59,135,59,34,135,34,57,135,57,49,136,49,87,136,87,1,136,1,60,136,60,37,136,37,86,136,86,49,137,49,88,137,88,4,137,4,62,137,62,1,137,1,87,137,87,49,138,49,89,138,89,5,138,5,4,138,4,88,138,88,49,139,49,90,139,90,9,139,9,65,139,65,5,139,5,89,139,89,49,140,49,91,140,91,12,140,12,67,140,67,9,140,9,90,140,90,49,141,49,92,141,92,16,141,16,70,141,70,12,141,12,91,141,91,49,142,49,93,142,93,20,142,20,73,142,73,16,142,16,92,142,92,49,143,49,94,143,94,22,143,22,74,143,74,20,143,20,93,143,93,49,144,27,95,144,95,40,144,40,84,144,84,28,144,28,27,145,43,96,145,96,49,145,49,85,145,85,45,145,45,53,145,53,43,146,43,97,146,97,22,146,22,94,146,94,49,146,49,96,146,96,43,147,22,98,147,98,40,147,40,95,147,95,27,147,27,78,147,78,22,148,22,99,148,99,41,148,41,40,148,40,98,148,98,22,149,22,97,149,97,43,149,43,52,149,52,41,149,41,99,149,99,22];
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

  {
  // The visible facade follows the original exterior wall. All offsets are local metres.
  const tagged=k=>["gablefront","endstack","sash"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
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

  gable(M,h-.19,W*(layout.rank===2014?.91:.59),Math.min(.214*W,h*.416),.89,body)

  box(15.91,h-.26,-0.707,1.026,pitch+1.92,1.27,body)
  box(15.91,top+1.512,-0.707,1.18,.26,1.48,trim)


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
