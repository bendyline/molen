import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  footballFrame,
  markedFootballPitch,
  mix,
  spectatorTier,
  stadiumBand,
} from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.84 },
  membrane: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    roughness: 0.69,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.76],
    doubleSided: true,
  },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.48 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  mark: { slot: 'trim', localRef: 'palette:#f1f3e9', roughness: 0.93 },
};

const frame = footballFrame(site);
const { p, xy } = frame;
const at = ([u, v], y) => p(u, y, v);
const h = (y) => site.fieldY + y;
const lerpPoint = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
const steel = rgb('c8cbc5'),
  edge = rgb('747e80'),
  concrete = rgb('a5a395');
const shadow = rgb('82827a'),
  glass = rgb('445b68');
const roof = ['b0b2a8', 'b3b5ad', 'a8ada8', 'b3b3a8'].map(rgb);
const membrane = ['829aaa', '899eaa', '8c9fab', '859eac', '899da6'].map(rgb);
const seats = ['414747', '484c4b', '4f5350', '844f43', '464a49', '505450', '565857', '884f40'].map(
  rgb,
);

function canopy(out, level) {
  const samples = site.sections.filter((_, i) => i % [4, 4, 2, 1][level] === 0);
  for (const [i, a] of samples.entries()) {
    const b = samples[(i + 1) % samples.length];
    const outer = at(a.edge, a.edgeY),
      next = at(b.edge, b.edgeY);
    const hub = at(a.hub, a.hubY),
      nextHub = at(b.hub, b.hubY);
    const lip = at(a.lip, a.lipY),
      nextLip = at(b.lip, b.lipY);
    quad4(out, 'roof', outer, next, nextHub, hub, roof[Math.floor(i / 2) % roof.length]);
    if (level >= 2) {
      const underside = ([x, y, z]) => [x, y - 0.31, z];
      quad4(
        out,
        'roof',
        underside(hub),
        underside(nextHub),
        underside(next),
        underside(outer),
        edge,
      );
    }
    quad4(
      out,
      'membrane',
      hub,
      nextHub,
      nextLip,
      lip,
      membrane[Math.floor(i / 3) % membrane.length],
    );
    const A = at(a.edge, a.top),
      B = at(b.edge, b.top);
    if (level <= 1) {
      const lower = ([x, y, z]) => [x, y - 0.56, z];
      quad4(out, 'frame', lower(A), lower(B), B, A, steel);
      quad4(
        out,
        'frame',
        at(a.edge, a.edgeY - 2.2),
        at(lerpPoint(a.edge, b.edge, 0.049), a.edgeY - 2.2),
        at(lerpPoint(a.edge, b.edge, 0.049), a.top),
        A,
        steel,
      );
      quad4(
        out,
        'frame',
        A,
        next,
        at(lerpPoint(a.edge, b.edge, 0.95), b.edgeY),
        at(a.edge, a.top - 0.48),
        steel,
      );
      if (level === 1) {
        beam(out, 'frame', hub, lip, 0.071, 0.12, steel);
        beam(out, 'frame', A, hub, 0.109, 0.14, steel);
      }
      continue;
    }
    beam(out, 'frame', A, B, 0.59, 0.62, steel);
    beam(out, 'frame', outer, next, 0.23, 0.4, steel);
    beam(out, 'frame', hub, nextHub, 0.17, 0.43, edge);
    beam(out, 'frame', lip, nextLip, 0.23, 0.42, steel);
    const columns = level === 2 ? 2 : 4;
    if (i % columns === 0) {
      const low = at(a.edge, Math.min(13, Math.max(3.2, a.grade - site.fieldY + 5)));
      beam(out, 'frame', low, A, 0.33, 0.43, steel);
      const b2 = samples[(i + columns) % samples.length];
      beam(out, 'frame', A, at(b2.edge, b2.edgeY), 0.155, 0.16, steel);
      beam(out, 'frame', A, hub, 0.11, 0.12, steel);
    }
    if (level >= 2) {
      beam(out, 'frame', hub, lip, 0.071, 0.12, steel);
      const shifted = (q) => [q[0], q[1] - 0.74, q[2]];
      if (i % columns === 0) {
        beam(out, 'frame', outer, shifted(hub), 0.19, 0.23, edge);
        beam(out, 'frame', shifted(hub), lip, 0.17, 0.19, steel);
        const middle = lerpPoint(hub, lip, 0.57);
        beam(out, 'frame', shifted(hub), middle, 0.077, 0.11, edge);
      }
    }
  }
}

