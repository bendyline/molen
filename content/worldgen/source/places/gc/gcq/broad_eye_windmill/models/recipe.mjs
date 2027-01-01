// Broad Eye Windmill: Broad Eye Windmill in Stafford: a tall tapering tower of weathered dark stone blocks with a column of windows, a moulded rim and a low slate cone, its sails long gone, with a small white shop front at its foot.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'broad_eye_windmill',
  title: 'Broad Eye Windmill',
  anchor: [-2.12284486,52.806803],
  heading: 0,
  description: 'Broad Eye Windmill in Stafford: a tall tapering tower of weathered dark stone blocks with a column of windows, a moulded rim and a low slate cone, its sails long gone, with a small white shop front at its foot.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '6b6553', trim: '8a8470', roof: '74787c', base: '5e5949', glass: '6f8494', door: '2f5a45' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [4.6,0.9,2.8,5.4,0] },
      h: 2.9,
      floors: 1,
      color: 'e6e4dc',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.25, color: '6b6d70' }
    }
  ],
  parts: [
    { t: 'prism', of: { circle: [0,-0.8,4.2,20] }, h: 16.4, inset: 1.35, slot: 'wall', top: '8a8470', rows: [] },
    { t: 'turned', at: [0,-0.8], layers: [[16.1,2.8],[16.4,3.3],[16.8,3.3],[17,3],[19.6,0.15]], color: '74787c' },
    { t: 'turned', at: [0,-0.8], layers: [[16.05,2.82],[16.45,3.32],[16.75,3.32]], color: '8a8470' },
    { t: 'finial', at: [0,-0.8], y: 19.5, kind: 'ball', h: 0.5, color: '55585c' },
    { t: 'box', at: [3.82,4.4,-0.8], size: [0.2,1.4,0.95], color: '8fa0ac', slot: 'glass' },
    { t: 'box', at: [3.8,4.220000000000001,-0.8], size: [0.3,0.18,1.25], color: '9a9480', slot: 'paint', near: 1 },
    { t: 'box', at: [3.56,7.6,-0.8], size: [0.2,1.4,0.95], color: '8fa0ac', slot: 'glass' },
    { t: 'box', at: [3.54,7.42,-0.8], size: [0.3,0.18,1.25], color: '9a9480', slot: 'paint', near: 1 },
    { t: 'box', at: [3.31,10.6,-0.8], size: [0.2,1.4,0.95], color: '8fa0ac', slot: 'glass' },
    { t: 'box', at: [3.29,10.42,-0.8], size: [0.3,0.18,1.25], color: '9a9480', slot: 'paint', near: 1 },
    { t: 'box', at: [3.08,13.4,-0.8], size: [0.2,1.4,0.95], color: '8fa0ac', slot: 'glass' },
    { t: 'box', at: [3.06,13.22,-0.8], size: [0.3,0.18,1.25], color: '9a9480', slot: 'paint', near: 1 },
    { t: 'window', edge: 1, u: 0.3, y: 0.9, w: 1.8, h: 1.5, lights: [3,2], color: '2f5a45' },
    { t: 'door', edge: 1, u: 0.78, w: 1, h: 2.2, color: '2f5a45' },
    { t: 'sign', edge: 1, u: 0.5, y: 2.5, h: 0.3, w: 5, text: 'BROAD EYE WINDMILL', color: 'f0efe8', board: '2f6a4c' },
    { t: 'door', at: [0,-5.1], deg: 180, w: 1.2, h: 2.3 }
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
