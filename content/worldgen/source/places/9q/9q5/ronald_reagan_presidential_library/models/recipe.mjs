// Ronald Reagan Presidential Library — 2-level study with wing, flag, arch.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "ronald_reagan_presidential_library", "title": "Ronald Reagan Presidential Library", "anchor": [-118.8199152, 34.25965638], "heading": 86.424, "description": "Ronald Reagan Presidential Library — 2-level study with wing, flag, arch.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 9 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/ronald-reagan-presidential-library-wp", "license": "Qualla story overlay, textual facts", "facts": "Set in the hills above Simi Valley, this library and museum holds Air Force One, a piece of the Berlin Wall, and the graves of Ronald and Nancy Reagan â€” a memorial that draws millions to a remote hilltop in Ventura County." }, { "url": "https://www.openstreetmap.org/relation/1714270", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 130 × 105 metres." }], "footprint": [129.622, 104.983] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":397,"rings":[[[-63.875,52.367],[-63.189,25.357],[-61.193,25.482],[-60.445,13.505],[-64.437,13.255],[-64.811,3.212],[-51.774,3.025],[-52.273,11.01],[-35.181,10.074],[-34.495,-16.936],[-60.507,-17.559],[-60.507,-49.622],[-26.448,-49.497],[-26.261,-52.491],[-6.238,-52.242],[-5.427,-49.185],[11.602,-49.123],[11.727,-51.119],[19.774,-51.618],[19.649,-49.622],[38.675,-49.435],[37.864,-52.491],[58.885,-52.179],[58.823,12.943],[64.811,13.318],[64.562,33.341],[-5.552,32.967],[-6.238,43.946],[-13.224,43.509],[-13.786,52.491]],[[-5.801,4.897],[38.3,4.647],[38.051,-39.454],[-5.988,-40.203]]],"faces":[11,33,30,32,33,11,32,11,12,32,12,13,13,14,15,16,17,18,16,18,19,16,19,20,20,21,22,20,22,23,23,24,25,23,25,26,26,27,28,28,29,0,28,0,1,28,1,2,28,2,3,3,4,5,3,5,6,3,6,7,3,7,8,9,10,11,9,11,30,32,13,15,32,15,16,32,16,20,32,20,23,26,28,3,26,3,8,26,8,9,26,9,30,26,30,31,31,32,23,31,23,26],"w":129.622,"d":104.983,"h":9,"floors":2,"pitch":0,"bays":3.56,"features":["wing","flag","arch"],"palette":["ddd0b7","984a39","9e907c","454342","f3e9d3"]};
function build(out, level) {
  const sink=out;
  let triangles=0;
  const canFit=n=>triangles+n<=[1000,4000,16000,64000][level];
  out={addQuad(...args){triangles+=2;sink.addQuad(...args)},addTriangle(...args){triangles++;sink.addTriangle(...args)}};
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
  if (L || pts.length < 45) {
    mass(h, h + eave, roof, "roof");
  }
  if (hasPitch) hip(0, h - 0.12, 1e-3, w + 0.68, pitch, d + 0.68, roof, has("gable") ? 0.98 : 0.64, 0.21);
  const panes=[], links = [];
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
  const treatment="cornice";
  // Preserve the photographed roof profile and facade rhythm before small trim.
  if(treatment==="manor"){
    const u=Math.min(w*.18,d*.8);
    box(0,h-.15,0,u,4,d*.95,body);
    hip(0,h+3.73,0,u+.53,4,d+.39,roof,.22);
    if(L)for(const s of [-1,1])for(let j of [-1,0,1])box(j*u*.31,h+1,s*d*.475,.92,1.79,.19,glass);
    if(L>1)for(const s of [-1,1])for(let i of [-4,-3,-2,2,3,4]){
      const x=w*i*.101;
      box(x,h-.17,s*d*.378,1.61,1.82,1.64,trim);
      box(x,h+.08,s*(d*.378+.82),1.13,1.31,.097,glass);
      hip(x,h+1.54,s*d*.378,1.88,.97,1.9,roof,.93);
    }
  }
  if(treatment==="chimney"){
    const count=w>30?2:1;
    for(let i=0;i<count;i++){
      const x=(i===0?.33:-.33)*w;
      box(x,h-.42,0,1.4,pitch+1.93,1.81,"938777");
      box(x,h+pitch+1.43,0,1.65,.29,2.07,"aaa094");
    }
  }
  if(front&&treatment==="barn"){
    panel(front,frontWidth/2,h-.4,frontWidth*.48,2.44,.44,-.09,body);
    panel(front,frontWidth/2,.02,frontWidth*.47,h-.27,.19,.31,"252427");
  }
  if(front&&treatment==="step"){
    const side=links.find(t=>t.dz>.94)||front;
    for(let i=0;i<4&&canFit(24);i++){
      const W=side.length*(.92-i*.19),Y=h-.18+i*1.94;
      panel(side,side.length*.5,Y,W,1.96,.62,-.17,body);
      panel(side,side.length*.5,Y+1.86,W+.29,.23,.76,-.24,trim);
    }
  }
  if(treatment==="porch"&&layout.rank===194){
    const radius=Math.min(4.68,w*.18);
    for(let k=0;k<3;k++){
      const Y=k*h*.5;
      profile(0,d*.46,[[Y-.07,radius],[Y+.21,radius]],trim,S(10,16,30,48));
      if(k<2&&L)for(let j=0;j<=6;j++){
        const t=j*Math.PI/6;
        profile(radius*.91*cos(t),d*.46+radius*.91*sin(t),[[Y+.14,.131],[Y+h*.5,.131]],trim,S(4,5,8,12));
      }
      if(k===1&&L>1)for(let j=0;j<60;j++){
        const t=j*Math.PI/60,p=a=>[radius*.938*cos(a),Y+1.02,d*.46+radius*.938*sin(a)];
        beam(p(t),p(t+Math.PI/60),.049,trim);
        const [x,y,z]=p(t);box(x,Y+.17,z,.066,.84,.066,trim);
      }
    }
  }
  if(!L)return;
  for(const side of links){
    if(!canFit(48))break;
    panel(side,side.length/2,h-.28,side.length+.06,.16,.22,-.06,trim);
    if(L>1){
      panel(side,side.length/2,h-.11,side.length+.15,.116,.34,-.043,accent);
      panel(side,side.length/2,.05,side.length+.05,.32,.16,-.05,accent);
      panel(side,side.length/2,.36,side.length+.08,.086,.208,-.066,trim);
    }
  }
  if(L>=2&&pitch>1){
    // Folded seams on the two main roof planes meet the upper and lower breaks.
    const N=Math.min(104,Math.round(w/.73)),wt=has("gable")?.98:.64;
    for(let j=0;j<=N&&canFit(24);j++)for(const s of [-1,1]){
      const x=(j/N-.5)*(w+.68);
      beam([x,h+.11,.001+s*(d+.68)*.5],[x*wt,h+pitch-.092,.001+s*(d+.68)*.09],.031,roof);
    }
  }
  if(L>=2)for(const side of links){
    if(treatment==="balcony"||treatment==="step"||treatment==="cornice")
      for(let i=1;i<floors&&canFit(12);i++)panel(side,side.length/2,i*unit-.13,side.length+.12,.235,treatment==="balcony"?.98:.24,-.074,trim);
    if(treatment==="vertical"||treatment==="curtain"){
      const n=Math.max(2,Math.round(side.length/bays));
      for(let j=0;j<=n&&canFit(12);j++)panel(side,j*side.length/n,.13,.186,h-.32,.378,-.038,trim);
    }
  }
  // Complete sets of frames take precedence over second-order ornament.
  if(L>=2)for(const {side,center,y,width,ph} of panes){
    if(!canFit(36))break;
    for(const s of [-1,1])panel(side,center+s*width*.5,y-.015,.092,ph+.029,.171,-.027,trim);
    panel(side,center,y+.7*ph,width,.054,.096,.038,accent);
  }
  if(L<3)return;
  for(const {side,center,y,width,ph} of panes){
    if(!canFit(72))break;
    if(treatment==="arcade"||treatment==="step"){
      const U=Math.min(width*.49,ph*.43);
      if(canFit(216))for(let i=0;i<9;i++){
        const t=(i+.5)*Math.PI/9,dx=U*cos(t),dy=U*sin(t);
        panel(side,center+dx,y+ph-U+dy,.12+U*.31*sin(t),.14+U*.28*Math.abs(cos(t)),.196,-.022,trim);
      }
    }else{
      for(const s of [-1,1]){
        panel(side,center+s*width*.246,y,.032,ph,.066,.052,accent);
        panel(side,center+s*width*.5,y,.124,.137,.206,-.023,trim);
      }
    }
    panel(side,center,y+.341*ph,width,.042,.064,.071,accent);
    panel(side,center,y-.123,width*1.11,.044,.264,-.034,trim);
  }
  if(treatment==="cottage"||treatment==="barn"||treatment==="porch"){
    for(const side of links)for(let j=0;j<Math.floor(h/.214)&&canFit(12);j++)
      panel(side,side.length/2,j*.214+.018,side.length,.186,.044,-.023,body);
  }
  if(treatment==="cornice"||treatment==="pediment"||treatment==="arcade"){
    for(const side of links){
      const n=Math.floor(side.length/.44);
      if(!canFit(n*12))break;
      for(let j=0;j<n;j++)panel(side,side.length*(j+.5)/n,h-.441,.193,.197,.217,-.016,trim);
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
