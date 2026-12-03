import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { openArcade } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.77 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'portico-blue-gray-glazing',
    roughness: 0.24,
    metallic: 0.05,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.46],
    doubleSided: true,
  },
  earth: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
};
const C = {
  limestone: rgb('c8baab'),
  mortar: rgb('d8ccbc'),
  render: rgb('e5d8c5'),
  band: rgb('c1af96'),
  tile: rgb('a97258'),
  tileShade: rgb('a26750'),
  clay: rgb('b68264'),
  lead: rgb('77828d'),
  leadRib: rgb('88929b'),
  wood: rgb('82604d'),
  dark: rgb('514f48'),
  mullion: rgb('505954'),
  glass: rgb('819ba4'),
  grayGlass: rgb('8b9c9c'),
  fresco: rgb('c7ad86'),
  brick: rgb('ab765c'),
  vine: rgb('696f51'),
  petal: rgb('d4b487'),
  roofGold: rgb('c2a55f'),
  lawn: rgb('849165'),
  path: rgb('b3aa96'),
};
const level = site.levels,
  ref = 'palette:#ffffff';
const point = ([x, z], y) => [x, y, z];
const at = (f, u, d) => {
  const [x, , z] = f.P(u, 0, d);
  return [x, z];
};
const polygon = (f, c, d) =>
  [
    [c[0], d[0]],
    [c[1], d[0]],
    [c[1], d[1]],
    [c[0], d[1]],
  ].map(([u, v]) => at(f, u, v));
const spans = (n, l) => Array.from({ length: n }, (_, i) => ((i + 0.5) * l) / n);
const mix = (a, b, t) => a + (b - a) * t;
const faces = (r) => outwardRing(r).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
const center = (ps) =>
  ps.reduce(([x, z], p) => [x + p[0] / ps.length, z + p[1] / ps.length], [0, 0]);

function cap(out, slot, ring, height, color, holes = [], reverse = false) {
  const h = typeof height === 'function' ? height : () => height;
  if (!out.addCap(slot, ref, ring, holes, h, [0, reverse ? -1 : 1, 0], (p) => p, color))
    throw Error('Et’hem Bey surface failed');
}

function roofPlanes(out, detail) {
  for (const [index, p] of site.panels.entries()) {
    const heights = new Map(p.flat().map(([x, z, y]) => [x + ',' + z, y]));
    const [rim, ...inner] = p.map((r) => r.map((row) => row.slice(0, 2)));
    const h = (q) => heights.get(q.join(','));
    cap(out, 'tile', rim, h, index === 0 ? C.tile : C.tileShade, inner);
    if (detail >= 1) cap(out, 'wood', rim, (q) => h(q) - 0.132, C.wood, inner, true);
  }
  // Fascia follows the mapped pitched envelope, including the clipped corner.
  const known = new Map(site.panels.flat(2).map(([x, z, y]) => [x + ',' + z, y]));
  for (const [i, f] of faces(site.outline).entries()) {
    const u = f.length;
    if (u < 0.19) continue;
    const a = at(f, 0, 0),
      b = at(f, u, 0);
    const y = known.get(a.map((p) => +p.toFixed(6)).join(',')),
      Y = known.get(b.map((p) => +p.toFixed(6)).join(','));
    if (y === undefined || Y === undefined || Math.abs(y - Y) > 2.3) continue;
    quad4(
      out,
      'wood',
      f.P(0, y - 0.28, 0.038),
      f.P(u, Y - 0.28, 0.038),
      f.P(u, Y - 0.038, 0.038),
      f.P(0, y - 0.038, 0.038),
      C.wood,
    );
    if (detail >= 2 && u > 3.1) {
      beam(out, 'wood', f.P(0, y - 0.19, 0.051), f.P(u, Y - 0.19, 0.051), 0.1, 0.11, C.wood);
      for (const x of spans(Math.ceil(u / 1.26), u)) {
        const t = mix(y, Y, x / u);
        fbox(out, 'wood', f, x - 0.07, x + 0.07, t - 0.35, t - 0.22, -0.71, 0.033, C.wood);
      }
    }
  }
}

