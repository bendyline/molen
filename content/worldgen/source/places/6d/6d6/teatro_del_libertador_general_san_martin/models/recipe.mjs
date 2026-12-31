// Teatro del Libertador General San Martín: The Teatro del Libertador General San Martin in Cordoba: a long two-storey Italianate front in cream and tan, with a two-level colonnaded loggia across the middle, tall dark doors and arched windows in the side bays, and a raised attic crowned by a group of statues.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'teatro_del_libertador_general_san_martin',
  title: 'Teatro del Libertador General San Martín',
  anchor: [-64.18790786,-31.41920789],
  heading: 15.593,
  description: 'The Teatro del Libertador General San Martin in Cordoba: a long two-storey Italianate front in cream and tan, with a two-level colonnaded loggia across the middle, tall dark doors and arched windows in the side bays, and a raised attic crowned by a group of statues.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'd2bd98', trim: 'e2d3b4', base: 'a8987c', roof: '8c5a46', glass: '2b323a', door: '43301f', wall2: 'a8886a' },
  mat: { wall: 'stone_limestone', wall2: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-27.7,-18.45,15.399999999999999,10.899999999999999,0] },
      h: 14.6,
      floors: [7.4,7.2],
      face: 'blank',
      base: { h: 1.2, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-27.7,18.65,15.399999999999999,11.3,0] },
      h: 14.6,
      floors: [7.4,7.2],
      face: 'blank',
      base: { h: 1.2, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-26.3,0,12.600000000000001,26,0] },
      h: 14.6,
      floors: [7.4,7.2],
      face: 'blank',
      faces: { "3": { style: 'arched', bay: 6.3, w: 3, h: 0.72, frame: '43301f', rows: { "0": { head: 'flat', h: 0.75 } } } },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      color: 'b59a78',
      base: false,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-3.2,0.09999999999999964,33.6,47.8,0] },
      y: 0.02,
      h: 12,
      floors: 2,
      face: { style: 'classical', bay: 4, w: 1.4 },
      faces: { "3": 'blank' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 16, over: 0.3 }
    },
    {
      of: { rect: [23.55,2.25,19.9,41.5,0] },
      y: 0.04,
      h: 17.5,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 22, dir: 0, over: 0.3, gableColor: 'd2bd98' }
    }
  ],
  parts: [
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-13.15],
      color: 'e2d3b4',
      layers: [[1.2,0.44999999999999996],[1.524,0.396],[1.56,0.36],[6.680000000000001,0.306]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-13.15],
      color: 'e2d3b4',
      layers: [[6.680000000000001,0.306],[7.184,0.486],[7.4,0.522]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-13.15],
      color: 'e2d3b4',
      layers: [[8.3,0.375],[8.57,0.33],[8.600000000000001,0.3],[13.000000000000002,0.255]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-13.15],
      color: 'e2d3b4',
      layers: [[13.000000000000002,0.255],[13.420000000000002,0.405],[13.600000000000001,0.435]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-12.049999999999999],
      color: 'e2d3b4',
      layers: [[1.2,0.44999999999999996],[1.524,0.396],[1.56,0.36],[6.680000000000001,0.306]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-12.049999999999999],
      color: 'e2d3b4',
      layers: [[6.680000000000001,0.306],[7.184,0.486],[7.4,0.522]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-12.049999999999999],
      color: 'e2d3b4',
      layers: [[8.3,0.375],[8.57,0.33],[8.600000000000001,0.3],[13.000000000000002,0.255]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-12.049999999999999],
      color: 'e2d3b4',
      layers: [[13.000000000000002,0.255],[13.420000000000002,0.405],[13.600000000000001,0.435]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-6.85],
      color: 'e2d3b4',
      layers: [[1.2,0.44999999999999996],[1.524,0.396],[1.56,0.36],[6.680000000000001,0.306]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-6.85],
      color: 'e2d3b4',
      layers: [[6.680000000000001,0.306],[7.184,0.486],[7.4,0.522]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-6.85],
      color: 'e2d3b4',
      layers: [[8.3,0.375],[8.57,0.33],[8.600000000000001,0.3],[13.000000000000002,0.255]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-6.85],
      color: 'e2d3b4',
      layers: [[13.000000000000002,0.255],[13.420000000000002,0.405],[13.600000000000001,0.435]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-5.75],
      color: 'e2d3b4',
      layers: [[1.2,0.44999999999999996],[1.524,0.396],[1.56,0.36],[6.680000000000001,0.306]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-5.75],
      color: 'e2d3b4',
      layers: [[6.680000000000001,0.306],[7.184,0.486],[7.4,0.522]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-5.75],
      color: 'e2d3b4',
      layers: [[8.3,0.375],[8.57,0.33],[8.600000000000001,0.3],[13.000000000000002,0.255]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-5.75],
      color: 'e2d3b4',
      layers: [[13.000000000000002,0.255],[13.420000000000002,0.405],[13.600000000000001,0.435]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-0.55],
      color: 'e2d3b4',
      layers: [[1.2,0.44999999999999996],[1.524,0.396],[1.56,0.36],[6.680000000000001,0.306]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-0.55],
      color: 'e2d3b4',
      layers: [[6.680000000000001,0.306],[7.184,0.486],[7.4,0.522]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-0.55],
      color: 'e2d3b4',
      layers: [[8.3,0.375],[8.57,0.33],[8.600000000000001,0.3],[13.000000000000002,0.255]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,-0.55],
      color: 'e2d3b4',
      layers: [[13.000000000000002,0.255],[13.420000000000002,0.405],[13.600000000000001,0.435]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,0.55],
      color: 'e2d3b4',
      layers: [[1.2,0.44999999999999996],[1.524,0.396],[1.56,0.36],[6.680000000000001,0.306]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,0.55],
      color: 'e2d3b4',
      layers: [[6.680000000000001,0.306],[7.184,0.486],[7.4,0.522]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,0.55],
      color: 'e2d3b4',
      layers: [[8.3,0.375],[8.57,0.33],[8.600000000000001,0.3],[13.000000000000002,0.255]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,0.55],
      color: 'e2d3b4',
      layers: [[13.000000000000002,0.255],[13.420000000000002,0.405],[13.600000000000001,0.435]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,5.75],
      color: 'e2d3b4',
      layers: [[1.2,0.44999999999999996],[1.524,0.396],[1.56,0.36],[6.680000000000001,0.306]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,5.75],
      color: 'e2d3b4',
      layers: [[6.680000000000001,0.306],[7.184,0.486],[7.4,0.522]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,5.75],
      color: 'e2d3b4',
      layers: [[8.3,0.375],[8.57,0.33],[8.600000000000001,0.3],[13.000000000000002,0.255]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,5.75],
      color: 'e2d3b4',
      layers: [[13.000000000000002,0.255],[13.420000000000002,0.405],[13.600000000000001,0.435]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,6.85],
      color: 'e2d3b4',
      layers: [[1.2,0.44999999999999996],[1.524,0.396],[1.56,0.36],[6.680000000000001,0.306]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,6.85],
      color: 'e2d3b4',
      layers: [[6.680000000000001,0.306],[7.184,0.486],[7.4,0.522]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,6.85],
      color: 'e2d3b4',
      layers: [[8.3,0.375],[8.57,0.33],[8.600000000000001,0.3],[13.000000000000002,0.255]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,6.85],
      color: 'e2d3b4',
      layers: [[13.000000000000002,0.255],[13.420000000000002,0.405],[13.600000000000001,0.435]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,12.049999999999999],
      color: 'e2d3b4',
      layers: [[1.2,0.44999999999999996],[1.524,0.396],[1.56,0.36],[6.680000000000001,0.306]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,12.049999999999999],
      color: 'e2d3b4',
      layers: [[6.680000000000001,0.306],[7.184,0.486],[7.4,0.522]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,12.049999999999999],
      color: 'e2d3b4',
      layers: [[8.3,0.375],[8.57,0.33],[8.600000000000001,0.3],[13.000000000000002,0.255]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,12.049999999999999],
      color: 'e2d3b4',
      layers: [[13.000000000000002,0.255],[13.420000000000002,0.405],[13.600000000000001,0.435]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,13.15],
      color: 'e2d3b4',
      layers: [[1.2,0.44999999999999996],[1.524,0.396],[1.56,0.36],[6.680000000000001,0.306]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,13.15],
      color: 'e2d3b4',
      layers: [[6.680000000000001,0.306],[7.184,0.486],[7.4,0.522]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,13.15],
      color: 'e2d3b4',
      layers: [[8.3,0.375],[8.57,0.33],[8.600000000000001,0.3],[13.000000000000002,0.255]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-34.9,13.15],
      color: 'e2d3b4',
      layers: [[13.000000000000002,0.255],[13.420000000000002,0.405],[13.600000000000001,0.435]]
    },
    { t: 'box', at: [-34,0,0], size: [3.8,1.2,26], color: 'b4a58a' },
    { t: 'box', at: [-36.3,0,0], size: [1.2,0.8,24], color: 'b4a58a' },
    { t: 'box', at: [-37.3,0,0], size: [1,0.4,24], color: 'b4a58a' },
    { t: 'box', at: [-33.9,7.3,0], size: [3.6,1.05,26.2], color: 'e2d3b4' },
    { t: 'box', at: [-33.9,13.6,0], size: [3.6,1.1,26.2], color: 'e2d3b4' },
    { t: 'box', at: [-35.15,8.35,0], size: [0.2,0.9,25.6], color: 'e2d3b4' },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 2.18,
      y: 1.3,
      w: 2,
      h: 5,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: '43301f',
      glass: '241a14'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 5.45,
      y: 1.3,
      w: 2,
      h: 5,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: '43301f',
      glass: '241a14'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 8.72,
      y: 1.3,
      w: 2,
      h: 5,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: '43301f',
      glass: '241a14'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 2.18,
      y: 8.6,
      w: 1.9,
      h: 4.2,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: '43301f'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 5.45,
      y: 8.6,
      w: 1.9,
      h: 4.2,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: '43301f'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 8.72,
      y: 8.6,
      w: 1.9,
      h: 4.2,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: '43301f'
    },
    { t: 'balcony', mass: 0, edge: 3, x: 2.18, w: 2.6, depth: 0.5, y: 8.4 },
    { t: 'balcony', mass: 0, edge: 3, x: 5.45, w: 2.6, depth: 0.5, y: 8.4 },
    { t: 'balcony', mass: 0, edge: 3, x: 8.72, w: 2.6, depth: 0.5, y: 8.4 },
    { t: 'fins', mass: 0, edge: 3, bay: 3.6333333333333333, w: 0.55, d: 0.28, y: 1.2, h: 12.4, color: 'e2d3b4' },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 2.2600000000000002,
      y: 1.3,
      w: 2,
      h: 5,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: '43301f',
      glass: '241a14'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 5.65,
      y: 1.3,
      w: 2,
      h: 5,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: '43301f',
      glass: '241a14'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 9.040000000000001,
      y: 1.3,
      w: 2,
      h: 5,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: '43301f',
      glass: '241a14'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 2.2600000000000002,
      y: 8.6,
      w: 1.9,
      h: 4.2,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: '43301f'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 5.65,
      y: 8.6,
      w: 1.9,
      h: 4.2,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: '43301f'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 9.040000000000001,
      y: 8.6,
      w: 1.9,
      h: 4.2,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: '43301f'
    },
    { t: 'balcony', mass: 1, edge: 3, x: 2.2600000000000002, w: 2.6, depth: 0.5, y: 8.4 },
    { t: 'balcony', mass: 1, edge: 3, x: 5.65, w: 2.6, depth: 0.5, y: 8.4 },
    { t: 'balcony', mass: 1, edge: 3, x: 9.040000000000001, w: 2.6, depth: 0.5, y: 8.4 },
    { t: 'fins', mass: 1, edge: 3, bay: 3.766666666666667, w: 0.55, d: 0.28, y: 1.2, h: 12.4, color: 'e2d3b4' },
    { t: 'box', at: [-34.5,14.6,0], size: [1.4,3,17], color: 'd2bd98' },
    { t: 'box', at: [-34.5,17.6,0], size: [1.9,0.45,17.6], color: 'e2d3b4' },
    { t: 'relief', mass: 2, edge: 3, y: 15, w: 0.1, h: 0.1, d: 0.1 },
    { t: 'box', at: [-35.28,15.3,0], size: [0.2,1.6,12], color: 'b99a72' },
    { t: 'box', at: [-34.5,18.05,0], size: [1.6,0.9,6], color: 'e2d3b4' },
    {
      t: 'statue',
      near: 1,
      at: [-34.5,0],
      y: 18.95,
      h: 3.2,
      deg: -90,
      pose: 'stand',
      wear: 'toga',
      woman: true,
      arms: ["out","raise"],
      hold: ["wreath","torch"],
      color: 'e4dccb',
      pedestal: [0,0]
    },
    {
      t: 'statue',
      near: 1,
      at: [-34.5,-2.1],
      y: 18.95,
      h: 2.4,
      deg: -90,
      pose: 'sit',
      wear: 'toga',
      woman: true,
      seat: false,
      arms: ["chest","out"],
      color: 'e4dccb',
      pedestal: [0,0]
    },
    {
      t: 'statue',
      near: 1,
      at: [-34.5,2.1],
      y: 18.95,
      h: 2.4,
      deg: -90,
      pose: 'sit',
      wear: 'toga',
      woman: true,
      seat: false,
      arms: ["chest","out"],
      color: 'e4dccb',
      pedestal: [0,0]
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
