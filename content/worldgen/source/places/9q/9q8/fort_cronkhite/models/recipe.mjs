// Fort Cronkhite: A Fort Cronkhite barracks: a long two storey white wooden block with a low red gable roof and close rows of sash windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_cronkhite',
  title: 'Fort Cronkhite',
  anchor: [-122.53462948,37.83298875],
  heading: -9.65989308,
  description: 'A Fort Cronkhite barracks: a long two storey white wooden block with a low red gable roof and close rows of sash windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[23.86,6.01],[23.98,-4.5],[-23.48,-5.4],[-23.59,5.1]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'e9e6dc', roof: 'a5463a', trim: 'f2f0ea', base: '8d8a84', glass: '39444c', door: '6a2f28' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt' },
  masses: [
    {
      of: 'plan',
      h: 6.2,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 2.6,
        w: 1.1,
        h: 0.55,
        head: 'flat',
        surround: 'flat',
        lights: [2,2],
        frame: 'f4f2ec',
        trim: 'f4f2ec'
      },
      base: { h: 0.5, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.5, gableColor: 'e9e6dc' }
    }
  ],
  parts: [
    { t: 'bands', ys: [3.05], h: 0.22, out: 0.7, edges: [0,2], color: 'a5463a' },
    { t: 'door', edge: 3, u: 0.5, w: 1.5, h: 2.3, steps: 2, hood: true },
    { t: 'door', edge: 0, u: 0.5, w: 1.2, h: 2.2, steps: 2 },
    { t: 'chimneys', at: [[-11,0.3,9.4,0.7,0.7],[12,0.6,9.4,0.7,0.7]] }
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
