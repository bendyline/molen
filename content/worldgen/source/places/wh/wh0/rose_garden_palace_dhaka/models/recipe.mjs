// Rose Garden Palace: Rose Garden Palace, a white stucco mansion of the 1930s in Dhaka: two storeys with giant Corinthian columns, arched parapets over two bays, green shutters, balconies, and an octagonal domed pavilion on the roof above the pond front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rose_garden_palace_dhaka',
  title: 'Rose Garden Palace',
  anchor: [90.4264015,23.7183529],
  heading: -4,
  description: 'Rose Garden Palace, a white stucco mansion of the 1930s in Dhaka: two storeys with giant Corinthian columns, arched parapets over two bays, green shutters, balconies, and an octagonal domed pavilion on the roof above the pond front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-3.25,-8.37],[-7.59,-8.94],[-7.1,7.53],[-3.5,6.96],[-4.44,12.65],[4.06,12.42],[3.88,7.2],[7.13,7.71],[7.11,-7.64],[3.78,-7.05],[3.75,-14.45],[-3.69,-13.88]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'efece2', trim: 'f3f0e7', roof: 'c9c4b6', base: 'dcd6c8', glass: '2f6f64', door: '1f7467', gold: 'e8e4d8' },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'membrane', base: 'stucco', door: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: [5.4,5.6],
      face: { style: 'arched', bay: 2.9, w: 1.25, h: 0.5, lights: [2,4], frame: '2f7f71', trim: 'f3f0e7' },
      faces: {
        "1": { style: 'arched', bay: 2, n: 1, w: 1, h: 0.4, skip: [0] },
        "3": { style: 'arched', n: 2, bay: 2.6, w: 1.3, h: 0.52, lights: [2,4], frame: '2f7f71', rows: { "0": 'blank' } },
        "11": { style: 'arched', n: 2, bay: 2.6, w: 1.3, h: 0.52, lights: [2,4], frame: '2f7f71', rows: { "0": 'blank' } }
      },
      base: { h: 0.9, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      pilasters: { edges: [0,2,4,5,6,7,8,9,10], bay: 2.9, w: 0.5, d: 0.16 },
      roof: { type: 'flat', parapet: 0.95 }
    },
    {
      of: { rect: [-4.6,-0.6,4.4,4.4,0] },
      y: 10.9,
      h: 1.9,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.15 }
    }
  ],
  parts: [
    { t: 'column', at: [-8.05,-8.35], y: 0, h: 10.55, r: 0.46, order: 'corinthian', color: 'f3f0e7' },
    { t: 'column', at: [-8.05,-4.3500000000000005], y: 0, h: 10.55, r: 0.46, order: 'corinthian', color: 'f3f0e7' },
    { t: 'column', at: [-8.05,2.9499999999999993], y: 0, h: 10.55, r: 0.46, order: 'corinthian', color: 'f3f0e7' },
    { t: 'column', at: [-8.05,6.949999999999999], y: 0, h: 10.55, r: 0.46, order: 'corinthian', color: 'f3f0e7' },
    { t: 'box', at: [-8.05,0,-8.35], size: [1.35,2,1.35], slot: 'trim', color: 'f3f0e7' },
    { t: 'box', at: [-8.05,0,-4.3500000000000005], size: [1.35,2,1.35], slot: 'trim', color: 'f3f0e7' },
    { t: 'box', at: [-8.05,0,2.9499999999999993], size: [1.35,2,1.35], slot: 'trim', color: 'f3f0e7' },
    { t: 'box', at: [-8.05,0,6.949999999999999], size: [1.35,2,1.35], slot: 'trim', color: 'f3f0e7' },
    { t: 'box', at: [-8.05,10.5,-8.35], size: [1.3,1.7,1.3], slot: 'trim', color: 'f3f0e7' },
    { t: 'box', at: [-8.05,10.5,-4.3500000000000005], size: [1.3,1.7,1.3], slot: 'trim', color: 'f3f0e7' },
    { t: 'box', at: [-8.05,10.5,2.9499999999999993], size: [1.3,1.7,1.3], slot: 'trim', color: 'f3f0e7' },
    { t: 'box', at: [-8.05,10.5,6.949999999999999], size: [1.3,1.7,1.3], slot: 'trim', color: 'f3f0e7' },
    { t: 'finial', at: [-8.05,12.2,-8.35], h: 1.3, color: 'f3f0e7', kind: 'ball' },
    { t: 'finial', at: [-8.05,12.2,-4.3500000000000005], h: 1.3, color: 'f3f0e7', kind: 'ball' },
    { t: 'finial', at: [-8.05,12.2,2.9499999999999993], h: 1.3, color: 'f3f0e7', kind: 'ball' },
    { t: 'finial', at: [-8.05,12.2,6.949999999999999], h: 1.3, color: 'f3f0e7', kind: 'ball' },
    { t: 'column', at: [-4.75,12.4], y: 0, h: 10.55, r: 0.44, order: 'corinthian', color: 'f3f0e7' },
    { t: 'box', at: [-4.75,0,12.4], size: [1.25,2,1.25], slot: 'trim', color: 'f3f0e7' },
    { t: 'box', at: [-4.75,10.5,12.4], size: [1.2,1.7,1.2], slot: 'trim', color: 'f3f0e7' },
    { t: 'finial', at: [-4.75,12.2,12.4], h: 1.3, color: 'f3f0e7', kind: 'ball' },
    { t: 'column', at: [-4.1,-13.8], y: 0, h: 10.55, r: 0.44, order: 'corinthian', color: 'f3f0e7' },
    { t: 'box', at: [-4.1,0,-13.8], size: [1.25,2,1.25], slot: 'trim', color: 'f3f0e7' },
    { t: 'box', at: [-4.1,10.5,-13.8], size: [1.2,1.7,1.2], slot: 'trim', color: 'f3f0e7' },
    { t: 'finial', at: [-4.1,12.2,-13.8], h: 1.3, color: 'f3f0e7', kind: 'ball' },
    {
      t: 'front',
      edge: 1,
      x: 2.55,
      w: 3.6,
      h: 2.2,
      y: 10.9,
      thick: 0.5,
      out: 0.3,
      shape: 'arch',
      finial: 'ball',
      finialH: 1
    },
    {
      t: 'window',
      edge: 1,
      x: 2.55,
      y: 6.2,
      w: 1.7,
      h: 3.4,
      head: 'round',
      surround: 'arch',
      lights: [2,5],
      glass: '1f7467'
    },
    { t: 'balcony', edge: 1, x: 2.55, w: 3.2, y: 5.5, depth: 1.1, color: 'f3f0e7', rail: 'f3f0e7' },
    { t: 'door', edge: 1, x: 2.55, y: 0.9, w: 1.3, h: 3, head: 'round', surround: 'arch', color: '1f7467' },
    {
      t: 'front',
      edge: 1,
      x: 13.85,
      w: 3.6,
      h: 2.2,
      y: 10.9,
      thick: 0.5,
      out: 0.3,
      shape: 'arch',
      finial: 'ball',
      finialH: 1
    },
    {
      t: 'window',
      edge: 1,
      x: 13.85,
      y: 6.2,
      w: 1.7,
      h: 3.4,
      head: 'round',
      surround: 'arch',
      lights: [2,5],
      glass: '1f7467'
    },
    { t: 'balcony', edge: 1, x: 13.85, w: 3.2, y: 5.5, depth: 1.1, color: 'f3f0e7', rail: 'f3f0e7' },
    { t: 'door', edge: 1, x: 13.85, y: 0.9, w: 1.3, h: 3, head: 'round', surround: 'arch', color: '1f7467' },
    {
      t: 'window',
      edge: 1,
      x: 6.449999999999999,
      y: 6.3,
      w: 1.15,
      h: 2.9,
      head: 'round',
      surround: 'arch',
      lights: [2,5],
      glass: '1f7467'
    },
    {
      t: 'door',
      edge: 1,
      x: 6.449999999999999,
      y: 0.9,
      w: 1.35,
      h: 3.4,
      head: 'round',
      surround: 'arch',
      color: '4a4640'
    },
    {
      t: 'window',
      edge: 1,
      x: 8.2,
      y: 6.3,
      w: 1.15,
      h: 2.9,
      head: 'round',
      surround: 'arch',
      lights: [2,5],
      glass: '1f7467'
    },
    { t: 'door', edge: 1, x: 8.2, y: 0.9, w: 1.35, h: 3.4, head: 'round', surround: 'arch', color: '4a4640' },
    {
      t: 'window',
      edge: 1,
      x: 9.95,
      y: 6.3,
      w: 1.15,
      h: 2.9,
      head: 'round',
      surround: 'arch',
      lights: [2,5],
      glass: '1f7467'
    },
    { t: 'door', edge: 1, x: 9.95, y: 0.9, w: 1.35, h: 3.4, head: 'round', surround: 'arch', color: '4a4640' },
    { t: 'balcony', edge: 1, x: 8.2, w: 6.2, y: 5.5, depth: 1.2, color: 'f3f0e7', rail: 'f3f0e7' },
    { t: 'steps', edge: 1, x: 8.2, n: 6, w: 5.4, h: 0.9, out: 0.5 },
    { t: 'balcony', edge: 3, w: 4.4, y: 5.5, depth: 0.9, color: 'f3f0e7', rail: 'f3f0e7' },
    { t: 'door', edge: 3, y: 0.6, w: 1.5, h: 2.5, surround: 'arch', color: '1f7467' },
    { t: 'front', edge: 3, w: 4.2, h: 0.75, y: 11.9, thick: 0.32, out: 0.02, shape: 'baroque' },
    { t: 'balcony', edge: 11, w: 4.4, y: 5.5, depth: 0.9, color: 'f3f0e7', rail: 'f3f0e7' },
    { t: 'door', edge: 11, y: 0.6, w: 1.5, h: 2.5, surround: 'arch', color: '1f7467' },
    { t: 'front', edge: 11, w: 4.2, h: 0.75, y: 11.9, thick: 0.32, out: 0.02, shape: 'baroque' },
    { t: 'front', edge: 1, x: 8.2, w: 5.6, h: 0.7, y: 11.9, thick: 0.32, out: 0.02, shape: 'raised' },
    { t: 'front', edge: 7, w: 6, h: 1.6, y: 11.9, thick: 0.32, out: 0.02, shape: 'arch' },
    { t: 'door', edge: 7, y: 0.6, w: 1.6, h: 3.1, head: 'round', surround: 'arch', color: '1f7467' },
    {
      t: 'cupola',
      at: [-4.6,-0.6],
      y: 12.9,
      r: 1.85,
      n: 8,
      columns: 8,
      drum: 3.1,
      wins: 8,
      rise: 2.1,
      ribs: 8,
      dome: 'efece2',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.8
    }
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
