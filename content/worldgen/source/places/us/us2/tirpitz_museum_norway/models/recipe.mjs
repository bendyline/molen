// Tirpitz Museum (Norway): Tirpitz Museum at Kåfjord: a long black-tarred log house with white window frames and white gable boards, a white name sign over the door and a wooden ramp.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tirpitz_museum_norway',
  title: 'Tirpitz Museum (Norway)',
  anchor: [23.01634734,69.93062763],
  heading: -67.38,
  description: 'Tirpitz Museum at Kåfjord: a long black-tarred log house with white window frames and white gable boards, a white name sign over the door and a wooden ramp.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-12.96,5.6],[12.93,5.13],[12.75,-6.22],[-13.18,-5.86]]}], parts: [] };

const design = {
  front: 1,
  tone: { wall: '33302d', trim: 'eeece4', roof: '5c5e60', base: 'b9b4a8', glass: '39444c', door: 'e8e6de' },
  mat: { wall: 'wood_log', roof: 'metal_standing_seam', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.3, w: 1.15, h: 0.46, sillAt: 0.3, frame: 'eeece4', trim: 'eeece4', surround: 'flat' },
      faces: {
        "1": { style: 'cottage', bay: 4.2, w: 1.2, h: 0.46, sillAt: 0.3, frame: 'eeece4', trim: 'eeece4', surround: 'flat', n: 2 }
      },
      base: { h: 0.45 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, over: 0.55, verge: 'board', gableColor: '33302d' }
    }
  ],
  parts: [
    { t: 'door', edge: 1, w: 1.5, h: 2.4, y: 0.4, color: 'e8e6de' },
    { t: 'box', at: [13.05,3,-0.4], size: [0.12,0.6,3.4], color: 'eeece4', deg: 0, near: 1 },
    { t: 'box', at: [13.14,3.12,-1.8], size: [0.04,0.34,0.2], color: '2a2826', deg: 0, near: 2 },
    { t: 'box', at: [13.14,3.12,-1.49], size: [0.04,0.34,0.2], color: '2a2826', deg: 0, near: 2 },
    { t: 'box', at: [13.14,3.12,-1.1800000000000002], size: [0.04,0.34,0.2], color: '2a2826', deg: 0, near: 2 },
    { t: 'box', at: [13.14,3.12,-0.8700000000000001], size: [0.04,0.34,0.2], color: '2a2826', deg: 0, near: 2 },
    { t: 'box', at: [13.14,3.12,-0.56], size: [0.04,0.34,0.2], color: '2a2826', deg: 0, near: 2 },
    { t: 'box', at: [13.14,3.12,-0.25], size: [0.04,0.34,0.2], color: '2a2826', deg: 0, near: 2 },
    { t: 'box', at: [13.14,3.12,0.05999999999999983], size: [0.04,0.34,0.2], color: '2a2826', deg: 0, near: 2 },
    { t: 'box', at: [13.14,3.12,0.3699999999999999], size: [0.04,0.34,0.2], color: '2a2826', deg: 0, near: 2 },
    { t: 'box', at: [13.14,3.12,0.6799999999999999], size: [0.04,0.34,0.2], color: '2a2826', deg: 0, near: 2 },
    { t: 'box', at: [13.14,3.12,0.99], size: [0.04,0.34,0.2], color: '2a2826', deg: 0, near: 2 },
    { t: 'box', at: [13.02,4.15,-0.4], size: [0.14,1,1.5], color: 'eeece4', deg: 0, near: 1 },
    { t: 'box', at: [13.11,4.25,-0.4], size: [0.05,0.8,1.3], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [13.02,0,-5.85], size: [0.14,3.7,0.22], color: 'eeece4', deg: 0 },
    { t: 'box', at: [13.02,0,5.1], size: [0.14,3.7,0.22], color: 'eeece4', deg: 0 },
    { t: 'box', at: [13.9,0,-0.4], size: [1.7,0.42,3], color: '8a7a62', deg: 0, near: 1 },
    { t: 'box', at: [14.1,0,2.6], size: [1.3,0.22,3.2], color: '8a7a62', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '8a8478',
      lines: [
        [[14.75,1.4,-1.8],[14.75,0.9,4.4],0.06],
        [[14.75,0,-1.8],[14.75,1.4,-1.8],0.06],
        [[14.75,0,-0.25],[14.75,1.2799999999999998,-0.25],0.06],
        [[14.75,0,1.3],[14.75,1.16,1.3],0.06],
        [[14.75,0,2.8500000000000005],[14.75,1.04,2.8500000000000005],0.06],
        [[14.75,0,4.4],[14.75,0.9199999999999999,4.4],0.06]
      ],
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [13.3,0.4,0.9], size: [0.08,1,0.9], color: '2b6a9a', deg: 0, near: 1 }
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
