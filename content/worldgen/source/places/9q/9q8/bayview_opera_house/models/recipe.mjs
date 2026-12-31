// Bayview Opera House: The South San Francisco Opera House of 1888 on Newcomb Avenue: an Italianate wooden hall painted sage green with cream trim, paired arched windows either side, a bracketed cornice with a small central pediment and a dark red name board arched over the door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bayview_opera_house',
  title: 'Bayview Opera House',
  anchor: [-122.3901659,37.7351376],
  heading: 216.87,
  description: 'The South San Francisco Opera House of 1888 on Newcomb Avenue: an Italianate wooden hall painted sage green with cream trim, paired arched windows either side, a bracketed cornice with a small central pediment and a dark red name board arched over the door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 5,
  tone: { wall: '8f9484', trim: 'e4ddc4', roof: '66625c', base: '7c7c72', glass: '34414a', door: '2c2a2a' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [-2.1000000000000005,11.375,16.4,8.75,0] },
      h: 10.2,
      floors: [4.6,5.6],
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      quoins: 'e4ddc4',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-2.1000000000000005,-4.25,15.4,22.5,0] },
      y: 0.02,
      h: 9,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.55 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.3, gableColor: '8f9484' }
    },
    {
      of: { rect: [8.35,-0.75,5.5,23.3,0] },
      y: 0.04,
      h: 5,
      floors: 1,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.5 },
      faces: { "3": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2.6800000000000006,
      y: 5.6,
      w: 1.15,
      h: 3,
      head: 'round',
      surround: 'arch',
      lights: [1,2],
      frame: 'eeeae0',
      trim: 'e4ddc4'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 4.12,
      y: 5.6,
      w: 1.15,
      h: 3,
      head: 'round',
      surround: 'arch',
      lights: [1,2],
      frame: 'eeeae0',
      trim: 'e4ddc4'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 12.28,
      y: 5.6,
      w: 1.15,
      h: 3,
      head: 'round',
      surround: 'arch',
      lights: [1,2],
      frame: 'eeeae0',
      trim: 'e4ddc4'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 13.72,
      y: 5.6,
      w: 1.15,
      h: 3,
      head: 'round',
      surround: 'arch',
      lights: [1,2],
      frame: 'eeeae0',
      trim: 'e4ddc4'
    },
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', w: 6.4, h: 1.9, thick: 0.5, out: 0.2 },
    { t: 'relief', mass: 0, edge: 0, x: 8.2, y: 9.3, w: 16.2, h: 0.45, d: 0.2, color: '6e2a2a' },
    { t: 'relief', mass: 0, edge: 0, x: 0.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 1.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 2.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 3.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 4.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 5.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 6.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 7.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 8.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 9.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 10.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 11.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 12.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 13.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 14.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 15.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    { t: 'relief', mass: 0, edge: 0, x: 16.2, y: 9.25, w: 0.22, h: 0.7, d: 0.4, color: 'e4ddc4' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 8.2,
      y: 7,
      w: 1.6,
      h: 0.9,
      head: 'flat',
      surround: 'hood',
      lights: [2,3],
      frame: 'eeeae0',
      trim: 'e4ddc4'
    },
    { t: 'sign', at: [-2.1000000000000005,15.75], y: 6.25, h: 0.34, text: '1888', color: 'e4ddc4', board: '6e2a2a' },
    { t: 'box', at: [-2.1000000000000005,3.55,16], size: [5,1.75,0.3], color: '6e2a2a' },
    { t: 'box', at: [-2.1000000000000005,5.3,16], size: [3.4,0.45,0.3], color: '6e2a2a' },
    { t: 'box', at: [-2.1000000000000005,5.75,16.03], size: [5.4,0.2,0.45], color: 'e4ddc4' },
    {
      t: 'sign',
      at: [-2.1000000000000005,16.19],
      y: 4.95,
      h: 0.34,
      text: 'SOUTH SAN FRANCISCO',
      color: 'e4ddc4',
      w: 4.4
    },
    { t: 'sign', at: [-2.1000000000000005,16.19], y: 3.8, h: 0.72, text: 'OPERA HOUSE', color: 'f2ecd2', w: 4.6 },
    { t: 'door', mass: 0, edge: 0, x: 8.2, w: 2.6, h: 3.4, lights: [2,2], color: '2c2a2a' },
    { t: 'box', at: [-4.4,0,15.93], size: [0.45,3.5,0.35], color: 'e4ddc4' },
    { t: 'box', at: [0.1999999999999993,0,15.93], size: [0.45,3.5,0.35], color: 'e4ddc4' },
    { t: 'box', at: [-8.1,0.5,15.81], size: [0.25,8.8,0.12], color: 'e4ddc4' },
    { t: 'box', at: [-4.8,0.5,15.81], size: [0.25,8.8,0.12], color: 'e4ddc4' },
    { t: 'box', at: [1.4000000000000001,0.5,15.81], size: [0.25,8.8,0.12], color: 'e4ddc4' },
    { t: 'box', at: [4.2,0.5,15.81], size: [0.25,8.8,0.12], color: 'e4ddc4' }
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
