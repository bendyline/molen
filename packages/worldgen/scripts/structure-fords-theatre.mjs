/** Original medium-fi exterior recipe for fords_theatre.
 * Theatre and lower south wing are separated inside the generalized map polygon.
 * Heights of eaves, ridge, ventilators and wing follow the 2014 laser survey (USGS 3DEP, public domain);
 * the front follows a photograph of 2022 squared up with those heights.
 */
import './install-deterministic-math.mjs';
import fs from 'node:fs';
import { beam, loft, normalFor, radialRing } from './authored-structure-mesh.mjs';
import { arched, B, c, landmarkSurfaces, rgb, window } from './landmark-model-helpers.mjs';
import { quad } from './structure-mesh.mjs';

// The walls go down 2.4 m: the ground behind the stage lies up to 2.1 m below Tenth Street.
const FOOT = -2.4;
// Metres over the pavement before the front doors.
const EAVE = 14.2,
  RIDGE = 21.7,
  FRONT = 17.2,
  FLOOR = 0.7;
// The front wall stands above the eaves as a screen this thick.
const SCREEN = 1.4;
const COPPER = rgb('6a8c80');
// The far level wears the same materials as the near ones, so its brick keeps the same tone.
const FAR_SURFACES = {
  ...landmarkSurfaces,
  glass: { ...landmarkSurfaces.glass, localRef: 'palette:#ffffff' },
};
const bayX = [-8.75, -3.9, 0, 3.9, 8.75],
  pierX = [-11.1, -6, -1.95, 1.95, 6, 11.1];

/** Two slopes with the ridge along `axis`, closed by a gable at each end. */
function gable(o, x, z, w, d, y, rise, axis, slope, wall, surface = 'brick') {
  const at = (across, up, along) =>
    axis === 'z' ? [x + across, y + up, z + along] : [x + along, y + up, z + across];
  const half = (axis === 'z' ? w : d) / 2,
    end = (axis === 'z' ? d : w) / 2;
  for (const sign of [-1, 1]) {
    let p = [
      at(sign * half, 0, -end),
      at(sign * half, 0, end),
      at(0, rise, end),
      at(0, rise, -end),
    ];
    if (normalFor(...p)[1] < 0) p = p.reverse();
    quad(o, 'roof', p, normalFor(...p), slope);
    const n = at(0, 0, sign).map((v, k) => v - at(0, 0, 0)[k]);
    o.addConvexPolygon(
      surface,
      'palette:#ffffff',
      [at(-half, 0, sign * end), at(half, 0, sign * end), at(0, rise, sign * end)],
      n,
      (q) => [axis === 'z' ? q[0] : q[2], q[1]],
      wall,
    );
  }
}
/** Walls, roofs, front screen, pediment and wing: the same at every distance. */
function massing(o, frame) {
  const { theatre, southWing } = frame.buildingParts;
  const [cx, cz] = theatre.center;
  const { width: w, depth: d } = theatre;
  const front = cz + d / 2;
  B(o, 'brick', cx, FOOT, cz, w, EAVE - FOOT, d, 'redbrick');
  gable(o, cx, cz - SCREEN / 2, w, d - SCREEN, EAVE, RIDGE - EAVE, 'z', c.roof, c.redbrick);
  B(o, 'brick', cx, EAVE, front - SCREEN / 2, w, FRONT - EAVE, SCREEN, 'redbrick');
  gable(o, cx, front - SCREEN / 2, 14.9, SCREEN, 17.55, 4.2, 'z', COPPER, c.redbrick);
  // White painted ground floor with a plain string course, white entablature.
  B(o, 'stone', cx, -0.9, front + 0.04, w + 0.1, 6.35, 0.32, 'white');
  for (const [y, h, depth] of [
    [5.4, 0.35, 0.48],
    [15.75, 0.3, 0.4],
    [16.7, 0.35, 0.6],
    [17.2, 0.36, 1.7],
  ])
    B(o, 'stone', cx, y, front + 0.05, w + 0.3 + Math.max(0, depth - 0.6), h, depth, 'white');
  for (const dx of pierX) B(o, 'brick', cx + dx, 5.7, front + 0.1, 0.95, 8.9, 0.3, 'redbrick');
  const foot = 7.45,
    top = [cx, 21.62, front + 0.45];
  for (const sign of [-1, 1])
    beam(o, 'stone', [cx + sign * foot, 17.62, front + 0.45], top, 0.42, 0.95, c.white);
  // Current lower south wing. Its roof slopes to the street and to the yard; a low part ends the plot.
  const [sx, sz] = southWing.center,
    sw = southWing.width,
    yard = sz - southWing.depth / 2,
    back = 1,
    sd = front - back,
    mid = (front + back) / 2;
  B(o, 'brick', sx, FOOT, mid, sw, 12.4 - FOOT, sd, 'brick');
  gable(o, sx, mid, sw, sd, 12.4, 2.3, 'x', c.roof, c.brick);
  B(o, 'brick', sx, FOOT, (yard + back) / 2, sw, 4 - FOOT, back - yard, 'brick');
  B(o, 'stone', sx, -0.9, front + 0.05, sw, 5.9, 0.3, 'white');
  B(o, 'stone', sx, 5, front + 0.12, sw, 0.3, 0.7, 'white');
  B(o, 'brick', sx, 12.1, front + 0.07, sw, 0.3, 0.4, 'brick');
  return {
    cx,
    cz,
    w,
    front,
    back: cz - d / 2,
    sx,
    sw,
    wing: [-1, 0, 1].map((k) => sx + (k * sw) / 3),
  };
}
const ventilators = (m) => [m.front - 1.62, 2, -10.6];

