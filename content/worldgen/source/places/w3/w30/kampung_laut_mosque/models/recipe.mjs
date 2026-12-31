// Kampung Laut Mosque: The old timber Kampung Laut Mosque: a dark boarded hall raised on short pale posts under three tiers of brown-red tiled pyramid roofs with a turned finial, a railed timber porch at one end and a slim timber lookout at the other.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kampung_laut_mosque',
  title: 'Kampung Laut Mosque',
  anchor: [102.2411295,6.0273148],
  heading: -0.3839724354387525,
  description: 'The old timber Kampung Laut Mosque: a dark boarded hall raised on short pale posts under three tiers of brown-red tiled pyramid roofs with a turned finial, a railed timber porch at one end and a slim timber lookout at the other.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '4a3628', trim: '6e5440', roof: '74422f', base: '8c8276', glass: '1c1612', door: '2e2018' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [2.4,-5.3500000000000005,13.7,11.7,0] },
      y: 1.3,
      h: 0.35,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '6e5440',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-4.3,0.1999999999999993],[9.1,0.1999999999999993],[9.1,-10.9],[-4.3,-10.9]] },
      y: 1.65,
      h: 3.2,
      floors: 1,
      face: { style: 'modern', bay: 1.85, w: 0.85, h: 0.66, lights: [2,1], frame: '6e5440' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 2.7, top: 6.7 }
    },
    {
      of: { rect: [1.7999999999999998,-5.300000000000001,10.8,9.8,0] },
      y: 6.3,
      h: 0.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 36, over: 1.7, top: 10.6 }
    },
    {
      of: { rect: [1.7999999999999998,-5.300000000000001,5.2,4.8,0] },
      y: 10.2,
      h: 1.1,
      floors: 1,
      face: { style: 'slits', bay: 0.9, w: 0.35, h: 0.6 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 43, over: 1.1 }
    }
  ],
  parts: [
    { t: 'box', at: [-4,0,-10.6], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [-4,0,-7.1000000000000005], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [-4,0,-3.6000000000000005], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [-4,0,-0.1000000000000007], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [-0.7,0,-10.6], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [-0.7,0,-7.1000000000000005], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [-0.7,0,-3.6000000000000005], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [-0.7,0,-0.1000000000000007], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [2.5999999999999996,0,-10.6], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [2.5999999999999996,0,-7.1000000000000005], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [2.5999999999999996,0,-3.6000000000000005], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [2.5999999999999996,0,-0.1000000000000007], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [5.9,0,-10.6], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [5.9,0,-7.1000000000000005], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [5.9,0,-3.6000000000000005], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [5.9,0,-0.1000000000000007], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [8.799999999999999,0,-10.6], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [8.799999999999999,0,-7.1000000000000005], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [8.799999999999999,0,-3.6000000000000005], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [8.799999999999999,0,-0.1000000000000007], size: [0.45,1.3,0.45], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [-4.33,1.65,-10.9], size: [0.14,3.15,0.14], color: '6a4c36', deg: 0, near: 1 },
    { t: 'box', at: [-4.33,1.65,-9.05], size: [0.14,3.15,0.14], color: '6a4c36', deg: 0, near: 1 },
    { t: 'box', at: [-4.33,1.65,-7.200000000000001], size: [0.14,3.15,0.14], color: '6a4c36', deg: 0, near: 1 },
    { t: 'box', at: [-4.33,1.65,-5.3500000000000005], size: [0.14,3.15,0.14], color: '6a4c36', deg: 0, near: 1 },
    { t: 'box', at: [-4.33,1.65,-3.500000000000001], size: [0.14,3.15,0.14], color: '6a4c36', deg: 0, near: 1 },
    { t: 'box', at: [-4.33,1.65,-1.6500000000000004], size: [0.14,3.15,0.14], color: '6a4c36', deg: 0, near: 1 },
    { t: 'box', at: [-4.33,1.65,0.1999999999999993], size: [0.14,3.15,0.14], color: '6a4c36', deg: 0, near: 1 },
    { t: 'box', at: [9.129999999999999,1.65,-10.9], size: [0.14,3.15,0.14], color: '6a4c36', deg: 0, near: 1 },
    { t: 'box', at: [9.129999999999999,1.65,-9.05], size: [0.14,3.15,0.14], color: '6a4c36', deg: 0, near: 1 },
    {
      t: 'box',
      at: [9.129999999999999,1.65,-7.200000000000001],
      size: [0.14,3.15,0.14],
      color: '6a4c36',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [9.129999999999999,1.65,-5.3500000000000005],
      size: [0.14,3.15,0.14],
      color: '6a4c36',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [9.129999999999999,1.65,-3.500000000000001],
      size: [0.14,3.15,0.14],
      color: '6a4c36',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [9.129999999999999,1.65,-1.6500000000000004],
      size: [0.14,3.15,0.14],
      color: '6a4c36',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [9.129999999999999,1.65,0.1999999999999993],
      size: [0.14,3.15,0.14],
      color: '6a4c36',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [2.4,1.3,1.2999999999999994], size: [12,0.3,2.2], color: '6e5440', deg: 0 },
    { t: 'box', at: [-3.3999999999999995,1.6,2.2799999999999994], size: [0.22,2.3,0.22], color: '6e5440', deg: 0 },
    { t: 'box', at: [-3.3999999999999995,0,2.2499999999999996], size: [0.4,1.3,0.4], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [-0.40000000000000013,1.6,2.2799999999999994], size: [0.22,2.3,0.22], color: '6e5440', deg: 0 },
    { t: 'box', at: [-0.40000000000000013,0,2.2499999999999996], size: [0.4,1.3,0.4], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [2.5999999999999996,1.6,2.2799999999999994], size: [0.22,2.3,0.22], color: '6e5440', deg: 0 },
    { t: 'box', at: [2.5999999999999996,0,2.2499999999999996], size: [0.4,1.3,0.4], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [5.6000000000000005,1.6,2.2799999999999994], size: [0.22,2.3,0.22], color: '6e5440', deg: 0 },
    { t: 'box', at: [5.6000000000000005,0,2.2499999999999996], size: [0.4,1.3,0.4], color: 'c4bfb0', deg: 0 },
    { t: 'box', at: [8.2,1.6,2.2799999999999994], size: [0.22,2.3,0.22], color: '6e5440', deg: 0 },
    { t: 'box', at: [8.2,0,2.2499999999999996], size: [0.4,1.3,0.4], color: 'c4bfb0', deg: 0 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '74422f',
      faces: [
        [[-4.3,4.55,0.09999999999999928],[9.1,4.55,0.09999999999999928],[9.1,3.8,2.8999999999999995],[-4.3,3.8,2.8999999999999995]],
        [[-4.3,4.43,0.09999999999999928],[-4.3,3.68,2.8999999999999995],[9.1,3.68,2.8999999999999995],[9.1,4.43,0.09999999999999928]],
        [[-4.3,3.68,2.8999999999999995],[-4.3,3.8,2.8999999999999995],[9.1,3.8,2.8999999999999995],[9.1,3.68,2.8999999999999995]]
      ]
    },
    { t: 'box', at: [-1.4500000000000002,2.45,2.2799999999999994], size: [5.1,0.1,0.1], color: '6e5440', deg: 0 },
    { t: 'box', at: [-3.8,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-3.4499999999999997,1.6,2.2799999999999994],
      size: [0.16,0.85,0.05],
      color: '8a6446',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-3.0999999999999996,1.6,2.2799999999999994],
      size: [0.16,0.85,0.05],
      color: '8a6446',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-2.75,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    { t: 'box', at: [-2.4,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    { t: 'box', at: [-2.05,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-1.7000000000000002,1.6,2.2799999999999994],
      size: [0.16,0.85,0.05],
      color: '8a6446',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-1.35,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    { t: 'box', at: [-1,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-0.6499999999999999,1.6,2.2799999999999994],
      size: [0.16,0.85,0.05],
      color: '8a6446',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-0.2999999999999998,1.6,2.2799999999999994],
      size: [0.16,0.85,0.05],
      color: '8a6446',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [0.04999999999999982,1.6,2.2799999999999994],
      size: [0.16,0.85,0.05],
      color: '8a6446',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [0.39999999999999947,1.6,2.2799999999999994],
      size: [0.16,0.85,0.05],
      color: '8a6446',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [0.75,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    {
      t: 'box',
      at: [1.0999999999999996,1.6,2.2799999999999994],
      size: [0.16,0.85,0.05],
      color: '8a6446',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [6.55,2.45,2.2799999999999994], size: [4.9,0.1,0.1], color: '6e5440', deg: 0 },
    { t: 'box', at: [4.3,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    {
      t: 'box',
      at: [4.6499999999999995,1.6,2.2799999999999994],
      size: [0.16,0.85,0.05],
      color: '8a6446',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [5,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    { t: 'box', at: [5.35,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    {
      t: 'box',
      at: [5.699999999999999,1.6,2.2799999999999994],
      size: [0.16,0.85,0.05],
      color: '8a6446',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [6.05,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    {
      t: 'box',
      at: [6.3999999999999995,1.6,2.2799999999999994],
      size: [0.16,0.85,0.05],
      color: '8a6446',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [6.75,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    { t: 'box', at: [7.1,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    {
      t: 'box',
      at: [7.449999999999999,1.6,2.2799999999999994],
      size: [0.16,0.85,0.05],
      color: '8a6446',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [7.8,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    {
      t: 'box',
      at: [8.149999999999999,1.6,2.2799999999999994],
      size: [0.16,0.85,0.05],
      color: '8a6446',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [8.5,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    { t: 'box', at: [8.85,1.6,2.2799999999999994], size: [0.16,0.85,0.05], color: '8a6446', deg: 0, near: 2 },
    { t: 'steps', at: [2.5999999999999996,2.9999999999999996], deg: 0, n: 5, w: 2.2, h: 1.55, out: 1.2, color: '6e5440' },
    { t: 'door', at: [2.5999999999999996,0.2399999999999993], deg: 0, y: 1.65, w: 1.6, h: 2.2, color: '2e2018' },
    {
      t: 'turned',
      at: [1.7999999999999998,-5.300000000000001],
      layers: [[12.7,0.75],[14.2,0.55],[14.6,0.22],[15,0.45],[15.5,0.12],[16.3,0.04]],
      n: 8,
      color: '5a3a30'
    },
    { t: 'box', at: [-7.199999999999999,0,-8], size: [0.8,0.55,1.5], color: '96503c', deg: 0 },
    { t: 'box', at: [-7.199999999999999,0.55,-8], size: [0.5,0.5,0.7], color: '55663c', deg: 0 },
    { t: 'box', at: [-7.199999999999999,0,-5], size: [0.8,0.55,1.5], color: '96503c', deg: 0 },
    { t: 'box', at: [-7.199999999999999,0.55,-5], size: [0.5,0.5,0.7], color: '55663c', deg: 0 },
    { t: 'box', at: [-7.199999999999999,0,-2], size: [0.8,0.55,1.5], color: '96503c', deg: 0 },
    { t: 'box', at: [-7.199999999999999,0.55,-2], size: [0.5,0.5,0.7], color: '55663c', deg: 0 },
    { t: 'box', at: [-7.199999999999999,0,1], size: [0.8,0.55,1.5], color: '96503c', deg: 0 },
    { t: 'box', at: [-7.199999999999999,0.55,1], size: [0.5,0.5,0.7], color: '55663c', deg: 0 },
    { t: 'box', at: [-10.2,0,-6.2], size: [0.9,2,1.8], color: '9a5240', deg: 0 },
    { t: 'box', at: [-10.2,2,-6.2], size: [0.2,2.3,1.9], color: '42302a', deg: 0 },
    { t: 'box', at: [-10.2,4.3,-6.2], size: [0.2,0.35,1], color: '42302a', deg: 0 },
    { t: 'box', at: [-10.32,2.3,-6.2], size: [0.03,1.7,1.5], color: '8a827a', deg: 0, near: 2 },
    { t: 'rods', color: '4a3628', lines: [[[-10,0,-12.399999999999999],[-9.55,12.4,-11.95],0.2]] },
    {
      t: 'rods',
      color: '4a3628',
      lines: [[[-6.6000000000000005,0,-12.399999999999999],[-7.050000000000001,12.4,-11.95],0.2]]
    },
    { t: 'rods', color: '4a3628', lines: [[[-6.6000000000000005,0,-9],[-7.050000000000001,12.4,-9.45],0.2]] },
    { t: 'rods', color: '4a3628', lines: [[[-10,0,-9],[-9.55,12.4,-9.45],0.2]] },
    { t: 'box', at: [-8.3,4,-10.7], size: [4,0.25,4], color: '6e5440', deg: 0 },
    { t: 'box', at: [-8.3,8.2,-10.7], size: [4,0.25,4], color: '6e5440', deg: 0 },
    { t: 'turned', at: [-8.3,-10.7], layers: [[4.25,1.75],[5.55,1.75]], n: 4, deg: 45, color: '5a4232' },
    { t: 'turned', at: [-8.3,-10.7], layers: [[8.45,1.75],[9.75,1.75]], n: 4, deg: 45, color: '5a4232' },
    { t: 'turned', at: [-8.3,-10.7], layers: [[12.2,2.2],[12.5,1.9],[14,1.9]], n: 8, color: '4a3628' },
    { t: 'turned', at: [-8.3,-10.7], layers: [[14,2.55],[14.7,1.5],[15.8,0.05]], n: 8, color: '3a2a24' }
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
