// Deal Castle: Deal Castle, a gun fort of 1540 for Henry VIII: a round keep with six small half round bastions inside a ring of six large ones, all with rounded parapets, a western gate in one of the large lobes and a white lantern on the keep. The tiers follow the mapped parts. The dry moat is left to the terrain.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'deal_castle',
  title: 'Deal Castle',
  anchor: [1.4036275,51.2194432],
  heading: 0,
  description: 'Deal Castle, a gun fort of 1540 for Henry VIII: a round keep with six small half round bastions inside a ring of six large ones, all with rounded parapets, a western gate in one of the large lobes and a white lantern on the keep. The tiers follow the mapped parts. The dry moat is left to the terrain.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 4 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[-35.58,5.46],[-33.15,9.2],[-29.6,11.63],[-24.36,12.75],[-23.05,14.99],[-24.73,19.3],[-24.73,23.41],[-22.3,29.21],[-20.81,30.89],[-15.2,33.7],[-8.84,33.51],[-4.91,31.64],[-1.54,27.71],[0.89,27.71],[3.69,30.7],[7.62,32.95],[12.29,33.51],[16.78,32.39],[21.08,29.21],[23.14,26.03],[24.26,21.35],[23.14,15.74],[25.2,12],[28.94,11.07],[31,9.76],[34.36,6.2],[36.04,1.53],[35.86,-3.33],[33.8,-7.82],[28,-12.12],[24.45,-12.87],[22.02,-16.8],[22.58,-19.23],[22.39,-24.09],[20.34,-28.58],[16.78,-31.76],[12.11,-33.44],[7.24,-33.26],[2.76,-31.2],[-0.61,-27.46],[-3.42,-27.27],[-6.97,-30.64],[-11.64,-32.32],[-16.51,-31.95],[-20.99,-29.89],[-24.36,-26.34],[-25.86,-21.66],[-25.67,-16.8],[-23.61,-12.31],[-24.36,-10.44],[-29.78,-9.32],[-33.34,-6.89],[-36.33,-1.09]]
    },
    {
      ring: [[-17.07,6.2],[-16.69,3.96],[-15.38,1.9],[-13.51,0.59],[-15.95,-1.09],[-17.07,-3.15],[-17.44,-5.58],[-17.07,-7.45],[-21.18,-9.88],[-25.48,-10.44],[-29.78,-9.32],[-33.34,-6.89],[-36.33,-1.09],[-35.58,5.46],[-33.15,9.2],[-29.6,11.63],[-24.36,12.75],[-20.99,12],[-16.51,9.01]]
    },
    {
      ring: [[-2.67,-17.73],[-4.91,-16.61],[-6.97,-13.81],[-7.53,-11],[-11.46,-11.94],[-14.82,-10.63],[-17.07,-7.82],[-17.44,-5.58],[-16.69,-2.02],[-13.51,0.59],[-15.38,1.9],[-17.07,5.08],[-16.69,8.64],[-15.57,10.69],[-13.7,12.19],[-11.27,12.94],[-9.03,12.75],[-6.97,11.81],[-6.59,14.43],[-5.29,16.49],[-3.42,17.99],[-0.05,18.73],[2.38,18.17],[5,15.74],[5.94,13.5],[5.94,10.88],[7.81,11.81],[11.36,11.81],[15.29,9.01],[16.22,5.64],[15.85,3.21],[12.48,-0.53],[13.98,-1.65],[15.66,-4.83],[15.66,-7.26],[14.91,-9.5],[13.23,-11.38],[11.17,-12.5],[8.74,-12.68],[5.56,-11.56],[5.19,-13.62],[3.88,-15.68],[2.01,-17.17],[-0.24,-17.92]]
    },
    {
      ring: [[-5.29,-10.81],[-7.16,-9.69],[-10.15,-6.51],[-11.83,-2.59],[-11.83,1.53],[-9.21,7.33],[-5.85,9.94],[0.33,11.25],[6.31,9.2],[9.3,6.02],[10.8,2.09],[10.98,-2.21],[10.42,-4.27],[8.37,-7.82],[5,-10.44],[0.89,-11.75]]
    }
  ],
  ground: {
    x: -57.8,
    z: -37.8,
    step: 6,
    nx: 18,
    h: [2.1,1.8,1.4,1.1,0.9,0.7,0.6,0.6,0.7,0.8,1.1,1.4,1.8,2.3,2.7,3.1,3.5,3.8,1.9,1.5,1.1,0.8,0.6,0.4,0.2,0.2,0.3,0.5,0.7,1.1,1.5,2,2.5,2.9,3.4,3.7,1.7,1.3,0.9,0.6,0.3,0.1,-0.1,-0.1,-0.1,0.1,0.3,0.7,1.2,1.7,2.3,2.7,3.2,3.5,1.6,1.2,0.8,0.4,0.1,-0.1,-0.3,-0.3,-0.2,0,0.2,0.6,1,1.5,2,2.6,3.1,3.5,1.5,1.1,0.6,0.2,-0.1,-0.3,-0.5,-0.5,-0.4,-0.2,0,0.4,0.8,1.3,1.8,2.4,3,3.4,1.5,1.1,0.6,0.2,-0.1,-0.3,-0.5,-0.5,-0.4,-0.2,0,0.4,0.8,1.3,1.8,2.4,3,3.3,1.6,1.1,0.7,0.3,-0.1,-0.3,-0.5,-0.4,-0.4,-0.2,0.1,0.4,0.8,1.3,1.8,2.4,2.9,3.3,1.6,1.2,0.7,0.4,0,-0.2,-0.3,-0.3,-0.2,-0.1,0.1,0.5,0.9,1.4,1.9,2.4,3,3.4,1.7,1.3,0.8,0.5,0.2,0,-0.2,-0.1,-0.1,0.1,0.2,0.6,1,1.5,2,2.5,3.1,3.5,1.9,1.5,1.1,0.7,0.5,0.3,0.2,0.1,0.2,0.3,0.5,0.9,1.3,1.7,2.2,2.7,3.2,3.6,2.2,1.7,1.3,1,0.8,0.6,0.5,0.4,0.4,0.6,0.8,1.2,1.6,2,2.5,2.9,3.4,3.7,2.3,1.9,1.6,1.3,1.1,0.9,0.8,0.8,0.8,1,1.2,1.6,2,2.4,2.8,3.2,3.6,3.9,2.5,2.2,1.9,1.6,1.4,1.2,1.1,1.1,1.2,1.4,1.6,2,2.4,2.7,3.1,3.5,3.9,4,2.7,2.4,2.2,2,1.8,1.6,1.5,1.6,1.7,1.9,2.1,2.4,2.7,3.1,3.4,3.7,4,4.2]
  }
};

