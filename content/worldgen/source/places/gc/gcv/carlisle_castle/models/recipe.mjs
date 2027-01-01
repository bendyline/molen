// Carlisle Castle: Carlisle Castle: the square red sandstone Norman keep with flat buttresses and broad battlements inside the walled inner ward, with the gate tower and the outer gatehouse to the south.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'carlisle_castle',
  title: 'Carlisle Castle',
  anchor: [-2.9410502,54.8970702],
  heading: 0.422369,
  description: 'Carlisle Castle: the square red sandstone Norman keep with flat buttresses and broad battlements inside the walled inner ward, with the gate tower and the outer gatehouse to the south.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-7.64,8.61],[7.58,8.68],[7.63,-8.62],[-7.66,-8.53]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8c7064', trim: '9a7d6e', roof: '6b6460', base: '7a6054', glass: '2a2422', door: '3c2a20' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'gravel' },
  masses: [
    {
      of: 'plan',
      h: 20,
      floors: [6,5,5,4],
      face: {
        style: 'arched',
        bay: 5,
        w: 0.8,
        h: 0.35,
        surround: 'flat',
        rows: { "0": 'slits', "3": { style: 'arched', bay: 4, w: 1.1, h: 0.45 } }
      },
      pilasters: { bay: 5.2, w: 1.3, d: 0.35, under: 0.6, caps: false },
      base: { h: 2.2, out: 0.6 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 2, gap: 1.1, h: 1.4, t: 0.9 } }
    },
    {
      of: { ring: [[-16.019,-30.222],[-9.224,-28.265],[-12.001,-19.646],[-20.62,-22.423]] },
      h: 11,
      floors: 2,
      face: { style: 'arched', bay: 4, w: 1, h: 0.4 },
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.2, gap: 0.8, h: 0.9 } }
    },
    {
      of: { ring: [[-59.503,0.667],[-44.181,3.168],[-38.022,11.417],[-46.364,15.343],[-58.447,15.394],[-60.548,7.872]] },
      h: 9.5,
      floors: 2,
      face: { style: 'arched', bay: 4, w: 1, h: 0.4 },
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.2, gap: 0.8, h: 0.9 } }
    },
    {
      of: { ring: [[-99.677,-7.521],[-59.093,-0.245],[-59.728,6.048],[-101.224,-1.638]] },
      h: 6.5,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 0.6 },
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1.4, gap: 0.9, h: 0.8 } },
      near: 1
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-18.161,-27.896],[-11.93,-61.275],[22.925,-19.298],[26.533,-7.81],[42.726,4.949],[14.051,15.085],[-7.789,17.33],[-39.754,12.832]],
      h: 7.6,
      thick: 2.4,
      crenel: true,
      color: '9a5e50'
    },
    {
      t: 'wall',
      path: [[-12.913,-20.056],[-15.824,-3.822],[-38.114,9.183]],
      h: 6,
      thick: 1.8,
      crenel: true,
      color: '9a5e50',
      near: 1
    },
    { t: 'door', mass: 2, edge: 0, w: 3, h: 3.8, head: 'pointed' },
    { t: 'door', mass: 1, edge: 0, w: 2.6, h: 3.4, head: 'round' },
    { t: 'door', mass: 0, edge: 2, w: 2, h: 3.2, head: 'round' },
    { t: 'flag', at: [0,0], y: 20, h: 9, color: 'e8e4e0' }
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
