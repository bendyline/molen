/**
 * McMahon Hall, University of Washington (Kirk, Wallace, McKinley and Associates, 1965): an
 * 11-storey Brutalist residence hall of board-formed concrete on the North Campus hillside. The
 * mapped plan (OSM way 30922162) is a long stepped spine holding the north and south towers, joined
 * at a lobby core that two covered concrete footbridges reach from Whitman Court (now Little Canoe
 * Channel) across the slope at the third floor. Floor-slab bands and concrete fins frame deep window
 * rows, every cluster's balcony pulls out like a drawer, stair shafts and penthouses rise over the
 * roof, and a low commons wing with a roof patio fills the downhill east side.
 *
 * Frame (footprint.json): +X runs east turned 1.342 degrees counterclockwise so the walls are
 * axis-aligned, +Z runs south, +Y is up from the ground at the anchor (42.76 m).
 */

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { emitPlaceMaster } from '../../../../../../../../packages/worldgen/scripts/place-master-emitter.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const col = {
  concrete: rgb('b3aea4'),
  shaft: rgb('a9a49a'),
  trim: rgb('c6c2b9'),
  roof: rgb('cdcbc4'),
  eave: rgb('666a6a'),
  deck: rgb('aaa59a'),
  glass: rgb('7a8ea4'),
  upperGlass: rgb('79878b'),
  door: rgb('4a4641'),
  planting: rgb('587548'),
};
const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.9, metallic: 0 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.2 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7, metallic: 0.05 },
  planting: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.95, metallic: 0 },
};

const frame = JSON.parse(readFileSync(new URL('../footprint.json', import.meta.url), 'utf8'));

// The building's outline, OSM way 30922162 in the model frame. footprint.json holds the same
// outline as two pieces clipped at the zoom-15 tile edge; every vertex of both must lie on it.
const MAPPED = [
  [38.96, 25.14],
  [13.48, 25.16],
  [11.36, 25.15],
  [11.36, 26.59],
  [8.06, 26.59],
  [8.06, 47.52],
  [-9.83, 47.52],
  [-9.83, 45.01],
  [-12.44, 45],
  [-12.44, 41.8],
  [-14.61, 41.8],
  [-14.61, 28.71],
  [-11.08, 28.72],
  [-11.06, 26.5],
  [-15.48, 26.49],
  [-15.48, 24.72],
  [-18.05, 24.72],
  [-18.04, 12.99],
  [-10.91, 13.01],
  [-10.9, 7.92],
  [-15.53, 7.92],
  [-15.52, 2.99],
  [-29.21, 2.97],
  [-29.76, 1.18],
  [-29.19, -0.57],
  [-15.83, -0.55],
  [-15.78, -12.03],
  [-28.78, -12.06],
  [-28.95, -13.93],
  [-28.77, -16.04],
  [-15.39, -16.04],
  [-15.4, -18.3],
  [-10.76, -18.3],
  [-10.78, -21.57],
  [-15.37, -21.57],
  [-15.36, -23.5],
  [-18.98, -23.49],
  [-18.98, -35.16],
  [-10.13, -35.17],
  [-10.13, -39],
  [-15.02, -38.99],
  [-15.02, -50.91],
  [-9.59, -50.9],
  [-9.6, -54.02],
  [10.72, -54.04],
  [10.74, -35.88],
  [26.1, -35.9],
  [38.91, -35.9],
  [38.93, -2.28],
];

function distanceToRing([x, z], ring) {
  let best = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i];
    const [bx, bz] = ring[(i + 1) % ring.length];
    const dx = bx - ax,
      dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return best;
}
for (const piece of frame.features[0].pieces)
  for (const point of piece.outline)
    if (distanceToRing(point, MAPPED) > 0.35)
      throw new Error(`footprint.json vertex ${point} is off the mapped McMahon outline`);

// Storeys: two 3.5 m lower floors on the hillside, the third floor at the footbridges, then
// 2.9 m residential floors to the eleventh. The roof slab is at 33.1 m, its parapet at 34.15 m.
const floorY = (n) => (n === 1 ? 0 : n === 2 ? 3.5 : 7 + (n - 3) * 2.9);
const ROOF = floorY(12);
const PARAPET = ROOF + 1.05;

