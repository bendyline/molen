// St Beuno's Church, Clynnog Fawr: St Beuno Church at Clynnog Fawr: a large late medieval church of brown-gray stone, embattled all round, with big pointed windows, a tapering buttressed west tower and the detached chapel of St Beuno joined to it by a passage.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_beuno_s_church_clynnog_fawr',
  title: 'St Beuno\'s Church, Clynnog Fawr',
  anchor: [-4.36531408,53.02097215],
  heading: 71.56505118,
  description: 'St Beuno Church at Clynnog Fawr: a large late medieval church of brown-gray stone, embattled all round, with big pointed windows, a tapering buttressed west tower and the detached chapel of St Beuno joined to it by a passage.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.9,
    z: -30.9,
    step: 6,
    nx: 8,
    h: [-1.5,-0.9,-0.3,0.4,1.1,1.6,2.2,2.7,-1.6,-1.1,-0.5,0.2,0.9,1.4,1.9,2.4,-1.6,-1.1,-0.5,0.1,0.7,1.2,1.8,2.2,-1.6,-1.1,-0.6,0,0.6,1.1,1.6,2.1,-1.4,-1,-0.5,0,0.5,1,1.5,2,-1.2,-0.8,-0.4,0,0.5,1,1.4,1.9,-1,-0.6,-0.3,0,0.4,0.9,1.3,1.7,-0.7,-0.5,-0.2,0.1,0.5,0.8,1.2,1.6,-0.4,-0.2,0,0.2,0.5,0.8,1.1,1.4,0,0.1,0.2,0.4,0.6,0.8,1,1.3,0.4,0.4,0.4,0.5,0.6,0.8,0.9,1.1,0.8,0.7,0.6,0.6,0.7,0.7,0.9,1]
  }
};

const design = {
  front: 0,
  tone: { wall: '96897a', trim: 'b0a58e', roof: '666a6e', base: '807460', glass: '2c3442', door: '5a3a24' },
  mat: { wall: 'stone_drywall', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-2.2,2,11.6,16,-10] },
      h: 8.2,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.4, h: 0.68, sillAt: 0.2, head: 'pointed', frame: 'b0a58e', lights: [3,4] },
      base: { h: 0.5, out: 0.15 },
      cornice: 'band',
      corniceColor: 'b0a58e',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.7 }, coping: 'b0a58e' }
    },
    {
      of: { rect: [-0.2,-9.6,26,9.6,7] },
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.4, h: 0.68, sillAt: 0.2, head: 'pointed', frame: 'b0a58e', lights: [3,4] },
      base: { h: 0.5, out: 0.15 },
      cornice: 'band',
      corniceColor: 'b0a58e',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.7 }, coping: 'b0a58e' }
    },
    {
      of: { rect: [0,-19.8,11.8,12,9] },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.4, h: 0.68, sillAt: 0.2, head: 'pointed', frame: 'b0a58e', lights: [3,4] },
      base: { h: 0.5, out: 0.15 },
      cornice: 'band',
      corniceColor: 'b0a58e',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.7 }, coping: 'b0a58e' }
    },
    {
      of: { rect: [-8.6,-21.4,6,5.6,9] },
      h: 4.5,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 1.2, h: 0.68, sillAt: 0.2, head: 'pointed', frame: 'b0a58e', lights: [3,4] },
      base: { h: 0.5, out: 0.15 },
      cornice: 'band',
      corniceColor: 'b0a58e',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.7 }, coping: 'b0a58e' }
    },
    {
      of: { rect: [9,17.2,9.4,17.4,21] },
      h: 6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 1.8, h: 0.68, sillAt: 0.2, head: 'pointed', frame: 'b0a58e', lights: [3,4] },
      base: { h: 0.5, out: 0.15 },
      cornice: 'band',
      corniceColor: 'b0a58e',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.7 }, coping: 'b0a58e' }
    },
    {
      of: { rect: [3,14.4,6.4,3.4,-10] },
      h: 3.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 0.9, h: 0.68, sillAt: 0.2, head: 'pointed', frame: 'b0a58e', lights: [3,4] },
      base: { h: 0.5, out: 0.15 },
      cornice: 'band',
      corniceColor: 'b0a58e',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.7 }, coping: 'b0a58e' }
    }
  ],
  parts: [
    { t: 'window', mass: 2, edge: 2, y: 1.8, w: 7.4, h: 5.6, head: 'pointed', lights: [7,3], frame: 'b0a58e' },
    { t: 'window', mass: 1, edge: 1, y: 1.8, w: 5, h: 5.4, head: 'pointed', lights: [5,3], frame: 'b0a58e' },
    {
      t: 'tower',
      at: [-3.4,14.2],
      w: 8.8,
      deg: -10,
      h: 21,
      stages: [1.5,1,1],
      shrink: 0.9,
      buttress: true,
      belfry: { n: 2, w: 0.7, h: 0.55, head: 'round' },
      crenel: true,
      pinnacles: false,
      top: 'crenel'
    },
    { t: 'window', mass: 0, edge: 0, y: 7.4, w: 2.6, h: 3.6, head: 'pointed', lights: [3,3], frame: 'b0a58e' },
    { t: 'door', mass: 0, edge: 0, x: 4.6, w: 2, h: 3.2, head: 'pointed', surround: 'b0a58e' },
    { t: 'door', mass: 4, edge: 0, w: 1.6, h: 2.8, head: 'pointed' },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 4.6, w: 0.8, d: 0.8, h: 8.4, pinnacle: 1.4 },
    { t: 'buttresses', mass: 4, edges: [1,3], bay: 4.6, w: 0.7, d: 0.7, h: 6, pinnacle: 1.2 }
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
