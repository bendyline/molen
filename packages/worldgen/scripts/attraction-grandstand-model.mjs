/**
 * 'attraction_grandstand' is a town club's six-row covered stand. Two yellow-striped
 * aisles divide varnished bench runs under a folded steel roof cantilevered from the
 * back wall. The open pitch side has a deep green sign fascia and three pipe rails.
 */
import './install-deterministic-math.mjs';
import { box, linear, sweep, tube } from './attraction-structure-kit.mjs';
import { quad, tubePath } from './structure-mesh.mjs';

const palette = {
  concrete: '#b4b0a8',
  steel: '#2f5d46',
  timber: '#a8784a',
  cream: '#e8e0c8',
  roof: '#4b5257',
  stripe: '#e8c23a',
};
const color = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));
const halfWidth = 9;
const footing = -0.45;
const rear = -3.64;
const slab = 0.15;
const rowFront = (i) => 1.96 - 0.8 * i;
const rowFloor = (i) => slab + 0.4 * (i + 1);
const topFloor = rowFloor(5);
const bays = [
  [-halfWidth, -5.1],
  [-3.9, 3.9],
  [5.1, halfWidth],
];
const aisles = [
  [-5.1, -3.9],
  [3.9, 5.1],
];

function terraces(out) {
  // The approach bevel leaves 1.5 m of level walkway behind it.
  const front = [
    [3.75, footing],
    [3.75, 0],
    [3.46, slab],
    [rowFront(0), slab],
  ];
  const steps = [...front];
  const ramp = [...front];
  for (let i = 0; i < 6; i++) {
    const z = rowFront(i),
      next = rowFront(i + 1),
      y = rowFloor(i);
    steps.push([z, y], [next, y]);
    // First 85 mm of each run is paint on the sloping face itself.
    ramp.push([z - 0.085, y - 0.4 + 0.0425, 'deck', color.stripe], [next, y]);
  }
  const back = [
    [rear, topFloor],
    [rear, footing],
  ];
  for (const [left, right] of bays)
    sweep(out, 'deck', [...steps, ...back], left, right, color.concrete, { caps: false });
  for (const [left, right] of aisles) {
    sweep(out, 'deck', [...ramp, ...back], left, right, color.concrete, { caps: false });
    // Close only the exposed triangles between each tread and the adjacent ramp.
    for (let i = 0; i < 6; i++) {
      const y = rowFloor(i),
        z = rowFront(i);
      for (const [x, nx] of [
        [left, 1],
        [right, -1],
      ]) {
        out.addTriangle(
          'deck',
          '',
          [
            [x, y - 0.4, z],
            [x, y, z],
            [x, y, rowFront(i + 1)],
          ],
          [nx, 0, 0],
          [],
          color.concrete,
        );
      }
    }
  }
  // At the two outside ends, close the full stepped section down to the footing.
  const endPanels = [
    [3.75, 0, 3.46, slab],
    [3.46, slab, rowFront(0), slab],
  ];
  for (let i = 0; i < 6; i++)
    endPanels.push([rowFront(i), rowFloor(i), rowFront(i + 1), rowFloor(i)]);
  endPanels.push([rowFront(6), topFloor, rear, topFloor]);
  for (const [z0, y0, z1, y1] of endPanels) {
    for (const sign of [-1, 1]) {
      const x = sign * halfWidth;
      quad(
        out,
        'deck',
        [
          [x, footing, z0],
          [x, y0, z0],
          [x, y1, z1],
          [x, footing, z1],
        ],
        [sign, 0, 0],
        color.concrete,
      );
    }
  }
}

function seating(out) {
  for (let i = 0; i < 6; i++) {
    const floor = rowFloor(i),
      z = rowFront(i) - 0.15,
      y = floor + 0.45;
    for (const [left, right] of bays) {
      const start = left + 0.14,
        end = right - 0.14;
      // A single thick board with eased edges, visible end grain and a dark reveal underneath.
      sweep(
        out,
        'seat',
        [
          [z, y - 0.012],
          [z - 0.012, y],
          [z - 0.288, y],
          [z - 0.3, y - 0.012],
          [z - 0.3, y - 0.054],
          [z - 0.29, y - 0.064],
          [z - 0.01, y - 0.064],
          [z, y - 0.054],
        ],
        start,
        end,
        color.timber,
      );
      const spans = Math.max(1, Math.round((end - start) / 2.5));
      const inset = (end - start - spans * 2.5) / 2;
      const overhang = Math.max(0.16, inset);
      for (let j = 0; j <= spans; j++) {
        const x = start + overhang + ((end - start - 2 * overhang) * j) / spans;
        // The pressed steel standard flares into a saddle just under the board.
        sweep(
          out,
          'frame',
          [
            [z - 0.1, floor - 0.015],
            [z - 0.2, floor - 0.015],
            [z - 0.2, y - 0.17],
            [z - 0.28, y - 0.09],
            [z - 0.28, y - 0.058],
            [z - 0.02, y - 0.058],
            [z - 0.02, y - 0.09],
            [z - 0.1, y - 0.17],
          ],
          x - 0.037,
          x + 0.037,
          color.steel,
        );
      }
    }
  }
}

