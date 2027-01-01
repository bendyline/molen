// Prudhoe Castle: Northumbrian castle of brown sandstone: the ruined keep, the plain Georgian manor house with slate roof, a crenellated gatehouse, the round north-west tower and the curtain walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'prudhoe_castle',
  title: 'Prudhoe Castle',
  anchor: [-1.8584589,54.96508794],
  heading: -30.25643716,
  description: 'Northumbrian castle of brown sandstone: the ruined keep, the plain Georgian manor house with slate roof, a crenellated gatehouse, the round north-west tower and the curtain walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -30,
    z: -22.9,
    step: 6,
    nx: 18,
    h: [-3.8,-2.8,-2,-1.4,-1.1,-0.9,-0.6,-0.8,-1,-1.3,-1.5,-2.2,-2.7,-3.3,-4.1,-5.1,-6,-7.1,-2.9,-2,-1.4,-0.6,-0.1,0.1,0.1,0.2,0.1,-0.3,-0.8,-1.2,-1.8,-2.6,-3.4,-4.3,-5.4,-6.8,-2.5,-1.7,-1,-0.4,0.1,0.4,0.7,0.6,0.4,0.3,-0.2,-0.8,-1.5,-2.1,-3.2,-4.2,-5.5,-6.7,-2.2,-1.7,-1,-0.5,0.1,0.3,0.5,0.5,0.5,0.1,-0.4,-0.9,-1.6,-2.5,-3.4,-4.5,-6,-7.4,-2.3,-1.7,-1.3,-0.8,-0.4,-0.1,0.1,0,-0.1,-0.3,-0.8,-1.5,-2.1,-3,-4.1,-5.4,-6.8,-8.2,-2.4,-2,-1.7,-1.3,-1.1,-0.8,-0.7,-0.6,-0.9,-1.2,-1.7,-2.3,-3.2,-4.1,-5.2,-6.5,-7.9,-9.3,-2.5,-2.3,-2.1,-1.9,-1.7,-1.6,-1.6,-1.7,-1.9,-2.3,-2.9,-3.6,-4.4,-5.2,-6.4,-7.7,-9,-10.5,-2.8,-2.7,-2.6,-2.5,-2.4,-2.4,-2.5,-2.8,-3,-3.6,-4.2,-4.9,-5.7,-6.6,-7.7,-8.9,-10.2,-11.5,-3,-3.1,-3.1,-3,-3.1,-3.2,-3.4,-3.7,-4.1,-4.8,-5.4,-6.1,-7,-7.9,-8.9,-10,-11.2,-12.3,-3.3,-3.3,-3.4,-3.5,-3.7,-3.8,-4.1,-4.5,-5.1,-5.7,-6.5,-7.3,-8.1,-9,-9.9,-11,-11.9,-13,-3.4,-3.6,-3.7,-3.9,-4.2,-4.5,-4.8,-5.2,-5.8,-6.6,-7.3,-8.1,-9,-9.8,-10.6,-11.6,-12.4,-13.3]
  }
};

const design = {
  front: 5,
  tone: { wall: 'a3927a', trim: 'b7a78e', roof: '595a5e', base: '8c7d68', glass: '2a2d32', door: '3a2c20' },
  mat: { wall: 'stone_sandstone', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [7,-1.5,26,8.4,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.3, h: 0.6, lights: [3,4], trim: 'e4ded0', frame: 'e4ded0' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, verge: 'coped', over: 0.2 }
    },
    {
      of: { rect: [-12,-6,9.6,9.6,0] },
      h: 18,
      floors: 4,
      face: { style: 'slits', bay: 4.4, w: 0.8, h: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.4, crenel: { w: 2.6, gap: 1.6, h: 1.6 } }
    },
    {
      of: { rect: [1,23,9,8,0] },
      h: 11.4,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.8 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1.2, gap: 0.8, h: 0.9 } }
    }
  ],
  parts: [
    { t: 'chimneys', at: [[-5,-1.5,11.4,1.2,0.8],[7,-1.5,11.4,1.2,0.8],[19,-1.5,11.4,1.2,0.8]] },
    { t: 'door', mass: 0, edge: 0, x: 21, w: 1.4, h: 2.6, head: 'round' },
    { t: 'door', mass: 2, edge: 0, w: 3, h: 3.8, head: 'round', surround: 'arch' },
    { t: 'turned', at: [-21,-13.5], color: 'a3927a', n: 16, layers: [[0,5],[1.5,4.2],[11.4,4],[11.5,4.3],[12,4.3]] },
    {
      t: 'boxes',
      color: 'a3927a',
      at: [[-17.2,12,-13.5,1.5,1,0.8,90],[-18.312994231491118,12,-10.81299423149112,1.5,1,0.8,135],[-21,12,-9.7,1.5,1,0.8,180],[-23.68700576850888,12,-10.81299423149112,1.5,1,0.8,225],[-24.8,12,-13.5,1.5,1,0.8,270],[-23.687005768508882,12,-16.18700576850888,1.5,1,0.8,315],[-21,12,-17.3,1.5,1,0.8,0],[-18.31299423149112,12,-16.187005768508882,1.5,1,0.8,45]]
    },
    { t: 'wall', path: [[-17,-15],[2,-15.4],[22,-15],[42,-18],[56,-12],[62,1]], h: 7, thick: 1.6 },
    { t: 'wall', path: [[62,1],[52,16],[35,23],[5.8,24]], h: 6, thick: 1.6 },
    { t: 'wall', path: [[-3.8,23],[-14,14],[-23,1],[-23,-10]], h: 6, thick: 1.6 }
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
