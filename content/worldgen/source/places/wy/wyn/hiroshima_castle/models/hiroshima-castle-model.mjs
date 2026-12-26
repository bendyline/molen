import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
  black: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'castle-shutter-shadow',
    roughness: 0.95,
  },
};

const C = {
  wood: rgb('6d5443'),
  dark: rgb('4e4036'),
  woodEnd: rgb('836c52'),
  paleWood: rgb('a18a6c'),
  tile: rgb('66696b'),
  ridge: rgb('545758'),
  tileEnd: rgb('777d80'),
  light: rgb('dcd9c7'),
  chalk: rgb('e7e2d0'),
  shade: rgb('b6b5a5'),
  granite: rgb('a39983'),
  sill: rgb('898574'),
  shadow: rgb('57504a'),
  railing: rgb('5f5850'),
};
const stones = ['9a927a', 'a39983', '968975', 'aea58d', 'a59b89', '919183'].map(rgb);
const F = facade(site.keep.origin, site.keep.axis);
const P = F.P;
const xz = (u, d) => {
  const [x, , z] = P(u, 0, d);
  return [x, z];
};
const mix = (a, b, t) => a + (b - a) * t;
const at = ([x, z], y) => [x, y, z];
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const uv = (p) => [dot(p, F.along), dot(p, F.normal)];
const ring = (cx, cz, hx, hz) => [
  [cx - hx, cz - hz],
  [cx + hx, cz - hz],
  [cx + hx, cz + hz],
  [cx - hx, cz + hz],
];
const areaFaces = (r) => {
  const edge = outwardRing(r);
  return edge.map((p, i) => wallFace(p, edge[(i + 1) % edge.length]));
};
const course = (out, slot, f, a, b, y0, y1, d, tint) =>
  quad4(out, slot, f.P(a, y0, d), f.P(b, y0, d), f.P(b, y1, d), f.P(a, y1, d), tint);

function graniteBatter(out, footprint, center, toe, top, flare, level, openings = []) {
  const corners = outwardRing(footprint);
  const courses = [1, 2, 5, 9][level];
  const point = ([x, z], t) => {
    const q = 1 + flare * ((1 - t) * 0.5 + (1 - t) * (1 - t) * 0.5);
    return [center[0] + (x - center[0]) * q, mix(toe, top, t), center[1] + (z - center[1]) * q];
  };
  for (const [i, a] of corners.entries()) {
    const b = corners[(i + 1) % corners.length];
    const f = wallFace(a, b);
    const span = f.length;
    const entry = openings
      .map((p) => [p[0] - a[0], p[1] - a[1]])
      .find(
        (d) => Math.abs(dot(d, f.normal)) < 1.2 && dot(d, f.along) > 0 && dot(d, f.along) < span,
      );
    const u = entry ? dot(entry, f.along) : 0;
    const runs = entry
      ? [
          [0, u - 3.28],
          [u + 3.28, span],
        ]
      : [[0, span]];
    const along = (u) => [mix(a[0], b[0], u / span), mix(a[1], b[1], u / span)];
    for (const [start, end] of runs) {
      if (end <= start) continue;
      const blocks =
        level < 2 ? 1 : Math.max(1, Math.floor((end - start) / (level === 2 ? 4.5 : 2.6)));
      for (let row = 0; row < courses; row++) {
        const lo = row / courses;
        const hi = (row + 1) / courses;
        for (let j = 0; j < blocks; j++) {
          const p = along(mix(start, end, j / blocks));
          const q = along(mix(start, end, (j + 1) / blocks));
          quad4(
            out,
            'stone',
            point(p, lo),
            point(q, lo),
            point(q, hi),
            point(p, hi),
            level < 2 ? C.granite : stones[(i * 7 + row * 3 + j) % stones.length],
          );
        }
      }
    }
  }
}

