// Flensburger Brauerei: Flensburger Brauerei: a red brick brewery house with pale bands and dormers, a low brick wing with round-headed windows, a tall windowless tan block bearing the round brewery sign and a white silo tank.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'flensburger_brauerei',
  title: 'Flensburger Brauerei',
  anchor: [9.43578453,54.77893878],
  heading: -7,
  description: 'Flensburger Brauerei: a red brick brewery house with pale bands and dormers, a low brick wing with round-headed windows, a tall windowless tan block bearing the round brewery sign and a white silo tank.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'a35b42', trim: 'd9c39a', roof: '4f4a4c', base: '7c5040', glass: '323c42', door: '4a3326' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [6.5,-0.8,24.6,11.6,0] },
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.55, frame: 'e6dfcc' },
      base: { h: 0.8, out: 0.08 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.3 }
    },
    {
      of: { rect: [-12.8,-0.8,14,13,0] },
      h: 11.5,
      floors: 3,
      face: { style: 'victorian', bay: 2.8, w: 1.15, h: 0.6, surround: 'hood', frame: 'ece8dc', trim: 'd9c39a' },
      base: { h: 1, out: 0.1 },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'd9c39a',
      quoins: 'd9c39a',
      roof: { type: 'mansard', lower: 1.6, lowerRise: 3, upper: 18, over: 0.3 }
    },
    {
      of: { ring: [[18.8,-10.6],[45.3,-10.8],[45.7,28.8],[19.1,29.2]] },
      h: 17,
      color: 'b4935c',
      face: 'blank',
      base: { h: 1.2, out: 0.1 },
      courses: false,
      cornice: 'band',
      corniceColor: '8a6a44',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-14.5,18.6,9.6,25,0] },
      h: 9,
      floors: 2,
      face: { style: 'mill', bay: 3.2, w: 1.3 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [-16.5,11.9,-6.6], size: [1.7,2,1.6], color: 'a35b42', slot: 'wall', deg: 0 },
    { t: 'box', at: [-16.5,13.9,-6.6], size: [2,0.3,1.9], color: '4f4a4c', slot: 'wall', deg: 0 },
    { t: 'box', at: [-16.5,12.3,-7.43], size: [1,1.3,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [-12.8,11.9,-6.6], size: [1.7,2,1.6], color: 'a35b42', slot: 'wall', deg: 0 },
    { t: 'box', at: [-12.8,13.9,-6.6], size: [2,0.3,1.9], color: '4f4a4c', slot: 'wall', deg: 0 },
    { t: 'box', at: [-12.8,12.3,-7.43], size: [1,1.3,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [-9.1,11.9,-6.6], size: [1.7,2,1.6], color: 'a35b42', slot: 'wall', deg: 0 },
    { t: 'box', at: [-9.1,13.9,-6.6], size: [2,0.3,1.9], color: '4f4a4c', slot: 'wall', deg: 0 },
    { t: 'box', at: [-9.1,12.3,-7.43], size: [1,1.3,0.06], deg: 0, slot: 'glass' },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'f1ead8',
      faces: [
        [[35.6,12.4,-10.9],[35.33,13.780000000000001,-10.9],[34.55,14.95,-10.9],[33.38,15.73,-10.9],[32,16,-10.9],[30.62,15.73,-10.9],[29.45,14.95,-10.9],[28.67,13.780000000000001,-10.9],[28.4,12.4,-10.9],[28.67,11.02,-10.9],[29.45,9.850000000000001,-10.9],[30.62,9.07,-10.9],[32,8.8,-10.9],[33.38,9.07,-10.9],[34.55,9.850000000000001,-10.9],[35.33,11.02,-10.9]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a03a34',
      faces: [
        [[34,12.4,-10.98],[33.73,13.4,-10.98],[33,14.13,-10.98],[32,14.4,-10.98],[31,14.13,-10.98],[30.27,13.4,-10.98],[30,12.4,-10.98],[30.27,11.4,-10.98],[31,10.67,-10.98],[32,10.4,-10.98],[33,10.67,-10.98],[33.73,11.4,-10.98]]
      ]
    },
    { t: 'box', at: [32,3.5,-10.9], size: [4.4,4.6,0.14], color: '3b6aa8', slot: 'wall', deg: 0 },
    { t: 'turned', at: [12,11], layers: [[0,3.6],[16,3.6],[16.6,0.3]], color: 'e6e6e0', slot: 'wall', n: 18 },
    {
      t: 'wall',
      path: [[15.4,11],[15.06,12.48],[14.12,13.66],[12.76,14.31],[11.24,14.31],[9.88,13.66],[8.94,12.48],[8.6,11],[8.94,9.52],[9.88,8.34],[11.24,7.69],[12.76,7.69],[14.12,8.34],[15.06,9.52],[15.4,11]],
      h: 1,
      thick: 0.12,
      y: 16.4,
      color: '9a9c9c'
    },
    { t: 'rods', lines: [[[15.8,0,9],[15.8,18,9],0.35],[[15.8,18,9],[21,18,9],0.35]], color: 'b9bbbb' }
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
