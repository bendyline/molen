// Campbell House Museum: The Campbell House of 1851 in St. Louis: a narrow three-storey town house with a taupe painted front three windows wide, a heavy bracketed cornice, an iron balcony before the tall parlor windows and the door at the right, with bay windows along the garden side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'campbell_house_museum',
  title: 'Campbell House Museum',
  anchor: [-90.20181978,38.63128285],
  heading: -75.964,
  description: 'The Campbell House of 1851 in St. Louis: a narrow three-storey town house with a taupe painted front three windows wide, a heavy bracketed cornice, an iron balcony before the tall parlor windows and the door at the right, with bay windows along the garden side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.8,
    z: -14.7,
    step: 6,
    nx: 10,
    h: [-0.7,-0.4,-0.2,0.1,0.3,0.6,0.6,0.6,0.5,0.4,-0.9,-0.6,-0.3,0,0.3,0.5,0.6,0.6,0.5,0.3,-1,-0.7,-0.4,-0.1,0.1,0.3,0.4,0.4,0.3,0.2,-1.1,-0.9,-0.6,-0.4,-0.2,0,0.2,0.1,0.1,0.1,-1.3,-1.1,-0.9,-0.6,-0.4,-0.3,-0.1,-0.1,-0.1,-0.2,-1.4,-1.3,-1.1,-0.9,-0.7,-0.6,-0.5,-0.5,-0.5,-0.5]
  }
};

