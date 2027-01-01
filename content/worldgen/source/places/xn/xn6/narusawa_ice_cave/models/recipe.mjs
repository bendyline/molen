// Narusawa Ice Cave: The entrance house of the Narusawa Ice Cave: a dark timber shop and ticket hall under two steep pale metal roofs meeting at a right angle, cream plaster gables crossed by dark braces, a small dormer at the valley and a railed wooden deck with the entrance sign.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'narusawa_ice_cave',
  title: 'Narusawa Ice Cave',
  anchor: [138.66691285,35.47492883],
  heading: -36.4692,
  description: 'The entrance house of the Narusawa Ice Cave: a dark timber shop and ticket hall under two steep pale metal roofs meeting at a right angle, cream plaster gables crossed by dark braces, a small dormer at the valley and a railed wooden deck with the entrance sign.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '45302a', trim: '34241f', base: '6a625a', roof: 'bfc0bc', glass: '2a2624', door: '3a2a22' },
  mat: { wall: 'wood_vertical', roof: 'metal_standing_seam', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-6.2,1.9000000000000004,14.4,13,0] },
      h: 3.8,
      face: { style: 'modern', bay: 2.2, w: 1.5, h: 0.55, frame: '7a5c48' },
      timber: { from: 1, gable: true, color: '45302a', gap: 2.2, braces: 'all' },
      cornice: 'eaves',
      base: { h: 0.5 },
      roof: { type: 'gable', pitch: 42, over: 1, verge: 'board', color: 'bfc0bc', cap: '8e8e8a', gableColor: 'd8d2c0', dir: 0 }
    },
    {
      of: { rect: [6.1000000000000005,-0.09999999999999964,15.4,17,0] },
      h: 3.8,
      face: { style: 'modern', bay: 2.2, w: 1.5, h: 0.55, frame: '7a5c48' },
      timber: { from: 1, gable: true, color: '45302a', gap: 2.2, braces: 'all' },
      cornice: 'eaves',
      base: { h: 0.5 },
      roof: { type: 'gable', pitch: 42, over: 1, verge: 'board', color: 'bfc0bc', cap: '8e8e8a', gableColor: 'd8d2c0', dir: 90 }
    }
  ],
  parts: [
    { t: 'box', at: [-8.2,0,-6.2], size: [13,0.6,3], color: '5a4236' },
    {
      t: 'rods',
      color: '45302a',
      lines: [
        [[-14.7,1.55,-7.7],[-1.9,1.55,-7.7],0.08],
        [[-14.6,0.6,-7.7],[-14.6,1.55,-7.7],0.06],
        [[-13.45,0.6,-7.7],[-13.45,1.55,-7.7],0.06],
        [[-12.3,0.6,-7.7],[-12.3,1.55,-7.7],0.06],
        [[-11.15,0.6,-7.7],[-11.15,1.55,-7.7],0.06],
        [[-10,0.6,-7.7],[-10,1.55,-7.7],0.06],
        [[-8.85,0.6,-7.7],[-8.85,1.55,-7.7],0.06],
        [[-7.7,0.6,-7.7],[-7.7,1.55,-7.7],0.06],
        [[-6.550000000000001,0.6,-7.7],[-6.550000000000001,1.55,-7.7],0.06],
        [[-5.4,0.6,-7.7],[-5.4,1.55,-7.7],0.06],
        [[-4.25,0.6,-7.7],[-4.25,1.55,-7.7],0.06],
        [[-3.0999999999999996,0.6,-7.7],[-3.0999999999999996,1.55,-7.7],0.06],
        [[-1.950000000000001,0.6,-7.7],[-1.950000000000001,1.55,-7.7],0.06]
      ]
    },
    { t: 'box', at: [-4.4,5.3,-2.6], size: [1.9,1.9,1.8], color: 'd8d2c0' },
    { t: 'box', at: [-4.4,5.9,-3.55], size: [1,0.9,0.12], color: '2a2624' },
    {
      t: 'sheet',
      color: 'bfc0bc',
      faces: [
        [[-5.7,7,-3.9],[-4.4,8.1,-3.9],[-4.4,8.1,-0.9],[-5.7,7,-0.9]],
        [[-4.4,8.1,-3.9],[-3.1,7,-3.9],[-3.1,7,-0.9],[-4.4,8.1,-0.9]]
      ]
    },
    { t: 'box', at: [-9.5,0.9,-7.85], size: [4.8,1.3,0.1], color: 'eae8e0' },
    { t: 'sign', at: [-9.5,-7.95], deg: 180, y: 1.3, h: 0.42, text: 'ICE CAVE ENTRANCE', color: '22201e', w: 4.4 },
    { t: 'box', at: [-3,3.9,-4.85], size: [2.6,0.9,0.1], color: '2a201c' },
    { t: 'sign', at: [-3,-4.95], deg: 180, y: 4.15, h: 0.35, text: 'ICE CAVE', color: 'e8e4d8', w: 2.3 },
    { t: 'door', mass: 0, edge: 1, w: 2.4, h: 2.6, y: 0.5, color: '2a1e1a' }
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
