// Hamamatsu Museum of Musical Instruments: A low building of salmon-pink tiles with small square windows over a glazed ground floor, a tall glass hall with coloured panels and a blue name pylon at the entrance, and a white wire tree by the street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hamamatsu_museum_of_musical_instruments',
  title: 'Hamamatsu Museum of Musical Instruments',
  anchor: [137.73848381,34.70661094],
  heading: -9.806,
  description: 'A low building of salmon-pink tiles with small square windows over a glazed ground floor, a tall glass hall with coloured panels and a blue name pylon at the entrance, and a white wire tree by the street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-49.14,-10.78],[-47.67,-6.29],[-41.97,-1.83],[-31.75,3.93],[-24.5,5.18],[-15.12,8.55],[-12.48,19.22],[-2.9,17.14],[8.53,21.61],[21,21.52],[30.54,18.19],[48.42,18.54],[48.22,-1.93],[33.01,-21.99],[-49.15,-22.25]]
    }
  ],
  parts: []
};

const design = {
  front: 8,
  ground: false,
  tone: { wall: 'c28d70', wall2: 'e4e2da', trim: 'eeeae2', roof: '7c7a76', base: '8e7468', glass: '4a6874', door: '2c3438' },
  mat: { wall: 'brick', wall2: 'metal_painted', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 10.4,
      floors: [4.6,5.8],
      face: { bay: 5.2, w: 1.3, h: 1.3, lights: [2,2], surround: 'flat', rows: { "0": { style: 'shop', bay: 4.2, w: 3.2 } } },
      courses: [1],
      base: { h: 0.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [35,18.5,13,8,0] },
      h: 15,
      floors: 4,
      slot: 'wall2',
      face: 'curtain',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'box', at: [31.2,4,22.62], size: [2,2.1,0.1], color: 'e6c446' },
    { t: 'box', at: [33.4,4,22.62], size: [2,2.1,0.1], color: 'e8e6de' },
    { t: 'box', at: [35.6,4,22.62], size: [2,2.1,0.1], color: '9cba5a' },
    { t: 'box', at: [32.3,6.4,22.62], size: [2,2.1,0.1], color: 'e8e6de' },
    { t: 'box', at: [34.5,6.4,22.62], size: [2,2.1,0.1], color: '9cba5a' },
    { t: 'box', at: [36.7,6.4,22.62], size: [2,2.1,0.1], color: 'e6c446' },
    { t: 'box', at: [31.2,8.8,22.62], size: [2,2.1,0.1], color: '9cba5a' },
    { t: 'box', at: [33.4,8.8,22.62], size: [2,2.1,0.1], color: 'e6c446' },
    { t: 'box', at: [35.6,8.8,22.62], size: [2,2.1,0.1], color: 'e8e6de' },
    { t: 'box', at: [32.3,11.2,22.62], size: [2,2.1,0.1], color: 'e6c446' },
    { t: 'box', at: [34.5,11.2,22.62], size: [2,2.1,0.1], color: 'e8e6de' },
    { t: 'box', at: [36.7,11.2,22.62], size: [2,2.1,0.1], color: '9cba5a' },
    { t: 'box', at: [45,0,27], size: [1.3,12.5,0.45], color: '233f8f' },
    { t: 'box', at: [45,2,27.25], size: [0.6,9.5,0.05], color: 'eeeae2', near: 1 },
    { t: 'box', at: [20,4.3,22.6], size: [15,0.35,2.4], color: 'eeeae2' },
    {
      t: 'rods',
      color: 'eef0f2',
      lines: [
        [[-33,0,24],[-33,13,24],0.22],
        [[-33,8.5,24],[-30.4,13.8,24],0.1],
        [[-33,4,24],[-31.7,9,24],0.08],
        [[-33,8.5,24],[-31.161522368914977,13.8,25.838477631085023],0.1],
        [[-33,4,24],[-32.08076118445749,9,24.919238815542514],0.08],
        [[-33,8.5,24],[-33,13.8,26.6],0.1],
        [[-33,4,24],[-33,9,25.3],0.08],
        [[-33,8.5,24],[-34.83847763108503,13.8,25.838477631085023],0.1],
        [[-33,4,24],[-33.91923881554251,9,24.919238815542514],0.08],
        [[-33,8.5,24],[-35.6,13.8,24],0.1],
        [[-33,4,24],[-34.3,9,24],0.08],
        [[-33,8.5,24],[-34.83847763108503,13.8,22.161522368914977],0.1],
        [[-33,4,24],[-33.91923881554251,9,23.080761184457486],0.08],
        [[-33,8.5,24],[-33,13.8,21.4],0.1],
        [[-33,4,24],[-33,9,22.7],0.08],
        [[-33,8.5,24],[-31.161522368914977,13.8,22.161522368914977],0.1],
        [[-33,4,24],[-32.08076118445749,9,23.080761184457486],0.08],
        [[-30.4,13.8,24],[-31.161522368914977,13.8,25.838477631085023],0.09],
        [[-31.161522368914977,13.8,25.838477631085023],[-33,13.8,26.6],0.09],
        [[-33,13.8,26.6],[-34.83847763108503,13.8,25.838477631085023],0.09],
        [[-34.83847763108503,13.8,25.838477631085023],[-35.6,13.8,24],0.09],
        [[-35.6,13.8,24],[-34.83847763108503,13.8,22.161522368914977],0.09],
        [[-34.83847763108503,13.8,22.161522368914977],[-33,13.8,21.4],0.09],
        [[-33,13.8,21.4],[-31.161522368914977,13.8,22.161522368914977],0.09],
        [[-31.161522368914977,13.8,22.161522368914977],[-30.4,13.8,24],0.09]
      ]
    }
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
