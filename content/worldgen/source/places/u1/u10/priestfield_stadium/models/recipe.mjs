export const site={
  "id": "priestfield_stadium",
  "title": "Priestfield Stadium",
  "anchor": [
    0.560747,
    51.3842206
  ],
  "heading": 25,
  "description": "Blue seated terraces, brick cladding and high narrow floodlight towers at Priestfield.",
  "sources": [
    {
      "url": "https://qualla.com/a/priestfield-stadium-wp",
      "license": "Qualla. Geographic and descriptive facts only.",
      "facts": "Subject and story location 0.5608333333333333, 51.384166666666665."
    },
    {
      "url": "https://en.wikipedia.org/w/index.php?oldid=1386960546",
      "license": "Wikipedia contributors, CC BY-SA 4.0. Factual reference only.",
      "facts": "Priestfield Stadium identification and published description. All undocumented dimensions are estimates."
    },
    {
      "url": "https://commons.wikimedia.org/wiki/File:Visitors_entrance,_Priestfield_Stadium_-_geograph.org.uk_-_1146647.jpg",
      "license": "CC BY-SA 2.0",
      "creator": "Nigel Chadwick",
      "facts": "Blue seated terraces, brick cladding and high narrow floodlight towers at Priestfield. Approximate exterior interpretation, including inferred details."
    },
    {
      "url": "https://tiles.maps.eox.at/wms?service=WMS&request=GetMap&version=1.1.1&layers=s2cloudless&styles=&format=image/jpeg&srs=EPSG:4326&width=322&height=322&bbox=0.5389547,51.3705123,0.5827119,51.397821",
      "license": "CC BY 4.0",
      "creator": "EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)",
      "facts": "Blue seated terraces, brick cladding and high narrow floodlight towers at Priestfield. Approximate exterior interpretation, including inferred details."
    },
    {
      "url": "https://www.openstreetmap.org/way/92142421",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Mapped field or venue control point. Protomaps snapshot 2026-10-21 sequence 123645, element revision unavailable in vector tile."
    }
  ],
  "estimates": [
    "Local centre -6 m east and 6 m north of the story point. Geometry follows the estimated scale of the field and spectator facilities.",
    "Interpret the principal silhouette and colour breaks from the open references. Infer obscured sides by symmetry and distribute smaller fittings evenly. Unmeasured dimensions and colour matches are estimates."
  ],
  "orientationPolicy": "approximate-visualization"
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
  const l = (x, z, rows2, c, s = "stone", n2 = [8, 12, 20, 32][d], rot = 0) => lathe(out, s, [x, z], rows2.map(([y, r, q = r]) => [y, r, q]), n2, c, { capBottom: true, rotation: rot });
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
    const wide2 = axis ? x : z;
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
            let rows2 = Math.ceil(T0 / (metal ? 1.91 : 0.75));
            for (let i = 1; i < rows2; i++) {
              let u = i / rows2, v = (T0 * 0.5 + 0.29) * (1 - u) + 0.078 * u, y = e + 0.119 + (rise - 0.17) * u, r = W0 * 0.5 + 0.27 - (hip ? Math.min(W0 * 0.41, T0 * 0.42) * u : 0);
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
    const rows2 = Math.min(maxRows, Math.floor(Math.sqrt(target * height / (6 * run))));
    if (rows2 < 2) return;
    let cols = Math.min(Math.floor(target / 12 / rows2), maxCols);
    if (F) cols = F * Math.floor(cols / F);
    if (cols < rf) return;
    const point = (i, y, dep) => {
      let a = tau * i / cols + (F ? Math.PI / F : 0), w = F ? tau / F : 1;
      const j = i * F / cols % 1;
      const r = (F ? R2(y) * cos(w / 2) / cos((j - 0.5) * w) : R2(y)) + dep;
      return [r * cos(a), y, r * sin(a)];
    };
    const emit = (a, b2, c, d2, C2) => quad4(out, material, a, b2, c, d2, C2);
    const rise = height / rows2, thick = Math.min(0.057, 0.12 * rise), gap = Math.min(0.018, 0.027 * rise);
    for (let k = 0; k < rows2; k++) {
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
  const len = 104, wide = 66, H = 14, rows = 23, cover = 3, seat = C("385e91"), kind = "ball";
  const track = kind === "track", us = kind === "us", gaelic = kind === "gaa", wall = kind === "tank", canopy = kind === "tent";
  const grass = C("527744"), paint = C("e7ebdf"), back = wall ? B : A, nrows = [2, 6, Math.min(rows, 14), rows][d], depth = rows * 0.812;
  const Z = wide / 2 + (track ? 19 : 5), X = len / 2 + (track ? 33 : 5);
  b(0, -0.62, 0, len + 9, 0.68, wide + 8, grass, "base");
  for (let s of sides) {
    defer(0, 24, () => {
      b(s * (len * 0.5 - 0.12), 0.063, 0, 0.22, 0.035, wide, paint);
      b(0, 0.062, s * wide * 0.5, len, 0.04, 0.22, paint);
    });
    if (us || gaelic) {
      b(s * len * 0.5, 0.14, 0, 0.15, 3.18, 0.19, Y);
      b(s * len * 0.5, 3.31, 0, 0.16, 0.19, 5.71, Y);
      for (let t of sides) b(s * len * 0.5, gaelic ? 0.08 : 3.35, 2.82 * t, 0.17, 8.16, 0.17, Y);
    } else for (let t of sides) defer(1, 12, () => b(s * len * 0.5, 0.07, t * 3.6, 0.13, 2.48, 0.14, paint));
    if (!us && !gaelic) {
      defer(1, 12, () => b(s * len * 0.5, 2.49, 0, 0.174, 0.14, 7.43, paint));
      for (let k of [5.48, 16.47]) defer(2, 36, () => {
        b(s * (len * 0.5 - k), 0.07, 0, 0.186, 0.036, 2 * k + 7.15, paint);
        for (let t of sides) b(s * (len - k) * 0.5, 0.07, t * (k + 3.59), k, 0.04, 0.17, paint);
      });
    }
  }
  if (track) {
    let russ = () => C("9b5348");
    for (let s of sides) {
      b(0, -0.29, 39 * s, 87, 0.45, 9.8, russ(), "base");
      let k = [5, 11, 18, 37][d];
      for (let i = 0; i < k; i++) {
        let u = (i / k - 0.5) * Math.PI, v = u + Math.PI / k;
        f(s * (43 + 39 * cos(u)), -0.093, 39 * sin(u), s * (43 + 39 * cos(v)), -0.093, 39 * sin(v), 9.85, 0.49, russ(), "base");
        for (let j = 0; j < 7; j++) defer(4, 12, () => {
          let q = 34.8 + 1.31 * j;
          f(s * (43 + q * cos(u)), 0.17, q * sin(u), s * (43 + q * cos(v)), 0.17, q * sin(v), 0.092, 0.045, W);
        });
      }
    }
    for (let s of sides) b(90, -0.29, s * 4.8, 2, 7.5, 2.88, P);
    b(90, 6.98, 0, 2.34, 1.24, 12.71, A);
  }
  const faceCount = us || track || canopy ? 2 : 4;
  for (let face = 0; face < faceCount; face++) {
    let sid = face % 2 === 0 ? 1 : -1, parallel = face < 2, span = parallel ? len + 6 : wide + 7, offset = parallel ? Z : X, roofed = face < cover, dep = depth * (parallel ? 1 : 0.72), high = H * (parallel ? 1 : 0.67);
    const put = (u2, y, v2, p, h, q, c, m = "steel") => parallel ? b(u2, y, sid * (offset + v2), p, h, q, c, m) : b(sid * (offset + v2), y, u2, q, h, p, c, m);
    const line = (u2, y, v2, x, a, z, w, h, c) => parallel ? f(u2, y, sid * (offset + v2), x, a, sid * (offset + z), w, h, c) : f(sid * (offset + v2), y, u2, sid * (offset + z), a, x, w, h, c);
    let steps = d ? Math.min(nrows, d === 1 && faceCount > 2 ? 4 : nrows) : 1;
    for (let j = 0; j < steps; j++) {
      let v2 = j / steps, q = (j + 1) / steps;
      line(-span / 2, high * 0.89 * v2 + 0.36, dep * v2, span / 2, high * 0.89 * v2 + 0.36, dep * v2, 0.31, 0.42, seat);
      if (d || steps === 1) {
        for (let s of sides) defer(2, 12, () => line(s * (span * 0.497), high * 0.89 * v2 + 0.36, dep * v2, s * (span * 0.497), high * 0.89 * q + 0.36, dep * q, 0.32, 0.41, S));
      }
    }
    let u = -span * 0.5, v = span * 0.5;
    if (parallel) f(0, 0.17, sid * offset, 0, high * 0.89, sid * (offset + dep), span, 0.47, seat);
    else f(sid * offset, 0.17, 0, sid * (offset + dep), high * 0.89, 0, span, 0.47, seat);
    put(0, -0.23, dep, span + 0.24, high * 0.91, 0.57, back, "base");
    if (roofed) {
      if (canopy) {
        for (let j = 0; j < 5; j++) {
          let x = span * ((j + 0.5) / 5 - 0.5);
          for (let s of sides) line(x, high + 6, dep / 2, x + s * span / 10, high + 2, dep / 2, dep + 1, 0.4, W);
          defer(1, 12, () => put(x, 0.04, dep, 0.31, high + 8, 0.29, W));
        }
      } else line(0, high + 3, -0.84, 0, high + 1.69, dep + 1, span + 1, 0.73, W);
    }
    let lanes = Math.max(4, Math.round(span / 9));
    for (let j = 0; j <= lanes; j++) {
      let x = span * (j / lanes - 0.5);
      defer(1, 12, () => line(x, 0.43, 0, x, high * 0.89 + 0.32, dep, 1.04, 0.24, A));
      defer(1, 12, () => put(x, -0.14, dep + 0.25, 0.49, high + (roofed ? 2 : 0), 0.54, I));
      if (roofed) defer(2, 24, () => {
        line(x, high + 2.88, -0.53, x, high + 0.6, dep, 0.27, 0.26, S);
        line(x, high - 1.8, dep, x, high + 2.59, dep * 0.13, 0.25, 0.24, S);
      });
      if (roofed && d === 3) for (let k = 0; k < 12; k++) defer(4, 12, () => line(x, high + 2.81 - k * 0.169, dep * k / 12, x, high + 2.57 - k * 0.274, dep * (k + 1) / 12, 0.104, 0.14, I));
    }
    if (d) for (let j = 0; j < rows; j++) {
      let v2 = (j + 0.5) / rows;
      defer(2, 24, () => {
        put(0, 0.09 + v2 * high * 0.89, v2 * dep, span, 0.26, 0.79, seat);
        put(0, 0.24 + v2 * high * 0.89, v2 * dep + 0.32, span, 0.32, 0.135, shade(seat, 0.74));
      });
    }
    if (d >= 2) {
      let cols = Math.floor(span / 0.55);
      for (let i = 0; i < cols; i++) {
        let x = (i + 0.5) * span / cols - span / 2;
        if (Math.abs(x * lanes / span - Math.round(x * lanes / span)) < 0.065) continue;
        for (let j = 0; j < rows; j++) defer(5, 12, () => put(x, 0.294 + (j + 0.5) / rows * high * 0.89, (j + 0.5) * dep / rows + 0.3, 0.45, 0.36, 0.14, shade(seat, 0.89 + 0.145 * cos(i * 13 + j))));
      }
    }
  }
  if (us) hall(0, Z + depth + 2, 19, 6, H + 4.2, 4, B, I, 0.64, "metal");
  if (wall) for (let s of sides) b(0, -0.45, s * 49.61, 201, 9, 3.6, B, "stone");
  if (!track && !wall) for (let s of sides) for (let t of sides) {
    let x = s * (X + 1), z = t * (Z + depth * 0.82);
    b(x, -0.29, z, 0.37, H + 13, 0.37, A, "steel");
    b(x, H + 11, z, 4.81, 2.36, 0.54, S, "steel");
    for (let i = -3; i <= 3; i++) for (let j = 0; j < 3; j++) defer(3, 12, () => b(x + 0.646 * i, H + 11.19 + 0.72 * j, z - t * 0.27, 0.53, 0.56, 0.12, cream, "glass"));
  }
  if (us) for (let i = -9; i <= 9; i++) defer(2, 12, () => b(i * 4.572, 0.074, 0, 0.19, 0.052, wide, paint));
  else for (let i = 0; i < n; i++) defer(3, 12, () => f(9.11 * cos(i * tau / n), 0.079, 9.11 * sin(i * tau / n), 9.11 * cos((i + 1) * tau / n), 0.079, 9.11 * sin((i + 1) * tau / n), 0.114, 0.039, W));
  fill();
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
