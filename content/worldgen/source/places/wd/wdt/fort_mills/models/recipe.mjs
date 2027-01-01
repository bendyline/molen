// Fort Mills: Battery Smith of Fort Mills on Corregidor: an open round concrete gun platform with a low kerb, carrying a long twelve inch coast gun on a heavy pivot carriage.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_mills',
  title: 'Fort Mills',
  anchor: [120.5661381,14.3830279],
  heading: 13,
  description: 'Battery Smith of Fort Mills on Corregidor: an open round concrete gun platform with a low kerb, carrying a long twelve inch coast gun on a heavy pivot carriage.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a9a393', base: '969080', trim: 'a9a393', roof: '969080' },
  mat: { wall: 'concrete_plain', base: 'concrete_plain' },
  masses: [{"of":{"circle":[0,0,13.6,20,0]},"h":0.55,"slot":"base","face":"blank","roof":{"type":"flat"}}],
  parts: [
    { t: 'box', at: [-12.12,0.2,-4.41], size: [4,1.1,0.9], color: '969080', deg: 290 },
    { t: 'box', at: [-10.23,0.2,-7.85], size: [4,1.1,0.9], color: '969080', deg: 307.5 },
    { t: 'box', at: [-7.4,0.2,-10.57], size: [4,1.1,0.9], color: '969080', deg: 325 },
    { t: 'box', at: [-3.88,0.2,-12.3], size: [4,1.1,0.9], color: '969080', deg: 342.5 },
    { t: 'box', at: [0,0.2,-12.9], size: [4,1.1,0.9], color: '969080', deg: 0 },
    { t: 'box', at: [3.88,0.2,-12.3], size: [4,1.1,0.9], color: '969080', deg: 17.5 },
    { t: 'box', at: [7.4,0.2,-10.57], size: [4,1.1,0.9], color: '969080', deg: 35 },
    { t: 'box', at: [10.23,0.2,-7.85], size: [4,1.1,0.9], color: '969080', deg: 52.5 },
    { t: 'box', at: [12.12,0.2,-4.41], size: [4,1.1,0.9], color: '969080', deg: 70 },
    { t: 'box', at: [12.89,0.2,-0.56], size: [4,1.1,0.9], color: '969080', deg: 87.5 },
    { t: 'box', at: [12.46,0.2,3.34], size: [4,1.1,0.9], color: '969080', deg: 105 },
    { t: 'box', at: [10.88,0.2,6.93], size: [4,1.1,0.9], color: '969080', deg: 122.5 },
    { t: 'box', at: [8.29,0.2,9.88], size: [4,1.1,0.9], color: '969080', deg: 140 },
    { t: 'box', at: [4.94,0.2,11.92], size: [4,1.1,0.9], color: '969080', deg: 157.5 },
    { t: 'box', at: [6.4,0.55,0], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [6.01,0.55,2.19], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [4.9,0.55,4.11], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [3.2,0.55,5.54], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [1.11,0.55,6.3], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [-1.11,0.55,6.3], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [-3.2,0.55,5.54], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [-4.9,0.55,4.11], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [-6.01,0.55,2.19], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [-6.4,0.55,0], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [-6.01,0.55,-2.19], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [-4.9,0.55,-4.11], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [-3.2,0.55,-5.54], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [-1.11,0.55,-6.3], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [1.11,0.55,-6.3], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [3.2,0.55,-5.54], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [4.9,0.55,-4.11], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'box', at: [6.01,0.55,-2.19], size: [0.3,0.3,0.3], color: '55544c', deg: 0, near: 2 },
    { t: 'turned', at: [0,0], color: '3e4238', slot: 'metal', layers: [[0.5,4.2],[1.1,4.2],[1.2,3.4],[1.9,3.2],[2,1.2]] },
    { t: 'box', at: [0.4,1.7,1.9], size: [6.4,2,0.6], color: '4a5044', deg: 0 },
    { t: 'box', at: [0.4,1.7,-1.9], size: [6.4,2,0.6], color: '4a5044', deg: 0 },
    { t: 'box', at: [0,3.4,0], size: [2,1.1,3.8], color: '4a5044', deg: 0 },
    { t: 'rods', color: '4a5044', lines: [[[3.4,3.4,0],[-0.6,4.4,0],0.95]] },
    { t: 'rods', color: '4a5044', lines: [[[-0.6,4.4,0],[-6.4,5.85,0],0.62]] },
    { t: 'rods', color: '4a5044', lines: [[[-6.4,5.85,0],[-10.6,6.9,0],0.42]] },
    { t: 'box', at: [2.2,0.9,0], size: [1.6,1.8,2.4], color: '3e4238', deg: 0 }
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
