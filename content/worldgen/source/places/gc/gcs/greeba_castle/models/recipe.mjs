// Greeba Castle: Pale rendered, battlemented Victorian house with large white-framed windows and corner turrets, on a wooded slope above the road.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'greeba_castle',
  title: 'Greeba Castle',
  anchor: [-4.589672,54.1931184],
  heading: 7,
  description: 'Pale rendered, battlemented Victorian house with large white-framed windows and corner turrets, on a wooded slope above the road.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-7.95,1.58],[-14.4,2.02],[-13.69,13.55],[-2.69,12.9],[-3.09,6.79],[-1.53,6.6],[-1.86,1],[11.45,0.43],[11.21,-7.28],[14.17,-7.47],[13.91,-12.54],[6.56,-12.17],[7.04,-5.37],[-8.18,-4.55]]
    }
  ],
  parts: [],
  ground: {
    x: -19,
    z: -16.6,
    step: 6,
    nx: 8,
    h: [3.7,4.1,4.4,4.8,5.2,5.6,5.9,6.2,1.8,2.2,2.6,3,3.4,3.7,4,4.3,-0.1,0.4,0.8,1.3,1.6,1.9,2.2,2.4,-1.8,-1.3,-0.9,-0.4,-0.1,0.2,0.5,0.6,-3.6,-3,-2.6,-2.1,-1.8,-1.4,-1.3,-1.1,-5.3,-4.7,-4.2,-3.7,-3.4,-3.1,-3,-2.9,-7,-6.4,-5.9,-5.4,-5,-4.8,-4.7,-4.5]
  }
};

const design = {
  front: 2,
  tone: { wall: 'aaa597', trim: 'eceae2', roof: '6f6c66', base: '8e897c', glass: '3c4a54', door: '4a3b2c' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 1.5, h: 0.62, lights: [3,4], frame: 'eeece4', surround: 'lintel' },
      courses: [1],
      base: { h: 0.6, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.65, h: 0.6 } }
    },
    {
      of: { rect: [9.2,-9.9,3.999999999999999,4,0] },
      h: 10.6,
      floors: 3,
      face: { style: 'modern', bay: 3, w: 0.9, h: 0.55, frame: 'eeece4', surround: 'lintel' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.7, gap: 0.55, h: 0.6 } },
      y: 0.02
    }
  ],
  parts: [
    { t: 'tower', at: [-13.9,13], w: 1.5, h: 8.9, belfry: false, top: 'crenel', stages: [1] },
    { t: 'tower', at: [-3.4,12.3], w: 1.5, h: 8.9, belfry: false, top: 'crenel', stages: [1] },
    { t: 'tower', at: [-14,2.6], w: 1.5, h: 8.9, belfry: false, top: 'crenel', stages: [1] },
    { t: 'tower', at: [11,-0.1], w: 1.5, h: 8.9, belfry: false, top: 'crenel', stages: [1] },
    { t: 'bay', mass: 0, edge: 2, w: 3.6, depth: 1.3, h: 6.8, shape: 'cant', floors: 2, roof: 'flat' },
    { t: 'door', mass: 0, edge: 6, w: 1.7, h: 2.9, head: 'pointed', steps: 4 }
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
