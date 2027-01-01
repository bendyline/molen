// Kunstmuseen Krefeld: The Kaiser Wilhelm Museum, the main house of the Kunstmuseen Krefeld: a sandstone palace with a dark ground storey, round arched windows, a central front of three tall arched windows between columns, two small gabled pavilions, a balustrade and a green bronze group on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kunstmuseen_krefeld',
  title: 'Kunstmuseen Krefeld',
  anchor: [6.55926619,51.3302469],
  heading: 74.055,
  description: 'The Kaiser Wilhelm Museum, the main house of the Kunstmuseen Krefeld: a sandstone palace with a dark ground storey, round arched windows, a central front of three tall arched windows between columns, two small gabled pavilions, a balustrade and a green bronze group on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-7.6,21.44],[-7.68,21.03],[-7.27,20.95],[-7.33,17.05],[-7.73,17.13],[-7.91,6.22],[9.56,6.16],[9.87,21.39],[16.08,21.41],[15.98,21.77],[23.76,21.67],[23.65,15.23],[23.06,15.26],[22.94,0.09],[20.04,0.04],[20.14,-13.9],[19.79,-14],[19.86,-20.39],[10.12,-20.26],[10.18,-21.79],[-9.47,-21.59],[-9.53,-20.05],[-19.27,-19.93],[-19.24,-4.4],[-19.06,-4.34],[-18.91,0.55],[-23.16,0.5],[-23.04,8.88],[-21.67,8.88],[-21.6,21.51]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 19,
  tone: { wall: '9b9176', trim: 'b3aa90', roof: '66625c', base: '55534c', glass: '35424c', door: '2e3234' },
  mat: { wall: 'stone_sandstone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 16,
      floors: [3.4,6,6.6],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.5,
        h: 0.58,
        lights: [2,3],
        frame: '4a4f52',
        surround: 'arch',
        trim: 'b3aa90',
        rows: { "0": { style: 'classical', bay: 4.2, w: 1.6, h: 0.6, frame: '3c4042', surround: 'none' } }
      },
      faces: {
        "17": {
          style: 'arched',
          bay: 4.2,
          w: 1.5,
          h: 0.58,
          lights: [2,3],
          frame: '4a4f52',
          surround: 'arch',
          trim: 'b3aa90',
          rows: { "0": { style: 'classical', bay: 4.2, w: 1.6, h: 0.6 }, "2": 'blank' }
        },
        "21": {
          style: 'arched',
          bay: 4.2,
          w: 1.5,
          h: 0.58,
          lights: [2,3],
          frame: '4a4f52',
          surround: 'arch',
          trim: 'b3aa90',
          rows: { "0": { style: 'classical', bay: 4.2, w: 1.6, h: 0.6 }, "2": 'blank' }
        }
      },
      base: { h: 3.4, out: 0.12, color: '55534c' },
      courses: [1,2],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 1.3, coping: true }
    },
    {
      of: { rect: [0.1,-20.6,11.8,3.2,0] },
      y: 0.02,
      h: 16.4,
      floors: [3.4,6,6.6],
      face: {
        style: 'arched',
        bay: 3.7,
        n: 3,
        w: 2.3,
        h: 0.82,
        sillAt: 0.1,
        lights: [3,5],
        frame: '3c4042',
        surround: 'arch',
        trim: 'b3aa90',
        rows: { "0": { style: 'curtain', bay: 3.7, h: 0.9 } }
      },
      faces: { "0": 'blank', "1": 'blank', "3": 'blank' },
      base: false,
      courses: [1,2],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 1.3, coping: true }
    },
    {
      of: { rect: [-7.75,-20.55,3.9,3,0] },
      y: 0.02,
      h: 16.7,
      floors: [3.4,6,6.6],
      face: {
        style: 'classical',
        n: 1,
        w: 1.5,
        h: 0.52,
        sillAt: 0.22,
        surround: 'pediment',
        trim: 'b3aa90',
        frame: '3c4042',
        rows: { "1": { style: 'arched', n: 1, w: 1.6, h: 0.6, surround: 'arch' } }
      },
      faces: { "0": 'blank', "1": 'blank', "3": 'blank' },
      base: { h: 3.4, out: 0.1, color: '55534c' },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.3, coping: true }
    },
    {
      of: { rect: [7.95,-20.55,3.9,3,0] },
      y: 0.02,
      h: 16.7,
      floors: [3.4,6,6.6],
      face: {
        style: 'classical',
        n: 1,
        w: 1.5,
        h: 0.52,
        sillAt: 0.22,
        surround: 'pediment',
        trim: 'b3aa90',
        frame: '3c4042',
        rows: { "1": { style: 'arched', n: 1, w: 1.6, h: 0.6, surround: 'arch' } }
      },
      faces: { "0": 'blank', "1": 'blank', "3": 'blank' },
      base: { h: 3.4, out: 0.1, color: '55534c' },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.3, coping: true }
    }
  ],
  parts: [
    { t: 'column', near: 1, at: [-5.5,-22.45], y: 10, h: 5.8, r: 0.34, order: 'corinthian', color: 'b9b097' },
    { t: 'column', near: 1, at: [-1.75,-22.45], y: 10, h: 5.8, r: 0.34, order: 'corinthian', color: 'b9b097' },
    { t: 'column', near: 1, at: [1.95,-22.45], y: 10, h: 5.8, r: 0.34, order: 'corinthian', color: 'b9b097' },
    { t: 'column', near: 1, at: [5.7,-22.45], y: 10, h: 5.8, r: 0.34, order: 'corinthian', color: 'b9b097' },
    { t: 'balcony', mass: 1, edge: 2, w: 11.4, depth: 0.5, y: 9.5, color: 'b3aa90' },
    {
      t: 'sheet',
      near: 1,
      color: 'a69c82',
      faces: [
        [[-5.75,18,-22.05],[-9.75,18,-22.05],[-7.75,19.8,-22.05]],
        [[-9.75,18,-21.6],[-5.75,18,-21.6],[-7.75,19.8,-21.6]],
        [[-5.75,18,-22.05],[-7.75,19.8,-22.05],[-7.75,19.8,-21.6],[-5.75,18,-21.6]],
        [[-7.75,19.8,-22.05],[-9.75,18,-22.05],[-9.75,18,-21.6],[-7.75,19.8,-21.6]]
      ]
    },
    { t: 'finial', at: [-7.75,-21.8], y: 19.7, h: 2, kind: 'spire', color: '6b7a70' },
    {
      t: 'sheet',
      near: 1,
      color: 'a69c82',
      faces: [
        [[9.95,18,-22.05],[5.95,18,-22.05],[7.95,19.8,-22.05]],
        [[5.95,18,-21.6],[9.95,18,-21.6],[7.95,19.8,-21.6]],
        [[9.95,18,-22.05],[7.95,19.8,-22.05],[7.95,19.8,-21.6],[9.95,18,-21.6]],
        [[7.95,19.8,-22.05],[5.95,18,-22.05],[5.95,18,-21.6],[7.95,19.8,-21.6]]
      ]
    },
    { t: 'finial', at: [7.95,-21.8], y: 19.7, h: 2, kind: 'spire', color: '6b7a70' },
    { t: 'box', near: 1, at: [0.1,17.6,-21.3], size: [5,1.6,1.8], color: 'aba288' },
    {
      t: 'statue',
      kind: 'angel',
      at: [0.1,-21.3],
      y: 19.2,
      h: 3.2,
      wings: true,
      arms: ["raise","out"],
      hold: [null,"staff"],
      pedestal: [1.4,0.3],
      color: '5f8474',
      base: 'aba288'
    },
    { t: 'statue', kind: 'lion', pose: 'sit', at: [-1.7,-21.5], y: 19.2, h: 1.5, pedestal: [0,0], color: '5f8474' },
    { t: 'statue', kind: 'lion', pose: 'sit', at: [1.9,-21.5], y: 19.2, h: 1.5, pedestal: [0,0], color: '5f8474' },
    { t: 'sign', mass: 1, edge: 2, text: 'KAISER WILHELM MUSEUM', h: 0.55, y: 15.3, w: 10, color: '4f4a3e' },
    { t: 'box', near: 2, at: [0.1,3.5,-22.45], size: [3,1.1,0.1], color: '6a4f8a' },
    { t: 'box', near: 2, at: [3.8,3.5,-22.45], size: [3,1.1,0.1], color: 'e2e0da' }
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
