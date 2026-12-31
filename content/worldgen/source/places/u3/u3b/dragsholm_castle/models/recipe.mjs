// Dragsholm Castle: Dragsholm Castle: a tall white-limewashed manor of four storeys round a U-shaped court, with steep black tiled hipped roofs, a pediment with round windows on the court front, a battlemented stair bay on the garden side and a lower red-roofed wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dragsholm_castle',
  title: 'Dragsholm Castle',
  anchor: [11.3908333,55.771085],
  heading: 177,
  description: 'Dragsholm Castle: a tall white-limewashed manor of four storeys round a U-shaped court, with steep black tiled hipped roofs, a pediment with round windows on the court front, a battlemented stair bay on the garden side and a lower red-roofed wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e6e4dd', trim: 'd6d4ca', base: 'b9b6ac', roof: '3b3e44', roof2: '9a5a42', glass: '2c3338', door: '5d7f84' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', roof2: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[17.3,20.5],[-19.4,21.6],[-19.3,-22.4],[2.7,-21.9],[2.9,-10.1],[-9.3,-10.1],[-9.2,10.2],[18.2,9.7]] },
      h: 13.4,
      floors: [3.6,3.5,3.4,2.9],
      face: {
        style: 'mill',
        bay: 3.1,
        w: 1.15,
        h: 0.52,
        surround: 'flat',
        lights: [3,4],
        trim: 'd0cec4',
        frame: '6d7470',
        rows: { "0": { h: 0.4, w: 0.95 } }
      },
      base: { h: 0.8, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 47, over: 0.35 }
    },
    {
      of: { rect: [11.3,-15.4,17.4,10.8,0] },
      y: 0.02,
      h: 7.4,
      floors: [3.6,3.4],
      face: {
        style: 'mill',
        bay: 3.1,
        w: 1.15,
        h: 0.52,
        surround: 'flat',
        lights: [3,4],
        trim: 'd0cec4',
        frame: '6d7470',
        rows: { "0": { h: 0.4, w: 0.95 } }
      },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, slot: 'roof2', verge: 'board' }
    },
    {
      of: { rect: [-20.2,0,2.6,5.2,0] },
      y: 0.04,
      h: 15.8,
      floors: 4,
      face: {
        style: 'mill',
        bay: 2.4,
        w: 0.9,
        h: 0.52,
        surround: 'flat',
        lights: [3,4],
        trim: 'd0cec4',
        frame: '6d7470',
        rows: { "0": { h: 0.4, w: 0.95 } }
      },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.8, gap: 0.6400000000000001, h: 0.7 } }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 5, shape: 'triangle', u: 0.5, w: 9.5, h: 3.8, thick: 0.5 },
    { t: 'window', mass: 0, edge: 5, u: 0.5, y: 14, w: 1.2, h: 1.2, head: 'round' },
    { t: 'door', mass: 0, edge: 5, u: 0.5, w: 1.5, h: 2.7, head: 'round', color: '5d7f84' },
    { t: 'dormers', mass: 0, edges: [6,4], n: 1, w: 1.8, h: 2, roof: 'gable' },
    {
      t: 'chimneys',
      color: 'd9d6cc',
      at: [[-14.3,-15,20.6,1.4,1],[-14.3,-4,20.4,1.4,1],[-14.3,8,20.4,1.4,1],[-5,15.8,20.4,1.4,1],[6,15.5,20.2,1.4,1]]
    },
    { t: 'steps', mass: 2, edge: 3, w: 2.6, h: 1.2, out: 0.8, n: 5 }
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
