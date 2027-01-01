// Amroth Castle: Amroth Castle: a lived-in castellated country house of grey stone, mostly two and three storeys with white sash windows and battlements everywhere, a canted bay at the seaward end and a taller block in the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'amroth_castle',
  title: 'Amroth Castle',
  anchor: [-4.6519845,51.733918],
  heading: 79,
  description: 'Amroth Castle: a lived-in castellated country house of grey stone, mostly two and three storeys with white sash windows and battlements everywhere, a canted bay at the seaward end and a taller block in the middle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[6.07,12.76],[6.19,9.2],[16.16,9.25],[16.16,8.32],[18.15,7.77],[18.13,4.93],[16.24,4],[16.28,2.88],[9.86,2.95],[9.95,0.52],[5.82,0.47],[5.81,-2.37],[3.56,-2.43],[3.63,-7.68],[0.26,-7.77],[0.17,-12.12],[-8.68,-12.15],[-8.75,-10.84],[-11.37,-10.97],[-11.36,-9.08],[-18.32,-9.12],[-18.38,-1.04],[-11.78,-1.07],[-11.76,1.76],[-8.94,1.75],[-8.89,9.28],[0.87,9.49],[0.77,12.86]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a09a8a', base: '8f897a', trim: 'bdb7a6', roof: '6d6c68', glass: '2c3438', door: '3b3027' },
  mat: { wall: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 7.6,
      floors: 2,
      face: { style: 'georgian', bay: 2.7, w: 1.05, h: 0.52, head: 'flat', surround: 'lintel', trim: 'bdb7a6', frame: 'ecebe4' },
      base: false,
      cornice: 'band',
      corniceColor: 'bdb7a6',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.65, h: 0.75 }, color: '6d6c68' }
    },
    {
      of: { rect: [-4,-1.5,9.4,14,0] },
      h: 10,
      floors: 3,
      face: { style: 'georgian', bay: 2.7, w: 1.05, h: 0.52, head: 'flat', surround: 'lintel', trim: 'bdb7a6', frame: 'ecebe4' },
      base: false,
      cornice: 'band',
      corniceColor: 'bdb7a6',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.65, h: 0.75 }, color: '6d6c68' },
      y: 0.02
    },
    {
      of: { rect: [11.6,6.1,7.6,6.4,0] },
      h: 9.8,
      floors: 3,
      face: { style: 'georgian', bay: 3, w: 1.6, h: 0.52, head: 'flat', surround: 'lintel', trim: 'bdb7a6', frame: 'ecebe4' },
      base: false,
      cornice: 'band',
      corniceColor: 'bdb7a6',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.65, h: 0.75 }, color: '6d6c68' },
      y: 0.04
    },
    {
      of: { rect: [-15,-5,6.8,8.2,0] },
      h: 9,
      floors: 3,
      face: { style: 'georgian', bay: 2.7, w: 1.05, h: 0.52, head: 'flat', surround: 'lintel', trim: 'bdb7a6', frame: 'ecebe4' },
      base: false,
      cornice: 'band',
      corniceColor: 'bdb7a6',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.65, h: 0.75 }, color: '6d6c68' },
      y: 0.06
    }
  ],
  parts: [
    { t: 'bay', mass: 2, edge: 3, w: 4.6, depth: 1.8, h: 6.4, shape: 'bow', floors: 2 },
    { t: 'door', at: [-4,9.62], deg: 0, w: 1.8, h: 3, head: 'round', surround: true },
    { t: 'chimneys', at: [[-14,-5,10.8,1.6,0.7],[-2,-5,11.8,1.8,0.7],[8,6,11.6,1.4,0.7]] },
    { t: 'ivy', path: [[-8.9,9.35],[-8.9,3]], w: 4, h: 4.5 }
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
