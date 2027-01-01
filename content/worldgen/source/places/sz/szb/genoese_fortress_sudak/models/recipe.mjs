// Genoese Fortress of Sudak: Consul castle of the Genoese fortress at Sudak: a tall square keep and a smaller tower in tan stone joined by walls with swallow-tail battlements, and the long curtain climbing toward the crag.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'genoese_fortress_sudak',
  title: 'Genoese Fortress of Sudak',
  anchor: [34.9608216,44.8414061],
  heading: 0.523507,
  description: 'Consul castle of the Genoese fortress at Sudak: a tall square keep and a smaller tower in tan stone joined by walls with swallow-tail battlements, and the long curtain climbing toward the crag.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -167.6,
    z: -10.6,
    step: 9,
    nx: 23,
    h: [25.8,25.2,23,20.4,17.6,15,13.2,11.9,10.3,10.7,11.7,10,8.9,8.3,8.2,8.7,8.3,6.8,5.3,3.4,1.4,-2.4,-6.1,23.4,21.7,20.4,17.9,14.9,14.2,13.5,11.7,10.4,10.5,8.9,7.7,6.1,5.2,5.3,5.3,5,3.7,2.6,-0.3,-3.7,-8,-13.7,18.7,17.3,15.4,13,11.8,11.1,10.3,9.6,7.6,6.2,5,3.4,1.7,1.7,1.5,1.2,0.3,-1.2,-3.5,-5.5,-9.7,-15,-21.9,13.3,11.8,9.8,7.9,6.6,6.1,6.1,4.4,2.6,1.1,-0.2,-1.5,-2.2,-2.2,-3.2,-3.9,-6.1,-8,-10.5,-13.3,-16.7,-22.4,-28.5]
  }
};

const design = {
  tone: { wall: 'b59e78', trim: 'c4ae88', roof: '8a7c64', base: '98846a', glass: '221c16', door: '3a2c20' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone', roof: 'gravel' },
  masses: [
    {
      of: { rect: [10,3.5,9.4,11,0] },
      h: 20,
      floors: 4,
      face: { style: 'slits', bay: 4, w: 0.6, h: 0.4 },
      base: { h: 1.4, out: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.8, h: 1.3, t: 0.6, style: 'swallow' } },
      y: 0.02
    },
    {
      of: { rect: [-13.8,1.3,7,10.4,0] },
      h: 12,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.6, h: 0.4 },
      base: { h: 1.4, out: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.8, h: 1.3, t: 0.6, style: 'swallow' } }
    },
    {
      of: { rect: [-3.6,1.2,13.4,9.8,0] },
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 4, w: 1, h: 0.4 },
      base: { h: 1.4, out: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.8, h: 1.3, t: 0.6, style: 'swallow' } }
    },
    {
      of: { rect: [17.4,-2.7,5,5.6,0] },
      h: 14,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.6, h: 0.4 },
      base: { h: 1.4, out: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.8, h: 1.3, t: 0.6, style: 'swallow' } }
    },
    {
      of: { rect: [-100,1,6.4,6.4,0] },
      h: 11,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.6, h: 0.4 },
      base: { h: 1.4, out: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.8, h: 1.3, t: 0.6, style: 'swallow' } }
    },
    {
      of: { rect: [-160,-3,6,6,0] },
      h: 10,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.6, h: 0.4 },
      base: { h: 1.4, out: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.8, h: 1.3, t: 0.6, style: 'swallow' } }
    }
  ],
  parts: [
    { t: 'turret', mass: 0, corner: 2, w: 2.6, h: 4.5, y: 19, corbel: true, top: 'crenel', color: 'b59e78' },
    { t: 'wall', path: [[-17,1],[-60,3],[-100,1],[-132,-2],[-160,-3]], h: 6.4, thick: 2, crenel: true, color: 'a8926e' },
    { t: 'door', mass: 2, edge: 0, w: 2, h: 3, head: 'pointed' }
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
