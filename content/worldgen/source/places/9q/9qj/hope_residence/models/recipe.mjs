// Hope Residence — 1-level study with oculus, glass.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "hope_residence", "title": "Hope Residence", "anchor": [-116.51175549, 33.78759128], "heading": -14.036, "description": "Hope Residence — 1-level study with oculus, glass.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 4 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/hope-residence-wp", "license": "Qualla story overlay, textual facts", "facts": "Bob Hope's 23,600-square-foot Palm Springs home, designed by John Lautner, is famous for its conical fireplace chimney, a swimming pool shaped like Hope's profile, and its owner's deadpan assessment upon seeing the architectural model: 'Well, at least when they come down from Mars they'll know where to go.'" }, { "url": "https://www.openstreetmap.org/relation/12413009", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 61 × 59 metres." }], "footprint": [61.362, 58.694] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":1160,"rings":[[[-29.0872,-5.5576],[-21.9251,-12.7198],[-23.9112,-15.0068],[-20.902,-18.8587],[-12.8972,-16.0902],[-6.4573,-19.3403],[-10.0685,-26.382],[-4.3509,-28.7895],[-3.749,-24.0348],[1.6677,-28.308],[10.3345,-29.2108],[17.1957,-26.984],[24.1773,-19.0997],[25.02,-10.1921],[28.9922,-10.7338],[30.6173,-3.9328],[24.4783,-3.9328],[21.6496,-0.8031],[22.2515,0.8821],[30.1358,3.1089],[28.4507,10.8729],[26.2238,8.5257],[24.1775,20.8036],[18.5802,26.8223],[5.7004,29.2297],[-5.9756,26.8224],[-5.3136,23.151],[-14.4017,19.6001],[-21.0221,28.6882],[-30.7121,23.4521],[-21.5638,19.6001],[-20.8416,17.7343],[-27.5223,10.6926],[-29.5686,2.5073]],[[-5.9758,-0.803],[-5.9156,2.0257],[-5.0729,4.7943],[-3.147,7.3221],[-0.6794,8.7064],[2.2096,9.4286],[4.8578,9.0675],[7.4457,7.9239],[9.4319,6.1183],[10.8161,3.6507],[11.2374,0.9423],[10.8763,-1.7059],[9.6726,-4.0531],[7.867,-6.0392],[5.3994,-7.4235],[2.4502,-7.905],[-0.4989,-7.3633],[-2.9063,-5.9188],[-4.7721,-3.5716]]],"faces":[33,34,35,33,35,36,33,36,37,33,37,38,33,38,39,52,34,33,52,33,0,52,0,1,52,1,2,52,2,3,52,3,4,52,4,5,5,6,7,5,7,8,5,8,9,5,9,10,5,10,11,5,11,12,5,12,13,13,14,15,13,15,16,13,16,17,18,19,20,18,20,21,18,21,22,18,22,23,18,23,24,18,24,25,18,25,26,18,26,27,27,28,29,27,29,30,27,30,31,27,31,32,27,32,33,27,33,39,27,39,40,27,40,41,51,52,5,5,13,17,5,17,18,18,27,41,18,41,42,18,42,43,18,43,44,18,44,45,18,45,46,18,46,47,18,47,48,50,51,5,5,18,48,5,48,49,5,49,50],"w":61.362,"d":58.694,"h":4,"floors":1,"pitch":0,"bays":3.56,"features":["oculus","glass"],"palette":["cba778","8a5f48","8a5434","2d4654","f2e0c4"]};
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
  function profile(x, z, bands, c, n2 = 8, jitter = 0, slot = "stone", phase = 0) {
    const rings2 = bands.map(([y, a, b = a, u = 0, v = 0], j) => Array.from({ length: n2 }, (_, i) => {
      const t = phase + tau * i / n2, k = 1 + jitter * (0.6 * sin(3 * t + x) + 0.3 * cos(5 * t - z) + 0.1 * cos(j + t * 2));
      return [x + u + a * k * cos(t), y, z + v + b * k * sin(t)];
    }));
    for (let i = 0; i < n2; i++) {
      const k = (i + 1) % n2;
      for (let j = 1; j < rings2.length; j++) {
        const a = rings2[j - 1], b = rings2[j], v = shade(Array.isArray(c) ? c[(j - 1) % c.length] : c, 1 + jitter * cos(3 * i));
        tri(out, slot, a[i], b[i], b[k], v);
        tri(out, slot, a[i], b[k], a[k], v);
      }
      if (i > 0 && i < n2 - 1) {
        const a = rings2[0], b = rings2.at(-1);
        tri(out, slot, a[0], a[i], a[k], shade(Array.isArray(c) ? c[0] : c));
        tri(out, slot, b[0], b[k], b[i], shade(Array.isArray(c) ? c[(rings2.length - 2) % c.length] : c));
      }
    }
  }
  function rock(x, y, z, a, h2, b, c, n2 = S(5, 8, 11, 16), j = 0.14) {
    profile(x, z, [[y, a * 0.92, b * 0.87], [y + 0.52 * h2, a, b], [y + 0.86 * h2, a * 0.79, b * 0.8, a * 0.07], [y + h2, a * 0.42, b * 0.36]], c, n2, j);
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
  const links = [];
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
  const n = S(15, 36, 72, 148);
  for (let i = 0; i < n; i++) {
    const p = (j, k) => {
      const t = tau * j / n;
      return [k?2.58+8.52*cos(t):w*.55*cos(t), k ? 13.7 : h + 0.5 + 2.92 * cos(3 * t), k?.78+8.52*sin(t):d*.55*sin(t)];
    };
    const a = p(i, 0), b = p((i + 1) % n, 0), c = p((i + 1) % n, 1), e = p(i, 1);
    const low = (p2) => [p2[0], p2[1] - 0.48, p2[2]];
    for (const face of [[a, e, c, b], [low(a), low(b), low(c), low(e)], [a, b, low(b), low(a)], [e, low(e), low(c), c]]) {
      tri(out, "roof", face[0], face[1], face[2], rgb("9c7262"));
      tri(out, "roof", face[0], face[2], face[3], rgb("9c7262"));
    }
  }


const seg=S(12,32,73,148),ringsN=S(1,3,9,28)
const point=(j,t)=>{const a=tau*j/seg;return [w*cos(a)*.55*(1-t)+(8.52*cos(a)+2.58)*t,13.7*t+(1-t)*(h+.5+2.92*cos(3*a))+.034,d*sin(a)*.55*(1-t)+(8.52*sin(a)+.78)*t]}
for(let j=0;j<seg;j++){
 if(room())beam(point(j,0),point(j,1),.051,'ab826a')
 if(room())beam(point(j,1),point(j+1,1),.17,'ab7b61')
 for(let i=1;i<ringsN&&room();i++)beam(point(j,i/ringsN),point(j+1,i/ringsN),.039,i%4?'a77b63':'926753')
}
for(const side of links){
 let number=Math.ceil(side.length/.76)
 for(let j=0;j<number&&room();j++)panel(side,(j+.5)*side.length/number,0,.053,h,.19,-.03,accent)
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
