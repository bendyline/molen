import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  gableOverQuad,
  loft,
  oculus,
  pane,
} from '../../../../../structure-catalog/surveyed-church-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  cut: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.88 },
  lead: { slot: 'roof', graph: 'metal_painted', roughness: 0.82 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.68 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
};

const limestone = rgb('c8bdab');
const carved = rgb('d6cbb6');
const old = rgb('bdb39e');
const base = rgb('999386');
const slate = rgb('747d82');
const lead = rgb('7a8b8b');
const glass = rgb('45565c');
const shadow = rgb('6e6556');
const redOak = rgb('7f3835');
const { floor, axis, parts } = site;
const across = [-axis[1], axis[0]];
const p = (u, v) => [axis[0] * u + across[0] * v, axis[1] * u + across[1] * v];
const west = (u) => facade(p(u, 0), across);
const y = (height) => floor + height;
const center = ([a, b]) => (a + b) / 2;

function lancet(out, f, u, h, width, height, level, depth = 0.035) {
  if (level < 3) {
    pane(out, f, u, y(h), width, height, {
      head: 'pointed',
      level,
      panel: 'glass',
      frame: 'cut',
      field: glass,
      surround: carved,
      depth,
    });
    return;
  }
  opening(out, f, u, y(h), width, height, {
    head: 'pointed',
    rise: Math.min(width * 0.83, height * 0.53),
    d: depth,
    glassSlot: 'glass',
    frameSlot: 'cut',
    glass,
    frame: carved,
    frameWidth: 0.17,
    frameDepth: 0.15,
    sill: false,
    mullions: width < 1.9 ? 0 : 1,
    mullionColor: carved,
  });
}

function ornament(out, p, radius, low, high, level, tint = carved) {
  const count = level === 3 ? 6 : 4;
  const ring = Array.from({ length: count }, (_, i) => {
    const a = Math.PI / count + (2 * Math.PI * i) / count;
    return [p[0] + radius * Math.cos(a), p[1] + radius * Math.sin(a)];
  });
  const neck = low + (high - low) * 0.5;
  loft(
    out,
    'cut',
    ring,
    [
      [y(low), 1],
      [y(neck), 0.82],
      [y(high), 0],
    ],
    tint,
  );
}

const largeParts = new Set([776871199, 776871201, 776871202, 776871205, 776871206, 776871207]);
const shellPieces = new Set([
  ...largeParts,
  776871196,
  776871197,
  776940151,
  776940152,
  776940153,
  776940154,
  776949477,
  776949478,
  ...Array.from({ length: 14 }, (_, i) => 776940155 + i),
]);
function shell(out, mesh, id, level) {
  const s = parts[id];
  const eave = s.height - s.roof;
  extrude(mesh, 'wall', s.ring, y(-1.4), y(eave), limestone, { top: !s.roof });
  if (s.shape === 'gabled' && s.ring.length === 4) {
    const rotateRidge = id >= 776940155 && id <= 776940168;
    gableOverQuad(
      out,
      'slate',
      s.ring,
      y(eave),
      y(s.height),
      slate,
      { overhang: 0.13, endSlot: 'cut', endColor: limestone },
      rotateRidge,
    );
  } else if (s.roof)
    loft(
      out,
      'slate',
      s.ring,
      [
        [y(eave), 1.014],
        [y(s.height), 0],
      ],
      slate,
    );
  if (level < 1) return;
  const clerestory = id === 776871206 || id === 776871207 || id === 776871205;
  const chapel = !largeParts.has(id);
  if (!chapel && !clerestory) return;
  if (level === 1 && chapel) return;
  const ring = outwardRing(s.ring);
  for (const [i, start] of ring.entries()) {
    const next = ring[(i + 1) % ring.length];
    const f = wallFace(start, next);
    if (f.length < 2.8) continue;
    if (clerestory && id !== 776871205 && f.length < 19) continue;
    if (chapel && f.length > 10 && level < 3) continue;
    // Only the outside of each chapel receives the tall lancets.
    if (chapel) {
      const u = ((start[0] + next[0]) * axis[0] + (start[1] + next[1]) * axis[1]) * 0.5;
      const v = ((start[0] + next[0]) * across[0] + (start[1] + next[1]) * across[1]) * 0.5;
      const naveChapel = id >= 776940163 && id <= 776940168;
      if (naveChapel ? Math.abs(v - 29.7) < 15.4 || f.length > 12 : u < 94 && v > 12.7 && v < 46.8)
        continue;
    }
    const count = clerestory ? Math.max(1, Math.round(f.length / (level === 1 ? 20.2 : 7.55))) : 1;
    for (let j = 0; j < count; j++) {
      const at = (f.length * (j + 0.5)) / count;
      const w = Math.min(3.41, (f.length / count) * 0.68);
      lancet(out, f, at, clerestory ? 31.08 : 7.15, w, clerestory ? 10.85 : 12.08, level);
      if (level >= 2 && chapel && f.length < 10.2 && i % 2 === 0) {
        const [x, , z] = f.P(f.length - 0.21, 0, 0.24);
        fbox(
          out,
          'cut',
          f,
          f.length - 0.67,
          f.length + 0.16,
          y(4.1),
          y(eave + 0.23),
          -0.06,
          0.56,
          old,
        );
        ornament(out, [x, z], 0.44, eave - 0.14, eave + 3.19, level);
      }
    }
    if (level === 3 && chapel)
      fbox(
        out,
        'cut',
        f,
        0.02,
        f.length - 0.02,
        y(eave - 0.52),
        y(eave - 0.18),
        0.015,
        0.21,
        carved,
      );
  }
}

