// Liberty Jail: The visitors’ center that encloses a cutaway of Liberty Jail: low flat-roofed walls of pale stone with narrow strip windows, a glass entrance porch and a many-sided hall under a shallow green metal dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'liberty_jail',
  title: 'Liberty Jail',
  anchor: [-94.42061092,39.24849461],
  heading: -71.565,
  description: 'The visitors’ center that encloses a cutaway of Liberty Jail: low flat-roofed walls of pale stone with narrow strip windows, a glass entrance porch and a many-sided hall under a shallow green metal dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-22.28,-9.59],[-20.88,-5.41],[-23.96,-4.39],[-21.69,2.4],[-22.79,2.77],[-23.15,4.6],[-21.91,9.06],[-21.47,8.92],[-21.18,9.79],[-20.16,10.67],[-19.28,10.38],[-18.76,11.92],[-14.38,10.45],[-14.97,8.7],[-4,5.04],[-3.63,3.94],[-2.31,3.5],[2.36,6.57],[8.95,6.58],[13.33,3.65],[15.09,-1.32],[18.3,-2.64],[19.26,0.21],[21.01,-0.37],[20.13,-3],[20.57,-3.15],[21.45,-2.71],[22.98,-3.22],[24.08,-5.78],[22.54,-10.39],[21.16,-11.64],[14.35,-9.37],[13.33,-8.05],[8.8,-11.42],[2.66,-11.56],[-2.17,-7.76],[-2.68,-6.37],[-3.93,-6.44],[-8.97,-4.76],[-10.35,-8.92],[-13.43,-7.9],[-14.6,-12.15]]
    }
  ],
  parts: []
};

const design = {
  front: 17,
  ground: false,
  tone: { wall: 'bcb4a6', trim: 'd6d1c6', roof: '8c8a84', base: '8f897f', glass: '2d383c', door: '4a5052' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: { bay: 3, w: 0.45, h: 0.7, sillAt: 0.18, surround: 'none', sill: false },
      base: { h: 0.6, out: 0.12 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.35, coping: 'd6d1c6' }
    },
    {
      of: { circle: [5.6,-2.3,9.75,12,15] },
      h: 6.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { circle: [5.6,-2.3,7.6,24,0] },
      y: 6.8,
      h: 0.6,
      floors: 1,
      slot: 'wall2',
      color: '73887c',
      face: 'blank',
      base: false,
      roof: { type: 'saucer', rise: 2.2, color: '6f8f80', ribs: '5c786a', over: 0.25 }
    },
    {
      of: { circle: [5.6,-2.3,1.5,12,0] },
      y: 9.35,
      h: 0.55,
      floors: 1,
      slot: 'wall2',
      color: '39423e',
      face: 'blank',
      base: false,
      roof: { type: 'saucer', rise: 0.4, color: '4d5a54' }
    },
    {
      of: { rect: [-11.8,9.4,5.6,3,0] },
      h: 3.6,
      floors: 1,
      slot: 'trim',
      face: { style: 'curtain', bay: 1.3, glass: '3c4a50', frame: 'e4e2da' },
      base: { h: 0.35 },
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'sign',
      at: [5.6,7.22],
      deg: 0,
      y: 3.5,
      h: 0.42,
      w: 4.4,
      text: 'HISTORIC LIBERTY JAIL',
      color: '4a463e',
      near: 2
    },
    {
      t: 'sign',
      at: [5.6,7.22],
      deg: 0,
      y: 2.75,
      h: 0.2,
      w: 3.6,
      text: 'THE CHURCH OF JESUS CHRIST\nOF LATTER-DAY SAINTS',
      color: '4a463e',
      near: 3
    },
    { t: 'steps', at: [-11.8,11.1], w: 4.2, n: 3, h: 0.5, out: 0.3 },
    { t: 'rods', color: 'c6cacc', lines: [[[-18.5,0,14],[-18.5,14,14],0.1]] },
    { t: 'box', at: [-17.3,12,14], size: [2.3,1.5,0.08], color: '9c3a3c' },
    { t: 'box', at: [-17.9,12.72,14], size: [1.1,0.82,0.12], color: '33456e' },
    { t: 'box', at: [-8,0,13.5], size: [4.2,1.3,0.5], color: '3b362f' }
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
