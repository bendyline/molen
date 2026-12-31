// Beverweerd Castle: Kasteel Beverweerd: a cream neo-Gothic house with two battlemented square towers carrying dark slate spires, a crenellated roofline and a long balcony on the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beverweerd_castle',
  title: 'Beverweerd Castle',
  anchor: [5.2497904,52.03198152],
  heading: 60.2551187,
  description: 'Kasteel Beverweerd: a cream neo-Gothic house with two battlemented square towers carrying dark slate spires, a crenellated roofline and a long balcony on the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'e6dcc2', trim: 'f2eee0', roof: '575c64', base: 'b8ac94', glass: '303840', door: '4a3a2a' },
  mat: { wall: 'plaster_lime', roof: 'slate' },
  masses: [
    {
      of: { rect: [-1.6,0.6,22.6,20.4,0] },
      h: 12.6,
      floors: [4.2,4.2,4.2],
      face: { style: 'gothic', head: 'segment', bay: 3.2, w: 1.2, h: 0.66, trim: 'f2eee0', frame: '6a5c4c', surround: 'hood' },
      courses: [1],
      cornice: 'band',
      corniceColor: 'f2eee0',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.6, h: 0.65 }, coping: 'f2eee0' }
    },
    {
      of: { rect: [-11.8,9.2,6.4,6.4,0] },
      h: 16.5,
      y: 0.02,
      floors: [4.2,3.8,3.8,4.699999999999999],
      face: {
        style: 'gothic',
        head: 'segment',
        bay: 2.4,
        w: 1,
        h: 0.66,
        trim: 'f2eee0',
        frame: '6a5c4c',
        surround: 'hood',
        rows: { "3": { style: 'gothic', head: 'pointed', w: 1.1 } }
      },
      courses: [3],
      cornice: 'corbel',
      corniceColor: 'f2eee0',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.65 }, coping: 'f2eee0' }
    },
    {
      of: { rect: [8.4,9.4,6.8,6.8,0] },
      h: 18,
      y: 0.03,
      floors: [4.2,3.8,3.8,6.199999999999999],
      face: {
        style: 'gothic',
        head: 'segment',
        bay: 2.4,
        w: 1,
        h: 0.66,
        trim: 'f2eee0',
        frame: '6a5c4c',
        surround: 'hood',
        rows: { "3": { style: 'gothic', head: 'pointed', w: 1.1 } }
      },
      courses: [3],
      cornice: 'corbel',
      corniceColor: 'f2eee0',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.65 }, coping: 'f2eee0' }
    },
    {
      of: { rect: [12.2,-0.5,6,13,0] },
      h: 10.4,
      y: 0.04,
      floors: 3,
      face: { style: 'gothic', head: 'segment', bay: 3.2, w: 1.2, h: 0.66, trim: 'f2eee0', frame: '6a5c4c', surround: 'hood' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.6, h: 0.65 }, coping: 'f2eee0' }
    },
    {
      of: { rect: [-1.6,-0.8,15,12.6,0] },
      y: 12.6,
      h: 0.6,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'hip', pitch: 38, over: 0.2 }
    }
  ],
  parts: [
    { t: 'turned', slot: 'roof', color: '4a505a', at: [-11.8,9.2], layers: [[16.9,2.94],[17.9,2.1],[24,0.06]] },
    { t: 'finial', at: [-11.8,9.2], y: 23.8, h: 1.4 },
    { t: 'turned', slot: 'roof', color: '4a505a', at: [8.4,9.4], layers: [[18.4,3.108],[19.4,2.22],[25.5,0.06]] },
    { t: 'finial', at: [8.4,9.4], y: 25.3, h: 1.4 },
    { t: 'balcony', mass: 0, edge: 0, w: 11, depth: 1.2, y: 4.3 },
    { t: 'door', mass: 0, edge: 0, w: 1.8, h: 3, steps: 2, head: 'pointed', surround: 'arch', color: '4a3a2a' },
    { t: 'chimneys', at: [[-7,-3,17.6,1,0.8],[3.5,-3,17.6,1,0.8]] }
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
