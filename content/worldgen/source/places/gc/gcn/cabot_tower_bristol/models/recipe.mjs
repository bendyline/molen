export const site={
  "id": "cabot_tower_bristol",
  "title": "Cabot Tower",
  "anchor": [
    -2.6068188,
    51.4540292
  ],
  "heading": -38.66,
  "description": "Sandstone landmark with corner buttresses, round projecting balconies, recessed belfry arches and a small pierced crown.",
  "sources": [
    {
      "url": "https://qualla.com/a/cabot-tower-bristol-wp",
      "license": "Qualla. Geographic and descriptive facts only.",
      "facts": "Subject and story location -2.6068, 51.454."
    },
    {
      "url": "https://en.wikipedia.org/w/index.php?oldid=1391525720",
      "license": "Wikipedia contributors, CC BY-SA 4.0. Factual reference only.",
      "facts": "Cabot Tower, Bristol identification and published description. All undocumented dimensions are estimates."
    },
    {
      "url": "https://www.openstreetmap.org/way/22751075",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Plan centre and envelope. Protomaps snapshot 2026-10-21 sequence 123645, element revision unavailable in vector tile."
    },
    {
      "url": "https://commons.wikimedia.org/wiki/File:Cabot_Tower_(Bristol).jpg",
      "license": "CC BY 2.0",
      "creator": "Alan Levine from Strawberry, United States",
      "facts": "Sandstone landmark with corner buttresses, round projecting balconies, recessed belfry arches and a small pierced crown. Approximate exterior interpretation, including inferred details."
    }
  ],
  "estimates": [
    "Centre on the 6.4 × 5.8 m map envelope, allowing for tile rounding. Local X runs -38.66° clockwise from east. Unrecorded orientation is approximate.",
    "Interpret the principal silhouette and colour breaks from the open references. Infer obscured sides by symmetry and distribute smaller fittings evenly. Unmeasured dimensions and colour matches are estimates."
  ],
  "orientationPolicy": "approximate-visualization",
  "footprint": [
    6.4,
    5.78
  ]
};
import { abox, lathe, rgb, quad4, tri, fan } from "../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs";
export const surfaces = {
  stone: { slot: "wall", graph: "stone_ashlar", roughness: 0.92, metallic: 0 },
  base: { slot: "foundation", graph: "concrete_plain", roughness: 0.92, metallic: 0 },
  steel: { slot: "trim", graph: "metal_painted", roughness: 0.57, metallic: 0.25 },
  glass: { slot: "window", graph: "window_grid", roughness: 0.28, metallic: 0.21 },
  roof: { slot: "roof", graph: "metal_painted", roughness: 0.66, metallic: 0.21 },
  wall: { slot: "wall", graph: "concrete_plain", roughness: 0.91, metallic: 0 }
};
function beam(out, slot, A, B, w, h, c) {
  const [dx, dy, dz] = B.map((v, i) => v - A[i]), length = Math.hypot(dx, dy, dz), t = Math.atan2(dz, dx);
  const a = [-Math.sin(t), 0, Math.cos(t)], b = [dy * Math.cos(t) / length, -Math.hypot(dx, dz) / length, dy * Math.sin(t) / length];
  const loop = (p) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, t2]) => p.map((v, i) => v + 0.5 * (s * w * a[i] + t2 * h * b[i])));
  const L = loop(A), R = loop(B);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, slot, L[i], L[j], R[j], R[i], c);
  }
  quad4(out, slot, ...L.reverse(), c);
  quad4(out, slot, ...R, c);
}
function roof(out, x, y, z, w, l, rise, c, inset = 0, ridgeX = true) {
  const a = (w + 0.57) / 2, b = (l + 0.57) / 2;
  const ring = (x1, z1, h) => [[-x1, -z1], [-x1, z1], [x1, z1], [x1, -z1]].map(([u, v]) => [x + u, y + h, z + v]);
  const B = ring(a, b, 0), A = ring(a, b, 0.17), T = ring(ridgeX ? a - inset : 0.078, ridgeX ? 0.078 : b - inset, rise);
  for (let j = 0; j < 4; j++) {
    const k = (j + 1) % 4;
    quad4(out, "roof", B[j], B[k], A[k], A[j], c);
    quad4(out, "roof", A[j], A[k], T[k], T[j], c);
  }
  quad4(out, "roof", ...B.reverse(), c);
  quad4(out, "roof", ...T, c);
}
export function build(out, d) {
  const b = (x, y, z, w2, h, t2, c, s = "wall") => abox(out, s, [x - w2 / 2, y, z - t2 / 2], [x + w2 / 2, y + h, z + t2 / 2], c);
  const f = (x, y, z, u, v, w2, a, h, c, s = "steel") => beam(out, s, [x, y, z], [u, v, w2], a, h, c);
  const l = (x, z, rows, c, s = "stone", n2 = [8, 12, 20, 32][d], rot = 0) => lathe(out, s, [x, z], rows.map(([y, r, q = r]) => [y, r, q]), n2, c, { capBottom: true, rotation: rot });
  const C = rgb, W = C("e8e5d9"), K = C("272d32"), G = C("405c68"), A = C("a7a295"), S = C("797e7e"), I = C("575851"), R = C("bb3e2a"), Y = C("dca845"), T = C("956646"), B = C("875243"), U = C("697656"), P = C("c5b399"), Q = C("ccbaa1");
  const sides = [-1, 1], tau = Math.PI * 2, cos = Math.cos, sin = Math.sin;
  let used = 0;
  const writer = out;
  const count = (name) => (slot, ref, pts, ...args) => {
    used += pts.length - 2;
    writer[name](slot, ref, pts, ...args);
  };
  out = { addQuad: count("addQuad"), addTriangle: count("addTriangle"), addConvexPolygon: count("addConvexPolygon") };
  const limit = [990, 3970, 15950, 63800][d], room = (n2) => limit - used >= n2;
  const phases = Array.from({ length: 8 }, () => []), defer = (p, n2, f2) => phases[p].push([n2, f2]);
  const fill = () => {
    for (let list of phases) for (let [cost, put] of list) if (room(cost)) put();
  };
  const shade = (color, a) => color.map((v) => a * v);
  const blue = C("46697e"), ash = C("a99886"), oak = C("78513a"), dusk = C("364248"), cream = C("e3cb9e"), russet = C("a34e32"), mint = C("78a794");
  const hall = (x, z, w2, t2, e, levels = 2, c = B, top = I, rise = Math.min(2.9, 0.25 * Math.min(w2, t2)), opt = "") => {
    const metal = opt.includes("metal"), hip = opt.includes("hip"), plain = opt.includes("plain"), gable = !hip && rise > 0;
    const off = rise ? 0.28 : 0.12, axis = w2 >= t2, W0 = axis ? w2 : t2, T0 = axis ? t2 : w2;
    const slot = opt.includes("stone") ? "stone" : metal ? "steel" : "wall", edge = shade(c, 1.25);
    b(x, -0.28, z, w2, e + 0.28, t2, c, slot);
    if (!rise) b(x, e - 0.029, z, w2 + 0.3, 0.32, t2 + 0.3, top, "roof");
    else roof(out, x, e - 0.068, z, w2, t2, rise, top, hip ? Math.min(W0 * 0.41, T0 * 0.42) : 0, axis);
    const wide = axis ? x : z;
    const slope = (u, y, v, u1, y1, v1, a, h, c2, slot2 = "roof") => axis ? f(x + u, y, z + v, x + u1, y1, z + v1, a, h, c2, slot2) : f(x + v, y, z + u, x + v1, y1, z + u1, a, h, c2, slot2);
    defer(0, 24, () => {
      b(x, -0.26, z, w2 + 0.264, 0.73, t2 + 0.264, S, "base");
      b(x, e - 0.24, z, w2 + 0.21, 0.21, t2 + 0.21, edge, "steel");
    });
    const cw = levels > 0 ? Math.min(4.2, e / levels) : 2.9;
    for (let side = 0; side < 2; side++) {
      let dir = side === 0, width = dir ? w2 : t2, dep = dir ? t2 : w2;
      let bays = plain ? 0 : Math.max(1, Math.min(32, Math.round(width / (metal ? 6.78 : 3.34)))), story = e / Math.max(1, levels);
      const dx = width / bays;
      for (let sign of sides) {
        const face = (u, y, q, a, h, v, c2, slot2 = "steel") => dir ? b(x + u, y, z + sign * (dep / 2 + q), a, h, v, c2, slot2) : b(x + sign * (dep / 2 + q), y, z + u, v, h, a, c2, slot2);
        const brace = (u, y, v, u1, y1, v1, a, h, c2, m = "steel") => dir ? f(x + u, y, z + sign * (dep / 2 + v), x + u1, y1, z + sign * (dep / 2 + v1), a, h, c2, m) : f(x + sign * (dep / 2 + v), y, z + u, x + sign * (dep / 2 + v1), y1, z + u1, a, h, c2, m);
        if (!plain) for (let i = 0; i < bays; i++) {
          let u = -width / 2 + (i + 0.5) * dx, win = dx * (metal ? 0.736 : opt.includes("glass") ? 0.899 : 0.526), h = Math.min(story * 0.64, metal ? 4.7 : 2.81), door = dir && i === Math.floor(bays / 2) && sign === 1;
          for (let j = 0; j < levels; j++) {
            let y = j * story + Math.min(2, (story - h) * 0.51), entrance = door && j === 0;
            if (entrance) {
              let D = Math.min(story * 0.84, 5.1), dw = dx * (metal ? 0.86 : 0.67);
              defer(0, 24, () => {
                face(u, 0.033, 0.053, dw, D, 0.26, metal ? S : oak);
                face(u, D, 0.141, dw + 0.41, 0.22, 0.61, edge);
              });
              defer(1, 48, () => {
                for (let s of sides) face(u + s * (dw * 0.5 + 0.113), 0.12, 0.037, 0.19, D, 0.37, edge);
                face(u, 0.027, 0.45, dw + 0.79, 0.21, 1.13, A);
                face(u, 0.076, 0.19, 0.087, D - 0.12, 0.094, K);
              });
              if (d > 1) defer(5, 144, () => {
                for (let k = 0; k < 10; k++) face(u + (k - 4.5) * dw * 0.094, 0.249, 0.195, dw * 0.083, D - 0.36, 0.048, metal ? S : T);
                for (let s of sides) face(u + 0.24 * s, 1.04, 0.249, 0.067, 0.37, 0.089, Y);
              });
              continue;
            }
            if (!d) {
              if (i === 0) defer(1, 12, () => face(0, y, 0.021, width * 0.928, h, 0.157, G, "glass"));
              continue;
            }
            defer(1, 12, () => face(u, y, 0.039, win, h, 0.194, G, "glass"));
            if (d > 1) {
              defer(2, 24, () => {
                face(u, y - 0.145, 0.06, win + 0.31, 0.145, 0.352, edge);
                face(u, y + h, 0.053, win + 0.25, 0.171, 0.347, edge);
              });
              defer(3, 48, () => {
                for (let k of sides) face(u + (win * 0.5 + 0.068) * k, y, 0.048, 0.129, h, 0.304, edge);
                face(u, y, 0.147, 0.064, h, 0.068, edge);
                face(u, y + h * 0.54, 0.146, win, 0.064, 0.068, edge);
              });
            }
            if (d === 3) {
              defer(5, 60, () => {
                for (let k of sides) {
                  face(u + k * win * 0.24, y, 0.147, 0.032, h, 0.052, edge);
                  face(u, y + h * (0.506 + k * 0.245), 0.145, win, 0.031, 0.053, edge);
                }
                face(u, y - 0.21, 0.039, win + 0.14, 0.081, 0.29, edge);
              });
              if (opt.includes("arch")) defer(5, 96, () => {
                for (let k = 0; k < 8; k++) {
                  let theta = tau * k / 16, g = tau * (k + 1) / 16;
                  brace(u + win * 0.53 * cos(theta), y + h + 0.38 * sin(theta), 0.165, u + win * 0.53 * cos(g), y + h + 0.38 * sin(g), 0.165, 0.138, 0.18, edge);
                }
              });
            }
          }
          if (d && i > 0) defer(3, 12, () => face(u - dx * 0.5, 0.25, 0.042, metal ? 0.24 : 0.196, e - 0.41, 0.27, shade(c, 0.828)));
        }
        if (d) for (let s of sides) defer(2, 24, () => {
          face(s * (width / 2 - 0.23), 0.27, 0.078, 0.38, e - 0.37, 0.213, edge);
          face(s * (width / 2 - 0.57), 0.19, 0.179, 0.113, e - 0.34, 0.125, I);
        });
        if (d >= 2) for (let i = 1; i < levels; i++) defer(3, 12, () => face(0, i * story, 0.026, width - 0.18, 0.141, 0.23, shade(edge, 0.92)));
        if (d === 3) {
          let nx = Math.ceil(width / (metal ? 0.62 : 1.12)), ny = Math.ceil(e / (metal ? 1.02 : 0.46));
          for (let j = 0; j < ny; j++) defer(7, 12 * nx, () => {
            for (let k = 0; k < nx; k++) face((k + 0.5) * width / nx - width / 2, j * e / ny + 0.02, 0.02, width / nx - 0.024, e / ny - 0.037, 0.062, shade(c, 0.92 + 0.071 * sin(k * 30 + j * 13)), slot);
          });
        }
      }
    }
    if (d >= 1) {
      for (let s of sides) {
        defer(2, 12, () => slope(-W0 * 0.5 - off, e + 0.018, s * (T0 * 0.5 + off), W0 * 0.5 + off, e + 0.018, s * (T0 * 0.5 + off), 0.12, 0.13, S, "steel"));
        if (rise) {
          let cols = Math.ceil(W0 / (d === 1 ? 1.64 : d === 2 ? 0.88 : 0.43));
          for (let i = 0; i < cols; i++) {
            let u = (i + 0.5) * W0 / cols - W0 / 2, end = hip ? Math.min(1, (W0 * 0.5 + 0.24 - Math.abs(u)) / Math.min(W0 * 0.41, T0 * 0.42)) : 1;
            defer(4, 12, () => slope(u, e + 0.115, s * (T0 * 0.5 + 0.275), u, e + 0.113 + (rise - 0.17) * end, s * ((T0 * 0.5 + 0.275) * (1 - end) + 0.074 * end), 0.063, 0.081, shade(top, 0.82)));
          }
          if (d === 3 && rise > 0.26) {
            let rows = Math.ceil(T0 / (metal ? 1.91 : 0.75));
            for (let i = 1; i < rows; i++) {
              let u = i / rows, v = (T0 * 0.5 + 0.29) * (1 - u) + 0.078 * u, y = e + 0.119 + (rise - 0.17) * u, r = W0 * 0.5 + 0.27 - (hip ? Math.min(W0 * 0.41, T0 * 0.42) * u : 0);
              defer(4, 12, () => slope(-r, y, v * s, r, y, v * s, 0.054, 0.061, shade(top, 1.12)));
            }
          }
        } else {
          defer(2, 12, () => slope(-W0 * 0.5, e + 0.31, T0 * 0.49 * s, W0 * 0.5, e + 0.31, T0 * 0.49 * s, 0.28, 0.266, edge));
          if (d > 1) for (let k = 0; k < Math.min(W0 / 2, 44); k++) defer(4, 12, () => slope(k * 2 - W0 * 0.5, e + 0.306, 0, k * 2 - W0 * 0.5, e + 0.306, s * T0 * 0.48, 0.041, 0.049, shade(top, 0.86)));
        }
      }
    }
  };
  const stack = (x, z, h, r, c = B, a = 0.65) => {
    let n2 = [8, 14, 24, 40][d];
    l(x, z, [[-0.49, r], [h - 0.4, r * a], [h, r * a * 1.08]], c, "wall", n2);
    defer(0, 4 * n2, () => l(x, z, [[h - 0.155, r * a * 1.036], [h + 0.019, r * a * 0.97]], K, "steel", n2));
    if (d) {
      for (let i = 0; i < 5; i++) {
        let t2 = (i + 1) / 5.25, r0 = r * (1 + (a - 1) * t2) + 0.065;
        defer(2, 4 * n2, () => l(x, z, [[h * t2, r0], [h * t2 + 0.11, r0]], I, "steel", n2));
      }
      defer(1, 12, () => b(x, -0.36, z, r * 2.28, h * 0.13, r * 2.28, S, "base"));
      if (d === 3) for (let j = 1; j < h / 0.48; j++) {
        let y = j * 0.48, r0 = r * (1 + (a - 1) * y / h) + 0.026;
        defer(6, 68, () => l(x, z, [[y, r0], [y + 0.033, r0]], shade(c, 0.78), "wall", 17));
      }
    }
  };
  const kiln = (x, z, h, w2, c = I) => {
    const r = w2 * 0.694;
    l(x, z, [[h - 0.34, r], [h + w2 * 0.35, r * 0.24], [h + w2 * 0.45, r * 0.25]], c, "roof", 4, Math.PI / 4);
    l(x, z, [[h + w2 * 0.43, r * 0.33], [h + w2 * 0.49, r * 0.33], [h + w2 * 0.62, 0.063]], c, "roof", 4, Math.PI / 4);
    if (d) for (let s of sides) {
      defer(1, 24, () => {
        b(x + 0.13 * w2 * s, h + w2 * 0.32, z, 0.16, w2 * 0.154, w2 * 0.31, W);
        b(x, h + w2 * 0.32, z + 0.13 * w2 * s, w2 * 0.31, w2 * 0.154, 0.16, W);
      });
      if (d > 1) for (let i = 1; i <= 6; i++) {
        let u = i / 7, y = h + w2 * 0.35 * u - 0.34 + 0.34 * u, q = w2 * (0.49 - 0.37 * u);
        defer(4, 24, () => {
          b(x + q * s, y, z, 0.17, 0.12, q * 2, A);
          b(x, y, z + q * s, q * 2, 0.12, 0.17, A);
        });
      }
    }
  };
  const battlements = (x, z, w2, t2, y, c) => {
    for (let s of sides) {
      b(x, y - 0.26, z + s * (t2 * 0.5 - 0.15), w2, 0.81, 0.57, c, "stone");
      b(x + s * (w2 * 0.5 - 0.16), y - 0.25, z, 0.57, 0.815, t2, c, "stone");
      for (let i = 0; i <= w2 / 1.71; i++) defer(0, 12, () => b(x - w2 * 0.5 + 0.35 + i * 1.64, y + 0.51, z + s * (t2 * 0.5 - 0.15), 0.89, 0.72, 0.63, c, "stone"));
      for (let i = 1; i < t2 / 1.61 - 0.3; i++) defer(0, 12, () => b(x + s * (w2 * 0.5 - 0.15), y + 0.51, z - t2 * 0.5 + i * 1.61, 0.63, 0.72, 0.87, c, "stone"));
    }
  };
  const turret = (x, z, r, foot, y, c, cap = 0, slate = I) => {
    let n2 = [8, 14, 24, 36][d];
    l(x, z, [[foot - 0.21, r * 0.78], [foot + 0.93, r], [y - 0.48, r], [y - 0.32, r * 1.11], [y, r * 1.12]], c, "stone", n2);
    if (cap) l(x, z, [[y - 0.054, r * 1.19], [y + 0.18, r * 1.22], [y + cap, 0.098]], slate, "roof", n2);
    else for (let i = 0; i < 8; i++) {
      let a = i * tau / 8;
      defer(0, 12, () => b(x + r * 0.976 * cos(a), y - 0.08, z + r * 0.976 * sin(a), r * 0.46, r * 0.39, r * 0.45, c, "stone"));
    }
    for (let s of sides) for (let j = 1; j < (y - foot - 0.5) / 3; j++) {
      defer(1, 24, () => {
        b(x, y - j * 3, z + s * r, 0.42, 1.19, 0.38, K, "glass");
        b(x + s * r, y - j * 3, z, 0.32, 1.21, 0.44, K, "glass");
      });
    }
    if (d) for (let j = 0; j <= 3; j++) defer(2, 4 * n2, () => l(x, z, [[y - 0.49 - j * 0.177, r * 1.055], [y - 0.41 - j * 0.177, r * 1.058]], shade(c, 0.78), "stone", n2));
    if (d >= 2) {
      let M = Math.max(12, Math.round(r * tau / 0.48)), J = Math.ceil((y - foot) / 0.31);
      for (let j = 1; j < J; j++) defer(6, M * 12, () => {
        for (let i = 0; i < M; i++) {
          let a = (i + j % 2 * 0.5) * tau / M, b0 = a + 0.967 * tau / M, Y2 = foot + (y - foot) * (j + 0.5) / J;
          f(x + r * cos(a), Y2, z + r * sin(a), x + r * cos(b0), Y2, z + r * sin(b0), 0.115, (y - foot) / J - 0.018, shade(c, 0.86 + 0.139 * cos(i * 58 + j * 11)), "stone");
        }
      });
    }
  };
  const clad = (y0, y1, R2, F, material, palette, maxRows = 99, maxCols = 72, cap = limit) => {
    const target = Math.min(cap, limit) - used;
    if (target < 12 * 12) return;
    const height = y1 - y0, rf = F || 12, run = tau * R2((y0 + y1) * 0.5);
    const rows = Math.min(maxRows, Math.floor(Math.sqrt(target * height / (6 * run))));
    if (rows < 2) return;
    let cols = Math.min(Math.floor(target / 12 / rows), maxCols);
    if (F) cols = F * Math.floor(cols / F);
    if (cols < rf) return;
    const point = (i, y, dep) => {
      let a = tau * i / cols + (F ? Math.PI / F : 0), w2 = F ? tau / F : 1;
      const j = i * F / cols % 1;
      const r = (F ? R2(y) * cos(w2 / 2) / cos((j - 0.5) * w2) : R2(y)) + dep;
      return [r * cos(a), y, r * sin(a)];
    };
    const emit = (a, b2, c, d2, C2) => quad4(out, material, a, b2, c, d2, C2);
    const rise = height / rows, thick = Math.min(0.057, 0.12 * rise), gap = Math.min(0.018, 0.027 * rise);
    for (let k = 0; k < rows; k++) {
      let low = y0 + k * rise + gap, high = low + rise - gap * 2;
      let tone2 = palette((low + high) / 2);
      for (let j = 0; j < cols; j++) {
        let u = j + (F ? 0 : k % 2 * 0.5) + 0.012, v = u + 0.976;
        let outY = thick * (0.95 + 0.12 * cos(j * 1.83 + k * 17)), inner = -thick - 0.042;
        let A2 = point(u, low, outY), B2 = point(v, low, outY), C2 = point(v, high, outY), D = point(u, high, outY);
        let E = point(u, low, inner), F0 = point(v, low, inner), G2 = point(v, high, inner), I2 = point(u, high, inner);
        const c = tone2.map((t2) => t2 * (0.956 + 0.038 * sin(k * 68 + j * 5.85)));
        emit(A2, D, C2, B2, c);
        emit(E, F0, G2, I2, c);
        emit(E, A2, B2, F0, c);
        emit(I2, G2, C2, D, c);
        emit(E, I2, D, A2, c);
        emit(B2, C2, G2, F0, c);
      }
    }
  };
  const n = [10, 18, 36, 64][d];
  const course = (x, z, h, r, q, c, facets = n, y = -0.36) => l(x, z, [[y, r], [h, q]], c, "stone", facets, Math.PI / facets);
  const shaft = (h, r, q, c, N = n) => {
    course(0, 0, h, r, q, c, N);
    fill();
    clad(0.05, h - 0.018, (y) => r + (q - r) * (y + 0.36) / (h + 0.36), N === n ? 0 : N, "stone", () => c, 185, 130);
  };
  const dial = (x, y, z, r) => {
    let count2 = [8, 18, 36, 60][d];
    for (let k = 0; k < count2; k++) {
      let a = tau * k / count2, t2 = tau * (k + 1) / count2;
      f(x + r * cos(a), y + r * sin(a), z, x + r * cos(t2), y + r * sin(t2), z, 0.3, r * 0.17, Y);
      if (d) f(x + 0.94 * r * cos(a), y + 0.94 * r * sin(a), z, x, y, z, 0.21, r * 0.96 * tau / count2, K);
    }
    for (let a of [0.53, 2.19]) f(x, y, z + 0.2, x + r * 0.81 * cos(a), y + r * 0.81 * sin(a), z + 0.2, 0.11, r * 0.086, W);
    if (d) for (let i = 0; i < 12; i++) {
      let a = tau * i / 12;
      f(x + r * 0.68 * cos(a), y + r * 0.68 * sin(a), z + 0.14, x + r * 0.87 * cos(a), y + r * 0.87 * sin(a), z + 0.14, 0.076, r * 0.08, W);
    }
  };
  const w = 6.45, t = 6.45, H = 25.71, tone = C("a15f45");
  b(0, -0.4, 0, w, H + 0.4, t, tone, "stone");
  const band = (y, h, r) => b(0, y, 0, w + r * 2, h, t + r * 2, shade(tone, 1.31), "stone");
  const windowBay = (x, y, a, h, s) => {
    b(x, y, s * (t / 2 + 0.073), a, h, 0.37, K, "glass");
    for (let k of sides) defer(1, 12, () => b(x + k * (a / 2 + 0.095), y, s * (t / 2 + 0.13), 0.19, h, 0.34, shade(tone, 1.25), "stone"));
    defer(1, 12, () => b(x, y - 0.16, s * (t / 2 + 0.14), a + 0.55, 0.16, 0.53, A));
    if (a > 0.66 && d) for (let i = 0; i < 12; i++) defer(3, 24, () => {
      let p = i * tau / 24, q = (i + 1) * tau / 24, r = a * 0.49, Z = s * (t * 0.5 + 0.167);
      f(x + r * cos(p), y + h + r * sin(p), Z, x + r * cos(q), y + h + r * sin(q), Z, 0.21, 0.27, shade(tone, 1.23));
      f(x + r * cos(p), y + h + r * sin(p), Z, x, y + h, Z, 0.14, r * 0.302, K);
    });
  };
  for (let k of sides) for (let s of sides) {
    b(k * 3, 0.1, s * 3, 0.83, H + 0.31, 0.81, tone);
    defer(0, 16, () => course(k * 3, s * 3, H + 1.49, 0.52, 0.098, A, 4, H));
  }
  for (let s of sides) {
    windowBay(0, 20, 2.71, 3.04, s);
    b(s * 3.25, 20, 0, 0.34, 3.14, 2.52, K);
    for (let j of [0, 1]) {
      let x = j ? 0 : s * 3.18, z = j ? s * 3.18 : 0;
      defer(0, 36, () => l(x, z, [[19.31, 0.34], [20, 1.41], [20.31, 1.41]], P, "stone", 6));
      if (d) for (let k = 0; k < 13; k++) defer(2, 24, () => {
        let a = tau * k / 13, q = a + tau / 13;
        f(x + 1.35 * cos(a), 21.09, z + 1.35 * sin(a), x + 1.35 * cos(q), 21.09, z + 1.35 * sin(q), 0.18, 0.17, A);
        b(x + 1.34 * cos(a), 20.1, z + 1.34 * sin(a), 0.142, 0.94, 0.14, P);
      });
    }
  }
  band(24.4, 0.52, 0.59);
  for (let k = 0; k < 12; k++) for (let s of sides) defer(2, 24, () => {
    let u = 0.563 * k - 3.1;
    b(u, 23.66, 3.46 * s, 0.22, 0.82, 0.52, P);
    b(3.46 * s, 23.66, u, 0.52, 0.82, 0.22, P);
  });
  course(0, 0, 28, 2.42, 2.04, P, 8, H - 0.21);
  course(0, 0, 32.05, 2.28, 0.07, I, 8, 27.89);
  for (let y of [4, 10, 16]) windowBay(0.45, y, 0.41, 0.98, 1);
  for (let j = 0; j < 2; j++) {
    let a = j ? w : t, q = j ? t : w, rows = [3, 8, 19, 47][d], cols = Math.ceil(a / [2.1, 1.63, 0.92, 0.39][d]);
    for (let k = 0; k < rows; k++) for (let s of sides) defer(6, 12 * cols, () => {
      for (let i = 0; i < cols; i++) {
        let X = (i + 0.5) * a / cols - a / 2, v = s * (q / 2 + 0.021), y = k * H / rows, h = H / rows - 0.027, r = a / cols - 0.021;
        b(j ? X : v, y, j ? v : X, j ? r : 0.107, h, j ? 0.107 : r, shade(tone, 0.891 + 0.156 * cos(k * 4.211 + i * 13)), "stone");
      }
    });
  }
  fill();
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
