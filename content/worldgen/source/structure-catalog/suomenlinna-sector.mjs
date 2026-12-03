import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { passageRoof } from './suomenlinna-passage.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  ashlar: { slot: 'trim', graph: 'stone_granite', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.93 },
  iron: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.59 },
};
const C = {
  rubble: rgb('92837a'),
  ashlar: rgb('a69e8e'),
  charcoal: rgb('665e57'),
  brick: rgb('9b6d5e'),
  plaster: rgb('c5a491'),
  cream: rgb('d2c6ad'),
  iron: rgb('555a57'),
  turf: rgb('8d906b'),
  glass: rgb('545d5d'),
  joint: rgb('716963'),
  variants: ['93837a', '8e8178', 'a09287', '867b72', '99887d'].map(rgb),
};
const xz = ([x, , z]) => [x, z];
const P = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a + (b - a) * t;
const glassPanel = (out, F, u, y, w, h, color) =>
  quad4(
    out,
    'glass',
    F.P(u - w / 2, y, 0.025),
    F.P(u + w / 2, y, 0.025),
    F.P(u + w / 2, y + h, 0.025),
    F.P(u - w / 2, y + h, 0.025),
    color,
  );

function slit(out, W, u, base, top, level) {
  const Y = mix(base, top, 0.64) - 0.22,
    w = Math.min(0.96, W.length * 0.13),
    r = w / 2;
  const arc = roundArch(r, level === 3 ? 9 : 5);
  const Q = (s, y, d = 0) => W.P(u + s, Y + y, d);
  quad4(
    out,
    'glass',
    Q(-r, 0, 0.022),
    Q(r, 0, 0.022),
    Q(r, 0.43, 0.022),
    Q(-r, 0.43, 0.022),
    C.charcoal,
  );
  for (let i = 0; i + 1 < arc.length; i++) {
    const [a, A] = arc[i],
      [b, B] = arc[i + 1];
    tri(out, 'glass', Q(b, 0.43 + B, 0.023), Q(a, 0.43 + A, 0.023), Q(0, 0.43, 0.023), C.charcoal);
    if (level >= 2)
      quad4(
        out,
        'ashlar',
        Q(a, 0.43 + A, 0.042),
        Q(b, 0.43 + B, 0.042),
        Q(b * 1.24, 0.54 + B, 0.044),
        Q(a * 1.24, 0.54 + A, 0.044),
        C.ashlar,
      );
  }
  if (level >= 2)
    fbox(
      out,
      'ashlar',
      W,
      u - r - 0.07,
      u + r + 0.07,
      Y - 0.052,
      Y + 0.035,
      -0.027,
      0.095,
      C.ashlar,
    );
}

function arch(out, p, level) {
  const F = facade(p.origin, p.axis);
  if (p.bent) {
    out.addCap(
      'ashlar',
      'palette:#ffffff',
      p.cut,
      [],
      () => p.grade,
      [0, 1, 0],
      (q) => q,
      C.ashlar,
    );
    for (const [ring, ...holes] of p.vault)
      out.addCap(
        'ashlar',
        'palette:#ffffff',
        ring,
        holes,
        () => p.grade + p.header,
        [0, -1, 0],
        (q) => q,
        C.charcoal,
      );
    return F;
  }
  const ends = passageRoof(out, F, p, p.grade, [4, 7, 10, 14][level], {
    wall: 'rubble',
    vault: 'ashlar',
    wallColor: C.rubble,
    vaultColor: C.charcoal,
  });
  const [a, b] = ends(0),
    r = p.width / 2;
  const Z = (u, d) => F.P(u, p.grade, d);
  quad4(out, 'ashlar', Z(a - 1.18, -r), Z(a - 1.18, r), Z(b + 1.18, r), Z(b + 1.18, -r), C.ashlar);
  if (level === 0) return F;
  const arc = roundArch(r, level >= 2 ? 9 : 6);
  for (const side of [-1, 1]) {
    const at = (d) => ends(Math.max(-r, Math.min(r, d)))[side < 0 ? 0 : 1] + side * 0.064;
    const I = (d, y) => F.P(at(d), p.grade + p.spring + y, d);
    for (let j = 0; j + 1 < arc.length; j++) {
      const [a, A] = arc[j],
        [b, B] = arc[j + 1];
      const factor = p.rise / r;
      const face = [
        I(a, A * factor),
        I(b, B * factor),
        I(b * 1.19, B * factor + 0.175),
        I(a * 1.19, A * factor + 0.175),
      ];
      quad4(out, 'ashlar', ...(side < 0 ? face : face.reverse()), C.ashlar);
    }
  }
  return F;
}