export function fords(o, frame) {
  const m = massing(o, frame),
    { cx, w, front, back } = m;
  for (const dx of bayX) {
    const x = cx + dx;
    arched(o, x, FLOOR, front + 0.23, 1.85, 3.95, 'dark', 'white');
    // White panelled doors stand below a round fanlight with a few thin bars.
    B(o, 'stone', x, FLOOR, front + 0.25, 1.78, 3, 0.06, 'white');
    for (const side of [-0.44, 0.44]) {
      for (const y of [0.95, 1.65, 2.35, 3.05]) {
        B(o, 'metal', x + side, y, front + 0.29, 0.7, 0.5, 0.04, 'curtain');
        B(o, 'stone', x + side, y + 0.05, front + 0.315, 0.58, 0.4, 0.035, 'white');
      }
      B(o, 'metal', x + Math.sign(side) * 0.12, 1.55, front + 0.36, 0.045, 0.3, 0.06, 'dark');
    }
    B(o, 'metal', x, FLOOR, front + 0.33, 0.035, 3, 0.025, 'dark');
    for (const angle of [0.52, 1.05, 1.57, 2.09, 2.62])
      beam(
        o,
        'metal',
        [x, 3.72, front + 0.27],
        [x + Math.cos(angle) * 0.88, 3.72 + Math.sin(angle) * 0.88, front + 0.27],
        0.04,
        0.04,
        c.white,
      );
    for (let n = 0; n < 4; n++)
      B(
        o,
        'stone',
        x,
        -0.9,
        front + 0.9 - n * 0.15,
        2.5,
        1.075 + n * 0.175,
        1.5 - n * 0.3,
        'cream',
      );
    for (const sign of [-1, 1]) {
      const xx = x + sign * 1.12;
      for (const [z, y] of [
        [front + 0.5, FLOOR],
        [front + 1.5, 0.17],
      ])
        B(o, 'metal', xx, y, z, 0.055, 0.95, 0.055, 'dark');
      beam(o, 'metal', [xx, 1.65, front + 0.45], [xx, 1.12, front + 1.55], 0.055, 0.055, c.dark);
    }
    for (const [y, h] of [
      [5.95, 3.05],
      [11.25, 2.55],
    ]) {
      arched(o, x, y, front + 0.14, 1.12, h, 'glass', 'white', 0.3);
      B(o, 'metal', x, y + 0.04, front + 0.2, 0.065, h - 0.15, 0.07, 'white');
      for (let k = 1; k < 4; k++)
        B(o, 'metal', x, y + (k * h) / 4, front + 0.2, 1.08, 0.05, 0.07, 'white');
      // Low-frequency hood molding, corbels and a faceted center flourish.
      for (const sign of [-1, 1]) {
        B(o, 'stone', x + sign * 0.76, y + h - 0.95, front + 0.21, 0.24, 0.75, 0.25, 'white');
        B(o, 'stone', x + sign * 0.45, y - 0.3, front + 0.15, 0.16, 0.2, 0.24, 'white');
      }
      loft(
        o,
        'stone',
        [
          radialRing(y + h + 0.12, 0.26, 0.1, 6, [x, front + 0.23]),
          radialRing(y + h + 0.4, 0.08, 0.05, 6, [x, front + 0.23]),
        ],
        c.white,
      );
    }
  }
  for (const dx of pierX) {
    B(o, 'stone', cx + dx, 5.75, front + 0.16, 1.15, 0.32, 0.5, 'white');
    B(o, 'stone', cx + dx, 14.4, front + 0.14, 1.05, 0.14, 0.4, 'white');
    B(o, 'stone', cx + dx, 14.58, front + 0.18, 1.2, 0.27, 0.54, 'white');
  }
  for (let i = 0; i < 30; i++)
    B(
      o,
      'stone',
      cx - w / 2 + 0.25 + (i * (w - 0.5)) / 29,
      17,
      front + 0.45,
      0.22,
      0.2,
      0.75,
      'white',
    );
  // Three ridge ventilators: an 1865 photograph shows them and the laser survey finds each.
  for (const z of ventilators(m)) {
    B(o, 'stone', cx, 21.1, z, 2.6, 0.75, 2.8, 'cream');
    B(o, 'metal', cx, 21.85, z, 2.7, 1.35, 2.9, 'dark');
    for (let n = 0; n < 5; n++) {
      for (const sign of [-1, 1]) {
        B(o, 'metal', cx, 21.91 + n * 0.25, z + sign * 1.48, 2.68, 0.085, 0.11, 'cream');
        B(o, 'metal', cx + sign * 1.38, 21.91 + n * 0.25, z, 0.11, 0.085, 2.85, 'cream');
      }
    }
    B(o, 'stone', cx, 23.15, z, 3.3, 0.16, 3.3, 'white');
    loft(
      o,
      'roof',
      [
        [
          [cx - 1.6, 23.3, z - 1.6],
          [cx - 1.6, 23.3, z + 1.6],
          [cx + 1.6, 23.3, z + 1.6],
          [cx + 1.6, 23.3, z - 1.6],
        ],
        [
          [cx - 0.01, 24.1, z - 0.25],
          [cx - 0.01, 24.1, z + 0.25],
          [cx + 0.01, 24.1, z + 0.25],
          [cx + 0.01, 24.1, z - 0.25],
        ],
      ],
      c.roof,
    );
  }
  // Rear wall on the alley: tall openings bricked up long ago and one plain door in a brick arch.
  for (const [dx, y, h] of [
    [-6.5, 6.4, 3.6],
    [0, 6.4, 3.6],
    [6.5, 6.4, 3.6],
    [-6.5, 0.9, 2.6],
    [0, 0.9, 2.6],
  ])
    B(o, 'brick', cx + dx, y, back - 0.03, 1.7, h, 0.1, 'brick');
  window(o, cx + 6.5, -1.9, back - 0.05, 1.25, 4.5, 'dark', 'dark', false, -1);
  // South wing: two rows of three sash windows over a painted shop front.
  for (const x of m.wing) {
    window(o, x, 9.8, front + 0.1, 1.15, 1.75, 'white', 'glass');
    window(o, x, 5.45, front + 0.1, 1.15, 2.6, 'white', 'glass');
    window(o, x, 0.5, front + 0.2, 2.1, 3.2, 'white', 'glass');
  }
}

