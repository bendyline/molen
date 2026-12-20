/** 'winter_palace': Winter Palace Baroque exterior with native courtyards and open portals. */
import './install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { cross, normalFor } from './authored-structure-mesh.mjs';
import { layered } from './layered-faces.mjs';
import { buildWinterPalace } from './winter-palace-geometry.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['roof'];

const source = new URL(
    '../../../content/worldgen/source/places/ud/udt/winter_palace/',
    import.meta.url,
  ),
  read = (n) => JSON.parse(readFileSync(new URL(n, source), 'utf8')),
  frame = read('map-frame.json'),
  r = frame.reconstruction,
  scope = read('review-scope.json'),
  means = read('surface-means.json');
const linear = (hex) =>
    hex.match(/../g).map((s) => {
      const v = parseInt(s, 16) / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }),
  palette = {
    wall: linear('a6c9b9'),
    trim: linear('e8e2d2'),
    floor: linear('b7b3a8'),
    roof: linear('5e8d70'),
    glass: [1, 1, 1],
    gold: linear('d8b55b'),
    metal: linear('637578'),
  };

function build(out, detail, reconstruction = r) {
  const emit = (role, points, target) => {
    let ps = points.map((p) => p.map(Math.fround));
    const first = ps
      .slice(2)
      .map((p, i) => normalFor(ps[0], ps[i + 1], p))
      .find((n) => Math.hypot(...n) > 0.5);
    if (!first) return;
    if (first.reduce((n, v, k) => n + v * target[k], 0) < 0) ps = ps.toReversed();
    const tint = palette[role],
      color = detail === 0 ? tint.map((v, k) => v * (means[role]?.[k] ?? 1)) : tint;
    for (let i = 1; i < ps.length - 1; i++) {
      const t = [ps[0], ps[i], ps[i + 1]];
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
        t.map((p) =>
          Math.abs(target[1]) > 0.5
            ? [p[0], p[2]]
            : Math.abs(target[0]) > Math.abs(target[2])
              ? [p[2], p[1]]
              : [p[0], p[1]],
        ),
        color,
      );
    }
  };
  buildWinterPalace(emit, detail, reconstruction);
}
// Keep the entrance voids at skyline distance with the district shell and vaults.
const skyline = {
  ...r,
  bodyLevels: [r.bodyLevels[1]],
  portalBands: [r.portalBands[1]],
};
export const buildWinterSkyline = layered((o) => build(o, 0, skyline), { over: LAYERS }),
  buildWinterDistrict = layered((o) => build(o, 1), { over: LAYERS }),
  buildWinterStreet = layered((o) => build(o, 2), { over: LAYERS }),
  buildWinterCloseup = layered((o) => build(o, 3), { over: LAYERS });
export const winterStudy = {
  id: 'winter_palace',
  key: 'winter_palace',
  title: 'Winter Palace',
  category: 'palace',
  wikidataId: 'Q182147',
  generationCommand: 'node packages/worldgen/scripts/generate-additional-landmarks.mjs',
  mapFrame: 'map-frame.json',
  fidelityTarget: 'medium-fi',
  build: buildWinterCloseup,
  surfaceOverrides: scope.surfaceOverrides,
  brief: r.scope,
  reconstruction: r,
  sourceFacts: { horizontalBasis: r.identityBasis, architecturalHeights: r.heightBasis },
  scaleBasis: r.heightBasis,
  refs: [
    ...new Set(read('reference-metadata.json').currentRoundInspection.pictures.map((p) => p.page)),
  ],
  nativeAxes: frame.nativeAxes,
  sourceDocuments: scope.sourceDocuments,
  sourceLicense:
    'Original geometry under repository license; map evidence ©OpenStreetMap contributors, ODbL-1.0. Ordinary photographs viewed only; no copied pixels, event artwork or inscriptions.',
  geometrySource: r.scope,
  sourceNotice: r.scope,
  importReason: r.scope,
  previewGround: scope.previewGround,
  mediumFiContext: scope.mediumFiContext,
  geographic: () => scope.geographic,
  geographicNote: r.terrainBasis,
  limitations: [r.scope, r.identityBasis, r.heightBasis, r.terrainBasis],
  camera: scope.camera,
  qaCameras: [],
};
