// Adam Mickiewicz Museum, Istanbul: The house where Mickiewicz died: a three-storey yellow rendered Istanbul house with an arched doorway, arched and iron-barred ground windows, a projecting bay on brackets upstairs and white memorial plaques.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'adam_mickiewicz_museum_istanbul',
  title: 'Adam Mickiewicz Museum, Istanbul',
  anchor: [28.97705832,41.03901954],
  heading: 68.962,
  description: 'The house where Mickiewicz died: a three-storey yellow rendered Istanbul house with an arched doorway, arched and iron-barred ground windows, a projecting bay on brackets upstairs and white memorial plaques.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[7.17,5.98],[7.16,-6.57],[-6.8,-6.63],[-7.01,5.83]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e2cd90', trim: 'd8c4a0', roof: '9a5c46', base: 'a89478', glass: '39444a', door: '7a5034' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 10.4,
      floors: [3.9,3.3,3.2],
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.1,
        h: 0.62,
        sillAt: 0.18,
        lights: [2,3],
        surround: 'flat',
        frame: '7a5034',
        trim: 'd8c4a0',
        rows: { "0": 'blank' }
      },
      base: { h: 0.6, out: 0.06 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [7.25,0,1.6], size: [0.1,2.5,1.5], color: 'c8b084', deg: 0 },
    { t: 'rods', near: 0, color: 'c8b084', lines: [[[7.2,2.5,1.6],[7.3,2.5,1.6],0.75]] },
    { t: 'box', at: [7.28,0,1.6], size: [0.16,2.3,1.15], color: '5a3a26', deg: 0 },
    { t: 'rods', near: 0, color: '5a3a26', lines: [[[7.2,2.3,1.6],[7.36,2.3,1.6],0.575]] },
    { t: 'box', at: [7.24,0.9,4.4], size: [0.08,1.7,1.5], color: 'c8b084', deg: 0 },
    { t: 'rods', near: 0, color: 'c8b084', lines: [[[7.2,2.6,4.4],[7.28,2.6,4.4],0.75]] },
    { t: 'box', at: [7.2700000000000005,1.05,4.4], size: [0.14,1.5,1.15], deg: 0, slot: 'glass' },
    { t: 'rods', near: 0, color: '39444a', lines: [[[7.2,2.55,4.4],[7.34,2.55,4.4],0.575]] },
    { t: 'box', at: [7.42,0.9,4.050000000000001], size: [0.05,2.1,0.05], color: '222222', deg: 0, near: 1 },
    { t: 'box', at: [7.42,0.9,4.4], size: [0.05,2.1,0.05], color: '222222', deg: 0, near: 1 },
    { t: 'box', at: [7.42,0.9,4.75], size: [0.05,2.1,0.05], color: '222222', deg: 0, near: 1 },
    { t: 'box', at: [7.42,1.7,4.4], size: [0.05,0.05,1.2], color: '222222', deg: 0, near: 1 },
    { t: 'box', at: [7.24,0.9,-1.4], size: [0.08,1.7,1.5], color: 'c8b084', deg: 0 },
    { t: 'rods', near: 0, color: 'c8b084', lines: [[[7.2,2.6,-1.4],[7.28,2.6,-1.4],0.75]] },
    { t: 'box', at: [7.2700000000000005,1.05,-1.4], size: [0.14,1.5,1.15], deg: 0, slot: 'glass' },
    { t: 'rods', near: 0, color: '39444a', lines: [[[7.2,2.55,-1.4],[7.34,2.55,-1.4],0.575]] },
    { t: 'box', at: [7.42,0.9,-1.75], size: [0.05,2.1,0.05], color: '222222', deg: 0, near: 1 },
    { t: 'box', at: [7.42,0.9,-1.4], size: [0.05,2.1,0.05], color: '222222', deg: 0, near: 1 },
    { t: 'box', at: [7.42,0.9,-1.0499999999999998], size: [0.05,2.1,0.05], color: '222222', deg: 0, near: 1 },
    { t: 'box', at: [7.42,1.7,-1.4], size: [0.05,0.05,1.2], color: '222222', deg: 0, near: 1 },
    { t: 'box', at: [7.24,0.9,-4], size: [0.08,1.7,1.5], color: 'c8b084', deg: 0 },
    { t: 'rods', near: 0, color: 'c8b084', lines: [[[7.2,2.6,-4],[7.28,2.6,-4],0.75]] },
    { t: 'box', at: [7.2700000000000005,1.05,-4], size: [0.14,1.5,1.15], deg: 0, slot: 'glass' },
    { t: 'rods', near: 0, color: '39444a', lines: [[[7.2,2.55,-4],[7.34,2.55,-4],0.575]] },
    { t: 'box', at: [7.42,0.9,-4.35], size: [0.05,2.1,0.05], color: '222222', deg: 0, near: 1 },
    { t: 'box', at: [7.42,0.9,-4], size: [0.05,2.1,0.05], color: '222222', deg: 0, near: 1 },
    { t: 'box', at: [7.42,0.9,-3.65], size: [0.05,2.1,0.05], color: '222222', deg: 0, near: 1 },
    { t: 'box', at: [7.42,1.7,-4], size: [0.05,0.05,1.2], color: '222222', deg: 0, near: 1 },
    { t: 'box', at: [7.9,4.2,-3], size: [1.4,6.1,4.6], color: 'e2cd90', deg: 0 },
    { t: 'box', at: [7.95,4.05,-3], size: [1.6,0.2,4.9], color: 'd8c4a0', deg: 0 },
    { t: 'box', at: [7.95,7.2,-3], size: [1.6,0.15,4.8], color: 'd8c4a0', deg: 0 },
    { t: 'box', at: [7.95,10.3,-3], size: [1.7,0.25,5], color: 'd8c4a0', deg: 0 },
    { t: 'box', at: [8.63,4.9,-4.2], size: [0.08,1.9,1.15], color: '7a5034', deg: 0 },
    { t: 'box', at: [8.69,5,-4.2], size: [0.04,1.7,0.95], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.63,7.9,-4.2], size: [0.08,1.9,1.15], color: '7a5034', deg: 0 },
    { t: 'box', at: [8.69,8,-4.2], size: [0.04,1.7,0.95], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.63,4.9,-1.8], size: [0.08,1.9,1.15], color: '7a5034', deg: 0 },
    { t: 'box', at: [8.69,5,-1.8], size: [0.04,1.7,0.95], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.63,7.9,-1.8], size: [0.08,1.9,1.15], color: '7a5034', deg: 0 },
    { t: 'box', at: [8.69,8,-1.8], size: [0.04,1.7,0.95], deg: 0, slot: 'glass' },
    { t: 'box', at: [7.55,3.4,-5], size: [0.7,0.7,0.25], color: 'a89478', deg: 0 },
    { t: 'box', at: [7.55,3.4,-3], size: [0.7,0.7,0.25], color: 'a89478', deg: 0 },
    { t: 'box', at: [7.55,3.4,-1], size: [0.7,0.7,0.25], color: 'a89478', deg: 0 },
    { t: 'box', at: [7.27,4.9,1.6], size: [0.1,0.9,1.4], color: 'f2f0e8', deg: 0 },
    { t: 'box', at: [7.27,3.2,-0.15], size: [0.1,0.8,1], color: 'f2f0e8', deg: 0 }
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
