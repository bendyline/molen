// Disney's Animal Kingdom Lodge — 4-level study with lobby, thatch.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "disney_s_animal_kingdom_lodge", "title": "Disney's Animal Kingdom Lodge", "anchor": [-81.60311215, 28.35305792], "heading": 29.055, "description": "Disney's Animal Kingdom Lodge — 4-level study with lobby, thatch.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 14 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/disney-s-animal-kingdom-lodge-wp", "license": "Qualla story overlay, textual facts", "facts": "At this African-themed Walt Disney World resort, giraffes, zebras and flamingos graze on savannas just beyond the balconies, and even the restaurant names speak Swahili." }, { "url": "https://www.openstreetmap.org/relation/12704673", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 318 × 285 metres." }], "footprint": [317.513, 285.17] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "rank": 559, "rings": [[[-129.715, 117.428], [-120.779, 106.744], [-109.124, 117.428], [-49.001, 79.451], [-49.681, 74.109], [-35.112, 69.447], [-33.946, 75.663], [-29.964, 74.595], [-27.342, 42.251], [-61.142, 26.71], [-84.55, 3.108], [-133.309, 34.772], [-147.587, 15.249], [-98.44, -17.775], [-109.415, -43.708], [-112.815, -80.714], [-158.757, -87.221], [-153.997, -111.601], [-108.93, -104.607], [-100.285, -142.585], [-77.654, -136.854], [-91.738, -90.135], [-89.698, -53.518], [-74.935, -22.825], [-48.71, 3.788], [-10.538, 27.196], [6.653, 31.373], [45.408, 6.41], [50.361, 17.386], [55.12, 13.598], [47.642, 6.313], [73.769, -20.786], [86.882, -48.661], [96.886, -45.068], [98.44, -50.507], [87.659, -51.381], [89.795, -84.599], [96.109, -83.531], [95.332, -91.107], [89.601, -89.067], [77.072, -130.152], [112.329, -101.694], [149.627, -108.687], [149.821, -104.219], [113.398, -77.12], [112.815, -49.341], [100.285, -49.244], [99.605, -44.291], [109.221, -39.337], [94.652, -14.084], [144.673, 24.476], [84.842, 7.382], [51.915, 32.538], [58.229, 54.198], [34.626, 77.606], [58.714, 85.959], [54.732, 97.323], [65.319, 93.729], [91.641, 112.281], [86.104, 118.788], [91.252, 123.936], [97.76, 119.177], [102.908, 124.325], [86.493, 138.02], [81.928, 125.684], [79.014, 130.735], [18.406, 106.064], [-53.955, 109.658], [-55.023, 105.676], [-82.316, 126.559], [-85.619, 122.673], [-100.868, 142.585]]], "faces": [70, 71, 0, 0, 1, 2, 3, 4, 5, 3, 5, 6, 8, 9, 10, 10, 11, 12, 10, 12, 13, 10, 13, 14, 10, 14, 15, 15, 16, 17, 15, 17, 18, 15, 18, 19, 15, 19, 20, 15, 20, 21, 15, 21, 22, 15, 22, 23, 26, 27, 28, 29, 30, 31, 31, 32, 33, 34, 35, 36, 34, 36, 37, 38, 39, 40, 38, 40, 41, 38, 41, 42, 38, 42, 43, 38, 43, 44, 38, 44, 45, 38, 45, 46, 47, 48, 49, 49, 50, 51, 49, 51, 52, 52, 53, 54, 54, 55, 56, 56, 57, 58, 56, 58, 59, 56, 59, 60, 60, 61, 62, 60, 62, 63, 60, 63, 64, 64, 65, 66, 66, 67, 68, 68, 69, 70, 70, 0, 2, 70, 2, 3, 70, 3, 6, 70, 6, 7, 10, 15, 23, 10, 23, 24, 10, 24, 25, 29, 31, 33, 37, 38, 46, 37, 46, 47, 47, 49, 52, 56, 60, 64, 56, 64, 66, 56, 66, 68, 68, 70, 7, 8, 10, 25, 8, 25, 26, 34, 37, 47, 54, 56, 68, 54, 68, 7, 54, 7, 8, 54, 8, 26, 54, 26, 28, 54, 28, 29, 33, 34, 47, 33, 47, 52, 52, 54, 29, 52, 29, 33], "w": 317.513, "d": 285.17, "h": 14, "floors": 4, "pitch": 0, "bays": 3.56, "features": ["lobby", "thatch"], "palette": ["936040", "554336", "633f2d", "2a3a3d", "dbbb91"] };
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
  if (L) for (const side of links) {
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
  hip(0, h - 0.12, 46, 78, 18, 70, "a57c4a", 0.44);
  for (let j = -2; j <= 2; j++) hip(36 * j, h - 0.11, 62, 34, 9.15, 25, "b48c5e", 0.35);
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
