// The Read House Hotel: The Read House in Chattanooga: a red brick Georgian hotel on a two-storey pale stone base, with white stone quoins, arched top windows and a dark projecting cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_read_house_hotel',
  title: 'The Read House Hotel',
  anchor: [-85.31108021,35.0461156],
  heading: 0,
  description: 'The Read House in Chattanooga: a red brick Georgian hotel on a two-storey pale stone base, with white stone quoins, arched top windows and a dark projecting cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-32.02,-27.89],[-35.93,-25.45],[-38.13,-19.58],[-36.42,27.84],[-22.73,27.11],[-22.49,20.51],[-12.71,20.51],[-12.71,26.37],[12.47,25.39],[12.22,19.53],[28.36,19.28],[27.87,27.11],[38.38,26.62],[37.89,1.44],[35.44,1.44],[34.47,-14.69],[-18.33,-14.69],[-18.33,-27.89]]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  ground: false,
  tone: { wall: '94503e', trim: 'd5ccb8', base: 'b7ad9a', roof: '5e5852', glass: '2a3036', door: '2e241c' },
  mat: { wall: 'brick', trim: 'stone_limestone', base: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: [4.6,3.8],
      slot: 'base',
      face: { style: 'classical', bay: 3.5, w: 1.9, h: 0.68, surround: 'flat', rows: { "0": { style: 'shop', w: 2.6 } } },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 8.4,
      h: 25.6,
      floors: 8,
      face: {
        bay: 3.5,
        w: 1.3,
        h: 0.6,
        surround: 'lintel',
        rows: { "6": { head: 'round', surround: 'arch', h: 0.68 }, "7": { h: 0.5 } }
      },
      quoins: 'd5ccb8',
      courses: [1,6,7],
      base: false,
      cornice: 'classical',
      corniceScale: 2,
      corniceColor: '4c3a30',
      dentils: true,
      roof: { type: 'flat', parapet: 1.2, coping: 'd5ccb8' }
    },
    {
      of: { ring: [[-24,8],[24,8],[24,-10],[-24,-10]] },
      y: 34,
      h: 3.4,
      floors: 1,
      face: { bay: 4, w: 1.4, h: 0.5 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 7, w: 8, depth: 2.6, y: 3.6, color: '2c2a28' },
    { t: 'canopy', mass: 0, edge: 2, w: 3.4, depth: 1.1, y: 3, color: '30312e' },
    { t: 'flag', at: [-30,26], y: 34, h: 7, color: '2f4a86' }
  ],
  bury: 1.98
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
