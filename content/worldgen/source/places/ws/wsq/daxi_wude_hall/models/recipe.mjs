// Daxi Wude Hall: Daxi Wude Hall, a Japanese-era martial arts hall: grey-green boarded walls, a broad dark hip-and-gable roof with fish ornaments on the ridge and a gabled entrance porch on posts at the front end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'daxi_wude_hall',
  title: 'Daxi Wude Hall',
  anchor: [121.286093,24.88102397],
  heading: 35.838,
  description: 'Daxi Wude Hall, a Japanese-era martial arts hall: grey-green boarded walls, a broad dark hip-and-gable roof with fish ornaments on the ridge and a gabled entrance porch on posts at the front end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[10.95,6.31],[10.75,-6.91],[-11.58,-6.82],[-11.38,6.4]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9a9c90', trim: 'bfbdb0', roof: '5d5f61', base: '8a877d', glass: '2f3330', door: '4e3426', gold: '8f9c92' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_flat', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 5.2,
      floors: 1,
      face: { style: 'shoji', bay: 3.1, w: 2.1, h: 0.55, sillAt: 0.3, frame: '6a6458' },
      base: { h: 1, out: 0.35, color: '8a877d' },
      cornice: 'none',
      pilasters: { bay: 3.1, w: 0.3, d: 0.14, color: 'bfbdb0' },
      roof: { type: 'irimoya', pitch: 36, over: 1.3, gablet: 0.45, gableColor: '55504a' }
    },
    {
      of: { rect: [13.6,0,5,6.4,0] },
      h: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [13.5,0,5.4,7,0] },
      y: 4.2,
      h: 0.5,
      color: 'bfbdb0',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.8, gableColor: '4c463e' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, y: 1, w: 2.8, h: 2.9, color: '4e3426' },
    { t: 'box', at: [15.8,1,-3], size: [0.32,3.2,0.32], color: 'bfbdb0', slot: 'wall', deg: 0 },
    { t: 'box', at: [15.8,1,3], size: [0.32,3.2,0.32], color: 'bfbdb0', slot: 'wall', deg: 0 },
    { t: 'box', at: [15.8,1,-1.8], size: [0.32,3.2,0.32], color: 'bfbdb0', slot: 'wall', deg: 0 },
    { t: 'box', at: [15.8,1,1.8], size: [0.32,3.2,0.32], color: 'bfbdb0', slot: 'wall', deg: 0 },
    { t: 'steps', mass: 1, edge: 1, w: 3.4, n: 6, h: 1, out: 0.1, color: '9b988e' },
    {
      t: 'rods',
      lines: [
        [[11.6,1.9,-6.4],[11.6,1.9,-2.4000000000000004],0.09],
        [[11.6,1.4,-6.4],[11.6,1.4,-2.4000000000000004],0.06],
        [[11.6,1,-6.4],[11.6,1.95,-6.4],0.07],
        [[11.6,1,-5.4],[11.6,1.95,-5.4],0.07],
        [[11.6,1,-4.4],[11.6,1.95,-4.4],0.07],
        [[11.6,1,-3.4000000000000004],[11.6,1.95,-3.4000000000000004],0.07],
        [[11.6,1,-2.4000000000000004],[11.6,1.95,-2.4000000000000004],0.07]
      ],
      color: 'bfbdb0'
    },
    {
      t: 'rods',
      lines: [
        [[11.6,1.9,2.4000000000000004],[11.6,1.9,6.4],0.09],
        [[11.6,1.4,2.4000000000000004],[11.6,1.4,6.4],0.06],
        [[11.6,1,2.4000000000000004],[11.6,1.95,2.4000000000000004],0.07],
        [[11.6,1,3.4000000000000004],[11.6,1.95,3.4000000000000004],0.07],
        [[11.6,1,4.4],[11.6,1.95,4.4],0.07],
        [[11.6,1,5.4],[11.6,1.95,5.4],0.07],
        [[11.6,1,6.4],[11.6,1.95,6.4],0.07]
      ],
      color: 'bfbdb0'
    },
    { t: 'finial', at: [-8,9.6,0], h: 1.3, kind: 'spire', color: '8f9c92' },
    { t: 'finial', at: [8,9.6,0], h: 1.3, kind: 'spire', color: '8f9c92' }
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