// West faces follow the mapped stepped cluster bays, north to south. The link between the towers
// stands back at the third floor behind a covered gallery (OSM way 608469479).
const westNorth = [
  [-9.6, -54.02],
  [-9.6, -50.9],
  [-15.02, -50.9],
  [-15.02, -39],
  [-10.13, -39],
  [-10.13, -35.17],
  [-18.98, -35.17],
  [-18.98, -23.5],
  [-15.37, -23.5],
  [-15.37, -21.57],
  [-10.77, -21.57],
  [-10.77, -18.3],
];
const LINK_WEST = -15.6;
const GALLERY_WEST = -12.3;
// Where the bridges meet Whitman Court (Little Canoe Channel): the curb side of its east sidewalk,
// and the deck height there, just above the sidewalk the explorer draws at each bridge end.
const STREET_EDGE = -29.6;
const SIDEWALK = { south: 6.1, north: 6.32 };
const LINK = [-18.3, 7.92];
const westSouth = [
  [-10.9, 7.92],
  [-10.9, 13],
  [-18.05, 13],
  [-18.05, 24.72],
  [-15.48, 24.72],
  [-15.48, 26.5],
  [-11.07, 26.5],
  [-11.07, 28.72],
  [-14.61, 28.72],
  [-14.61, 41.8],
  [-12.44, 41.8],
  [-12.44, 45],
  [-9.83, 45],
  [-9.83, 47.52],
];
const west = (linkX) => [...westNorth, [linkX, LINK[0]], [linkX, LINK[1]], ...westSouth];

// Lower floors: the mapped east faces (south tower 8.06, link 9.4, north tower 10.73). Above the
// commons roof the towers' cluster bays step out over it, the north end and the south corner.
const lowerRing = [
  ...west(LINK_WEST),
  [8.06, 47.52],
  [8.06, 26.59],
  [8.06, 7.92],
  [9.4, 7.92],
  [9.4, -18.3],
  [10.73, -18.3],
  [10.73, -35.9],
  [10.73, -54.02],
];
const eastUpper = [
  [10.2, 47.52],
  [10.2, 40],
  [8.06, 40],
  [8.06, 36],
  [11.4, 36],
  [11.4, 24],
  [8.06, 24],
  [8.06, 20],
  [11, 20],
  [11, 7.92],
  [9.4, 7.92],
  [9.4, -18.3],
  [10.73, -18.3],
  [10.73, -25],
  [13.4, -25],
  [13.4, -37.5],
  [10.73, -37.5],
  [10.73, -41.5],
  [13, -41.5],
  [13, -54.02],
];
const galleryRing = [...west(GALLERY_WEST), ...eastUpper];
const upperRing = [...west(LINK_WEST), ...eastUpper];

// The commons wing on the downhill side: mapped north, east and south faces; its west edge runs
// inside the towers. Dining below, lounges above, a roof patio at the second floor.
const podiumRing = [
  [8, -35.9],
  [38.91, -35.9],
  [38.93, -2.28],
  [38.96, 25.14],
  [11.36, 25.15],
  [11.36, 26.59],
  [8, 26.59],
];
const PODIUM = { base: -6, dining: -4.4, roof: floorY(2) };
const behindPodium = ([ax, az], [bx, bz]) =>
  Math.min(ax, bx) > 7.5 && Math.min(az, bz) >= -35.95 && Math.max(az, bz) <= 26.6;

