// Gibraltar National Museum: The Gibraltar National Museum in the old Bomb House on Bomb House Lane: a two-storey pale pink rendered building with green shutters, a stone doorway with a green door under a fanlight, a second arched door and a tall chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gibraltar_national_museum',
  title: 'Gibraltar National Museum',
  anchor: [-5.35447659,36.13893241],
  heading: -16.858,
  description: 'The Gibraltar National Museum in the old Bomb House on Bomb House Lane: a two-storey pale pink rendered building with green shutters, a stone doorway with a green door under a fanlight, a second arched door and a tall chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[17.24,-4.02],[17.47,-14.79],[-16.71,-15.07],[-17.49,-10.01],[-16.31,-0.59],[-14.1,-0.42],[-15.44,11.52],[-3.36,12.41],[-3,14.53],[9.91,15.16]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  tone: { wall: 'ddc9b4', trim: 'd8d2c2', roof: 'a2674c', base: 'b0a89a', door: '2e5a4c', glass: '2a3136' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 4,
        w: 1.2,
        h: 0.5,
        frame: 'e8e4d8',
        surround: 'flat',
        shutters: { color: '2f5240', kind: 'louvre' }
      },
      faces: { "1": 'blank' },
      base: { h: 0.7, out: 0.1, color: 'b0a89a' },
      cornice: 'eaves',
      corniceColor: '3f4a44',
      roof: { type: 'hip', pitch: 18, over: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [15.106,4.88,-15.08], size: [1.6300000000000001,2.34,0.1], color: 'd6d2c6', near: 1 },
    { t: 'box', at: [15.106,5,-15.14], size: [1.35,2.1,0.12], color: '2e5a4c' },
    { t: 'box', at: [15.106,5,-15.22], size: [0.07,2.1,0.04], color: '1f3f36', near: 2 },
    { t: 'box', at: [11.344,4.88,-15.08], size: [1.6300000000000001,2.34,0.1], color: 'd6d2c6', near: 1 },
    { t: 'box', at: [11.344,5,-15.14], size: [1.35,2.1,0.12], color: '2e5a4c' },
    { t: 'box', at: [11.344,5,-15.22], size: [0.07,2.1,0.04], color: '1f3f36', near: 2 },
    { t: 'box', at: [7.24,4.88,-15.08], size: [1.6300000000000001,2.34,0.1], color: 'd6d2c6', near: 1 },
    { t: 'box', at: [7.24,5,-15.14], size: [1.35,2.1,0.12], color: '2e5a4c' },
    { t: 'box', at: [7.24,5,-15.22], size: [0.07,2.1,0.04], color: '1f3f36', near: 2 },
    { t: 'box', at: [-0.9680000000000035,4.88,-15.08], size: [1.6300000000000001,2.34,0.1], color: 'd6d2c6', near: 1 },
    { t: 'box', at: [-0.9680000000000035,5,-15.14], size: [1.35,2.1,0.12], color: '2e5a4c' },
    { t: 'box', at: [-0.9680000000000035,5,-15.22], size: [0.07,2.1,0.04], color: '1f3f36', near: 2 },
    { t: 'box', at: [-5.756000000000004,4.88,-15.08], size: [1.6300000000000001,2.34,0.1], color: 'd6d2c6', near: 1 },
    { t: 'box', at: [-5.756000000000004,5,-15.14], size: [1.35,2.1,0.12], color: '2e5a4c' },
    { t: 'box', at: [-5.756000000000004,5,-15.22], size: [0.07,2.1,0.04], color: '1f3f36', near: 2 },
    { t: 'box', at: [-11.912000000000003,4.88,-15.08], size: [1.6300000000000001,2.34,0.1], color: 'd6d2c6', near: 1 },
    { t: 'box', at: [-11.912000000000003,5,-15.14], size: [1.35,2.1,0.12], color: '2e5a4c' },
    { t: 'box', at: [-11.912000000000003,5,-15.22], size: [0.07,2.1,0.04], color: '1f3f36', near: 2 },
    { t: 'box', at: [15.106,1.1800000000000002,-15.08], size: [1.43,2.04,0.1], color: 'd6d2c6', near: 1 },
    {
      t: 'window',
      at: [15.106,-15.15],
      deg: 180,
      y: 1.3,
      w: 1.15,
      h: 1.8,
      head: 'segment',
      lights: [3,4],
      frame: '3c4440'
    },
    { t: 'box', at: [11.344,1.1800000000000002,-15.08], size: [1.43,2.04,0.1], color: 'd6d2c6', near: 1 },
    {
      t: 'window',
      at: [11.344,-15.15],
      deg: 180,
      y: 1.3,
      w: 1.15,
      h: 1.8,
      head: 'segment',
      lights: [3,4],
      frame: '3c4440'
    },
    { t: 'box', at: [7.24,1.1800000000000002,-15.08], size: [1.43,2.04,0.1], color: 'd6d2c6', near: 1 },
    {
      t: 'window',
      at: [7.24,-15.15],
      deg: 180,
      y: 1.3,
      w: 1.15,
      h: 1.8,
      head: 'segment',
      lights: [3,4],
      frame: '3c4440'
    },
    { t: 'box', at: [-5.756000000000004,1.38,-15.08], size: [1.58,2.24,0.1], color: 'd6d2c6', near: 1 },
    { t: 'box', at: [-5.756000000000004,1.5,-15.14], size: [1.3,2,0.12], color: '2e5a4c' },
    { t: 'box', at: [1.0839999999999996,0,-15.17], size: [3.9,4.6,0.26], color: 'b7b2a6' },
    { t: 'box', at: [1.0839999999999996,0.7,-15.31], size: [3.94,0.06,0.04], color: '8a867c', near: 2 },
    { t: 'box', at: [1.0839999999999996,1.4,-15.31], size: [3.94,0.06,0.04], color: '8a867c', near: 2 },
    { t: 'box', at: [1.0839999999999996,2.1,-15.31], size: [3.94,0.06,0.04], color: '8a867c', near: 2 },
    { t: 'box', at: [1.0839999999999996,2.8,-15.31], size: [3.94,0.06,0.04], color: '8a867c', near: 2 },
    { t: 'box', at: [1.0839999999999996,3.5,-15.31], size: [3.94,0.06,0.04], color: '8a867c', near: 2 },
    { t: 'box', at: [1.0839999999999996,4.6,-15.21], size: [4.3,0.3,0.4], color: 'cdc9bd' },
    {
      t: 'door',
      at: [1.0839999999999996,-15.32],
      deg: 180,
      w: 1.8,
      h: 3.7,
      head: 'round',
      surround: 'arch',
      color: '2e5a4c'
    },
    {
      t: 'door',
      at: [-11.912000000000003,-15.08],
      deg: 180,
      w: 1.3,
      h: 3.4,
      head: 'round',
      surround: 'arch',
      color: '2e5a4c'
    },
    { t: 'box', at: [-5.072000000000003,0,-16.150000000000002], size: [5.2,0.6,1.2], color: 'cfc6b6' },
    { t: 'box', at: [-5.072000000000003,0.6,-16.150000000000002], size: [4.9,0.6,1], color: '4f6a3a' },
    { t: 'chimneys', at: [[13.396,-11.5,13.2,1.5,1.1],[-1.3100000000000023,-6,11.6,1,0.8]], color: 'ddc9b4' }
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
