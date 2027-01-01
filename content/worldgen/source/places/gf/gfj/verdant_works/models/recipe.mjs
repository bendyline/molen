// Verdant Works: Former jute mill in Dundee, now a textile museum: pinkish-brown stone ranges around a small cobbled courtyard, three open arches on white piers and a glazed strip in the slate roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'verdant_works',
  title: 'Verdant Works',
  anchor: [-2.98306271,56.46158004],
  heading: -12.529,
  description: 'Former jute mill in Dundee, now a textile museum: pinkish-brown stone ranges around a small cobbled courtyard, three open arches on white piers and a glazed strip in the slate roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'a58d7e', trim: 'b4a294', roof: '595a58', base: '7d6a5e', glass: '2c3234', door: '2f4a3a' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-1,-14.1],[-12.5,-13.5],[-13.8,2.3],[-14.4,12.2],[-1,13.7]] },
      h: 8.2,
      floors: [4.2,4],
      face: { style: 'mill', bay: 3.4, w: 1.3, h: 0.55, lights: [3,5], frame: '2e3a34' },
      faces: { "1": 'blank' },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.3 }
    },
    {
      of: { ring: [[26.9,-15.7],[-1,-14.1],[-1,13.7],[25.2,16.4],[26.9,-6.6]] },
      h: 8.18,
      floors: [4.2,4],
      face: { style: 'mill', bay: 3.2, w: 1.2, h: 0.55, lights: [3,5], frame: '2e3a34' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    },
    {
      of: { ring: [[-13.8,2.3],[-20.3,1.9],[-21,-10],[-27.3,-9.3],[-25.9,11.2],[-19.4,11.7],[-14.4,12.2]] },
      h: 7,
      floors: 2,
      face: { style: 'mill', bay: 3, w: 1.2, h: 0.55, lights: [3,5], frame: '2e3a34' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, over: 0.3 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, u: 0.14, w: 2.3, h: 3.3, head: 'round', steps: 0, color: '2b302e', surround: 'arch' },
    { t: 'door', mass: 0, edge: 1, u: 0.33, w: 2.3, h: 3.3, head: 'round', steps: 0, color: '2b302e', surround: 'arch' },
    { t: 'door', mass: 0, edge: 1, u: 0.52, w: 2.3, h: 3.3, head: 'round', steps: 0, color: '2b302e', surround: 'arch' },
    { t: 'relief', mass: 0, edge: 1, u: 0.235, y: 0, w: 0.7, h: 2.2, d: 0.25, color: 'e8e4da' },
    { t: 'relief', mass: 0, edge: 1, u: 0.425, y: 0, w: 0.7, h: 2.2, d: 0.25, color: 'e8e4da' },
    { t: 'door', mass: 0, edge: 1, u: 0.7, w: 1.3, h: 3, steps: 0, color: '2f4a3a' },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.88,
      y: 1,
      w: 1.4,
      h: 2.2,
      head: 'flat',
      surround: 'flat',
      frame: '2e3a34',
      lights: [3,5]
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.17,
      y: 5.2,
      w: 1.25,
      h: 2.3,
      head: 'flat',
      surround: 'flat',
      frame: '2e3a34',
      lights: [3,5]
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.55,
      y: 5.2,
      w: 1.25,
      h: 2.3,
      head: 'flat',
      surround: 'flat',
      frame: '2e3a34',
      lights: [3,5]
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.73,
      y: 5.2,
      w: 1.25,
      h: 2.3,
      head: 'flat',
      surround: 'flat',
      frame: '2e3a34',
      lights: [3,5]
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.91,
      y: 5.2,
      w: 1.25,
      h: 2.3,
      head: 'flat',
      surround: 'flat',
      frame: '2e3a34',
      lights: [3,5]
    },
    { t: 'door', mass: 0, edge: 1, u: 0.34, y: 4.4, w: 1.35, h: 3.2, steps: 0, color: '33503e' },
    { t: 'dormers', mass: 0, edge: 1, bay: 1.15, w: 1.05, h: 0.8, in: 0.7, roof: 'flat' },
    { t: 'chimneys', at: [[-6,-4,12.6,2.2,0.9,0]] }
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
