// National Wrestling Hall of Fame and Museum: A low red-brick hall on Hall of Fame Avenue in Stillwater: tall brick piers with dark glass between them, a tan cornice under a low roof, a projecting entrance canopy and the pink granite name stone with two wrestlers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_wrestling_hall_of_fame_and_museum',
  title: 'National Wrestling Hall of Fame and Museum',
  anchor: [-97.06330556,36.12652246],
  heading: 0,
  description: 'A low red-brick hall on Hall of Fame Avenue in Stillwater: tall brick piers with dark glass between them, a tan cornice under a low roof, a projecting entrance canopy and the pink granite name stone with two wrestlers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-35.65,11.49],[-7.67,11.25],[-7.67,10.76],[35.25,10.76],[35.25,-6.36],[-7.43,-6.36],[-7.43,-11.42],[-13.7,-11.42],[-13.7,-6.36],[-35.65,-6.36]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: '98604a', trim: 'c9b99c', roof: '55504c', base: '8a5642', glass: '232c32', door: '2a2c2e' },
  mat: { wall: 'brick', roof: 'shingle_asphalt', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 5.2,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 2.3, h: 0.66, sillAt: 0.14, surround: 'none', frame: '2a2c2e', glass: '232c32' },
      base: { h: 0.5 },
      pilasters: { bay: 4, w: 0.9, d: 0.35, slot: 'wall', color: '98604a', caps: false, under: 0.1 },
      cornice: 'band',
      corniceScale: 1.1,
      corniceColor: 'c9b99c',
      roof: { type: 'hip', pitch: 17, over: 0.5, top: 1.8 }
    },
    { of: { rect: [-2.5,11.3,9,4.6,0] }, y: 0.02, h: 0.1, face: 'blank', base: false, roof: { type: 'none' } }
  ],
  parts: [
    { t: 'box', at: [-2.5,4.1,12.6], size: [10,0.55,4.2], color: 'c9b99c', deg: 0 },
    { t: 'box', at: [-2.5,4.65,12.6], size: [9.4,0.25,3.8], color: '55504c', deg: 0 },
    { t: 'box', at: [-6.9,0,14], size: [0.9,4.1,0.9], color: '98604a', deg: 0 },
    { t: 'box', at: [1.9,0,14], size: [0.9,4.1,0.9], color: '98604a', deg: 0 },
    { t: 'door', edge: 2, x: 5.2, w: 3, h: 3.2, color: '232c32' },
    { t: 'box', at: [5,0,19], size: [0.35,0.9,0.35], color: '8a5030', deg: 0 },
    { t: 'box', at: [8.2,0,19], size: [0.35,0.9,0.35], color: '8a5030', deg: 0 },
    { t: 'box', at: [6.6,0.9,19], size: [4.8,1.7,0.3], color: 'b08c86', deg: 0 },
    { t: 'box', at: [6.6,1.95,19.18], size: [3.4,0.32,0.04], color: '5a3c38', deg: 0 },
    { t: 'box', at: [6.6,1.35,19.18], size: [2.2,0.32,0.04], color: '5a3c38', deg: 0 },
    { t: 'box', at: [4.7,1.15,19.18], size: [0.5,0.7,0.04], color: '5a3c38', deg: 0 },
    { t: 'box', at: [8.5,1.15,19.18], size: [0.5,0.7,0.04], color: '5a3c38', deg: 0 }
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
