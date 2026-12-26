/** Complete independent concrete chimney; numerical facts and explicit section estimates. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
export const P = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url)));
export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.96, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.65, metallic: 0.7 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.99, metallic: 0 },
  dark: { slot: 'door', graph: 'metal_painted', roughness: 0.91, metallic: 0.15 },
};
const colors = {
  wall: rgb('c8c8bd'),
  steel: rgb('9ea9a4'),
  foundation: rgb('a7a59a'),
  dark: rgb('303d38'),
};
export const componentEvidence = [];
function face(o, k, p, n, tint = colors[k]) {
  let v = normalFor(...p);
  if (v.reduce((s, a, i) => s + a * n[i], 0) < 0) {
    p = [...p].reverse();
    v = normalFor(...p);
  }
  o.addConvexPolygon(k, 'palette:#ffffff', p, v, (q) => [q[0], q[1]], tint);
}
const point = (x, z, r, a, y) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];
function annulus(o, k, x, z, outer, inner, y, n, up = 1) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    face(
      o,
      k,
      [
        point(x, z, outer, a, y),
        point(x, z, outer, b, y),
        point(x, z, inner, b, y),
        point(x, z, inner, a, y),
      ],
      [0, up, 0],
    );
  }
}
function side(o, k, x, z, r0, r1, y0, y1, n, inward = false) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n,
      sg = inward ? -1 : 1;
    face(
      o,
      k,
      [
        point(x, z, r0, a, y0),
        point(x, z, r0, b, y0),
        point(x, z, r1, b, y1),
        point(x, z, r1, a, y1),
      ],
      [sg * Math.cos((a + b) / 2), (sg * (r0 - r1)) / (y1 - y0), sg * Math.sin((a + b) / 2)],
    );
  }
}
function cap(o, k, x, z, r, y, n, up) {
  face(
    o,
    k,
    Array.from({ length: n }, (_, i) => point(x, z, r, (i * 2 * Math.PI) / n, y)),
    [0, up, 0],
  );
}
function foundationWithSteps(o, sides) {
  const { halfWidth, start, going, rise, count, bevel, lip } = P.serviceSteps;
  const yTop = P.foundationTop;
  const yBottom = P.foundationBottom;
  const rim = Array.from({ length: sides }, (_, i) => {
    const angle = (i * Math.PI * 2) / sides;
    return [P.foundationRadius * Math.cos(angle), P.foundationRadius * Math.sin(angle)];
  });
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-7;
  function clip(polygon, axis, value, side) {
    const result = [];
    const push = p => { if (!result.length || !near(p, result.at(-1))) result.push(p); };
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i];
      const b = polygon[(i + 1) % polygon.length];
      const da = (a[axis] - value) * side, db = (b[axis] - value) * side;
      if (da >= 0) push(a);
      if (da * db < 0) push(a.map((n, k) => n + (b[k] - n) * da / (da - db)));
    }
    if (result.length > 1 && near(result[0], result.at(-1))) result.pop();
    return result;
  }
  function upward(poly, height) {
    if (poly.length < 3) return;
    const center = poly[0].map((_, i) => poly.reduce((sum, p) => sum + p[i] / poly.length, 0));
    const lift = ([x, z]) => [x, height(z), z];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      const cross = (p[0] - center[0]) * (q[1] - center[1]) - (p[1] - center[1]) * (q[0] - center[0]);
      if (Math.abs(cross) > 1e-8) face(o, 'foundation', [lift(center), lift(p), lift(q)], [0, 1, 0]);
    }
  }
  function facade(a, b, yLow, yHigh, normal) {
    if (near(a, b)) return;
    if (Math.max(Math.abs(yHigh(a[1]) - yLow(a[1])), Math.abs(yHigh(b[1]) - yLow(b[1]))) < 1e-8) return;
    face(o, 'foundation', [[a[0], yLow(a[1]), a[1]], [b[0], yLow(b[1]), b[1]],
      [b[0], yHigh(b[1]), b[1]], [a[0], yHigh(a[1]), a[1]]], normal);
  }
  const top = () => yTop;
  const bottom = () => yBottom;
  const throat = clip(clip(rim, 0, -halfWidth, 1), 0, halfWidth, -1);
  upward(clip(rim, 0, -halfWidth, -1), top);
  upward(clip(rim, 0, halfWidth, 1), top);
  upward(clip(throat, 1, start, -1), top);
  cap(o, 'foundation', 0, 0, P.foundationRadius, yBottom, sides, -1);
  const segments = [];
  for (let i = 0; i < count; i++) {
    const a = start + i * going, b = a + bevel;
    const upper = yTop - i * rise, tread = upper - rise;
    const slope = z => upper - lip - ((z - a) / bevel) * (rise - lip);
    const level = () => tread;
    segments.push({ a, b, height: slope, riser: { from: slope, to: () => upper } });
    segments.push({ a: b, b: i === count - 1 ? P.foundationRadius + .03 : a + going, height: level });
  }
  for (const segment of segments) {
    const poly = clip(clip(throat, 1, segment.a, 1), 1, segment.b, -1);
    upward(poly, segment.height);
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      if (Math.abs(Math.abs(a[0]) - halfWidth) < 1e-7 && Math.abs(a[0] - b[0]) < 1e-7) {
        facade(a, b, segment.height, top, [-Math.sign(a[0]), 0, 0]);
      }
      if (segment.riser && Math.abs(a[1] - segment.a) < 1e-7 && Math.abs(b[1] - segment.a) < 1e-7) {
        facade(a, b, segment.riser.from, segment.riser.to, [0, 0, 1]);
      }
    }
  }
  const stations = [[0, -halfWidth], [0, halfWidth], ...segments.map(s => [1, s.a])];
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i], b = rim[(i + 1) % rim.length];
    const split = [0, 1];
    for (const [axis, value] of stations) {
      const t = (value - a[axis]) / (b[axis] - a[axis]);
      if (t > 1e-7 && t < 1 - 1e-7 && !split.some(v => Math.abs(v - t) < 1e-7)) split.push(t);
    }
    split.sort((x, z) => x - z);
    const at = t => a.map((n, axis) => n + (b[axis] - n) * t);
    for (let j = 1; j < split.length; j++) {
      const from = at(split[j - 1]), to = at(split[j]);
      const [x, z] = at((split[j - 1] + split[j]) / 2);
      const grade = Math.abs(x) < halfWidth && segments.find(s => z >= s.a && z <= s.b);
      facade(from, to, bottom, grade ? grade.height : top, [x, 0, z]);
    }
  }
}

function rail(o, r, y, n, w) {
  for (let i = 0; i < n; i++)
    beam(
      o,
      'steel',
      point(0, 0, r, (i * 2 * Math.PI) / n, y),
      point(0, 0, r, ((i + 1) * 2 * Math.PI) / n, y),
      w,
      w,
      colors.steel,
    );
}
export function buildHouse(o, _f, lod = 3) {
  componentEvidence.length = 0;
  const n = [12, 20, 32, 64][lod],
    fn = [6, 10, 20, 32][lod],
    base = P.floor,
    top = P.shellTop;
  foundationWithSteps(o, n);
  side(o, 'wall', 0, 0, P.radiusBase, P.radiusTop, base, top, n);
  cap(o, 'wall', 0, 0, P.radiusBase, base, n, -1);
  // Only the short visible inner rim is needed; concealed routing is not reconstructed.
  side(
    o,
    'wall',
    0,
    0,
    P.radiusTop - P.rimThickness,
    P.radiusTop - P.rimThickness,
    top - 1.5,
    top,
    n,
    true,
  );
  annulus(o, 'wall', 0, 0, P.radiusTop, P.radiusTop - P.rimThickness, top, n);
  cap(o, 'dark', 0, 0, P.radiusTop - P.rimThickness, top - 1.5, n, 1);
  for (const f of P.flues) {
    const [x, z] = f.center,
      r = f.diameterMeters / 2,
      t = Math.min(0.08, r * 0.25);
    side(o, 'steel', x, z, r, r, top - 0.4, f.top, fn);
    side(o, 'dark', x, z, r - t, r - t, f.top - 0.8, f.top, fn, true);
    annulus(o, 'steel', x, z, r, r - t, f.top, fn);
    cap(o, 'dark', x, z, r - t, f.top - 0.8, fn, 1);
  }
  // Estimated maintenance ring and closed ground-level service doorway.
  annulus(o, 'steel', 0, 0, P.radiusTop + 0.9, P.radiusTop - 0.1, top - 0.3, n);
  annulus(o, 'steel', 0, 0, P.radiusTop + 0.9, P.radiusTop - 0.1, top - 0.4, n, -1);
  if (lod >= 1) {
    const posts = [0, 8, 12, 20][lod];
    for (let i = 0; i < posts; i++) {
      const a = (i * 2 * Math.PI) / posts,
        p = point(0, 0, P.radiusTop + 0.78, a, top - 0.3);
      beam(o, 'steel', p, [p[0], top + 0.8, p[2]], 0.07, 0.07, colors.steel);
    }
    rail(o, P.radiusTop + 0.78, top + 0.8, n, 0.065);
    if (lod >= 2) rail(o, P.radiusTop + 0.78, top + 0.3, n, 0.04);
  }
  face(
    o,
    'dark',
    [
      [-0.65, base, P.radiusBase + 0.02],
      [0.65, base, P.radiusBase + 0.02],
      [0.65, base + 2.2, P.radiusBase + 0.02],
      [-0.65, base + 2.2, P.radiusBase + 0.02],
    ],
    [0, 0, 1],
  );
  if (lod >= 2) {
    for (const s of [-1, 1])
      beam(
        o,
        'steel',
        [s * 0.69, base, P.radiusBase + 0.04],
        [s * 0.69, base + 2.25, P.radiusBase + 0.04],
        0.08,
        0.08,
        colors.steel,
      );
    beam(
      o,
      'steel',
      [-0.69, base + 2.25, P.radiusBase + 0.04],
      [0.69, base + 2.25, P.radiusBase + 0.04],
      0.08,
      0.08,
      colors.steel,
    );
    // Fine construction-joint bands simplify away before the skyline LOD.
    for (let y = base + 10; y < top - 3; y += 10) {
      const r = P.radiusBase + ((P.radiusTop - P.radiusBase) * (y - base)) / P.civilHeight;
      annulus(o, 'wall', 0, 0, r + 0.02, r - 0.02, y, n);
    }
  }
  componentEvidence.push({
    lod,
    wholeCivilShell: true,
    civilHeightMeters: P.civilHeight,
    estimatedBaseRadiusMeters: P.radiusBase,
    estimatedTopRadiusMeters: P.radiusTop,
    foundation: true,
    closedServiceEntry: true,
    visibleRim: true,
    topMaintenanceRing: true,
    flueMouths: P.flues.map((f) => ({
      name: f.name,
      diameterMeters: f.diameterMeters,
      center: f.center,
      top: f.top,
    })),
    internalRoutingOmitted: true,
    notWholeMillProxy: true,
  });
}
export const houseSkyline = (o, f) => buildHouse(o, f, 0),
  houseDistrict = (o, f) => buildHouse(o, f, 1),
  houseStreet = (o, f) => buildHouse(o, f, 2),
  houseCloseup = (o, f) => buildHouse(o, f, 3);
const root = 'content/worldgen/source/places/' + P.cell + '/' + P.model,
  camera = [155, 100, 170],
  look = [0, 59, 0];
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
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-002.PROGRESS.md',
  brief:
    'Whole independent main concrete chimney. Builder117m civil shell, five numerical flue diameters and120m exhaust reference retained; radius/taper/rim/flue centres/platform/entry/finish estimated. Complete exterior, no generic entiremill substitute; every image unused.',
  camera,
  lookAt: look,
  portableGroundY: -0.83,
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: ['concrete_plain', 'metal_stainless_beadblasted', 'metal_painted'],
  qaCameras: [
    {
      name: 'upper-civil-rim-five-flues-and-gallery',
      position: [32, 137, 38],
      lookAt: [0, 116.5, 0],
    },
    { name: 'lower-complete-shell-foundation-entry', position: [25, 8, 32], lookAt: [0, 5, 0] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-chimney-' + reviewLod,
    position: camera,
    lookAt: look,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: root + '/models/house-model.mjs',
    level: 'skyline',
    export: 'houseSkyline',
    errorMeters: 1,
    surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 0.5, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.1, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0.001, surfaces },
    },
  },
  limitations: P.limitations,
  sourceLicense:
    'Original procedural geometry under repository license. Native OSM numeric point/works ODbL attribution retained; original builder construction and research numerical flue facts only. All photographs/figures/plans unused.',
};