function roof(
  out,
  u,
  v,
  w,
  d,
  eave,
  rise,
  level,
  { long = 'u', hip = 0.54, curls = 0.53, rafters = true } = {},
) {
  const steps = [1, 2, 3, 5][level],
    sides = [1, 2, 3, 4][level];
  const topW = long === 'u' ? w * hip : 0.065;
  const topD = long === 'u' ? 0.065 : d * hip;
  const rings = Array.from({ length: steps + 1 }, (_, j) => {
    const t = j / steps;
    const corners = ring(u, v, mix(w, topW, t), mix(d, topD, t));
    return corners.flatMap(([x, z], i) =>
      Array.from({ length: sides }, (_, k) => {
        const s = k / sides,
          n = corners[(i + 1) % 4];
        const flare = Math.pow(Math.abs(2 * s - 1), 3) * (1 - t) * (1 - t) * curls;
        return P(mix(x, n[0], s), eave + rise * Math.pow(t, 1.6) + flare, mix(z, n[1], s));
      }),
    );
  });
  for (let j = 0; j < steps; j++) {
    const low = rings[j],
      high = rings[j + 1];
    for (const [i, a] of low.entries()) {
      const k = (i + 1) % low.length;
      quad4(out, 'roof', a, high[i], high[k], low[k], i % 2 ? C.tile : C.tileEnd);
    }
  }
  const lip = rings[0];
  for (const [i, a] of lip.entries()) {
    const b = lip[(i + 1) % lip.length];
    const lower = (p) => [p[0], p[1] - 0.25, p[2]];
    const inner = (p) => {
      const [x, z] = uv([p[0], p[2]]);
      return P(mix(u, x, 0.74), eave - 0.57, mix(v, z, 0.74));
    };
    quad4(out, 'plaster', lower(b), lower(a), a, b, C.chalk);
    if (level > 0) quad4(out, 'plaster', lower(a), lower(b), inner(b), inner(a), C.shade);
    if (rafters && level >= 2) {
      const n = Math.max(
        2,
        Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / (level === 2 ? 1.18 : 0.69)),
      );
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n;
        const s = a.map((x, i) => mix(x, b[i], t));
        beam(out, 'plaster', inner(s), [s[0], s[1] - 0.28, s[2]], 0.13, 0.13, C.light);
      }
    }
  }
  const A = long === 'u' ? P(u - topW, eave + rise, v) : P(u, eave + rise, v - topD);
  const B = long === 'u' ? P(u + topW, eave + rise, v) : P(u, eave + rise, v + topD);
  beam(out, 'roof', A, B, level === 0 ? 0.25 : 0.29, level === 0 ? 0.16 : 0.31, C.ridge);
  if (level >= 1 && rafters) {
    for (const [i, p] of [A, B].entries()) {
      const h = (i === 0 ? -1 : 1) * (long === 'u' ? 1.0 : 0.74);
      const [x, z] = uv([p[0], p[2]]);
      beam(
        out,
        'roof',
        P(x, p[1] - 0.19, z),
        P(x + (long === 'u' ? h * 0.24 : 0), p[1] + 0.64, z + (long === 'v' ? h * 0.24 : 0)),
        0.22,
        0.22,
        C.ridge,
      );
    }
  }
}

function gable(out, f, mid, span, base, rise, level, { depth = 1.4, wood = false } = {}) {
  const n = [2, 4, 6, 8][level];
  const edge = (i, offset = 0) => {
    const t = i / n,
      s = Math.abs(2 * t - 1);
    return f.P(mid + (t - 0.5) * span, base + rise * Math.pow(1 - s, 1.64) + 0.05 + offset, 0.1);
  };
  const inside = (p) => [p[0] - f.normal[0] * depth, p[1] - 0.06, p[2] - f.normal[1] * depth];
  for (let i = 0; i < n; i++) {
    const a = edge(i),
      b = edge(i + 1);
    quad4(out, 'roof', a, b, inside(b), inside(a), C.tile);
    if (level > 0) quad4(out, 'plaster', edge(i, -0.22), edge(i + 1, -0.22), b, a, C.chalk);
    const l = mid + (i / n - 0.5) * span,
      r = mid + ((i + 1) / n - 0.5) * span;
    quad4(
      out,
      wood ? 'timber' : 'plaster',
      f.P(l, base - 0.23, 0.09),
      f.P(r, base - 0.23, 0.09),
      edge(i + 1, -0.19),
      edge(i, -0.19),
      wood ? C.wood : C.light,
    );
    if (level >= 2) {
      beam(out, 'roof', edge(i, 0.037), edge(i + 1, 0.037), 0.15, 0.13, C.ridge);
    }
  }
  if (level >= 1) {
    const h = rise * 0.46;
    course(
      out,
      'black',
      f,
      mid - span * 0.1,
      mid + span * 0.1,
      base + 0.12,
      base + h,
      0.13,
      C.shadow,
    );
    beam(
      out,
      'timber',
      f.P(mid, base + 0.04, 0.147),
      f.P(mid, base + rise - 0.31, 0.145),
      0.145,
      0.1,
      C.dark,
    );
  }
}

