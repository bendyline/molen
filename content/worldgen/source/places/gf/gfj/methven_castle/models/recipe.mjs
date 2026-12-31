// Methven Castle: Methven Castle: a square seventeenth century Scottish house of four storeys with pale pink harled walls, round towers at the corners capped with curved slate roofs, a steep slate roof and tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'methven_castle',
  title: 'Methven Castle',
  anchor: [-3.55493827,56.41681688],
  heading: -12.99461679,
  description: 'Methven Castle: a square seventeenth century Scottish house of four storeys with pale pink harled walls, round towers at the corners capped with curved slate roofs, a steep slate roof and tall chimneys.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.6,
    z: -14.2,
    step: 6,
    nx: 7,
    h: [0.5,0.6,0.7,0.7,0.8,0.8,0.9,0.4,0.4,0.4,0.5,0.5,0.6,0.7,0.1,0.1,0.1,0.2,0.2,0.2,0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.2,-0.8,-0.9,-0.9,-0.9,-0.8,-0.8,-0.7,-1.4,-1.5,-1.5,-1.5,-1.4,-1.4,-1.3]
  }
};

const design = {
  front: 5,
  tone: { wall: 'cdb8a6', trim: 'b4a290', base: '9a8a7c', roof: '5b6066', glass: '2c343a', door: '3e2e26' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.1,-0.6,17.6,14.6,3] },
      h: 12,
      floors: 4,
      face: { style: 'georgian', bay: 3.4, w: 1.05, h: 0.58, surround: 'flat', trim: 'b4a290', frame: 'e8e6de', lights: [3,4] },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 42, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-8.8,-7.4],
      w: 5,
      h: 13.4,
      n: 'round',
      stages: [1.2,1.2,1.2,1],
      shrink: 1,
      belfry: false,
      top: 'bell',
      topH: 3.8,
      topColor: '5b6066',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [9,-6.6],
      w: 5,
      h: 13.4,
      n: 'round',
      stages: [1.2,1.2,1.2,1],
      shrink: 1,
      belfry: false,
      top: 'bell',
      topH: 3.8,
      topColor: '5b6066',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [-8.3,6.4],
      w: 5,
      h: 13.4,
      n: 'round',
      stages: [1.2,1.2,1.2,1],
      shrink: 1,
      belfry: false,
      top: 'bell',
      topH: 3.8,
      topColor: '5b6066',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [8.6,7],
      w: 5,
      h: 13.4,
      n: 'round',
      stages: [1.2,1.2,1.2,1],
      shrink: 1,
      belfry: false,
      top: 'bell',
      topH: 3.8,
      topColor: '5b6066',
      finial: 'ball'
    },
    { t: 'door', mass: 0, edge: 0, w: 1.6, h: 2.8, head: 'round', surround: true },
    { t: 'chimneys', at: [[-6,-1,19.4,1.1,2.2,3],[6,-0.6,19.4,1.1,2.2,3]] }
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
