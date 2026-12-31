// Dysert O'Dea Monastery: Dysert O'Dea in Clare: a roofless long grey church with pointed end gables, a carved round-arched Romanesque doorway, and beside it the stump of a round tower broken off on a slant.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dysert_o_dea_monastery',
  title: 'Dysert O\'Dea Monastery',
  anchor: [-9.0685139,52.909208],
  heading: 74,
  description: 'Dysert O\'Dea in Clare: a roofless long grey church with pointed end gables, a carved round-arched Romanesque doorway, and beside it the stump of a round tower broken off on a slant.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: '8d8c85', trim: 'aaa89e', base: '76756f' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-4.2,-15],[-4.5,-4],[-4.6,5],[-4.7,14.4]],
      h: [4.8,4.4,4.6,4.8],
      thick: 0.9,
      color: '8d8c85',
      ragged: 0.08,
      step: 1.1,
      holes: [
        { edge: 0, at: 6.0522495817670965, sill: 1.6, w: 0.6, h: 1.4, head: 'round' },
        { edge: 2, at: 4.230239354930168, sill: 0, w: 1.9, h: 2.9, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[4,-14.9],[3.8,0],[3.6,14.5]],
      h: [4.6,4,4.4],
      thick: 0.9,
      color: '8d8c85',
      ragged: 0.12,
      step: 1.1,
      holes: [{"edge":1,"at":7.250689622373861,"sill":1.8,"w":0.6,"h":1.3,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-3.6,14.4],[-2,14.4],[0,14.4],[2,14.4],[3,14.5]],
      h: [4.8,6.6,8.8,6.4,4.6],
      thick: 0.9,
      color: '8d8c85',
      ragged: 0.03,
      step: 1.1,
      holes: [{"edge":1,"at":2,"sill":2.2,"w":0.7,"h":2.6,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-3.6,-14.9],[-2,-14.9],[0.2,-14.9],[3,-14.9]],
      h: [10.6,11.2,7,4.6],
      thick: 1,
      color: '8d8c85',
      ragged: 0.1,
      step: 1.1,
      holes: [{"edge":0,"at":0.96,"sill":6.4,"w":0.7,"h":1.6,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-3.6,2.6],[0,2.6],[3,2.6]],
      h: [4.4,8,4.2],
      thick: 0.8,
      color: '8d8c85',
      ragged: 0.04,
      step: 1.1,
      holes: [{"edge":0,"at":3.42,"sill":0,"w":2,"h":3.2,"head":"round"}]
    },
    {
      t: 'rods',
      color: 'b4b0a4',
      lines: [
        [[-5.12,0,7.25],[-5.12,1.9,7.25],0.18],
        [[-5.12,0,10.75],[-5.12,1.9,10.75],0.18],
        [[-5.12,1.9,10.75],[-5.12,2.569696006638907,10.616789181894752],0.2],
        [[-5.12,2.569696006638907,10.616789181894752],[-5.12,3.137436867076458,10.237436867076458],0.2],
        [[-5.12,3.137436867076458,10.237436867076458],[-5.12,3.516789181894752,9.669696006638908],0.2],
        [[-5.12,3.516789181894752,9.669696006638908],[-5.12,3.65,9],0.2],
        [[-5.12,3.65,9],[-5.12,3.516789181894752,8.330303993361094],0.2],
        [[-5.12,3.516789181894752,8.330303993361094],[-5.12,3.137436867076458,7.7625631329235425],0.2],
        [[-5.12,3.137436867076458,7.7625631329235425],[-5.12,2.569696006638907,7.3832108181052485],0.2],
        [[-5.12,2.569696006638907,7.3832108181052485],[-5.12,1.9000000000000001,7.25],0.2]
      ]
    },
    {
      t: 'rods',
      color: '84827a',
      lines: [
        [[-5.16,0,7.6],[-5.16,1.9,7.6],0.18],
        [[-5.16,0,10.4],[-5.16,1.9,10.4],0.18],
        [[-5.16,1.9,10.4],[-5.16,2.435756805311126,10.2934313455158],0.2],
        [[-5.16,2.435756805311126,10.2934313455158],[-5.16,2.8899494936611663,9.989949493661166],0.2],
        [[-5.16,2.8899494936611663,9.989949493661166],[-5.16,3.193431345515801,9.535756805311125],0.2],
        [[-5.16,3.193431345515801,9.535756805311125],[-5.16,3.3,9],0.2],
        [[-5.16,3.3,9],[-5.16,3.193431345515801,8.464243194688875],0.2],
        [[-5.16,3.193431345515801,8.464243194688875],[-5.16,2.8899494936611667,8.010050506338834],0.2],
        [[-5.16,2.8899494936611667,8.010050506338834],[-5.16,2.435756805311126,7.706568654484199],0.2],
        [[-5.16,2.435756805311126,7.706568654484199],[-5.16,1.9000000000000001,7.6],0.2]
      ]
    },
    {
      t: 'wall',
      path: [[-8.45,12.2],[-8.70252938684883,13.306403534749773],[-9.410101005260229,14.193670280293475],[-10.432571618411398,14.68606617606365],[-11.567428381588602,14.68606617606365],[-12.58989899473977,14.193670280293475],[-13.297470613151168,13.306403534749773],[-13.55,12.2],[-13.29747061315117,11.093596465250226],[-12.589898994739771,10.206329719706524],[-11.567428381588602,9.71393382393635],[-10.432571618411398,9.71393382393635],[-9.41010100526023,10.206329719706524],[-8.702529386848832,11.093596465250226],[-8.45,12.2]],
      h: [13.6,14.8,13,11,9.4,8.2,7.4,7,7.2,7.8,8.8,9.8,10.6,12,13.6],
      thick: 0.9,
      color: '98968c',
      ragged: 0.05,
      step: 0.8,
      holes: [{"edge":2,"at":0.55,"sill":6.4,"w":0.8,"h":1.5,"head":"round"}]
    },
    { t: 'turned', at: [-11,12.2], layers: [[-1,3.3],[0.7,3.2],[0.75,2.8]], n: 14, color: '807e76' },
    { t: 'box', at: [-8,0,-9], size: [0.22,1.7,0.18], color: '8a887f', deg: 0 },
    { t: 'box', at: [-8,1.15,-9], size: [0.22,0.2,0.8], color: '8a887f', deg: 0 },
    { t: 'box', at: [-9.6,0,-3], size: [0.22,1.7,0.18], color: '8a887f', deg: 0 },
    { t: 'box', at: [-9.6,1.15,-3], size: [0.22,0.2,0.8], color: '8a887f', deg: 0 },
    { t: 'box', at: [-8.4,0,2], size: [0.22,1.7,0.18], color: '8a887f', deg: 0 },
    { t: 'box', at: [-8.4,1.15,2], size: [0.22,0.2,0.8], color: '8a887f', deg: 0 },
    { t: 'box', at: [7,0,-7], size: [0.22,1.7,0.18], color: '8a887f', deg: 0 },
    { t: 'box', at: [7,1.15,-7], size: [0.22,0.2,0.8], color: '8a887f', deg: 0 },
    { t: 'box', at: [7.6,0,3], size: [0.22,1.7,0.18], color: '8a887f', deg: 0 },
    { t: 'box', at: [7.6,1.15,3], size: [0.22,0.2,0.8], color: '8a887f', deg: 0 },
    { t: 'box', at: [-12,0,-7], size: [0.22,1.7,0.18], color: '8a887f', deg: 0 },
    { t: 'box', at: [-12,1.15,-7], size: [0.22,0.2,0.8], color: '8a887f', deg: 0 }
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
