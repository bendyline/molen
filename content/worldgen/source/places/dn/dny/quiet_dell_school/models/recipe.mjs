// Quiet Dell School: The one-storey Quiet Dell School near Clarksburg: tan brick with a white central doorway under a broken pediment, groups of three tall windows on either side, small end doors, a white cornice and a flat roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'quiet_dell_school',
  title: 'Quiet Dell School',
  anchor: [-80.3,39.2239],
  heading: 0,
  description: 'The one-storey Quiet Dell School near Clarksburg: tan brick with a white central doorway under a broken pediment, groups of three tall windows on either side, small end doors, a white cornice and a flat roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a9764c', trim: 'e9e6da', roof: '4d4f50', base: '8a5a40', glass: '343d42', door: 'e9e6da' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { rect: [0,0,28,11,0] },
      h: 5.1,
      floors: 1,
      face: { bay: 3.4, w: 1.5, h: 0.5, lights: [2,3], surround: 'flat', frame: 'e9e6da' },
      faces: { "0": 'blank' },
      base: { h: 0.5, out: 0.06 },
      cornice: 'band',
      corniceColor: 'e9e6da',
      roof: { type: 'flat', parapet: 0.35, coping: '3f4142' }
    }
  ],
  parts: [
    { t: 'bands', ys: [4.45], h: 0.6, out: 0.12, color: 'e9e6da' },
    { t: 'box', at: [0,4.55,5.65], size: [5,0.4,0.05], color: 'b7a36a' },
    { t: 'box', at: [0,1,5.58], size: [3,2.9,0.14], color: 'e9e6da' },
    { t: 'door', at: [0,5.68], y: 1, w: 2, h: 2.7, color: 'e9e6da', steps: 5 },
    {
      t: 'sheet',
      faces: [
        [[-1.65,3.9,5.7],[-0.35,4.65,5.7],[-1.65,4.05,5.7]],
        [[1.65,3.9,5.7],[1.65,4.05,5.7],[0.35,4.65,5.7]],
        [[-1.65,3.9,5.7],[1.65,3.9,5.7],[0,4.2,5.7]]
      ],
      color: 'e9e6da'
    },
    { t: 'window', at: [-9,5.53], y: 1.45, w: 1.65, h: 2.6, head: 'flat', lights: [2,3], frame: 'e9e6da' },
    { t: 'box', at: [-9,3.05,5.66], size: [1.55,1,0.05], color: 'b9842f' },
    { t: 'window', at: [-9,5.53], y: 0.15, w: 1.3, h: 0.55, head: 'flat', lights: [3,1] },
    { t: 'window', at: [-6.95,5.53], y: 1.45, w: 1.65, h: 2.6, head: 'flat', lights: [2,3], frame: 'e9e6da' },
    { t: 'box', at: [-6.95,3.05,5.66], size: [1.55,1,0.05], color: 'b9842f' },
    { t: 'window', at: [-6.95,5.53], y: 0.15, w: 1.3, h: 0.55, head: 'flat', lights: [3,1] },
    { t: 'window', at: [-4.9,5.53], y: 1.45, w: 1.65, h: 2.6, head: 'flat', lights: [2,3], frame: 'e9e6da' },
    { t: 'box', at: [-4.9,3.05,5.66], size: [1.55,1,0.05], color: 'b9842f' },
    { t: 'window', at: [-4.9,5.53], y: 0.15, w: 1.3, h: 0.55, head: 'flat', lights: [3,1] },
    { t: 'window', at: [4.9,5.53], y: 1.45, w: 1.65, h: 2.6, head: 'flat', lights: [2,3], frame: 'e9e6da' },
    { t: 'box', at: [4.9,3.05,5.66], size: [1.55,1,0.05], color: 'b9842f' },
    { t: 'window', at: [4.9,5.53], y: 0.15, w: 1.3, h: 0.55, head: 'flat', lights: [3,1] },
    { t: 'window', at: [6.95,5.53], y: 1.45, w: 1.65, h: 2.6, head: 'flat', lights: [2,3], frame: 'e9e6da' },
    { t: 'box', at: [6.95,3.05,5.66], size: [1.55,1,0.05], color: 'b9842f' },
    { t: 'window', at: [6.95,5.53], y: 0.15, w: 1.3, h: 0.55, head: 'flat', lights: [3,1] },
    { t: 'window', at: [9,5.53], y: 1.45, w: 1.65, h: 2.6, head: 'flat', lights: [2,3], frame: 'e9e6da' },
    { t: 'box', at: [9,3.05,5.66], size: [1.55,1,0.05], color: 'b9842f' },
    { t: 'window', at: [9,5.53], y: 0.15, w: 1.3, h: 0.55, head: 'flat', lights: [3,1] },
    { t: 'door', at: [-11.5,5.53], y: 1, w: 1.2, h: 2.6, color: 'e9e6da', steps: 4 },
    { t: 'box', at: [-11.5,3.7,5.85], size: [1.9,0.14,0.75], color: '55585a' },
    { t: 'door', at: [11.5,5.53], y: 1, w: 1.2, h: 2.6, color: 'e9e6da', steps: 4 },
    { t: 'box', at: [11.5,3.7,5.85], size: [1.9,0.14,0.75], color: '55585a' },
    { t: 'window', at: [-13.3,5.53], y: 2.1, w: 0.7, h: 2, head: 'flat', frame: 'e9e6da' },
    { t: 'window', at: [13.3,5.53], y: 2.1, w: 0.7, h: 2, head: 'flat', frame: 'e9e6da' }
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
