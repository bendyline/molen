// Schloss Oldenburg: Schloss Oldenburg: yellow stucco wings with white stone dressings and dark mansard roofs, a central yellow tower with a green copper dome and spire behind the pedimented entrance front, and a round corner turret with a black onion cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'schloss_oldenburg',
  title: 'Schloss Oldenburg',
  anchor: [8.2169096,53.1375934],
  heading: 107,
  description: 'Schloss Oldenburg: yellow stucco wings with white stone dressings and dark mansard roofs, a central yellow tower with a green copper dome and spire behind the pedimented entrance front, and a round corner turret with a black onion cap.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -41.8,
    z: -47.6,
    step: 6,
    nx: 16,
    h: [-1.2,-1.2,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.2,-1.3,-1.4,-1.5,-1.6,-1.8,-1.9,-1,-1,-1,-0.9,-0.9,-0.9,-0.9,-0.9,-1,-1.1,-1.2,-1.2,-1.4,-1.6,-1.7,-1.9,-0.8,-0.8,-0.8,-0.8,-0.7,-0.7,-0.7,-0.8,-0.9,-0.9,-1,-1.1,-1.3,-1.5,-1.7,-1.8,-0.6,-0.6,-0.6,-0.6,-0.6,-0.5,-0.6,-0.6,-0.7,-0.8,-0.9,-1,-1.2,-1.4,-1.5,-1.7,-0.4,-0.4,-0.4,-0.4,-0.3,-0.3,-0.4,-0.5,-0.6,-0.6,-0.7,-0.9,-1,-1.2,-1.4,-1.5,-0.2,-0.2,-0.2,-0.2,-0.1,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.8,-0.9,-1.1,-1.3,-1.4,0,0,0,0,0,-0.1,-0.1,-0.2,-0.2,-0.4,-0.5,-0.7,-0.9,-1,-1.2,-1.3,0.2,0.2,0.1,0.1,0.1,0,0,-0.1,-0.1,-0.2,-0.4,-0.6,-0.8,-0.9,-1.1,-1.3,0.3,0.3,0.3,0.3,0.3,0.2,0.1,0,-0.1,-0.2,-0.3,-0.5,-0.7,-0.8,-1,-1.2,0.4,0.4,0.4,0.5,0.4,0.3,0.2,0.1,0,-0.1,-0.3,-0.4,-0.6,-0.7,-1,-1.2,0.6,0.5,0.5,0.5,0.4,0.3,0.3,0.2,0,-0.1,-0.2,-0.4,-0.5,-0.7,-0.9,-1.1,0.7,0.6,0.6,0.5,0.4,0.4,0.3,0.2,0,-0.1,-0.2,-0.4,-0.5,-0.7,-0.9,-1.1,0.8,0.7,0.6,0.5,0.5,0.4,0.3,0.1,0,-0.2,-0.3,-0.5,-0.6,-0.8,-0.9,-1.1,0.7,0.7,0.6,0.6,0.5,0.4,0.2,0.1,-0.1,-0.2,-0.4,-0.6,-0.7,-0.8,-1,-1.1,0.7,0.6,0.6,0.5,0.4,0.3,0.1,0,-0.2,-0.3,-0.5,-0.7,-0.8,-0.9,-1,-1.1,0.7,0.6,0.6,0.5,0.4,0.2,0,-0.2,-0.3,-0.4,-0.6,-0.8,-0.9,-1,-1.1,-1.2,0.6,0.6,0.5,0.3,0.2,0.1,-0.1,-0.3,-0.4,-0.5,-0.7,-0.8,-0.9,-1,-1.2,-1.2,0.5,0.4,0.3,0.2,0.1,0,-0.2,-0.4,-0.6,-0.7,-0.8,-0.9,-1,-1.2,-1.3,-1.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e0c57c', trim: 'ece7da', base: 'b4aa98', roof: '55565c', glass: '39434d', door: '4a3226' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-19,25],[25.5,25.4],[25.5,42.4],[-26.3,43.1],[-22,26]] },
      h: 14,
      floors: [4.6,5,4.4],
      face: {
        style: 'palazzo',
        bay: 3.6,
        w: 1.25,
        h: 0.55,
        lights: [2,3],
        surround: 'hood',
        trim: 'ece7da',
        frame: 'eeece4',
        rows: { "0": { surround: 'flat', h: 0.5 }, "2": { surround: 'pediment' } }
      },
      courses: [1],
      courseColor: 'ece7da',
      cornice: 'classical',
      corniceColor: 'ece7da',
      quoins: 'ece7da',
      base: { h: 0.8, color: 'b4aa98' },
      roof: { type: 'mansard', lower: 3, lowerRise: 4.6, upper: 26 }
    },
    {
      of: { ring: [[-34.6,5.1],[-19,2],[-12.2,24.9],[-19,25],[-26.3,43.1]] },
      h: 14,
      floors: [4.6,5,4.4],
      face: {
        style: 'palazzo',
        bay: 3.6,
        w: 1.25,
        h: 0.55,
        lights: [2,3],
        surround: 'hood',
        trim: 'ece7da',
        frame: 'eeece4',
        rows: { "0": { surround: 'flat', h: 0.5 }, "2": { surround: 'pediment' } }
      },
      courses: [1],
      courseColor: 'ece7da',
      cornice: 'classical',
      corniceColor: 'ece7da',
      quoins: 'ece7da',
      base: { h: 0.8, color: 'b4aa98' },
      roof: { type: 'mansard', lower: 2.6, lowerRise: 4.2, upper: 24 }
    },
    {
      of: { ring: [[-37.1,-10],[-18.5,-13],[-14.4,4.2],[-19,2],[-34.6,5.1]] },
      h: 14,
      floors: [4.6,5,4.4],
      face: {
        style: 'palazzo',
        bay: 3.6,
        w: 1.25,
        h: 0.55,
        lights: [2,3],
        surround: 'hood',
        trim: 'ece7da',
        frame: 'eeece4',
        rows: { "0": { surround: 'flat', h: 0.5 }, "2": { surround: 'pediment' } }
      },
      courses: [1],
      courseColor: 'ece7da',
      cornice: 'classical',
      corniceColor: 'ece7da',
      quoins: 'ece7da',
      base: { h: 0.8, color: 'b4aa98' },
      roof: { type: 'mansard', lower: 2.6, lowerRise: 4.2, upper: 24 }
    },
    {
      of: { ring: [[25.5,24],[32.5,24.5],[32.5,34],[25.5,42.4]] },
      h: 14,
      floors: [4.6,5,4.4],
      face: {
        style: 'palazzo',
        bay: 3.6,
        w: 1.25,
        h: 0.55,
        lights: [2,3],
        surround: 'hood',
        trim: 'ece7da',
        frame: 'eeece4',
        rows: { "0": { surround: 'flat', h: 0.5 }, "2": { surround: 'pediment' } }
      },
      courses: [1],
      courseColor: 'ece7da',
      cornice: 'classical',
      corniceColor: 'ece7da',
      quoins: 'ece7da',
      base: { h: 0.8, color: 'b4aa98' },
      roof: { type: 'hip', pitch: 40 }
    },
    {
      of: { ring: [[-36,-11],[-29,-22.5],[-31.9,-37.1],[0.5,-42.7],[3,-28.3],[-19.7,-24.1],[-18.5,-13]] },
      h: 11,
      floors: [5,4],
      face: { style: 'arched', bay: 4, w: 1.6, trim: 'ece7da' },
      courses: [1],
      courseColor: 'ece7da',
      cornice: 'classical',
      corniceColor: 'ece7da',
      quoins: 'ece7da',
      base: { h: 0.8, color: 'b4aa98' },
      roof: { type: 'hip', pitch: 38 }
    },
    {
      of: { rect: [3,43.2,11,3,0] },
      y: 0.02,
      h: 15.4,
      floors: [4.8,5.4,5.2],
      face: {
        style: 'palazzo',
        bay: 3.6,
        w: 1.25,
        h: 0.55,
        lights: [2,3],
        surround: 'hood',
        trim: 'ece7da',
        frame: 'eeece4',
        rows: { "0": { surround: 'flat', h: 0.5 }, "2": { surround: 'pediment' } }
      },
      courses: [1,2],
      courseColor: 'ece7da',
      cornice: 'classical',
      corniceColor: 'ece7da',
      quoins: 'ece7da',
      roof: { type: 'gable', pitch: 20, dir: 90 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 5,
      edge: 2,
      shape: 'baroque',
      h: 5.4,
      w: 9,
      thick: 0.6,
      urns: true,
      holes: [{"x":0,"y":1.4,"w":1.4,"h":1.8,"head":"round"}]
    },
    { t: 'door', mass: 5, edge: 2, w: 3, h: 4.2, head: 'round', surround: 'arch', color: '2e241c' },
    { t: 'relief', mass: 5, edge: 2, w: 5.6, y: 0.2, h: 4.9, d: 0.18, color: 'ece7da' },
    { t: 'dormers', mass: 0, edges: [2], bay: 6, w: 1.4, h: 1.8, roof: 'gable' },
    { t: 'dormers', mass: 1, bay: 7, w: 1.4, h: 1.6 },
    {
      t: 'tower',
      at: [3,37],
      w: 7.4,
      h: 28,
      stages: [3,1.2,1],
      shrink: 0.98,
      belfry: { n: 2, w: 1.1, h: 0.55 },
      clock: { r: 1.1 },
      cornice: 'classical',
      quoins: 'ece7da',
      top: 'none',
      color: 'e0c57c'
    },
    {
      t: 'dome',
      at: [3,37],
      y: 28,
      r: 3.9,
      n: 8,
      drum: 0.6,
      rise: 3.6,
      shape: 'onion',
      dome: '6f9e8a',
      roofSlot: 'wall',
      ribs: 8,
      wins: 0
    },
    {
      t: 'dome',
      at: [3,37],
      y: 33.4,
      r: 1.7,
      n: 8,
      drum: 2.6,
      columns: 8,
      rise: 2.2,
      shape: 'onion',
      dome: '6f9e8a',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 4
    },
    { t: 'turned', at: [34.5,27], slot: 'wall', color: 'e0c57c', layers: [[0,3.6],[18,3.6]] },
    { t: 'turned', at: [34.5,27], slot: 'trim', color: 'ece7da', near: 1, layers: [[4.8,3.9],[5.2,3.9]] },
    { t: 'turned', at: [34.5,27], slot: 'trim', color: 'ece7da', near: 1, layers: [[9.8,3.9],[10.200000000000001,3.9]] },
    { t: 'turned', at: [34.5,27], slot: 'trim', color: 'ece7da', near: 1, layers: [[14,3.9],[14.4,3.9]] },
    { t: 'turned', at: [34.5,27], slot: 'trim', color: 'ece7da', near: 1, layers: [[16.9,3.9],[17.299999999999997,3.9]] },
    { t: 'box', at: [37.57439018343476,6.6,25.225], size: [1.1,2,0.2], color: '39434d', deg: 60, slot: 'glass' },
    { t: 'box', at: [34.5,6.6,23.45], size: [1.1,2,0.2], color: '39434d', deg: 0, slot: 'glass' },
    { t: 'box', at: [31.42560981656524,6.6,25.225], size: [1.1,2,0.2], color: '39434d', deg: -60, slot: 'glass' },
    { t: 'box', at: [37.57439018343476,11.2,25.225], size: [1.1,2,0.2], color: '39434d', deg: 60, slot: 'glass' },
    { t: 'box', at: [34.5,11.2,23.45], size: [1.1,2,0.2], color: '39434d', deg: 0, slot: 'glass' },
    { t: 'box', at: [31.42560981656524,11.2,25.225], size: [1.1,2,0.2], color: '39434d', deg: -60, slot: 'glass' },
    { t: 'box', at: [37.57439018343476,15.2,25.225], size: [1.1,2,0.2], color: '39434d', deg: 60, slot: 'glass' },
    { t: 'box', at: [34.5,15.2,23.45], size: [1.1,2,0.2], color: '39434d', deg: 0, slot: 'glass' },
    { t: 'box', at: [31.42560981656524,15.2,25.225], size: [1.1,2,0.2], color: '39434d', deg: -60, slot: 'glass' },
    {
      t: 'dome',
      at: [34.5,27],
      y: 18,
      r: 3.7,
      n: 8,
      drum: 0.4,
      rise: 4.6,
      shape: 'onion',
      dome: '2e3034',
      roofSlot: 'wall',
      lantern: 2,
      lanternR: 0.9,
      finial: 'spire',
      finialH: 3.6,
      wins: 0
    },
    { t: 'chimneys', at: [[-10,34,23,1.6,1],[16,34,23,1.6,1],[-25,10,22.5,1.6,1]], pots: 2 }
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