function closeFrieze(out, f, cover, detail) {
  const [a, b] = cover.map((y) => Math.max(level.frieze + 0.03, y - 0.124));
  const l = f.length;
  quad4(
    out,
    'plaster',
    f.P(0, level.frieze - 0.018, 0),
    f.P(l, level.frieze - 0.018, 0),
    f.P(l, b, 0),
    f.P(0, a, 0),
    C.fresco,
  );
  if (detail >= 1)
    quad4(
      out,
      'wood',
      f.P(l, level.frieze - 0.01, -0.46),
      f.P(0, level.frieze - 0.01, -0.46),
      f.P(0, a, -0.46),
      f.P(l, b, -0.46),
      C.wood,
    );
}

function gate(out, detail) {
  const f = wallFace(site.entry[1], site.entry[0]),
    m = f.length * 0.5;
  const from = site.entryFloor,
    top = level.porchFloor,
    width = 2.44;
  const steps = detail === 0 ? 3 : 7;
  const begin = -0.41,
    depth = 2.85;
  for (let i = 0; i < steps; i++) {
    fbox(
      out,
      'stone',
      f,
      m - width / 2,
      m + width / 2,
      from - 0.125,
      mix(from, top, (i + 1) / steps),
      begin,
      depth * (1 - i / steps),
      i % 2 ? C.mortar : C.limestone,
    );
  }
  const entrance = f.length / 2,
    door = 1.72;
  openArcade(out, f, {
    count: 1,
    bottom: top,
    top: level.frieze,
    spring: 3.76,
    depth: 0.47,
    slot: 'plaster',
    color: C.fresco,
    steps: detail === 0 ? 3 : detail === 1 ? 5 : 8,
    openRatio: door / (f.length * 2),
    shallow: detail === 0,
  });
  closeFrieze(out, f, site.entryCover, detail);
  fbox(out, 'wood', f, m - door * 0.46, m + door * 0.46, top + 0.032, 3.62, -0.97, -0.909, C.wood);
  if (detail >= 1) {
    const d = 0.045;
    fbox(out, 'stone', f, m - 1.13, m - 1.0, top, 3.63, 0, 0.19, C.mortar);
    fbox(out, 'stone', f, m + 1.0, m + 1.13, top, 3.63, 0, 0.19, C.mortar);
    fbox(out, 'stone', f, m - 1.13, m + 1.13, 3.54, 3.73, d, 0.203, C.band);
    if (detail >= 2) {
      for (const u of [m - 0.39, m + 0.39])
        for (const y of [1.79, 2.83]) {
          fbox(out, 'wood', f, u - 0.292, u + 0.292, y - 0.42, y + 0.44, -0.903, -0.856, C.wood);
        }
      paintedBand(out, f, entrance, 3.81, 0.92, 0.22, detail, 3.55);
    }
  }
}

function archPane(out, f, u, y, spring, r, n, detail) {
  const p = f.P,
    d = -0.125;
  const arch = roundArch(r, n);
  quad4(
    out,
    'glass',
    p(u - r, y, d),
    p(u + r, y, d),
    p(u + r, spring, d),
    p(u - r, spring, d),
    C.glass,
  );
  fan(
    out,
    'glass',
    arch
      .slice()
      .reverse()
      .map(([a, b]) => p(u + a, spring + b, d)),
    C.grayGlass,
  );
  if (detail < 1) return;
  const style = detail === 3 ? C.dark : C.mullion,
    h = spring + 0.023;
  fbox(out, 'iron', f, u - r, u + r, h - 0.043, h + 0.043, d + 0.012, d + 0.072, style);
  fbox(out, 'iron', f, u - 0.038, u + 0.038, y, spring + r - 0.063, d + 0.013, d + 0.081, style);
  if (detail >= 2) {
    const top = y + 0.77,
      step = detail === 3 ? 0.213 : 0.34;
    for (let x = u - r + step * 0.43; x < u + r - 0.067; x += step) {
      fbox(out, 'iron', f, x - 0.011, x + 0.011, y - 0.03, top, d + 0.058, d + 0.101, style);
    }
    for (const yy of detail === 3 ? [y + 0.22, y + 0.46, top] : [y + 0.41, top])
      fbox(out, 'iron', f, u - r, u + r, yy - 0.016, yy + 0.016, d + 0.055, d + 0.113, style);
  }
}

