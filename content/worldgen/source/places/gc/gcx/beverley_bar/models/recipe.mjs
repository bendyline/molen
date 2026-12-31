// Beverley Bar: Beverley North Bar, the town's brick gatehouse of the early fifteenth century: a tall block of weathered red brick pierced by a pointed arch over the road, a gabled hood mould with small pointed niches above it, angle buttresses and stepped battlements.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beverley_bar',
  title: 'Beverley Bar',
  anchor: [-0.43593148,53.84496407],
  heading: -38.66,
  description: 'Beverley North Bar, the town\'s brick gatehouse of the early fifteenth century: a tall block of weathered red brick pierced by a pointed arch over the road, a gabled hood mould with small pointed niches above it, angle buttresses and stepped battlements.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: '8a6552', trim: '9a8468', base: '70503f', glass: '2c3034' },
  mat: { wall: 'brick', trim: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,-0.4,1,1,0]},"h":1,"hidden":true}],
  parts: [
    {
      t: 'gate',
      at: [0,-0.4],
      w: 11,
      h: 11.6,
      thick: 5.8,
      color: '8a6552',
      arches: [{"w":5,"h":6.2,"head":"pointed"}],
      cornice: 'none'
    },
    { t: 'box', at: [-5,0,2.775], size: [1.15,7.2,0.55], color: '8a6552' },
    { t: 'box', at: [-5,7.2,2.7], size: [0.95,4.3999999999999995,0.4], color: '8a6552' },
    { t: 'box', at: [-5,11.6,2.6], size: [0.95,2.4,0.2], color: '8a6552' },
    { t: 'box', at: [-5.3,14,2.35], size: [0.3,0.5,0.6], color: '8a6552' },
    { t: 'box', at: [-4.7,14,2.35], size: [0.3,0.5,0.6], color: '8a6552' },
    { t: 'box', at: [5,0,2.775], size: [1.15,7.2,0.55], color: '8a6552' },
    { t: 'box', at: [5,7.2,2.7], size: [0.95,4.3999999999999995,0.4], color: '8a6552' },
    { t: 'box', at: [5,11.6,2.6], size: [0.95,2.4,0.2], color: '8a6552' },
    { t: 'box', at: [4.7,14,2.35], size: [0.3,0.5,0.6], color: '8a6552' },
    { t: 'box', at: [5.3,14,2.35], size: [0.3,0.5,0.6], color: '8a6552' },
    { t: 'box', at: [-3.2,0,2.625], size: [0.4,6.6,0.25], color: '70503f' },
    { t: 'box', at: [3.2,0,2.625], size: [0.4,6.6,0.25], color: '70503f' },
    { t: 'rods', lines: [[[-3.4,6.2,2.62],[0,10.9,2.62],0.14],[[0,10.9,2.62],[3.4,6.2,2.62],0.14]], color: '9a8468' },
    { t: 'box', at: [0,11.45,2.625], size: [8.9,0.25,0.25], color: '9a8468' },
    { t: 'box', at: [0,5,2.5005], size: [0.001,0.001,0.001], color: '8a6552' },
    {
      t: 'window',
      at: [-2,2.56],
      deg: 0,
      y: 6.9,
      w: 0.85,
      h: 1.7,
      head: 'pointed',
      surround: 'arch',
      lights: [2,2],
      frame: '6a5a4a',
      trim: '9a8468'
    },
    {
      t: 'window',
      at: [2,2.56],
      deg: 0,
      y: 6.9,
      w: 0.85,
      h: 1.7,
      head: 'pointed',
      surround: 'arch',
      lights: [2,2],
      frame: '6a5a4a',
      trim: '9a8468'
    },
    {
      t: 'window',
      at: [0,2.56],
      deg: 0,
      y: 8.35,
      w: 0.7,
      h: 1.4,
      head: 'pointed',
      surround: 'arch',
      lights: [1,2],
      frame: '6a5a4a',
      trim: '9a8468'
    },
    { t: 'box', at: [-0.75,6.75,2.59], size: [0.5,0.65,0.18], color: 'b4a488' },
    { t: 'box', at: [0,6.75,2.59], size: [0.5,0.65,0.18], color: 'b4a488' },
    { t: 'box', at: [0.75,6.75,2.59], size: [0.5,0.65,0.18], color: 'b4a488' },
    { t: 'box', at: [-3.55,11.6,2.2], size: [1.1,0.85,0.6], color: '8a6552' },
    { t: 'box', at: [-3.55,12.45,2.2], size: [0.66,0.35,0.6], color: '8a6552' },
    { t: 'box', at: [-3.55,12.799999999999999,2.2], size: [0.275,0.2,0.62], color: '9a8468' },
    { t: 'box', at: [-1.75,11.6,2.2], size: [0.9,0.85,0.6], color: '8a6552' },
    { t: 'box', at: [-1.75,12.45,2.2], size: [0.54,0.35,0.6], color: '8a6552' },
    { t: 'box', at: [-1.75,12.799999999999999,2.2], size: [0.225,0.2,0.62], color: '9a8468' },
    { t: 'box', at: [0,11.6,2.2], size: [1.7,1.45,0.6], color: '8a6552' },
    { t: 'box', at: [0,13.049999999999999,2.2], size: [1.02,0.35,0.6], color: '8a6552' },
    { t: 'box', at: [0,13.399999999999999,2.2], size: [0.425,0.2,0.62], color: '9a8468' },
    { t: 'box', at: [1.75,11.6,2.2], size: [0.9,0.85,0.6], color: '8a6552' },
    { t: 'box', at: [1.75,12.45,2.2], size: [0.54,0.35,0.6], color: '8a6552' },
    { t: 'box', at: [1.75,12.799999999999999,2.2], size: [0.225,0.2,0.62], color: '9a8468' },
    { t: 'box', at: [3.55,11.6,2.2], size: [1.1,0.85,0.6], color: '8a6552' },
    { t: 'box', at: [3.55,12.45,2.2], size: [0.66,0.35,0.6], color: '8a6552' },
    { t: 'box', at: [3.55,12.799999999999999,2.2], size: [0.275,0.2,0.62], color: '9a8468' },
    { t: 'box', at: [-5,0,-3.5749999999999997], size: [1.15,7.2,0.55], color: '8a6552' },
    { t: 'box', at: [-5,7.2,-3.5], size: [0.95,4.3999999999999995,0.4], color: '8a6552' },
    { t: 'box', at: [-5,11.6,-3.4], size: [0.95,2.4,0.2], color: '8a6552' },
    { t: 'box', at: [-5.3,14,-3.15], size: [0.3,0.5,0.6], color: '8a6552' },
    { t: 'box', at: [-4.7,14,-3.15], size: [0.3,0.5,0.6], color: '8a6552' },
    { t: 'box', at: [5,0,-3.5749999999999997], size: [1.15,7.2,0.55], color: '8a6552' },
    { t: 'box', at: [5,7.2,-3.5], size: [0.95,4.3999999999999995,0.4], color: '8a6552' },
    { t: 'box', at: [5,11.6,-3.4], size: [0.95,2.4,0.2], color: '8a6552' },
    { t: 'box', at: [4.7,14,-3.15], size: [0.3,0.5,0.6], color: '8a6552' },
    { t: 'box', at: [5.3,14,-3.15], size: [0.3,0.5,0.6], color: '8a6552' },
    { t: 'box', at: [-3.2,0,-3.425], size: [0.4,6.6,0.25], color: '70503f' },
    { t: 'box', at: [3.2,0,-3.425], size: [0.4,6.6,0.25], color: '70503f' },
    { t: 'rods', lines: [[[-3.4,6.2,-3.42],[0,10.9,-3.42],0.14],[[0,10.9,-3.42],[3.4,6.2,-3.42],0.14]], color: '9a8468' },
    { t: 'box', at: [0,11.45,-3.425], size: [8.9,0.25,0.25], color: '9a8468' },
    { t: 'box', at: [0,5,-3.3005], size: [0.001,0.001,0.001], color: '8a6552' },
    {
      t: 'window',
      at: [-2,-3.36],
      deg: 180,
      y: 6.9,
      w: 0.85,
      h: 1.7,
      head: 'pointed',
      surround: 'arch',
      lights: [2,2],
      frame: '6a5a4a',
      trim: '9a8468'
    },
    {
      t: 'window',
      at: [2,-3.36],
      deg: 180,
      y: 6.9,
      w: 0.85,
      h: 1.7,
      head: 'pointed',
      surround: 'arch',
      lights: [2,2],
      frame: '6a5a4a',
      trim: '9a8468'
    },
    {
      t: 'window',
      at: [0,-3.36],
      deg: 180,
      y: 8.35,
      w: 0.7,
      h: 1.4,
      head: 'pointed',
      surround: 'arch',
      lights: [1,2],
      frame: '6a5a4a',
      trim: '9a8468'
    },
    { t: 'box', at: [0,6.55,-3.4], size: [0.9,1.1,0.2], color: 'b8a880' },
    { t: 'box', at: [0,7.05,-3.4299999999999997], size: [0.45,0.45,0.26], color: '8a3a30' },
    { t: 'box', at: [-3.55,11.6,-3], size: [1.1,0.85,0.6], color: '8a6552' },
    { t: 'box', at: [-3.55,12.45,-3], size: [0.66,0.35,0.6], color: '8a6552' },
    { t: 'box', at: [-3.55,12.799999999999999,-3], size: [0.275,0.2,0.62], color: '9a8468' },
    { t: 'box', at: [-1.75,11.6,-3], size: [0.9,0.85,0.6], color: '8a6552' },
    { t: 'box', at: [-1.75,12.45,-3], size: [0.54,0.35,0.6], color: '8a6552' },
    { t: 'box', at: [-1.75,12.799999999999999,-3], size: [0.225,0.2,0.62], color: '9a8468' },
    { t: 'box', at: [0,11.6,-3], size: [1.7,1.45,0.6], color: '8a6552' },
    { t: 'box', at: [0,13.049999999999999,-3], size: [1.02,0.35,0.6], color: '8a6552' },
    { t: 'box', at: [0,13.399999999999999,-3], size: [0.425,0.2,0.62], color: '9a8468' },
    { t: 'box', at: [1.75,11.6,-3], size: [0.9,0.85,0.6], color: '8a6552' },
    { t: 'box', at: [1.75,12.45,-3], size: [0.54,0.35,0.6], color: '8a6552' },
    { t: 'box', at: [1.75,12.799999999999999,-3], size: [0.225,0.2,0.62], color: '9a8468' },
    { t: 'box', at: [3.55,11.6,-3], size: [1.1,0.85,0.6], color: '8a6552' },
    { t: 'box', at: [3.55,12.45,-3], size: [0.66,0.35,0.6], color: '8a6552' },
    { t: 'box', at: [3.55,12.799999999999999,-3], size: [0.275,0.2,0.62], color: '9a8468' }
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
