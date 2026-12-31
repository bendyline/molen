// St Mary's Abbey, York: Ruin of the abbey church: the north aisle wall of the nave with its row of open pointed windows over a blind arcade, the tall northwest pier of the crossing with one arch, and two broken pieces of the west front with the entrance between them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_s_abbey_york',
  title: 'St Mary\'s Abbey, York',
  anchor: [-1.08817377,53.96211017],
  heading: 68,
  description: 'Ruin of the abbey church: the north aisle wall of the nave with its row of open pointed windows over a blind arcade, the tall northwest pier of the crossing with one arch, and two broken pieces of the west front with the entrance between them.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'cdbf9f', trim: 'd6c9ab', base: 'b3a688' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    { of: { ring: [[-13.78,-4.73],[-1.46,37.51],[-2.66,37.85],[-14.98,-4.39]] }, h: 11, hidden: true },
    { of: { ring: [[-2.71,39.02],[5.93,36.5],[5.59,35.34],[-3.05,37.86]] }, h: 9, hidden: true },
    { of: { ring: [[11.72,34.91],[17.48,33.23],[17.08,31.89],[11.32,33.57]] }, h: 7, hidden: true }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-14.63,-5.42],[-1.92,38.16]],
      h: 12.1,
      thick: 1.24,
      ragged: 0.14,
      step: 1.1,
      holes: [{"n":8,"bay":5.45,"w":2.7,"h":6.2,"sill":4.4,"head":"pointed"}]
    },
    {
      t: 'boxes',
      at: [[-15.53,0,-4.22,1,8.6,1.5,73.7],[-14.01,0,1.01,1,7.1,1.5,73.7],[-12.48,0,6.24,1,7.6,1.5,73.7],[-10.95,0,11.47,1,8.1,1.5,73.7],[-9.43,0,16.7,1,8.6,1.5,73.7],[-7.9,0,21.94,1,7.1,1.5,73.7],[-6.38,0,27.17,1,7.6,1.5,73.7],[-4.85,0,32.4,1,8.1,1.5,73.7],[-3.32,0,37.63,1,8.6,1.5,73.7]]
    },
    {
      t: 'boxes',
      at: [[-13.61,0,-4.78,0.55,9.6,0.45,73.7],[-12.09,0,0.45,0.55,9.25,0.45,73.7],[-10.56,0,5.68,0.55,8.9,0.45,73.7],[-9.03,0,10.91,0.55,8.55,0.45,73.7],[-7.51,0,16.14,0.55,9.6,0.45,73.7],[-5.98,0,21.38,0.55,9.25,0.45,73.7],[-4.46,0,26.61,0.55,8.9,0.45,73.7],[-2.93,0,31.84,0.55,8.55,0.45,73.7],[-1.4,0,37.07,0.55,9.6,0.45,73.7]]
    },
    { t: 'boxes', slot: 'trim', color: 'd6c9ab', at: [[-7.5,4.05,16.45,44,0.28,0.3,73.7]] },
    {
      t: 'arcade',
      mass: 0,
      edge: 0,
      near: 2,
      depth: 0.16,
      thick: 0.14,
      h: 3.75,
      bay: 1.37,
      w: 1.06,
      open: 3.3,
      head: 'pointed',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 0,
      edge: 2,
      near: 2,
      depth: 0.16,
      thick: 0.14,
      h: 3.75,
      bay: 1.37,
      w: 1.06,
      open: 3.3,
      head: 'pointed',
      roof: 0
    },
    {
      t: 'wall',
      path: [[-9.62,-7.51],[-16.14,-5.61]],
      h: [15.6,14.2],
      thick: 1.7,
      ragged: 0.08,
      step: 1.2,
      holes: [{"at":2.95,"w":3.1,"h":10,"sill":0,"head":"pointed"}]
    },
    { t: 'turned', at: [-8.75,-7.76], n: 12, layers: [[-0.6,1.75],[0.7,1.7],[0.9,1.35],[16.4,1.3]] },
    { t: 'turned', at: [-7.35,-7.76], near: 0, layers: [[0,0.42],[15.2,0.38]] },
    { t: 'turned', at: [-7.760050506338834,-6.770050506338833], near: 1, n: 6, layers: [[0,0.42],[16.4,0.38]] },
    { t: 'turned', at: [-8.75,-6.359999999999999], near: 0, layers: [[0,0.42],[15.6,0.38]] },
    { t: 'turned', at: [-9.739949493661166,-6.770050506338833], near: 1, n: 6, layers: [[0,0.42],[16.8,0.38]] },
    { t: 'turned', at: [-10.15,-7.76], near: 0, layers: [[0,0.42],[16,0.38]] },
    { t: 'turned', at: [-9.739949493661166,-8.749949493661166], near: 1, n: 6, layers: [[0,0.42],[15.2,0.38]] },
    { t: 'turned', at: [-8.75,-9.16], near: 0, layers: [[0,0.42],[16.4,0.38]] },
    { t: 'turned', at: [-7.760050506338834,-8.749949493661166], near: 1, n: 6, layers: [[0,0.42],[15.6,0.38]] },
    { t: 'turned', at: [-15.26,-6.86], near: 1, n: 6, layers: [[-0.4,0.4],[13.2,0.36]] },
    { t: 'turned', at: [-14.73,-5.03], near: 1, n: 6, layers: [[-0.4,0.4],[13.6,0.36]] },
    { t: 'turned', at: [-16.22,-6.58], near: 1, n: 6, layers: [[-0.4,0.4],[14,0.36]] },
    { t: 'turned', at: [-15.69,-4.75], near: 1, n: 6, layers: [[-0.4,0.4],[14.399999999999999,0.36]] },
    {
      t: 'wall',
      path: [[-2.88,38.44],[5.76,35.92]],
      h: [11.8,6.2],
      thick: 1.5,
      ragged: 0.14,
      step: 1.2,
      holes: [{"at":3.6,"w":2.5,"h":5.2,"sill":5,"head":"pointed"}]
    },
    {
      t: 'arcade',
      mass: 1,
      edge: 0,
      near: 2,
      depth: 0.3,
      thick: 0.14,
      h: 4.1,
      bay: 1.5,
      w: 1.15,
      open: 3.6,
      head: 'pointed',
      roof: 0
    },
    { t: 'wall', path: [[11.52,34.24],[17.66,32.45]], h: [7.6,7], thick: 1.7, ragged: 0.12, step: 1.2 },
    {
      t: 'arcade',
      mass: 2,
      edge: 0,
      near: 2,
      depth: 0.3,
      thick: 0.14,
      h: 4.1,
      bay: 1.5,
      w: 1.15,
      open: 3.6,
      head: 'pointed',
      roof: 0
    },
    {
      t: 'boxes',
      at: [[-3.17,0,38.52,2.4,10.6,2,73.7],[18.05,0,32.34,2.2,5.6,2,73.7],[6.05,0,35.84,1.9,4.8,1.2,73.7],[11.14,0,34.35,1.9,5.4,1.2,73.7]]
    },
    {
      t: 'boxes',
      at: [[2.44,0,-5.82,2.6,0.7,2.6,73.7],[2.44,0.7,-5.82,1.7,1.3,1.6,73.7],[5.52,0,4.74,2.4,0.5,2.4,73.7],[8.6,0,15.3,2.4,0.45,2.4,73.7],[-4.56,0,7.68,2.2,0.5,2.2,73.7],[-1.48,0,18.24,2.2,0.55,2.2,73.7],[1.32,0,27.84,2.2,0.5,2.2,73.7]]
    }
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
