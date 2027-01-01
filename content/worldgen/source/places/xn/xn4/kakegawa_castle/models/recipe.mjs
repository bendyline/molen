// Kakegawa Castle: Kakegawa Castle: the small white three-storey keep with dark tiled roofs on its stone base on the hill, and below it the low wooden Ninomaru palace with broad grey roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kakegawa_castle',
  title: 'Kakegawa Castle',
  anchor: [138.01483019,34.7754456],
  heading: 64.65382406,
  description: 'Kakegawa Castle: the small white three-storey keep with dark tiled roofs on its stone base on the hill, and below it the low wooden Ninomaru palace with broad grey roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28.6,
    z: -20.1,
    step: 6,
    nx: 11,
    h: [-3,-2.5,-2.2,-1.8,-1.8,-1.8,-1.6,-1.9,-2.1,-2.1,-2.4,-2.2,-1.7,-1.2,-1,-1.2,-1.2,-1.3,-1.4,-1.6,-1.9,-2.3,-1.5,-1,-0.4,-0.4,-0.6,-0.8,-0.9,-1.1,-1.2,-1.8,-2.3,-0.8,-0.3,0.1,0.1,0,-0.3,-0.6,-0.8,-1.1,-1.6,-2.1,-0.4,0.2,0.7,0.7,0.7,0.3,-0.1,-0.4,-0.9,-1.4,-1.9,-0.1,0.5,1,1.3,1.3,0.7,0.2,-0.2,-0.7,-1.2,-1.7,0.2,0.9,1.4,1.8,1.5,1,0.5,0,-0.5,-1,-1.7,0.5,1.2,1.9,2.2,1.7,1.2,0.7,0.2,-0.4,-1,-1.8,0.8,1.5,2.2,2.3,1.9,1.3,0.8,0.3,-0.2,-1,-1.9,1.2,1.9,2.4,2.4,2.2,1.7,1.1,0.5,-0.1,-1,-1.8,1.5,2.4,2.7,2.9,2.8,2.3,1.6,1,0,-0.9,-1.8,2.1,3,3.4,3.6,3.5,2.8,2.2,1.3,0.2,-0.9,-1.8,2.9,3.7,4.1,4.4,4,3.4,2.7,1.5,0.2,-0.9,-1.8,3.9,4.5,5,5.2,4.5,3.9,3.1,1.8,0.4,-0.9,-1.8,4.7,5.4,6,5.7,5.1,4.4,3.4,2.3,1,-0.4,-1.6,5.3,6.5,7,6.3,5.6,4.9,3.9,2.8,1.6,0.1,-1.2,5.5,6.7,7.1,6.8,6.1,5.2,4.2,3.2,1.8,0.5,-0.9,5.6,6.7,6.7,6.6,6.2,5.6,4.6,3.4,1.9,0.4,-0.9,5.6,6.3,6.4,6.4,6,5.4,4.7,3.4,1.8,0.3,-1.2,5.3,5.8,6.1,6.3,5.9,5.4,4.5,3,1.5,0,-1.6,4.8,5.3,5.7,5.7,5.6,5.4,4.2,2.7,1.2,-0.4,-1.9,3.9,4.8,5.4,5.2,5.1,4.7,3.4,2.2,0.8,-0.7,-2.3,2.9,3.9,4.4,4.6,4.6,3.7,2.5,1.3,0,-1.2,-2.5]
  }
};

