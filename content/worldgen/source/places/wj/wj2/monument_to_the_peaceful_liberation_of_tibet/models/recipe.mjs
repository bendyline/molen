// Monument to the Peaceful Liberation of Tibet: The Monument to the Peaceful Liberation of Tibet in Potala Square: a tall pale concrete pylon with a slanted top that sweeps out into a broad four-sided base, a pointed entrance facing the square and bronze figure groups beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monument_to_the_peaceful_liberation_of_tibet',
  title: 'Monument to the Peaceful Liberation of Tibet',
  anchor: [91.1173359,29.6529927],
  heading: 0,
  description: 'The Monument to the Peaceful Liberation of Tibet in Potala Square: a tall pale concrete pylon with a slanted top that sweeps out into a broad four-sided base, a pointed entrance facing the square and bronze figure groups beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e4e1d8', trim: 'cfccc2', roof: 'e4e1d8', base: 'b0aca0', glass: '3a3d40', door: '3a3a34' },
  mat: { wall: 'concrete_plain', roof: 'concrete_plain', trim: 'concrete_plain', base: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e4e1d8',
      faces: [
        [[-16,0,-9.5],[16,0,-9.5],[11.5,2.5,-7.4],[-11.5,2.5,-7.4]],
        [[16,0,-9.5],[16,0,9.5],[11.5,2.5,7.4],[11.5,2.5,-7.4]],
        [[16,0,9.5],[-16,0,9.5],[-11.5,2.5,7.4],[11.5,2.5,7.4]],
        [[-16,0,9.5],[-16,0,-9.5],[-11.5,2.5,-7.4],[-11.5,2.5,7.4]],
        [[-11.5,2.5,-7.4],[11.5,2.5,-7.4],[7.8,5.5,-5.6],[-7.8,5.5,-5.6]],
        [[11.5,2.5,-7.4],[11.5,2.5,7.4],[7.8,5.5,5.6],[7.8,5.5,-5.6]],
        [[11.5,2.5,7.4],[-11.5,2.5,7.4],[-7.8,5.5,5.6],[7.8,5.5,5.6]],
        [[-11.5,2.5,7.4],[-11.5,2.5,-7.4],[-7.8,5.5,-5.6],[-7.8,5.5,5.6]],
        [[-7.8,5.5,-5.6],[7.8,5.5,-5.6],[5.4,9,-4.3],[-5.4,9,-4.3]],
        [[7.8,5.5,-5.6],[7.8,5.5,5.6],[5.4,9,4.3],[5.4,9,-4.3]],
        [[7.8,5.5,5.6],[-7.8,5.5,5.6],[-5.4,9,4.3],[5.4,9,4.3]],
        [[-7.8,5.5,5.6],[-7.8,5.5,-5.6],[-5.4,9,-4.3],[-5.4,9,4.3]],
        [[-5.4,9,-4.3],[5.4,9,-4.3],[4,13,-3.4],[-4,13,-3.4]],
        [[5.4,9,-4.3],[5.4,9,4.3],[4,13,3.4],[4,13,-3.4]],
        [[5.4,9,4.3],[-5.4,9,4.3],[-4,13,3.4],[4,13,3.4]],
        [[-5.4,9,4.3],[-5.4,9,-4.3],[-4,13,-3.4],[-4,13,3.4]],
        [[-4,13,-3.4],[4,13,-3.4],[3.5,18,-3],[-3.5,18,-3]],
        [[4,13,-3.4],[4,13,3.4],[3.5,18,3],[3.5,18,-3]],
        [[4,13,3.4],[-4,13,3.4],[-3.5,18,3],[3.5,18,3]],
        [[-4,13,3.4],[-4,13,-3.4],[-3.5,18,-3],[-3.5,18,3]],
        [[-3.5,18,-3],[3.5,18,-3],[2.9,35,-2.6],[-2.9,35,-2.6]],
        [[3.5,18,-3],[3.5,18,3],[2.9,35,2.6],[2.9,35,-2.6]],
        [[3.5,18,3],[-3.5,18,3],[-2.9,35,2.6],[2.9,35,2.6]],
        [[-3.5,18,3],[-3.5,18,-3],[-2.9,35,-2.6],[-2.9,35,2.6]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e4e1d8',
      faces: [
        [[-2.9,35,-2.6],[2.9,35,-2.6],[2.9,35,-2.6],[-2.9,38,-2.6]],
        [[2.9,35,-2.6],[2.9,35,2.6],[2.9,35,2.6],[2.9,35,-2.6]],
        [[2.9,35,2.6],[-2.9,35,2.6],[-2.9,38,2.6],[2.9,35,2.6]],
        [[-2.9,35,2.6],[-2.9,35,-2.6],[-2.9,38,-2.6],[-2.9,38,2.6]],
        [[-2.9,38,-2.6],[2.9,35,-2.6],[2.9,35,2.6],[-2.9,38,2.6]]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'c2bfb4',
      lines: [
        [[-16,0,-9.5],[-11.5,2.5,-7.4],0.22],
        [[-11.5,2.5,-7.4],[-7.8,5.5,-5.6],0.22],
        [[-7.8,5.5,-5.6],[-5.4,9,-4.3],0.22],
        [[-5.4,9,-4.3],[-4,13,-3.4],0.22],
        [[-4,13,-3.4],[-3.5,18,-3],0.22],
        [[-3.5,18,-3],[-2.9,35,-2.6],0.22],
        [[16,0,-9.5],[11.5,2.5,-7.4],0.22],
        [[11.5,2.5,-7.4],[7.8,5.5,-5.6],0.22],
        [[7.8,5.5,-5.6],[5.4,9,-4.3],0.22],
        [[5.4,9,-4.3],[4,13,-3.4],0.22],
        [[4,13,-3.4],[3.5,18,-3],0.22],
        [[3.5,18,-3],[2.9,35,-2.6],0.22],
        [[16,0,9.5],[11.5,2.5,7.4],0.22],
        [[11.5,2.5,7.4],[7.8,5.5,5.6],0.22],
        [[7.8,5.5,5.6],[5.4,9,4.3],0.22],
        [[5.4,9,4.3],[4,13,3.4],0.22],
        [[4,13,3.4],[3.5,18,3],0.22],
        [[3.5,18,3],[2.9,35,2.6],0.22],
        [[-16,0,9.5],[-11.5,2.5,7.4],0.22],
        [[-11.5,2.5,7.4],[-7.8,5.5,5.6],0.22],
        [[-7.8,5.5,5.6],[-5.4,9,4.3],0.22],
        [[-5.4,9,4.3],[-4,13,3.4],0.22],
        [[-4,13,3.4],[-3.5,18,3],0.22],
        [[-3.5,18,3],[-2.9,35,2.6],0.22]
      ]
    },
    { t: 'box', at: [0,14,-3.6], size: [0.55,18,0.35], slot: 'trim', color: '55564f' },
    { t: 'box', at: [0,31,-2.95], size: [1.6,1.8,0.2], slot: 'trim', color: 'b3453a' },
    { t: 'sheet', slot: 'trim', color: '55534a', faces: [[[-3.6,0,-10],[3.6,0,-10],[0,4.6,-8.2]]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'cfa54a',
      faces: [
        [[-4.6,2.6,-10.4],[0,5.9,-9],[0,5,-7.4],[-4.6,1.8,-8.6]],
        [[4.6,2.6,-10.4],[0,5.9,-9],[0,5,-7.4],[4.6,1.8,-8.6]]
      ]
    },
    { t: 'box', at: [-13.5,0,-9.5], size: [4.6,1.6,3.2], slot: 'base', color: 'base' },
    { t: 'box', at: [13.5,0,-9.5], size: [4.6,1.6,3.2], slot: 'base', color: 'base' },
    { t: 'box', slot: 'trim', at: [13.5,1.6,-9.3], size: [3.4,0.7,2.2], color: '55534d' },
    { t: 'box', slot: 'trim', at: [-13.5,1.6,-9.3], size: [3.4,0.7,2.2], color: '55534d' },
    {
      t: 'statue',
      at: [13.4,-8.9],
      y: 2.3,
      h: 3.5,
      deg: 180,
      pedestal: [0,0],
      color: '5d5b55',
      wear: 'coat',
      arms: [[[0.17,0.9,0.04],[0.16,1.03,0.08],[0.14,1.08,0.09]],[[0.17,0.9,0.04],[0.16,1.03,0.08],[0.14,1.08,0.09]]],
      add: [
        {
          limb: [[-0.34,1.02,0.09,0.012],[-0.14,1.09,0.09,0.022],[0,1.06,0.09,0.022],[0.14,1.09,0.09,0.022],[0.34,1.02,0.09,0.012]]
        }
      ]
    },
    {
      t: 'statue',
      at: [14.7,-9.6],
      y: 2.3,
      h: 2.7,
      deg: 180,
      pedestal: [0,0],
      color: '5d5b55',
      wear: 'dress',
      hair: 'long',
      arms: [[[0.2,0.86,0.03],[0.23,1,0.07],[0.2,1.06,0.08]],"chest"]
    },
    {
      t: 'statue',
      at: [12.3,-9.9],
      y: 2.3,
      h: 2.7,
      deg: 180,
      pedestal: [0,0],
      color: '5d5b55',
      wear: 'coat',
      pose: 'sit',
      seat: true,
      arms: ["bent","chest"],
      add: [{"ball":[0.03,0.4,0.15],"r":[0.09,0.075,0.035]},{"limb":[[0.07,0.43,0.16,0.016],[0.3,0.62,0.14,0.012]]}]
    },
    {
      t: 'statue',
      at: [-13.2,-8.8],
      y: 2.3,
      h: 3.4,
      deg: 180,
      pedestal: [0,0],
      color: '5d5b55',
      wear: 'coat',
      pose: 'walk',
      arms: [[[0.14,0.89,0.06],[0.07,1,0.1],[0.04,1.04,0.11]],[[0.17,0.9,0.04],[0.16,1.03,0.08],[0.14,1.08,0.09]]],
      add: [
        { limb: [[0.04,0.96,0.11,0.014],[-0.3,1.18,0.11,0.014]] },
        { limb: [[-0.4,1.09,0.11,0.008],[-0.31,1.18,0.11,0.028],[-0.18,1.23,0.11,0.008]] }
      ]
    },
    {
      t: 'statue',
      at: [-12.4,-9.4],
      y: 2,
      h: 3,
      deg: 180,
      pedestal: [0,0],
      color: '5d5b55',
      wear: 'coat',
      pose: 'kneel',
      arms: ["bent","bent"]
    },
    {
      t: 'statue',
      at: [-14.8,-9.6],
      y: 2.3,
      h: 2.9,
      deg: 180,
      pedestal: [0,0],
      color: '5d5b55',
      wear: 'coat',
      hat: 'cap',
      hold: [null,"spear"],
      arms: ["down","bent"]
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
