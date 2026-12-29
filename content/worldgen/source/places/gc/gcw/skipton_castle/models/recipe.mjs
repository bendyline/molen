// Skipton Castle — 3-level study with parapet, keeps.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "skipton_castle", "title": "Skipton Castle", "anchor": [-2.01478197, 53.96400837], "heading": 8.13, "description": "Skipton Castle — 3-level study with parapet, keeps.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 13 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/skipton-castle-wp", "license": "Qualla story overlay, textual facts", "facts": "The last Royalist stronghold in northern England to fall during the Civil War, Skipton Castle survived a three-year siege and was restored by Lady Anne Clifford, whose yew tree still grows in its courtyard." }, { "url": "https://www.openstreetmap.org/relation/10808756", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 108 × 37 metres." }], "footprint": [108.47, 37.335] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":1406,"rings":[[[-54.235,0.707],[-46.598,-2.404],[-51.265,-13.859],[-47.871,-18.385],[-45.75,-17.678],[-45.891,-18.668],[-42.78,-18.102],[-42.639,-17.112],[-24.819,-12.587],[-24.254,-15.698],[-14.92,-14.001],[-15.486,-10.889],[-10.253,-9.617],[-6.435,-11.172],[-4.738,-13.435],[-0.495,-12.021],[-2.051,-8.768],[-0.778,-6.93],[3.041,-8.485],[3.606,-4.525],[4.596,-4.667],[4.031,-8.627],[7.99,-9.192],[8.697,-4.243],[10.677,-4.525],[10.253,-7.495],[17.183,-8.485],[17.607,-5.515],[19.587,-5.798],[19.304,-7.778],[29.062,-10.182],[29.911,-4.243],[32.456,-7.637],[38.396,-8.485],[37.123,-10.324],[42.073,-11.031],[46.315,-9.617],[49.285,-10.041],[49.71,-7.071],[52.538,-8.485],[54.235,-3.677],[51.265,-3.253],[51.831,0.707],[48.295,4.243],[38.962,2.546],[34.012,3.253],[30.476,-0.283],[26.517,0.283],[24.961,3.536],[21.991,3.96],[19.445,0.283],[12.374,0.283],[9.829,3.677],[7.849,3.96],[5.303,0.283],[-8.556,2.263],[-10.253,4.525],[-8.98,6.364],[-10.112,12.587],[-15.061,13.294],[-17.324,11.597],[-25.244,12.728],[-25.951,14.849],[-29.486,18.385],[-34.578,18.102],[-37.406,12.445],[-40.8,9.899],[-43.487,5.233],[-52.114,8.485]],[[-39.81,-4.384],[-35.143,7.071],[-25.668,9.758],[-23.122,-0.707],[-34.86,-5.091]]],"faces":[2,69,70,73,69,2,73,2,3,73,3,4,73,4,5,5,6,7,8,9,10,8,10,11,8,11,12,13,14,15,13,15,16,13,16,17,17,18,19,20,21,22,20,22,23,24,25,26,24,26,27,28,29,30,28,30,31,31,32,33,33,34,35,33,35,36,33,36,37,33,37,38,38,39,40,38,40,41,38,41,42,38,42,43,38,43,44,38,44,45,38,45,46,38,46,47,47,48,49,47,49,50,51,52,53,51,53,54,56,57,58,56,58,59,56,59,60,56,60,61,61,62,63,61,63,64,61,64,65,61,65,66,61,66,67,67,68,0,67,0,1,1,2,70,72,73,5,72,5,7,72,7,8,72,8,12,72,12,13,72,13,17,72,17,19,19,20,23,27,28,31,31,33,38,31,38,47,31,47,50,31,50,51,31,51,54,31,54,55,55,56,61,67,1,70,67,70,71,71,72,19,24,27,31,24,31,55,61,67,71,23,24,55,55,61,71,55,71,19,55,19,23],"w":108.47,"d":37.335,"h":13,"floors":3,"pitch":0,"bays":3.56,"features":["parapet"],"palette":["787876","565956","565459","363b3b","a9a797"]};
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
  function mass(lo, hi, colour, slot = "stone") {
    const at = (i2, t) => [pts[i2][0], t, pts[i2][1]];
    for (let i2 = 0; i2 < faces.length; i2 += 3) {
      const [a, b, c] = faces.slice(i2, i2 + 3);
      tri(out, slot, at(a, hi), at(c, hi), at(b, hi), rgb(colour));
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
  if (hasPitch) hip(0, h - 0.12, 1e-3, w + 0.68, pitch, d + 0.68, roof, has("gable") ? 0.98 : 0.64, 0.21);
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
  
  let budget = S(0, 132, 460, 1736);
  const totalFrontage = links.reduce((sum,edge)=>sum+edge.length,0)
  const stride = Math.max(bays,totalFrontage*floors*S(1,1,2,4)/Math.max(1,budget))
  
  if (L && !has("court")) for (const side of links) {
    const { length } = side;
    if (length < 1.65 || budget < floors * S(1, 1, 2, 4)) continue;
    const price = S(1, 1, 2, 4);
    const count = Math.max(1, Math.min(Math.floor(budget / floors / price), Math.round(length / stride)));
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
  const finish="gate";
  // Give the skyline and the main entrance priority over close-up subdivisions.
  if(front){
    const mid=front.length/2;
    const point=(u,v,y)=>[front.x+u*front.dx+v*front.dz,y,front.z+u*front.dz-v*front.dx];
    if(finish==="tudor"){
      const [x,,z]=point(mid*.53,.13,h);
      const N=8,R=4.52;
      profile(x,z,[[-.16,R],[h-.31,R],[h-.25,R+.22],[h+.21,R+.22]],body,N);
      if(L)for(let j=0;j<4;j++){
        const t=tau*(j+.5)/N;
        const side={x:x+R*cos(t-Math.PI/N),z:z+R*sin(t-Math.PI/N),dx:-sin(t),dz:cos(t)};
        const len=2*R*sin(Math.PI/N);
        for(let k=0;k<2&&room(180);k++){
          const Y=.85+k*unit;
          panel(side,len/2,Y,len*.76,unit*.64,.09,-.023,glass);
          for(let u of [.117,.37,.63,.883])panel(side,len*u,Y,.097,unit*.64,.141,-.022,trim);
          for(let dy of [0,.3,.64])panel(side,len/2,Y+dy*unit,len*.83,.109,.182,-.023,trim);
          if(L===3)for(let u of [.243,.5,.755])panel(side,len*u,Y,.031,unit*.64,.072,.015,trim);
        }
      }
    }
    if(["tudor","stack"].includes(finish)){
      for(const f of [.07,.29,.62,.92])if(room(94)){
        const [x,,z]=point(f*front.length,-1.64,h);
        const y=h+Math.max(.52,pitch*.87);
        box(x,h-.06,z,1.95,y-h+1.25,1.04,accent);
        for(let j=-1;j<=1;j++){
          const X=x+front.dx*j*.58,Z=z+front.dz*j*.58;
          box(X,y+1.17,Z,.48,2.84,.48,body);
          box(X,y+3.78,Z,.55,.31,.55,accent);
          if(L>=2)profile(X,Z,[[y+4.06,.21],[y+4.49,.19]],accent,8);
        }
      }
    }
    if(finish==="mansard"&&room(144)){
      hip(0,h+.11,0,w+.31,4.23,d+.31,roof,.83);
      for(let i=0;i<5;i++){
        const [x,,z]=point(front.length*(i+.5)/5,-.78,h);
        box(x,h+.2,z,2.61,2.26,2.68,trim);
        panel(front,front.length*(i+.5)/5,h+.38,1.91,1.84,.18,.62,glass);
      }
    }
    if(finish==="peaks"&&room(40))for(let sign of [-1,1])
      hip(sign*w*.24,h+.075,0,w*.5,Math.min(d,w/2)*.54,d,roof,.04);
    if(finish==="gate"&&room(244)){
      for(const s of [-1,1]){
        const R=Math.min(front.length*.153,h*.39);
        const [x,,z]=point(mid+2*s*R,0,h);
        profile(x,z,[[-.3,R],[h*1.15,R],[h*1.21,R*1.06],[h*1.24,R*1.06]],body,S(8,12,20,32));
        if(L)for(let k=0;k<12&&room();k++){
          const t=tau*k/12;box(x+R*cos(t),h*1.23,z+R*sin(t),.82,1.23,.82,body);
        }
      }
    }
    if(["clock","crown","pediment"].includes(finish)&&room(100)){
      const width=Math.min(front.length*.46,h);
      panel(front,mid,h-.13,width,1.91,.87,-.41,body);
      panel(front,mid,h+1.74,width+.37,.33,1.08,-.51,trim);
      const n=S(5,10,20,38);
      for(let i=0;i<n&&room();i++)panel(front,mid,h+2.06+i*width*.21/n,width*(1-i/n),width*.21/n,.64,-.18,body);
      if(finish==="clock"&&L&&room(432)){
        for(let i=0;i<24;i++){
          const t=tau*i/24,u=t+tau/24;
          beam(point(mid+cos(t),.64,h+.63+sin(t)),point(mid+cos(u),.64,h+.63+sin(u)),.084,accent);
        }
        beam(point(mid,.67,h+.63),point(mid,.67,h+1.42),.045,glass);
        beam(point(mid,.67,h+.63),point(mid+.51,.67,h+.49),.045,glass);
      }
    }
    if(finish==="vault"){
      const m=S(4,8,16,28);
      for(let i=0;i<3;i++)for(let j=0;j<m&&room(12);j++){
        const u=front.length/3,v=(i+.5)*u;
        const at=t=>point(v+.477*u*cos(t),.42,h+.32*u*sin(t));
        beam(at(j*Math.PI/m),at((j+1)*Math.PI/m),.23,trim);
      }
    }
    if(finish==="crenel"&&layout.rank===1791&&room(24)){
      panel(front,mid,h-.51,h*.67,h*.63,6,-4,body);
      panel(front,mid,h*1.55,h*.69,.54,6.32,-4.16,trim);
    }
    if(L>=1&&["crenel","tudor","gate"].includes(finish)){
      for(const side of links){
        const count=Math.floor(side.length/1.87);
        if(!room(count*12))break;
        for(let j=0;j<count;j++)panel(side,side.length*(j+.5)/count,h+.14,.94,.89,.69,-.58,body);
      }
    }
    if(!L)return;
    if(["arcade","mansard","clock","gate"].includes(finish)){
      const N=S(0,6,12,24),span=Math.min(front.length*.23,unit*.68);
      for(let j=0;j<N&&room(12);j++){
        const at=t=>point(mid+span*cos(t),.72,unit*.84+span*sin(t));
        beam(at(j*Math.PI/N),at((j+1)*Math.PI/N),.146,trim);
      }
    }
    if(finish==="fins"||finish==="portico"){
      const n=Math.min(31,Math.ceil(front.length/3.42));
      for(let j=0;j<n&&room(24);j++){
        const v=(j+.5)*front.length/n;
        panel(front,v,.16,.27,h-.26,.56,-.07,trim);
        if(finish==="fins")panel(front,v,.69*h,.66,.31*h,.66,-.1,body);
      }
    }
    if(L>1&&finish==="shutters")for(const {side,center,y,width,ph} of panes){
      if(!room(24))break;
      for(const sign of [-1,1])panel(side,center+sign*width*.673,y,width*.303,ph,.177,-.032,layout.rank===1687?"4d765c":"332f2b");
    }
    for(const side of links){
      if(!room(48))break;
      panel(side,side.length*.5,h-.37,side.length,.126,.362,-.139,trim);
      if(finish==="balcony")panel(side,side.length*.5,unit-.12,side.length,.218,1.17,-.086,trim);
      if(finish==="timber"&&L>=2){
        for(let j=1;j<h/.31&&room();j++)panel(side,side.length*.5,.31*j,side.length,.041,.13,-.057,accent);
      }
    }
  }

  for (const side of links) if (room(24)) {
    panel(side, side.length * 0.5, 0.04, side.length, 0.41, 0.15, -0.023, accent);
    panel(side, side.length * 0.5, h - 0.18, side.length, 0.25, 0.18, -0.021, trim);
  }
  for (let pass = 0; pass < S(0,0,1,3); pass++) for (const { side, center, y, width, ph } of panes) {
    if (!room(48)) break;
    if (pass === 0) {
      for (const sign of [-1, 1]) panel(side, center + sign * (width * 0.5 - 0.023), y, 0.093, ph, 0.155, -0.024, trim);
      panel(side, center, y + ph * 0.68, width, 0.063, 0.066, 0.068, accent);
      panel(side, center, y + ph - 0.036, width, 0.086, 0.118, 0.028, trim);
    }
    if (pass === 1) for (const s of [-1, 1]) {
      panel(side, center + s * width * 0.263, y, 0.036, ph, 0.064, 0.043, accent);
      panel(side, center + s * (width * 0.5 + 0.065), y, 0.057, ph, 0.119, -0.03, accent);
    }
    if (pass === 2) {
      panel(side, center, y - 0.186, width + 0.24, 0.076, 0.29, -0.04, accent);
      panel(side, center, y + ph + 0.11, width + 0.32, 0.081, 0.28, -0.031, accent);
      for (let j of [0.245, 0.485]) panel(side, center, y + ph * j, width, 0.034, 0.059, 0.05, accent);
    }
    if (pass === 3 && !linked) {
      for (let s of [-1, 1]) {
        panel(side, center + s * width * 0.436, y - 0.259, 0.127, 0.16, 0.21, -0.012, trim);
        panel(side, center + s * width * 0.508, y + ph - 0.01, 0.181, 0.21, 0.232, -0.038, trim);
      }
    }
    if (pass === 4 && has("arch")) for (let i = 0; i < 9 && room(); i++) panel(side, center + width * (i - 4) / 9, y + ph + 0.15 + Math.sqrt(17 - (i - 4) ** 2) * width * 0.057, width * 0.102, 0.147, 0.175, -0.039, trim);
  }
  if (hasPitch && L>1) {
    for (let s of [-1, 1]) for (let j = 0; j < S(4, 12, 28, 64) && room(); j++) {
      let f = (j + 0.5) / S(4, 12, 28, 64), z = (d + 0.68) * (0.5 - 0.41 * f), a = (w + 0.68) * (0.5 - f * (has("gable") ? 0.01 : 0.18));
      box(0, h - 0.13 + pitch * f + 0.21 * (1 - f), s * z, 2 * a, 0.059, 0.097, j % 4 ? roof : accent, "roof");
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