function paintedBand(out, f, u, spring, r, outer, detail, top) {
  const p = f.P,
    n = detail >= 2 ? 14 : 7;
  const dh = outer * 0.56;
  for (let j = 0; j < n; j++) {
    const a = (j * Math.PI) / n,
      b = ((j + 1) * Math.PI) / n;
    const pos = (a, r) =>
      p(u + r * Math.cos(a), spring + r * Math.sin(a), 0.037 + dHForColor(r, outer));
    const A = r + 0.023,
      B = A + outer * 0.39,
      D = B + outer * 0.13,
      E = D + outer * 0.32;
    const bands = [
      [A, B, C.mortar],
      [B, D, C.brick],
      [D, E, C.petal],
    ];
    for (const [s, t, col] of bands)
      quad4(out, 'plaster', pos(b, s), pos(a, s), pos(a, t), pos(b, t), col);
    if (detail >= 2 && spring + (E + dh) * Math.sin((a + b) * 0.5) < top - 0.1) {
      const c = (a + b) * 0.5;
      const q = (a, r) => p(u + r * Math.cos(a), spring + r * Math.sin(a), 0.067);
      const t = E + 0.037;
      tri(
        out,
        'plaster',
        q(c + 0.042, t),
        q(c - 0.036, t),
        q(c, t + 0.2),
        j % 2 ? C.vine : C.brick,
      );
      if (detail === 3)
        tri(
          out,
          'plaster',
          q(c + 0.012, t + 0.08),
          q(c - 0.048, t + 0.111),
          q(c + 0.017, t + 0.24),
          C.vine,
        );
    }
  }
}
const dHForColor = (radius, outer) => Math.min(0.027, radius * outer * 0.06);

function vinePanel(out, f, a, b, y, Y, detail, seed) {
  if (b - a < 0.38 || Y - y < 0.17) return;
  const n = detail === 3 ? 11 : 6,
    d = 0.043,
    fP = f.P;
  const curve = (t) => [
    mix(a, b, t),
    y + (Y - y) * (0.49 + 0.28 * Math.sin((2 * t + seed * 0.16) * Math.PI)),
  ];
  for (let i = 1; i <= n; i++) {
    const [x, h] = curve((i - 1) / n),
      [u, H] = curve(i / n);
    const w = 0.018;
    quad4(
      out,
      'plaster',
      fP(x, h - w, d),
      fP(u, H - w, d),
      fP(u, H + w, d),
      fP(x, h + w, d),
      C.vine,
    );
    if (i === n) continue;
    const s = i % 2 === 0 ? 1 : -1,
      q = Math.min((b - a) * 0.14, 0.15),
      l = (Y - y) * 0.25;
    quad4(
      out,
      'plaster',
      fP(u - 0.015, H, d + 0.009),
      fP(u + q * 0.48, H + s * l * 0.33, d + 0.009),
      fP(u + q, H + s * l, d + 0.009),
      fP(u - q * 0.55, H + s * l * 0.82, d + 0.009),
      i % 3 === 0 ? C.brick : C.vine,
    );
  }
}

