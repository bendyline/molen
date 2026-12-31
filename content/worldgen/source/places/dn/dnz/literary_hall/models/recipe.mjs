// Literary Hall: Literary Hall in Romney, West Virginia: a two-storey red brick hall of 1870 with a gable front of three white-trimmed bays, a centred wooden door up brick steps, a half-round attic window and corbelled brick along the gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'literary_hall',
  title: 'Literary Hall',
  anchor: [-78.75658516,39.34223555],
  heading: -67.62,
  description: 'Literary Hall in Romney, West Virginia: a two-storey red brick hall of 1870 with a gable front of three white-trimmed bays, a centred wooden door up brick steps, a half-round attic window and corbelled brick along the gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-9.11,5.53],[9.63,5.55],[9.39,-5.34],[-8.96,-5.02]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '9a5a40', trim: 'e8e4da', roof: '54524f', base: '7a4e3c', glass: '333c46', door: '8a5a30' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 8.2,
      floors: [4,3.8],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.15,
        h: 0.64,
        n: 3,
        lights: [3,4],
        surround: 'lintel',
        trim: 'e8e4da',
        frame: 'e8e4da'
      },
      base: { h: 1.1, out: 0.1 },
      cornice: 'corbel',
      corniceColor: '8a4e38',
      roof: { type: 'gable', pitch: 27, dir: 0, gables: [1,3], over: 0.45, verge: 'board', gableColor: '9a5a40' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, y: 1.1, w: 1.5, h: 3, color: '8a5a30', surround: true, head: 'flat' },
    { t: 'steps', mass: 0, edge: 3, n: 6, w: 2.6, h: 1.1, out: 2 },
    { t: 'window', mass: 0, edge: 3, y: 8.7, w: 1.3, h: 0.65, head: 'round' },
    { t: 'chimneys', at: [[6.5,0,12.2,0.7,1.2]] }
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
