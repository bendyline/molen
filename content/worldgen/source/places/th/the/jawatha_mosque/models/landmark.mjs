import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  patch: { slot: 'wall', graph: 'stucco', roughness: 0.98 },
  limestone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  deck: { slot: 'roof', graph: 'earth_rammed', roughness: 0.97 },
  pine: { slot: 'door', graph: 'wood_plain', roughness: 0.95 },
  shandal: { slot: 'trim', graph: 'wood_log', roughness: 0.96 },
  inset: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
};

const { axis, front, shape: s } = site;
const cream = rgb('d4c3a4'),
  pales = rgb('e4d8c2'),
  stone = rgb('baaa90'),
  buff = rgb('cbb99c');
const wood = rgb('927055'),
  dark = rgb('3f3830'),
  roofTone = rgb('c2beb1'),
  carpet = rgb('9f8b71');
const tint = (c, t) => c.map((p) => Math.max(0, Math.min(1, p + t)));
const W = ([u, y, v]) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => W([u, 0, v]).filter((_, i) => i !== 1);
const ring = (p) => outwardRing(p.map(X));
const faces = (p) => p.map((a, i) => wallFace(a, p[(i + 1) % p.length]));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const rect = (u, v, a, b) =>
  ring([
    [u - a, v - b],
    [u + a, v - b],
    [u + a, v + b],
    [u - a, v + b],
  ]);
const panel = (out, slot, F, a, b, y, h, d, tone) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, h, d), F.P(a, h, d), tone);
const box = (out, slot, ab, cd, y0, y1, c) =>
  extrude(
    out,
    slot,
    ring([
      [ab[0], ab[1]],
      [cd[0], ab[1]],
      [cd[0], cd[1]],
      [ab[0], cd[1]],
    ]),
    y0,
    y1,
    c,
  );

function recess(out, tier, F, { u, a, b, low, top, depth, pointed, door }, limit) {
  const spring = pointed ? top - 0.896 : top;
  const arc = pointed
    ? pointedArch((b - a) / 2, 0.896, tier > 1 ? 6 : 4).map(([x, y]) => [x + u, y + spring])
    : [
        [a, spring],
        [b, spring],
      ];
  const outline = [[a, low], [b, low], ...arc.toReversed()];
  fan(
    out,
    door ? 'pine' : 'inset',
    outline.map(([x, y]) => F.P(x, y, -depth)),
    door ? wood : dark,
  );
  for (const [i, p] of outline.entries()) {
    const q = outline[(i + 1) % outline.length];
    quad4(
      out,
      'plaster',
      F.P(...p, 0),
      F.P(...q, 0),
      F.P(...q, -depth),
      F.P(...p, -depth),
      tint(pales, -0.071),
    );
  }
  for (const [i, [x, y]] of arc.slice(0, -1).entries()) {
    const [q, z] = arc[i + 1];
    quad4(out, 'plaster', F.P(x, y), F.P(q, z), F.P(q, limit), F.P(x, limit), cream);
    if (pointed && tier > 0) {
      const rim = (a, b) => F.P(u + (a - u) * 1.13, spring + (b - spring) * 1.12, 0.012);
      quad4(out, 'plaster', F.P(x, y, 0.012), F.P(q, z, 0.012), rim(q, z), rim(x, y), pales);
    }
  }
  if (door && tier > 0) {
    for (const y of [low + 0.49, low + 1.06, low + Math.min(1.56, spring - low - 0.11)])
      fbox(
        out,
        'pine',
        F,
        a + 0.044,
        b - 0.052,
        y,
        y + 0.043,
        -depth,
        -depth + 0.041,
        tint(wood, -0.109),
      );
    if (tier > 1) {
      const width = (b - a) / 6;
      for (let j = 1; j < 6; j++) {
        const x = a + j * width;
        panel(
          out,
          'pine',
          F,
          x - 0.013,
          x + 0.008,
          low + 0.031,
          spring - 0.02,
          -depth + 0.012,
          tint(wood, -0.113),
        );
      }
      fbox(
        out,
        'inset',
        F,
        u + 0.12,
        u + 0.156,
        low + 0.91,
        low + 1,
        -depth + 0.013,
        -depth + 0.055,
        dark,
      );
    }
  }
}