const shoelace = (ring) =>
  ring.reduce((s, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);

function windowQuad(out, face, x0, x1, y0, y1, tint) {
  quad4(out, 'glass', face.P(x0, y0, 0.03), face.P(x1, y0, 0.03),
    face.P(x1, y1, 0.03), face.P(x0, y1, 0.03), tint);
}

/** Keep the residential concrete dominant. Narrow vertical divisions, small punched lites and
 * glazed balcony doors are stylized from the two open exterior photographs. */
function upperGlazing(out, face, edge) {
  const { length } = face;
  const longFace = Math.abs(face.normal[0]) > 0.9;
  const panels = Math.max(1, Math.round(length / 5.5));
  for (let floor = 4; floor <= 11; floor++) {
    const y = floorY(floor);
    const trays = balconyBays(face, edge, floor);
    for (const { center } of trays) windowQuad(out, face, center - 0.72, center + 0.72, y + 0.16, y + 2.13, col.upperGlass);
    for (let panel = 0; panel < panels; panel++) {
      const tall = panel % 2 === 0 && length >= 6;
      const center = (panel + (tall ? 0.26 : 0.62)) * length / panels;
      if (trays.some((tray) => Math.abs(tray.center - center) < 1.22)) continue;
      const half = tall ? 0.48 : longFace ? 0.52 : 0.37;
      windowQuad(out, face, center - half, center + half, y + (tall ? 0.64 : 1.36), y + (tall ? 2.14 : 1.91), col.upperGlass);
    }
  }
}

/**
 * Board-formed walls are drawn by extrude(); this adds what makes them read as Brutalist floors:
 * a slab band at each floor line, one recessed window row per floor and concrete fins at the
 * room spacing, all proud of the wall. Bands stop short at inside corners and run past outside
 * corners so neighbouring bands meet without overlapping.
 */
function rhythm(
  out,
  ring,
  {
    y0,
    y1,
    glass,
    bands = [],
    pitch = 3.1,
    finWidth = 0.72,
    finDepth = 0.55,
    bandDepth = 0.45,
    bandHeight = 0.42,
    minY,
    skip,
    glassFor,
    upperPanels = false,
    drawFins = true,
  },
) {
  const r = outwardRing(ring);
  const sign = Math.sign(shoelace(r));
  const turn = (i) => {
    const p = r[(i - 1 + r.length) % r.length],
      q = r[i],
      s = r[(i + 1) % r.length];
    const c = (q[0] - p[0]) * (s[1] - q[1]) - (q[1] - p[1]) * (s[0] - q[0]);
    return Math.abs(c) < 1e-3 ? 0 : Math.sign(c) === sign ? 1 : -1;
  };
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    if (skip?.(a, b)) continue;
    const F = wallFace(a, b);
    const L = F.length;
    if (L < 0.6) continue;
    const lo = minY?.(a, b) ?? y0;
    const endTurn = turn((i + 1) % r.length);
    const bandEnd = L + (endTurn > 0 ? bandDepth : endTurn < 0 ? -bandDepth : 0);
    for (const y of bands)
      if (y > lo + 0.01 || lo === y0)
        fbox(out, 'trim', F, 0, bandEnd, y - bandHeight, y, 0, bandDepth, col.trim, {
          bottom: true,
        });
    // Short returns in the stepped plan stay blank concrete.
    if (L >= 3 && upperPanels) upperGlazing(out, F, i);
    else if (L >= 3)
      for (const [g0, g1] of glassFor?.(a, b) ?? glass) {
        if (g0 < lo) continue;
        windowQuad(out, F, 0.45, L - 0.45, g0, g1, col.glass);
      }
    if (drawFins && L >= 4.5) {
      const n = Math.round(L / pitch);
      for (let k = 1; k < n; k++) {
        const u = (k * L) / n;
        fbox(
          out,
          'concrete',
          F,
          u - finWidth / 2,
          u + finWidth / 2,
          lo,
          y1,
          0,
          finDepth,
          col.concrete,
        );
      }
    }
  }
}

/** A box from eight corners (four bottom, four top), each face wound to face out. */
function hull(out, slot, corners, color) {
  const c = corners.reduce((s, p) => s.map((v, i) => v + p[i] / 8), [0, 0, 0]);
  const faces = [
    [0, 1, 2, 3],
    [4, 5, 6, 7],
    [0, 1, 5, 4],
    [1, 2, 6, 5],
    [2, 3, 7, 6],
    [3, 0, 4, 7],
  ];
  for (const f of faces) {
    let q = f.map((i) => corners[i]);
    const [a, b, d] = q;
    const n = [
      (b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]),
      (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]),
      (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]),
    ];
    const m = q.reduce((s, p) => s.map((v, i) => v + p[i] / 4), [0, 0, 0]);
    if (n[0] * (m[0] - c[0]) + n[1] * (m[1] - c[1]) + n[2] * (m[2] - c[2]) < 0) q = q.reverse();
    quad4(out, slot, ...q, color);
  }
}

/** Box spanning x0..x1 and z0..z1 whose bottom and top rise linearly along x. */
function slopedBox(out, slot, [x0, x1], [z0, z1], bottom, top, color) {
  const at = ([y0, y1], x) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  hull(
    out,
    slot,
    [
      [x0, at(bottom, x0), z0],
      [x1, at(bottom, x1), z0],
      [x1, at(bottom, x1), z1],
      [x0, at(bottom, x0), z1],
      [x0, at(top, x0), z0],
      [x1, at(top, x1), z0],
      [x1, at(top, x1), z1],
      [x0, at(top, x0), z1],
    ],
    color,
  );
}

