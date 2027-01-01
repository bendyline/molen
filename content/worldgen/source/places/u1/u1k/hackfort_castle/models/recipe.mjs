// Hackfort Castle: Hackfort Castle near Vorden: a three-storey brick house with a dark hip roof between two round towers with bell-shaped caps and open lanterns, and a pale pedimented centre on the entrance front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hackfort_castle',
  title: 'Hackfort Castle',
  anchor: [6.2766223,52.1002156],
  heading: 7,
  description: 'Hackfort Castle near Vorden: a three-storey brick house with a dark hip roof between two round towers with bell-shaped caps and open lanterns, and a pale pedimented centre on the entrance front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '966b58', wall2: 'c4b6a2', trim: 'e4ded0', roof: '4a4a4e', base: '807668', glass: '37424a', door: '2f3a30' },
  mat: { wall: 'brick', wall2: 'plaster_lime', roof: 'slate', trim: 'stone_limestone', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [3.9,-0.3,22,26.4,0] },
      h: 10,
      floors: [3.6,3.4,3],
      face: { style: 'classical', bay: 3.2, w: 1.3, h: 0.6, lights: [2,3], surround: 'flat', trim: 'e4ded0', frame: 'eeeae0' },
      base: { h: 0.9 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 32, over: 0.4, top: 4.2 }
    },
    {
      of: { rect: [15,-0.3,0.6,5.8,0] },
      y: 0.02,
      h: 10,
      floors: [3.6,3.4,3],
      color: 'c4b6a2',
      face: { style: 'classical', bay: 1.8, w: 1.05, h: 0.6, lights: [2,3], surround: 'flat', trim: 'e4ded0', frame: 'eeeae0' },
      faces: { "3": 'blank' },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-9,11.6,9,6,-45] },
      h: 7.6,
      floors: 2,
      face: { style: 'classical', bay: 3.2, w: 1.3, h: 0.6, lights: [2,3], surround: 'flat', trim: 'e4ded0', frame: 'eeeae0' },
      base: { h: 0.9 },
      roof: { type: 'gable', pitch: 40 }
    }
  ],
  parts: [
    { t: 'turned', at: [13.6,-15.9], slot: 'wall', color: '966b58', layers: [[-0.5,3.05],[1,2.9],[11.4,2.9]] },
    { t: 'turned', at: [13.6,-15.9], slot: 'trim', color: 'd8d0c0', layers: [[11.3,3],[11.75,3.1999999999999997]] },
    {
      t: 'turned',
      at: [13.6,-15.9],
      slot: 'roof',
      color: '4a4a4e',
      layers: [[11.75,3.3],[12.6,2.9499999999999997],[14,2.088],[15.100000000000001,0.986],[15.5,0.9]]
    },
    { t: 'turned', at: [13.6,-15.9], slot: 'trim', color: 'e4ded0', layers: [[15.5,0.85],[16.9,0.85]] },
    {
      t: 'turned',
      at: [13.6,-15.9],
      slot: 'roof',
      color: '4a4a4e',
      layers: [[16.9,1.1],[17.5,0.9],[18,0.3],[18.4,0.08]]
    },
    { t: 'finial', at: [13.6,-15.9], y: 18.3, h: 1.4, kind: 'spire' },
    { t: 'box', at: [13.6,2.4,-13], size: [0.8,1.4,0.16], deg: 0, slot: 'glass' },
    { t: 'box', at: [13.6,5.8,-13], size: [0.8,1.4,0.16], deg: 0, slot: 'glass' },
    { t: 'box', at: [13.6,9,-13], size: [0.8,1.4,0.16], deg: 0, slot: 'glass' },
    { t: 'box', at: [16.5,2.4,-15.9], size: [0.8,1.4,0.16], deg: -90, slot: 'glass' },
    { t: 'box', at: [16.5,5.8,-15.9], size: [0.8,1.4,0.16], deg: -90, slot: 'glass' },
    { t: 'box', at: [16.5,9,-15.9], size: [0.8,1.4,0.16], deg: -90, slot: 'glass' },
    { t: 'box', at: [13.6,2.4,-18.8], size: [0.8,1.4,0.16], deg: -180, slot: 'glass' },
    { t: 'box', at: [13.6,5.8,-18.8], size: [0.8,1.4,0.16], deg: -180, slot: 'glass' },
    { t: 'box', at: [13.6,9,-18.8], size: [0.8,1.4,0.16], deg: -180, slot: 'glass' },
    { t: 'box', at: [10.7,2.4,-15.9], size: [0.8,1.4,0.16], deg: -270, slot: 'glass' },
    { t: 'box', at: [10.7,5.8,-15.9], size: [0.8,1.4,0.16], deg: -270, slot: 'glass' },
    { t: 'box', at: [10.7,9,-15.9], size: [0.8,1.4,0.16], deg: -270, slot: 'glass' },
    { t: 'turned', at: [-13.6,16.2], slot: 'wall', color: '966b58', layers: [[-0.5,3.85],[1,3.7],[11.8,3.7]] },
    {
      t: 'turned',
      at: [-13.6,16.2],
      slot: 'trim',
      color: 'd8d0c0',
      layers: [[11.700000000000001,3.8000000000000003],[12.15,4]]
    },
    {
      t: 'turned',
      at: [-13.6,16.2],
      slot: 'roof',
      color: '4a4a4e',
      layers: [[12.15,4.1000000000000005],[13,3.75],[14.4,2.664],[15.5,1.2580000000000002],[15.9,0.9]]
    },
    { t: 'turned', at: [-13.6,16.2], slot: 'trim', color: 'e4ded0', layers: [[15.9,0.85],[17.3,0.85]] },
    {
      t: 'turned',
      at: [-13.6,16.2],
      slot: 'roof',
      color: '4a4a4e',
      layers: [[17.3,1.1],[17.9,0.9],[18.4,0.3],[18.8,0.08]]
    },
    { t: 'finial', at: [-13.6,16.2], y: 18.700000000000003, h: 1.4, kind: 'spire' },
    { t: 'box', at: [-13.6,2.4,19.9], size: [0.8,1.4,0.16], deg: 0, slot: 'glass' },
    { t: 'box', at: [-13.6,5.8,19.9], size: [0.8,1.4,0.16], deg: 0, slot: 'glass' },
    { t: 'box', at: [-13.6,9,19.9], size: [0.8,1.4,0.16], deg: 0, slot: 'glass' },
    { t: 'box', at: [-9.899999999999999,2.4,16.2], size: [0.8,1.4,0.16], deg: -90, slot: 'glass' },
    { t: 'box', at: [-9.899999999999999,5.8,16.2], size: [0.8,1.4,0.16], deg: -90, slot: 'glass' },
    { t: 'box', at: [-9.899999999999999,9,16.2], size: [0.8,1.4,0.16], deg: -90, slot: 'glass' },
    { t: 'box', at: [-13.6,2.4,12.5], size: [0.8,1.4,0.16], deg: -180, slot: 'glass' },
    { t: 'box', at: [-13.6,5.8,12.5], size: [0.8,1.4,0.16], deg: -180, slot: 'glass' },
    { t: 'box', at: [-13.6,9,12.5], size: [0.8,1.4,0.16], deg: -180, slot: 'glass' },
    { t: 'box', at: [-17.3,2.4,16.2], size: [0.8,1.4,0.16], deg: -270, slot: 'glass' },
    { t: 'box', at: [-17.3,5.8,16.2], size: [0.8,1.4,0.16], deg: -270, slot: 'glass' },
    { t: 'box', at: [-17.3,9,16.2], size: [0.8,1.4,0.16], deg: -270, slot: 'glass' },
    { t: 'gable', mass: 0, edge: 1, w: 5.8, h: 0.3, rise: 2, out: 0.35, window: false },
    { t: 'door', mass: 0, edge: 1, w: 1.8, h: 3.2, y: 0.9, surround: 'pediment' },
    { t: 'steps', mass: 0, edge: 1, n: 5, w: 4, h: 0.9, out: 1.8 },
    { t: 'chimneys', at: [[-2,-6,16.4,1.3,0.8],[3,4,16.4,1.3,0.8],[9,-4,16,0.8,1.3],[9,7,16,0.8,1.3]], color: '8a5c4a' }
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