function shutters(out, f, lo, hi, level, keep) {
  const L = f.length;
  if (level === 0) return;
  const count = Math.max(1, Math.round(L / (keep ? 4.12 : 5.2)));
  const step = L / count,
    w = Math.min(step * 0.44, 2.09),
    h = Math.min(1.13, (hi - lo) * 0.36);
  const y = lo + (hi - lo) * 0.34;
  for (let k = 0; k < count; k++) {
    const u = (k + 0.5) * step;
    course(out, 'black', f, u - w / 2, u + w / 2, y, y + h, 0.023, C.shadow);
    if (level >= 2) {
      course(
        out,
        'timber',
        f,
        u - w / 2 - 0.11,
        u + w / 2 + 0.11,
        y - 0.102,
        y + 0.007,
        0.058,
        C.paleWood,
      );
      course(
        out,
        'timber',
        f,
        u - w / 2 - 0.06,
        u + w / 2 + 0.06,
        y + h - 0.009,
        y + h + 0.073,
        0.057,
        C.paleWood,
      );
      const n = level === 3 ? 8 : 5;
      for (let j = 0; j < n; j++) {
        const x = u - w / 2 + 0.06 + ((w - 0.12) * (j + 0.5)) / n;
        course(out, 'timber', f, x - 0.045, x + 0.045, y, y + h, 0.056, C.paleWood);
      }
    }
  }
  if (level >= 2) {
    const beams = Math.max(1, Math.round(L / 2.4));
    for (let j = 1; j < beams; j++) {
      const u = (L * j) / beams;
      course(out, 'timber', f, u - 0.037, u + 0.037, lo + 0.045, y - 0.13, 0.033, C.dark);
    }
    const rows = level === 3 ? 8 : 3;
    for (let j = 1; j <= rows; j++) {
      const y0 = mix(lo + 0.1, y - 0.14, j / (rows + 1));
      course(out, 'timber', f, 0.014, L - 0.014, y0, y0 + 0.035, 0.034, C.woodEnd);
    }
  }
}

