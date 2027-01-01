// Kaohsiung Museum of Shadow Puppet: The shadow puppet museum: rounded volumes wrapped in many horizontal white slats over a dark body, with an open steel frame on top of the large drum.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kaohsiung_museum_of_shadow_puppet',
  title: 'Kaohsiung Museum of Shadow Puppet',
  anchor: [120.2984744,22.7826942],
  heading: 0.348925,
  description: 'The shadow puppet museum: rounded volumes wrapped in many horizontal white slats over a dark body, with an open steel frame on top of the large drum.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd6d7d4', trim: 'e2e3e0', roof: '8c9094', base: '55595e', glass: '23282e' },
  mat: { wall: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: { circle: [3.6,-0.8,10.6,20,0] },
      y: 0.02,
      h: 13.6,
      face: 'blank',
      color: '4a4f55',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { circle: [3.6,-0.8,11.1,20,0] },
      y: 2.7,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [3.6,-0.8,11.1,20,0] },
      y: 3.6500000000000004,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [3.6,-0.8,11.1,20,0] },
      y: 4.6,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [3.6,-0.8,11.1,20,0] },
      y: 5.55,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [3.6,-0.8,11.1,20,0] },
      y: 6.5,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [3.6,-0.8,11.1,20,0] },
      y: 7.45,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [3.6,-0.8,11.1,20,0] },
      y: 8.399999999999999,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [3.6,-0.8,11.1,20,0] },
      y: 9.35,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [3.6,-0.8,11.1,20,0] },
      y: 10.3,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [3.6,-0.8,11.1,20,0] },
      y: 11.25,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [3.6,-0.8,11.1,20,0] },
      y: 12.2,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-10,3.6,5.6,14,0] },
      y: 0.02,
      h: 8.4,
      face: 'blank',
      color: '4a4f55',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { circle: [-10,3.6,6.1,14,0] },
      y: 2.7,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-10,3.6,6.1,14,0] },
      y: 3.6500000000000004,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-10,3.6,6.1,14,0] },
      y: 4.6,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-10,3.6,6.1,14,0] },
      y: 5.55,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-10,3.6,6.1,14,0] },
      y: 6.5,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-10,3.6,6.1,14,0] },
      y: 7.45,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-9.4,-9.6,5.8,14,0] },
      y: 0.02,
      h: 9.4,
      face: 'blank',
      color: '4a4f55',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { circle: [-9.4,-9.6,6.3,14,0] },
      y: 2.7,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-9.4,-9.6,6.3,14,0] },
      y: 3.6500000000000004,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-9.4,-9.6,6.3,14,0] },
      y: 4.6,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-9.4,-9.6,6.3,14,0] },
      y: 5.55,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-9.4,-9.6,6.3,14,0] },
      y: 6.5,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-9.4,-9.6,6.3,14,0] },
      y: 7.45,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-9.4,-9.6,6.3,14,0] },
      y: 8.399999999999999,
      h: 0.6,
      face: 'blank',
      color: 'e2e3e0',
      near: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    { of: { rect: [13.5,6,8.4,8.4,0] }, h: 11.4, face: 'blank', color: 'b9bcbc', roof: { type: 'flat', parapet: 0.5 } }
  ],
  parts: [
    {
      t: 'rods',
      color: 'c6c9cb',
      lines: [
        [[14,13.6,-0.8],[14,15.8,-0.8],0.08],
        [[14,15.8,-0.8],[13.490987769469596,15.8,2.4137767414994533],0.1],
        [[13.490987769469596,13.6,2.4137767414994533],[13.490987769469596,15.8,2.4137767414994533],0.08],
        [[13.490987769469596,15.8,2.4137767414994533],[12.013776741499454,15.8,5.312966623841721],0.1],
        [[12.013776741499454,13.6,5.312966623841721],[12.013776741499454,15.8,5.312966623841721],0.08],
        [[12.013776741499454,15.8,5.312966623841721],[9.712966623841721,15.8,7.613776741499454],0.1],
        [[9.712966623841721,13.6,7.613776741499454],[9.712966623841721,15.8,7.613776741499454],0.08],
        [[9.712966623841721,15.8,7.613776741499454],[6.813776741499454,15.8,9.090987769469596],0.1],
        [[6.813776741499454,13.6,9.090987769469596],[6.813776741499454,15.8,9.090987769469596],0.08],
        [[6.813776741499454,15.8,9.090987769469596],[3.6000000000000005,15.8,9.6],0.1],
        [[3.6000000000000005,13.6,9.6],[3.6000000000000005,15.8,9.6],0.08],
        [[3.6000000000000005,15.8,9.6],[0.38622325850054784,15.8,9.090987769469598],0.1],
        [[0.38622325850054784,13.6,9.090987769469598],[0.38622325850054784,15.8,9.090987769469598],0.08],
        [[0.38622325850054784,15.8,9.090987769469598],[-2.5129666238417196,15.8,7.613776741499454],0.1],
        [[-2.5129666238417196,13.6,7.613776741499454],[-2.5129666238417196,15.8,7.613776741499454],0.08],
        [[-2.5129666238417196,15.8,7.613776741499454],[-4.813776741499453,15.8,5.312966623841723],0.1],
        [[-4.813776741499453,13.6,5.312966623841723],[-4.813776741499453,15.8,5.312966623841723],0.08],
        [[-4.813776741499453,15.8,5.312966623841723],[-6.290987769469597,15.8,2.413776741499454],0.1],
        [[-6.290987769469597,13.6,2.413776741499454],[-6.290987769469597,15.8,2.413776741499454],0.08],
        [[-6.290987769469597,15.8,2.413776741499454],[-6.800000000000001,15.8,-0.7999999999999988],0.1],
        [[-6.800000000000001,13.6,-0.7999999999999988],[-6.800000000000001,15.8,-0.7999999999999988],0.08],
        [[-6.800000000000001,15.8,-0.7999999999999988],[-6.2909877694696,15.8,-4.013776741499448],0.1],
        [[-6.2909877694696,13.6,-4.013776741499448],[-6.2909877694696,15.8,-4.013776741499448],0.08],
        [[-6.2909877694696,15.8,-4.013776741499448],[-4.813776741499455,15.8,-6.91296662384172],0.1],
        [[-4.813776741499455,13.6,-6.91296662384172],[-4.813776741499455,15.8,-6.91296662384172],0.08],
        [[-4.813776741499455,15.8,-6.91296662384172],[-2.5129666238417223,15.8,-9.213776741499453],0.1],
        [[-2.5129666238417223,13.6,-9.213776741499453],[-2.5129666238417223,15.8,-9.213776741499453],0.08],
        [[-2.5129666238417223,15.8,-9.213776741499453],[0.3862232585005452,15.8,-10.690987769469597],0.1],
        [[0.3862232585005452,13.6,-10.690987769469597],[0.3862232585005452,15.8,-10.690987769469597],0.08],
        [[0.3862232585005452,15.8,-10.690987769469597],[3.5999999999999983,15.8,-11.200000000000001],0.1],
        [[3.5999999999999983,13.6,-11.200000000000001],[3.5999999999999983,15.8,-11.200000000000001],0.08],
        [[3.5999999999999983,15.8,-11.200000000000001],[6.813776741499451,15.8,-10.690987769469599],0.1],
        [[6.813776741499451,13.6,-10.690987769469599],[6.813776741499451,15.8,-10.690987769469599],0.08],
        [[6.813776741499451,15.8,-10.690987769469599],[9.71296662384172,15.8,-9.213776741499455],0.1],
        [[9.71296662384172,13.6,-9.213776741499455],[9.71296662384172,15.8,-9.213776741499455],0.08],
        [[9.71296662384172,15.8,-9.213776741499455],[12.013776741499452,15.8,-6.912966623841723],0.1],
        [[12.013776741499452,13.6,-6.912966623841723],[12.013776741499452,15.8,-6.912966623841723],0.08],
        [[12.013776741499452,15.8,-6.912966623841723],[13.490987769469596,15.8,-4.013776741499456],0.1],
        [[13.490987769469596,13.6,-4.013776741499456],[13.490987769469596,15.8,-4.013776741499456],0.08],
        [[13.490987769469596,15.8,-4.013776741499456],[14,15.8,-0.8000000000000026],0.1]
      ]
    },
    { t: 'box', at: [3.6,0,9.75], size: [6,2.4,1.6], color: '23282e', slot: 'glass', deg: 0 },
    { t: 'box', at: [8.8,0,11.6], size: [0.5,4.6,0.15], color: 'c4571f', deg: 0 },
    { t: 'box', at: [1.2,0.2,11.7], size: [5.4,1.5,0.15], color: 'b02a48', deg: 0 }
  ],
  stack: false,
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
