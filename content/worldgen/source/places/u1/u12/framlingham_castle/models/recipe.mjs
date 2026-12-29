// Framlingham Castle — Thirteen open-backed wall towers and the great courtyard.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "framlingham_castle", "title": "Framlingham Castle", "anchor": [1.34669066, 52.22415084], "heading": 45, "description": "Framlingham Castle — Thirteen open-backed wall towers and the great courtyard.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Thirteen open-backed towers rise to approximately 14.3 m. Curtain thickness and walk details estimated. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/framlingham-castle-wp", "license": "Qualla story overlay, textual facts", "facts": "Framlingham Castle spent nine centuries as a fortress, a royal seat, a Tudor power center, a prison, a poorhouse, and a drill hall — and now Ed Sheeran has written a song about it." }, { "url": "https://www.openstreetmap.org/relation/12935608", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 101 × 86 metres." }], "footprint": [101.116, 85.56] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":2667,"rings":[[[-49.851,34.295],[-32.88,20.153],[-34.295,18.738],[-36.416,20.86],[-39.952,14.496],[-37.83,13.789],[-45.608,-2.475],[-47.73,-1.768],[-50.558,-7.425],[-48.437,-8.132],[-49.851,-18.031],[-47.73,-24.395],[-50.558,-27.224],[-45.608,-32.173],[-44.194,-30.759],[-35.002,-38.537],[-34.295,-42.073],[-27.931,-42.78],[-27.224,-40.659],[-8.839,-39.244],[-7.425,-42.073],[-2.475,-39.952],[-3.889,-38.537],[21.567,-21.567],[20.153,-20.153],[30.759,-13.789],[32.173,-16.617],[43.487,-6.718],[46.315,-8.132],[50.558,-3.889],[48.437,1.061],[47.023,-0.354],[41.366,9.546],[39.952,9.546],[32.88,23.688],[35.709,25.102],[32.173,30.052],[30.052,27.931],[14.496,33.588],[15.91,36.416],[8.132,39.952],[7.425,36.416],[-3.182,39.952],[-3.182,42.78],[-9.546,42.073],[-10.253,38.537],[-20.86,32.173],[-22.981,34.295],[-26.517,30.759],[-25.102,29.345],[-28.638,25.809],[-43.487,40.659]],[[-25.102,26.517],[-15.203,33.588],[-5.303,36.416],[5.303,34.295],[4.596,30.759],[6.718,30.052],[7.425,33.588],[27.931,25.809],[39.244,8.839],[37.83,7.425],[44.194,-1.768],[32.173,-10.96],[20.153,-15.91],[-6.01,-36.416],[-27.224,-37.83],[-34.295,-35.002],[-45.608,-25.102],[-47.023,-16.617],[-46.315,-10.253],[-33.588,16.617]]],"faces":[10,69,70,55,56,57,55,57,58,60,61,62,63,64,65,68,69,10,68,10,11,68,11,12,68,12,13,68,13,14,68,14,15,15,16,17,15,17,18,15,18,19,19,20,21,19,21,22,19,22,23,19,23,24,25,26,27,27,28,29,27,29,30,27,30,31,31,32,33,34,35,36,34,36,37,34,37,38,38,39,40,38,40,41,38,41,42,42,43,44,42,44,45,42,45,46,46,47,48,46,48,49,46,49,50,50,51,0,50,0,1,2,3,4,2,4,5,2,5,6,6,7,8,6,8,9,6,9,10,6,10,70,6,70,71,67,68,15,25,27,31,34,38,42,46,50,1,1,2,6,1,6,71,1,71,52,66,67,15,66,15,19,24,25,31,46,1,52,46,52,53,46,53,54,65,66,19,65,19,24,42,46,54,42,54,55,42,55,58,42,58,59,63,65,24,63,24,31,34,42,59,34,59,60,34,60,62,62,63,31,62,31,33,62,33,34],"w":101.116,"d":85.56,"h":12,"floors":2,"pitch":0,"bays":3.56,"features":["cornice","court"],"palette":["9c8f7b","676464","817767","39434a","b4a893"]};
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
  let budget = S(0, 95, 190, 380);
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
  if (front && L) {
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

 const towers=[3,7,12,16,20,22,26,28,32,35,39,43,47]
 for(const idx of towers){
   const [x,z]=rings[0][idx], [x1,z1]=rings[0][idx+1]
   const length=Math.hypot(x1-x,z1-z)
   const side={x,z,length,dx:(x1-x)/length,dz:(z1-z)/length}
   const mid=length/2
   panel(side,mid,0,6.7,13.65,1.26,-.6,body)
   if(L)for(let sign of [-1,1])panel(side,mid+sign*2.91,.014,.93,13.54,4.73,-4.82,body)
   if(!L)continue
   for(let j=-2;j<=2;j++)panel(side,mid+j*1.36,13.62,.81,.68,1.08,-.55,trim)
   for(let sign of [-1,1]){
     for(let b=0;b<3;b++)panel(side,mid+sign*2.91,13.54,.85,.711,.71,-1.62-b*1.37,trim)
     for(let b=0;b<2;b++)panel(side,mid+sign*1.62,4.1+b*4.5,.26,1.34,.1,.63,glass)
   }
   if(L>=2){
    panel(side,mid,11.74,6.88,.28,1.38,-.56,trim)
    panel(side,mid,9.82,5.28,.26,3.66,-4.23,roof)
    if(idx%3===1){
      panel(side,mid+2.8,13.12,.89,3.6,1,-3.45,accent)
      panel(side,mid+2.8,16.53,1.1,.37,1.12,-3.5,trim)
    }
   }
 }
 if(L>=1){
   for(const side of links){
    if(!room(36))break
    panel(side,side.length/2,h-.29,side.length+.18,.31,.36,-.05,trim)
    const count=Math.ceil(side.length/1.87)
    if(L>1)for(let j=0;j<count&&room();j++)panel(side,side.length*(j+.5)/count,h-.03,.91,.63,.8,-.64,body)
   }
 }
  const finish="cornice";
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