function portal(out, f, u, half, height, level, depth = 1.72) {
  const spring = height * 0.57;
  const profile = [
    [-half, 0],
    ...pointedArch(half, height - spring, [2, 3, 6, 9][level]).map(([a, h]) => [a, spring + h]),
    [half, 0],
  ];
  fbox(
    out,
    'base',
    f,
    u - half - 0.33,
    u + half + 0.33,
    y(-0.43),
    y(0.115),
    0.014,
    depth + 0.63,
    base,
  );
  pane(out, f, u, y(0.13), half * 1.98, height - 0.24, {
    head: 'pointed',
    level: Math.max(1, level),
    panel: 'wall',
    frame: 'wall',
    field: shadow,
    surround: old,
    depth: 0.043,
  });
  const doors = half * 0.45;
  const lintel = height * 0.385;
  for (const side of [-1, 1]) {
    const a = u + side * doors * 0.5;
    fbox(
      out,
      'door',
      f,
      a - doors * 0.46,
      a + doors * 0.46,
      y(0.14),
      y(lintel),
      0.021,
      0.28,
      redOak,
    );
    if (level >= 2)
      for (const t of [-0.27, 0, 0.27]) {
        const b = a + doors * t;
        fbox(
          out,
          'door',
          f,
          b - 0.018,
          b + 0.018,
          y(0.27),
          y(lintel - 0.11),
          0.279,
          0.315,
          rgb('693231'),
        );
      }
  }
  if (level > 1) {
    const lintelTop = lintel + 0.58;
    fbox(
      out,
      'cut',
      f,
      u - half * 0.89,
      u + half * 0.89,
      y(lintel + 0.14),
      y(lintelTop),
      0.07,
      0.33,
      old,
    );
    const accent = (h) => y(h + lintelTop);
    for (const [lift, width, count] of [
      [0.22, 0.82, 7],
      [1.37, 0.73, 6],
      [2.46, 0.61, 5],
    ]) {
      const span = half * width;
      fbox(out, 'cut', f, u - span, u + span, accent(lift), accent(lift + 0.095), 0.065, 0.23, old);
      if (level === 3)
        for (let i = 0; i < count; i++) {
          const at = u - span + (2 * span * (i + 0.5)) / count;
          const radius = half * 0.051;
          fbox(
            out,
            'cut',
            f,
            at - radius,
            at + radius,
            accent(lift + 0.16),
            accent(lift + 0.9),
            0.068,
            0.25,
            old,
          );
        }
    }
  }
  const sample = ([a, h], i) =>
    f.P(u + a * (1 + i * 0.06), y(h * (1 + i * 0.039) + 0.08), 0.28 + (depth * i) / 3);
  const step = level > 1 ? 1 : 3;
  for (let fold = step; fold <= 3; fold += step) {
    for (let i = 0; i < profile.length - 1; i++) {
      const a = profile[i],
        b = profile[i + 1];
      quad4(
        out,
        'cut',
        sample(a, fold - step),
        sample(b, fold - step),
        sample(b, fold),
        sample(a, fold),
        fold % 2 ? carved : old,
      );
    }
  }
  const edge = (point, fraction) => {
    const [a, h] = point;
    return f.P(
      u + a * (1.18 + 0.093 * fraction),
      y(h * (1.117 + 0.035 * fraction) + 0.08),
      depth + 0.28,
    );
  };
  for (let i = 0; i < profile.length - 1; i++) {
    quad4(
      out,
      'cut',
      edge(profile[i], 0),
      edge(profile[i + 1], 0),
      edge(profile[i + 1], 1),
      edge(profile[i], 1),
      carved,
    );
  }
}