/** Horizontal quad over x0..x1, z0..z1 at height y, facing up or down. */
function flat(out, slot, [x0, x1], [z0, z1], y, up, color) {
  const pts = [
    [x0, y, z0],
    [x1, y, z0],
    [x1, y, z1],
    [x0, y, z1],
  ];
  // x then z, seen from above with +Z down, is clockwise: that face looks down.
  quad4(out, slot, ...(up ? pts.reverse() : pts), color);
}

function hash(n) {
  let x = (n ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

function towers(out, detailed = true) {
  // Lower floors on the hillside (partly in the slope on the west, behind the commons on the east).
  extrude(out, 'concrete', lowerRing, -2, floorY(3), col.concrete, {
    topSlot: 'roof',
    topColor: col.trim,
  });
  rhythm(out, lowerRing, {
    y0: -2,
    y1: floorY(3),
    glass: [
      [1.1, 2.7],
      [4.55, 6.15],
    ],
    bands: detailed ? [floorY(2), floorY(3)] : [],
    minY: (a, b) => (behindPodium(a, b) ? PODIUM.roof : -2),
    drawFins: detailed,
  });
  // Third floor: the bridge level, with the lobby set back behind the gallery.
  extrude(out, 'concrete', galleryRing, floorY(3), floorY(4), col.concrete, {
    topSlot: 'roof',
    topColor: col.trim,
  });
  const lobbyWall = (a, b) => a[0] === GALLERY_WEST && b[0] === GALLERY_WEST;
  rhythm(out, galleryRing, {
    y0: floorY(3),
    y1: floorY(4),
    glass: [[7.9, 9.3]],
    glassFor: (a, b) => (lobbyWall(a, b) ? [[7.1, 9.55]] : undefined),
    skip: undefined,
    drawFins: detailed,
  });
  // Fourth to eleventh floors and the parapet.
  extrude(out, 'concrete', upperRing, floorY(4), PARAPET, col.concrete, {
    top: false,
  });
  rhythm(out, upperRing, { y0: floorY(4), y1: PARAPET, upperPanels: true, pitch: 5.6, drawFins: detailed });

  // Undersides of the east cluster bays where they cantilever past the lower floors.
  for (const [xs, zs] of [
    [
      [10.73, 13],
      [-54.02, -41.5],
    ],
    [
      [10.73, 13.4],
      [-37.5, -25],
    ],
    [
      [8.06, 11],
      [7.92, 20],
    ],
    [
      [8.06, 11.4],
      [24, 36],
    ],
    [
      [8.06, 10.2],
      [40, 47.52],
    ],
  ])
    flat(out, 'trim', xs, zs, floorY(3), false, col.trim);
  // Gallery: soffit under the overhanging fourth floor, its columns and the lobby doors.
  flat(out, 'trim', [LINK_WEST, GALLERY_WEST], LINK, floorY(4), false, col.trim);
  for (const z of [-17.6, -10, -6.5, -3, 4.9, 7.3])
    abox(
      out,
      'concrete',
      [LINK_WEST + 0.05, floorY(3), z - 0.28],
      [LINK_WEST + 0.6, floorY(4), z + 0.28],
      col.concrete,
      { bottom: false },
    );
  const lobby = facade([GALLERY_WEST, LINK[0]], [0, 1]);
  for (const z of [-13.96, -7.9, -5.13, 1.18])
    opening(out, lobby, z - LINK[0], floorY(3), 1.9, 2.45, {
      glassSlot: 'door',
      glass: col.door,
      frameSlot: 'trim',
      frame: col.trim,
      frameWidth: 0.18,
      frameDepth: 0.15,
      sill: false,
      d: 0.07,
    });
}

function balconyBays(face, edge, floor) {
  const length = face.length;
  if (length < 7 || Math.abs(face.normal[0]) < 0.9) return [];
  const count = length > 20 ? 2 : 1;
  const width = length < 9 ? 3.2 : 3.8;
  const span = length / count;
  return Array.from({ length: count }, (_, bay) => {
    const seed = hash(edge * 977 + floor * 131 + bay * 17);
    const center = Math.min(
      Math.max(span * bay + span * [0.22, 0.5, 0.78][seed % 3], span * bay + width / 2 + 0.5),
      span * (bay + 1) - width / 2 - 0.5,
    );
    return { center, width, depth: [1.5, 2.1, 2.7][(seed >>> 4) % 3] };
  });
}

/**
 * Cluster balconies on the long faces, one per cluster bay and floor, pulled out to one of three
 * depths at one of three places along the bay: the "dresser drawer" pattern.
 */
function balconies(out, detailed = true) {
  const r = outwardRing(upperRing);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    const F = wallFace(a, b);
    const linkWest = a[0] === LINK_WEST && b[0] === LINK_WEST;
    for (let n = 3; n <= 11; n++) {
      if (n === 3 && linkWest) continue;
      const y = floorY(n);
      for (const { center, width, depth } of balconyBays(F, i, n)) {
        const u0 = center - width / 2;
        const u1 = center + width / 2;
        // The lower tray starts at the old gallery band; upper trays key directly into the wall.
        const root = n === 3 ? 0.45 : -0.04;
        if (detailed) {
          fbox(out, 'trim', F, u0, u1, y - 0.42, y, root, depth, col.trim, { bottom: true });
          fbox(out, 'trim', F, u0, u1, y, y + 1.05, depth - 0.22, depth, col.trim);
          fbox(out, 'trim', F, u0, u0 + 0.22, y, y + 1.05, 0.45, depth - 0.22, col.trim);
          fbox(out, 'trim', F, u1 - 0.22, u1, y, y + 1.05, 0.45, depth - 0.22, col.trim);
        } else {
          quad4(out, 'trim', F.P(u0, y - 0.42, depth), F.P(u1, y - 0.42, depth),
            F.P(u1, y + 1.05, depth), F.P(u0, y + 1.05, depth), col.trim);
          quad4(out, 'trim', F.P(u0, y - 0.42, root), F.P(u1, y - 0.42, root),
            F.P(u1, y - 0.42, depth), F.P(u0, y - 0.42, depth), col.trim);
          quad4(out, 'trim', F.P(u0, y, depth), F.P(u1, y, depth),
            F.P(u1, y, root), F.P(u0, y, root), col.trim);
        }
      }
    }
  }
}

/** Project a thin dark roof lip while leaving the mapped wall silhouette and shaft heights. */
function eaves(out) {
  const wall = outwardRing(upperRing);
  const projection = 0.78;
  const ring = wall.map(([x,z], i) => {
    const before = wallFace(wall[(i + wall.length - 1) % wall.length], wall[i]).normal;
    const after = wallFace(wall[i], wall[(i + 1) % wall.length]).normal;
    const lineJoin = 1 + before[0] * after[0] + before[1] * after[1];
    return [x + projection * (before[0] + after[0]) / lineJoin, z + projection * (before[1] + after[1]) / lineJoin];
  });
  extrude(out, 'roof', ring, PARAPET, PARAPET + 0.16, col.eave, { topColor: col.roof });
  const under = ([x,z]) => [x, PARAPET, z];
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    quad4(out, 'roof', under(wall[i]), under(wall[j]), under(ring[j]), under(ring[i]), col.eave);
  }
}

