// Old St. Ferdinand Shrine: Old St. Ferdinand Shrine in Florissant, Missouri: a red-brick church with a central front steeple, slate-green belfry and spire, flanked by the brick convent and rectory, with the old schoolhouse and its little cupola nearby.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_st_ferdinand_shrine',
  title: 'Old St. Ferdinand Shrine',
  anchor: [-90.33420566,38.79677366],
  heading: 168.69006753,
  description: 'Old St. Ferdinand Shrine in Florissant, Missouri: a red-brick church with a central front steeple, slate-green belfry and spire, flanked by the brick convent and rectory, with the old schoolhouse and its little cupola nearby.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8e3e30', trim: 'e8e2d4', roof: '56606a', base: 'b4ada0', glass: '2c3844', door: 'e8e4da' },
  mat: { wall: 'brick', roof: 'slate', trim: 'wood_painted_lap', base: 'stone_limestone' },
  masses: [
    {
      of: {
        ring: [[-10.605,-17.261],[-19.089,-8.777000000000001],[3.5349999999999993,13.846999999999998],[12.018999999999998,5.3629999999999995]]
      },
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.3, h: 0.62, frame: 'e8e2d4' },
      faces: { "0": 'blank' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 36, over: 0.3, gableColor: '8e3e30' },
      y: 0.02
    },
    {
      of: {
        ring: [[10.251499999999998,7.130499999999999],[5.302499999999999,12.0795],[8.837499999999999,15.6145],[13.786499999999998,10.6655]]
      },
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30 },
      y: 0.02
    },
    {
      of: {
        ring: [[-9.190999999999999,1.1209999999999996],[-18.381999999999998,10.312],[-9.190999999999999,19.503],[0,10.312]]
      },
      h: 7.2,
      floors: 2,
      face: { style: 'georgian', bay: 2.6, w: 1, frame: 'e8e2d4' },
      base: { h: 0.8 },
      cornice: 'simple',
      corniceColor: 'e8e2d4',
      roof: { type: 'gable', pitch: 34, over: 0.35, gableColor: '8e3e30' },
      y: 0.02
    },
    {
      of: {
        ring: [[9.898,-17.968],[-0.7069999999999999,-7.3629999999999995],[8.484,1.8279999999999998],[19.089,-8.777000000000001]]
      },
      h: 7.2,
      floors: 2,
      face: { style: 'georgian', bay: 2.6, w: 1, frame: 'e8e2d4' },
      base: { h: 0.8 },
      cornice: 'simple',
      corniceColor: 'e8e2d4',
      roof: { type: 'gable', pitch: 34, over: 0.35, gableColor: '8e3e30' },
      y: 0.02
    },
    {
      of: { ring: [[18.67,-18.48],[24.06,-25.23],[5.67,-40.07],[0.32,-33.54]] },
      h: 11,
      floors: [5,5],
      face: { style: 'arched', bay: 2.8, w: 1.2, h: 0.58, surround: 'arch', frame: 'e8e2d4' },
      base: { h: 0.7 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, coping: '6b7670' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-15.200499999999998,-13.372499999999999],
      w: 4.2,
      h: 13.5,
      deg: -135,
      stages: [2,1],
      shrink: 0.95,
      belfry: false,
      cornice: 'corbel',
      top: 'none'
    },
    {
      t: 'prism',
      of: { ring: [[-15.2005,-15.9177],[-17.7457,-13.3725],[-15.2005,-10.8273],[-12.6553,-13.372499999999999]] },
      y: 13.5,
      h: 3.4,
      slot: 'roof',
      color: '5d7a72'
    },
    {
      t: 'prism',
      of: {
        ring: [[-15.2005,-15.6349],[-17.4629,-13.3725],[-15.200499999999998,-11.1101],[-12.938099999999999,-13.372499999999999]]
      },
      y: 16.9,
      h: 0.35,
      slot: 'trim'
    },
    {
      t: 'turned',
      at: [-15.200499999999998,-13.372499999999999],
      n: 8,
      slot: 'roof',
      color: '5d7a72',
      layers: [[17.2,1.9],[18,1.25],[18.9,1],[25,0.06]]
    },
    { t: 'finial', at: [-15.200499999999998,-13.372499999999999], y: 24.8, h: 1.6, kind: 'cross' },
    { t: 'boxes', slot: 'door', color: '24282c', at: [[-16.51552,14.1,-14.687520000000001,1.4,2.1,0.14,-135]] },
    { t: 'boxes', slot: 'trim', color: 'e8e2d4', at: [[-16.727619999999998,10.9,-14.89962,1.7,1.7,0.1,-135]] },
    { t: 'boxes', slot: 'glass', color: '2c3844', at: [[-16.78418,11.15,-14.956179999999998,1.2,1.2,0.1,-135]] },
    { t: 'door', mass: 0, edge: 0, w: 2.4, h: 4.2, head: 'round', surround: 'arch', steps: 3 },
    { t: 'window', mass: 0, edge: 0, x: 2, y: 2, w: 1.4, h: 3.8, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 10, y: 2, w: 1.4, h: 3.8, head: 'round' },
    { t: 'dormers', mass: 2, edge: 0, n: 3, w: 1, h: 1.2, roof: 'gable' },
    { t: 'dormers', mass: 3, edge: 0, n: 3, w: 1, h: 1.2, roof: 'gable' },
    {
      t: 'portico',
      mass: 2,
      edge: 0,
      w: 4,
      depth: 2,
      h: 6,
      n: 4,
      r: 0.14,
      order: 'doric',
      ped: 1,
      steps: 2,
      color: 'e8e2d4'
    },
    {
      t: 'portico',
      mass: 3,
      edge: 0,
      w: 4,
      depth: 2,
      h: 6,
      n: 4,
      r: 0.14,
      order: 'doric',
      ped: 1,
      steps: 2,
      color: 'e8e2d4'
    },
    { t: 'turned', at: [12.2,-29.3], n: 8, slot: 'trim', layers: [[11.4,1],[13.2,1],[13.4,1.3]] },
    { t: 'turned', at: [12.2,-29.3], n: 8, slot: 'roof', layers: [[13.4,1.3],[14.6,0.1]] },
    { t: 'finial', at: [12.2,-29.3], y: 14.5, h: 1.2, kind: 'cross' }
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