function keep(out, level) {
  const k = site.keep,
    {
      center: [u, v],
      crest: y,
    } = k;
  graniteBatter(out, k.stoneTop, xz(u, v), y - k.foundationHeight, y, 0.28, level);
  const cap = withFootprintCaps(out);
  if (
    !cap.addCap(
      'stone',
      'palette:#ffffff',
      k.stoneTop,
      [],
      () => y,
      [0, 1, 0],
      (p) => p,
      C.granite,
    )
  )
    throw Error('Keep plinth failed to triangulate');
  for (const [i, [base, w, d, eave, rise]] of k.tiers.entries()) {
    const h = y + base - 0.11,
      e = y + eave,
      plaster = i === 0 ? 0.42 : i < 4 ? 0.78 : 0.25;
    const r = ring(u, v, w, d).map((p) => xz(...p));
    for (const f of areaFaces(r)) {
      course(out, 'timber', f, 0, f.length, h, e - plaster, 0.0, C.wood);
      course(out, 'plaster', f, 0, f.length, e - plaster, e + 0.16, 0.0, C.light);
      shutters(out, f, h, e - plaster, level, true);
    }
    roof(out, u, v, w + (i === 4 ? 0.93 : 1.29), d + 1.38, e, rise, level, {
      long: i === 4 ? 'v' : 'u',
      hip: i === 4 ? 0.66 : 0.59,
      curls: i === 0 ? 0.28 : 0.59,
      rafters: i > 0,
    });
    if (i >= 1 && i <= 3) {
      const uOffset = i === 1 ? 4.52 : 0;
      const south = facade(xz(u, v + d + 1.28), F.along),
        north = facade(
          xz(u, v - d - 1.28),
          F.along.map((x) => -x),
        );
      gable(out, north, 0, w * (i === 1 ? 1.24 : 1.19), e + 0.22, i === 1 ? 3.62 : 2.75, level, {
        depth: d * 0.54,
      });
      if (i === 1) {
        for (const sign of [-1, 1])
          gable(out, south, sign * uOffset, w * 0.66, e + 0.13, 2.53, level, { depth: d * 0.42 });
      } else gable(out, south, 0, w * 1.17, e + 0.15, 2.44, level, { depth: d * 0.68 });
      if (i < 3) {
        const west = facade(xz(u - w - 1.12, v), F.normal);
        const east = facade(
          xz(u + w + 1.12, v),
          F.normal.map((x) => -x),
        );
        for (const side of [west, east])
          gable(out, side, 0, d * 1.17, e + 0.14, 2.36, level, { depth: w * 0.55 });
      }
    }
    if (i === 4 && level >= 1) {
      for (const f of areaFaces(r)) {
        fbox(out, 'timber', f, -0.2, f.length + 0.2, h + 0.18, h + 0.35, 0.04, 0.56, C.dark);
        fbox(out, 'rail', f, -0.17, f.length + 0.17, h + 1.42, h + 1.53, 0.48, 0.56, C.railing);
        fbox(out, 'rail', f, -0.17, f.length + 0.17, h + 0.96, h + 1.035, 0.485, 0.55, C.railing);
        const n = level === 1 ? 5 : Math.ceil(f.length / (level === 2 ? 1.01 : 0.65));
        for (let j = 0; j <= n; j++) {
          const x = (f.length * j) / n;
          fbox(out, 'rail', f, x - 0.043, x + 0.043, h + 0.33, h + 1.51, 0.48, 0.55, C.railing);
        }
      }
    }
  }
  const [a, b] = k.entrance,
    d = y + 0.01;
  const porchFace = facade(xz(a, b), F.along);
  fbox(out, 'timber', porchFace, -5.4, -1.38, d, d + 3.16, -4.15, 0, C.dark);
  fbox(out, 'timber', porchFace, 1.38, 5.4, d, d + 3.16, -4.15, 0, C.dark);
  fbox(out, 'timber', porchFace, -5.4, 5.4, d + 3.13, d + 3.82, -4.15, 0, C.wood);
  course(out, 'black', porchFace, -1.39, 1.39, d, d + 3.13, -3.93, C.shadow);
  roof(out, a, b - 2.04, 5.9, 2.63, d + 3.75, 2.2, level, {
    long: 'v',
    hip: 0.72,
    curls: 0.32,
    rafters: false,
  });
  gable(out, facade(xz(a, b + 0.61), F.along), 0, 10.85, d + 3.72, 2.62, level, {
    depth: 2.35,
    wood: true,
  });
  approachCanopy(out, level);
}

