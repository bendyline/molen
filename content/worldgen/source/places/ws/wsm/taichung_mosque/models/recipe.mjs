// Taichung Mosque: The Taichung Mosque: a cream two-storey hall with salmon bands, a tall pointed entrance arch between two octagonal minarets with white onion domes, a large white central dome, a small green dome and slender white pinnacles along the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'taichung_mosque',
  title: 'Taichung Mosque',
  anchor: [120.64938027,24.13617239],
  heading: 178.21008939,
  description: 'The Taichung Mosque: a cream two-storey hall with salmon bands, a tall pointed entrance arch between two octagonal minarets with white onion domes, a large white central dome, a small green dome and slender white pinnacles along the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[12.54,-7.22],[-4.09,-7.2],[-4.08,-16.2],[-12.25,-16.45],[-12.72,16.25],[-4.55,16.24],[-4.5,5.87],[12.39,6.13]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'ecdcc4', trim: 'c4826a', roof: 'b8b4aa', base: 'b09a86', glass: '30363a', door: '4a3428', gold: 'c9a04a' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco', roof2: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: 2,
      face: { style: 'arched', bay: 4, w: 1.6, h: 0.55, head: 'pointed', surround: 'arch', frame: 'ffffff', trim: 'c4826a' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'c4826a',
      roof: { type: 'flat', parapet: 0.9, coping: 'c4826a' }
    },
    {
      of: { rect: [-13.4,0,2.4,9,0] },
      h: 11,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: 'c4826a',
      roof: { type: 'flat', parapet: 0.4, coping: 'c4826a' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [-12.6,-6.2], n: 8, deg: 22.5, slot: 'wall', color: 'ecdcc4', layers: [[0,1.6],[15,1.5]] },
    { t: 'turned', at: [-12.6,-6.2], n: 8, deg: 22.5, slot: 'trim', color: 'c4826a', layers: [[15,2.1],[15.5,2.1]] },
    { t: 'turned', at: [-12.6,-6.2], n: 8, deg: 22.5, slot: 'trim', color: 'eeede8', layers: [[15.5,1.25],[19.8,1.2]] },
    { t: 'turned', at: [-12.6,-6.2], n: 8, deg: 22.5, slot: 'trim', color: 'eeede8', layers: [[19.8,1.75],[20.2,1.75]] },
    {
      t: 'turned',
      at: [-12.6,-6.2],
      n: 10,
      slot: 'roof2',
      color: 'eeede8',
      layers: [[20.2,1.3],[21,1.85],[22,1.9],[23,1.5],[23.8,0.8],[24.4,0.3],[24.8,0.1]]
    },
    { t: 'finial', at: [-12.6,24.8,-6.2], h: 2, kind: 'crescent' },
    { t: 'box', at: [-12.6,16,-5.03], size: [0.6,2.8,0.08], color: '3a3434', slot: 'glass', deg: 0, near: 1 },
    { t: 'box', at: [-11.43,16,-6.2], size: [0.6,2.8,0.08], color: '3a3434', slot: 'glass', deg: -90, near: 1 },
    { t: 'box', at: [-12.6,16,-7.37], size: [0.6,2.8,0.08], color: '3a3434', slot: 'glass', deg: -180, near: 1 },
    { t: 'box', at: [-13.77,16,-6.2], size: [0.6,2.8,0.08], color: '3a3434', slot: 'glass', deg: -270, near: 1 },
    { t: 'turned', at: [-12.6,6.2], n: 8, deg: 22.5, slot: 'wall', color: 'ecdcc4', layers: [[0,1.6],[15,1.5]] },
    { t: 'turned', at: [-12.6,6.2], n: 8, deg: 22.5, slot: 'trim', color: 'c4826a', layers: [[15,2.1],[15.5,2.1]] },
    { t: 'turned', at: [-12.6,6.2], n: 8, deg: 22.5, slot: 'trim', color: 'eeede8', layers: [[15.5,1.25],[19.8,1.2]] },
    { t: 'turned', at: [-12.6,6.2], n: 8, deg: 22.5, slot: 'trim', color: 'eeede8', layers: [[19.8,1.75],[20.2,1.75]] },
    {
      t: 'turned',
      at: [-12.6,6.2],
      n: 10,
      slot: 'roof2',
      color: 'eeede8',
      layers: [[20.2,1.3],[21,1.85],[22,1.9],[23,1.5],[23.8,0.8],[24.4,0.3],[24.8,0.1]]
    },
    { t: 'finial', at: [-12.6,24.8,6.2], h: 2, kind: 'crescent' },
    { t: 'box', at: [-12.6,16,7.37], size: [0.6,2.8,0.08], color: '3a3434', slot: 'glass', deg: 0, near: 1 },
    { t: 'box', at: [-11.43,16,6.2], size: [0.6,2.8,0.08], color: '3a3434', slot: 'glass', deg: -90, near: 1 },
    { t: 'box', at: [-12.6,16,5.03], size: [0.6,2.8,0.08], color: '3a3434', slot: 'glass', deg: -180, near: 1 },
    { t: 'box', at: [-13.77,16,6.2], size: [0.6,2.8,0.08], color: '3a3434', slot: 'glass', deg: -270, near: 1 },
    {
      t: 'sheet',
      slot: 'glass',
      color: '3a3436',
      faces: [
        [[-14.66,0,3.4],[-14.66,0,-3.4],[-14.66,5.6,-3.4],[-14.66,8,-1.9],[-14.66,9.4,0],[-14.66,8,1.9],[-14.66,5.6,3.4]]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'c4826a',
      lines: [
        [[-14.72,0,3.4],[-14.72,5.6,3.4],0.35],
        [[-14.72,5.6,3.4],[-14.72,8,1.9],0.35],
        [[-14.72,8,1.9],[-14.72,9.4,0],0.35],
        [[-14.72,9.4,0],[-14.72,8,-1.9],0.35],
        [[-14.72,8,-1.9],[-14.72,5.6,-3.4],0.35],
        [[-14.72,5.6,-3.4],[-14.72,0,-3.4],0.35]
      ]
    },
    { t: 'box', at: [-14.75,4.2,0], size: [0.1,1.3,5.6], color: 'c9a04a', slot: 'trim', deg: 0 },
    {
      t: 'dome',
      at: [-2,0],
      y: 9.4,
      r: 4.4,
      drum: 3,
      rise: 5,
      n: 'round',
      wins: 12,
      dome: 'eeede8',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 2.2
    },
    {
      t: 'dome',
      at: [-8.5,12],
      y: 9.4,
      r: 1.9,
      drum: 1.4,
      rise: 2.4,
      n: 8,
      dome: '4f8a68',
      roofSlot: 'wall',
      finialH: 1.2
    },
    {
      t: 'turned',
      at: [-12,-16],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'eeede8',
      layers: [[9.6,0.3],[13,0.26]],
      near: 1
    },
    {
      t: 'turned',
      at: [-12,-16],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'eeede8',
      layers: [[13,0.46],[13.3,0.4],[14.3,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [-12,-11],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'eeede8',
      layers: [[9.6,0.3],[13,0.26]],
      near: 1
    },
    {
      t: 'turned',
      at: [-12,-11],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'eeede8',
      layers: [[13,0.46],[13.3,0.4],[14.3,0.04]],
      near: 1
    },
    { t: 'turned', at: [-12,11], n: 8, deg: 22.5, slot: 'trim', color: 'eeede8', layers: [[9.6,0.3],[13,0.26]], near: 1 },
    {
      t: 'turned',
      at: [-12,11],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'eeede8',
      layers: [[13,0.46],[13.3,0.4],[14.3,0.04]],
      near: 1
    },
    { t: 'turned', at: [-12,16], n: 8, deg: 22.5, slot: 'trim', color: 'eeede8', layers: [[9.6,0.3],[13,0.26]], near: 1 },
    {
      t: 'turned',
      at: [-12,16],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'eeede8',
      layers: [[13,0.46],[13.3,0.4],[14.3,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [-4.6,-15.8],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'eeede8',
      layers: [[9.6,0.3],[13,0.26]],
      near: 1
    },
    {
      t: 'turned',
      at: [-4.6,-15.8],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'eeede8',
      layers: [[13,0.46],[13.3,0.4],[14.3,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [-4.8,15.8],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'eeede8',
      layers: [[9.6,0.3],[13,0.26]],
      near: 1
    },
    {
      t: 'turned',
      at: [-4.8,15.8],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'eeede8',
      layers: [[13,0.46],[13.3,0.4],[14.3,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [12,-6.8],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'eeede8',
      layers: [[9.6,0.3],[13,0.26]],
      near: 1
    },
    {
      t: 'turned',
      at: [12,-6.8],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'eeede8',
      layers: [[13,0.46],[13.3,0.4],[14.3,0.04]],
      near: 1
    },
    { t: 'turned', at: [12,5.6], n: 8, deg: 22.5, slot: 'trim', color: 'eeede8', layers: [[9.6,0.3],[13,0.26]], near: 1 },
    {
      t: 'turned',
      at: [12,5.6],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'eeede8',
      layers: [[13,0.46],[13.3,0.4],[14.3,0.04]],
      near: 1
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
