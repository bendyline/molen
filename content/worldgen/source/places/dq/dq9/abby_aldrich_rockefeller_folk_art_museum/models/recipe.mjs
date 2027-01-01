// Abby Aldrich Rockefeller Folk Art Museum: The art museums of Colonial Williamsburg: visitors enter through the rebuilt Public Hospital of 1773, a red-brick house with a hip roof, pediment and white octagonal cupola, with the long low brick galleries behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abby_aldrich_rockefeller_folk_art_museum',
  title: 'Abby Aldrich Rockefeller Folk Art Museum',
  anchor: [-76.70470598,37.2682982],
  heading: -3.678,
  description: 'The art museums of Colonial Williamsburg: visitors enter through the rebuilt Public Hospital of 1773, a red-brick house with a hip roof, pediment and white octagonal cupola, with the long low brick galleries behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[70.67,-35.95],[-70.5,-36.22],[-70.75,-6.47],[-64.79,-6.56],[-64.51,-3.45],[-56.07,-1.48],[-56,4.96],[-53.14,4.9],[-50.91,33.14],[-12.91,27.25],[-12.56,29.17],[-3.18,27.63],[-2.02,35.57],[17.8,30.9],[17.07,27.51],[26.72,25.51],[27.51,28.18],[41.76,24.81],[40.49,18.78],[55.39,16.64],[54.31,11.33],[54.25,8.47],[57.33,8.67],[57.42,11.06],[60.75,11.03],[62.02,17.3],[63.01,20.22],[66.83,27.61],[70.56,25.24],[66.76,17.61],[65.27,11.08],[69.32,11.11],[69.35,-0.56],[65.31,-0.58],[67.2,-7.85],[70.73,-14.52],[66.82,-16.68],[63.61,-11.16],[62.48,-8.38],[60.92,-2.77],[60.79,-0.63],[57.45,-0.61],[57.28,2],[54.18,2.04],[54.25,-6.29],[61.15,-6.32],[61.45,-25.83],[70.5,-25.72]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: '93594a', trim: 'e8e2d4', roof: '5a534e', base: '7c4c40', glass: '343e46', door: 'e8e2d4' },
  mat: { wall: 'brick', roof: 'shingle_cedar', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 5,
      floors: 1,
      face: { style: 'blank' },
      faces: {
        "7": {
          style: 'georgian',
          bay: 3.2,
          w: 1.2,
          h: 0.55,
          sillAt: 0.22,
          lights: [3,4],
          surround: 'flat',
          frame: 'f0ece2',
          trim: 'b88068'
        },
        "8": {
          style: 'georgian',
          bay: 4.2,
          w: 1.2,
          h: 0.55,
          sillAt: 0.22,
          lights: [3,4],
          surround: 'flat',
          frame: 'f0ece2',
          trim: 'b88068'
        },
        "12": {
          style: 'georgian',
          bay: 3.2,
          w: 1.2,
          h: 0.55,
          sillAt: 0.22,
          lights: [3,4],
          surround: 'flat',
          frame: 'f0ece2',
          trim: 'b88068'
        },
        "16": {
          style: 'georgian',
          bay: 3.2,
          w: 1.2,
          h: 0.55,
          sillAt: 0.22,
          lights: [3,4],
          surround: 'flat',
          frame: 'f0ece2',
          trim: 'b88068'
        }
      },
      base: { h: 0.6 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-1.5,-13,93,32,0] },
      y: 5,
      h: 0.5,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 16, over: 0, top: 2 }
    },
    {
      of: { rect: [6.5,-62.8,31,11.599999999999994,0] },
      h: 8.6,
      floors: [4.4,4.2],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.2,
        h: 0.55,
        sillAt: 0.22,
        lights: [3,4],
        surround: 'flat',
        frame: 'f0ece2',
        trim: 'b88068'
      },
      base: { h: 1.1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 30, over: 0.5 }
    },
    {
      of: { rect: [6.5,-69.2,11,1.5999999999999943,0] },
      h: 8.5,
      floors: [4.4,4.1],
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.2,
        h: 0.55,
        sillAt: 0.22,
        lights: [3,4],
        surround: 'flat',
        frame: 'f0ece2',
        trim: 'b88068'
      },
      base: { h: 1.1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.35, gableColor: 'e8e2d4' }
    },
    {
      of: { circle: [6.5,-62.8,2.1,8,22.5] },
      y: 10.6,
      h: 4.4,
      floors: [1.4,3],
      color: 'ece8dc',
      face: { style: 'arched', bay: 1.5, w: 0.8, h: 0.66, sillAt: 0.16, rows: { "0": 'blank' } },
      base: false,
      cornice: 'classical',
      roof: { type: 'dome', rise: 2.1, over: 0.25, color: '6a6e70', finial: 'vane' }
    }
  ],
  parts: [
    { t: 'box', at: [6.5,0,-70.15], size: [1.7,3,0.15], color: 'e8e2d4', deg: 0 },
    { t: 'box', at: [6.5,0.2,-70.26], size: [1.2,2.5,0.06], color: '3a302a', deg: 0 },
    { t: 'chimneys', at: [[-5,-62.8,14,0.9,1.6],[18,-62.8,14,0.9,1.6]], color: '8a5244' },
    { t: 'wall', path: [[-40,-63],[-9,-63]], h: 3, thick: 0.4 },
    { t: 'wall', path: [[22,-63],[48,-63]], h: 3, thick: 0.4 }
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