function approachCanopy(out, level) {
  const v = site.keep.approach.map(uv),
    left = Math.min(...v.map((p) => p[0])),
    right = Math.max(...v.map((p) => p[0]));
  const a = Math.min(...v.map((p) => p[1])),
    b = Math.max(...v.map((p) => p[1]));
  const u = (left + right) / 2,
    y = site.keep.thresholdGrade;
  const f = facade(xz(u, a), F.along);
  const landing = site.keep.entrance[1] - a - 0.08;
  fbox(out, 'stone', f, left - u, right - u, y - 2.76, y - 0.03, landing, b - a, C.sill);
  roof(out, u, (a + b) / 2, (right - left) / 2 + 0.22, (b - a) / 2 + 0.07, y + 2.76, 1.0, level, {
    long: 'v',
    hip: 0.92,
    curls: 0.09,
    rafters: false,
  });
  for (const x of [left + 0.18, right - 0.18]) {
    for (const depth of level === 0 ? [a + 0.2, b - 0.24] : [a + 0.2, (a + b) / 2, b - 0.24]) {
      if (level > 0)
        fbox(
          out,
          'stone',
          F,
          x - 0.253,
          x + 0.253,
          y - 0.2,
          y + 0.42,
          depth - 0.24,
          depth + 0.24,
          C.granite,
        );
      fbox(
        out,
        'timber',
        F,
        x - 0.118,
        x + 0.118,
        level === 0 ? y : y + 0.42,
        y + 2.8,
        depth - 0.118,
        depth + 0.118,
        C.wood,
      );
    }
  }
}

function gate(out, t, level) {
  const [a, b, c, d] = t.bounds,
    u = (a + b) / 2,
    v = (c + d) / 2 - 0.07;
  const bottom = t.grade,
    sill = t.eave - 2.38;
  const width = 2.54;
  for (const [l, r] of [
    [c, v - width],
    [v + width, d],
  ]) {
    fbox(out, 'stone', F, a + 0.23, b - 0.2, bottom - 0.83, bottom + 0.49, l, r, C.granite);
    fbox(out, 'timber', F, a + 0.23, b - 0.2, bottom + 0.48, sill, l, r, C.dark);
  }
  const f = facade(xz(a + 0.12, v), F.normal);
  if (level > 0) {
    fbox(out, 'timber', f, -width - 0.48, -width + 0.06, bottom, sill, 0.03, 0.28, C.wood);
    fbox(out, 'timber', f, width - 0.06, width + 0.48, bottom, sill, 0.03, 0.28, C.wood);
    fbox(out, 'timber', f, -width - 0.5, width + 0.5, sill - 0.33, sill + 0.06, 0.02, 0.29, C.dark);
  }
  fbox(out, 'timber', F, a + 0.15, b - 0.15, sill, t.eave - 0.94, c + 0.18, d - 0.18, C.wood);
  fbox(
    out,
    'plaster',
    F,
    a + 0.12,
    b - 0.12,
    t.eave - 0.94,
    t.eave + 0.18,
    c + 0.17,
    d - 0.17,
    C.light,
  );
  roof(out, u, v, (b - a) / 2 + 0.68, (d - c) / 2 + 0.48, t.eave, t.rise, level, {
    long: 'v',
    hip: 0.75,
  });
  fbox(
    out,
    'stone',
    F,
    a - 0.13,
    b + 0.28,
    bottom - 0.22,
    bottom + 0.065,
    v - width,
    v + width,
    C.sill,
  );
  if (level >= 2) {
    for (const s of [-1, 1]) {
      fbox(
        out,
        'timber',
        F,
        b - 2.4,
        b - 0.11,
        bottom + 0.09,
        sill - 0.39,
        v + s * width - 0.095,
        v + s * width + 0.095,
        C.woodEnd,
      );
      for (const h of [bottom + 0.57, bottom + 1.71, sill - 0.74])
        fbox(
          out,
          'rail',
          F,
          b - 2.42,
          b - 0.13,
          h,
          h + 0.083,
          v + s * width - 0.135,
          v + s * width + 0.135,
          C.railing,
        );
    }
    for (const h of [sill + 0.52, sill + 1.22])
      course(out, 'plaster', f, -width + 0.07, width - 0.07, h, h + 0.108, 0.11, C.chalk);
  }
}

