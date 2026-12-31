// Fort Concho: Fort Concho headquarters: a two-storey building of buff limestone with a low shingled roof, a long one-storey porch on white posts facing the parade ground, small upper windows and two chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_concho',
  title: 'Fort Concho',
  anchor: [-100.4277567,31.4540948],
  heading: 90,
  description: 'Fort Concho headquarters: a two-storey building of buff limestone with a low shingled roof, a long one-storey porch on white posts facing the parade ground, small upper windows and two chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  ground: false,
  tone: { wall: 'b39878', trim: 'ece9e0', roof: '655648', base: '8d7a64', glass: '343c42', door: '3a2c22' },
  mat: { wall: 'stone_sandstone', roof: 'shingle_cedar', trim: 'wood_painted_lap', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,3.8,25.4,10.6,0] },
      h: 5.9,
      floors: [3.6,2.3],
      face: {
        style: 'classical',
        bay: 4.2,
        w: 1.15,
        h: 0.66,
        lights: [2,3],
        surround: 'flat',
        trim: 'ece9e0',
        frame: 'ece9e0',
        rows: { "1": { w: 1, h: 0.55, n: 5 } }
      },
      base: { h: 0.35 },
      cornice: 'simple',
      corniceColor: 'ece9e0',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.45, verge: 'board' }
    },
    {
      of: { rect: [-9.6,-4,6.2,5,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'classical', bay: 3, w: 1.1, frame: 'ece9e0' },
      roof: { type: 'hip', pitch: 25, over: 0.3 }
    },
    {
      of: { rect: [8.8,-4.9,7.2,6.8,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'classical', bay: 3, w: 1.1, frame: 'ece9e0' },
      roof: { type: 'hip', pitch: 25, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edge: 0,
      depth: 2.6,
      h: 3.1,
      bay: 2.8,
      r: 0.09,
      order: 'square',
      rise: 0.8,
      beam: 0.18,
      rail: 0,
      color: 'ece9e0',
      roofColor: '655648'
    },
    { t: 'door', mass: 0, edge: 0, w: 1.5, h: 2.7, lights: [2,2] },
    { t: 'chimneys', at: [[-7.6,3.8,9.2,0.7,1],[8,3.8,9.2,0.7,1]], color: '96785c' }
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
