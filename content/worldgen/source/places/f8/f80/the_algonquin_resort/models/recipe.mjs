// The Algonquin Resort — 3-level study with twin, gables, manor.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "the_algonquin_resort", "title": "The Algonquin Resort", "anchor": [-67.05517821, 45.08074045], "heading": -36.87, "description": "The Algonquin Resort — 3-level study with twin, gables, manor.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 13 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/the-algonquin-resort-wp", "license": "Qualla story overlay, textual facts", "facts": "A Tudor Revival resort hotel in St. Andrews, New Brunswick, that has hosted three U.S. presidents, British royalty, and nearly every Canadian prime minister since Confederation -- all drawn by the promise that the Bay of Fundy air would cure whatever ailed them." }, { "url": "https://www.openstreetmap.org/relation/19927232", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 178 × 123 metres, mapped height 8 m." }], "footprint": [178, 123] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":377,"rings":[[[-47.8,-61.5],[-15.8,-47.5],[-8.2,-49.3],[2.6,-18.7],[7.4,-20.1],[11.2,-8.5],[33.6,-16.7],[35.2,-20.5],[26.4,-42.1],[54.4,-51.1],[60.6,-37.7],[55.2,-35.5],[57.4,-30.1],[42.6,-23.7],[62.4,24.9],[89,36.1],[84.4,48.9],[50,38.1],[32.2,-11.5],[13.2,-4.5],[15.6,2.3],[5.4,5.9],[7,17.1],[-0.4,20.3],[-3.8,11.5],[-37,24.1],[-50,53.1],[-48,57.1],[-53.8,61.5],[-66.4,53.3],[-64,50.1],[-71.6,46.9],[-68.2,40.7],[-72,39.1],[-81.8,10.5],[-80.2,6.7],[-87.8,3.5],[-80.8,-17.5],[-75.4,-14.7],[-77.8,-11.5],[-45,3.1],[-13,-7.9],[-21.6,-33.1],[-53.6,-47.1]]],"faces":[42,43,0,42,0,1,42,1,2,42,2,3,3,4,5,7,8,9,9,10,11,11,12,13,14,15,16,14,16,17,14,17,18,19,20,21,21,22,23,21,23,24,21,24,25,26,27,28,26,28,29,26,29,30,26,30,31,26,31,32,32,33,34,32,34,35,35,36,37,37,38,39,41,42,3,41,3,5,6,7,9,6,9,11,6,11,13,6,13,14,6,14,18,6,18,19,19,21,25,25,26,32,25,32,35,35,37,39,35,39,40,40,41,5,5,6,19,5,19,25,25,35,40,25,40,5],"w":178,"d":123,"h":13,"floors":3,"pitch":0,"bays":3.56,"features":["twin","gables","manor"],"palette":["965441","984a39","814637","35424b","e0caa7"]};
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
  if (has("ridge") || has("gable") || has("manor")) {
    for (let s of [-1, 1]) {
      box(w * s * 0.34, h - 0.22, -d * 0.075, 0.92, pitch + 1.78, 1.28, accent);
      box(w * s * 0.34, top + 1.34, -d * 0.075, 1.14, 0.49, 1.49, trim);
    }
    if (L && pitch > 0) for (let j = -2; j <= 2; j++) {
      box(j * w * 0.153, h - 0.05, d * 0.273, w * 0.071, pitch * 0.74, d * 0.18, body);
      hip(j * w * 0.153, h + pitch * 0.65, d * 0.27, w * 0.092, pitch * 0.35, d * 0.23, roof, 0.34);
      box(j * w * 0.153, h + 0.26, d * 0.368, w * 0.048, pitch * 0.43, 0.08, glass);
    }
  }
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
