// Tagata Shrine: Tagata Shrine: a dark timber worship hall under a broad hip-and-gable roof, with a curved porch gable, a sacred rope over the entrance and a stone torii on the approach.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tagata_shrine',
  title: 'Tagata Shrine',
  anchor: [136.9411331,35.3158872],
  heading: 90,
  description: 'Tagata Shrine: a dark timber worship hall under a broad hip-and-gable roof, with a curved porch gable, a sacred rope over the entrance and a stone torii on the approach.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  eastern: 'jp',
  tone: { wall: '6b3f2a', trim: '6b3f2a', roof: '383d42', base: 'b7b2a6', glass: '2e241c', door: '3c2519' },
  mat: { wall: 'wood_vertical', roof: 'metal_copper', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [6.2,-0.4,12.6,16.6] },
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 2, h: 0.55, sillAt: 0.3, frame: '3c2519', glass: '2e241c' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'irimoya', rise: 5, over: 1.8, color: '383d42', cap: '2c3034', rafters: '5a3020' }
    },
    {
      of: { rect: [-7,-0.75,14,8.3] },
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 2, h: 0.55, sillAt: 0.3, frame: '3c2519', glass: '2e241c' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'irimoya', rise: 3, over: 1, color: '383d42', cap: '2c3034' }
    }
  ],
  parts: [
    {
      t: 'karahafu',
      mass: 0,
      edge: 1,
      w: 8.4,
      depth: 4.6,
      y: 3.9,
      rise: 1.9,
      post: 0.22,
      color: '383d42',
      trim: '7a3f28',
      wood: '6b3f2a',
      fieldColor: '8a5236',
      crest: 'c9a54e'
    },
    { t: 'door', mass: 0, edge: 1, w: 4.6, h: 3, color: '1f1611', steps: 3 },
    { t: 'box', color: 'c9a54e', at: [17.2,4.1,-0.4], size: [0.15,1.5,0.8] },
    {
      t: 'rods',
      color: 'cfb886',
      lines: [
        [[17.2,3.65,-4.6],[17.2,3.35,-2.2],0.16],
        [[17.2,3.35,-2.2],[17.2,3.35,1.4],0.2],
        [[17.2,3.35,1.4],[17.2,3.65,3.8],0.16]
      ]
    },
    {
      t: 'sheet',
      one: false,
      slot: 'trim',
      color: 'f3f1ea',
      faces: [
        [[17.2,3.45,-2.8],[17.2,3.45,-2.5799999999999996],[17.2,2.75,-2.5799999999999996],[17.2,2.75,-2.8]],
        [[17.2,3.45,-2.1799999999999997],[17.2,3.45,-1.9599999999999997],[17.2,2.75,-1.9599999999999997],[17.2,2.75,-2.1799999999999997]],
        [[17.2,3.45,-1.5599999999999998],[17.2,3.45,-1.3399999999999999],[17.2,2.75,-1.3399999999999999],[17.2,2.75,-1.5599999999999998]],
        [[17.2,3.45,-0.94],[17.2,3.45,-0.72],[17.2,2.75,-0.72],[17.2,2.75,-0.94]],
        [[17.2,3.45,-0.31999999999999984],[17.2,3.45,-0.09999999999999984],[17.2,2.75,-0.09999999999999984],[17.2,2.75,-0.31999999999999984]],
        [[17.2,3.45,0.30000000000000027],[17.2,3.45,0.5200000000000002],[17.2,2.75,0.5200000000000002],[17.2,2.75,0.30000000000000027]],
        [[17.2,3.45,0.9199999999999999],[17.2,3.45,1.14],[17.2,2.75,1.14],[17.2,2.75,0.9199999999999999]],
        [[17.2,3.45,1.54],[17.2,3.45,1.76],[17.2,2.75,1.76],[17.2,2.75,1.54]],
        [[17.2,3.45,2.16],[17.2,3.45,2.3800000000000003],[17.2,2.75,2.3800000000000003],[17.2,2.75,2.16]]
      ],
      near: 1
    },
    { t: 'rods', color: 'e8e8e4', lines: [[[19,0,-8],[19,10.5,-8],0.09],[[19,0,7.4],[19,10.5,7.4],0.09]] },
    { t: 'finial', at: [6.2,9.4,-0.4], h: 1.1, kind: 'ball', color: 'c9a54e' },
    { t: 'torii', at: [28,-0.4], deg: 90, w: 6.6, h: 7, r: 0.3, color: 'b4b2aa', top: 'b4b2aa', style: 'myojin' },
    { t: 'box', color: 'e9e4d4', at: [28.35,5.3,-0.4], size: [0.12,1.2,0.7] }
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
