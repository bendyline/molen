// Jim Thompson House: Group of old Thai teak houses joined into one dwelling: dark red walls of upright boards on a lower storey, steep tiled gable roofs with curved bargeboards and spired tips. The two front gables stand left and right of a covered terrace. The houses on the south side of the garden are modeled on the same pattern, without a photograph.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jim_thompson_house',
  title: 'Jim Thompson House',
  anchor: [100.5281746,13.74934206],
  heading: 8.427,
  description: 'Group of old Thai teak houses joined into one dwelling: dark red walls of upright boards on a lower storey, steep tiled gable roofs with curved bargeboards and spired tips. The two front gables stand left and right of a covered terrace. The houses on the south side of the garden are modeled on the same pattern, without a photograph.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.8,
    z: -11.4,
    step: 6,
    nx: 9,
    h: [0.3,0,-0.4,-0.8,-1.3,-1.8,-2.4,-3,-3.5,0.6,0.4,0.2,-0.1,-0.5,-1.1,-1.8,-2.3,-2.9,0.8,0.7,0.4,0.3,-0.1,-0.7,-1.3,-1.9,-2.3,0.8,0.7,0.6,0.5,0.3,-0.3,-0.9,-1.5,-1.8,0.8,0.8,0.7,0.7,0.7,0.1,-0.5,-1.1,-1.4,0.8,0.8,0.7,0.6,0.5,0.1,-0.3,-0.7,-1,0.7,0.8,0.6,0.5,0.3,0,-0.2,-0.3,-0.6,0.5,0.7,0.6,0.3,0,-0.1,-0.1,-0.1,-0.2,0.3,0.5,0.4,0.1,-0.1,-0.1,0,0.1,0.2,-0.4,-0.2,-0.1,-0.2,-0.2,-0.1,0.1,0.4,0.5]
  }
};

