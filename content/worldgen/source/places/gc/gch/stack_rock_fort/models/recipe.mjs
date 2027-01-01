// Stack Rock Fort: Stack Rock Fort in Milford Haven: a derelict Victorian sea fort, a thick round drum of pale stone with a tier of arched gun embrasures over small lower openings, a weedy flat roof round a brick lined open court, standing on a low dark rock.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stack_rock_fort',
  title: 'Stack Rock Fort',
  anchor: [-5.09215783,51.70251258],
  heading: 26.56505118,
  description: 'Stack Rock Fort in Milford Haven: a derelict Victorian sea fort, a thick round drum of pale stone with a tier of arched gun embrasures over small lower openings, a weedy flat roof round a brick lined open court, standing on a low dark rock.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 13,
  ground: false,
  tone: { wall: 'b3ad9c', base: '6f6a5f', trim: 'c9c3b2', roof: '8b887c', glass: '14110e' },
  mat: { wall: 'stone_granite', base: 'stone_drywall', roof: 'gravel' },
  masses: [
    {
      of: {
        ring: [[-22.3,-23.4],[-28.1,-16.4],[-30.5,-3.8],[-27.6,8.6],[-19.3,19.3],[-10.6,24.3],[3.3,26],[14.8,22.6],[24,14.9],[29.9,3.2],[30.5,-9.3],[25.2,-21.9],[19.9,-25.7],[11.3,-23.4],[2.9,-26.5],[-9.1,-25.3],[-16.7,-20.2]],
        holes: [
          [[14,-1],[13.52,2.62],[12.12,6],[9.9,8.9],[7,11.12],[3.62,12.52],[0,13],[-3.62,12.52],[-7,11.12],[-9.9,8.9],[-12.12,6],[-13.52,2.62],[-14,-1],[-13.52,-4.62],[-12.12,-8],[-9.9,-10.9],[-7,-13.12],[-3.62,-14.52],[0,-15],[3.62,-14.52],[7,-13.12],[9.9,-10.9],[12.12,-8],[13.52,-4.62]]
        ]
      },
      h: 12.2,
      floors: [4,5],
      face: {
        style: 'arched',
        bay: 5.2,
        w: 2,
        h: 0.5,
        head: 'segment',
        surround: 'arch',
        glass: '14110e',
        frame: '3c3832',
        trim: 'c9c3b2',
        lights: [1,1],
        edge: 0.6,
        rows: { "0": { style: 'slits', bay: 5.2, w: 0.8, h: 0.3, glass: '14110e' } }
      },
      courtFace: { style: 'arched', bay: 4.4, w: 2, h: 0.55, glass: '14110e' },
      base: { h: 2.2, out: 0.7, color: '6f6a5f' },
      courses: [1],
      cornice: 'band',
      corniceColor: 'c9c3b2',
      roof: { type: 'flat', parapet: 0.9, color: '7d7d6c' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[13.7,-1],[13.23,2.55],[11.86,5.85],[9.69,8.69],[6.85,10.86],[3.55,12.23],[0,12.7],[-3.55,12.23],[-6.85,10.86],[-9.69,8.69],[-11.86,5.85],[-13.23,2.55],[-13.7,-1],[-13.23,-4.55],[-11.86,-7.85],[-9.69,-10.69],[-6.85,-12.86],[-3.55,-14.23],[0,-14.7],[3.55,-14.23],[6.85,-12.86],[9.69,-10.69],[11.86,-7.85],[13.23,-4.55]],
      h: 12.6,
      thick: 0.5,
      closed: true,
      color: '8c5d49',
      ragged: 0.02,
      holes: [
        { edge: 0, w: 1.9, h: 3.2, sill: 0.1, head: 'round' },
        { edge: 2, w: 1.9, h: 3.2, sill: 0.1, head: 'round' },
        { edge: 4, w: 1.9, h: 3.2, sill: 0.1, head: 'round' },
        { edge: 6, w: 1.9, h: 3.2, sill: 0.1, head: 'round' },
        { edge: 8, w: 1.9, h: 3.2, sill: 0.1, head: 'round' },
        { edge: 10, w: 1.9, h: 3.2, sill: 0.1, head: 'round' },
        { edge: 12, w: 1.9, h: 3.2, sill: 0.1, head: 'round' },
        { edge: 14, w: 1.9, h: 3.2, sill: 0.1, head: 'round' },
        { edge: 16, w: 1.9, h: 3.2, sill: 0.1, head: 'round' },
        { edge: 18, w: 1.9, h: 3.2, sill: 0.1, head: 'round' },
        { edge: 20, w: 1.9, h: 3.2, sill: 0.1, head: 'round' },
        { edge: 22, w: 1.9, h: 3.2, sill: 0.1, head: 'round' }
      ]
    },
    { t: 'box', at: [20.58,12.2,3.17], size: [3.2,0.5,2.2], color: '6f7350', deg: -11.46, near: 1 },
    { t: 'box', at: [14.2,12.2,14.47], size: [3.2,0.5,2.2], color: '6f7350', deg: -47.46, near: 1 },
    { t: 'box', at: [2.39,12.2,19.86], size: [3.2,0.5,2.2], color: '6f7350', deg: -83.46, near: 1 },
    { t: 'box', at: [-10.33,12.2,17.28], size: [3.2,0.5,2.2], color: '6f7350', deg: -119.46, near: 1 },
    { t: 'box', at: [-19.1,12.2,7.72], size: [3.2,0.5,2.2], color: '6f7350', deg: -155.46, near: 1 },
    { t: 'box', at: [-20.58,12.2,-5.17], size: [3.2,0.5,2.2], color: '6f7350', deg: -191.46, near: 1 },
    { t: 'box', at: [-14.2,12.2,-16.47], size: [3.2,0.5,2.2], color: '6f7350', deg: -227.46, near: 1 },
    { t: 'box', at: [-2.39,12.2,-21.86], size: [3.2,0.5,2.2], color: '6f7350', deg: -263.46, near: 1 },
    { t: 'box', at: [10.33,12.2,-19.28], size: [3.2,0.5,2.2], color: '6f7350', deg: -299.46, near: 1 },
    { t: 'box', at: [19.1,12.2,-9.72], size: [3.2,0.5,2.2], color: '6f7350', deg: -335.46, near: 1 },
    {
      t: 'rock',
      at: [-21,14],
      w: 22,
      d: 18,
      h: 5.5,
      deg: 30,
      seed: 3,
      rough: 0.12,
      shape: 'crag',
      color: '544a40',
      near: 0
    },
    {
      t: 'rock',
      at: [2,23],
      w: 30,
      d: 16,
      h: 4.5,
      deg: 30,
      seed: 5,
      rough: 0.12,
      shape: 'crag',
      color: '544a40',
      near: 0
    },
    {
      t: 'rock',
      at: [21,12],
      w: 20,
      d: 18,
      h: 5,
      deg: 30,
      seed: 7,
      rough: 0.12,
      shape: 'crag',
      color: '544a40',
      near: 0
    },
    {
      t: 'rock',
      at: [-25,-7],
      w: 16,
      d: 22,
      h: 5.5,
      deg: 30,
      seed: 9,
      rough: 0.12,
      shape: 'crag',
      color: '544a40',
      near: 0
    },
    {
      t: 'rock',
      at: [-10,-22],
      w: 26,
      d: 18,
      h: 4.5,
      deg: 30,
      seed: 11,
      rough: 0.12,
      shape: 'crag',
      color: '544a40',
      near: 1
    },
    {
      t: 'rock',
      at: [15,-21],
      w: 22,
      d: 16,
      h: 5,
      deg: 30,
      seed: 13,
      rough: 0.12,
      shape: 'crag',
      color: '544a40',
      near: 1
    },
    {
      t: 'rock',
      at: [-29,21],
      w: 24,
      d: 20,
      h: 4.6,
      deg: 30,
      seed: 4,
      rough: 0.12,
      shape: 'crag',
      color: '544a40',
      near: 0
    },
    {
      t: 'rock',
      at: [-39,30],
      w: 20,
      d: 14,
      h: 3.6,
      deg: 30,
      seed: 6,
      rough: 0.12,
      shape: 'crag',
      color: '544a40',
      near: 0
    },
    {
      t: 'rock',
      at: [-47,37],
      w: 14,
      d: 10,
      h: 2.6,
      deg: 30,
      seed: 8,
      rough: 0.12,
      shape: 'crag',
      color: '544a40',
      near: 0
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
