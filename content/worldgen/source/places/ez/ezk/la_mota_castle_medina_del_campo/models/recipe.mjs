// La Mota Castle (Medina del Campo): La Mota castle: pinkish brick walls with round towers, a lower outer wall ringing them, and the very tall square keep with paired corner turrets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'la_mota_castle_medina_del_campo',
  title: 'La Mota Castle (Medina del Campo)',
  anchor: [-4.9085811,41.3090078],
  heading: 75,
  description: 'La Mota castle: pinkish brick walls with round towers, a lower outer wall ringing them, and the very tall square keep with paired corner turrets.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-0.1,35.58],[5.12,42.08],[13.32,33.14],[8.06,28.48],[20.73,13.29],[24.07,8.61],[31.2,11.46],[33.03,6.37],[25.9,3.53],[25.57,0.42],[19.23,-14.04],[24.45,-17.05],[22.29,-21.12],[16.14,-18.12],[7.32,-33.73],[11.95,-37.12],[9.14,-41.36],[4.46,-38.66],[2.82,-41.19],[-0.04,-39.18],[2.24,-35.55],[-17.42,-22.01],[-23.14,-24.01],[-32.08,-17.57],[-32.37,-13.01],[-27,-5.3],[-24.2,-3.63],[-21.89,-5.33],[3.28,31.61]],
      holes: [[[3.37,-18.99],[-8.4,-11.46],[1.99,5.25],[13.97,-2.22]]]
    }
  ],
  parts: [],
  ground: {
    x: -55.2,
    z: -63,
    step: 6,
    nx: 20,
    h: [-2.1,-2,-1.9,-1.8,-1.7,-1.7,-1.6,-1.6,-1.6,-1.6,-1.6,-1.7,-1.8,-2.2,-2.5,-2.9,-3.4,-3.9,-4.5,-5.2,-2,-2,-1.9,-1.7,-1.6,-1.5,-1.5,-1.4,-1.4,-1.3,-1.4,-1.5,-1.6,-2,-2.3,-2.7,-3.1,-3.7,-4.5,-5.2,-2,-2,-1.8,-1.7,-1.5,-1.4,-1.4,-1.3,-1.2,-1.1,-1.2,-1.2,-1.5,-1.8,-2.1,-2.6,-3,-3.7,-4.5,-5.2,-2,-1.9,-1.7,-1.6,-1.4,-1.3,-1.2,-1.1,-1,-1,-1,-1.1,-1.4,-1.6,-2,-2.5,-3,-3.8,-4.5,-5.3,-1.9,-1.8,-1.6,-1.4,-1.3,-1.1,-1,-0.9,-0.9,-0.9,-0.9,-1,-1.3,-1.6,-2,-2.5,-3,-3.8,-4.6,-5.4,-1.8,-1.7,-1.5,-1.3,-1.1,-0.9,-0.8,-0.7,-0.6,-0.7,-0.7,-0.9,-1.2,-1.5,-2,-2.5,-3.1,-3.9,-4.7,-5.5,-1.7,-1.5,-1.3,-1.1,-0.9,-0.7,-0.5,-0.4,-0.4,-0.5,-0.6,-0.9,-1.2,-1.6,-2,-2.5,-3.2,-3.9,-4.7,-5.6,-1.7,-1.4,-1.2,-0.9,-0.7,-0.4,-0.3,-0.2,-0.2,-0.3,-0.4,-0.8,-1.2,-1.7,-2.1,-2.6,-3.4,-4.1,-4.9,-5.7,-1.6,-1.4,-1.1,-0.8,-0.5,-0.2,-0.1,0.1,0,-0.1,-0.4,-0.8,-1.3,-1.8,-2.3,-2.8,-3.6,-4.3,-5.1,-5.9,-1.6,-1.3,-1,-0.6,-0.3,0,0.1,0.3,0.2,0.1,-0.3,-0.9,-1.4,-2,-2.5,-3.1,-3.9,-4.6,-5.3,-6.1,-1.7,-1.4,-1,-0.5,-0.1,0.2,0.4,0.4,0.3,0.1,-0.4,-1,-1.6,-2.2,-2.8,-3.5,-4.2,-5,-5.8,-6.5,-1.9,-1.5,-1,-0.5,-0.1,0.2,0.5,0.5,0.3,0.1,-0.6,-1.2,-1.9,-2.5,-3.2,-3.9,-4.6,-5.4,-6.2,-7,-2.1,-1.6,-1.1,-0.6,-0.2,0.1,0.4,0.3,0.1,-0.2,-0.8,-1.4,-2.2,-2.9,-3.6,-4.4,-5.2,-6,-6.8,-7.6,-2.3,-1.9,-1.3,-0.8,-0.4,0,0.2,0,-0.2,-0.7,-1.3,-2,-2.7,-3.4,-4.2,-5,-5.8,-6.6,-7.4,-8.4,-2.6,-2.1,-1.6,-1.1,-0.8,-0.4,-0.3,-0.4,-0.5,-1.2,-1.9,-2.6,-3.4,-4.1,-5,-5.8,-6.6,-7.4,-8.1,-9.1,-3,-2.5,-2,-1.5,-1.2,-0.9,-0.9,-1,-1.2,-1.9,-2.5,-3.3,-4.1,-4.9,-5.8,-6.7,-7.5,-8.3,-9.1,-10,-3.4,-2.9,-2.4,-2,-1.7,-1.4,-1.5,-1.5,-1.9,-2.6,-3.2,-4,-4.8,-5.7,-6.7,-7.6,-8.4,-9.2,-10.1,-11,-3.8,-3.4,-2.9,-2.6,-2.3,-2.2,-2.3,-2.3,-2.8,-3.4,-4,-4.8,-5.6,-6.5,-7.5,-8.5,-9.3,-10.1,-11,-12,-4.3,-3.9,-3.5,-3.3,-3,-2.9,-3,-3.2,-3.8,-4.4,-5,-5.8,-6.5,-7.5,-8.4,-9.4,-10.2,-11.1,-12,-12.9,-4.8,-4.5,-4.2,-4,-3.9,-3.9,-4,-4.3,-4.8,-5.3,-6,-6.7,-7.5,-8.5,-9.4,-10.3,-11.2,-12.1,-13,-13.9,-5.4,-5.1,-5,-4.9,-4.8,-4.9,-5.1,-5.5,-6,-6.6,-7.2,-7.9,-8.6,-9.5,-10.4,-11.3,-12.2,-13.1,-14,-14.9,-6.1,-5.9,-5.9,-5.8,-5.9,-6,-6.2,-6.7,-7.3,-7.9,-8.5,-9.2,-10,-10.8,-11.6,-12.4,-13.3,-14.2,-15.1,-16,-6.9,-6.7,-6.8,-6.8,-7,-7.2,-7.4,-8,-8.6,-9.2,-9.8,-10.5,-11.3,-12.1,-12.9,-13.7,-14.5,-15.4,-16.3,-17.1]
  }
};

