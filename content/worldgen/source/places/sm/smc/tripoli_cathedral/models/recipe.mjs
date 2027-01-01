// Tripoli Cathedral: The former Italian cathedral of Tripoli, now the Gamal Abdel Nasser Mosque: a tall cream basilica with battlemented rooflines, a framed panel on the front, an arcaded porch, a ribbed white dome on a drum of arched windows and the old bell tower kept as a minaret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tripoli_cathedral',
  title: 'Tripoli Cathedral',
  anchor: [13.1860472,32.89063988],
  heading: 171.25383774,
  description: 'The former Italian cathedral of Tripoli, now the Gamal Abdel Nasser Mosque: a tall cream basilica with battlemented rooflines, a framed panel on the front, an arcaded porch, a ribbed white dome on a drum of arched windows and the old bell tower kept as a minaret.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd6c097', trim: 'ece1c4', roof: 'b9a47e', base: 'b7a078', glass: '33404a', door: '4f3b28' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0,8,13.6,32,0] },
      h: 23,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'arched', bay: 4.6, w: 1.6, h: 0.2, sillAt: 0.3, lights: [1,3], surround: 'arch', trim: 'ece1c4' },
        "3": { style: 'arched', bay: 4.6, w: 1.6, h: 0.2, sillAt: 0.3, lights: [1,3], surround: 'arch', trim: 'ece1c4' }
      },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.7, gap: 0.6, h: 0.8 } }
    },
    {
      of: { rect: [-9,8.6,5.4,31,0] },
      h: 14,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.7, h: 0.4, sillAt: 0.3, lights: [1,3], surround: 'arch', trim: 'ece1c4' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.7, gap: 0.6, h: 0.8 } }
    },
    {
      of: { rect: [8.6,9.4,5,31,0] },
      h: 14,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.7, h: 0.4, sillAt: 0.3, lights: [1,3], surround: 'arch', trim: 'ece1c4' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.7, gap: 0.6, h: 0.8 } }
    },
    {
      of: { rect: [-0.6,-10,27,17,0] },
      h: 17,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.5, h: 0.34, sillAt: 0.3, lights: [1,3], surround: 'arch', trim: 'ece1c4' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.7, gap: 0.6, h: 0.8 } }
    },
    {
      of: { apse: [0.6,-18.4,7.4,270,8,1] },
      h: 13,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.34, sillAt: 0.3, lights: [1,3], surround: 'arch', trim: 'ece1c4' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 20, over: 0.35 }
    },
    {
      of: { rect: [-0.2,26.4,24,5.4,0] },
      y: 6.6,
      h: 1.2,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.7, gap: 0.6, h: 0.8 } }
    },
    { of: { rect: [-0.2,26.4,23.6,5.2,0] }, h: 6.6, hidden: true }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 6,
      edges: [0],
      depth: 0,
      thick: 0.6,
      h: 6.6,
      bay: 4.7,
      w: 3.5,
      open: 5.4,
      color: 'd6c097',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 6,
      edges: [1,3],
      depth: 0,
      thick: 0.6,
      h: 6.6,
      bay: 5.2,
      w: 3.6,
      open: 5.4,
      color: 'd6c097',
      roof: 0
    },
    { t: 'door', mass: 0, edge: 0, w: 3.4, h: 6, head: 'round' },
    { t: 'box', at: [0,14,24.05], size: [8,7,0.2], color: 'ece1c4', deg: 0 },
    { t: 'box', at: [0,14.6,24.18], size: [6.4,5.8,0.12], color: '5c6660', deg: 0 },
    { t: 'window', mass: 0, edge: 0, x: 4.699999999999999, y: 9.4, w: 1.3, h: 3.2, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 6.8, y: 9.4, w: 1.3, h: 3.2, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 8.9, y: 9.4, w: 1.3, h: 3.2, head: 'round' },
    {
      t: 'cupola',
      at: [-9.2,21],
      y: 14,
      r: 2.4,
      n: 8,
      drum: 1.2,
      wins: 8,
      rise: 2.4,
      shape: 'dome',
      color: 'd6c097',
      dome: 'dcdad2',
      finial: 'crescent',
      finialH: 1
    },
    {
      t: 'cupola',
      at: [0,-10],
      y: 17.4,
      r: 7.6,
      n: 16,
      drum: 6.6,
      wins: 16,
      rise: 7.4,
      shape: 'dome',
      ribs: 16,
      color: 'd6c097',
      dome: 'dcdad2',
      lantern: 1.8,
      lanternR: 1.1,
      finial: 'crescent',
      finialH: 2
    },
    {
      t: 'tower',
      at: [14.6,21],
      w: 5.6,
      d: 5.6,
      h: 36,
      stages: [2.2,1,1],
      shrink: 0.95,
      belfry: { n: 2, w: 1, h: 0.6 },
      top: 'flat'
    },
    {
      t: 'turned',
      at: [12.399999999999999,18.8],
      layers: [[35.6,0.4],[37,0.4],[37.1,0.48],[37.5,0.48]],
      n: 8,
      color: 'd6c097',
      near: 1
    },
    { t: 'turned', at: [12.399999999999999,18.8], layers: [[37.5,0.4],[39.4,0.05]], n: 8, color: '8f9a94', near: 1 },
    {
      t: 'turned',
      at: [16.8,18.8],
      layers: [[35.6,0.4],[37,0.4],[37.1,0.48],[37.5,0.48]],
      n: 8,
      color: 'd6c097',
      near: 1
    },
    { t: 'turned', at: [16.8,18.8], layers: [[37.5,0.4],[39.4,0.05]], n: 8, color: '8f9a94', near: 1 },
    {
      t: 'turned',
      at: [16.8,23.2],
      layers: [[35.6,0.4],[37,0.4],[37.1,0.48],[37.5,0.48]],
      n: 8,
      color: 'd6c097',
      near: 1
    },
    { t: 'turned', at: [16.8,23.2], layers: [[37.5,0.4],[39.4,0.05]], n: 8, color: '8f9a94', near: 1 },
    {
      t: 'turned',
      at: [12.399999999999999,23.2],
      layers: [[35.6,0.4],[37,0.4],[37.1,0.48],[37.5,0.48]],
      n: 8,
      color: 'd6c097',
      near: 1
    },
    { t: 'turned', at: [12.399999999999999,23.2], layers: [[37.5,0.4],[39.4,0.05]], n: 8, color: '8f9a94', near: 1 },
    { t: 'turned', at: [14.6,21], layers: [[36,2.2],[40.5,2.2],[40.6,2.7],[41.1,2.7]], n: 8, color: 'd6c097' },
    { t: 'turned', at: [14.6,21], layers: [[41.1,2.1],[49,0.12]], n: 8, color: '8f9a94' },
    {
      t: 'rods',
      color: '8a7a40',
      lines: [[[14.6,48.6,21],[14.6,48.7,21],0.12],[[14.572,48.668,21],[14.628,48.668,21],0.11]]
    },
    { t: 'finial', at: [14.6,21], y: 48.8, h: 1.8, kind: 'crescent' }
  ],
  bury: 1.05
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
