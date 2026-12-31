// Specs' Twelve Adler Museum Cafe: Specs, the bar and curiosity museum on the Saroyan Place alley: a red brick front painted rust red, an olive green door with diamond glazing, a lit corner sign box and an iron fire escape above.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'specs_twelve_adler_museum_cafe',
  title: 'Specs\' Twelve Adler Museum Cafe',
  anchor: [-122.40581282,37.79761823],
  heading: -8.881,
  description: 'Specs, the bar and curiosity museum on the Saroyan Place alley: a red brick front painted rust red, an olive green door with diamond glazing, a lit corner sign box and an iron fire escape above.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-11.04,13.66],[21.66,13.76],[21.42,-13.75],[10.41,-13.56],[10.62,-4.21],[-12.08,-4.18],[-12.18,1.06],[-21.21,0.84]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  tone: { wall: '9c5540', trim: 'ab5e46', roof: '55504c', base: '7a4636', glass: '2c3032', door: '5a6a40' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: [4,3,2.9,2.7],
      face: { style: 'georgian', bay: 2.8, w: 1.1, h: 0.55, lights: [1,2], surround: 'flat', trim: 'b8745a' },
      faces: {
        "6": {
          style: 'georgian',
          bay: 2.8,
          w: 1.1,
          h: 0.55,
          lights: [1,2],
          surround: 'flat',
          trim: 'b8745a',
          n: 3,
          rows: { "0": 'blank' }
        }
      },
      base: { h: 0.4 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { t: 'box', at: [-19,0,0.98], size: [1.5,3,0.14], color: '5f6e44', deg: 0 },
    { t: 'box', at: [-19,1.6,0.89], size: [0.9,1.1,0.06], deg: 0, slot: 'glass' },
    {
      t: 'rods',
      color: 'a8a880',
      lines: [[[-19.45,1.6,0.86],[-18.55,2.7,0.86],0.04],[[-18.55,1.6,0.86],[-19.45,2.7,0.86],0.04]]
    },
    { t: 'box', at: [-19,3.15,0.98], size: [1.9,0.3,0.16], color: 'ab5e46', deg: 0 },
    { t: 'box', at: [-20.4,1.3,0.95], size: [1,1.6,0.12], color: '4a3428', deg: 0 },
    { t: 'box', at: [-20.4,1.42,0.87], size: [0.8,1.36,0.06], color: 'd8d0c0', deg: 0 },
    { t: 'box', at: [-17.3,1.4,0.95], size: [0.9,1.5,0.12], color: '4a3428', deg: 0 },
    { t: 'box', at: [-17.3,1.5,0.87], size: [0.72,1.3,0.06], color: 'd8d0c0', deg: 0 },
    { t: 'box', at: [-14.6,0.9,0.95], size: [3.2,1.8,0.14], color: 'ab5e46', deg: 0 },
    { t: 'box', at: [-14.6,1.05,0.86], size: [2.8,1.5,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [-14.6,2.85,0.9], size: [3.2,0.2,0.22], color: '94503a', deg: 0 },
    { t: 'box', at: [-14.6,3.13,0.9], size: [3.2,0.2,0.22], color: '94503a', deg: 0 },
    { t: 'box', at: [-14.6,3.41,0.9], size: [3.2,0.2,0.22], color: '94503a', deg: 0 },
    { t: 'box', at: [-14.6,3.6900000000000004,0.9], size: [3.2,0.2,0.22], color: '94503a', deg: 0 },
    { t: 'box', at: [-20.9,3.5,0.2], size: [0.3,2.4,1.3], color: '3c4434', deg: 0 },
    { t: 'box', at: [-20.9,3.65,0.15], size: [0.36,2.1,1.05], color: 'efe9d2', deg: 0 },
    { t: 'box', at: [-20.9,4.3,0.1], size: [0.4,0.9,0.55], color: '2e3428', deg: 0 },
    { t: 'box', at: [-16,4.3,0.1], size: [7,0.14,1.9], color: '4a3430', deg: 0 },
    { t: 'box', at: [-16,7.3,0.1], size: [7,0.14,1.9], color: '4a3430', deg: 0 },
    {
      t: 'rods',
      color: '4a3430',
      lines: [
        [[-19.5,5.35,-0.8],[-12.5,5.35,-0.8],0.05],
        [[-19.5,4.3,-0.8],[-19.5,5.35,-0.8],0.025],
        [[-19,4.3,-0.8],[-19,5.35,-0.8],0.025],
        [[-18.5,4.3,-0.8],[-18.5,5.35,-0.8],0.025],
        [[-18,4.3,-0.8],[-18,5.35,-0.8],0.025],
        [[-17.5,4.3,-0.8],[-17.5,5.35,-0.8],0.025],
        [[-17,4.3,-0.8],[-17,5.35,-0.8],0.025],
        [[-16.5,4.3,-0.8],[-16.5,5.35,-0.8],0.025],
        [[-16,4.3,-0.8],[-16,5.35,-0.8],0.025],
        [[-15.5,4.3,-0.8],[-15.5,5.35,-0.8],0.025],
        [[-15,4.3,-0.8],[-15,5.35,-0.8],0.025],
        [[-14.5,4.3,-0.8],[-14.5,5.35,-0.8],0.025],
        [[-14,4.3,-0.8],[-14,5.35,-0.8],0.025],
        [[-13.5,4.3,-0.8],[-13.5,5.35,-0.8],0.025],
        [[-13,4.3,-0.8],[-13,5.35,-0.8],0.025],
        [[-12.5,4.3,-0.8],[-12.5,5.35,-0.8],0.025],
        [[-19.5,8.35,-0.8],[-12.5,8.35,-0.8],0.05],
        [[-19.5,7.3,-0.8],[-19.5,8.35,-0.8],0.025],
        [[-19,7.3,-0.8],[-19,8.35,-0.8],0.025],
        [[-18.5,7.3,-0.8],[-18.5,8.35,-0.8],0.025],
        [[-18,7.3,-0.8],[-18,8.35,-0.8],0.025],
        [[-17.5,7.3,-0.8],[-17.5,8.35,-0.8],0.025],
        [[-17,7.3,-0.8],[-17,8.35,-0.8],0.025],
        [[-16.5,7.3,-0.8],[-16.5,8.35,-0.8],0.025],
        [[-16,7.3,-0.8],[-16,8.35,-0.8],0.025],
        [[-15.5,7.3,-0.8],[-15.5,8.35,-0.8],0.025],
        [[-15,7.3,-0.8],[-15,8.35,-0.8],0.025],
        [[-14.5,7.3,-0.8],[-14.5,8.35,-0.8],0.025],
        [[-14,7.3,-0.8],[-14,8.35,-0.8],0.025],
        [[-13.5,7.3,-0.8],[-13.5,8.35,-0.8],0.025],
        [[-13,7.3,-0.8],[-13,8.35,-0.8],0.025],
        [[-12.5,7.3,-0.8],[-12.5,8.35,-0.8],0.025]
      ]
    },
    {
      t: 'rods',
      color: '4a3430',
      lines: [[[-18.6,4.4,-0.6],[-14,7.3,-0.6],0.07],[[-19.2,4.4,-0.6],[-14.6,7.3,-0.6],0.07]]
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
