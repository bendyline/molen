/**
 * 'attraction_sculpture_sails': Wind Sails is a garden sculpture of three canvas blades held
 * full in a single breeze. Their staggered peaks rise from a low concrete drum, with the load
 * from each raised outer corner traced back to its own stainless socket by a single fine stay.
 */
import './install-deterministic-math.mjs';
import { lathe, linear, triangle, tube } from './attraction-structure-kit.mjs';

const palette = {
  saffron: '#f0a93b',
  teal: '#2f9c95',
  coral: '#e8674f',
  stainless: '#cfd3d6',
  concrete: '#bdb8ae',
};
const color = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));
const baseTop = 0.3;
const radians = (degrees) => (degrees * Math.PI) / 180;

// Bearings in plan run from +X toward +Z. Each mast steps out of a separate cast-in socket.
const rigs = [
  { dye: 'saffron', height: 7, lean: 8, bearing: 213, heading: 187, foot: 2.4, tack: 2.48 },
  { dye: 'teal', height: 6, lean: 7, bearing: 327, heading: 336, foot: 2.15, tack: 2.45 },
  { dye: 'coral', height: 5.2, lean: 6, bearing: 88, heading: 59, foot: 1.85, tack: 2.42 },
];

function sail(out, rig, mastAt, headY) {
  const dx = Math.cos(radians(rig.heading));
  const dz = Math.sin(radians(rig.heading));
  const dye = color[rig.dye];
  const hem = dye.map((v) => v * 0.77);
  const panel = dye.map((v) => v * 0.95);

  // u crosses each horizontal panel from luff to leech. v runs from the foot to the head.
  // The leech rounds out slightly, the foot rises toward the clew, and all three bellies
  // fill toward +Z. A little camber carries right through the free edge.
  function point(u, v, skin) {
    const span = (1 - v) * rig.foot * (1 + 0.22 * v);
    const y =
      rig.tack + (headY - rig.tack) * v + (1 - v) * (0.46 * u + 0.08 * Math.sin(Math.PI * u));
    const mast = mastAt(y);
    const draft =
      (0.26 * Math.sin(Math.PI * u) + 0.09 * u) * (1 - v) * (0.7 + 2.8 * v) * Math.sign(dx);
    const across = 0.032 + u * span;
    return [
      mast[0] + dx * across - dz * (draft + skin),
      y,
      mast[2] + dz * across + dx * (draft + skin),
    ];
  }

  const us = [0, 0.025, 0.2, 0.4, 0.6, 0.8, 0.973, 1];
  const vs = [0, 0.018, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1];
  // At the head each skin finishes at a single point. Every other row has full-width panels.
  const skin = (depth) => vs.map((v) => (v === 1 ? [0] : us).map((u) => point(u, v, depth)));
  const front = skin(0.01);
  const back = skin(-0.01);
  function closeEdge(a, b, innerA, innerB) {
    triangle(out, 'canvas', [b, a, innerA], hem);
    triangle(out, 'canvas', [b, innerA, innerB], hem);
  }
  for (let j = 0; j < vs.length - 1; j++) {
    const atHead = j === vs.length - 2;
    for (let i = 0; i < us.length - 1; i++) {
      const k = atHead ? 0 : i + 1;
      const l = atHead ? 0 : i;
      const tint = i === 0 || i === us.length - 2 || j === 0 ? hem : j % 3 === 0 ? panel : dye;
      triangle(out, 'canvas', [front[j][i], front[j][i + 1], front[j + 1][k]], tint);
      triangle(out, 'canvas', [back[j + 1][k], back[j][i + 1], back[j][i]], tint);
      if (!atHead) {
        triangle(out, 'canvas', [front[j][i], front[j + 1][k], front[j + 1][l]], tint);
        triangle(out, 'canvas', [back[j + 1][l], back[j + 1][k], back[j][i]], tint);
      }
      if (j === 0) closeEdge(front[j][i], front[j][i + 1], back[j][i], back[j][i + 1]);
    }
    closeEdge(front[j + 1][0], front[j][0], back[j + 1][0], back[j][0]);
    closeEdge(front[j].at(-1), front[j + 1].at(-1), back[j].at(-1), back[j + 1].at(-1));
  }
  return point(1, 0, 0);
}

