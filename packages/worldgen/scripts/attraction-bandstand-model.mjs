/**
 * 'attraction_bandstand': a Victorian park bandstand as a reusable type. Octagonal brick plinth
 * with a stone coping and a front flight of steps, eight slender cast-iron columns, arched and
 * pierced spandrels, a balustrade on seven sides, a bell-cast (pagoda) slate roof with lead hip
 * rolls, a lantern and a gilded finial. Original type study; not a replica of a named bandstand.
 */
import './install-deterministic-math.mjs';
import {
  circle2,
  circumradius,
  lathe,
  linear,
  plate,
  polygonPrism,
  postSides,
  ring,
  verticalFrame,
} from './attraction-structure-kit.mjs';
import { beam, beamPath } from './authored-structure-mesh.mjs';
import { box, quad } from './structure-mesh.mjs';

const SIDES = 8;
const palette = {
  brick: '#b4664c',
  stone: '#d6cfc0',
  deck: '#b38c64',
  iron: '#ece5d2',
  railing: '#2f5241',
  ceiling: '#e8dec6',
  slate: '#5c6670',
  lead: '#8b939a',
  gilt: '#c9a24a',
};
const color = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));

// Plan, in meters from the center. Flat faces of every octagon face +X, +Z, -X and -Z.
const PLINTH = 4.2; // brick apothem
const COPING = 4.28;
const DECK_Y = 1.1;
const COLUMN_R = 3.95; // circumradius of the column circle (columns stand on the corners)
const COLUMN_APOTHEM = COLUMN_R * Math.cos(Math.PI / SIDES);
const BEAM_Y = [3.92, 4.22];
const EAVES_APOTHEM = 4.55;
const EAVES_Y = 4.42;
const ROOF_TOP_Y = 6.66;
const LANTERN_R = 0.62;
const faceAngle = (side) => (side * Math.PI * 2) / SIDES; // 0: +X, 2: +Z (front)
const FRONT = 2;

function plinth(out) {
  // Base course and buried footing in one stone drum (Y -0.8 to 0.18), brick body, coping.
  polygonPrism(out, 'stone', PLINTH + 0.06, SIDES, -0.8, 0.18, color.stone);
  polygonPrism(out, 'brick', PLINTH, SIDES, 0.18, 0.96, color.brick);
  polygonPrism(out, 'stone', COPING, SIDES, 0.96, DECK_Y, color.stone);
  // Boarded deck inside the coping.
  const deck = ring(DECK_Y + 0.025, circumradius(COLUMN_APOTHEM + 0.24, SIDES), SIDES);
  out.addConvexPolygon('timber', 'palette:#ffffff', deck, [0, 1, 0], () => [0, 0], color.deck);
  lathe(
    out,
    'timber',
    [
      [circumradius(COLUMN_APOTHEM + 0.24, SIDES), DECK_Y],
      [circumradius(COLUMN_APOTHEM + 0.24, SIDES), DECK_Y + 0.025],
    ],
    SIDES,
    color.deck,
  );
}

