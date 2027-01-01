// CP Nel Museum: The CP Nel Museum in Oudtshoorn, a former boys school of ochre sandstone: a tall central clock tower with a red dome, red iron roofs, curved end gables and arched verandas.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cp_nel_museum',
  title: 'CP Nel Museum',
  anchor: [22.20202158,-33.592035],
  heading: -79.38,
  description: 'The CP Nel Museum in Oudtshoorn, a former boys school of ochre sandstone: a tall central clock tower with a red dome, red iron roofs, curved end gables and arched verandas.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[6.85,-16.87],[7.01,-2.48],[-5.62,-2.39],[-5.73,-17.8],[-23.39,-17.53],[-23.02,0.62],[-19.95,0.81],[-19.73,15.44],[-7.88,15.24],[-7.91,17.78],[9.02,17.64],[9.2,14.57],[20.81,14.42],[20.57,-1.73],[23.1,-1.7],[23,-17.11]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'bc9560', trim: 'd2b07c', roof: '8c3b33', base: '8f7450', glass: '3a2f2a', door: '6a2f26' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 6.8,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.5,
        h: 0.62,
        sillAt: 0.2,
        surround: 'arch',
        glass: '6a3028',
        shutters: { color: '7a4232', kind: 'louvre' }
      },
      base: { h: 1.1 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.6,16.4],
      w: 5.4,
      h: 19.5,
      stages: [1.7,1,1],
      shrink: 0.94,
      belfry: { n: 1, w: 1.3, h: 0.55, head: 'round' },
      clock: { r: 1 },
      top: 'dome',
      topH: 4.2,
      topColor: '8c3b33',
      finial: 'spire',
      quoins: true,
      cornice: 'classical'
    },
    {
      t: 'front',
      mass: 0,
      edge: 7,
      u: 0.5,
      shape: 'baroque',
      w: 6.4,
      h: 3.4,
      thick: 0.6,
      out: 0.15,
      finial: 'ball',
      holes: [{"x":0,"y":0.9,"w":1,"h":1.2,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 11,
      u: 0.5,
      shape: 'baroque',
      w: 6.4,
      h: 3.4,
      thick: 0.6,
      out: 0.15,
      finial: 'ball',
      holes: [{"x":0,"y":0.9,"w":1,"h":1.2,"head":"round"}]
    },
    {
      t: 'arcade',
      mass: 0,
      edge: 7,
      depth: 2.8,
      h: 4.8,
      bay: 3.8,
      w: 2.9,
      head: 'round',
      color: 'd2b07c',
      roofColor: '6e625c'
    },
    {
      t: 'arcade',
      mass: 0,
      edge: 11,
      depth: 2.8,
      h: 4.8,
      bay: 3.8,
      w: 2.9,
      head: 'round',
      color: 'd2b07c',
      roofColor: '6e625c'
    },
    { t: 'door', mass: 0, edge: 9, w: 2, h: 3.6, head: 'round', steps: 4 },
    { t: 'turned', at: [-9,8], color: '8c3b33', n: 8, layers: [[8.2,0.9],[9.6,0.9],[10.4,0.3],[10.9,0.02]] },
    { t: 'turned', at: [10,8], color: '8c3b33', n: 8, layers: [[8.2,0.9],[9.6,0.9],[10.4,0.3],[10.9,0.02]] },
    { t: 'wall', path: [[-27,24],[-5,24]], h: 1.1, thick: 0.3, color: '9a7a50' },
    { t: 'wall', path: [[6,24],[27,24]], h: 1.1, thick: 0.3, color: '9a7a50' }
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
