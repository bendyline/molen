// Kasbah of Sfax: Ochre citadel in the Sfax medina: high walls topped by pointed merlons, square bastion towers with a tall one at a corner, and arched halls round an inner court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kasbah_of_sfax',
  title: 'Kasbah of Sfax',
  anchor: [10.75858577,34.73375839],
  heading: -28.61045967,
  description: 'Ochre citadel in the Sfax medina: high walls topped by pointed merlons, square bastion towers with a tall one at a corner, and arched halls round an inner court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25.3,
    z: -21.6,
    step: 6,
    nx: 10,
    h: [-0.1,0.6,1.2,1.5,1.6,1.8,2,2.2,2.4,2.6,-0.6,0.1,0.7,1.1,1.3,1.5,1.7,1.9,2.1,2.3,-1.1,-0.4,0,0.4,0.8,1.1,1.3,1.5,1.7,1.9,-1.6,-1,-0.6,-0.3,0.2,0.6,1,1.2,1.4,1.6,-2.1,-1.5,-1.1,-0.9,-0.3,0.3,0.7,0.8,1,1.2,-2.5,-1.9,-1.5,-1,-0.5,0,0.4,0.5,0.7,1,-2.7,-2.2,-1.7,-1.2,-0.7,-0.2,0.1,0.2,0.4,0.9,-2.9,-2.4,-1.8,-1.3,-0.8,-0.4,0,0.2,0.4,0.7,-3,-2.5,-1.8,-1.3,-0.8,-0.5,-0.1,0.2,0.4,0.7]
  }
};

const design = {
  tone: { wall: 'c48d58', roof: 'a8855f', trim: 'd8ac78', base: 'a9784c', glass: '2a1e14', door: '4f3a26' },
  mat: { wall: 'earth_adobe', roof: 'gravel', trim: 'plaster_lime', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-16.6,-13.4,9,8,0] },
      h: 17,
      floors: 4,
      face: { style: 'slits', bay: 4, w: 0.8, h: 0.35 },
      base: { h: 1, out: 0.25 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.9, gap: 0.6, h: 1.1, style: 'pointed' } }
    },
    {
      of: { rect: [10,15,7,6.4,0] },
      h: 11,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.8, h: 0.35 },
      base: { h: 1, out: 0.25 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.9, gap: 0.6, h: 1.1, style: 'pointed' } }
    },
    {
      of: { rect: [17.4,12,7,8,0] },
      h: 9,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.8, h: 0.35 },
      base: { h: 1, out: 0.25 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.9, gap: 0.6, h: 1.1, style: 'pointed' } },
      y: 0.02
    },
    {
      of: { rect: [4,-12.6,8,6,0] },
      h: 9.4,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.8, h: 0.35 },
      base: { h: 1, out: 0.25 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.9, gap: 0.6, h: 1.1, style: 'pointed' } },
      y: 0.03
    },
    {
      of: { rect: [-2,-10,20,7,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 2.8, h: 0.78 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [13.6,-1,7,18,-8] },
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 2.4, h: 0.72 },
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-21.2,-17.2],[-9.4,-17.2],[-9,-14.3],[0,-15],[0.2,-16.8],[8,-15.4],[17,-9],[20.8,15.8],[13.8,17.2],[12.2,12],[5.8,13],[5.8,15.6],[-18.6,17.5]],
      thick: 1.6,
      h: 8.4,
      crenel: { w: 0.9, gap: 0.6, h: 1.1, style: 'pointed' },
      color: 'c48d58',
      closed: true
    },
    {
      t: 'wall',
      path: [[-20,0],[-6,0]],
      thick: 1,
      h: 6,
      crenel: { w: 0.9, gap: 0.6, h: 1.1, style: 'pointed' },
      color: 'c48d58'
    },
    { t: 'turned', at: [-8,-10], slot: 'wall', n: 8, layers: [[6.4,3],[10.2,3]] },
    { t: 'tower', at: [-8,-10], n: 8, w: 6.6, y: 10, h: 2.6, stages: [1], belfry: false, top: 'crenel', parapet: 1.3 },
    { t: 'door', mass: 1, edge: 0, w: 2.2, h: 3.6, head: 'round', steps: 2 },
    { t: 'door', mass: 0, edge: 0, w: 1.4, h: 2.6, head: 'round' }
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
