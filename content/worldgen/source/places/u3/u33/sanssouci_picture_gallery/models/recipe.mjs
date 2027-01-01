// Sanssouci Picture Gallery: The Picture Gallery in the park of Sanssouci, Potsdam: a long one-storey ochre-yellow building with tall round-arched windows, statues between them, a bowed middle pavilion, and a green dome carrying a dark clock turret and a gilt eagle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sanssouci_picture_gallery',
  title: 'Sanssouci Picture Gallery',
  anchor: [13.04108889,52.40390974],
  heading: -2.726,
  description: 'The Picture Gallery in the park of Sanssouci, Potsdam: a long one-storey ochre-yellow building with tall round-arched windows, statues between them, a bowed middle pavilion, and a green dome carrying a dark clock turret and a gilt eagle.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-47.83,7.39],[-26.48,7.14],[-26.54,8.41],[-21.25,8.3],[-21.19,7.02],[-9.15,6.87],[-6.1,8.11],[-2.29,8.65],[1.94,7.76],[4.55,6.61],[21.15,6.3],[21.09,7.58],[27.3,7.51],[27.36,6.24],[47.98,5.94],[47.74,-8.11],[4.49,-7.43],[1.09,-8.88],[-2.54,-9.41],[-6.39,-8.68],[-9.39,-7.18],[-48.07,-6.65]]
    }
  ],
  parts: [
    {
      ring: [[-6.1,8.11],[-2.29,8.65],[1.94,7.76],[4.55,6.61],[4.49,-7.43],[1.09,-8.88],[-2.54,-9.41],[-6.39,-8.68],[-9.39,-7.18],[-9.15,6.87]]
    }
  ],
  ground: {
    x: -52.6,
    z: -14.3,
    step: 6,
    nx: 19,
    h: [2.6,2.3,2.1,1.9,1.6,1.3,1.1,0.8,0.6,0.4,0.1,-0.1,-0.3,-0.5,-0.8,-1,-1.1,-1.2,-1.3,2.4,2.1,1.9,1.7,1.4,1.1,0.9,0.6,0.4,0.2,0,-0.3,-0.5,-0.7,-0.9,-1.2,-1.3,-1.4,-1.5,2.1,1.9,1.7,1.4,1.2,0.9,0.6,0.4,0.2,0,-0.2,-0.5,-0.7,-1,-1.2,-1.4,-1.6,-1.7,-1.8,1.9,1.6,1.4,1.2,0.9,0.6,0.4,0.1,0,-0.2,-0.5,-0.8,-1,-1.2,-1.4,-1.6,-1.9,-2,-2.1,1.6,1.4,1.1,0.8,0.6,0.3,0.1,-0.1,-0.3,-0.5,-0.7,-1,-1.3,-1.5,-1.7,-2,-2.2,-2.4,-2.4,1.3,1.1,0.8,0.5,0.3,0,-0.2,-0.4,-0.6,-0.8,-1,-1.3,-1.6,-1.8,-2.1,-2.3,-2.5,-2.7,-2.7,0.9,0.7,0.4,0.2,-0.1,-0.4,-0.6,-0.8,-1,-1.1,-1.4,-1.6,-1.9,-2.2,-2.4,-2.6,-2.8,-3,-3.1]
  }
};

