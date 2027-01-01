// Tianwan Nuclear Power Plant: A Tianwan reactor unit: the round grey concrete containment with a shallow dome, two red and white lattice-braced vent stacks beside it, and white halls with blue bands.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tianwan_nuclear_power_plant',
  title: 'Tianwan Nuclear Power Plant',
  anchor: [119.45972222,34.68694444],
  heading: 0,
  description: 'A Tianwan reactor unit: the round grey concrete containment with a shallow dome, two red and white lattice-braced vent stacks beside it, and white halls with blue bands.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-29.1,-69.54],[-126.32,-69.54],[-144.73,-41.3],[-117.24,-23.63],[-133.44,1.42],[-91.95,27.93]]}],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'e6e6e2', wall2: 'b8b4ac', trim: '3d6ea8', roof: 'a8aaac', base: '8c8a84', glass: '3c5872' },
  mat: { wall: 'metal_painted', wall2: 'concrete_plain', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 15,
      floors: 3,
      slot: 'wall2',
      face: { style: 'modern', bay: 6, w: 2, h: 0.35 },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-100,-1,56,26,32] },
      h: 30,
      floors: 4,
      face: { style: 'ribbon', h: 0.18, sillAt: 0.5 },
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [-104,-50,30,24,0] },
      h: 26,
      floors: 4,
      slot: 'wall2',
      face: { style: 'modern', bay: 5, w: 1.6, h: 0.3 },
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-73,-36],
      layers: [[15,22],[50,22],[50,23],[52.5,23],[52.5,21.6],[56,19],[59.5,13],[61.6,6],[62.2,0.4]],
      color: 'b8b4ac',
      near: 0,
      n: 24
    },
    { t: 'turned', at: [-73,-36], layers: [[45,22.25],[47,22.25]], color: '908c84', near: 1, n: 32 },
    { t: 'turned', at: [-46,-46], layers: [[0,2],[9.5,1.925]], color: 'e8e6e0', near: 0, n: 6 },
    { t: 'turned', at: [-46,-46], layers: [[9.5,1.925],[19,1.85]], color: 'b4382c', near: 0, n: 6 },
    { t: 'turned', at: [-46,-46], layers: [[19,1.85],[28.5,1.775]], color: 'e8e6e0', near: 0, n: 6 },
    { t: 'turned', at: [-46,-46], layers: [[28.5,1.775],[38,1.7]], color: 'b4382c', near: 0, n: 6 },
    { t: 'turned', at: [-46,-46], layers: [[38,1.7],[47.5,1.625]], color: 'e8e6e0', near: 0, n: 6 },
    { t: 'turned', at: [-46,-46], layers: [[47.5,1.625],[57,1.55]], color: 'b4382c', near: 0, n: 6 },
    { t: 'turned', at: [-46,-46], layers: [[57,1.55],[66.5,1.475]], color: 'e8e6e0', near: 0, n: 6 },
    { t: 'turned', at: [-46,-46], layers: [[66.5,1.475],[76,1.4]], color: 'b4382c', near: 0, n: 6 },
    { t: 'turned', at: [-46,-26], layers: [[0,2],[9.5,1.925]], color: 'e8e6e0', near: 0, n: 6 },
    { t: 'turned', at: [-46,-26], layers: [[9.5,1.925],[19,1.85]], color: 'b4382c', near: 0, n: 6 },
    { t: 'turned', at: [-46,-26], layers: [[19,1.85],[28.5,1.775]], color: 'e8e6e0', near: 0, n: 6 },
    { t: 'turned', at: [-46,-26], layers: [[28.5,1.775],[38,1.7]], color: 'b4382c', near: 0, n: 6 },
    { t: 'turned', at: [-46,-26], layers: [[38,1.7],[47.5,1.625]], color: 'e8e6e0', near: 0, n: 6 },
    { t: 'turned', at: [-46,-26], layers: [[47.5,1.625],[57,1.55]], color: 'b4382c', near: 0, n: 6 },
    { t: 'turned', at: [-46,-26], layers: [[57,1.55],[66.5,1.475]], color: 'e8e6e0', near: 0, n: 6 },
    { t: 'turned', at: [-46,-26], layers: [[66.5,1.475],[76,1.4]], color: 'b4382c', near: 0, n: 6 },
    {
      t: 'rods',
      lines: [
        [[-40.065,0,-40.065],[-44.3,68,-44.3],0.35],
        [[-51.935,0,-40.065],[-47.7,68,-44.3],0.35],
        [[-51.935,0,-51.935],[-47.7,68,-47.7],0.35],
        [[-40.065,0,-51.935],[-44.3,68,-47.7],0.35]
      ],
      color: 'b4382c',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-40.065,0,-20.064999999999998],[-44.3,68,-24.3],0.35],
        [[-51.935,0,-20.064999999999998],[-47.7,68,-24.3],0.35],
        [[-51.935,0,-31.935000000000002],[-47.7,68,-27.7],0.35],
        [[-40.065,0,-31.935000000000002],[-44.3,68,-27.7],0.35]
      ],
      color: 'b4382c',
      near: 1
    },
    { t: 'box', at: [-100,26,-1], size: [40,1.6,25.4], color: '3d6ea8', deg: 32, slot: 'trim' },
    { t: 'box', at: [-100,0,-1], size: [56.4,3,26.4], color: '3d6ea8', deg: 32, slot: 'trim' }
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
