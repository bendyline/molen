// Derby Museum and Art Gallery — 3-level study with clock, gables.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "derby_museum_and_art_gallery", "title": "Derby Museum and Art Gallery", "anchor": [-1.47994432, 52.92274708], "heading": 45, "description": "Derby Museum and Art Gallery — 3-level study with clock, gables.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 12 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/derby-museum-and-art-gallery-wp", "license": "Qualla story overlay, textual facts", "facts": "An eighteenth-century painter who liked to paint candlelight and chemistry left Derby with the world's largest collection of his work, and a permanent gallery dedicated to the Enlightenment that swirled around him." }, { "url": "https://www.openstreetmap.org/relation/1267344", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 79 × 37 metres." }], "footprint": [79.196, 37.477] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":257,"rings":[[[-39.598,-4.596],[-38.891,-18.031],[-30.406,-16.617],[-29.698,-18.738],[7.071,-15.91],[8.485,-11.667],[31.113,-17.324],[36.062,0.354],[37.477,0.354],[39.598,6.718],[38.184,8.132],[34.648,8.839],[33.941,8.132],[29.698,9.546],[30.406,11.667],[24.749,13.081],[25.456,10.96],[20.506,11.667],[16.263,14.496],[14.142,13.789],[-2.121,18.738],[-6.364,0.354]],[[-1.414,-0.354],[4.243,-1.768],[2.121,-6.718],[-2.121,-6.718]]],"faces":[25,0,1,25,1,2,25,2,3,25,3,4,25,4,5,25,5,6,7,8,9,7,9,10,7,10,11,7,11,12,7,12,13,13,14,15,13,15,16,13,16,17,17,18,19,17,19,20,17,20,21,21,0,25,21,25,22,24,25,6,24,6,7,24,7,13,24,13,17,17,21,22,17,22,23,17,23,24],"w":79.196,"d":37.477,"h":12,"floors":3,"pitch":2.64,"bays":3.3,"features":["clock"],"palette":["9d5f47","4f5354","843829","344554","ba926e"]};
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
  const ridgeNodes=[[-20.506,1.12434,-12.3745],[-20.8595,0.75954,-5.657],[-16.2635,1.20001,-11.6675],[-15.9095,0.9838,-12.728],[2.475,0.91895,-11.314],[3.182,0.53674,-9.1925],[14.496,0.22217,-12.021],[37.83,0.13381,3.536],[37.123,0.31209,4.243],[35.355,0.66875,4.5965],[35.0015,0.71332,4.243],[32.88,0.66869,4.95],[27.2235,0.22222,11.3135],[27.577,0.41024,10.253],[25.102,0.07974,10.6065],[17.324,0.17592,12.728],[9.1925,0.01768,15.2025],[7.071,1.65,6.0105],[-4.2425,0.49818,-3.182],[-3.889,0.49664,0],[16.617,0.32472,-12.021],[19.0915,2.15386,-3.182],[15.9095,2.24,1.414],[11.3135,1.64382,2.4745],[9.546,1.81778,5.6565],[12.3745,1.79709,4.9495],[-26.87,1.39632,-9.781667],[-23.806,0.8937,-13.788667],[-20.741667,0.80001,-14.024333],[-8.249333,0.65587,-13.788667],[4.478333,0.77261,-11.431667],[12.492333,0.14811,-11.903],[37.712333,0.08921,2.475333],[37.948,0.20806,5.068],[36.298,0.53448,5.775],[34.883667,0.50607,5.775],[33.233667,0.44579,6.010667],[28.284333,0.14815,11.431333],[26.634333,0.23956,11.195667],[25.22,0.05316,10.724333],[16.970333,0.11728,13.317333],[10.842333,0.01178,14.731333],[4.007,1.26261,10.253],[-16.027667,0.50636,-3.653333],[-3.299667,0.33212,-2.239333],[10.371,0.3646,-10.253333],[23.098667,1.43591,-7.896],[22.627,2.03341,1.060667],[17.441667,1.49333,4.831667],[4.242667,1.09408,3.889],[7.778333,1.2126,3.181667],[8.956667,1.09588,1.060333]];
  const facets=[52,25,26,52,26,1,52,1,0,52,0,27,52,27,25,53,25,28,53,28,2,53,2,1,53,1,26,53,26,25,54,25,29,54,29,3,54,3,2,54,2,28,54,28,25,55,25,30,55,30,4,55,4,3,55,3,29,55,29,25,56,25,31,56,31,5,56,5,4,56,4,30,56,30,25,57,25,32,57,32,6,57,6,5,57,5,31,57,31,25,58,7,33,58,33,9,58,9,8,58,8,7,59,7,34,59,34,10,59,10,9,59,9,33,59,33,7,60,7,35,60,35,11,60,11,10,60,10,34,60,34,7,61,7,36,61,36,12,61,12,11,61,11,35,61,35,7,62,7,37,62,37,13,62,13,12,62,12,36,62,36,7,63,13,38,63,38,15,63,15,14,63,14,13,64,13,39,64,39,16,64,16,15,64,15,38,64,38,13,65,13,40,65,40,17,65,17,16,65,16,39,65,39,13,66,17,41,66,41,19,66,19,18,66,18,17,67,17,42,67,42,20,67,20,19,67,19,41,67,41,17,68,17,43,68,43,21,68,21,20,68,20,42,68,42,17,69,21,44,69,44,25,69,25,27,69,27,0,69,0,21,70,21,45,70,45,22,70,22,25,70,25,44,70,44,21,71,24,46,71,46,6,71,6,32,71,32,25,71,25,24,72,24,47,72,47,7,72,7,6,72,6,46,72,46,24,73,24,48,73,48,13,73,13,37,73,37,7,73,7,47,73,47,24,74,24,49,74,49,17,74,17,40,74,40,13,74,13,48,74,48,24,75,17,50,75,50,22,75,22,45,75,45,21,75,21,43,75,43,17,76,17,51,76,51,23,76,23,22,76,22,50,76,50,17,77,17,49,77,49,24,77,24,23,77,23,51,77,51,17];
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
  const tagged=k=>["roofbay","sash"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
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
