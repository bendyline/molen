// Teylingen Castle: The ruin of Teylingen near Sassenheim: a high round ring wall of dark red brick with an arched gate, and the tall square donjon with small openings standing against it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'teylingen_castle',
  title: 'Teylingen Castle',
  anchor: [4.51907313,52.23123048],
  heading: 63.43494882,
  description: 'The ruin of Teylingen near Sassenheim: a high round ring wall of dark red brick with an arched gate, and the tall square donjon with small openings standing against it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '7e4a3a', base: '6a4034', trim: 'a08070' },
  mat: { wall: 'brick', base: 'brick', trim: 'stone_limestone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-17.5,-5.3],[-17.5,-8.2],[-13.9,-13.2],[-10.7,-15.7],[-7.3,-17.4],[-2.5,-18.5],[2.1,-18.7],[6.6,-17.4],[9.9,-15.6],[13.8,-12],[16.5,-8.2],[17.7,-4.1],[18.1,2.4],[16.7,6.8],[12.2,13],[8.7,15.9],[5.3,17.7],[1.6,18.3],[-2.3,18.2],[-6.3,17.4],[-9.7,15.9],[-13,13.9],[-17,9.6],[-17.5,-5.3]],
      h: [6.4,6.550000000000001,6.300000000000001,6.5,6.4,6.550000000000001,6.300000000000001,6.5,6.4,6.550000000000001,6.300000000000001,6.5,6.4,6.550000000000001,6.300000000000001,6.5,6.4,6.550000000000001,6.300000000000001,6.5,6.4,6.550000000000001,6.300000000000001,6.5],
      thick: 1.3,
      ragged: 0.035,
      step: 1.6,
      holes: [
        { edge: 2, at: 2, n: 1, sill: 0, w: 2.8, h: 4.6, head: 'round' },
        { edge: 6, n: 1, sill: 1.6, w: 0.3, h: 1.4, head: 'flat' },
        { edge: 12, n: 1, sill: 1.6, w: 0.3, h: 1.4, head: 'flat' },
        { edge: 18, n: 1, sill: 1.6, w: 0.3, h: 1.4, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-1.4,-17.4],[-1.2,-6.4],[10.6,-5],[11.2,-15],[-1.4,-17.4]],
      h: [15.4,15.8,14.8,14.2,15.4],
      thick: 1.6,
      ragged: 0.035,
      step: 1.4,
      holes: [
        { edge: 0, n: 2, bay: 4.6, sill: 9.6, w: 0.8, h: 1.3, head: 'flat' },
        { edge: 1, n: 3, bay: 3.4, sill: 11.4, w: 0.8, h: 1.1, head: 'flat' },
        { edge: 1, n: 2, bay: 4, sill: 7.4, w: 0.8, h: 1.3, head: 'flat' },
        { edge: 2, n: 2, bay: 4, sill: 10, w: 0.8, h: 1.3, head: 'flat' },
        { edge: 3, n: 2, bay: 4.4, sill: 9, w: 0.8, h: 1.3, head: 'round' }
      ]
    },
    { t: 'rods', color: '8a8a84', lines: [[[-4,0,-22],[-4,10,-22],0.08]] },
    { t: 'box', at: [-2.9,7.4,-22], size: [2.2,2.4,0.08], color: 'd9a92c', deg: 0 },
    {
      t: 'box',
      at: [-1.3418112714352843,9.6,-14.199619928940642],
      size: [0.8,1.2,1.3],
      color: '2c201c',
      deg: -88.95837332399003,
      near: 1
    },
    {
      t: 'box',
      at: [-1.2581887285647155,9.6,-9.600380071059359],
      size: [0.8,1.2,1.3],
      color: '2c201c',
      deg: -88.95837332399003,
      near: 1
    },
    {
      t: 'box',
      at: [1.3236801972021557,11.4,-6.1005803155861855],
      size: [0.8,1.2,1.3],
      color: '2c201c',
      deg: -6.7661748225530625,
      near: 1
    },
    {
      t: 'box',
      at: [4.699999999999999,11.4,-5.7],
      size: [0.8,1.2,1.3],
      color: '2c201c',
      deg: -6.7661748225530625,
      near: 1
    },
    {
      t: 'box',
      at: [8.076319802797844,11.4,-5.299419684413815],
      size: [0.8,1.2,1.3],
      color: '2c201c',
      deg: -6.7661748225530625,
      near: 1
    },
    {
      t: 'box',
      at: [2.7139295277659734,7.4,-5.93563547975658],
      size: [0.8,1.2,1.3],
      color: '2c201c',
      deg: -6.7661748225530625,
      near: 1
    },
    {
      t: 'box',
      at: [6.686070472234025,7.4,-5.464364520243421],
      size: [0.8,1.2,1.3],
      color: '2c201c',
      deg: -6.7661748225530625,
      near: 1
    },
    {
      t: 'box',
      at: [10.780215418544106,10,-8.003590309068443],
      size: [0.8,1.2,1.3],
      color: '2c201c',
      deg: 86.56636963754949,
      near: 1
    },
    {
      t: 'box',
      at: [11.019784581455893,10,-11.996409690931557],
      size: [0.8,1.2,1.3],
      color: '2c201c',
      deg: 86.56636963754949,
      near: 1
    },
    {
      t: 'box',
      at: [7.0611448461294435,9,-15.78835336264201],
      size: [0.8,1.2,1.3],
      color: '2c201c',
      deg: 169.21570213243743,
      near: 1
    },
    {
      t: 'box',
      at: [2.7388551538705563,9,-16.61164663735799],
      size: [0.8,1.2,1.3],
      color: '2c201c',
      deg: 169.21570213243743,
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
