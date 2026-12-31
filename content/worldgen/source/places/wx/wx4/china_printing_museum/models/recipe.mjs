// China Printing Museum: Pale stone blocks stepping up to two towers around a tall blue glass centre, a white name board with red characters across its top and a red-roofed dark entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'china_printing_museum',
  title: 'China Printing Museum',
  anchor: [116.32529482,39.74197207],
  heading: 1.685,
  description: 'Pale stone blocks stepping up to two towers around a tall blue glass centre, a white name board with red characters across its top and a red-roofed dark entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-40.37,19.55],[-38.48,21.33],[-17.36,20.94],[-15.38,18.12],[-15.72,14.23],[1.71,13.49],[2.45,23.11],[18.99,23.31],[41.54,1.06],[41,-17.3],[28.59,-17.4],[28.2,-22.9],[16.5,-22.56],[16,-23.91],[-17.97,-23.14],[-18.08,-19.24],[-41.96,-18.76]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'dcd6cc', wall2: '7f736a', roof: '8b8c8a', trim: 'ece9e2', base: '9a958c', glass: '5d84ad', door: '232a30' },
  mat: { wall: 'stone_limestone', wall2: 'stone_granite', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11.5,
      floors: 3,
      face: { style: 'modern', bay: 4.6, w: 1.2, h: 0.4 },
      base: { h: 0.8, out: 0.15 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-23.6,13,15,15,0] },
      y: 0.02,
      h: 19.5,
      floors: 5,
      face: { style: 'modern', bay: 5, w: 0.9, h: 0.34 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [10.2,14.6,16.6,16,0] },
      y: 0.02,
      h: 21.5,
      floors: 5,
      face: { style: 'modern', bay: 5.4, w: 0.9, h: 0.34 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-7.1,12.6,18,8,0] },
      y: 0.02,
      h: 18,
      floors: 5,
      face: { style: 'curtain', bay: 1.8 },
      roof: { type: 'flat', parapet: 0.3 },
      cornice: 'none'
    },
    {
      of: { rect: [-35.5,17,9,9,0] },
      y: 0.02,
      h: 15,
      floors: 4,
      face: { style: 'ribbon', h: 0.36 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [23.5,18.4,10,9.4,0] },
      y: 0.02,
      h: 16.5,
      floors: 4,
      face: { style: 'ribbon', h: 0.36 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [-7.1,16.6,17.1], size: [21,3.4,0.8], color: 'f0eee8', deg: 0 },
    { t: 'box', at: [-13.9,17.5,17.56], size: [1.3,1.5,0.08], color: '9c2f28', deg: 0 },
    { t: 'box', at: [-11.7,17.5,17.56], size: [1.3,1.5,0.08], color: '9c2f28', deg: 0 },
    { t: 'box', at: [-9.5,17.5,17.56], size: [1.3,1.5,0.08], color: '9c2f28', deg: 0 },
    { t: 'box', at: [-7.3,17.5,17.56], size: [1.3,1.5,0.08], color: '9c2f28', deg: 0 },
    { t: 'box', at: [-5.1,17.5,17.56], size: [1.3,1.5,0.08], color: '9c2f28', deg: 0 },
    { t: 'box', at: [-2.9000000000000004,17.5,17.56], size: [1.3,1.5,0.08], color: '9c2f28', deg: 0 },
    { t: 'box', at: [-0.6999999999999993,17.5,17.56], size: [1.3,1.5,0.08], color: '9c2f28', deg: 0 },
    { t: 'box', at: [-7.1,9.2,16.75], size: [2.2,2.2,0.2], color: 'b0392e', deg: 0 },
    { t: 'box', at: [-23.6,7.2,20.66], size: [13,4.2,0.28], color: '7f736a', deg: 0 },
    { t: 'box', at: [10.2,7.2,22.75], size: [14.6,4.2,0.28], color: '7f736a', deg: 0 },
    { t: 'box', at: [-28.4,7.8,20.86], size: [1.3,3,0.1], color: '948678', deg: 0 },
    { t: 'box', at: [-26,7.8,20.86], size: [1.3,3,0.1], color: '948678', deg: 0 },
    { t: 'box', at: [-23.599999999999998,7.8,20.86], size: [1.3,3,0.1], color: '948678', deg: 0 },
    { t: 'box', at: [-21.2,7.8,20.86], size: [1.3,3,0.1], color: '948678', deg: 0 },
    { t: 'box', at: [-18.799999999999997,7.8,20.86], size: [1.3,3,0.1], color: '948678', deg: 0 },
    { t: 'box', at: [4.2,7.8,22.95], size: [1.3,3,0.1], color: '948678', deg: 0 },
    { t: 'box', at: [6.6,7.8,22.95], size: [1.3,3,0.1], color: '948678', deg: 0 },
    { t: 'box', at: [9,7.8,22.95], size: [1.3,3,0.1], color: '948678', deg: 0 },
    { t: 'box', at: [11.399999999999999,7.8,22.95], size: [1.3,3,0.1], color: '948678', deg: 0 },
    { t: 'box', at: [13.8,7.8,22.95], size: [1.3,3,0.1], color: '948678', deg: 0 },
    { t: 'box', at: [16.2,7.8,22.95], size: [1.3,3,0.1], color: '948678', deg: 0 },
    { t: 'box', at: [-7.1,0,16.8], size: [15,4.4,0.2], color: '232a30', deg: 0 },
    { t: 'box', at: [-7.1,4.4,19.2], size: [17,0.6,5.4], color: 'a8362c', deg: 0 },
    { t: 'turned', at: [-14.8,21.4], color: 'd8d4cc', layers: [[0,0.28],[4.4,0.28]], n: 8 },
    { t: 'turned', at: [-10,21.4], color: 'd8d4cc', layers: [[0,0.28],[4.4,0.28]], n: 8 },
    { t: 'turned', at: [-4.2,21.4], color: 'd8d4cc', layers: [[0,0.28],[4.4,0.28]], n: 8 },
    { t: 'turned', at: [0.6,21.4], color: 'd8d4cc', layers: [[0,0.28],[4.4,0.28]], n: 8 }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
