// Lonin Museum of Veps Ethnography: The Lonin Museum in Shyoltozero: a tall dark log house of the Veps with carved white window frames, wide grey gabled roofs, a cross gable over the long side, small balconies under the gables and a lower log barn with its ramp behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lonin_museum_of_veps_ethnography',
  title: 'Lonin Museum of Veps Ethnography',
  anchor: [35.3553115,61.3748689],
  heading: 0.163553,
  description: 'The Lonin Museum in Shyoltozero: a tall dark log house of the Veps with carved white window frames, wide grey gabled roofs, a cross gable over the long side, small balconies under the gables and a lower log barn with its ramp behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '54372a', trim: 'e8e4da', roof: '8b9095', base: '8a857c', glass: '2a3038', door: '3a2a1c' },
  mat: { wall: 'wood_log', roof: 'metal_standing_seam', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-0.25,6.7,17.7,10,0] },
      h: 6.3,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 2.25,
        w: 0.9,
        h: 0.52,
        sillAt: 0.27,
        surround: 'pediment',
        lights: [2,3],
        frame: 'e8e4da',
        trim: 'e8e4da',
        glass: '2a3038'
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'c9bfae',
      roof: { type: 'gable', pitch: 38, dir: 0, over: 1, gableColor: '54372a', verge: 'board', trim: 'c9bfae' }
    },
    {
      of: { rect: [-2.6,8.875,6,5.75,0] },
      h: 8,
      floors: [3.1,3.1,1.8],
      y: 0.02,
      face: {
        style: 'cottage',
        bay: 1.9,
        w: 0.75,
        h: 0.52,
        sillAt: 0.27,
        surround: 'pediment',
        lights: [2,3],
        frame: 'e8e4da',
        trim: 'e8e4da',
        glass: '2a3038',
        rows: { "2": { h: 0.75, sillAt: 0.1, surround: 'flat' } }
      },
      cornice: 'eaves',
      corniceColor: 'c9bfae',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.8, gableColor: '54372a', verge: 'board', trim: 'c9bfae' }
    },
    {
      of: { rect: [-2.35,-5.46,12.1,14.28,0] },
      h: 5,
      floors: 2,
      y: 0.03,
      face: {
        style: 'cottage',
        bay: 4.4,
        w: 0.7,
        h: 0.52,
        sillAt: 0.27,
        surround: 'flat',
        lights: [2,3],
        frame: 'e8e4da',
        trim: 'e8e4da',
        glass: '2a3038'
      },
      base: { h: 0.4 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.7, gableColor: '54372a', verge: 'board', trim: 'c9bfae' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 1, y: 7.4, w: 1, h: 1.2, head: 'round', frame: 'e8e4da', trim: 'e8e4da' },
    { t: 'balcony', mass: 0, edge: 1, w: 3.2, depth: 0.9, y: 6.2, color: 'b8aa94' },
    { t: 'balcony', mass: 1, edge: 0, w: 5.2, depth: 1, y: 3.4, color: 'b8aa94' },
    { t: 'door', mass: 1, edge: 0, w: 1.3, h: 2.3, steps: 3, color: '3a2a1c' },
    { t: 'sheet', color: '6a5846', slot: 'paint', faces: [[[9.5,0.1,-9],[9.5,0.1,-6.5],[3.7,3,-6.5],[3.7,3,-9]]] },
    {
      t: 'rods',
      color: 'a89880',
      near: 1,
      lines: [
        [[9.5,1.1,-9],[3.7,4,-9],0.06],
        [[9.5,0.1,-9],[9.5,1.1,-9],0.06],
        [[7.6,1.05,-9],[7.6,2.05,-9],0.06],
        [[5.7,2,-9],[5.7,3,-9],0.06],
        [[3.8000000000000007,2.9499999999999997,-9],[3.8000000000000007,3.9499999999999997,-9],0.06],
        [[9.5,1.1,-6.5],[3.7,4,-6.5],0.06],
        [[9.5,0.1,-6.5],[9.5,1.1,-6.5],0.06],
        [[7.6,1.05,-6.5],[7.6,2.05,-6.5],0.06],
        [[5.7,2,-6.5],[5.7,3,-6.5],0.06],
        [[3.8000000000000007,2.9499999999999997,-6.5],[3.8000000000000007,3.9499999999999997,-6.5],0.06]
      ]
    },
    { t: 'chimneys', at: [[3.5,6.7,11.4,0.6,0.6,0]], color: '8a5a48' },
    {
      t: 'rods',
      color: '8d8478',
      near: 1,
      lines: [
        [[11.5,0,1],[11.5,1.5,1],0.07],
        [[11.5,0,2.8],[11.5,1.5,2.8],0.07],
        [[11.5,0,4.6],[11.5,1.5,4.6],0.07],
        [[11.5,0,6.4],[11.5,1.5,6.4],0.07],
        [[11.5,0,8.2],[11.5,1.5,8.2],0.07],
        [[11.5,0,10],[11.5,1.5,10],0.07],
        [[11.5,0,11.8],[11.5,1.5,11.8],0.07],
        [[11.5,0.6,1],[11.5,0.6,11.8],0.05],
        [[11.5,1.1,1],[11.5,1.1,11.8],0.05]
      ]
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
