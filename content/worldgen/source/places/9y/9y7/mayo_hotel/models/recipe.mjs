// Mayo Hotel: The Mayo Hotel in Tulsa: an eighteen-storey U-shaped tower with a three-storey pale base of tall columns and arches, a dark red brick shaft with regular windows, three pale terracotta top storeys under a deep cornice and the MAYO sign on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mayo_hotel',
  title: 'Mayo Hotel',
  anchor: [-95.992242,36.15105856],
  heading: 67.479,
  description: 'The Mayo Hotel in Tulsa: an eighteen-storey U-shaped tower with a three-storey pale base of tall columns and arches, a dark red brick shaft with regular windows, three pale terracotta top storeys under a deep cornice and the MAYO sign on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 7,
  tone: { wall: '8f5a4e', trim: 'ddd7c8', roof: '6e6a64', base: 'c9c3b4', glass: '313c45', door: '2c2a26' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[22.6,21.5],[22.3,-22.4],[-22.8,-21.9],[-22.7,-5.7],[6.2,-5.7],[6.4,4],[-23.1,4],[-22.9,21.9]] },
      h: 14.5,
      floors: [7.5,3.5,3.5],
      color: 'ddd7c8',
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.7,
        h: 0.66,
        lights: [2,2],
        surround: 'flat',
        trim: 'cbc4b2',
        frame: '55544e',
        rows: { "0": { style: 'arched', bay: 4.4, w: 2.8, h: 0.84, surround: 'arch', trim: 'c2bba8' } }
      },
      base: { h: 0.9, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[22.6,21.5],[22.3,-22.4],[-22.8,-21.9],[-22.7,-5.7],[6.2,-5.7],[6.4,4],[-23.1,4],[-22.9,21.9]] },
      grow: -0.12,
      y: 14.5,
      h: 46,
      floors: 13,
      face: { style: 'georgian', bay: 3.4, w: 1.35, h: 0.58, lights: [1,2], surround: 'lintel', trim: 'd8d0bd', frame: '6e6a62' },
      base: false,
      courses: [1,12],
      cornice: 'simple',
      corniceColor: 'ddd7c8',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[22.6,21.5],[22.3,-22.4],[-22.8,-21.9],[-22.7,-5.7],[6.2,-5.7],[6.4,4],[-23.1,4],[-22.9,21.9]] },
      grow: -0.12,
      y: 60.5,
      h: 13.5,
      floors: [4.6,4.6,4.3],
      color: 'ddd7c8',
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.7,
        h: 0.66,
        lights: [2,2],
        surround: 'flat',
        trim: 'cbc4b2',
        frame: '55544e',
        rows: {
          "0": { style: 'classical', bay: 3.4, w: 1.7, h: 0.7, lights: [2,2], surround: 'flat', trim: 'cbc4b2', frame: '55544e' }
        }
      },
      base: false,
      courses: [2],
      cornice: 'classical',
      corniceScale: 2.8,
      corniceColor: 'cfc8b6',
      dentils: true,
      roof: { type: 'flat', parapet: 1.6 }
    }
  ],
  parts: [
    { t: 'column', near: 2, at: [-4,22.6], h: 7.2, r: 0.48, color: 'ddd7c8', order: 'ionic' },
    { t: 'column', near: 2, at: [-1.35,22.6], h: 7.2, r: 0.48, color: 'ddd7c8', order: 'ionic' },
    { t: 'column', near: 2, at: [1.35,22.6], h: 7.2, r: 0.48, color: 'ddd7c8', order: 'ionic' },
    { t: 'column', near: 2, at: [4,22.6], h: 7.2, r: 0.48, color: 'ddd7c8', order: 'ionic' },
    { t: 'box', at: [0,7.2,22.5], size: [10,0.7,1.4], color: 'ddd7c8' },
    { t: 'door', mass: 0, edge: 7, u: 0.5, w: 3, h: 4.6, head: 'round', surround: 'arch' },
    { t: 'boxes', at: [[12.5,75,20,0.25,2,0.25],[20.5,75,20,0.25,2,0.25]], color: '55585c' },
    { t: 'sign', at: [16.5,20.2], deg: 0, y: 76.6, h: 3.6, text: 'MAYO', color: 'e8e4dc', board: '4a4e56', w: 12 }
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
