// The Cavern Club — 2-level study with arch, sign.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "the_cavern_club", "title": "The Cavern Club", "anchor": [-2.98722, 53.4061], "heading": 0, "description": "The Cavern Club — 2-level study with arch, sign.", "estimates": ["Representative block at the Qualla site, with estimated extent and alignment. Estimated 7 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/the-cavern-club-wp", "license": "Qualla story overlay, textual facts", "facts": "The Liverpool cellar where the Beatles played 292 times before the world found them." }] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "rank": 2484, "rings": [[[-7, -5], [7, -5], [7, 5], [-7, 5]]], "faces": [2, 3, 0, 2, 0, 1], "w": 14, "d": 10, "h": 7, "floors": 2, "pitch": 0, "bays": 3.56, "features": [], "palette": ["783f30", "514945", "402726", "22262a", "90877e"] };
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
        if(side===front&&(!j||Math.abs(center-frontWidth/2)<2.83))continue;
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
  if(front){
   const mid=front.length/2,ink='1e1b1c'
   panel(front,mid,0,4.26,3.09,.19,.018,ink)
   panel(front,mid,3.03,4.17,3.14,.36,-.011,'73372c')
   for(let s of [-1,1]){
    panel(front,mid+s*1.88,0,.45,3.12,.62,.036,ink)
    panel(front,mid+s*1.12,.05,.15,2.89,.287,.129,'171514')
    if(L)panel(front,mid+s*1.43,1.24,.44,.77,.09,.155,'7b746a')
   }
   const n=S(4,9,21,42)
   for(let i=0;i<n;i++){
    const t=(i+.5)/n,height=2.63*Math.sqrt(1-Math.abs(2*t-1)**1.5)
    panel(front,mid+3.87*(t-.5),3.11,3.87/n-.003,height,.072,.324,'591716')
   }
   if(L){
    for(let s of [-1,1])for(let j=0;j<n;j++){
      const p=k=>[s*1.97*(1-k/n)**(2/3),3.11+2.68*Math.sqrt(k/n),5.409]
      beam(p(j),p(j+1),.059,'8b4a3b','trim')
    }
    panel(front,mid,3.055,4.36,.108,.24,.307,'8c4c37')
    panel(front,mid,6.1,4.33,.15,.43,.017,'9d5d48')
   }
   if(L>1){
    const chars={T:'72222',H:'55755',E:'74747',C:'34443',A:'25755',V:'55552',R:'65655',N:'57775',L:'44447',U:'55557',B:'65656'}
    const word=(str,x,y,p,offset,col)=>{
     for(let i=0;i<str.length;i++)for(let j=0;j<5;j++)for(let k=0;k<3;k++){
       if(+chars[str[i]][j]&(4>>k))panel(front,mid-x+((i-(str.length-1)*.5)*4+k-1)*(-p),y+(4-j)*p,p*.94,p*.94,.046,offset,col)
     }
    }
    word('THE',0,4.76,.084,.401,'ff9f65')
    word('CAVERN',0,4.04,.097,.404,'ff8458')
    word('CLUB',0,3.36,.096,.407,'ff8052')
    if(L===3)for(let [j,c] of Array.from('CAVERN').entries())word(c,-1.88,2.5-.41*j,.071,.659,'ebe1d6')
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
  for (const side of links) if (room(24)) {
    panel(side, side.length * 0.5, 0.04, side.length, 0.41, 0.15, -0.023, accent);
    panel(side, side.length * 0.5, h - 0.18, side.length, 0.25, 0.18, -0.021, trim);
  }
  for (let pass = 0; pass < 5; pass++) for (const { side, center, y, width, ph } of panes) {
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
  if (hasPitch) {
    for (let s of [-1, 1]) for (let j = 0; j < S(4, 12, 28, 64) && room(); j++) {
      let f = (j + 0.5) / S(4, 12, 28, 64), z = (d + 0.68) * (0.5 - 0.41 * f), a = (w + 0.68) * (0.5 - f * (has("gable") ? 0.01 : 0.18));
      box(0, h - 0.13 + pitch * f + 0.21 * (1 - f), s * z, 2 * a, 0.059, 0.097, j % 4 ? roof : accent, "roof");
    }
  }
  const shadeHex = (col, f) => col.match(/../g).map((v) => Math.max(0, Math.min(255, Math.round(parseInt(v, 16) * f))).toString(16).padStart(2, "0")).join("");
  const lengthSum = links.reduce((v, x) => v + x.length, 0);
  const bond = Math.max(0.244, Math.sqrt(h * lengthSum * 1.64 / Math.max(1, (cap - used) / 12)));
  const rowsN = Math.min(Math.round(h / (linked ? 0.34 : 0.125)), Math.max(1, Math.floor((cap - used) / 12 / (lengthSum / bond + links.length))));
  for (let j = 0; j < rowsN && room(); j++) for (let side of links) {
    const n = Math.max(2, Math.round(side.length / bond)), u = side.length / n, rh = h / rowsN;
    for (let k = 0; k < n && room(); k++) {
      let p = (k + 0.5) * u, bw = u;
      if (panes.some((a) => a.side === side && Math.abs(a.center - p) < (a.width - bw) * 0.5 && a.y < j * rh && a.y + a.ph > (j + 1) * rh)) continue;
      const f = 1 + 0.036 * cos(13 * k + j * 91 + side.x) + 0.019 * sin(5 * j - k);
      panel(side, p, j * rh + 6e-3, bw - 0.018, rh - 0.012, 0.031 + 5e-3 * cos(k * 8 + j), -0.019, shadeHex(body, f));
    }
  }
  for (const side of links) if (L > 1 && room()) {
    const n = Math.max(1, Math.round(side.length / 0.19));
    for (let k = 0; k < n && room(); k++) panel(side, (k + 0.5) * side.length / n, h - 0.18, side.length / n * 0.83, 0.16, 0.129, 0.061, trim);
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
