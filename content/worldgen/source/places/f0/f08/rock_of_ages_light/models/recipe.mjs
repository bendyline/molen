// Rock of Ages Light: Rock of Ages Light off Isle Royale: a tall white steel-and-brick tower with a black watch room, gallery and lantern, standing on a high black drum pier on a low reef in Lake Superior.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rock_of_ages_light',
  title: 'Rock of Ages Light',
  anchor: [-89.31484646,47.86638819],
  heading: 12,
  description: 'Rock of Ages Light off Isle Royale: a tall white steel-and-brick tower with a black watch room, gallery and lantern, standing on a high black drum pier on a low reef in Lake Superior.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'd8d5cc', trim: '33363a', roof: '26282c', base: '2e2f31', glass: '2b343b', door: '2a2421' },
  mat: { wall: 'brick', trim: 'metal_painted', base: 'metal_painted' },
  masses: [],
  parts: [
    { t: 'turned', at: [0,0], n: 9, slot: 'base', color: '3d3934', layers: [[0,12.5],[0.7,11.6],[1.5,9.5],[1.52,0.3]] },
    {
      t: 'turned',
      at: [0,0],
      n: 20,
      slot: 'base',
      color: '2e2f31',
      layers: [[0,7.8],[7.4,7.6],[7.45,8.1],[8.4,8.1],[8.42,0.3]]
    },
    {
      t: 'beacon',
      at: [0,0],
      y: 8.4,
      h: 19,
      r: 4.6,
      top: 3,
      curve: 0.15,
      color: 'd8d5cc',
      door: { deg: 0, w: 1.2, h: 2.3 },
      windows: { n: 4, deg: [0,90,180,270], from: 4.5, to: 16, w: 0.7, h: 1.2, frame: false },
      gallery: { out: 1, style: 'brackets', color: '26282c' },
      watch: { r: 2.6, h: 3, out: 0.8, color: '2c2e32' },
      lantern: { r: 1.7, h: 2.6, sill: 0.6, n: 10, color: '26282c', roof: '26282c', top: 'cone', rise: 1, ball: 0.45, vane: true }
    },
    {
      t: 'rods',
      color: '2a2c2f',
      lines: [
        [[-6,8.4,4],[-12,13.5,6],0.18],
        [[-6,12,4],[-12,13.5,6],0.08],
        [[7.6,8.4,1],[7.6,16,1],0.09],
        [[-1.6,31.4,0],[-1.6,37,0],0.05],
        [[1.6,31.4,0],[1.6,36.4,0],0.05]
      ]
    },
    {
      t: 'turned',
      at: [0,0],
      n: 20,
      slot: 'trim',
      color: '3a3d41',
      layers: [[9.35,8.05],[9.36,8.12],[9.46,8.12],[9.47,8.05]]
    },
    {
      t: 'rods',
      color: '3a3d41',
      lines: [
        [[7.95,8.35,0],[7.95,9.45,0],0.05],
        [[7.560899304546471,8.35,2.456685105280832],[7.560899304546471,9.45,2.456685105280832],0.05],
        [[6.431685105280833,8.35,4.672892755725162],[6.431685105280833,9.45,4.672892755725162],0.05],
        [[4.672892755725162,8.35,6.431685105280833],[4.672892755725162,9.45,6.431685105280833],0.05],
        [[2.4566851052808323,8.35,7.560899304546471],[2.4566851052808323,9.45,7.560899304546471],0.05],
        [[4.867971026610729e-16,8.35,7.95],[4.867971026610729e-16,9.45,7.95],0.05],
        [[-2.4566851052808314,8.35,7.560899304546472],[-2.4566851052808314,9.45,7.560899304546472],0.05],
        [[-4.672892755725161,8.35,6.431685105280833],[-4.672892755725161,9.45,6.431685105280833],0.05],
        [[-6.431685105280832,8.35,4.6728927557251625],[-6.431685105280832,9.45,4.6728927557251625],0.05],
        [[-7.560899304546471,8.35,2.4566851052808327],[-7.560899304546471,9.45,2.4566851052808327],0.05],
        [[-7.95,8.35,9.735942053221459e-16],[-7.95,9.45,9.735942053221459e-16],0.05],
        [[-7.5608993045464725,8.35,-2.456685105280828],[-7.5608993045464725,9.45,-2.456685105280828],0.05],
        [[-6.431685105280833,8.35,-4.672892755725161],[-6.431685105280833,9.45,-4.672892755725161],0.05],
        [[-4.6728927557251625,8.35,-6.431685105280832],[-4.6728927557251625,9.45,-6.431685105280832],0.05],
        [[-2.456685105280833,8.35,-7.560899304546471],[-2.456685105280833,9.45,-7.560899304546471],0.05],
        [[-1.4603913079832187e-15,8.35,-7.95],[-1.4603913079832187e-15,9.45,-7.95],0.05],
        [[2.4566851052808305,8.35,-7.560899304546472],[2.4566851052808305,9.45,-7.560899304546472],0.05],
        [[4.67289275572516,8.35,-6.431685105280834],[4.67289275572516,9.45,-6.431685105280834],0.05],
        [[6.431685105280832,8.35,-4.672892755725163],[6.431685105280832,9.45,-4.672892755725163],0.05],
        [[7.560899304546471,8.35,-2.4566851052808336],[7.560899304546471,9.45,-2.4566851052808336],0.05]
      ]
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
