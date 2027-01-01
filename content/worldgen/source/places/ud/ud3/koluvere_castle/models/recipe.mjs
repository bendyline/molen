// Koluvere Castle: Koluvere castle on its moat island: pale pink plastered ranges with red tile roofs round a courtyard, a tall square gate tower with a steep pyramid roof and a broad round tower with a low cone at the corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'koluvere_castle',
  title: 'Koluvere Castle',
  anchor: [24.10379462,58.90559611],
  heading: 36.32682595,
  description: 'Koluvere castle on its moat island: pale pink plastered ranges with red tile roofs round a courtyard, a tall square gate tower with a steep pyramid roof and a broad round tower with a low cone at the corner.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -33.7,
    z: -29.8,
    step: 6,
    nx: 13,
    h: [-2,-2,-1.9,-1.9,-1.8,-1.8,-1.7,-1.5,-1.3,-1,-0.8,-0.5,-0.2,-2,-1.9,-1.9,-1.8,-1.7,-1.6,-1.4,-1.2,-0.9,-0.6,-0.3,-0.1,0.2,-2,-1.9,-1.8,-1.7,-1.6,-1.3,-1.1,-0.8,-0.5,-0.1,0.2,0.4,0.7,-2,-1.9,-1.7,-1.5,-1.3,-1,-0.7,-0.4,0,0.3,0.6,0.9,1.1,-2,-1.8,-1.6,-1.4,-1,-0.6,-0.2,0.1,0.4,0.8,1,1.2,1.4,-2,-1.8,-1.6,-1.2,-0.7,-0.3,0.2,0.5,0.9,1.1,1.4,1.5,1.5,-1.8,-1.8,-1.6,-1.2,-0.6,0,0.5,0.9,1.2,1.5,1.6,1.7,1.7,-1.6,-1.8,-1.7,-1.2,-0.7,0,0.7,1.2,1.5,1.6,1.8,1.8,1.8,-1.5,-1.7,-1.7,-1.3,-0.8,0,0.8,1.3,1.6,1.8,1.8,1.8,1.8,-1,-1.5,-1.5,-1.4,-0.8,-0.1,0.6,1.3,1.6,1.8,1.8,1.8,1.8,-0.5,-1,-1.2,-1.1,-0.8,-0.1,0.5,1.1,1.6,1.7,1.8,1.8,1.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'd3b29a', trim: 'e2d3c1', roof: 'b25a3e', base: 'a8978a', glass: '37414a', door: '5a3a28' },
  mat: { wall: 'plaster_lime', roof: 'tile_flat', trim: 'plaster_lime', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-13.5,-25.4],[28.7,-23.7],[28.6,-12.2],[-15.5,-12.5]] },
      h: 8.4,
      floors: 2,
      face: { bay: 3.6, w: 1.1, h: 0.52, lights: [2,3], surround: 'flat' },
      base: { h: 0.9 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.45 }
    },
    {
      of: { ring: [[-15.5,-12.5],[-3,-12.5],[-7.6,15.2],[-13.5,17.6],[-19.2,10.3]] },
      h: 8.4,
      floors: 2,
      face: { bay: 3.6, w: 1.1, h: 0.52, lights: [2,3], surround: 'flat' },
      base: { h: 0.9 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 99, over: 0.45 }
    },
    {
      of: { rect: [22.3,3,12.4,30.5,0] },
      h: 8.4,
      floors: 2,
      face: { bay: 3.6, w: 1.1, h: 0.52, lights: [2,3], surround: 'flat' },
      base: { h: 0.9 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.45 }
    },
    {
      of: { ring: [[-14,13],[2,13.2],[2,17.9],[-14,17.6]] },
      h: 7.4,
      floors: 2,
      face: { bay: 3.4, w: 1, h: 0.5, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.4 }
    },
    {
      of: { rect: [14.4,18.3,10,14.6,0] },
      h: 8.6,
      floors: 2,
      face: { bay: 3.4, w: 1.1, h: 0.52, lights: [2,3], surround: 'flat' },
      base: { h: 0.9 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.45 }
    },
    {
      of: { rect: [5.4,20.2,7.9,8.8,0] },
      h: 19.6,
      floors: [4.2,3.9,3.9,3.9,3.7],
      face: { bay: 4, w: 0.9, h: 0.42, lights: [2,2], surround: 'flat', rows: { "0": 'blank', "4": { w: 1, h: 0.5 } } },
      base: { h: 1 },
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 7, over: 0.55, finial: 'ball' },
      y: 0.02
    },
    {
      of: { circle: [-21.6,17.8,7.5,24,0] },
      h: 13.2,
      floors: [4.6,4.4,4.2],
      face: { bay: 7.8, w: 1, h: 0.42, lights: [2,2], surround: 'flat' },
      base: { h: 1.4, out: 0.3 },
      courses: [2],
      cornice: 'eaves',
      roof: { type: 'cone', rise: 5.6, over: 0.6, finial: 'ball' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 5, edge: 0, w: 2.4, h: 3, head: 'round', surround: 'arch' },
    { t: 'dormers', mass: 0, edges: [2], bay: 6, w: 1.1, h: 1.1, roof: 'gable' },
    { t: 'dormers', mass: 1, edges: [4], bay: 6, w: 1.1, h: 1.1, roof: 'gable' },
    { t: 'chimneys', at: [[-4,-18.5,13.4],[14,-18.3,13.4],[22.3,-4,13.6],[22.3,10,13.6],[-12,0,13.4]] }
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
