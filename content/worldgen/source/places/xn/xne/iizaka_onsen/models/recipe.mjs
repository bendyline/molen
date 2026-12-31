// Iizaka Onsen: Sabako-yu, the wooden public bathhouse at the heart of the Iizaka hot spring town: timber and plaster walls under a grey tiled hip-and-gable roof with a raised vent roof on top and a curtained entrance. Its form here is estimated.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'iizaka_onsen',
  title: 'Iizaka Onsen',
  anchor: [140.452181,37.83264192],
  heading: -90,
  description: 'Sabako-yu, the wooden public bathhouse at the heart of the Iizaka hot spring town: timber and plaster walls under a grey tiled hip-and-gable roof with a raised vent roof on top and a curtained entrance. Its form here is estimated.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-2.93,-5.99],[-2.93,-3.16],[-9.06,-3.16],[-9.06,4.86],[-3.63,4.86],[-3.63,5.8],[6.51,5.8],[6.51,4.86],[9.1,4.86],[9.1,-4.34],[4.15,-4.34],[4.15,-5.99]]
    }
  ],
  parts: []
};

const design = {
  front: 5,
  ground: false,
  eastern: 'jp',
  tone: { wall: 'd8cdb4', wall2: '7a5238', trim: '4a3426', roof: '55585c', base: '8d8a84', glass: '3a3a36', door: '4a3426' },
  mat: { wall: 'plaster_lime', wall2: 'wood_vertical', roof: 'tile_ceramic', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 3.9,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.7, h: 0.5, sillAt: 0.28, frame: '4a3426', glass: '40362c' },
      timber: { gap: 1.8, w: 0.18, color: '4a3426', braces: false },
      cornice: 'none',
      base: { h: 0.5, color: '8d8a84' },
      roof: { type: 'irimoya', pitch: 28, over: 1.1, color: '55585c', cap: '3f4246', gableColor: 'd8cdb4' }
    },
    {
      of: { rect: [0.5,0.10000000000000009,7,5,0] },
      y: 4.9,
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 1.1, w: 0.7, h: 0.5, frame: 'd8cdb4' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 0.9, color: '55585c', cap: '3f4246', gableColor: 'd8cdb4' }
    }
  ],
  parts: [
    {
      t: 'karahafu',
      mass: 0,
      edge: 5,
      u: 0.55,
      w: 4.6,
      depth: 1.8,
      y: 2.9,
      rise: 1,
      color: '55585c',
      wood: '4a3426',
      trim: '4a3426',
      fieldColor: 'd8cdb4'
    },
    { t: 'door', mass: 0, edge: 5, u: 0.55, w: 2.4, h: 2.6, steps: 1, color: '4a3426', lights: [4,3] },
    { t: 'box', at: [0.25,1.75,6.03], size: [0.7,0.9,0.05], color: '2e3e66' },
    { t: 'box', at: [1,1.75,6.03], size: [0.7,0.9,0.05], color: '2e3e66' },
    { t: 'box', at: [1.75,1.75,6.03], size: [0.7,0.9,0.05], color: '2e3e66' }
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
