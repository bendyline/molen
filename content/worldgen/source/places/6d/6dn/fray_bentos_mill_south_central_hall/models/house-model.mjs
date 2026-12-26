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
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83, metallic: 0.25 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.78, metallic: 0.25 },
  door: { slot: 'door', graph: 'metal_painted', roughness: 0.84, metallic: 0.2 },
};
const colors = {
  wall: rgb(P.wallTint),
  roof: rgb(P.roofTint),
  foundation: rgb('a9aaa4'),
  trim: rgb('7a8d96'),
  door: rgb('9aaeb4'),
  dark: rgb('17191a'),
  fin: rgb('4c4f50'),
  frame: rgb('3b3a44'),
};
export const componentEvidence = [];
const roofY = () => P.roofTop;
function face(o, k, p, n, tint = colors[k]) {
  let normal = normalFor(...p);
  if (n && normal.reduce((s, v, i) => s + v * n[i], 0) < 0) {
    p = [...p].reverse();
    normal = normalFor(...p);
  }
  o.addConvexPolygon(k, 'palette:#ffffff', p, normal, (q) => [q[0], q[1]], tint);
}
function cap(o, k, r, height, up, tint = colors[k], holes = []) {
  const b = new MeshBufferBuilder();
  if (!b.addCap(k, 'palette:#ffffff', r, holes, height, [0, up, 0], (p) => p, tint))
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
      tint,
    );
}
function solid(o, k, r, y0, y1, tint = colors[k]) {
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
      tint,
    );
  }
  cap(o, k, r, () => y0, -1, tint);
  cap(o, k, r, () => y1, 1, tint);
}
function addApron(o, at, normal, door, apron) {
  const left = door.x0 - 0.12;
  const right = door.x1 + 0.12;
  const near = 0.004;
  const landing = 0.24;
  const { length, toeY, crossfall = 0 } = apron;
  const bottom = P.foundationBottom + 0.025;
  const top = [
    at(left, P.floor, near), at(right, P.floor, near),
    at(right, P.floor, landing), at(left, P.floor, landing),
  ];
  const toeLeft = at(left, toeY - crossfall / 2, length);
  const toeRight = at(right, toeY + crossfall / 2, length);
  const bottomLeft = at(left, bottom, near);
  const bottomRight = at(right, bottom, near);
  const bottomToeLeft = at(left, bottom, length);
  const bottomToeRight = at(right, bottom, length);
  face(o, 'foundation', top, [0, 1, 0]);
  const center = at((left + right) / 2, (P.floor + toeY) / 2, (landing + length) / 2);
  const surface = [top[3], top[2], toeRight, toeLeft];
  for (const [i, start] of surface.entries()) {
    face(o, 'foundation', [start, surface[(i + 1) % surface.length], center], [0, 1, 0]);
  }
  face(o, 'foundation', [toeLeft, toeRight, bottomToeRight, bottomToeLeft], normal);
  face(o, 'foundation', [top[0], top[1], bottomRight, bottomLeft], normal.map((v) => -v));
  const across = top[1].map((v, i) => v - top[0][i]);
  for (const [wall, direction] of [
    [[top[0], top[3], toeLeft, bottomToeLeft, bottomLeft], across.map((v) => -v)],
    [[top[1], top[2], toeRight, bottomToeRight, bottomRight], across],
  ]) face(o, 'foundation', wall, direction);
  face(o, 'foundation', [bottomLeft, bottomToeLeft, bottomToeRight, bottomRight], [0, -1, 0]);
}