const design = {
  front: 17,
  bury: 1,
  tone: { wall: 'a99f8f', trim: 'b3a998', roof: '6a6660', base: '9d9486', glass: '39434b', door: '6f4027' },
  mat: { wall: 'stucco', trim: 'wood_painted_lap', roof: 'metal_standing_seam', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [9,-2.05,22.8,8.1,0] },
      h: 13.7,
      floors: [2.4,4.6,3.5,3.2],
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.1,
        h: 0.6,
        lights: [2,2],
        surround: 'flat',
        trim: 'b3a998',
        rows: {
          "0": { bay: 3, w: 1, h: 0.4, sillAt: 0.34, lights: [2,1], surround: 'none' },
          "1": { style: 'georgian', bay: 3, w: 1.15, h: 0.7, sillAt: 0.06, lights: [2,3], surround: 'flat', trim: 'b3a998' }
        }
      },
      faces: {
        "1": {
          style: 'georgian',
          bay: 2.45,
          w: 1.1,
          h: 0.6,
          lights: [2,2],
          surround: 'flat',
          trim: 'b3a998',
          rows: {
            "0": { bay: 3, w: 1, h: 0.4, sillAt: 0.34, lights: [2,1], surround: 'none' },
            "1": { style: 'georgian', bay: 3, w: 1.15, h: 0.7, sillAt: 0.06, lights: [2,3], surround: 'flat', trim: 'b3a998' }
          },
          n: 3,
          edge: 0.5
        }
      },
      base: { h: 0.5 },
      cornice: 'corbel',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'hip', pitch: 9, over: 0.55 }
    },
    {
      of: { rect: [-7.6,-3.55,10.6,5.4,0] },
      h: 9.6,
      floors: [2.4,4,3.2],
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.1,
        h: 0.6,
        lights: [2,2],
        surround: 'flat',
        trim: 'b3a998',
        rows: {
          "0": { bay: 3, w: 1, h: 0.4, sillAt: 0.34, lights: [2,1], surround: 'none' },
          "1": { style: 'georgian', bay: 3, w: 1.15, h: 0.7, sillAt: 0.06, lights: [2,3], surround: 'flat', trim: 'b3a998' }
        }
      },
      cornice: 'eaves',
      roof: { type: 'shed', rise: 1.2, down: 90, over: 0.2 }
    },
    {
      of: { rect: [-16.7,0.2,7.5,21.2,0] },
      h: 8.2,
      floors: [4.4,3.8],
      color: '99614c',
      face: { bay: 2.9, w: 1.1, h: 0.56, lights: [2,2], surround: 'lintel' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, over: 0.25 }
    },
    {
      of: { ring: [[1.6,1.7],[3.2,1.7],[4.3,3.3],[6.7,3.3],[7.7,1.7]] },
      h: 7.4,
      floors: [2.4,5],
      face: {
        style: 'georgian',
        bay: 1.9,
        w: 0.95,
        h: 0.6,
        lights: [2,2],
        surround: 'flat',
        trim: 'b3a998',
        rows: {
          "0": { bay: 3, w: 1, h: 0.4, sillAt: 0.34, lights: [2,1], surround: 'none' },
          "1": { style: 'georgian', bay: 3, w: 1.15, h: 0.7, sillAt: 0.06, lights: [2,3], surround: 'flat', trim: 'b3a998' }
        }
      },
      cornice: 'corbel',
      roof: { type: 'flat', color: '8d877c' }
    },
    {
      of: { ring: [[11.4,1.7],[12,4],[14.7,4],[16.2,1.7]] },
      h: 7.4,
      floors: [2.4,5],
      face: {
        style: 'georgian',
        bay: 1.9,
        w: 0.95,
        h: 0.6,
        lights: [2,2],
        surround: 'flat',
        trim: 'b3a998',
        rows: {
          "0": { bay: 3, w: 1, h: 0.4, sillAt: 0.34, lights: [2,1], surround: 'none' },
          "1": { style: 'georgian', bay: 3, w: 1.15, h: 0.7, sillAt: 0.06, lights: [2,3], surround: 'flat', trim: 'b3a998' }
        }
      },
      cornice: 'corbel',
      roof: { type: 'flat', color: '8d877c' }
    }
  ],
  parts: [
    {
      t: 'portal',
      mass: 0,
      edge: 1,
      x: 6.6,
      y: 2.4,
      w: 2.3,
      h: 4.05,
      d: 0.45,
      doorW: 1.45,
      doorH: 3.2,
      slot: 'trim',
      color: 'b3a998',
      doorColor: '6f4027'
    },
    {
      t: 'boxes',
      slot: 'base',
      color: 'bdb6a8',
      at: [[20.95,-1,-4.55,0.38,3.35,1.9,0],[21.31,-1,-4.55,0.38,3.0100000000000002,1.9,0],[21.669999999999998,-1,-4.55,0.38,2.67,1.9,0],[22.03,-1,-4.55,0.38,2.33,1.9,0],[22.39,-1,-4.55,0.38,1.99,1.9,0],[22.75,-1,-4.55,0.38,1.65,1.9,0],[23.11,-1,-4.55,0.38,1.31,1.9,0]]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'door',
      color: '23252a',
      lines: [
        [[20.9,3.4,-3.55],[23.4,1.1,-3.55],0.05],
        [[21,2.3,-3.55],[21,3.3,-3.55],0.035],
        [[21.58,1.7699999999999998,-3.55],[21.58,2.7699999999999996,-3.55],0.035],
        [[22.16,1.2399999999999998,-3.55],[22.16,2.2399999999999998,-3.55],0.035],
        [[22.74,0.7099999999999997,-3.55],[22.74,1.7099999999999997,-3.55],0.035],
        [[23.32,0.17999999999999972,-3.55],[23.32,1.1799999999999997,-3.55],0.035],
        [[20.9,3.4,-5.55],[23.4,1.1,-5.55],0.05],
        [[21,2.3,-5.55],[21,3.3,-5.55],0.035],
        [[21.58,1.7699999999999998,-5.55],[21.58,2.7699999999999996,-5.55],0.035],
        [[22.16,1.2399999999999998,-5.55],[22.16,2.2399999999999998,-5.55],0.035],
        [[22.74,0.7099999999999997,-5.55],[22.74,1.7099999999999997,-5.55],0.035],
        [[23.32,0.17999999999999972,-5.55],[23.32,1.1799999999999997,-5.55],0.035]
      ]
    },
    { t: 'box', near: 1, slot: 'door', color: '23252a', at: [20.85,2.5,-0.55], size: [0.95,0.14,4.9] },
    {
      t: 'rods',
      near: 1,
      slot: 'door',
      color: '23252a',
      lines: [
        [[21.28,3.5,1.85],[21.28,3.5,-2.95],0.05],
        [[21.28,3.05,1.85],[21.28,3.05,-2.95],0.04],
        [[21.28,2.6,1.85],[21.28,3.5,1.85],0.035],
        [[21.28,2.6,1.4500000000000002],[21.28,3.5,1.4500000000000002],0.035],
        [[21.28,2.6,1.05],[21.28,3.5,1.05],0.035],
        [[21.28,2.6,0.6499999999999999],[21.28,3.5,0.6499999999999999],0.035],
        [[21.28,2.6,0.25],[21.28,3.5,0.25],0.035],
        [[21.28,2.6,-0.1499999999999999],[21.28,3.5,-0.1499999999999999],0.035],
        [[21.28,2.6,-0.5500000000000003],[21.28,3.5,-0.5500000000000003],0.035],
        [[21.28,2.6,-0.9500000000000002],[21.28,3.5,-0.9500000000000002],0.035],
        [[21.28,2.6,-1.35],[21.28,3.5,-1.35],0.035],
        [[21.28,2.6,-1.75],[21.28,3.5,-1.75],0.035],
        [[21.28,2.6,-2.15],[21.28,3.5,-2.15],0.035],
        [[21.28,2.6,-2.5500000000000003],[21.28,3.5,-2.5500000000000003],0.035],
        [[21.28,2.6,-2.9500000000000006],[21.28,3.5,-2.9500000000000006],0.035],
        [[21.28,3.5,1.85],[20.45,3.5,1.85],0.05],
        [[21.28,3.5,-2.95],[20.45,3.5,-2.95],0.05]
      ]
    },
    { t: 'balustrade', near: 1, mass: 3, edges: 'all', y: 7.5, d: -0.12, kind: 1 },
    { t: 'balustrade', near: 1, mass: 4, edges: 'all', y: 7.5, d: -0.12, kind: 1 },
    {
      t: 'chimneys',
      at: [[17.5,-5.5,16.3,0.8,1.5],[17.5,1.3,16.3,0.8,1.5],[6,-5.5,16,0.8,1.5],[-7,-5.7,12.4,0.8,1.3],[-19.6,2,13.4,0.8,1.4]]
    },
    {
      t: 'rods',
      near: 2,
      slot: 'door',
      color: '23252a',
      lines: [
        [[25,0.95,5.5],[25,0.95,-3.4],0.04],
        [[25,0.25,5.5],[25,0.25,-3.4],0.04],
        [[25,-0.4,5.5],[25,1.25,5.5],0.025],
        [[25,-0.4,5.194],[25,1.25,5.194],0.025],
        [[25,-0.4,4.888],[25,1.25,4.888],0.025],
        [[25,-0.4,4.582],[25,1.25,4.582],0.025],
        [[25,-0.4,4.276],[25,1.25,4.276],0.025],
        [[25,-0.4,3.9699999999999998],[25,1.25,3.9699999999999998],0.025],
        [[25,-0.4,3.664],[25,1.25,3.664],0.025],
        [[25,-0.4,3.358],[25,1.25,3.358],0.025],
        [[25,-0.4,3.052],[25,1.25,3.052],0.025],
        [[25,-0.4,2.746],[25,1.25,2.746],0.025],
        [[25,-0.4,2.44],[25,1.25,2.44],0.025],
        [[25,-0.4,2.134],[25,1.25,2.134],0.025],
        [[25,-0.4,1.8280000000000003],[25,1.25,1.8280000000000003],0.025],
        [[25,-0.4,1.5220000000000002],[25,1.25,1.5220000000000002],0.025],
        [[25,-0.4,1.2160000000000002],[25,1.25,1.2160000000000002],0.025],
        [[25,-0.4,0.9100000000000001],[25,1.25,0.9100000000000001],0.025],
        [[25,-0.4,0.6040000000000001],[25,1.25,0.6040000000000001],0.025],
        [[25,-0.4,0.29800000000000004],[25,1.25,0.29800000000000004],0.025],
        [[25,-0.4,-0.008000000000000007],[25,1.25,-0.008000000000000007],0.025],
        [[25,-0.4,-0.31400000000000006],[25,1.25,-0.31400000000000006],0.025],
        [[25,-0.4,-0.6200000000000001],[25,1.25,-0.6200000000000001],0.025],
        [[25,-0.4,-0.9260000000000002],[25,1.25,-0.9260000000000002],0.025],
        [[25,-0.4,-1.2320000000000002],[25,1.25,-1.2320000000000002],0.025],
        [[25,-0.4,-1.5380000000000003],[25,1.25,-1.5380000000000003],0.025],
        [[25,-0.4,-1.8439999999999994],[25,1.25,-1.8439999999999994],0.025],
        [[25,-0.4,-2.1499999999999995],[25,1.25,-2.1499999999999995],0.025],
        [[25,-0.4,-2.4559999999999995],[25,1.25,-2.4559999999999995],0.025],
        [[25,-0.4,-2.7620000000000005],[25,1.25,-2.7620000000000005],0.025],
        [[25,-0.4,-3.0679999999999996],[25,1.25,-3.0679999999999996],0.025],
        [[25,-0.4,-3.3740000000000006],[25,1.25,-3.3740000000000006],0.025]
      ]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
