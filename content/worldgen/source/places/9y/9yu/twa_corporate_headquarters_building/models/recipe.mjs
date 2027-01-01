// TWA Corporate Headquarters Building: The 1956 TWA office building in Kansas City’s Crossroads: three long glazed storeys banded in white and red panels, with a white-and-red Moonliner rocket standing on the roof at one corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'twa_corporate_headquarters_building',
  title: 'TWA Corporate Headquarters Building',
  anchor: [-94.58414861,39.09224916],
  heading: -86.864,
  description: 'The 1956 TWA office building in Kansas City’s Crossroads: three long glazed storeys banded in white and red panels, with a white-and-red Moonliner rocket standing on the roof at one corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-37.87,37.46],[-7.25,37.18],[-7.91,-4.79],[37.53,-5.66],[37.85,-37.71],[-38.17,-35.86]]}],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd9d7cf', trim: 'e6e4dc', roof: '8a8880', base: '8f8d86', glass: '33404a', door: '2e3336', wall2: 'a93a34' },
  mat: { wall: 'concrete_panel', wall2: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      grow: -0.3,
      h: 3.9,
      floors: 1,
      face: {
        bay: 3.4,
        w: 3,
        h: 0.72,
        sillAt: 0.04,
        lights: [1,1],
        surround: 'none',
        sill: false,
        frame: 'c4c6c4',
        glass: '33404a'
      },
      base: false,
      roof: { type: 'none' }
    },
    { of: 'plan', y: 3.9, h: 0.5, face: 'blank', base: false, roof: { type: 'flat' } },
    { of: 'plan', grow: -0.22, y: 4.4, h: 1.05, face: 'blank', slot: 'wall2', base: false, roof: { type: 'none' } },
    {
      of: 'plan',
      grow: -0.22,
      y: 5.45,
      h: 1.95,
      floors: 1,
      face: {
        bay: 2.1,
        w: 1.95,
        h: 0.94,
        sillAt: 0.04,
        lights: [1,1],
        surround: 'none',
        sill: false,
        frame: 'c4c6c4',
        glass: '33404a'
      },
      base: false,
      roof: { type: 'none' }
    },
    { of: 'plan', y: 7.4, h: 0.5, face: 'blank', base: false, roof: { type: 'flat' } },
    { of: 'plan', grow: -0.22, y: 7.9, h: 1.05, face: 'blank', slot: 'wall2', base: false, roof: { type: 'none' } },
    {
      of: 'plan',
      grow: -0.22,
      y: 8.950000000000001,
      h: 1.95,
      floors: 1,
      face: {
        bay: 2.1,
        w: 1.95,
        h: 0.94,
        sillAt: 0.04,
        lights: [1,1],
        surround: 'none',
        sill: false,
        frame: 'c4c6c4',
        glass: '33404a'
      },
      base: false,
      roof: { type: 'none' }
    },
    { of: 'plan', y: 10.9, h: 0.6, face: 'blank', base: false, roof: { type: 'flat', parapet: 0.3 } }
  ],
  parts: [
    {
      t: 'turned',
      at: [-33.2,-30.8],
      layers: [[14.1,0.55],[14.7,0.95],[18.5,1.15],[21.1,0.9],[22.9,0.5]],
      color: 'eceae4'
    },
    { t: 'turned', at: [-33.2,-30.8], layers: [[22.9,0.5],[24.1,0.18],[25.3,0.05]], color: 'a93a34' },
    { t: 'turned', at: [-33.2,-30.8], layers: [[15.9,1.07],[16.35,1.1]], color: 'a93a34' },
    { t: 'turned', at: [-33.2,-30.8], layers: [[17.1,1.1300000000000001],[17.55,1.1600000000000001]], color: 'a93a34' },
    {
      t: 'rods',
      color: 'eceae4',
      lines: [
        [[-32.410175694298665,17.9,-30.368517015256216],[-30.567252314328883,12.4,-29.361723384187393],0.28],
        [[-32.497933950487706,14.9,-30.41645956911664],[-31.006043595274072,13.7,-29.601436153489495],0.16]
      ]
    },
    {
      t: 'rods',
      color: 'a93a34',
      lines: [[[-30.567252314328883,12.4,-29.361723384187393],[-30.39173580195081,11.8,-29.26583827646655],0.36]]
    },
    {
      t: 'rods',
      color: 'eceae4',
      lines: [
        [[-33.968402305770276,17.9,-30.331429944952806],[-35.76134101923424,12.4,-29.238099816509354],0.28],
        [[-33.8830242717958,14.9,-30.383493284402494],[-35.334450849361865,13.7,-29.498416513757793],0.16]
      ]
    },
    {
      t: 'rods',
      color: 'a93a34',
      lines: [[[-35.76134101923424,12.4,-29.238099816509354],[-35.93209708718319,11.8,-29.133973137609978],0.36]]
    },
    {
      t: 'rods',
      color: 'eceae4',
      lines: [
        [[-33.2219479063443,17.9,-31.699732343203856],[-33.273159687814314,12.4,-33.79910781067952],0.28],
        [[-33.21950925008382,14.9,-31.599762082847874],[-33.260966406511926,13.7,-33.2992565088996],0.16]
      ]
    },
    {
      t: 'rods',
      color: 'a93a34',
      lines: [[[-33.273159687814314,12.4,-33.79910781067952],[-33.27803700033527,11.8,-33.99904833139149],0.36]]
    }
  ],
  stack: false,
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
