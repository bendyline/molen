// Peter Roose Homestead: Small white clapboard cabin with a weathered shingle gable roof, a gray plank door in the gable end, two square windows on the long side and a stovepipe.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'peter_roose_homestead',
  title: 'Peter Roose Homestead',
  anchor: [-124.70698073,48.16114251],
  heading: -90,
  description: 'Small white clapboard cabin with a weathered shingle gable roof, a gray plank door in the gable end, two square windows on the long side and a stovepipe.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-4.81,-2.34],[-4.81,2.64],[4.36,2.64],[4.36,-2.34]]}], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'e2e3da', trim: 'cfd0c6', roof: '7d7a72', base: '6b665c', glass: '2f3840', door: '5c544a' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: 'plan',
      h: 2.9,
      floors: 1,
      face: 'blank',
      faces: { "1": { bay: 2.4, n: 2, w: 0.8, h: 0.4, sillAt: 0.4, lights: [2,2], surround: 'flat', trim: 'eeeee6' } },
      base: { h: 0.3 },
      quoins: false,
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.4, verge: 'board', trim: 'cfd0c6' }
    }
  ],
  parts: [
    { t: 'door', edge: 2, y: 0.3, w: 0.95, h: 2.1, surround: 'flat' },
    { t: 'steps', edge: 2, n: 2, w: 1.6, h: 0.3, out: 0.7 },
    { t: 'rods', color: '5a5a58', lines: [[[1.2,3.4,-0.9],[1.2,5.4,-0.9],0.11]] },
    { t: 'box', at: [8.2,0,4.1], size: [0.12,2.3,0.12], color: '8c877c', deg: 0 },
    { t: 'box', at: [9.4,0,4.1], size: [0.12,2.3,0.12], color: '8c877c', deg: 0 },
    { t: 'box', at: [8.2,0,5.3], size: [0.12,2.3,0.12], color: '8c877c', deg: 0 },
    { t: 'box', at: [9.4,0,5.3], size: [0.12,2.3,0.12], color: '8c877c', deg: 0 },
    { t: 'box', at: [8.8,0,4.7], size: [1.2,0.9,1.2], color: 'a9a498', deg: 0 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '7d7a72',
      faces: [
        [[8,2.2,3.8],[9.6,2.2,3.8],[9.6,2.85,4.7],[8,2.85,4.7]],
        [[8,2.85,4.7],[9.6,2.85,4.7],[9.6,2.2,5.6],[8,2.2,5.6]]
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