function turrets(out, level) {
  const g = site.towers[0];
  const gEnd = site.bridge.path.at(-1);
  graniteBatter(
    out,
    site.groundsRing,
    xz(125, 282),
    site.bridge.waterY - 1.3,
    site.court,
    0.022,
    level,
    [gEnd],
  );
  gate(out, g, level);
  for (const t of site.towers.slice(1)) {
    const [a, b, c, d] = t.bounds,
      u = (a + b) / 2,
      v = (c + d) / 2,
      gallery = t.kind === 'tamon';
    const woodTop = t.kind === 'taiko' ? t.grade + 2.48 : t.eave - 1.46;
    // The halls stand on a stone base, 1.6 m over the court and down to the foot of the moat wall.
    extrude(out, 'stone', t.ring, site.bridge.waterY - 1.3, t.grade - 0.04, C.granite, {
      top: false,
    });
    extrude(out, 'timber', t.ring, t.grade - 0.04, woodTop, C.dark, { top: false });
    extrude(
      out,
      'plaster',
      t.ring,
      woodTop,
      t.kind === 'taiko' ? t.grade + 4.19 : t.eave + 0.19,
      C.light,
      {
        top: false,
      },
    );
    if (level >= 1)
      for (const f of areaFaces(t.ring)) shutters(out, f, t.grade, woodTop + 0.11, level, false);
    roof(
      out,
      u,
      v,
      (b - a) / 2 + (gallery ? 0.21 : 0.6),
      (d - c) / 2 + 0.48,
      t.kind === 'taiko' ? t.grade + 4.11 : t.eave,
      t.kind === 'taiko' ? 1.59 : t.rise,
      level,
      { long: 'u', hip: gallery ? 0.993 : 0.69, rafters: !gallery },
    );
    if (t.kind === 'hira') {
      const f = facade(xz(u, d + 0.5), F.along);
      gable(out, f, 0, (b - a) * 0.64, t.eave + 0.09, 2.3, level, { depth: 3.34 });
    }
    if (t.kind === 'taiko') {
      const w = (b - a) * 0.377,
        depth = (d - c) * 0.387;
      const upper = ring(u, v, w, depth).map((p) => xz(...p));
      extrude(out, 'plaster', upper, t.grade + 4.26, t.eave + 0.16, C.light, { top: false });
      for (const f of areaFaces(upper)) {
        course(out, 'timber', f, 0, f.length, t.grade + 4.61, t.grade + 6.27, 0.037, C.dark);
        shutters(out, f, t.grade + 4.61, t.grade + 6.28, level, false);
      }
      roof(out, u, v, w + 0.68, depth + 0.71, t.eave, t.rise, level, { long: 'v', hip: 0.76 });
    }
  }
  // The far level keeps the two long walls beside the moat, up to 8 m high, with fewer points.
  for (const { line } of site.gradeBasedRuins)
    if (level) ruinWall(out, line);
    else if (line.length > 10)
      ruinWall(
        out,
        line.filter((_, i) => i % 3 === 0 || i === line.length - 1),
      );
}

/** A mapped retaining wall as a closed stone strip, 0.5 m thick. Each point holds x, z, the top and
 * the foot; the low side lies to the right of the line, as OpenStreetMap draws such walls. */
function ruinWall(out, line) {
  const side = line.slice(1).map(([x, z], i) => {
    const l = Math.hypot(x - line[i][0], z - line[i][1]);
    return [-(z - line[i][1]) / l, (x - line[i][0]) / l];
  });
  const point = (i, d, y) => {
    const n = side[i - 1] ?? side[i],
      m = side[i] ?? n,
      s = Math.max(0.6, 1 + n[0] * m[0] + n[1] * m[1]);
    return [line[i][0] + ((n[0] + m[0]) / s) * d, y, line[i][1] + ((n[1] + m[1]) / s) * d];
  };
  const last = line.length - 1;
  const low = 0.16,
    back = -0.34;
  for (let i = 1; i <= last; i++) {
    const [, , top, foot] = line[i - 1],
      [, , peak, toe] = line[i];
    const a = (d, y) => point(i - 1, d, y),
      b = (d, y) => point(i, d, y);
    quad4(out, 'stone', a(low, top), b(low, peak), b(low, toe), a(low, foot), C.granite);
    quad4(out, 'stone', b(back, peak), a(back, top), a(back, foot), b(back, toe), C.granite);
    quad4(out, 'stone', a(back, top), b(back, peak), b(low, peak), a(low, top), C.sill);
  }
  for (const [i, sign] of [
    [0, 1],
    [last, -1],
  ]) {
    const [, , top, foot] = line[i];
    const face = [
      point(i, back, top),
      point(i, low, top),
      point(i, low, foot),
      point(i, back, foot),
    ];
    quad4(out, 'stone', ...(sign > 0 ? face : face.reverse()), C.granite);
  }
}

