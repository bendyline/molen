export const site={
  "id": "palace_theatre_london",
  "title": "Palace Theatre, London",
  "anchor": [
    -0.1297733,
    51.5130992
  ],
  "heading": 59.47,
  "description": "Red brick corner block with paired conical turrets, gabled central attic and stepped cornices.",
  "sources": [
    {
      "url": "https://qualla.com/a/palace-theatre-london-wp",
      "license": "Qualla. Geographic and descriptive facts only.",
      "facts": "Subject and story location -0.129472, 51.5132."
    },
    {
      "url": "https://en.wikipedia.org/w/index.php?oldid=1372204186",
      "license": "Wikipedia contributors, CC BY-SA 4.0. Factual reference only.",
      "facts": "Palace Theatre, London identification and published description. All undocumented dimensions are estimates."
    },
    {
      "url": "https://www.openstreetmap.org/way/149173471",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Plan centre and envelope. Protomaps snapshot 2026-10-21 sequence 123645, element revision unavailable in vector tile."
    },
    {
      "url": "https://commons.wikimedia.org/wiki/File:Palace_Theatre,_London_20130324_163.jpg",
      "license": "CC BY-SA 4.0",
      "creator": "Elisa.rolle",
      "facts": "Red brick corner block with paired conical turrets, gabled central attic and stepped cornices. Approximate exterior interpretation, including inferred details."
    },
    {
      "url": "https://commons.wikimedia.org/wiki/File:London_Palace_Theatre_Singin%27_in_the_Rain.jpeg",
      "license": "CC BY-SA 3.0",
      "creator": "Zeisterre",
      "facts": "Red brick corner block with paired conical turrets, gabled central attic and stepped cornices. Approximate exterior interpretation, including inferred details."
    },
    {
      "url": "https://www.openstreetmap.org/way/264966078",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Estimated entrance side from nearby Greek Street alignment. Protomaps snapshot 2026-10-21 sequence 123645, element revision unavailable in vector tile."
    }
  ],
  "estimates": [
    "Centre on the 50.5 × 31.1 m map envelope, allowing for tile rounding. Local X runs 59.47° clockwise from east. Street side inferred from a nearby mapped road.",
    "Interpret the principal silhouette and colour breaks from the open references. Infer obscured sides by symmetry and distribute smaller fittings evenly. Unmeasured dimensions and colour matches are estimates."
  ],
  "orientationPolicy": "approximate-visualization",
  "footprint": [
    31.08,
    50.53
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
  const b = (x, y, z2, w2, h2, t2, c, s = "wall") => abox(out, s, [x - w2 / 2, y, z2 - t2 / 2], [x + w2 / 2, y + h2, z2 + t2 / 2], c);
  const f = (x, y, z2, u, v, w2, a, h2, c, s = "steel") => beam(out, s, [x, y, z2], [u, v, w2], a, h2, c);
  const l = (x, z2, rows, c, s = "stone", n2 = [8, 12, 20, 32][d], rot = 0) => lathe(out, s, [x, z2], rows.map(([y, r, q = r]) => [y, r, q]), n2, c, { capBottom: true, rotation: rot });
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
  const hall = (x, z2, w2, t2, e2, levels = 2, c = B, top = I, rise = Math.min(2.9, 0.25 * Math.min(w2, t2)), opt = "") => {
    const metal = opt.includes("metal"), hip2 = opt.includes("hip"), plain = opt.includes("plain"), gable = !hip2 && rise > 0;
    const off = rise ? 0.28 : 0.12, axis = w2 >= t2, W0 = axis ? w2 : t2, T0 = axis ? t2 : w2;
    const slot = opt.includes("stone") ? "stone" : metal ? "steel" : "wall", edge = shade(c, 1.25);
    b(x, -0.28, z2, w2, e2 + 0.28, t2, c, slot);
    if (!rise) b(x, e2 - 0.029, z2, w2 + 0.3, 0.32, t2 + 0.3, top, "roof");
    else roof(out, x, e2 - 0.068, z2, w2, t2, rise, top, hip2 ? Math.min(W0 * 0.41, T0 * 0.42) : 0, axis);
    const wide = axis ? x : z2;
    const slope = (u, y, v, u1, y1, v1, a, h2, c2, slot2 = "roof") => axis ? f(x + u, y, z2 + v, x + u1, y1, z2 + v1, a, h2, c2, slot2) : f(x + v, y, z2 + u, x + v1, y1, z2 + u1, a, h2, c2, slot2);
    defer(0, 24, () => {
      b(x, -0.26, z2, w2 + 0.264, 0.73, t2 + 0.264, S, "base");
      b(x, e2 - 0.24, z2, w2 + 0.21, 0.21, t2 + 0.21, edge, "steel");
    });
    const cw = levels > 0 ? Math.min(4.2, e2 / levels) : 2.9;
    for (let side = 0; side < 2; side++) {
      let dir = side === 0, width = dir ? w2 : t2, dep = dir ? t2 : w2;
      let bays2 = plain ? 0 : Math.max(1, Math.min(32, Math.round(width / (metal ? 6.78 : 3.34)))), story = e2 / Math.max(1, levels);
      const dx = width / bays2;
      for (let sign of sides) {
        const face = (u, y, q, a, h2, v, c2, slot2 = "steel") => dir ? b(x + u, y, z2 + sign * (dep / 2 + q), a, h2, v, c2, slot2) : b(x + sign * (dep / 2 + q), y, z2 + u, v, h2, a, c2, slot2);
        const brace = (u, y, v, u1, y1, v1, a, h2, c2, m2 = "steel") => dir ? f(x + u, y, z2 + sign * (dep / 2 + v), x + u1, y1, z2 + sign * (dep / 2 + v1), a, h2, c2, m2) : f(x + sign * (dep / 2 + v), y, z2 + u, x + sign * (dep / 2 + v1), y1, z2 + u1, a, h2, c2, m2);
        if (!plain) for (let i = 0; i < bays2; i++) {
          let u = -width / 2 + (i + 0.5) * dx, win = dx * (metal ? 0.736 : opt.includes("glass") ? 0.899 : 0.526), h2 = Math.min(story * 0.64, metal ? 4.7 : 2.81), door = dir && i === Math.floor(bays2 / 2) && sign === 1;
          for (let j = 0; j < levels; j++) {
            let y = j * story + Math.min(2, (story - h2) * 0.51), entrance = door && j === 0;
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
              if (i === 0) defer(1, 12, () => face(0, y, 0.021, width * 0.928, h2, 0.157, G, "glass"));
              continue;
            }
            defer(1, 12, () => face(u, y, 0.039, win, h2, 0.194, G, "glass"));
            if (d > 1) {
              defer(2, 24, () => {
                face(u, y - 0.145, 0.06, win + 0.31, 0.145, 0.352, edge);
                face(u, y + h2, 0.053, win + 0.25, 0.171, 0.347, edge);
              });
              defer(3, 48, () => {
                for (let k of sides) face(u + (win * 0.5 + 0.068) * k, y, 0.048, 0.129, h2, 0.304, edge);
                face(u, y, 0.147, 0.064, h2, 0.068, edge);
                face(u, y + h2 * 0.54, 0.146, win, 0.064, 0.068, edge);
              });
            }
            if (d === 3) {
              defer(5, 60, () => {
                for (let k of sides) {
                  face(u + k * win * 0.24, y, 0.147, 0.032, h2, 0.052, edge);
                  face(u, y + h2 * (0.506 + k * 0.245), 0.145, win, 0.031, 0.053, edge);
                }
                face(u, y - 0.21, 0.039, win + 0.14, 0.081, 0.29, edge);
              });
              if (opt.includes("arch")) defer(5, 96, () => {
                for (let k = 0; k < 8; k++) {
                  let theta = tau * k / 16, g2 = tau * (k + 1) / 16;
                  brace(u + win * 0.53 * cos(theta), y + h2 + 0.38 * sin(theta), 0.165, u + win * 0.53 * cos(g2), y + h2 + 0.38 * sin(g2), 0.165, 0.138, 0.18, edge);
                }
              });
            }
          }
          if (d && i > 0) defer(3, 12, () => face(u - dx * 0.5, 0.25, 0.042, metal ? 0.24 : 0.196, e2 - 0.41, 0.27, shade(c, 0.828)));
        }
        if (d) for (let s of sides) defer(2, 24, () => {
          face(s * (width / 2 - 0.23), 0.27, 0.078, 0.38, e2 - 0.37, 0.213, edge);
          face(s * (width / 2 - 0.57), 0.19, 0.179, 0.113, e2 - 0.34, 0.125, I);
        });
        if (d >= 2) for (let i = 1; i < levels; i++) defer(3, 12, () => face(0, i * story, 0.026, width - 0.18, 0.141, 0.23, shade(edge, 0.92)));
        if (d === 3) {
          let nx = Math.ceil(width / (metal ? 0.62 : 1.12)), ny = Math.ceil(e2 / (metal ? 1.02 : 0.46));
          for (let j = 0; j < ny; j++) defer(7, 12 * nx, () => {
            for (let k = 0; k < nx; k++) face((k + 0.5) * width / nx - width / 2, j * e2 / ny + 0.02, 0.02, width / nx - 0.024, e2 / ny - 0.037, 0.062, shade(c, 0.92 + 0.071 * sin(k * 30 + j * 13)), slot);
          });
        }
      }
    }
    if (d >= 1) {
      for (let s of sides) {
        defer(2, 12, () => slope(-W0 * 0.5 - off, e2 + 0.018, s * (T0 * 0.5 + off), W0 * 0.5 + off, e2 + 0.018, s * (T0 * 0.5 + off), 0.12, 0.13, S, "steel"));
        if (rise) {
          let cols = Math.ceil(W0 / (d === 1 ? 1.64 : d === 2 ? 0.88 : 0.43));
          for (let i = 0; i < cols; i++) {
            let u = (i + 0.5) * W0 / cols - W0 / 2, end = hip2 ? Math.min(1, (W0 * 0.5 + 0.24 - Math.abs(u)) / Math.min(W0 * 0.41, T0 * 0.42)) : 1;
            defer(4, 12, () => slope(u, e2 + 0.115, s * (T0 * 0.5 + 0.275), u, e2 + 0.113 + (rise - 0.17) * end, s * ((T0 * 0.5 + 0.275) * (1 - end) + 0.074 * end), 0.063, 0.081, shade(top, 0.82)));
          }
          if (d === 3 && rise > 0.26) {
            let rows = Math.ceil(T0 / (metal ? 1.91 : 0.75));
            for (let i = 1; i < rows; i++) {
              let u = i / rows, v = (T0 * 0.5 + 0.29) * (1 - u) + 0.078 * u, y = e2 + 0.119 + (rise - 0.17) * u, r = W0 * 0.5 + 0.27 - (hip2 ? Math.min(W0 * 0.41, T0 * 0.42) * u : 0);
              defer(4, 12, () => slope(-r, y, v * s, r, y, v * s, 0.054, 0.061, shade(top, 1.12)));
            }
          }
        } else {
          defer(2, 12, () => slope(-W0 * 0.5, e2 + 0.31, T0 * 0.49 * s, W0 * 0.5, e2 + 0.31, T0 * 0.49 * s, 0.28, 0.266, edge));
          if (d > 1) for (let k = 0; k < Math.min(W0 / 2, 44); k++) defer(4, 12, () => slope(k * 2 - W0 * 0.5, e2 + 0.306, 0, k * 2 - W0 * 0.5, e2 + 0.306, s * T0 * 0.48, 0.041, 0.049, shade(top, 0.86)));
        }
      }
    }
  };
  const stack = (x, z2, h2, r, c = B, a = 0.65) => {
    let n2 = [8, 14, 24, 40][d];
    l(x, z2, [[-0.49, r], [h2 - 0.4, r * a], [h2, r * a * 1.08]], c, "wall", n2);
    defer(0, 4 * n2, () => l(x, z2, [[h2 - 0.155, r * a * 1.036], [h2 + 0.019, r * a * 0.97]], K, "steel", n2));
    if (d) {
      for (let i = 0; i < 5; i++) {
        let t2 = (i + 1) / 5.25, r0 = r * (1 + (a - 1) * t2) + 0.065;
        defer(2, 4 * n2, () => l(x, z2, [[h2 * t2, r0], [h2 * t2 + 0.11, r0]], I, "steel", n2));
      }
      defer(1, 12, () => b(x, -0.36, z2, r * 2.28, h2 * 0.13, r * 2.28, S, "base"));
      if (d === 3) for (let j = 1; j < h2 / 0.48; j++) {
        let y = j * 0.48, r0 = r * (1 + (a - 1) * y / h2) + 0.026;
        defer(6, 68, () => l(x, z2, [[y, r0], [y + 0.033, r0]], shade(c, 0.78), "wall", 17));
      }
    }
  };
  const kiln = (x, z2, h2, w2, c = I) => {
    const r = w2 * 0.694;
    l(x, z2, [[h2 - 0.34, r], [h2 + w2 * 0.35, r * 0.24], [h2 + w2 * 0.45, r * 0.25]], c, "roof", 4, Math.PI / 4);
    l(x, z2, [[h2 + w2 * 0.43, r * 0.33], [h2 + w2 * 0.49, r * 0.33], [h2 + w2 * 0.62, 0.063]], c, "roof", 4, Math.PI / 4);
    if (d) for (let s of sides) {
      defer(1, 24, () => {
        b(x + 0.13 * w2 * s, h2 + w2 * 0.32, z2, 0.16, w2 * 0.154, w2 * 0.31, W);
        b(x, h2 + w2 * 0.32, z2 + 0.13 * w2 * s, w2 * 0.31, w2 * 0.154, 0.16, W);
      });
      if (d > 1) for (let i = 1; i <= 6; i++) {
        let u = i / 7, y = h2 + w2 * 0.35 * u - 0.34 + 0.34 * u, q = w2 * (0.49 - 0.37 * u);
        defer(4, 24, () => {
          b(x + q * s, y, z2, 0.17, 0.12, q * 2, A);
          b(x, y, z2 + q * s, q * 2, 0.12, 0.17, A);
        });
      }
    }
  };
  const battlements = (x, z2, w2, t2, y, c) => {
    for (let s of sides) {
      b(x, y - 0.26, z2 + s * (t2 * 0.5 - 0.15), w2, 0.81, 0.57, c, "stone");
      b(x + s * (w2 * 0.5 - 0.16), y - 0.25, z2, 0.57, 0.815, t2, c, "stone");
      for (let i = 0; i <= w2 / 1.71; i++) defer(0, 12, () => b(x - w2 * 0.5 + 0.35 + i * 1.64, y + 0.51, z2 + s * (t2 * 0.5 - 0.15), 0.89, 0.72, 0.63, c, "stone"));
      for (let i = 1; i < t2 / 1.61 - 0.3; i++) defer(0, 12, () => b(x + s * (w2 * 0.5 - 0.15), y + 0.51, z2 - t2 * 0.5 + i * 1.61, 0.63, 0.72, 0.87, c, "stone"));
    }
  };
  const turret = (x, z2, r, foot, y, c, cap = 0, slate = I) => {
    let n2 = [8, 14, 24, 36][d];
    l(x, z2, [[foot - 0.21, r * 0.78], [foot + 0.93, r], [y - 0.48, r], [y - 0.32, r * 1.11], [y, r * 1.12]], c, "stone", n2);
    if (cap) l(x, z2, [[y - 0.054, r * 1.19], [y + 0.18, r * 1.22], [y + cap, 0.098]], slate, "roof", n2);
    else for (let i = 0; i < 8; i++) {
      let a = i * tau / 8;
      defer(0, 12, () => b(x + r * 0.976 * cos(a), y - 0.08, z2 + r * 0.976 * sin(a), r * 0.46, r * 0.39, r * 0.45, c, "stone"));
    }
    for (let s of sides) for (let j = 1; j < (y - foot - 0.5) / 3; j++) {
      defer(1, 24, () => {
        b(x, y - j * 3, z2 + s * r, 0.42, 1.19, 0.38, K, "glass");
        b(x + s * r, y - j * 3, z2, 0.32, 1.21, 0.44, K, "glass");
      });
    }
    if (d) for (let j = 0; j <= 3; j++) defer(2, 4 * n2, () => l(x, z2, [[y - 0.49 - j * 0.177, r * 1.055], [y - 0.41 - j * 0.177, r * 1.058]], shade(c, 0.78), "stone", n2));
    if (d >= 2) {
      let M = Math.max(12, Math.round(r * tau / 0.48)), J = Math.ceil((y - foot) / 0.31);
      for (let j = 1; j < J; j++) defer(6, M * 12, () => {
        for (let i = 0; i < M; i++) {
          let a = (i + j % 2 * 0.5) * tau / M, b0 = a + 0.967 * tau / M, Y2 = foot + (y - foot) * (j + 0.5) / J;
          f(x + r * cos(a), Y2, z2 + r * sin(a), x + r * cos(b0), Y2, z2 + r * sin(b0), 0.115, (y - foot) / J - 0.018, shade(c, 0.86 + 0.139 * cos(i * 58 + j * 11)), "stone");
        }
      });
    }
  };
  const clad = (y0, y1, R2, F2, material, palette, maxRows = 99, maxCols = 72, cap = limit) => {
    const target = Math.min(cap, limit) - used;
    if (target < 12 * 12) return;
    const height = y1 - y0, rf = F2 || 12, run = tau * R2((y0 + y1) * 0.5);
    const rows = Math.min(maxRows, Math.floor(Math.sqrt(target * height / (6 * run))));
    if (rows < 2) return;
    let cols = Math.min(Math.floor(target / 12 / rows), maxCols);
    if (F2) cols = F2 * Math.floor(cols / F2);
    if (cols < rf) return;
    const point = (i, y, dep) => {
      let a = tau * i / cols + (F2 ? Math.PI / F2 : 0), w2 = F2 ? tau / F2 : 1;
      const j = i * F2 / cols % 1;
      const r = (F2 ? R2(y) * cos(w2 / 2) / cos((j - 0.5) * w2) : R2(y)) + dep;
      return [r * cos(a), y, r * sin(a)];
    };
    const emit = (a, b2, c, d2, C2) => quad4(out, material, a, b2, c, d2, C2);
    const rise = height / rows, thick = Math.min(0.057, 0.12 * rise), gap = Math.min(0.018, 0.027 * rise);
    for (let k = 0; k < rows; k++) {
      let low = y0 + k * rise + gap, high = low + rise - gap * 2;
      let tone2 = palette((low + high) / 2);
      for (let j = 0; j < cols; j++) {
        let u = j + (F2 ? 0 : k % 2 * 0.5) + 0.012, v = u + 0.976;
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
  const course = (x, z2, h2, r, q, c, facets = n, y = -0.36) => l(x, z2, [[y, r], [h2, q]], c, "stone", facets, Math.PI / facets);
  const shaft = (h2, r, q, c, N = n) => {
    course(0, 0, h2, r, q, c, N);
    fill();
    clad(0.05, h2 - 0.018, (y) => r + (q - r) * (y + 0.36) / (h2 + 0.36), N === n ? 0 : N, "stone", () => c, 185, 130);
  };
  const dial = (x, y, z2, r) => {
    let count2 = [8, 18, 36, 60][d];
    for (let k = 0; k < count2; k++) {
      let a = tau * k / count2, t2 = tau * (k + 1) / count2;
      f(x + r * cos(a), y + r * sin(a), z2, x + r * cos(t2), y + r * sin(t2), z2, 0.3, r * 0.17, Y);
      if (d) f(x + 0.94 * r * cos(a), y + 0.94 * r * sin(a), z2, x, y, z2, 0.21, r * 0.96 * tau / count2, K);
    }
    for (let a of [0.53, 2.19]) f(x, y, z2 + 0.2, x + r * 0.81 * cos(a), y + r * 0.81 * sin(a), z2 + 0.2, 0.11, r * 0.086, W);
    if (d) for (let i = 0; i < 12; i++) {
      let a = tau * i / 12;
      f(x + r * 0.68 * cos(a), y + r * 0.68 * sin(a), z2 + 0.14, x + r * 0.87 * cos(a), y + r * 0.87 * sin(a), z2 + 0.14, 0.076, r * 0.08, W);
    }
  };
  const w = 31.08, t = 50.53, H = 22, F = 5, bays = 9, tone = C("9c5036"), m = ["corner", "cones", "gable", "marquee"];
  const has = (k) => m.includes(k), light = shade(tone, 1.22), g = has("glass"), hip = has("palace") || has("japan") || has("mission") || has("tudor") || has("colonial"), fac = has("palace") ? 0.63 : 1;
  const cornice = has("mission") || has("tudor") ? russet : has("japan") ? K : has("colonial") ? I : g ? S : shade(tone, 0.79);
  const e = H * fac, z = t * 0.5, h = Math.min(4.6, e * 0.39), row = w / bays;
  hall(0, 0, w, t, e, F, tone, cornice, hip ? Math.min(4, w * 0.16) : 0, hip ? "hip" : g ? "metal glass" : has("arch") ? "stone arch" : "stone");
  if (has("palace")) {
    hall(0, 0, w * 0.41, t * 1.04, H, 2, tone, I, 2, "hip arch");
  }
  if (has("towers")) {
    for (let i = -1; i <= 1; i++) hall(w * 0.41 * i, z * 0.36, 8, 9, H + 7 - Math.abs(i) * 2.56, 5, shade(tone, 0.87), I, 2, "stone hip");
  }
  if (has("brutal") || has("slab")) {
    b(0, H * 0.45, 1.4, w * 1.039, H * 0.57, t + 1.53, tone);
    b(0, H + 0.13, 1.74, w * 1.077, 0.55, t + 2.68, A);
  }
  if (has("wedge")) {
    for (let s of sides) f(0, H * 1.24, z + 5, w * 0.51 * s, H, z, 5.25, 0.67, A);
  }
  if (has("barrel")) {
    let m2 = [7, 15, 31, 66][d];
    for (let i = 0; i < m2; i++) {
      let a = tau * (i / m2 - 0.5) / 2, v = a + tau / 2 / m2;
      f(sin(a) * w * 0.5, H + cos(a) * 7, 0, sin(v) * w * 0.5, H + cos(v) * 7, 0, t, 0.62, C("769586"), "roof");
    }
  }
  if (has("corner") || has("round")) {
    let r = Math.min(0.19 * w, 7.3), x = w * 0.5 - r;
    l(x, z - r * 0.59, [[-0.29, r], [e - 0.5, r], [e, r * 1.032]], g ? G : tone, g ? "glass" : "stone", n);
    for (let i = 1; i < F; i++) defer(1, 4 * n, () => course(x, z - r * 0.59, i * e / F + 0.16, r + 0.31, r + 0.31, light, n, i * e / F - 0.14));
    if (d) for (let i = 0; i < n; i++) {
      let a = tau * i / n;
      defer(1, 12, () => b(x + r * cos(a), 0.24, z - r * 0.59 + r * sin(a), 0.206, e - 0.18, 0.214, g ? S : light));
    }
  }
  if (has("polygon") || has("oct")) {
    const x = has("polygon") ? w * 0.16 : 0, v = has("polygon") ? z * 0.4 : 0, r = w * 0.36;
    l(x, v, [[0.04, r], [e, r], [e + 0.52, r + 0.37]], tone, "wall", 10);
    l(x, v, [[e + 0.47, r + 0.42], [e + (has("oct") ? 1 : 7), r * 0.17]], S, "steel", 10);
    if (has("polygon")) hall(-w * 0.32, 2, 6, 7, e + 6, 5, tone, I, 0, "stone");
  }
  if (has("rotunda")) {
    let r = 9.8;
    course(0, 0, H + 3, r, r, P, n, H - 0.5);
    l(0, 0, [[H + 2.8, r + 0.31], [H + 5, r * 0.87], [H + 6.5, r * 0.61], [H + 7.35, r * 0.35], [H + 7.84, 0.62]], A, "roof", n);
  }
  if (has("pyramids")) for (let x of [-w * 0.237, w * 0.237]) {
    let r = 0.301 * w;
    l(x, z * 0.57, [[H - 0.2, r], [H + 23, 0.22]], G, "glass", 4, Math.PI / 4);
    for (let i = 1; i < 25; i++) defer(3, 48, () => {
      let t2 = i / 25, v = r * 0.71 * (1 - t2);
      for (let s of sides) {
        b(x, H + t2 * 23, z * 0.57 + s * v, v * 2, 0.14, 0.22, A);
        b(x + s * v, H + t2 * 23, z * 0.57, 0.22, 0.14, v * 2, A);
      }
    });
  }
  if (has("lantern") || has("tower") || has("colonial")) {
    let x = has("colonial") ? 0 : w * 0.32, v = has("colonial") ? 0 : z - 2.6, r = Math.min(2.94, w * 0.105);
    let y = H + (has("colonial") ? 10 : has("tower") ? 9 : 6.18);
    course(x, v, y, r, r, has("colonial") ? W : tone, 8, H - 0.42);
    l(x, v, [[y - 0.18, r * 1.19], [y + 0.31, r * 1.19], [y + r * 1.34, 0.14]], cornice, "roof", 8);
    for (let k = 0; k < 8; k++) defer(1, 12, () => b(x + r * cos(tau * k / 8), y - 2.7, v + r * sin(tau * k / 8), 0.55, 2.14, 0.53, G, "glass"));
  }
  if (has("cones")) for (let s of sides) {
    let r = Math.min(2.6, w * 0.13);
    turret((w / 2 - r) * s, z - r * 0.76, r, 0.3, H + 1.16, tone, r * 1.53, I);
  }
  if (has("port")) {
    let col = Math.min(6, bays - 1), base = Math.min(5, t * 0.12), a = H * 0.78;
    b(0, -0.21, z + base * 0.44, w * 0.77, 1.14, base * 1.23, A, "stone");
    b(0, a, z + base * 0.44, w * 0.78, 1.8, base * 1.22, light);
    for (let i = 0; i < col; i++) {
      let x = (i / (col - 1) - 0.5) * w * 0.68;
      course(x, z + base, a, 0.69, 0.55, light, [6, 10, 20, 32][d], 0.73);
      for (let j = 0; j < 4; j++) defer(2, 4 * n, () => course(x, z + base, a - j * 0.19, 0.82 - j * 0.068, 0.84 - j * 0.068, light, n, a - 0.14 - j * 0.19));
      if (d === 3) for (let k = 0; k < 23; k++) defer(4, 12, () => {
        let u = tau * k / 23;
        f(x + 0.69 * cos(u), 1, z + base + 0.69 * sin(u), x + 0.575 * cos(u), a - 0.28, z + base + 0.575 * sin(u), 0.086, 0.094, light);
      });
    }
    for (let i = 0; i < 5; i++) defer(1, 12, () => b(0, -0.14, z + base * 1.05 + 0.34 * i, w * 0.775, 1.03 - i * 0.18, 0.53, A));
  }
  if (has("ped") || has("gable")) {
    let y = has("port") ? H * 0.78 + 1.77 : e + 0.26;
    let q = has("port") ? w * 0.397 : has("ped") ? w * 0.28 : w * 0.51, r = Math.min(q * 0.46, 5.2), v = z + (has("port") ? Math.min(5, t * 0.12) * 1.05 : 1.22);
    for (let s of sides) f(s * q, y, v, 0, y + r, v, 2.31, 0.52, light);
    for (let i = 0; i < 12; i++) defer(0, 12, () => b((i - 5.5) * q / 6, y - 0.27, v - 0.18, q / 6, r * (1 - Math.abs(i - 5.5) / 6) + 0.23, 1.36, tone));
  }
  if (has("deco")) for (let i = -3; i <= 3; i++) {
    let q = w * 0.084, x = q * i;
    b(x, 0.2, z + 0.25, q * 0.92, e + 3 - Math.abs(i) * 0.86, 0.61, i % 2 ? light : tone);
    defer(1, 12, () => b(x, e * 0.27, z + 0.61, q * 0.19, e * 0.76, 0.19, i ? shade(tone, 0.76) : Y));
  }
  if (has("arch") || has("bamboo")) {
    for (let i = 0; i < bays; i++) {
      let x = (i + 0.5) * row - w / 2, v = z + 0.39, r = Math.min(row * 0.39, 3.2);
      defer(0, 12, () => b(x, 0.24, v, r * 1.82, h, 0.29, G, "glass"));
      for (let s of sides) defer(1, 12, () => b(x + r * s, 0.26, v + 0.09, 0.23, h, 0.55, light));
      let m2 = [4, 7, 12, 24][d];
      defer(2, 24 * m2, () => {
        for (let j = 0; j < m2; j++) {
          let u = Math.PI * j / m2, a = Math.PI * (j + 1) / m2;
          f(x + cos(u) * r, h + sin(u) * r, v, x + cos(a) * r, h + sin(a) * r, v, 0.62, 0.23, light);
          f(x + cos(u) * r, h + sin(u) * r, v, x, h, v, 0.24, r * 3.26 / m2, G, "glass");
        }
      });
    }
  }
  if (has("bal") || has("marquee") || has("club")) {
    let width = w * (has("club") ? 0.37 : 0.86), y = h + 0.29, c = has("bal") ? light : K, v = z + 1.4;
    if (has("bal") && has("marquee")) y = 0.89 * h;
    b(0, y, v, width, 0.31, 3.09, c);
    b(0, y + 0.23, v + 1.47, width, has("marquee") ? 1.45 : 0.23, 0.31, has("marquee") ? cream : c);
    for (let j of sides) defer(0, 12, () => b(0, y + (j === 1 ? 1.66 : 0.27), v + 1.64, width, 0.16, 0.29, has("marquee") ? R : c));
    if (has("marquee") || has("club")) {
      for (let i = 0; i < width / 0.327; i++) for (let j = 0; j < 2; j++) defer(3, 12, () => b(i * 0.327 - width * 0.5 + 0.15, y + 0.3 + j * 1.39, v + 1.82, 0.119, 0.11, 0.13, Y));
      for (let i = 0; i < Math.min(26, width * 0.79); i++) defer(4, 12, () => b((i - (Math.min(26, width * 0.79) - 1) * 0.5) * 0.88, y + 0.63, v + 1.656, 0.53, 0.41, 0.09, I));
    }
    if (has("bal")) {
      let y1 = has("marquee") ? y + 2.14 : y + 0.38;
      b(0, y1, v + 1.29, width, 0.24, 0.45, light);
      b(0, y1 + 0.87, v + 1.29, width, 0.18, 0.36, light);
      for (let i = 0; i < width / 0.37; i++) defer(3, 12, () => b(i * 0.37 - width * 0.5 + 0.12, y1, v + 1.29, 0.12, 0.92, 0.17, light));
    }
  }
  if (has("blade")) {
    let x = has("deco") ? 0 : w * 0.21, y = h + 2.2, v = z + 1.14;
    b(x, y, v, 1.29, e * 0.81, 2.88, has("deco") ? K : C("91342a"), "steel");
    for (let s of sides) {
      defer(0, 12, () => b(x + s * 0.61, y, v + 1.42, 0.18, e * 0.82, 0.16, Y));
      for (let i = 0; i < 8; i++) {
        defer(1, 24, () => {
          b(x, y + 0.14 + i * 0.096 * e, v + 1.47, 0.86, 0.068 * e, 0.098, cream);
          b(x + s * 0.67, y + 0.19 + i * 0.096 * e, v, 0.115, 0.068 * e, 1.24, cream);
        });
      }
    }
  }
  if (has("tudor") || has("bamboo")) {
    let poles = has("bamboo") ? 55 : 16;
    for (let i = 0; i <= poles; i++) defer(1, 12, () => b(w * (i / poles - 0.5), 0.12, z + 0.23, 0.17, e, 0.24, has("bamboo") ? T : K));
    for (let j = 0; j < 9; j++) defer(2, 12, () => b(0, e * j / 9, z + 0.31, w, 0.12, 0.2, has("bamboo") ? T : K));
  }
  if (g || has("glass") || has("wedge")) {
    const Z = z + (has("slab") ? 2.37 : 0.35);
    b(0, 0.34, Z, w * 0.69, e * 0.81, 0.37, G, "glass");
    for (let i = 0; i <= bays * 3; i++) defer(1, 12, () => b((i / (3 * bays) - 0.5) * w * 0.69, 0.35, Z + 0.21, 0.146, e * 0.815, 0.21, S));
    for (let i = 0; i <= F * 2; i++) defer(1, 12, () => b(0, 0.32 + e * 0.81 * i / (2 * F), Z + 0.21, w * 0.696, 0.164, 0.24, A));
  }
  if (!has("palace") && !has("brutal") && !has("bamboo") && !hip && !has("barrel") && !has("rotunda") && !has("towers")) hall(0, -t * 0.239, w * 0.61, t * 0.36, H + Math.min(5, H * 0.2), 0, shade(tone, 0.87), I, 0, "plain");
  for (let i = 0; i < bays; i++) {
    let x = (i + 0.5) * row - w / 2;
    for (let s of sides) defer(2, 24, () => {
      b(x + row * 0.43 * s, 0.26, z + 0.069, 0.25, e, 0.31, light);
      b(x + row * 0.43 * s, e - 0.41, z + 0.11, 0.41, 0.52, 0.43, light);
    });
    if (d > 1) for (let j = 0; j < 8; j++) defer(4, 12, () => b(x + row * ((j + 0.5) / 8 - 0.5), e - 0.31, z + 0.17, row * 0.083, 0.31, 0.38, light));
  }
  fill();
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