const design = {
  tone: {
    wall: 'e3c886',
    trim: 'efe9da',
    base: '8f887a',
    roof: '4c5258',
    glass: '4a5862',
    door: 'e8e4da',
    metal: '6f9c8a',
    gold: 'd2a640'
  },
  mat: { wall: 'stucco', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 8,
      floors: 1,
      base: { h: 1.5, out: 0.3 },
      courses: false,
      cornice: 'classical',
      corniceColor: 'efe9da',
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.9,
        h: 0.7,
        sillAt: 0.04,
        lights: [3,6],
        surround: 'arch',
        trim: 'efe9da',
        frame: 'f2efe6'
      },
      roof: { type: 'hip', pitch: 20, over: 0.3 }
    },
    {
      of: 'part:0',
      grow: 0.25,
      h: 9.3,
      floors: 1,
      base: { h: 1.5, out: 0.3 },
      cornice: 'classical',
      corniceColor: 'efe9da',
      face: {
        style: 'arched',
        bay: 4.4,
        w: 2.3,
        h: 0.66,
        sillAt: 0.04,
        lights: [3,6],
        surround: 'arch',
        trim: 'efe9da',
        frame: 'f2efe6'
      },
      roof: { type: 'flat', parapet: 0.7, coping: 'd9d2c0' }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [-2.2,0],
      y: 9.6,
      r: 6.4,
      n: 'round',
      rise: 3.8,
      drum: 0.4,
      wins: 0,
      ribs: 16,
      dome: '7fa594',
      lantern: 0,
      finial: false
    },
    { t: 'box', at: [-2.2,13,0], size: [4.6,0.7,4.6], color: '6f9c8a' },
    { t: 'box', at: [-2.2,13.7,0], size: [3.6,3.6,3.6], color: '34393e' },
    { t: 'clock', at: [-2.2,1.86], deg: 0, y: 14.4, r: 1.05 },
    { t: 'box', at: [-2.2,17.3,0], size: [4.2,0.4,4.2], color: 'd2a640' },
    { t: 'turned', at: [-2.2,0], color: '7fa594', layers: [[17.7,1.9],[18.6,1.55],[19.4,0.9],[20.2,0.6],[20.4,0.75]] },
    { t: 'statue', near: 1, kind: 'eagle', at: [-2.2,0], y: 20.3, h: 1.8, pedestal: [0,0], color: 'd2a640' },
    {
      t: 'statue',
      near: 1,
      at: [-41,8.3],
      h: 2,
      pedestal: [1,1.4],
      color: 'eae6dc',
      wear: 'robe',
      arms: ["down","raise"]
    },
    {
      t: 'statue',
      near: 1,
      at: [-36.8,8.3],
      h: 2,
      pedestal: [1,1.4],
      color: 'eae6dc',
      wear: 'robe',
      arms: ["bent","down"]
    },
    {
      t: 'statue',
      near: 1,
      at: [-32.6,8.3],
      h: 2,
      pedestal: [1,1.4],
      color: 'eae6dc',
      wear: 'robe',
      arms: ["chest","down"]
    },
    {
      t: 'statue',
      near: 1,
      at: [-17,8.3],
      h: 2,
      pedestal: [1,1.4],
      color: 'eae6dc',
      wear: 'robe',
      arms: ["down","raise"]
    },
    {
      t: 'statue',
      near: 1,
      at: [-12.8,8.3],
      h: 2,
      pedestal: [1,1.4],
      color: 'eae6dc',
      wear: 'robe',
      arms: ["bent","down"]
    },
    {
      t: 'statue',
      near: 1,
      at: [8.6,7.9],
      h: 2,
      pedestal: [1,1.4],
      color: 'eae6dc',
      wear: 'robe',
      arms: ["chest","down"]
    },
    {
      t: 'statue',
      near: 1,
      at: [12.8,7.9],
      h: 2,
      pedestal: [1,1.4],
      color: 'eae6dc',
      wear: 'robe',
      arms: ["down","raise"]
    },
    { t: 'statue', near: 1, at: [17,7.9], h: 2, pedestal: [1,1.4], color: 'eae6dc', wear: 'robe', arms: ["bent","down"] },
    {
      t: 'statue',
      near: 1,
      at: [31.5,7.4],
      h: 2,
      pedestal: [1,1.4],
      color: 'eae6dc',
      wear: 'robe',
      arms: ["chest","down"]
    },
    {
      t: 'statue',
      near: 1,
      at: [35.7,7.4],
      h: 2,
      pedestal: [1,1.4],
      color: 'eae6dc',
      wear: 'robe',
      arms: ["down","raise"]
    },
    {
      t: 'statue',
      near: 1,
      at: [39.9,7.4],
      h: 2,
      pedestal: [1,1.4],
      color: 'eae6dc',
      wear: 'robe',
      arms: ["bent","down"]
    },
    {
      t: 'statue',
      near: 1,
      at: [44.1,7.4],
      h: 2,
      pedestal: [1,1.4],
      color: 'eae6dc',
      wear: 'robe',
      arms: ["chest","down"]
    },
    {
      t: 'statue',
      near: 1,
      at: [-6.4,7.3],
      y: 10,
      h: 1.6,
      pedestal: [0,0],
      color: '55534c',
      pose: 'sit',
      seat: false,
      wear: 'robe',
      arms: ["bent","out"]
    },
    {
      t: 'statue',
      near: 1,
      at: [-4.4,8.2],
      y: 10,
      h: 1.6,
      pedestal: [0,0],
      color: '55534c',
      pose: 'sit',
      seat: false,
      wear: 'robe',
      arms: ["raise","down"]
    },
    {
      t: 'statue',
      near: 1,
      at: [-2.2,8.6],
      y: 10,
      h: 1.6,
      pedestal: [0,0],
      color: '55534c',
      pose: 'sit',
      seat: false,
      wear: 'robe',
      arms: ["bent","out"]
    },
    {
      t: 'statue',
      near: 1,
      at: [0,8.2],
      y: 10,
      h: 1.6,
      pedestal: [0,0],
      color: '55534c',
      pose: 'sit',
      seat: false,
      wear: 'robe',
      arms: ["raise","down"]
    },
    {
      t: 'statue',
      near: 1,
      at: [2,7.3],
      y: 10,
      h: 1.6,
      pedestal: [0,0],
      color: '55534c',
      pose: 'sit',
      seat: false,
      wear: 'robe',
      arms: ["bent","out"]
    },
    {
      t: 'turned',
      at: [-44,6.6],
      color: '6a675e',
      near: 2,
      layers: [[8.3,0.35],[8.7,0.2],[9.1,0.55],[9.6,0.25],[9.9,0.05]]
    },
    {
      t: 'turned',
      at: [-30,6.6],
      color: '6a675e',
      near: 2,
      layers: [[8.3,0.35],[8.7,0.2],[9.1,0.55],[9.6,0.25],[9.9,0.05]]
    },
    {
      t: 'turned',
      at: [-16,6.6],
      color: '6a675e',
      near: 2,
      layers: [[8.3,0.35],[8.7,0.2],[9.1,0.55],[9.6,0.25],[9.9,0.05]]
    },
    {
      t: 'turned',
      at: [13,5.8],
      color: '6a675e',
      near: 2,
      layers: [[8.3,0.35],[8.7,0.2],[9.1,0.55],[9.6,0.25],[9.9,0.05]]
    },
    {
      t: 'turned',
      at: [27,5.8],
      color: '6a675e',
      near: 2,
      layers: [[8.3,0.35],[8.7,0.2],[9.1,0.55],[9.6,0.25],[9.9,0.05]]
    },
    {
      t: 'turned',
      at: [44,5.8],
      color: '6a675e',
      near: 2,
      layers: [[8.3,0.35],[8.7,0.2],[9.1,0.55],[9.6,0.25],[9.9,0.05]]
    },
    { t: 'steps', at: [-2.2,10.2], deg: 0, n: 8, w: 7, h: 1.4, out: 0.8 }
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