function arcade(out, a, detail) {
  const f = wallFace(...a.ends),
    p = f.P,
    n = a.count,
    L = f.length,
    dx = L / n;
  const r = dx * a.openRatio,
    y = a.y,
    spring = Math.min(level.spring, level.frieze - r - 0.24);
  const round = [3, 6, 9, 12][detail];
  fbox(out, 'stone', f, 0, L, -1.36, y, -0.34, 0.036, C.limestone);
  if (detail >= 1)
    fbox(out, 'stone', f, -0.02, L + 0.02, y - 0.12, y + 0.041, -0.29, 0.115, C.mortar);
  openArcade(out, f, {
    count: n,
    bottom: y,
    top: level.frieze,
    spring,
    depth: 0.47,
    slot: 'plaster',
    color: detail === 0 ? C.band : C.fresco,
    steps: round,
    openRatio: a.openRatio,
    shallow: detail === 0,
  });
  closeFrieze(out, f, a.cover, detail);
  for (const [i, u] of spans(n, L).entries()) {
    archPane(out, f, u, y + 0.033, spring, r - 0.018, round, detail);
    if (detail < 1) continue;
    paintedBand(out, f, u, spring, r, 0.165, detail, level.frieze);
    if (detail >= 2) {
      for (const sign of [-1, 1]) {
        const k = u + sign * r;
        fbox(
          out,
          'stone',
          f,
          k - 0.048,
          k + 0.048,
          y + 0.089,
          spring - 0.11,
          0.017,
          0.103,
          C.mortar,
        );
      }
      vinePanel(
        out,
        f,
        u - dx * 0.48,
        u + dx * 0.46,
        level.frieze - 0.29,
        level.frieze - 0.089,
        detail,
        i,
      );
    }
  }
  if (detail < 2) return;
  for (let i = 1; i < n; i++) {
    const u = i * dx,
      c = at(f, u, 0.053),
      R = Math.min(0.135, (dx - 2 * r) * 0.34);
    lathe(
      out,
      'stone',
      c,
      [
        [y + 0.03, R * 1.39, R * 1.39],
        [y + 0.16, R * 1.2, R * 1.19],
        [y + 0.23, R, R],
        [spring - 0.31, R, R],
        [spring - 0.14, R * 1.36, R * 1.33],
        [spring + 0.012, R * 1.35, R * 1.35],
      ],
      detail === 3 ? 10 : 6,
      C.mortar,
    );
    fbox(
      out,
      'stone',
      f,
      u - R * 1.65,
      u + R * 1.65,
      spring - 0.13,
      spring + 0.005,
      -0.067,
      0.187,
      C.band,
    );
    vinePanel(
      out,
      f,
      u - dx * 0.126,
      u + dx * 0.126,
      spring + 0.28,
      level.frieze - 0.36,
      detail,
      i,
    );
  }
}

function prayerHall(out, detail) {
  const base = -1.58;
  const drumBase = level.hallEave + 0.27,
    drumEave = level.drumTop - 0.3;
  extrude(out, 'plaster', site.hall, base, level.hallEave, C.render, { top: false });
  const drumKeys = new Set(site.drum.map((p) => p.join(',')));
  cap(
    out,
    'tile',
    site.hall,
    (p) => (drumKeys.has(p.join(',')) ? drumBase : level.hallEave + 0.012),
    C.tile,
    [site.drum],
  );
  extrude(out, 'plaster', site.drum, drumBase - 0.025, drumEave, C.render, { top: false });
  const inner = site.cupola.map(([x, z]) => [
    site.center[0] + (x - site.center[0]) * 1.021,
    site.center[1] + (z - site.center[1]) * 1.021,
  ]);
  const innerKeys = new Set(inner.map((q) => q.join(',')));
  cap(
    out,
    'lead',
    site.drum,
    (p) => (innerKeys.has(p.join(',')) ? level.drumTop - 0.041 : drumEave + 0.023),
    C.leadRib,
    [inner],
  );
  if (detail >= 1) {
    for (const [r, y] of [
      [site.hall, level.hallEave],
      [site.drum, drumEave],
    ]) {
      ribbon(out, 'tile', r, y - 0.116, y - 0.013, C.tile, {
        offset: 0.113,
        minLength: 0.35,
        inset: 0.0,
      });
      ribbon(out, 'stone', r, y - 0.219, y - 0.126, C.mortar, {
        offset: 0.049,
        minLength: 0.39,
        inset: 0.0,
      });
    }
    for (const [i, f] of faces(site.hall).entries()) {
      if (f.length < 5) continue;
      const n = f.length > 9 ? 2 : 1;
      for (const u of spans(n, f.length)) {
        opening(out, f, u, 0.94, 1.02, 2.12, {
          head: 'round',
          glassSlot: 'iron',
          glass: C.dark,
          frameSlot: 'stone',
          frame: C.mortar,
          frameWidth: detail >= 2 ? 0.105 : 0,
          frameDepth: 0.09,
          sill: false,
          mullions: detail >= 2 ? 2 : 0,
          d: 0.051,
        });
        opening(out, f, u, 4.11, 0.89, 1.7, {
          head: 'round',
          glassSlot: 'iron',
          glass: C.dark,
          frameSlot: 'stone',
          frame: C.mortar,
          frameWidth: detail >= 2 ? 0.09 : 0,
          frameDepth: 0.081,
          sill: false,
          mullions: detail >= 2 ? 1 : 0,
          d: 0.044,
        });
      }
      const ftop = f.length * 0.52;
      opening(out, f, ftop, 7.01, 0.77, 1.21, {
        head: 'round',
        glassSlot: 'iron',
        glass: C.mullion,
        frameSlot: 'stone',
        frame: C.limestone,
        frameWidth: detail >= 2 ? 0.087 : 0,
        frameDepth: 0.092,
        sill: false,
        d: 0.057,
      });
      if (detail === 3) {
        for (const p of [f.length * 0.085, f.length * 0.93])
          fbox(
            out,
            'stone',
            f,
            p - 0.067,
            p + 0.087,
            base + 0.2,
            level.hallEave - 0.31,
            -0.011,
            0.03,
            i % 2 === 0 ? C.band : C.limestone,
          );
      }
    }
  }
}

