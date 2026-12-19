import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import plan from '../pool-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97 },
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  floor: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  silt: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.99 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
  boards: { slot: 'roof', graph: 'wood_board_batten', roughness: 0.96 },
};
const [X, Z] = plan.axis;
const F = facade([0, 0], X);
const P = F.P;
const map = (x, z) => [X[0] * x + Z[0] * z, X[1] * x + Z[1] * z];
const cap = rgb('c8b08d'),
  masonry = rgb('ad9473'),
  stone = rgb('b7aa90'),
  mud = rgb('a48a67'),
  timber = rgb('625443'),
  board = rgb('b9a481'),
  trace = rgb('968364');
const floorY = (z) => plan.foot - 0.021 * (z + 1);
const mix = (a, b, t) => a + (b - a) * t;
const noise = (i, j, k = 0) =>
  ((((i * 313 + j * 611 + k * 473 + 211) % 1061) + 1061) % 1061) / 1060;
const tint = (c, v) => c.map((a) => a * v);
const profiles = [
  { worn: 0, details: 0, stair: 0, sides: 0, roof: 0 },
  { worn: 1, details: 1, stair: 1, sides: 1, roof: 1 },
  { worn: 2, details: 2, stair: 2, sides: 2, roof: 2 },
  { worn: 3, details: 3, stair: 3, sides: 3, roof: 3 },
];

function box(out, m, l, r, y, Y, z, Z0, c, bottom = false) {
  fbox(out, m, F, l, r, y, Y, z, Z0, c, { bottom });
}
function angle([a, b], [c, d], [e, f]) {
  return (c - a) * (f - b) - (d - b) * (e - a);
}
function capPolygon(out, slot, ring, height, c) {
  const ids = earcut(ring.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, d] = ids.slice(i, i + 3).map((j) => ring[j]);
    const [u, v] = angle(a, b, d) > 0 ? [d, b] : [b, d];
    tri(out, slot, P(a[0], height(a), a[1]), P(u[0], height(u), u[1]), P(v[0], height(v), v[1]), c);
  }
}

function excavation(out, cfg) {
  const R = plan.excavationEnvelope;
  const clockwise =
    R.reduce((sum, [x, z], i) => {
      const [u, v] = R[(i + 1) % R.length];
      return sum + x * v - z * u;
    }, 0) < 0;
  const base = R.map(([x, z], i) => [i === 3 || i === 4 ? x : x * 0.78, z * 0.76]);
  const designY = (p) => floorY(p[1]);
  capPolygon(out, 'silt', base, designY, mud);
  for (let i = 0; i < R.length; i++) {
    const j = (i + 1) % R.length;
    const point = (k, t) => {
      const [x, z] = R[k],
        [u, v] = base[k];
      const perturb = cfg.worn ? Math.sin(Math.PI * t) * 0.09 * (noise(k, 7) - 0.5) : 0;
      return P(
        mix(u, x, t) + perturb,
        mix(floorY(v), plan.rimHeights[k], t) + perturb,
        mix(v, z, t),
      );
    };
    const strips = cfg.sides === 0 ? 1 : cfg.sides === 1 ? 2 : 3;
    for (let k = 0; k < strips; k++) {
      const a = point(i, k / strips),
        b = point(j, k / strips),
        c = point(j, (k + 1) / strips),
        d = point(i, (k + 1) / strips);
      const c0 = tint(mud, 0.85 + (0.1 * k) / strips + noise(i, k, 5) * 0.1);
      tri(out, 'silt', a, clockwise ? c : b, clockwise ? b : c, c0);
      tri(out, 'silt', a, clockwise ? d : c, clockwise ? c : d, c0);
    }
  }
  const gutter = [
    [0.32, -2.37],
    [2.88, -2.3],
    [3.3, 1.6],
    [3.05, 5.12],
    [1.69, 5.41],
    [0.04, 3.41],
  ];
  capPolygon(out, 'floor', gutter, ([x, z]) => floorY(z) + 0.032, tint(stone, 0.94));
  if (cfg.details <= 1) return;
  const n = cfg.details === 2 ? 13 : 31;
  for (let i = 0; i < n; i++) {
    const x = 0.49 + noise(i, 9) * 2.19,
      z = -1.7 + noise(i, 2) * 6.54;
    const y = floorY(z) + 0.046,
      w = 0.06 + noise(i, 6) * 0.24,
      l = 0.14 + noise(i, 1) * 0.29;
    const color = tint(stone, 0.87 + noise(i, 3) * 0.2);
    tri(
      out,
      'floor',
      P(x - w, y, z - l),
      P(x - w * 0.6, y + 0.012, z + l),
      P(x + w, y + 0.018, z - 0.1 * l),
      color,
    );
  }
}

