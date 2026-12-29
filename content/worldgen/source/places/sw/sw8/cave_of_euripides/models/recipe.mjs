// Cave of Euripides — an open section showing pottery display.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "cave_of_euripides", "title": "Cave of Euripides", "anchor": [23.45217086, 37.88226485], "heading": -18, "description": "Cave of Euripides — an open section showing pottery display.", "estimates": ["Explanatory above-ground cutaway, with illustrative dimensions, water, rock envelope, deposits and details. Orientation follows the approximate downslope direction, except at the sea and stair entrances. Not a surveyed cave plan."], "sources": [{ "url": "https://qualla.com/a/cave-of-euripides-wp", "license": "Qualla story overlay, textual facts", "facts": "A narrow cave on the south coast of Salamis Island where the playwright Euripides is said to have retreated from Athenian society to write his tragedies — and where a 2,400-year-old cup inscribed with his name was found to confirm the legend." }, { "url": "https://www.openstreetmap.org/node/5244950551", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Local position from the mapped point Σπήλαιο Ευριπίδη." }], "camera": [0.16, 0.223] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = { "rank": 2538, "w": 4, "h": 5, "d": 12, "feature": "jars", "pale": "a89375", "tone": "765741", "deep": "433329", "lean": 0.07530603742996014, "seed": 1142.1000000000001, "exponent": 0.38 };
function build(out, level) {
  const L = level, S = (a, b, c, d2) => [a, b, c, d2][L], tau = 2 * Math.PI, cos = Math.cos, sin = Math.sin;
  const shade = (color, f = 1) => rgb(color).map((v) => Math.min(1, v * f));
  function box(x, y, z, w2, h2, d2, c, slot = "stone") {
    abox(out, slot, [x - w2 / 2, y, z - d2 / 2], [x + w2 / 2, y + h2, z + d2 / 2], shade(c));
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
  function hip(x, y, z, w2, h2, d2, c, top = 0.54, over = 0.1) {
    const ring = (u, v, t) => [[-u, -v], [-u, v], [u, v], [u, -v]].map(([a, b]) => [a + x, t + y, b + z]);
    const A = ring(w2 / 2, d2 / 2, 0), B = ring(w2 / 2, d2 / 2, over), C = ring(w2 * top / 2, d2 * 0.09, h2);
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
  function room(n2 = 12) {
    return used + n2 <= cap;
  }
  const { rank, seed, w, h, d, exponent, lean, pale, tone, deep, feature } = layout;
  const sea = feature === "blue" || feature === "basalt";
  const n = S(10, 23, 47, 104), rows = S(2, 6, 17, 43);
  const vertex = (i, j, outer) => {
    const t = i * Math.PI / n, f = j / rows, co = cos(t), si = sin(t);
    const facet = 8e-3 * sin(t * 45 + f * 26 + seed) + 0.01 * cos(f * 73 + t * 13) + 0.032 * sin(7 * t + seed) + 0.017 * cos(11 * t - f * 2) + 6e-3 * sin(23 * t + f * 3 + seed);
    const x = w * (co * (outer ? 1.93 - 0.3 * f : 1 - 0.36 * f) * (1 + facet) + 0.052 * sin(4 * t + seed) + lean * si);
    const y = h * (Math.pow(si, exponent) * (outer ? 1.37 - 0.16 * f : 1 - 0.43 * f) * (1 + facet) + 0.076) - h * (si < 1e-3 ? 0.25 : 0);
    const z = d * (-f + 0.021 * sin(8 * t + f * 1.2 + seed) + 0.02 * cos(t * 5 + f) + (outer ? 0.05 - 0.32 * f : 0));
    return [x, y, z];
  };
  const patch = (a, b, c, d2, color, f = 1) => {
    tri(out, "stone", a, c, b, shade(color, f));
    tri(out, "stone", a, d2, c, shade(color, f * 0.974));
  };
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < rows; j++) {
      const a = (u, v, k) => vertex(i + u, j + v, k), variation = 1 + 0.082 * cos(41 * i + seed + j);
      patch(a(0, 0, 1), a(1, 0, 1), a(1, 1, 1), a(0, 1, 1), pale, variation);
      patch(a(0, 0, 0), a(0, 1, 0), a(1, 1, 0), a(1, 0, 0), deep, variation * (1 - j / rows * 0.64));
      if (j === 0) patch(a(0, 0, 0), a(1, 0, 0), a(1, 0, 1), a(0, 0, 1), tone, variation);
      if (j === rows - 1) patch(a(0, 1, 0), a(0, 1, 1), a(1, 1, 1), a(1, 1, 0), deep);
      if (!i) patch(a(0, 0, 0), a(0, 0, 1), a(0, 1, 1), a(0, 1, 0), deep);
      if (i === n - 1) patch(a(1, 0, 0), a(1, 1, 0), a(1, 1, 1), a(1, 0, 1), deep);
    }
  }
  rock(0, -0.18 * h, -d * 0.91, 1.13 * w, h * 1.16, d * 0.45, "372c25", S(7, 12, 21, 36), 0.048);
  profile(0, 0, [[-0.19 * h, 1.78 * w, d * 1.18], [9e-3 * h, 1.67 * w, d * 1.07], [0.06 * h, 1.3 * w, d * 0.94]], deep, S(10, 18, 28, 54), 0.073);
  for (let s of [-1, 1]) {
    for (let i = 0; i < S(2, 4, 8, 15); i++) {
      const t = i / S(2, 4, 8, 15);
      rock(s * w * (1.47 - 0.29 * t), h * (t * 0.64 - 0.19), d * (0.07 + 0.09 * cos(7 * t)), w * (0.53 - 0.15 * t), h * (0.48 + 0.09 * sin(14 * t)), 0.25 * d, i % 3 ? pale : tone, S(5, 7, 10, 15), 0.16);
    }
  }
  if (L) for (let i = 0; i < S(0, 4, 13, 40); i++) {
    const u = 0.034 + 0.109 * (0.55 + 0.45 * sin(i * 13));
    rock(w * (0.76 + cos(9 * i) * 0.41) * (i % 2 ? -1 : 1), 0.02 * h, d * (0.43 + 0.33 * cos(i * 4)), w * u, h * u, d * u, i % 2 ? pale : tone, S(0, 4, 6, 9));
  }
  const count = S(7, 20, 62, 181);
  const shore = sea || ["lake", "stream", "reflection"].includes(feature);
  if (shore) {
    const c = feature === "blue" ? "11b8fb" : feature === "basalt" ? "285864" : "336977";
    profile(0, 0, [[-0.06 * h, w * 1.06, d * 0.88], [0.084 * h, w * 1.04, d * 0.85]], c, S(9, 18, 33, 63), 0.061);
    if (L) for (let i = 0; i < count; i++) box(w * 0.81 * sin(i * 3), 0.084 * h, d * 0.46 * sin(i * 7), 0.12 + 0.6 * Math.abs(cos(i * 2)), 0.029, 0.052, "b3e0e1");
    if (feature === "blue") {
      profile(0, d * 0.37, [[0.078 * h, 0.72, 1.79], [0.115 * h, 0.86, 2.47], [0.125 * h, 0.69, 2.35]], ["955329", "d6b175"], S(7, 11, 18, 32));
    }
  }
  if (feature === "basalt") {
    for (let s of [-1, 1]) for (let i = 0; i < S(6, 16, 45, 97); i++) {
      const z = d * (0.62 - i / S(6, 16, 45, 97)), x = s * w * (0.92 + 0.18 * cos(i * 3.2));
      const R = w * S(0.28, 0.19, 0.11, 0.082);
      const y = h * (0.86 + 0.44 * cos(i * 3) - z / d * 0.7);
      profile(x, z, [[-1, R], [y, R], [y + 0.14, R * 0.91]], i % 2 ? "453f43" : "636165", 6);
    }
  }
  if (feature === "gypsum") {
    for (let i = 0; i < count; i++) {
      const x = sin(i * 7.8) * w * 0.71, z = d * (0.21 + 0.32 * cos(i * 3)), r = (0.28 + 0.65 * Math.abs(cos(i * 6.1))) * S(1, 1, 0.7, 0.46);
      const rise = h * (0.21 + 0.61 * Math.abs(sin(i * 6.81))), u = w * 0.53 * sin(i * 2.82);
      profile(x, z, [[0.04 * h, r, r * 0.73], [rise, r * 0.76, r * 0.6, u], [rise + 0.16 * h, 0.13 * r, 0.11 * r, u * 1.19]], i % 3 ? "d5d8cc" : "ebebdc", 5);
    }
  }
  if (feature === "mural") {
    box(0, 0.053 * h, -d * 0.32, 1.5 * w, 0.67 * h, 0.14, tone);
    for (let i = -1; i <= 1; i++) {
      const x = i * w * 0.46, y = h * (0.36 + 0.077 * cos(i * 3.5)), Z = -d * 0.32 + 0.18, C = i ? "753424" : "362522";
      rock(x, y, Z, w * 0.17, h * 0.14, 0.12, C, S(5, 9, 16, 25), 0.078);
      if (L) {
        for (let s of [-1, 1]) beam([x + s * w * 0.096, y + 0.04 * h, Z], [x + s * w * 0.14, y - 0.13 * h, Z], 0.079, C);
        rock(x + 0.14 * w, y + 0.07 * h, Z, 0.052 * w, 0.088 * h, 0.12, C);
        beam([x + 0.16 * w, y + 0.11 * h, Z], [x + 0.18 * w, y + 0.21 * h, Z], 0.056, C);
      }
    }
  }
  if (["portal", "grotto", "temple"].includes(feature)) {
    if (feature === "temple") {
      const colors = ["c8493a", "e79f2b", "daba30", "67a442", "29899d", "7457aa"];
      for (let j = 0; j < S(12, 36, 68, 136); j++) {
        const f = j / S(12, 36, 68, 136);
        box(0, 0.04 * h, d * (0.94 - 0.72 * f), 0.51 * w, h * (0.06 + 0.32 * f), d * 0.73 / S(12, 36, 68, 136), colors[Math.floor(12 * f) % 6]);
      }
      profile(-w * 0.48, d * 0.69, [[0.02 * h, 2.5], [0.17 * h, 2.7], [0.44 * h, 1.53], [0.52 * h, 2.73], [0.54 * h, 1.27], [0.65 * h, 0.85]], "d4a144", S(6, 11, 17, 27));
    }
    const y = h * (feature === "temple" ? 0.38 : 0.057);
    box(0, y, d * 0.14, w * 0.55, h * 0.32, d * 0.18, pale);
    box(0, y, d * 0.236, w * 0.21, 0.23 * h, 0.23, "37281d");
    hip(0, y + h * 0.31, d * 0.14, w * 0.62, h * 0.101, d * 0.24, feature === "portal" ? tone : "aa553b");
    if (L) for (let i = -2; i < 3; i++) box(i * w * 0.13, y + h * 0.3, d * 0.19, w * 0.058, 0.104 * h, 0.15 * d, feature === "temple" ? "c17437" : pale);
    if (L && feature === "grotto") for (let j = 0; j < 9; j++) {
      const x = cos(j * 4) * w * 0.6, z = d * (0.52 + 0.23 * sin(31 * j));
      box(x, 0.025 * h, z, 0.13 * w, 0.094 * h, 0.1 * d, pale);
      hip(x, 0.117 * h, z, 0.154 * w, h * 0.115, 0.135 * d, "ae7351", 0.16);
    }
  }
  if (feature === "mine") for (let i = -2; i <= 2; i++) {
    box(i * w * 0.34, 0.03 * h, 0, 0.11 * w, 0.77 * h, 0.23 * d, pale);
    if (L) box(i * w * 0.34, 0.08 * h, d * 0.13, 0.13 * w, 0.064 * h, 0.014 * d, "cf9425");
  }
  if (["stream", "drapes", "reflection", "chamber", "calcite", "minework", "maze", "scaffold"].includes(feature)) {
    for (let j = 0; j < count; j++) {
      const x = w * 0.72 * cos(7 * j), z = d * (0.06 + 0.29 * sin(2 * j + seed)), R = w * (0.024 + 0.045 * Math.abs(sin(j * 3)));
      const c = feature === "drapes" ? "b89076" : j % 2 ? "d1b384" : "c49c7f";
      if (feature === "scaffold") {
        if (j < 14) beam([x, 0.046 * h, z], [x + 0.015 * w, 0.74 * h, z], 0.08, "9e7c52");
        if (L && j < 16) box(0.15 * w, 0.049 * h + j * 0.033 * h, z, w, 0.13, 0.19, "96744d");
      } else if (j % 2 || feature === "drapes") {
        const tip = h * (0.21 + 0.39 * Math.abs(cos(j * 6.73)));
        profile(x, z, [[tip, R * 0.078], [tip + 0.17 * h, R * 0.5], [h * 0.82, R], [h * 0.94, R * 1.21]], c, S(4, 6, 9, 12), 0.08);
      } else profile(x, z, [[0.02 * h, R * 1.32], [0.21 * h, R * 0.83], [h * (0.28 + 0.22 * Math.abs(cos(j * 3))), R * 0.16]], c, S(4, 6, 9, 12), 0.08);
    }
  }
  if (L && !sea && !["temple", "portal", "grotto"].includes(feature)) {
    for (let k = 0; k < 15; k++) {
      const z = d * (0.78 - 0.058 * k);
      box(0.12 * w * sin(k * 0.32), 0.079 * h, z, 0.31 * w, 0.049 * h, 0.06 * d, "a68863");
    }
  }
  if (feature === "birds" || feature === "refuge") for (let k = 0; k < S(6, 16, 41, 85); k++) {
    const x = 0.62 * w * cos(7 * k), z = d * 0.42 * sin(31 * k), y = h * (0.43 + 0.19 * cos(k * 8.15));
    for (let s of [-1, 1]) beam([x, y, z], [x + s * w * 0.038, y + h * 0.042, z], 0.052, "342923");
  }
  if (rank === 731) {
    for (let i = 0; i < 7; i++) box(0, h * 0.05 + i * 0.19, d * (0.68 - 0.057 * i), w * (1 - 0.055 * i), 0.52, 0.89, "5f477b");
  }
  if (feature === "jars") {
    for (let i = -2; i <= 2; i++) profile(i * 1.42, d * 0.16 * cos(i), [[0.045 * h, 0.28], [0.89, 0.52], [1.46, 0.61], [1.66, 0.38], [1.89, 0.41]], ["955135", "bb764c", "a26441", "84472d"], S(5, 8, 12, 24), 0.056);
  }
  if (rank === 755 || feature === "trench") {
    for (let j = 0; j < 5; j++) box(-w * 0.56, 0.045 * h + j * 0.31, d * 0.12, 6.31 - j * 0.44, 0.32, 3.17 - j * 0.24, ["985739", "a97b52", "ddc5ac", "75503d", "bfa387"][j]);
  }
  if (rank === 800) {
    for (let k = -3; k <= 3; k++) beam([0.67 * k, 0.81 * h, d * -0.41], [0.56 * k, 0.057 * h, d * -0.27], 0.39, k % 2 ? "e3f2f3" : "bacdd2");
  }
  if (feature === "inscriptions") {
    box(w * 0.64, h * 0.04, 0.18 * d, 0.45, 4.11, 0.51, "714d2b");
    rock(w * 0.64, 3.67, 0.18 * d, 1.75, 2.32, 1.92, "6c7743");
    if (L) for (let i = 0; i < 11; i++) box(-w * 0.6 + i * 0.17, 1.1 + 0.22 * sin(i * 3), d * 0.03, 0.037, 0.28, 0.067, "754936");
  }
  if (rank === 1269) profile(0, 0, [[0.04 * h, 0.32 * w], [0.34 * h, 0.18 * w], [0.6 * h, 0.16 * w], [0.92 * h, 0.28 * w]], "c99b74", S(5, 10, 18, 32), 0.13);
  if (feature === "coffins") {
    box(0, h * 0.032, -0.4, w * 1.3, 0.89, 2.66, "664836");
    for (let i = -2; i <= 2; i++) {
      box(1.83 * i, 1, -0.4, 0.82, 0.61, 2, "77422d");
      hip(i * 1.83, 1.6, -0.4, 0.94, 0.4, 2.15, "98532f");
    }
  }
  const N = S(4, 5, 7, 9);
  for (let j = 0; j < 1150 && room(8 * N - 4); j++) {
    const f = sin(4.71123 * j + seed), u = 0.029 + 0.034 * cos(j * 11.23) ** 2;
    const x = j % 2 ? 1 : -1;
    rock(x * w * (0.85 + 0.33 * f), h * (8e-3 + 0.016 * cos(j * 32)), d * (0.48 + 0.36 * sin(72 * j + seed)), w * u, h * u * 0.7, d * u, j % 3 ? tone : pale, N, 0.24);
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