const design = {
  front: 27,
  tone: { wall: 'e6e2d6', wall2: '6a5444', trim: 'e4e2d8', roof: '62666a', base: '8d877a', glass: '26282a', door: '3a2c20' },
  mat: { wall: 'plaster_lime', wall2: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [9,6,27,16,0] },
      h: 4.2,
      y: 0,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.9, h: 0.68, trim: '4a3a2c', frame: '4a3a2c', glass: 'd8d2c2' },
      base: { h: 0.6, out: 0.1, color: '8a8478' },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 33, over: 1.1, lift: 0.25, gablet: 0.55, dir: 0 },
      gableColor: 'e9e7df'
    },
    {
      of: { rect: [-13,-1,21,11,0] },
      h: 3.8,
      y: 0.02,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.9, h: 0.68, trim: '4a3a2c', frame: '4a3a2c', glass: 'd8d2c2' },
      base: { h: 0.6, out: 0.1, color: '8a8478' },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 33, over: 1.1, lift: 0.25, gablet: 0.55, dir: 0 },
      gableColor: 'e9e7df'
    },
    {
      of: { rect: [-13.5,11,18,9.6,0] },
      h: 3.6,
      y: 0.03,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.9, h: 0.68, trim: '4a3a2c', frame: '4a3a2c', glass: 'd8d2c2' },
      base: { h: 0.6, out: 0.1, color: '8a8478' },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 33, over: 1.1, lift: 0.25, gablet: 0.55, dir: 0 },
      gableColor: 'e9e7df'
    },
    {
      of: { rect: [-0.4,-9.5,17,9,0] },
      h: 3.5,
      y: 0.04,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.9, h: 0.68, trim: '4a3a2c', frame: '4a3a2c', glass: 'd8d2c2' },
      base: { h: 0.6, out: 0.1, color: '8a8478' },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 33, over: 1.1, lift: 0.25, gablet: 0.55, dir: 90 },
      gableColor: 'e9e7df'
    },
    {
      of: { rect: [15.6,-8,12.6,14,0] },
      h: 3.9,
      y: 0.05,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.9, h: 0.68, trim: '4a3a2c', frame: '4a3a2c', glass: 'd8d2c2' },
      base: { h: 0.6, out: 0.1, color: '8a8478' },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 33, over: 1.1, lift: 0.25, gablet: 0.55, dir: 90 },
      gableColor: 'e9e7df'
    },
    {
      of: { rect: [-9,86.5,12,10,-64.5] },
      y: 4,
      h: 4.8,
      floors: 1,
      face: { style: 'slits', bay: 1.7, w: 0.8, h: 0.34, frame: '26241f', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 1.15, lift: 0.42, top: 1.775, color: '54585e' },
      gableColor: 'e9e7df',
      y2: 0
    },
    {
      of: { rect: [-9,86.5,8.6,7.2,-64.5] },
      y: 8.8,
      h: 3.4,
      floors: 1,
      face: { style: 'slits', bay: 1.7, w: 0.8, h: 0.34, frame: '26241f', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 1.15, lift: 0.42, top: 1.625, color: '54585e' },
      gableColor: 'e9e7df',
      y2: 0
    },
    {
      of: { rect: [-9,86.5,5.8,5,-64.5] },
      y: 12.200000000000001,
      h: 3,
      floors: 1,
      face: { style: 'slits', bay: 1.7, w: 0.8, h: 0.34, frame: '26241f', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 33, over: 1.0924999999999998, lift: 0.5, gablet: 0.55, color: '54585e' },
      gableColor: 'e9e7df',
      y2: 0
    },
    {
      of: { rect: [-13.518878497539541,93.65120529173053,6.4,7,-64.5] },
      y: 4,
      h: 3.4,
      floors: 1,
      face: { style: 'slits', bay: 1.7, w: 0.8, h: 0.34, frame: '26241f', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 0.8, lift: 0.3, color: '54585e' },
      gableColor: 'e9e7df'
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [-9,86.5,15,13,-64.5] }, h: 4, inset: 1.2, slot: 'base' },
    { t: 'prism', of: { rect: [-13.518878497539541,93.65120529173053,8,9,-64.5] }, h: 3.96, inset: 0.6, slot: 'base' },
    {
      t: 'sheet',
      slot: 'wall',
      faces: [
        [[-4.69550452745575,9.219999999999999,91.876924653261],[-2.1124379466059793,9.219999999999999,86.46141294716185],[-3.4039712370308646,11.7,89.16916880021142]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '54585e',
      faces: [
        [[-4.573329671497032,9.1,92.43376691510134],[-3.0880663875084133,12,89.31984768409433],[-5.750692976340503,12,88.04983994850986],[-7.235956260329122,9.1,91.16375917951687]],
        [[-3.0880663875084133,12,89.31984768409433],[-1.6028031035197943,9.1,86.20592845308731],[-4.2654296923518835,9.1,84.93592071750284],[-5.750692976340503,12,88.04983994850986]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      faces: [
        [[-4.134044334888056,9.219999999999999,81.17623484128339],[-7.924902529157471,9.219999999999999,79.36808823468854],[-6.029473432022764,11,80.27216153798597]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '54585e',
      faces: [
        [[-3.577202073047716,9.1,81.05405998532467],[-5.878794548139861,11.299999999999999,79.95625668846351],[-7.148802283724331,11.299999999999999,82.6188832772956],[-4.847209808632186,9.1,83.71668657415675]],
        [[-5.878794548139861,11.299999999999999,79.95625668846351],[-8.180387023232004,9.1,78.85845339160235],[-9.450394758816476,9.1,81.52107998043444],[-7.148802283724331,11.299999999999999,82.6188832772956]]
      ]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '26241f',
      at: [[-6.5178904680378835,13.3,87.68390551622281,6.8,0.22,0.6,-64.5],[-11.482109531962116,13.3,85.31609448377719,6.8,0.22,0.6,-64.5]]
    },
    {
      t: 'wall',
      path: [[-5.959739421084258,105.67698661448901],[3.1433382479898473,90.07621814140397],[5.580934011273174,76.83582060602674],[-6.194237776008283,69.0034946820109]],
      h: 2.6,
      thick: 0.6,
      color: 'e6e2d6'
    }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