function piers(out, cfg) {
  for (const [id, { ring, top }] of plan.pierWays.entries()) {
    const signed = ring.reduce((sum, [a, b], i) => {
      const [c, d] = ring[(i + 1) % ring.length];
      return sum + a * d - b * c;
    }, 0);
    const loop = signed > 0 ? ring.slice().reverse() : ring;
    const crown = (p) =>
      top + (cfg.worn > 1 ? 0.065 * noise(p[0] * 951, p[1] * 801, id) - 0.041 : 0);
    capPolygon(out, 'rubble', loop, crown, cap);
    for (const [i, a] of loop.entries()) {
      const b = loop[(i + 1) % loop.length],
        f = wallFace(map(...a), map(...b));
      const va = P(a[0], floorY(a[1]) - 0.17, a[1]),
        vb = P(b[0], floorY(b[1]) - 0.17, b[1]),
        vc = P(b[0], crown(b), b[1]),
        vd = P(a[0], crown(a), a[1]);
      quad4(out, 'ashlar', va, vb, vc, vd, tint(masonry, 0.89 + noise(i, id) * 0.18));
      if (cfg.worn === 0) continue;
      const count = Math.max(1, Math.floor(f.length / (cfg.worn === 3 ? 0.52 : 1.0)));
      for (let j = 0; j < count; j++) {
        const u = ((j + 0.08) * f.length) / count,
          v = ((j + 0.95) * f.length) / count,
          y = top - 0.16 + noise(j, i, id) * 0.11;
        fbox(
          out,
          'rubble',
          f,
          u,
          v,
          y,
          y + 0.095 + noise(j, i) * 0.13,
          -0.18,
          0.022 + noise(j, id) * 0.06,
          tint(cap, 0.92 + noise(j, i) * 0.13),
        );
      }
      if (cfg.details < 2) continue;
      const rows = Math.ceil((top + 2.15) / 0.35);
      for (let r = 1; r < rows; r++)
        for (let j = 0; j < count; j++) {
          const yy = top - (r + 0.18) * 0.34,
            hh = 0.285 + noise(r, j, id) * 0.038;
          if (yy < Math.max(floorY(a[1]), floorY(b[1])) + 0.05) continue;
          if (cfg.details === 2 && (r + j) % 2 === 1) continue;
          const u = ((j + 0.07 + noise(j, r, id) * 0.075) * f.length) / count,
            v = ((j + 0.77 + noise(j, r, id + 17) * 0.16) * f.length) / count;
          const d = 0.009 + noise(j, r, id + 8) * 0.025;
          quad4(
            out,
            'ashlar',
            f.P(u, yy, d),
            f.P(v, yy, d),
            f.P(v, yy + hh, d),
            f.P(u, yy + hh, d),
            tint(masonry, 0.78 + noise(j, r, id + 24) * 0.35),
          );
        }
    }
  }
}

function stairs(out, cfg) {
  const l = 0.54,
    r = 2.79;
  const flight = (z0, z1, y0, y1, n, index) => {
    for (let i = 0; i < n; i++) {
      const z = mix(z0, z1, i / n),
        zz = mix(z0, z1, (i + 1) / n),
        y = mix(y0, y1, (i + 1) / n);
      box(
        out,
        'floor',
        l,
        r,
        y0 - 0.35,
        y,
        zz,
        z + 0.012,
        tint(stone, 0.85 + noise(i, index) * 0.15),
      );
      if (cfg.stair > 1)
        box(
          out,
          'rubble',
          l - 0.012,
          r + 0.012,
          y - 0.075,
          y - 0.002,
          z - 0.075,
          z + 0.078,
          tint(cap, 0.86 + noise(i, index + 2) * 0.15),
        );
    }
  };
  flight(-1.98, -6.3, -2.215, -1.115, cfg.stair === 0 ? 4 : 8, 1);
  box(out, 'floor', l, r, -1.57, -1.1, -8.92, -6.3, stone);
  flight(-8.92, -14.23, -1.1, -0.1, cfg.stair === 0 ? 4 : 7, 2);
  box(out, 'floor', l - 0.09, r + 0.15, -0.53, -0.051, -15.87, -14.23, cap);
  for (const side of [l - 0.29, r + 0.22]) {
    const n = cfg.details === 0 ? 7 : cfg.details === 1 ? 13 : 23;
    for (let i = 0; i < n; i++) {
      const z = mix(-15.88, -2.03, i / n),
        z1 = mix(-15.88, -2.03, (i + 1) / n);
      const grade =
        z < -8.9 ? mix(-0.14, -1.09, (z + 15.88) / 6.98) : mix(-1.08, -2.18, (z + 8.9) / 6.87);
      const y = grade + 0.25 + noise(i, 4) * 0.14;
      box(
        out,
        'rubble',
        side - 0.24,
        side + 0.21,
        grade - 0.61,
        y,
        z + 0.025,
        z1 - 0.018,
        tint(masonry, 0.83 + noise(i, 2) * 0.26),
      );
    }
  }
  // Earthen shoulders bridge the excavation cut to the surrounding slope.
  const anchors = [
    [-15.85, -0.02],
    [-12.8, 0.065],
    [-10, 0.206],
    [-7, 0.352],
    [-4.2, 0.488],
  ];
  for (const s of [-1, 1]) {
    const inner = s < 0 ? 0.04 : 3.17,
      outer = s < 0 ? -0.61 : 3.48;
    for (let i = 0; i < anchors.length - 1; i++) {
      const [z, y] = anchors[i],
        [z1, Y] = anchors[i + 1];
      const step = (q) =>
        q < -8.9 ? mix(-0.28, -1.18, (q + 15.88) / 6.98) : mix(-1.18, -1.92, (q + 8.9) / 6.87);
      const a = P(outer, y, z),
        b = P(inner, step(z), z),
        c = P(inner, step(z1), z1),
        d = P(outer, Y, z1);
      if (s < 0) quad4(out, 'silt', a, d, c, b, tint(mud, 0.9));
      else quad4(out, 'silt', a, b, c, d, tint(mud, 0.88));
    }
  }
}