function rails(out) {
  const z = rowFront(0) + 0.085,
    y = slab + 1 - 0.027;
  for (const [left, right] of bays) {
    const a = left + 0.09,
      b = right - 0.09,
      bend = 0.1;
    tubePath(
      out,
      'frame',
      [
        [a, slab - 0.012, z],
        [a, y - bend, z],
        [a + 0.03, y - 0.03, z],
        [a + bend, y, z],
        [b - bend, y, z],
        [b - 0.03, y - 0.03, z],
        [b, y - bend, z],
        [b, slab - 0.012, z],
      ],
      0.027,
      color.steel,
      8,
    );
    tube(out, 'frame', [a, 0.69, z], [b, 0.69, z], 0.018, color.steel, 8);
    const spans = Math.ceil((b - a) / 2.1);
    for (let j = 1; j < spans; j++) {
      const x = a + ((b - a) * j) / spans;
      tube(out, 'frame', [x, slab - 0.01, z], [x, y, z], 0.023, color.steel, 8);
    }
  }
}

const eave = 2.57,
  ridge = -3.75;
const roofY = (z) => 4.4 + (eave - z) / (eave - ridge);

function canopy(out) {
  // Pressed trapezoidal folds run downhill. Each station shares its edge with the
  // next, so the eave and the underside have the same corrugated silhouette.
  const width = 18.48,
    folds = 70,
    skin = 0.036;
  const stations = [[-width / 2, 0]];
  for (let i = 0; i < folds; i++) {
    for (const [fraction, lift] of [
      [0.42, 0],
      [0.58, 0.034],
      [0.84, 0.034],
      [1, 0],
    ])
      stations.push([((i + fraction) * width) / folds - width / 2, lift]);
  }
  for (let i = 1; i < stations.length; i++) {
    const [a, ha] = stations[i - 1],
      [b, hb] = stations[i];
    const point = (x, h, z, offset) => [x, roofY(z) + h + offset, z];
    const normal = [-(hb - ha) / (b - a), 1, 1 / (eave - ridge)];
    const unit = normal.map((value) => value / Math.hypot(...normal));
    for (const offset of [0, -skin]) {
      quad(
        out,
        'sheet',
        [
          point(a, ha, ridge, offset),
          point(a, ha, eave, offset),
          point(b, hb, eave, offset),
          point(b, hb, ridge, offset),
        ],
        offset === 0 ? unit : unit.map((v) => -v),
        color.roof,
      );
    }
    for (const [z, nz] of [
      [ridge, -1],
      [eave, 1],
    ])
      quad(
        out,
        'sheet',
        [point(a, ha, z, 0), point(b, hb, z, 0), point(b, hb, z, -skin), point(a, ha, z, -skin)],
        [0, 0, nz],
        color.roof,
      );
  }
  for (const sign of [-1, 1]) {
    const x = (sign * width) / 2;
    quad(
      out,
      'sheet',
      [
        [x, roofY(ridge), ridge],
        [x, roofY(eave), eave],
        [x, roofY(eave) - skin, eave],
        [x, roofY(ridge) - skin, ridge],
      ],
      [sign, 0, 0],
      color.roof,
    );
  }

  box(out, 'frame', [-9.2, 4.09, eave - 0.11], [9.2, 4.397, eave - 0.027], color.steel);
  for (const z of [-3.42, -2.05, -0.64, 0.76, 2.15])
    box(
      out,
      'frame',
      [-9.15, roofY(z) - 0.116, z - 0.04],
      [9.15, roofY(z) - 0.006, z + 0.04],
      color.steel,
    );
  for (const x of [-8.88, -4.5, 0, 4.5, 8.88]) {
    box(out, 'frame', [x - 0.1, topFloor - 0.02, -3.45], [x + 0.1, 5.26, -3.25], color.steel);
    // Fabricated cantilevers taper out from the posts, clearing the rear landing.
    const z0 = -3.48,
      z1 = eave - 0.05;
    sweep(
      out,
      'frame',
      [
        [z0, roofY(z0) - 0.11],
        [z1, roofY(z1) - 0.11],
        [z1, roofY(z1) - 0.25],
        [z0, roofY(z0) - 0.48],
      ],
      x - 0.073,
      x + 0.073,
      color.steel,
    );
  }
}

