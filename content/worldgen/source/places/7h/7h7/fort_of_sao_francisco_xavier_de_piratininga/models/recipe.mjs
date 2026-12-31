// Fort of Sao Francisco Xavier de Piratininga: Fort São Francisco Xavier da Barra in Vila Velha: a round whitewashed two-storey fort under a dark tiled eave around a small court, entered by a tall straight stair with green-capped walls to an arched door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_of_sao_francisco_xavier_de_piratininga',
  title: 'Fort of Sao Francisco Xavier de Piratininga',
  anchor: [-40.2868553,-20.323808],
  heading: 142,
  description: 'Fort São Francisco Xavier da Barra in Vila Velha: a round whitewashed two-storey fort under a dark tiled eave around a small court, entered by a tall straight stair with green-capped walls to an arched door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e9e8e2', trim: 'd8d6cc', roof: '7d5a4a', base: 'b9b6ac', glass: '2e3a44', door: '4a3a30' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_granite' },
  masses: [
    {
      of: {
        ring: [[6.4,-6.32],[8.5,-2.83],[9.63,1.09],[9.7,5.16],[8.72,9.11],[6.74,12.67],[3.92,15.6],[0.43,17.7],[-3.49,18.83],[-7.56,18.9],[-11.51,17.92],[-15.07,15.94],[-18,13.12],[-20.1,9.63],[-21.23,5.71],[-21.3,1.64],[-20.32,-2.31],[-18.34,-5.87],[-15.52,-8.8],[-12.03,-10.9],[-8.11,-12.03],[-4.04,-12.1],[-0.09,-11.12],[3.47,-9.14]],
        holes: [
          [[1.13,0.53],[-0.5,-1.9],[-2.93,-3.53],[-5.8,-4.1],[-8.67,-3.53],[-11.1,-1.9],[-12.73,0.53],[-13.3,3.4],[-12.73,6.27],[-11.1,8.7],[-8.67,10.33],[-5.8,10.9],[-2.93,10.33],[-0.5,8.7],[1.13,6.27],[1.7,3.4]]
        ]
      },
      h: 11.4,
      floors: 2,
      face: { bay: 4.1, w: 1.25, h: 0.42, sillAt: 0.3, lights: [2,2], surround: 'flat', rows: { "0": { w: 0.8, h: 0.3 } } },
      courtFace: { style: 'arched', bay: 3.4, w: 1.2 },
      base: { h: 0.6 },
      cornice: 'eaves',
      corniceColor: '6a4a40',
      roof: { type: 'flat', parapet: 0.35, color: '6f625c', coping: '5e4238' }
    }
  ],
  parts: [
    { t: 'box', at: [5,4.2,-7.79], size: [5.2,6.4,0.5], deg: -136.02303018866783, color: 'eceae4' },
    { t: 'box', at: [5.24,4.2,-8.04], size: [1.9,2.9,0.2], deg: -136.02303018866783, color: '39302a' },
    { t: 'box', at: [5.32,7.6,-8.13], size: [4.8,0.45,0.3], deg: -136.02303018866783, color: 'd2cfc4' },
    { t: 'box', at: [5.28,8.3,-8.08], size: [1.9,1.3,0.16], deg: -136.02303018866783, slot: 'glass' },
    { t: 'box', at: [5.34,0,-8.14], size: [4,4.2,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [5.67,0,-8.49], size: [4,3.97,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [6,0,-8.83], size: [4,3.73,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [6.33,0,-9.17], size: [4,3.5,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [6.66,0,-9.52], size: [4,3.27,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [6.99,0,-9.86], size: [4,3.03,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [7.33,0,-10.2], size: [4,2.8,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [7.66,0,-10.55], size: [4,2.57,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [7.99,0,-10.89], size: [4,2.33,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [8.32,0,-11.24], size: [4,2.1,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [8.65,0,-11.58], size: [4,1.87,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [8.99,0,-11.92], size: [4,1.63,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [9.32,0,-12.27], size: [4,1.4,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [9.65,0,-12.61], size: [4,1.17,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [9.98,0,-12.96], size: [4,0.93,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [10.31,0,-13.3], size: [4,0.7,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [10.64,0,-13.64], size: [4,0.47,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [10.98,0,-13.99], size: [4,0.23,0.5], deg: 136.02303018866783, color: 'a8a59c' },
    { t: 'box', at: [4.07,0,-10.14], size: [0.55,5,1.72], deg: -136.02303018866783, color: 'eeede8' },
    { t: 'box', at: [4.07,5,-10.14], size: [0.66,0.18,1.74], deg: -136.02303018866783, color: '2f5a4a' },
    { t: 'box', at: [5.25,0,-11.37], size: [0.55,4.18,1.72], deg: -136.02303018866783, color: 'eeede8' },
    { t: 'box', at: [5.25,4.18,-11.37], size: [0.66,0.18,1.74], deg: -136.02303018866783, color: '2f5a4a' },
    { t: 'box', at: [6.43,0,-12.59], size: [0.55,3.3600000000000003,1.72], deg: -136.02303018866783, color: 'eeede8' },
    { t: 'box', at: [6.43,3.3600000000000003,-12.59], size: [0.66,0.18,1.74], deg: -136.02303018866783, color: '2f5a4a' },
    { t: 'box', at: [7.61,0,-13.81], size: [0.55,2.54,1.72], deg: -136.02303018866783, color: 'eeede8' },
    { t: 'box', at: [7.61,2.54,-13.81], size: [0.66,0.18,1.74], deg: -136.02303018866783, color: '2f5a4a' },
    { t: 'box', at: [8.79,0,-15.04], size: [0.55,1.7200000000000002,1.72], deg: -136.02303018866783, color: 'eeede8' },
    { t: 'box', at: [8.79,1.7200000000000002,-15.04], size: [0.66,0.18,1.74], deg: -136.02303018866783, color: '2f5a4a' },
    { t: 'box', at: [7.38,0,-6.95], size: [0.55,5,1.72], deg: -136.02303018866783, color: 'eeede8' },
    { t: 'box', at: [7.38,5,-6.95], size: [0.66,0.18,1.74], deg: -136.02303018866783, color: '2f5a4a' },
    { t: 'box', at: [8.56,0,-8.17], size: [0.55,4.18,1.72], deg: -136.02303018866783, color: 'eeede8' },
    { t: 'box', at: [8.56,4.18,-8.17], size: [0.66,0.18,1.74], deg: -136.02303018866783, color: '2f5a4a' },
    { t: 'box', at: [9.74,0,-9.4], size: [0.55,3.3600000000000003,1.72], deg: -136.02303018866783, color: 'eeede8' },
    { t: 'box', at: [9.74,3.3600000000000003,-9.4], size: [0.66,0.18,1.74], deg: -136.02303018866783, color: '2f5a4a' },
    { t: 'box', at: [10.92,0,-10.62], size: [0.55,2.54,1.72], deg: -136.02303018866783, color: 'eeede8' },
    { t: 'box', at: [10.92,2.54,-10.62], size: [0.66,0.18,1.74], deg: -136.02303018866783, color: '2f5a4a' },
    { t: 'box', at: [12.1,0,-11.84], size: [0.55,1.7200000000000002,1.72], deg: -136.02303018866783, color: 'eeede8' },
    { t: 'box', at: [12.1,1.7200000000000002,-11.84], size: [0.66,0.18,1.74], deg: -136.02303018866783, color: '2f5a4a' },
    { t: 'flag', at: [4.05,-11.42], h: 13 },
    { t: 'flag', at: [8.65,-6.97], h: 13 }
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
