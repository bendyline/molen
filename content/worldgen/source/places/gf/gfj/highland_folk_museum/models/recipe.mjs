// Highland Folk Museum: The thatched township of the Highland Folk Museum: low dry-stone houses under very steep thatched roofs with rounded ends.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'highland_folk_museum',
  title: 'Highland Folk Museum',
  anchor: [-4.1099006,57.066599],
  heading: 0.218911,
  description: 'The thatched township of the Highland Folk Museum: low dry-stone houses under very steep thatched roofs with rounded ends.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -30.4,
    z: -20.4,
    step: 6,
    nx: 12,
    h: [1.8,1.6,1.4,1.2,1,0.8,0.6,0.5,0.4,0.3,0.2,0,1.7,1.4,1.2,1,0.8,0.6,0.4,0.3,0.1,0,-0.1,-0.2,1.5,1.2,1,0.8,0.6,0.3,0.2,0,-0.2,-0.3,-0.4,-0.6,1.3,1,0.8,0.5,0.3,0.1,-0.1,-0.3,-0.5,-0.6,-0.7,-0.9,1.1,0.8,0.5,0.3,0.1,-0.2,-0.4,-0.6,-0.8,-1,-1.1,-1.3,0.8,0.5,0.3,0.1,-0.2,-0.5,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,0.6,0.3,0,-0.3,-0.6,-0.8,-1,-1.2,-1.4,-1.6,-1.8,-2.1]
  }
};

const design = {
  front: 0,
  tone: { wall: '6c655a', roof: '6f604a', base: '57534c', glass: '1d1712', door: '2a1f17', trim: '6a5a44' },
  mat: { wall: 'stone_drywall', roof: 'thatch' },
  masses: [
    {
      of: { ring: [[-6.6,-2.3],[6.7,-2.3],[6.6,2.3],[-6.7,2.3]] },
      h: 1.95,
      floors: 1,
      face: 'blank',
      color: '6c655a',
      cornice: 'none',
      base: false,
      roof: { type: 'hip', pitch: 50, over: 0.55, color: '716046' }
    },
    {
      of: { ring: [[-25,-2.6],[-25.7,-8.4],[-9.4,-10.6],[-8.6,-4.7]] },
      h: 1.85,
      floors: 1,
      face: 'blank',
      color: '6c655a',
      cornice: 'none',
      base: false,
      roof: { type: 'hip', pitch: 46, over: 0.55, color: '665a48' }
    },
    {
      of: { ring: [[1.6,-15.4],[13.1,-14.9],[12.8,-9.1],[1.3,-9.5]] },
      h: 1.85,
      floors: 1,
      face: 'blank',
      color: '6c655a',
      cornice: 'none',
      base: false,
      roof: { type: 'hip', pitch: 47, over: 0.55, color: '786448' }
    },
    {
      of: { ring: [[17,-12.3],[21.1,-15.4],[28.3,-6],[24.3,-2.9]] },
      h: 1.95,
      floors: 1,
      face: 'blank',
      color: '6c655a',
      cornice: 'none',
      base: false,
      roof: { type: 'hip', pitch: 45, over: 0.55, color: '62583f' }
    }
  ],
  parts: [
    { t: 'door', at: [-1.3,2.36], deg: 0, w: 0.95, h: 1.45, color: '2a1f17', surround: 'none' },
    { t: 'door', at: [3.2,2.36], deg: 0, w: 0.95, h: 1.45, color: '2a1f17', surround: 'none' },
    { t: 'door', at: [1,-9.3], deg: 0, w: 0.95, h: 1.45, color: '2a1f17', surround: 'none' },
    { t: 'door', at: [-17.1,-3.64], deg: -7.3, w: 0.95, h: 1.45, color: '2a1f17' },
    { t: 'rods', color: '57472f', lines: [[[-3.4,4.45,0],[3.4,4.45,0],0.22]] },
    { t: 'rods', color: '57472f', lines: [[[-21.6,4.6,-5.9],[-12.7,4.6,-7.1],0.22]] },
    { t: 'rods', color: '57472f', lines: [[[4.3,4.6,-12.3],[10.1,4.6,-12.2],0.22]] },
    { t: 'rods', color: '57472f', lines: [[[20.1,4.6,-11.9],[25.3,4.6,-6.1],0.2]] },
    { t: 'chimneys', at: [[-5.2,0,5.2,0.6,0.9,0]], pots: 0 },
    { t: 'wall', path: [[-7,4.2],[-12,5.5],[-18,3.2]], thick: 0.6, h: 0.9, slot: 'base' }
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