function trim(out, W, a, b, y, h, d, color, slot = 'ashlar') {
  // W comes from the outward polygon, so these narrow bands follow every angled return.
  quad4(out, slot, W.P(a, y(a), d), W.P(b, y(b), d), W.P(b, h(b), d), W.P(a, h(a), d), color);
}
function closeToPassage(F, p, point) {
  if (!F) return false;
  if (p.bent)
    return p.cut.reduce((hit, [x, z], i) => {
      const [a, b] = p.cut[(i + 1) % p.cut.length];
      return z > point[1] !== b > point[1] && point[0] < ((a - x) * (point[1] - z)) / (b - z) + x
        ? !hit
        : hit;
    }, false);
  const delta = point.map((x, i) => x - F.origin[i]);
  const proj = (dir) => dir[0] * delta[0] + dir[1] * delta[1];
  return (
    Math.abs(proj(F.normal)) < p.width * 0.62 &&
    proj(F.along) > p.clip[0] - 0.3 &&
    proj(F.along) < p.clip[1] + 0.3
  );
}

function envelope(out, work, level) {
  const passages = work.passages ?? [];
  if (passages.length) {
    const foot = Math.min(work.base, ...passages.map((p) => p.grade - 0.34));
    for (const [ring, ...holes] of work.wallPieces)
      extrude(out, 'rubble', ring, foot, work.lintel, C.rubble, { holes, top: false });
  }
  const frames = passages.map((p) => ({ p, F: arch(out, p, level) }));
  const inPassage = (point) => frames.some(({ p, F }) => closeToPassage(F, p, point));
  const ring = outwardRing(work.outline);
  const profile = new Map(work.profile.map((v, i) => [v.point.join(','), { ...v, index: i }]));
  const isRange = !!work.roof,
    rose = work.id === 170508499 || work.id === 170508502 || work.id === 170508500;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      W = wallFace(a, b);
    if (W.length < 0.006) continue;
    const A = profile.get(a.join(',')),
      B = profile.get(b.join(','));
    const start = (A.index + 1) % ring.length === B.index ? A.index : B.index;
    const low = passages.length ? () => work.lintel : (u) => mix(A.base, B.base, u / W.length);
    const high = (u) => mix(A.top, B.top, u / W.length);
    const tint = C.variants[start % C.variants.length];
    if (level === 0)
      trim(
        out,
        W,
        0,
        W.length,
        low,
        high,
        0,
        isRange ? (rose ? C.plaster : C.cream) : tint,
        isRange ? 'plaster' : 'rubble',
      );
    else if (isRange || work.upperBrick) {
      const topPart = isRange ? 1.64 : 1.05;
      const cut = (u) => Math.max(low(u) + 0.05, high(u) - topPart);
      trim(out, W, 0, W.length, low, cut, 0, tint, 'rubble');
      trim(
        out,
        W,
        0,
        W.length,
        cut,
        high,
        0,
        work.upperBrick ? C.brick : rose ? C.plaster : C.cream,
        work.upperBrick ? 'brick' : 'plaster',
      );
      if (level >= 1 && W.length >= 0.8)
        trim(
          out,
          W,
          0.025,
          W.length - 0.025,
          (u) => high(u) - 0.185,
          (u) => high(u) - 0.038,
          0.058,
          C.ashlar,
        );
    } else {
      const cut = (u) => Math.max(low(u) + 0.035, high(u) - 0.29);
      trim(out, W, 0, W.length, low, cut, 0, tint, 'rubble');
      trim(out, W, 0, W.length, cut, high, 0.026, C.ashlar);
      if (level >= 2 && W.length > 2.61) {
        const w = Math.min(0.245, W.length / 8);
        for (const [a, b] of [
          [0.015, w],
          [W.length - w, W.length - 0.015],
        ])
          trim(out, W, a, b, (u) => low(u) + 0.016, cut, 0.035, C.ashlar);
      }
    }
    if (!isRange) {
      if (level >= 1 && work.fronts.includes(start) && W.length > 6) {
        const n = level === 1 ? 1 : Math.min(4, Math.round(W.length / 11));
        for (let j = 0; j < n; j++) {
          const u = (W.length * (j + 1)) / (n + 1),
            y = mix(A.base, B.base, u / W.length);
          if (high(u) - y > 1.55 && !inPassage(xz(W.P(u, 0)))) slit(out, W, u, y, high(u), level);
        }
      }
      continue;
    }
    if (W.length < (level === 0 ? 8.25 : 2.45)) continue;
    const n = Math.max(1, Math.round(W.length / (level === 0 ? 7.6 : 4.1)));
    for (let j = 0; j < n; j++) {
      const u = (W.length * (j + 0.5)) / n;
      if (inPassage(xz(W.P(u, 0)))) continue;
      const h = work.roof.eave;
      glassPanel(out, W, u, h - 1.42, 0.88, 0.89, C.glass);
      if (level >= 1) glassPanel(out, W, u, h - 3.14, 0.67, 0.71, C.charcoal);
      if (level >= 2) {
        fbox(out, 'ashlar', W, u - 0.52, u + 0.52, h - 1.53, h - 1.42, 0.008, 0.106, C.ashlar);
        fbox(out, 'iron', W, u - 0.025, u + 0.025, h - 1.41, h - 0.55, 0.023, 0.08, C.iron);
      }
    }
  }
  if (work.roof) roofs(out, work, level);
  else if (
    !out.addCap(
      'turf',
      'palette:#ffffff',
      ring,
      [],
      (p) => profile.get(p.join(',')).top,
      [0, 1, 0],
      (p) => p,
      C.turf,
    )
  )
    throw new Error('A Suomenlinna fort terrace cannot be capped: ' + work.id);
}