/** The ring moved inward by `width`: every corner is where its two shifted edges meet. */
function insetRing(ring, width) {
  const sign = Math.sign(
    ring.reduce((sum, [x, z], i) => {
      const [nx, nz] = ring[(i + 1) % ring.length];
      return sum + x * nz - nx * z;
    }, 0),
  );
  const lines = ring.map(([x, z], i) => {
    const [nx, nz] = ring[(i + 1) % ring.length];
    const length = Math.hypot(nx - x, nz - z);
    const d = [(nx - x) / length, (nz - z) / length];
    return { p: [x - d[1] * sign * width, z + d[0] * sign * width], d };
  });
  return lines.map((b, i) => {
    const a = lines[(i + lines.length - 1) % lines.length];
    const t =
      ((b.p[0] - a.p[0]) * b.d[1] - (b.p[1] - a.p[1]) * b.d[0]) /
      (a.d[0] * b.d[1] - a.d[1] * b.d[0]);
    return [a.p[0] + a.d[0] * t, a.p[1] + a.d[1] * t];
  });
}
/** Flat deck behind a raised edge: coping, inner faces and the deck itself. */
function rimmedDeck(o, ring, deck, top, width, deckTint, rimTint) {
  const inner = insetRing(ring, width);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const [a, b, c, d] = [ring[i], ring[j], inner[j], inner[i]];
    face(
      o,
      'wall',
      [
        [a[0], top, a[1]],
        [b[0], top, b[1]],
        [c[0], top, c[1]],
        [d[0], top, d[1]],
      ],
      [0, 1, 0],
      rimTint,
    );
    const mid = [(a[0] + b[0] - c[0] - d[0]) / 2, (a[1] + b[1] - c[1] - d[1]) / 2];
    face(
      o,
      'wall',
      [
        [d[0], deck, d[1]],
        [c[0], deck, c[1]],
        [c[0], top, c[1]],
        [d[0], top, d[1]],
      ],
      [-mid[0], 0, -mid[1]],
      rimTint,
    );
  }
  cap(o, 'roof', inner, () => deck, 1, deckTint);
}
/** Parts that stand above the dark main roof, at the levels of the 2017 surface model. */
function rooftop(o, lod) {
  for (const part of P.raisedRoofs) {
    const { ring, bottom, top } = part;
    const sign = Math.sign(
      ring.reduce((sum, [x, z], i) => {
        const [nx, nz] = ring[(i + 1) % ring.length];
        return sum + x * nz - nx * z;
      }, 0),
    );
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      face(
        o,
        'wall',
        [
          [a[0], bottom, a[1]],
          [b[0], bottom, b[1]],
          [b[0], top, b[1]],
          [a[0], top, a[1]],
        ],
        [(b[1] - a[1]) * sign, 0, -(b[0] - a[0]) * sign],
        rgb(part.wallTint),
      );
    }
    cap(o, 'wall', ring, () => bottom, -1, rgb(part.wallTint));
    if (part.deck && lod > 0)
      rimmedDeck(o, ring, part.deck, top, part.rimWidth, rgb(part.roofTint), rgb(part.wallTint));
    else cap(o, 'roof', ring, () => top, 1, rgb(part.roofTint));
  }
  if (lod < 1) return;
  const sides = [8, 8, 12, 16][lod];
  for (const unit of P.roofUnits) {
    const ring = Array.from({ length: sides }, (_, n) => {
      const angle = (n * 2 * Math.PI) / sides;
      return [unit.x + unit.radius * Math.cos(angle), unit.z + unit.radius * Math.sin(angle)];
    });
    solid(o, 'trim', ring, unit.bottom, unit.top, rgb('8b8d8b'));
  }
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
  if (lod > 0) rimmedDeck(o, R, P.roofDeck, P.roofTop, P.parapetWidth, colors.roof, colors.wall);
  else cap(o, 'roof', R, roofY, 1);
  cap(o, 'roof', R, () => P.roofDeck - 0.18, -1);
  rooftop(o, lod);
  let louvers = 0,
    entries = 0,
    recesses = 0;
  const wallTop = P.roofTop;
  for (let i = 0; i < R.length; i++) {
    const a = R[i],
      b = R[(i + 1) % R.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [((b[1] - a[1]) / L) * sg, 0, (-(b[0] - a[0]) / L) * sg],
      at = (t, y, offset = 0) => [
        a[0] + ((b[0] - a[0]) * t) / L + n[0] * offset,
        y,
        a[1] + ((b[1] - a[1]) * t) / L + n[2] * offset,
      ];
    const patch = (x0, x1, y0, y1) => {
      if (x1 - x0 < 1e-6 || y1 - y0 < 1e-6) return;
      face(
        o,
        y0 < P.plinthTop - 0.001 ? 'foundation' : 'wall',
        [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)],
        n,
      );
    };
    const openings = [];
    if (i === P.entryEdge)
      openings.push(
        {
          x0: L * P.serviceDoorCenterFraction - P.serviceDoorWidth / 2,
          x1: L * P.serviceDoorCenterFraction + P.serviceDoorWidth / 2,
          y0: P.floor,
          y1: P.floor + P.serviceDoorHeight,
          kind: 'door',
        },
        {
          x0: L * P.personnelDoorCenterFraction - 0.6,
          x1: L * P.personnelDoorCenterFraction + 0.6,
          y0: P.floor,
          y1: P.floor + 2.4,
          kind: 'door',
        },
      );
    // Tall louvre slots: stations measured in the photo of the east wall, an even rule on the others.
    const { width, bottom, top, spacing, margin } = P.wallSlots;
    const count = Math.round((L - 2 * margin) / spacing);
    const stations =
      P.wallSlots.measured[i] ??
      Array.from({ length: count + 1 }, (_, k) => margin + ((L - 2 * margin) * k) / count);
    for (const mid of stations) {
      const slot = { x0: mid - width / 2, x1: mid + width / 2, y0: bottom, y1: top, kind: 'slot' };
      if (openings.every((w) => slot.x1 < w.x0 - 0.4 || slot.x0 > w.x1 + 0.4)) openings.push(slot);
    }
    for (const w of P.gangwayWindows) if (w.edge === i) openings.push({ ...w, kind: 'pane' });
    openings.sort((u, v) => u.x0 - v.x0);
    if (lod < 2) {
      patch(0, L, P.floor, P.plinthTop);
      patch(0, L, P.plinthTop, wallTop);
    } else {
      let cursor = 0;
      for (const w of openings) {
        patch(cursor, w.x0, P.floor, P.plinthTop);
        patch(cursor, w.x0, P.plinthTop, wallTop);
        patch(w.x0, w.x1, P.floor, Math.min(w.y0, P.plinthTop));
        if (w.y0 > P.plinthTop) patch(w.x0, w.x1, P.plinthTop, w.y0);
        patch(w.x0, w.x1, w.y1, wallTop);
        cursor = w.x1;
      }
      patch(cursor, L, P.floor, P.plinthTop);
      patch(cursor, L, P.plinthTop, wallTop);
    }
    for (const w of openings) {
      // Opaque louvres and the dark pane are painted metal: the viewer turns a `window` surface into pale glass.
      const slot = w.kind === 'door' ? 'door' : 'trim';
      const depth = lod > 1 ? (w.kind === 'slot' ? -0.3 : -0.18) : 0.04;
      const pts = [
        at(w.x0, w.y0, depth),
        at(w.x1, w.y0, depth),
        at(w.x1, w.y1, depth),
        at(w.x0, w.y1, depth),
      ];
      face(o, slot, pts, n, w.kind === 'door' ? colors.door : colors.dark);
      if (w.kind === 'door') {
        addApron(o, at, n, w, P.apronDisplay.doors[entries]);
        entries++;
      } else louvers++;
      if (lod < 2) continue;
      recesses++;
      const front = [at(w.x0, w.y0), at(w.x1, w.y0), at(w.x1, w.y1), at(w.x0, w.y1)];
      const reveal = w.kind === 'slot' ? 'wall' : 'trim';
      const mid = at((w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2, depth / 2);
      for (let j = 0; j < 4; j++) {
        const quad = [front[j], pts[j], pts[(j + 1) % 4], front[(j + 1) % 4]];
        const center = [0, 1, 2].map((k) => quad.reduce((sum, q) => sum + q[k], 0) / 4);
        face(o, reveal, quad, mid.map((v, k) => v - center[k]));
      }
      if (w.kind === 'slot') {
        const fins = lod === 2 ? 16 : 34;
        for (let j = 1; j <= fins; j++) {
          const y = w.y0 + ((w.y1 - w.y0) * j) / (fins + 1);
          beam(o, 'trim', at(w.x0, y, -0.13), at(w.x1, y, -0.13), 0.06, 0.2, colors.fin);
        }
        continue;
      }
      const frame = w.kind === 'pane' ? 0.16 : 0.07;
      const tint = w.kind === 'pane' ? colors.frame : colors.trim;
      for (const t of [w.x0, w.x1])
        beam(o, 'trim', at(t, w.y0, 0.02), at(t, w.y1, 0.02), frame, frame, tint);
      for (const y of [w.y0, w.y1])
        beam(o, 'trim', at(w.x0, y, 0.02), at(w.x1, y, 0.02), frame, frame, tint);
      if (w.kind === 'door' && w.x1 - w.x0 > 3) {
        for (let y = w.y0 + 0.5; y < w.y1; y += 0.55)
          beam(o, 'trim', at(w.x0, y, -0.14), at(w.x1, y, -0.14), 0.025, 0.025, colors.trim);
      }
    }
    // Dark coping line on the parapet.
    if (lod > 0)
      beam(
        o,
        'trim',
        at(0, wallTop - 0.08, 0.05),
        at(L, wallTop - 0.08, 0.05),
        0.12,
        0.16,
        colors.fin,
      );
  }
  componentEvidence.push({
    lod,
    wholeIndependentHall: true,
    nativeControls: R.length,
    allExteriorWalls: true,
    wholeClosedRoof: true,
    closedRoofRegions: 1 + P.raisedRoofs.length,
    roofSteps: P.raisedRoofs.length,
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
const root = 'content/worldgen/source/places/6d/6dn/fray_bentos_mill_south_central_hall',
  span = Math.max(
    ...[0, 1].map(
      (k) =>
        Math.max(...P.nativeRing.map((p) => p[k])) - Math.min(...P.nativeRing.map((p) => p[k])),
    ),
  ),
  reviewSpan = Math.max(span, P.roofTop * 1.25),
  camera = [reviewSpan * 1.3, reviewSpan * 0.7, reviewSpan * 1.15],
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
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-002.PROGRESS.md',
  brief: P.limitations.join(' '),
  camera,
  lookAt: look,
  portableGroundY: -0.3,
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: [
    'metal_standing_seam',
    'metal_painted',
    'concrete_plain',
  ],
  qaCameras: [
    { name: 'whole-hall-metal-roof-and-louver-facades', position: camera, lookAt: look },
    {
      name: 'opposite-complete-service-entries-and-concrete-base',
      position: [-camera[0], camera[1] * 0.8, -camera[2]],
      lookAt: look,
    },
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
    'Original deterministic exterior geometry under repository license. Outline, roof parts and roof heights measured in the October 2017 true orthophoto and 10 cm surface model of IDE Uruguay (Licencia de Datos Abiertos de Uruguay). Overture / Google Open Buildings footprint and Google numerical relative heights of the first version credited under ODbL. Three already-cleared public-domain U.S. Embassy Montevideo staff photographs inform factory-level material vocabulary only; no photo texture, specific hall correspondence or observed facade census claimed. Walls, floors, openings, trim, condition and ground contact estimated.',
};
