// Theatre of Thorikos with a partial stone orchestra and seating arc.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "theatre_of_thorikos", "title": "Theatre of Thorikos", "anchor": [24.05377045, 37.73806483], "heading": 26.565, "description": "Theatre of Thorikos with a partial stone orchestra and seating arc.", "estimates": ["Schematic sports or performance site. Field dimensions, seats, roof depth, structural rhythm and elevation are estimated. Plan proportions are illustrative."], "sources": [{ "url": "https://qualla.com/a/theatre-of-thorikos-wp", "license": "Qualla story overlay, textual facts", "facts": "Built on a Attic hillside around 525–480 BCE among the ancient silver mining district of Laurion, the Theatre of Thorikos is the oldest known stone theatre in the world — and its odd, elongated shape suggests that the Greeks were still figuring out what a theatre was supposed to be." }, { "url": "https://www.openstreetmap.org/way/496489131", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 56 × 28 metres." }], "footprint": [55, 32], "camera": [0.61, 1.13] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "rank": 327, "w": 55, "d": 32, "pitch": [12, 6], "height": 5, "shape": 0.91, "layoutType": "ruin", "colors": ["9d8166", "afa69a", "c2c8cd"] };
function build(out, level) {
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
  if (rectangular) box(0, -0.87, 0, px * 2 + 0.7, 1.03, pz * 2 + 0.66, "4e854a");
  else profile(0, 0, [[-0.93, px + 0.43, pz + 0.43], [0.16, px + 0.42, pz + 0.44]], theatre ? "bc976e" : "689553", n);
  if (rank === 378) {
    box(0, 0.135, 0, 36, 0.06, 36, "b7804f");
    box(0, 0.18, 0, 30, 0.052, 30, "689553");
    for (let x of [-16, 16]) for (let z of [-16, 16]) box(x, 0.19, z, 1.15, 0.066, 1.15, "eee9cf");
  }
  if (L && rectangular) {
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
  const banks = theatre ? [[0.51, 0.99]] : open ? [[0.087, 0.418], [0.61, 0.88]] : rank === 378 ? [[0.48, 0.75]] : rank === 484 || rank === 642 ? [[0.13, 0.37]] : [[0, 1]];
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
    if (!theatre && !open && rank !== 378 && rank !== 642 && rank !== 484) {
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
  if (!theatre && rank !== 237 && rank !== 642 && rank !== 378) for (let s of [-1, 1]) for (let t of [-1, 1]) {
    const a = rectangular ? 0.95 : 0.71;
    box(R * s * a, 0.01, T * t * a, 0.79, height * 1.82, 0.78, steel);
    box(R * s * a, height * 1.81, T * t * a, 7.5, 3.32, 0.61, "f5ecce");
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
