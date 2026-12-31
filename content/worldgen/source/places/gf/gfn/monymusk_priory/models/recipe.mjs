// Monymusk Priory: Monymusk church (the former priory church of St Mary): a tall plain west tower with a battlemented top, a low slate-roofed nave with round-headed windows and a smaller east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monymusk_priory',
  title: 'Monymusk Priory',
  anchor: [-2.52357,57.226909],
  heading: 81,
  description: 'Monymusk church (the former priory church of St Mary): a tall plain west tower with a battlemented top, a low slate-roofed nave with round-headed windows and a smaller east end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 11,
  tone: { wall: 'b59a80', trim: 'c6b098', roof: '55585a', base: '94806a', glass: '333c44', door: '4a3428' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.1,0.85,12,10.5,0] },
      h: 6.4,
      floors: [3.6,2.8],
      face: { style: 'arched', bay: 3.2, w: 1.15, h: 0.66, lights: [2,3], rows: { "1": { h: 0.5, w: 0.9 } } },
      faces: { "2": 'blank' },
      roof: { type: 'gable', pitch: 40, dir: 90, verge: 'coped', maxGable: 14 }
    },
    {
      of: { rect: [2.2,-8.35,6.4,8.1,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 0.9, h: 0.55 },
      roof: { type: 'gable', pitch: 40, dir: 90, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [2.05,9.5],
      w: 7.6,
      d: 7,
      h: 17.4,
      stages: [2.6,1],
      shrink: 1,
      belfry: { n: 2, w: 0.55, h: 0.55, head: 'flat' },
      buttress: false,
      quoins: true,
      top: 'crenel',
      deg: 0
    },
    { t: 'window', at: [5.9,9.5], deg: -90, y: 5, w: 0.55, h: 1.3, head: 'flat', lights: [1,2] },
    { t: 'window', at: [5.9,9.5], deg: -90, y: 9.2, w: 0.55, h: 1.1, head: 'flat', lights: [1,2] },
    { t: 'door', at: [2,13.02], deg: 0, w: 1.7, h: 3, head: 'round', surround: 'arch' }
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
