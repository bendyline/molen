// Carlisle Citadel: Carlisle Citadel, the western Courts: a squat round tower of red sandstone with tall arched windows and a corbelled battlement, beside a castellated range with a row of tall pointed windows and an arched porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'carlisle_citadel',
  title: 'Carlisle Citadel',
  anchor: [-2.93369467,54.89174127],
  heading: -60.524111,
  description: 'Carlisle Citadel, the western Courts: a squat round tower of red sandstone with tall arched windows and a corbelled battlement, beside a castellated range with a row of tall pointed windows and an arched porch.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25.9,
    z: -20.6,
    step: 6,
    nx: 10,
    h: [-1.9,-1.4,-0.8,-0.3,0.1,0.5,0.9,1.1,1.3,1.5,-1.9,-1.4,-0.9,-0.4,0,0.5,0.8,1.1,1.3,1.4,-1.8,-1.4,-0.9,-0.5,0,0.4,0.7,1,1.2,1.3,-1.7,-1.4,-1,-0.5,-0.1,0.3,0.6,0.9,1.1,1.2,-1.6,-1.3,-1,-0.6,-0.2,0.2,0.5,0.8,1,1.1,-1.6,-1.3,-1,-0.7,-0.3,0.1,0.4,0.7,0.9,1.1,-1.5,-1.3,-1,-0.7,-0.3,0,0.3,0.5,0.7,0.9,-1.4,-1.2,-1,-0.7,-0.4,-0.1,0.2,0.4,0.6,0.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a37160', trim: 'b48a76', base: '8a6052', roof: '6a686a', glass: '29323a', door: '41302a' },
  mat: { wall: 'stone_sandstone', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[-10,-16.2],[12,-16.3],[11.5,9.2],[11.4,13.7],[-1.7,12.6],[-10,8],[-10,-4]] },
      h: 10.8,
      floors: [4,6.8],
      face: {
        style: 'gothic',
        bay: 4.2,
        w: 1.2,
        h: 0.55,
        rows: {
          "1": {
            style: 'lancet',
            bay: 4.6,
            w: 1.7,
            h: 0.72,
            head: 'pointed',
            surround: 'hood',
            lights: [2,4],
            trim: 'b48a76',
            frame: 'd8d2c4'
          }
        }
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1, gap: 0.8, h: 0.8 } }
    },
    {
      of: { circle: [-10.2,4.8,11.2,20,0] },
      y: 0.02,
      h: 17.4,
      floors: [4.6,4.4,8.4],
      face: {
        style: 'arched',
        bay: 7,
        w: 1,
        h: 0.4,
        rows: { "0": 'blank', "2": { style: 'arched', w: 1.8, h: 0.66, lights: [2,4], surround: 'arch' } }
      },
      base: { h: 1.2, out: 0.35 },
      courses: [1,2],
      cornice: 'corbel',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 1.3, gap: 1.04, h: 0.8 } }
    },
    {
      of: { ring: [[11.4,9.2],[21.9,9.2],[21.1,13.4],[19.9,13.9],[11.4,13.7]] },
      h: 8.4,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.7200000000000001, h: 0.8 } }
    }
  ],
  parts: [
    { t: 'portal', mass: 2, edge: 0, w: 4.4, h: 5, d: 0.6, doorW: 2.4, doorH: 3.8, rise: 0.6 },
    { t: 'door', mass: 0, edge: 3, u: 0.5, w: 2, h: 3, head: 'pointed', surround: true },
    { t: 'flag', at: [19,11.6], y: 9.2, h: 6, color: 'd8d8d8' }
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
