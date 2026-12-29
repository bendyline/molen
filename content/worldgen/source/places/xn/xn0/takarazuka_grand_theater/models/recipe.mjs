// Takarazuka Grand Theater — 3-level study with stage house, portico, tile.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "takarazuka_grand_theater", "title": "Takarazuka Grand Theater", "anchor": [135.3462215, 34.80729319], "heading": 26.565, "description": "Takarazuka Grand Theater — 3-level study with stage house, portico, tile.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 14 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/takarazuka-grand-theater-wp", "license": "Qualla story overlay, textual facts", "facts": "A 2,550-seat temple to all-female musical theater in a hot-springs resort town, built because a railway tycoon needed a reason for people to ride his train to the end of the line." }, { "url": "https://www.openstreetmap.org/way/110588783", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 139 × 93 metres, mapped height 11 m." }], "footprint": [139.083, 92.573] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":433,"rings":[[[-69.542,23.479],[-64.622,-36.001],[-52.1,-35.553],[-52.548,-29.74],[-35.106,-28.398],[-36.448,-22.137],[-23.926,-21.69],[-23.926,-26.162],[-14.982,-26.162],[-14.982,-28.398],[-17.218,-28.398],[-19.901,-31.529],[-17.218,-35.106],[-6.932,-34.659],[-6.485,-38.237],[7.379,-37.342],[7.826,-43.156],[29.74,-46.287],[27.504,-37.342],[42.709,-36.001],[41.367,-23.032],[45.839,-25.268],[50.759,-24.373],[52.548,-20.795],[51.653,-15.876],[50.759,-15.429],[51.206,-14.534],[55.231,-13.193],[69.542,4.249],[67.306,28.845],[50.759,42.709],[32.423,41.814],[27.951,44.051],[20.795,43.156],[19.454,40.473],[4.249,39.131],[3.354,46.287],[-22.584,43.603],[-22.584,36.895],[-40.473,34.659],[-40.92,38.237],[-52.1,36.001],[-63.728,23.926]]],"faces":[42,0,1,42,1,2,42,2,3,42,3,4,42,4,5,42,5,6,6,7,8,9,10,11,9,11,12,9,12,13,13,14,15,15,16,17,15,17,18,15,18,19,15,19,20,20,21,22,20,22,23,20,23,24,20,24,25,20,25,26,26,27,28,26,28,29,26,29,30,26,30,31,26,31,32,26,32,33,26,33,34,26,34,35,35,36,37,35,37,38,35,38,39,39,40,41,39,41,42,39,42,6,39,6,8,8,9,13,8,13,15,8,15,20,8,20,26,8,26,35,8,35,39],"w":139.083,"d":92.573,"h":14,"floors":3,"pitch":2.4,"bays":6.1,"features":["fly","tile"],"palette":["c5c5bc","a95339","834431","3b4b4e","e7e2d6"]};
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
  const ridgeNodes=[[-64.175,0.16274,-6.0375],[-57.914,0.51207,-5.8135],[-58.138,0.51298,-2.907],[-49.417,1.00121,-2.236],[-50.088,0.97829,0.8945],[-43.827,1.32761,1.118],[-19.454,0.12481,-23.926],[-17.4415,0.04739,-29.9635],[-16.1,0.16226,-31.752],[-10.957,0.18433,-31.5285],[0.2235,0.10046,-36.0005],[18.5595,0.15887,-41.8145],[17.4415,0.39719,-37.342],[25.044,0.14232,-36.6715],[24.373,0.43595,-30.187],[46.063,0.08374,-23.7025],[46.9575,0.17305,-21.9135],[46.51,0.30702,-19.454],[46.063,0.30702,-19.2305],[46.2865,0.31205,-18.783],[60.374,0.0631,-5.1425],[59.256,0.54678,7.1555],[50.9825,0.982,14.0875],[41.8145,1.49391,13.64],[39.5785,1.52789,14.7585],[36.0005,1.54311,14.311],[35.33,1.61607,12.9695],[27.7275,1.63908,12.2985],[-9.1675,0.20123,41.367],[-9.1675,0.38745,38.013],[-18.112,0.24962,36.895],[-46.2865,0.10037,35.33],[-52.1005,0.25973,29.2925],[-32.1995,1.58815,6.4845],[-27.7275,1.45451,4.2485],[-10.957,0.24668,-30.4105],[-3.8015,0.23846,-31.752],[13.1925,0.78193,-24.597],[18.112,1.08382,-20.348],[-5.3665,1.88323,6.4845],[-65.964,0.1085,3.801333],[-60.15,0.34138,-15.876],[-56.125333,0.57487,-13.789],[-50.460667,0.90097,-11.404],[-45.094,0.88395,-8.869667],[-41.367333,0.9079,-6.633667],[-20.944667,0.08321,-24.671333],[-17.367,0.03159,-29.441667],[-17.367,0.10817,-31.677667],[-13.044,0.12289,-32.721],[-2.012667,0.06697,-36.746],[14.981667,0.10591,-42.261667],[21.541,0.26479,-40.323667],[25.864,0.09488,-36.895],[30.485,0.27546,-32.125],[45.988333,0.05582,-24.224333],[48.224667,0.11537,-22.733333],[48.522667,0.21213,-19.901],[47.926333,0.2178,-18.112333],[47.777333,0.20803,-17.665],[58.659667,0.04207,-7.826],[62.684667,0.36452,6.186667],[56.423667,0.65467,19.006667],[44.796,1.04293,23.329667],[37.193333,1.0186,23.777],[33.317333,0.98311,24.224333],[30.485,1.05398,23.031667],[24.969667,1.09272,21.69],[-4.993667,0.13415,43.007],[-13.639667,0.2583,39.876333],[-19.602667,0.16642,36.895],[-44.497667,0.06691,36.299],[-52.100333,0.17315,31.528667],[-42.709,1.25438,12.298333],[-26.460333,0.96968,-4.397667],[-12.298667,0.16746,-29.739667],[-4.845,0.15898,-32.721],[11.254667,0.52129,-28.845333],[25.863667,0.87113,-21.242667],[13.491,2,-0.521667],[-17.068667,1.21298,15.876]];
  const facets=[83,42,43,83,43,1,83,1,0,83,0,42,84,42,44,84,44,2,84,2,1,84,1,43,84,43,42,85,42,45,85,45,3,85,3,2,85,2,44,85,44,42,86,42,46,86,46,4,86,4,3,86,3,45,86,45,42,87,42,47,87,47,5,87,5,4,87,4,46,87,46,42,88,42,48,88,48,6,88,6,5,88,5,47,88,47,42,89,6,49,89,49,8,89,8,7,89,7,6,90,9,50,90,50,11,90,11,10,90,10,9,91,9,51,91,51,12,91,12,11,91,11,50,91,50,9,92,9,52,92,52,13,92,13,12,92,12,51,92,51,9,93,13,53,93,53,15,93,15,14,93,14,13,94,15,54,94,54,17,94,17,16,94,16,15,95,15,55,95,55,18,95,18,17,95,17,54,95,54,15,96,15,56,96,56,19,96,19,18,96,18,55,96,55,15,97,15,57,97,57,20,97,20,19,97,19,56,97,56,15,98,20,58,98,58,22,98,22,21,98,21,20,99,20,59,99,59,23,99,23,22,99,22,58,99,58,20,100,20,60,100,60,24,100,24,23,100,23,59,100,59,20,101,20,61,101,61,25,101,25,24,101,24,60,101,60,20,102,20,62,102,62,26,102,26,25,102,25,61,102,61,20,103,26,63,103,63,28,103,28,27,103,27,26,104,26,64,104,64,29,104,29,28,104,28,63,104,63,26,105,26,65,105,65,30,105,30,29,105,29,64,105,64,26,106,26,66,106,66,31,106,31,30,106,30,65,106,65,26,107,26,67,107,67,32,107,32,31,107,31,66,107,66,26,108,26,68,108,68,33,108,33,32,108,32,67,108,67,26,109,26,69,109,69,34,109,34,33,109,33,68,109,68,26,110,26,70,110,70,35,110,35,34,110,34,69,110,69,26,111,35,71,111,71,37,111,37,36,111,36,35,112,35,72,112,72,38,112,38,37,112,37,71,112,71,35,113,35,73,113,73,39,113,39,38,113,38,72,113,72,35,114,39,74,114,74,41,114,41,40,114,40,39,115,39,75,115,75,42,115,42,41,115,41,74,115,74,39,116,39,76,116,76,6,116,6,48,116,48,42,116,42,75,116,75,39,117,39,77,117,77,8,117,8,49,117,49,6,117,6,76,117,76,39,118,8,78,118,78,13,118,13,52,118,52,9,118,9,8,119,8,79,119,79,15,119,15,53,119,53,13,119,13,78,119,78,8,120,8,80,120,80,20,120,20,57,120,57,15,120,15,79,120,79,8,121,8,81,121,81,26,121,26,62,121,62,20,121,20,80,121,80,8,122,8,82,122,82,35,122,35,70,122,70,26,122,26,81,122,81,8,123,8,77,123,77,39,123,39,73,123,73,35,123,35,82,123,82,8];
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
  if (has("highrise") || has("hotel") || has("fly")) {
    const H = has("fly") ? h * 0.65 : has("highrise") ? h * 3.45 : h * 1.55;
    const W = w * (has("fly") ? 0.36 : 0.62), D = d * (has("fly") ? 0.62 : 0.35);
    box(0, h - 0.1, -d * 0.07, W, H, D, body);
    box(0, h + H - 0.12, -d * 0.07, W + 1, 0.52, D + 1, accent);
    const n = Math.max(2, Math.min(25, Math.round(H / 3.56)));
    if (!has("fly")) for (let k = 0; k < n; k++) {
      box(0, h + (k + 0.29) * H / n, -d * 0.07, W + 0.12, H / n * 0.5, D + 0.16, glass);
    }
  }
  hip(0, h * 1.63, -d * 0.07, w * 0.38, 4.98, d * 0.65, "ab5643", 0.66);
  {
  // The visible facade follows the original exterior wall. All offsets are local metres.
  const tagged=k=>["squaretower"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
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
    const B=Math.min(6.328,W*.176)
    slab(M,0,B,h*1.97,B,body,-B*.61)
    for(let q of [1,1.831,1.97])slab(M,h*q,B+.762,.438,B+1.021,trim,-B*.664)
    slab(M,h*1.237,B*.218,h*.418,.14,glass,B*.384)
    slab(M,h*1.977,B*.71,.987,B*.881,body,-B*.576)
    curve(M,h*.51,2.33,2.178,B*.442,trim,undefined,.357)
    slab(M,0,4.39,h*.541,.287,glass,B*.372)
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
