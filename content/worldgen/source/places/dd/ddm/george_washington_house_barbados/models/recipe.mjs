// George Washington House (Barbados): George Washington House at Bush Hill, Bridgetown: a two-storey plantation house with ochre yellow walls, a gray hipped shingle roof, green shutters and awning hoods, and a long white-posted veranda with a small pediment over the door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'george_washington_house_barbados',
  title: 'George Washington House (Barbados)',
  anchor: [-59.60674045,13.08194894],
  heading: 0,
  description: 'George Washington House at Bush Hill, Bridgetown: a two-storey plantation house with ochre yellow walls, a gray hipped shingle roof, green shutters and awning hoods, and a long white-posted veranda with a small pediment over the door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'c99a45', trim: 'eceae2', roof: '6b6a66', base: 'a89b84', glass: '2e3a3e', door: 'eceae2' },
  mat: { wall: 'stucco', roof: 'shingle_asphalt', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [3.7,-0.14999999999999947,12.6,19.1,0] },
      h: 7,
      floors: 2,
      face: 'blank',
      base: { h: 0.35 },
      cornice: 'eaves',
      corniceColor: 'eceae2',
      roof: { type: 'hip', pitch: 33, over: 0.5 }
    },
    {
      of: { rect: [-6,0.2500000000000002,7.199999999999999,8.3,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'georgian', bay: 2.4, w: 1.1, shutters: { color: '2f5240', kind: 'louvre' } },
      roof: { type: 'hip', pitch: 30 },
      y: 0.02
    },
    {
      of: { rect: [11.6,-0.10000000000000009,3.1999999999999993,5,0] },
      y: 3.25,
      h: 0.12,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'eceae2',
      roof: { type: 'gable', pitch: 27, dir: 0, gableColor: 'eceae2', over: 0.15 }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [10.08,-7.5],
      deg: -90,
      y: 4.3,
      w: 1.15,
      h: 1.75,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [10.08,-4.95],
      deg: -90,
      y: 4.3,
      w: 1.15,
      h: 1.75,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [10.08,-2.4000000000000004],
      deg: -90,
      y: 4.3,
      w: 1.15,
      h: 1.75,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [10.08,0.14999999999999947],
      deg: -90,
      y: 4.3,
      w: 1.15,
      h: 1.75,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [10.08,2.6999999999999993],
      deg: -90,
      y: 4.3,
      w: 1.15,
      h: 1.75,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [10.08,5.25],
      deg: -90,
      y: 4.3,
      w: 1.15,
      h: 1.75,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [10.08,7.799999999999999],
      deg: -90,
      y: 4.3,
      w: 1.15,
      h: 1.75,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    { t: 'box', at: [10.055,4.3,-8.411], size: [0.07,1.75,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,4.3,-6.589], size: [0.07,1.75,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,4.3,-5.861000000000001], size: [0.07,1.75,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,4.3,-4.039], size: [0.07,1.75,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,4.3,-3.3110000000000004], size: [0.07,1.75,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,4.3,-1.4890000000000003], size: [0.07,1.75,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,4.3,-0.7610000000000006], size: [0.07,1.75,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,4.3,1.0609999999999995], size: [0.07,1.75,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,4.3,1.7889999999999993], size: [0.07,1.75,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,4.3,3.6109999999999993], size: [0.07,1.75,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,4.3,4.339], size: [0.07,1.75,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,4.3,6.161], size: [0.07,1.75,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,4.3,6.888999999999999], size: [0.07,1.75,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,4.3,8.710999999999999], size: [0.07,1.75,0.506], color: '3f6b58', near: 1 },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3f6b58',
      faces: [
        [[10.06,6.6,-6.45],[10.06,6.6,-8.55],[10.75,6.1,-8.55],[10.75,6.1,-6.45]],
        [[10.06,6.56,-8.55],[10.06,6.56,-6.45],[10.75,6.06,-6.45],[10.75,6.06,-8.55]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3f6b58',
      faces: [
        [[10.06,6.6,-3.9000000000000004],[10.06,6.6,-6],[10.75,6.1,-6],[10.75,6.1,-3.9000000000000004]],
        [[10.06,6.56,-6],[10.06,6.56,-3.9000000000000004],[10.75,6.06,-3.9000000000000004],[10.75,6.06,-6]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3f6b58',
      faces: [
        [[10.06,6.6,-1.3500000000000003],[10.06,6.6,-3.45],[10.75,6.1,-3.45],[10.75,6.1,-1.3500000000000003]],
        [[10.06,6.56,-3.45],[10.06,6.56,-1.3500000000000003],[10.75,6.06,-1.3500000000000003],[10.75,6.06,-3.45]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3f6b58',
      faces: [
        [[10.06,6.6,1.1999999999999995],[10.06,6.6,-0.9000000000000006],[10.75,6.1,-0.9000000000000006],[10.75,6.1,1.1999999999999995]],
        [[10.06,6.56,-0.9000000000000006],[10.06,6.56,1.1999999999999995],[10.75,6.06,1.1999999999999995],[10.75,6.06,-0.9000000000000006]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3f6b58',
      faces: [
        [[10.06,6.6,3.749999999999999],[10.06,6.6,1.6499999999999992],[10.75,6.1,1.6499999999999992],[10.75,6.1,3.749999999999999]],
        [[10.06,6.56,1.6499999999999992],[10.06,6.56,3.749999999999999],[10.75,6.06,3.749999999999999],[10.75,6.06,1.6499999999999992]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3f6b58',
      faces: [
        [[10.06,6.6,6.3],[10.06,6.6,4.2],[10.75,6.1,4.2],[10.75,6.1,6.3]],
        [[10.06,6.56,4.2],[10.06,6.56,6.3],[10.75,6.06,6.3],[10.75,6.06,4.2]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3f6b58',
      faces: [
        [[10.06,6.6,8.85],[10.06,6.6,6.749999999999999],[10.75,6.1,6.749999999999999],[10.75,6.1,8.85]],
        [[10.06,6.56,6.749999999999999],[10.06,6.56,8.85],[10.75,6.06,8.85],[10.75,6.06,6.749999999999999]]
      ]
    },
    {
      t: 'window',
      at: [10.08,-7.6],
      deg: -90,
      y: 0.9,
      w: 1.15,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [10.08,-5],
      deg: -90,
      y: 0.9,
      w: 1.15,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [10.08,-2.4],
      deg: -90,
      y: 0.9,
      w: 1.15,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [10.08,2.4],
      deg: -90,
      y: 0.9,
      w: 1.15,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [10.08,5],
      deg: -90,
      y: 0.9,
      w: 1.15,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [10.08,7.6],
      deg: -90,
      y: 0.9,
      w: 1.15,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    { t: 'box', at: [10.055,0.9,-8.511], size: [0.07,1.9,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,0.9,-6.689], size: [0.07,1.9,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,0.9,-5.911], size: [0.07,1.9,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,0.9,-4.089], size: [0.07,1.9,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,0.9,-3.311], size: [0.07,1.9,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,0.9,-1.4889999999999999], size: [0.07,1.9,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,0.9,1.4889999999999999], size: [0.07,1.9,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,0.9,3.311], size: [0.07,1.9,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,0.9,4.089], size: [0.07,1.9,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,0.9,5.911], size: [0.07,1.9,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,0.9,6.689], size: [0.07,1.9,0.506], color: '3f6b58', near: 1 },
    { t: 'box', at: [10.055,0.9,8.511], size: [0.07,1.9,0.506], color: '3f6b58', near: 1 },
    { t: 'door', at: [10.1,0], deg: -90, y: 0.35, w: 1.5, h: 2.6, color: 'eceae2' },
    { t: 'box', at: [11.55,0,-0.15], size: [3.1,0.3,18.6], color: 'b9ae98' },
    {
      t: 'sheet',
      slot: 'roof',
      color: '6b6a66',
      faces: [
        [[10.02,3.85,9.3],[13.2,3.25,9.3],[13.2,3.25,-9.5],[10.02,3.85,-9.5]],
        [[10.02,3.8,-9.5],[13.2,3.2,-9.5],[13.2,3.2,9.3],[10.02,3.8,9.3]]
      ]
    },
    { t: 'box', at: [13.05,3.02,-0.1], size: [0.14,0.22,18.8], color: 'eceae2' },
    { t: 'box', at: [13,0.3,-9.3], size: [0.16,2.75,0.16], color: 'eceae2' },
    { t: 'box', at: [13,0.3,-6.4], size: [0.16,2.75,0.16], color: 'eceae2' },
    { t: 'box', at: [13,0.3,-3.9], size: [0.16,2.75,0.16], color: 'eceae2' },
    { t: 'box', at: [13,0.3,-2.2], size: [0.16,2.75,0.16], color: 'eceae2' },
    { t: 'box', at: [13,0.3,2], size: [0.16,2.75,0.16], color: 'eceae2' },
    { t: 'box', at: [13,0.3,3.7], size: [0.16,2.75,0.16], color: 'eceae2' },
    { t: 'box', at: [13,0.3,6.2], size: [0.16,2.75,0.16], color: 'eceae2' },
    { t: 'box', at: [13,0.3,9.1], size: [0.16,2.75,0.16], color: 'eceae2' },
    {
      t: 'window',
      at: [-2.68,-7],
      deg: 90,
      y: 4.3,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [-2.68,7],
      deg: 90,
      y: 4.3,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [1,9.48],
      deg: 0,
      y: 1,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [4,9.48],
      deg: 0,
      y: 1,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [7.4,9.48],
      deg: 0,
      y: 1,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    { t: 'box', at: [0.1259999999999999,1,9.455], size: [0.48400000000000004,1.7,0.07], color: '3f6b58', near: 1 },
    { t: 'box', at: [1.874,1,9.455], size: [0.48400000000000004,1.7,0.07], color: '3f6b58', near: 1 },
    { t: 'box', at: [3.126,1,9.455], size: [0.48400000000000004,1.7,0.07], color: '3f6b58', near: 1 },
    { t: 'box', at: [4.8740000000000006,1,9.455], size: [0.48400000000000004,1.7,0.07], color: '3f6b58', near: 1 },
    { t: 'box', at: [6.526,1,9.455], size: [0.48400000000000004,1.7,0.07], color: '3f6b58', near: 1 },
    { t: 'box', at: [8.274000000000001,1,9.455], size: [0.48400000000000004,1.7,0.07], color: '3f6b58', near: 1 },
    {
      t: 'window',
      at: [0,-9.78],
      deg: 180,
      y: 1,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [3.8,-9.78],
      deg: 180,
      y: 1,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [7.4,-9.78],
      deg: 180,
      y: 1,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'box',
      at: [-0.8740000000000001,1,-9.754999999999999],
      size: [0.48400000000000004,1.7,0.07],
      color: '3f6b58',
      near: 1
    },
    {
      t: 'box',
      at: [0.8740000000000001,1,-9.754999999999999],
      size: [0.48400000000000004,1.7,0.07],
      color: '3f6b58',
      near: 1
    },
    {
      t: 'box',
      at: [2.9259999999999997,1,-9.754999999999999],
      size: [0.48400000000000004,1.7,0.07],
      color: '3f6b58',
      near: 1
    },
    {
      t: 'box',
      at: [4.6739999999999995,1,-9.754999999999999],
      size: [0.48400000000000004,1.7,0.07],
      color: '3f6b58',
      near: 1
    },
    { t: 'box', at: [6.526,1,-9.754999999999999], size: [0.48400000000000004,1.7,0.07], color: '3f6b58', near: 1 },
    {
      t: 'box',
      at: [8.274000000000001,1,-9.754999999999999],
      size: [0.48400000000000004,1.7,0.07],
      color: '3f6b58',
      near: 1
    },
    {
      t: 'window',
      at: [1,9.48],
      deg: 0,
      y: 4.3,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [4,9.48],
      deg: 0,
      y: 4.3,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [7.4,9.48],
      deg: 0,
      y: 4.3,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    { t: 'box', at: [0.1259999999999999,4.3,9.455], size: [0.48400000000000004,1.7,0.07], color: '3f6b58', near: 1 },
    { t: 'box', at: [1.874,4.3,9.455], size: [0.48400000000000004,1.7,0.07], color: '3f6b58', near: 1 },
    { t: 'box', at: [3.126,4.3,9.455], size: [0.48400000000000004,1.7,0.07], color: '3f6b58', near: 1 },
    { t: 'box', at: [4.8740000000000006,4.3,9.455], size: [0.48400000000000004,1.7,0.07], color: '3f6b58', near: 1 },
    { t: 'box', at: [6.526,4.3,9.455], size: [0.48400000000000004,1.7,0.07], color: '3f6b58', near: 1 },
    { t: 'box', at: [8.274000000000001,4.3,9.455], size: [0.48400000000000004,1.7,0.07], color: '3f6b58', near: 1 },
    {
      t: 'window',
      at: [0,-9.78],
      deg: 180,
      y: 4.3,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [3.8,-9.78],
      deg: 180,
      y: 4.3,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'window',
      at: [7.4,-9.78],
      deg: 180,
      y: 4.3,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eceae2',
      trim: 'eceae2'
    },
    {
      t: 'box',
      at: [-0.8740000000000001,4.3,-9.754999999999999],
      size: [0.48400000000000004,1.7,0.07],
      color: '3f6b58',
      near: 1
    },
    {
      t: 'box',
      at: [0.8740000000000001,4.3,-9.754999999999999],
      size: [0.48400000000000004,1.7,0.07],
      color: '3f6b58',
      near: 1
    },
    {
      t: 'box',
      at: [2.9259999999999997,4.3,-9.754999999999999],
      size: [0.48400000000000004,1.7,0.07],
      color: '3f6b58',
      near: 1
    },
    {
      t: 'box',
      at: [4.6739999999999995,4.3,-9.754999999999999],
      size: [0.48400000000000004,1.7,0.07],
      color: '3f6b58',
      near: 1
    },
    { t: 'box', at: [6.526,4.3,-9.754999999999999], size: [0.48400000000000004,1.7,0.07], color: '3f6b58', near: 1 },
    {
      t: 'box',
      at: [8.274000000000001,4.3,-9.754999999999999],
      size: [0.48400000000000004,1.7,0.07],
      color: '3f6b58',
      near: 1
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
