// Stavrovouni Monastery: Stavrovouni Monastery on its crag in Cyprus: a fortress-like stone block whose long outer side is crowned by a row of small gables, with a courtyard behind pale round arches and timber balconies, and a small domed church with a bell gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stavrovouni_monastery',
  title: 'Stavrovouni Monastery',
  anchor: [33.4356943,34.8859199],
  heading: 76,
  description: 'Stavrovouni Monastery on its crag in Cyprus: a fortress-like stone block whose long outer side is crowned by a row of small gables, with a courtyard behind pale round arches and timber balconies, and a small domed church with a bell gable.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.6,
    z: -32.9,
    step: 6,
    nx: 8,
    h: [-2.5,-2.9,-3.6,-4.4,-5.3,-6.4,-7.5,-8.7,-1.9,-2.2,-2.8,-3.5,-4.3,-5.2,-6.3,-7.5,-1.2,-1.4,-1.9,-2.6,-3.3,-4.2,-5.1,-6.3,-0.7,-0.8,-1.2,-1.6,-2.2,-3.1,-4,-5.1,-0.2,-0.3,-0.6,-1,-1.5,-2.2,-2.9,-3.9,0.2,0.2,0,-0.3,-0.8,-1.4,-2.1,-3,0.5,0.4,0.4,0.2,-0.1,-0.6,-1.2,-2.1,0.7,0.7,0.7,0.6,0.3,0,-0.6,-1.2,0.8,0.9,1,0.9,0.8,0.6,0,-0.5,0.9,1.1,1.3,1.3,1.2,1.1,0.7,0.2,1,1.3,1.5,1.6,1.7,1.5,1.2,0.8,1.1,1.5,1.8,2,2.1,2,1.7,1.4,1.2,1.6,1.9,2.2,2.4,2.3,2.2,2]
  }
};

