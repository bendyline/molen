// Museum of Transport, Greater Manchester: The Museum of Transport in the old Queens Road bus depot in Cheetham, Manchester: a wide red brick shed with parallel pitched roofs, big red vehicle doors on the street, a rounded brick gable and a small red-trimmed welcome entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_transport_greater_manchester',
  title: 'Museum of Transport, Greater Manchester',
  anchor: [-2.23328286,53.50292659],
  heading: 7.524,
  description: 'The Museum of Transport in the old Queens Road bus depot in Cheetham, Manchester: a wide red brick shed with parallel pitched roofs, big red vehicle doors on the street, a rounded brick gable and a small red-trimmed welcome entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-28.97,31.28],[35.59,31.88],[31.09,-19.82],[24.33,-19.47],[24.34,-31.65],[-29.04,-31.59],[-35.5,-30.37],[-35.62,-17.64],[-29.51,-17.56],[-29.4,-8.61],[-35.48,-8.53],[-35.31,3.63],[-29.41,3.57]]
    }
  ],
  parts: []
};

const design = {
  front: 12,
  ground: false,
  tone: { wall: '7e4638', roof: '5c6066', base: '5c423a', trim: 'b8a88c', glass: '303a42', door: 'b02820' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: 1,
      face: {
        style: 'mill',
        bay: 5.2,
        w: 1.5,
        h: 1.8,
        sillAt: 0.46,
        head: 'segment',
        surround: 'lintel',
        trim: '6a3a30',
        frame: 'd8d4c8'
      },
      faces: {
        "0": {
          style: 'mill',
          bay: 8,
          w: 1.5,
          h: 1.8,
          sillAt: 0.46,
          head: 'segment',
          surround: 'lintel',
          trim: '6a3a30',
          frame: 'd8d4c8'
        },
        "1": 'blank',
        "12": 'blank'
      },
      base: { h: 0.6, out: 0.06 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6, coping: '8a5a4a', color: '54565a' }
    },
    {
      of: { rect: [3.200000000000001,25.25,64,11.5,0] },
      y: 6.4,
      h: 0.35,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 25, over: 0.05, dir: 0, gableColor: '7e4638', color: '5c6066', maxGable: 16 }
    },
    {
      of: { rect: [2.5999999999999996,13.75,62.8,11.5,0] },
      y: 6.4,
      h: 0.35,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 25, over: 0.05, dir: 0, gableColor: '7e4638', color: '5c6066', maxGable: 16 }
    },
    {
      of: { rect: [2.0999999999999996,2.2,61.8,11.6,0] },
      y: 6.4,
      h: 0.35,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 25, over: 0.05, dir: 0, gableColor: '7e4638', color: '5c6066', maxGable: 16 }
    },
    {
      of: { rect: [1.0999999999999996,-11.3,59.8,15.4,0] },
      y: 6.4,
      h: 0.35,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 25, over: 0.05, dir: 0, gableColor: '7e4638', color: '5c6066', maxGable: 16 }
    },
    {
      of: { rect: [-2.5,-25.2,52.6,11.600000000000001,0] },
      y: 6.4,
      h: 0.35,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 25, over: 0.05, dir: 0, gableColor: '7e4638', color: '5c6066', maxGable: 16 }
    },
    {
      of: { rect: [-26,20.2,8,22.4,0] },
      h: 8.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, coping: 'b8a88c', color: '54565a' },
      y: 0.03
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 6,
      edge: 3,
      u: 0.27,
      y: 0,
      w: 5.2,
      h: 6,
      frame: 'e0dcd0',
      glass: '8e221c',
      lights: [4,1],
      head: 'flat',
      surround: 'lintel'
    },
    {
      t: 'window',
      mass: 6,
      edge: 3,
      u: 0.66,
      y: 0,
      w: 5.2,
      h: 6,
      frame: 'e0dcd0',
      glass: '8e221c',
      lights: [4,1],
      head: 'flat',
      surround: 'lintel'
    },
    {
      t: 'front',
      mass: 0,
      edge: 10,
      shape: [[0,1],[0.25,0.95],[0.45,0.75],[0.6,0.5],[0.66,0.3],[1,0.25],[1,0]],
      h: 3.6,
      w: 11.6,
      thick: 0.45
    },
    { t: 'window', mass: 0, edge: 10, y: 1.2, w: 2.6, h: 4.4, head: 'round', frame: 'd8d4c8', lights: [3,4] },
    { t: 'chimneys', at: [[-31,-4,12,1.2,1.2]], color: '7e4638' },
    { t: 'box', at: [-37.6,0,-14.5], size: [3.6,3.6,4.6], color: '7e4638' },
    { t: 'box', at: [-37.6,3.6,-14.5], size: [3.9,0.25,4.9], color: 'b8a88c' },
    { t: 'door', at: [-39.45,-14.5], deg: 90, w: 1.8, h: 2.3, color: 'b02820' },
    { t: 'box', at: [-39.6,2.4,-14.5], size: [0.35,0.25,2.6], color: 'b02820' },
    { t: 'sign', at: [-39.52,-14.5], deg: 90, y: 2.85, h: 0.42, text: 'WELCOME', color: 'b02820', board: 'f0eee8' },
    { t: 'sign', mass: 6, edge: 3, y: 6.8, h: 0.7, text: 'MUSEUM OF TRANSPORT', color: 'f0eee8', board: '8e221c' }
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
