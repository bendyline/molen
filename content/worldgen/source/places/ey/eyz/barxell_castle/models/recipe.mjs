// Barxell Castle: Frontier castle on a wooded knoll above Alcoy: a square battlemented tower of ochre stone at the end of a long low house with a tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'barxell_castle',
  title: 'Barxell Castle',
  anchor: [-0.53035796,38.69087121],
  heading: 18,
  description: 'Frontier castle on a wooded knoll above Alcoy: a square battlemented tower of ochre stone at the end of a long low house with a tiled roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.1,
    z: -17.3,
    step: 6,
    nx: 7,
    h: [0.1,0.7,1.3,1.8,2.2,2.6,2.9,-0.2,0.3,0.8,1.2,1.7,2,2.4,-0.7,-0.2,0.2,0.7,1.1,1.5,1.8,-1.2,-0.8,-0.3,0.1,0.6,0.8,1.1,-1.7,-1.3,-0.9,-0.5,-0.1,0.2,0.4,-2.3,-1.9,-1.5,-1.1,-0.7,-0.5,-0.3,-2.9,-2.5,-2.1,-1.8,-1.5,-1.3,-1.2,-3.6,-3.2,-2.9,-2.6,-2.4,-2.1,-2]
  }
};

const design = {
  front: 2,
  tone: { wall: 'c8b08a', trim: 'd6c4a0', base: 'a8906c', roof: 'a0674a', glass: '2e2a26', door: '4a3424' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-1.735,-7.62],[-10.815,10.2],[-1.905,14.74],[7.175,-3.08]] },
      h: 8,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 0.9, h: 0.4, surround: 'none' },
      roof: { type: 'gable', pitch: 17, over: 0.3, gableColor: 'c8b08a' }
    },
    {
      of: { ring: [[2.295,-13.314],[-0.883,-7.077],[6.245,-3.446],[9.423,-9.683]] },
      h: 15,
      floors: [4,4,3.5,3.5],
      y: 0.02,
      face: { style: 'slits', bay: 4, w: 0.8, h: 0.4, rows: { "3": { style: 'arched', bay: 3, w: 0.9, h: 0.45 } } },
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.9, h: 0.7 } }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 2, u: 0.6, w: 1.6, h: 2.6, head: 'round' },
    {
      t: 'wall',
      path: [[-6.81,13.37],[1.2,17.42],[11.19,-2.19]],
      thick: 0.8,
      h: [2.6,1.8,1.6],
      ragged: 0.35,
      step: 1,
      color: 'b89e78'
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