function screens(out) {
  box(
    out,
    'boards',
    [-8.98, topFloor - 0.01, -3.62],
    [8.98, roofY(-3.51) - 0.008, -3.51],
    color.cream,
  );
  for (let i = -21; i <= 21; i++) {
    const x = i * 0.42;
    box(
      out,
      'boards',
      [x - 0.025, topFloor - 0.005, -3.646],
      [x + 0.025, roofY(-3.62) - 0.022, -3.61],
      color.cream,
    );
  }
  const front = rowFront(1) - 0.035,
    back = -3.57;
  // Lower rail follows the rake just inside the concrete. The screen's visible
  // lower edge therefore follows the steps on both sides of the timber.
  const lower = (z) => slab + (rowFront(0) - z) * 0.5 - 0.025;
  for (const sign of [-1, 1]) {
    const x = sign * 8.91;
    sweep(
      out,
      'boards',
      [
        [front, lower(front)],
        [back, topFloor - 0.035],
        [back, roofY(back) - 0.01],
        [front, roofY(front) - 0.01],
      ],
      x - 0.052,
      x + 0.052,
      color.cream,
    );
    for (let i = 0; i < 11; i++) {
      const z = front - 0.08 - 0.44 * i,
        face = x + sign * 0.062;
      const row = Math.min(5, Math.floor((rowFront(0) - z) / 0.8));
      box(
        out,
        'boards',
        [face - 0.018, rowFloor(row) - 0.01, z - 0.024],
        [face + 0.018, roofY(z) - 0.01, z + 0.024],
        color.cream,
      );
    }
    box(
      out,
      'frame',
      [x - 0.066, rowFloor(1) - 0.02, front - 0.033],
      [x + 0.066, roofY(front) - 0.02, front + 0.026],
      color.steel,
    );
  }
}

function build(out) {
  terraces(out);
  seating(out);
  rails(out);
  screens(out);
  canopy(out);
}

export const grandstand = {
  id: 'attraction_grandstand',
  recipe: 'attraction-grandstand-model.mjs',
  title: 'Community sports grandstand',
  category: 'grandstand',
  brief:
    'Six rows of varnished timber benches rise above a pitch-side walk. Yellow-striped concrete aisles cut through the rows beneath a dark corrugated canopy with a club-green fascia and cream boarded ends.',
  origin:
    'Y=0 is grass level at the footprint centre. The seating faces +Z and the concrete footing reaches Y=-0.45 m.',
  scaleBasis:
    'An 18 m terrace block with six 0.8 m treads and 0.4 m rises, 0.45 m seat height and two 1.2 m aisles. The canopy falls from 5.4 m at the rear to 4.4 m at the pitch edge.',
  palette,
  surfaces: {
    deck: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
    frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.56, metallic: 0.12 },
    seat: {
      graph: 'wood_plain',
      slot: 'trim',
      projection: 'long-edge',
      roughness: 0.54,
      metallic: 0,
    },
    boards: { graph: 'wood_board_batten', slot: 'wall', roughness: 0.8, metallic: 0 },
    sheet: {
      graph: 'metal_corrugated',
      slot: 'roof',
      projection: 'long-edge',
      roughness: 0.68,
      metallic: 0.34,
    },
  },
  maxRelief: 0.4,
  hostPlacement: {
    overrideSize: [24, 12],
    surface: 'grass',
    notes:
      'Place the X axis parallel to the touchline with +Z facing play. Keep the bevel along the pitch-side walk clear for entry to either aisle.',
  },
  limits: 'Static bench seating. The host supplies the pitch, spectators and club signage.',
  qaCameras: [
    { name: 'eye-30m', position: [7, 1.7, 30], lookAt: [0, 2.4, 0] },
    { name: 'aisle', position: [-4.5, 1.85, 3.32], lookAt: [-4.5, 3.02, -2.25] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 2.6, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
