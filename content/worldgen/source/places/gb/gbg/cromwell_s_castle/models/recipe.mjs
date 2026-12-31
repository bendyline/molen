// Cromwell's Castle: Cromwell's Castle on Tresco: a broad round granite tower with gun ports under a plain flat top and a small turret, with a low walled gun platform attached on the seaward side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cromwell_s_castle',
  title: 'Cromwell\'s Castle',
  anchor: [-6.3495119,49.9622449],
  heading: 107,
  description: 'Cromwell\'s Castle on Tresco: a broad round granite tower with gun ports under a plain flat top and a small turret, with a low walled gun platform attached on the seaward side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8f8b7c', base: '6f6b60' },
  mat: { wall: 'stone_granite' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      slot: 'wall',
      color: '8f8b7c',
      n: 24,
      layers: [[-3,7.48],[1.6,6.936],[12.7,6.596],[12.9,7.004],[14,7.004],[14.05,5.44]]
    },
    {
      t: 'wall',
      path: [[6.26,0],[5.95,1.93],[5.06,3.68],[3.68,5.06],[1.93,5.95],[0,6.26],[-1.93,5.95],[-3.68,5.06],[-5.06,3.68],[-5.95,1.93],[-6.26,0],[-5.95,-1.93],[-5.06,-3.68],[-3.68,-5.06],[-1.93,-5.95],[0,-6.26],[1.93,-5.95],[3.68,-5.06],[5.06,-3.68],[5.95,-1.93]],
      h: 14.9,
      thick: 0.9,
      closed: true,
      color: '858172'
    },
    { t: 'box', at: [6.37111596892846,10.9,2.318896571748034], size: [0.35,0.9,1.2], color: '24221e', deg: 20, near: 1 },
    {
      t: 'box',
      at: [2.5398327033598833,10.9,6.286306533962819],
      size: [0.35,0.9,1.2],
      color: '24221e',
      deg: 68,
      near: 1
    },
    {
      t: 'box',
      at: [-2.972156375229946,10.9,6.093823633908352],
      size: [0.35,0.9,1.2],
      color: '24221e',
      deg: 116,
      near: 1
    },
    {
      t: 'box',
      at: [-6.517354298461801,10.9,1.8688212724392579],
      size: [0.35,0.9,1.2],
      color: '24221e',
      deg: 164,
      near: 1
    },
    {
      t: 'box',
      at: [-5.749766091940569,10.9,-3.5928526115011286],
      size: [0.35,0.9,1.2],
      color: '24221e',
      deg: 212,
      near: 1
    },
    {
      t: 'box',
      at: [-1.1773346445817876,10.9,-6.676996565422771],
      size: [0.35,0.9,1.2],
      color: '24221e',
      deg: 260,
      near: 1
    },
    {
      t: 'box',
      at: [4.174184802707964,10.9,-5.342712909453574],
      size: [0.35,0.9,1.2],
      color: '24221e',
      deg: 308,
      near: 1
    },
    {
      t: 'box',
      at: [6.763484260761609,10.9,-0.4729488919851659],
      size: [0.35,0.9,1.2],
      color: '24221e',
      deg: 356,
      near: 1
    },
    { t: 'box', at: [-5.19378132434667,6.4,4.358099993674738], size: [0.35,1.1,0.7], color: '24221e', deg: 140, near: 1 },
    {
      t: 'box',
      at: [-3.8888482384600946,6.4,-5.553850860279363],
      size: [0.35,1.1,0.7],
      color: '24221e',
      deg: 235,
      near: 1
    },
    { t: 'box', at: [5.19378132434667,6.4,-4.358099993674738], size: [0.35,1.1,0.7], color: '24221e', deg: 320, near: 1 },
    {
      t: 'box',
      at: [-6.517354298461802,0.2,-1.8688212724392532],
      size: [0.35,2.2,1.2],
      color: '3a3128',
      deg: 196,
      near: 1
    },
    { t: 'box', at: [-3.6,14,-3], size: [1.3,2.6,1.3], color: '858172', deg: 0 },
    { t: 'box', at: [-3.6,16.6,-3], size: [0.6,0.7,0.6], color: '6a665c', deg: 0 },
    {
      t: 'prism',
      of: { ring: [[5.6,-3.2],[15.8,-0.6],[18.2,6.4],[13.2,13.6],[3.4,11],[1.8,6.2]] },
      y: -3,
      h: 7.2,
      slot: 'base',
      color: '858172'
    },
    {
      t: 'wall',
      path: [[5.6,-3.2],[15.8,-0.6],[18.2,6.4],[13.2,13.6],[3.4,11],[1.8,6.2]],
      h: 5.6,
      thick: 1.5,
      color: '8f8b7c',
      crenel: { w: 2.6, gap: 1.1, h: 0.9 }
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
