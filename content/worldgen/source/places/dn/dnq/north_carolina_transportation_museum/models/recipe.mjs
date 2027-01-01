// North Carolina Transportation Museum: The Back Shop of the Spencer Shops, now the North Carolina Transportation Museum: a brick locomotive workshop 182 m long with two rows of tall factory windows between piers. Its low gabled end carries the sign BE CAREFUL over six bays and two locomotive doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'north_carolina_transportation_museum',
  title: 'North Carolina Transportation Museum',
  anchor: [-80.43457925,35.6872189],
  heading: -32.64,
  description: 'The Back Shop of the Spencer Shops, now the North Carolina Transportation Museum: a brick locomotive workshop 182 m long with two rows of tall factory windows between piers. Its low gabled end carries the sign BE CAREFUL over six bays and two locomotive doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-90.8,-23.4],[-90.88,23.49],[91.36,23.58],[91.44,-23.31]]}], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: '9c5442', trim: 'c9b9a4', roof: '6d6a66', base: '85483a', glass: '34424a', door: '4a4238' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stucco', base: 'brick', door: 'wood_vertical' },
  masses: [
    {
      of: 'plan',
      y: 0.02,
      h: 12,
      floors: [6,6],
      face: {
        style: 'mill',
        n: 28,
        w: 3.1,
        lights: [4,6],
        head: 'flat',
        surround: 'lintel',
        frame: '3b3f3c',
        edge: 0.5,
        rows: {
          "0": {
            style: 'mill',
            n: 28,
            w: 3.1,
            h: 4.3,
            sillAt: 0.15,
            lights: [4,6],
            head: 'flat',
            surround: 'lintel',
            frame: '3b3f3c',
            edge: 0.5
          },
          "1": {
            style: 'mill',
            n: 28,
            w: 3.1,
            h: 3.5,
            sillAt: 0.1,
            lights: [4,5],
            head: 'flat',
            surround: 'lintel',
            frame: '3b3f3c',
            edge: 0.5
          }
        }
      },
      faces: {
        "0": {
          style: 'mill',
          n: 6,
          w: 3,
          lights: [4,6],
          head: 'flat',
          surround: 'lintel',
          frame: '3b3f3c',
          edge: 0.6,
          rows: {
            "0": {
              style: 'mill',
              n: 6,
              w: 3,
              h: 4.3,
              sillAt: 0.15,
              lights: [4,6],
              head: 'flat',
              surround: 'lintel',
              frame: '3b3f3c',
              edge: 0.6,
              skip: [2,4]
            },
            "1": {
              style: 'mill',
              n: 6,
              w: 2.9,
              h: 3.5,
              sillAt: 0.1,
              lights: [4,5],
              head: 'flat',
              surround: 'lintel',
              frame: '3b3f3c',
              edge: 0.6
            }
          }
        },
        "2": {
          style: 'mill',
          n: 6,
          w: 3,
          lights: [4,6],
          head: 'flat',
          surround: 'lintel',
          frame: '3b3f3c',
          edge: 0.6,
          rows: {
            "0": {
              style: 'mill',
              n: 6,
              w: 3,
              h: 4.3,
              sillAt: 0.15,
              lights: [4,6],
              head: 'flat',
              surround: 'lintel',
              frame: '3b3f3c',
              edge: 0.6,
              skip: [2,4]
            },
            "1": {
              style: 'mill',
              n: 6,
              w: 2.9,
              h: 3.5,
              sillAt: 0.1,
              lights: [4,5],
              head: 'flat',
              surround: 'lintel',
              frame: '3b3f3c',
              edge: 0.6
            }
          }
        }
      },
      base: { h: 0.7, out: 0.1 },
      cornice: 'corbel',
      corniceColor: '7f4334',
      pilasters: { bay: 6.5, w: 0.9, d: 0.22, color: '9c5442', edges: [1,3], caps: false },
      roof: { type: 'gable', pitch: 7.8, dir: 0, over: 0.2, verge: 'none', gableColor: '9c5442' }
    },
    {
      of: { rect: [0,0.10000000000000009,168,13.2,0] },
      y: 13.6,
      h: 2.5,
      floors: 1,
      face: { style: 'ribbon', h: 0.6 },
      color: '8a857c',
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 9, dir: 0, over: 0.5, gableColor: '8a857c' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 2,
      w: 46.9,
      h: 5.1,
      thick: 0.7,
      shape: [[0,1],[0.03,1],[0.965,0.36],[0.965,0.42],[1,0.42],[1,0]]
    },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      w: 46.9,
      h: 5.1,
      thick: 0.7,
      shape: [[0,1],[0.03,1],[0.965,0.36],[0.965,0.42],[1,0.42],[1,0]]
    },
    { t: 'box', at: [91.52,0.6,15.763333333333334], size: [0.3,11.2,1], color: '9c5442', deg: 0 },
    { t: 'box', at: [91.52,0.6,7.946666666666666], size: [0.3,11.2,1], color: '9c5442', deg: 0 },
    { t: 'box', at: [91.52,0.6,0.13], size: [0.3,11.2,1], color: '9c5442', deg: 0 },
    { t: 'box', at: [91.52,0.6,-7.6866666666666665], size: [0.3,11.2,1], color: '9c5442', deg: 0 },
    { t: 'box', at: [91.52,0.6,-15.503333333333332], size: [0.3,11.2,1], color: '9c5442', deg: 0 },
    { t: 'box', at: [91.52,0.6,23.05], size: [0.3,13.5,1.15], color: '9c5442', deg: 0 },
    { t: 'box', at: [91.52,0.6,-22.85], size: [0.3,13.5,1.15], color: '9c5442', deg: 0 },
    { t: 'box', at: [91.17,17,0.13], size: [0.9,0.85,1.5], color: '7f4334', deg: 0 },
    { t: 'box', at: [91.32000000000001,14.1,23.05], size: [1.1,0.3,1.5], color: 'a39484', deg: 0 },
    { t: 'box', at: [91.32000000000001,14.1,-22.85], size: [1.1,0.3,1.5], color: 'a39484', deg: 0 },
    {
      t: 'rods',
      color: 'a39484',
      lines: [[[91.12,14.15,22.4],[91.12,17.15,0.9],0.16],[[91.12,14.15,-22.1],[91.12,17.15,-0.6],0.16]]
    },
    { t: 'box', at: [-90.96,0.6,15.763333333333334], size: [0.3,11.2,1], color: '9c5442', deg: 0 },
    { t: 'box', at: [-90.96,0.6,7.946666666666666], size: [0.3,11.2,1], color: '9c5442', deg: 0 },
    { t: 'box', at: [-90.96,0.6,0.13], size: [0.3,11.2,1], color: '9c5442', deg: 0 },
    { t: 'box', at: [-90.96,0.6,-7.6866666666666665], size: [0.3,11.2,1], color: '9c5442', deg: 0 },
    { t: 'box', at: [-90.96,0.6,-15.503333333333332], size: [0.3,11.2,1], color: '9c5442', deg: 0 },
    { t: 'box', at: [-90.96,0.6,23.05], size: [0.3,13.5,1.15], color: '9c5442', deg: 0 },
    { t: 'box', at: [-90.96,0.6,-22.85], size: [0.3,13.5,1.15], color: '9c5442', deg: 0 },
    { t: 'box', at: [-90.61,17,0.13], size: [0.9,0.85,1.5], color: '7f4334', deg: 0 },
    { t: 'box', at: [-90.76,14.1,23.05], size: [1.1,0.3,1.5], color: 'a39484', deg: 0 },
    { t: 'box', at: [-90.76,14.1,-22.85], size: [1.1,0.3,1.5], color: 'a39484', deg: 0 },
    {
      t: 'rods',
      color: 'a39484',
      lines: [[[-90.56,14.15,22.4],[-90.56,17.15,0.9],0.16],[[-90.56,14.15,-22.1],[-90.56,17.15,-0.6],0.16]]
    },
    {
      t: 'sheet',
      color: 'eceae2',
      slot: 'trim',
      faces: [
        [[91.84,12.75,6.5],[91.84,14.75,6.5],[91.84,15.6,4.4],[91.84,15.6,-4.4],[91.84,14.75,-6.5],[91.84,12.75,-6.5]]
      ]
    },
    {
      t: 'sheet',
      color: '33332f',
      slot: 'trim',
      faces: [
        [[91.92,12.97,6.28],[91.92,14.662,6.28],[91.92,15.379999999999999,4.4],[91.92,15.379999999999999,-4.4],[91.92,14.662,-6.28],[91.92,12.97,-6.28]]
      ]
    },
    { t: 'sign', at: [92.08,0], deg: -90, y: 13.3, h: 1.4, w: 10.6, weight: 0.17, text: 'BE CAREFUL', color: 'f3f1ea' },
    { t: 'box', at: [91.52,0,4.038333333333334], size: [0.24,5.2,3.9], color: '4a4238', deg: 0, slot: 'door' },
    { t: 'box', at: [91.66,2.6,3.088333333333334], size: [0.1,2.2,1.7], color: '39434a', deg: 0, slot: 'glass' },
    { t: 'box', at: [91.66,2.6,4.988333333333334], size: [0.1,2.2,1.7], color: '39434a', deg: 0, slot: 'glass' },
    { t: 'box', at: [91.68,0.15,3.0683333333333342], size: [0.08,2.2,1.75], color: '5a5145', deg: 0, near: 1 },
    { t: 'box', at: [91.68,0.15,5.008333333333334], size: [0.08,2.2,1.75], color: '5a5145', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '332d26',
      lines: [
        [[91.75,0.25,3.888333333333334],[91.75,2.25,2.238333333333334],0.07],
        [[91.75,2.25,3.888333333333334],[91.75,0.25,2.238333333333334],0.07],
        [[91.75,0.25,4.188333333333334],[91.75,2.25,5.838333333333334],0.07],
        [[91.75,2.25,4.188333333333334],[91.75,0.25,5.838333333333334],0.07]
      ],
      near: 2
    },
    { t: 'box', at: [91.58,5.2,4.038333333333334], size: [0.3,0.45,4.5], color: '7f4334', deg: 0 },
    { t: 'box', at: [91.52,0,-11.594999999999999], size: [0.24,5.2,3.9], color: '4a4238', deg: 0, slot: 'door' },
    { t: 'box', at: [91.66,2.6,-12.544999999999998], size: [0.1,2.2,1.7], color: '39434a', deg: 0, slot: 'glass' },
    { t: 'box', at: [91.66,2.6,-10.645], size: [0.1,2.2,1.7], color: '39434a', deg: 0, slot: 'glass' },
    { t: 'box', at: [91.68,0.15,-12.565], size: [0.08,2.2,1.75], color: '5a5145', deg: 0, near: 1 },
    { t: 'box', at: [91.68,0.15,-10.624999999999998], size: [0.08,2.2,1.75], color: '5a5145', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '332d26',
      lines: [
        [[91.75,0.25,-11.745],[91.75,2.25,-13.395],0.07],
        [[91.75,2.25,-11.745],[91.75,0.25,-13.395],0.07],
        [[91.75,0.25,-11.444999999999999],[91.75,2.25,-9.794999999999998],0.07],
        [[91.75,2.25,-11.444999999999999],[91.75,0.25,-9.794999999999998],0.07]
      ],
      near: 2
    },
    { t: 'box', at: [91.58,5.2,-11.594999999999999], size: [0.3,0.45,4.5], color: '7f4334', deg: 0 },
    { t: 'box', at: [-90.96,0,-3.8583333333333343], size: [0.24,5.2,3.9], color: '4a4238', deg: 0, slot: 'door' },
    { t: 'box', at: [-91.1,2.6,-4.8083333333333345], size: [0.1,2.2,1.7], color: '39434a', deg: 0, slot: 'glass' },
    { t: 'box', at: [-91.1,2.6,-2.908333333333334], size: [0.1,2.2,1.7], color: '39434a', deg: 0, slot: 'glass' },
    { t: 'box', at: [-91.12,0.15,-4.828333333333334], size: [0.08,2.2,1.75], color: '5a5145', deg: 0, near: 1 },
    { t: 'box', at: [-91.12,0.15,-2.8883333333333345], size: [0.08,2.2,1.75], color: '5a5145', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '332d26',
      lines: [
        [[-91.19,0.25,-4.008333333333335],[-91.19,2.25,-5.658333333333334],0.07],
        [[-91.19,2.25,-4.008333333333335],[-91.19,0.25,-5.658333333333334],0.07],
        [[-91.19,0.25,-3.7083333333333344],[-91.19,2.25,-2.0583333333333345],0.07],
        [[-91.19,2.25,-3.7083333333333344],[-91.19,0.25,-2.0583333333333345],0.07]
      ],
      near: 2
    },
    { t: 'box', at: [-91.02,5.2,-3.8583333333333343], size: [0.3,0.45,4.5], color: '7f4334', deg: 0 },
    { t: 'box', at: [-90.96,0,-11.674999999999999], size: [0.24,5.2,3.9], color: '4a4238', deg: 0, slot: 'door' },
    { t: 'box', at: [-91.1,2.6,-12.624999999999998], size: [0.1,2.2,1.7], color: '39434a', deg: 0, slot: 'glass' },
    { t: 'box', at: [-91.1,2.6,-10.725], size: [0.1,2.2,1.7], color: '39434a', deg: 0, slot: 'glass' },
    { t: 'box', at: [-91.12,0.15,-12.645], size: [0.08,2.2,1.75], color: '5a5145', deg: 0, near: 1 },
    { t: 'box', at: [-91.12,0.15,-10.704999999999998], size: [0.08,2.2,1.75], color: '5a5145', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '332d26',
      lines: [
        [[-91.19,0.25,-11.825],[-91.19,2.25,-13.475],0.07],
        [[-91.19,2.25,-11.825],[-91.19,0.25,-13.475],0.07],
        [[-91.19,0.25,-11.524999999999999],[-91.19,2.25,-9.874999999999998],0.07],
        [[-91.19,2.25,-11.524999999999999],[-91.19,0.25,-9.874999999999998],0.07]
      ],
      near: 2
    },
    { t: 'box', at: [-91.02,5.2,-11.674999999999999], size: [0.3,0.45,4.5], color: '7f4334', deg: 0 }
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