function steps(out) {
  // Six risers on the front face, between brick cheek walls with a stone coping.
  const risers = 6,
    rise = DECK_Y / risers,
    tread = 0.3,
    half = 1.22,
    cheek = 0.32;
  for (let k = 1; k < risers; k++) {
    const front = COPING + (risers - k) * tread;
    box(
      out,
      'stone',
      [-half, k === 1 ? -0.8 : (k - 1) * rise, PLINTH - 0.2],
      [half, k * rise, front],
      color.stone,
    );
  }
  const length = (risers - 1) * tread;
  const back = PLINTH - 0.1,
    end = COPING + length + 0.05;
  const top = (z) => DECK_Y + 0.2 - ((z - COPING) / length) * (DECK_Y - 0.12);
  for (const sign of [-1, 1]) {
    const centerX = sign * (half - 0.02 + cheek / 2);
    // A frame facing ±X has its local x along ±Z, so local x = sign * z.
    const frame = verticalFrame([centerX, 0, 0], [sign, 0, 0]);
    const at = (z, y) => [sign * z, y];
    plate(
      out,
      'brick',
      frame,
      [at(back, -0.8), at(end, -0.8), at(end, top(end)), at(back, top(back))],
      [],
      cheek,
      color.brick,
    );
    // Coping laid along the slope, a little proud of the brick on each side.
    beamPath(
      out,
      'stone',
      [
        [centerX, top(back) + 0.05, back],
        [centerX, top(end) + 0.05, end + 0.06],
      ],
      cheek + 0.08,
      0.1,
      color.stone,
    );
    // Cast-iron newel and a handrail up the flight to the front column.
    const newelX = centerX;
    const newelZ = end - 0.12;
    lathe(
      out,
      'iron',
      [
        [0, top(newelZ)],
        [0.06, top(newelZ)],
        [0.06, top(newelZ) + 0.85],
        [0.09, top(newelZ) + 0.9],
        [0.04, top(newelZ) + 1.0],
        [0, top(newelZ) + 1.02],
      ],
      8,
      color.railing,
      { center: [newelX, newelZ] },
    );
    const column = [sign * COLUMN_R * Math.cos((3 * Math.PI) / SIDES), COLUMN_APOTHEM];
    beam(
      out,
      'iron',
      [newelX, top(newelZ) + 0.9, newelZ],
      [column[0] - sign * 0.06, DECK_Y + 0.98, column[1] + 0.05],
      0.06,
      0.05,
      color.railing,
    );
  }
}

function column(out, angle) {
  const center = [Math.cos(angle) * COLUMN_R, Math.sin(angle) * COLUMN_R];
  const y0 = DECK_Y + 0.025;
  lathe(
    out,
    'iron',
    [
      [0, y0],
      [0.2, y0],
      [0.2, y0 + 0.2],
      [0.11, y0 + 0.32],
      [0.085, y0 + 0.42],
      [0.085, 3.5],
      [0.18, 3.7],
      [0.23, 3.8],
      [0.23, BEAM_Y[0]],
      [0, BEAM_Y[0]],
    ],
    SIDES,
    color.iron,
    { center },
  );
}

function bay(out, side) {
  const angle = faceAngle(side);
  const normal = [Math.cos(angle), 0, Math.sin(angle)];
  const frame = verticalFrame([normal[0] * COLUMN_APOTHEM, 0, normal[2] * COLUMN_APOTHEM], normal);
  const half = COLUMN_R * Math.sin(Math.PI / SIDES); // half a face between column centers
  // Entablature beam spanning the bay at the column line; its ends lap at the corners.
  const lap = half + 0.035;
  plate(
    out,
    'iron',
    frame,
    [
      [-lap, BEAM_Y[0]],
      [lap, BEAM_Y[0]],
      [lap, BEAM_Y[1]],
      [-lap, BEAM_Y[1]],
    ],
    [],
    0.16,
    color.iron,
  );
  // Arched spandrel, pierced by a roundel at each haunch.
  const span = half - 0.075,
    springing = 3.38,
    crown = 3.78,
    points = [];
  for (let i = 0; i <= 10; i++) {
    const x = -span + (i / 10) * span * 2;
    points.push([x, crown - (crown - springing) * Math.pow(x / span, 2)]);
  }
  plate(
    out,
    'iron',
    frame,
    [...points, [span, BEAM_Y[0] + 0.01], [-span, BEAM_Y[0] + 0.01]],
    [circle2(-span * 0.72, 3.74, 0.09, 8), circle2(span * 0.72, 3.74, 0.09, 8)],
    0.05,
    color.iron,
  );
  if (side === FRONT) return;
  // Balustrade: handrail, mid rail, bottom rail and square balusters between the columns.
  const rail = half - 0.1;
  const at = (x, y) => frame.point(x, y, 0);
  beam(out, 'iron', at(-rail, DECK_Y + 0.98), at(rail, DECK_Y + 0.98), 0.08, 0.06, color.railing);
  beam(out, 'iron', at(-rail, DECK_Y + 0.16), at(rail, DECK_Y + 0.16), 0.06, 0.05, color.railing);
  beam(out, 'iron', at(-rail, DECK_Y + 0.8), at(rail, DECK_Y + 0.8), 0.035, 0.035, color.railing);
  const count = Math.floor((rail * 2) / 0.19);
  for (let i = 0; i <= count; i++) {
    const x = -rail + 0.06 + (i / count) * (rail * 2 - 0.12);
    const [px, , pz] = at(x, 0);
    postSides(out, 'iron', px, pz, DECK_Y + 0.185, DECK_Y + 0.95, 0.032, 0.032, color.railing);
  }
}