function flatWing(out, tier, { outline, roof, base, part }) {
  const footprint = ring(outline);
  for (const [i, F] of faces(footprint).entries()) {
    const nWorld = F.normal,
      east = dot(nWorld, axis),
      south = dot(nWorld, front);
    const outer = part === 'primary' && east > 0.96;
    const side = part === 'primary' && south > 0.958;
    const small = part === 'east' && east > 0.91 && F.length > 6;
    const color = tint(cream, ((i % 5) - 2) * 0.013);
    const openings = outer
      ? [
          { at: 0.31, w: 1.68, lower: base + 0.005, height: 2.43, pointed: true, door: true },
          { at: 0.72, w: 0.49, lower: base + 0.77, height: 0.49 },
        ]
      : side
        ? [{ at: 0.31, w: 0.78, lower: base + 0.016, height: 1.92, door: true }]
        : small
          ? [{ at: 0.34, w: 0.74, lower: base + 0.04, height: 1.94, door: true }]
          : [];
    let from = 0;
    for (const { at, w, lower, height, pointed, door } of openings) {
      const u = F.length * at,
        a = u - w / 2,
        b = u + w / 2;
      panel(out, 'plaster', F, from, a, base - 0.69, roof, 0, color);
      panel(out, 'plaster', F, a, b, base - 0.69, lower, 0, color);
      recess(
        out,
        tier,
        F,
        { u, a, b, low: lower, top: lower + height, depth: door ? 0.322 : 0.26, pointed, door },
        roof,
      );
      fbox(out, 'trim', F, from, a, base - 0.084, base + 0.269, -0.015, 0.021, stone);
      if (door)
        fbox(
          out,
          'limestone',
          F,
          a - 0.012,
          b + 0.013,
          lower - 0.108,
          lower - 0.018,
          -0.28,
          0.162,
          pales,
        );
      from = b;
    }
    panel(out, 'plaster', F, from, F.length, base - 0.69, roof, 0, color);
    fbox(out, 'trim', F, from, F.length, base - 0.084, base + 0.269, -0.015, 0.021, stone);
    if (tier > 0) {
      fbox(out, 'plaster', F, 0, F.length, roof - 0.068, roof + 0.044, -0.087, 0.027, pales);
      if (F.length > 4.3)
        for (const g of [0.25, 0.64]) {
          const x = F.length * g;
          fbox(
            out,
            'shandal',
            F,
            x - 0.059,
            x + 0.064,
            roof - 0.327,
            roof - 0.238,
            -0.06,
            0.393,
            tint(wood, -0.041),
          );
        }
      if (tier > 1)
        for (let j = 0; j < Math.floor(F.length / 0.92); j++) {
          const x = 0.14 + j * 0.92,
            y = base + 0.276 + ((i * 11 + j * 5) % 7) * 0.073;
          panel(
            out,
            'patch',
            F,
            x,
            x + 0.23 + (j % 4) * 0.061,
            y,
            y + 0.024,
            0.005,
            tint(buff, ((j % 5) - 2) * 0.008),
          );
        }
    }
  }
  extrude(out, 'plaster', footprint, roof - 0.143, roof + 0.01, buff, {
    bottom: true,
    topSlot: 'deck',
    topColor: roofTone,
  });
}

function turret(out, tier, { center: [u, v], radius, height, base, crenels }, i) {
  const count = [10, 16, 28, 36][tier],
    tau = Math.PI * 2;
  const pa = (a, r, y) => W([u + r * Math.cos(a), y, v + r * Math.sin(a)]);
  const step = tau / count,
    taper = radius * 0.7,
    crown = base + height - 0.24;
  const coarse = [
    [base - 0.37, radius],
    [base + 0.22, radius],
    [crown, taper],
  ];
  for (const [k, [lo, r]] of coarse.slice(0, -1).entries()) {
    const [hi, rr] = coarse[k + 1];
    for (let j = 0; j < count; j++) {
      const a = -j * step,
        b = -(j + 1) * step;
      const paint = tint(k === 0 ? stone : cream, (((i * 7 + j) % 5) - 2) * 0.011);
      quad4(
        out,
        k === 0 ? 'trim' : 'plaster',
        pa(a, r, lo),
        pa(b, r, lo),
        pa(b, rr, hi),
        pa(a, rr, hi),
        paint,
      );
    }
  }
  const roof = ring(
    Array.from({ length: count }, (_, i) => {
      const a = (tau * i) / count;
      return [u + (taper - 0.091) * Math.cos(a), v + (taper - 0.091) * Math.sin(a)];
    }),
  );
  extrude(out, 'plaster', roof, crown - 0.235, crown - 0.164, pales, {
    topSlot: 'deck',
    topColor: tint(roofTone, -0.07),
  });
  const samples = [2, 4, 5, 6][tier],
    peaks = tier === 0 ? 6 : crenels,
    countTop = samples * peaks;
  const h = (j) => crown + 0.245 * Math.pow(Math.sin((Math.PI * (j % samples)) / samples), 0.62);
  for (let j = 0; j < countTop; j++) {
    const a = (-tau * j) / countTop,
      b = (-tau * (j + 1)) / countTop,
      y = h(j),
      z = h(j + 1),
      inner = taper - 0.136;
    quad4(
      out,
      'plaster',
      pa(a, taper, crown - 0.009),
      pa(b, taper, crown - 0.009),
      pa(b, taper, z),
      pa(a, taper, y),
      cream,
    );
    quad4(
      out,
      'plaster',
      pa(a, taper, y),
      pa(b, taper, z),
      pa(b, inner, z),
      pa(a, inner, y),
      pales,
    );
    if (tier > 0)
      quad4(
        out,
        'plaster',
        pa(b, inner, crown - 0.165),
        pa(a, inner, crown - 0.165),
        pa(a, inner, y),
        pa(b, inner, z),
        tint(buff, -0.028),
      );
  }
}

