// Mikhail Bulgakov Museum: The house on Andriivskyi Descent where Bulgakov lived, now his museum: two yellow storeys on a basement with white window surrounds, shaped white parapets, a green metal roof, green drain pipes and a balcony at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mikhail_bulgakov_museum',
  title: 'Mikhail Bulgakov Museum',
  anchor: [30.51482678,50.4606979],
  heading: -35.538,
  description: 'The house on Andriivskyi Descent where Bulgakov lived, now his museum: two yellow storeys on a basement with white window surrounds, shaped white parapets, a green metal roof, green drain pipes and a balcony at one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-9.28,6.78],[7.9,6.91],[9.83,-6.89],[-8.24,-5.79]]}], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'deae5c', trim: 'f4efe2', roof: '4e8a70', base: 'c58f45', glass: '2f3a42', door: '6a3a24' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', base: 'stucco' },
  ground: false,
  masses: [
    {
      of: 'plan',
      h: 9.6,
      floors: [1.7,3.9,3.9],
      face: {
        style: 'classical',
        bay: 1.95,
        w: 0.95,
        h: 0.66,
        surround: 'arch',
        head: 'segment',
        trim: 'f4efe2',
        frame: '2f6a4a',
        rows: { "0": { w: 0.9, h: 0.5, surround: 'flat', head: 'flat' }, "2": { head: 'flat', surround: 'pediment' } }
      },
      faces: { "1": 'blank' },
      base: { h: 1.7, out: 0.14, color: 'c58f45' },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'f4efe2',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    }
  ],
  parts: [
    { t: 'front', edge: 2, u: 0.1, shape: 'baroque', w: 4.2, h: 1.9, thick: 0.4 },
    {
      t: 'front',
      edge: 2,
      u: 0.69,
      shape: 'raised',
      w: 6,
      h: 2.3,
      thick: 0.4,
      holes: [{"x":0,"y":0.35,"w":0.9,"h":1.3,"head":"round"}]
    },
    { t: 'balcony', edge: 2, u: 0.91, w: 2.8, depth: 1, y: 5.6 },
    { t: 'door', edge: 2, u: 0.91, w: 1.4, h: 3.1, y: 0.4, surround: 'flat', color: '6a3a24', steps: 2 },
    { t: 'relief', edge: 2, u: 0.91, y: 5.7, w: 1.1, h: 2.6, d: 0.1, color: '5a3424' },
    { t: 'relief', near: 1, edge: 2, u: 0.02, y: 0.2, w: 0.16, h: 9.1, d: 0.3, color: '2f7a55' },
    { t: 'relief', near: 1, edge: 2, u: 0.37, y: 0.2, w: 0.16, h: 9.1, d: 0.3, color: '2f7a55' },
    { t: 'relief', near: 1, edge: 2, u: 0.84, y: 0.2, w: 0.16, h: 9.1, d: 0.3, color: '2f7a55' },
    { t: 'chimneys', at: [[-4,-1,13.2,0.8,0.6],[4.5,0,13.2,0.8,0.6]] }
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
