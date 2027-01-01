// Holy Trinity Church (Keelung): A four-storey corner church with a cream stone front: a great pointed window divided by a white cross above dark slate panels, narrow pointed glazed bays on the canted sides, a black name board with gold characters and a metal roof canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holy_trinity_church_keelung',
  title: 'Holy Trinity Church (Keelung)',
  anchor: [121.7577772,25.1276654],
  heading: -97,
  description: 'A four-storey corner church with a cream stone front: a great pointed window divided by a white cross above dark slate panels, narrow pointed glazed bays on the canted sides, a black name board with gold characters and a metal roof canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: {
    wall: 'd6cfc0',
    wall2: '4a4e56',
    trim: 'e4ded0',
    roof: '77746e',
    base: '3c3a3a',
    glass: '2e3846',
    door: '23262a',
    gold: 'd0a640'
  },
  mat: { wall: 'stone_granite', wall2: 'stone_granite', roof: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-6.6,4.2],[-4.2,8],[4.2,8],[6.6,4.2],[6.6,-8.6],[-6.6,-8.6]] },
      h: 3.6,
      floors: 1,
      color: '4a4a4c',
      face: { style: 'shop', bay: 3, w: 2.2 },
      cornice: 'band',
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-6.6,4.2],[-4.2,8],[4.2,8],[6.6,4.2],[6.6,-8.6],[-6.6,-8.6]] },
      y: 3.6,
      h: 13.2,
      floors: 4,
      faces: {
        "0": 'blank',
        "1": 'blank',
        "2": 'blank',
        "3": { style: 'modern', bay: 3, w: 1.2 },
        "4": { style: 'modern', bay: 3, w: 1.6 },
        "5": { style: 'modern', bay: 3, w: 1.2 }
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { t: 'box', at: [0,3.3,8.2], size: [8.2,0.95,0.2], color: '1d1d20', deg: 0 },
    { t: 'box', at: [-3,3.52,8.33], size: [0.6,0.55,0.04], color: 'd0a640', deg: 0 },
    { t: 'box', at: [-2,3.52,8.33], size: [0.6,0.55,0.04], color: 'd0a640', deg: 0 },
    { t: 'box', at: [-1,3.52,8.33], size: [0.6,0.55,0.04], color: 'd0a640', deg: 0 },
    { t: 'box', at: [0,3.52,8.33], size: [0.6,0.55,0.04], color: 'd0a640', deg: 0 },
    { t: 'box', at: [1,3.52,8.33], size: [0.6,0.55,0.04], color: 'd0a640', deg: 0 },
    { t: 'box', at: [2,3.52,8.33], size: [0.6,0.55,0.04], color: 'd0a640', deg: 0 },
    { t: 'box', at: [3,3.52,8.33], size: [0.6,0.55,0.04], color: 'd0a640', deg: 0 },
    { t: 'box', at: [0,4.5,8.04], size: [6.2,5,0.08], color: '474b54', deg: 0 },
    { t: 'window', mass: 1, edge: 1, y: 5.9, w: 6.2, h: 8.4, head: 'pointed', lights: [1,1] },
    { t: 'box', at: [0,9.3,8.34], size: [0.28,7,0.08], color: 'f0eee8', deg: 0 },
    { t: 'box', at: [0,12.9,8.35], size: [5.6,0.25,0.08], color: 'f0eee8', deg: 0 },
    { t: 'box', at: [0,4.5,8.14], size: [0.28,4.8,0.08], color: 'e4ded0', deg: 0 },
    { t: 'box', at: [-5.4507,4.6,6.13204], size: [1.7,9.4,0.1], deg: 57.7, slot: 'glass' },
    { t: 'box', at: [-5.4507,14,6.13204], size: [1.2,0.7,0.1], deg: 57.7, slot: 'glass' },
    { t: 'box', at: [-5.4507,14.7,6.13204], size: [0.6,0.5,0.1], deg: 57.7, slot: 'glass' },
    { t: 'box', at: [-5.50985,7,6.16942], size: [1.7,0.2,0.06], color: 'd6cfc0', deg: 57.7 },
    { t: 'box', at: [-5.50985,9.6,6.16942], size: [1.7,0.2,0.06], color: 'd6cfc0', deg: 57.7 },
    { t: 'box', at: [-5.50985,12.2,6.16942], size: [1.7,0.2,0.06], color: 'd6cfc0', deg: 57.7 },
    { t: 'box', at: [5.4507,4.6,6.13204], size: [1.7,9.4,0.1], deg: -57.7, slot: 'glass' },
    { t: 'box', at: [5.4507,14,6.13204], size: [1.2,0.7,0.1], deg: -57.7, slot: 'glass' },
    { t: 'box', at: [5.4507,14.7,6.13204], size: [0.6,0.5,0.1], deg: -57.7, slot: 'glass' },
    { t: 'box', at: [5.50985,7,6.16942], size: [1.7,0.2,0.06], color: 'd6cfc0', deg: -57.7 },
    { t: 'box', at: [5.50985,9.6,6.16942], size: [1.7,0.2,0.06], color: 'd6cfc0', deg: -57.7 },
    { t: 'box', at: [5.50985,12.2,6.16942], size: [1.7,0.2,0.06], color: 'd6cfc0', deg: -57.7 },
    { t: 'column', at: [-5.6,3.6], y: 17.4, h: 1.7, r: 0.09, color: '4a4a48' },
    { t: 'column', at: [-3.6,7.2], y: 17.4, h: 1.7, r: 0.09, color: '4a4a48' },
    { t: 'column', at: [3.6,7.2], y: 17.4, h: 1.7, r: 0.09, color: '4a4a48' },
    { t: 'column', at: [5.6,3.6], y: 17.4, h: 1.7, r: 0.09, color: '4a4a48' },
    { t: 'column', at: [-5.6,-7], y: 17.4, h: 1.7, r: 0.09, color: '4a4a48' },
    { t: 'column', at: [5.6,-7], y: 17.4, h: 1.7, r: 0.09, color: '4a4a48' },
    {
      t: 'prism',
      of: { ring: [[-7,4.4],[-4.5,8.6],[4.5,8.6],[7,4.4],[7,-8.4],[-7,-8.4]] },
      y: 19.1,
      h: 0.25,
      color: '55524c'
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
