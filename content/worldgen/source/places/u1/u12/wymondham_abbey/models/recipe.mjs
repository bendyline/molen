// Wymondham Abbey: Wymondham Abbey in Norfolk: a long flint and stone church between two tall towers, the square west tower and the slender octagonal east tower that stands roofless over a great open arch beside ruined walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wymondham_abbey',
  title: 'Wymondham Abbey',
  anchor: [1.10747667,52.57047276],
  heading: 90,
  description: 'Wymondham Abbey in Norfolk: a long flint and stone church between two tall towers, the square west tower and the slender octagonal east tower that stands roofless over a great open arch beside ruined walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '9b9384', trim: 'b7ad97', roof: '6b7178', base: '7d766a', glass: '2e373f', door: '3c2c1e' },
  mat: { wall: 'stone_drywall', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.2,0.5,13,37,0] },
      h: 17.5,
      floors: [10.5,7],
      face: { style: 'romanesque', bay: 3.7, w: 1.2, h: 0.62, sillAt: 0.22, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 20, dir: 90, verge: 'coped', gables: [0,2] }
    },
    {
      of: { rect: [10,0.5,6.8,36,0] },
      y: 0.02,
      h: 9.4,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 2, h: 0.62, sillAt: 0.22 },
      cornice: 'corbel',
      roof: { type: 'shed', down: 0, pitch: 18 }
    },
    {
      of: { rect: [-9.7,-3.5,7,31,0] },
      y: 0.04,
      h: 11.5,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 2.2, h: 0.62, sillAt: 0.22 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: true }
    },
    {
      of: { rect: [-13.5,14,6,6,0] },
      y: 0.06,
      h: 9,
      floors: 2,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 24, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'buttresses', mass: 1, edges: [1], bay: 4, w: 0.8, d: 0.9, h: 8.5, pinnacle: 1.2 },
    { t: 'door', mass: 3, edge: 3, w: 2.2, h: 3.6, head: 'pointed', hood: true },
    {
      t: 'tower',
      at: [0.6,24.6],
      w: 11.6,
      h: 42,
      y: 0.02,
      stages: [2.2,1.3,1.1,1],
      shrink: 0.985,
      belfry: { n: 2, w: 1.3, h: 0.66, head: 'round' },
      buttress: 1.5,
      quoins: true,
      top: 'crenel',
      crenel: { w: 1, gap: 0.8, h: 1 },
      pinnacles: false
    },
    { t: 'window', mass: 0, edge: 0, y: 5, w: 3, h: 7 },
    {
      t: 'wall',
      path: [[-4.6,-18.6],[5.4,-18.6]],
      h: 18.5,
      thick: 1.4,
      ragged: 0.01,
      step: 4,
      holes: [{"edge":0,"w":6,"h":14.5,"sill":0.02,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-4.6,-28],[5.4,-28]],
      h: 18.5,
      thick: 1.4,
      ragged: 0.01,
      step: 4,
      holes: [{"edge":0,"w":6.4,"h":15.5,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-4.6,-27.2],[-4.6,-19.4]],
      h: 18.5,
      thick: 1.4,
      ragged: 0.01,
      step: 4,
      holes: [{"edge":0,"w":3.6,"h":9,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[5.4,-27.2],[5.4,-19.4]],
      h: 18.5,
      thick: 1.4,
      ragged: 0.01,
      step: 4,
      holes: [{"edge":0,"w":3.6,"h":9,"sill":0,"head":"pointed"}]
    },
    {
      t: 'tower',
      at: [0.4,-23.3],
      w: 10.6,
      n: 8,
      h: 20,
      y: 18.5,
      stages: [1.2,1],
      shrink: 0.95,
      belfry: { n: 1, w: 1.5, h: 0.68, head: 'round' },
      quoins: false,
      top: 'crenel',
      crenel: { w: 1.6, gap: 1.1, h: 1.6 }
    },
    {
      t: 'wall',
      path: [[-9.5,-19],[-9.5,-30]],
      h: 9,
      thick: 1,
      ragged: 0.6,
      step: 1.6,
      holes: [{"edge":0,"w":1.6,"h":4,"sill":2,"head":"pointed"}]
    },
    { t: 'wall', path: [[9.6,-19],[13,-19],[13,-30]], h: [8,6,4], thick: 1, ragged: 0.6, step: 1.6 },
    { t: 'wall', path: [[-6,-36],[-2,-36]], h: 7, thick: 1, ragged: 0.6, step: 1.2 }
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
