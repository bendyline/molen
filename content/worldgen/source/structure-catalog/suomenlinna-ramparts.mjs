import { beam } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.97 },
  stone: { slot: 'trim', graph: 'stone_granite', roughness: 0.93 },
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.99 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
};
const C = {
  rubble: rgb('91847c'),
  lower: rgb('817870'),
  cap: rgb('ada595'),
  inner: rgb('71695e'),
  turf: rgb('878a64'),
  taller: rgb('878575'),
  iron: rgb('858681'),
  bands: ['978981', '887973', '988d83', '87776e', '8e867c'].map(rgb),
};
const mix = (a, b, t) => a + (b - a) * t;
const xz = ([x, , z]) => [x, z];

function throat(out, F, at, band, level) {
  const { low, high, inset: depth } = band;
  const width = level === 0 ? 0.8 : 0.86,
    r = width / 2,
    spring = low + 0.46,
    rise = 0.31;
  const arc = roundArch(r, [4, 4, 8, 12][level]);
  const P = (x, y, d = 0) => F.P(at + x, y, depth + d);
  const render = (slot, a, b, c, d, color) => quad4(out, slot, a, b, c, d, color);
  for (let i = 0; i + 1 < arc.length; i++) {
    const [x, y] = arc[i],
      [z, w] = arc[i + 1];
    const a = spring + (y / r) * rise,
      b = spring + (w / r) * rise;
    render('rubble', P(x, a), P(z, b), P(z, high), P(x, high), C.rubble);
    render('ashlar', P(z, b), P(x, a), P(x, a, -0.43), P(z, b, -0.43), C.inner);
    if (level >= 1)
      render(
        'stone',
        P(x, a, 0.015),
        P(z, b, 0.015),
        P(z * 1.24, b + 0.115, 0.02),
        P(x * 1.24, a + 0.115, 0.02),
        C.cap,
      );
  }
  render('ashlar', P(-r, spring), P(-r, low), P(-r, low, -0.43), P(-r, spring, -0.43), C.inner);
  render('ashlar', P(r, low), P(r, spring), P(r, spring, -0.43), P(r, low, -0.43), C.inner);
  render('stone', P(-r, low, -0.42), P(-r, low), P(r, low), P(r, low, -0.42), C.cap);
  render(
    'shadow',
    P(-r, low, -0.44),
    P(r, low, -0.44),
    P(r, spring + rise, -0.44),
    P(-r, spring + rise, -0.44),
    C.inner,
  );
}

function facing(out, F, A, B, hasOpenings, level, color) {
  const T = (u) => mix(A.crest, B.crest, u / F.length);
  const L = (u) => T(u) - 0.62;
  const heightAt = (u) => mix(A.shoulder, B.shoulder, u / F.length);
  const lower = (a, b, y, h, slot, tint, d = -0.21) =>
    quad4(out, slot, F.P(a, y(a), d), F.P(b, y(b), d), F.P(b, h(b), d), F.P(a, h(a), d), tint);
  quad4(
    out,
    'rubble',
    F.P(0, A.base, 0),
    F.P(F.length, B.base, 0),
    F.P(F.length, B.shoulder, -0.21),
    F.P(0, A.shoulder, -0.21),
    C.lower,
  );
  const n = hasOpenings && F.length >= 5.2 ? Math.min(4, Math.max(1, Math.round(F.length / 8))) : 0;
  let a = 0;
  for (let i = 0; i < n; i++) {
    const u = (F.length * (i + 1)) / (n + 1),
      r = level === 0 ? 0.4 : 0.43,
      b = u - r,
      c = u + r;
    const low = Math.min(L(b), L(c)) - 1.5;
    const high = Math.min(L(b), L(c)) - 0.18;
    if (low <= Math.max(heightAt(b), heightAt(c)) + 0.1) continue;
    lower(a, b, heightAt, L, 'rubble', color);
    lower(b, c, heightAt, () => low, 'rubble', color);
    lower(b, c, () => high, L, 'rubble', color);
    throat(out, F, u, { low, high, inset: -0.21 }, level);
    a = c;
  }
  lower(a, F.length, heightAt, L, 'rubble', color);
  lower(0, F.length, L, (u) => T(u) - 0.38, 'ashlar', C.cap, -0.16);
  lower(0, F.length, (u) => T(u) - 0.38, T, 'turf', C.turf, -0.16);
}

