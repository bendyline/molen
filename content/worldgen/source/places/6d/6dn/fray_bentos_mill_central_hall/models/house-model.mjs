/** Complete native industrial hall. Photograph context never supplies an invented process identity. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
export const P = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url)));
export const surfaces = {
  wall: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.79, metallic: 0.25 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83, metallic: 0.25 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.78, metallic: 0.25 },
  door: { slot: 'door', graph: 'metal_painted', roughness: 0.84, metallic: 0.2 },
  window: { slot: 'window', localRef: 'palette:#ffffff', name: 'dark louver metal', roughness: 0.95, metallic: 0.03 },
};
const colors = {
  wall: rgb('d5d9d8'),
  roof: rgb('d4d9d7'),
  foundation: rgb('a9aaa4'),
  trim: rgb('7a8d96'),
  door: rgb('9aaeb4'),
  window: rgb('38474b'),
};
export const componentEvidence = [];
export const roofY = ([x, z]) => {
  const { atModelCenter, risePerMeterX, risePerMeterZ } = P.roofPlane;
  return atModelCenter + x * risePerMeterX + z * risePerMeterZ;
};
function face(o, k, p, n) {
  let normal = normalFor(...p);
  if (n && normal.reduce((s, v, i) => s + v * n[i], 0) < 0) {
    p = [...p].reverse();
    normal = normalFor(...p);
  }
  o.addConvexPolygon(k, 'palette:#ffffff', p, normal, (q) => [q[0], q[1]], colors[k]);
}
function cap(o, k, r, height, up) {
  const b = new MeshBufferBuilder();
  if (!b.addCap(k, 'palette:#ffffff', r, [], height, [0, up, 0], (p) => p, colors[k]))
    throw Error('Invalid hall cap');
  const m = b.finalize();
  for (let i = 0; i < m.indices.length; i += 3)
    face(
      o,
      k,
      Array.from(m.indices.slice(i, i + 3)).map((j) =>
        Array.from(m.positions.slice(j * 3, j * 3 + 3)),
      ),
      [0, up, 0],
    );
}
function solid(o, k, r, y0, y1) {
  const sg = Math.sign(
    r.reduce((s, a, i) => {
      const b = r[(i + 1) % r.length];
      return s + a[0] * b[1] - a[1] * b[0];
    }, 0),
  );
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    face(
      o,
      k,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      [(b[1] - a[1]) * sg, 0, -(b[0] - a[0]) * sg],
    );
  }
  cap(o, k, r, () => y0, -1);
  cap(o, k, r, () => y1, 1);
}
export function buildHouse(o, _frame, lod = 3) {
  componentEvidence.length = 0;
  const R = P.nativeRing,
    sg = Math.sign(
      R.reduce((s, a, i) => {
        const b = R[(i + 1) % R.length];
        return s + a[0] * b[1] - a[1] * b[0];
      }, 0),
    );
  solid(o, 'foundation', R, P.foundationBottom, P.floor);
  cap(o, 'wall', R, () => P.floor, -1);
  cap(o, 'roof', R, roofY, 1);
  cap(o, 'roof', R, (point) => roofY(point) - P.roofPanelThickness, -1);
  let louvers = 0,
    entries = 0,
    recesses = 0;
  for (let i = 0; i < R.length; i++) {
    const a = R[i],
      b = R[(i + 1) % R.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [((b[1] - a[1]) / L) * sg, 0, (-(b[0] - a[0]) / L) * sg],
      at = (t, y, offset = 0) => [
        a[0] + ((b[0] - a[0]) * t) / L + n[0] * offset,
        y,
        a[1] + ((b[1] - a[1]) * t) / L + n[2] * offset,
      ],
      top = (t) => {
        const [x, , z] = at(t, 0);
        return roofY([x, z]) - P.roofPanelThickness;
      };
    const patch = (x0, x1, y0, y1) => {
      if (x1 - x0 < 1e-6 || y1 - y0 < 1e-6) return;
      face(
        o,
        y0 < P.plinthTop - 0.001 ? 'foundation' : 'wall',
        [at(x0, y0), at(x1, y0), at(x1, Math.min(y1, top(x1))), at(x0, Math.min(y1, top(x0)))],
        n,
      );
    };
    const openings = [];
    if (i === P.entryEdge) {
      const { service, personnel } = P.entryThresholds;
      openings.push(
        { x0: L * service.along - 2.4, x1: L * service.along + 2.4, y0: service.y, y1: service.y + 4.6, kind: 'door' },
        { x0: L * personnel.along - 0.6, x1: L * personnel.along + 0.6, y0: personnel.y, y1: personnel.y + 2.4, kind: 'door' },
      );
    }
    if (L >= 12) {
      const count = L > 50 ? Math.max(2, Math.floor(L / 12)) : 2;
      for (let j = 0; j < count; j++) {
        if (i === P.entryEdge && j >= 3) break;
        const mid = ((j + 1) * L) / (count + 1);
        const x0 = mid - 1.9;
        const x1 = mid + 1.9;
        if (openings.some((door) => x1 > door.x0 - 0.75 && x0 < door.x1 + 0.75)) continue;
        const y1 = Math.min(P.louverTop, top(x0) - 0.65, top(x1) - 0.65);
        openings.push({ x0, x1, y0: y1 - (P.louverTop - P.louverBottom), y1, kind: 'window' });
      }
    }
    openings.sort((u, v) => u.x0 - v.x0);
    if (lod < 2) {
      patch(0, L, P.floor, P.plinthTop);
      patch(0, L, P.plinthTop, 100);
    } else {
      let cursor = 0;
      for (const w of openings) {
        patch(cursor, w.x0, P.floor, P.plinthTop);
        patch(cursor, w.x0, P.plinthTop, 100);
        patch(w.x0, w.x1, P.floor, Math.min(w.y0, P.plinthTop));
        if (w.y0 > P.plinthTop) patch(w.x0, w.x1, P.plinthTop, w.y0);
        patch(w.x0, w.x1, w.y1, 100);
        cursor = w.x1;
      }
      patch(cursor, L, P.floor, P.plinthTop);
      patch(cursor, L, P.plinthTop, 100);
    }
    for (const w of openings) {
      const depth = lod > 1 ? -0.18 : 0.016,
        pts = [
          at(w.x0, w.y0, depth),
          at(w.x1, w.y0, depth),
          at(w.x1, w.y1, depth),
          at(w.x0, w.y1, depth),
        ];
      face(o, w.kind, pts, n);
      if (w.kind === 'door') entries++;
      else louvers++;
      if (lod > 1) {
        recesses++;
        const front = [at(w.x0, w.y0), at(w.x1, w.y0), at(w.x1, w.y1), at(w.x0, w.y1)];
        for (let j = 0; j < 4; j++)
          face(o, 'trim', [front[j], pts[j], pts[(j + 1) % 4], front[(j + 1) % 4]]);
        for (const t of [w.x0, w.x1])
          beam(o, 'trim', at(t, w.y0, 0.02), at(t, w.y1, 0.02), 0.07, 0.07, colors.trim);
        for (const y of [w.y0, w.y1])
          beam(o, 'trim', at(w.x0, y, 0.02), at(w.x1, y, 0.02), 0.07, 0.07, colors.trim);
        if (w.kind === 'window') {
          const count = lod === 2 ? 4 : 7;
          for (let j = 1; j <= count; j++) {
            const y = w.y0 + ((w.y1 - w.y0) * j) / (count + 1);
            beam(o, 'window', at(w.x0, y, -0.04), at(w.x1, y, -0.04), 0.035, 0.1, colors.window);
          }
        } else if (w.x1 - w.x0 > 3) {
          for (let y = w.y0 + 0.5; y < w.y1; y += 0.55)
            beam(o, 'trim', at(w.x0, y, -0.14), at(w.x1, y, -0.14), 0.025, 0.025, colors.trim);
          beam(
            o,
            'trim',
            at(w.x1 - 0.6, w.y0 + 1, 0.01),
            at(w.x1 - 0.6, w.y0 + 1.2, 0.01),
            0.045,
            0.045,
            colors.trim,
          );
        }
      }
    }
    const h0 = top(0);
    const h1 = top(L);
    face(o, 'roof', [at(0, h0), at(L, h1), at(L, h1 + P.roofPanelThickness), at(0, h0 + P.roofPanelThickness)], n);
    if (lod > 0) {
      beam(o, 'trim', at(0, h0 - 0.1, 0.1), at(L, h1 - 0.1, 0.1), 0.15, 0.16, colors.trim);
    }
    if (lod > 0) {
      const bays = Math.max(1, Math.round(L / 7));
      for (let j = 0; j <= bays; j++) {
        const t = (j * L) / bays;
        const eave = top(t) - 0.1;
        const opening = openings.find(({ x0, x1 }) => t > x0 - 0.055 && t < x1 + 0.055);
        const strips = opening
          ? [[P.plinthTop, opening.y0 - 0.035], [Math.max(P.plinthTop, opening.y1 + 0.035), eave]]
          : [[P.plinthTop, eave]];
        for (const [bottom, height] of strips) {
          if (height - bottom > 0.08) {
            beam(o, 'trim', at(t, bottom, 0.035), at(t, height, 0.035), 0.09, 0.075, colors.trim);
          }
        }
      }
      if (L > 50)
        for (const t of [0.35, L - 0.35])
          beam(
            o,
            'trim',
            at(t, P.floor, 0.16),
            at(t, top(t) - 0.25, 0.16),
            0.11,
            0.11,
            colors.trim,
          );
    }
  }
  componentEvidence.push({
    lod,
    wholeIndependentHall: true,
    nativeControls: R.length,
    allExteriorWalls: true,
    wholeClosedRoof: true,
    closedRoofRegions: 1,
    roofSteps: 0,
    foundation: true,
    closedEntries: entries,
    louverCensus: louvers,
    physicalRecesses: recesses,
    openFactoryYardsPreserved: true,
    notWholeFactoryProxy: true,
    numericalHeightMedian: P.numericalHeightMedian,
  });
}
export const houseSkyline = (o, f) => buildHouse(o, f, 0),
  houseDistrict = (o, f) => buildHouse(o, f, 1),
  houseStreet = (o, f) => buildHouse(o, f, 2),
  houseCloseup = (o, f) => buildHouse(o, f, 3);
const root = 'content/worldgen/source/places/6d/6dn/fray_bentos_mill_central_hall',
  span = Math.max(
    ...[0, 1].map(
      (k) =>
        Math.max(...P.nativeRing.map((p) => p[k])) - Math.min(...P.nativeRing.map((p) => p[k])),
    ),
  ),
  camera = [span * 1.3, span * 0.7, span * 1.15],
  look = [0, P.roofTop * 0.4, 0];
export const houseModel = {
  id: P.model,
  key: P.model,
  cell: P.cell,
  title: P.title,
  recipe: 'house-model.mjs',
  surfaces,
  build: buildHouse,
  category: 'landmark',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  geographicNotes:
    'The exact open 2023 numerical roof polygon establishes the original frame. The 2017 IDE Uruguay orthophoto independently identifies the hall and adjacent eastern roof. An approximate plane derived from the June 2023 height samples preserves the full footprint. The preserved terrain fixes the preview’s exterior masonry fit, while finished entrance grades remain estimated.',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-002.PROGRESS.md',
  brief: 'A roofed hall at UPM Fray Bentos, with an inclined pale metal roof, light industrial walls and a concrete base.',
  camera,
  lookAt: look,
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: [
    'metal_corrugated',
    'metal_standing_seam',
    'metal_painted',
    'concrete_plain',
  ],
  qaCameras: [
    { name: 'whole-hall-metal-roof-and-louver-facades', position: camera, lookAt: look },
    {
      name: 'opposite-louver-facades-and-concrete-base',
      position: [-camera[0], camera[1] * 0.8, -camera[2]],
      lookAt: look,
    },
    { name: 'downslope-concrete-contact', position: [-46, 2.6, -28], lookAt: [-30.4, 0.1, -14.75] },
    { name: 'western-yard-closed-door-approach', position: [13, 3.8, 40], lookAt: [9.1, 2.7, 14.75] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-industrial-hall-' + reviewLod,
    position: camera,
    lookAt: look,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: root + '/models/house-model.mjs',
    level: 'skyline',
    export: 'houseSkyline',
    errorMeters: 0.2,
    surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 0.12, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.04, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0.01, surfaces },
    },
  },
  limitations: P.limitations,
  sourceLicense:
    'Original procedural exterior under the repository license. The Overture footprint and Google numerical height observations are credited under ODbL. An IDE Uruguay orthophoto under the Uruguay Government Open Data License supports the specific hall roof color and adjacency. Embassy originals provide generic site context. Exact facade, floor, roof joints and finished entrances remain approximate.',
};
