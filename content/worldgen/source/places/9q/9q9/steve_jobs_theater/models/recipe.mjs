// Steve Jobs Theater: The entrance pavilion of the theater at Apple Park: a drum of clear glass 41 meters wide that carries a thin silver lens of a carbon-fiber roof without any visible column.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'steve_jobs_theater',
  title: 'Steve Jobs Theater',
  anchor: [-122.0074501,37.3308791],
  heading: 0,
  description: 'The entrance pavilion of the theater at Apple Park: a drum of clear glass 41 meters wide that carries a thin silver lens of a carbon-fiber roof without any visible column.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'c4c8ca', trim: 'dfe3e4', roof: 'c4c8ca', base: 'e4e2dc', glass: '86a0ac', metal: '9aa1a5', door: '5f7680' },
  mat: { wall: 'metal_painted', trim: 'metal_painted', roof: 'metal_painted', base: 'concrete_plain' },
  masses: [
    {
      near: 1,
      of: { circle: [-0.2,0.2,26.6,48] },
      h: 0.16,
      floors: 1,
      slot: 'base',
      color: 'e4e2dc',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'dddad2', slot: 'roof' }
    }
  ],
  parts: [
    {
      t: 'turned',
      slot: 'glass',
      color: '86a0ac',
      at: [-0.2,0.2],
      n: 48,
      capBottom: false,
      layers: [[-0.6,20.3],[6.6,20.3]]
    },
    {
      t: 'turned',
      near: 1,
      slot: 'glass',
      color: '5d7884',
      at: [-0.2,0.2],
      n: 48,
      capBottom: false,
      layers: [[0.1,20.36],[2.1,20.36],[2.1,20.2]]
    },
    {
      t: 'turned',
      near: 1,
      slot: 'glass',
      color: 'a9bfc8',
      at: [-0.2,0.2],
      n: 48,
      capBottom: false,
      layers: [[5.2,20.2],[5.2,20.36],[6.45,20.36]]
    },
    {
      t: 'rods',
      near: 1,
      color: 'cfd8dc',
      lines: [
        [[20.22,0.15,0.2],[20.22,6.5,0.2],0.045],
        [[19.524,0.15,5.485],[19.524,6.5,5.485],0.045],
        [[17.484,0.15,10.41],[17.484,6.5,10.41],0.045],
        [[14.239,0.15,14.639],[14.239,6.5,14.639],0.045],
        [[10.01,0.15,17.884],[10.01,6.5,17.884],0.045],
        [[5.085,0.15,19.924],[5.085,6.5,19.924],0.045],
        [[-0.2,0.15,20.62],[-0.2,6.5,20.62],0.045],
        [[-5.485,0.15,19.924],[-5.485,6.5,19.924],0.045],
        [[-10.41,0.15,17.884],[-10.41,6.5,17.884],0.045],
        [[-14.639,0.15,14.639],[-14.639,6.5,14.639],0.045],
        [[-17.884,0.15,10.41],[-17.884,6.5,10.41],0.045],
        [[-19.924,0.15,5.485],[-19.924,6.5,5.485],0.045],
        [[-20.62,0.15,0.2],[-20.62,6.5,0.2],0.045],
        [[-19.924,0.15,-5.085],[-19.924,6.5,-5.085],0.045],
        [[-17.884,0.15,-10.01],[-17.884,6.5,-10.01],0.045],
        [[-14.639,0.15,-14.239],[-14.639,6.5,-14.239],0.045],
        [[-10.41,0.15,-17.484],[-10.41,6.5,-17.484],0.045],
        [[-5.485,0.15,-19.524],[-5.485,6.5,-19.524],0.045],
        [[-0.2,0.15,-20.22],[-0.2,6.5,-20.22],0.045],
        [[5.085,0.15,-19.524],[5.085,6.5,-19.524],0.045],
        [[10.01,0.15,-17.484],[10.01,6.5,-17.484],0.045],
        [[14.239,0.15,-14.239],[14.239,6.5,-14.239],0.045],
        [[17.484,0.15,-10.01],[17.484,6.5,-10.01],0.045],
        [[19.524,0.15,-5.085],[19.524,6.5,-5.085],0.045]
      ]
    },
    {
      t: 'turned',
      at: [-0.2,0.2],
      n: 48,
      slot: 'roof',
      color: 'c4c8ca',
      layers: [[6.46,19],[6.6,22.6],[7.2,24.25],[7.5,24.05],[8.1,19],[8.55,7]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-0.2,0.2],
      n: 48,
      slot: 'trim',
      color: 'eef1f2',
      layers: [[7.12,24.2],[7.14,24.32],[7.28,24.32],[7.3,24.2]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[5.8,8.58,0.2],[18.8,8.12,0.2],0.04],[[18.8,8.12,0.2],[23.8,7.52,0.2],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[5.557,8.58,1.89],[18.03,8.12,5.553],0.04],[[18.03,8.12,5.553],[22.828,7.52,6.962],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[4.848,8.58,3.444],[15.784,8.12,10.472],0.04],[[15.784,8.12,10.472],[19.99,7.52,13.175],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[3.729,8.58,4.734],[12.242,8.12,14.559],0.04],[[12.242,8.12,14.559],[15.517,7.52,18.338],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[2.292,8.58,5.658],[7.693,8.12,17.483],0.04],[[7.693,8.12,17.483],[9.77,7.52,22.031],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[0.654,8.58,6.139],[2.504,8.12,19.007],0.04],[[2.504,8.12,19.007],[3.216,7.52,23.956],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[-1.054,8.58,6.139],[-2.904,8.12,19.007],0.04],[[-2.904,8.12,19.007],[-3.616,7.52,23.956],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[-2.692,8.58,5.658],[-8.093,8.12,17.483],0.04],[[-8.093,8.12,17.483],[-10.17,7.52,22.031],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[-4.129,8.58,4.734],[-12.642,8.12,14.559],0.04],[[-12.642,8.12,14.559],[-15.917,7.52,18.338],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[-5.248,8.58,3.444],[-16.184,8.12,10.472],0.04],[[-16.184,8.12,10.472],[-20.39,7.52,13.175],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[-5.957,8.58,1.89],[-18.43,8.12,5.553],0.04],[[-18.43,8.12,5.553],[-23.228,7.52,6.962],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[-6.2,8.58,0.2],[-19.2,8.12,0.2],0.04],[[-19.2,8.12,0.2],[-24.2,7.52,0.2],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[-5.957,8.58,-1.49],[-18.43,8.12,-5.153],0.04],[[-18.43,8.12,-5.153],[-23.228,7.52,-6.562],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[-5.248,8.58,-3.044],[-16.184,8.12,-10.072],0.04],[[-16.184,8.12,-10.072],[-20.39,7.52,-12.775],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[-4.129,8.58,-4.334],[-12.642,8.12,-14.159],0.04],[[-12.642,8.12,-14.159],[-15.917,7.52,-17.938],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[-2.692,8.58,-5.258],[-8.093,8.12,-17.083],0.04],[[-8.093,8.12,-17.083],[-10.17,7.52,-21.631],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[-1.054,8.58,-5.739],[-2.904,8.12,-18.607],0.04],[[-2.904,8.12,-18.607],[-3.616,7.52,-23.556],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[0.654,8.58,-5.739],[2.504,8.12,-18.607],0.04],[[2.504,8.12,-18.607],[3.216,7.52,-23.556],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[2.292,8.58,-5.258],[7.693,8.12,-17.083],0.04],[[7.693,8.12,-17.083],[9.77,7.52,-21.631],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[3.729,8.58,-4.334],[12.242,8.12,-14.159],0.04],[[12.242,8.12,-14.159],[15.517,7.52,-17.938],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[4.848,8.58,-3.044],[15.784,8.12,-10.072],0.04],[[15.784,8.12,-10.072],[19.99,7.52,-12.775],0.04]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'a9aeb1',
      lines: [[[5.557,8.58,-1.49],[18.03,8.12,-5.153],0.04],[[18.03,8.12,-5.153],[22.828,7.52,-6.562],0.04]]
    },
    { near: 2, t: 'box', slot: 'base', color: 'c9b18d', at: [21.364,0.17,12.65], size: [0.6,0.45,2.6], deg: 30 },
    { near: 2, t: 'box', slot: 'base', color: 'c9b18d', at: [6.245,0.17,24.252], size: [0.6,0.45,2.6], deg: 75 },
    { near: 2, t: 'box', slot: 'base', color: 'c9b18d', at: [-10.723,0.17,22.767], size: [0.6,0.45,2.6], deg: 115 },
    { near: 2, t: 'box', slot: 'base', color: 'c9b18d', at: [-23.598,0.17,8.716], size: [0.6,0.45,2.6], deg: 160 },
    { near: 2, t: 'box', slot: 'base', color: 'c9b18d', at: [-22.767,0.17,-10.323], size: [0.6,0.45,2.6], deg: 205 },
    { near: 2, t: 'box', slot: 'base', color: 'c9b18d', at: [-8.716,0.17,-23.198], size: [0.6,0.45,2.6], deg: 250 },
    { near: 2, t: 'box', slot: 'base', color: 'c9b18d', at: [10.323,0.17,-22.367], size: [0.6,0.45,2.6], deg: 295 },
    { near: 2, t: 'box', slot: 'base', color: 'c9b18d', at: [23.198,0.17,-8.316], size: [0.6,0.45,2.6], deg: 340 }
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
