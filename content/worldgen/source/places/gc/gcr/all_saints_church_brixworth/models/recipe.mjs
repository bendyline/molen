// All Saints' Church, Brixworth: All Saints, Brixworth: an Anglo-Saxon church of brown ironstone with round arches edged in red Roman brick, a west tower with a half-round stair turret, a clock and a tall stone spire, a long low nave and a polygonal apse.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'all_saints_church_brixworth',
  title: 'All Saints\' Church, Brixworth',
  anchor: [-0.9044227,52.3339461],
  heading: 84,
  description: 'All Saints, Brixworth: an Anglo-Saxon church of brown ironstone with round arches edged in red Roman brick, a west tower with a half-round stair turret, a clock and a tall stone spire, a long low nave and a polygonal apse.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: '9d7750', trim: 'b59a70', roof: '6d5a4e', base: '7d6246', glass: '2b3036', door: '43302a' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-3.25,4.7,11.9,18.8,0] },
      h: 10.6,
      floors: [5.6,4.4],
      face: {
        style: 'romanesque',
        bay: 3.9,
        w: 2,
        h: 0.72,
        sillAt: 0.1,
        head: 'round',
        surround: 'arch',
        trim: 'a4644a',
        rows: { "1": { w: 1, h: 0.56, sillAt: 0.14, surround: 'arch', trim: 'a4644a' } }
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 31, over: 0.3, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-3.2,-10.4,11.7,11.6,0] },
      h: 9.2,
      floors: [5,3.8],
      face: {
        style: 'romanesque',
        bay: 3.9,
        w: 2,
        h: 0.72,
        sillAt: 0.1,
        head: 'round',
        surround: 'arch',
        trim: 'a4644a',
        rows: { "1": { w: 1, h: 0.56, sillAt: 0.14, surround: 'arch', trim: 'a4644a' } }
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, over: 0.3, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [5.6,-10.4,6,11.4,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'lancet', bay: 3.4, w: 1.2, h: 0.55 },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, rise: 2 }
    },
    {
      of: { ring: [[1.2,-16.2],[1.4,-19.7],[1,-21.4],[-0.9,-23.1],[-4.3,-23.1],[-6.4,-21.3],[-6.9,-19.9],[-6.9,-16.2]] },
      h: 7.4,
      floors: 1,
      face: { style: 'romanesque', bay: 3, w: 1.1, h: 0.5, trim: 'a4644a' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 32 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-3.55,17.05],
      w: 7.4,
      d: 6,
      deg: 0,
      h: 24,
      stages: [11,6.5,6.5],
      shrink: 0.97,
      belfry: { n: 2, w: 1.1, h: 0.5, head: 'pointed' },
      clock: { r: 1.05, at: 0.63, sides: [1] },
      top: 'broach',
      topH: 17,
      topColor: '8d7a62',
      topSlot: 'wall',
      finial: 'vane',
      y: 0.02
    },
    { t: 'box', at: [-1,27,17.05], size: [0.5,1.8,0.9], color: '8d7a62', deg: 0 },
    { t: 'box', at: [-6.1,27,17.05], size: [0.5,1.8,0.9], color: '8d7a62', deg: 0 },
    { t: 'box', at: [-3.55,27,19.25], size: [0.9,1.8,0.5], color: '8d7a62', deg: 0 },
    { t: 'box', at: [-3.55,27,14.850000000000001], size: [0.9,1.8,0.5], color: '8d7a62', deg: 0 },
    { t: 'turret', at: [-3.55,20.1], w: 5.4, h: 19, stages: 3, top: 'cone', topH: 1.6, topColor: '6d5a4e', y: 0.02 },
    { t: 'door', mass: 0, edge: 1, u: 0.82, w: 1.8, h: 3.4, head: 'round', surround: 'arch' }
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
