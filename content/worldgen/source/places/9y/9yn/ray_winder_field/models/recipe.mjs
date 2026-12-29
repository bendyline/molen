// The surviving scoreboard on its metal legs at the former ballpark. The stands are gone.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "ray_winder_field", "title": "Ray Winder Field", "anchor": [-92.3275, 34.7453], "heading": 0, "description": "The surviving scoreboard on its metal legs at the former ballpark. The stands are gone.", "estimates": ["Illustrative exhibit or selected exterior. Dimensions, orientation and arrangement estimated. The surviving scoreboard on its metal legs at the former ballpark. The stands are gone."], "sources": [{ "url": "https://qualla.com/a/ray-winder-field-wp", "license": "Qualla story overlay, textual facts", "facts": "For 74 years of summer nights, Little Rock's Travelers played in a ballpark named for the ticket seller who spent sixty years running the club; today its scoreboard still stands over a parking lot." }] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
function build(out, level) {
  const L = level, S = (a, b, c, d) => [a, b, c, d][L], tau = 2 * Math.PI, cos = Math.cos, sin = Math.sin;
  const shade = (color, f = 1) => rgb(color).map((v) => Math.min(1, v * f));
  function box(x, y, z, w, h, d, c, slot = "stone") {
    abox(out, slot, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], shade(c));
  }
  function profile(x, z, bands, c, n = 8, jitter = 0, slot = "stone", phase = 0) {
    const rings = bands.map(([y, a, b = a, u = 0, v = 0], j) => Array.from({ length: n }, (_, i) => {
      const t = phase + tau * i / n, k = 1 + jitter * (0.6 * sin(3 * t + x) + 0.3 * cos(5 * t - z) + 0.1 * cos(j + t * 2));
      return [x + u + a * k * cos(t), y, z + v + b * k * sin(t)];
    }));
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      for (let j = 1; j < rings.length; j++) {
        const a = rings[j - 1], b = rings[j], v = shade(Array.isArray(c) ? c[(j - 1) % c.length] : c, 1 + jitter * cos(3 * i));
        tri(out, slot, a[i], b[i], b[k], v);
        tri(out, slot, a[i], b[k], a[k], v);
      }
      if (i > 0 && i < n - 1) {
        const a = rings[0], b = rings.at(-1);
        tri(out, slot, a[0], a[i], a[k], shade(Array.isArray(c) ? c[0] : c));
        tri(out, slot, b[0], b[k], b[i], shade(Array.isArray(c) ? c[(rings.length - 2) % c.length] : c));
      }
    }
  }
  function rock(x, y, z, a, h, b, c, n = S(5, 8, 11, 16), j = 0.14) {
    profile(x, z, [[y, a * 0.92, b * 0.87], [y + 0.52 * h, a, b], [y + 0.86 * h, a * 0.79, b * 0.8, a * 0.07], [y + h, a * 0.42, b * 0.36]], c, n, j);
  }
  function beam(p, q, r, c, slot = "stone") {
    const [dx, dy, dz] = q.map((v2, i) => v2 - p[i]), d = Math.hypot(dx, dy, dz);
    if (d < 1e-5) return;
    const a = Math.atan2(dz, dx), u = [-sin(a), 0, cos(a)], v = [dy * cos(a) / d, -Math.hypot(dx, dz) / d, dy * sin(a) / d];
    const ring = (b) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, t]) => b.map((a2, i) => a2 + r * (s * u[i] + t * v[i])));
    const A = ring(p), B = ring(q);
    for (let i = 0; i < 4; i++) {
      let k = (i + 1) % 4;
      quad4(out, slot, A[i], A[k], B[k], B[i], rgb(c));
    }
    quad4(out, slot, ...A.reverse(), rgb(c));
    quad4(out, slot, ...B, rgb(c));
  }
  function hip(x, y, z, w, h, d, c, top = 0.54, over = 0.1) {
    const ring = (u, v, t) => [[-u, -v], [-u, v], [u, v], [u, -v]].map(([a, b]) => [a + x, t + y, b + z]);
    const A = ring(w / 2, d / 2, 0), B = ring(w / 2, d / 2, over), C = ring(w * top / 2, d * 0.09, h);
    for (let i = 0; i < 4; i++) {
      let j = (i + 1) % 4;
      quad4(out, "roof", A[i], A[j], B[j], B[i], shade(c, 0.79));
      quad4(out, "roof", B[i], B[j], C[j], C[i], rgb(c));
    }
    quad4(out, "roof", ...A.reverse(), rgb(c));
    quad4(out, "roof", ...C, rgb(c));
  }
  for (let x of [-5, 0, 5]) box(x, -0.5, 0, 0.42, 8.6, 0.53, "625e58");
  box(0, 3, 0, 14.82, 5.27, 0.47, "285745");
  box(0,8.22,0,12.9,1.61,.45,"355442");box(0,9.74,0,9.84,.238,.494,"eee3be");if(L){const n=S(6,12,26,43),pt=(i,r,z=.212)=>[r*cos(i*tau/n),10.784+r*sin(i*tau/n),z];for(let i=0;i<n;i++){beam(pt(i,.935),pt(i+1,.935),.119,"ebdaad");beam(pt(i,0,.034),pt(i,.82,.034),.092,"364e3b")}beam([0,10.784,.252],[0,11.491,.252],.059,"e5d9b2");beam([0,10.784,.25],[.49,10.601,.25],.073,"e5d9b2");for(let s of [-1,1]){box(7.36*s,2.982,0,.194,5.512,.556,"e8d9b3");beam([6.42*s,9.85,0],[1.18*s,10.421,0],.092,"e8d9b3")}}
  for (let j = 0; j < 3; j++) for (let i = -5; i <= 5; i++) {
    const x = i * 1.16, z = 0.243, y = 3.55 + j * 1.37;
    box(x, y, z, 0.93, 0.99, 0.13, "263130");
    if (L) for (let k = 0; k < 4; k++) box(x + 0.17 * cos(k * 1.57), y + 0.45 + 0.29 * sin(k * 1.57), 0.35, 0.11, 0.14, 0.05, "e2c164");
  }
  for (let i = -4; i <= 4; i++) box(i * 1.32, 8.61, 0.21, 0.84, 0.76, 0.09, "e7e1c3");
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
