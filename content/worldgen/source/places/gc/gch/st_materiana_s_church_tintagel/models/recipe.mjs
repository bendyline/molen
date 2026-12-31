// St Materiana's Church, Tintagel: The parish church on the Tintagel headland: a long low church of dark grey stone with steep slate roofs, two gabled transepts, a gabled porch with a green door and a plain battlemented west tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_materiana_s_church_tintagel',
  title: 'St Materiana\'s Church, Tintagel',
  anchor: [-4.75968436,50.66300414],
  heading: 84.28940686,
  description: 'The parish church on the Tintagel headland: a long low church of dark grey stone with steep slate roofs, two gabled transepts, a gabled porch with a green door and a plain battlemented west tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '7e7b70', trim: '9a9588', roof: '565b62', base: '66635a', glass: '30383e', door: '2f5a48' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_granite' },
  masses: [
    {
      of: { rect: [-3.8,3.2,8.2,27,0] },
      h: 4.8,
      face: { style: 'lancet', bay: 4.2, w: 1, h: 0.55, sillAt: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [3.5,-5.8,18.6,9.4,0] },
      h: 4.8,
      face: { style: 'lancet', bay: 4.2, w: 1, h: 0.55, sillAt: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [-9.3,-6.9,6.6,6.4,0] },
      h: 4.4,
      face: { style: 'lancet', bay: 4.2, w: 1, h: 0.55, sillAt: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [-3.4,-14.8,12.4,9.6,0] },
      h: 4.2,
      face: { style: 'lancet', bay: 4.2, w: 1, h: 0.55, sillAt: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [2,4.2,4.6,5,0] },
      h: 2.8,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 0, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [-4.85,17,5.8,5.6,0] },
      y: 0.02,
      h: 14.6,
      floors: 3,
      face: { style: 'blank', rows: { "2": { style: 'slits', n: 1, w: 0.9, h: 0.45 } } },
      base: { h: 0.8, out: 0.35 },
      courses: [2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    }
  ],
  parts: [
    { t: 'door', mass: 4, edge: 1, w: 1.4, h: 2.2, head: 'pointed', color: '2f5a48' },
    { t: 'window', mass: 1, edge: 1, y: 1.2, w: 2.2, h: 3.4, head: 'pointed' },
    { t: 'window', mass: 3, edge: 2, y: 1.2, w: 2.6, h: 3.4, head: 'pointed' },
    { t: 'finial', at: [6.9,8.9,-5.8], h: 0.8, kind: 'cross', color: '9a9588' },
    { t: 'finial', at: [-3.8,8.7,-19.5], h: 0.8, kind: 'cross', color: '9a9588' },
    { t: 'box', at: [16,0,14], size: [1.8,0.6,1.8], color: '9a968c', deg: 0 },
    { t: 'box', at: [16,0.6,14], size: [0.5,3.6,0.35], color: 'a5a196', deg: 0 },
    { t: 'box', at: [16,3.2,14], size: [1.4,0.4,0.36], color: 'a5a196', deg: 0 },
    {
      t: 'sheet',
      slot: 'trim',
      color: '9a968c',
      faces: [
        [[16.3,3.4,13.4],[16.3,3.7,13.48],[16.3,3.92,13.7],[16.3,4,14],[16.3,3.92,14.3],[16.3,3.7,14.52],[16.3,3.4,14.6],[16.3,3.1,14.52],[16.3,2.88,14.3],[16.3,2.8,14],[16.3,2.88,13.7],[16.3,3.1,13.48]]
      ]
    },
    { t: 'box', at: [9,0,7], size: [2.1,0.75,1], color: '77746a', deg: 0 },
    { t: 'box', at: [10,0,12], size: [2.1,0.75,1], color: '77746a', deg: 0 },
    { t: 'box', at: [8.5,0,17], size: [2.1,0.75,1], color: '77746a', deg: 0 },
    { t: 'box', at: [13,0,6], size: [2.1,0.75,1], color: '77746a', deg: 0 },
    { t: 'box', at: [6,0,22], size: [2.1,0.75,1], color: '77746a', deg: 0 }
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