function rigging(out, rig) {
  const bearing = radians(rig.bearing);
  const mastAt = (y) => {
    const radius = 0.52 + (y - baseTop) * Math.tan(radians(rig.lean));
    return [radius * Math.cos(bearing), y, radius * Math.sin(bearing)];
  };
  const [x, , z] = mastAt(baseTop);
  // Flared foot sockets and their anchor nuts give the thin shafts a legible connection.
  lathe(
    out,
    'steel',
    [
      [0, 0.29],
      [0.15, 0.29],
      [0.15, 0.33],
      [0.085, 0.33],
      [0.064, 0.39],
      [0.064, 0.47],
      [0, 0.47],
    ],
    16,
    color.stainless,
    { center: [x, z] },
  );
  for (let i = 0; i < 3; i++) {
    const angle = bearing + (i * Math.PI * 2) / 3;
    const center = [x + 0.119 * Math.cos(angle), z + 0.119 * Math.sin(angle)];
    lathe(
      out,
      'steel',
      [
        [0, 0.325],
        [0.015, 0.325],
        [0.015, 0.346],
        [0, 0.346],
      ],
      6,
      color.stainless,
      { center },
    );
  }
  const top = baseTop + rig.height;
  tube(out, 'steel', mastAt(0.44), mastAt(top), 0.04, color.stainless, 10);
  const clew = sail(out, rig, mastAt, top - 0.085);
  tube(out, 'steel', mastAt(0.405), clew, 0.01, color.stainless, 8);
}

function build(out) {
  lathe(
    out,
    'plinth',
    [
      [0, -0.4],
      [1, -0.4],
      [1, 0.265],
      [0.965, baseTop],
      [0, baseTop],
    ],
    24,
    color.concrete,
    { offset: 0 },
  );
  for (const rig of rigs) rigging(out, rig);
}

export const sculptureSails = {
  id: 'attraction_sculpture_sails',
  recipe: 'attraction-sculpture-sails-model.mjs',
  title: 'Wind Sails',
  category: 'sculpture',
  brief:
    'Three stainless masts lean apart from a circular plinth. Saffron, teal and coral canvas rises to three successive peaks, each clew pulled down by a fine diagonal stay.',
  origin:
    'Y=0 is the lawn at the center of the plinth. The footing reaches -0.4 m and the shortest coral sail faces the +Z approach.',
  scaleBasis:
    'A 2 m diameter plinth stands 0.3 m above grade. The 80 mm masts rise 7, 6 and 5.2 m above it. Sail feet span 1.85 to 2.4 m and all cloth clears grade by at least 2.42 m.',
  palette,
  surfaces: {
    plinth: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
    steel: {
      graph: 'metal_stainless',
      slot: 'trim',
      roughness: 0.32,
      metallic: 0.85,
      projection: 'long-edge',
    },
    canvas: { graph: 'fabric_canvas', slot: 'wall', roughness: 0.92, metallic: 0 },
  },
  maxRelief: 0.4,
  hostPlacement: {
    overrideSize: [8, 8],
    surface: 'grass',
    notes:
      'Place at true scale on an open lawn, with space to circle the three stays and a sightline over the garden hedges.',
  },
  limits: 'The canvas and stays hold one fixed wind pose.',
  qaCameras: [
    { name: 'eye-30m', position: [0, 1.7, 30], lookAt: [0, 3.6, 0] },
    { name: 'under-the-sails', position: [-3.2, 1.7, 2.4], lookAt: [0, 4.2, 0] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 3.5, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
