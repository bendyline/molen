// Xumi Fushou Temple: Xumi Fushou Temple at Chengde: the Great Red Terrace, a battered red fortress wall with three rows of windows over a stone base, encloses a hall with a gilded tent roof; a lower red terrace and a second gilded hall stand beside it, and on the axis in front follow the glazed-tile archway, the stele pavilion and the white gate with three arches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'xumi_fushou_temple',
  title: 'Xumi Fushou Temple',
  anchor: [117.93589483,41.00879457],
  heading: 0,
  description: 'Xumi Fushou Temple at Chengde: the Great Red Terrace, a battered red fortress wall with three rows of windows over a stone base, encloses a hall with a gilded tent roof; a lower red terrace and a second gilded hall stand beside it, and on the axis in front follow the glazed-tile archway, the stele pavilion and the white gate with three arches.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -57.7,
    z: -55.2,
    step: 10,
    nx: 13,
    h: [-0.1,1.9,3.2,3.7,3.7,3.7,3.1,1.9,-0.2,-3,-6.1,-9.6,-12.3,0.4,1.9,3.2,3.7,3.7,3.7,2.7,1.2,-0.9,-4.1,-7.5,-11,-13.2,0,1.3,2.3,2.9,3.2,3.2,1.8,-0.2,-2.6,-5.6,-8.7,-11.9,-14.3,-1.1,0.2,1,1.8,2.4,2.5,0.9,-1.4,-4.2,-6.9,-9.7,-12.6,-15.3,-2.7,-1.9,-0.5,0.4,1.1,1.7,0.1,-2.2,-4.9,-7.7,-10.4,-13.2,-16,-5.5,-3.9,-2.1,-0.7,0.3,1,-0.2,-2.3,-5,-7.8,-10.5,-13.3,-16,-8.3,-6.3,-4,-2.1,-0.7,0,-1,-2.7,-5.1,-7.8,-10.5,-13.3,-16.3,-11.2,-9,-6.2,-3.9,-2.1,-1.5,-2.4,-3.8,-5.2,-7.8,-10.5,-13.3,-16.8,-13.5,-11.7,-9,-7,-5.6,-4.9,-5.1,-5.8,-7.2,-9.4,-11.9,-14.6,-17.2,-15.4,-14.2,-12,-10.3,-9,-8,-7.8,-8.2,-9.3,-11.3,-13.6,-16,-17.9,-17.1,-16.3,-15,-13.6,-12.3,-10.9,-10.6,-10.8,-11.4,-13.3,-15.4,-17.3,-18.8,-18.9,-17.7,-16.8,-15.6,-14.4,-13.6,-13,-12.8,-13.5,-15,-16.5,-18,-19.4,-20.4,-19.1,-18.4,-17.3,-15.9,-14.9,-14.4,-14.4,-15.2,-16.2,-17.4,-18.8,-20.2,-21.7,-20.3,-19.6,-18.4,-16.9,-15.5,-15.2,-15.5,-16.2,-17,-18,-19.5,-20.9,-22.9,-21,-19.8,-18.4,-16.9,-15.5,-15.2,-15.5,-16.2,-17.4,-18.7,-20.1,-21.5,-23.3,-21.7,-20.3,-18.6,-16.9,-15.5,-14.9,-15.1,-16.2,-17.9,-19.5,-20.9,-22.2,-23.7,-22.3,-20.8,-18.8,-16.9,-15.5,-14.7,-14.8,-16.1,-18.2,-20,-21.6,-22.9,-24.5,-23,-20.9,-18.8,-16.9,-15.5,-14.7,-14.8,-16.1,-18.2,-20.2,-22.2,-23.6,-24.8,-23.7,-21.6,-19.5,-17.7,-16.7,-16.3,-16.5,-17.4,-19,-20.9,-22.9,-24.3,-24.9,-24,-22.2,-20.4,-18.8,-18,-17.9,-18.1,-18.8,-20,-21.5,-23.3,-24.7,-24.9,-24.1,-22.7,-21.3,-20.1,-19.5,-19.4,-19.6,-20.2,-21,-22,-23.3,-24.7,-23.8,-23.5,-23.1,-22.4,-21.6,-21.4,-21.4,-21.5,-21.6,-22.3,-23.1,-24,-24.9,-22.9,-22.9,-23.2,-23,-22.7,-23,-23,-23,-23,-23.7,-24.3,-24.7,-25.1]
  }
};