/** Deliberate distant silhouette: closed massing, window glass and door leaves as plain blocks. */
export function fordsSkyline(o) {
  const frame = JSON.parse(
    fs.readFileSync(
      new URL(
        '../../../content/worldgen/source/places/dq/dqc/fords_theatre/map-frame.json',
        import.meta.url,
      ),
    ),
  );
  const m = massing(o, frame),
    { cx, front } = m;
  for (const dx of bayX) {
    const x = cx + dx;
    B(o, 'glass', x, 5.95, front + 0.17, 1.2, 3.05, 0.1, 'glass');
    B(o, 'glass', x, 11.25, front + 0.17, 1.2, 2.55, 0.1, 'glass');
    B(o, 'glass', x, 3.72, front + 0.2, 1.7, 0.8, 0.1, 'dark');
  }
  for (const z of ventilators(m)) {
    B(o, 'metal', cx, 21.1, z, 2.7, 2.1, 2.9, 'curtain');
    gable(o, cx, z, 3.3, 3.3, 23.2, 0.9, 'z', c.roof, c.roof, 'roof');
  }
  for (const x of m.wing) {
    B(o, 'glass', x, 9.8, front + 0.1, 1.2, 1.75, 0.14, 'glass');
    B(o, 'glass', x, 5.45, front + 0.1, 1.2, 2.6, 0.14, 'glass');
    B(o, 'glass', x, 0.5, front + 0.2, 2.1, 3.2, 0.1, 'glass');
  }
}
export const fordsModel = {
  id: 'fords_theatre',
  recipe: 'structure-fords-theatre.mjs',
  key: 'fords_theatre',
  cell: 'dq/dqc',
  title: "Ford's Theatre",
  brief:
    'Red-brick theatre with a white painted ground floor of five arched doors, two tiers of tall hooded windows, a front wall raised over the eaves with a central pediment, a steep slate roof with three ventilators and a lower south wing.',
  camera: [35, 27, 48],
  runtimeLodOverlay: {
    module: 'packages/worldgen/scripts/structure-fords-theatre.mjs',
    level: 'skyline',
    export: 'fordsSkyline',
    errorMeters: 0.5,
    surfaces: FAR_SURFACES,
    caps: { district: { triangles: 4000, errorMeters: 0.3, prune: true } },
  },
  quality: 'medium-fi-exterior',
  reviewStatus: 'authored-exterior-see-current-qa',
  geographicStatus: 'preview-proposal',
  groundContactBasis:
    'Reviewed front terrain reference at model Y0 and foundation down to -2.4 m; the terrain tiles along the walls span -2.07 to 0.48 m relative to this reference, lowest at the southeast corner behind the stage.',
  limitations: [
    'Current five-bay theatre and lower south Star Saloon wing, original medium-fi exterior geometry. No interiors, neighboring taller buildings or borrowed meshes.',
    'Heights of eaves, ridge, ventilators, front wall and wing are read from the 2014 laser survey (USGS 3DEP, public domain) to about 0.3 m; the front openings are measured in a photograph of 2022 squared up with those heights. The survey shows the real south wing about 6.6 m wide; it keeps the mapped 10 m here so that no gap opens to the mapped neighbour. The bricked-up openings and the door behind the stage follow one photograph of part of that wall; their places along it are estimates.',
    'Terrarium host samples supply ground evidence, not a survey. The foundation extends 2.4 m below the street reference; terrain-contact placement samples the declared front reference point. Dataset resolution and vertical accuracy remain host-dependent.',
    'Carved window hoods, hardware, lamps, the wooden ramp and signs are simplified or left out. Rights-unverified HABS illustrations are not used. Reference photographs stay in local caches and are not embedded or redistributed.',
  ],
  build: fords,
};
