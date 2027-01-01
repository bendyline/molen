// Raby Castle: Raby Castle: a large medieval castle of the Neville family, a tight ring of battlemented ranges and nine towers of different height and shape round two courts, with the big rectangular Clifford's Tower at the north-west, the five-sided Bulmer's Tower at the south-east, a gateway with two turrets on the west and a low wall above the moat.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'raby_castle',
  title: 'Raby Castle',
  anchor: [-1.801812,54.5910547],
  heading: 0,
  description: 'Raby Castle: a large medieval castle of the Neville family, a tight ring of battlemented ranges and nine towers of different height and shape round two courts, with the big rectangular Clifford\'s Tower at the north-west, the five-sided Bulmer\'s Tower at the south-east, a gateway with two turrets on the west and a low wall above the moat.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -58.2,
    z: -63.1,
    step: 6,
    nx: 21,
    h: [2.1,2,1.9,1.7,1.6,1.4,1.2,1.1,0.8,0.6,0.4,0.2,-0.1,-0.4,-0.7,-1,-1.4,-1.7,-2.1,-2.5,-2.8,2.3,2.2,2.1,1.9,1.7,1.6,1.4,1.2,1,0.7,0.5,0.2,0,-0.3,-0.7,-1.1,-1.5,-1.9,-2.3,-2.7,-3.1,2.5,2.4,2.3,2.1,1.9,1.7,1.6,1.4,1.1,0.9,0.6,0.3,0,-0.4,-0.7,-1.2,-1.6,-2.1,-2.5,-2.9,-3.3,2.6,2.6,2.5,2.4,2.1,1.9,1.7,1.5,1.3,1,0.7,0.3,0,-0.4,-0.8,-1.3,-1.8,-2.3,-2.8,-3.2,-3.6,2.8,2.7,2.6,2.5,2.3,2.1,1.9,1.6,1.4,1.1,0.7,0.3,-0.1,-0.5,-1,-1.5,-2,-2.5,-3,-3.4,-3.8,2.9,2.7,2.6,2.5,2.4,2.2,1.9,1.7,1.4,1.1,0.7,0.3,-0.1,-0.6,-1.1,-1.6,-2.2,-2.7,-3.1,-3.6,-4.1,2.9,2.8,2.7,2.5,2.4,2.2,1.9,1.7,1.4,1,0.7,0.2,-0.2,-0.7,-1.2,-1.8,-2.4,-2.9,-3.4,-3.9,-4.3,2.9,2.8,2.7,2.5,2.3,2.2,1.9,1.6,1.3,1,0.6,0.2,-0.3,-0.8,-1.4,-2,-2.6,-3.1,-3.6,-4.1,-4.6,2.8,2.7,2.5,2.4,2.3,2.1,1.8,1.5,1.2,0.9,0.5,0,-0.5,-1,-1.6,-2.2,-2.8,-3.4,-3.9,-4.4,-4.8,2.6,2.5,2.4,2.3,2.1,1.9,1.7,1.4,1.1,0.7,0.3,-0.2,-0.7,-1.3,-1.9,-2.5,-3.1,-3.6,-4.2,-4.6,-5.1,2.4,2.3,2.2,2,1.9,1.7,1.4,1.1,0.8,0.4,0,-0.5,-1,-1.5,-2.1,-2.7,-3.4,-4,-4.5,-4.9,-5.3,2.2,2.1,1.9,1.8,1.6,1.4,1.1,0.8,0.5,0.1,-0.3,-0.8,-1.3,-1.8,-2.5,-3.1,-3.7,-4.3,-4.8,-5.2,-5.6,1.9,1.8,1.7,1.5,1.3,1,0.8,0.5,0.2,-0.2,-0.6,-1.1,-1.6,-2.2,-2.9,-3.5,-4,-4.6,-5.1,-5.6,-5.9,1.5,1.4,1.2,1.1,0.8,0.6,0.3,0,-0.3,-0.7,-1.1,-1.6,-2,-2.7,-3.3,-3.9,-4.4,-5,-5.5,-5.9,-6.2,1.1,0.9,0.7,0.6,0.3,0.1,-0.2,-0.5,-0.8,-1.2,-1.6,-2,-2.5,-3.1,-3.7,-4.3,-4.9,-5.4,-5.9,-6.3,-6.6,0.3,0.2,0,-0.2,-0.4,-0.7,-0.9,-1.2,-1.5,-1.9,-2.2,-2.7,-3.2,-3.7,-4.3,-4.8,-5.3,-5.8,-6.3,-6.6,-6.9,-0.4,-0.6,-0.8,-1,-1.2,-1.4,-1.7,-2,-2.3,-2.6,-2.9,-3.4,-3.9,-4.4,-4.8,-5.3,-5.8,-6.2,-6.6,-6.9,-7.2,-1.6,-1.8,-1.9,-2.1,-2.3,-2.5,-2.7,-2.9,-3.2,-3.5,-3.9,-4.2,-4.6,-5,-5.4,-5.9,-6.3,-6.7,-7,-7.2,-7.4,-2.8,-3,-3.1,-3.3,-3.4,-3.6,-3.7,-3.9,-4.2,-4.4,-4.7,-5.1,-5.4,-5.7,-6,-6.4,-6.8,-7.1,-7.3,-7.5,-7.7,-4.1,-4.2,-4.4,-4.5,-4.6,-4.7,-4.8,-5,-5.2,-5.4,-5.6,-5.9,-6.1,-6.4,-6.6,-6.9,-7.2,-7.4,-7.6,-7.8,-8,-5.3,-5.4,-5.5,-5.6,-5.7,-5.8,-5.9,-6,-6.1,-6.3,-6.4,-6.6,-6.8,-7,-7.1,-7.3,-7.5,-7.7,-7.8,-8.1,-8.2,-6.5,-6.6,-6.6,-6.6,-6.7,-6.8,-6.8,-6.9,-7,-7.1,-7.2,-7.3,-7.4,-7.5,-7.6,-7.7,-7.8,-7.9,-8.1,-8.3,-8.4,-7.3,-7.3,-7.3,-7.3,-7.4,-7.5,-7.5,-7.5,-7.6,-7.6,-7.7,-7.8,-7.8,-7.9,-8,-8,-8.1,-8.2,-8.3,-8.4,-8.6,-7.8,-7.8,-7.8,-7.8,-7.9,-8,-8,-8,-8,-8,-8,-8.1,-8.2,-8.2,-8.2,-8.2,-8.2,-8.3,-8.4,-8.5,-8.6]
  }
};

