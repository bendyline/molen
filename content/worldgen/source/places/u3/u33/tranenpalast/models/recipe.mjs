// Tränenpalast: The Tränenpalast, the 1962 departure hall of the Friedrichstrasse border crossing in Berlin: a light steel and glass pavilion with a curved glazed end, blue tiled walls and a thin flat roof that sweeps upward and overhangs all round.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tranenpalast',
  title: 'Tränenpalast',
  anchor: [13.38707548,52.5208629],
  heading: -55.305,
  description: 'The Tränenpalast, the 1962 departure hall of the Friedrichstrasse border crossing in Berlin: a light steel and glass pavilion with a curved glazed end, blue tiled walls and a thin flat roof that sweeps upward and overhangs all round.',
  estimates: ["Outline and wall positions follow the mapped building and 3 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[16.05,-3.26],[14.91,-7.78],[13.27,-12.39],[-14.79,-8.87],[-14.71,10.07],[11.85,12.68],[13.3,12.56],[14.99,8.29],[15.97,3.64]]
    },
    { ring: [[-14.92,-7.46],[-19.59,-6.87],[-19.38,8.44],[-14.73,8.76]] },
    { ring: [[15.97,3.64],[19.05,3.94],[19.19,0.31],[18.97,-3.51],[16.05,-3.26]] }
  ]
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: '557f8c', trim: '8a9096', roof: '5a5e60', glass: '4e6068', door: '3f5f6a' },
  mat: { wall: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'part:0',
      h: 7.4,
      floors: 1,
      face: { style: 'curtain', bay: 1.5, frame: '7c98a2', trim: '7c98a2' },
      faces: {  },
      base: { h: 0.7, color: '557f8c' },
      cornice: 'none',
      roof: { type: 'shed', rise: 2.1, down: 180, over: 1.5, color: '6a6660' }
    },
    {
      of: 'part:1',
      h: 6.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '8a9096',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: 'part:2',
      h: 3.4,
      floors: 1,
      face: { style: 'curtain', bay: 1.5, frame: '7c98a2', trim: '7c98a2' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'sign', at: [-17.45,8.66], deg: 0, y: 4.2, h: 0.45, text: 'TRANENPALAST', color: 'c4362c', w: 3.8 },
    { t: 'box', at: [19.25,3,2.1], size: [0.25,0.5,4.2], color: 'd8d4c8' }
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
