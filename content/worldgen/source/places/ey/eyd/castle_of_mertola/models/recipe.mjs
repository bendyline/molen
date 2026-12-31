// Castle of Mertola: Mertola Castle: a tall square keep with pointed merlons at the north end of a walled hilltop, brown schist walls with pale quoins, square towers along the east side and a round-cornered bastion at the south.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_mertola',
  title: 'Castle of Mertola',
  anchor: [-7.6645919,37.6380196],
  heading: 4,
  description: 'Mertola Castle: a tall square keep with pointed merlons at the north end of a walled hilltop, brown schist walls with pale quoins, square towers along the east side and a round-cornered bastion at the south.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25,
    z: -40,
    step: 6,
    nx: 8,
    h: [-6.8,-5.4,-4,-2.8,-1.7,-0.6,0.3,1.2,-6.2,-4.8,-3.5,-2.3,-1.2,-0.2,0.7,1.6,-5.7,-4.4,-3,-1.9,-0.9,0.1,1,1.8,-5.5,-4.1,-2.8,-1.6,-0.6,0.4,1.2,2,-5.2,-3.9,-2.6,-1.4,-0.4,0.6,1.4,2.2,-5,-3.7,-2.5,-1.3,-0.3,0.7,1.5,2.2,-4.8,-3.6,-2.4,-1.2,-0.2,0.8,1.6,2.2,-4.7,-3.5,-2.3,-1.2,-0.1,0.9,1.6,2.2,-4.5,-3.3,-2.1,-1,0,0.9,1.6,2.1,-4.3,-3.1,-2,-0.8,0.1,0.9,1.6,2,-4.2,-3.1,-1.9,-0.8,0,0.8,1.3,1.6,-4.2,-3,-1.9,-0.8,-0.1,0.6,1.1,1.2,-4.1,-3,-1.9,-0.9,-0.2,0.3,0.7,0.8]
  }
};

const design = {
  front: 0,
  tone: { wall: '94795a', base: '856c50', trim: 'b09c7c', roof: '8c7a62', glass: '1c1611' },
  mat: { wall: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-3.5,-30,11,11,0] },
      h: 22,
      face: { style: 'slits', bay: 4.5, rows: { "0": 'blank' } },
      floors: 4,
      base: { h: 1.6, out: 0.5, color: '856c50' },
      quoins: 'b09c7c',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.8, gap: 0.7, h: 0.9, style: 'pointed' } }
    },
    {
      of: { rect: [5.4,-5.5,7,9,0] },
      h: 10.8,
      face: 'blank',
      base: false,
      quoins: 'b09c7c',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [5.6,5.6,7.6,11,0] },
      h: 11.4,
      face: 'blank',
      base: false,
      quoins: 'b09c7c',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { circle: [1.6,19.2,5.6,16] },
      h: 11,
      face: 'blank',
      base: { h: 1.2, out: 0.4, color: '856c50' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'wall', path: [[2,-27],[5.6,-10]], h: 6.4, thick: 1.6, ragged: 0.04, step: 1.6, color: '94795a' },
    {
      t: 'wall',
      path: [[-3.8,20.5],[-17,13],[-20,-10],[-14,-27],[-9,-29.5]],
      h: [9,8.5,8,9,9.5],
      thick: 1.8,
      ragged: 0.08,
      step: 2,
      color: '94795a',
      holes: [{"edge":1,"at":0.4,"w":1.4,"h":2.6,"sill":0,"head":"round"}]
    },
    {
      t: 'boxes',
      at: [[-4.19,7.9,20.28,0.9,0.8,0.7,150.4],[-5.58,7.9,19.49,0.9,0.8,0.7,150.4],[-6.97,7.9,18.7,0.9,0.8,0.7,150.4],[-8.36,7.9,17.91,0.9,0.8,0.7,150.4],[-9.76,7.9,17.12,0.9,0.8,0.7,150.4],[-11.15,7.9,16.33,0.9,0.8,0.7,150.4],[-12.54,7.9,15.54,0.9,0.8,0.7,150.4],[-13.93,7.9,14.74,0.9,0.8,0.7,150.4],[-15.32,7.9,13.95,0.9,0.8,0.7,150.4],[-16.71,7.9,13.16,0.9,0.8,0.7,150.4]],
      color: '94795a',
      near: 1
    },
    { t: 'window', at: [2.2,-24.45], deg: 0, y: 16, w: 0.9, h: 1.5, head: 'round' }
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
