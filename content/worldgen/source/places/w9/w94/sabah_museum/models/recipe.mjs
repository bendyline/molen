// Sabah Museum: The Sabah State Museum in Kota Kinabalu, a modern building in the form of a Rungus longhouse: a very long, broad roof carried by white concrete frames whose ends stand up along the ridge as a row of blades, open sheltered floors below, and a folded concrete canopy at the entrance on the drive. Built on the mapped outline; the back, which no photograph shows, repeats the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sabah_museum',
  title: 'Sabah Museum',
  anchor: [116.07152028,5.96065873],
  heading: 66.272,
  description: 'The Sabah State Museum in Kota Kinabalu, a modern building in the form of a Rungus longhouse: a very long, broad roof carried by white concrete frames whose ends stand up along the ridge as a row of blades, open sheltered floors below, and a folded concrete canopy at the entrance on the drive. Built on the mapped outline; the back, which no photograph shows, repeats the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  ground: false,
  tone: { wall: 'd6d3c9', wall2: 'b8b4a8', trim: 'eceae3', roof: '7b5140', base: 'aaa598', glass: '3a4448', door: '5a3a2a' },
  mat: {
    wall: 'concrete_plain',
    wall2: 'concrete_plain',
    trim: 'concrete_plain',
    roof: 'metal_standing_seam',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: { ring: [[-46,24.5],[46,24.5],[46,-11],[-46,-11]] },
      y: -6,
      h: 11,
      floors: [6,5],
      slot: 'wall2',
      face: { style: 'modern', bay: 6.4, w: 4.6, h: 0.6, frame: '6a5a4c', rows: { "0": { style: 'blank' } } },
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-49.4,29.6],[49.7,29.3],[49.6,-13.8],[-49.6,-14.6]] },
      y: 5,
      h: 4.4,
      floors: 1,
      face: { style: 'ribbon', h: 0.34, sillAt: 0.4, frame: '6a5a4c' },
      faces: { "1": 'blank', "3": 'blank' },
      base: false,
      cornice: 'band',
      corniceColor: 'eceae3',
      roof: { type: 'gable', dir: 0, pitch: 23, over: 0.5, maxGable: 60, verge: 'board', trim: 'eceae3', gableColor: 'c9c5b9' }
    },
    {
      of: { ring: [[-21.4,-13],[20.8,-13],[20.8,-29.4],[-21.5,-29.2]] },
      y: -5,
      h: 14.4,
      floors: [5,4.7,4.7],
      face: { style: 'ribbon', h: 0.36, sillAt: 0.36, frame: '6a5a4c', rows: { "0": { style: 'blank' } } },
      base: false,
      cornice: 'band',
      corniceColor: 'eceae3',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [[[-48.6,9.5,29.9],[-48.6,18.75,8.4],0.3],[[-48.6,9.5,-14.9],[-48.6,18.75,6.8],0.3]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'f2f0ea',
      at: [[-48.6,16.4,11.2,0.5,5.2,1.5],[-48.6,16.4,4,0.5,5.2,1.5]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [[[-42.1,9.5,29.9],[-42.1,18.75,8.4],0.3],[[-42.1,9.5,-14.9],[-42.1,18.75,6.8],0.3]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'f2f0ea',
      at: [[-42.1,16.4,11.2,0.5,5.2,1.5],[-42.1,16.4,4,0.5,5.2,1.5]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [[[-35.6,9.5,29.9],[-35.6,18.75,8.4],0.3],[[-35.6,9.5,-14.9],[-35.6,18.75,6.8],0.3]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'f2f0ea',
      at: [[-35.6,16.4,11.2,0.5,5.2,1.5],[-35.6,16.4,4,0.5,5.2,1.5]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [[[-29.1,9.5,29.9],[-29.1,18.75,8.4],0.3],[[-29.1,9.5,-14.9],[-29.1,18.75,6.8],0.3]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'f2f0ea',
      at: [[-29.1,16.4,11.2,0.5,5.2,1.5],[-29.1,16.4,4,0.5,5.2,1.5]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [[[-22.6,9.5,29.9],[-22.6,18.75,8.4],0.3],[[-22.6,9.5,-14.9],[-22.6,18.75,6.8],0.3]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'f2f0ea',
      at: [[-22.6,16.4,11.2,0.5,5.2,1.5],[-22.6,16.4,4,0.5,5.2,1.5]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [[[-16.1,9.5,29.9],[-16.1,18.75,8.4],0.3],[[-16.1,9.5,-14.9],[-16.1,18.75,6.8],0.3]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'f2f0ea',
      at: [[-16.1,16.4,11.2,0.5,5.2,1.5],[-16.1,16.4,4,0.5,5.2,1.5]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [
        [[-9.600000000000001,9.5,29.9],[-9.600000000000001,18.75,8.4],0.3],
        [[-9.600000000000001,9.5,-14.9],[-9.600000000000001,18.75,6.8],0.3]
      ]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'f2f0ea',
      at: [[-9.600000000000001,16.4,11.2,0.5,5.2,1.5],[-9.600000000000001,16.4,4,0.5,5.2,1.5]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [
        [[-3.1000000000000014,9.5,29.9],[-3.1000000000000014,18.75,8.4],0.3],
        [[-3.1000000000000014,9.5,-14.9],[-3.1000000000000014,18.75,6.8],0.3]
      ]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'f2f0ea',
      at: [[-3.1000000000000014,16.4,11.2,0.5,5.2,1.5],[-3.1000000000000014,16.4,4,0.5,5.2,1.5]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [
        [[3.3999999999999986,9.5,29.9],[3.3999999999999986,18.75,8.4],0.3],
        [[3.3999999999999986,9.5,-14.9],[3.3999999999999986,18.75,6.8],0.3]
      ]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'f2f0ea',
      at: [[3.3999999999999986,16.4,11.2,0.5,5.2,1.5],[3.3999999999999986,16.4,4,0.5,5.2,1.5]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [
        [[9.899999999999999,9.5,29.9],[9.899999999999999,18.75,8.4],0.3],
        [[9.899999999999999,9.5,-14.9],[9.899999999999999,18.75,6.8],0.3]
      ]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'f2f0ea',
      at: [[9.899999999999999,16.4,11.2,0.5,5.2,1.5],[9.899999999999999,16.4,4,0.5,5.2,1.5]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [[[16.4,9.5,29.9],[16.4,18.75,8.4],0.3],[[16.4,9.5,-14.9],[16.4,18.75,6.8],0.3]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: 'f2f0ea', at: [[16.4,16.4,11.2,0.5,5.2,1.5],[16.4,16.4,4,0.5,5.2,1.5]] },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [[[22.9,9.5,29.9],[22.9,18.75,8.4],0.3],[[22.9,9.5,-14.9],[22.9,18.75,6.8],0.3]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: 'f2f0ea', at: [[22.9,16.4,11.2,0.5,5.2,1.5],[22.9,16.4,4,0.5,5.2,1.5]] },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [[[29.4,9.5,29.9],[29.4,18.75,8.4],0.3],[[29.4,9.5,-14.9],[29.4,18.75,6.8],0.3]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: 'f2f0ea', at: [[29.4,16.4,11.2,0.5,5.2,1.5],[29.4,16.4,4,0.5,5.2,1.5]] },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [[[35.9,9.5,29.9],[35.9,18.75,8.4],0.3],[[35.9,9.5,-14.9],[35.9,18.75,6.8],0.3]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: 'f2f0ea', at: [[35.9,16.4,11.2,0.5,5.2,1.5],[35.9,16.4,4,0.5,5.2,1.5]] },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [[[42.4,9.5,29.9],[42.4,18.75,8.4],0.3],[[42.4,9.5,-14.9],[42.4,18.75,6.8],0.3]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: 'f2f0ea', at: [[42.4,16.4,11.2,0.5,5.2,1.5],[42.4,16.4,4,0.5,5.2,1.5]] },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'eceae3',
      lines: [[[48.9,9.5,29.9],[48.9,18.75,8.4],0.3],[[48.9,9.5,-14.9],[48.9,18.75,6.8],0.3]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: 'f2f0ea', at: [[48.9,16.4,11.2,0.5,5.2,1.5],[48.9,16.4,4,0.5,5.2,1.5]] },
    { near: 1, t: 'column', at: [-48.6,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [-48.6,-13.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [-42.1,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [-42.1,-13.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [-35.6,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [-35.6,-13.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [-29.1,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [-29.1,-13.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [-22.6,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [-16.1,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [-9.600000000000001,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [-3.1000000000000014,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [3.3999999999999986,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [9.899999999999999,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [16.4,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [22.9,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [29.4,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [29.4,-13.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [35.9,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [35.9,-13.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [42.4,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [42.4,-13.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [48.9,28.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { near: 1, t: 'column', at: [48.9,-13.2], y: -6.5, h: 11.6, r: 0.42, order: 'square', color: 'e4e1d8' },
    { t: 'boxes', slot: 'trim', color: 'e6e3db', at: [[0,18.1,7.6,97.6,0.95,1.1]] },
    {
      t: 'rods',
      slot: 'trim',
      color: 'f2f0ea',
      lines: [[[-50.2,7.6,31.6],[-50.2,21,4.6],0.75],[[-50.2,7.6,-16.6],[-50.2,21,10.8],0.75]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'f2f0ea',
      lines: [[[50.4,7.6,31.6],[50.4,21,4.6],0.75],[[50.4,7.6,-16.6],[50.4,21,10.8],0.75]]
    },
    { t: 'boxes', slot: 'door', color: 'a8322c', at: [[-49.9,9.6,7.6,0.3,4.6,13]] },
    { t: 'boxes', slot: 'door', color: 'a8322c', at: [[50.1,9.6,7.6,0.3,4.6,13]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'eceae3',
      faces: [
        [[-12,4.9,24.6],[-10,3.9,24.6],[-10,5,33],[-12,6,33]],
        [[-10,3.9,24.6],[-8,4.9,24.6],[-8,6,33],[-10,5,33]],
        [[-8,4.9,24.6],[-6,3.9,24.6],[-6,5,33],[-8,6,33]],
        [[-6,3.9,24.6],[-4,4.9,24.6],[-4,6,33],[-6,5,33]],
        [[-4,4.9,24.6],[-2,3.9,24.6],[-2,5,33],[-4,6,33]],
        [[-2,3.9,24.6],[0,4.9,24.6],[0,6,33],[-2,5,33]],
        [[0,4.9,24.6],[2,3.9,24.6],[2,5,33],[0,6,33]],
        [[2,3.9,24.6],[4,4.9,24.6],[4,6,33],[2,5,33]],
        [[4,4.9,24.6],[6,3.9,24.6],[6,5,33],[4,6,33]],
        [[6,3.9,24.6],[8,4.9,24.6],[8,6,33],[6,5,33]],
        [[8,4.9,24.6],[10,3.9,24.6],[10,5,33],[8,6,33]],
        [[10,3.9,24.6],[12,4.9,24.6],[12,6,33],[10,5,33]]
      ]
    },
    { t: 'relief', mass: 0, edge: 0, w: 6, y: 6.2, h: 3.4, d: 0.12, slot: 'door', color: '5a3a2a' }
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