function roofline(out) {
  eaves(out);
  // Stair shafts standing proud of both ends, with a slot window, and the penthouses.
  for (const [x0, x1, z0, z1, slotZ] of [
    [-2.6, 3, -55.3, -50.5, -55.3],
    [-3.4, 2.2, 44.5, 48.8, 48.8],
  ]) {
    abox(out, 'concrete', [x0, -2, z0], [x1, ROOF + 4.1, z1], col.shaft, { bottom: false });
    const F = slotZ < 0 ? facade([x1, slotZ], [-1, 0]) : facade([x0, slotZ], [1, 0]);
    quad4(
      out,
      'glass',
      F.P((x1 - x0) / 2 - 0.35, 1.2, 0.03),
      F.P((x1 - x0) / 2 + 0.35, 1.2, 0.03),
      F.P((x1 - x0) / 2 + 0.35, ROOF - 0.8, 0.03),
      F.P((x1 - x0) / 2 - 0.35, ROOF - 0.8, 0.03),
      col.glass,
    );
  }
  for (const [lo, hi, color] of [
    [[-8, PARAPET, -13], [5, ROOF + 5.2, 1], col.shaft],
    [[-5, PARAPET, -33], [2, ROOF + 3.4, -27], col.concrete],
    [[-6, PARAPET, 29], [1, ROOF + 3.4, 35], col.concrete],
  ])
    abox(out, 'concrete', lo, hi, color, { bottom: false });
}