function stackBand(out, f, u0, u1, elevation, depth = 0.3) {
  fbox(out, 'cut', f, u0, u1, y(elevation - 0.14), y(elevation + 0.16), -0.07, depth, carved);
}

function gallery(out, f, u0, u1, bottom, top, level, figures) {
  const count = Math.round((u1 - u0) / (figures ? 1.35 : 2.06));
  const pitch = (u1 - u0) / count;
  for (let i = 0; i < count; i++) {
    const u = u0 + pitch * (i + 0.5);
    lancet(out, f, u, bottom, pitch * 0.72, top - bottom, Math.min(level, 2), 0.026);
    if (figures) {
      fbox(out, 'cut', f, u - 0.18, u + 0.18, y(bottom + 0.36), y(top - 1.24), 0.044, 0.36, old);
      const [x, , z] = f.P(u, 0, 0.25);
      ornament(out, [x, z], 0.225, top - 1.51, top - 0.62, level, carved);
    }
  }
  for (const h of [bottom - 0.12, top + 0.23]) stackBand(out, f, u0, u1, h, 0.39);
}

function westFront(out, level) {
  const { line, middle, north, south } = site.west;
  const f = west(line);
  const u = center(middle);
  fbox(out, 'wall', f, ...middle, y(-2.3), y(50), -7.09, 0, limestone);
  if (level === 0) return;
  portal(out, f, center(north) + 0.64, 3.03, 12.7, level, 1.72);
  portal(out, f, u, 5.2, 18.5, level, 2.14);
  portal(out, f, center(south) - 0.64, 3.06, 12.8, level, 1.72);
  oculus(out, f, u, y(39.12), 5.1, {
    level,
    frame: 'cut',
    border: carved,
    panel: 'glass',
    field: glass,
    ribs: 12,
    depth: 0.055,
  });
  for (const e of [20.85, 28.43, 33.55, 46.77, 49.22])
    stackBand(out, f, north[0], south[1], e, 0.41);
  if (level < 2) return;
  gallery(out, f, middle[0] + 0.53, middle[1] - 0.49, 21.68, 27.3, level, false);
  gallery(out, f, north[0] + 0.52, south[1] - 0.55, 28.72, 33.28, level, true);
  gallery(out, f, middle[0] + 0.44, middle[1] - 0.5, 46.92, 49.7, level, false);
  for (const x of [north[0] + 0.46, middle[0] - 0.48, middle[1] + 0.5, south[1] - 0.46]) {
    fbox(out, 'cut', f, x - 0.42, x + 0.42, y(0.38), y(26.05), -0.2, 1.12, old);
    const [a, , b] = f.P(x, 0, 0.56);
    ornament(out, [a, b], 0.73, 25.68, 33.62, level);
  }
}

