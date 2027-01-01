// Gordon Castle: Gordon Castle: the surviving wing of the great house, two storeys of dun ashlar with a battlemented parapet, rows of white sash windows, a pedimented door and chimney stacks, with the tall square battlemented tower standing beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gordon_castle',
  title: 'Gordon Castle',
  anchor: [-3.08875223,57.62136763],
  heading: -3.66778806,
  description: 'Gordon Castle: the surviving wing of the great house, two storeys of dun ashlar with a battlemented parapet, rows of white sash windows, a pedimented door and chimney stacks, with the tall square battlemented tower standing beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -43.8,
    z: -16.1,
    step: 6,
    nx: 16,
    h: [-0.7,-0.7,-0.7,-0.7,-0.6,-0.5,-0.4,-0.3,-0.1,0,0.1,0.2,0.2,0.3,0.3,0.3,-0.6,-0.6,-0.6,-0.6,-0.5,-0.4,-0.3,-0.2,0,0.1,0.2,0.2,0.3,0.4,0.4,0.4,-0.5,-0.5,-0.5,-0.5,-0.4,-0.3,-0.2,-0.1,0.1,0.2,0.3,0.3,0.4,0.5,0.5,0.5,-0.4,-0.4,-0.4,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.4,0.4,0.5,0.6,0.6,0.6,-0.3,-0.3,-0.3,-0.2,-0.2,-0.1,0,0,0.2,0.3,0.5,0.5,0.6,0.7,0.7,0.7,-0.2,-0.2,-0.1,-0.1,-0.1,0,0.1,0.1,0.3,0.4,0.5,0.6,0.7,0.8,0.8,0.8,-0.1,0,0,0,0,0.1,0.2,0.2,0.4,0.5,0.6,0.7,0.8,0.9,0.9,0.9]
  }
};

const design = {
  front: 3,
  tone: { wall: '948a72', trim: 'b6ac92', base: '7c735f', roof: '5e6268', glass: '3a434c', door: 'e8e6de' },
  mat: { wall: 'stone_ashlar', roof: 'slate' },
  masses: [
    {
      of: { rect: [14,0,30,24,0] },
      h: 10,
      floors: 2,
      face: { style: 'georgian', bay: 4, w: 1.35, h: 0.6, lights: [3,4], surround: 'flat', trim: 'b6ac92', frame: 'ecebe4' },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.7, h: 0.55 } }
    },
    {
      of: { rect: [-7.5,-1,13.2,19,0] },
      h: 7.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 4,
        w: 1.35,
        h: 0.6,
        lights: [3,4],
        surround: 'flat',
        trim: 'b6ac92',
        frame: 'ecebe4',
        rows: { "0": { head: 'round' } }
      },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.7, h: 0.55 } }
    },
    {
      of: { rect: [34,-1,10.2,19,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'georgian', bay: 4, w: 1.35, h: 0.6, lights: [3,4], surround: 'flat', trim: 'b6ac92', frame: 'ecebe4' },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.7, h: 0.55 } }
    },
    { of: { rect: [14,0,24,18,0] }, y: 10, h: 0.8, floors: 1, face: 'blank', roof: { type: 'hip', pitch: 22 } },
    {
      of: { rect: [-23,-3,18,11,0] },
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 2 },
      roof: { type: 'gable', pitch: 30 }
    },
    {
      of: { rect: [-33.6,-3.6,9.6,9.6,0] },
      y: 0.02,
      h: 27,
      floors: 6,
      face: { style: 'slits', bay: 4.8, w: 0.9, h: 0.42, rows: { "4": { style: 'georgian', w: 1, h: 0.45 } } },
      courses: [5],
      cornice: 'corbel',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 1.3, gap: 0.9, h: 0.8 } }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, w: 1.8, h: 3.2, steps: 2, hood: 'pediment', color: 'e8e6de' },
    { t: 'turret', mass: 5, corner: 0, r: 0.9, y: 22, h: 7, corbel: 1 },
    { t: 'turret', mass: 5, corner: 2, r: 0.9, y: 22, h: 7, corbel: 1 },
    { t: 'flag', at: [-33.6,-3.6], y: 28.4, h: 6, color: 'b8423a' },
    { t: 'chimneys', at: [[5,-2,15,2.8,1.2],[14,-2,15,2.8,1.2],[23,-2,15,2.8,1.2]], pots: 4 }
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
