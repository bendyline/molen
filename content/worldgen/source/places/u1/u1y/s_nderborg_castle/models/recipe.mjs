// Sønderborg Castle: Sønderborg Castle: four red brick ranges with white windows and steep red tiled roofs round a cobbled yard, octagonal stair towers with grey pointed caps in the yard corners, an arched passage and a rounded corner tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 's_nderborg_castle',
  title: 'Sønderborg Castle',
  anchor: [9.78392431,54.90688978],
  heading: 76.60750225,
  description: 'Sønderborg Castle: four red brick ranges with white windows and steep red tiled roofs round a cobbled yard, octagonal stair towers with grey pointed caps in the yard corners, an arched passage and a rounded corner tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '96593e', trim: 'ddd4c2', roof: '9a5440', base: '7d5140', glass: '2d3740', door: '2f4a3c' },
  mat: { wall: 'brick', roof: 'tile_ceramic', base: 'stone_granite', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-22.9,-31.7],[41.8,-31.8],[26.34,-22.25],[-12.55,-22.24]] },
      h: 13.6,
      floors: [3,3.6,3.6,3.4],
      face: {
        bay: 3.7,
        w: 1.45,
        h: 0.55,
        lights: [2,3],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'ece8dc',
        rows: { "0": { w: 1, h: 0.4 } }
      },
      cornice: 'corbel',
      corniceColor: '8a5038',
      roof: { type: 'hip', pitch: 42, over: 0.35 }
    },
    {
      of: { ring: [[41.84,-31.79],[28.21,29.19],[16.42,17.91],[26.34,-22.25]] },
      h: 13.6,
      floors: [3,3.6,3.6,3.4],
      face: {
        bay: 3.7,
        w: 1.45,
        h: 0.55,
        lights: [2,3],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'ece8dc',
        rows: { "0": { w: 1, h: 0.4 } }
      },
      cornice: 'corbel',
      corniceColor: '8a5038',
      roof: { type: 'hip', pitch: 42, over: 0.35 }
    },
    {
      of: { ring: [[28.21,29.19],[-0.4,31.4],[-32.72,28.62],[-16.66,15.33],[16.42,17.91]] },
      h: 13.6,
      floors: [3,3.6,3.6,3.4],
      face: {
        bay: 3.7,
        w: 1.45,
        h: 0.55,
        lights: [2,3],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'ece8dc',
        rows: { "0": { w: 1, h: 0.4 } }
      },
      cornice: 'corbel',
      corniceColor: '8a5038',
      roof: { type: 'hip', pitch: 42, over: 0.35 }
    },
    {
      of: { ring: [[-32.72,28.62],[-36.66,22.92],[-22.94,-31.69],[-12.55,-22.24],[-20.01,10.83],[-16.66,15.33]] },
      h: 13.6,
      floors: [3,3.6,3.6,3.4],
      face: {
        bay: 3.7,
        w: 1.45,
        h: 0.55,
        lights: [2,3],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'ece8dc',
        rows: { "0": { w: 1, h: 0.4 } }
      },
      cornice: 'corbel',
      corniceColor: '8a5038',
      roof: { type: 'hip', pitch: 42, over: 0.35 }
    },
    {
      of: { circle: [-37,27.4,5.2,12] },
      h: 15,
      floors: 4,
      face: { bay: 4, w: 0.9, h: 0.45, frame: 'ece8dc' },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 6, finial: 'spire' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [19.4,0.8],
      r: 2.7,
      n: 8,
      h: 17.4,
      stages: [1,1,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.7, h: 0.45, surround: 'flat' },
      top: 'pyramid',
      topH: 3.4,
      topColor: '9aa0a2',
      finial: 'vane',
      finialH: 1.4,
      y: 0.02
    },
    {
      t: 'tower',
      at: [-10,-20.2],
      r: 2.7,
      n: 8,
      h: 17.4,
      stages: [1,1,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.7, h: 0.45, surround: 'flat' },
      top: 'pyramid',
      topH: 3.4,
      topColor: '9aa0a2',
      finial: 'vane',
      finialH: 1.4,
      y: 0.02
    },
    {
      t: 'tower',
      at: [-18,13.2],
      r: 2.7,
      n: 8,
      h: 17.4,
      stages: [1,1,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.7, h: 0.45, surround: 'flat' },
      top: 'pyramid',
      topH: 3.4,
      topColor: '9aa0a2',
      finial: 'vane',
      finialH: 1.4,
      y: 0.02
    },
    { t: 'box', at: [2,0,16.75], size: [4.4,4.2,0.3], color: 'b98a70', deg: 0 },
    { t: 'box', at: [2,0,16.6], size: [3.2,3.5,0.2], color: '1d1a18', deg: 0 },
    { t: 'box', at: [-2,0,30.9], size: [4.4,4.4,0.6], color: 'b98a70', deg: -4.5 },
    { t: 'box', at: [-2,0,31.25], size: [3.2,3.7,0.2], color: '1d1a18', deg: -4.5 },
    {
      t: 'chimneys',
      at: [[-6,-27,21,1.2,1.2],[8,-27,21,1.2,1.2],[24,-27,21,1.2,1.2],[30,-4,21,1.2,1.2],[26,14,21,1.2,1.2],[12,24,21,1.2,1.2],[-12,23,21,1.2,1.2],[-24,4,21,1.2,1.2],[-19,-16,21,1.2,1.2]],
      color: '96593e'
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
