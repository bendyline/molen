// La Quinta Resort & Club: The reception wings of the La Quinta Resort, a Spanish colonial hotel in the desert: low white stucco ranges under red clay tile roofs, round-arched doors and windows and shaped white gables with a bell arch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'la_quinta_resort_club',
  title: 'La Quinta Resort & Club',
  anchor: [-116.31083675,33.68882995],
  heading: -90,
  description: 'The reception wings of the La Quinta Resort, a Spanish colonial hotel in the desert: low white stucco ranges under red clay tile roofs, round-arched doors and windows and shaped white gables with a bell arch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'ece6da', trim: 'f4f0e6', roof: 'a45a3e', base: 'd8cdb8', glass: '38444a', door: '4b3526' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-50,-39,43,34,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.6, h: 0.62, head: 'round', surround: 'none', frame: '4b3526', lights: [2,2] },
      base: false,
      cornice: 'simple',
      corniceColor: 'efeae0',
      roof: { type: 'gable', pitch: 22, over: 0.5 }
    },
    {
      of: { rect: [-8,-24,40,64,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'arched', bay: 4.4, w: 1.6, h: 0.62, head: 'round', surround: 'none', frame: '4b3526', lights: [2,2] },
      base: false,
      cornice: 'simple',
      corniceColor: 'efeae0',
      roof: { type: 'gable', pitch: 22, over: 0.5 }
    },
    {
      of: { rect: [39,-16,54,24,0] },
      h: 4.8,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.6, h: 0.62, head: 'round', surround: 'none', frame: '4b3526', lights: [2,2] },
      base: false,
      cornice: 'simple',
      corniceColor: 'efeae0',
      roof: { type: 'gable', pitch: 22, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [61,-12,29,13,0] },
      h: 4.3,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.6, h: 0.62, head: 'round', surround: 'none', frame: '4b3526', lights: [2,2] },
      base: false,
      cornice: 'simple',
      corniceColor: 'efeae0',
      roof: { type: 'gable', pitch: 22, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-17,33,23,52,0] },
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.6, h: 0.62, head: 'round', surround: 'none', frame: '4b3526', lights: [2,2] },
      base: false,
      cornice: 'simple',
      corniceColor: 'efeae0',
      roof: { type: 'gable', pitch: 22, over: 0.5 },
      y: 0.03
    },
    {
      of: { rect: [-51,48,47,20,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.6, h: 0.62, head: 'round', surround: 'none', frame: '4b3526', lights: [2,2] },
      base: false,
      cornice: 'simple',
      corniceColor: 'efeae0',
      roof: { type: 'gable', pitch: 22, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [39,-36,44,17,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.6, h: 0.62, head: 'round', surround: 'none', frame: '4b3526', lights: [2,2] },
      base: false,
      cornice: 'simple',
      corniceColor: 'efeae0',
      roof: { type: 'gable', pitch: 22, over: 0.5 },
      y: 0.04
    },
    {
      of: { rect: [-21,-52,42,9,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.6, h: 0.62, head: 'round', surround: 'none', frame: '4b3526', lights: [2,2] },
      base: false,
      cornice: 'simple',
      corniceColor: 'efeae0',
      roof: { type: 'gable', pitch: 22, over: 0.5 },
      y: 0.05
    },
    {
      of: { rect: [-8,-24,12,12,0] },
      y: 0.02,
      h: 11,
      floors: 3,
      face: { style: 'arched', bay: 3.2, w: 1.3, h: 0.62, head: 'round', surround: 'none', frame: '4b3526', lights: [2,2] },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.6 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 1,
      edge: 3,
      shape: 'mission',
      w: 9,
      h: 3.4,
      thick: 0.5,
      holes: [{"x":0,"y":0.6,"w":1.1,"h":1.7,"head":"round"}]
    },
    {
      t: 'front',
      mass: 1,
      edge: 1,
      shape: 'mission',
      w: 9,
      h: 3.4,
      thick: 0.5,
      holes: [{"x":0,"y":0.6,"w":1.1,"h":1.7,"head":"round"}]
    },
    {
      t: 'front',
      mass: 4,
      edge: 1,
      shape: 'mission',
      w: 9,
      h: 3.4,
      thick: 0.5,
      holes: [{"x":0,"y":0.6,"w":1.1,"h":1.7,"head":"round"}]
    },
    {
      t: 'front',
      mass: 5,
      edge: 2,
      shape: 'mission',
      w: 9,
      h: 3.4,
      thick: 0.5,
      holes: [{"x":0,"y":0.6,"w":1.1,"h":1.7,"head":"round"}]
    },
    { t: 'arcade', mass: 0, edge: 0, depth: 2.6, h: 3.6, bay: 4.2, w: 3, open: 3.1 },
    { t: 'arcade', mass: 2, edge: 0, depth: 2.6, h: 3.6, bay: 4.2, w: 3, open: 3.1 },
    { t: 'balcony', mass: 1, edge: 3, u: 0.3, y: 3.9, w: 12, depth: 1.2, color: '5a3e2a' }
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
