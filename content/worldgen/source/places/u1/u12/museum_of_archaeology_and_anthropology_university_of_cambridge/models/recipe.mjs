// Museum of Archaeology and Anthropology, University of Cambridge: The Museum of Archaeology and Anthropology on the Downing Site, Cambridge: a long range of dark brown brick with stone dressings, arched ground floor windows, shaped gables, dormers, tall chimneys and an octagonal stair turret in the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_archaeology_and_anthropology_university_of_cambridge',
  title: 'Museum of Archaeology and Anthropology, University of Cambridge',
  anchor: [0.12113387,52.20271443],
  heading: -24.444,
  description: 'The Museum of Archaeology and Anthropology on the Downing Site, Cambridge: a long range of dark brown brick with stone dressings, arched ground floor windows, shaped gables, dormers, tall chimneys and an octagonal stair turret in the court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-22,17.89],[-6.92,18.31],[-6.52,-6.44],[-5.26,-7.87],[9.56,-7.77],[9.45,-6.2],[10.84,-4.38],[14.68,-4.43],[15.77,-5.95],[15.88,-9.72],[21.2,-9.51],[21.4,-17.46],[-21.62,-18.32]]
    }
  ],
  parts: []
};

const design = {
  front: 11,
  ground: false,
  tone: { wall: '8a624a', trim: 'c3ab80', roof: '5a524e', base: '8f7a5e', glass: '2a3034', door: '4a3424' },
  mat: { wall: 'brick', roof: 'tile_flat', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 12.2,
      floors: [4.6,4,3.6],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.6,
        h: 0.62,
        lights: [3,3],
        surround: 'flat',
        frame: 'd9cfb6',
        rows: { "0": { style: 'arched', head: 'round', w: 2.2, h: 0.7, sillAt: 0.18, lights: [4,3], surround: 'arch' } }
      },
      base: { h: 0.8, out: 0.12 },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'c3ab80',
      roof: { type: 'hip', pitch: 42, over: 0.25 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 11,
      u: 0.22,
      out: 0.15,
      y: 11.8,
      shape: [[0,1],[0.16,0.9],[0.2,0.76],[0.52,0.72],[0.58,0.48],[0.82,0.36],[0.88,0.1],[1,0.08]],
      w: 6.6,
      h: 4.8,
      thick: 0.45,
      holes: [{"x":-0.8,"y":0.6,"w":0.9,"h":1.5},{"x":0.8,"y":0.6,"w":0.9,"h":1.5}],
      finial: 'ball'
    },
    {
      t: 'front',
      mass: 0,
      edge: 11,
      u: 0.77,
      out: 0.15,
      y: 11.8,
      shape: [[0,1],[0.16,0.9],[0.2,0.76],[0.52,0.72],[0.58,0.48],[0.82,0.36],[0.88,0.1],[1,0.08]],
      w: 6.6,
      h: 4.8,
      thick: 0.45,
      holes: [{"x":-0.8,"y":0.6,"w":0.9,"h":1.5},{"x":0.8,"y":0.6,"w":0.9,"h":1.5}],
      finial: 'ball'
    },
    {
      t: 'front',
      mass: 0,
      edge: 12,
      u: 0.45,
      out: 0.15,
      y: 11.8,
      shape: [[0,1],[0.16,0.9],[0.2,0.76],[0.52,0.72],[0.58,0.48],[0.82,0.36],[0.88,0.1],[1,0.08]],
      w: 6.6,
      h: 4.8,
      thick: 0.45,
      holes: [{"x":-0.8,"y":0.6,"w":0.9,"h":1.5},{"x":0.8,"y":0.6,"w":0.9,"h":1.5}],
      finial: 'ball'
    },
    {
      t: 'front',
      mass: 0,
      edge: 1,
      u: 0.5,
      out: 0.15,
      y: 11.8,
      shape: [[0,1],[0.16,0.9],[0.2,0.76],[0.52,0.72],[0.58,0.48],[0.82,0.36],[0.88,0.1],[1,0.08]],
      w: 6.6,
      h: 4.8,
      thick: 0.45,
      holes: [{"x":-0.8,"y":0.6,"w":0.9,"h":1.5},{"x":0.8,"y":0.6,"w":0.9,"h":1.5}],
      finial: 'ball'
    },
    { t: 'dormers', mass: 0, edge: 11, n: 7, w: 1.4, h: 1.5, in: 1, roof: 'gable' },
    { t: 'bands', mass: 0, ys: [3.1,7.4,10.9], h: 0.16, d: 0.03, color: 'c3ab80' },
    {
      t: 'tower',
      at: [-4.9,-5.6],
      r: 2,
      n: 8,
      h: 16,
      stages: [1.3,1,1,0.9],
      shrink: 0.98,
      belfry: false,
      cornice: 'classical',
      top: 'cone',
      topH: 3.4,
      topColor: '54565a',
      finial: 'spire'
    },
    { t: 'window', head: 'round', at: [-3.46,-4.16], deg: -45, y: 13, w: 0.8, h: 1.7, lights: [2,3] },
    { t: 'window', head: 'flat', at: [-3.46,-4.16], deg: -45, y: 9.5, w: 0.8, h: 1.7, lights: [2,3] },
    { t: 'window', head: 'flat', at: [-3.46,-4.16], deg: -45, y: 6, w: 0.8, h: 1.7, lights: [2,3] },
    { t: 'door', at: [-3.46,-4.16], deg: -45, w: 1.2, h: 2.7, head: 'round', color: '4a3424', surround: true },
    {
      t: 'chimneys',
      at: [[-19,-15,18.8,1.3,0.8,0],[-2,-13,18.8,1.3,0.8,0],[17,-13,18.6,1.3,0.8,0],[-18,6,18.8,0.8,1.3,0],[-10,16,17.8,0.8,1.3,0]],
      color: '9a5a44'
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
