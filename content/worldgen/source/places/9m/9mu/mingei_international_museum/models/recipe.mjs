// Mingei International Museum: The House of Charm in Balboa Park: cream Spanish Colonial stucco with two open bell gables, a curved central parapet, round corner turrets and a deep arched entrance, with an arcade along El Prado.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mingei_international_museum',
  title: 'Mingei International Museum',
  anchor: [-117.15109509,32.73108865],
  heading: -90,
  description: 'The House of Charm in Balboa Park: cream Spanish Colonial stucco with two open bell gables, a curved central parapet, round corner turrets and a deep arched entrance, with an arcade along El Prado.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[1.36,-9.81],[1.36,-16.09],[-5.17,-16.09],[-5.17,-13.58],[-16.48,-13.58],[-16.48,-24.63],[-29.04,-24.63],[-29.04,-13.08],[-30.04,-13.08],[-30.04,-9.56],[-29.54,-9.56],[-29.54,5.51],[-31.55,5.51],[-31.3,18.07],[-17.23,18.07],[-17.23,19.32],[-26.78,19.32],[-26.78,24.85],[31.75,24.6],[31.75,18.82],[28.23,18.82],[27.98,-9.81]]
    }
  ],
  parts: []
};

const design = {
  front: 20,
  ground: false,
  tone: { wall: 'dccfb4', trim: 'e9e0c8', roof: 'a7553c', base: 'b4a488', glass: '36434a', door: '3a2c22' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: 2,
      face: { style: 'arched', bay: 4.4, w: 1.5, rows: { "1": { head: 'flat', h: 0.45 } } },
      faces: { "20": 'blank' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9, color: 'a99c8a' }
    },
    {
      of: { rect: [27.8,4,3.6,21,0] },
      h: 13,
      floors: [6,5],
      y: 0.02,
      face: { style: 'arched', n: 1, w: 0.9 },
      faces: { "1": 'blank' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.4, color: 'a99c8a' }
    },
    {
      of: { rect: [27.9,-3.9,4.6,5.8,0] },
      h: 16.2,
      floors: 1,
      y: 0.02,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [27.9,11.9,4.6,5.8,0] },
      h: 17.4,
      floors: 1,
      y: 0.02,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    },
    { of: { rect: [0.5,26.5,55,4,0] }, h: 5.6, floors: 1, face: 'blank', hidden: true }
  ],
  parts: [
    { t: 'arcade', near: 1, edge: 17, depth: 0, h: 5.4, bay: 4.6, w: 3.2, thick: 0.6 },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[27.9,16.2,-5.8500000000000005,1.6,3.6,1,0],[27.9,16.2,-1.95,1.6,3.6,1,0],[27.9,19.099999999999998,-3.9,1.6,0.9,3,0],[27.9,20,-3.9,1.9,0.45,5.4,0],[27.9,20.45,-3.9,1.3,1.1,2.75,0]]
    },
    {
      t: 'turned',
      near: 1,
      at: [27.9,-3.9],
      n: 8,
      slot: 'trim',
      layers: [[21.549999999999997,1.1],[22.1,0.9],[22.5,0.4],[23.1,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [27.9,-3.9],
      n: 8,
      slot: 'trim',
      color: '6e5530',
      layers: [[17.5,0.65],[18.5,0.35],[18.7,0.05]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[27.9,17.4,9.950000000000001,1.6,3.6,1,0],[27.9,17.4,13.85,1.6,3.6,1,0],[27.9,20.299999999999997,11.9,1.6,0.9,3,0],[27.9,21.2,11.9,1.9,0.45,5.4,0],[27.9,21.65,11.9,1.3,1.1,2.75,0]]
    },
    {
      t: 'turned',
      near: 1,
      at: [27.9,11.9],
      n: 8,
      slot: 'trim',
      layers: [[22.75,1.1],[23.299999999999997,0.9],[23.7,0.4],[24.299999999999997,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [27.9,11.9],
      n: 8,
      slot: 'trim',
      color: '6e5530',
      layers: [[18.7,0.65],[19.7,0.35],[19.9,0.05]]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'dccfb4',
      faces: [
        [[29.66,13,4],[29.66,13,5.4],[29.66,17.1,5.4],[29.66,17.4,4]],
        [[29.66,13,5.4],[29.66,13,6.1],[29.66,16.2,6.1],[29.66,17.1,5.4]],
        [[29.66,13,6.1],[29.66,13,6.3],[29.66,15.2,6.3],[29.66,16.2,6.1]],
        [[29.66,13,6.3],[29.66,13,7.6],[29.66,15,7.6],[29.66,15.2,6.3]],
        [[29.66,13,7.6],[29.66,13,8.4],[29.66,14.2,8.4],[29.66,15,7.6]],
        [[29.66,13,8.4],[29.66,13,8.9],[29.66,13,8.9],[29.66,14.2,8.4]],
        [[29.66,13,4],[29.66,13,2.6],[29.66,17.1,2.6],[29.66,17.4,4]],
        [[29.66,13,2.6],[29.66,13,1.9],[29.66,16.2,1.9],[29.66,17.1,2.6]],
        [[29.66,13,1.9],[29.66,13,1.7000000000000002],[29.66,15.2,1.7000000000000002],[29.66,16.2,1.9]],
        [[29.66,13,1.7000000000000002],[29.66,13,0.3999999999999999],[29.66,15,0.3999999999999999],[29.66,15.2,1.7000000000000002]],
        [[29.66,13,0.3999999999999999],[29.66,13,-0.40000000000000036],[29.66,14.2,-0.40000000000000036],[29.66,15,0.3999999999999999]],
        [[29.66,13,-0.40000000000000036],[29.66,13,-0.9000000000000004],[29.66,13,-0.9000000000000004],[29.66,14.2,-0.40000000000000036]]
      ]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: 'e9e0c8',
      lines: [
        [[29.7,17.4,4],[29.7,17.1,5.4],0.22],
        [[29.7,17.1,5.4],[29.7,16.2,6.1],0.22],
        [[29.7,16.2,6.1],[29.7,15.2,6.3],0.22],
        [[29.7,15.2,6.3],[29.7,15,7.6],0.22],
        [[29.7,15,7.6],[29.7,14.2,8.4],0.22],
        [[29.7,14.2,8.4],[29.7,13,8.9],0.22],
        [[29.7,17.4,4],[29.7,17.1,2.6],0.22],
        [[29.7,17.1,2.6],[29.7,16.2,1.9],0.22],
        [[29.7,16.2,1.9],[29.7,15.2,1.7000000000000002],0.22],
        [[29.7,15.2,1.7000000000000002],[29.7,15,0.3999999999999999],0.22],
        [[29.7,15,0.3999999999999999],[29.7,14.2,-0.40000000000000036],0.22],
        [[29.7,14.2,-0.40000000000000036],[29.7,13,-0.9000000000000004],0.22]
      ]
    },
    {
      t: 'turned',
      near: 1,
      at: [29.6,-3.6],
      n: 8,
      slot: 'wall',
      layers: [[5.6,0.5],[6.6,1.9],[10.8,1.9],[11.1,2.3],[11.5,2.3],[11.7,1.8],[12.8,1.5],[13.6,0.7],[14.1,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [29.6,11.6],
      n: 8,
      slot: 'wall',
      layers: [[5.6,0.5],[6.6,1.9],[10.8,1.9],[11.1,2.3],[11.5,2.3],[11.7,1.8],[12.8,1.5],[13.6,0.7],[14.1,0.05]]
    },
    {
      t: 'portal',
      near: 1,
      mass: 1,
      edge: 1,
      w: 6,
      h: 6,
      d: 0.8,
      doorW: 3.6,
      doorH: 4.8,
      rise: 0.6,
      roofColor: 'e9e0c8'
    },
    { t: 'balcony', mass: 1, edge: 1, y: 6.9, w: 4.6, depth: 0.9 },
    { t: 'window', mass: 1, edge: 1, y: 7.2, w: 1.8, h: 2.8 },
    { t: 'window', mass: 1, edge: 1, x: 2.5, y: 9.6, w: 1, h: 1, head: 'round' }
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