function commons(out, detailed = true) {
  extrude(out, 'concrete', podiumRing, PODIUM.base, PODIUM.roof, col.concrete, {
    topSlot: 'roof',
    topColor: col.deck,
  });
  rhythm(out, podiumRing, {
    y0: PODIUM.base,
    y1: PODIUM.roof,
    glass: [
      [-3.7, -0.9],
      [0.2, 2.6],
    ],
    bands: detailed ? [-0.5] : [],
    pitch: 4,
    finWidth: 0.5,
    finDepth: 0.35,
    bandDepth: 0.35,
    bandHeight: 0.4,
    skip: ([ax], [bx]) => ax === 8 && bx === 8,
    drawFins: detailed,
  });
  // Patio guard walls and planters on the roof.
  for (const [lo, hi] of [
    [
      [10.73, PODIUM.roof, -35.9],
      [38.91, PODIUM.roof + 1.05, -35.65],
    ],
    [
      [38.66, PODIUM.roof, -35.65],
      [38.93, PODIUM.roof + 1.05, 24.89],
    ],
    [
      [11.36, PODIUM.roof, 24.89],
      [38.66, PODIUM.roof + 1.05, 25.15],
    ],
  ])
    abox(out, 'trim', lo, hi, col.trim, { bottom: false });
  const planters = [
    [20, -27],
    [31, -27],
    [20, -8],
    [31, -8],
    [20, 13],
    [31, 13],
  ];
  for (const [x, z] of detailed ? planters : []) {
    abox(
      out,
      'trim',
      [x - 1.6, PODIUM.roof, z - 1.6],
      [x + 1.6, PODIUM.roof + 0.7, z + 1.6],
      col.trim,
      {
        bottom: false,
      },
    );
    abox(
      out,
      'planting',
      [x - 1.3, PODIUM.roof + 0.7, z - 1.3],
      [x + 1.3, PODIUM.roof + 1.35, z + 1.3],
      col.planting,
      {
        bottom: false,
      },
    );
  }
  // Loading dock at the end of the east service drive (OSM way 608469482).
  const east = facade([38.95, 30], [0, -1]);
  opening(out, east, 32.3, -4.7, 4.5, 4, {
    glassSlot: 'door',
    glass: col.door,
    frameSlot: 'trim',
    frame: col.trim,
    sill: false,
    d: 0.06,
  });
}

/**
 * Covered concrete footbridges (OSM ways 608469477 and 608469478) from the Whitman Court sidewalk
 * to the third-floor gallery. Each starts just above the sidewalk at its street end and ramps up;
 * a deep abutment under that end keeps it closed to the ground where the street sits lower.
 */
function bridge(out, zc, width, yStreet) {
  const x = [STREET_EDGE, LINK_WEST];
  const yIn = floorY(3);
  const at = (px) => yStreet + ((yIn - yStreet) * (px - x[0])) / (x[1] - x[0]);
  const z0 = zc - width / 2,
    z1 = zc + width / 2;
  slopedBox(out, 'trim', x, [z0, z1], [yStreet - 1.2, yIn - 0.45], [yStreet, yIn], col.trim);
  for (const [a, b] of [
    [z0, z0 + 0.2],
    [z1 - 0.2, z1],
  ])
    slopedBox(out, 'concrete', x, [a, b], [yStreet, yIn], [yStreet + 1.1, yIn + 1.1], col.concrete);
  slopedBox(
    out,
    'trim',
    [x[0] - 0.3, x[1]],
    [z0 - 0.35, z1 + 0.35],
    [at(x[0] - 0.3) + 2.75, yIn + 2.75],
    [at(x[0] - 0.3) + 3.05, yIn + 3.05],
    col.trim,
  );
  for (const px of [-29.3, -22.6])
    for (const pz of [z0 + 0.05, z1 - 0.3])
      abox(
        out,
        'concrete',
        [px, at(px) + 1.1, pz],
        [px + 0.25, at(px) + 2.75, pz + 0.25],
        col.concrete,
        {
          bottom: false,
        },
      );
  abox(out, 'concrete', [-23, -1, z0 + 0.3], [-22.2, at(-22.6) - 0.45, z1 - 0.3], col.concrete, {
    bottom: false,
  });
}

function build(out, detailed) {
  towers(out, detailed);
  balconies(out, detailed);
  roofline(out);
  commons(out, detailed);
  bridge(out, 1.2, 3.54, SIDEWALK.south);
  bridge(out, -14.0, 4.0, SIDEWALK.north);
}

