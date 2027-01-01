// Nüwa Palace: Nüwa Palace (Wahuanggong): a temple on a narrow terrace against a cliff of Phoenix Mountain. The main pavilion rises in three timber storeys with deep eaves over a brick base; a gatehouse with an arched passage and stacked roofs closes the end of the terrace.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nuwa_palace',
  title: 'Nüwa Palace',
  anchor: [113.61725696,36.64328022],
  heading: 81.14204124,
  description: 'Nüwa Palace (Wahuanggong): a temple on a narrow terrace against a cliff of Phoenix Mountain. The main pavilion rises in three timber storeys with deep eaves over a brick base; a gatehouse with an arched passage and stacked roofs closes the end of the terrace.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -55.2,
    z: -33.8,
    step: 6,
    nx: 20,
    h: [-7.4,-1.6,2.7,6.9,10.1,12.3,14.6,16.4,18.1,19.5,20.1,20.7,18.9,16.3,13.3,8.1,3.1,-1.6,-5.9,-10,-8.8,-2.8,1.8,6.4,9.5,11.6,13.8,15.5,17.2,18.5,19.3,20,17.6,14.8,11.1,5.2,-0.5,-5.6,-10.5,-14.9,-10.3,-4.4,0.4,5.1,7.8,10.1,12.2,13.8,15.6,16.9,18.1,19.1,16.2,13.3,8.6,2,-4.4,-10.3,-15.8,-20.7,-12.1,-5.9,-1,3.9,6.2,8.4,10.3,11.7,13.2,14,14.7,14.8,12,9.3,4.1,-2.5,-9.1,-15.2,-21.4,-26.7,-16.4,-10.4,-4.8,0.3,3.1,5.9,7.9,9.4,10.6,10.9,11.2,10.2,7,3.8,-2.2,-8.9,-15.6,-22,-28.4,-33.6,-20.8,-14.9,-9.2,-4.3,-1.4,1.5,2.9,3.9,4.8,4.8,5.1,3.7,0.7,-2.1,-8.5,-15.4,-22.2,-29,-35.6,-40.8,-25.7,-20,-14,-9.1,-5.9,-2.9,-2.2,-1.9,-1.8,-2.7,-3.3,-5.8,-9.2,-12.8,-18.7,-24.8,-30.7,-36.8,-43.1,-47.9,-31.3,-26.1,-20.8,-16.9,-14,-10.9,-10.3,-9.7,-9.7,-10.8,-12,-15.5,-19.3,-23.5,-29.2,-34.9,-40.2,-45.3,-50.7,-54.7,-37.1,-32.5,-27.7,-24.9,-22.7,-20.7,-20.5,-20.1,-20.6,-21.6,-22.7,-26.1,-29.7,-33.9,-39.3,-44.8,-49.3,-53.6,-57.8,-61.4]
  }
};