const design = {
  front: 3,
  tone: { wall: '8f8273', trim: 'cfc4ae', roof: 'a5603f', base: '75695c', glass: '2a3036', door: '4a3020' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-9.8,-25.650000000000002,8.4,5.9,0] },
      y: 0,
      h: 10.4,
      floors: 3,
      face: 'blank',
      faces: {
        "3": {
          style: 'slits',
          bay: 3,
          w: 0.8,
          h: 0.36,
          sillAt: 0.45,
          frame: '5a4636',
          n: 1,
          rows: { "0": 'blank', "1": 'blank' }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, dir: 0, gables: [1,3], over: 0.15 }
    },
    {
      of: { rect: [-9.8,-19.75,8.4,5.9,0] },
      y: 0.02,
      h: 10.4,
      floors: 3,
      face: 'blank',
      faces: {
        "3": {
          style: 'slits',
          bay: 3,
          w: 0.8,
          h: 0.36,
          sillAt: 0.45,
          frame: '5a4636',
          n: 1,
          rows: { "0": 'blank', "1": 'blank' }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, dir: 0, gables: [1,3], over: 0.15 }
    },
    {
      of: { rect: [-9.8,-13.850000000000001,8.4,5.9,0] },
      y: 0,
      h: 10.4,
      floors: 3,
      face: 'blank',
      faces: {
        "3": {
          style: 'slits',
          bay: 3,
          w: 0.8,
          h: 0.36,
          sillAt: 0.45,
          frame: '5a4636',
          n: 1,
          rows: { "0": 'blank', "1": 'blank' }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, dir: 0, gables: [1,3], over: 0.15 }
    },
    {
      of: { rect: [-9.8,-7.949999999999999,8.4,5.9,0] },
      y: 0.02,
      h: 10.4,
      floors: 3,
      face: 'blank',
      faces: {
        "3": {
          style: 'slits',
          bay: 3,
          w: 0.8,
          h: 0.36,
          sillAt: 0.45,
          frame: '5a4636',
          n: 1,
          rows: { "0": 'blank', "1": 'blank' }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, dir: 0, gables: [1,3], over: 0.15 }
    },
    {
      of: { rect: [-9.8,-2.0500000000000007,8.4,5.9,0] },
      y: 0,
      h: 10.4,
      floors: 3,
      face: 'blank',
      faces: {
        "3": {
          style: 'slits',
          bay: 3,
          w: 0.8,
          h: 0.36,
          sillAt: 0.45,
          frame: '5a4636',
          n: 1,
          rows: { "0": 'blank', "1": 'blank' }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, dir: 0, gables: [1,3], over: 0.15 }
    },
    {
      of: { rect: [-9.8,3.849999999999998,8.4,5.9,0] },
      y: 0.02,
      h: 10.4,
      floors: 3,
      face: 'blank',
      faces: {
        "3": {
          style: 'slits',
          bay: 3,
          w: 0.8,
          h: 0.36,
          sillAt: 0.45,
          frame: '5a4636',
          n: 1,
          rows: { "0": 'blank', "1": 'blank' }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, dir: 0, gables: [1,3], over: 0.15 }
    },
    {
      of: { rect: [-9.8,9.750000000000004,8.4,5.9,0] },
      y: 0,
      h: 10.4,
      floors: 3,
      face: 'blank',
      faces: {
        "3": {
          style: 'slits',
          bay: 3,
          w: 0.8,
          h: 0.36,
          sillAt: 0.45,
          frame: '5a4636',
          n: 1,
          rows: { "0": 'blank', "1": 'blank' }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, dir: 0, gables: [1,3], over: 0.15 }
    },
    {
      of: { rect: [-9.8,15.650000000000002,8.4,5.9,0] },
      y: 0.02,
      h: 10.4,
      floors: 3,
      face: 'blank',
      faces: {
        "3": {
          style: 'slits',
          bay: 3,
          w: 0.8,
          h: 0.36,
          sillAt: 0.45,
          frame: '5a4636',
          n: 1,
          rows: { "0": 'blank', "1": 'blank' }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, dir: 0, gables: [1,3], over: 0.15 }
    },
    {
      of: { rect: [-9.8,21.55,8.4,5.9,0] },
      y: 0,
      h: 10.4,
      floors: 3,
      face: 'blank',
      faces: {
        "3": {
          style: 'slits',
          bay: 3,
          w: 0.8,
          h: 0.36,
          sillAt: 0.45,
          frame: '5a4636',
          n: 1,
          rows: { "0": 'blank', "1": 'blank' }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, dir: 0, gables: [1,3], over: 0.15 }
    },
    {
      of: { rect: [-9.8,27.45,8.4,5.9,0] },
      y: 0.02,
      h: 10.4,
      floors: 3,
      face: 'blank',
      faces: {
        "3": {
          style: 'slits',
          bay: 3,
          w: 0.8,
          h: 0.36,
          sillAt: 0.45,
          frame: '5a4636',
          n: 1,
          rows: { "0": 'blank', "1": 'blank' }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, dir: 0, gables: [1,3], over: 0.15 }
    },
    {
      of: { rect: [1.4,25.8,26,8.6,0] },
      y: 0.04,
      h: 8,
      floors: 2,
      face: { style: 'slits', bay: 3, w: 0.8, h: 0.36, sillAt: 0.45, frame: '5a4636' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24 }
    },
    {
      of: { rect: [-1,-23.6,10,10,0] },
      y: 0.06,
      h: 8.6,
      floors: 2,
      face: { style: 'slits', bay: 3, w: 0.8, h: 0.36, sillAt: 0.45, frame: '5a4636' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { rect: [1,6,5.4,31,0] },
      y: 0.08,
      h: 7,
      floors: 2,
      face: { style: 'slits', bay: 3, w: 0.8, h: 0.36, sillAt: 0.45, frame: '5a4636' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [5.4,-13.6,11,8,0] },
      y: 0.1,
      h: 7.4,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 0.9, h: 0.4 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 26 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 12,
      edge: 3,
      depth: 1.6,
      h: 3.6,
      bay: 4.4,
      w: 3.2,
      open: 3,
      color: 'cfc4ae',
      roofColor: 'a5603f'
    },
    {
      t: 'arcade',
      mass: 10,
      edge: 2,
      depth: 2,
      h: 3.8,
      bay: 4.4,
      w: 3.2,
      open: 3.1,
      color: 'cfc4ae',
      roofColor: 'a5603f'
    },
    {
      t: 'dome',
      at: [5.4,-13.6],
      r: 2.3,
      y: 8.6,
      drum: 1.8,
      rise: 2,
      shape: 'dome',
      n: 8,
      wins: 8,
      dome: 'a5603f',
      color: '9a8d7c',
      lantern: false,
      finial: 'cross'
    },
    {
      t: 'front',
      mass: 13,
      edge: 1,
      shape: 'arch',
      w: 3,
      h: 2.6,
      thick: 0.5,
      holes: [{"x":0,"y":0.5,"w":0.9,"h":1.3,"head":"round"}],
      finial: 'cross'
    },
    { t: 'door', mass: 10, edge: 1, w: 2.2, h: 3, head: 'round', surround: 'cfc4ae' },
    { t: 'wall', path: [[12,30.2],[15,27.4],[14.4,22.4],[9,9.6],[5.4,4.4]], h: 4.5, thick: 0.9 }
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
