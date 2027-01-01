// Killagha Abbey: Roofless ruin of an Augustinian priory church near Milltown, County Kerry. Two long rubble walls with a few narrow pointed windows run between broken gables, and ivy covers parts of the wall tops.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'killagha_abbey',
  title: 'Killagha Abbey',
  anchor: [-9.730519,52.14967939],
  heading: 75.96375653,
  description: 'Roofless ruin of an Augustinian priory church near Milltown, County Kerry. Two long rubble walls with a few narrow pointed windows run between broken gables, and ivy covers parts of the wall tops.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.76,20.37],[4.49,-20.86],[-4.62,-20.69],[-4.48,20.33]]}], parts: [] };

const design = {
  bury: 1.2,
  tone: { wall: 'b5b0a4', wall2: '8a9150', roof: 'a6a295', trim: 'c3beb0', base: 'a09b8e', glass: '3a3d38', door: '3a3d38' },
  mat: { wall: 'stone_drywall', wall2: 'thatch', roof: 'stone_drywall', trim: 'stone_limestone', base: 'stone_drywall' },
  masses: [
    { of: 'plan', h: 0.5, hidden: true },
    {
      of: { ring: [[4.75,19.2],[4.45,-19.7],[3.4,-19.7],[3.7,19.2]] },
      h: 5.2,
      floors: 1,
      face: { style: 'lancet', bay: 6.4, w: 0.75, h: 0.46, sillAt: 0.24, lights: [1,1], glass: '3a3d38' },
      base: { h: 0.5, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', color: 'a6a295' }
    },
    {
      of: { ring: [[-4.45,19.2],[-4.55,-19.6],[-3.5,-19.6],[-3.4,19.2]] },
      h: 4.9,
      floors: 1,
      face: { style: 'lancet', bay: 9, w: 0.75, h: 0.46, sillAt: 0.24, lights: [1,1], glass: '3a3d38' },
      base: { h: 0.5, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', color: 'a6a295' }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [-0.04,-20.7],
      deg: 181,
      w: 9.1,
      h: 6.6,
      thick: 0.6,
      arches: [{"w":2.6,"h":5.6}],
      head: 'pointed',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'gate',
      at: [-0.06,-19.8],
      deg: 361,
      w: 9.1,
      h: 6.6,
      thick: 0.6,
      arches: [{"w":2.6,"h":5.6}],
      head: 'pointed',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'wall',
      at: [[-3.03,-2,-20.3,3.09,8.56,0.3,181],[2.93,-2,-20.2,3.09,8.56,0.3,181],[-0.05,5.66,-20.25,2.8000000000000003,0.88,0.3,181]]
    },
    {
      t: 'boxes',
      at: [[-2.15,6.5,-20.25,1.55,1.2,1.1,-1],[-0.65,6.5,-20.25,1.5,2.4,1.16,1.2],[0.85,6.5,-20.25,1.55,3.9,1.22,-1],[2.35,6.5,-20.25,1.5,3.1,1.1,1.2]]
    },
    {
      t: 'gate',
      at: [0.15,20.25],
      deg: 0,
      w: 9.2,
      h: 4.4,
      thick: 0.6,
      arches: [{"w":1.7,"h":3}],
      head: 'pointed',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'gate',
      at: [0.15,19.35],
      deg: 180,
      w: 9.2,
      h: 4.4,
      thick: 0.6,
      arches: [{"w":1.7,"h":3}],
      head: 'pointed',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'wall',
      at: [[2.93,-2,19.8,3.5899999999999994,6.36,0.3,0],[-2.63,-2,19.8,3.5899999999999994,6.36,0.3,0],[0.15,3.06,19.8,1.9,1.28,0.3,0]]
    },
    { t: 'boxes', at: [[-3.15,4.3,19.8,1.55,2.6,1,-1],[-1.65,4.3,19.8,1.5,4.6,1.06,1.2]] },
    {
      t: 'gate',
      at: [0.01,-4.05],
      deg: 181,
      w: 7.4,
      h: 5,
      thick: 0.6,
      arches: [{"w":3,"h":4.1}],
      head: 'pointed',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'gate',
      at: [-0.01,-3.15],
      deg: 361,
      w: 7.4,
      h: 5,
      thick: 0.6,
      arches: [{"w":3,"h":4.1}],
      head: 'pointed',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'wall',
      at: [[-2.66,-2,-3.65,2.04,6.96,0.3,181],[2.66,-2,-3.55,2.04,6.96,0.3,181],[0,4.16,-3.6,3.2,0.78,0.3,181]]
    },
    { t: 'boxes', at: [[-2.4,4.9,-3.6,1.65,1,1,-1],[-0.8,4.9,-3.6,1.6,2.6,1.06,1.2],[0.8,4.9,-3.6,1.65,1.4,1.12,-1]] },
    {
      t: 'boxes',
      at: [[4.09,5.1,15.84,3.37,0.5,1,-91.24],[4.08,5.1,12.52,3.32,1.1,1.06,-89.04],[4.05,5.1,5.89,3.32,0.4,1,-89.04],[4.03,5.1,-0.75,3.32,0.7,1.12,-89.04],[4,5.1,-7.39,3.32,1.3,1.06,-89.04],[3.98,5.1,-10.7,3.37,1.8,1.12,-91.24],[3.96,5.1,-17.34,3.37,2.4,1.06,-91.24]]
    },
    {
      t: 'boxes',
      at: [[-3.95,4.8,15.36,5.34,0.6,1,-91.08],[-3.97,4.8,4.79,5.34,0.9,1.12,-91.08],[-3.98,4.8,-5.79,5.34,0.5,1.06,-91.08],[-4,4.8,-16.36,5.34,1.2,1,-91.08]]
    },
    {
      t: 'sheet',
      slot: 'wall2',
      color: '7f8a48',
      faces: [
        [[4.91,5.5,15.7],[4.91,5.75,16.48],[4.91,5.55,17.39],[4.91,5.8,18.3],[4.91,4.15,18.2],[4.91,2.95,17.52],[4.91,3.7,17.05],[4.91,2.2,16.43],[4.91,3.85,15.91]],
        [[4.87,5.5,6.8],[4.87,5.75,7.88],[4.87,5.55,9.14],[4.87,5.8,10.4],[4.87,4.36,10.26],[4.87,3.4,9.32],[4.87,4,8.67],[4.87,2.8,7.81],[4.87,4.12,7.09]],
        [[4.85,5.5,1.5],[4.85,5.75,2.16],[4.85,5.55,2.93],[4.85,5.8,3.7],[4.85,3.87,3.61],[4.85,2.35,3.04],[4.85,3.3,2.64],[4.85,1.4,2.12],[4.85,3.49,1.68]],
        [[4.81,5.5,-9],[4.81,5.75,-8.04],[4.81,5.55,-6.92],[4.81,5.8,-5.8],[4.81,4.19,-5.93],[4.81,3.03,-6.76],[4.81,3.75,-7.34],[4.81,2.3,-8.1],[4.81,3.9,-8.74]],
        [[4.78,5.5,-17.4],[4.78,5.75,-16.56],[4.78,5.55,-15.58],[4.78,5.8,-14.6],[4.78,3.94,-14.71],[4.78,2.5,-15.44],[4.78,3.4,-15.94],[4.78,1.6,-16.62],[4.78,3.58,-17.18]]
      ]
    },
    {
      t: 'turned',
      at: [4.2,11],
      n: 6,
      deg: 0,
      layers: [[5,0.96],[5.72,1.2],[6.56,0.42]],
      slot: 'wall2',
      color: '7a8546'
    },
    {
      t: 'turned',
      at: [4,-9],
      n: 6,
      deg: 19,
      layers: [[5.4,1.28],[6.36,1.6],[7.48,0.56]],
      slot: 'wall2',
      color: '8d964c'
    },
    {
      t: 'turned',
      at: [3.9,-17.4],
      n: 6,
      deg: 38,
      layers: [[6.6,0.96],[7.32,1.2],[8.16,0.42]],
      slot: 'wall2',
      color: '7a8546'
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
