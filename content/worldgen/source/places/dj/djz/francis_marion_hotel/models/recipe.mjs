// Francis Marion Hotel: The Francis Marion Hotel of 1924 on King and Calhoun Streets, Charleston: a twelve-storey slab of brown brick on a white stone base with tall round-arched windows and black canopies, under an ornamented white top storey and a deep cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'francis_marion_hotel',
  title: 'Francis Marion Hotel',
  anchor: [-79.93678099,32.78594817],
  heading: -23.199,
  description: 'The Francis Marion Hotel of 1924 on King and Calhoun Streets, Charleston: a twelve-storey slab of brown brick on a white stone base with tall round-arched windows and black canopies, under an ornamented white top storey and a deep cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-25.18,-10.03],[-23.61,-9.9],[-23.11,11.89],[-22,11.82],[-22.22,23.19],[23.56,23.42],[23.56,17.69],[25.24,17.59],[25.53,-4.14],[23.63,-4.13],[23.66,-9.3],[22.73,-17.35],[21.94,-17.41],[21.84,-22.92],[-25.05,-23.09]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 4,
  tone: { wall: '7e644c', wall2: 'd5d0c2', trim: 'd5d0c2', roof: '6a665e', base: '5a564e', glass: '303a44', door: '3a3a36' },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: [4.6,6,2],
      slot: 'wall2',
      face: {
        style: 'arched',
        bay: 5.4,
        w: 3.3,
        h: 0.84,
        lights: [4,5],
        frame: 'e4e0d4',
        trim: 'd5d0c2',
        rows: {
          "0": { style: 'shop', bay: 5.4, w: 4, h: 0.74, frame: '3a3a36' },
          "2": { style: 'georgian', bay: 3.3, w: 1.1, h: 0.5, lights: [2,1], frame: 'e4e0d4' }
        }
      },
      faces: {
        "1": { style: 'georgian', bay: 3.8, w: 1.9, h: 0.55, lights: [3,2], frame: 'e4e0d4', trim: 'd5d0c2' },
        "13": { style: 'georgian', bay: 3.8, w: 1.9, h: 0.55, lights: [3,2], frame: 'e4e0d4', trim: 'd5d0c2' },
        "14": { style: 'georgian', bay: 3.8, w: 1.9, h: 0.55, lights: [3,2], frame: 'e4e0d4', trim: 'd5d0c2' }
      },
      courses: [1,2],
      cornice: 'classical',
      base: { h: 0.5, color: '5a564e' },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: {
        ring: [[-22,11.6],[-22.2,23.2],[23.6,23.4],[23.6,17.7],[25.2,17.6],[25.5,-4.1],[23.6,-4.1],[23.7,-9.3],[8.5,-9.3],[8.5,11.5]]
      },
      y: 12.6,
      h: 29.4,
      floors: 9,
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.25,
        h: 0.58,
        lights: [2,2],
        surround: 'none',
        frame: 'e4e0d4',
        sill: true,
        trim: 'd5d0c2'
      },
      cornice: 'band',
      corniceColor: 'd5d0c2',
      base: false,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: {
        ring: [[-22,11.6],[-22.2,23.2],[23.6,23.4],[23.6,17.7],[25.2,17.6],[25.5,-4.1],[23.6,-4.1],[23.7,-9.3],[8.5,-9.3],[8.5,11.5]]
      },
      grow: 0.06,
      y: 42,
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.3, w: 1.4, h: 0.6, lights: [2,2], frame: 'e4e0d4', trim: 'd5d0c2' },
      base: false,
      cornice: 'classical',
      corniceScale: 2.2,
      dentils: true,
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'box', at: [-19,10.95,23.42], size: [1.7,1.1,0.12], color: '8a7458' },
    { t: 'box', at: [-19,11.15,23.5], size: [0.7,0.7,0.1], color: 'd5d0c2', near: 2 },
    { t: 'box', at: [-14.1,10.95,23.42], size: [1.7,1.1,0.12], color: '8a7458' },
    { t: 'box', at: [-14.1,11.15,23.5], size: [0.7,0.7,0.1], color: 'd5d0c2', near: 2 },
    { t: 'box', at: [-9.2,10.95,23.42], size: [1.7,1.1,0.12], color: '8a7458' },
    { t: 'box', at: [-9.2,11.15,23.5], size: [0.7,0.7,0.1], color: 'd5d0c2', near: 2 },
    { t: 'box', at: [-4.299999999999999,10.95,23.42], size: [1.7,1.1,0.12], color: '8a7458' },
    { t: 'box', at: [-4.299999999999999,11.15,23.5], size: [0.7,0.7,0.1], color: 'd5d0c2', near: 2 },
    { t: 'box', at: [0.6000000000000014,10.95,23.42], size: [1.7,1.1,0.12], color: '8a7458' },
    { t: 'box', at: [0.6000000000000014,11.15,23.5], size: [0.7,0.7,0.1], color: 'd5d0c2', near: 2 },
    { t: 'box', at: [5.5,10.95,23.42], size: [1.7,1.1,0.12], color: '8a7458' },
    { t: 'box', at: [5.5,11.15,23.5], size: [0.7,0.7,0.1], color: 'd5d0c2', near: 2 },
    { t: 'box', at: [10.400000000000002,10.95,23.42], size: [1.7,1.1,0.12], color: '8a7458' },
    { t: 'box', at: [10.400000000000002,11.15,23.5], size: [0.7,0.7,0.1], color: 'd5d0c2', near: 2 },
    { t: 'box', at: [15.300000000000004,10.95,23.42], size: [1.7,1.1,0.12], color: '8a7458' },
    { t: 'box', at: [15.300000000000004,11.15,23.5], size: [0.7,0.7,0.1], color: 'd5d0c2', near: 2 },
    { t: 'box', at: [20.200000000000003,10.95,23.42], size: [1.7,1.1,0.12], color: '8a7458' },
    { t: 'box', at: [20.200000000000003,11.15,23.5], size: [0.7,0.7,0.1], color: 'd5d0c2', near: 2 },
    { t: 'box', at: [25.42,10.95,-1], size: [0.12,1.1,1.7], color: '8a7458' },
    { t: 'box', at: [25.42,10.95,3.8], size: [0.12,1.1,1.7], color: '8a7458' },
    { t: 'box', at: [25.42,10.95,8.6], size: [0.12,1.1,1.7], color: '8a7458' },
    { t: 'box', at: [25.42,10.95,13.399999999999999], size: [0.12,1.1,1.7], color: '8a7458' },
    { t: 'box', at: [25.42,10.95,18.2], size: [0.12,1.1,1.7], color: '8a7458' },
    { t: 'box', at: [-22.2,12.6,23.2], size: [0.55,29.4,0.55], color: 'b8aa90' },
    { t: 'box', at: [23.6,12.6,23.4], size: [0.55,29.4,0.55], color: 'b8aa90' },
    { t: 'box', at: [25.5,12.6,-4.1], size: [0.55,29.4,0.55], color: 'b8aa90' },
    { t: 'canopy', mass: 0, edge: 4, x: 30.2, y: 3.9, w: 17, depth: 3, color: '262a2e' },
    { t: 'box', at: [8,3.95,26.3], size: [17,0.75,0.18], color: '262a2e' },
    { t: 'sign', at: [8,26.42], deg: 0, y: 4.1, h: 0.45, text: 'FRANCIS MARION HOTEL', color: 'c9a860', w: 12 },
    { t: 'canopy', mass: 0, edge: 7, x: 4, y: 3.5, w: 5, depth: 1.8, color: '2f5f9a' },
    { t: 'rods', lines: [[[4,4.9,23.5],[4,6.6,25.4],0.06]], color: '9a9a96' },
    { t: 'box', at: [4,5.5,25.3], size: [0.06,1.1,1.6], color: '35466e' },
    { t: 'rods', lines: [[[12,4.9,23.5],[12,6.6,25.4],0.06]], color: '9a9a96' },
    { t: 'box', at: [12,5.5,25.3], size: [0.06,1.1,1.6], color: '8a3a3a' },
    { t: 'door', mass: 0, edge: 4, x: 30.2, w: 3.4, h: 3.4, steps: 0, color: '3a3a36', lights: [4,3] },
    { t: 'box', at: [-10,46.2,4], size: [12,3,8], color: '7e644c' }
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
