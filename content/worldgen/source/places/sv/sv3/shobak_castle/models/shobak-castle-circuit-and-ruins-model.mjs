import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  ashlar: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  rubble: { slot: 'trim', graph: 'stone_drywall', roughness: 0.97 },
  paving: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.96 },
};
const C = {
  wall: rgb('b5a07c'),
  rubble: rgb('ac916c'),
  pale: rgb('bda686'),
  base: rgb('9a8365'),
  paving: rgb('b3a387'),
};
function ringWall(out, F, a, b, baseA, baseB, topA, topB, w, detail) {
  const edge = (d, hi) => [F.P(a, hi ? topA : baseA, d), F.P(b, hi ? topB : baseB, d)];
  const [a0, b0] = edge(detail ? 0.18 : 0, false),
    [a1, b1] = edge(0, true);
  const [c0, d0] = edge(-w, false),
    [c1, d1] = edge(-w, true);
  quad4(out, 'limestone', a0, b0, b1, a1, C.wall);
  quad4(out, 'ashlar', d0, c0, c1, d1, C.base);
  quad4(out, 'rubble', a1, b1, d1, c1, C.pale);
  if (detail) {
    quad4(out, 'rubble', c0, a0, a1, c1, C.rubble);
    quad4(out, 'rubble', b0, d0, d1, b1, C.rubble);
  }
}
function outer(out, detail) {
  for (const s of site.circuit) {
    const F = wallFace(s.b, s.p),
      len = F.length;
    const y = (u) => s.edge[1] + ((s.edge[0] - s.edge[1]) * u) / len;
    const spans = s.gap
      ? [
          [0, len - s.gap[0] - s.gap[1] / 2],
          [len - s.gap[0] + s.gap[1] / 2, len],
        ]
      : [[0, len]];
    for (const [a, b] of spans) {
      if (b - a < 0.07) continue;
      const div = detail >= 2 ? Math.max(1, Math.round((b - a) / 6)) : 1;
      for (let i = 0; i < div; i++) {
        const j = a + ((b - a) * i) / div,
          k = a + ((b - a) * (i + 1)) / div;
        ringWall(
          out,
          F,
          j,
          k,
          y(j) - 2.3,
          y(k) - 2.3,
          y(j) + s.height,
          y(k) + s.height - (detail && i % 3 === 1 ? 0.62 : 0),
          s.depth,
          detail,
        );
      }
    }
  }
}
function ruins(out, ring, base, h, detail, church = false) {
  const rim = outwardRing(ring);
  for (const [i, p] of rim.entries()) {
    const F = wallFace(p, rim[(i + 1) % rim.length]);
    const top = base + h - (i % 3) * 0.24;
    const w = church ? 1.29 : 0.83;
    const A = F.length * (church ? 0.21 : 0.33),
      B = F.length * (church ? 0.39 : 0.56);
    if (i % 3 === 0 && F.length > 4) {
      ringWall(out, F, 0, A, base - 0.43, base - 0.43, top, top - 0.27, w, detail);
      ringWall(out, F, B, F.length, base - 0.43, base - 0.43, top - 0.48, top, w, detail);
      if (church) fbox(out, 'rubble', F, A, B, top - 0.87, top + 0.1, -w, 0, C.rubble);
    } else ringWall(out, F, 0, F.length, base - 0.43, base - 0.43, top, top, w, detail);
  }
}
function build(output, detail) {
  const out = withFootprintCaps(output);
  outer(out, detail);
  ruins(out, site.church, site.churchGrade, 6.93, detail, true);
  for (const p of detail ? site.rooms : site.rooms.slice(0, 6))
    ruins(out, p.ring, p.grade, p.height, detail);
  if (detail >= 2) {
    for (const p of site.rooms) {
      const rim = outwardRing(p.ring);
      for (const [i, a] of rim.entries()) {
        const F = wallFace(a, rim[(i + 1) % rim.length]);
        if (F.length < 7) continue;
        const u = F.length * 0.77,
          b = p.grade + p.height - 0.37;
        fbox(out, 'rubble', F, u - 0.5, u + 0.57, b - 0.16, b + 0.23, -0.74, -0.1, C.rubble);
      }
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
