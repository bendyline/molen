import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const timberSurfaces = {
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.93 },
  paper: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  dark: { slot: 'door', graph: 'wood_shou_sugi_ban', roughness: 0.98 },
};
const C = {
  wood: rgb('7e5843'),
  red: rgb('ad5238'),
  gray: rgb('b3aa94'),
  eave: rgb('6a5041'),
  roof: rgb('687173'),
  stone: rgb('a19b8f'),
  pale: rgb('d4cbb8'),
  dark: rgb('403b32'),
};
const interp = (a, b, f) => a + (b - a) * f;
const frame = (h) => {
  const P = (u, v) => h.center.map((x, i) => x + u * h.axis[i] + v * h.cross[i]);
  const ring = (a, b, c, d) => [P(a, b), P(c, b), P(c, d), P(a, d)];
  return { P, ring };
};
function roof(out, h, P, detail) {
  const [[a, b], [c, d]] = h.ext,
    y = h.grade + h.eave,
    rise = h.height - h.eave;
  const steps = detail === 0 ? 1 : detail === 1 ? 3 : detail === 2 ? 5 : 7;
  const pad = h.kind === 'shelter' ? 0.61 : 0.46;
  const layers = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const x = interp(a - pad, a + (b - a) * 0.075, t),
      z = interp(b + pad, b - (b - a) * 0.075, t);
    const mid = (c + d) * 0.5;
    const low = interp(c - pad, mid - 0.084, t),
      high = interp(d + pad, mid + 0.084, t);
    const top = y + rise * (0.27 * t + 0.73 * t * t);
    return [
      [x, high],
      [z, high],
      [z, low],
      [x, low],
    ].map(([u, v]) => {
      const [X, Z] = P(u, v);
      return [X, top, Z];
    });
  });
  for (let j = 1; j < layers.length; j++) {
    const g = layers[j - 1],
      k = layers[j];
    for (let i = 0; i < 4; i++) {
      const n = (i + 1) % 4;
      quad4(out, 'roof', g[i], g[n], k[n], k[i], C.roof);
    }
  }
  const edge = layers[0],
    lip = 0.278;
  const lower = edge.map(([x, y, z]) => [x, y - lip, z]);
  quad4(out, 'trim', ...lower.slice().reverse(), C.eave);
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) % 4;
    quad4(out, 'trim', lower[i], lower[n], edge[n], edge[i], C.eave);
  }
  quad4(out, 'roof', ...layers.at(-1), C.roof);
}
function hall(out, h, detail) {
  const { P, ring } = frame(h),
    [[a, b], [c, d]] = h.ext,
    g = h.grade,
    top = g + h.eave;
  roof(out, h, P, detail);
  const gate = h.kind === 'gate',
    open = gate || h.kind === 'bell',
    pale = h.kind === 'shelter',
    red = h.kind === 'vermillion';
  const wood = pale ? C.gray : red ? C.red : C.wood,
    floor = g + (h.kind === 'bell' ? 0.31 : 0.8);
  if (!gate) extrude(out, 'stone', h.ring, h.foundation, floor, C.stone);
  if (open) {
    const base = g + 0.14;
    for (const u of [a + (b - a) * 0.13, b - (b - a) * 0.13])
      for (const v of [c + (d - c) * 0.14, d - (d - c) * 0.14]) {
        const k = 0.19 + (b - a) * 0.007;
        extrude(out, 'wood', ring(u - k, v - k, u + k, v + k), base, top - 0.48, wood, {
          top: false,
        });
      }
    extrude(out, 'trim', h.ring, top - 0.49, top - 0.02, wood);
    if (detail && h.kind === 'bell') {
      const p = h.center;
      lathe(
        out,
        'dark',
        p,
        [
          [top - 2.18, 0.36, 0.36],
          [top - 1.92, 0.38, 0.38],
          [top - 1.08, 0.26, 0.26],
          [top - 0.92, 0.04, 0.04],
        ],
        10,
        C.dark,
      );
    }
    return;
  }
  extrude(out, pale ? 'paper' : 'wood', h.ring, floor, top - 0.018, pale ? C.pale : wood);
  if (!detail) return;
  const rim = outwardRing(h.ring);
  for (const [i, p] of rim.entries()) {
    const W = wallFace(p, rim[(i + 1) % rim.length]);
    if (W.length < 3.4) continue;
    const n = Math.max(2, Math.round(W.length / (red ? 2.1 : 2.76)));
    for (let j = 1; j < n; j++) {
      const u = (j * W.length) / n;
      fbox(out, 'trim', W, u - 0.113, u + 0.113, floor, top - 0.038, -0.013, 0.23, wood);
      if (detail > 1)
        fbox(out, 'trim', W, u - 0.21, u + 0.21, top - 0.72, top - 0.17, -0.008, 0.35, wood);
    }
    if (pale || red || detail > 1) {
      const u = W.length * 0.5,
        w = Math.min(0.51 * W.length, red ? 3.7 : 2.92) / 2;
      fbox(out, 'dark', W, u - w, u + w, floor + 0.02, top - 0.91, 0.014, 0.037, C.dark);
    }
  }
  if (pale || red || h.kind === 'main') {
    const W = wallFace(P(a, d), P(b, d)),
      u = W.length * 0.5,
      width = Math.min(4.6, W.length * 0.39) * 0.5;
    const n = detail > 1 ? 9 : 4;
    for (let j = 0; j < n; j++) {
      const h = floor - ((floor - g) * j) / n;
      fbox(
        out,
        'stone',
        W,
        u - width,
        u + width,
        h - (floor - g) / n - 0.1,
        h,
        0.3 * j,
        0.3 * (j + 1),
        C.stone,
      );
    }
  }
}
export function buildTimberHalls(output, site, detail) {
  const out = withFootprintCaps(output);
  for (const h of site.halls) hall(out, h, detail);
}

export const shoreSurfaces = {
  stone: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.98 },
  earth: { slot: 'wall', graph: 'earth_rammed', roughness: 0.98 },
  sandy: { slot: 'trim', graph: 'gravel', roughness: 0.99 },
};
export function buildGardenShore(out, site, detail) {
  const stone = site.garden === 'stone',
    base = stone ? rgb('777368') : rgb('a39879');
  const slot = stone ? 'stone' : 'earth',
    top = stone ? rgb('8f886d') : rgb('aea182');
  for (const { a, b, c, d, floor, peak } of site.shore) {
    const P = (p, h) => [p[0], h, p[1]];
    quad4(out, slot, P(a, floor), P(b, floor), P(b, peak), P(a, peak), base);
    quad4(out, 'sandy', P(a, peak), P(b, peak), P(d, peak - 0.048), P(c, peak - 0.048), top);
    if (detail > 1)
      quad4(out, slot, P(d, floor), P(c, floor), P(c, peak - 0.048), P(d, peak - 0.048), base);
  }
  for (const p of site.rocks) {
    const r = p.radius;
    lathe(
      out,
      'stone',
      p.center,
      [
        [p.g, r, 0.84 * r],
        [p.g + r * 0.61, 0.87 * r, 0.69 * r],
        [p.g + r * 0.92, 0.47 * r, 0.36 * r],
      ],
      detail >= 2 ? 8 : 5,
      base,
      { rotation: p.center[0] * 0.13 },
    );
  }
}
