// Kansas Aviation Museum — 2-level study with tower, plane.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "kansas_aviation_museum", "title": "Kansas Aviation Museum", "anchor": [-97.27369213, 37.63216692], "heading": -32.276, "description": "Kansas Aviation Museum — 2-level study with tower, plane.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 11 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/kansas-aviation-museum-wp", "license": "Qualla story overlay, textual facts", "facts": "Wichita's 1935 Art Deco airport terminal, which once watched a takeoff or landing every 90 seconds, now houses the Kansas Aviation Museum, where visitors can climb aboard some of the aircraft on display during its annual Play on a Plane Day." }, { "url": "https://www.openstreetmap.org/way/139824892", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 87 × 35 metres." }], "footprint": [86.907, 35.466] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":2016,"rings":[[[-43.454,-15.241],[-24.586,-15.152],[-24.808,-12.927],[-10.391,-13.283],[-9.946,-17.733],[12.527,-17.733],[12.393,-11.904],[43.454,-12.393],[43.365,6.475],[25.876,6.074],[25.787,2.47],[21.337,2.025],[21.426,5.629],[8.388,5.674],[8.344,15.108],[3.36,15.508],[3.137,17.733],[-2.692,17.6],[-2.47,15.375],[-10.524,15.019],[-10.48,5.585],[-25.743,5.407],[-25.431,6.786],[-30.415,7.187],[-30.015,12.171],[-43.053,12.215]]],"faces":[24,25,0,0,1,2,3,4,5,3,5,6,6,7,8,8,9,10,11,12,13,13,14,15,15,16,17,15,17,18,15,18,19,15,19,20,21,22,23,23,24,0,23,0,2,23,2,3,23,3,6,6,8,10,6,10,11,6,11,13,6,13,15,6,15,20,6,20,21,6,21,23],"w":86.907,"d":35.466,"h":11,"floors":2,"pitch":0,"bays":3.56,"features":["tower","plane"],"palette":["d8ba78","4d7b69","946542","304045","f3eadd"]};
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
  // Continue the main walls below the downhill side of the graded airfield.
  const footing = -4.7;
  mass(footing, h, body);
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
        panes.push({ side, center, y, width, ph });
        budget -= price;
      }
    }
  }
  if (front) {
    const W = front.length, mid = W * 0.5, s = Math.min(W * 0.64, unit * 1.36);
    // Set the threshold independently at the local apron level.
    const landing = -3.626;
    panel(front, mid, footing, s, 0.84 * unit - footing, 0.25, -0.037, accent);
    panel(front, mid, landing + 0.035, 0.81 * s, 0.76 * unit - landing, 0.18, 0.135, glass);
    if (L) for (let j = 0; j < 4; j++) panel(front, mid, footing, s + 1.3, landing + 0.34 - 0.073 * j - footing, 0.51 + j * 0.31, 0.176, trim);
    if (has("canopy") || has("glass") || has("hotel")) {
      const u = Math.min(W * 0.78, unit * 3.24);
      panel(front, mid, 0.83 * unit, u, 0.28, unit * 0.86, -0.08, trim);
      for (let k of [-0.42, 0.42]) panel(front, mid + k * u, footing, 0.32, unit * 0.88 - footing, 0.36, unit * 0.72, accent);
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
    const R = Math.max(1.06, Math.min(edge * q, 10)), H = has("tower") ? h * 1.03 : has("spire") ? h * 1.63 : Math.min(h * 0.54, 2.97 * R);
    for (let s of has("twin") ? [-1, 1] : [has("tower") || has("clock") ? 1 : 0]) {
      const x = 31.72, z = 3.99, y = top + H;
      box(x, footing, z, R * 2, y - footing, R * 2, body);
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
  {
    const z=d/2+10.8
    const n=S(5,9,17,32)
    // Rotate a surface of revolution onto the longitudinal or transverse axis.
    function lathe(x,y,q,rows,c,axial=true) {
      const target=out
      const point=([u,v,w0])=>axial?[x+v,y-u,q+w0]:[x+u,y-w0,q+v]
      out={addTriangle:(slot,m,points,[nx,ny,nz],...tail)=>target.addTriangle(slot,m,points.map(point),axial?[ny,-nx,nz]:[nx,-nz,ny],...tail)}
      profile(0,0,rows,c,n)
      out=target
    }
    function wheel(x,y,q,t){
      lathe(x,y,q,[[-.12,t],[.12,t]],"1d2528",false)
      if(L>=2)lathe(x,y,q,[[-.15,t*.57],[.15,t*.57]],"9b9691",false)
    }
    if(has("plane")){
      // The outdoor aircraft stands on a different part of the apron. Roll it as a
      // single rigid object to match the two main wheels, including transformed normals.
      const original = out;
      const angle = Math.atan(.061), C = Math.cos(angle), S = Math.sin(angle);
      const roll = ([a,b,c])=>[a,b*C-c*S,b*S+c*C];
      const seat = ([a,b,c])=>{
        const [u,v,w] = roll([a,b,c-z]);
        return [u,v-4.377,w+z];
      };
      const emit = method => (slot,m,vertices,normal,...rest) =>
        original[method](slot,m,vertices.map(seat),roll(normal),...rest);
      out = { addTriangle: emit('addTriangle'), addQuad: emit('addQuad') };
      lathe(0,2.04,z,[[-6,.16],[-2,.64],[2.38,.85],[4.9,.67],[5.83,.24]],accent)
      box(-5.1,2,z,1.11,2.15,.16,body)
      box(-4.82,2.27,z,1.33,.13,4.4,body)
      if(L)profile(1.37,z,[[2.62,1.78,.51],[3.29,1.09,.46],[3.48,.62,.24]],glass,n)
      for(const side of [-1,1]){
        const end=side*7.72
        const cross=(u)=>[[2.45-1.98*u,1.79+u*.5],[-.87-u*.29,1.79+u*.5],[-.87-u*.29,1.97+u*.47],[2.45-1.98*u,1.97+u*.47]].map(([x,y])=>[x,y,z+side*.1+end*u])
        const A=cross(side>0?0:1),B=cross(side>0?1:0)
        for(let j=0;j<4;j++){const k=(j+1)%4;quad4(out,"stone",A[j],B[j],B[k],A[k],rgb(body))}
        quad4(out,"stone",...A,rgb(accent))
        quad4(out,"stone",...B.reverse(),rgb(accent))
        box(.28,L?.17:0,z+side*1.61,.15,L?1.72:1.89,.16,"575d63")
        if(L)wheel(.28,.39,z+side*1.71,.39)
        if(L>=2){
          lathe(.92,1.85,z+3.14*side,[[-1,.18],[1.67,.43],[2.21,.33]],roof)
          box(3.2,.61,z+3.14*side,.09,2.55,.13,glass)
          for(let k=0;k<6;k++)box(-1.7+k*.49,2.18,z+side*(.665+k*.019),.26,.29,.091,glass)
        }
      }
      box(4,L?.14:0,z,.13,L?1.64:1.78,.14,"45474e")
      if(L)wheel(4,.31,z,.31)
      out = original;
    }else if(has("train")){
      box(0,.83,z,12, .39,2.79,accent)
      lathe(0,1.96,z,[[-2.21,.93],[5.3,.93]],"303c3f")
      box(-3.86,1.12,z,3.82,2.91,2.8,accent)
      box(-3.86,4,z,4.16,.23,3.09,roof)
      profile(4.45,z,[[2.76,.31],[3.68,.28],[4.15,.49]],glass,n)
      for(let sign of [-1,1]){
        box(0,.01,z+sign*.94,16,.165,.12,trim)
        box(-3.5,2.48,z+sign*1.4,2.03,1.09,.08,glass)
        if(L)for(let j=0;j<6;j++)wheel(-4.81+j*1.85,.88,z+sign*.96,.74)
        if(L>1)beam([-4.81,.85,z+sign*1.18],[4.55,.85,z+sign*1.18],.09,accent)
      }
      if(L>1)for(let j=0;j<23;j++)box(-7.7+j*.7,-.04,z,.31,.12,2.65,"66584a")
    }else{
      box(0,.58,z,6.41,1.19,3.72,accent)
      profile(0,z,[[1.6,2,1.62],[2.51,1.59,1.21]],body,n)
      beam([1,2.21,z],[6,2.69,z],.14,accent)
      for(let sign of [-1,1]){
        box(0,.02,z+sign*1.49,6.85,.89,1.02,"333333")
        if(L)for(let j=0;j<6;j++)wheel(-2.6+j*1.04,.42,z+sign*2,.42)
      }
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