const design = {
  deg: 0,
  tone: {
    wall: '9c8f78',
    trim: 'a89a82',
    roof: '8d8a7c',
    base: '877c68',
    glass: '25231f',
    door: '4a3524',
    metal: 'e8e6de',
    gold: 'c9a24a'
  },
  mat: { wall: 'stone_drywall', trim: 'stone_ashlar', roof: 'gravel', base: 'stone_drywall' },
  masses: [
    {
      of: 'part:0',
      h: 5.2,
      floors: 1,
      face: { style: 'slits', bay: 6, w: 1.3, h: 0.16, sillAt: 0.42, glass: '25231f' },
      base: { h: 0.8, out: 0.35 },
      courses: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, coping: '9c8f78' }
    },
    {
      of: 'part:1',
      h: 7.4,
      floors: 1,
      face: { style: 'slits', bay: 6, w: 1.2, h: 0.13, sillAt: 0.6, glass: '25231f' },
      base: { h: 0.8, out: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1.8, gap: 1.1, h: 0.9, t: 0.9 } }
    },
    {
      of: 'part:2',
      h: 9.4,
      floors: [5.4,4],
      face: { style: 'slits', bay: 5, w: 0.9, h: 0.3, sillAt: 0.35, glass: '25231f' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1.5, gap: 0.9, h: 0.8, t: 0.7 } }
    },
    {
      of: 'part:3',
      h: 12.4,
      floors: [5,4.4,3],
      face: { style: 'arched', bay: 5.4, w: 1.1, h: 0.42, surround: 'none', rows: { "0": { none: true }, "1": { none: true } } },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1.5, gap: 0.9, h: 0.8, t: 0.7 } }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [-0.4,-0.4],
      y: 12.4,
      r: 1.6,
      n: 8,
      drum: 2.6,
      rise: 1.7,
      wins: 8,
      color: 'f1efe8',
      dome: 'e9e7df',
      roofSlot: 'trim',
      shape: 'dome',
      finial: 'vane',
      finialH: 1.2
    },
    { t: 'flag', at: [4.6,12.6,5.4], h: 9, color: 'c23a34' },
    {
      t: 'gate',
      at: [-37.4,1.2],
      deg: 86,
      w: 5.4,
      h: 6,
      thick: 2.6,
      arches: [{"w":2.4,"h":3.4}],
      head: 'segment',
      cornice: 'none',
      crenel: { w: 1.1, gap: 0.8, h: 0.8, t: 0.6 }
    },
    { t: 'boxes', slot: 'base', at: [[-46,0,1.6,15.5,0.9,4,-3]] },
    {
      t: 'rods',
      slot: 'trim',
      color: '2e2c2a',
      lines: [[[19,5.7,28],[21,6.1,31.6],0.22],[[30,5.7,1],[34,6.1,1.6],0.22],[[19,5.7,-27],[21,6.1,-30.6],0.22]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4a3b2c',
      at: [[19.4,5.15,28.7,1.1,0.6,1.8,29],[30.8,5.15,1.1,1.8,0.6,1.1,-9],[19.4,5.15,-27.7,1.1,0.6,1.8,-29]]
    }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