const design = {
  front: 2,
  tone: {
    wall: 'b8a282',
    wall2: '7e3428',
    trim: 'a9987c',
    base: 'a8977b',
    roof: '6e6f64',
    roof2: '7f8160',
    glass: '4a352c',
    door: '9c3a2c',
    gold: 'a98c45'
  },
  mat: {
    wall: 'brick',
    wall2: 'wood_painted_lap',
    trim: 'stone_ashlar',
    base: 'stone_ashlar',
    roof: 'tile_ceramic',
    roof2: 'tile_glazed'
  },
  masses: [
    {
      of: { ring: [[-41,3.5],[-30,8],[30,8],[41,3.5],[41,-12],[-41,-12]] },
      h: 7,
      floors: 1,
      slot: 'base',
      color: 'b09d7e',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [0,-6.5,26,10,0] },
      y: 7,
      h: 5.4,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.9, h: 0.6, sillAt: 0.02, glass: '3a2c25', surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-6.5,21,7.6,0] },
      y: 12.4,
      h: 3.7,
      floors: 1,
      color: '7e3428',
      face: { style: 'shoji', bay: 3, w: 2.3, h: 0.7, glass: '4a352c', frame: '9c3a2c' },
      pilasters: { bay: 3, w: 0.36, d: 0.22, color: '9c3a2c', caps: false, under: 0.05 },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 2.6, over: 1.9, top: 1.3, lift: 0.7, trim: '4f6a5c', slot: 'roof2' }
    },
    {
      of: { rect: [0,-6.5,19,6.6,0] },
      y: 16.9,
      h: 3.5,
      floors: 1,
      color: '7e3428',
      face: { style: 'shoji', bay: 3, w: 2.3, h: 0.7, glass: '4a352c', frame: '9c3a2c' },
      pilasters: { bay: 3, w: 0.36, d: 0.22, color: '9c3a2c', caps: false, under: 0.05 },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 2.4, over: 1.8, top: 1.2, lift: 0.7, trim: '4f6a5c', slot: 'roof2' }
    },
    {
      of: { rect: [0,-6.5,17,5.6,0] },
      y: 21.2,
      h: 3.2,
      floors: 1,
      color: '7e3428',
      face: { style: 'shoji', bay: 3, w: 2.3, h: 0.7, glass: '4a352c', frame: '9c3a2c' },
      pilasters: { bay: 3, w: 0.36, d: 0.22, color: '9c3a2c', caps: false, under: 0.05 },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', slot: 'roof2', rise: 4.4, over: 2, lift: 0.9, gablet: 0.5, trim: '4f6a5c', gableColor: '9c3a2c' }
    },
    {
      of: { rect: [-26,-5.1,8.6,11,0] },
      y: 7,
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-26,-5.1,6.6,8.8,0] },
      y: 12.6,
      h: 2.8,
      floors: 1,
      color: '7e3428',
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, glass: '3a2c25', frame: '9c3a2c' },
      pilasters: { bay: 2.8, w: 0.36, d: 0.22, color: '9c3a2c', caps: false, under: 0.05 },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 2.2, over: 1.7, top: 1.1, lift: 0.7, trim: '4f6a5c' }
    },
    {
      of: { rect: [-26,-5.1,4.8,6.6,0] },
      y: 16.2,
      h: 2.4,
      floors: 1,
      color: '7e3428',
      face: { style: 'shoji', bay: 2.4, w: 1.9, h: 0.7, glass: '3a2c25', frame: '9c3a2c' },
      pilasters: { bay: 2.4, w: 0.36, d: 0.22, color: '9c3a2c', caps: false, under: 0.05 },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3, over: 1.5, lift: 0.8, gablet: 0.5, trim: '4f6a5c', gableColor: '9c3a2c' }
    },
    {
      of: { rect: [25,-5.5,9,9,0] },
      y: 7,
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.6, h: 0.56, glass: '3a2c25' },
      cornice: 'simple',
      roof: { type: 'flared', rise: 2, over: 1.6, top: 1, lift: 0.7, trim: '4f6a5c' }
    },
    {
      of: { rect: [25,-5.5,6.8,6.8,0] },
      y: 12.8,
      h: 3.1,
      floors: 1,
      color: '7e3428',
      face: { style: 'shoji', bay: 3, w: 2.3, h: 0.7, glass: '4a352c', frame: '9c3a2c' },
      pilasters: { bay: 3, w: 0.36, d: 0.22, color: '9c3a2c', caps: false, under: 0.05 },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.6, over: 1.7, lift: 0.8, gablet: 0.5, trim: '4f6a5c', gableColor: '9c3a2c' }
    },
    {
      of: { rect: [-16.4,4.5,7,4.4,0] },
      y: 7,
      h: 3.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.6, h: 0.7, glass: '4a352c', frame: '9c3a2c' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.4, over: 1, lift: 0.5, trim: '4f6a5c' }
    },
    {
      of: { rect: [16.4,4.5,7,4.4,0] },
      y: 7,
      h: 3.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.6, h: 0.7, glass: '4a352c', frame: '9c3a2c' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.4, over: 1, lift: 0.5, trim: '4f6a5c' }
    },
    {
      of: { rect: [-34.4,-5.1,0.8,7,0] },
      y: 11.2,
      h: 0.4,
      floors: 1,
      color: '7e3428',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, rise: 1, over: 1.2, trim: '4f6a5c' }
    }
  ],
  parts: [
    {
      t: 'rock',
      at: [-29,-19],
      w: 44,
      d: 17,
      h: 13.65,
      seed: 4,
      shape: [[0,1],[0.5,0.95],[1,0.8]],
      rough: 0.08,
      color: 'cdb592'
    },
    {
      t: 'rock',
      at: [-6,-20.5],
      w: 46,
      d: 18,
      h: 19.95,
      seed: 9,
      shape: [[0,1],[0.5,0.95],[1,0.8]],
      rough: 0.08,
      color: 'cdb592'
    },
    {
      t: 'rock',
      at: [15,-20.5],
      w: 46,
      d: 18,
      h: 17.85,
      seed: 21,
      shape: [[0,1],[0.5,0.95],[1,0.8]],
      rough: 0.08,
      color: 'cdb592'
    },
    {
      t: 'rock',
      at: [36,-18.5],
      w: 36,
      d: 17,
      h: 10.5,
      seed: 13,
      shape: [[0,1],[0.5,0.95],[1,0.8]],
      rough: 0.08,
      color: 'cdb592'
    },
    { t: 'door', mass: 5, edge: 3, w: 3, h: 3.8, head: 'round', surround: 'arch', color: '3a2c25' },
    { t: 'door', mass: 5, edge: 0, w: 1.4, h: 2.4, head: 'round', color: '3a2c25' },
    { t: 'turned', at: [-34.4,-7.9], n: 8, slot: 'trim', color: 'a8402f', layers: [[7,0.3],[11.2,0.26]] },
    { t: 'turned', at: [-34.4,-2.3], n: 8, slot: 'trim', color: 'a8402f', layers: [[7,0.3],[11.2,0.26]] },
    { t: 'boxes', slot: 'trim', color: '3f5f8a', at: [[-34.4,10.4,-5.1,0.4,0.75,7.2,0]] }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
