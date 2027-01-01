// The Last House of William Saroyan: Low 1960s ranch house in tan stucco with a brown shingle roof and a wide white garage door in a low front gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'william_saroyan_house_museum',
  title: 'The Last House of William Saroyan',
  anchor: [-119.84282243,36.78986856],
  heading: 0,
  description: 'Low 1960s ranch house in tan stucco with a brown shingle roof and a wide white garage door in a low front gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c2ab98', trim: 'e8e2d6', roof: '7a6652', base: 'a89a88', glass: '3a444c', door: 'b39880' },
  mat: { wall: 'stucco', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [-0.25,2.625,16.2,10.05,180] },
      h: 2.75,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 1.6, h: 0.45 },
      faces: { "0": 'blank' },
      cornice: 'eaves',
      corniceColor: 'e8e2d6',
      roof: { type: 'hip', pitch: 17, over: 0.55 }
    },
    {
      of: { rect: [4.625,-4,6.65,7,180] },
      h: 2.85,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      corniceColor: 'e8e2d6',
      roof: { type: 'gable', pitch: 16, dir: 90, over: 0.45 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [4.75,0.02,-7.55], size: [4.9,2.2,0.1], color: 'ecebe6', slot: 'paint' },
    { t: 'box', at: [4.75,0.55,-7.62], size: [4.9,0.04,0.03], color: 'c9c8c2', slot: 'paint' },
    { t: 'box', at: [4.75,1.1,-7.62], size: [4.9,0.04,0.03], color: 'c9c8c2', slot: 'paint' },
    { t: 'box', at: [4.75,1.65,-7.62], size: [4.9,0.04,0.03], color: 'c9c8c2', slot: 'paint' },
    { t: 'box', at: [1.85,1.2,-7.56], size: [0.42,0.75,0.08], color: '4c3a2c', slot: 'paint' },
    { t: 'box', at: [1.9,0.35,-7.9], size: [0.8,0.6,0.06], color: 'eeeeea', slot: 'paint' },
    { t: 'door', at: [-0.1,-2.44], deg: 180, w: 1.05, h: 2.2, color: 'a88a70' },
    { t: 'window', head: 'flat', at: [-3.1,-2.44], deg: 180, y: 1, w: 1.7, h: 1.05, lights: [3,1], frame: 'e8e2d6' },
    { t: 'window', head: 'flat', at: [-6.2,-2.44], deg: 180, y: 0.9, w: 2, h: 1.2, lights: [3,1], frame: 'e8e2d6' },
    { t: 'box', at: [-8.5,0,-2.6], size: [0.12,1.8,0.6], color: '8a6844', slot: 'paint' }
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
