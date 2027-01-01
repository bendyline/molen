// Westonzoyland Pumping Station Museum: The Westonzoyland drainage pumping station: a tall tapering red-brick chimney, a two-storey engine house with a grey hip roof, and long low tiled workshops with green doors and shutters beside a narrow-gauge track.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'westonzoyland_pumping_station_museum',
  title: 'Westonzoyland Pumping Station Museum',
  anchor: [-2.94418508,51.09091675],
  heading: 8.746,
  description: 'The Westonzoyland drainage pumping station: a tall tapering red-brick chimney, a two-storey engine house with a grey hip roof, and long low tiled workshops with green doors and shutters beside a narrow-gauge track.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: {
    wall: '93503c',
    wall2: 'cbc4b2',
    trim: 'bfb29c',
    roof: '8a5544',
    roof2: '6f7276',
    base: '6f5a4c',
    glass: '333d42',
    door: '35664a'
  },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'tile_ceramic', roof2: 'slate' },
  masses: [
    {
      of: { rect: [5.6,-3.9,23,4.6,2.2] },
      h: 2.9,
      floors: 1,
      slot: 'wall2',
      face: {
        style: 'arched',
        bay: 3.8,
        w: 1.2,
        h: 0.6,
        frame: '35664a',
        trim: '93503c',
        surround: 'arch',
        shutters: { color: '2f5240', kind: 'board' }
      },
      base: { h: 0.25, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, over: 0.35, gableColor: 'cbc4b2' }
    },
    {
      of: { rect: [-11.6,-0.1,11.6,12.4,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.2, h: 0.6, frame: '35664a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.35 }
    },
    {
      of: { rect: [-12.4,-1.6,7.6,6.8,0] },
      y: 0.02,
      h: 7.2,
      floors: [3.4,3.2],
      face: { style: 'arched', bay: 2.4, w: 1, h: 0.55, frame: 'ddd8cc' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.35, slot: 'roof2' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-4.6,-3.4],
      layers: [[0,1.55],[3,1.45],[3.4,1.3],[20.4,0.78],[20.6,0.95],[21.2,0.95],[21.2,0.7]],
      color: '98583f'
    },
    { t: 'door', mass: 0, edge: 0, u: 0.34, w: 1.3, h: 2.2, color: '35664a' },
    { t: 'door', mass: 1, edge: 0, u: 0.7, w: 1.8, h: 2.6, head: 'round', color: '35664a' },
    {
      t: 'cupola',
      at: [4.5,-3.9],
      y: 4.2,
      r: 0.55,
      n: 4,
      drum: 0.9,
      rise: 1.3,
      shape: 'pyramid',
      dome: '6f7276',
      color: 'ddd8cc',
      finial: 'vane'
    },
    { t: 'box', at: [8.5,0.12,0.04999999999999999], size: [17,0.1,0.09], color: '6a5348' },
    { t: 'box', at: [8.5,0.12,0.95], size: [17,0.1,0.09], color: '6a5348' },
    { t: 'box', at: [0.6,0.05,0.5], size: [0.22,0.08,1.5], color: '4f4238' },
    { t: 'box', at: [1.7999999999999998,0.05,0.5], size: [0.22,0.08,1.5], color: '4f4238' },
    { t: 'box', at: [3,0.05,0.5], size: [0.22,0.08,1.5], color: '4f4238' },
    { t: 'box', at: [4.199999999999999,0.05,0.5], size: [0.22,0.08,1.5], color: '4f4238' },
    { t: 'box', at: [5.3999999999999995,0.05,0.5], size: [0.22,0.08,1.5], color: '4f4238' },
    { t: 'box', at: [6.6,0.05,0.5], size: [0.22,0.08,1.5], color: '4f4238' },
    { t: 'box', at: [7.799999999999999,0.05,0.5], size: [0.22,0.08,1.5], color: '4f4238' },
    { t: 'box', at: [9,0.05,0.5], size: [0.22,0.08,1.5], color: '4f4238' },
    { t: 'box', at: [10.2,0.05,0.5], size: [0.22,0.08,1.5], color: '4f4238' },
    { t: 'box', at: [11.399999999999999,0.05,0.5], size: [0.22,0.08,1.5], color: '4f4238' },
    { t: 'box', at: [12.6,0.05,0.5], size: [0.22,0.08,1.5], color: '4f4238' },
    { t: 'box', at: [13.799999999999999,0.05,0.5], size: [0.22,0.08,1.5], color: '4f4238' },
    { t: 'box', at: [14.999999999999998,0.05,0.5], size: [0.22,0.08,1.5], color: '4f4238' },
    { t: 'box', at: [16.2,0.05,0.5], size: [0.22,0.08,1.5], color: '4f4238' },
    { t: 'box', at: [9,0.95,0.5], size: [1.8,0.9,1.1], color: '3a3835' }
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
