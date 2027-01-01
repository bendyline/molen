// Castle of Bragança: Castle of Braganca: a ring of grey-brown schist walls with many half-round crenellated turrets on the town hill, and the tall square granite keep with twin windows and four corner bartizans above the parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_braganca',
  title: 'Castle of Bragança',
  anchor: [-6.749251,41.8043014],
  heading: 51,
  description: 'Castle of Braganca: a ring of grey-brown schist walls with many half-round crenellated turrets on the town hill, and the tall square granite keep with twin windows and four corner bartizans above the parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[10.34,32.38],[12.67,38],[34.96,13.65],[-0.47,-38.8],[-5.11,-34.83],[-2.56,-31.62],[-11.9,-22.57],[-15.18,-25.22],[-20.57,-19.28],[-18.47,-17.28],[-29.46,-3],[-35.18,11.85]],
      holes: [
        [[-31.98,10.73],[-4.7,23.36],[-6.28,15.77],[-29.63,6.04]],
        [[-3.52,24.03],[12.46,31.53],[32.87,13.4],[20.38,-9.02],[0.82,-32.6],[-27.14,4.04],[-6.83,13.62],[10.66,-5.16],[16.95,0.51],[14.27,3.48],[25.29,13.56],[14.65,25.29],[4.15,15.63]],
        [[0.42,17.76],[5.66,11.98],[1.23,8.97],[-3.46,14.06]],
        [[14.31,2.37],[10.72,-1.68],[5.35,6.01],[7.43,7.69]]
      ]
    }
  ],
  parts: []
};

const design = {
  front: 5,
  tone: { wall: '8d877b', wall2: '9b9283', trim: 'b4ab98', roof: '7b756a', base: '777064', glass: '2a2a2a', door: '47362a' },
  mat: { wall: 'stone_drywall', wall2: 'stone_ashlar', roof: 'stone_drywall', trim: 'stone_ashlar' },
  deg: -48,
  masses: [
    {
      of: 'plan',
      h: 8.5,
      floors: 2,
      face: { style: 'slits', bay: 7, w: 0.4 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 1.1, gap: 0.9, h: 0.9 } }
    },
    {
      of: { rect: [9.7,3.6,16,14.5,-48] },
      h: 29,
      floors: [7,7,7,8],
      slot: 'wall2',
      face: {
        style: 'slits',
        bay: 6,
        w: 0.5,
        rows: {
          "2": { style: 'arched', bay: 8, n: 1, w: 1, h: 0.3 },
          "3": { style: 'gothic', bay: 5.4, w: 1.6, h: 0.42, surround: 'hood' }
        }
      },
      base: { h: 1.6 },
      cornice: 'corbel',
      corniceScale: 1.8,
      quoins: 'b4ab98',
      roof: { type: 'flat', parapet: 1.6, crenel: { w: 1.2, gap: 0.9, h: 1.1 } },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'tower',
      near: 1,
      at: [-19,21],
      r: 3.3,
      n: 8,
      h: 10.5,
      faces: {  },
      belfry: false,
      top: 'crenel',
      y: 0.02,
      quoins: false
    },
    {
      t: 'tower',
      near: 1,
      at: [-1.5,29],
      r: 3.3,
      n: 8,
      h: 10.5,
      faces: {  },
      belfry: false,
      top: 'crenel',
      y: 0.02,
      quoins: false
    },
    {
      t: 'tower',
      near: 1,
      at: [15,35],
      r: 3.3,
      n: 8,
      h: 10.5,
      faces: {  },
      belfry: false,
      top: 'crenel',
      y: 0.02,
      quoins: false
    },
    {
      t: 'tower',
      near: 1,
      at: [30.5,22],
      r: 3.3,
      n: 8,
      h: 10.5,
      faces: {  },
      belfry: false,
      top: 'crenel',
      y: 0.02,
      quoins: false
    },
    {
      t: 'tower',
      near: 1,
      at: [34,6.5],
      r: 3.3,
      n: 8,
      h: 10.5,
      faces: {  },
      belfry: false,
      top: 'crenel',
      y: 0.02,
      quoins: false
    },
    {
      t: 'tower',
      near: 1,
      at: [26,-7.5],
      r: 3.3,
      n: 8,
      h: 10.5,
      faces: {  },
      belfry: false,
      top: 'crenel',
      y: 0.02,
      quoins: false
    },
    {
      t: 'tower',
      near: 1,
      at: [16.5,-21.5],
      r: 3.3,
      n: 8,
      h: 10.5,
      faces: {  },
      belfry: false,
      top: 'crenel',
      y: 0.02,
      quoins: false
    },
    {
      t: 'tower',
      near: 1,
      at: [-3.5,-35],
      r: 3.3,
      n: 8,
      h: 10.5,
      faces: {  },
      belfry: false,
      top: 'crenel',
      y: 0.02,
      quoins: false
    },
    {
      t: 'tower',
      near: 1,
      at: [-31.5,0],
      r: 3.3,
      n: 8,
      h: 10.5,
      faces: {  },
      belfry: false,
      top: 'crenel',
      y: 0.02,
      quoins: false
    },
    {
      t: 'tower',
      near: 1,
      at: [-0.8624600511244802,4.720016816123523],
      r: 1.6,
      n: 8,
      y: 25,
      h: 9,
      stages: [1],
      belfry: false,
      top: 'crenel',
      faces: {  }
    },
    {
      t: 'tower',
      near: 1,
      at: [9.709803529345482,-7.021671426419308],
      r: 1.6,
      n: 8,
      y: 25,
      h: 9,
      stages: [1],
      belfry: false,
      top: 'crenel',
      faces: {  }
    },
    {
      t: 'tower',
      near: 1,
      at: [20.262460051124478,2.479983183876478],
      r: 1.6,
      n: 8,
      y: 25,
      h: 9,
      stages: [1],
      belfry: false,
      top: 'crenel',
      faces: {  }
    },
    {
      t: 'tower',
      near: 1,
      at: [9.690196470654517,14.22167142641931],
      r: 1.6,
      n: 8,
      y: 25,
      h: 9,
      stages: [1],
      belfry: false,
      top: 'crenel',
      faces: {  }
    },
    { t: 'door', mass: 1, edge: 0, w: 1.8, h: 3, head: 'pointed', y: 6 },
    { t: 'door', mass: 0, edge: 5, w: 2.4, h: 3.6, head: 'pointed' }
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
