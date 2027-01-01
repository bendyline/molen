// Oakland Museum of California: The Oakland Museum of California: low terraces of sandy board-formed concrete stepping back under roof gardens around a court, with a flat cantilevered canopy over the entrance stair and a tall rust-orange sign pier.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'oakland_museum_of_california',
  title: 'Oakland Museum of California',
  anchor: [-122.26323697,37.79855386],
  heading: 26.565,
  description: 'The Oakland Museum of California: low terraces of sandy board-formed concrete stepping back under roof gardens around a court, with a flat cantilevered canopy over the entrance stair and a tall rust-orange sign pier.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-33.34,64.91],[-33.45,59.96],[0,59.85],[0,65.12],[12.77,65.34],[12.77,50.57],[27.86,50.15],[79.88,50.77],[79.03,-42.19],[82.52,-42.07],[82.3,-65.71],[-83.14,-65.29],[-82.82,65.12]],
      holes: [
        [[23.64,4.77],[51.17,4.45],[51.28,13.64],[56.76,13.53],[56.87,4.24],[67.1,4.14],[66.89,-29],[72.7,-28.99],[72.39,-40.71],[59.51,-40.6],[59.19,-54.42],[11.4,-54],[11.61,-41.97],[14.57,-41.86],[14.88,-16.97],[23.53,-17.07]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'b9b0a0', trim: 'cfc7b8', roof: 'a29d92', base: '9c9486', glass: '39464c', roof2: '5f7a3a', door: '5a4638' },
  mat: { wall: 'concrete_panel', roof: 'membrane', roof2: 'gravel', trim: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 5,
      floors: 1,
      face: { style: 'ribbon', h: 0.3 },
      faces: { "7": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-37,0,80,108,0] },
      y: 0.02,
      h: 8.2,
      floors: 2,
      face: { style: 'ribbon', h: 0.34, rows: { "0": 'blank' } },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-55,0,42,86,0] },
      y: 0.02,
      h: 11.2,
      floors: 3,
      face: { style: 'ribbon', h: 0.34, rows: { "0": 'blank' } },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [42,31,62,28,0] },
      y: 0.02,
      h: 8.2,
      floors: 2,
      face: { style: 'ribbon', h: 0.34, rows: { "0": 'blank' } },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'roof2',
      at: [[1,9,0,3.2,0.9,100],[-32.5,12,0,3.2,0.9,80],[76,5.8,-12,4,0.9,52],[76,5.8,26,4,0.9,18],[42,9,42,56,0.9,4],[25,5.8,48,100,0.9,2.2],[-30,9,-51,60,0.9,3.5],[-30,9,51,60,0.9,3.5],[-55,12,-40,36,0.9,4],[-55,12,40,36,0.9,4]]
    },
    { t: 'canopy', mass: 0, edge: 7, u: 0.5, w: 16, depth: 8, y: 5.4, thick: 0.7, color: 'ded8ca' },
    { t: 'steps', mass: 0, edge: 7, u: 0.5, n: 8, w: 18, h: 1.6, out: 6 },
    { t: 'door', mass: 0, edge: 7, u: 0.5, w: 7, h: 3.4, y: 1.6 },
    { t: 'box', at: [84,0,22], size: [2.2,19,4.6], color: 'b5472a' },
    { t: 'relief', mass: 0, edge: 7, u: 0.3, y: 1.4, w: 7, h: 2.6, d: 0.1, color: 'b9572f' }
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