export function buildDistrict(out) {
  build(withFootprintCaps(out), false);
}

export function buildSkyline(sink) {
  const out = withFootprintCaps(sink);
  extrude(out, 'concrete', lowerRing, -2, floorY(4), col.concrete, { top: false });
  extrude(out, 'concrete', upperRing, floorY(4), PARAPET, col.concrete, { top: false });
  roofline(out);
  extrude(out, 'concrete', podiumRing, PODIUM.base, PODIUM.roof, col.concrete, { topColor: col.deck });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await emitPlaceMaster({
  generator: import.meta.url,
  planId: 'mcmahon_hall_seattle',
  title: 'McMahon Hall, Seattle',
  brief:
    'Brutalist 1965 residence hall by Kirk, Wallace, McKinley and Associates on the University of Washington North Campus hillside: two 11-storey board-formed concrete towers on the mapped stepped plan, joined at a lobby core that two covered concrete footbridges reach from Little Canoe Channel Northeast at the third floor. Heavy concrete panels, recessed windows, projecting balcony trays and a thin dark eave distinguish the towers. A low commons wing with a roof patio fills the downhill east side.',
  surfaces,
  build: (out) => build(out, true),
  runtimeLodOverlay: {
    module: 'generate-mcmahon-hall.mjs',
    export: 'buildSkyline',
    errorMeters: 3,
    authoredLevels: { district: { export: 'buildDistrict', errorMeters: 0.72 } },
  },
  camera: { position: [92, 40, 66], lookAt: [2, 14, -4] },
  dimensions: [
    {
      fact: 'Plan: OSM way 30922162 (McMahon Hall, 1965), mapped as Protomaps building 35184403010994 in two tile pieces; covered footbridges OSM ways 608469477 and 608469478 and the covered gallery 608469479 behind them',
      source: 'https://www.openstreetmap.org/way/30922162',
    },
    {
      fact: 'An 11-story residence hall built in 1965; clusters of rooms share a living room, bathroom and balcony',
      source: 'https://hfs.uw.edu/live-on-campus/undergraduate-housing/mcmahon-hall/',
    },
    {
      fact: 'Kirk, Wallace, McKinley and Associates, 1965 (AIA Seattle Honor Award 1966); exposed concrete structure and facade; all clusters have balconies, many facing east to Lake Washington',
      source: 'https://www.sosbrutalism.org/cms/19037765',
    },
    {
      fact: 'A North tower and a South tower, each of 11 floors of clusters',
      source: 'https://en.wikipedia.org/wiki/Housing_at_the_University_of_Washington',
    },
    {
      fact: 'Board-formed Brutalist concrete; two joined towers; balconies extending like trays or drawers; covered concrete entry bridges spanning the sloping site; lower floors among trees',
      source: 'https://sah-archipedia.org/buildings/WA-01-033-0085-15',
    },
    {
      fact: 'Ground from the region DEM (footprint.json): Whitman Court at the bridge ends 6.3 to 7.3 m above the ground at the anchor, the east service drive about 4.7 m below it',
      source: 'footprint.json',
    },
    {
      fact: 'The fixed elevation uses registered USGS bare earth and the paved north approach along Little Canoe Channel Northeast. Both covered walks slope up to the shared gallery. See placement-report.json for the measured street and deck levels.',
      source: 'content/earth/source/placements/c2/c23/seattle.mcmahon-hall.json',
    },
  ],
  limitations: [
    'Storey heights are estimated (3.5 m for the two hillside floors, 2.9 m above); the third floor at the bridge level is inferred from the mapped bridges and the DEM.',
    'The ground falls about seven metres below the bridges. The Seattle site uses USGS 3DEP King County 2021 bare earth registered to the sidewalk levels. Terrain beyond the surveyed patch and the exact transition under each abutment are approximate.',
    'The east faces of the towers are not mapped above the commons wing: their cluster bays, and the place and depth of each balcony, are a deterministic stand-in pattern, not a survey.',
    'The commons wing is modelled as two levels (dining below, lounges above) with a roof patio, from its footprint, the slope and the basement dining room; its height is estimated.',
    'Upper punched windows, recessed divisions, dark eaves and solid board-formed panels are simplified from the open 2016 and 2020 exterior photographs by Joe Mabel. Stair shafts and penthouses are estimated; the Halprin landscape and trees are not modelled.',
  ],
});
