import {
  quad4,
  rgb,
  roundArch,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  coping: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  earth: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'parterre lawn shoulder',
    roughness: 0.99,
  },
};
const light = rgb('bdb6a3'),
  warm = rgb('b5a88e'),
  shade = rgb('a89f8b'),
  cap = rgb('c5c0ae'),
  capEdge = rgb('ada590');
const turf = rgb('71845c');
const { rows, inward, portal } = site;
const from = portal.station - portal.halfWidth,
  to = portal.station + portal.halfWidth;
const at = (row, y, d) => [row.plan[0] + d * inward[0], y, row.plan[1] + d * inward[1]];
const earth = (row, i) => [row.earth[i].point[0], row.earth[i].y, row.earth[i].point[1]];
const edgeAt = (a, b, t) => ({
  station: a.station + (b.station - a.station) * t,
  plan: a.plan.map((v, i) => v + (b.plan[i] - v) * t),
  crest: a.crest + (b.crest - a.crest) * t,
  base: a.base + (b.base - a.base) * t,
});
const front = -0.36,
  back = 0.4,
  fascia = 0.16;

function face(out, slot, a, b, loA, loB, hiA, hiB, d, outer, color) {
  const points = [at(a, loA, d), at(b, loB, d), at(b, hiB, d), at(a, hiA, d)];
  quad4(out, slot, ...(outer ? points.reverse() : points), color);
}

function coping(out, a, b, lod, tone = cap) {
  const d = lod === 0 ? 0.023 : 0.031,
    topA = a.crest,
    topB = b.crest;
  const flat = [at(a, topA, front), at(a, topA, back), at(b, topB, back), at(b, topB, front)];
  quad4(out, 'coping', ...flat, tone);
  quad4(
    out,
    'coping',
    at(a, topA - fascia, front - d),
    at(a, topA, front),
    at(b, topB, front),
    at(b, topB - fascia, front - d),
    capEdge,
  );
  quad4(
    out,
    'coping',
    at(a, topA - fascia, back + d),
    at(b, topB - fascia, back + d),
    at(b, topB, back),
    at(a, topA, back),
    capEdge,
  );
}

function shell(out, a, b, lod, index) {
  const count = [1, 2, 3, 4][lod];
  const courses = [1, 2, 3, 4][lod];
  for (let i = 0; i < count; i++) {
    const A = edgeAt(a, b, i / count),
      B = edgeAt(a, b, (i + 1) / count);
    const wallTone = (index + i * 3) % 5 === 3 ? warm : light;
    for (let c = 0; c < courses; c++) {
      const t = c / courses,
        v = (c + 1) / courses;
      const aY = (f) => A.base + (A.crest - fascia - A.base) * f;
      const bY = (f) => B.base + (B.crest - fascia - B.base) * f;
      face(
        out,
        'rubble',
        A,
        B,
        aY(t),
        bY(t),
        aY(v),
        bY(v),
        front,
        true,
        (i + c * 2 + index) % 11 === 0 ? shade : wallTone,
      );
      face(out, 'rubble', A, B, aY(t), bY(t), aY(v), bY(v), back, false, wallTone);
    }
    coping(out, A, B, lod, i === 3 && index % 5 === 2 ? light : cap);
  }
}

function arch(out, lod) {
  const a = rows.find((row) => row.station === from),
    b = rows.find((row) => row.station === to);
  const spring = portal.threshold + portal.spring;
  const profile = roundArch(portal.halfWidth, [6, 8, 12, 16][lod]);
  const archRow = (u) => edgeAt(a, b, (u + portal.halfWidth) / (2 * portal.halfWidth));
  const arcY = (y) => spring + (y * portal.rise) / portal.halfWidth;
  for (const [i, [u, y]] of profile.slice(0, -1).entries()) {
    const [v, z] = profile[i + 1],
      p = archRow(u),
      q = archRow(v),
      lo = arcY(y),
      hi = arcY(z);
    face(out, 'rubble', p, q, lo, hi, p.crest - fascia, q.crest - fascia, front, true, light);
    face(out, 'rubble', p, q, lo, hi, p.crest - fascia, q.crest - fascia, back, false, warm);
    quad4(
      out,
      'rubble',
      at(p, lo, front),
      at(q, hi, front),
      at(q, hi, back),
      at(p, lo, back),
      shade,
    );
    coping(out, p, q, lod);
    if (lod >= 1) {
      const width = 0.11;
      const d = front - 0.015;
      const r = archRow(u * (1 + width / portal.halfWidth)),
        s = archRow(v * (1 + width / portal.halfWidth));
      const topY = lo + (width * y) / portal.halfWidth,
        topZ = hi + (width * z) / portal.halfWidth;
      quad4(
        out,
        'coping',
        at(p, lo, d),
        at(r, topY, d),
        at(s, topZ, d),
        at(q, hi, d),
        i % 4 === 2 ? capEdge : cap,
      );
    }
  }
  quad4(
    out,
    'rubble',
    at(a, a.base, front),
    at(a, a.base, back),
    at(a, spring, back),
    at(a, spring, front),
    shade,
  );
  quad4(
    out,
    'rubble',
    at(b, b.base, back),
    at(b, b.base, front),
    at(b, spring, front),
    at(b, spring, back),
    shade,
  );
}

function retainingTurf(out, a, b, lod) {
  const nearOpening = Math.abs((a.station + b.station) / 2 - portal.station) < 1.5;
  if (nearOpening) return;
  const steps = lod === 0 ? [0, 2, 4, 5] : [0, 1, 2, 3, 4, 5];
  for (const [i, j] of steps.slice(0, -1).entries()) {
    const k = steps[i + 1];
    quad4(out, 'earth', earth(a, j), earth(a, k), earth(b, k), earth(b, j), turf);
  }
}

function build(out, lod) {
  for (const [i, a] of rows.slice(0, -1).entries()) {
    const b = rows[i + 1],
      span = (a.station + b.station) / 2;
    if (span < from || span > to) shell(out, a, b, lod, i);
    retainingTurf(out, a, b, lod);
  }
  arch(out, lod);
  const a = rows[0],
    b = rows.at(-1);
  quad4(
    out,
    'rubble',
    at(a, a.base, front),
    at(a, a.crest, front),
    at(a, a.crest, back),
    at(a, a.base, back),
    shade,
  );
  quad4(
    out,
    'rubble',
    at(b, b.base, back),
    at(b, b.crest, back),
    at(b, b.crest, front),
    at(b, b.base, front),
    warm,
  );
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['earth'], grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['earth'], grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['earth'], grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['earth'], grade: -2 });
export const buildMaster = buildCloseup;
