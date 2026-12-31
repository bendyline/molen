// Archaeological Museum of Murcia: Murcia archaeological museum on Alfonso X: cream walls with ochre stone surrounds and a brick top storey, a taller central pavilion with a pediment, carved doorway and balcony, behind two stone gate piers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_murcia',
  title: 'Archaeological Museum of Murcia',
  anchor: [-1.13068685,37.98967321],
  heading: -6.71,
  description: 'Murcia archaeological museum on Alfonso X: cream walls with ochre stone surrounds and a brick top storey, a taller central pavilion with a pediment, carved doorway and balcony, behind two stone gate piers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e6dcc4', wall2: 'ad5a40', trim: 'c9a260', roof: '8e5038', base: 'a08c70', glass: '333c42', door: '3a2a1e' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-21.2,-0.1,15.2,30.4,0] },
      h: 9.4,
      floors: 2,
      face: { style: 'palazzo', bay: 4, w: 1.35, h: 0.55, surround: 'pediment', trim: 'c9a260' },
      base: { h: 1.4, out: 0.15 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'c9a260',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-21.2,-0.1,15.2,30.4,0] },
      y: 9.4,
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.55 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.7 }
    },
    {
      of: { rect: [-2.4,11,22.4,8,0] },
      h: 9.4,
      floors: 2,
      face: { style: 'palazzo', bay: 4, w: 1.35, h: 0.55, surround: 'pediment', trim: 'c9a260' },
      base: { h: 1.4, out: 0.15 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'c9a260',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-2.4,11,22.4,8,0] },
      y: 9.4,
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.55 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.7 }
    },
    {
      of: { rect: [-2.4,-11.3,22.4,8,0] },
      h: 9.4,
      floors: 2,
      face: { style: 'palazzo', bay: 4, w: 1.35, h: 0.55, surround: 'pediment', trim: 'c9a260' },
      base: { h: 1.4, out: 0.15 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'c9a260',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-2.4,-11.3,22.4,8,0] },
      y: 9.4,
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.55 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.7 }
    },
    {
      of: { rect: [18.6,-0.15,19.6,26.7,0] },
      h: 9.4,
      floors: 2,
      face: { style: 'palazzo', bay: 4, w: 1.35, h: 0.55, surround: 'pediment', trim: 'c9a260' },
      base: { h: 1.4, out: 0.15 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'c9a260',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [18.6,-0.15,19.6,26.7,0] },
      y: 9.4,
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.55 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.7 }
    },
    {
      of: { rect: [-2.5,12.7,12.2,7.4,0] },
      h: 15,
      floors: [5,5,4.6],
      y: 0.02,
      color: 'd8c194',
      face: { style: 'palazzo', bay: 3.4, w: 1.2, rows: { "2": { h: 0.5, head: 'flat' } } },
      faces: { "2": { style: 'palazzo', bay: 4, w: 1.1, rows: { "0": 'blank', "1": 'blank' } } },
      base: { h: 1.4, out: 0.15 },
      quoins: 'c9a260',
      courses: [2],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 18, dir: 90 }
    }
  ],
  parts: [
    { t: 'portal', mass: 8, edge: 2, w: 5, h: 6, d: 0.7, doorW: 2.4, doorH: 4, rise: 1, roofColor: 'c9a260' },
    { t: 'balcony', mass: 8, edge: 2, y: 6.2, w: 6, depth: 1.1 },
    { t: 'window', mass: 8, edge: 2, y: 6.6, w: 1.7, h: 3.2, head: 'round' },
    { t: 'box', at: [-2.5,10.1,16.55], size: [2.4,1,0.25], slot: 'trim' },
    {
      t: 'boxes',
      slot: 'base',
      at: [[-7,0,21,1.7,5,1.7,0],[2,0,21,1.7,5,1.7,0],[-7,5,21,2.1,0.5,2.1,0],[2,5,21,2.1,0.5,2.1,0]]
    },
    {
      t: 'rods',
      color: '2a2c2e',
      near: 1,
      lines: [
        [[-22,0,21],[-22,2.6,21],0.04],
        [[-21.5,0,21],[-21.5,2.6,21],0.04],
        [[-21,0,21],[-21,2.6,21],0.04],
        [[-20.5,0,21],[-20.5,2.6,21],0.04],
        [[-20,0,21],[-20,2.6,21],0.04],
        [[-19.5,0,21],[-19.5,2.6,21],0.04],
        [[-19,0,21],[-19,2.6,21],0.04],
        [[-18.5,0,21],[-18.5,2.6,21],0.04],
        [[-18,0,21],[-18,2.6,21],0.04],
        [[-17.5,0,21],[-17.5,2.6,21],0.04],
        [[-17,0,21],[-17,2.6,21],0.04],
        [[-16.5,0,21],[-16.5,2.6,21],0.04],
        [[-16,0,21],[-16,2.6,21],0.04],
        [[-15.5,0,21],[-15.5,2.6,21],0.04],
        [[-15,0,21],[-15,2.6,21],0.04],
        [[-14.5,0,21],[-14.5,2.6,21],0.04],
        [[-14,0,21],[-14,2.6,21],0.04],
        [[-13.5,0,21],[-13.5,2.6,21],0.04],
        [[-13,0,21],[-13,2.6,21],0.04],
        [[-12.5,0,21],[-12.5,2.6,21],0.04],
        [[-12,0,21],[-12,2.6,21],0.04],
        [[-11.5,0,21],[-11.5,2.6,21],0.04],
        [[-11,0,21],[-11,2.6,21],0.04],
        [[-10.5,0,21],[-10.5,2.6,21],0.04],
        [[-10,0,21],[-10,2.6,21],0.04],
        [[-9.5,0,21],[-9.5,2.6,21],0.04],
        [[-9,0,21],[-9,2.6,21],0.04],
        [[-8.5,0,21],[-8.5,2.6,21],0.04],
        [[-8,0,21],[-8,2.6,21],0.04],
        [[-7.5,0,21],[-7.5,2.6,21],0.04],
        [[3.2,0,21],[3.2,2.6,21],0.04],
        [[3.7,0,21],[3.7,2.6,21],0.04],
        [[4.2,0,21],[4.2,2.6,21],0.04],
        [[4.7,0,21],[4.7,2.6,21],0.04],
        [[5.2,0,21],[5.2,2.6,21],0.04],
        [[5.7,0,21],[5.7,2.6,21],0.04],
        [[6.2,0,21],[6.2,2.6,21],0.04],
        [[6.7,0,21],[6.7,2.6,21],0.04],
        [[7.2,0,21],[7.2,2.6,21],0.04],
        [[7.7,0,21],[7.7,2.6,21],0.04],
        [[8.2,0,21],[8.2,2.6,21],0.04],
        [[8.7,0,21],[8.7,2.6,21],0.04],
        [[9.2,0,21],[9.2,2.6,21],0.04],
        [[9.7,0,21],[9.7,2.6,21],0.04],
        [[10.2,0,21],[10.2,2.6,21],0.04],
        [[10.7,0,21],[10.7,2.6,21],0.04],
        [[11.2,0,21],[11.2,2.6,21],0.04],
        [[11.7,0,21],[11.7,2.6,21],0.04],
        [[12.2,0,21],[12.2,2.6,21],0.04],
        [[12.7,0,21],[12.7,2.6,21],0.04],
        [[13.2,0,21],[13.2,2.6,21],0.04],
        [[13.7,0,21],[13.7,2.6,21],0.04],
        [[14.2,0,21],[14.2,2.6,21],0.04],
        [[14.7,0,21],[14.7,2.6,21],0.04],
        [[15.2,0,21],[15.2,2.6,21],0.04],
        [[15.7,0,21],[15.7,2.6,21],0.04],
        [[16.2,0,21],[16.2,2.6,21],0.04],
        [[16.7,0,21],[16.7,2.6,21],0.04],
        [[17.2,0,21],[17.2,2.6,21],0.04],
        [[17.7,0,21],[17.7,2.6,21],0.04],
        [[-22,2.3,21],[-7.8,2.3,21],0.05],
        [[2.8,2.3,21],[18,2.3,21],0.05]
      ]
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
