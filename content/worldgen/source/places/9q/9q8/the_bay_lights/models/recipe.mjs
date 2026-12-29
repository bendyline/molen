export const site={
  "id": "the_bay_lights",
  "title": "The Bay Lights",
  "anchor": [
    -122.3779,
    37.7982
  ],
  "heading": 0,
  "description": "The Bay Lights. Static strands fitted to the existing west-span suspension profile along its north cable plane. Unlit daytime representation. Distant sleeves broaden to compensate for subpixel coverage. The existing bridge supports the individual strands, which can disappear at full-span scale.",
  "sources": [
    {
      "url": "https://qualla.com/a/the-bay-lights-wp",
      "date": "2026-12-28", "license": "Qualla. Geographic and descriptive facts only.",
      "facts": "Subject and story location -122.349, 37.819."
    },
    {
      "url": "https://en.wikipedia.org/w/index.php?oldid=1380707686",
      "date": "2026-12-28", "license": "Wikipedia contributors, CC BY-SA 4.0. Factual reference only.",
      "facts": "The Bay Lights identification and published description. All undocumented dimensions are estimates."
    },
    {
      "url": "https://tiles.maps.eox.at/wms?service=WMS&request=GetMap&version=1.1.1&layers=s2cloudless&styles=&format=image/jpeg&srs=EPSG:4326&width=320&height=320&bbox=-122.3532075,37.8156762,-122.3447925,37.8223238",
      "date": "2026-12-28", "license": "CC BY 4.0",
      "creator": "EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)",
      "facts": "North-up Sentinel-2 regional context only. Small features below resolution."
    },
    {
      "url": "https://www.openstreetmap.org/way/8921938",
      "date": "2026-12-28", "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Bridge alignment via c07 west span. Protomaps snapshot 2026-10-21 sequence 123645, element revision unavailable in vector tile."
    },
    {
      "url": "https://illuminate.org/projects/thebaylights/",
      "date": "2026-12-28", "license": "Public installation facts only",
      "facts": "Paired LED strands on both sides of northern cable plane."
    }
  ],
  "estimates": [
    "Match existing Molen c07 west span anchor, profile and hanger spacing.",
    "Interpret the principal silhouette and colour breaks from the open references. Infer obscured sides by symmetry and distribute smaller fittings evenly. Unmeasured dimensions and colour matches are estimates."
  ],
  "orientationPolicy": "approximate-visualization",
  "elevation": 0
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
  const b = (x, y, z, w, h, t, c, s = "wall") => abox(out, s, [x - w / 2, y, z - t / 2], [x + w / 2, y + h, z + t / 2], c);
  const f = (x, y, z, u, v, w, a, h, c, s = "steel") => beam(out, s, [x, y, z], [u, v, w], a, h, c);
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
  const hall = (x, z, w, t, e, levels = 2, c = B, top = I, rise = Math.min(2.9, 0.25 * Math.min(w, t)), opt = "") => {
    const metal = opt.includes("metal"), hip = opt.includes("hip"), plain = opt.includes("plain"), gable = !hip && rise > 0;
    const off = rise ? 0.28 : 0.12, axis = w >= t, W0 = axis ? w : t, T0 = axis ? t : w;
    const slot = opt.includes("stone") ? "stone" : metal ? "steel" : "wall", edge = shade(c, 1.25);
    b(x, -0.28, z, w, e + 0.28, t, c, slot);
    if (!rise) b(x, e - 0.029, z, w + 0.3, 0.32, t + 0.3, top, "roof");
    else roof(out, x, e - 0.068, z, w, t, rise, top, hip ? Math.min(W0 * 0.41, T0 * 0.42) : 0, axis);
    const wide = axis ? x : z;
    const slope = (u, y, v, u1, y1, v1, a, h, c2, slot2 = "roof") => axis ? f(x + u, y, z + v, x + u1, y1, z + v1, a, h, c2, slot2) : f(x + v, y, z + u, x + v1, y1, z + u1, a, h, c2, slot2);
    defer(0, 24, () => {
      b(x, -0.26, z, w + 0.264, 0.73, t + 0.264, S, "base");
      b(x, e - 0.24, z, w + 0.21, 0.21, t + 0.21, edge, "steel");
    });
    const cw = levels > 0 ? Math.min(4.2, e / levels) : 2.9;
    for (let side = 0; side < 2; side++) {
      let dir = side === 0, width = dir ? w : t, dep = dir ? t : w;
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
        let t = (i + 1) / 5.25, r0 = r * (1 + (a - 1) * t) + 0.065;
        defer(2, 4 * n2, () => l(x, z, [[h * t, r0], [h * t + 0.11, r0]], I, "steel", n2));
      }
      defer(1, 12, () => b(x, -0.36, z, r * 2.28, h * 0.13, r * 2.28, S, "base"));
      if (d === 3) for (let j = 1; j < h / 0.48; j++) {
        let y = j * 0.48, r0 = r * (1 + (a - 1) * y / h) + 0.026;
        defer(6, 68, () => l(x, z, [[y, r0], [y + 0.033, r0]], shade(c, 0.78), "wall", 17));
      }
    }
  };
  const kiln = (x, z, h, w, c = I) => {
    const r = w * 0.694;
    l(x, z, [[h - 0.34, r], [h + w * 0.35, r * 0.24], [h + w * 0.45, r * 0.25]], c, "roof", 4, Math.PI / 4);
    l(x, z, [[h + w * 0.43, r * 0.33], [h + w * 0.49, r * 0.33], [h + w * 0.62, 0.063]], c, "roof", 4, Math.PI / 4);
    if (d) for (let s of sides) {
      defer(1, 24, () => {
        b(x + 0.13 * w * s, h + w * 0.32, z, 0.16, w * 0.154, w * 0.31, W);
        b(x, h + w * 0.32, z + 0.13 * w * s, w * 0.31, w * 0.154, 0.16, W);
      });
      if (d > 1) for (let i = 1; i <= 6; i++) {
        let u = i / 7, y = h + w * 0.35 * u - 0.34 + 0.34 * u, q = w * (0.49 - 0.37 * u);
        defer(4, 24, () => {
          b(x + q * s, y, z, 0.17, 0.12, q * 2, A);
          b(x, y, z + q * s, q * 2, 0.12, 0.17, A);
        });
      }
    }
  };
  const battlements = (x, z, w, t, y, c) => {
    for (let s of sides) {
      b(x, y - 0.26, z + s * (t * 0.5 - 0.15), w, 0.81, 0.57, c, "stone");
      b(x + s * (w * 0.5 - 0.16), y - 0.25, z, 0.57, 0.815, t, c, "stone");
      for (let i = 0; i <= w / 1.71; i++) defer(0, 12, () => b(x - w * 0.5 + 0.35 + i * 1.64, y + 0.51, z + s * (t * 0.5 - 0.15), 0.89, 0.72, 0.63, c, "stone"));
      for (let i = 1; i < t / 1.61 - 0.3; i++) defer(0, 12, () => b(x + s * (w * 0.5 - 0.15), y + 0.51, z - t * 0.5 + i * 1.61, 0.63, 0.72, 0.87, c, "stone"));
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
      let a = tau * i / cols + (F ? Math.PI / F : 0), w = F ? tau / F : 1;
      const j = i * F / cols % 1;
      const r = (F ? R2(y) * cos(w / 2) / cos((j - 0.5) * w) : R2(y)) + dep;
      return [r * cos(a), y, r * sin(a)];
    };
    const emit = (a, b2, c, d2, C2) => quad4(out, material, a, b2, c, d2, C2);
    const rise = height / rows, thick = Math.min(0.057, 0.12 * rise), gap = Math.min(0.018, 0.027 * rise);
    for (let k = 0; k < rows; k++) {
      let low = y0 + k * rise + gap, high = low + rise - gap * 2;
      let tone = palette((low + high) / 2);
      for (let j = 0; j < cols; j++) {
        let u = j + (F ? 0 : k % 2 * 0.5) + 0.012, v = u + 0.976;
        let outY = thick * (0.95 + 0.12 * cos(j * 1.83 + k * 17)), inner = -thick - 0.042;
        let A2 = point(u, low, outY), B2 = point(v, low, outY), C2 = point(v, high, outY), D = point(u, high, outY);
        let E = point(u, low, inner), F0 = point(v, low, inner), G2 = point(v, high, inner), I2 = point(u, high, inner);
        const c = tone.map((t) => t * (0.956 + 0.038 * sin(k * 68 + j * 5.85)));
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
      let a = tau * k / count2, t = tau * (k + 1) / count2;
      f(x + r * cos(a), y + r * sin(a), z, x + r * cos(t), y + r * sin(t), z, 0.3, r * 0.17, Y);
      if (d) f(x + 0.94 * r * cos(a), y + 0.94 * r * sin(a), z, x, y, z, 0.21, r * 0.96 * tau / count2, K);
    }
    for (let a of [0.53, 2.19]) f(x, y, z + 0.2, x + r * 0.81 * cos(a), y + r * 0.81 * sin(a), z + 0.2, 0.11, r * 0.086, W);
    if (d) for (let i = 0; i < 12; i++) {
      let a = tau * i / 12;
      f(x + r * 0.68 * cos(a), y + r * 0.68 * sin(a), z + 0.14, x + r * 0.87 * cos(a), y + r * 0.87 * sin(a), z + 0.14, 0.076, r * 0.08, W);
    }
  };
  const mkR = [6, 12, 24, 45][d];
  function worn(x, z, y, rx, rz, H, c, t = 0, rough = 0.11, tip = 0.37) {
    const m = [5, 9, 19, 38][d], q = [4, 7, 16, 38][d];
    let last;
    for (let i = 0; i <= q; i++) {
      let u = i / q, s = 1.02 - 0.21 * u - (0.8 - tip) * Math.max(0, (u - 0.71) / 0.29) ** 1.6;
      let row = Array.from({ length: m }, (_, j) => {
        let a = j * tau / m, f2 = s * (1 + rough * (0.41 * sin(5 * a + z) + 0.56 * sin(3 * a + x) + 0.44 * sin(2 * a + 3.45 * u) + 0.12 * sin(a * 13 + x * 55 + u * 17)));
        let X = rx * f2 * cos(a) + rx * 0.097 * sin(3 * u + x), Z = rz * f2 * sin(a) + rz * 0.064 * sin(x + u * 4);
        return [x + X * cos(t) - Z * sin(t), y + H * (u + 0.036 * cos(a * 2 + z + 0.8) * u + 0.027 * sin(a + x) * u), z + X * sin(t) + Z * cos(t)];
      });
      for (let j = 0; j < m; j++) {
        let k = (j + 1) % m, tone = shade(c, 0.91 + 0.077 * sin(x + i * 32 + j * 519) + 0.08 * u);
        if (i) {
          tri(out, "stone", last[j], row[j], row[k], tone);
          tri(out, "stone", last[j], row[k], last[k], tone);
        }
        if (i === q) tri(out, "stone", row[k], row[j], [x, y + H * 1.034, z], tone);
        if (!i) tri(out, "stone", row[j], row[k], [x, y, z], tone);
      }
      last = row;
    }
  }
  function arch(x, y, z, r, h, c, w = 0.13) {
    let m = [5, 11, 21, 38][d], q = (j) => [x + r * cos(j * Math.PI / m), y + h * sin(j * Math.PI / m), z];
    for (let j = 0; j < m; j++) defer(1, 12, () => f(...q(j), ...q(j + 1), w, w * 1.21, shade(c, 1 + 0.08 * sin(j))));
  }
  function rib(x, y, z, r, thick, c, m = n) {
    let q = (j) => [x + r * cos(j * tau / m), y, z + r * sin(j * tau / m)];
    for (let j = 0; j < m; j++) defer(1, 12, () => f(...q(j), ...q(j + 1), thick, thick, c));
  }
  function trace(x, z, pts, w, c, slot = "steel") {
    for (let i = 1; i < pts.length; i++) f(x + pts[i - 1][0], pts[i - 1][1], z, x + pts[i][0], pts[i][1], z, w, w, c, slot);
  }
  function plate(x, y, z, w, h, c, ink = gilt) {
    b(x, y, z, w, h, 0.05, c, "steel");
    for (let k = 0; k < 14; k++) for (let i = 0; i < (k % 4 === 0 ? 6 : 8); i++) defer(3, 12, () => b(x + w * (i - 3.5) * 0.11, y + h * (0.084 + 0.064 * k), z + 0.027, w * (0.097 + 0.015 * sin(i * 8 + k)), 0.016 * h, 0.018, ink));
  }
  function bronze(x, y, z, h, c = oxide, style = "", pose = {}, lite = false) {
    person(x, y, z, h, c, style, pose, lite);
    let h0 = y + h * (style.includes("seat") ? 0.761 : 0.931);
    for (let k of sides) {
      defer(1, 164, () => {
        ball(x + k * 0.057 * h, h0 - 0.019 * h, z, h * 0.011, 0.027 * h, 0.014 * h, c, 6);
        ball(x + k * 0.024 * h, h0, z + 0.062 * h, h * 0.013, h * 6e-3, h * 0.012, I, 6);
      });
      for (let j = 0; j < 16; j++) defer(3, 72, () => {
        let a = (j + 0.5) * tau / 32;
        let p = (v, r) => [x + k * r * h * cos(a), h0 + v * h, z + 0.93 * r * h * sin(a) - 0.01 * h, h * 6e-3];
        tube([p(0.073, 0.024), p(0.046, 0.064), p(9e-3, 0.07), p(3e-3, 0.068)], shade(c, 0.93 + 0.109 * sin(j)), 8);
      });
    }
    defer(0, 12, () => b(x, h0 - 0.053 * h, z + 0.064 * h, 0.053 * h, 6e-3 * h, 7e-3 * h, shade(c, 0.44)));
  }
  const pat = C("46635b"), oxide = C("705349"), dark = C("374040"), gilt = C("d8a345"), iron = C("474649"), clay = C("ae7e62");
  const footing = (x, z, w, t, H, c = A) => {
    b(x, -0.22, z, w, 0.34 + H * 0.062, t, c, "stone");
    b(x, H * 0.047, z, w * 0.89, H * 0.129, t * 0.89, shade(c, 0.89), "stone");
    b(x, 0.142 * H, z, w * 0.735, H * 0.807, t * 0.735, c, "stone");
    b(x, 0.87 * H, z, w * 0.84, H * 0.098, t * 0.84, shade(c, 0.93), "stone");
    b(x, 0.945 * H, z, w * 0.92, H * 0.055, t * 0.92, c, "stone");
    for (let s of sides) {
      defer(0, 12, () => b(x, H * 0.341, z + s * t * 0.369, w * 0.49, H * 0.352, t * 0.032, shade(c, 0.62), "steel"));
      for (let t1 of sides) defer(2, 12, () => b(x + s * w * 0.353, H * 0.17, z + t1 * t * 0.353, w * 0.067, H * 0.715, t * 0.067, shade(c, 1.16)));
      for (let j = 1; j <= 10; j++) defer(5, 12, () => b(x, H * (0.353 + j * 0.03), z + s * t * 0.386, w * (j % 3 ? 0.34 : 0.21), 0.012 * H, t * 6e-3, shade(c, 1.092)));
    }
  };
  const tube = (path, c, m = [4, 8, 14, 24][d], slot = "steel") => {
    let norm = (a) => {
      let r = Math.hypot(...a) || 1;
      return a.map((x) => x / r);
    };
    let cross = (a, b2) => [a[1] * b2[2] - a[2] * b2[1], a[2] * b2[0] - a[0] * b2[2], a[0] * b2[1] - a[1] * b2[0]];
    let prev, front;
    for (let i = 0; i < path.length; i++) {
      let p = path[i], q = path[Math.min(path.length - 1, i + 1)], r = path[Math.max(i - 1, 0)], v = norm([q[0] - r[0], q[1] - r[1], q[2] - r[2]]);
      let a = norm(cross(v, front || (Math.abs(v[2]) > 0.92 ? [0, 1, 0] : [0, 0, 1]))), u = norm(cross(a, v));
      front = u;
      let row = Array.from({ length: m }, (_, j) => [0, 1, 2].map((k) => p[k] + p[3] * cos(tau * j / m) * a[k] + (p[4] || p[3]) * sin(tau * j / m) * u[k]));
      if (prev) for (let j = 0; j < m; j++) {
        let k = (j + 1) % m;
        tri(out, slot, prev[j], row[j], row[k], c);
        tri(out, slot, prev[j], row[k], prev[k], c);
      }
      if (!i || i === path.length - 1) for (let j = 1; j < m - 1; j++) tri(out, slot, ...i ? [row[0], row[j + 1], row[j]] : [row[0], row[j], row[j + 1]], c);
      prev = row;
    }
  };
  const ball = (x, y, z, w, h, t, c, m = [5, 9, 17, 32][d]) => {
    let v = Math.max(3, Math.ceil(m * 0.61));
    l(x, z, Array.from({ length: v + 1 }, (_, i) => {
      let a = (i / v - 0.5) * 3.04;
      return [y + h * sin(a), w * cos(a), t * cos(a)];
    }), c, "stone", m);
  };
  const person = (x, y, z, h, c = pat, style = "", pose = {}, lite = false) => {
    let k = style.includes("cloak"), sit = style.includes("seat"), step = style.includes("step"), dress = style.includes("dress"), coat = dress || k;
    let m = lite ? [3, 5, 8, 12][d] : [4, 7, 14, 25][d], height = (t) => y + h * (t - (sit && t > 0.44 ? 0.17 : 0));
    let put = (p, tone = c) => tube(p.map(([u, v, w, r, q = r]) => [x + h * u, y + h * v, z + h * w, r * h, q * h]), tone, m);
    let torso = [[0.458, 0.081, 0.069], [0.52, 0.108, 0.077], [0.609, 0.088, 0.061], [0.706, 0.135, 0.088], [0.773, 0.141, 0.07], [0.8, 0.062, 0.045]];
    if (k || dress) torso = [[dress ? 0.014 : 0.16, 0.171, 0.121], [0.39, 0.139, 0.102], [0.59, 0.11, 0.087], [0.75, 0.156, 0.087], [0.81, 0.058, 0.055]];
    let body = torso.filter((_, i) => d || i !== 2).map(([Y2, r, q]) => [height(Y2), h * r, h * q]);
    l(x, z, body, c, "steel", m + 1);
    let top = height(0.93);
    l(x, z, [[height(0.78), h * 0.049, h * 0.041], [height(0.841), h * 0.04, h * 0.035], [height(0.873), h * 0.053, h * 0.061], [top, h * 0.064, h * 0.072], [height(0.985), h * 0.047, h * 0.057], [height(1), h * 0.017, h * 0.027]], shade(c, 1.06), "steel", m + 1);
    defer(0, m * 10, () => l(x, z - 8e-3 * h, [[top, h * 0.069, h * 0.071], [top + 0.056 * h, h * 0.061, h * 0.066], [top + 0.083 * h, h * 0.014, h * 0.027]], shade(c, 0.81), "steel", m));
    defer(0, 12, () => b(x, top - 0.039 * h, z + 0.065 * h, 0.022 * h, 0.04 * h, 0.019 * h, shade(c, 1.1)));
    for (let s of sides) {
      let off = s * 0.076, dx = s * (step ? 0.14 : 0.071), dz = s * (step ? 0.157 : 0.023);
      let elbow = pose[s]?.[0] || [s * 0.17, 0.57, 0.038], hand = pose[s]?.[1] || (sit ? [s * 0.123, 0.5, 0.183] : [s * 0.121, 0.466, 0.091]);
      if (pose[s]?.[2]) {
        dx = pose[s][2][0];
        dz = pose[s][2][1];
      }
      if (!coat) {
        let a = sit ? [off, 0.28, 0.222] : [dx, 0.26, 0.023 + dz * 0.5], foot = sit ? [off, 0.045, 0.24] : [dx, 0.043, dz];
        put([[off, sit ? 0.33 : 0.51, 0, 0.061], [...a, 0.043], [...foot, 0.028]]);
        defer(0, 12, () => b(x + foot[0] * h, y, z + (foot[2] + 0.031) * h, 0.063 * h, 0.052 * h, 0.129 * h, c));
      }
      let arm = [[s * 0.113, 0.75 - (sit ? 0.17 : 0), 0, k ? 0.064 : 0.042], [...elbow, k ? 0.043 : 0.032], [...hand, 0.022]];
      if (d > 1 && !lite) {
        let [a1, a2, a3] = arm, mid = (u, v, w) => u.map((a, j) => j === 3 ? w : (a + v[j]) / 2);
        arm = [a1, mid(a1, a2, 0.041), a2, mid(a2, a3, 0.033), a3];
      }
      put(arm);
      defer(0, Math.ceil(m * 0.62) * m * 2 + 4 * m, () => ball(x + h * hand[0], y + h * hand[1], z + h * hand[2], h * 0.026, h * 0.038, h * 0.027, c, m));
      defer(2, 12, () => b(x + s * h * 0.029, top, z + 0.065 * h, h * 0.025, h * 9e-3, h * 9e-3, shade(c, 0.49)));
      for (let j = 0; j < 4; j++) defer(3, 12, () => b(x + h * (hand[0] + s * 4e-3 * j), y + h * (hand[1] - 0.023), z + h * (hand[2] + 7e-3 * j), 6e-3 * h, 0.039 * h, 6e-3 * h, c));
      if (coat) for (let j = 0; j < 12; j++) defer(2, 12, () => {
        let a = (j + 0.5) * tau / 24;
        f(x + s * 0.105 * h * sin(a), height(0.611), z + 0.084 * h * cos(a), x + s * 0.172 * h * sin(a), height(torso[0][0]), z + 0.12 * h * cos(a), h * 0.011, h * 0.018, shade(c, 1.09));
      });
    }
  };
  const basin = (x, z, R2, H, c = A, N = n) => {
    l(x, z, [[-0.26, R2], [0.21 * H, R2], [0.26 * H, 0.91 * R2], [0.87 * H, 0.971 * R2], [H, R2]], c, "stone", N);
    l(x, z, [[0.93 * H, R2 * 0.872], [H + 0.034, R2 * 0.879]], C("628d8c"), "glass", N);
    for (let i = 0; i < N; i++) defer(1, 12, () => {
      let pt = (k) => [x + 0.943 * R2 * cos(tau * k / N), H + 0.085, z + 0.943 * R2 * sin(tau * k / N)];
      f(...pt(i), ...pt(i + 1), 0.115 * R2, 0.18, shade(c, 0.91 + 0.07 * sin(i)));
    });
  };
  const vault = (x, z, w, t, h, c = P, top = S, m = 8, pillars = false) => {
    let k = [5, 10, 26, 50][d];
    if (pillars) {
      for (let i = 0; i < m; i++) {
        let a = tau * i / m, X = x + 0.429 * w * cos(a), Z = z + 0.429 * t * sin(a);
        course(X, Z, h, 0.047 * w, 0.036 * w, c, d ? 8 : 4);
        defer(1, 24, () => {
          b(X, h * 0.804, Z, 0.135 * w, 0.077 * h, 0.116 * w, c);
          b(X, 0.17, Z, 0.122 * w, 0.123 * h, 0.122 * w, c);
        });
        let path = (j) => [x + 0.429 * w * ((1 - j / 9) * cos(a) + j / 9 * cos(a + tau / m)), h * (0.68 + 0.216 * sin(j / 18 * tau)), z + 0.429 * t * ((1 - j / 9) * sin(a) + j / 9 * sin(a + tau / m))];
        for (let j = 0; j < 9; j++) defer(0, 12, () => f(...path(j), ...path(j + 1), w * 0.068, h * 0.118, c));
      }
    } else {
      l(x, z, [[-0.45, w * 0.5, t * 0.5], [h, w * 0.5, t * 0.5]], c, "wall", m, Math.PI / m);
      for (let j = 0; j < m; j++) {
        let a = tau * j / m, X = x + 0.495 * w * cos(Math.PI / m) * cos(a), Z = z + 0.495 * t * cos(Math.PI / m) * sin(a);
        let q = 0.183 * w;
        f(X + sin(a) * q * 0.5, 0.49 * h, Z - cos(a) * q * 0.5, X - sin(a) * q * 0.5, 0.49 * h, Z + cos(a) * q * 0.5, 0.37, 0.386 * h, G);
        for (let p of sides) defer(1, 12, () => b(X + p * sin(a) * q * 0.55, 0.28 * h, Z - p * cos(a) * q * 0.55, 0.25, 0.403 * h, 0.27, W));
        for (let i = 0; i < 9; i++) defer(2, 12, () => {
          let u = i / 8 - 0.5;
          b(X + sin(a) * q * u + 0.21 * cos(a), 0.29 * h, Z - cos(a) * q * u + 0.21 * sin(a), 0.068, h * 0.397, 0.07, I);
        });
      }
    }
    l(x, z, [[h * 0.926, 0.526 * w, 0.526 * t], [h, 0.55 * w, 0.55 * t], [h + 0.19, 0.496 * w, 0.496 * t]], c, "roof", m);
    let R2 = 0.413 * w;
    l(x, z, Array.from({ length: k + 1 }, (_, j) => [h + 0.14 + 0.858 * R2 * sin(1.496 * j / k), R2 * cos(1.496 * j / k), 0.413 * t * cos(1.496 * j / k)]), top, "roof", d ? n : 9);
    b(x, h + 0.81 * R2, z, 0.15, 1.6, 0.15, Y);
    for (let j = 0; j < 16; j++) for (let i = 0; i < k; i++) defer(3, 12, () => {
      let p = (u) => [x + R2 * cos(1.496 * u / k) * cos(j * tau / 16), h + 0.17 + 0.858 * R2 * sin(1.496 * u / k), z + 0.413 * t * cos(1.496 * u / k) * sin(j * tau / 16)];
      f(...p(i), ...p(i + 1), 0.104, 0.117, shade(top, 1.24));
    });
  };
  const lamps = [[-922.924, 52.978, 1078.189, 54.977], [-911.11, 53.615, 1064.228, 57.202], [-899.297, 54.252, 1050.267, 59.805], [-887.484, 54.889, 1036.307, 62.785], [-875.671, 55.526, 1022.346, 66.143], [-863.857, 56.163, 1008.386, 69.879], [-852.044, 56.8, 994.425, 73.993], [-840.231, 57.437, 980.465, 78.485], [-828.418, 58.074, 966.504, 83.355], [-816.604, 58.7, 952.543, 88.603], [-804.791, 59.303, 938.583, 94.228], [-792.978, 59.906, 924.622, 100.232], [-781.165, 60.509, 910.662, 106.613], [-769.351, 61.112, 896.701, 113.372], [-757.538, 61.714, 882.74, 120.509], [-745.725, 62.317, 868.78, 128.024], [-733.912, 62.92, 854.819, 135.917], [-722.098, 63.523, 840.859, 144.188], [-710.285, 64.125, 826.898, 152.837], [-698.472, 64.679, 812.937, 153.238], [-686.659, 65.188, 798.977, 146.309], [-674.845, 65.697, 785.016, 139.76], [-663.032, 66.206, 771.056, 133.592], [-651.219, 66.715, 757.095, 127.805], [-639.406, 67.225, 743.134, 122.398], [-627.593, 67.734, 729.174, 117.372], [-615.779, 68.243, 715.213, 112.726], [-603.966, 68.752, 701.253, 108.461], [-592.153, 69.261, 687.292, 104.577], [-580.34, 69.705, 673.331, 101.073], [-568.526, 70.141, 659.371, 97.95], [-556.713, 70.577, 645.41, 95.208], [-544.9, 71.014, 631.45, 92.846], [-533.087, 71.45, 617.489, 90.864], [-521.273, 71.887, 603.528, 89.264], [-509.46, 72.323, 589.568, 88.043], [-497.647, 72.76, 575.607, 87.204], [-485.834, 73.196, 561.647, 86.745], [-474.02, 73.583, 547.686, 86.666], [-462.207, 73.843, 533.726, 86.969], [-450.394, 74.102, 519.765, 87.652], [-438.581, 74.362, 505.804, 88.715], [-426.767, 74.622, 491.844, 90.159], [-414.954, 74.882, 477.883, 91.984], [-403.141, 75.141, 463.923, 94.189], [-391.328, 75.401, 449.962, 96.775], [-379.514, 75.661, 436.001, 99.741], [-367.701, 75.921, 422.041, 103.088], [-355.888, 76.106, 408.08, 106.816], [-344.075, 76.252, 394.12, 110.924], [-332.261, 76.398, 380.159, 115.413], [-320.448, 76.543, 366.198, 120.282], [-308.635, 76.689, 352.238, 125.532], [-296.822, 76.835, 338.277, 131.163], [-285.008, 76.981, 324.317, 137.174], [-273.195, 77.127, 310.356, 143.566], [-261.382, 77.273, 296.395, 150.338], [-237.755, 77.492, 268.474, 149.071], [-225.942, 77.569, 254.514, 141.936], [-214.129, 77.646, 240.553, 135.179], [-202.316, 77.723, 226.592, 128.801], [-190.502, 77.801, 212.632, 122.803], [-178.689, 77.878, 198.671, 117.183], [-166.876, 77.955, 184.711, 111.942], [-155.063, 78.032, 170.75, 107.08], [-143.249, 78.109, 156.789, 102.597], [-131.436, 78.187, 142.829, 98.493], [-119.623, 78.223, 128.868, 94.768], [-107.81, 78.243, 114.908, 91.422], [-95.996, 78.262, 100.947, 88.455], [-84.183, 78.281, 86.987, 85.866], [-72.37, 78.301, 73.026, 83.657], [-60.557, 78.32, 59.065, 81.827], [-48.743, 78.339, 45.105, 80.375], [-36.93, 78.359, 31.144, 79.303], [22.136, 78.387, -38.659, 79.046], [33.949, 78.378, -52.619, 79.996], [45.762, 78.368, -66.58, 81.326], [57.576, 78.358, -80.541, 83.036], [69.389, 78.349, -94.501, 85.126], [81.202, 78.339, -108.462, 87.596], [93.015, 78.329, -122.422, 90.446], [104.829, 78.319, -136.383, 93.676], [116.642, 78.308, -150.344, 97.286], [128.455, 78.241, -164.304, 101.276], [140.268, 78.173, -178.265, 105.646], [152.082, 78.106, -192.225, 110.396], [163.895, 78.039, -206.186, 115.526], [175.708, 77.971, -220.147, 121.036], [187.521, 77.904, -234.107, 126.926], [199.335, 77.836, -248.068, 133.196], [211.148, 77.769, -262.028, 139.846], [222.961, 77.702, -275.989, 146.876], [234.774, 77.634, -289.95, 154.286], [246.588, 77.504, -303.91, 152.449], [258.401, 77.337, -317.871, 145.567], [270.214, 77.171, -331.831, 139.065], [282.027, 77.005, -345.792, 132.943], [293.841, 76.839, -359.752, 127.201], [305.654, 76.672, -373.713, 121.839], [317.467, 76.506, -387.674, 116.858], [329.28, 76.34, -401.634, 112.256], [341.094, 76.174, -415.595, 108.034], [352.907, 76.006, -429.555, 104.192], [364.72, 75.746, -443.516, 100.731], [376.533, 75.486, -457.477, 97.649], [388.347, 75.227, -471.437, 94.948], [400.16, 74.967, -485.398, 92.626], [411.973, 74.707, -499.358, 90.685], [423.786, 74.447, -513.319, 89.124], [435.6, 74.187, -527.28, 87.943], [447.413, 73.928, -541.24, 87.141], [459.226, 73.668, -555.201, 86.72], [471.039, 73.323, -569.161, 86.679], [482.853, 72.845, -583.122, 87.018], [494.666, 72.367, -597.083, 87.737], [506.479, 71.889, -611.043, 88.836], [518.292, 71.411, -625.004, 90.316], [530.106, 70.933, -638.964, 92.175], [541.919, 70.455, -652.925, 94.414], [553.732, 69.977, -666.886, 97.033], [565.545, 69.499, -680.846, 100.033], [577.359, 69.021, -694.807, 103.412], [589.172, 68.471, -708.767, 107.172], [600.985, 67.899, -722.728, 111.311], [612.798, 67.328, -736.689, 115.831], [624.611, 66.756, -750.649, 120.731], [636.425, 66.185, -764.61, 126.01], [648.238, 65.613, -778.57, 131.67], [660.051, 65.042, -792.531, 137.71], [671.864, 64.47, -806.491, 144.13], [683.678, 63.899, -820.452, 150.93], [707.304, 62.328, -848.373, 146.245], [719.117, 61.383, -862.334, 137.23], [730.931, 60.438, -876.294, 128.612], [742.744, 59.493, -890.255, 120.393], [754.557, 58.547, -904.216, 112.57], [766.37, 57.602, -918.176, 105.146], [778.184, 56.657, -932.137, 98.119], [789.997, 55.712, -946.097, 91.49], [801.81, 54.767, -960.058, 85.258], [813.623, 53.803, -974.019, 79.424], [825.437, 52.814, -987.979, 73.988], [837.25, 51.825, -1001.94, 68.95], [849.063, 50.836, -1015.9, 64.309], [860.876, 49.847, -1029.861, 60.066], [872.69, 48.858, -1043.822, 56.22], [884.503, 47.869, -1057.782, 52.773], [896.316, 46.88, -1071.743, 49.723], [908.129, 45.891, -1085.703, 47.07]];
  for (let i = 0; i < lamps.length; i++) {
    let [x, y, z, H] = lamps[i];
    if (!d) {
      let p = [x - 0.49, y, z], q = [x + 0.49, y, z], r = [x, H, z - 0.49], s = [x, H, z + 0.49];
      for (let pts of [[p, q, r], [q, p, s], [r, q, s], [p, r, s]]) tri(out, "steel", ...pts, W);
    } else for (let k of sides) {
      let X = x + k * 0.105, Z = z + k * 0.089;
      let width=[0,.37,.172,.085][d]; b(X, y, Z, width, H - y, width, I, "steel");
      let m = Math.ceil((H - y) / 0.314);
      for (let j = 0; j < m; j++) defer(1 + j % 5, 12, () => b(X, y + j * (H - y) / m, Z, 0.113, 0.071, 0.113, W, "steel"));
    }
  }
  fill();
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
