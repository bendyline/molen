// Taras Shevchenko National Museum: The Taras Shevchenko National Museum on Shevchenko Boulevard, Kyiv, in the former Tereshchenko mansion: a pale gray-white two-storey palazzo on a rusticated ground floor, round-headed upper windows between pilasters, a deep cornice and a green metal roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'taras_shevchenko_national_museum',
  title: 'Taras Shevchenko National Museum',
  anchor: [30.51573513,50.44349275],
  heading: 14.036,
  description: 'The Taras Shevchenko National Museum on Shevchenko Boulevard, Kyiv, in the former Tereshchenko mansion: a pale gray-white two-storey palazzo on a rusticated ground floor, round-headed upper windows between pilasters, a deep cornice and a green metal roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[31.34,17.67],[31.48,7.24],[28.15,7.29],[28.11,0.84],[0.86,0.79],[0.86,-3.13],[-9.52,-3.08],[-9.57,0.65],[-14.88,0.61],[-14.82,-17.24],[-30.93,-17.34],[-31.06,17.39]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 11,
  tone: { wall: 'd2d1c8', trim: 'e8e6dc', roof: '6f9a80', base: 'a6a398', glass: '303c46', door: '4a3226' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: [5.6,6.4],
      face: {
        style: 'palazzo',
        bay: 3.9,
        w: 1.7,
        h: 0.66,
        lights: [2,4],
        head: 'round',
        surround: 'arch',
        frame: 'ece9df',
        trim: 'e8e6dc',
        rows: { "0": { head: 'segment', surround: 'flat', h: 0.56, lights: [2,3] }, "1": { head: 'round', surround: 'arch' } }
      },
      base: { h: 1.6, out: 0.16 },
      courses: true,
      quoins: 'e8e6dc',
      cornice: 'classical',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'hip', pitch: 20, over: 0.35 }
    },
    {
      of: { rect: [0.2,17.5,14.8,1.2,0] },
      y: 0.02,
      h: 12.2,
      floors: [5.6,6.4],
      face: {
        style: 'palazzo',
        bay: 3.5,
        w: 1.8,
        h: 0.68,
        lights: [2,4],
        head: 'round',
        surround: 'arch',
        frame: 'ece9df',
        trim: 'e8e6dc',
        edge: 0.2,
        rows: { "0": { head: 'segment', surround: 'flat', h: 0.56, lights: [2,3] }, "1": { head: 'round', surround: 'arch' } }
      },
      color: 'd8d7ce',
      base: { h: 1.6, out: 0.16 },
      courses: true,
      cornice: 'classical',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'box', at: [-6.8,5.8,18.2], size: [0.5,5.6,0.26], color: 'e8e6dc' },
    { t: 'box', at: [-3.3,5.8,18.2], size: [0.5,5.6,0.26], color: 'e8e6dc' },
    { t: 'box', at: [0.2,5.8,18.2], size: [0.5,5.6,0.26], color: 'e8e6dc' },
    { t: 'box', at: [3.7,5.8,18.2], size: [0.5,5.6,0.26], color: 'e8e6dc' },
    { t: 'box', at: [7.2,5.8,18.2], size: [0.5,5.6,0.26], color: 'e8e6dc' },
    { t: 'door', mass: 1, edge: 0, u: 0.5, w: 2.2, h: 4.2, head: 'round', hood: true },
    { t: 'chimneys', at: [[-22,4,15.5,0.9,0.9],[-8,8,15.5,0.9,0.9],[15,9,15.5,0.9,0.9]], color: 'cfcdc2' }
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