const design = {
  front: 0,
  bury: 6,
  tone: {
    wall: 'c6b594',
    wall2: 'b9a07a',
    trim: 'cfc0a2',
    base: 'b0a184',
    roof: '7c7a74',
    glass: '3a3d40',
    door: '46382c',
    gold: 'cfa64c'
  },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'stone_sandstone',
    trim: 'stone_sandstone',
    base: 'stone_ashlar',
    roof: 'membrane'
  },
  masses: [
    {
      of: {
        ring: [[-25.2,-10],[-26.8,-10],[-29.4,3.7],[-32.8,1.8],[-33.2,6.3],[-32.5,13.6],[-33.7,20],[-33,33.8],[-22.1,31.6],[0.4,33.1],[0.2,36.6],[3.8,36.9],[3.8,40.4],[9,40.7],[23.6,39.7],[39,31.6],[39,-5.3],[22,-4.8],[21.5,-16.7],[9.4,-16.5],[9.6,-18.6],[0.6,-21],[-4,-23.6],[-14.3,-27.9]],
        holes: [
          [[9.7,21.4],[10.9,6.3],[8.3,5.1],[1.9,4.2],[1.8,0.8],[-7.6,0.4],[-10.5,19.8]],
          [[8,-12],[8,-15],[-7.1,-20.5],[-13.6,-11],[-9.8,-9.6],[-9.5,-11.9]]
        ]
      },
      h: 12.6,
      floors: 3,
      face: { style: 'tudor', bay: 5.6, w: 1.9, h: 0.5, sillAt: 0.28, lights: [3,2], surround: 'hood' },
      courtFace: { style: 'tudor', bay: 5.6, w: 1.9, h: 0.5, sillAt: 0.28, lights: [3,2], surround: 'hood' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 } }
    },
    {
      of: { ring: [[-4.6,-23.4],[1.9,-34.9],[-16.6,-45.8],[-23,-34.5]] },
      h: 23.5,
      floors: 4,
      face: { style: 'tudor', bay: 5, w: 1, h: 0.4, sillAt: 0.28, lights: [2,2], surround: 'hood' },
      base: { h: 2, out: 0.35 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 } }
    },
    {
      of: { rect: [15.6,-10.5,12,12.6,0] },
      h: 17.5,
      floors: 3,
      face: { style: 'tudor', bay: 5, w: 1, h: 0.4, sillAt: 0.28, lights: [2,2], surround: 'hood' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 } }
    },
    {
      of: { rect: [31.4,1.6,16.2,14.4,0] },
      h: 17,
      floors: 3,
      face: { style: 'tudor', bay: 5.6, w: 1.9, h: 0.5, sillAt: 0.28, lights: [3,2], surround: 'hood' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 } }
    },
    {
      of: { rect: [35.8,14,9.6,9,0] },
      h: 18.6,
      floors: 3,
      face: { style: 'tudor', bay: 99, w: 2.6, h: 0.6, sillAt: 0.28, lights: [3,2], surround: 'hood', n: 1 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 } }
    },
    {
      of: { ring: [[32.4,41.3],[39.5,46.4],[44.5,41.1],[45.5,31.9],[34.6,31.4]] },
      h: 25,
      floors: 5,
      face: { style: 'tudor', bay: 99, w: 0.9, h: 0.34, sillAt: 0.28, lights: [2,2], surround: 'hood', n: 1 },
      base: { h: 1.6, out: 0.35 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 } }
    },
    {
      of: { ring: [[9,33],[9,40.7],[12.7,45.1],[18,45.6],[23.2,41.6],[23.6,33]] },
      h: 15.4,
      floors: [7,8.4],
      slot: 'wall2',
      face: { style: 'tudor', bay: 99, w: 2.6, h: 0.66, sillAt: 0.18, lights: [3,3], surround: 'hood', n: 1 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 } }
    },
    {
      of: { ring: [[-31.4,34.6],[-31.4,20.4],[-44.1,21.8],[-44.4,32.4]] },
      h: 18,
      floors: 3,
      face: { style: 'tudor', bay: 5.6, w: 1.9, h: 0.5, sillAt: 0.28, lights: [3,2], surround: 'hood' },
      base: { h: 1.6, out: 0.3 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 } }
    },
    {
      of: { rect: [-18.4,9.4,14.6,17.6,0] },
      y: 0.03,
      h: 19.5,
      floors: 4,
      face: { style: 'tudor', bay: 5, w: 1, h: 0.4, sillAt: 0.28, lights: [2,2], surround: 'hood' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 } }
    },
    {
      of: { rect: [-30.4,8.7,6.4,8.6,0] },
      y: 0.04,
      h: 15.6,
      floors: [7,4.3,4.3],
      face: { style: 'tudor', bay: 99, w: 1, h: 0.4, sillAt: 0.28, lights: [2,2], surround: 'hood', n: 1, rows: { "0": null } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 } }
    },
    {
      of: { rect: [-33.2,3.8,4.6,4.8,30] },
      h: 18,
      floors: 4,
      face: { style: 'tudor', bay: 99, w: 0.6, h: 0.4, sillAt: 0.28, lights: [2,2], surround: 'hood', n: 1 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 } }
    },
    {
      of: { rect: [-33.4,13.4,4.6,4.8,-10] },
      h: 18,
      floors: 4,
      face: { style: 'tudor', bay: 99, w: 0.6, h: 0.4, sillAt: 0.28, lights: [2,2], surround: 'hood', n: 1 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 } }
    },
    {
      of: { rect: [26,18,13,22,0] },
      y: 0.03,
      h: 15.6,
      floors: [6,9.6],
      face: { style: 'tudor', bay: 5.6, w: 1.9, h: 0.6, sillAt: 0.28, lights: [3,2], surround: 'hood' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 } }
    }
  ],
  parts: [
    { t: 'door', mass: 9, edge: 3, w: 3.8, h: 5.4, head: 'pointed', surround: 'arch', lights: false },
    { t: 'boxes', near: 1, slot: 'wall', at: [[42.6,24.6,34.6,3.4,5,3.4,0]] },
    { t: 'boxes', near: 1, slot: 'wall', at: [[35.6,24.6,40.2,2,2.8,2,0],[40,24.6,43.4,2,2.8,2,0]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall',
      at: [[-20.6,23,-34.8,2.6,3,2.6,30],[-16.2,23,-42.9,2.6,3,2.6,30],[-0.9,23,-34.2,2.6,3,2.6,30],[-5.4,23,-26,2.6,3,2.6,30]]
    },
    { t: 'boxes', near: 1, slot: 'wall', at: [[-42.6,17.6,30.6,2,2.4,2,0],[-42.6,17.6,23.4,2,2.4,2,0]] },
    { t: 'boxes', near: 1, slot: 'wall', at: [[24.8,16.6,-3.6,2,2.4,2,0],[37.6,16.6,-3.6,2,2.4,2,0]] },
    { t: 'boxes', near: 1, slot: 'wall', at: [[-24.4,19,1.9,2,2.8,2,0],[-24.4,19,16.9,2,2.8,2,0]] },
    { t: 'clock', mass: 8, edge: 3, y: 16, r: 1.1, face: '232a38', rim: 'c79f45', hands: 'e2bf66' },
    {
      t: 'wall',
      path: [[-20.5,-55],[-26,-47],[-37.6,-26],[-48,-4],[-52,8],[-53.6,21],[-52,37],[-46.6,50],[1.8,64.6],[37,59],[46.2,55.6],[52.4,9],[52,-6.6],[47,-14.4],[40,-23],[27.6,-32.4],[-8.5,-53]],
      h: 3.6,
      thick: 1.1,
      crenel: { w: 1.6, gap: 0.9, h: 0.9, t: 0.5 }
    },
    {
      t: 'gate',
      at: [-14.4,-56.5],
      deg: 0,
      w: 8.6,
      h: 8.4,
      thick: 5,
      arches: [{"w":3.2,"h":4.8}],
      cornice: 'none',
      crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 }
    },
    {
      t: 'tower',
      at: [-19.6,-56.5],
      w: 3.6,
      d: 3.6,
      h: 10.4,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.4, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 }
    },
    {
      t: 'tower',
      at: [-9.2,-56.5],
      w: 3.6,
      d: 3.6,
      h: 10.4,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.4, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.5, gap: 1, h: 1.1, t: 0.5 }
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