const design = {
  tone: { wall: '9c3a30', wall2: '7f2c26', trim: '8a3229', roof: 'a8765c', base: '6d5a4c', glass: '2c2523', door: '3a2620' },
  mat: { wall: 'wood_vertical', wall2: 'wood_vertical', trim: 'wood_painted_lap', roof: 'tile_flat', base: 'brick' },
  masses: [
    {
      of: { rect: [-2.05,0.86,23.7,6.8,1.2] },
      h: 6,
      floors: [2.7,3.3],
      face: {
        style: 'cottage',
        bay: 3.1,
        w: 0.95,
        h: 0.5,
        sillAt: 0.24,
        lights: [4,1],
        surround: 'flat',
        trim: '8a3229',
        glass: '2c2523',
        rows: {
          "0": {
            style: 'cottage',
            bay: 5.2,
            w: 1.5,
            h: 0.66,
            sillAt: 0.06,
            lights: [2,1],
            surround: 'flat',
            trim: '8a3229',
            glass: '2c2523'
          }
        },
        shutters: { color: '4a3226', kind: 'louvre' }
      },
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.98, w: 0.1, d: 0.05, caps: false, y: 0.3, color: '8a3229' },
      roof: { type: 'gable', pitch: 50, over: 0.95, verge: 'board', vergeOut: 0.6 }
    },
    {
      of: { rect: [-3.6,3.8,6.4,5.8,1.2] },
      h: 6,
      floors: [2.7,3.3],
      face: {
        style: 'cottage',
        bay: 3.1,
        w: 1,
        h: 0.5,
        sillAt: 0.24,
        lights: [4,1],
        surround: 'flat',
        trim: '8a3229',
        glass: '2c2523',
        n: 2,
        rows: {
          "0": {
            style: 'cottage',
            bay: 3.1,
            w: 1.5,
            h: 0.84,
            sillAt: 0,
            lights: [1,1],
            surround: 'flat',
            trim: '8a3229',
            glass: '2c2523',
            n: 1,
            sill: false
          }
        },
        shutters: { color: '4a3226', kind: 'louvre' }
      },
      base: false,
      courses: [1],
      cornice: 'none',
      pilasters: { bay: 0.92, w: 0.1, d: 0.05, caps: false, y: 0.3, color: '8a3229' },
      roof: { type: 'gable', gables: [0,2], pitch: 50, over: 1, verge: 'board', vergeOut: 0.6, gableColor: '9c3a30' }
    },
    {
      of: { rect: [9.8,-0.05,7.7,12.9,1.2] },
      h: 5.9,
      floors: [2.6,3.3],
      face: {
        style: 'cottage',
        bay: 3.1,
        w: 0.95,
        h: 0.5,
        sillAt: 0.24,
        lights: [4,1],
        surround: 'flat',
        trim: '8a3229',
        glass: '2c2523',
        n: 2,
        rows: { "0": null },
        shutters: { color: '4a3226', kind: 'louvre' }
      },
      base: false,
      courses: [1],
      cornice: 'none',
      pilasters: { bay: 0.96, w: 0.1, d: 0.05, caps: false, y: 0.3, color: '8a3229' },
      roof: { type: 'gable', pitch: 52, over: 1, verge: 'board', vergeOut: 0.6, gableColor: '9c3a30' }
    },
    {
      of: { rect: [2.7,4.9,6.2,3.8,1.2] },
      h: 5.2,
      floors: 1,
      skip: [0],
      hidden: true,
      face: 'blank',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-5.6,26.9,24.6,8.4,0.6] },
      h: 4.8,
      floors: [1.6,3.2],
      face: {
        style: 'cottage',
        bay: 3.1,
        w: 0.95,
        h: 0.5,
        sillAt: 0.24,
        lights: [4,1],
        surround: 'flat',
        trim: '8a3229',
        glass: '2c2523',
        rows: { "0": null },
        shutters: { color: '4a3226', kind: 'louvre' }
      },
      base: false,
      courses: [1],
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, over: 0.9, verge: 'board', vergeOut: 0.6 }
    },
    {
      of: { rect: [-8.45,22.5,7.4,6.2,0.6] },
      h: 4.4,
      floors: [1.7,3.3],
      face: {
        style: 'cottage',
        bay: 3.1,
        w: 0.95,
        h: 0.5,
        sillAt: 0.24,
        lights: [4,1],
        surround: 'flat',
        trim: '8a3229',
        glass: '2c2523',
        rows: { "0": null },
        shutters: { color: '4a3226', kind: 'louvre' }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, over: 0.9, verge: 'board', vergeOut: 0.6 }
    }
  ],
  parts: [
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '7f2c26',
      lines: [
        [[-8.321,4.87,7.323],[-7.921,4.75,7.331],0.12],
        [[-7.921,4.75,7.331],[-5.539,7.335,7.381],0.17],
        [[-5.539,7.335,7.381],[-3.672,9.92,7.42],0.17],
        [[0.977,4.87,7.517],[0.577,4.75,7.509],0.12],
        [[0.577,4.75,7.509],[-1.805,7.335,7.459],0.17],
        [[-1.805,7.335,7.459],[-3.672,9.92,7.42],0.17]
      ]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '7f2c26',
      lines: [[[-3.672,9.82,7.42],[-3.673,10.57,7.48],0.13],[[-3.673,10.57,7.48],[-3.67,11.32,7.34],0.07]]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '7f2c26',
      lines: [
        [[4.349,4.67,7.009],[4.749,4.55,7.017],0.12],
        [[4.749,4.55,7.017],[7.488,7.74,7.075],0.17],
        [[7.488,7.74,7.075],[9.648,10.93,7.12],0.17],
        [[14.947,4.67,7.231],[14.547,4.55,7.223],0.12],
        [[14.547,4.55,7.223],[11.807,7.74,7.165],0.17],
        [[11.807,7.74,7.165],[9.648,10.93,7.12],0.17]
      ]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '7f2c26',
      lines: [[[9.648,10.83,7.12],[9.647,11.58,7.18],0.13],[[9.647,11.58,7.18],[9.65,12.33,7.04],0.07]]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '7f2c26',
      lines: [
        [[15.251,4.67,-7.109],[14.851,4.55,-7.117],0.12],
        [[14.851,4.55,-7.117],[12.112,7.74,-7.175],0.17],
        [[12.112,7.74,-7.175],[9.952,10.93,-7.22],0.17],
        [[4.653,4.67,-7.331],[5.053,4.55,-7.323],0.12],
        [[5.053,4.55,-7.323],[7.793,7.74,-7.265],0.17],
        [[7.793,7.74,-7.265],[9.952,10.93,-7.22],0.17]
      ]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '7f2c26',
      lines: [[[9.952,10.83,-7.22],[9.953,11.58,-7.28],0.13],[[9.953,11.58,-7.28],[9.95,12.33,-7.14],0.07]]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '7f2c26',
      lines: [
        [[-14.519,4.92,-4.201],[-14.528,4.8,-3.801],0.12],
        [[-14.528,4.8,-3.801],[-14.579,7.48,-1.337],0.17],
        [[-14.579,7.48,-1.337],[-14.62,10.16,0.598],0.17],
        [[-14.721,4.92,5.397],[-14.712,4.8,4.997],0.12],
        [[-14.712,4.8,4.997],[-14.661,7.48,2.532],0.17],
        [[-14.661,7.48,2.532],[-14.62,10.16,0.598],0.17]
      ]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '7f2c26',
      lines: [[[-14.62,10.06,0.598],[-14.68,10.81,0.597],0.13],[[-14.68,10.81,0.597],[-14.54,11.56,0.6],0.07]]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '7f2c26',
      lines: [
        [[-3.399,3.42,18.733],[-3.799,3.3,18.729],0.12],
        [[-3.799,3.3,18.729],[-6.402,5.95,18.701],0.17],
        [[-6.402,5.95,18.701],[-8.449,8.6,18.68],0.17],
        [[-13.499,3.42,18.627],[-13.099,3.3,18.631],0.12],
        [[-13.099,3.3,18.631],[-10.496,5.95,18.659],0.17],
        [[-10.496,5.95,18.659],[-8.449,8.6,18.68],0.17]
      ]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '7f2c26',
      lines: [[[-8.449,8.5,18.68],[-8.448,9.25,18.62],0.13],[[-8.448,9.25,18.62],[-8.45,10,18.76],0.07]]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '7f2c26',
      lines: [
        [[-18.562,3.82,21.269],[-18.567,3.7,21.669],0.12],
        [[-18.567,3.7,21.669],[-18.596,6.635,24.519],0.17],
        [[-18.596,6.635,24.519],[-18.62,9.57,26.769],0.17],
        [[-18.678,3.82,32.269],[-18.673,3.7,31.869],0.12],
        [[-18.673,3.7,31.869],[-18.644,6.635,29.019],0.17],
        [[-18.644,6.635,29.019],[-18.62,9.57,26.769],0.17]
      ]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '7f2c26',
      lines: [[[-18.62,9.47,26.769],[-18.68,10.22,26.768],0.13],[[-18.68,10.22,26.768],[-18.54,10.97,26.77],0.07]]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '7f2c26',
      lines: [
        [[7.362,3.82,32.531],[7.367,3.7,32.131],0.12],
        [[7.367,3.7,32.131],[7.396,6.635,29.281],0.17],
        [[7.396,6.635,29.281],[7.42,9.57,27.031],0.17],
        [[7.478,3.82,21.531],[7.473,3.7,21.931],0.12],
        [[7.473,3.7,21.931],[7.444,6.635,24.781],0.17],
        [[7.444,6.635,24.781],[7.42,9.57,27.031],0.17]
      ]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '7f2c26',
      lines: [[[7.42,9.47,27.031],[7.48,10.22,27.032],0.13],[[7.48,10.22,27.032],[7.34,10.97,27.03],0.07]]
    },
    {
      t: 'prism',
      near: 1,
      slot: 'roof',
      of: { ring: [[-7.6,7.7],[0.3,7.85],[0.3,6.5],[-7.6,6.35]] },
      y: 5.5,
      h: 0.5,
      inset: 0.22
    },
    {
      t: 'prism',
      near: 1,
      slot: 'roof',
      of: { ring: [[5.2,7.4],[14.1,7.6],[14.1,6.2],[5.2,6]] },
      y: 5.4,
      h: 0.5,
      inset: 0.22
    },
    {
      t: 'prism',
      near: 2,
      slot: 'roof',
      of: { ring: [[-7.1,7.5],[-0.3,7.65],[-0.3,6.5],[-7.1,6.35]] },
      y: 2.75,
      h: 0.35,
      inset: 0.2
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'a2453a', at: [[2.75,0,6.72,5.7,1.75,0.14,1.2]] },
    {
      t: 'boxes',
      near: 3,
      slot: 'wall2',
      color: '7f2c26',
      at: [[0.2,0.4,6.748,0.16,1,0.1,1.2],[0.56,0.4,6.755,0.16,1,0.1,1.2],[0.92,0.4,6.763,0.16,1,0.1,1.2],[1.28,0.4,6.77,0.16,1,0.1,1.2],[1.64,0.4,6.778,0.16,1,0.1,1.2],[2,0.4,6.785,0.16,1,0.1,1.2],[2.36,0.4,6.792,0.16,1,0.1,1.2],[2.72,0.4,6.8,0.16,1,0.1,1.2],[3.08,0.4,6.808,0.16,1,0.1,1.2],[3.44,0.4,6.815,0.16,1,0.1,1.2],[3.8,0.4,6.823,0.16,1,0.1,1.2],[4.16,0.4,6.83,0.16,1,0.1,1.2],[4.52,0.4,6.837,0.16,1,0.1,1.2],[4.88,0.4,6.845,0.16,1,0.1,1.2],[5.24,0.4,6.853,0.16,1,0.1,1.2]]
    },
    { t: 'boxes', near: 1, slot: 'wall2', color: '2f2523', at: [[2.7,2.9,4.5,5.6,2.6,0.1,1.2]] },
    {
      t: 'sheet',
      near: 1,
      slot: 'roof',
      color: 'a8765c',
      faces: [[[-0.6,5.1,7.3],[6,5.1,7.45],[6,6.6,4.3],[-0.6,6.6,4.2]]]
    },
    {
      t: 'rods',
      near: 2,
      slot: 'trim',
      color: '7f2c26',
      lines: [
        [[-0.2,0,6.7],[-0.2,5.3,6.7],0.13],
        [[2.7,0,6.75],[2.7,5.3,6.75],0.13],
        [[5.6,0,6.8],[5.6,5.3,6.8],0.13],
        [[-6.7,3.6,6.8],[-6.7,5.5,7.7],0.08],
        [[-5,3.6,6.8],[-5,5.5,7.7],0.08],
        [[-2.2,3.6,6.8],[-2.2,5.5,7.7],0.08],
        [[-0.5,3.6,6.8],[-0.5,5.5,7.7],0.08],
        [[6.4,3.4,6.5],[6.4,5.2,7.5],0.08],
        [[8.6,3.4,6.5],[8.6,5.2,7.5],0.08],
        [[11,3.4,6.5],[11,5.2,7.5],0.08],
        [[13.2,3.4,6.5],[13.2,5.2,7.5],0.08]
      ]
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
