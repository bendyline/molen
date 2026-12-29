// Lulworth Castle — 3-level study with battlements, parapet.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "lulworth_castle", "title": "Lulworth Castle", "anchor": [-2.20881345, 50.63907226], "heading": -23.629, "description": "Lulworth Castle — 3-level study with battlements, parapet.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 14 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/lulworth-castle-wp", "license": "Qualla story overlay, textual facts", "facts": "A Jacobean hunting lodge disguised as a castle, Lulworth survived religious persecution, sheltered French royalty in exile, burned to a shell in 1929, and rose again through decades of painstaking restoration." }, { "url": "https://www.openstreetmap.org/way/117730322", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 33 × 32 metres." }], "footprint": [33.096, 32.295] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":835,"rings":[[[-16.491,-12.769],[-11.738,-16.147],[-9.791,-13.113],[7.272,-12.196],[8.875,-15.861],[13.971,-12.54],[12.368,-8.875],[12.368,8.589],[16.548,11.509],[12.712,15.288],[9.448,12.769],[-9.849,11.967],[-12.769,16.147],[-16.548,12.311],[-14.029,9.047],[-13.628,-9.333]]],"faces":[15,0,1,15,1,2,15,2,3,3,4,5,3,5,6,3,6,7,7,8,9,7,9,10,7,10,11,11,12,13,11,13,14,11,14,15,11,15,3,11,3,7],"w":33.096,"d":32.295,"h":14,"floors":3,"pitch":0,"bays":3.56,"features":["battlements","parapet"],"palette":["b1a18d","817769","8a7960","3a4a54","c8b99f"]};
function build(out, level) {
let cost=0
const baseMesh=out
out={addConvexPolygon(...p){cost+=p[2].length-2;baseMesh.addConvexPolygon(...p)},addQuad(...p){cost+=2;baseMesh.addQuad(...p)},addTriangle(...p){cost++;baseMesh.addTriangle(...p)}}
const room=(n=12)=>cost+n<=[1000,4000,16000,64000][level]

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
  const links = [],panes=[];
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
        panes.push({side,center,y,width,ph});budget -= price;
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
    const R = edge * 0.139, n = S(6, 13, 25, 42);
    for (let x of [-w * 0.38, w * 0.38]) for (let z of [-d * 0.38, d * 0.38]) {
      const H = h * (has("keeps") ? 1.4 : 1.185);
      if (has("keeps")) box(x, -0.47, z, 2 * R, H + 0.47, 2 * R, body);
      else profile(x, z, [[-0.8, R], [H - 0.86, R], [H - 0.44, R * 1.04], [H, R * 1.05]], [body, accent, trim], n);
      if (has("bastions")) profile(x, z, [[H - 0.12, 1.092 * R], [H + R * 1.97, 0.4 * R], [H + 2.91 * R, 0.16]], roof, n);
      else if (L) for (let k = 0; k < 13; k++) box(x + R * 0.9 * cos(tau * k / 13), H - 0.05, z + R * 0.9 * sin(tau * k / 13), 0.91, 0.92, 0.86, body);
      if (L) for (let k = 0; k < 4; k++) for (let j = 1; j <= 3; j++) box(x + R * cos(k * tau / 4), H * (j * 0.246), z + R * sin(k * tau / 4), 0.53, 1.41, 0.56, glass);
    }
  }


for(let x of [-w*.38,w*.38])for(let z of [-d*.38,d*.38]){
 const r=edge*.139,H=h*1.22
 if(room(100))profile(x,z,[[H-1.36,r*1.014],[H-1.08,r*1.02]],trim,24)
 const rows=S(0,2,7,29)
 for(let j=0;j<rows;j++){
 const n=S(1,8,16,28),y=(j+.5)*(H-1.48)/rows
 const point=t=>[x+r*cos(t*tau/n),y,z+r*sin(t*tau/n)]
 for(let i=0;i<n&&room();i++){
 if(i%n===0||i%(n/4)===0)continue
 const a=i+.013+(j%2)*.5
 beam(point(a),point(a+.964),Math.min(.17,(H-1.48)/rows*.44),(i+3*j)%5?body:accent)
 }
 }
}

