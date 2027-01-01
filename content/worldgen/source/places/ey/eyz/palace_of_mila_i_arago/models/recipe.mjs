// Palace of Milà i Aragó: The Palace of the Mila i Arago in Albaida: three plain square towers in warm ochre render stand out of a long front with balconies and a top gallery of small round arches, with a great arched town gate between the first two.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palace_of_mila_i_arago',
  title: 'Palace of Milà i Aragó',
  anchor: [-0.51920261,38.84203624],
  heading: -26.56505118,
  description: 'The Palace of the Mila i Arago in Albaida: three plain square towers in warm ochre render stand out of a long front with balconies and a top gallery of small round arches, with a great arched town gate between the first two.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c8ad8c', trim: 'd8c8aa', roof: 'a0664c', base: '9b8a70', glass: '2c2a28' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: {
        ring: [[-39.5,-6.5],[-24.6,-6.3],[-24.8,0.2],[-3.2,0.3],[-3,-11],[12.8,-10.8],[12.4,-3.4],[21.9,-1.9],[39.7,-0.5],[38.7,8.6],[-39,8.4]]
      },
      h: 14,
      floors: [4.6,3.6,3.2,2.6],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.1,
        h: 0.62,
        rows: { "0": 'blank', "2": { w: 0.8, h: 0.4 }, "3": { style: 'arched', bay: 1.7, w: 1, h: 0.7, head: 'round' } }
      },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 18, over: 0.5 }
    },
    {
      of: { rect: [-35.5,9.2,7.4,6.6,0] },
      h: 18.6,
      color: 'c2a382',
      floors: 6,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 0.7,
        h: 0.3,
        surround: 'flat',
        rows: { "0": 'blank', "1": 'blank', "2": 'blank', "4": 'blank' }
      },
      base: { h: 3.6, out: 0.45, color: '9b8a70' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, coping: 'd6c4a6' }
    },
    {
      of: { rect: [-11,9.6,7,7,0] },
      h: 20,
      color: 'c2a382',
      floors: 6,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 0.7,
        h: 0.3,
        surround: 'flat',
        rows: { "0": 'blank', "1": 'blank', "2": 'blank', "4": 'blank' }
      },
      base: { h: 3.6, out: 0.45, color: '9b8a70' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, coping: 'd6c4a6' }
    },
    {
      of: { rect: [13,10,7.2,7,0] },
      h: 23.4,
      color: 'c2a382',
      floors: 6,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 0.7,
        h: 0.3,
        surround: 'flat',
        rows: { "0": 'blank', "1": 'blank', "2": 'blank', "4": 'blank' }
      },
      base: { h: 3.6, out: 0.45, color: '9b8a70' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, coping: 'd6c4a6' }
    }
  ],
  parts: [
    {
      t: 'door',
      at: [-23.5,8.45],
      deg: 0,
      w: 5.2,
      h: 7,
      head: 'round',
      surround: 'arch',
      color: '2a1f17',
      trim: 'b59a74'
    },
    {
      t: 'door',
      at: [2.2,8.45],
      deg: 0,
      w: 3.2,
      h: 4.8,
      head: 'round',
      surround: 'arch',
      color: '5d5a52',
      trim: 'd8cbb0'
    },
    { t: 'box', at: [-28,7.9,8.75], size: [2.2,0.16,0.7], color: '55504a', deg: 0 },
    { t: 'box', at: [-18,7.9,8.75], size: [2.2,0.16,0.7], color: '55504a', deg: 0 },
    { t: 'box', at: [-4,7.9,8.75], size: [2.2,0.16,0.7], color: '55504a', deg: 0 },
    { t: 'box', at: [4,7.9,8.75], size: [2.2,0.16,0.7], color: '55504a', deg: 0 },
    { t: 'box', at: [-28,8.06,9.06], size: [2.2,0.95,0.06], color: '2c2a28', deg: 0, near: 2 },
    { t: 'box', at: [-18,8.06,9.06], size: [2.2,0.95,0.06], color: '2c2a28', deg: 0, near: 2 },
    { t: 'box', at: [-4,8.06,9.06], size: [2.2,0.95,0.06], color: '2c2a28', deg: 0, near: 2 },
    { t: 'box', at: [4,8.06,9.06], size: [2.2,0.95,0.06], color: '2c2a28', deg: 0, near: 2 },
    {
      t: 'tower',
      at: [4,-3],
      w: 2.6,
      d: 2.6,
      h: 21.5,
      belfry: { n: 1, w: 1.1, h: 1.8 },
      top: 'dome',
      topH: 1.4,
      color: 'b08a68'
    }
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