function traverse(out, F, H, t, level) {
  const [, fraction, width, depth, height] = t;
  const half = Math.min(width / 2, F.length * 0.36),
    u = F.length * fraction;
  const center = Math.min(F.length - half - 0.07, Math.max(u, half + 0.07));
  const low = Math.min(H.a, H.b) - 0.21,
    high = mix(H.a, H.b, center / F.length) + height;
  const a = center - half,
    b = center + half;
  fbox(out, 'rubble', F, a, b, low, high - 0.29, -depth - 0.43, -0.36, C.rubble);
  fbox(out, 'stone', F, a - 0.11, b + 0.11, high - 0.31, high - 0.2, -depth - 0.52, -0.23, C.cap);
  const roof = [
    xz(F.P(a - 0.07, 0, -depth - 0.42)),
    xz(F.P(a - 0.07, 0, -0.29)),
    xz(F.P(b + 0.07, 0, -0.29)),
    xz(F.P(b + 0.07, 0, -depth - 0.42)),
  ];
  extrude(out, 'turf', roof, high - 0.21, high, C.taller);
  if (level >= 2)
    fbox(out, 'ashlar', F, a + 0.3, b - 0.3, high - 0.58, high - 0.48, -0.39, -0.28, C.cap);
  return { center, high, depth: depth / 2 + 0.34 };
}

export function buildRampart(builder, site, level) {
  const out = withFootprintCaps(builder);
  const originalIndex = new Map(site.outline.map((p, i) => [p.join(','), i]));
  const perimeter = outwardRing(site.outline);
  const faces = perimeter.map((p, i) => wallFace(p, perimeter[(i + 1) % perimeter.length]));
  const profile = perimeter.map((p) => site.profile[originalIndex.get(p.join(','))]);
  for (let i = 0; i < faces.length; i++) {
    const a = profile[i],
      j = (i + 1) % faces.length,
      b = profile[j],
      F = faces[i];
    const start = originalIndex.get(a.point.join(',')),
      end = originalIndex.get(b.point.join(','));
    const id = (start + 1) % faces.length === end ? start : end;
    const shoulderA = mix(a.base, a.crest, 0.28);
    const shoulderB = mix(b.base, b.crest, 0.28);
    facing(
      out,
      F,
      { ...a, shoulder: shoulderA },
      { ...b, shoulder: shoulderB },
      site.embrasureEdges.includes(id),
      level,
      C.bands[id % C.bands.length],
    );
    // Join the battered faces where two fronts meet.
    const previous = faces[(i + faces.length - 1) % faces.length];
    const P = (d, y) => F.P(0, y, d),
      Q = (d, y) => previous.P(previous.length, y, d);
    if (Math.abs(F.along[0] * previous.along[1] - F.along[1] * previous.along[0]) > 0.01) {
      const p = P(-0.21, shoulderA),
        q = Q(-0.21, shoulderA);
      quad4(out, 'rubble', q, p, P(-0.21, a.crest - 0.62), Q(-0.21, a.crest - 0.62), C.rubble);
      const C0 = P(0, a.base);
      const n = previous.normal[0] * F.along[0] + previous.normal[1] * F.along[1];
      const toe = n > 0 ? [C0, p, q] : [C0, q, p];
      tri(out, 'rubble', toe[0], toe[1], toe[2], C.lower);
      quad4(
        out,
        'stone',
        Q(-0.16, a.crest - 0.62),
        P(-0.16, a.crest - 0.62),
        P(-0.16, a.crest),
        Q(-0.16, a.crest),
        C.cap,
      );
    }
    for (const item of site.traverses.filter((x) => x[0] === id)) {
      const reverse = start !== id;
      const cap = traverse(
        out,
        F,
        { a: a.crest, b: b.crest },
        reverse ? [id, 1 - item[1], ...item.slice(2)] : item,
        level,
      );
      if (site.flag?.[0] === id) {
        beam(
          out,
          'iron',
          F.P(cap.center, cap.high, -cap.depth),
          F.P(cap.center, cap.high + 4.32, -cap.depth),
          level === 0 ? 0.044 : 0.061,
          0.046,
          C.iron,
        );
      }
    }
  }
  const turf = profile.map((p) => p.point);
  const height = new Map(profile.map((p) => [p.point.join(','), p.crest - 0.045]));
  if (
    !out.addCap(
      'turf',
      'palette:#ffffff',
      turf,
      [],
      (p) => height.get(p.join(',')),
      [0, 1, 0],
      (p) => p,
      C.turf,
    )
  )
    throw Error('Suomenlinna rampart cap does not match its mapped perimeter');
}