for(const side of links)if(room(24)){
 panel(side,side.length*.5,.04,side.length,.41,.15,-.023,accent)
 panel(side,side.length*.5,h-.18,side.length,.25,.18,-.021,trim)
}
for(let pass=0;pass<5;pass++)for(const {side,center,y,width,ph} of panes){
 if(!room(48))break
 if(pass===0){
 for(const sign of [-1,1])panel(side,center+sign*(width*.5-.023),y,.093,ph,.155,-.024,trim)
 panel(side,center,y+ph*.68,width,.063,.066,.068,accent)
 panel(side,center,y+ph-.036,width,.086,.118,.028,trim)
 }
 if(pass===1)for(const s of [-1,1]){
 panel(side,center+s*width*.263,y,.036,ph,.064,.043,accent)
 panel(side,center+s*(width*.5+.065),y,.057,ph,.119,-.03,accent)
 }
 if(pass===2){
 panel(side,center,y-.186,width+.24,.076,.29,-.04,accent)
 panel(side,center,y+ph+.11,width+.32,.081,.28,-.031,accent)
 for(let j of [.245,.485])panel(side,center,y+ph*j,width,.034,.059,.05,accent)
 }
 if(pass===3&&!linked){
 for(let s of [-1,1]){
 panel(side,center+s*width*.436,y-.259,.127,.16,.21,-.012,trim)
 panel(side,center+s*width*.508,y+ph-.01,.181,.21,.232,-.038,trim)
 }
 }
 if(pass===4&&has('arch'))for(let i=0;i<9&&room();i++)panel(side,center+width*(i-4)/9,y+ph+.15+Math.sqrt(17-(i-4)**2)*width*.057,width*.102,.147,.175,-.039,trim)
}
if(hasPitch){
 for(let s of [-1,1])for(let j=0;j<S(4,12,28,64)&&room();j++){
  let f=(j+.5)/S(4,12,28,64),z=(d+.68)*(.5-.41*f),a=(w+.68)*(.5-f*(has('gable')?.01:.18))
  box(0,h-.13+pitch*f+.21*(1-f),s*z,2*a,.059,.097,j%4?roof:accent,'roof')
 }
}

// Masonry and siding on the remaining opaque wall surfaces.
const shadeHex=(col,f)=>col.match(/../g).map(v=>Math.max(0,Math.min(255,Math.round(parseInt(v,16)*f))).toString(16).padStart(2,'0')).join('')
const lengthSum=links.reduce((v,x)=>v+x.length,0)
const bond=Math.max(.244,Math.sqrt(h*lengthSum*1.64/Math.max(1,([1000,4000,16000,64000][L]-cost)/12)))
const rowsN=Math.min(Math.round(h/(linked?.34:.125)),Math.max(1,Math.floor(([1000,4000,16000,64000][L]-cost)/12/(lengthSum/bond+links.length))))
for(let j=0;j<rowsN&&room();j++)for(let side of links){
 const n=Math.max(2,Math.round(side.length/bond)),u=side.length/n,rh=h/rowsN
 for(let k=0;k<n&&room();k++){
 let p=(k+.5)*u,bw=u
 if(panes.some(a=>a.side===side&&Math.abs(a.center-p)<(a.width-bw)*.5&&a.y<j*rh&&a.y+a.ph>(j+1)*rh))continue
 const f=1+.036*cos(13*k+j*91+side.x)+.019*sin(5*j-k)
 panel(side,p,j*rh+.006,bw-.018,rh-.012,.031+.005*cos(k*8+j),-.019,shadeHex(body,f))
 }
}
for(const side of links)if(L>1&&room()){
 const n=Math.max(1,Math.round(side.length/.19))
 for(let k=0;k<n&&room();k++)panel(side,(k+.5)*side.length/n,h-.18,side.length/n*.83,.16,.129,.061,trim)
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
