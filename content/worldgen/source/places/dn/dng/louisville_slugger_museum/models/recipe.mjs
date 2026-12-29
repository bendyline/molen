// North-facing factory frontage and the single leaning bat at the entrance.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = {
  "id": "louisville_slugger_museum",
  "title": "The Louisville Slugger Museum",
  "anchor": [
    -85.763672,
    38.256999
  ],
  "heading": 3.00197,
  "description": "Louisville Slugger Museum and Factory with the leaning Big Bat, a recessed entrance and the lower rear wing.",
  "estimates": [
    "The museum gives the bat length and diameters. Its lean, the widths between surveyed points, the wing heights, window spacing and the far elevations are estimates."
  ],
  "sources": [
    {
      "url": "https://commons.wikimedia.org/wiki/File:Louisville_Slugger_exterior.jpg",
      "license": "CC BY-SA 3.0",
      "creator": "Shadle",
      "date": "2026-12-28",
      "facts": "A single wood-colored bat stands barrel down, leaning against the brick factory at the recessed entrance. A rounded knob projects above the roof. Deep rows of rectangular windows interrupt the red brickwork."
    },
    {
      "url": "https://www.openstreetmap.org/way/331282813",
      "license": "OpenStreetMap contributors, ODbL 1.0",
      "facts": "Align the factory, West Main Street frontage, entrance recess and rear annex with OpenStreetMap way 331282813 in the local Protomaps z15 archive of 2026-10-21. The regional map is used for the replacement boundary.",
      "date": "2026-12-28"
    },
    {
      "url": "https://www.sluggermuseum.com/frequently-asked-questions",
      "license": "Reference for facts only. No content reproduced.",
      "date": "2026-12-28",
      "facts": "The museum gives a length of 120 feet and diameters of 9 feet at the base, 3.5 feet at the handle and 6.5 feet at the knob."
    }
  ]
};
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
// OpenStreetMap way 331282813. North is local +Z. The annex steps down behind the factory.
const layout = {"rings":[[[13.146,21.849],[13.207,23.971],[8.466,23.927],[8.585,29.83],[-30.507,29.641],[-30.748,-39.46],[1.216,-39.453],[1.197,-35.95],[33.205,-35.899],[33.319,30.615],[20.984,30.455],[21.203,21.901]]],"faces":[0,1,2,2,3,4,2,4,5,5,6,7,7,8,9,9,10,11,0,2,5,0,5,7,7,9,11,7,11,0],"w":64,"d":69,"h":17.8,"floors":4,"pitch":0,"bays":3.25,"features":[],"palette":["944832","756c62","65342b","243340","bc8b6b"]};
const annex = {"rings":[[[1.197,-35.95],[1.077,-65.714],[13.643,-65.586],[17.143,-59.212],[24.471,-59.295],[24.529,-55.515],[65.976,-55.421],[69.483,-52.362],[75.034,-58.351],[87.601,-58.223],[96.698,-49.084],[96.603,-36.285],[87.696,-27.22],[74.897,-27.316],[66.362,-35.824],[33.205,-35.899]]],"faces":[15,0,1,1,2,3,3,4,5,5,6,7,7,8,9,7,9,10,7,10,11,7,11,12,7,12,13,7,13,14,7,14,15,15,1,3,15,3,5,15,5,7]};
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
  function mass(lo, hi, colour, slot = "stone", {rings, faces}=layout) {
    const pts = rings.flat();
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
  mass(-.69, 8.14, "874631", "stone", annex);
  mass(8.14, 8.48, "857b71", "roof", annex);
  // A 120-foot shaft inclines towards the western jamb. Use distances along its axis.
  const bat = (s, radius) => [s * Math.sqrt(1 - .192 ** 2), radius, radius, .192 * s];
  profile(15.45, 28.32, [bat(-.27,1.32),bat(.16,1.3716),bat(7,1.3716),bat(14,1.28),
    bat(24,.816),bat(30,.56),bat(35.28,.5334),bat(35.61,.61),bat(35.76,.94),
    bat(35.87,.9906),bat(36.42,.9906),bat(36.576,.887)],"c8a776",S(9,17,32,58));
  const panes = [], links = [];
  for (const ring of rings) for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i], [u, v] = ring[(i + 1) % ring.length], length = Math.hypot(u - x, v - z);
    if (length < 1.4) continue;
    const dx = (u - x) / length, dz = (v - z) / length;
    links.push({ x, z, length, dx, dz });
  }
  links.sort((a, b) => b.length - a.length);
  const front = links.find(side=>side.x > 21 && side.z < 22 && side.dx < -.99);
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
  let budget = S(0, 153, 862, 2190);
  if (L && !has("court")) for (const side of links) {
    const { length } = side;
    if (side === front || length < 2.35 || budget < floors * S(1, 1, 2, 4)) continue;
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
    panel(front, mid, 0, s, 0.84 * unit, 0.25, -0.037, accent);
    panel(front, mid, 0.035, 0.81 * s, 0.76 * unit, 0.18, 0.135, glass);
    if (L) for (let j = 0; j < 4; j++) panel(front, mid, 0, s + 1.3, 0.34 - 0.073 * j, 0.51 + j * 0.31, 0.176, trim);
    if (L) {
      panel(front,mid,unit,6.9,6.31,.21,-.031,glass);
      for(let i=-3;i<=3;i++)panel(front,mid+i,unit,.094,6.31,.256,.015,accent);
      for(let i=1;i<4;i++)panel(front,mid,unit+i*1.58,6.94,.074,.273,.019,accent);
    }
  }
  if(L>1) {
    for (let k=0;k<annex.rings[0].length-1;k++) {
      const [x,z]=annex.rings[0][k], [u,v]=annex.rings[0][k+1],length=Math.hypot(u-x,v-z);
      const side={x,z,dx:(u-x)/length,dz:(v-z)/length};
      const n=Math.floor(length/4.6);
      for(let j=0;j<n&&room(24);j++){
        panel(side,(j+.5)*length/n,4.1,3.24,1.8,.097,-.012,glass);
        panel(side,(j+.5)*length/n,3.99,3.34,.141,.169,-.016,trim);
      }
    }
  }
  {
  const line=(side,y,t,depth,C)=>{if(room())panel(side,side.length/2,y,side.length,t,depth,-.061,C)};
  if(L)for(const side of links)line(side,h-.284,.183,.291,trim);
  if(L>=2)for(const {side,center:u,y,width:B,ph:H} of panes){
    if(!room(72))break;
    panel(side,u,y+H*.43,B,.058,.111,.031,accent);
    if(L===3){
      for(let s of [-1,1]){
        panel(side,u+s*B*.54,y-.119,.135,H+.236,.184,-.032,body);
        panel(side,u+s*B*.27,y,.049,H,.128,.016,accent);
      }
      panel(side,u,y-.217,B+.393,.091,.287,-.028,trim);
    }
  }
  if(L===3)for(const side of links){
    const n=Math.floor(side.length/.54);
    for(let i=0;i<n&&room(12);i++)panel(side,(i+.5)*side.length/n,h-.539,.231,.236,.196,-.03,accent);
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