const design = {
  tone: { wall: 'b9825f', trim: 'c99670', roof: 'a06a4c', base: 'a47558', glass: '2c2622', door: '3a2a20' },
  mat: { wall: 'brick', roof: 'gravel', trim: 'brick', base: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 17,
      floors: 4,
      face: { style: 'slits', bay: 6, w: 0.6, h: 0.3, surround: 'none' },
      base: { h: 4, out: 0.7 },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 1.1, gap: 0.8, h: 1 } }
    },
    {
      of: { circle: [28.6,7.6,4,12,0] },
      h: 21,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.3, surround: 'none' },
      base: { h: 2.5, out: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } },
      y: 0.02
    },
    {
      of: { circle: [20.6,-18.6,3.8,12,0] },
      h: 20.5,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.3, surround: 'none' },
      base: { h: 2.5, out: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } },
      y: 0.02
    },
    {
      of: { circle: [6.5,-38,4.6,12,0] },
      h: 21,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.3, surround: 'none' },
      base: { h: 2.5, out: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } },
      y: 0.02
    },
    {
      of: { circle: [-27.5,-15,5.2,12,0] },
      h: 22,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.3, surround: 'none' },
      base: { h: 2.5, out: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } },
      y: 0.02
    },
    {
      of: {
        ring: [[-3.105999999999999,34.01],[5.210000000000001,44.306],[15.506,35.989999999999995],[7.19,25.694000000000003]]
      },
      h: 37,
      floors: [8,7,7,7,8],
      face: { style: 'slits', bay: 4.5, w: 0.9, h: 0.3, head: 'round', surround: 'none' },
      courses: [4],
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 1, gap: 0.8, h: 1.1 } },
      y: 0.02
    },
    {
      of: { circle: [2,58,4.2,10,0] },
      h: 9.5,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.3, surround: 'none' },
      base: { h: 2.5, out: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } },
      y: 0.02,
      near: 1
    },
    {
      of: { circle: [30,36,4.2,10,0] },
      h: 9.5,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.3, surround: 'none' },
      base: { h: 2.5, out: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } },
      y: 0.02,
      near: 1
    },
    {
      of: { circle: [45,10,4.2,10,0] },
      h: 9.5,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.3, surround: 'none' },
      base: { h: 2.5, out: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } },
      y: 0.02,
      near: 1
    },
    {
      of: { circle: [37,-22,4.2,10,0] },
      h: 9.5,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.3, surround: 'none' },
      base: { h: 2.5, out: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } },
      y: 0.02,
      near: 1
    },
    {
      of: { circle: [14,-55,4.2,10,0] },
      h: 9.5,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.3, surround: 'none' },
      base: { h: 2.5, out: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } },
      y: 0.02,
      near: 1
    },
    {
      of: { circle: [-26,-44,4.2,10,0] },
      h: 9.5,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.3, surround: 'none' },
      base: { h: 2.5, out: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } },
      y: 0.02,
      near: 1
    },
    {
      of: { circle: [-47,-17,4.2,10,0] },
      h: 9.5,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.3, surround: 'none' },
      base: { h: 2.5, out: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } },
      y: 0.02,
      near: 1
    },
    {
      of: { circle: [-30,10,4.2,10,0] },
      h: 9.5,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.3, surround: 'none' },
      base: { h: 2.5, out: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } },
      y: 0.02,
      near: 1
    },
    {
      of: { circle: [-12,40,4.2,10,0] },
      h: 9.5,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.3, surround: 'none' },
      base: { h: 2.5, out: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } },
      y: 0.02,
      near: 1
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[2,58],[30,36],[45,10],[37,-22],[14,-55],[-26,-44],[-47,-17],[-30,10],[-12,40]],
      h: 7.2,
      thick: 2.2,
      closed: true,
      crenel: { w: 1, gap: 0.8, h: 0.9 }
    },
    {
      t: 'turret',
      near: 1,
      at: [-3.105999999999999,34.01],
      w: 2.6,
      y: 32,
      h: 10,
      corbel: true,
      stages: 1,
      belfry: false,
      top: 'crenel',
      n: 'round'
    },
    {
      t: 'turret',
      near: 1,
      at: [-0.8190999999999988,36.8414],
      w: 2.6,
      y: 32,
      h: 10,
      corbel: true,
      stages: 1,
      belfry: false,
      top: 'crenel',
      n: 'round'
    },
    {
      t: 'turret',
      near: 1,
      at: [2.9231,41.4746],
      w: 2.6,
      y: 32,
      h: 10,
      corbel: true,
      stages: 1,
      belfry: false,
      top: 'crenel',
      n: 'round'
    },
    {
      t: 'turret',
      near: 1,
      at: [5.210000000000001,44.306],
      w: 2.6,
      y: 32,
      h: 10,
      corbel: true,
      stages: 1,
      belfry: false,
      top: 'crenel',
      n: 'round'
    },
    {
      t: 'turret',
      near: 1,
      at: [8.041400000000001,42.019099999999995],
      w: 2.6,
      y: 32,
      h: 10,
      corbel: true,
      stages: 1,
      belfry: false,
      top: 'crenel',
      n: 'round'
    },
    {
      t: 'turret',
      near: 1,
      at: [12.6746,38.2769],
      w: 2.6,
      y: 32,
      h: 10,
      corbel: true,
      stages: 1,
      belfry: false,
      top: 'crenel',
      n: 'round'
    },
    {
      t: 'turret',
      near: 1,
      at: [15.506,35.989999999999995],
      w: 2.6,
      y: 32,
      h: 10,
      corbel: true,
      stages: 1,
      belfry: false,
      top: 'crenel',
      n: 'round'
    },
    {
      t: 'turret',
      near: 1,
      at: [13.2191,33.1586],
      w: 2.6,
      y: 32,
      h: 10,
      corbel: true,
      stages: 1,
      belfry: false,
      top: 'crenel',
      n: 'round'
    },
    {
      t: 'turret',
      near: 1,
      at: [9.4769,28.525399999999998],
      w: 2.6,
      y: 32,
      h: 10,
      corbel: true,
      stages: 1,
      belfry: false,
      top: 'crenel',
      n: 'round'
    },
    {
      t: 'turret',
      near: 1,
      at: [7.19,25.694000000000003],
      w: 2.6,
      y: 32,
      h: 10,
      corbel: true,
      stages: 1,
      belfry: false,
      top: 'crenel',
      n: 'round'
    },
    {
      t: 'turret',
      near: 1,
      at: [4.358600000000001,27.980900000000002],
      w: 2.6,
      y: 32,
      h: 10,
      corbel: true,
      stages: 1,
      belfry: false,
      top: 'crenel',
      n: 'round'
    },
    {
      t: 'turret',
      near: 1,
      at: [-0.27459999999999907,31.7231],
      w: 2.6,
      y: 32,
      h: 10,
      corbel: true,
      stages: 1,
      belfry: false,
      top: 'crenel',
      n: 'round'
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
