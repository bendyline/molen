// Bouchout Castle: Bouchout Castle in the Meise botanic garden: a white battlemented castle rising from its pond, with a tall square donjon at one corner, round towers and turrets, flat crenellated ranges, and red brick fronts to the court of honour.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bouchout_castle',
  title: 'Bouchout Castle',
  anchor: [4.3287062,50.9279463],
  heading: 72,
  description: 'Bouchout Castle in the Meise botanic garden: a white battlemented castle rising from its pond, with a tall square donjon at one corner, round towers and turrets, flat crenellated ranges, and red brick fronts to the court of honour.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd9d5c6', trim: 'c8c2b0', roof: '6f6e6a', base: 'aaa593', glass: '333d46', door: '4a3424', wall2: 'a5604a' },
  mat: { wall: 'stone_limestone', wall2: 'brick', trim: 'stone_limestone', roof: 'membrane', base: 'stone_limestone' },
  masses: [
    {
      of: {
        ring: [[-18.4,10.6],[-22,6],[-20.9,-11],[-20.9,-24.1],[-22.6,-27],[-17,-29],[-15.7,-28.7],[-10.7,-19.2],[-8.5,-0.9],[11.4,-0.1],[9.8,8.6],[-13.3,8.3]]
      },
      h: 11.8,
      floors: 3,
      face: { bay: 3, w: 1.15, h: 0.56, lights: [2,2], head: 'flat', surround: 'hood', trim: 'bdb7a6', frame: '6a675c' },
      base: { h: 0.8 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.8, gap: 0.6, h: 0.75 } }
    },
    {
      of: { ring: [[-15.7,-28.7],[-0.7,-29.2],[6,-22.9],[3.8,-21],[-10.2,-20],[-10.7,-19.2]] },
      h: 11.8,
      floors: 3,
      face: { bay: 3, w: 1.15, h: 0.56, lights: [2,2], head: 'flat', surround: 'hood', trim: 'bdb7a6', frame: '6a675c' },
      base: { h: 0.8 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.8, gap: 0.6, h: 0.75 } }
    }
  ],
  parts: [
    {
      t: 'box',
      at: [-9.27,0.8,-10.16],
      size: [18.131766057543157,10.2,0.16],
      deg: -83.14488101989947,
      color: 'a5604a',
      slot: 'wall2'
    },
    { t: 'box', at: [-10.03,1.9,-17.49], size: [1.35,2,0.08], deg: -83.14488101989947, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-9.96,2.1,-17.5], size: [0.95,1.6,0.06], deg: -83.14488101989947, near: 2, slot: 'glass' },
    { t: 'box', at: [-10.03,5.6,-17.49], size: [1.35,2,0.08], deg: -83.14488101989947, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-9.96,5.8,-17.5], size: [0.95,1.6,0.06], deg: -83.14488101989947, near: 2, slot: 'glass' },
    { t: 'box', at: [-10.03,8.9,-17.49], size: [1.35,2,0.08], deg: -83.14488101989947, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-9.96,9.1,-17.5], size: [0.95,1.6,0.06], deg: -83.14488101989947, near: 2, slot: 'glass' },
    { t: 'box', at: [-9.59,1.9,-13.83], size: [1.35,2,0.08], deg: -83.14488101989947, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-9.52,2.1,-13.84], size: [0.95,1.6,0.06], deg: -83.14488101989947, near: 2, slot: 'glass' },
    { t: 'box', at: [-9.59,5.6,-13.83], size: [1.35,2,0.08], deg: -83.14488101989947, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-9.52,5.8,-13.84], size: [0.95,1.6,0.06], deg: -83.14488101989947, near: 2, slot: 'glass' },
    { t: 'box', at: [-9.59,8.9,-13.83], size: [1.35,2,0.08], deg: -83.14488101989947, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-9.52,9.1,-13.84], size: [0.95,1.6,0.06], deg: -83.14488101989947, near: 2, slot: 'glass' },
    { t: 'box', at: [-9.15,1.9,-10.17], size: [1.35,2,0.08], deg: -83.14488101989947, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-9.08,2.1,-10.18], size: [0.95,1.6,0.06], deg: -83.14488101989947, near: 2, slot: 'glass' },
    { t: 'box', at: [-9.15,5.6,-10.17], size: [1.35,2,0.08], deg: -83.14488101989947, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-9.08,5.8,-10.18], size: [0.95,1.6,0.06], deg: -83.14488101989947, near: 2, slot: 'glass' },
    { t: 'box', at: [-9.15,8.9,-10.17], size: [1.35,2,0.08], deg: -83.14488101989947, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-9.08,9.1,-10.18], size: [0.95,1.6,0.06], deg: -83.14488101989947, near: 2, slot: 'glass' },
    { t: 'box', at: [-8.71,1.9,-6.51], size: [1.35,2,0.08], deg: -83.14488101989947, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-8.64,2.1,-6.52], size: [0.95,1.6,0.06], deg: -83.14488101989947, near: 2, slot: 'glass' },
    { t: 'box', at: [-8.71,5.6,-6.51], size: [1.35,2,0.08], deg: -83.14488101989947, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-8.64,5.8,-6.52], size: [0.95,1.6,0.06], deg: -83.14488101989947, near: 2, slot: 'glass' },
    { t: 'box', at: [-8.71,8.9,-6.51], size: [1.35,2,0.08], deg: -83.14488101989947, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-8.64,9.1,-6.52], size: [0.95,1.6,0.06], deg: -83.14488101989947, near: 2, slot: 'glass' },
    { t: 'box', at: [-8.27,1.9,-2.85], size: [1.35,2,0.08], deg: -83.14488101989947, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-8.2,2.1,-2.86], size: [0.95,1.6,0.06], deg: -83.14488101989947, near: 2, slot: 'glass' },
    { t: 'box', at: [-8.27,5.6,-2.85], size: [1.35,2,0.08], deg: -83.14488101989947, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-8.2,5.8,-2.86], size: [0.95,1.6,0.06], deg: -83.14488101989947, near: 2, slot: 'glass' },
    { t: 'box', at: [-8.27,8.9,-2.85], size: [1.35,2,0.08], deg: -83.14488101989947, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-8.2,9.1,-2.86], size: [0.95,1.6,0.06], deg: -83.14488101989947, near: 2, slot: 'glass' },
    {
      t: 'box',
      at: [1.5,0.8,-0.83],
      size: [19.1164878389476,10.2,0.16],
      deg: -2.36137465817562,
      color: 'a5604a',
      slot: 'wall2'
    },
    { t: 'box', at: [-6.58,1.9,-1.28], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-6.57,2.1,-1.35], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [-6.58,5.6,-1.28], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-6.57,5.8,-1.35], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [-6.58,8.9,-1.28], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-6.57,9.1,-1.35], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [-3.34,1.9,-1.15], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-3.34,2.1,-1.22], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [-3.34,5.6,-1.15], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-3.34,5.8,-1.22], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [-3.34,8.9,-1.15], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-3.34,9.1,-1.22], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [-0.11,1.9,-1.02], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-0.11,2.1,-1.09], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [-0.11,5.6,-1.02], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-0.11,5.8,-1.09], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [-0.11,8.9,-1.02], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-0.11,9.1,-1.09], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [3.12,1.9,-0.88], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [3.13,2.1,-0.95], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [3.12,5.6,-0.88], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [3.13,5.8,-0.95], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [3.12,8.9,-0.88], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [3.13,9.1,-0.95], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [6.36,1.9,-0.75], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [6.36,2.1,-0.82], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [6.36,5.6,-0.75], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [6.36,5.8,-0.82], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [6.36,8.9,-0.75], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [6.36,9.1,-0.82], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [9.59,1.9,-0.62], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [9.59,2.1,-0.69], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [9.59,5.6,-0.62], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [9.59,5.8,-0.69], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    { t: 'box', at: [9.59,8.9,-0.62], size: [1.35,2,0.08], deg: -2.36137465817562, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [9.59,9.1,-0.69], size: [0.95,1.6,0.06], deg: -2.36137465817562, near: 2, slot: 'glass' },
    {
      t: 'box',
      at: [-3.24,0.8,-20.17],
      size: [13.635924798878614,10.2,0.16],
      deg: -175.88509090176277,
      color: 'a5604a',
      slot: 'wall2'
    },
    { t: 'box', at: [1.98,1.9,-20.43], size: [1.35,2,0.08], deg: -175.88509090176277, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [1.98,2.1,-20.36], size: [0.95,1.6,0.06], deg: -175.88509090176277, near: 2, slot: 'glass' },
    { t: 'box', at: [1.98,5.6,-20.43], size: [1.35,2,0.08], deg: -175.88509090176277, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [1.98,5.8,-20.36], size: [0.95,1.6,0.06], deg: -175.88509090176277, near: 2, slot: 'glass' },
    { t: 'box', at: [1.98,8.9,-20.43], size: [1.35,2,0.08], deg: -175.88509090176277, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [1.98,9.1,-20.36], size: [0.95,1.6,0.06], deg: -175.88509090176277, near: 2, slot: 'glass' },
    { t: 'box', at: [-1.5,1.9,-20.18], size: [1.35,2,0.08], deg: -175.88509090176277, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-1.49,2.1,-20.11], size: [0.95,1.6,0.06], deg: -175.88509090176277, near: 2, slot: 'glass' },
    { t: 'box', at: [-1.5,5.6,-20.18], size: [1.35,2,0.08], deg: -175.88509090176277, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-1.49,5.8,-20.11], size: [0.95,1.6,0.06], deg: -175.88509090176277, near: 2, slot: 'glass' },
    { t: 'box', at: [-1.5,8.9,-20.18], size: [1.35,2,0.08], deg: -175.88509090176277, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-1.49,9.1,-20.11], size: [0.95,1.6,0.06], deg: -175.88509090176277, near: 2, slot: 'glass' },
    { t: 'box', at: [-4.97,1.9,-19.93], size: [1.35,2,0.08], deg: -175.88509090176277, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-4.97,2.1,-19.86], size: [0.95,1.6,0.06], deg: -175.88509090176277, near: 2, slot: 'glass' },
    { t: 'box', at: [-4.97,5.6,-19.93], size: [1.35,2,0.08], deg: -175.88509090176277, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-4.97,5.8,-19.86], size: [0.95,1.6,0.06], deg: -175.88509090176277, near: 2, slot: 'glass' },
    { t: 'box', at: [-4.97,8.9,-19.93], size: [1.35,2,0.08], deg: -175.88509090176277, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-4.97,9.1,-19.86], size: [0.95,1.6,0.06], deg: -175.88509090176277, near: 2, slot: 'glass' },
    { t: 'box', at: [-8.45,1.9,-19.68], size: [1.35,2,0.08], deg: -175.88509090176277, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-8.44,2.1,-19.61], size: [0.95,1.6,0.06], deg: -175.88509090176277, near: 2, slot: 'glass' },
    { t: 'box', at: [-8.45,5.6,-19.68], size: [1.35,2,0.08], deg: -175.88509090176277, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-8.44,5.8,-19.61], size: [0.95,1.6,0.06], deg: -175.88509090176277, near: 2, slot: 'glass' },
    { t: 'box', at: [-8.45,8.9,-19.68], size: [1.35,2,0.08], deg: -175.88509090176277, color: 'd8d2c0', near: 2 },
    { t: 'box', at: [-8.44,9.1,-19.61], size: [0.95,1.6,0.06], deg: -175.88509090176277, near: 2, slot: 'glass' },
    {
      t: 'tower',
      at: [15.4,6.6],
      w: 9.6,
      h: 20,
      stages: [2,1.2,1],
      shrink: 1,
      belfry: { n: 1, w: 1.1, h: 0.55, head: 'flat' },
      top: 'crenel',
      y: 0.02
    },
    { t: 'turret', at: [11,1.6], w: 2, h: 22, n: 8, stages: 4, top: 'crenel', y: 0.02 },
    {
      t: 'tower',
      at: [-18.6,7.6],
      r: 4,
      n: 'round',
      h: 15.6,
      stages: [2,1],
      shrink: 1,
      belfry: { n: 1, w: 0.65, h: 0.55, surround: 'none' },
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [2.6,-28.4],
      r: 3.7,
      n: 'round',
      h: 15,
      stages: [2,1],
      shrink: 1,
      belfry: { n: 1, w: 0.65, h: 0.55, surround: 'none' },
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-18.6,-28.4],
      r: 3.4,
      n: 'round',
      h: 13.6,
      stages: [2,1],
      shrink: 1,
      belfry: { n: 1, w: 0.65, h: 0.55, surround: 'none' },
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-1.3,9.3],
      r: 2.1,
      n: 'round',
      h: 14.6,
      stages: [2,1],
      shrink: 1,
      belfry: { n: 1, w: 0.65, h: 0.55, surround: 'none' },
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-19.8,-10.2],
      r: 1.8,
      n: 'round',
      h: 14,
      stages: [2,1],
      shrink: 1,
      belfry: { n: 1, w: 0.65, h: 0.55, surround: 'none' },
      top: 'crenel',
      y: 0.02
    },
    { t: 'turret', at: [-21.6,9.6], w: 2.4, h: 19, n: 8, stages: 4, top: 'crenel', y: 0.02 },
    { t: 'box', at: [-1.6,4,9.4], size: [3.4,3.6,1.8], deg: -1, color: 'd9d5c6' },
    { t: 'box', at: [-1.6,7.6,9.45], size: [3.8,0.4,2.1], color: 'c8c2b0', deg: 0 },
    { t: 'box', at: [-1.6,4.8,10.34], size: [2.2,2,0.1], deg: -1, slot: 'glass' },
    { t: 'box', at: [3.6,0,8.55], size: [1.8,2.8,0.2], color: '4a3424', deg: -1 }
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