const design = {
  front: 0,
  deg: 0,
  tone: {
    wall: '9c3a34',
    wall2: '8d3a32',
    trim: 'ddd6c8',
    roof: 'd3a23f',
    roof2: 'c99a42',
    base: 'c9b7a4',
    glass: '3a2622',
    door: '6d2a24',
    gold: 'd3a23f'
  },
  mat: {
    wall: 'stucco',
    wall2: 'wood_vertical',
    trim: 'stone_marble',
    roof: 'metal_painted',
    roof2: 'tile_glazed',
    base: 'stone_ashlar'
  },
  masses: [
    { of: { rect: [-1,19,46.8,69.4,0] }, h: 2, hidden: true },
    { of: { rect: [39.4,28.7,30,44.6,0] }, h: 2, hidden: true },
    { of: { rect: [-42.1,-34.8,23,32.4,0] }, h: 2, hidden: true },
    {
      of: { rect: [-1,15.6,22,22,0] },
      y: 1.0300000000000002,
      h: 12.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.4, w: 1.6, h: 0.7, sillAt: 0.06, lights: [2,3], frame: '7d3a30', glass: '3a2622' },
      base: false,
      cornice: 'none',
      corniceColor: '4f6a4c',
      roof: { type: 'flared', over: 1.7, lift: 0.8, rise: 5, top: 2.4, color: 'd3a23f', trim: 'b98a35', gableColor: '7d3a30' }
    },
    {
      of: { rect: [-1,15.6,15.5,15.5,0] },
      y: 15.030000000000001,
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.4, w: 1.6, h: 0.7, sillAt: 0.06, lights: [2,3], frame: '7d3a30', glass: '3a2622' },
      base: false,
      cornice: 'none',
      corniceColor: '4f6a4c',
      roof: {
        type: 'flared',
        over: 1.9,
        lift: 1,
        rise: 6.2,
        finial: 'ball',
        color: 'd3a23f',
        trim: 'b98a35',
        gableColor: '7d3a30'
      }
    },
    {
      of: { rect: [-20,43.6,6,6,0] },
      y: 12.58,
      h: 1.9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      corniceColor: '4f6a4c',
      near: 0,
      roof: { type: 'flared', over: 1, lift: 0.6, rise: 2.1, color: '46554f', cap: '46554f', trim: '3a4642' }
    },
    {
      of: { rect: [18,43.6,6,6,0] },
      y: 12.58,
      h: 1.9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      corniceColor: '4f6a4c',
      near: 0,
      roof: { type: 'flared', over: 1, lift: 0.6, rise: 2.1, color: '46554f', cap: '46554f', trim: '3a4642' }
    },
    {
      of: { rect: [-20,-10.4,6,6,0] },
      y: 12.58,
      h: 1.9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      corniceColor: '4f6a4c',
      near: 0,
      roof: { type: 'flared', over: 1, lift: 0.6, rise: 2.1, color: '46554f', cap: '46554f', trim: '3a4642' }
    },
    {
      of: { rect: [18,-10.4,6,6,0] },
      y: 12.58,
      h: 1.9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      corniceColor: '4f6a4c',
      near: 0,
      roof: { type: 'flared', over: 1, lift: 0.6, rise: 2.1, color: '46554f', cap: '46554f', trim: '3a4642' }
    },
    {
      of: { rect: [-42.1,-36.4,15.4,11.4,0] },
      y: 5.89,
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.4, w: 1.6, h: 0.7, sillAt: 0.06, lights: [2,3], frame: '7d3a30', glass: '3a2622' },
      base: false,
      cornice: 'none',
      corniceColor: '4f6a4c',
      roof: { type: 'flared', over: 1.6, lift: 0.7, rise: 3.6, top: 1.8, color: 'd3a23f', trim: 'b98a35', gableColor: '7d3a30' }
    },
    {
      of: { rect: [-42.1,-36.4,11.6,7.6,0] },
      y: 10.39,
      h: 1.7,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.4, w: 1.6, h: 0.7, sillAt: 0.06, lights: [2,3], frame: '7d3a30', glass: '3a2622' },
      base: false,
      cornice: 'none',
      corniceColor: '4f6a4c',
      roof: {
        type: 'irimoya',
        over: 1.4,
        lift: 0.8,
        rise: 3.8,
        gablet: 0.55,
        color: 'd3a23f',
        trim: 'b98a35',
        gableColor: '7d3a30'
      }
    },
    {
      of: { rect: [39.4,28.7,10,7.6,0] },
      y: 10,
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.4, w: 1.6, h: 0.7, sillAt: 0.06, lights: [2,3], frame: '7d3a30', glass: '3a2622' },
      base: false,
      cornice: 'none',
      corniceColor: '4f6a4c',
      roof: {
        type: 'irimoya',
        over: 1.2,
        lift: 0.6,
        rise: 3.2,
        gablet: 0.55,
        color: '46554f',
        cap: '46554f',
        trim: '3a4642',
        gableColor: '7d3a30'
      }
    },
    {
      of: { rect: [-6.1,114,18,15.8,0] },
      h: 1.5,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', slot: 'trim', color: 'ddd6c8' }
    },
    {
      of: { rect: [-6.1,114,12.4,11.4,0] },
      y: 1.45,
      h: 6.3,
      floors: 1,
      slot: 'wall',
      face: 'blank',
      base: false,
      cornice: 'none',
      corniceColor: '4f6a4c',
      color: 'b4544a',
      roof: { type: 'flared', over: 1.6, lift: 0.6, rise: 3.8, top: 1.9, slot: 'roof2', trim: 'c0913d' }
    },
    {
      of: { rect: [-6.1,114,8.6,7.6,0] },
      y: 9.6,
      h: 1.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.4, w: 1.6, h: 0.7, sillAt: 0.06, lights: [2,3], frame: '7d3a30', glass: '3a2622' },
      base: false,
      cornice: 'none',
      corniceColor: '4f6a4c',
      roof: {
        type: 'irimoya',
        over: 1.4,
        lift: 0.7,
        rise: 3.6,
        gablet: 0.5,
        slot: 'roof2',
        trim: 'c0913d',
        gableColor: '9c3a34'
      }
    },
    {
      of: { rect: [-4,154,11.6,6,0] },
      y: 7.5,
      h: 3.3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.2, w: 1.6, h: 0.74, sillAt: 0.05, lights: [2,3], frame: '8d3a32', glass: '2f2522' },
      base: false,
      cornice: 'none',
      corniceColor: '4f6a4c',
      roof: { type: 'flared', over: 1.4, lift: 0.8, rise: 3.2, color: '5f7355', cap: '5f7355', trim: '4a5c45' }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { rect: [-1,16.5,48.2,65.4,0] },
      y: -15.97,
      h: 14.6,
      inset: 0.35,
      slot: 'base',
      color: 'c9b7a4',
      top: 'b9ad9c'
    },
    {
      t: 'prism',
      of: { rect: [-1,43.6,46.8,9.6,0] },
      y: -1.57,
      h: 14.1,
      inset: 0.9,
      color: '9c3a34',
      top: 'b9b0a2',
      band: 0.45,
      bandColor: 'b5aa9a',
      rows: [
        { y: 2.8, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [0,1,3] },
        { y: 7, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [0,1,3] },
        { y: 11, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [0,1,3] }
      ]
    },
    {
      t: 'prism',
      of: { rect: [-1,-10.6,46.8,9.6,0] },
      y: -1.57,
      h: 14.1,
      inset: 0.9,
      color: '9c3a34',
      top: 'b9b0a2',
      band: 0.45,
      bandColor: 'b5aa9a',
      rows: [
        { y: 7, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [1,2,3] },
        { y: 11, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [1,2,3] }
      ]
    },
    {
      t: 'prism',
      of: { rect: [-19.6,16.5,9.3,48,0] },
      y: -1.57,
      h: 14.02,
      inset: 0.9,
      color: '9c3a34',
      top: 'b9b0a2',
      band: 0.45,
      bandColor: 'b5aa9a',
      rows: [
        { y: 7, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [3] },
        { y: 11, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [3] }
      ]
    },
    {
      t: 'prism',
      of: { rect: [17.6,16.5,9.3,48,0] },
      y: -1.57,
      h: 14.02,
      inset: 0.9,
      color: '9c3a34',
      top: 'b9b0a2',
      band: 0.45,
      bandColor: 'b5aa9a',
      rows: [
        { y: 2.8, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [1] },
        { y: 7, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [1] },
        { y: 11, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [1] }
      ]
    },
    {
      t: 'sheet',
      slot: 'base',
      color: 'c9b7a4',
      faces: [
        [[-17,-7.37,52.6],[15,-7.37,52.6],[4.6,1.43,52.6],[-6.6,1.43,52.6]],
        [[-6.6,1.43,52.6],[4.6,1.43,52.6],[4.6,1.43,48.8],[-6.6,1.43,48.8]],
        [[4.6,1.43,52.6],[15,-7.37,52.6],[15,-7.37,48.8],[4.6,1.43,48.8]],
        [[-17,-7.37,52.6],[-6.6,1.43,52.6],[-6.6,1.43,48.8],[-17,-7.37,48.8]]
      ]
    },
    {
      t: 'rods',
      slot: 'wall',
      color: '9c3a34',
      near: 1,
      lines: [
        [[-17.2,-6.87,52.7],[-6.6,2.03,52.7],0.5],
        [[-6.6,2.03,52.7],[4.6,2.03,52.7],0.5],
        [[4.6,2.03,52.7],[15.2,-6.87,52.7],0.5]
      ]
    },
    { t: 'boxes', slot: 'roof2', color: 'c98f35', near: 1, at: [[-1,4.73,48.9,5.4,0.7,1.2,0]] },
    { t: 'boxes', slot: 'wall2', color: '4a2a22', near: 1, at: [[-1,1.43,48.2,3.4,3.2,1.2,0]] },
    {
      t: 'prism',
      of: { rect: [39.4,28.7,31,45.6,0] },
      y: -15.4,
      h: 13.4,
      inset: 0.3,
      slot: 'base',
      color: 'c9b7a4',
      top: 'b9ad9c'
    },
    {
      t: 'prism',
      of: { rect: [39.4,47.4,30,7.2,0] },
      y: -2.2,
      h: 11.2,
      inset: 0.9,
      color: '9c3a34',
      top: 'b9b0a2',
      band: 0.45,
      bandColor: 'b5aa9a',
      rows: [
        { y: 2.8, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [0,1,3] },
        { y: 7.2, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [0,1,3] }
      ]
    },
    {
      t: 'prism',
      of: { rect: [39.4,10,30,7.2,0] },
      y: -2.2,
      h: 11.2,
      inset: 0.9,
      color: '9c3a34',
      top: 'b9b0a2',
      band: 0.45,
      bandColor: 'b5aa9a',
      rows: [{"y":7.2,"h":1.25,"w":0.85,"bay":3.45,"frame":"4f6a4c","hood":"c98f35","color":"3a2622","edges":[1,2,3]}]
    },
    {
      t: 'prism',
      of: { rect: [27.8,28.7,6.9,33,0] },
      y: -2.2,
      h: 11.12,
      inset: 0.9,
      color: '9c3a34',
      top: 'b9b0a2',
      band: 0.45,
      bandColor: 'b5aa9a',
      rows: [{"y":7.2,"h":1.25,"w":0.85,"bay":3.45,"frame":"4f6a4c","hood":"c98f35","color":"3a2622","edges":[3]}]
    },
    {
      t: 'prism',
      of: { rect: [51,28.7,6.9,33,0] },
      y: -2.2,
      h: 11.12,
      inset: 0.9,
      color: '9c3a34',
      top: 'b9b0a2',
      band: 0.45,
      bandColor: 'b5aa9a',
      rows: [
        { y: 2.8, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [1] },
        { y: 7.2, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [1] }
      ]
    },
    { t: 'prism', of: { rect: [39.4,28.7,12,9.6,0] }, y: -2.4, h: 12.4, inset: 0.3, color: '9c3a34', top: 'b9b0a2' },
    {
      t: 'prism',
      of: { rect: [-42.1,-34.8,23.2,32.8,0] },
      y: -9.61,
      h: 15.5,
      inset: 0.9,
      color: '9c3a34',
      top: 'b9b0a2',
      band: 0.45,
      bandColor: 'b5aa9a',
      rows: [
        { y: 7.4, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [0,1,2,3] },
        { y: 11.6, h: 1.25, w: 0.85, bay: 3.45, frame: '4f6a4c', hood: 'c98f35', color: '3a2622', edges: [0,1,2,3] }
      ]
    },
    {
      t: 'prism',
      of: { rect: [-26.8,41,6,14.6,0] },
      y: -12.97,
      h: 14.6,
      inset: 0.9,
      color: '9c3a34',
      top: 'b9b0a2',
      band: 0.45,
      bandColor: 'b5aa9a',
      rows: [{"y":10,"h":1.25,"w":0.85,"bay":3.45,"frame":"4f6a4c","hood":"c98f35","color":"3a2622","edges":[0,3]}]
    },
    {
      t: 'gate',
      at: [-4.7,68.3],
      w: 16.2,
      thick: 2.6,
      h: 5.4,
      color: 'b04a40',
      trim: '4f7d58',
      arches: [{"u":0.5,"w":3.3,"h":4.4},{"u":0.17,"w":2.7,"h":3.7},{"u":0.83,"w":2.7,"h":3.7}]
    },
    {
      t: 'boxes',
      slot: 'roof2',
      color: '4f7d58',
      at: [[-4.7,5.4,68.3,16.4,1.7,2.9,0],[-4.7,7.1,68.3,3.6,2.6,2.4,0],[-10.1,7.1,68.3,3.2,1.7,2.4,0],[0.7,7.1,68.3,3.2,1.7,2.4,0]]
    },
    {
      t: 'boxes',
      slot: 'roof2',
      color: '4f7d58',
      near: 1,
      at: [[-12.6,0,68.3,0.7,5.5,3,0],[-7.45,0,68.3,0.7,5.5,3,0],[-1.95,0,68.3,0.7,5.5,3,0],[3.2,0,68.3,0.7,5.5,3,0]]
    },
    {
      t: 'prism',
      near: 0,
      of: { rect: [-4.7,68.3,5.2,3.7,0] },
      y: 9.7,
      h: 1.1,
      inset: 1.332,
      slot: 'roof2',
      color: 'a8783c',
      top: 'a8783c'
    },
    {
      t: 'prism',
      near: 0,
      of: { rect: [-10.1,68.3,4.6,3.7,0] },
      y: 8.8,
      h: 1,
      inset: 1.332,
      slot: 'roof2',
      color: 'a8783c',
      top: 'a8783c'
    },
    {
      t: 'prism',
      near: 0,
      of: { rect: [0.7,68.3,4.6,3.7,0] },
      y: 8.8,
      h: 1,
      inset: 1.332,
      slot: 'roof2',
      color: 'a8783c',
      top: 'a8783c'
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-7.4,68.3,1.6,3.7,0] },
      y: 7.1,
      h: 0.6,
      inset: 0.576,
      slot: 'roof2',
      color: 'a8783c',
      top: 'a8783c'
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-2,68.3,1.6,3.7,0] },
      y: 7.1,
      h: 0.6,
      inset: 0.576,
      slot: 'roof2',
      color: 'a8783c',
      top: 'a8783c'
    },
    { t: 'boxes', slot: 'trim', color: 'ece8dc', near: 1, at: [[-4.7,7.5,69.52,2,1.5,0.1,0]] },
    { t: 'door', mass: 13, edge: 0, w: 2.4, h: 4.2, head: 'round', surround: 'arch', color: '3f2622' },
    { t: 'door', mass: 13, edge: 2, w: 2.4, h: 4.2, head: 'round', surround: 'arch', color: '3f2622' },
    { t: 'balustrade', mass: 12, edges: 'all', y: 1.55, d: -0.3, near: 1 },
    { t: 'steps', mass: 12, edge: 0, n: 7, w: 5, h: 1.45, out: 0.1 },
    {
      t: 'gate',
      at: [-4,154],
      w: 21,
      thick: 9.4,
      h: 6.6,
      color: 'e9e4d8',
      trim: 'a39a8a',
      arches: [{"u":0.5,"w":2.7,"h":3.7},{"u":0.22,"w":2.4,"h":3.2},{"u":0.78,"w":2.4,"h":3.2}],
      crenel: { w: 0.9, gap: 0.6, h: 0.9 }
    },
    { t: 'prism', of: { rect: [-4,154,20.4,8.9,0] }, y: 5.4, h: 1.6, slot: 'trim', color: 'b9b2a4' },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '8d3a32',
      near: 1,
      at: [[-12.4,4.5,158.72,0.9,1.1,0.12,0],[-6.6,4.5,158.72,0.9,1.1,0.12,0],[-1.4,4.5,158.72,0.9,1.1,0.12,0],[4.4,4.5,158.72,0.9,1.1,0.12,0]]
    },
    { t: 'boxes', slot: 'trim', color: '6d6a62', near: 1, at: [[-4,4.6,158.72,2,0.8,0.12,0]] }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
