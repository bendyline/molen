// Panagia Skafidia Monastery: Fortified monastery of rough buff stone near the sea: a tall polygonal corner tower with an arched top storey and tiled roof at the west end, and long tiled ranges with small windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'panagia_skafidia_monastery',
  title: 'Panagia Skafidia Monastery',
  anchor: [21.3257805,37.7008237],
  heading: 0,
  description: 'Fortified monastery of rough buff stone near the sea: a tall polygonal corner tower with an arched top storey and tiled roof at the west end, and long tiled ranges with small windows.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.6,
    z: -16.2,
    step: 6,
    nx: 8,
    h: [-2.6,-2.3,-1.9,-1.7,-1.5,-1.2,-1,-0.8,-2.1,-1.8,-1.4,-1.2,-0.9,-0.6,-0.4,-0.1,-1.6,-1.3,-0.9,-0.6,-0.3,0,0.2,0.5,-1.1,-0.8,-0.5,-0.1,0.3,0.6,0.9,1.2,-0.6,-0.3,0,0.4,0.8,1.2,1.5,1.7,-0.1,0.2,0.5,1,1.4,1.8,2,2.3,0.5,0.8,1.1,1.5,2,2.4,2.6,2.9]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a39275', trim: 'c3b08c', roof: 'b8804e', base: '8a7c66', glass: '2a241c', door: '6a3a20' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-9,4.5],[10.1,4.5],[10.1,0.5],[11.3,-0.7],[10.1,-2.1],[10.1,-6.1],[-9,-6.3]] },
      h: 6.4,
      floors: 2,
      face: { style: 'slits', bay: 3, w: 0.6, h: 0.3, sillAt: 0.45, surround: 'flat', trim: 'c8b490' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.4 }
    },
    {
      of: { circle: [-13,-0.8,5.4,8,22.5] },
      h: 11.2,
      floors: [4,3.4,3.6],
      face: {
        style: 'slits',
        bay: 2.8,
        w: 0.6,
        h: 0.3,
        sillAt: 0.45,
        surround: 'flat',
        trim: 'c8b490',
        rows: { "2": { style: 'arched', bay: 2.6, w: 1.3, h: 0.7, sillAt: 0.1, surround: 'arch', glass: '3a2a1c' } }
      },
      base: { h: 1.6, out: 0.45 },
      courses: [2],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.6 }
    },
    {
      of: { rect: [-3,7.4,12,5.6,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'slits', bay: 3, w: 0.6, h: 0.3, sillAt: 0.45, surround: 'flat', trim: 'c8b490' },
      roof: { type: 'shed', pitch: 18, down: 90, over: 0.35 }
    },
    {
      of: { rect: [5,-9,10,5.4,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'slits', bay: 3, w: 0.6, h: 0.3, sillAt: 0.45, surround: 'flat', trim: 'c8b490' },
      roof: { type: 'gable', pitch: 22, over: 0.35 }
    }
  ],
  parts: [
    { t: 'chimneys', at: [[-11,-3,14.6,0.6,0.6],[2,-1,10,0.55,0.55]] },
    { t: 'wall', path: [[10.1,4.5],[14,4.5],[14,-9],[10,-9]], h: 3.4, thick: 0.6, color: '9c8c70' }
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
