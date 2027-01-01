// Derby Fort: Derby Fort on St Michael’s Isle: a round, roofless battery of dark grey slate, its thick wall cut into a ring of wide merlons with narrow embrasures, with one small doorway, a tablet above it and square loopholes high up.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'derby_fort',
  title: 'Derby Fort',
  anchor: [-4.60509099,54.07503759],
  heading: 0,
  description: 'Derby Fort on St Michael’s Isle: a round, roofless battery of dark grey slate, its thick wall cut into a ring of wide merlons with narrow embrasures, with one small doorway, a tablet above it and square loopholes high up.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '6f6c66', base: '625f59', trim: 'b9b5aa', door: '2e2c28' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-8.85,7.26],[-10.57,4.16],[-11.24,0.69],[-10.81,-2.81],[-9.32,-6.02],[-6.91,-8.6],[-3.81,-10.32],[-0.34,-10.99],[3.16,-10.56],[6.37,-9.07],[8.95,-6.66],[10.67,-3.56],[11.34,-0.09],[10.91,3.41],[9.42,6.62],[7.01,9.2],[3.91,10.92],[0.44,11.59],[-3.06,11.16],[-6.27,9.67]],
      h: 4.4,
      thick: 1.6,
      closed: true,
      crenel: { w: 2.45, gap: 0.8, h: 0.95 }
    },
    { t: 'box', at: [-7.57,0,8.47], size: [1.6,2.4,0.12], color: 'b9b5aa', deg: 43 },
    { t: 'box', at: [-7.62,0,8.53], size: [1.15,2.15,0.12], color: '24221f', deg: 43 },
    { t: 'box', at: [-7.59,3.25,8.49], size: [0.75,0.8,0.12], color: 'b59a6a', deg: 43 },
    { t: 'box', at: [-9.73,3.5,5.72], size: [0.3,0.3,0.12], color: '1c1b19', deg: 61, near: 2 },
    { t: 'box', at: [-11.05,3.5,-1.06], size: [0.3,0.3,0.12], color: '1c1b19', deg: 96.99999999999997, near: 2 },
    { t: 'box', at: [-8.13,3.5,-7.33], size: [0.3,0.3,0.12], color: '1c1b19', deg: 133, near: 2 },
    { t: 'box', at: [-2.08,3.5,-10.68], size: [0.3,0.3,0.12], color: '1c1b19', deg: 168.99999999999994, near: 2 },
    { t: 'box', at: [4.78,3.5,-9.83], size: [0.3,0.3,0.12], color: '1c1b19', deg: 205, near: 2 },
    { t: 'box', at: [9.83,3.5,-5.12], size: [0.3,0.3,0.12], color: '1c1b19', deg: 241, near: 2 },
    { t: 'box', at: [11.15,3.5,1.66], size: [0.3,0.3,0.12], color: '1c1b19', deg: 276.99999999999994, near: 2 },
    { t: 'box', at: [8.23,3.5,7.93], size: [0.3,0.3,0.12], color: '1c1b19', deg: 313, near: 2 },
    { t: 'box', at: [2.18,3.5,11.28], size: [0.3,0.3,0.12], color: '1c1b19', deg: 349, near: 2 },
    { t: 'box', at: [-4.68,3.5,10.43], size: [0.3,0.3,0.12], color: '1c1b19', deg: 384.99999999999994, near: 2 },
    { t: 'box', at: [4.78,1.7,-9.83], size: [0.95,0.9,0.12], color: '1c1b19', deg: 205, near: 1 },
    { t: 'box', at: [9.83,1.7,-5.12], size: [0.95,0.9,0.12], color: '1c1b19', deg: 241, near: 1 },
    { t: 'box', at: [11.15,1.7,1.66], size: [0.95,0.9,0.12], color: '1c1b19', deg: 276.99999999999994, near: 1 }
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
