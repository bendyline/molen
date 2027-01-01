// Yanmen Pass: The fortress of Yanmen Pass on the inner Great Wall in Shanxi: a ring of battlemented wall climbing between two arched gates with double-eaved gate towers, a tiered brick pagoda on the northern hill, and a small shrine inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yanmen_pass',
  title: 'Yanmen Pass',
  anchor: [112.8618673,39.1872685],
  heading: 0,
  description: 'The fortress of Yanmen Pass on the inner Great Wall in Shanxi: a ring of battlemented wall climbing between two arched gates with double-eaved gate towers, a tiered brick pagoda on the northern hill, and a small shrine inside.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -142.1,
    z: -177.3,
    step: 15,
    nx: 23,
    h: [-28.3,-26.4,-23.6,-20.9,-17.1,-11.3,-4.5,2.9,9.4,13.3,16.3,18.9,21.7,25.4,29.9,34.9,39,42.9,47.1,50.6,51,48,42.3,-26.3,-25.1,-23.4,-21.6,-18.8,-14,-8.1,-1.5,4.5,8.6,11.7,14.8,17.8,22.1,28.1,34.5,40.2,44.9,49.7,53.4,54.1,51.4,45.7,-24.7,-24.6,-23.8,-22.9,-20.7,-16.7,-11.8,-5.3,0.6,5,8.6,11.7,14.8,19.2,26.4,33.9,40.5,46.2,51.3,54.7,55.1,52.9,48.5,-23.2,-23.9,-24,-23.4,-21.6,-18.4,-13.9,-8,-2.6,1.3,5.3,8.7,12.1,17.3,25.1,33.1,40.1,46.4,51,53.5,54,52.8,48.7,-21.6,-22.4,-22.9,-22.1,-20.7,-18.1,-14.3,-9.3,-4.8,-1.4,2,5.6,10.1,16.6,24.4,32.5,39.2,44.8,48.7,50.5,50.7,49.8,45.6,-19.5,-19.6,-20.1,-19.8,-18.3,-15.9,-13.2,-10.1,-7,-4.1,-1.1,2.7,8,15.3,23.4,31.4,37.2,41.3,44.6,46.7,46.6,44.7,39.7,-16.9,-16.5,-16.7,-16.6,-15.2,-13.4,-11.9,-10.2,-8.2,-5.7,-2.8,1.4,7,14.1,22.1,29.4,34.3,37.5,40.3,41.7,41,38.7,33.8,-14.3,-14.5,-14,-13.5,-12.7,-11.3,-10.9,-9.8,-8,-6.1,-3.3,0.8,6.1,12.7,20.2,26.5,30.5,33.3,35.3,35.8,34.5,32.5,28.5,-11.6,-12.3,-12.2,-11.6,-11.2,-10.3,-9.6,-8.6,-7.3,-5.7,-2.6,1.3,5.6,11.5,18.3,23.6,26.8,28.7,29.8,29.9,28.4,26.4,22.7,-8.2,-9.4,-10.3,-10.2,-9.6,-9,-8.2,-7.1,-5.9,-4.6,-1.8,1.5,5,9.9,15.8,21.1,23.9,24.5,24.9,24.7,23.1,20.6,15.9,-3.9,-5.6,-7.2,-7.7,-7.4,-6.7,-6.3,-5.2,-3.9,-2.9,-1.2,1.5,4.6,8.4,13.5,18.2,20.4,20.5,20.4,20.4,18.7,15.2,9.7,0.6,-1,-2.4,-3,-3.3,-3.4,-3.3,-2.5,-1.7,-1.1,-0.5,1.3,4.2,7.2,11.3,15.3,17.6,17.4,17,16.8,14.1,10.1,4.9,5.5,4.9,4.1,3.1,2.2,1.3,0.6,0.5,0.6,0.4,0.2,1.1,3.6,6.9,10.4,13.5,15.5,15.9,15.3,13.8,10.1,5.6,0.7,11.4,11.6,11.4,10.4,8.5,6.8,5.6,3.9,2.8,2.1,1.4,1.8,4,7.6,11.3,13.6,14.9,15.9,14.4,11.1,7,2.4,-2.8,17.8,18.3,18.3,17.6,15.3,12.8,10.7,7.7,5.4,4.4,3.5,3.6,5.6,9.4,13.5,15.7,17,17.6,15.1,10.4,5.4,0.7,-4.9,23.9,24.5,24.3,23.7,22.1,18.9,14.8,10.8,8.3,7.3,6.8,7.1,8.7,12.1,16.2,18.9,20.5,20.7,17.9,12.8,6.7,1.2,-4.6,29.5,30.1,29.6,28.8,27.4,23.5,17.6,13.1,11.2,10.4,10.1,10.7,12.1,14.5,17.9,21.2,23.2,23.7,22,18.3,11.7,5.3,-1.7,34.1,34.9,34.7,33.2,30.3,25.3,19.5,14.9,12.8,12.5,13,13.8,14.8,16.5,19.1,22.2,24.6,25.6,25.7,24.2,19.4,12,2.2,37.6,39.2,38.8,36.1,31.6,25.8,20.3,15.7,13.6,13.9,15.2,16.6,17.8,19.1,21.3,24.1,26.5,27.9,28.9,28.6,24.5,16.5,5.2,40.9,42.7,41.9,38.2,32.9,26.8,21,16.2,14.1,14.6,16.7,19.3,21.4,23.4,25.5,28.1,30.5,31.9,32,30.2,24.9,16.6,5.7,44.7,45.8,44.4,40.5,34.7,28.4,22.5,17.8,15.3,15.9,18.5,21.8,25.3,28.3,30.5,33.2,35.9,37.1,35,30.1,22.9,14.4,4,49,48.9,46.5,42.3,35.9,29.6,24.6,20.6,18.3,18.6,21,24.7,28.7,32.4,35.4,38.5,41.4,41.7,37.7,30.8,21.8,12.5,1.9,52.4,51,48,43.5,37,30.9,26.6,23.6,21.8,21.6,23.6,26.9,31,35.2,39,42.9,45.3,44.2,39.1,31.1,21.1,10.8,-0.1,53.9,52.3,49.3,44.5,38,31.9,27.8,25.3,24.1,24.2,25.8,28.6,32.5,37,41.3,45.1,46.6,44.5,38.3,29.3,19.1,8.8,-1.3,54.7,53.5,50.3,45,38.7,32.9,28.9,26.6,25.9,26.5,27.7,30.1,33.7,38.3,42.8,45.6,46.3,43.7,36.7,27,16.9,7.2,-2.1]
  }
};

