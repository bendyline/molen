// New Valamo: The main church of the New Valamo Monastery: a white Orthodox church with a plain gabled front, a small copper onion dome with a gold cross on a white drum, and a square white bell tower with two tall arched openings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'new_valamo',
  title: 'New Valamo',
  anchor: [28.7905361,62.5629927],
  heading: 90,
  description: 'The main church of the New Valamo Monastery: a white Orthodox church with a plain gabled front, a small copper onion dome with a gold cross on a white drum, and a square white bell tower with two tall arched openings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'efe3c4', trim: 'f4ecd8', roof: '8a8f92', base: 'b3ada0', glass: '2f3844', door: '4a4038', gold: 'd4a640' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [3.5,-2,13.6,23.6,-25] },
      h: 7.6,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.1, h: 0.45, sillAt: 0.35 },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 27, dir: 65, over: 0.4, gableColor: 'e7e2d3', verge: 'board' }
    },
    {
      of: { apse: [-1.486895488540254,-12.69443188703247,5.6,-115,8] },
      h: 6.6,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.1, h: 0.45, sillAt: 0.35 },
      cornice: 'simple',
      roof: { type: 'saucer', rise: 2.2 }
    },
    {
      of: { apse: [-3.9307477370713175,-1.8451191812731937,4.6,155,6] },
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.45, sillAt: 0.35 },
      roof: { type: 'saucer', rise: 1.6 }
    },
    {
      of: { rect: [-0.23711165580447435,10.335071806521853,5,5.2,-25] },
      h: 5.2,
      floors: 1,
      face: { style: 'arched', bay: 1.8, w: 0.9, h: 0.45, sillAt: 0.3 },
      cornice: 'simple',
      roof: { type: 'shed', down: 155, pitch: 20 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-4.176985024550745,13.716994017076662],
      w: 6,
      h: 17.5,
      deg: -25,
      stages: [1.3,1],
      belfry: { n: 2, w: 1.6, h: 0.72, head: 'round' },
      top: 'pyramid',
      topH: 1.6,
      topColor: '8a8f92',
      finial: 'cross'
    },
    {
      t: 'dome',
      at: [2.654763476518601,-3.8126155740733],
      y: 9.6,
      r: 2.8,
      n: 8,
      drum: 3.6,
      wins: 8,
      shape: 'onion',
      rise: 4.2,
      dome: '8c563c',
      roofSlot: 'wall',
      color: 'e7e2d3',
      finial: 'cross',
      finialH: 1.8
    },
    { t: 'door', mass: 0, edge: 0, w: 2.8, h: 3.6 },
    { t: 'window', mass: 0, edge: 0, x: 6, y: 5.6, w: 0.62, h: 1.7, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 6.8, y: 5.6, w: 0.62, h: 1.7, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 7.6, y: 5.6, w: 0.62, h: 1.7, head: 'round' },
    {
      t: 'rods',
      lines: [
        [[11.791865348046263,5.6,7.263636923469616],[11.63217705058321,6.712461179749811,7.338100799494372],0.16],
        [[11.63217705058321,6.712461179749811,7.338100799494372],[11.168743561363526,7.716026908252903,7.554203384563003],0.16],
        [[11.168743561363526,7.716026908252903,7.554203384563003],[10.446928979243017,8.51246117974981,7.890791051973746],0.16],
        [[10.446928979243017,8.51246117974981,7.890791051973746],[9.537389544697556,9.023803458662552,8.31491625569626],0.16],
        [[9.537389544697556,9.023803458662552,8.31491625569626],[8.529157314714324,9.2,8.785062665736135],0.16],
        [[8.529157314714324,9.2,8.785062665736135],[7.520925084731092,9.023803458662552,9.255209075776007],0.16],
        [[7.520925084731092,9.023803458662552,9.255209075776007],[6.611385650185631,8.51246117974981,9.679334279498523],0.16],
        [[6.611385650185631,8.51246117974981,9.679334279498523],[5.889571068065122,7.716026908252903,10.015921946909266],0.16],
        [[5.889571068065122,7.716026908252903,10.015921946909266],[5.426137578845437,6.712461179749811,10.232024531977897],0.16],
        [[5.426137578845437,6.712461179749811,10.232024531977897],[5.266449281382384,5.6,10.306488408002652],0.16],
        [[5.266449281382384,0,10.306488408002652],[5.266449281382384,5.6,10.306488408002652],0.16],
        [[11.791865348046263,0,7.263636923469616],[11.791865348046263,5.6,7.263636923469616],0.16]
      ],
      color: 'f6f3ea'
    },
    { t: 'steps', mass: 0, edge: 0, w: 4, h: 0.5, n: 3, out: 1.6 }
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
