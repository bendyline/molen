/** 'po_nagar': Po Nagar's four distinct brick shrines and unroofed mandapa pillars. */
import './install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { cross, normalFor } from './authored-structure-mesh.mjs';
import { outward } from './outward-faces.mjs';
import { buildPoNagarTemples } from './ponagar-temples-model.mjs';

const source = new URL('../../../content/worldgen/source/places/w6/w6j/po_nagar/', import.meta.url),
  read = (n) => JSON.parse(readFileSync(new URL(n, source))),
  frame = read('map-frame.json'),
  r = frame.reconstruction,
  scope = read('review-scope.json'),
  fit = read('pmtiles-fit.json'),
  means = read('surface-means.json');
const linear = (hex) =>
    hex.match(/../g).map((s) => {
      const v = parseInt(s, 16) / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }),
  palette = {
    wall: linear('bb835e'),
    trim: linear('c39469'),
    stone: linear('81776a'),
    inset: linear('5c554d'),
  };

export function samplePoNagarTerrain(x, z) {
  const g = fit.grid,
    u = (x - g.origin[0]) / g.stepMeters,
    v = (z - g.origin[1]) / g.stepMeters,
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    h = (dx, dz) => g.heights[(j + dz) * g.width + i + dx];
  if (i < 0 || j < 0 || i + 1 >= g.width || j + 1 >= g.height)
    throw Error('PoNagar geometry escaped retained grid');
  return (
    (h(0, 0) * (1 - a) + h(1, 0) * a) * (1 - b) +
    (h(0, 1) * (1 - a) + h(1, 1) * a) * b -
    fit.datumMeters
  );
}
function build(out, detail) {
  const emit = (role, ps, target) => {
    let p = ps.map((a) => a.map(Math.fround));
    if (normalFor(p[0], p[1], p[2]).reduce((n, v, i) => n + v * target[i], 0) < 0)
      p = p.toReversed();
    const color =
      detail === 0 ? palette[role].map((v, i) => v * (means[role]?.[i] ?? 1)) : palette[role];
    for (let i = 1; i < p.length - 1; i++) {
      const t = [p[0], p[i], p[i + 1]];
      if (
        Math.hypot(
          ...cross(
            t[1].map((v, k) => v - t[0][k]),
            t[2].map((v, k) => v - t[0][k]),
          ),
        ) < 1e-7
      )
        continue;
      out.addTriangle(
        role,
        'palette:#ffffff',
        t,
        normalFor(...t),
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        color,
      );
    }
  };
  buildPoNagarTemples(emit, detail, r, samplePoNagarTerrain);
}
export const buildPoNagarSkyline = outward((o) => build(o, 0), { grade: -4, maxTriangles: 1000 }),
  buildPoNagarDistrict = outward((o) => build(o, 1), { grade: -4 }),
  buildPoNagarStreet = outward((o) => build(o, 2), { grade: -4 }),
  buildPoNagarCloseup = outward((o) => build(o, 3), { grade: -4 });
export const ponagarStudy = {
  id: 'po_nagar',
  key: 'po_nagar',
  title: 'Po Nagar',
  category: 'temple',
  wikidataId: 'Q600269',
  generationCommand: 'node packages/worldgen/scripts/generate-additional-landmarks.mjs',
  mapFrame: 'map-frame.json',
  fidelityTarget: 'medium-fi',
  build: outward((o) => build(o, 3), { grade: -4 }),
  surfaceOverrides: scope.surfaceOverrides,
  brief: r.scope,
  reconstruction: r,
  sourceFacts: { horizontalBasis: r.identityBasis, architecturalHeights: r.heightBasis },
  scaleBasis: r.heightBasis,
  refs: read('reference-metadata.json').currentRoundInspection.pictures.map((p) => p.page),
  nativeAxes: frame.nativeAxes,
  sourceDocuments: scope.sourceDocuments,
  sourceLicense:
    'Original geometry under repository license; mapped geometry ©OpenStreetMap contributors, ODbL-1.0. Reference photographs viewed only; no pixels copied.',
  dataAttribution: '©OpenStreetMap contributors; Protomaps; Mapzen/USGS terrain.',
  geometrySource: r.scope,
  sourceNotice:
    'Deterministic specific Po Nagar complex from four mapped tower envelopes and the lower mandapa rectangle. Main four-register tower/miniature shrines, south pointed pyramid, distinct small northwest and southeast saddle caps, brick pilasters/pointed porches, stone entry lintels/real recessed doors and original simplified leaf/figure vocabulary. Unroofed twenty-pillar mandapa, local buried plinths and narrow native-grade approach. Three reused256-square graphs, metric UVs, linear tints and four browser levels; no embedded images or copied deity/text inventory.',
  importReason: r.scope,
  previewGround: scope.previewGround,
  previewTerrain: scope.previewTerrain,
  mediumFiContext: scope.mediumFiContext,
  geographic: () => scope.geographic,
  geographicNote: r.terrainBasis,
  limitations: [
    r.scope,
    r.identityBasis,
    r.heightBasis,
    r.terrainBasis,
    'Hidden body/porch splits, miniature crown/relief inventory, exact masonry/repair positions, pillar counts/stations and thresholds are ordinary-picture/map approximations. Standard coarse terrain does not preserve the real steep terrace descent; the current approach follows sampled grade. No exact-QID footprint match, full ritual interior or copied deity/story/text atlas. Museum, independent buildings, upper courts, cliff/trees and water remain host context.',
  ],
  camera: scope.camera,
  qaLodCameras: scope.qaLodCameras,
  qaCameras: [],
};
