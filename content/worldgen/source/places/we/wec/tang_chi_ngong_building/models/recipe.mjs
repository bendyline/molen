// Tang Chi Ngong Building: Tang Chi Ngong Building of the University of Hong Kong: a flat-roofed four-storey hall faced in pale stone tiles, with a balcony over its pilastered door and Chinese lettering across the front, and the old school gate with a green-blue tiled roof below on Bonham Road.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tang_chi_ngong_building',
  title: 'Tang Chi Ngong Building',
  anchor: [114.13996048,22.28357547],
  heading: -84.56,
  description: 'Tang Chi Ngong Building of the University of Hong Kong: a flat-roofed four-storey hall faced in pale stone tiles, with a balcony over its pilastered door and Chinese lettering across the front, and the old school gate with a green-blue tiled roof below on Bonham Road.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-11.1,-10.2],[-11.05,10.61],[8.1,10.72],[8.19,5.72],[10.96,5.74],[10.77,-5.07],[8.29,-4.84],[8.29,-10.66]]
    }
  ],
  parts: [],
  ground: {
    x: -15.3,
    z: -14.9,
    step: 6,
    nx: 12,
    h: [-0.8,-0.1,0.3,0.3,0.3,-0.8,-3,-5.2,-7.8,-10.9,-13.9,-16.8,-0.2,0.5,0.9,0.7,0.4,-0.5,-2.6,-4.6,-7,-9.9,-12.8,-15.6,-0.2,0.2,0.5,0.1,-0.2,-1,-2.8,-4.6,-6.6,-9.3,-11.9,-14.6,-0.5,-0.3,-0.1,-0.5,-0.9,-1.4,-3.1,-4.6,-6.3,-8.8,-11.2,-13.6,-0.8,-0.7,-0.8,-1.1,-1.5,-1.9,-3.3,-4.6,-5.9,-8,-9.9,-11.9,-0.1,-0.3,-0.5,-1,-1.6,-2.2,-3.3,-4.3,-5.4,-7,-8.5,-10]
  }
};

const design = {
  front: 4,
  tone: { wall: 'd6d1c2', trim: 'e6e2d6', roof: '8f8d86', base: 'a9a496', glass: '3a444c', door: '6a3f26', wall2: 'd6d1c2' },
  mat: { wall: 'stone_granite', trim: 'stone_granite', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 14.4,
      floors: [4.2,3.4,3.4,3.4],
      face: { bay: 3.4, w: 1.5, h: 0.55, lights: [3,3], surround: 'flat' },
      base: { h: 1.2 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, coping: 'e6e2d6' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 4, w: 2, h: 3.1, hood: true, surround: 'flat' },
    { t: 'box', at: [11.15,0,-1.7], size: [0.4,3.6,0.55], color: 'e6e2d6', deg: 0 },
    { t: 'box', at: [11.15,0,1.7], size: [0.4,3.6,0.55], color: 'e6e2d6', deg: 0 },
    { t: 'balcony', mass: 0, edge: 4, w: 4.6, depth: 1.1, y: 4.2 },
    { t: 'box', at: [11.02,7.3,-3.83], size: [0.1,0.65,0.55], color: '4a4640', deg: 0 },
    { t: 'box', at: [11.02,7.3,-2.98], size: [0.1,0.65,0.55], color: '4a4640', deg: 0 },
    { t: 'box', at: [11.02,7.3,-2.13], size: [0.1,0.65,0.55], color: '4a4640', deg: 0 },
    { t: 'box', at: [11.02,7.3,-1.2800000000000002], size: [0.1,0.65,0.55], color: '4a4640', deg: 0 },
    { t: 'box', at: [11.02,7.3,-0.43000000000000016], size: [0.1,0.65,0.55], color: '4a4640', deg: 0 },
    { t: 'box', at: [11.02,7.3,0.41999999999999993], size: [0.1,0.65,0.55], color: '4a4640', deg: 0 },
    { t: 'box', at: [11.02,7.3,1.2699999999999996], size: [0.1,0.65,0.55], color: '4a4640', deg: 0 },
    { t: 'box', at: [11.02,7.3,2.12], size: [0.1,0.65,0.55], color: '4a4640', deg: 0 },
    { t: 'box', at: [11.02,7.3,2.9699999999999998], size: [0.1,0.65,0.55], color: '4a4640', deg: 0 },
    { t: 'box', at: [11.02,7.3,3.8199999999999994], size: [0.1,0.65,0.55], color: '4a4640', deg: 0 },
    { t: 'box', at: [42,0,1.9], size: [0.9,4.6,0.9], color: 'd8d3c6', deg: 0 },
    { t: 'box', at: [42.46,0.8,1.9], size: [0.06,3.2,0.3], color: '8a4a30', deg: 0 },
    { t: 'box', at: [42,0,6.1], size: [0.9,4.6,0.9], color: 'd8d3c6', deg: 0 },
    { t: 'box', at: [42.46,0.8,6.1], size: [0.06,3.2,0.3], color: '8a4a30', deg: 0 },
    { t: 'box', at: [42,3.7,4], size: [0.6,0.9,3.3], color: 'e0dccf', deg: 0 },
    { t: 'box', at: [42,4.6,4], size: [1.3,0.45,5.6], color: 'b7b2a4', deg: 0 },
    {
      t: 'gate',
      at: [42,4],
      y: 5.05,
      w: 5.4,
      h: 0.3,
      thick: 0.8,
      deg: 90,
      arches: [{"w":0.2,"h":0.1}],
      color: 'd8d3c6',
      roof: { type: 'flared', rise: 1.3, over: 0.7, lift: 0.4, color: '2f7f82' }
    },
    { t: 'ridge', at: [42,4], deg: 90, w: 5, y: 6.6, h: 0.5, tail: 0.6, color: '3b93a0' },
    { t: 'wall', path: [[42,1.4500000000000002],[42,-3]], h: 0.9, thick: 0.45, color: 'c6c0b0' },
    { t: 'wall', path: [[42,1.4500000000000002],[42,-3]], h: 2.3, thick: 0.12, color: '3f7a62' },
    { t: 'wall', path: [[42,6.55],[42,11]], h: 0.9, thick: 0.45, color: 'c6c0b0' },
    { t: 'wall', path: [[42,6.55],[42,11]], h: 2.3, thick: 0.12, color: '3f7a62' }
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