function roofs(out, work, level) {
  const roof = work.roof,
    F = facade(roof.origin, roof.axis);
  for (const { rings, slope } of roof.patches) {
    const [outer, ...holes] = rings;
    const height = (p) =>
      Math.max(
        roof.eave,
        roof.peak +
          slope *
            ((p[0] - roof.origin[0]) * roof.normal[0] + (p[1] - roof.origin[1]) * roof.normal[1]),
      );
    if (!out.addCap('iron', 'palette:#ffffff', outer, holes, height, [0, 1, 0], (p) => p, C.iron))
      throw new Error('A Suomenlinna roof cannot be capped: ' + work.id);
    const ring = outwardRing(outer),
      H = roof.eave;
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length],
        A = height(a),
        B = height(b);
      if (
        Math.min(A, B) > roof.peak - 0.007 ||
        Math.max(A, B) < H + 0.0001 ||
        Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.00012
      )
        continue;
      const slot = 'plaster',
        color = work.id === 170508499 ? C.plaster : C.cream;
      if (A - H < 0.0001) tri(out, slot, P(a, H), P(b, H), P(b, B), color);
      else if (B - H < 0.0001) tri(out, slot, P(a, H), P(b, H), P(a, A), color);
      else quad4(out, slot, P(a, H), P(b, H), P(b, B), P(a, A), color);
    }
  }
  if (level < 1) return;
  const along = (p) => (p[0] - F.origin[0]) * F.along[0] + (p[1] - F.origin[1]) * F.along[1];
  const edges = work.outline.map(along),
    min = Math.min(...edges),
    max = Math.max(...edges);
  const n = Math.max(1, Math.round((max - min) / 28));
  for (let i = 0; i < n; i++) {
    const u = min + ((i + 0.55) * (max - min)) / n;
    const at = F.P(u, 0, 0);
    const inside = work.outline.reduce((hit, [x, z], j) => {
      const [a, b] = work.outline[(j + 1) % work.outline.length];
      return z > at[2] !== b > at[2] && at[0] < ((a - x) * (at[2] - z)) / (b - z) + x ? !hit : hit;
    }, false);
    if (!inside) continue;
    fbox(
      out,
      'brick',
      F,
      u - 0.33,
      u + 0.33,
      roof.peak - 0.49,
      roof.peak + 1.12,
      -0.28,
      0.28,
      C.brick,
    );
    if (level >= 2)
      fbox(
        out,
        'ashlar',
        F,
        u - 0.405,
        u + 0.405,
        roof.peak + 0.95,
        roof.peak + 1.18,
        -0.365,
        0.365,
        C.ashlar,
      );
  }
}

export function buildSector(builder, site, level) {
  const out = withFootprintCaps(builder);
  for (const work of site.works) envelope(out, work, level);
}
