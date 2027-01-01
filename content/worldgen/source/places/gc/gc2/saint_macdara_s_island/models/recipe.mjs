// Saint Macdara's Island: St MacDara's church on its island off Connemara: a tiny grey granite chapel under a very steep stone roof, its side walls carried forward at the corners and up the gables, with crossed stone finials at the peaks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'saint_macdara_s_island',
  title: 'Saint Macdara\'s Island',
  anchor: [-9.917354,53.304454],
  heading: 81,
  description: 'St MacDara\'s church on its island off Connemara: a tiny grey granite chapel under a very steep stone roof, its side walls carried forward at the corners and up the gables, with crossed stone finials at the peaks.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8a867c', roof: '7d796f', trim: '77736a', door: '24211d', base: '77736a' },
  mat: { wall: 'stone_drywall', roof: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0.1,5.2,6,0] },
      h: 3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 58, dir: 90, over: 0.1, gableColor: '8a867c', verge: 'coped' }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, shape: [[0,1],[1,0.03]], w: 5.3, h: 4.6, thick: 0.55, color: '77736a' },
    { t: 'box', at: [-2.38,0,3.38], size: [0.55,3,0.8], color: '77736a' },
    { t: 'box', at: [2.38,0,3.38], size: [0.55,3,0.8], color: '77736a' },
    { t: 'box', at: [0,7.3,3.1], size: [0.22,1.1,0.3], color: '77736a' },
    {
      t: 'rods',
      lines: [[[-0.55,7.55,3.1],[0.55,8.35,3.1],0.11],[[0.55,7.55,3.1],[-0.55,8.35,3.1],0.11]],
      color: '77736a'
    },
    { t: 'front', mass: 0, edge: 2, shape: [[0,1],[1,0.03]], w: 5.3, h: 4.6, thick: 0.55, color: '77736a' },
    { t: 'box', at: [-2.38,0,-3.1799999999999997], size: [0.55,3,0.8], color: '77736a' },
    { t: 'box', at: [2.38,0,-3.1799999999999997], size: [0.55,3,0.8], color: '77736a' },
    { t: 'box', at: [0,7.3,-2.9], size: [0.22,1.1,0.3], color: '77736a' },
    {
      t: 'rods',
      lines: [[[-0.55,7.55,-2.9],[0.55,8.35,-2.9],0.11],[[0.55,7.55,-2.9],[-0.55,8.35,-2.9],0.11]],
      color: '77736a'
    },
    { t: 'door', mass: 0, edge: 0, w: 0.95, h: 1.9, color: '24211d', surround: 'none' },
    {
      t: 'rods',
      near: 2,
      lines: [
        [[-1.9625000000000001,4.1,-2.8],[-1.9625000000000001,4.1,3],0.06],
        [[1.9625000000000001,4.1,-2.8],[1.9625000000000001,4.1,3],0.06]
      ],
      color: '77736a'
    },
    {
      t: 'rods',
      near: 2,
      lines: [[[-1.275,5.2,-2.8],[-1.275,5.2,3],0.06],[[1.275,5.2,-2.8],[1.275,5.2,3],0.06]],
      color: '77736a'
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
