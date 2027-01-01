// Iizaka Onsen: Sabako-yu, the wooden public bathhouse at the heart of the Iizaka hot spring town: timber and plaster walls under one long gabled roof of gray tiles with a raised vent roof along its ridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'iizaka_onsen',
  title: 'Iizaka Onsen',
  anchor: [140.452181,37.83264192],
  heading: -90,
  description: 'Sabako-yu, the wooden public bathhouse at the heart of the Iizaka hot spring town: timber and plaster walls under one long gabled roof of gray tiles with a raised vent roof along its ridge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  eastern: 'jp',
  tone: { wall: 'd8cdb4', wall2: '7a5238', trim: '4a3426', roof: '55585c', base: '8d8a84', glass: '3a3a36', door: '4a3426' },
  mat: { wall: 'plaster_lime', wall2: 'wood_vertical', roof: 'tile_ceramic', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { ring: [[-8.7,5.7],[8.7,5.7],[8.7,-4.3],[-8.7,-4.3]] },
      h: 3.9,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.7, h: 0.5, sillAt: 0.28, frame: '4a3426', glass: '40362c' },
      timber: { gap: 1.8, w: 0.18, color: '4a3426', braces: false },
      cornice: 'none',
      base: { h: 0.5, color: '8d8a84' },
      roof: { type: 'gable', dir: 0, pitch: 27, over: 1.2, color: '55585c', cap: '3f4246', gableColor: 'd8cdb4', verge: 'board' }
    },
    {
      of: { ring: [[-3,-4.3],[4.2,-4.3],[4.2,-6],[-3,-6]] },
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      base: { h: 0.4, color: '8d8a84' },
      roof: { type: 'shed', down: 180, pitch: 12, over: 0.5, color: '55585c' }
    },
    {
      of: { ring: [[-5.4,2.3],[6.4,2.3],[6.4,-0.9],[-5.4,-0.9]] },
      y: 5.2,
      h: 2.5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 0.9, w: 0.6, h: 0.42, sillAt: 0.45, frame: 'd8cdb4' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 27, over: 0.8, color: '55585c', cap: '3f4246', gableColor: 'd8cdb4', verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'karahafu',
      mass: 0,
      edge: 0,
      x: 8.7,
      w: 4.6,
      depth: 1.8,
      y: 2.9,
      rise: 1,
      color: '55585c',
      wood: '4a3426',
      trim: '4a3426',
      fieldColor: 'd8cdb4'
    },
    { t: 'door', mass: 0, edge: 0, x: 8.7, w: 2.4, h: 2.6, steps: 1, color: '4a3426', lights: [4,3] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2e3e66',
      near: 1,
      at: [[-0.75,1.75,5.94,0.7,0.9,0.05,0],[0,1.75,5.94,0.7,0.9,0.05,0],[0.75,1.75,5.94,0.7,0.9,0.05,0]]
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
