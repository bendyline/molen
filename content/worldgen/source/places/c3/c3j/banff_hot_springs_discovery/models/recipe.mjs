// Banff Hot Springs: The bathhouse of the Banff Upper Hot Springs on Sulphur Mountain: a long building of dark rubble stone with tan framed arched windows, half timbered gables and dormers under steep blue gray shingle roofs, above the curved terrace of the outdoor pool.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'banff_hot_springs_discovery',
  title: 'Banff Hot Springs',
  anchor: [-115.5608994,51.1507875],
  heading: 0.483815,
  description: 'The bathhouse of the Banff Upper Hot Springs on Sulphur Mountain: a long building of dark rubble stone with tan framed arched windows, half timbered gables and dormers under steep blue gray shingle roofs, above the curved terrace of the outdoor pool.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[6.89,13.88],[6.86,-13.86],[-6.88,-13.88],[-6.85,13.84]]}],
  parts: [],
  ground: {
    x: -11.9,
    z: -18.7,
    step: 6,
    nx: 9,
    h: [2.5,1.2,-0.3,-2.1,-3.9,-5.7,-7.5,-8.8,-10.2,2.6,1.1,-0.3,-1.9,-3.7,-5.5,-7.1,-8.4,-9.9,2.6,1.1,-0.2,-1.8,-3.6,-5.3,-6.7,-8,-9.8,2.8,1.3,0,-1.6,-3.4,-4.9,-6.3,-7.8,-9.6,2.9,1.3,-0.1,-1.6,-3.2,-4.5,-5.8,-7.6,-9.4,3,1.5,0,-1.4,-2.9,-4.4,-5.7,-7.3,-9.1,3.2,1.8,0.5,-1,-2.8,-4.4,-5.7,-7.2,-8.9,3.6,2.3,0.9,-0.8,-2.6,-4.2,-5.5,-6.9,-8.8]
  }
};

const design = {
  front: 2,
  tone: { wall: '6f675c', wall2: 'd6cbb0', trim: 'b08a52', roof: '4c545e', base: '6a645a', glass: '39444c', door: '5a3e2c' },
  mat: { wall: 'stone_drywall', wall2: 'stucco', trim: 'wood_painted_lap', roof: 'shingle_cedar', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      y: -2.4,
      h: 6.6,
      floors: [3,3.6],
      face: {
        style: 'cottage',
        bay: 3.1,
        w: 1.35,
        h: 0.52,
        sillAt: 0.26,
        head: 'segment',
        surround: 'arch',
        lights: [2,3],
        frame: 'b08a52',
        trim: 'a99f8c',
        rows: { "0": { h: 0.46, w: 1.2 } }
      },
      base: { h: 0.5, out: 0.14 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 44, over: 0.85, color: '4c545e', cap: '3c424a' }
    },
    {
      of: { rect: [-6,-6.2,3.4,6.2,0] },
      y: 0.02,
      h: 6.2,
      floors: [3.4,2.8],
      face: {
        style: 'cottage',
        bay: 2.2,
        w: 1.1,
        h: 0.52,
        sillAt: 0.26,
        head: 'flat',
        surround: 'flat',
        lights: [2,3],
        frame: 'b08a52',
        trim: 'a99f8c'
      },
      faces: { "0": 'blank' },
      base: false,
      cornice: 'none',
      timber: { color: '4a3426', gap: 0.8, from: 1, gable: true },
      color: '6f675c',
      roof: {
        type: 'gable',
        dir: 0,
        pitch: 47,
        over: 0.55,
        color: '4c545e',
        cap: '3c424a',
        gableColor: 'd6cbb0',
        verge: 'board'
      }
    },
    {
      of: { rect: [-5.9,8.2,3,5.4,0] },
      y: 0.02,
      h: 4.6,
      floors: [3.4],
      face: {
        style: 'cottage',
        bay: 2.4,
        w: 1.35,
        h: 0.52,
        sillAt: 0.26,
        head: 'segment',
        surround: 'arch',
        lights: [2,3],
        frame: 'b08a52',
        trim: 'a99f8c'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 47, over: 0.5, color: '4c545e', cap: '3c424a', verge: 'board' }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 2, n: 1, u: 0.5, w: 2.2, h: 1.4, in: 1.2, roof: 'hip' },
    { t: 'dormers', mass: 0, edge: 0, n: 3, w: 1.8, h: 1.2, in: 1.2, roof: 'gable' },
    { t: 'door', at: [-6.9,2.6], deg: 90, w: 1.8, h: 2.7, head: 'segment', surround: 'arch', color: '5a3e2c' },
    { t: 'chimneys', at: [[0,-9,11.6,1.3,1],[0,9,11.6,1.3,1]], color: '6a645a', pots: 0 },
    {
      t: 'wall',
      path: [[23.32,-14.29],[28.36,-8.82],[30.44,-0.95],[31.63,6.45],[30.61,12.69],[25.37,17.29],[18.87,17.83],[13.33,15.48]],
      h: 0.95,
      thick: 0.45,
      slot: 'base',
      color: '8a8478'
    },
    { t: 'wall', path: [[23.32,-14.29],[14.19,-7.23]], h: 0.95, thick: 0.45, slot: 'base', color: '8a8478' }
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
