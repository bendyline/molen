// A.V. Grigoriev Art and History Museum: The Ponomaryov merchant house: a pink two-storey front with nine round-headed upper windows, a raised ornamental crest in the middle, three black iron canopies over the doors and a grey stone terrace with steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'a_v_grigoriev_art_and_history_museum',
  title: 'A.V. Grigoriev Art and History Museum',
  anchor: [46.57225689,56.34369431],
  heading: -80.538,
  description: 'The Ponomaryov merchant house: a pink two-storey front with nine round-headed upper windows, a raised ornamental crest in the middle, three black iron canopies over the doors and a grey stone terrace with steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-13.34,5.44],[-5.45,5.46],[-5.37,12],[13.24,11.91],[12.92,-11.19],[-13.39,-11]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'd9a89c', trim: 'eed9ce', roof: '6c4a40', base: '8c8a86', glass: '3a4650', door: '2a2422' },
  mat: { wall: 'stucco', roof: 'metal_painted', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 9.6,
      floors: [5,4.6],
      face: { style: 'blank' },
      faces: {
        "2": {
          style: 'arched',
          bay: 4,
          w: 1.15,
          h: 0.6,
          sillAt: 0.2,
          surround: 'arch',
          trim: 'f0dcd2',
          frame: 'f2ece4',
          glass: '3a4650',
          rows: {
            "0": { style: 'classical', bay: 2.45, w: 1, h: 0.45, sillAt: 0.32, surround: 'hood', trim: 'f0dcd2', frame: 'f2ece4' }
          }
        },
        "3": {
          style: 'arched',
          bay: 2.45,
          w: 1.15,
          h: 0.6,
          sillAt: 0.2,
          surround: 'arch',
          trim: 'f0dcd2',
          frame: 'f2ece4',
          glass: '3a4650',
          rows: {
            "0": { style: 'classical', bay: 2.45, w: 1, h: 0.45, sillAt: 0.32, surround: 'hood', trim: 'f0dcd2', frame: 'f2ece4' }
          }
        },
        "4": {
          style: 'arched',
          bay: 4,
          w: 1.15,
          h: 0.6,
          sillAt: 0.2,
          surround: 'arch',
          trim: 'f0dcd2',
          frame: 'f2ece4',
          glass: '3a4650',
          rows: {
            "0": { style: 'classical', bay: 2.45, w: 1, h: 0.45, sillAt: 0.32, surround: 'hood', trim: 'f0dcd2', frame: 'f2ece4' }
          }
        }
      },
      base: { h: 1.3, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      quoins: 'e6cbc0',
      roof: { type: 'hip', pitch: 17, over: 0.35, top: 1.8 }
    }
  ],
  parts: [
    { t: 'front', edge: 3, shape: 'tablet', w: 3, h: 2.3, thick: 0.35, finial: 'ball' },
    { t: 'box', at: [13.45,10.6,-0.5], size: [0.06,0.9,0.9], color: 'b78a80', deg: 0 },
    { t: 'box', at: [13.05,1.3,-6.7], size: [0.14,2.9,1.9], color: '2a2422', deg: 0 },
    { t: 'box', at: [14.05,4.35,-6.7], size: [2.1,0.14,3.2], color: '24242a', deg: 0 },
    { t: 'box', at: [14.95,4.1,-6.7], size: [0.12,0.28,3.2], color: '24242a', deg: 0 },
    { t: 'box', at: [14.1,4.5,-6.7], size: [1.3,0.2,2.2], color: '24242a', deg: 0 },
    { t: 'box', at: [14.9,1.3,-8.2], size: [0.1,3,0.1], color: '24242a', deg: 0 },
    { t: 'box', at: [14.9,1.3,-5.2], size: [0.1,3,0.1], color: '24242a', deg: 0 },
    { t: 'box', at: [13.05,1.3,-0.5], size: [0.14,2.9,1.9], color: '2a2422', deg: 0 },
    { t: 'box', at: [14.05,4.35,-0.5], size: [2.1,0.14,3.2], color: '24242a', deg: 0 },
    { t: 'box', at: [14.95,4.1,-0.5], size: [0.12,0.28,3.2], color: '24242a', deg: 0 },
    { t: 'box', at: [14.1,4.5,-0.5], size: [1.3,0.2,2.2], color: '24242a', deg: 0 },
    { t: 'box', at: [14.9,1.3,-2], size: [0.1,3,0.1], color: '24242a', deg: 0 },
    { t: 'box', at: [14.9,1.3,1], size: [0.1,3,0.1], color: '24242a', deg: 0 },
    { t: 'box', at: [13.05,1.3,6.4], size: [0.14,2.9,1.9], color: '2a2422', deg: 0 },
    { t: 'box', at: [14.05,4.35,6.4], size: [2.1,0.14,3.2], color: '24242a', deg: 0 },
    { t: 'box', at: [14.95,4.1,6.4], size: [0.12,0.28,3.2], color: '24242a', deg: 0 },
    { t: 'box', at: [14.1,4.5,6.4], size: [1.3,0.2,2.2], color: '24242a', deg: 0 },
    { t: 'box', at: [14.9,1.3,4.9], size: [0.1,3,0.1], color: '24242a', deg: 0 },
    { t: 'box', at: [14.9,1.3,7.9], size: [0.1,3,0.1], color: '24242a', deg: 0 },
    { t: 'box', at: [14.2,0,-0.5], size: [2.3,1.25,17.4], color: '8c8a86', deg: 0 },
    { t: 'box', at: [15.5,0,-6.7], size: [0.36,0.95,2.2], color: '77756f', deg: 0 },
    { t: 'box', at: [15.86,0,-6.7], size: [0.36,0.6499999999999999,2.2], color: '77756f', deg: 0 },
    { t: 'box', at: [16.22,0,-6.7], size: [0.36,0.35,2.2], color: '77756f', deg: 0 },
    { t: 'box', at: [15.5,0,6.4], size: [0.36,0.95,2.2], color: '77756f', deg: 0 },
    { t: 'box', at: [15.86,0,6.4], size: [0.36,0.6499999999999999,2.2], color: '77756f', deg: 0 },
    { t: 'box', at: [16.22,0,6.4], size: [0.36,0.35,2.2], color: '77756f', deg: 0 },
    { t: 'box', at: [15.3,2.05,-0.5], size: [0.07,0.07,9.5], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,-5], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,-4.4], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,-3.8], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,-3.2], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,-2.6], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,-2], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,-1.4000000000000004], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,-0.7999999999999998], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,-0.20000000000000018], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,0.39999999999999947], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,1], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,1.5999999999999996], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,2.1999999999999993], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,2.8], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,3.4000000000000004], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.3,1.25,4], size: [0.05,0.85,0.05], color: '24242a', deg: 0, near: 1 },
    { t: 'box', at: [15.4,1.5,-3.6], size: [0.1,0.9,1.6], color: 'd8b040', deg: 0, near: 1 }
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
