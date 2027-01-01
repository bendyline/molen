// Amlwch Lighthouse: The old lighthouse and watch house on the pier at Amlwch harbour: a square dark stone tower with a low slate pyramid roof at the end of a long single-storey stone building, on a high stone quay.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'amlwch_lighthouse',
  title: 'Amlwch Lighthouse',
  anchor: [-4.333,53.4154],
  heading: 0,
  description: 'The old lighthouse and watch house on the pier at Amlwch harbour: a square dark stone tower with a low slate pyramid roof at the end of a long single-storey stone building, on a high stone quay.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  bury: 4,
  tone: { wall: '7d776c', trim: 'a39c8d', roof: '4e545a', base: '6f6a60', glass: '2f383e', door: '33302c' },
  mat: { wall: 'stone_drywall', trim: 'stone_granite', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [4.35,10.95,8.6,5,-57.5] },
      h: 3.9,
      floors: 1,
      face: { style: 'mill', bay: 3, w: 0.75, h: 0.42, surround: 'lintel', trim: 'a8a090', lights: [2,2] },
      base: { h: 0.3 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, dir: -57.5, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [1.5,6.5,4.2,4.2,-57.5] },
      y: 0.02,
      h: 8.4,
      floors: [3.6,2.4,2.4],
      face: { style: 'mill', bay: 3, w: 0.75, h: 0.42, surround: 'lintel', trim: 'a8a090', lights: [2,2], n: 1 },
      base: { h: 0.3 },
      courses: [2],
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 1.5, over: 0.3 }
    }
  ],
  parts: [
    { t: 'finial', at: [1.5,9.9,6.5], h: 0.9, kind: 'ball', color: '33363a' },
    { t: 'door', mass: 0, edge: 0, w: 1.1, h: 2.2, color: '33302c' },
    {
      t: 'rods',
      slot: 'trim',
      color: '3a3e42',
      near: 1,
      lines: [
        [[5.5,1,17.6],[-3.4,1,3.4],0.05],
        [[5.5,0,17.6],[5.5,1,17.6],0.045],
        [[4.016666666666667,0,15.233333333333334],[4.016666666666667,1,15.233333333333334],0.045],
        [[2.533333333333333,0,12.866666666666667],[2.533333333333333,1,12.866666666666667],0.045],
        [[1.0499999999999998,0,10.5],[1.0499999999999998,1,10.5],0.045],
        [[-0.43333333333333357,0,8.133333333333335],[-0.43333333333333357,1,8.133333333333335],0.045],
        [[-1.916666666666667,0,5.7666666666666675],[-1.916666666666667,1,5.7666666666666675],0.045],
        [[-3.4,1,3.4],[1.6,1,0.2],0.05],
        [[-3.4,0,3.4],[-3.4,1,3.4],0.045],
        [[-2.5666666666666664,0,2.8666666666666667],[-2.5666666666666664,1,2.8666666666666667],0.045],
        [[-1.7333333333333334,0,2.3333333333333335],[-1.7333333333333334,1,2.3333333333333335],0.045],
        [[-0.8999999999999999,0,1.8],[-0.8999999999999999,1,1.8],0.045],
        [[-0.06666666666666687,0,1.266666666666667],[-0.06666666666666687,1,1.266666666666667],0.045],
        [[0.766666666666667,0,0.7333333333333334],[0.766666666666667,1,0.7333333333333334],0.045],
        [[1.6,1,0.2],[11.6,1,14],0.05],
        [[1.6,0,0.2],[1.6,1,0.2],0.045],
        [[3.2666666666666666,0,2.5],[3.2666666666666666,1,2.5],0.045],
        [[4.933333333333334,0,4.8],[4.933333333333334,1,4.8],0.045],
        [[6.6,0,7.1000000000000005],[6.6,1,7.1000000000000005],0.045],
        [[8.266666666666666,0,9.399999999999999],[8.266666666666666,1,9.399999999999999],0.045],
        [[9.933333333333334,0,11.700000000000001],[9.933333333333334,1,11.700000000000001],0.045]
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