function roof(out) {
  // Flat boarded ceiling under the whole roof, then the eaves fascia with dagger boarding.
  const eavesR = circumradius(EAVES_APOTHEM, SIDES);
  out.addConvexPolygon(
    'timber',
    'palette:#ffffff',
    ring(BEAM_Y[1], eavesR, SIDES).toReversed(),
    [0, -1, 0],
    () => [0, 0],
    color.ceiling,
  );
  lathe(
    out,
    'timber',
    [
      [eavesR, BEAM_Y[1]],
      [eavesR, EAVES_Y],
    ],
    SIDES,
    color.iron,
  );
  for (let side = 0; side < SIDES; side++) {
    const angle = faceAngle(side);
    const normal = [Math.cos(angle), 0, Math.sin(angle)];
    const half = eavesR * Math.sin(Math.PI / SIDES);
    const teeth = 9;
    const frame = verticalFrame([normal[0] * EAVES_APOTHEM, 0, normal[2] * EAVES_APOTHEM], normal);
    // Each tooth is a pair of back-to-back faces, so it reads from outside and from the deck.
    for (const [offset, facing] of [
      [0.004, normal],
      [-0.012, normal.map((v) => -v)],
    ])
      for (let i = 0; i < teeth; i++) {
        const x0 = -half + (i / teeth) * half * 2,
          x1 = -half + ((i + 1) / teeth) * half * 2;
        out.addTriangle(
          'timber',
          'palette:#ffffff',
          [
            frame.point(x0, BEAM_Y[1] + 0.001, offset),
            frame.point(x1, BEAM_Y[1] + 0.001, offset),
            frame.point((x0 + x1) / 2, BEAM_Y[1] - 0.16, offset),
          ],
          facing,
          [
            [0, 0],
            [1, 0],
            [0.5, 1],
          ],
          color.iron,
        );
      }
  }
  // Bell-cast slate roof: shallow at the eaves, steepening to the lantern.
  const profile = [];
  const steps = 7;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = eavesR + (LANTERN_R + 0.02 - eavesR) * t;
    const y = EAVES_Y + (ROOF_TOP_Y - EAVES_Y) * (0.32 * t + 0.68 * Math.pow(t, 2));
    profile.push([r, y]);
  }
  lathe(out, 'slate', profile, SIDES, color.slate);
  // Lead hip rolls on the eight corners.
  for (let side = 0; side < SIDES; side++) {
    const angle = Math.PI / SIDES - (side / SIDES) * Math.PI * 2;
    beamPath(
      out,
      'slate',
      profile.map(([r, y]) => [
        Math.cos(angle) * (r - 0.02),
        y + 0.045,
        Math.sin(angle) * (r - 0.02),
      ]),
      0.1,
      0.08,
      color.lead,
    );
  }
  // Louvred lantern, its own little bell roof, and the gilded finial.
  const lanternApothem = LANTERN_R * Math.cos(Math.PI / SIDES);
  polygonPrism(
    out,
    'iron',
    lanternApothem,
    SIDES,
    ROOF_TOP_Y - 0.05,
    ROOF_TOP_Y + 0.38,
    color.iron,
  );
  for (let side = 0; side < SIDES; side++) {
    const angle = faceAngle(side);
    const normal = [Math.cos(angle), 0, Math.sin(angle)];
    const frame = verticalFrame(
      [normal[0] * lanternApothem, 0, normal[2] * lanternApothem],
      normal,
    );
    const half = LANTERN_R * Math.sin(Math.PI / SIDES) - 0.07;
    quad(
      out,
      'iron',
      [
        frame.point(-half, ROOF_TOP_Y + 0.06, 0.006),
        frame.point(half, ROOF_TOP_Y + 0.06, 0.006),
        frame.point(half, ROOF_TOP_Y + 0.31, 0.006),
        frame.point(-half, ROOF_TOP_Y + 0.31, 0.006),
      ],
      normal,
      color.railing,
    );
  }
  const capY = ROOF_TOP_Y + 0.38;
  lathe(
    out,
    'slate',
    [
      [0, capY],
      [0.74, capY],
      [0.74, capY + 0.05],
      [0.56, capY + 0.11],
      [0.36, capY + 0.22],
      [0.18, capY + 0.34],
      [0.07, capY + 0.43],
      [0, capY + 0.45],
    ],
    SIDES,
    color.slate,
  );
  const finial = capY + 0.41;
  lathe(
    out,
    'iron',
    [
      [0, finial],
      [0.06, finial],
      [0.06, finial + 0.08],
      [0.1, finial + 0.13],
      [0.11, finial + 0.2],
      [0.08, finial + 0.27],
      [0.035, finial + 0.3],
      [0.022, finial + 0.56],
      [0, finial + 0.6],
    ],
    SIDES,
    color.gilt,
  );
}