function exterior(out, mesh, level) {
  const sections = site.sections.filter((_, i) => i % [4, 4, 4, 2][level] === 0);
  for (const [i, a] of sections.entries()) {
    const b = sections[(i + 1) % sections.length];
    const A = lerpPoint(a.edge, a.hub, 0.085),
      B = lerpPoint(b.edge, b.hub, 0.085);
    const plinth = Math.min(a.grade, b.grade, site.fieldY) - 1.12;
    const roofY = Math.min(a.edgeY, b.edgeY) - 0.64;
    const f = wallFace(xy(...A), xy(...B));
    const w = f.length;
    if (w < 0.48) continue;
    if (level <= 1) {
      quad4(
        out,
        'wall',
        f.P(0, plinth),
        f.P(w, plinth),
        f.P(w, h(roofY - 2.3)),
        f.P(0, h(roofY - 2.3)),
        concrete,
      );
      quad4(
        out,
        'glass',
        f.P(0, h(roofY - 2.3)),
        f.P(w, h(roofY - 2.3)),
        f.P(w, h(roofY)),
        f.P(0, h(roofY)),
        glass,
      );
      continue;
    }
    fbox(out, 'wall', f, 0, w, plinth, h(3.48), -0.76, 0, shadow);
    fbox(out, 'wall', f, 0, w, h(3.46), h(9.53), -1.14, -0.77, concrete);
    fbox(out, 'wall', f, 0, w, h(9.52), h(roofY - 2.25), -1.14, -0.77, concrete);
    fbox(out, 'glass', f, 0, w, h(roofY - 2.25), h(roofY), -0.92, -0.36, glass);
    fbox(out, 'concrete', f, 0, w, h(9.23), h(9.85), -0.52, 0.18, concrete);
    fbox(out, 'concrete', f, 0, w, h(roofY), h(roofY + 0.44), -0.52, 0.2, concrete);
    if (level >= 1) {
      for (const y of [4.27, 12.22, 17.54]) {
        const panel = i % 3 !== 1 || y > 5;
        fbox(
          out,
          panel ? 'glass' : 'frame',
          f,
          0.1,
          w - 0.1,
          h(y),
          h(y + 0.97),
          -0.82,
          -0.7,
          panel ? glass : edge,
        );
      }
      fbox(out, 'frame', f, 0, 0.18, plinth, h(roofY + 0.46), -0.09, 0.15, steel);
      if (level === 3) {
        fbox(
          out,
          'frame',
          f,
          w * 0.48,
          w * 0.48 + 0.12,
          h(9.84),
          h(roofY + 0.22),
          -0.4,
          -0.22,
          steel,
        );
        if (i % 3 === 0)
          fbox(out, 'glass', f, 0.36, w - 0.36, plinth + 0.4, h(3.32), -0.11, 0.04, glass);
      }
    }
  }
  for (const { ring, grade } of site.parts) {
    extrude(mesh, 'wall', ring, grade - 0.95, Math.max(h(5.82), grade + 4.5), concrete, {
      topSlot: 'roof',
      topColor: edge,
    });
    if (level === 0) continue;
    for (const [i, a] of ring.entries()) {
      const f = wallFace(ring[(i + 1) % ring.length], a);
      if (f.length < 1.4) continue;
      fbox(out, 'glass', f, 0.35, f.length - 0.35, grade + 1.12, grade + 2.85, 0.014, 0.075, glass);
      fbox(out, 'frame', f, 0.16, f.length - 0.16, grade + 2.87, grade + 3.02, 0.02, 0.13, steel);
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  markedFootballPitch(out, mesh, frame, site, level);
  spectatorTier(
    out,
    frame,
    { front: [57.5, 38.6, 15.9], back: [81.4, 59.8, 30.2], height: [0.67, 10.4], rows: 30 },
    seats,
    level,
  );
  spectatorTier(
    out,
    frame,
    { front: [83.3, 61.8, 30.7], back: [106.7, 82.7, 55.2], height: [12.43, 21.54], rows: 27 },
    seats,
    level,
  );
  const apron = site.sections.filter((_, i) => i % [4, 4, 2, 2][level] === 0);
  stadiumBand(
    out,
    'concrete',
    frame,
    apron.map((a) => a.edge),
    4.98,
    apron.map((a) => lerpPoint(a.edge, a.hub, 0.26)),
    4.98,
    concrete,
  );
  exterior(out, mesh, level);
  canopy(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -4, open: ['membrane'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -4, open: ['membrane'] });
export const buildStreet = outward((out) => build(out, 2), { grade: -4, open: ['membrane'], maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -4, open: ['membrane'] });
export const buildMaster = buildCloseup;
