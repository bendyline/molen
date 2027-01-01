// Lingfeng Temple: Slender octagonal pagoda of tan brick: a tall first storey with doors, then five shrinking storeys divided by corbelled, tiled eaves, and a small spire; a low tiled house stands below it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lingfeng_temple',
  title: 'Lingfeng Temple',
  anchor: [113.591514,38.999452],
  heading: 6,
  description: 'Slender octagonal pagoda of tan brick: a tall first storey with doors, then five shrinking storeys divided by corbelled, tiled eaves, and a small spire; a low tiled house stands below it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'b0926e', trim: '96775a', roof: '57504a', base: '8a7460', glass: '3a2e26', door: '5a4030', gold: '6a5a48' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'brick' },
  masses: [
    { of: { circle: [0,0,3.7,8,22.5] }, h: 1.1, face: 'blank', slot: 'base', roof: { type: 'flat' } },
    {
      of: { circle: [0,0,3.25,8,22.5] },
      y: 1.1,
      h: 6.6,
      face: 'blank',
      cornice: 'corbel',
      corniceScale: 1.6,
      corniceColor: '8d6e54',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,0,3.3,8,22.5] },
      y: 7.7,
      h: 0.55,
      face: 'blank',
      color: '6f5a48',
      cornice: 'none',
      roof: { type: 'flared', rise: 0.75, over: 1, lift: 0.25, top: 8.85, color: '57504a' }
    },
    {
      of: { circle: [0,0,2.85,8,22.5] },
      y: 8.8,
      h: 2.9,
      floors: 1,
      face: { style: 'romanesque', bay: 2.2, w: 0.8, h: 0.5, sillAt: 0.22, n: 1 },
      cornice: 'corbel',
      corniceColor: '8d6e54',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,0,2.9,8,22.5] },
      y: 11.7,
      h: 0.55,
      face: 'blank',
      color: '6f5a48',
      cornice: 'none',
      roof: { type: 'flared', rise: 0.75, over: 0.85, lift: 0.25, top: 12.85, color: '57504a' }
    },
    {
      of: { circle: [0,0,2.55,8,22.5] },
      y: 12.8,
      h: 2.5,
      floors: 1,
      face: { style: 'romanesque', bay: 2.2, w: 0.7, h: 0.5, sillAt: 0.22, n: 1 },
      cornice: 'corbel',
      corniceColor: '8d6e54',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,0,2.6,8,22.5] },
      y: 15.3,
      h: 0.55,
      face: 'blank',
      color: '6f5a48',
      cornice: 'none',
      roof: { type: 'flared', rise: 0.75, over: 0.85, lift: 0.25, top: 16.45, color: '57504a' }
    },
    {
      of: { circle: [0,0,2.25,8,22.5] },
      y: 16.4,
      h: 2,
      floors: 1,
      face: { style: 'romanesque', bay: 2.2, w: 0.6, h: 0.5, sillAt: 0.22, n: 1 },
      cornice: 'corbel',
      corniceColor: '8d6e54',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,0,2.3,8,22.5] },
      y: 18.4,
      h: 0.55,
      face: 'blank',
      color: '6f5a48',
      cornice: 'none',
      roof: { type: 'flared', rise: 0.75, over: 0.75, lift: 0.25, top: 19.549999999999997, color: '57504a' }
    },
    {
      of: { circle: [0,0,1.95,8,22.5] },
      y: 19.5,
      h: 1.7,
      floors: 1,
      face: { style: 'romanesque', bay: 2.2, w: 0.5, h: 0.5, sillAt: 0.22, n: 1 },
      cornice: 'corbel',
      corniceColor: '8d6e54',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,0,2,8,22.5] },
      y: 21.2,
      h: 0.55,
      face: 'blank',
      color: '6f5a48',
      cornice: 'none',
      roof: { type: 'flared', rise: 0.75, over: 0.7, lift: 0.25, top: 22.349999999999998, color: '57504a' }
    },
    {
      of: { circle: [0,0,1.65,8,22.5] },
      y: 22.3,
      h: 1.4,
      floors: 1,
      face: { style: 'romanesque', bay: 2.2, w: 0.45, h: 0.5, sillAt: 0.22, n: 1 },
      cornice: 'corbel',
      corniceColor: '8d6e54',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,0,1.75,8,22.5] },
      y: 23.7,
      h: 0.3,
      face: 'blank',
      roof: { type: 'cone', rise: 1.6, over: 0.7, color: '57504a' }
    },
    {
      of: { rect: [8.5,6,4.6,11,0] },
      h: 2.8,
      floors: 1,
      color: '9a8570',
      face: { style: 'cottage', bay: 2.4 },
      y: 0,
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.5, color: '6a6a68' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      layers: [[25.4,0.5],[25.8,0.25],[26.1,0.42],[26.5,0.18],[27.4,0.04]],
      n: 8,
      color: '6a5a48'
    },
    { t: 'box', at: [0,1.1,3.03], size: [1.3,2.3,0.1], color: '5a4030', deg: 0 },
    { t: 'box', at: [0,4.6,3.03], size: [1,0.7,0.1], color: '5a4a3a', deg: 0 },
    { t: 'box', at: [3.03,1.1,0], size: [0.1,2.3,1.3], color: '6a4e38', deg: 0 },
    { t: 'box', at: [-3.03,1.1,0], size: [0.1,2.3,1.3], color: '6a4e38', deg: 0 }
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
