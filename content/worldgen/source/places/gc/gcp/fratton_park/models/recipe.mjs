// Fratton Park with blue covered banks on four sides.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "fratton_park", "title": "Fratton Park", "anchor": [-1.06379341, 50.79632034], "heading": -173.355, "description": "Fratton Park with blue covered banks on four sides.", "estimates": ["Schematic sports or performance site. Field dimensions, seats, roof depth, structural rhythm and elevation are estimated. Plan proportions are illustrative."], "sources": [{ "url": "https://qualla.com/a/fratton-park-wp", "license": "Qualla story overlay, textual facts", "facts": "Portsmouth's home since 1899 - the only professional English football ground on an island - a creaking, beloved, bomb-marked relic of Victorian football where Pompey beat Cardiff to win the FA Cup in 2008." }, { "url": "https://www.openstreetmap.org/way/193897004", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Field or venue control near the story. Use an estimated envelope around the sports surface." }], "footprint": [164, 132], "camera": [0.61, 1.13] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":706,"w":164,"d":132,"pitch":[56,37],"height":15,"shape":0.25,"layoutType":"rect","colors":["225991","c3936b","aea997"]};
function build(out, level) {

  const sink=out;let made=0;
  function room(n=12){return made+n<=[998,3994,15994,63994][level]}
  const counted=k=>(s,m,a,...rest)=>{made+=a.length-2;sink[k](s,m,a,...rest)};
  out={addTriangle:counted('addTriangle'),addQuad:counted('addQuad'),addConvexPolygon:counted('addConvexPolygon')};

  const L = level, S = (a, b, c, d2) => [a, b, c, d2][L], tau = 2 * Math.PI, cos = Math.cos, sin = Math.sin;
  const shade = (color, f = 1) => rgb(color).map((v) => Math.min(1, v * f));
  function box(x, y, z, w2, h, d2, c, slot = "stone") {
    abox(out, slot, [x - w2 / 2, y, z - d2 / 2], [x + w2 / 2, y + h, z + d2 / 2], shade(c));
  }
  function profile(x, z, bands, c, n2 = 8, jitter = 0, slot = "stone", phase = 0) {
    const rings = bands.map(([y, a, b = a, u = 0, v = 0], j) => Array.from({ length: n2 }, (_, i) => {
      const t = phase + tau * i / n2, k = 1 + jitter * (0.6 * sin(3 * t + x) + 0.3 * cos(5 * t - z) + 0.1 * cos(j + t * 2));
      return [x + u + a * k * cos(t), y, z + v + b * k * sin(t)];
    }));
    for (let i = 0; i < n2; i++) {
      const k = (i + 1) % n2;
      for (let j = 1; j < rings.length; j++) {
        const a = rings[j - 1], b = rings[j], v = shade(Array.isArray(c) ? c[(j - 1) % c.length] : c, 1 + jitter * cos(3 * i));
        tri(out, slot, a[i], b[i], b[k], v);
        tri(out, slot, a[i], b[k], a[k], v);
      }
      if (i > 0 && i < n2 - 1) {
        const a = rings[0], b = rings.at(-1);
        tri(out, slot, a[0], a[i], a[k], shade(Array.isArray(c) ? c[0] : c));
        tri(out, slot, b[0], b[k], b[i], shade(Array.isArray(c) ? c[(rings.length - 2) % c.length] : c));
      }
    }
  }
  function rock(x, y, z, a, h, b, c, n2 = S(5, 8, 11, 16), j = 0.14) {
    profile(x, z, [[y, a * 0.92, b * 0.87], [y + 0.52 * h, a, b], [y + 0.86 * h, a * 0.79, b * 0.8, a * 0.07], [y + h, a * 0.42, b * 0.36]], c, n2, j);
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
  function hip(x, y, z, w2, h, d2, c, top = 0.54, over = 0.1) {
    const ring = (u, v, t) => [[-u, -v], [-u, v], [u, v], [u, -v]].map(([a, b]) => [a + x, t + y, b + z]);
    const A = ring(w2 / 2, d2 / 2, 0), B = ring(w2 / 2, d2 / 2, over), C = ring(w2 * top / 2, d2 * 0.09, h);
    for (let i = 0; i < 4; i++) {
      let j = (i + 1) % 4;
      quad4(out, "roof", A[i], A[j], B[j], B[i], shade(c, 0.79));
      quad4(out, "roof", B[i], B[j], C[j], C[i], rgb(c));
    }
    quad4(out, "roof", ...A.reverse(), rgb(c));
    quad4(out, "roof", ...C, rgb(c));
  }
  const { rank, w, d, shape, height, pitch, layoutType, colors } = layout;
  const [seat, wall, steel] = colors;
  const R = w / 2, T = d / 2, n = S(16, 39, 76, 120);
  const rectangular = shape < 0.6, open = layoutType === "open", theatre = rank === 327;
  const curve = (t) => Math.sign(t) * Math.pow(Math.abs(t), shape);
  function strip(a, b, c, f, g, h, y, z, paint, from = 0, to = 1, steps = n) {
    const at = (k, A, B, Y) => {
      const theta = tau * (from + (to - from) * k / steps);
      return [A * curve(cos(theta)), Y, B * curve(sin(theta))];
    };
    const ring = (k) => [at(k, a, b, c), at(k, f, g, h), at(k, f, g, h + y), at(k, a, b, c + z)];
    for (let i = 0; i < steps; i++) {
      const A = ring(i), B = ring(i + 1 === steps && to - from === 1 ? 0 : i + 1);
      for (let j = 0; j < 4; j++) {
        const m = (j + 1) % 4;
        quad4(out, "stone", A[j], A[m], B[m], B[j], shade(paint, j === 2 ? 1 : 0.79));
      }
      if (i === 0 && to - from < 1) quad4(out, "stone", ...A.slice().reverse(), rgb(wall));
      if (i === steps - 1 && to - from < 1) quad4(out, "stone", ...B, rgb(wall));
    }
  }
  const [px, pz] = pitch;
  if (rectangular) box(0, -0.87, 0, px * 2 + 0.7, 1.03, pz * 2 + 0.66, rank === 999 ? "178182" : "4e854a");
  else profile(0, 0, [[-0.93, px + 0.43, pz + 0.43], [0.16, px + 0.42, pz + 0.44]], theatre ? "bc976e" : "689553", n);
  if (rank === 1101) {
    box(-16, 0.135, -16, 32, 0.06, 36, "b7804f");
    box(-16, 0.18, -16, 26, 0.052, 30, "689553");
    for (let x of [-30, -2]) for (let z of [-30, -2]) box(x, 0.19, z, 1.15, 0.066, 1.15, "eee9cf");
  }
  if (rank === 999) {
    for (let k = -10; k <= 10; k++) box(k * 4.57, 0.158, 0, 0.12, 0.06, 47, "efeeea");
    for (let u of [-1, 1]) {
      box(55 * u, 0.13, 0, 0.19, 5, 0.21, steel);
      box(55 * u, 4, 0, 0.2, 0.16, 6.4, "ecd537");
      for (let s of [-1, 1]) box(55 * u, 4, s * 3, 0.14, 4, 0.15, "ecd537");
    }
  } else if (L && rectangular) {
    for (let s of [-1, 1]) {
      box(0, 0.15, pz * s * 0.89, 1.84 * px, 0.061, 0.19, "f0eecc");
      box(px * s * 0.92, 0.15, 0, 0.2, 0.062, 1.78 * pz, "f0eecc");
      box(px * s * 0.92, 0.14, 0, 0.84, 2.54, 7.38, "eee9d9");
      for (let t of [-1, 1]) box(px * s * 0.81, 0.15, t * 16, px * 0.215, 0.069, 0.2, "ece6da");
      box(px * 0.704 * s, 0.15, 0, 0.24, 0.073, 32, "ece6da");
    }
    box(0, 0.15, 0, 0.22, 0.06, pz * 1.78, "ede6ca");
  }
  if (rank === 504) box(0, 0.15, 0, 22, 0.06, 3.44, "d3c691");
  const track = ["track", "dirt", "bank"].includes(layoutType);
  const X = track ? px + (R - px) * 0.55 : px, Z = track ? pz + (T - pz) * 0.55 : pz;
  if (track) {
    strip(px - 0.19, pz - 0.19, -0.39, X, Z, -0.39, rank === 642 ? 4.38 : 0.64, 0.62, rank === 642 ? "a09c96" : rank === 484 ? "ae6a39" : "bb613e");
    if (L) for (let k = 1; k < 6; k++) {
      const u = k / 6, a = px + (X - px) * u, b = pz + (Z - pz) * u;
      const floor = 0.23 + (rank === 642 ? 3.76 : 0.02) * u;
      strip(a, b, floor, a + 0.22, b + 0.22, floor, 0.038, 0.042, "efdecb");
    }
  }
  const banks = theatre ? [[0.51, 0.99]] : open ? [[0.087, 0.418], [0.61, 0.88]] : rank === 1101 ? [[0.44, 0.79]] : rank === 484 || rank === 642 ? [[0.13, 0.37]] : [[0, 1]];
  for (let [from, to] of banks) {
    const m = Math.max(6, Math.ceil(n * (to - from)));
    const count = S(3, 6, 12, 24);
    const section = (k) => {
      const t = tau * (from + (to - from) * k / m);
      const at = (f, y) => [(X - 0.28 + (R - X + 0.28) * f) * curve(cos(t)), y, (Z - 0.28 + (T - Z + 0.28) * f) * curve(sin(t))];
      const points = [at(0, -0.52), at(1, -0.52)];
      for (let j = count; j > 0; j--) {
        const y = 1.23 + (height - 1.23) * j / count;
        points.push(at(j / count, y), at((j - 1) / count, y));
      }
      return points;
    };
    for (let i = 0; i < m; i++) {
      const a = section(i), b = section(i === m - 1 && to - from === 1 ? 0 : i + 1);
      for (let j = 0; j < a.length; j++) {
        const k = (j + 1) % a.length;
        const color = j < 2 ? wall : L && j % 6 === 2 ? "c5bbb0" : seat;
        quad4(out, "stone", a[j], a[k], b[k], b[j], shade(color, j % 2 === 0 ? 1 : 0.79));
        if (to - from < 1 && j > 1) {
          if (i === 0) tri(out, "stone", a[1], a[k], a[j], rgb(wall));
          if (i === m - 1) tri(out, "stone", b[1], b[j], b[k], rgb(wall));
        }
      }
    }
    if (!theatre && !open && rank !== 1101 && rank !== 642 && rank !== 484) {
      const cover = rank === 237 ? 0.3 : rank === 504 ? 0.72 : 0.84;
      const gap = height * 0.33;
      strip(R - (R - X) * cover, T - (T - Z) * cover, height + gap - 0.35, R + 0.62, T + 0.62, height + gap, 0.79, 0.53, steel, from, to, m);
      for (let k = 0; k < S(8, 20, 42, 70); k++) {
        const t = k * tau / S(8, 20, 42, 70);
        box(R * curve(cos(t)), -0.56, T * curve(sin(t)), 0.96, height + gap + 0.64, 0.96, steel);
      }
    }
  }
  if (rank === 237) {
    box(R * 0.48, -0.6, T * 0.91, 5.05, 41, 5.12, wall);
    profile(R * 0.48, T * 0.91, [[39, 1.74], [42, 3.94], [43.57, 4.09]], "895941", S(8, 12, 24, 28));
  }

{
    const flags=["sign","lights"], use=x=>flags.includes(x)
    const pt=(t,a,b,y)=>[a*curve(cos(t*tau)),y,b*curve(sin(t*tau))]
    const strut=(a,b,t,c)=>{if(room())beam(a,b,t,c)}
    const block=(x,y,z,a,b,d,c)=>{if(room())box(x,y,z,a,b,d,c)}
    const loop=(a,b,h,t,c,k=S(10,24,64,112),s=0,e=1)=>{
      if(!room(12*k))return
      for(let j=0;j<k;j++)beam(pt(s+(e-s)*j/k,a,b,h),pt(s+(e-s)*(j+1)/k,a,b,h),t,c)
    }
    if(use('press')||use('pavilion')||use('sign')||use('gate')||use('arcade')){
      const width=(rank===999?.73:rank===1481?.91:rank===1101?.231:rank===1395?.494:.575)*w
      const z=rank===1101?-T+1:T-1
      const base=[706,1101,1481,1231].includes(rank)?-.27:height*.856
      const layers=[999,1481,504,1395].includes(rank)?2:1
      const H=rank===706?13:rank===1481?7.6:4.332
      const c=rank===1481?'dfdeda':rank===504?'d6cdbe':wall
      block(0,base,z,width,H*layers,10.41,c)
      block(0,base+H*layers-.08,z,width+1.57,.647,12.257,steel)
      if(use("pavilion")||rank===999){
        if(room(24))hip(0,base+H*layers+.387,z,width+1.83,4.26,13.14,steel,.91)
        block(0,base+H*layers+3,z,.22,9.5,.22,'edeae0')
        if(L&&use("pavilion"))for(let s of [-1,1])strut([s*7,base+H*layers,z-6.426],[0,base+H*layers+4.07,z-6.426],.214,'f1eae1')
      }
      if(use('sign'))block(0,base+H*.497,z+5.234,width*.767,H*.367,.27,'20457b')
      else if(L)for(let i=0;i<layers;i++){
        const count=rank===1101?3:Math.round(width/(rank===1231?6.53:4.294)),B=width/count
        for(let j=0;j<count;j++){
          const x=(j+.5)*B-width*.5,Y=base+i*H
          for(let side of [-1,1]){
            block(x,Y+.194*H,z+side*5.203,B*.775,H*.608,.146,rank===1101?'777567':'364451')
            if(L>1){
              block(x,Y+.143*H,z+side*5.315,B*.871,.199,.324,'ded8ce')
              block(x,Y+.163*H,z+side*5.273,.104,H*.648,.082,'dddcd6')
              if(use('pavilion'))block(x-B*.447,Y+.055,z+side*6.044,.257,H+.33,.25,'ece7dc')
              if(use('arcade'))for(let j=0;j<9;++j){
                const p=k=>[x+B*.39*cos(k*Math.PI/9),Y+H*.717+.963*sin(k*Math.PI/9),z+side*5.658]
                strut(p(j),p(j+1),.14,'d9b396')
              }
            }
          }
        }
      }
      if(rank===1481)for(let s of [-1,1])block(s*width*.314,-.244,z+4.51,5.962,H*2+.524,6.841,'8b9798')
    }
    if(use('grid')){
      for(let i=-10;i<=10;i++)block(i*4.572,.153,0,.13,.057,47.37,'e7eae4')
      for(let s of [-1,1]){
        block(s*54,.08,0,.18,4.3,.19,'f4cf44')
        block(s*54,4.2,0,.206,.187,6.03,'e9c842')
        for(let v of [-1,1])block(s*54,4.29,v*2.903,.183,5,.184,'e6c83e')
      }
      if(L>1)for(let i=-49;i<=49;i++)if(i%5)for(let s of [-1,1])block(i*.914,.158,s*8.77,.087,.06,.635,'f7f3eb')
    }
    if(use("masts")){
      for(let s of [-1,1])for(let [a,b] of [[.912,.54],[.644,.934]]){
        const x=s*R*a,z=T*b,H=height*2.086
        strut([x,-.298,z],[x,H,z],.97,'e8e6df')
        if(L)for(let j of [-1,1])strut([x,H-.337,z],[x+j*21,height*1.343,z-j*11*s],.183,'8c8d90')
      }
    }
    if(use('lights')){
      const m=rank===649?3:2
      for(let s of [-1,1])for(let i=0;i<m;i++){
        const x=R*(.75-i*1.5/(m-1)),z=T*.91*s,H=Math.max(26,height*1.96)
        block(x,-.218,z,.664,H,.69,steel)
        block(x,H-.43,z,7.72,3.99,.59,'414348')
        block(x,H-.27,z-s*.303,7.181,3.48,.128,'ffffdf')
        if(L>1){
          for(let v of [-1,1])for(let a of [-1,1])strut([x+v*1.149,-.22,z+a],[x+v*.732,H,z+a*.713],.101,steel)
          for(let j=0;j<14;j++){
            const y=j*H/14,p=k=>[x+(-1)**k*(1.19-k*.031),k*H/14,z+.67]
            strut(p(j),p(j+1),.083,steel)
          }
          for(let i=-4;i<=4;i++)for(let j=0;j<4;j++)block(x+i*.769,H-.193+j*.878,z-s*.36,.659,.644,.384,'fff6d0')
        }
      }
    }
    if(use('brick')||use('ring')||use("red")){
      loop(R+.04,T+.04,height-.335,.41,steel)
      if(L){
        for(let k=0;k<(use('brick')?1:3);k++)loop(R+.019,T+.019,height*(.311+k*.227),.191,use('red')?'b74c31':steel)
        if(use("brick")){
          const n=S(0,21,50,82)
          for(let j=0;j<n;j++){
            strut(pt((j+.159)/n,R+.116,T+.116,height*.571),pt((j+.841)/n,R+.116,T+.116,height*.571),.708,'342e2a')
            if(j%4===0)strut(pt(j/n,R,T,height-.197),pt(j/n,R,T,height+5.761),.099,'f4f1e5')
          }
        }
      }
      if(rank===2521&&L)for(let j=-8;j<=8;j++)strut([j*6,.927,Z],[j*6,height+1,T],.133,'ddb224')
    }
    if(use('truss')||use('edge')||rank===2521){
      let cover=[438,2521].includes(rank)?.627:rank===263?.889:.84
      let y=height*1.33,A=R-(R-X)*cover,B=T-(T-Z)*cover
      if([438,2521].includes(rank)&&room(n*5+8))strip(A,B,y-.342,R+.622,T+.622,y,.792,.562,steel,.094,.409,Math.ceil(n*.32))
      if(L)for(const [start,end] of ([438,2521].includes(rank)?[[.094,.409]]:banks)){
        const count=Math.ceil(S(0,14,36,58)*(end-start))
        if(use('edge'))loop(A,B,y-.241,.456,'ebe7da',count,start,end)
        for(let j=0;j<count;j++){
          const t=start+(j+.485)*(end-start)/count
          const k=rank===337?'459e64':rank===2495?'4e4b45':rank===215?'444954':steel
          const rib=(f,v)=>pt(t,A+(R-A)*f,B+(T-B)*f,y+v)
          strut(rib(0,-.647),rib(1,-3.25),.286,k)
          if(rank===263||rank===337||rank===2537)strut(rib(0,.212),rib(1,3.73),.304,k)
          if([438,2521].includes(rank))strut(rib(1,-.177),rib(1,-y),.354,steel)
          if(L>1){
            for(let i=0;i<8;i++){
              let z=a=>rib(a/8,a%2?-.231:-.622-a*.328)
              strut(z(i),z(i+1),.119,k)
            }
            if(use("edge"))for(let i=0;i<4;i++){
              const p=pt(t+(i-1.5)/count*.123,A,B,y-.748)
              block(p[0],p[1],p[2],.661,.627,.644,'fffbda')
            }
          }
        }
      }
    }
    if(use('rail')&&room(8*n))strip(X-.42,Z-.42,3.329,X+.07,Z+.07,3.381,2.47,2.58,'e5e6df')
    if(use('rail')&&L)loop(X,Z,6.015,.094,'575958')
    if(use('stone')){
      const c=rank===327?'817e5b':wall
      loop(R,T,height+.083,.205,c,S(9,18,44,67),.51,.99)
      if(L)for(let i=1;i<8;i++){
        const k=S(3,6,12,24),t=.51+.48*i/8
        for(let j=1;j<=k;j++){
          const p=pt(t,X+(R-X)*(j-.5)/k,Z+(T-Z)*(j-.5)/k,1.184+(height-1.23)*j/k)
          block(p[0],p[1],p[2],.65,.091,.629,c)
        }
      }
      if(L>1&&rank!==1188)for(let i=0;i<43;i++){
        const p=pt(.512+.475*i/43,R,T,height-.24)
        if(room(48))rock(p[0],p[1],p[2],.546,.24+.35*Math.abs(cos(i)),.543,wall,4)
      }
    }
    if(use('fence')){
      if(rank===2104){
        block(0,3,T-.552,18,7.32,.581,'263a33')
        for(const s of [-1,1])block(s*6,0,T-.553,.433,4.3,.43,'363e43')
      }
      if(room(8*n+4))strip(X-.197,Z-.199,-.347,X+.207,Z+.218,-.331,3.044,3.029,'29574a',-.21,.431,n)
      if(L)loop(X,Z,2.748,.116,'d8b764',S(8,18,54,91),-.21,.431)
      if(rank===378||rank===2013){
        const h=height+4.273
        if(room(8*n+4))strip(R-9,T-9,h-.52,R,T,h,.529,.472,steel,.499,.746,n)
        for(let j=0;j<14;j++)strut(pt(.5+j*.019,R,T,height-.197),pt(.5+j*.019,R,T,h+.152),.211,steel)
      }
    }
  }if(L>=2){
    const rows=S(3,6,12,24)
    for(let [from,to] of banks)for(let j=0;j<rows;j++){
      const slots=Math.ceil((to-from)*S(0,0,35,187)),f=(j+.49)/rows
      for(let i=0;i<slots&&room();i++){
        if(i%11===0)continue
        const t=tau*(from+(to-from)*(i+.5)/slots),y=1.195+(height-1.23)*(j+1)/rows
        box((X-.28+(R-X+.28)*f)*curve(cos(t)),y,(Z-.28+(T-Z+.28)*f)*curve(sin(t)),.508,.522,.471,i%13?seat:wall)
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