function bridge(out, level) {
  const b = site.bridge,
    {
      path,
      length: L,
      width: w,
      deckHeights: [ya, yb],
    } = b;
  const f = facade(path[0], b.axis),
    p = f.P;
  const y = (u) => mix(ya, yb, u / L);
  const span = (left, right, low, high, d0, d1, slot, color) => {
    const q = (u, h, d) => p(u, y(u) + h, d);
    const v0 = q(left, low, d0),
      v1 = q(right, low, d0),
      v2 = q(right, low, d1),
      v3 = q(left, low, d1);
    const a = q(left, high, d0),
      c = q(right, high, d0),
      e = q(right, high, d1),
      g = q(left, high, d1);
    quad4(out, slot, g, e, c, a, color);
    quad4(out, slot, v3, v2, e, g, color);
    quad4(out, slot, v1, v0, a, c, color);
    quad4(out, slot, v0, v3, g, a, color);
    quad4(out, slot, v2, v1, c, e, color);
    quad4(out, slot, v1, v2, v3, v0, color);
  };
  span(0, L, -0.38, 0, -w / 2, w / 2, 'timber', C.wood);
  if (level >= 2) {
    const n = level === 2 ? 15 : 44;
    for (let i = 1; i < n; i++) {
      const u = (L * i) / n;
      quad4(
        out,
        'timber',
        p(u - 0.023, y(u) + 0.015, w / 2 - 0.08),
        p(u + 0.023, y(u) + 0.015, w / 2 - 0.08),
        p(u + 0.023, y(u) + 0.015, -w / 2 + 0.08),
        p(u - 0.023, y(u) + 0.015, -w / 2 + 0.08),
        C.paleWood,
      );
    }
  }
  const n = level === 0 ? 2 : 13;
  for (const side of [-1, 1]) {
    const d = side * (w / 2 - 0.11);
    span(0.02, L - 0.02, 0.81, 0.97, d - 0.098, d + 0.098, 'timber', C.paleWood);
    if (level >= 1) span(0.02, L - 0.02, 0.32, 0.415, d - 0.071, d + 0.071, 'timber', C.woodEnd);
    for (let i = 0; i <= n; i++) {
      const u = mix(0.15, L - 0.15, i / n);
      fbox(
        out,
        'timber',
        f,
        u - 0.084,
        u + 0.084,
        y(u) - 0.09,
        y(u) + 1.09,
        d - 0.082,
        d + 0.082,
        C.paleWood,
      );
    }
  }
  for (const t of level === 0 ? [0.27, 0.73] : [0.1, 0.29, 0.5, 0.72, 0.91]) {
    const u = L * t;
    fbox(
      out,
      'timber',
      f,
      u - 0.23,
      u + 0.23,
      y(u) - 0.58,
      y(u) - 0.35,
      -w / 2 - 0.13,
      w / 2 + 0.13,
      C.dark,
    );
    for (const d of [-w / 2 + 0.65, w / 2 - 0.65])
      fbox(
        out,
        'timber',
        f,
        u - 0.2,
        u + 0.2,
        b.waterY - 1.3,
        y(u) - 0.43,
        d - 0.21,
        d + 0.21,
        C.dark,
      );
  }
}

function build(out, level) {
  keep(out, level);
  turrets(out, level);
  bridge(out, level);
}

export const buildMaster = outward((out) => build(out, 3), { grade: -5 });
export const buildSkyline = outward((out) => build(out, 0), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -5, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -5, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -5 });