function shelter(out, cfg) {
  // Only the small documented cover standing on the larger mapped pier.
  const { ring, top } = plan.pierWays[1];
  const [cx, cz] = ring.reduce((v, p) => v.map((a, i) => a + p[i] / ring.length), [0, 0]);
  const edges = ring
    .map(([x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return [u - x, v - z, Math.hypot(u - x, v - z)];
    })
    .sort((a, b) => b[2] - a[2]);
  const [dx, dz, len] = edges[0];
  const along = [dx / len, dz / len];
  const H = facade(map(cx, cz), map(...along));
  const span = 2.26,
    half = 1.52,
    eave = 2.83,
    ridge = 3.31;
  for (const u of [-1.9, 1.9])
    for (const d of [-1.25, 1.25]) {
      fbox(out, 'timber', H, u - 0.11, u + 0.11, top, eave, d - 0.108, d + 0.108, timber);
      if (cfg.roof > 0) {
        const inner = u < 0 ? u + 0.49 : u - 0.49;
        const a = H.P(u, 2.06, d),
          b = H.P(inner, 2.73, d);
        // Short diagonal brace with a shadowed face.
        const face = d < 0 ? d - 0.071 : d + 0.075;
        quad4(
          out,
          'timber',
          H.P(u - 0.043, 2.01, face),
          H.P(u + 0.032, 1.94, face),
          H.P(inner + 0.07, 2.75, face),
          H.P(inner - 0.06, 2.76, face),
          timber,
        );
        if (cfg.roof > 2) tri(out, 'timber', a, b, H.P(inner, 2.73, d + 0.1), tint(timber, 0.81));
      }
    }
  const ends = [-span, span];
  for (const d of [-half, half])
    fbox(out, 'timber', H, -span, span, eave - 0.18, eave + 0.02, d - 0.08, d + 0.08, timber);
  const A = H.P(ends[0], eave, -half),
    B = H.P(ends[1], eave, -half),
    C = H.P(ends[1], ridge, 0),
    D = H.P(ends[0], ridge, 0);
  const E = H.P(ends[1], eave, half),
    G = H.P(ends[0], eave, half);
  quad4(out, 'boards', A, D, C, B, board);
  quad4(out, 'boards', D, G, E, C, tint(board, 0.91));
  quad4(out, 'timber', B, C, D, A, tint(timber, 0.76));
  quad4(out, 'timber', C, E, G, D, tint(timber, 0.74));
  for (const u of ends) {
    fbox(out, 'timber', H, u - 0.1, u + 0.1, eave - 0.22, eave, -half, half, timber);
    if (cfg.roof > 0) {
      fbox(out, 'timber', H, u - 0.07, u + 0.07, eave, ridge, -0.062, 0.062, timber);
      for (const side of [-1, 1]) {
        const x = u < 0 ? u - 0.006 : u + 0.006;
        const pts = [
          H.P(x, eave - 0.05, side * half),
          H.P(x, ridge - 0.08, 0),
          H.P(x, ridge + 0.013, 0),
          H.P(x, eave + 0.04, side * half),
        ];
        quad4(out, 'timber', ...(u < 0 ? pts : pts.slice().reverse()), timber);
      }
    }
  }
  if (cfg.roof > 1)
    fbox(
      out,
      'boards',
      H,
      -span - 0.06,
      span + 0.06,
      ridge - 0.01,
      ridge + 0.08,
      -0.077,
      0.077,
      board,
    );
}

function build(out, cfg) {
  excavation(out, cfg);
  piers(out, cfg);
  stairs(out, cfg);
  shelter(out, cfg);
}

export const buildSkyline = outward((out) => build(out, profiles[0]), { ground: ['silt'] });
export const buildDistrict = outward((out) => build(out, profiles[1]), { ground: ['silt'] });
export const buildStreet = outward((out) => build(out, profiles[2]), { ground: ['silt'] });
export const buildCloseup = outward((out) => build(out, profiles[3]), { ground: ['silt'] });
export const buildMaster = buildCloseup;
