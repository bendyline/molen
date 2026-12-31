// Badajoz Cathedral: Badajoz Cathedral: a fortress-like church of ochre stone with a tall square bell tower at the left of the west front, a battlemented wall set with small stone finials and a white marble Renaissance doorway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'badajoz_cathedral',
  title: 'Badajoz Cathedral',
  anchor: [-6.9694831,38.8783007],
  heading: 53,
  description: 'Badajoz Cathedral: a fortress-like church of ochre stone with a tall square bell tower at the left of the west front, a battlemented wall set with small stone finials and a white marble Renaissance doorway.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[4.25,17.86],[3.88,17.58],[3.1,8.56],[22.88,5.12],[39.13,-6.79],[38.2,-10.98],[36.58,-10.75],[34.14,-22.19],[35.77,-22.42],[31.3,-42.37],[-3.77,-34.46],[-4.55,-37.66],[-36.9,-19.84],[-36.32,10.28],[-38.6,10.61],[-37.53,31.19],[-39.16,31.43],[-38.95,42.36],[-3.94,42.25],[4.62,38.22]],
      holes: [[[5.46,-28.95],[9.93,-7.83],[31.04,-12.3],[26.77,-33.27]]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'c9a26a', trim: 'd6b47e', roof: '9a6248', base: 'a8875c', glass: '2c2a26', door: '5a3424' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: 1,
      face: { style: 'arched', bay: 8, w: 1, h: 0.2, sillAt: 0.6, surround: 'flat' },
      faces: { "17": 'blank' },
      base: { h: 0.8, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.55, gap: 1.7, h: 0.8, style: 'pointed' } }
    },
    {
      of: { rect: [-18,5,22,46,0] },
      y: 12.8,
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 17, over: 0.3 }
    },
    {
      of: { rect: [-21.3,42.2,34.6,0.7,0] },
      h: 13.3,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.55, gap: 1.7, h: 0.8, style: 'pointed' } },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-33.4,37.6],
      w: 11.6,
      d: 11.2,
      h: 36,
      stages: [2.6,1.5,1.3,1.6],
      shrink: 0.99,
      belfry: { n: 2, w: 1.7, h: 0.66, head: 'round' },
      clock: { r: 0.9 },
      cornice: 'classical',
      top: 'crenel'
    },
    { t: 'turned', at: [-38.6,42.9], n: 4, deg: 45, slot: 'trim', layers: [[37,0.55],[37.9,0.55],[39.3,0.05]] },
    { t: 'turned', at: [-38.6,32.3], n: 4, deg: 45, slot: 'trim', layers: [[37,0.55],[37.9,0.55],[39.3,0.05]] },
    { t: 'turned', at: [-36,42.9], n: 4, deg: 45, slot: 'trim', layers: [[37,0.55],[37.9,0.55],[39.3,0.05]] },
    { t: 'turned', at: [-36,32.3], n: 4, deg: 45, slot: 'trim', layers: [[37,0.55],[37.9,0.55],[39.3,0.05]] },
    { t: 'turned', at: [-33.4,42.9], n: 4, deg: 45, slot: 'trim', layers: [[37,0.55],[37.9,0.55],[39.3,0.05]] },
    { t: 'turned', at: [-33.4,32.3], n: 4, deg: 45, slot: 'trim', layers: [[37,0.55],[37.9,0.55],[39.3,0.05]] },
    {
      t: 'turned',
      at: [-30.799999999999997,42.9],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[37,0.55],[37.9,0.55],[39.3,0.05]]
    },
    {
      t: 'turned',
      at: [-30.799999999999997,32.3],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[37,0.55],[37.9,0.55],[39.3,0.05]]
    },
    { t: 'turned', at: [-28.2,42.9], n: 4, deg: 45, slot: 'trim', layers: [[37,0.55],[37.9,0.55],[39.3,0.05]] },
    { t: 'turned', at: [-28.2,32.3], n: 4, deg: 45, slot: 'trim', layers: [[37,0.55],[37.9,0.55],[39.3,0.05]] },
    { t: 'turned', at: [-38.9,35], n: 4, deg: 45, slot: 'trim', layers: [[37,0.55],[37.9,0.55],[39.3,0.05]] },
    { t: 'turned', at: [-27.9,35], n: 4, deg: 45, slot: 'trim', layers: [[37,0.55],[37.9,0.55],[39.3,0.05]] },
    { t: 'turned', at: [-38.9,37.6], n: 4, deg: 45, slot: 'trim', layers: [[37,0.55],[37.9,0.55],[39.3,0.05]] },
    { t: 'turned', at: [-27.9,37.6], n: 4, deg: 45, slot: 'trim', layers: [[37,0.55],[37.9,0.55],[39.3,0.05]] },
    { t: 'turned', at: [-38.9,40.2], n: 4, deg: 45, slot: 'trim', layers: [[37,0.55],[37.9,0.55],[39.3,0.05]] },
    { t: 'turned', at: [-27.9,40.2], n: 4, deg: 45, slot: 'trim', layers: [[37,0.55],[37.9,0.55],[39.3,0.05]] },
    { t: 'turned', at: [-26,42.4], n: 4, deg: 45, slot: 'trim', layers: [[13.9,0.55],[14.8,0.55],[16.2,0.05]] },
    { t: 'turned', at: [-22.1,42.4], n: 4, deg: 45, slot: 'trim', layers: [[13.9,0.55],[14.8,0.55],[16.2,0.05]] },
    { t: 'turned', at: [-18.2,42.4], n: 4, deg: 45, slot: 'trim', layers: [[13.9,0.55],[14.8,0.55],[16.2,0.05]] },
    { t: 'turned', at: [-14.3,42.4], n: 4, deg: 45, slot: 'trim', layers: [[13.9,0.55],[14.8,0.55],[16.2,0.05]] },
    { t: 'turned', at: [-10.4,42.4], n: 4, deg: 45, slot: 'trim', layers: [[13.9,0.55],[14.8,0.55],[16.2,0.05]] },
    { t: 'turned', at: [-6.5,42.4], n: 4, deg: 45, slot: 'trim', layers: [[13.9,0.55],[14.8,0.55],[16.2,0.05]] },
    {
      t: 'turned',
      at: [-2.6000000000000014,42.4],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.9,0.55],[14.8,0.55],[16.2,0.05]]
    },
    {
      t: 'turned',
      at: [1.3000000000000007,42.4],
      n: 4,
      deg: 45,
      slot: 'trim',
      layers: [[13.9,0.55],[14.8,0.55],[16.2,0.05]]
    },
    { t: 'box', at: [-14,0,42.75], size: [7,9,0.5], color: 'e4ddd0', slot: 'trim', deg: 0 },
    { t: 'box', at: [-14,9,42.8], size: [7.8,0.6,0.7], color: 'e4ddd0', slot: 'trim', deg: 0 },
    { t: 'box', at: [-14,9.6,42.75], size: [3.4,2.6,0.5], color: 'e4ddd0', slot: 'trim', deg: 0 },
    { t: 'column', at: [-16.9,43.3], y: 0.9, h: 6.4, r: 0.3, order: 'corinthian', color: 'e4ddd0' },
    { t: 'column', at: [-15.8,43.3], y: 0.9, h: 6.4, r: 0.3, order: 'corinthian', color: 'e4ddd0' },
    { t: 'column', at: [-12.2,43.3], y: 0.9, h: 6.4, r: 0.3, order: 'corinthian', color: 'e4ddd0' },
    { t: 'column', at: [-11.1,43.3], y: 0.9, h: 6.4, r: 0.3, order: 'corinthian', color: 'e4ddd0' },
    { t: 'box', at: [-14,0,43.05], size: [2.8,4.8,0.12], color: '4a2c1e', slot: 'door', deg: 0 },
    { t: 'box', at: [-14,5.4,43.05], size: [1.5,2.4,0.1], color: '8a7a62', slot: 'wall', deg: 0 },
    { t: 'front', mass: 2, edge: 0, x: 24.6, shape: 'triangle', w: 3.6, h: 1.6, thick: 0.4, finial: 'cross' }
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
