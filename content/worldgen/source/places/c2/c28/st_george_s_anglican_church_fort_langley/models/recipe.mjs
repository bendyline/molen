// St. George's Anglican Church (Fort Langley): St. George’s Anglican Church in Fort Langley: a small white clapboard church with a steep dark shingle roof, brown crossed braces on the front gable, a gabled porch with a pointed door, and a little open belfry on the ridge; the parish hall stands behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_george_s_anglican_church_fort_langley',
  title: 'St. George\'s Anglican Church (Fort Langley)',
  anchor: [-122.57739287,49.16870248],
  heading: 126.25383774,
  description: 'St. George’s Anglican Church in Fort Langley: a small white clapboard church with a steep dark shingle roof, brown crossed braces on the front gable, a gabled porch with a pointed door, and a little open belfry on the ridge; the parish hall stands behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e4e2da', wall2: 'b9b68f', roof: '4a3f36', trim: '6e4632', base: '5a5048', glass: '32363e', door: '5c3628' },
  mat: { wall: 'wood_painted_lap', wall2: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [0.75,7.7,8,15.2,0] },
      h: 4.3,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 2.5, sillAt: 0.22, frame: '4a2a22', glass: '2a2c34' },
      faces: { "0": 'blank' },
      base: { h: 0.35, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.5, gableColor: 'e4e2da', verge: 'board' }
    },
    {
      of: { rect: [0.75,16,4.2,2.2,0] },
      y: 0.02,
      h: 2.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.35, gableColor: 'e4e2da', verge: 'board' }
    },
    {
      of: { rect: [0.1,-7.2,17.6,15,0] },
      y: 0.04,
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.4, w: 1, h: 1.7, sillAt: 0.3, frame: 'd8d4c8' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.4, gableColor: 'b9b68f' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 2.6, h: 3.1, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, u: 0.13, y: 1, w: 1.1, h: 2.7, head: 'pointed', frame: '4a2a22' },
    { t: 'window', mass: 0, edge: 0, u: 0.87, y: 1, w: 1.1, h: 2.7, head: 'pointed', frame: '4a2a22' },
    {
      t: 'rods',
      lines: [
        [[-2.75,5.3,15.440000000000001],[4.25,5.3,15.440000000000001],0.14],
        [[-1.65,5.3,15.440000000000001],[1.85,7.8,15.440000000000001],0.14],
        [[3.15,5.3,15.440000000000001],[-0.3500000000000001,7.8,15.440000000000001],0.14],
        [[0.75,5.3,15.440000000000001],[0.75,8.9,15.440000000000001],0.14],
        [[0.25,7.9,15.440000000000001],[1.25,7.9,15.440000000000001],0.09]
      ],
      color: '6e4632'
    },
    {
      t: 'rods',
      lines: [[[-0.95,3.3,17.44],[2.45,3.3,17.44],0.11],[[0.75,3.3,17.44],[0.75,5,17.44],0.11]],
      color: '6e4632'
    },
    { t: 'box', at: [0.75,8.6,13.6], size: [1.7,1,1.7], color: 'e4e2da' },
    { t: 'box', at: [0.050000000000000044,9.6,12.9], size: [0.2,1.7,0.2], color: '6e4632' },
    { t: 'box', at: [0.050000000000000044,9.6,14.299999999999999], size: [0.2,1.7,0.2], color: '6e4632' },
    { t: 'box', at: [1.45,9.6,12.9], size: [0.2,1.7,0.2], color: '6e4632' },
    { t: 'box', at: [1.45,9.6,14.299999999999999], size: [0.2,1.7,0.2], color: '6e4632' },
    { t: 'turned', at: [0.75,13.6], layers: [[9.8,0.4],[10.3,0.3],[10.8,0.08]], color: '8a7640', n: 8 },
    { t: 'prism', of: { rect: [0.75,13.6,2.4,2.4,0] }, y: 11.3, h: 1.3, inset: 1.1, color: '4a3f36' },
    { t: 'finial', at: [0.75,13.6], y: 12.5, h: 0.8, kind: 'cross', color: '2e2a26' }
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
