// The Enchanted Tiki Room (Under New Management): The Magic Kingdom's Enchanted Tiki Room in Adventureland: a low thatched Polynesian hall and a tall tower of six red-walled tiers, each under its own flared thatch roof, with carved tiki posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_enchanted_tiki_room_under_new_management',
  title: 'The Enchanted Tiki Room (Under New Management)',
  anchor: [-81.58389489,28.41843534],
  heading: 0,
  description: 'The Magic Kingdom\'s Enchanted Tiki Room in Adventureland: a low thatched Polynesian hall and a tall tower of six red-walled tiers, each under its own flared thatch roof, with carved tiki posts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[8.82,-11.83],[8.82,-13.15],[5.15,-13.15],[4.88,-16.04],[-14.29,-16.04],[-16.65,-13.15],[-16.65,-10.26],[-14.81,-10.26],[-14.81,-5.27],[-17.96,-5.01],[-17.96,3.13],[-16.39,2.87],[-16.39,4.45],[-19.01,4.45],[-19.01,7.86],[-16.39,7.86],[-16.39,15.21],[-12.71,15.48],[-12.71,13.9],[3.04,13.9],[3.04,16],[10.66,16.26],[10.4,5.5],[19.06,5.23],[19.06,-8.68],[13.55,-9.21],[13.81,-11.83]]
    }
  ],
  parts: []
};

const design = {
  front: 23,
  ground: false,
  tone: { wall: '9a6e46', trim: '5a3a24', roof: '7a5e3c', base: '6a5038', glass: '2c241c', door: '4a2c18' },
  mat: { wall: 'wood_vertical', roof: 'thatch' },
  masses: [
    {
      of: 'plan',
      h: 4.2,
      floors: 1,
      face: { style: 'slits', bay: 3.4 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 32, over: 1.2, top: 3.2 }
    },
    {
      of: { rect: [4,1,15,15,0] },
      y: 4.2,
      h: 2.4,
      floors: 1,
      face: 'blank',
      roof: { type: 'hip', pitch: 36, over: 1.6 }
    },
    {
      of: { rect: [20.5,23,10,10,33] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.6, h: 0.6 },
      roof: { type: 'flared', pitch: 30, over: 2.4, lift: 0.5, rise: 2.8 }
    },
    {
      of: { rect: [20.5,23,7.6,7.6,33] },
      y: 7.5,
      h: 1.7,
      floors: 1,
      color: 'a8482c',
      face: { style: 'slits', bay: 0.9, glass: '3a1c14' },
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 1.7, lift: 0.5, rise: 1.5 }
    },
    {
      of: { rect: [20.5,23,6.6499999999999995,6.6499999999999995,33] },
      y: 10.3,
      h: 1.7,
      floors: 1,
      color: 'a8482c',
      face: { style: 'slits', bay: 0.9, glass: '3a1c14' },
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 1.58, lift: 0.5, rise: 1.42 }
    },
    {
      of: { rect: [20.5,23,5.699999999999999,5.699999999999999,33] },
      y: 13.100000000000001,
      h: 1.7,
      floors: 1,
      color: 'a8482c',
      face: { style: 'slits', bay: 0.9, glass: '3a1c14' },
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 1.46, lift: 0.5, rise: 1.34 }
    },
    {
      of: { rect: [20.5,23,4.75,4.75,33] },
      y: 15.900000000000002,
      h: 1.7,
      floors: 1,
      color: 'a8482c',
      face: { style: 'slits', bay: 0.9, glass: '3a1c14' },
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 1.3399999999999999, lift: 0.5, rise: 1.26 }
    },
    {
      of: { rect: [20.5,23,3.8,3.8,33] },
      y: 18.700000000000003,
      h: 1.7,
      floors: 1,
      color: 'a8482c',
      face: { style: 'slits', bay: 0.9, glass: '3a1c14' },
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 1.22, lift: 0.5, rise: 1.18 }
    },
    {
      of: { rect: [20.5,23,2.8499999999999996,2.8499999999999996,33] },
      y: 21.500000000000004,
      h: 1.7,
      floors: 1,
      color: 'a8482c',
      face: { style: 'slits', bay: 0.9, glass: '3a1c14' },
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 1.1, lift: 0.5, rise: 1.1 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [20.5,23],
      slot: 'roof',
      n: 8,
      layers: [[23.100000000000005,1.2],[24.700000000000003,0.35],[25.100000000000005,0.12]]
    },
    { t: 'rods', color: 'c8a24a', lines: [[[20.5,24.900000000000006,23],[20.5,26.900000000000006,23],0.12]] },
    { t: 'door', mass: 0, edge: 23, w: 4.4, h: 3.4, steps: 1 },
    { t: 'turned', at: [24,10], color: '6a3a20', layers: [[0,0.4],[1.2,0.3],[2,0.5],[3,0.35],[3.4,0.1]] },
    { t: 'turned', at: [24,-6], color: '6a3a20', layers: [[0,0.4],[1.2,0.3],[2,0.5],[3,0.35],[3.4,0.1]] },
    { t: 'turned', at: [22,16], color: '6a3a20', layers: [[0,0.4],[1.2,0.3],[2,0.5],[3,0.35],[3.4,0.1]] }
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