function bellStage(out, f, base, top, level, open) {
  if (!open) {
    fbox(out, 'wall', f, 0, f.length, y(base), y(top), -0.65, 0, limestone);
    return;
  }
  const width = f.length * 0.255;
  const half = width / 2;
  const springs = base + (top - base) * 0.72;
  const rise = Math.min((top - base) * 0.21, half * 1.53);
  const stations = [f.length * 0.28, f.length * 0.72];
  const stonePanel = (a, b) => fbox(out, 'wall', f, a, b, y(base), y(top), -0.64, 0, limestone);
  stonePanel(0, stations[0] - half);
  stonePanel(stations[0] + half, stations[1] - half);
  stonePanel(stations[1] + half, f.length);
  for (const u of stations) {
    const arch = pointedArch(half, rise, [1, 2, 5, 7][level]);
    for (let i = 0; i < arch.length - 1; i++) {
      const [a, h] = arch[i],
        [b, k] = arch[i + 1];
      const A = f.P(u + a, y(springs + h)),
        B = f.P(u + b, y(springs + k));
      const C = f.P(u + b, y(top)),
        D = f.P(u + a, y(top));
      quad4(out, 'wall', A, B, C, D, limestone);
      quad4(
        out,
        'cut',
        B,
        A,
        f.P(u + a, y(springs + h), -0.65),
        f.P(u + b, y(springs + k), -0.65),
        old,
      );
    }
    fbox(out, 'cut', f, u - half, u + half, y(base - 0.22), y(base), -0.54, 0.16, carved);
  }
}

function westTowers(out, mesh, level) {
  for (const [id, high] of [
    [776871204, 66.12],
    [776871203, 61.8],
  ]) {
    const ring = outwardRing(parts[id].ring);
    const band = high > 65 ? 62.86 : 58.58;
    if (level === 0) {
      extrude(mesh, 'wall', ring, y(-2.59), y(band), limestone, { top: false });
      loft(
        out,
        'slate',
        ring,
        [
          [y(band), 1.03],
          [y(band + 0.9), 0.74],
        ],
        slate,
        true,
      );
      for (const p of ring) ornament(out, p, 0.62, band - 0.49, high, level);
      continue;
    }
    extrude(mesh, 'wall', ring, y(-2.59), y(35.12), limestone);
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      const f = wallFace(a, b);
      const facingWest = f.normal[0] * axis[0] + f.normal[1] * axis[1] < -0.72;
      const visible = level === 3 || facingWest;
      bellStage(out, f, 35.12, 46.96, level, visible);
      bellStage(out, f, 48.02, band, level, visible);
      fbox(out, 'wall', f, 0, f.length, y(46.96), y(48.02), -0.66, 0.07, limestone);
      stackBand(out, f, 0, f.length, band, 0.26);
      if (level > 0) {
        for (const u of [0.43, f.length - 0.44])
          fbox(out, 'cut', f, u - 0.35, u + 0.35, y(34.99), y(band + 0.26), -0.09, 0.35, carved);
        if (level > 1)
          for (let j = 1; j < 5; j++) {
            const u = (j * f.length) / 5;
            const [x, , z] = f.P(u, 0, 0.057);
            ornament(out, [x, z], 0.2, band + 0.12, band + 1.61, level);
          }
      }
      ornament(out, a, 0.62, band - 0.49, high, level);
    }
    extrude(mesh, 'slate', ring, y(band - 0.43), y(band + 0.38), slate);
  }
}

function transept(out, level) {
  if (level < 1) return;
  for (const { sign, v, doorstep } of site.transepts) {
    const f = facade(
      p(48.85, v),
      axis.map((a) => a * sign),
    );
    const entry = { ...f, P: (u, h, d = 0) => f.P(u, h + doorstep, d) };
    portal(out, entry, 0, 4.21, 13.72, level, 1.05);
    oculus(out, f, 0, y(34.28), 4.55, {
      level,
      frame: 'cut',
      border: carved,
      panel: 'glass',
      field: glass,
      ribs: 10,
      depth: 0.058,
    });
    for (const x of [-6.9, 6.9]) {
      fbox(out, 'cut', f, x - 0.56, x + 0.56, y(2.18), y(44.63), -0.15, 0.79, old);
      const [a, , b] = f.P(x, 0, 0.24);
      ornament(out, [a, b], 0.68, 43.16, 49.12, level);
    }
    if (level > 1) {
      for (const x of [-5, -2.5, 0, 2.5, 5]) lancet(out, f, x, 20.94, 1.55, 7.12, level);
      stackBand(out, f, -8, 8, 29.14, 0.41);
    }
  }
}