function finial(out, at, y, h, detail) {
  const layers = [
    [y, 0.14, 0.14],
    [y + h * 0.15, 0.14, 0.14],
    [y + h * 0.28, 0.087, 0.087],
    [y + h * 0.43, 0.14, 0.14],
    [y + h * 0.55, 0.075, 0.075],
    [y + h * 0.67, 0.083, 0.083],
    [y + h * 0.78, 0.042, 0.042],
    [y + h, 0.021, 0.021],
  ];
  lathe(
    out,
    'iron',
    at,
    detail === 0 ? [layers[0], layers[2], layers[5], layers[7]] : layers,
    detail >= 2 ? 9 : 6,
    C.roofGold,
  );
}

function dome(out, detail) {
  const at = site.center,
    R = site.domeRadius,
    y = level.drumTop - 0.06,
    top = level.domePeak - 0.46;
  const h = top - y;
  const layers = [
    [y, R * 1.032, R * 1.032],
    [y + h * 0.129, R * 0.979, R * 0.979],
    [y + h * 0.36, R * 0.879, R * 0.879],
    [y + h * 0.6, R * 0.73, R * 0.73],
    [y + h * 0.82, R * 0.51, R * 0.51],
    [y + h * 0.942, R * 0.262, R * 0.262],
    [top, 0.084, 0.084],
  ];
  lathe(
    out,
    'lead',
    at,
    detail === 0 ? [layers[0], layers[2], layers[4], layers[6]] : layers,
    [12, 20, 26, 32][detail],
    C.lead,
  );
  if (detail >= 2)
    for (let i = 0; i < (detail === 3 ? 20 : 13); i++) {
      const a = (i * 2 * Math.PI) / (detail === 3 ? 20 : 13);
      const ring = layers.map(([y, r]) => [
        at[0] + (r + 0.016) * Math.cos(a),
        y,
        at[1] + (r + 0.016) * Math.sin(a),
      ]);
      for (let j = 1; j < ring.length; j++)
        beam(out, 'lead', ring[j - 1], ring[j], 0.035, 0.041, C.leadRib);
    }
  finial(out, at, top - 0.015, 0.81, detail);
}