function build(out) {
  plinth(out);
  steps(out);
  for (let side = 0; side < SIDES; side++)
    column(out, Math.PI / SIDES - (side / SIDES) * Math.PI * 2);
  for (let side = 0; side < SIDES; side++) bay(out, side);
  roof(out);
}

export const bandstand = {
  id: 'attraction_bandstand',
  recipe: 'attraction-bandstand-model.mjs',
  title: 'Victorian park bandstand',
  category: 'bandstand',
  brief:
    'Octagonal Victorian park bandstand: red-brick plinth with a pale stone coping and a front flight of steps between brick cheeks, eight slender cream cast-iron columns with bell capitals, arched spandrels pierced with roundels, a dark green balustrade on seven sides, a boarded ceiling with dagger-boarded eaves, a bell-cast slate roof with lead hip rolls, a louvred lantern and a gilded finial.',
  origin:
    'Ground attachment plane Y=0 at the center of the octagon; the stone footing reaches Y=-0.8 m so the plinth stays seated on gentle slopes. Steps face +Z.',
  scaleBasis:
    'Authored type values for a mid-sized municipal bandstand: deck 1.1 m above ground and 8.4 m across the plinth flats, eaves at 4.2–4.4 m, 9.1 m across the eaves flats and 9.9 m across their corners, finial tip near 8.05 m.',
  palette,
  surfaces: {
    brick: {
      graph: 'brick',
      slot: 'wall',
      roughness: 0.9,
      metallic: 0,
      projection: 'courses',
    },
    stone: { graph: 'stone_granite', slot: 'foundation', roughness: 0.88, metallic: 0 },
    timber: {
      graph: 'wood_plain',
      slot: 'trim',
      roughness: 0.82,
      metallic: 0,
      projection: 'long-edge',
    },
    iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.52, metallic: 0 },
    slate: { graph: 'slate', slot: 'roof', roughness: 0.84, metallic: 0 },
  },
  maxRelief: 0.7,
  hostPlacement: {
    overrideSize: [24, 24],
    surface: 'grass',
    notes:
      'Its footprint is 9.1 m across the flats (9.9 m across the eaves corners) and 10.5 m deep with the steps, which reach 5.9 m in front of the origin; leave 6–8 m of open ground around it, so an override rectangle of 20–30 m suits it. Place it at scale 1 (it is authored at true size); scaling a bandstand much past 1.2 makes the balusters and steps read as wrong. The model is a static mesh with no interior navigation: a walker stands on the importer’s convex hull, not on the deck.',
  },
  limits:
    'Exterior type study only: no music stand, lighting, seating or walkable deck collision; the balustrade is square bars rather than a cast pattern.',
  qaCameras: [
    { name: 'eye-30m', position: [14, 1.7, 26], lookAt: [0, 3.6, 0] },
    { name: 'steps-and-spandrels', position: [3.5, 2.4, 11], lookAt: [0, 3, 2] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 3, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