function bridge(out, f, lower, level) {
  const count = [1, 2, 4, 10][level];
  const h = lower ? 18.65 : 28.26;
  const gain = lower ? 8.32 : 12.8;
  const r = lower ? 0.38 : 0.66;
  const z = (t) => h + gain * Math.sin(Math.PI * t * 0.466);
  for (let i = 0; i < count; i++) {
    const a = i / count,
      b = (i + 1) / count;
    const p = f.P(a * f.length, y(z(a)), r),
      q = f.P(b * f.length, y(z(b)), r);
    const R = f.P(b * f.length, y(z(b) + 1.04), r),
      S = f.P(a * f.length, y(z(a) + 1.04), r);
    const l = f.P(a * f.length, y(z(a)), -r),
      m = f.P(b * f.length, y(z(b)), -r);
    const M = f.P(b * f.length, y(z(b) + 1.04), -r),
      L = f.P(a * f.length, y(z(a) + 1.04), -r);
    quad4(out, 'wall', p, q, R, S, limestone);
    quad4(out, 'wall', m, l, L, M, old);
    if (level > 0) {
      quad4(out, 'cut', S, R, M, L, carved);
      quad4(out, 'cut', q, p, l, m, old);
    }
  }
}

function buttress(out, b, index, level) {
  if (level === 0 && index % 3 !== 0) return;
  if (level === 1 && !b.radial && index % 3 === 1) return;
  const f = wallFace(b.from, b.to);
  fbox(out, 'wall', f, -1.07, 0.48, y(-1.28), y(29.87), -0.76, 0.76, limestone);
  bridge(out, f, false, level);
  if (b.double && level > 1) bridge(out, f, true, level);
  if (level > 1 || (level === 1 && b.radial))
    ornament(out, b.from, 0.68, 28.92, b.radial ? 37.61 : 35.64, level);
}

function crossing(out, level) {
  const loc = site.spire.center;
  const ring = (r, count = 8) =>
    Array.from({ length: count }, (_, i) => {
      const a = (Math.PI * 2 * i) / count + 0.19;
      return [loc[0] + r * Math.cos(a), loc[1] + r * Math.sin(a)];
    });
  const shape = ring(3.68, level === 0 ? 6 : 8);
  loft(
    out,
    'lead',
    shape,
    [
      [y(51.91), 1.03],
      [y(58.65), 1],
      [y(61.23), 0.86],
      [y(64.72), 0.78],
      [y(72.74), 0.72],
      [y(77.65), 0.57],
      [y(90.5), 0.37],
      [y(104.1), 0.16],
      [y(111.16), 0.043],
    ],
    lead,
  );
  if (level > 0) {
    for (const [i, a] of shape.entries()) {
      const b = shape[(i + 1) % shape.length];
      const f = wallFace(a, b);
      ornament(out, a, 0.54, 59.12, 71.8, level, old);
      const wall = { ...f, P: (u, h, d = 0) => f.P(u, h, d - 0.75) };
      lancet(out, wall, f.length / 2, 61.35, f.length * 0.45, 7.05, level, 0.065);
    }
  }
  const f = facade(loc, axis);
  fbox(out, 'lead', f, -0.09, 0.09, y(110.82), y(site.spire.top), -0.095, 0.095, lead);
  if (level > 0) fbox(out, 'lead', f, -0.63, 0.63, y(111.96), y(112.12), -0.063, 0.063, lead);
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  const footprint = level < 2 ? site.outlineCoarse : site.outlineStreet;
  extrude(mesh, 'base', footprint, y(-5.5), y(0.39), base, { top: level > 1 });
  for (const id of shellPieces) {
    if (level === 0 && !largeParts.has(id) && id !== 776871197 && id !== 776871196) continue;
    if (level === 1 && id >= 776940155 && id <= 776940168 && id % 2 === 0) continue;
    shell(out, mesh, id, level);
  }
  westFront(out, level);
  westTowers(out, mesh, level);
  transept(out, level);
  site.buttresses.forEach((b, i) => {
    buttress(out, b, i, level);
  });
  crossing(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