const design = {
  front: 0,
  bury: 3.5,
  tone: {
    wall: 'b7a084',
    wall2: 'b99a72',
    trim: 'a98f70',
    roof: '6d6862',
    base: 'a8937a',
    glass: '3a2e26',
    door: '5e3426',
    gold: '8a7a5c'
  },
  mat: {
    wall: 'brick',
    wall2: 'plaster_lime',
    trim: 'stone_ashlar',
    base: 'stone_ashlar',
    roof: 'tile_ceramic',
    door: 'wood_painted_lap'
  },
  masses: [
    {
      of: { rect: [16,-1,6.3,8.3,8] },
      y: 12,
      h: 3.5,
      floors: 1,
      slot: 'wall2',
      color: 'b99a72',
      face: { style: 'shoji', bay: 2.4, w: 1.5, h: 0.62 },
      roof: { type: 'none' }
    },
    {
      of: { rect: [16,-1,7.9,9.9,8] },
      y: 15.2,
      h: 0.3,
      floors: 1,
      slot: 'door',
      color: '6b4030',
      face: 'blank',
      roof: { type: 'flared', rise: 1.5, top: 1, over: 1.1, lift: 0.5 }
    },
    {
      of: { rect: [16,-1,5.7,7.7,8] },
      y: 16.3,
      h: 2.5,
      floors: 1,
      slot: 'wall2',
      color: 'b99a72',
      face: { style: 'shoji', bay: 2.2, w: 1.4, h: 0.5 },
      roof: { type: 'irimoya', rise: 2.9, over: 1.6, lift: 0.7, gablet: 0.55, gableColor: '7c4a36' }
    },
    {
      of: { rect: [132,16,11.700000000000001,5.8999999999999995,247] },
      y: 9.6,
      h: 3.5,
      floors: 1,
      slot: 'wall2',
      color: 'b08a62',
      face: { style: 'shoji', bay: 2.4, w: 1.5, h: 0.62 },
      roof: { type: 'none' }
    },
    {
      of: { rect: [132,16,13.3,7.5,247] },
      y: 12.8,
      h: 0.3,
      floors: 1,
      slot: 'door',
      color: '6b4030',
      face: 'blank',
      roof: { type: 'flared', rise: 1.5, top: 1, over: 1.1, lift: 0.5 }
    },
    {
      of: { rect: [132,16,11.100000000000001,5.3,247] },
      y: 13.899999999999999,
      h: 2.5,
      floors: 1,
      slot: 'wall2',
      color: 'b08a62',
      face: { style: 'shoji', bay: 2.2, w: 1.4, h: 0.5 },
      roof: { type: 'irimoya', rise: 2.9, over: 1.6, lift: 0.7, gablet: 0.55, gableColor: '7c4a36' }
    },
    {
      of: { rect: [112,-30,13,7.5,24] },
      h: 3.8,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3, w: 2, h: 0.6 },
      roof: { type: 'gable', pitch: 32, over: 0.9 }
    },
    {
      of: { rect: [101,-17,9,6,114] },
      h: 3.3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3, w: 1.8, h: 0.55 },
      roof: { type: 'gable', pitch: 32, over: 0.8 }
    },
    {
      of: { rect: [119,-13,11,6.5,24] },
      h: 3.5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3, w: 2, h: 0.6 },
      roof: { type: 'gable', pitch: 32, over: 0.8 }
    },
    {
      of: { rect: [-12,138,8,5.6,0] },
      y: 7.6,
      h: 3,
      near: 1,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.6, w: 2, h: 0.62 },
      roof: { type: 'irimoya', rise: 2.7, over: 1.4, lift: 0.5, gableColor: '7c4a36' }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [16,-1],
      deg: 10,
      w: 17.5,
      thick: 13.5,
      h: 9.6,
      arches: [{"w":4.4,"h":5.9}],
      crenel: { w: 1, gap: 0.55, h: 0.95 },
      cornice: 'none'
    },
    {
      t: 'gate',
      at: [132,16],
      deg: 247,
      w: 21,
      thick: 11.5,
      h: 9.6,
      arches: [{"w":4.4,"h":5.9}],
      crenel: { w: 1, gap: 0.55, h: 0.95 },
      cornice: 'none'
    },
    {
      t: 'wall',
      path: [[140,-134],[118,-116],[90,-84],[60,-50],[42,-20],[24,-3]],
      thick: 4.2,
      h: 5.2,
      crenel: { w: 1.1, gap: 0.6, h: 1, t: 0.5 }
    },
    {
      t: 'wall',
      path: [[171,-165],[163,-157],[152,-146]],
      thick: 4.21,
      h: 5.2,
      crenel: { w: 1.1, gap: 0.6, h: 1, t: 0.5 }
    },
    {
      t: 'wall',
      path: [[135.2,8.4],[151,-30],[171,-62],[177,-102],[155,-134]],
      thick: 4.22,
      h: 5.2,
      crenel: { w: 1.1, gap: 0.6, h: 1, t: 0.5 }
    },
    {
      t: 'wall',
      path: [[105,157],[122,112],[117,62],[128.8,23.6]],
      thick: 4.23,
      h: 5.2,
      crenel: { w: 1.1, gap: 0.6, h: 1, t: 0.5 }
    },
    { t: 'wall', path: [[-7,139],[58,156],[99,161]], thick: 4.24, h: 5.2, crenel: { w: 1.1, gap: 0.6, h: 1, t: 0.5 } },
    {
      t: 'wall',
      path: [[-129,135],[-72,141],[-17,138]],
      thick: 4.25,
      h: 5.2,
      crenel: { w: 1.1, gap: 0.6, h: 1, t: 0.5 }
    },
    {
      t: 'wall',
      path: [[7,1],[-50,30],[-95,82],[-131,130]],
      thick: 4.26,
      h: 5.2,
      crenel: { w: 1.1, gap: 0.6, h: 1, t: 0.5 }
    },
    {
      t: 'tower',
      at: [173,-167],
      w: 8.4,
      d: 8.4,
      h: 9.4,
      stages: [1],
      belfry: false,
      face: { style: 'slits', bay: 2.6, w: 0.8, h: 0.16, sillAt: 0.7, head: 'round' },
      crenel: { w: 1, gap: 0.6, h: 1 },
      top: 'crenel',
      deg: 40
    },
    {
      t: 'tower',
      at: [-133,134],
      w: 8.4,
      d: 8.4,
      h: 9.4,
      stages: [1],
      belfry: false,
      face: { style: 'slits', bay: 2.6, w: 0.8, h: 0.16, sillAt: 0.7, head: 'round' },
      crenel: { w: 1, gap: 0.6, h: 1 },
      top: 'crenel',
      deg: 10
    },
    {
      t: 'tower',
      at: [102,161],
      w: 8.4,
      d: 8.4,
      h: 9.4,
      stages: [1],
      belfry: false,
      face: { style: 'slits', bay: 2.6, w: 0.8, h: 0.16, sillAt: 0.7, head: 'round' },
      crenel: { w: 1, gap: 0.6, h: 1 },
      top: 'crenel',
      deg: 20
    },
    {
      t: 'tower',
      at: [-12,138],
      w: 11,
      d: 9.4,
      h: 7.6,
      stages: [1],
      belfry: false,
      face: 'blank',
      crenel: { w: 1, gap: 0.6, h: 1 },
      top: 'crenel'
    },
    {
      t: 'tower',
      at: [146.5,-140],
      w: 12.5,
      d: 12.5,
      h: 6.4,
      stages: [1],
      belfry: false,
      face: 'blank',
      crenel: { w: 1, gap: 0.6, h: 1 },
      top: 'crenel',
      deg: 40
    },
    { t: 'turned', at: [146.5,-140], slot: 'base', color: '7c6f60', layers: [[6.2,3.1],[24.4,1.45],[26.8,0.1]] },
    {
      t: 'turned',
      near: 1,
      at: [146.5,-140],
      n: 8,
      slot: 'base',
      color: '85776a',
      layers: [[6.4,3.35],[8.02,3.3000000000000003],[8.200000000000001,3.97],[8.32,3.95],[8.7,3.15],[8.7,3.13],[10.32,3.08],[10.5,3.75],[10.62,3.73],[11,2.9299999999999997],[11,2.91],[12.620000000000001,2.8600000000000003],[12.8,3.5300000000000002],[12.92,3.5100000000000002],[13.3,2.71],[13.3,2.69],[14.920000000000002,2.64],[15.100000000000001,3.31],[15.22,3.29],[15.600000000000001,2.4899999999999998],[15.6,2.47],[17.22,2.4200000000000004],[17.4,3.0900000000000003],[17.52,3.0700000000000003],[17.9,2.27],[17.9,2.25],[19.52,2.2],[19.7,2.87],[19.82,2.85],[20.2,2.05],[20.2,2.0300000000000002],[21.82,1.9800000000000002],[22,2.6500000000000004],[22.119999999999997,2.6300000000000003],[22.5,1.8300000000000003],[22.5,1.81],[24.12,1.76],[24.3,2.43],[24.42,2.41],[24.8,1.61]]
    }
  ],
  eastern: 'cn'
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