function minaret(out, detail) {
  const c = site.towerCenter,
    r = site.shaftRadius;
  const lower = 6.16,
    collar = level.towerBalcony,
    capY = level.towerRoof,
    peak = level.towerPeak - 0.29;
  extrude(out, 'stone', site.minaretBase, -1.41, lower, C.limestone);
  if (detail >= 1)
    ribbon(out, 'stone', site.minaretBase, lower - 0.29, lower - 0.039, C.mortar, {
      offset: 0.112,
      minLength: 0.23,
      inset: 0,
    });
  const rows = [
    [lower - 0.03, r * 1.35, r * 1.35],
    [lower + 0.28, r * 1.22, r * 1.22],
    [lower + 1.69, r, r],
    [lower + 1.83, r * 0.962, r * 0.962],
    [collar - 1.06, r * 0.822, r * 0.822],
    [collar - 0.79, r * 0.83, r * 0.83],
    [collar - 0.58, r * 0.99, r * 0.99],
    [collar - 0.34, r * 1.22, r * 1.22],
    [collar - 0.09, r * 1.35, r * 1.35],
    [collar + 0.087, r * 1.39, r * 1.39],
    [collar + 0.69, r * 1.36, r * 1.36],
    [collar + 0.78, r * 1.42, r * 1.42],
  ];
  const n = [8, 12, 16, 20][detail];
  lathe(
    out,
    'stone',
    c,
    detail === 0 ? rows.filter((_, i) => [0, 2, 4, 8, 11].includes(i)) : rows,
    n,
    C.limestone,
    { capTop: false },
  );
  const ring = (radius) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * 2 * Math.PI) / n;
      return [c[0] + radius * Math.cos(a), c[1] + radius * Math.sin(a)];
    });
  cap(out, 'stone', ring(r * 1.42), collar + 0.78, C.mortar, [ring(r * 1.22)]);
  cap(out, 'stone', ring(r * 1.28), collar - 0.012, C.band);
  const stem = [
    [collar - 0.049, r * 0.74, r * 0.74],
    [collar + 0.32, r * 0.73, r * 0.73],
    [capY - 0.15, r * 0.683, r * 0.683],
    [capY, r * 0.69, r * 0.69],
  ];
  lathe(out, 'stone', c, stem, n, C.limestone);
  const hat = [
    [capY - 0.047, r * 0.747, r * 0.747],
    [capY + 0.11, r * 0.719, r * 0.719],
    [capY + 1.09, r * 0.48, r * 0.48],
    [peak, 0.056, 0.056],
  ];
  lathe(out, 'lead', c, hat, n, C.lead);
  if (detail >= 2) {
    for (const f of faces(ring(r * 0.695))) {
      fbox(
        out,
        'iron',
        f,
        f.length * 0.44,
        f.length * 0.56,
        capY - 0.61,
        capY - 0.25,
        -0.028,
        0.026,
        C.dark,
      );
    }
    for (const [i, f] of faces(ring(r * 1.364)).entries()) {
      if (i % 2 === 0)
        fbox(
          out,
          'stone',
          f,
          f.length * 0.39,
          f.length * 0.63,
          collar + 0.16,
          collar + 0.63,
          -0.021,
          0.031,
          C.mortar,
        );
    }
  }
  finial(out, c, peak - 0.034, 0.7, detail);
}

function patchGround(out, detail) {
  if (detail < 1) return;
  for (const bed of site.gardens) {
    const r = bed.edge.map((p) => p.slice(0, 2));
    const values = new Map(bed.edge.map(([x, z, y]) => [x + ',' + z, y]));
    cap(out, 'earth', r, (p) => values.get(p.join(',')), C.lawn);
    if (detail < 2) continue;
    for (const f of faces(r)) {
      if (f.length < 1.5) continue;
      const y = values.get(f.origin.join(','));
      const b = r.find((p) => Math.hypot(...p.map((v, i) => v - at(f, f.length, 0)[i])) < 0.002);
      const Y = values.get(b.join(','));
      const p = (u, h, d) => f.P(u, mix(y, Y, u / f.length) + h, d);
      quad4(
        out,
        'stone',
        p(0.04, -0.14, 0.09),
        p(f.length - 0.03, -0.14, 0.09),
        p(f.length - 0.03, 0.09, 0.09),
        p(0.04, 0.09, 0.09),
        C.band,
      );
      quad4(
        out,
        'stone',
        p(0.04, 0.09, 0.09),
        p(f.length - 0.03, 0.09, 0.09),
        p(f.length - 0.03, 0.09, -0.09),
        p(0.04, 0.09, -0.09),
        C.mortar,
      );
    }
  }
}

function build(builder, detail) {
  const out = withFootprintCaps(builder);
  cap(out, 'stone', site.deck, level.porchFloor, C.path);
  for (const base of site.foundations)
    extrude(out, 'stone', base, -1.33, level.windowSill - 0.055, C.limestone);
  const f = wallFace(site.deck[3], site.deck[2]);
  fbox(out, 'stone', f, 0, f.length, -1.29, level.frieze, -0.38, 0, C.limestone);
  prayerHall(out, detail);
  dome(out, detail);
  minaret(out, detail);
  for (const a of site.arcades) arcade(out, a, detail);
  gate(out, detail);
  roofPlanes(out, detail);
  patchGround(out, detail);
}
export const buildMaster = (out) => build(out, 3);
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
