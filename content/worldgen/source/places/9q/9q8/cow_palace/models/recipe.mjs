// Cow Palace: Large arena under a long barrel roof, with a grey arched front, tall pilasters and COW PALACE in red letters.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cow_palace',
  title: 'Cow Palace',
  anchor: [-122.4188484,37.7067807],
  heading: -70.821,
  description: 'Large arena under a long barrel roof, with a grey arched front, tall pilasters and COW PALACE in red letters.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'c4c4c0', trim: 'a9abad', base: '6c6e74', roof: 'b9bcbc', glass: '39434c', door: '30343a' },
  mat: { wall: 'concrete_plain', roof: 'metal_painted' },
  ground: false,
  masses: [
    {
      of: { ring: [[89,-46],[-89,-46],[-89,60],[89,60]] },
      h: 21,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'barrel', rise: 13, dir: 0 }
    },
    {
      of: { ring: [[93,-10.5],[-93,-10.5],[-93,38],[93,38]] },
      h: 8,
      y: 0.02,
      face: { style: 'ribbon', bay: 6, w: 3, h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[23,-77],[-20,-77],[-20,-46],[23,-46]] },
      h: 10,
      face: { style: 'ribbon', bay: 6, w: 3, h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[46,60],[-46,60],[-46,77],[46,77]] },
      h: 9,
      face: { style: 'ribbon', bay: 6, w: 3, h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[92,-42],[89,-42],[89,-22],[92,-22]] },
      h: 19,
      y: 0.02,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[92,36],[89,36],[89,56],[92,56]] },
      h: 19,
      y: 0.02,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'wall', color: 'b4b4b0', at: [[89.2,8,7,0.4,16.5,54]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '7d818a',
      at: [[89.6,8,-20,0.9,16.6,2],[89.6,8,-12.3,0.9,16.6,2],[89.6,8,-4.6,0.9,16.6,2],[89.6,8,3.1000000000000014,0.9,16.6,2],[89.6,8,10.8,0.9,16.6,2],[89.6,8,18.5,0.9,16.6,2],[89.6,8,26.200000000000003,0.9,16.6,2],[89.6,8,33.9,0.9,16.6,2]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b8303a',
      at: [[89.75,23.4,-20,0.9,0.5,2.3],[89.75,23.4,-12.3,0.9,0.5,2.3],[89.75,23.4,-4.6,0.9,0.5,2.3],[89.75,23.4,3.1000000000000014,0.9,0.5,2.3],[89.75,23.4,10.8,0.9,0.5,2.3],[89.75,23.4,18.5,0.9,0.5,2.3],[89.75,23.4,26.200000000000003,0.9,0.5,2.3],[89.75,23.4,33.9,0.9,0.5,2.3]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '7d818a',
      at: [[89.6,24.6,7,0.7,0.8,57],[89.6,8,-21.7,0.7,17,1.4],[89.6,8,35.7,0.7,17,1.4]]
    },
    { t: 'boxes', slot: 'trim', color: 'b8303a', at: [[89.95,24.8,7,0.2,0.3,55]], near: 1 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '7d818a',
      at: [[92.2,8,-38,0.3,8,1],[92.2,8,-35,0.3,8,1],[92.2,8,-32,0.3,8,1],[92.2,8,-29,0.3,8,1],[92.2,8,-26,0.3,8,1],[92.2,8,40,0.3,8,1],[92.2,8,43,0.3,8,1],[92.2,8,46,0.3,8,1],[92.2,8,49,0.3,8,1],[92.2,8,52,0.3,8,1]],
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: 'b8303a', at: [[92.2,16.3,-32,0.3,0.5,15],[92.2,16.3,46,0.3,0.5,15]], near: 1 },
    { t: 'boxes', slot: 'trim', color: '8a8c92', at: [[95,5.2,7,8,1.8,66]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '7d818a',
      at: [[98,0,-22,0.5,5.2,0.5],[98,0,-14.75,0.5,5.2,0.5],[98,0,-7.5,0.5,5.2,0.5],[98,0,-0.25,0.5,5.2,0.5],[98,0,7,0.5,5.2,0.5],[98,0,14.25,0.5,5.2,0.5],[98,0,21.5,0.5,5.2,0.5],[98,0,28.75,0.5,5.2,0.5],[98,0,36,0.5,5.2,0.5]]
    },
    { t: 'boxes', slot: 'glass', color: '2e343c', at: [[93.15,0,7,0.2,4.4,52]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b8303a',
      near: 0,
      at: [[89.75,30.81,34.4,4,1,0.5,-90],[89.75,25.81,36.9,1,5,0.5,-90],[89.75,24.81,34.4,4,1,0.5,-90],[89.75,31.675,28.7,3,1,0.5,-90],[89.75,26.675,30.7,1,5,0.5,-90],[89.75,26.675,26.7,1,5,0.5,-90],[89.75,25.675,28.7,3,1,0.5,-90],[89.75,28.324,24.5,1,5,0.5,-90],[89.75,28.324,20.5,1,5,0.5,-90],[89.75,28.324,22.5,1,2,0.5,-90],[89.75,27.324,24,2,1,0.5,-90],[89.75,27.324,21,2,1,0.5,-90],[89.75,26.324,24.5,1,1,0.5,-90],[89.75,26.324,20.5,1,1,0.5,-90],[89.75,32.973,10.6,4,1,0.5,-90],[89.75,30.973,12.1,1,2,0.5,-90],[89.75,30.973,8.1,1,2,0.5,-90],[89.75,29.973,10.6,4,1,0.5,-90],[89.75,26.973,12.1,1,3,0.5,-90],[89.75,32.973,3.9,3,1,0.5,-90],[89.75,30.973,5.9,1,2,0.5,-90],[89.75,30.973,1.9,1,2,0.5,-90],[89.75,29.973,3.9,5,1,0.5,-90],[89.75,26.973,5.9,1,3,0.5,-90],[89.75,26.973,1.9,1,3,0.5,-90],[89.75,27.757,-0.3,1,6,0.5,-90],[89.75,26.757,-2.3,5,1,0.5,-90],[89.75,32.324,-8.5,3,1,0.5,-90],[89.75,30.324,-6.5,1,2,0.5,-90],[89.75,30.324,-10.5,1,2,0.5,-90],[89.75,29.324,-8.5,5,1,0.5,-90],[89.75,26.324,-6.5,1,3,0.5,-90],[89.75,26.324,-10.5,1,3,0.5,-90],[89.75,31.675,-15.2,4,1,0.5,-90],[89.75,26.675,-12.7,1,5,0.5,-90],[89.75,25.675,-15.2,4,1,0.5,-90],[89.75,30.81,-20.9,5,1,0.5,-90],[89.75,28.81,-18.9,1,2,0.5,-90],[89.75,27.81,-20.4,4,1,0.5,-90],[89.75,25.81,-18.9,1,2,0.5,-90],[89.75,24.81,-20.9,5,1,0.5,-90]]
    },
    { t: 'box', slot: 'roof', color: 'cfd1d0', at: [-72,33.4,7], size: [1.6,0.9,22], near: 1 },
    { t: 'box', slot: 'roof', color: 'cfd1d0', at: [-54,33.4,7], size: [1.6,0.9,22], near: 1 },
    { t: 'box', slot: 'roof', color: 'cfd1d0', at: [-36,33.4,7], size: [1.6,0.9,22], near: 1 },
    { t: 'box', slot: 'roof', color: 'cfd1d0', at: [-18,33.4,7], size: [1.6,0.9,22], near: 1 },
    { t: 'box', slot: 'roof', color: 'cfd1d0', at: [0,33.4,7], size: [1.6,0.9,22], near: 1 },
    { t: 'box', slot: 'roof', color: 'cfd1d0', at: [18,33.4,7], size: [1.6,0.9,22], near: 1 },
    { t: 'box', slot: 'roof', color: 'cfd1d0', at: [36,33.4,7], size: [1.6,0.9,22], near: 1 },
    { t: 'box', slot: 'roof', color: 'cfd1d0', at: [54,33.4,7], size: [1.6,0.9,22], near: 1 },
    { t: 'box', slot: 'roof', color: 'cfd1d0', at: [72,33.4,7], size: [1.6,0.9,22], near: 1 }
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