function aisleWall(out, tier, x) {
  const { arc, span, floor, spring, rise } = s.hall;
  const an = X([x, -6.97]),
    bn = X([x, 7.103]);
  const F = wallFace(an, bn),
    aw = span / 2,
    ceiling = s.primary.roof - 0.057,
    deep = -0.31;
  const wall = (a, b, y, hi) => {
    panel(out, 'plaster', F, a, b, y, hi, 0, pales);
    panel(out, 'plaster', F, b, a, y, hi, deep, cream);
  };
  let begin = 0;
  for (const z of arc) {
    const u = z + 6.97,
      left = u - aw,
      right = u + aw;
    wall(begin, left, floor, ceiling);
    const points = pointedArch(aw, rise, tier > 1 ? 7 : 4).map(([x, y]) => [x + u, y + spring]);
    for (const [i, [a, y]] of points.slice(0, -1).entries()) {
      const [b, z] = points[i + 1];
      quad4(
        out,
        'plaster',
        F.P(a, y, 0),
        F.P(b, z, 0),
        F.P(b, ceiling, 0),
        F.P(a, ceiling, 0),
        pales,
      );
      quad4(
        out,
        'plaster',
        F.P(b, z, deep),
        F.P(a, y, deep),
        F.P(a, ceiling, deep),
        F.P(b, ceiling, deep),
        cream,
      );
      quad4(
        out,
        'plaster',
        F.P(b, z, deep),
        F.P(b, z, 0),
        F.P(a, y, 0),
        F.P(a, y, deep),
        tint(pales, -0.059),
      );
    }
    for (const [k, a] of [left, right].entries()) {
      const q = [F.P(a, floor, 0), F.P(a, floor, deep), F.P(a, spring, deep), F.P(a, spring, 0)];
      quad4(out, 'plaster', ...(k === 0 ? q : q.toReversed()), pales);
    }
    begin = right;
  }
  wall(begin, F.length, floor, ceiling);
}

function prayerHall(out, tier) {
  const { floor, aisles } = s.hall,
    roof = s.primary.roof;
  extrude(out, 'limestone', ring(s.primary.outline), floor - 0.13, floor, stone, {
    topSlot: 'deck',
    topColor: carpet,
  });
  if (tier === 0) return;
  for (const x of aisles) aisleWall(out, tier, x);
  if (tier > 0) {
    const nails = [-6.19, ...aisles, 6.37];
    for (const [i, x] of nails.slice(0, -1).entries()) {
      const F = facade(X([x, -6.91]), axis);
      const distance = nails[i + 1] - x;
      for (let v = 0.29; v < 13.85; v += tier === 1 ? 0.71 : tier === 2 ? 0.41 : 0.28) {
        const off = 0.039;
        fbox(
          out,
          'shandal',
          F,
          0.04,
          distance - 0.019,
          roof - 0.305,
          roof - 0.192,
          v - off,
          v + off,
          tint(dark, (((i + Math.floor(v * 5)) % 5) - 2) * 0.026),
        );
      }
      if (tier > 1)
        for (const v of [1.1, 3.1, 5.09, 7.21, 9.29, 11.38, 13.37])
          fbox(
            out,
            'inset',
            F,
            0.065,
            distance - 0.045,
            floor + 0.004,
            floor + 0.013,
            v - 0.021,
            v + 0.021,
            tint(carpet, -0.143),
          );
    }
  }
}

function stair(out, tier) {
  const d = s.stair,
    width = d.lowV - d.highV;
  for (let i = 0; i < d.count; i++) {
    const outer = d.lowV - (i * width) / d.count,
      inner = outer - width / d.count - (i === d.count - 1 ? 0.245 : 0);
    const y = d.base + (d.rise * (i + 1)) / d.count;
    box(
      out,
      'limestone',
      [d.u0, inner],
      [d.u1, outer],
      d.base - 0.201,
      y,
      tint(stone, ((i % 4) - 1) * 0.023),
    );
    if (tier > 1)
      box(
        out,
        'trim',
        [d.u0 - 0.025, outer - 0.081],
        [d.u1 + 0.024, outer + 0.017],
        y - 0.033,
        y + 0.004,
        pales,
      );
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  flatWing(out, tier, { ...s.primary, part: 'primary' });
  for (const [i, wing] of s.attachments.entries())
    flatWing(out, tier, { ...wing, roof: wing.height, part: i === 0 ? 'east' : 'wing' });
  for (const [i, t] of s.towers.entries()) turret(out, tier, t, i);
  stair(out, tier);
  prayerHall(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
